# Focused Independent Read-Only Verification — PS5LM Stateful Phase 1.0 Revision 2.2

Review the supplied `PHASE_1_IMPLEMENTATION_SPEC_REV2_2_REVIEW_DRAFT.md` as an independent technical reviewer. This is a focused verification of Claude's latest findings and ChatGPT's source corrections, not a restart of the broad Phase 0 audit.

## Strict review constraints

- READ-ONLY ONLY. Do not edit files, write patches, implement code, build, run tests, or create/run a harness.
- You do not have GitHub access. Do not claim to have verified branches, commits, pushes, GitHub files, or repository state. Use only the source files and patch files supplied with this review.
- Use exact source paths and line ranges from the supplied pinned `llama.cpp` checkout and PS5LM files/patches.
- Label every claim FACT, INFERENCE, PROPOSAL, or UNVERIFIED.
- Do not assume the patch inventory in Rev2.2 is exhaustive. Challenge its accuracy and identify missing active top-level patch hunks.
- Do not infer Tavo compatibility or incompatibility without supplied Tavo/client/API evidence.

## Required source bundle

The review should include, where available:

1. `scripts/build-llama.sh`, `scripts/build-app.sh`, and `scripts/apply-patches.sh`.
2. All top-level PS5LM `patches/*.patch` files at the supplied PS5LM snapshot, especially patches `0014`, `0020`, `0029`, `0042`, `0043`, `0044`, `0045`, `0098`, `0105`, and `0107`.
3. Pinned llama.cpp sources: `common/common.cpp`, `common/common.h`, `common/speculative.cpp`, `common/fit.cpp`, `src/llama-model.cpp`, `src/llama-memory-hybrid-idx.cpp`, `src/llama-memory-hybrid.cpp`, `src/llama-memory-recurrent.cpp`, `tools/server/server-context.cpp`, `tools/server/server-queue.cpp`, `tools/server/server-slot-sched.cpp`.
4. PS5LM `ps5/app/model_plan.cpp` and any current model launch-plan/configuration sample that the owner supplies.

If a required file is absent, state that the relevant finding cannot be conclusively verified. Do not invent its contents.

## Review priorities

### 1. PS5LM patch-overlay completeness

- Confirm how the build scripts apply top-level patches and in what order.
- Review the effective patch set for every added/changed `prompt_clear`, `seq_rm`, `try_seq_rm`, `seq_cp`, `seq_add`, `llama_memory_seq_rm`, sequence-state save/load, cache restore/eviction and checkpoint callback path.
- Challenge the Rev2.2 list of patches and add omissions.
- Distinguish paths that are unconditional from feature-gated paths; identify what must be disabled or guarded while a stateful session owns sequence 0.

### 2. Recurrent-state memory accounting

- Verify the Qwen4 `recurrent_rs_size` calculation from `cparams.n_seq_max` and how `llama_memory_recurrent` uses `mem_size` and `n_rs_seq` to allocate cells and R/S/P tensors.
- Verify the PS5 `model_plan.cpp` `state_bytes`, `state_gib`, reserve and total calculations. Determine carefully whether Rev2.2's proposed incremental accounting avoids both undercounting and double-counting the existing prompt-checkpoint reserve.
- Verify what `-ctxcp 1` controls versus `n_rs_seq`.
- Challenge the effect of `-fit off`: identify which memory fit calculations do or do not affect the PS5 launch.
- State the exact measurement needed on PS5; do not invent a numeric memory value without the target GGUF/config.

### 3. WP0 target and launch reproducibility

- Verify whether the supplied PS5 planner supports a 256K context tier and whether the target GGUF's actual supported context is evidenced.
- Confirm whether 256K should be the required configured context tier and define the longest resident prefix while leaving output/decode headroom.
- Check if the required exact launch manifest captures all memory-relevant values: `-c`, `-fit off`, `-fa`, `-ctk`, `-ctv`, `-b`, `-ub`, `-np`, `-ctxcp`, `-cram`, `--backend-sampling`, `--moe-stream`, `--moe-cache-mib`, cache types, presets and environment variables.
- Confirm that the sequence-integrity control and experiment both use the same unified-KV configuration; a separate non-unified vs unified characterization may measure execution-path effects but must not be the integrity control.

### 4. Unified-KV execution path

- Identify exactly which source paths change when `kv_unified=true`, including sequence-to-stream mapping and hybrid-index batch splitting.
- Claude referred to an `auto_fkvr` path. Search the supplied source bundle for that exact identifier. If not present, say so and request an exact file/line pointer; do not guess its intended meaning.

### 5. Persistence acknowledgement deadline

- Inspect the main queue loop and its condition-variable wait/predicate.
- Determine whether an ACK deadline can expire when the client disconnects and no later HTTP tasks arrive.
- Verify Rev2.2's requirement for an explicit timer/deadline wake/check. Identify a safe main-thread/nonblocking design and required test.

### 6. Sequence-0 commit synchronization

- Check that every commit replay path synchronizes after the persistent user turn + accepted assistant tokens/framing are decoded into sequence 0, including prompt-only batches.
- Confirm verification of the canonical sequence-0 version happens only after synchronization and before transaction `IDLE`.

### 7. Operation result vs. state dimensions

- Verify `AMBIGUOUS` is explicitly an operation result, not a session or transaction state.
- Challenge the listed state/result tuples for pending ACK, positive ACK, rejection, ambiguity, commit success, cleanup failure and restart/rebuild.

### 8. Client adapter contract

- Evaluate the Konvo-specific M4/`op_id`/durable ACK contract.
- For Tavo or any other client, distinguish proven API support from assumptions. Explain why a flat already-rendered prompt cannot reveal M4 provenance without an adapter/structured segment source.

## Required report format

1. **Executive verdict:** READY FOR OWNER REVIEW / READY WITH REQUIRED CHANGES / NOT READY.
2. **Confirmed findings:** severity, FACT/INFERENCE/PROPOSAL/UNVERIFIED, exact source path/lines and required change.
3. **Patch-overlay inventory gaps:** list missing patches and exact added call sites.
4. **Recurrent-memory accounting audit:** formula and any undercount/double-count concern.
5. **WP0 256K/launch-config adequacy:** what is still unknown or missing.
6. **Concurrency/timer/commit synchronization:** exact race or failure path and correction.
7. **State/operation-result consistency:** explicit tuples and unresolved cases.
8. **Tavo/client compatibility:** evidence-backed conclusion only.
9. **Final recommendation:** precisely what must change before owner sign-off, and separately what owner decisions are needed before WP0/WP1.

Do not claim repository verification, tests, builds, runtime safety, 256K PS5 support, memory headroom, or successful graph reallocation unless the supplied evidence actually establishes it.
