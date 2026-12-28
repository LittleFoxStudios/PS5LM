# Phase 1.0 — Detailed Implementation Specification (Revision 1 Review Draft)

**Record date:** 2026-12-27  
**Repository:** LittleFoxStudios/PS5LM  
**Branch read:** `stateful/v0.13.0-restart`  
**Base document:** `docs/stateful/PHASE_1_IMPLEMENTATION_SPEC.md`  
**Base document blob SHA:** `fad2190726dc072369be6447658f7b4ad3f7a7d4`  
**Pinned llama.cpp:** `d2bceda3de6d61429b885f4f012bc983c6dcfd50`  
**Primary PS5LM overlay:** `patches/0042-ps5-apr-turbo.patch`  
**Status:** REVIEW DRAFT — NOT IMPLEMENTATION APPROVAL

> This revision consolidates Claude's and Gemini's independent reviews and the subsequent source-level reconciliation. It is a proposed design correction, not a claim that the implementation or runtime behaviour has been proven.

## 1. Purpose and approval boundary

This document replaces the original Phase 1.0 review draft for purposes of focused independent review. It defines a candidate implementation plan and its acceptance gates. It does **not** authorize source changes, patching, harness creation, builds, tests, hardware experiments, submodule changes, or commits.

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
- `IDLE`: session may be OWNED, but no generation transaction is active.
- `DRAINING`: a stateful operation is admitted and pending; previously accepted work ahead of its admission boundary is allowed to finish in order.
- `ACTIVE`: stateful working-sequence generation is in progress.
- `PERSISTENCE_PENDING`: PS5LM is awaiting Konvo's durable acceptance/readback result; this wait must be bounded and must not block a queue worker or the main event loop.
- `RELEASING`: sampler detach, backend synchronization, sequence-1 removal and commit/recovery finalization are in progress.

The session-ownership state is authoritative for the period between transactions. Returning a transaction to `IDLE` must **not** release session ownership or permit ordinary inference to overwrite sequence 0.

A stateful session open/initialize/close/rebuild protocol is required. Its concrete HTTP route names are not prescribed here; the protocol must identify the session, its epoch/version, and whether a resident context is owned, reconciled, or requires rebuild.

### 2.3 Candidate turn lifecycle

1. Konvo supplies a stateful operation with a stable `op_id`, current persistent user turn and explicitly labelled ordered M4 segments.
2. PS5LM verifies the session is `OWNED`, the transaction is `IDLE`, the operation is not a duplicate, and its prompt/rendering contract is valid.
3. Admission reserves the transaction. Previously accepted tasks that were ahead of this admission boundary drain in FIFO order; new incompatible requests are rejected.
4. The main server thread activates the pending operation only when those earlier tasks have completed, the public slot is idle, and the worker is not busy.
5. PS5LM establishes a backend synchronization barrier, clones sequence 0 to sequence 1, and binds generation sampler state to sequence 1.
6. It renders/appends the current persistent user turn and M4 segments at the exact positions specified by Konvo's canonical renderer, then generates only against sequence 1.
7. The full response is buffered. PS5LM returns the candidate response with operation identity and the exact accepted-token/framing evidence required by the protocol.
8. Konvo persists the accepted turn and returns an acknowledgement that is verifiable by `op_id` (including a readback or equivalent durable confirmation).
9. Only after confirmed persistence does PS5LM commit the complete persistent turn to sequence 0: current user turn + accepted assistant token sequence + canonical framing. M4 is excluded.
10. PS5LM synchronizes backend work, detaches the working sampler, removes sequence 1 completely, validates the resulting session state and returns the operation to transaction `IDLE` while retaining session `OWNED`.
11. If persistence is rejected, ambiguous, timed out, or sequence integrity cannot be proven, sequence 0 is not blindly advanced. The operation enters reconciliation or rebuild as specified below.

This lifecycle is a design target. The exact order of cleanup versus application acknowledgement must be implemented so the working context remains available only as long as necessary and no ambiguous operation can cause duplicate commit.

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
18. An ambiguous persistence outcome does not release the session for ordinary inference or allow the next stateful operation to use stale sequence 0.
19. Every clone, prompt-clear, sampler, cancel, shutdown, cache, idle-sleep and error path has an explicit stateful ownership policy.
20. SSD/disk-backed sequence snapshots remain excluded. MTP/speculative decoding remains disabled for the initial prototype.

## 4. WP0 — Qwen4EXP clone/re-pooling feasibility benchmark (prerequisite gate)

**Goal:** Establish whether RAM-resident sequence cloning is sufficiently safe, fast and memory-efficient to justify server integration. This gate precedes the queue/session integration work.

**Status:** Proposed prerequisite. No harness creation, build or test is authorized by this document.

### 4.1 Target configuration

- Use the pinned PS5LM/llama.cpp source and patch identities recorded in the test report.
- Target **Qwen4EXP** using `LLAMA_COMPACT_KPOOL=0` for the first feasibility run. Noncompact mode is a candidate configuration, not proof of isolation.
- Keep MTP/draft/speculative decoding disabled.
- Keep SSD/disk-backed snapshots out of the harness.
- Use a minimal throwaway backend harness rather than implementing the complete HTTP queue/session lifecycle.
- If the harness cannot exercise the exact PS5LM Kpool path without implementing a portion of WP1, stop and submit the minimum dependency/proposed harness seam for separate approval. Do not silently pull production WP1 or server work into WP0.

### 4.2 Prefix lengths and measurements

Required prefix lengths: 1K, 8K, 16K, 32K and 64K tokens. Add 128K only if supported by the selected model/context configuration and target memory budget. Record the exact token count, not merely the requested nominal size.

At each supported length measure:
- sequence-0-to-sequence-1 clone time;
- first decode latency after clone, including stale-pool re-pooling;
- subsequent decode latency to distinguish one-time re-pooling from steady-state cost;
- peak process/backend memory and remaining PS5 memory headroom;
- graph allocation/reallocation events, including whether runtime graph shape exceeds the initial reservation;
- sequence-1 removal cost and post-removal memory/cell state;
- repeated clone/diverge/remove cycle behaviour.

### 4.3 Integrity test design

Do not rely only on a successful return code or on noncompact storage. Use an untouched control context/sequence with the same model, exact prompt tokens, deterministic decoding settings and backend configuration. After the experimental sequence is cloned, diverged, decoded, cancelled where applicable, synchronized and removed, compare the committed sequence's deterministic next-token/logit behaviour against the untouched control. Where backend-readable K/V and Kpool invariants exist, inspect them as additional evidence. Explain limitations of any comparison; output equivalence alone is not a universal proof of memory isolation.

The test must exercise:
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

Required measurements must include prefix sizes above 1,024 tokens, including the 8K/16K/32K/64K cases above, and explicitly record dynamic reallocation success/failure.

### 4.5 Pass/fail criteria must be set before execution

Before running WP0, the owner must record numeric limits for at least:
- maximum acceptable clone + first-decode latency at 32K;
- maximum acceptable latency at the longest supported target prefix;
- minimum remaining PS5 memory headroom after the first decode and during repeated cycles;
- maximum acceptable reallocation count/peak allocation growth;
- integrity criterion (zero observable divergence from the control for sequence 0 after working-sequence operations).

Do not invent or retroactively relax thresholds after seeing results. A benchmark is **PASS** only if all integrity criteria pass and the predeclared performance/memory limits pass. A failure blocks RAM-clone integration. The next candidate is canonical rebuild (Approach C) or a separately reviewed in-RAM isolation design—not SSD snapshots.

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
- Do not assume `max(current, 2)` is sufficient if CFG or another feature requires additional internal sequences. Either compute the combined required capacity or disable that feature in stateful mode until its sequence use is separately supported. The initial prototype may reject CFG mode if its combined ownership semantics are not proven.
- The earlier `common_fit_apply()` occurs before/around this adjustment in the inspected initialization flow. Because unified KV uses one stream, the fit path may be independent of the larger internal sequence count, but this must be verified from the pinned `common/fit.cpp` and actual call order. If fit depends on the value, adjust the seam so fit and final context allocation agree without changing public slot count.
- If an internal-capacity field is added to `common_params`, explicitly prevent accidental propagation into a draft/speculative context through `common_base_params_to_speculative()` or equivalent conversion. MTP remains disabled, but the parameter contract must still be safe and documented.
- The override must be scoped to the target stateful context. No unrelated context or draft context may inherit two sequences by accident.

### 5.3 Planner and acceptance evidence

- Update `ps5/app/model_plan.cpp` so compact-indexer estimates are not used when `LLAMA_COMPACT_KPOOL=0`.
- Verify final effective `kv_unified=true` and `cache_idle_slots=false` after preset/config processing.
- Verify `cparams.n_seq_max` at the required point before sampler arrays and `llama_init_from_model()`.
- Verify both stateful sequence IDs map to the same intended stream and context capacity is not split as in non-unified mode.
- Verify one public slot remains visible and default/non-stateful startup behaviour remains unchanged.
- Verify the model-fit result is compatible with the final effective stream and sequence configuration.

**Primary source touch points:**
- `common/common.h` (current `kv_unified` default near line 601).
- `common/common.cpp` (CFG adjustment near 1321–1325; sampler/context allocation near 1377–1391; parameter conversion near 1743–1774).
- `common/fit.cpp` (KV stream / fit calculations; inspect exact pinned lines).
- `common/speculative.cpp` (`common_base_params_to_speculative()` and draft parameter propagation).
- `tools/server/server-context.cpp` (`server_output_limits()` near 1232 and `common_init_from_params()` near 1326).
- `ps5/app/model_plan.cpp` (base args/preset merging near 1459–1498 and compact planner estimates).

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

The following are a starting inventory from the pinned source, not permission to mechanically substitute IDs without checking each operation's semantic purpose. Recheck line numbers against the pinned revision before implementation.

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

Before sequence clone, sequence removal, release/reuse, or any operation that assumes backend work is complete, require an explicit synchronization barrier on the relevant target context after the preceding backend work has been drained. Verify how this interacts with Vulkan and all target backends. If synchronization cannot be established or an asynchronous backend failure is reported, do not continue mutating resident state; transition to `POISONED`/`REBUILD_REQUIRED`.

### 8.2 Working lifecycle

1. Confirm stateful session is `OWNED`, transaction is `ACTIVE`, and sequence 0 represents the expected canonical version.
2. Synchronize the target context.
3. Clone sequence 0 to sequence 1.
4. Bind the generation sampler only to sequence 1.
5. Render/append persistent current-turn input and explicitly labelled M4 segments to sequence 1 according to Konvo's canonical ordered-segment contract.
6. Generate only on sequence 1.
7. On every normal completion, cancellation, error and shutdown path: stop/drain active work; synchronize; detach sampler from sequence 1; remove the entire sequence-1 range; synchronize/verify cleanup before reuse.
8. Preserve sequence 0 untouched until the confirmed-persistence commit phase.
9. If any operation might have written shared pooled storage, failed part-way through a graph, or left backend work outstanding, mark the session `POISONED`/`REBUILD_REQUIRED`. A successful `seq_rm(1, -1, -1)` does not by itself prove shared sequence-0 storage was never modified.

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
| `prompt_clear()` and all callers | Inventory every caller and its session/transaction state. Full-sequence removal semantics differ from partial removal; verify the pinned API contract rather than assuming every `seq_rm` can fail. No ordinary idle/error/reset path may clear sequence 0 while it is owned. |
| RAM prompt cache / idle slot cache | Determine whether it can save, restore, evict or clear committed sequence 0; permit only if isolated and versioned. |
| Disk prompt cache / system or learned-anchor cache | Audit compatibility and restore/eviction effects. This is not authorization to use SSD transaction snapshots; existing unrelated prompt-cache features are not automatically disabled without evidence. |
| Slot checkpoints/save/restore | Reject while stateful-owned unless an explicit committed-only protocol is designed and tested. No working sequence state may be restored into sequence 0. |
| Automatic idle sleep/model unload/reload | Disable while a stateful session owns resident state, or transition the session to `REBUILD_REQUIRED` before unloading. Never silently reload and claim sequence 0 remains resident. |
| Memory-pressure cleanup / KV-space retry | Must not call a generic idle-clear path that can erase committed state. Reject or rebuild through a stateful-aware path. |

`try_clear_idle_slots()` is a separate path from the `cache_idle_slots` save/clear behaviour. Both need explicit handling.

### 8.5 Acceptance evidence

- Backend synchronization tests for prompt-only, decode, cancellation and error paths.
- Sequence-0 control-versus-experiment integrity test after clone, divergent decode, cancellation and sequence-1 removal.
- Pooled Kpool state is included in the integrity argument; ordinary KV-only comparison is insufficient.
- Sampler attach/detach evidence for all exits.
- Repeated transactions show no sequence-1 cell, sampler, cache or memory accumulation.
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

The commit procedure must define how already-resident sequence-1 tokens are replayed or reconstructed into sequence 0, including the final sampled token and any framing markers. It must avoid duplicating the user turn if a rebuild already incorporated the operation.

### 9.4 Persistence acknowledgement, timeout and ambiguity

Konvo acknowledgement must be tied to stable `op_id` and a verifiable durable persistence/readback condition. A simple transport-level receipt is insufficient if it does not prove the operation is present in canonical chat state.

Use a bounded acknowledgement deadline. The wait must be event-driven/state-based and must not block the queue worker or main thread. On timeout or lost connection:
- mark the operation `AMBIGUOUS`;
- stop/drain active backend work, synchronize, detach sampler and remove sequence 1 when safe;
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
- Tests for user-turn inclusion, assistant inclusion, no M4 leakage and no duplicate framing.
- Lost/delayed/dropped acknowledgement tests, including client disconnect after Konvo persists but before PS5LM receives confirmation.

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
- Persistence explicitly rejected: do not commit the assistant turn; remove sequence 1; return to transaction `IDLE` only if sequence 0 integrity and operation outcome are both proven. Keep session `OWNED`.
- Persistence ambiguous/timeout: remove sequence 1 when safe, mark `RECONCILE_REQUIRED`, keep session owned and block new inference. Query/reconcile Konvo by `op_id`; if uncertain, rebuild.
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
- prompt-only backend work followed by clone/remove;
- clone, re-pooling, append, decode, cancellation and mid-graph failure;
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

WP0 may be conducted as a separately approved throwaway experiment. If WP0 fails, stop RAM-clone integration and review Approach C before approving WP1–WP4 server integration. WP7 test scaffolding can be prepared in planning, but no runtime work is implied.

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

## 14. Focused-review checklist and open questions

The next Gemini review should focus on whether this revision has correctly incorporated the independent findings and whether the proposed corrections themselves introduce new problems.

1. Verify WP1 ordering against the exact pinned `common_init_from_params()` flow: final `params_base.kv_unified/cache_idle_slots` before `server_output_limits()`, then `cparams.n_seq_max` adjustment after CFG and before sampler/context allocation. Check `common_fit_apply()` implications and CFG capacity semantics.
2. Verify that a common-parameter/internal-capacity addition cannot leak into draft/speculative context conversion.
3. Verify all listed sequence-ID call sites and identify any missing slot scheduler, restore, checkpoint, embedding, shift, batch or sequence mutation paths.
4. Challenge the separation between long-lived session ownership and transaction state, including open/close/rebuild semantics.
5. Challenge queue FIFO admission, pending-task wakeup, multi-post atomicity, DRAINING cancellation reset and shutdown behaviour.
6. Verify the `try_clear_idle_slots()` guard is required independently of `cache_idle_slots=false`; inspect all `prompt_clear()` callers, memory-pressure paths, idle sleep and cache restore/eviction paths.
7. Verify exact synchronization requirements before clone/remove/release on the target backends.
8. Confirm the Kpool initial 256 reservation versus runtime `n_new_g` distinction and whether the proposed WP0 measurements test the correct failure boundary.
9. Challenge the WP0 integrity comparison and whether its pass/fail thresholds are sufficiently measurable and predeclared.
10. Challenge M4 segment semantics, prompt ordering, persistent user-turn commit, final sampled token handling and canonical framing.
11. Challenge persistence timeout/reconciliation and idempotency across same-process retry and server restart; identify whether any exactly-once claim remains unsupported.
12. Identify any missing failure paths, state transitions, invariants, source touch points or test gates.

**Required Gemini report:** concise executive verdict (`READY FOR OWNER REVIEW`, `READY WITH REQUIRED CHANGES`, or `NOT READY`), findings by severity and FACT/INFERENCE/PROPOSAL/UNVERIFIED, exact source references, corrected work-package dependencies, and a list of unresolved owner decisions. Gemini must not claim GitHub branch/commit verification and must not modify files or run builds/tests.

## 15. Evidence boundary

This revision is a documentation-only review draft prepared from the committed Phase 1.0 document, the Phase 0.3–0.11 synthesis, and the two independent review reports. No source changes, builds, tests, harnesses or PS5 experiments were performed as part of this revision. All runtime-safety and performance claims remain conditional on the specified validation gates.
