# Phase 0.3–0.11 — Consolidated Source and Architecture Synthesis

**Record date:** 2026-12-27  
**Repository:** LittleFoxStudios/PS5LM  
**Branch:** stateful/v0.13.0-restart  
**PS5LM HEAD inspected:** 03eaf691c1012f8d4d99e8107eeef0db5ae8151e  
**Pinned llama.cpp submodule:** d2bceda3de6d61429b885f4f012bc983c6dcfd50  
**Primary PS5LM overlay inspected:** patches/0042-ps5-apr-turbo.patch  
**Record type:** Consolidated source-level assessment; not runtime validation

## 1. Executive result

Phase 0.3–0.11 established a sufficiently detailed source-level design direction to begin Phase 1.0 implementation specification work. It did **not** establish that the dual-sequence design is safe on the target PS5 hardware or with the target model.

The current design candidate is:

- **Committed sequence 0:** the stable M1+M2 context.
- **Working sequence 1:** a temporary clone of sequence 0, extended with the current responder-private M4 input and used for generation.
- After the application accepts and persists the generated response, replay only the accepted assistant token sequence into sequence 0 using the canonical framing contract.
- Remove sequence 1 completely before releasing the transaction.
- If sequence isolation, cleanup, response framing, or sequence 0 integrity cannot be proven, mark the context poisoned and rebuild from Konvo-owned canonical data.

The SSD/disk-backed snapshot or cache approach is excluded from the candidate set. The remaining design paths are RAM-resident sequence cloning (candidate A, still requiring proof) and canonical rebuild (recovery path C).

**No implementation is approved by this record.** No C/C++ source, patch, configuration, submodule, test or build files are changed by this work.

## 2. Source identity and evidence boundary

The current branch HEAD and its parentage were checked through GitHub immediately before writing this record. The branch points to 03eaf691c1012f8d4d99e8107eeef0db5ae8151e. Its pinned llama.cpp gitlink is d2bceda3de6d61429b885f4f012bc983c6dcfd50.

The source references below refer to that pinned llama.cpp revision unless explicitly identified as PS5LM code or a PS5LM patch overlay. The principal trace locations are:

| Area | Source locations | Relevance |
|---|---|---|
| Context parameters | common/common.h:601; common/common.cpp:1321–1325, 1377–1391, 1743–1774 | KV-unified default, conversion of common parameters, sequence-capacity propagation and sampler/context allocation order |
| Server model initialization | tools/server/server-context.cpp:1224–1330 | common_init_from_params call site and the point before context/sampler allocation |
| KV stream mapping and sequence copy | src/llama-context.cpp:411–425; src/llama-kv-cache.cpp:148–155, 494–555, 1285–1289 | Unified versus split context sizing, sequence-to-stream mapping and same-stream/cross-stream copy behaviour |
| Queue worker | tools/server/server-queue.cpp:143–279 | Queue callback execution, yielded worker behaviour, unhandled task path and worker busy lifecycle |
| Server sampler and batch sequence IDs | tools/server/server-context.cpp:468, 2024–2026, 4562 | Sampler detach/attach and an additional slot.id batch-add call site |
| Token/output handling | tools/server/server-context.cpp:700–733, 2084–2210 | Stop-string detection, generated-piece accumulation, text truncation and EOG handling |
| Idle-slot cache | tools/server/server-context.cpp:3025–3038 | Unified-KV idle-slot cache save/clear path that can affect the retained context |
| Model-plan arguments | ps5/app/model_plan.cpp:1459–1498 | One public parallel slot, backend sampling and preset arguments appended after base arguments |
| PS5LM compact Kpool overlay | patches/0042-ps5-apr-turbo.patch, around the initial graph reserve change at 3143–3147 | Initial graph reserve cap; not a guarantee that runtime graph growth remains capped |

Line numbers are navigation aids for the pinned revision and must be rechecked if the source revision changes.

## 3. Findings

### 3.1 Internal sequence capacity is separate from public server slots

**FACT —** Server context initialization calls common_init_from_params from server-context.cpp:1326. The common conversion path derives llama context parameters from common parameters; common_context_params_to_llama currently sets n_seq_max from params.n_parallel (common.cpp:1743–1774). Sampler arrays are then sized using cparams.n_seq_max before llama_context is created (common.cpp:1377–1391).

**DESIGN CONSEQUENCE —** A stateful mode cannot create the second internal sequence merely by changing server slot count. Keep the public server parallelism at one and introduce a deliberate internal sequence-capacity override that reaches cparams before sampler arrays and the llama context are allocated.

**FACT —** With kv_unified disabled, llama context sizing divides context capacity by n_seq_max and maps sequence IDs to distinct streams. With kv_unified enabled, sequence IDs map to the same stream and the context is not divided in the same way (llama-context.cpp:411–425; llama-kv-cache.cpp:148–155).

**DESIGN CONSEQUENCE —** The proposed two-sequence/one-public-slot configuration requires kv_unified=true. The effective setting must be enforced after command-line and preset processing so later preset arguments cannot silently undo it.

### 3.2 Idle-slot caching must not clear the retained state

**FACT —** The server task path contains an idle-slot cache path that saves/clears slot state when starting work under unified KV (server-context.cpp:3025–3038).

**DESIGN CONSEQUENCE —** Disable cache_idle_slots in stateful mode. This is a targeted protection for the stateful lifecycle; it is not a decision to disable unrelated prompt-cache functionality globally.

### 3.3 Compact and noncompact Qwen4 Kpool both have unresolved copy risks

**FACT —** In the inspected Qwen4 hybrid-index memory implementation, sequence copy can mark destination pooled state stale and trigger re-pooling. The PS5LM compact Kpool overlay shares pooled rows using reference-counted/representative storage. A re-pooling graph can therefore target pooled storage that is also referenced by the committed sequence unless the implementation proves copy-on-write or otherwise isolates writes.

**INFERENCE —** In compact mode, representative reuse and raw-ring modulo addressing introduce additional alias/collision concerns. These are source-level safety risks, not observed runtime corruption.

**FACT —** Setting LLAMA_COMPACT_KPOOL=0 avoids the compact raw-ring representation but does not, by itself, prove that stale pooled rows will not be rewritten in storage shared with the committed sequence.

**UNVERIFIED —** Actual PS5 graph allocation behaviour, memory headroom, mid-graph reallocation/OOM behaviour and sequence isolation under the target model have not been validated on hardware.

**DESIGN CONSEQUENCE —** Do not label RAM cloning safe until a minimal test proves sequence 0 remains unchanged through clone, divergent decode, cancellation and removal. The noncompact mode is a candidate test configuration, not a safety proof.

### 3.4 The initial Kpool graph reserve cap is not a runtime bound

**FACT —** Patch 0042 caps an initial graph-reserve calculation at 256 in the relevant path. The runtime Kpool build-state path resets n_new, marks stale pools and derives n_new_g without applying that same 256 cap.

**INFERENCE —** The initial reserve cap cannot be treated as a guarantee that later graph shapes or memory allocations remain bounded by 256.

**UNVERIFIED —** Whether a workload with more than 256 stale pools causes an unacceptable Vulkan allocation spike or OOM on PS5 remains unmeasured.

### 3.5 Queue yielding permits concurrent task callbacks

**FACT —** The server queue worker can execute task callbacks while the main thread yields. A task callback that blocks waiting for the main thread can deadlock. Tasks declined during yielding may be placed in queue_tasks_unhandled and later requeued (server-queue.cpp:143–279).

**DESIGN CONSEQUENCE —** Reservation cannot be a simple boolean checked only by the main generation loop. It must gate both queue post overloads and the deferred/unhandled paths, with explicit nonblocking handoff between the worker and main thread.

**DESIGN CONSEQUENCE —** If a stateful request arrives while an already accepted ordinary generation is active, the state machine must enter DRAINING, reject new incompatible work, and retain the stateful task as pending. Only the main execution thread may activate it after the ordinary slot is idle and the worker is no longer busy.

### 3.6 Sequence identity must not be inferred from public slot.id

**FACT —** The current server uses slot.id in places that select a llama sequence, including sampler binding/unbinding and a mixed-prompt batch-add path (server-context.cpp:468, 2024–2026, 4562).

**DESIGN CONSEQUENCE —** Introduce explicit accessors for public slot identity, committed sequence identity, working sequence identity and the sequence selected for the current decode. Audit every sequence-sensitive slot.id use; do not change ordinary public slot identity semantics.

### 3.7 Generated text is not an authoritative token commit record

**FACT —** process_token appends token pieces, handles EOG and truncates generated text at stop-string and indentation boundaries (server-context.cpp:2084–2210). Text truncation does not imply that the underlying token sequence has been truncated at the same logical boundary.

**DESIGN CONSEQUENCE —** The first prototype should buffer the full response (stream=false) and maintain an authoritative ordered list of sampled token IDs and their output pieces. For a stop string whose start overlaps a token, discard the entire overlapping token and all later tokens; do not expose a partial token fragment. Build the final user-visible response and the canonical commit from the surviving accepted tokens, not from slot.generated.text.

**DESIGN CONSEQUENCE —** Channel metadata and model framing tokens must be handled according to the canonical renderer. They are not necessarily ordinary visible text. Avoid duplicate end-of-turn/EOS closure.

### 3.8 MTP/speculative decoding is out of initial scope

**DESIGN DIRECTION —** Disable MTP/draft/speculative decoding for the first stateful prototype. Revisit only after the main sequence lifecycle is proven and draft state can be shown to follow the same ownership and recovery rules.

### 3.9 Application ownership and acceptance boundary

**WORKING CONSTRAINT —** Konvo remains the canonical owner of chat/story history and accepted content. PS5LM owns inference context and operation evidence, not a second story database.

**DESIGN CONSEQUENCE —** Generation completion, application acceptance/persistence, and sequence commit are distinct events. Do not append a generated assistant turn to committed sequence 0 until the application has accepted and persisted it under the agreed protocol. The accepted token sequence must then be replayed/committed with exact canonical framing; merely assuming the final sampled token is already present in KV is unsafe.

## 4. Agreed design direction and exclusions

1. Retain one public server slot.
2. Use two internal sequence identities in unified KV: committed sequence 0 and disposable working sequence 1.
3. Keep Konvo as canonical owner of chat/story records.
4. Exclude SSD/disk-backed snapshot caching from the architecture candidates.
5. Treat RAM-resident sequence cloning as a candidate that still requires isolation proof.
6. Use canonical rebuild from Konvo-owned data as the safe recovery path whenever the retained inference state cannot be proven correct.
7. Disable MTP/speculative decoding in the initial prototype.
8. Use full-response buffering and accepted-token reconstruction for the initial prototype.

These are design constraints for specification work. They do not establish that the underlying llama.cpp/PS5LM sequence implementation is safe.

## 5. Phase 0 exit status

| Area | Status |
|---|---|
| Public slot versus internal sequence capacity | Source path understood; implementation design required |
| Unified-KV requirement | Source-supported design requirement |
| Idle-slot cache interaction | Source path identified; stateful disable required |
| Queue concurrency and admission | Source path understood; implementation design required |
| Sequence identity call sites | Known mandatory sites identified; full call-site audit still required during implementation |
| Kpool sequence-copy isolation | Unproven; blocker for enabling RAM clone |
| Token-exact response commit | Required design defined; implementation and tests pending |
| MTP | Disabled for initial prototype by design |
| PS5 memory and graph allocation headroom | Unverified |
| Actual hardware/model lifecycle | Not tested |

**Tests/builds/runtime:** None were run as part of this consolidated read-only synthesis. This record does not claim a build, test, PS5 run, or model validation.

## 6. Next step

Proceed to Phase 1.0: detailed implementation specification. Split the work into WP1–WP7, define exact source touch points, invariants, dependencies, test evidence and rollback criteria. Submit the specification for independent Gemini review using supplied files, then user review. Implementation remains blocked until the user explicitly approves the first implementation work package.
