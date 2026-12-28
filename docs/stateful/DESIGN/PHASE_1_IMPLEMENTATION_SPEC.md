# Phase 1.0 — Detailed Implementation Specification

**Record date:** 2026-12-27  
**Repository:** LittleFoxStudios/PS5LM  
**Branch baseline:** stateful/v0.13.0-restart at 03eaf691c1012f8d4d99e8107eeef0db5ae8151e  
**Pinned llama.cpp:** d2bceda3de6d61429b885f4f012bc983c6dcfd50  
**Status:** PROPOSED DESIGN SPECIFICATION — NOT IMPLEMENTATION APPROVAL

## 1. Purpose and approval boundary

This specification converts the Phase 0.3–0.11 source findings into a bounded implementation plan. It is intended for independent review and owner approval before code changes begin.

It does not authorize implementation, patching, building, tests, runtime changes or submodule changes. The first implementation approval must be explicit and scoped to WP1. Later work packages require review against their stated dependencies and acceptance gates.

The initial implementation target is a single public server slot with two internal sequence identities, using a disposable working sequence for temporary responder context. It is a candidate architecture, not yet a proven safe runtime design.

## 2. Target lifecycle

### 2.1 Ownership model

- Public slot 0 remains the only externally visible server slot.
- Internal sequence 0 is the committed context (M1+M2).
- Internal sequence 1 is the temporary working context.
- A transaction clones sequence 0 into sequence 1, appends the current M4 input to sequence 1, and generates only against sequence 1.
- The response remains buffered until the application has accepted and persisted it.
- On acceptance, PS5LM commits only the accepted assistant token sequence to sequence 0, using the canonical role/channel/framing contract.
- Sequence 1 is fully removed before the transaction is released.
- If any operation leaves sequence 0 or sequence 1 uncertain, transition to a poisoned/rebuild-required state and reconstruct from Konvo's canonical data.

### 2.2 Transaction states

Use an explicit server-level state machine. The following names are proposed and may be adjusted during implementation so long as the invariants remain intact:

- IDLE: no stateful transaction owns the server.
- DRAINING: a stateful request has reserved admission; an already-running ordinary task may finish, but new incompatible tasks are rejected.
- ACTIVE: stateful work owns the server and only explicitly permitted read-only or transaction-scoped operations may proceed.
- RELEASING: generation has stopped; sequence cleanup and commit/recovery decisions are in progress.
- POISONED: retained inference state cannot be trusted.
- REBUILD_REQUIRED: the server must rebuild context from application-owned canonical state before accepting more stateful work.

A stateful request accepted during ordinary work must be retained as a pending transaction. It must not run merely because the worker requeues an unhandled task. The main server loop activates it only after the ordinary slot has completed, the worker is not busy, and no incompatible deferred task can run ahead of it.

### 2.3 Required invariants

1. There is never more than one public server slot.
2. There is never more than one stateful transaction in flight.
3. Sequence 0 is not used for temporary M4 generation.
4. Sequence 1 is never exposed as a public slot or public sequence identifier.
5. No incompatible inference, mutation, slot operation or background task can modify the server while the stateful transaction owns it.
6. The worker never blocks waiting for the main thread while the main thread is in a queue-yield operation.
7. No response bytes are streamed before stop-boundary acceptance is known.
8. Only accepted token IDs, with exact canonical framing, may be appended to sequence 0.
9. Sequence 1 is fully removed before returning to IDLE.
10. If committed-state integrity is uncertain, rebuild from Konvo; do not attempt an unproven partial rollback.
11. SSD/disk-backed snapshot caching is excluded.
12. MTP/speculative decoding remains disabled until separately proven.

## 3. Work packages

### WP1 — Common initialization and internal sequence capacity

**Goal:** Configure two internal sequence identities while preserving one public server slot and ensuring unified KV is the effective runtime configuration.

**Primary source touch points:**
- common/common.h — common parameter structure and default semantics (pinned source currently has kv_unified default false near line 601).
- common/common.cpp — common_context_params_to_llama() (approximately lines 1743–1774); common_init_from_params() conversion, fitting, sampler allocation and context creation sequence (approximately lines 1321–1391).
- tools/server/server-context.cpp — server_context::load_model(), especially the call to common_init_from_params() (approximately lines 1224–1330).
- ps5/app/model_plan.cpp — base model-plan arguments and appended preset arguments (approximately lines 1459–1498).
- PS5LM compact Kpool planner logic in ps5/app/model_plan.cpp — ensure planner estimates match the effective compact/noncompact mode.

**Proposed design:**
1. Preserve params.n_parallel=1 so the server continues to construct exactly one public slot.
2. Add an explicit internal sequence-capacity field/override to the common initialization path. Do not overload public n_parallel to achieve two internal sequences.
3. Apply the override to cparams.n_seq_max after common_context_params_to_llama() has produced cparams and before common_fit_apply, sampler-array allocation, or llama_context creation. The implementation must trace the exact current ordering and ensure all later consumers see the same value.
4. Set params_base.kv_unified=true in stateful mode before common_init_from_params().
5. Ensure the effective kv_unified setting cannot be undone by preset argument ordering. Enforce the stateful invariant after preset parsing/merging at the point where the final parameters are known.
6. Set params_base.cache_idle_slots=false in stateful mode to prevent the unified-KV idle-slot path from clearing retained sequence state.
7. Keep the non-stateful/default path unchanged.
8. Update planner estimates so compact-indexer formulas are not applied when LLAMA_COMPACT_KPOOL=0. Planner estimates must match the effective runtime configuration.

**Required acceptance evidence:**
- One public server slot is still created.
- cparams.n_seq_max is 2 before sampler arrays and llama_context are created.
- Both sequence IDs map to the intended unified stream.
- kv_unified is true after all argument/preset processing in stateful mode.
- cache_idle_slots is false in stateful mode and unchanged outside stateful mode.
- Non-stateful startup arguments and behaviour remain unchanged.
- Model planner estimates match compact/noncompact configuration.

**Risks / stop conditions:**
- Do not implement a late assignment after sampler/context allocation.
- Do not rely on a preset argument merely being appended early; prove final effective configuration.
- If common initialization cannot carry the override without broad API breakage, stop and propose the smallest alternative before proceeding.
- Do not change default n_parallel or create a second public slot.

### WP2 — Explicit sequence identity and slot accessors

**Goal:** Separate public slot identity from internal llama sequence identity.

**Primary source touch points:**
- tools/server/server-context.h and server-context.cpp — slot/server identity declarations and call sites.
- tools/server/server-context.cpp — sampler attach/detach (currently uses slot.id around lines 468 and 2024–2026).
- tools/server/server-context.cpp — mixed-prompt batch add (currently uses slot.id around line 4562).
- All additional uses of slot.id or equivalent slot identity that are passed to llama sequence/memory/sampler/batch APIs.

**Proposed design:**
1. Keep the public slot ID stable at 0.
2. Introduce explicit accessors or typed identities equivalent to public_slot_id(), committed_seq_id(), working_seq_id() and decode_seq_id().
3. Make the current decode sequence explicit in the transaction/task context rather than deriving it implicitly from slot.id.
4. Replace sequence-sensitive slot.id uses with the appropriate explicit identity.
5. Keep HTTP routing, slot reporting and external slot identity on public_slot_id().
6. Audit every slot.id use. Classify each as public-slot-only, sequence-sensitive, or unrelated. Record the complete audit result with source references.
7. Do not use a generic active_seq_id() abstraction if it hides whether an operation is intended for committed or working state.

**Required acceptance evidence:**
- All llama sequence, memory, batch and sampler call sites use explicit sequence identity.
- Public slot APIs continue to report exactly one slot with ID 0.
- No internal sequence ID leaks into public API responses or slot enumeration.
- A source search/call-site inventory is attached to the WP2 review.

### WP3 — Admission control, queue ownership and nonblocking DRAINING

**Goal:** Prevent unrelated tasks from entering or mutating the server during a stateful transaction, without deadlocking queue worker and main thread.

**Primary source touch points:**
- tools/server/server-queue.h and server-queue.cpp — both post overloads, task queues, mutex and worker handoff (pinned source approximately lines 24–43, 28–74, 143–279).
- tools/server/server-context.cpp — task dispatch, cancellation, deferred-task and main-loop activation paths (approximately lines 2951–3052 and related queue-yield call sites).
- HTTP route registration/handlers for inference, mutation and read-only APIs.

**Proposed design:**
1. Maintain transaction state and pending task identity under the queue/task mutex that protects admission.
2. Gate both server_queue::post() overloads. Return an explicit accepted/rejected result; do not rely on an HTTP handler-only check.
3. Classify every route/task as:
   - allowed read-only;
   - allowed transaction-scoped control, such as cancellation of the currently active transaction only;
   - incompatible inference or mutation, rejected while DRAINING/ACTIVE/RELEASING;
   - internal transaction work, callable only through an internal-only path.
4. Include embeddings, rerank, infill, realtime/audio, TTS, decision, slot save/restore/erase and LoRA mutation in the route/task inventory. Explicitly justify any exception.
5. On stateful admission, atomically reserve ownership and set DRAINING. Retain the accepted stateful task as pending.
6. Permit an already-running ordinary task to finish. Reject new incompatible work after reservation.
7. The queue worker must never wait synchronously for the main thread. During queue yielding, it may decline/defer the pending stateful task and return control to the main thread.
8. The main thread activates the pending stateful transaction only when the ordinary slot is idle, worker busy is false, and no incompatible deferred task can run ahead.
9. Control queue_tasks_unhandled, defer/pop-deferred paths and cancellation cleanup so requeued work cannot cross the stateful ownership boundary.
10. Do not strand an accepted task. Every admission result must correspond to a clear queued, rejected or cancelled outcome.
11. Read-only route exceptions must be genuinely non-mutating; do not infer this from an HTTP method name alone.

**Required acceptance evidence:**
- Deterministic queue tests for admission during IDLE, DRAINING, ACTIVE and RELEASING.
- Race test where stateful admission occurs during an ordinary generation.
- Proof that the ordinary task completes, stateful task waits, and no third incompatible task enters.
- Proof that worker callbacks never block waiting on main-thread progress.
- Tests for both post overloads, deferred/unhandled tasks, cancellation and shutdown.
- Route inventory demonstrates that every task type has a deliberate policy.

### WP4 — Working-sequence lifecycle and sampler ownership

**Goal:** Implement a disposable working sequence without changing committed state.

**Primary source touch points:**
- llama sequence memory API and pinned llama-memory implementation.
- tools/server/server-context.cpp — sampler ownership, prompt/decode batches, cancellation and completion paths.
- PS5LM Kpool implementation and patches, especially sequence copy, stale-pool handling, pooled row ownership, raw storage and cleanup paths.

**Proposed lifecycle:**
1. Enter ACTIVE only after WP1–WP3 invariants hold.
2. Verify sequence 0 is in a committed, internally consistent state.
3. Clone sequence 0 into sequence 1.
4. Bind the current generation sampler to sequence 1 only.
5. Append current M4 prompt input to sequence 1 and decode/generate only against sequence 1.
6. On every completion, cancellation, error and shutdown path, drain active work, detach the sampler from sequence 1 and remove the entire sequence 1 range.
7. Confirm sequence 0 remains unchanged before application acceptance.
8. If clone or decode can rewrite shared pooled state, the design is not safe. Implemented copy-on-write/isolation must be proven; do not treat noncompact storage alone as sufficient.
9. Keep MTP/draft/speculative decoding disabled.

**Required acceptance evidence:**
- A minimal backend harness proves clone, divergent append/decode, cancellation and complete working-sequence removal.
- Hashes/byte comparisons or backend-specific invariants demonstrate sequence 0 has not changed after working-sequence operations.
- The proof covers pooled Kpool state as well as ordinary KV cells.
- Sampler state is attached to sequence 1 during generation and fully detached on all exit paths.
- Repeated transactions show no accumulation of sequence 1 cells or sampler references.

**Hard stop:** If sequence copy/re-pooling can mutate data still owned by sequence 0, stop before integration. Propose a proven isolation fix or defer RAM cloning; do not substitute disk snapshots.

### WP5 — Accepted-token capture, buffering and canonical commit

**Goal:** Make the response and committed inference history derive from the same exact accepted token sequence.

**Primary source touch points:**
- tools/server/server-context.cpp — process_token(), stop-string handling and EOG processing (approximately lines 700–733 and 2084–2210).
- tokenizer/template/rendering and response serialization paths.
- Stateful request/response protocol design and Konvo persistence acknowledgement boundary.

**Proposed design:**
1. Use stream=false for the initial prototype. Buffer the complete response until final acceptance.
2. Capture each sampled token ID and its corresponding output piece in order, including the information needed to distinguish visible text from channel/framing tokens.
3. Apply stop-string detection to the accumulated output pieces while preserving token boundaries.
4. If a stop string begins within a token's output piece, discard that entire token and every later token. Do not emit or commit a partial token.
5. Disable or adapt any indentation/formatting truncation path that can create a byte/token mismatch.
6. Derive final visible content from the surviving accepted token pieces. Do not use slot.generated.text as the authoritative commit record.
7. Preserve canonical assistant role, channel and end-of-turn framing. Ensure EOS/end-of-turn closure is not duplicated.
8. Send the complete buffered response to Konvo for acceptance/persistence.
9. Only after the application confirms the agreed persistence/readback condition should PS5LM append/replay accepted assistant token IDs into sequence 0.
10. Ensure the last sampled token is explicitly incorporated into committed sequence state when the ordinary decode loop did not decode it into KV. Do not assume generation completion means all sampled tokens are already resident in sequence 1 or sequence 0.
11. If the application rejects, times out or cannot confirm persistence, discard sequence 1 and do not commit the assistant turn to sequence 0. If outcome is ambiguous, mark the transaction/context for reconciliation or rebuild; do not blindly replay.

**Required acceptance evidence:**
- Unit tests for stop strings wholly between tokens, exactly at boundaries, and beginning/ending inside a token piece.
- Tests for EOS, stop-token, max-token and cancellation finish conditions.
- Tests for channel/framing tokens and no duplicate end-of-turn closure.
- Byte-for-byte and token-ID evidence that the displayed accepted response corresponds to the sequence committed to sequence 0.
- Tests proving application rejection or ambiguous persistence does not commit an assistant turn.

### WP6 — Poisoned state and canonical rebuild recovery

**Goal:** Define deterministic recovery when the stateful lifecycle cannot prove context integrity.

**Primary source touch points:**
- transaction state machine and cleanup paths from WP3/WP4;
- model/context reload and prompt reconstruction entry points;
- protocol error/operation evidence and Konvo canonical reconstruction contract.

**Proposed design:**
1. Any uncertain clone, partial decode, sampler cleanup failure, unexpected queue execution, sequence removal failure, token commit mismatch or suspected shared Kpool write transitions the context to POISONED.
2. Attempt best-effort working sequence cleanup only after active work is known to be drained.
3. Do not return to IDLE while sequence ownership is ambiguous.
4. If sequence 0 integrity is not independently proven, mark REBUILD_REQUIRED and discard/recreate the inference context.
5. Reconstruct context from Konvo-owned canonical records and the approved renderer/prompt builder.
6. Keep request/operation identity evidence sufficient to prevent duplicate application commits during retry/reconciliation.
7. Do not implement partial rollback or disk-backed snapshots as a shortcut.

**Required acceptance evidence:**
- Fault-injection coverage at clone, append, decode, cancellation, token filtering, app persistence, sequence removal and shutdown boundaries.
- Every injected failure reaches a deterministic safe state.
- No next transaction is admitted while POISONED or REBUILD_REQUIRED.
- Rebuild output is checked against canonical prompt/token construction.
- Duplicate/retry handling cannot append the same assistant turn twice.

### WP7 — Test harness, model matrix and hardware validation

**Goal:** Validate the low-level lifecycle independently before enabling the feature in the complete server.

**Proposed sequence:**
1. Build the smallest backend harness that can create the intended context and exercise sequence 0/1 copy, divergent decode, sampler ownership, sequence removal and failure paths.
2. Test ordinary KV sequence behaviour before Qwen4 hybrid/indexer models.
3. Validate the intended Kpool configuration with compact storage disabled first, while remembering that this does not by itself prove pooled-row isolation.
4. Model validation order:
   - Qwen3 / Qwen3-MoE;
   - Qwen3.5 / Qwen3.5-MoE;
   - Qwen4-EXP with LLAMA_COMPACT_KPOOL=0.
5. Only after correctness tests pass, measure PS5 memory headroom, long-context behaviour, graph growth/reallocation and repeated transaction stability.
6. Keep MTP disabled throughout the initial validation.
7. Record exact model file/hash, context size, runtime/submodule/patch identities, configuration, test steps, logs and measured peak memory.

**Required acceptance evidence:**
- Reproducible harness tests and machine-readable test output.
- No sequence 0 mutation during working operations.
- No residual sequence 1 state after release.
- No queue-admission race or cross-task interference.
- Token/renderer exactness.
- PS5 memory headroom and graph allocation measurements on the actual hardware.
- A clear pass/fail report for each model in the matrix.

## 4. Dependency order

WP1 → WP2 → WP3 → WP4 → WP5 → WP6, with WP7 test scaffolding introduced early and expanded after each package.

WP4 must not be integrated into the HTTP/server lifecycle until WP1, WP2 and WP3 pass their source-level and unit-level acceptance criteria. WP5 must be specified before any assistant-token commit is implemented. WP6 must be present before the first integrated stateful generation can be treated as usable.

## 5. Non-goals and explicit exclusions

- No SSD/disk-backed sequence snapshots or disk-cache transaction mechanism.
- No second public server slot.
- No PS5LM-owned story/chat database.
- No MTP or speculative decoding in the initial prototype.
- No streaming response fragments in the initial prototype.
- No claim that noncompact Kpool mode alone makes cloning safe.
- No implementation of the old Stateful API/patch stack without a separate compatibility review.
- No broad changes to ordinary PS5LM behaviour unless separately justified and approved.

## 6. Review and approval gates

1. Gemini receives this specification and the relevant source files/reports for an independent read-only challenge. Gemini cannot verify GitHub branch or commit state; those facts remain independently checked by the user/ChatGPT.
2. ChatGPT reconciles Gemini findings against the pinned source and identifies unresolved disagreements.
3. The project owner reviews the revised specification.
4. Only then may the owner explicitly approve WP1 implementation.
5. Before each implementation commit, review the complete diff and verify that only the approved work package changed.
6. No build/test execution is implied by this documentation commit. Build and test commands require their own scoped approval under the established workflow.

## 7. Open questions to resolve during review

- Is the cleanest internal n_seq_max override placed in common_params, a dedicated stateful server configuration object, or an explicit common-init argument?
- What is the narrowest configuration seam that guarantees kv_unified=true after presets while leaving normal mode untouched?
- Which read-only endpoints are truly safe while the unified context is stateful-owned?
- What exact application acknowledgement/readback contract will Konvo expose before sequence 0 commit?
- What backend-specific proof is sufficient to establish pooled Kpool copy isolation?
- What is the minimum PS5 memory reserve required for the intended context/model?
- What exact renderer/token format is authoritative for channel metadata and end-of-turn framing?

The specification is ready for independent review, not for implementation.
