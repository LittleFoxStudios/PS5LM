# Gemini Focused Review — PS5LM Phase 1.0 Revision 2.3

## Review mode and hard constraints

Perform a **read-only, source-backed review** of `PHASE_1_IMPLEMENTATION_SPEC_REV2_3_REVIEW_DRAFT.md` against the supplied PS5LM source tree at commit:

- PS5LM: `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`
- llama.cpp submodule: `d2bceda3de6d61429b885f4f012bc983c6dcfd50`

Do not modify, create, patch, build, test, run a harness, run a PS5 experiment, or claim GitHub branch/commit/push state you did not independently access. You are reviewing supplied source files, not authorizing work. Do not repeat the Phase 0.3–0.11 investigation unless a specific Revision 2.3 claim requires a narrow re-check.

Use explicit evidence labels: **FACT**, **INFERENCE**, **PROPOSAL**, **UNVERIFIED**. Every FACT must identify the exact file and line(s) inspected. Distinguish source-confirmed behaviour from expected feature reachability and from PS5 runtime behaviour. Where source evidence is insufficient, say so instead of filling gaps.

## Primary task

Determine whether Revision 2.3 accurately incorporates the focused findings from the Revision 2.2 review and whether it is now **READY FOR OWNER REVIEW**, or still **READY WITH REQUIRED CHANGES**. Review the entire Revision 2.3 document for contradictions, but concentrate effort on the four change areas below and their interaction with existing WP0/WP1/WP2/WP4 acceptance requirements.

## 1. `auto_fkvr` / `fused_kv_rows` execution-path correction

Verify against the pinned llama.cpp files:

- `src/llama-cparams.h` around lines 45–53.
- `src/llama-context.cpp` around lines 373–383 and 657–716.

Check whether:

1. `auto_fkvr` exists in `llama_cparams`.
2. `fused_kv_rows` is initially false.
3. `LLAMA_KV_ROWS_DISABLE` is tested for environment-variable presence (not parsed as a boolean string), and any present value forces `auto_fkvr=false`.
4. Otherwise `auto_fkvr` follows `kv_unified`.
5. `resolve_fused_ops()` initially selects `fused_kv_rows` from `flash_attn`, probes `llm_fused_op_flash_attn_kv_rows_probe`, disables it on a device/backend mismatch, and then clears the temporary `auto_fkvr` flag.
6. The final `fused_kv_rows` value and the probe result/log are the useful runtime observations; explain exactly what WP0 must record. Check that Revision 2.3 does not incorrectly imply that `auto_fkvr` remains true after resolution.

Assess whether the specification's unified-vs-non-unified comparison is adequate and whether the untouched control and clone experiment both remain on identical stateful unified-KV settings. Identify any missing launch/environment variables or required diagnostics.

## 2. Top-level PS5LM patch overlay inventory

Verify the build path and the exact patch hunks at PS5LM commit `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`:

- `scripts/build-llama.sh` and `scripts/build-app.sh` — confirm which patch glob(s) they apply and order.
- `patches/0009-introspection-logits-and-activations.patch`
- `patches/0010-server-only-the-kept-checkpoint.patch`
- `patches/0014-decode-bad-alloc-recovery.patch`
- `patches/0015-state-in-parts-data-left-on-device.patch`
- `patches/0016-server-slots-parked-on-the-rpc-worker.patch`
- `patches/0020-server-cache-disk-spillover.patch`
- `patches/0029-server-seqrm-fallback.patch`
- `patches/0042-ps5-apr-turbo.patch`
- `patches/0043-server-cache-disk-fast-io.patch`
- `patches/0044-server-cache-disk-incremental.patch`
- `patches/0045-server-cache-disk-presave.patch`
- `patches/0098-sys-cache-always.patch`
- `patches/0105-sys-cache-review-fixes.patch`
- `patches/0107-sys-cache-restore-guards.patch`

For each patch, validate the relevant function/hunk, classify the effect (prompt clear, sequence removal/copy/add, state park/save/load/restore, recurrent checkpoint policy, cache eligibility or cleanup), and identify the stateful ownership guard required. Specifically check:

- `0009`: the intervention-related `prompt_clear()` paths; whether stateful mode must reject/disable interventions or separately guard those clears.
- `0010`: the `checkpoint_kept()` behaviour when `n_ctx_checkpoints=1`; ensure the retained prompt-checkpoint reserve in the planner matches what runtime can preserve, and keep `n_ctx_checkpoints` distinct from recurrent `n_rs_seq`.
- `0015`: new sequence-state park APIs, append/replace restore semantics and destination-sequence cleanup.
- `0016`: `server-park.h` slot parking / `prompt_clear()` paths and their true feature/reachability guards. Do not claim a default path is active merely because the patch is applied.
- `0107`: whether `sys_cache_plain()` and `!slot.task->is_stateless()` actually check stateful session ownership (they should be treated separately); include failed-restore `llama_memory_seq_rm()` and speculative-state clearing.
- The previously identified cache patches (`0020`, `0043`, `0044`, `0045`, `0098`, `0105`) and `0014` / `0029` must remain in scope.

Do not certify the inventory as exhaustive unless you have actually searched every top-level patch in lexical application order and every relevant resulting call site. If that cannot be done from supplied files, say the exact remaining audit is still required.

## 3. Recurrent-memory planner arithmetic

Check against:

- Pinned `src/llama-model.cpp` around 3187–3205.
- `src/llama-memory-hybrid-idx.cpp` around 41–48.
- `src/llama-memory-hybrid.cpp` around 54–66.
- `src/llama-memory-recurrent.cpp` around 20–115.
- PS5LM `ps5/app/model_plan.cpp` around 775–814, 1052–1102 and 1180–1195.

Validate the complete allocation chain:

1. `recurrent_rs_size = max(1, cparams.n_seq_max)` for the Qwen4 hybrid-index path.
2. That size is passed as recurrent `mem_size`, used for `cells.resize(mem_size)` and R/S tensor rows `mem_size * (1+n_rs_seq)`, and any conditional P/PLE tensor rows are included where applicable.
3. Unified KV does not shrink that recurrent allocation.
4. `ModelInfo::state_bytes` / `p.state_gib` in the planner is a per-sequence estimate and determine exactly what it includes, particularly whether optional PLE P tensors are represented.
5. The current planner's live-state term and `reserve_for()`'s existing prompt-checkpoint reserve each contribute one `p.state_gib` in the `fits_at()` / `commit_fit()` total.
6. Under the stated v1 assumptions (`n_seq_max=2`, effective `n_rs_seq=0`, `-ctxcp 1` retained), is the modeled recurrent total correctly described as current `2 × p.state_gib` (one live sequence + one prompt-checkpoint reserve) and stateful `3 × p.state_gib` (two live sequences + one prompt-checkpoint reserve), i.e. `+1 × p.state_gib` on the live term only?
7. Does `-ctxcp 1` control prompt context checkpoints rather than `n_rs_seq` recurrent rollback snapshots? Verify the source path producing effective `n_rs_seq=0` with MTP/speculative decoding disabled.

Important: do not approve the `+1 × p.state_gib` as a complete memory estimate if `ModelInfo::state_bytes` omits any recurrent tensor class (including optional PLE P state). Distinguish the exact delta to the existing modeled term from unverified absolute byte accuracy. If the arithmetic is wrong, show the corrected equation and source evidence.

## 4. State tuples and remaining consistency

Review §2.2 and its references throughout the document. Check whether these added tuples are meaningful and complete:

- `(OWNED, WORKING_RELEASE, NOT_SUBMITTED)` during pre-ACK sequence-1 cleanup.
- `(REBUILD_REQUIRED, IDLE, NOT_SUBMITTED)` when rebuild is needed before persistence was sent.
- `(REBUILD_REQUIRED, IDLE, AMBIGUOUS)` when persistence was sent but cannot yet be reconciled.

Check that rebuilding resident context does not itself resolve an ambiguous `op_id`; Konvo's durable record remains authoritative. Check that no cleanup/backend-failure case incorrectly resets the transaction to `IDLE` before quiescence is proven.

## 5. Whole-spec targeted consistency check

Check whether the new facts are correctly reflected in:

- WP0 target launch manifest / environment / logs and pass-fail measurements.
- WP1 internal sequence capacity and planner update.
- WP2 effective patch call-site inventory.
- WP4 sequence cleanup, ownership guards, cache / park / checkpoint paths.
- §14 review status, §15 owner decisions, §16 pinned source references and §17 evidence boundary.

Do not re-audit unrelated historical findings unless a new contradiction appears. Point out any sentence in Revision 2.3 that is now demonstrably false, overconfident, incomplete or internally inconsistent.

## Required output

Return a structured report:

1. **Executive verdict**: `READY FOR OWNER REVIEW` or `READY WITH REQUIRED CHANGES`.
2. **Findings table**: severity, FACT/INFERENCE/PROPOSAL/UNVERIFIED, exact source path/lines, what Revision 2.3 says, and precise correction (if needed).
3. **Patch overlay table**: confirmed paths, feature guards/reachability, stateful policy, and any remaining unsearched patches/call sites.
4. **Recurrent-memory arithmetic**: explicit equation and whether PLE/other recurrent allocations are fully included.
5. **State tuple validation**: identify any missing or invalid tuple.
6. **Owner decisions**: distinguish decisions required before WP0 from decisions required before WP1 / WP4 / WP5.
7. **Final recommendation**: whether the document is ready for owner review only; explicitly state that neither WP0 nor WP1 is authorized by this audit.

No implementation. No build/test/hardware claims. Do not assert GitHub state unless independently verified from the supplied source.
