# Phase 1.0 — Detailed Implementation Specification (Revision 2.3.1 Owner-Review Copy)

**Record date:** 2026-12-28  
**Repository:** LittleFoxStudios/PS5LM  
**Branch read:** `stateful/v0.13.0-restart`  
**Base document:** `docs/stateful/PHASE_1_IMPLEMENTATION_SPEC.md`  
**Base document blob SHA:** `fad2190726dc072369be6447658f7b4ad3f7a7d4`  
**Pinned llama.cpp:** `d2bceda3de6d61429b885f4f012bc983c6dcfd50`  
**PS5LM patch overlay:** `build-llama.sh` applies top-level `patches/*.patch`; `build-app.sh` applies top-level `patches/*.patch` plus `patches/fleet/*.patch`; `patches/ftpsrv/*.patch` is applied separately to ftpsrv (not llama.cpp). Relevant sites are listed in §6.3 / §8.4  
**Status:** REVISION 2.3.1 READ-ONLY OWNER-REVIEW COPY — REVIEW FINDINGS INCORPORATED; WP0/WP1 NOT APPROVED

> Revision 2.3.1 incorporates Gemini’s focused Revision 2.2 and 2.3 reviews, Claude’s independent cross-review, and read-only source checks against the pinned llama.cpp checkout and PS5LM commit. It adds the omitted `0096` system-cache patch, includes the application build’s fleet overlay, corrects every recurrent-state planner total identified in the review (including ubatch step-up and failure reporting), and records Claude’s proposed WP0 thresholds as unapproved owner candidates. It remains a source/design document: the full effective-tree inventory and PS5 runtime measurements still require implementation-time verification. No implementation or runtime behaviour is claimed proven.

## 1. Purpose and approval boundary

This document revises the Revision 2.3 review draft after Gemini and Claude identified additional patch-overlay and planner-accounting coverage requirements. It retains the corrected `auto_fkvr` unified-KV path, lifecycle tuples, recurrent-memory model, acknowledgement timeout and sequence-0 commit requirements. It defines a candidate implementation plan and acceptance gates. It does **not** authorize source changes, patching, harness creation, builds, tests, hardware experiments, submodule changes, or commits. WP0 numeric limits and protocol/configuration choices remain owner decisions; they must be recorded before WP0 begins.

The design remains conditional on proving RAM-resident sequence cloning safe and practical on the target PS5 build and Qwen4EXP model. SSD/disk-backed transaction snapshots remain excluded. If WP0 fails, the project must reconsider the RAM-clone path and evaluate canonical rebuild (Approach C), not introduce the excluded snapshot approach as a shortcut.

Implementation requires explicit owner approval for each work package. WP0 also requires its own explicit approval because it entails creating/running a throwaway harness and conducting measurements.

## 2. Design model and terminology

### 2.1 Context contents

- **M1 + M2:** The committed base prompt/history already represented by resident sequence 0.
- **Persistent current turn:** The current player/user input plus, after application acceptance, the accepted assistant response and canonical framing.
- **M4:** Explicitly identified temporary responder context for one generation. It is not part of canonical chat history and must never be committed to sequence 0.
- **Sequence 0 — committed:** The resident inference representation of canonical committed context.
- **Sequence 1 — working:** A disposable working copy used for the current generation, including M4.
- **Public slot 0:** The single externally visible server slot. It is not interchangeable with either internal sequence ID.

Konvo remains the canonical owner of chats, messages, branches, prompt construction, lore/memory and accepted story state. PS5LM owns inference context, session/operation status and the evidence needed to manage inference state; it does not become a second story database.

### 2.2 Persistent session ownership is distinct from transaction ownership

The original design only described per-transaction states. That is insufficient: sequence 0 remains valuable committed state between turns and must not be exposed to ordinary inference during those gaps.

Introduce two distinct state dimensions:

**Session ownership (long-lived):**
- `UNOWNED`: no stateful session owns the resident context.
- `OWNED`: one stateful session owns the resident context; ordinary inference/mutation routes cannot use it.
- `RECONCILE_REQUIRED`: a persistence or operation outcome is ambiguous; ownership remains held and new inference is blocked until reconciliation or rebuild.
- `REBUILD_REQUIRED`: resident context must be discarded/recreated from Konvo's canonical data before further stateful work.
- `POISONED`: context integrity cannot be trusted; no inference is admitted until safe teardown/rebuild.
- `CLOSED`: session ownership has been explicitly released after safe teardown or context reset.

**Per-operation transaction state (short-lived):**
- `IDLE`: session may be OWNED, but no operation-local work or resources are active.
- `DRAINING`: a stateful operation is admitted and pending; previously accepted work ahead of its admission boundary is allowed to finish in order.
- `ACTIVE`: stateful working-sequence generation is in progress.
- `WORKING_RELEASE`: generation has ended; PS5LM drains/synchronizes backend work, detaches the working sampler and removes sequence 1 before any network acknowledgement wait.
- `PERSISTENCE_PENDING`: sequence 1 is already gone; PS5LM awaits Konvo's durable acceptance/readback result. This wait is bounded and never blocks a queue worker or the main event loop.
- `COMMITTING`: after positive durable acknowledgement, PS5LM advances sequence 0 with the persistent user turn and accepted assistant token/framing record, then verifies the resulting canonical version.

**Operation result (per `op_id`, not a session or transaction state):**
- `NOT_SUBMITTED`: no persistence request has been sent.
- `PENDING`: the persistence request is outstanding.
- `PERSISTED`: Konvo confirms durable persistence/readback for this exact `op_id` and canonical version.
- `REJECTED`: Konvo definitively confirms this operation was not persisted.
- `AMBIGUOUS`: the request may have persisted, but PS5LM cannot establish the result from the available acknowledgement.
- `COMMITTED`: PS5LM has verified that sequence 0 represents the persisted operation's canonical version.

`AMBIGUOUS` is an operation result only; it is not a session state or transaction state. The settled lost-ACK tuple, after sequence-1 cleanup and operation-local quiescence, is `(session=RECONCILE_REQUIRED, transaction=IDLE, operation_result=AMBIGUOUS)`. While awaiting acknowledgement, the normal tuple is `(session=OWNED, transaction=PERSISTENCE_PENDING, operation_result=PENDING)`. After a positive ACK and before sequence-0 commit it is `(OWNED, COMMITTING, PERSISTED)`; after verified commit it is `(OWNED, IDLE, COMMITTED)`. A definitive rejection may settle at `(OWNED, IDLE, REJECTED)` only if sequence 0 is still proven canonical. If sequence-1 cleanup or backend quiescence is not proven, do **not** reset the transaction to `IDLE`; retain release/abort handling and move session ownership to `POISONED` or `REBUILD_REQUIRED`.

Two additional lifecycle tuples make the transition boundaries explicit: pre-ACK working-sequence cleanup is `(OWNED, WORKING_RELEASE, NOT_SUBMITTED)`; a rebuild required before any persistence request was sent is `(REBUILD_REQUIRED, IDLE, NOT_SUBMITTED)`. If persistence was submitted but its result remains unresolved, the corresponding blocked tuple is `(REBUILD_REQUIRED, IDLE, AMBIGUOUS)` until Konvo reconciliation resolves the operation. Completing a context rebuild does not, by itself, convert an `AMBIGUOUS` operation result into `PERSISTED` or `REJECTED`; operation-result authority remains with Konvo’s durable `op_id` lookup/readback.

The session-ownership state is authoritative between turns. Returning a transaction to `IDLE` must **not** release session ownership or permit ordinary inference to overwrite sequence 0.

A stateful session open/initialize/close/rebuild protocol is required. Its concrete HTTP route names are not prescribed here; the protocol must identify the session, its epoch/version, and whether a resident context is owned, reconciled, or requires rebuild.

**Client boundary:** This specification defines the Konvo client contract. A Tavo or other client may use the same backend only through a client/compatibility adapter that can supply the same ordered prompt-segment provenance, persistent user-turn input, explicitly labelled M4 segments, stable `op_id`, durable persistence lookup/readback and renderer version. If a client supplies only a flat already-rendered prompt, PS5LM cannot safely infer which text is temporary M4. Whether Tavo exposes sufficient structured provenance or persistence hooks is **UNVERIFIED**; do not assume either support or impossibility without a separate source/API review.

### 2.3 Candidate turn lifecycle

1. Konvo supplies a stateful operation with a stable, durably recorded `op_id`, the persistent current user turn and explicitly labelled ordered M4 segments.
2. PS5LM verifies the session is `OWNED`, the transaction is `IDLE`, the operation is not a duplicate, and the prompt/rendering contract and session epoch/canonical version are valid.
3. Admission reserves the transaction. Previously accepted tasks ahead of the admission boundary drain in FIFO order; new incompatible requests are rejected.
4. The main server thread activates the pending operation only when earlier tasks have completed, the public slot is idle, the worker is not busy, and no incompatible deferred/unhandled task can run ahead.
5. PS5LM establishes an explicit backend synchronization barrier, clones sequence 0 to sequence 1, and binds generation sampler state to sequence 1.
6. It renders/appends the current persistent user turn and M4 segments at the exact positions specified by the agreed Konvo contract, then generates only against sequence 1.
7. The complete response is buffered internally. PS5LM records the exact accepted-token/framing evidence and keeps the candidate response associated with `op_id` and session/version identity; it does not yet begin the network acknowledgement wait.
8. After generation has fully stopped, PS5LM drains backend work, calls an explicit synchronization barrier (including prompt-only/error paths where the ordinary server path may skip it), detaches the sampler from sequence 1, removes sequence 1 completely, and synchronizes/verifies cleanup. If any part of this cleanup is uncertain, do not send the candidate as persistable/accepted; transition to `POISONED`/`REBUILD_REQUIRED`.
9. Only after step 8 succeeds does PS5LM return the buffered candidate response and accepted-token evidence to Konvo for persistence, then enter `PERSISTENCE_PENDING`. **Sequence 1 is not retained across any part of the network acknowledgement round-trip.**
10. Konvo persists the accepted turn using the same `op_id` and returns a durable, verifiable acknowledgement/readback tied to the canonical chat/history version and accepted operation contents.
11. Only after confirmed persistence does PS5LM enter `COMMITTING` and commit the complete persistent turn directly to sequence 0: current user turn + accepted assistant token sequence + canonical framing. M4 is excluded. The commit must not depend on sequence-1 KV remaining allocated.
12. On explicit persistence rejection, no assistant turn is committed to sequence 0. On timeout/lost/ambiguous acknowledgement, the session remains owned and transitions to `RECONCILE_REQUIRED`; it cannot admit another inference operation until Konvo resolves the `op_id` and PS5LM reconciles or rebuilds.
13. After confirmed persistence and successful sequence-0 commit, the transaction returns to `IDLE` while the long-lived session remains `OWNED`.

This lifecycle is the proposed safer order: free the disposable working sequence before waiting on the network, while preserving the generated accepted-token record in operation evidence. Owner confirmation of this ordering is still required.

## 3. Non-negotiable invariants

1. Exactly one public server slot remains visible.
2. `params.n_parallel` remains 1; it is not repurposed to manufacture a second public slot.
3. The stateful target context has sufficient internal sequence capacity for the committed and working sequences, after accounting for CFG or other internal sequence consumers.
4. The target context uses unified KV so sequence 0 and sequence 1 map to the intended shared stream. Non-unified cross-stream copying is not an accepted substitute.
5. The stateful session owns resident sequence 0 continuously between turns. Ordinary inference cannot use it while the session is `OWNED`, `RECONCILE_REQUIRED`, `REBUILD_REQUIRED` or `POISONED`.
6. Sequence 0 is not used for temporary M4 generation.
7. Sequence 1 is never exposed as a public slot/sequence identifier.
8. Only one stateful transaction is active at a time.
9. Already accepted work preceding a stateful admission is not silently interrupted, reordered or starved; new incompatible work after the reservation boundary is rejected.
10. The queue worker never blocks waiting for main-thread progress while the main thread is yielding to the worker.
11. The pending stateful task is held in a dedicated pending member/queue state; it is not repeatedly declined from a non-yielding main-thread context.
12. Both queue-post overloads apply admission atomically: a multi-task post is fully validated before any queue or pending-task mutation occurs.
13. A cancellation of a pending DRAINING transaction cannot strand the transaction reservation. It clears the pending transaction identity/state while preserving long-lived session ownership.
14. No clone, decode, sequence removal or release operation is treated as backend-complete merely because control returned to the main thread. Explicit synchronization barriers are required where backend work may still be outstanding.
15. The committed response is derived from the same exact accepted token IDs and canonical framing that are used to update sequence 0.
16. The persistent current user turn is committed along with the accepted assistant response. M4 is never committed.
17. Application persistence confirmation is a distinct event from generation completion and sequence commit.
18. The disposable sequence 1 is synchronized, detached and fully removed before entering `PERSISTENCE_PENDING`; no sequence-1 KV/recurrent occupancy is retained during the Konvo network round-trip.
19. An ambiguous persistence outcome does not release the session for ordinary inference or allow the next stateful operation to use stale sequence 0.
20. Every clone, prompt-clear, sampler, cancel, shutdown, cache, idle-sleep and error path has an explicit stateful ownership policy, including the fatal decode-error path in `update_slots()`.
21. SSD/disk-backed sequence snapshots remain excluded. MTP/speculative decoding remains disabled for the initial prototype.

## 4. WP0 — Qwen4EXP clone/re-pooling feasibility benchmark (prerequisite gate)

**Goal:** Establish whether RAM-resident sequence cloning is sufficiently safe, fast and memory-efficient to justify server integration. This gate precedes the queue/session integration work.

**Status:** Proposed prerequisite. No harness creation, build or test is authorized by this document. Numeric pass/fail thresholds are owner decisions and must be filled in §15 before WP0 can be authorized.

### 4.1 Target configuration

- Use the pinned PS5LM/llama.cpp source and patch identities recorded in the test report.
- Target **Qwen4EXP** using `LLAMA_COMPACT_KPOOL=0` for the first feasibility run. Noncompact mode is a candidate configuration, not proof of isolation.
- The required target context tier is **256K (262,144 tokens)**. WP0 must include the 256K context configuration and the longest viable resident prefix leaving the predeclared output/decode margin. Do not silently downgrade 256K to 128K or make 256K optional. If the exact GGUF, current PS5 launch planner or target hardware cannot support the 256K target, record WP0 as unable to satisfy the stated target and return to the owner for an explicit target revision.
- Keep MTP/draft/speculative decoding disabled.
- Keep SSD/disk-backed snapshots out of the harness.
- Use a minimal throwaway backend harness rather than implementing the complete HTTP queue/session lifecycle.
- If the harness cannot exercise the exact PS5LM Kpool path without implementing a portion of WP1, stop and submit the minimum dependency/proposed harness seam for separate approval. Do not silently pull production WP1 or server work into WP0.
- **Pin the real app launch configuration.** Capture the exact effective `model_plan` output after presets and environment processing, including model path and SHA-256, `-ngl` / device-offload settings, `-c`, `-fit off`, `-fa`, `-ctk`, `-ctv`, `-b`, `-ub`, `-np 1`, `-ctxcp 1`, `-cram`, `--backend-sampling`, and the effective `--moe-stream` / `--moe-cache-mib` and draft-cache arguments when selected. Record all relevant environment variables (including `LLAMA_COMPACT_KPOOL`, `LLAMA_KV_ROWS_DISABLE` presence/value, and any MoE staging settings), backend/driver identity, patch manifest and runtime settings. Record the resolved `fused_kv_rows` setting and the fused-op probe result/log for the target context; `auto_fkvr` is a temporary auto-resolution flag and is reset after resolution, so the final `fused_kv_rows` value and probe outcome are the durable observations. Do not invent missing values: capture the exact console plan. A generic harness configuration that differs in memory-relevant settings is not an acceptable WP0 result.

### 4.2 Prefix lengths and measurements

Required prefix/context tiers: 1K, 8K, 16K, 32K, 64K, 128K and the required 256K target context tier. At 256K, measure the longest viable resident prefix while preserving the owner-defined output/decode margin; record both configured context capacity and exact prompt token count. The 128K and 256K tiers are required, not optional. If any tier cannot run with the exact target model and launch settings, record a failed/unmet gate and obtain an explicit owner decision before changing the target.

At each supported length measure:
- sequence-0-to-sequence-1 clone time;
- first decode latency after clone, including stale-pool re-pooling;
- subsequent decode latency to distinguish one-time re-pooling from steady-state cost;
- peak process/backend memory and remaining PS5 memory headroom;
- graph allocation/reallocation events, including whether runtime graph shape exceeds the initial reservation, whether dynamic graph reallocation succeeds, allocation growth/peak and any Vulkan/backend allocation failure;
- sequence-1 removal cost and post-removal memory/cell state;
- repeated clone/diverge/remove cycle behaviour.

### 4.3 Integrity test design

Do not rely only on a successful return code or on noncompact storage. Use an untouched control context/sequence with the same model, exact prompt tokens, deterministic decoding settings and backend configuration. Both the untouched control and the clone/working experiment must run under the same **stateful unified-KV configuration** and the same pinned launch manifest. Separately characterize the existing non-unified launch versus the unified stateful launch, recording effective stream mapping, recurrent allocation, batch-splitting/graph path, latency and memory so the `kv_unified` execution-path change is visible. The pinned hybrid-index path branches on whether the attention memory has one unified stream when forming ubatches, so this is a real execution-path/configuration change, not only an ID mapping change. Do not use a non-unified run as the control for the sequence-isolation comparison.

**FACT — `auto_fkvr` is present in the pinned source.** `src/llama-cparams.h:49` declares `auto_fkvr`. During context-parameter initialization, `src/llama-context.cpp:373–383` initializes `fused_kv_rows=false`, then sets `auto_fkvr=kv_unified` unless `LLAMA_KV_ROWS_DISABLE` is present; when that environment variable is present, it logs the disablement and forces `auto_fkvr=false`. Later, `resolve_fused_ops()` at `src/llama-context.cpp:713–716` resolves the auto mode: if `auto_fkvr` is true, it initializes `fused_kv_rows` from `flash_attn`, probes `llm_fused_op_flash_attn_kv_rows_probe`, may disable the fused path on backend/device mismatch, and clears the temporary `auto_fkvr` flag. The dense-mask fallback attends to the unified cache without fused KV-row attention. Therefore unified KV can change the selected attention/graph path, not merely sequence-to-stream mapping. WP0 must record `LLAMA_KV_ROWS_DISABLE` presence/value, effective flash-attention setting, the final resolved `fused_kv_rows` on/off value, and the fused-op probe result/log for both the unified control and working experiment. Keep the non-unified-versus-unified characterization as a separate comparison.

After the experimental sequence is cloned, diverged, decoded, cancelled where applicable, synchronized and removed, compare the committed sequence's deterministic next-token/logit behaviour against the untouched control. Where backend-readable K/V and Kpool invariants exist, inspect them as additional evidence. Explain limitations of any comparison; output equivalence alone is not a universal proof of memory isolation.

The test must exercise:
- a prompt-only batch (`has_output == false`) followed by explicit `llama_synchronize()`, `seq_cp(0, 1)`, `seq_rm(1, -1, -1)`, and a second synchronization/verification. This specifically tests the server path where its ordinary synchronization condition is not entered for prompt-only batches;
- clone then no-op/remove;
- clone then divergent append/decode;
- clone then cancellation during/after decode;
- clone then sequence-1 removal;
- repeated clone/diverge/remove cycles;
- prefix lengths that exceed the Kpool initial reservation threshold.

### 4.4 Explicit Kpool reservation hazard

**FACT —** PS5LM patch `0042-ps5-apr-turbo.patch` applies an initial `st.n_new = std::min(st.n_pool_real, 256u)` reservation cap in the initial graph reservation path (approximately patch lines 3143–3147).

**FACT —** The pinned runtime `kpool_build_state()` path resets/derives runtime stale-pool counts, including `st.n_new_g`, without applying that same 256 cap (pinned `llama-memory-hybrid-idx.cpp`, approximately lines 648, 678–688 and 728–733).

**INFERENCE —** The initial cap is not a runtime upper bound. With Kpool factor 4, 256 pools correspond approximately to 1,024 tokens; exact pool counts depend on grouping/batching and must be measured rather than treated as a precise threshold.

**UNVERIFIED —** Whether larger runtime graph shapes reallocate cleanly, cause unacceptable memory spikes, or OOM on PS5.

Required measurements must include prefix sizes above 1,024 tokens, including the 8K/16K/32K/64K/128K tiers and the required 256K context tier, and explicitly record dynamic reallocation success/failure. A test that only records latency without observing graph-shape growth/reallocation and peak allocation is insufficient.

### 4.5 Pass/fail criteria must be set before execution

Before running WP0, the owner must record numeric limits for at least:
- maximum acceptable clone + first-decode latency at 32K;
- maximum acceptable latency at the required 256K context tier / longest viable resident prefix;
- minimum remaining PS5 memory headroom after the first decode and during repeated cycles;
- maximum acceptable reallocation count/peak allocation growth;
- integrity criterion (zero observable divergence from the same-unified-KV control for sequence 0 after working-sequence operations);
- the exact 256K target-context and output-margin definition used by the benchmark.

Do not invent or retroactively relax thresholds after seeing results. The numeric values are intentionally left as owner decisions in §15; WP0 must not begin until every required threshold is filled and approved. A benchmark is **PASS** only if all integrity criteria pass and the predeclared performance/memory limits pass. A failure blocks RAM-clone integration. The next candidate is canonical rebuild (Approach C) or a separately reviewed in-RAM isolation design—not SSD snapshots.

**WP0 deliverable:** A reproducible benchmark report with exact model hash, PS5LM commit, llama.cpp gitlink, patch/configuration identity, prompt token counts, logs, latency/memory measurements, graph allocation observations and explicit pass/fail against predeclared thresholds.

## 5. WP1 — Common initialization and internal sequence capacity

**Goal:** Preserve one public slot while ensuring the target inference context has at least two internal sequence identities under unified KV.

### 5.1 Configuration timing

At the PS5 server initialization path (`tools/server/server-context.cpp`, pinned navigation point around `server_output_limits(params_base)` at approximately line 1232 and `common_init_from_params()` around line 1326):

1. Determine that stateful mode is enabled from the final server configuration.
2. Enforce `params_base.kv_unified = true` and `params_base.cache_idle_slots = false` **before** `server_output_limits(params_base)` and before `common_init_from_params()`.
3. Ensure later preset/argument merging cannot override the stateful invariant. If presets are parsed/merged later in the actual path, enforce again at the final effective-parameter boundary before output-limit computation/common initialization. Record the exact final-parameter point from source, not an assumed line.
4. Keep `params.n_parallel=1` and preserve exactly one public slot.

`cache_idle_slots=false` is necessary for the known unified-KV idle-slot save/clear path, but it is **not sufficient** to protect sequence 0. A separate stateful ownership guard is required for `try_clear_idle_slots()` and all other context-clearing paths (see WP3/WP4).

### 5.2 Internal sequence-capacity override

The original Phase 1.0 wording placed the override before `common_fit_apply`; that placement is not retained without qualification.

The implementation must trace the pinned `common_init_from_params()` order and apply the stateful minimum internal capacity to the target `cparams.n_seq_max` **after the CFG adjustment at approximately `common/common.cpp:1321–1325` and before sampler-array allocation/context creation at approximately `1377–1391`**. Do not unconditionally assign `2`; the candidate minimum expression is `std::max<uint32_t>(cparams.n_seq_max, 2u)` after accounting for every other internal sequence consumer.

Important conditions:
- Do not overwrite CFG's existing adjustment.
- **Stateful prototype v1 rejects CFG mode.** This is the recommended initial policy because CFG has its own sequence-capacity semantics that have not been integrated with the committed/working ownership model. Supporting CFG requires a separate design and test gate; it must not be enabled merely because `max(current, 2)` happens to allocate enough slots.
- Do not assume `max(current, 2)` is sufficient if another enabled feature requires additional internal sequences. Either compute the combined required capacity or reject that feature in stateful mode until its sequence use is separately supported.
- `common_fit_apply()` is called at approximately `common/common.cpp:1281`, before model load and the CFG adjustment around `1321–1325`. In the pinned `common/fit.cpp` path, unified KV selects one KV stream independently of `n_seq_max` (Gemini identified `common/fit.cpp:222, 283`). The implementation must verify this exact pinned call order and record why the later target-context sequence-capacity minimum does not invalidate the earlier fit calculation.
- **Draft-context propagation is a concrete hazard:** `common_base_params_to_speculative()` copies the complete `common_params` object by value (`common/speculative.cpp:3029`). If a new internal-capacity field is added to `common_params`, explicitly reset it in the speculative conversion result (near the existing draft-specific reset at approximately `L3067`) or avoid putting the override in the copied common structure and use a target-only initialization argument. The setting must not leak into a draft context. MTP remains disabled, but the parameter contract still must be correct.
- The override must be scoped to the target stateful context. No unrelated context or draft context may inherit two sequences by accident.

### 5.3 Planner and acceptance evidence

**Additional recurrent-state capacity is a required memory-budget correction.** In the pinned Qwen4 hybrid-index path, `llama-model.cpp:3198` passes `std::max(1u, cparams.n_seq_max)` as `recurrent_rs_size`; `llama-memory-hybrid.cpp` forwards this as recurrent `mem_size`, and `llama-memory-recurrent.cpp` sizes cells from `mem_size` and allocates R/S tensors with `n_rows = mem_size * (1 + n_rs_seq)`. Unified KV does not eliminate this per-sequence recurrent allocation. With stateful target `n_seq_max=2` and MTP disabled (`n_rs_seq` expected 0, but verify the effective value), the live recurrent allocation must account for two sequence slots rather than one.

The current planner estimates one recurrent-state unit in `ModelInfo::state_bytes` (`ps5/app/model_plan.cpp:775–813`) and propagates `p.state_gib` into plan totals (`1052–1053`, `1101`, `1183`, `1190`, `1355`, `1394`). The source-level arithmetic is explicit for the initial prototype assumptions: `n_seq_max=2`, effective `n_rs_seq=0`, and `-ctxcp 1` retained. In the current planner, `fits_at()` / `commit_fit()` add one `p.state_gib` as the live recurrent-state term (`L1183` / `L1190`), and the automatic ubatch step-up total does the same (`L1355`). The failed-fit diagnostic total at `L1394` also includes one direct `p.state_gib`. In all three paths, `reserve_for()` / `p.reserve_gib` independently includes one `p.state_gib` as the existing single prompt-checkpoint reserve (`L1073–1101`). Thus the present recurrent-state-related total is **2 × `p.state_gib`**: one live sequence plus one checkpoint reserve. For the stateful target, the live recurrent allocation scales with `recurrent_rs_size=2`, so each corresponding total must become **2 × `p.state_gib` live + 1 × `p.state_gib` checkpoint = 3 × `p.state_gib`**. Under those assumptions, the planner correction is **`+1 × p.state_gib` on each direct live-state term** in `fits_at()`, `commit_fit()`, auto-ubatch step-up, and the failed-fit diagnostic; keep the single `reserve_for()` checkpoint term unchanged. Do not double `reserve_for()` or the entire existing total; that would incorrectly count the prompt-checkpoint reserve twice. Treat `p.state_gib` as the planner's current per-sequence recurrent estimate, not as proof that every Qwen4 recurrent allocation is represented: WP1 must verify whether optional PLE `P` tensors are included in `ModelInfo::state_bytes`; any omitted PLE allocation must be added separately rather than hidden inside this multiplier. The formula defines the change to the existing modeled terms; it does not claim the final Qwen4EXP byte estimate is already accurate. The early incomplete-split diagnostic at `L1058` returns before fit planning and is not the stateful capacity acceptance calculation.

This arithmetic is conditional, not a universal multiplier: WP1 must verify the effective `n_seq_max`, `n_rs_seq`, checkpoint policy and exact allocation contract. If `n_rs_seq` is nonzero, the recurrent R/S/P row count includes the `(1+n_rs_seq)` factor and the budget must be recalculated from actual tensor shapes. `-ctxcp 1` controls prompt checkpoints; it is not `n_rs_seq`. The launch explicitly uses `-fit off` (`L1459`), so `common_fit_apply()` is not a safety net for this PS5 plan. Include actual on-console backend allocation/memory logs in WP0 to validate the estimate.

`-ctxcp 1` controls the number of prompt context checkpoints; it is not the `n_rs_seq` recurrent rollback-snapshot count. Keep those quantities distinct. With MTP off, verify `common_speculative::need_n_rs_seq()` actually yields zero in the effective configuration rather than assuming the command-line intent proves it.

- Update `ps5/app/model_plan.cpp` so compact-indexer estimates are not used when `LLAMA_COMPACT_KPOOL=0`.
- Audit **every** recurrent-state contribution in the planner, not only the main fit lambdas: `fits_at()` (`L1183`), `commit_fit()` (`L1190`), automatic ubatch step-up (`L1355`), and failed-fit total (`L1394`) must each count two live sequence units in stateful mode while preserving the single checkpoint reserve in `reserve_for()` (`L1101`).
- Verify all early-return / diagnostic totals separately; do not silently treat a diagnostic-only incomplete-model return (`L1058`) as a successful fit calculation.
- Verify final effective `kv_unified=true` and `cache_idle_slots=false` after preset/config processing.
- Verify `cparams.n_seq_max` at the required point before sampler arrays and `llama_init_from_model()`.
- Verify both stateful sequence IDs map to the same intended stream and context capacity is not split as in non-unified mode.
- Verify one public slot remains visible and default/non-stateful startup behaviour remains unchanged.
- Verify the model-fit result is compatible with the final effective stream and sequence configuration.
- Verify stateful prototype v1 rejects CFG before model/context initialization with a clear error and does not silently attempt a partially supported CFG path.
- Verify any internal sequence-capacity setting is absent/reset in draft/speculative parameter conversion.

**Primary source touch points:**
- `common/common.h` (current `kv_unified` default near line 601).
- `common/common.cpp` (CFG adjustment near 1321–1325; sampler/context allocation near 1377–1391; parameter conversion near 1743–1774).
- `common/fit.cpp` (KV stream / fit calculations; pinned call site around `common.cpp:1281`; inspect exact pinned lines including `common/fit.cpp:222, 283`).
- `common/speculative.cpp:3025–3067` (`common_base_params_to_speculative()` full `common_params` by-value copy at `L3029` and draft-specific reset point near `L3067`).
- `tools/server/server-context.cpp` (`server_output_limits()` near 1232 and `common_init_from_params()` near 1326).
- `ps5/app/model_plan.cpp` (recurrent-state estimates and all total calculations at `L775–814`, `L1052–1101`, `L1183`, `L1190`, `L1355`, `L1394`; base args/preset merging near `L1459–1498`; compact planner estimates).

**Stop condition:** If there is no narrow configuration seam that produces two internal sequences for the target context without changing public slot count, CFG correctness, fit correctness or draft-context behaviour, stop and propose the smallest alternative. Do not proceed to WP2 implementation on an unproven initialization layout.

## 6. WP2 — Explicit sequence identity and complete call-site inventory

**Goal:** Separate public slot identity from internal llama sequence identity and prevent slot scheduler, sampler, batch, restore, shift and save paths from silently targeting the wrong sequence.

Introduce explicit typed/accessor concepts equivalent to:
- `public_slot_id()`;
- `committed_seq_id()`;
- `working_seq_id()`;
- `decode_seq_id()` for the current operation, with the selected ID carried explicitly in the task/transaction context.

Do not use a generic `active_seq_id()` that hides whether an operation is intended to access committed or working state. Public HTTP slot IDs and reporting continue to use public slot identity.

### 6.1 Known source sites to audit

The following are a starting inventory from the pinned upstream source, not permission to mechanically substitute IDs without checking each operation's semantic purpose. Recheck line numbers against the pinned revision before implementation. **This inventory must be merged with the PS5LM patch-overlay inventory in §6.3; upstream-only symbol searches are insufficient.**

| File/site | Operation | Expected semantic classification to verify |
|---|---|---|
| `server-context.cpp:468` | sampler detach/reset | Detach from the sequence to which it was bound; ensure working sampler is removed on all exits |
| `server-context.cpp:2024–2026` | `llama_set_sampler()` | Bind generation sampler to `working_seq_id()` during M4 generation |
| `server-context.cpp:4562` | `batch.add()` in mixed prompt path | Use the operation's explicit decode sequence; reject/route unsupported mixed path |
| `server-context.cpp:358–359, 371–372, 396` | checkpoint/save/clear and `mem.seq_rm()` paths | Classify each as committed-only restore/save, working cleanup, or unsupported while session-owned |
| `server-context.cpp:865–866, 874–875` | `copy_prompt_to` / `copy_state_to` | Identify source/destination sequence explicitly; preserve committed/working semantics |
| `server-context.cpp:967, 1024, 4430` | `batch.add()` / `batch.add_embd()` | Use `decode_seq_id()` only when the route is permitted; otherwise reject unsupported paths |
| `server-context.cpp:2425, 2467, 2499, 2554` | logits / `llama_get_embeddings_seq()` reads | Read the sequence corresponding to the active operation, not public slot ID by coincidence |
| `server-context.cpp:3198, 3254, 3257` | `SLOT_SAVE` / `SLOT_RESTORE` | Explicitly target committed state or reject while stateful session owns context; never restore over working state |
| `server-context.cpp:3767–3768, 4126–4127, 4157, 4295, 4511–4512` | shift, `seq_rm`, `seq_add`, `seq_pos_min/max` | Use the intended committed/working/decode sequence; classify unsupported mutations |
| `server-slot-sched.cpp:217, 235` | `llama_state_seq_set_data_ext(..., id_slot, 0)` restore paths | Must target `committed_seq_id()` only when an explicitly authorized committed-state restore is occurring; otherwise reject during stateful ownership |

The inventory must also search all `slot.id`, `id_slot`, `seq_id`, `seq_rm`, `seq_add`, sampler, batch, logits, embeddings, slot-state save/restore and scheduler restore calls. Record every result as public-slot-only, committed-sequence, working-sequence, decode-sequence, or unrelated.

### 6.2 Acceptance evidence

- Complete source-search/call-site inventory with exact pinned paths and lines.
- No sequence-sensitive API receives the public slot ID merely by convention.
- No internal sequence ID leaks into public API responses or slot enumeration.
- Slot save/restore, scheduler restore, embeddings, mixed prompt, shift and cancellation either have explicit sequence semantics or are rejected while the session owns context.
- Public slot 0 remains the only exposed slot.

### 6.3 PS5LM overlay additions

The PS5 build scripts apply the top-level `patches/*.patch` set to the pinned llama.cpp tree (`scripts/build-llama.sh`; `scripts/build-app.sh`). In addition, `scripts/build-app.sh:72` applies `patches/fleet/*.patch` to the same llama.cpp checkout; its `patches/ftpsrv/*.patch` at `L78` targets ftpsrv separately, not llama.cpp. Therefore, the sequence/call-site audit must cover the **effective patched tree**, including both the top-level and fleet overlay when auditing the app build, not only pristine upstream source. Initial relevant overlay findings at the reviewed PS5LM commit include:

| Patch | Added/changed behaviour requiring stateful audit |
|---|---|
| `0009-introspection-logits-and-activations.patch` | Adds `prompt_clear()` when intervention-based introspection affects the KV prefix and when an intervention changes slot-reuse eligibility. While stateful ownership is active, reject/disable intervention requests or make every clear path stateful-aware; do not let introspection cleanup clear committed sequence 0. |
| `0010-server-only-the-kept-checkpoint.patch` | Changes prompt-checkpoint creation/retention via `checkpoint_kept()` and explicitly interacts with `-ctxcp 1`. Verify the stateful checkpoint policy and ensure the one-checkpoint reserve retained in the planner is the checkpoint the runtime can actually keep; do not conflate `n_ctx_checkpoints` with recurrent `n_rs_seq`. |
| `0014-decode-bad-alloc-recovery.patch` | Adds `prompt_clear()` to `std::bad_alloc` callback catch paths and abort-all cleanup; decode-allocation failure calls `try_clear_idle_slots()` / retries and can skip normal KV rollback. Guard before release/clear and classify failed decode as poison/rebuild. |
| `0015-state-in-parts-data-left-on-device.patch` | Adds sequence-state parking APIs and changes state restore semantics so later parts can append rather than replace; failed/partial restore cleanup can clear the destination sequence. Audit all callers and reject/disable device-parking restore/save paths while stateful session ownership is active unless they are explicitly sequence/version-isolated. |
| `0016-server-slots-parked-on-the-rpc-worker.patch` | Adds RPC-worker slot parking paths in `server-park.h`, including `prompt_clear()` calls and device-resident sequence-state handling. Prove these paths are unreachable/disabled while stateful-owned or add an ownership guard before any park, restore, release or clear operation. |
| `0029-server-seqrm-fallback.patch` | Adds `try_seq_rm()` for partial rewind, but on failure performs full `slot.mem.seq_rm(slot.id, -1, -1)` and clears prompt/checkpoints. This full-clear fallback must never erase stateful committed sequence 0. |
| `0020-server-cache-disk-spillover.patch`, `0043-server-cache-disk-fast-io.patch`, `0045-server-cache-disk-presave.patch` | Add prompt-cache persistence/restore paths using `llama_state_seq_set_data_ext()` / stream restore for `id_slot`, and failed-restore cleanup with `llama_memory_seq_rm()` on target and sometimes draft contexts. These are not the excluded transaction-snapshot architecture, but while the stateful session owns sequence 0 they must be disabled or explicitly made committed-sequence/version-aware. |
| `0044-server-cache-disk-incremental.patch` | Adds/changes numerous sequence save/restore/trim/remove calls, prompt-cache lineage callbacks and checkpoint restore/trim paths. These can alter slot sequence state beyond the upstream `prompt_clear()` list and require a complete call-site classification. |
| `0096-system-cache-persist.patch` | Adds the optional system/tools prefix cache: `create_checkpoint()` saves a slot sequence with `llama_state_seq_save_stream()` at the system boundary, and prompt processing can restore that state with `llama_state_seq_load_stream()` into `slot.id`. It is gated by the system-cache configuration and prefix match, but it is still a disk-backed sequence state save/restore path. Do not adopt it as a transaction snapshot; disable/prove unreachable or guard both save and restore while stateful ownership is active. |
| `0098-sys-cache-always.patch`, `0105-sys-cache-review-fixes.patch` | Add further system-cache restore/eligibility behaviour and failed-restore target/draft `llama_memory_seq_rm()` cleanup using slot IDs. Must not restore into or clear committed state while a stateful session owns it. |
| `0107-sys-cache-restore-guards.patch` | Adds `sys_cache_plain()` checks for interventions/LoRA and gates restore with `!slot.task->is_stateless()`, plus `n_past_max` boundary logic. These are cache-eligibility/statelessness guards, **not** a stateful-session-ownership guard. Its failed-restore path removes the slot sequence and clears speculative state; block the restore and cleanup path while stateful ownership is active. |
| `0042-ps5-apr-turbo.patch` | Changes Qwen4 Kpool graph reservation and runtime storage/sequence behaviour; retain the explicit re-pooling/reallocation gate in WP0/WP4. |
| `patches/fleet/*.patch` (app build only) | `build-app.sh:72` applies ten RPC-worker patches after the top-level patch set. A targeted read-only scan of the fleet patch files found no direct sequence-ID copy/remove/save/load API calls or `prompt_clear()` additions. `fleet/0009-rpc-park-state-on-the-server.patch` does add remote RPC tensor-state parking to worker files, while `fleet/0010-rpc-no-flash-attention-over-kv-rows.patch` changes the RPC backend's flash-attention-over-K/V-rows capability. Treat the park feature as an existing remote storage mechanism—not the proposed RAM clone—and prove RPC/parking unreachable or disabled for the local PS5 Vulkan stateful v1 configuration. This targeted scan is not a complete call-graph or effective-tree certification. |

The additional patch sites checked for this revision include: `0009` (`server-context.cpp`, intervention-triggered `prompt_clear()` in slot release and response construction); `0010` (`checkpoint_kept()` and the `n_ctx_checkpoints` / `-ctxcp 1` interaction); `0015` (sequence-state parking APIs and `seq_rm(dest_seq_id, -1, -1)` during non-append state restore); `0016` (`server-park.h` slot parking/clear paths); `0096` (system/tools prefix sequence save/restore via `llama_state_seq_save_stream()` / `llama_state_seq_load_stream()`); and `0107` (`sys_cache_plain()`, `!slot.task->is_stateless()`, `n_past_max`, failed-restore `llama_memory_seq_rm()` and speculative-state clear). The `0107` conditions do not test whether a stateful session owns the target sequence. The app-build fleet overlay was also enumerated; the targeted scan found no direct seq-ID copy/remove/save/load API additions, but `fleet/0009` provides remote tensor-state parking behind RPC feature configuration. These are confirmed relevant patch additions, not a claim that every caller is reachable in the default app configuration; WP2/WP4 must record each feature guard and actual reachability in the effective build.

This is an **initial confirmed list**, not a claim that every patch in the globs has been exhaustively audited. Before implementation, enumerate every top-level patch and every app-build fleet patch in application order, inspect each hunk that touches sequence/memory/state APIs, and record its feature guards/configuration reachability. Any patch-added `prompt_clear`, `seq_rm`, `try_seq_rm`, `seq_cp`, `seq_add`, `llama_memory_seq_rm`, state park/save/load/restore API, checkpoint-retention rule or cache-lineage callback must have a stateful ownership policy. Specifically include introspection interventions (`0009`), the single-checkpoint path (`0010`), device-resident partial sequence state (`0015`), RPC slot parking (`0016`), system-cache save/restore (`0096`, `0098`, `0105`, `0107`), and the remote RPC tensor parking feature (`fleet/0009`). If a feature is guaranteed disabled while owned, prove the effective option and all alternate entry paths; do not rely on a UI toggle or a comment in the patch.

## 7. WP3 — Persistent session ownership, atomic queue admission and DRAINING

**Goal:** Guarantee that no ordinary request or background task can modify committed sequence 0 during or between stateful turns, without deadlocking the worker/main-thread design.

### 7.1 Session ownership and route policy

When a stateful session becomes `OWNED`, ordinary inference must be rejected by default for the lifetime of that ownership, including the gaps where transaction state is `IDLE`. An explicit session close/reset may release ownership only after resident state is safely discarded or made available for ordinary mode. An explicitly authorized ordinary-mode takeover must transition the state to `REBUILD_REQUIRED` and force canonical reconstruction before the next stateful turn.

Read-only endpoints are permitted only after proving they do not clear, save/restore, allocate against, shift, evict or otherwise mutate the stateful context. HTTP GET does not automatically mean safe.

Inventory all inference/mutation/background routes, including completions, infill, embeddings, rerank, realtime/audio, TTS, decision, LoRA mutation, slot save/restore/erase, prompt-clear, idle cache, model sleep/reload and any deferred-task mechanism. Classify as read-only, transaction-scoped control, incompatible/rejected, or internal-only.

### 7.2 Queue admission and FIFO boundary

- Gate both `server_queue::post()` overloads under the queue/task mutex.
- On stateful admission, atomically establish the admission boundary, record the operation/task identity, set transaction `DRAINING`, and retain the accepted stateful task in a dedicated pending member.
- Tasks accepted before that boundary remain ahead of the stateful task and are allowed to finish in FIFO order. The currently running generation must continue its remaining decode steps; DRAINING blocks new incompatible admissions, not the decode work needed to finish the earlier request.
- New incompatible tasks after the boundary are rejected with an explicit status.
- Do not use `push_front` to jump the stateful task ahead of already accepted work.
- The main-loop wake condition must include the pending stateful member so the transaction cannot be stranded when ordinary queues become empty.
- The main thread activates the pending operation only after all earlier accepted tasks have drained, the public slot is idle, the worker is not busy, and no incompatible deferred/unhandled task can run ahead.
- The worker never blocks synchronously waiting for the main thread during `yield_to_queue()`.
- Do not decline the pending stateful task from a main-thread non-yielding path. Generic decline/requeue behaviour is not the pending-task storage mechanism.

### 7.3 Multi-task post must be atomic

For `server_queue::post(std::vector<server_task>&&)`, perform a complete validation pass under the mutex before any `push_*`, `cleanup_pending_task()` or other mutation. If any task makes the vector invalid under the current ownership/admission policy, reject the vector as a whole (or apply a separately specified atomic cancellation contract); never leave a half-inserted batch.

### 7.4 Cancellation and shutdown

- If `CANCEL` removes the pending stateful task while transaction state is `DRAINING` and its ID matches `txn_task_id`, atomically clear the pending member, reset `txn_task_id`, and return transaction state to `IDLE`. Preserve session ownership (`OWNED`) unless the session-close protocol explicitly says otherwise.
- Apply equivalent cleanup to pending tasks in unhandled/deferred queues and races where activation occurs concurrently with cancellation.
- Once `ACTIVE`, only cancellation scoped to the current operation may act. A generic cancellation must not cancel unrelated work or clear session ownership.
- Define shutdown so it wakes queue condition variables and any persistence-wait state. The main/worker threads must not wait indefinitely for a missing Konvo acknowledgement. Shutdown with unresolved persistence or sequence work ends in `RECONCILE_REQUIRED`/`REBUILD_REQUIRED`, not falsely clean `IDLE`.

### 7.5 Acceptance evidence

- Deterministic tests for both post overloads in every state.
- Atomicity test: a multi-task vector with one forbidden member inserts/cleans up none of its members.
- Race: stateful admission during active ordinary generation; the prior generation completes, earlier queued tasks drain in order, and no later incompatible task enters.
- Cancellation of a pending DRAINING task resets the transaction reservation without releasing session ownership.
- Cancellation racing main-thread activation has one deterministic winner and no stranded pending marker.
- Worker callbacks never block waiting for main-thread progress.
- Main-loop wakeup observes a pending stateful member even with empty ordinary queues.
- Deferred/unhandled queue and shutdown fault tests.
- Full route/task classification with source evidence.

## 8. WP4 — Working-sequence lifecycle, synchronization and Kpool isolation

**Goal:** Perform clone, M4 generation, sequence-1 cleanup and release without changing committed sequence 0.

### 8.1 Synchronization barriers

The main thread regaining control after `yield_to_queue()` is not proof that backend work is finished. The inspected server synchronization path calls `llama_synchronize()` after batch processing when the batch has output; prompt-only or exceptional paths may not pass through the same condition.

The inspected call at `server-context.cpp:4640–4646` synchronizes only when `ret == 0 && has_output`; prompt-only batches and failed batches skip that call. Therefore, returning from `llama_process()` or queue yield is not a sufficient barrier.

Require an explicit, unconditional `llama_synchronize(ctx_tgt)` (or a backend-documented equivalent) at each ownership boundary:
- before `seq_cp(0, 1)`;
- before `seq_rm(1, -1, -1)`;
- after working-sequence removal and before the context is reused;
- on every abort/error transition before attempting cleanup, unless the backend is device-lost/unrecoverable, in which case transition directly to `POISONED`/`REBUILD_REQUIRED` and perform only safe teardown.

The implementation must prove the call is not accidentally bypassed by prompt-only, `ret != 0`, cancellation or early-return branches. Verify behaviour on the actual target backend, including Vulkan. Do not assume that calling `llama_synchronize()` makes an already-failed/device-lost backend safe to mutate.

### 8.2 Working lifecycle and pre-ack cleanup

1. Confirm stateful session is `OWNED`, transaction is `ACTIVE`, and sequence 0 represents the expected canonical version.
2. Explicitly synchronize the target context, including when the preceding work was prompt-only.
3. Clone sequence 0 to sequence 1; bind the generation sampler only to sequence 1.
4. Render/append the persistent current-turn input and explicitly labelled M4 segments to sequence 1 according to Konvo's canonical ordered-segment contract.
5. Generate only on sequence 1 and buffer the response/accepted-token evidence.
6. When generation ends, stop/drain all work associated with the operation.
7. Explicitly synchronize the target context. Detach the sampler from sequence 1. Remove the entire sequence-1 range with `seq_rm(1, -1, -1)`. Synchronize again and verify removal/release before reusing the context.
8. **Only after step 7 succeeds, enter `PERSISTENCE_PENDING`.** Retain the operation's accepted token/framing evidence in the transaction record, but do not retain sequence-1 KV or sampler occupancy across the network acknowledgement round-trip. Session ownership remains `OWNED` and ordinary inference remains blocked.
9. After Konvo's durable acknowledgement is verified, commit the complete persistent turn directly to sequence 0 using the recorded persistent user input, accepted assistant token IDs and canonical framing. This commit must not depend on reading sequence-1 KV.
10. If persistence is explicitly rejected, do not commit the assistant turn. If acknowledgement is ambiguous, transition to `RECONCILE_REQUIRED`; if sequence-0 integrity, cleanup or synchronization is uncertain, transition to `POISONED`/`REBUILD_REQUIRED`.
11. After confirmed persistence and a verified sequence-0 commit, return the transaction to `IDLE` while retaining session `OWNED`.

**Required owner decision:** Confirm the recommendation to remove sequence 1 before entering `PERSISTENCE_PENDING`. It reduces peak KV/recurrent occupancy and avoids keeping disposable inference state alive during a network round-trip.

### 8.3 Kpool and copy safety

- Whole-sequence copy in the inspected hybrid-index path marks destination pool state stale from the beginning. The next decode rebuilds/re-pools destination pooled state.
- Noncompact storage removes compact raw-ring-specific hazards but does not establish that every re-pooling write is isolated from data still owned by sequence 0.
- WP0 must establish the clone/re-pool performance and memory profile. WP4 must still prove sequence-0 integrity under the actual integrated lifecycle.
- Do not claim the clone is safe merely because it returns successfully, because Kpool is noncompact, or because sequence 1 is later removed.

### 8.4 Context-clearing, caches and idle sleep

Add an explicit compatibility matrix and guard policy for each mechanism:

| Mechanism/path | Required stateful policy |
|---|---|
| `cache_idle_slots` path | Force `false` in stateful mode before output-limit/common initialization; verify final effective value |
| `try_clear_idle_slots()` | Add explicit stateful ownership guard. Do not assume `cache_idle_slots=false` disables this separate helper. Even if the sole active slot is currently skipped because it is processing, future call states must not clear committed sequence 0. |
| `prompt_clear()` and all callers | Inventory every upstream and patch-added caller, with its session/transaction state. The upstream definition/caller list in this row is only a baseline; patch 0014 adds further prompt-clear calls in exception/abort paths, and other patches add direct memory removals that do not call `prompt_clear()`. Apply the full effective patch stack and search the resulting tree. Full-sequence removal semantics differ from partial removal; verify the pinned API contract rather than assuming every `seq_rm` can fail. No ordinary idle/error/reset path may clear sequence 0 while it is owned. |
| RAM prompt cache / idle slot cache | Determine whether it can save, restore, evict or clear committed sequence 0; permit only if isolated and versioned. |
| Disk prompt cache / system or learned-anchor cache | Audit compatibility and restore/eviction effects. Include `0096` system-prefix save/restore plus `0098`, `0105` and `0107` restore/cleanup paths. This is not authorization to use SSD transaction snapshots; existing unrelated prompt-cache features are not automatically disabled without evidence. Any save/restore that can target the owned slot must be disabled, proven unreachable, or explicitly sequence/version-isolated while stateful-owned. |
| Slot checkpoints/save/restore | Reject while stateful-owned unless an explicit committed-only protocol is designed and tested. No working sequence state may be restored into sequence 0. |
| Automatic idle sleep/model unload/reload | Disable while a stateful session owns resident state, or transition the session to `REBUILD_REQUIRED` before unloading. Never silently reload and claim sequence 0 remains resident. |
| Memory-pressure cleanup / KV-space retry | Must not call a generic idle-clear path that can erase committed state. Reject or rebuild through a stateful-aware path. | 
| `update_slots()` fatal decode-error and abort handling | Explicitly guard `server-context.cpp:4648–4695`, especially the error branch at `L4672–4684`. For `ret < -1`, `ret == -1`, or `n_batch == 1 && ret == 1`, intercept **before `slot.release()` at `L4675`**, not merely before `prompt_clear()` at `L4679`; do not emit the ordinary release/idle callback or let the generic path clear sequence 0. Transition session ownership to `POISONED`/`REBUILD_REQUIRED`. Also classify `ret == 2` (`L4667`, currently a TODO) explicitly as an abort/error outcome rather than allowing it to be treated as KV-space exhaustion and fall through to the `try_clear_idle_slots()` retry path at `L4689`. The stateful guard on `try_clear_idle_slots()` remains mandatory for any eligible retry path. Synchronize before state mutation if the backend remains operable; on device-lost/unrecoverable failure, perform only safe teardown and require a fresh context/rebuild. |

`try_clear_idle_slots()` is a separate path from the `cache_idle_slots` save/clear behaviour. Both need explicit handling.

### 8.5 Acceptance evidence

- Backend synchronization tests for prompt-only, decode, cancellation and error paths, including proof that explicit synchronization runs even when the normal server branch skips it (`!has_output` or `ret != 0`).
- WP0/WP4 prompt-only regression: prompt-only batch → explicit synchronize → sequence clone → working sequence removal → explicit synchronize; verify no outstanding backend work or sequence-0 divergence.
- Fatal `update_slots()` decode-error injection for `ret < -1`, `ret == -1`, and `n_batch == 1 && ret == 1`; verify interception occurs before `slot.release()` and `prompt_clear()`, the normal release callback is not emitted, and the state becomes `POISONED`/`REBUILD_REQUIRED`.
- Explicit `ret == 2` abort-path test; verify it is classified as abort/error and cannot fall through into generic KV-space retry/idle-slot clearing.
- Sequence-0 control-versus-experiment integrity test after clone, divergent decode, cancellation and sequence-1 removal.
- Pooled Kpool state is included in the integrity argument; ordinary KV-only comparison is insufficient.
- Sampler attach/detach evidence for all exits.
- Repeated transactions show no sequence-1 cell, sampler, cache or memory accumulation.
- Instrumentation proves sequence 1 and its sampler are absent for the entire `PERSISTENCE_PENDING` interval.
- Cache/prompt-clear/sleep/pressure path inventory proves no unguarded route can clear or restore sequence 0.

## 9. WP5 — Konvo M4 contract, accepted-token handling and persistent-turn commit

**Goal:** Make generation input semantics explicit and ensure the application-visible accepted turn and sequence-0 contents are exactly consistent.

### 9.1 Konvo must label M4; PS5LM must never infer it

Konvo supplies explicit ordered prompt segments or an equivalent typed representation. At minimum, each segment must identify:
- stable segment/operation identity;
- semantic kind: committed base, persistent current-turn input, or ephemeral M4;
- role/channel/rendering metadata where relevant;
- exact order and insertion position in the canonical rendered prompt;
- content or authoritative token/rendered representation;
- persistence policy (`persistent` or `ephemeral`).

The exact wire field names are a separate protocol design decision. This document does not prescribe an API route or schema that has not been agreed. The required semantics are:
- M1+M2 are already represented in committed sequence 0.
- Current player/user input is persistent current-turn material.
- M4 is explicitly identified as ephemeral and may be inserted at the renderer-defined point among the prompt segments.
- Generation sequence 1 receives the canonical ordered rendering of persistent current-turn input plus M4.
- Sequence 0 commit receives the canonical persistent current turn and accepted assistant turn, with all M4 segments excluded.

Konvo's canonical renderer/prompt builder is authoritative for ordering, role/channel framing and end-of-turn rules. PS5LM must not classify M4 based on text content, role-name guesses or message position.

### 9.2 Token/output acceptance

- Initial prototype uses `stream=false`; no partial response bytes reach Konvo/user before stop-boundary acceptance is determined.
- Maintain an authoritative ordered capture of sampled token IDs and corresponding output pieces/metadata.
- If a stop string begins within a token's output piece, discard that entire token and every later token. Do not emit/commit a partial token.
- Any indentation/formatting truncation or other byte-based mutation must be adapted to the same token-boundary policy or disabled.
- Construct final visible content and canonical assistant framing from the surviving accepted token pieces. `slot.generated.text` is not the authoritative commit record.
- Preserve channel/framing tokens according to the model's canonical renderer; they are not necessarily visible text.
- Ensure EOS/EOT closure is not duplicated.
- Explicitly handle the final sampled token if it was not decoded into sequence 1's KV by the ordinary generation loop. Do not assume generation completion means all accepted sampled tokens are resident.

### 9.3 Persistent commit contents

After confirmed application persistence, sequence 0 must be advanced by the complete persistent turn:
1. the current persistent user/player turn input;
2. the accepted assistant token IDs;
3. the canonical role/channel/separator/end-of-turn framing required by Konvo's renderer.

M4 is never appended to sequence 0. Do not implement commit as merely appending an assistant close token or assistant text while omitting the user turn. The commit renderer/tokenizer must reproduce the canonical persistent conversation suffix exactly.

The commit procedure must use the operation's retained accepted-token record and the agreed canonical renderer/framing contract; it must not read or depend on sequence-1 KV because sequence 1 is already removed before `PERSISTENCE_PENDING`. It must account for the final sampled token and any framing markers. It must avoid duplicating the user turn if a rebuild already incorporated the operation. After replaying/decoding the full persistent turn onto sequence 0, call an explicit unconditional `llama_synchronize(ctx_tgt)` (including when the commit batch is prompt-only), then verify sequence-0 token/context version and only then return the transaction to `IDLE`. Do not rely on the server's conditional `if (ret == 0 && has_output)` synchronization path for a prompt-only commit.

### 9.4 Persistence acknowledgement, timeout and ambiguity

Konvo acknowledgement must be tied to stable `op_id` and a verifiable durable persistence/readback condition. A simple transport-level receipt is insufficient if it does not prove the operation is present in canonical chat state.

Use a bounded acknowledgement deadline. The wait must be event-driven/state-based and must not block the queue worker or main thread. **The expiry must be actively scheduled and checked by the server loop even when no HTTP task arrives.** In the pinned queue loop, `server-queue.cpp:359–366` uses a one-second timed wait whose current predicate wakes for new queued tasks or shutdown and then returns to the sleep check; it does not itself evaluate stateful operation deadlines. Add an explicit nearest-deadline wake/check (or an equivalent timer notification integrated with the main loop), and test expiry with a dropped client and no subsequent incoming traffic. Do not assume an elapsed wall-clock deadline will be processed without a wake/check path. By the time `PERSISTENCE_PENDING` begins, sequence 1 must already have been synchronized, detached, fully removed and verified (see WP4); it must not remain allocated during this wait. On timeout or lost connection:
- mark the operation `AMBIGUOUS`;
- do not append the assistant turn to sequence 0 based on a guessed persistence result;
- retain session ownership and transition to `RECONCILE_REQUIRED` (or `REBUILD_REQUIRED` if safe reconciliation is unavailable);
- block ordinary and subsequent stateful inference until Konvo resolves whether `op_id` was durably persisted and PS5LM has committed/rebuilt to the matching canonical version.

**Important:** Do not release to ordinary `IDLE` on timeout. Konvo may have saved the turn even though the acknowledgement was lost; sequence 0 may therefore be behind canonical history.

### 9.5 Acceptance evidence

- Contract tests proving M4 labels, segment ordering and persistence flags survive request rendering.
- Golden prompt/token tests showing generation includes M4 and sequence-0 commit excludes it.
- Stop-string tests wholly between tokens, exactly at boundaries and beginning/ending inside a token output piece.
- EOS/EOT, max-token, cancellation and formatting/indentation tests.
- Exact token/framing evidence connecting buffered output, Konvo-accepted content and sequence-0 commit.
- Prompt-only sequence-0 commit batch followed by explicit synchronization before verification and `IDLE`.
- Tests for user-turn inclusion, assistant inclusion, no M4 leakage and no duplicate framing.
- Lost/delayed/dropped acknowledgement tests, including client disconnect after Konvo persists but before PS5LM receives confirmation.
- Assert that sequence 1 and its sampler are already released before `PERSISTENCE_PENDING` starts and remain absent during the ACK wait.

## 10. WP6 — Reconciliation, idempotency, POISONED and canonical rebuild

**Goal:** Ensure every failure leads to a deterministic state and no duplicate or missing canonical turn can silently contaminate the next operation.

### 10.1 Operation identity and deduplication

- Konvo creates and durably records a stable unique `op_id` for each persistent turn operation. Retries of the same logical operation reuse the same ID; a new logical turn gets a new ID.
- PS5LM keeps a bounded in-RAM recent-operation record (including at least `last_committed_op_id`, session epoch/context version and result) to make same-process retries idempotent while the same resident sequence-0 version exists.
- A matching retry must return the recorded outcome and must not append the same persistent turn a second time.
- An in-RAM `last_committed_op_id` is **not** durable across PS5LM restart and cannot alone guarantee exactly-once commit across restarts. After restart, resident context is not trusted; PS5LM must reconstruct from Konvo's canonical operation history/version and use Konvo's durable `op_id` record as the authority.
- Bind each operation to the session epoch and expected canonical-history/version so an old retry cannot be applied to a new/rebuilt sequence-0 context.
- Define retention/eviction for the recent-op ring. An evicted ID must not become eligible for duplicate application; consult canonical Konvo state/version before retry commit.

### 10.2 Recovery rules

- Clone failure before any sequence-0 mutation: clean up sequence 1 if safe; otherwise mark POISONED.
- Partial working decode/cancel/graph error: synchronize; do not assume sequence 0 survived shared Kpool writes. Mark POISONED/REBUILD_REQUIRED unless the WP0/WP4 proof covers the exact failure path.
- Persistence explicitly rejected: do not commit the assistant turn; sequence 1 should already have been removed before `PERSISTENCE_PENDING`. Return the transaction to `IDLE` only if sequence 0 integrity and the rejection outcome are both proven. Keep session `OWNED`.
- Persistence ambiguous/timeout: sequence 1 should already have been removed before `PERSISTENCE_PENDING`; if it was not, treat that as a lifecycle violation and clean up only after backend synchronization is proven. Once operation-local resources are conclusively gone, settle at `(session=RECONCILE_REQUIRED, transaction=IDLE)`, keep session ownership and block new inference. If cleanup/quiescence is incomplete, do not set transaction `IDLE`; use `POISONED`/`REBUILD_REQUIRED`. Query/reconcile Konvo by `op_id`; if uncertain, rebuild.
- Sequence-0 commit failure or mismatch: mark POISONED/REBUILD_REQUIRED. Never retry an append blindly.
- Sequence-1 removal/sampler-detach/synchronization failure: mark POISONED/REBUILD_REQUIRED even if user-visible generation completed.
- Server process restart: assume resident context lost; rebuild from canonical Konvo records before stateful use. Rehydrate operation identity from Konvo rather than relying on in-RAM deduplication.

### 10.3 Rebuild

Canonical rebuild must:
- obtain canonical M1+M2 and all durably committed turns from Konvo;
- use the same authoritative renderer/tokenizer contract used by normal generation;
- exclude ephemeral M4 material;
- bind the rebuilt context to a new session epoch/context version;
- verify rendered/tokenized state against canonical version before setting session state to `OWNED` and transaction state to `IDLE`.

No partial rollback or disk-backed snapshot is introduced as a recovery shortcut.

## 11. WP7 — Integrated validation and hardware/model matrix

WP7 expands the WP0 harness into full server/session validation. Test scaffolding can be planned early, but `qwen4exp` readiness is not claimed until the WP0 long-prefix re-pooling/reallocation gate and WP4 isolation tests pass.

### 11.1 Validation order

1. Ordinary KV sequence behaviour in a minimal harness.
2. Qwen3 / Qwen3-MoE.
3. Qwen3.5 / Qwen3.5-MoE.
4. Qwen4EXP with `LLAMA_COMPACT_KPOOL=0`, including long-prefix first-decode/reallocation cases above 1,024 tokens and the WP0 matrix.
5. Compact Qwen4 mode only if separately justified and reviewed; it is not presumed safe.

A pass on Qwen3 or Qwen3.5 does not establish Qwen4EXP readiness.

### 11.2 Fault-injection and operational cases

Cover at minimum:
- queue admission in every session/transaction state;
- active ordinary generation while stateful operation is admitted;
- FIFO drain, both post overloads, atomic multi-task rejection;
- pending stateful cancellation and cancellation/activation race;
- deferred/unhandled tasks and shutdown;
- prompt-only backend work followed by explicit synchronization, clone/remove and post-removal verification;
- clone, re-pooling, dynamic graph reallocation, append, decode, cancellation and mid-graph failure;
- sampler attach/detach and sequence-1 removal failure;
- stop filtering, final sampled token, EOG/EOT framing;
- Konvo persistence success, explicit rejection, delayed ACK, lost ACK after durable save, client disconnect and duplicate retry;
- prompt_clear, try_clear_idle_slots, cache restore/eviction, memory pressure, slot save/restore and idle sleep;
- PS5 process restart and canonical rebuild;
- repeated transactions and memory/cell accumulation.

### 11.3 Required evidence

Each model report records model filename/hash, PS5LM commit, llama.cpp gitlink, patch/configuration identity, context and generation settings, exact prompt tokens, relevant logs, latency, peak memory/headroom, graph reallocation and pass/fail. No model is marked ready based only on source inspection or a successful short prompt.

## 12. Dependency order and approval gates

**Required order:**

`WP0 feasibility gate → WP1 initialization → WP2 sequence identity → WP3 session/queue ownership → WP4 lifecycle/isolation → WP5 M4/token/commit contract → WP6 recovery/idempotency → WP7 integrated hardware validation`

Protocol design for M4 and persistence acknowledgement must be agreed early enough to inform WP1–WP4 interfaces, even though WP5 owns its complete implementation and acceptance tests.

WP0 may be conducted only as a separately approved throwaway experiment after its numeric thresholds are recorded. If WP0 fails, stop RAM-clone integration and review Approach C before approving WP1–WP4 server integration. WP1 approval also requires recording the v1 CFG rejection policy and the target-only sequence-capacity/draft-context isolation design. WP7 test scaffolding can be prepared in planning, but no runtime work is implied.

Each work package requires:
1. explicit owner approval;
2. source/diff review before execution;
3. scoped implementation only;
4. separately approved build/test/hardware actions;
5. evidence against its acceptance criteria;
6. review before the next package.

## 13. Explicit exclusions and non-goals

- No SSD/disk-backed sequence snapshots or transaction cache.
- No second public server slot.
- No PS5LM-owned story/chat database.
- No MTP/speculative decoding in the initial prototype.
- No streaming response fragments in the initial prototype.
- No assumption that noncompact Kpool alone makes cloning safe.
- No broad change to ordinary PS5LM behaviour outside the explicitly required stateful ownership guards.
- No automatic ordinary-inference fallback while a stateful session owns resident context.
- No blind commit retry after ambiguous persistence or sequence-0 mutation.

## 14. Independent review findings and remaining gates

- Gemini’s focused Revision 2.2 review found the `auto_fkvr` omission, additional active top-level patches, the recurrent planner delta and two lifecycle-tuple omissions; those corrections were carried into Revision 2.3. Gemini’s focused Revision 2.3 review returned **READY FOR OWNER REVIEW**, with the non-blocking note that `build-app.sh:72` also applies `patches/fleet/*.patch`.
- Claude’s independent cross-review identified the omitted `0096-system-cache-persist.patch` and two further planner totals: automatic ubatch step-up at `model_plan.cpp:1355` and the failed-fit diagnostic at `L1394`. Both source findings were independently checked against the pinned PS5LM commit. The `0096` patch adds system-prefix sequence save/restore; the planner totals both need the same additional live recurrent-state unit as the main fit calculations.
- `scripts/build-app.sh:72` was checked at commit `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`: it applies top-level patches plus ten fleet patches. A targeted scan found no direct sequence-ID copy/remove/save/load API additions or `prompt_clear()` additions in the fleet patch files; `fleet/0009` does implement remote RPC tensor-state parking. Full effective-tree and reachability review remains mandatory before WP2/WP4.
- The recurrent planner arithmetic is **3 × `p.state_gib`** in each active stateful fit/step-up/failure total under `n_seq_max=2`, `n_rs_seq=0`, and one checkpoint: two live recurrent sequence units plus one checkpoint reserve. Exact per-model byte coverage—including optional PLE recurrent state—and actual Vulkan/Direct-Memory effects remain **UNVERIFIED** until WP0 is separately approved and run.
- The acknowledgement deadline still requires a guaranteed main-loop wake/check independent of later HTTP traffic. The existing one-second queue wait does not itself expire a stateful operation.

**Current review status:** **READY FOR OWNER REVIEW.** Gemini and Claude review findings have been addressed in this revision. No further broad Phase 0 or focused review round is being requested. This does not authorize WP0 or WP1; owner decisions and explicit package approval remain required.

## 15. Owner decisions required before WP0/WP1 approval

The following are not implementation details to be guessed by an engineer. Record the owner's decision and rationale before the corresponding work is authorized.

| Decision | Recommended starting position | Owner status |
|---|---|---|
| WP0 numeric latency limits | Set a maximum clone + first-decode latency at 32K and at the required 256K context tier / longest viable resident prefix. Choose limits against the actual PS5 user-experience budget before measurement; do not derive them from observed benchmark results. | **OPEN — numeric values required** |
| WP0 minimum memory headroom | Set a minimum free PS5 Direct Memory / backend memory reserve after first decode and during repeated cycles. Must account for normal game/runtime use, not merely harness survival. | **OPEN — numeric value required** |
| WP0 dynamic allocation limits | Set maximum acceptable dynamic graph reallocation count and peak growth/temporary allocation at 32K and 256K. Any allocation failure or backend instability is an automatic fail. | **OPEN — numeric values required** |
| Required target context | Confirm 256K / 262,144-token configured context as the required target tier. If the exact GGUF/planner/hardware cannot reach it, explicitly revise the goal rather than silently reducing the test. | **REQUIRED TARGET — owner confirmation** |
| WP0 launch manifest | Confirm that WP0 must reproduce the exact effective PS5 app launch arguments, environment (including `LLAMA_KV_ROWS_DISABLE`), preset overrides, backend/driver and all memory-relevant options, and must record the resolved `fused_kv_rows` setting plus probe result. | **REQUIRED METHOD — owner confirmation** |
| Recurrent memory planner | Approve correcting every active planner total (`fits_at`, `commit_fit`, automatic ubatch step-up, and failed-fit total) for the additional live recurrent sequence allocation while retaining exactly one prompt-checkpoint reserve; verify unmodeled PLE `P` tensor bytes. | **REQUIRED WP1 CHANGE — owner confirmation** |
| Stateful prototype v1 CFG policy | Reject CFG in v1. Supporting CFG requires a separate internal-sequence ownership design and tests. | **RECOMMENDATION — owner confirmation required** |
| Pre-ACK working-sequence cleanup | Drain, synchronize, detach sampler, remove sequence 1, synchronize/verify, then enter `PERSISTENCE_PENDING`; retain only accepted-token/operation evidence during the network wait. | **RECOMMENDATION — owner confirmation required** |
| Konvo durable operation contract | Konvo must persist stable `op_id` identity and provide durable lookup/readback/reconciliation. ACK must bind `op_id`, session/chat identity, canonical history version and the exact accepted turn or its verifiable digest. A transport receipt alone is insufficient. | **OPEN — protocol agreement required** |
| Authoritative renderer and EOT framing | Define one authoritative renderer/tokenization contract for the target model family. Specify roles/channels/separators/EOS/EOT handling, assistant prefix and whether Konvo supplies canonical serialized suffixes/token IDs or PS5LM reproduces them with golden parity tests. | **OPEN — protocol/model decision required** |

**Claude-proposed WP0 starting values — NOT MEASURED, NOT OWNER-APPROVED:** clone plus first decode ≤5 seconds at 32K; ≤15 seconds at the 256K tier / longest viable resident prefix; at least 0.75 GiB remaining memory at the lowest point; no allocation failures and no additional graph growth after the first warm-up cycle; 20 repeated cycles with no accumulating memory; and a 4,096-token output margin at the 256K tier. These are an external reviewer’s starting suggestions, not facts about PS5 capability. Two items remain numerically unresolved even under this proposal: Claude did not specify a maximum first-cycle graph-reallocation count or peak temporary growth, and the 0.75 GiB floor is the planner’s existing near-full threshold—not a measured safety reserve for normal game/runtime use. The owner must accept, change or reject each criterion, set the missing first-cycle growth bounds, and define the exact 256K prompt/M4/output budget before WP0.

WP0 must not start until latency, memory-headroom and graph-allocation thresholds are numeric and approved. CFG policy must be recorded before WP1 implementation; pre-ACK cleanup ordering must be recorded before WP4/WP5 implementation. Konvo's durable `op_id` acknowledgement and renderer/framing contract must be settled before WP5 implementation and before any integrated stateful transaction can be considered usable.

### Required Konvo acknowledgement semantics (protocol requirements, not fixed field names)

1. Konvo creates and durably records a stable `op_id` before PS5LM may rely on it; retries of the same logical turn reuse that ID.
2. Persisting an accepted turn is idempotent by `op_id` and cannot create duplicate messages on retry.
3. The positive ACK represents a durable save/readback, not merely receipt of an HTTP request or write-to-memory callback.
4. The ACK binds the `op_id` to the canonical conversation/history version and the exact accepted user/assistant turn (or a deterministic digest plus retrievable readback).
5. PS5LM can query/reconcile an `op_id` after a lost ACK and distinguish at least durably-persisted, definitely-not-persisted, and unresolved/ambiguous outcomes.
6. Konvo's canonical record is authoritative after PS5LM restart. PS5LM's in-RAM recent-op ring/`last_committed_op_id` only protects same-process retries while the matching resident sequence-0 version exists.

### Required renderer/framing agreement

The owner must identify the exact supported model/template versions and the authority for: prompt segment order; role and channel markers; assistant prefix; stop/EOS/EOT semantics; and the persistent suffix used to advance sequence 0. Golden tests must prove that the accepted assistant content shown to Konvo corresponds to the same accepted token IDs/framing replayed into sequence 0. No assumption that a plain text response can always be losslessly re-tokenized into the same canonical assistant turn is allowed.

## 16. Additional source references for Revision 2.3.1

The following pinned-source and PS5LM references support the new requirements. Recheck line numbers against the exact effective patched tree before implementation:

- PS5LM build scripts at commit `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`: `scripts/build-llama.sh` applies top-level patches; `scripts/build-app.sh:72` applies top-level plus fleet patches; `scripts/build-app.sh:78` applies `patches/ftpsrv/*.patch` to ftpsrv only.
- Patch overlay examples: `patches/0009-introspection-logits-and-activations.patch`, `0010-server-only-the-kept-checkpoint.patch`, `0014-decode-bad-alloc-recovery.patch`, `0015-state-in-parts-data-left-on-device.patch`, `0016-server-slots-parked-on-the-rpc-worker.patch`, `0020-server-cache-disk-spillover.patch`, `0029-server-seqrm-fallback.patch`, `0042-ps5-apr-turbo.patch`, `0043-server-cache-disk-fast-io.patch`, `0044-server-cache-disk-incremental.patch`, `0045-server-cache-disk-presave.patch`, `0096-system-cache-persist.patch`, `0098-sys-cache-always.patch`, `0105-sys-cache-review-fixes.patch`, and `0107-sys-cache-restore-guards.patch`, all at PS5LM commit `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`. The app build additionally applies `patches/fleet/0001` through `0010`; this is not a certified exhaustive patched-tree audit.
- Qwen4 recurrent allocation: pinned llama.cpp `src/llama-model.cpp:3187–3205`, `src/llama-memory-hybrid-idx.cpp:41–48`, `src/llama-memory-hybrid.cpp:54–66`, and `src/llama-memory-recurrent.cpp:20–105`.
- PS5 planner: `ps5/app/model_plan.cpp:775–813` (recurrent `state_bytes`), `1052–1101` (state/reserve estimates), `1153–1195` (context candidates and fit), `1351–1362` (automatic ubatch step-up, especially `L1355`), `1392–1397` (failed-fit total, especially `L1394`), and `1459–1498` (actual launch args and preset additions).
- Speculative recurrent rollback count: pinned `common/common.h:417–428`; prompt checkpoint count is separate at `common/common.h:659–664` and `common/arg.cpp:1681–1687`.
- Queue wake/deadline path: pinned `tools/server/server-queue.cpp:283–366`, especially `wait_for` at `L359–366`; the current one-second timeout is for looping/sleep checks, not stateful persistence deadline dispatch.
- Unified-KV fused row path: pinned `src/llama-cparams.h:45–53` (`auto_fkvr` / `fused_kv_rows`) and `src/llama-context.cpp:373–383, 657–716` (environment override, automatic selection, fused-op probe and final `fused_kv_rows` resolution). Record `LLAMA_KV_ROWS_DISABLE` and the final resolved setting in WP0.
- Unified-KV batch path: pinned `src/llama-memory-hybrid-idx.cpp:89–96`; it selects ubatch splitting based on whether the attention memory uses one unified stream.
- Conditional synchronization and sequence-0 commit requirement: pinned `tools/server/server-context.cpp:4640–4646`; add an unconditional barrier after sequence-0 commit decode before verification/IDLE.

## 17. Evidence boundary

This Revision 2.3.1 is a local documentation-only owner-review copy prepared from Revision 2.3, Gemini’s focused review, Claude’s cross-review, and read-only checks of the pinned llama.cpp source, PS5LM patches and build scripts. No repository files were changed; no builds, tests, harnesses or PS5 experiments were performed. The expanded patch-overlay inventory includes the newly confirmed `0096` patch and the app-build fleet overlay, but remains an initial relevant-sites inventory, not a certified exhaustive audit. The planner requirements now cover the main fit, ubatch step-up and failed-fit totals; PLE byte coverage is still unverified. All runtime-safety, planner-accuracy and performance claims remain conditional on the specified validation gates.
