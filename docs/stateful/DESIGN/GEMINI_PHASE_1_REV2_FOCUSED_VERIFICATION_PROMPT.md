# Focused Independent Verification — PS5LM Phase 1.0 Revision 2

Review the supplied `PHASE_1_IMPLEMENTATION_SPEC_REV2_OWNER_REVIEW_DRAFT.md` against the pinned llama.cpp source files supplied at commit `d2bceda3de6d61429b885f4f012bc983c6dcfd50` and the PS5LM patch/source excerpts supplied with it.

This is a narrow verification of the corrections to Revision 1. Do not repeat the broad Phase 0 audit unless a new defect requires it.

## Strict constraints

- READ-ONLY ONLY. Do not modify files, create patches, implement code, build, run tests or run hardware experiments.
- You do not have GitHub access. Do not claim branch/commit/push verification.
- Use only supplied files and excerpts. If a source path or line range is not supplied, mark it UNVERIFIED rather than guessing.
- Classify findings as FACT / INFERENCE / PROPOSAL / UNVERIFIED and severity BLOCKER / HIGH / MEDIUM / LOW.
- Do not treat previous reviewers' agreement as proof of runtime safety.

## Verify these exact corrections

1. **WP1 draft-context parameter isolation:** Confirm `common_base_params_to_speculative()` copies `common_params` by value at `common/speculative.cpp:3029`; verify the proposed fix (reset the new internal sequence-capacity field in the speculative result, or use a target-only init argument) prevents propagation to draft contexts. Check the placement of `common_fit_apply()` at `common.cpp:1281`, CFG adjustment at `1321–1325`, and sampler/context allocations at `1377–1391`. Verify unified-KV one-stream fitting at `common/fit.cpp:222, 283`. Challenge the v1 CFG rejection policy.

2. **WP4 fatal decode-error cleanup:** Verify the `update_slots()` error branch at `server-context.cpp:4648–4684`, including `ret < -1`, `ret == -1`, and `n_batch == 1 && ret == 1`, and its `slot.release(); slot.prompt_clear();` behaviour. Is the specified stateful interception before ordinary clear/release sufficient? Identify any additional error path that can erase sequence 0.

3. **Pre-ACK sequence-1 removal:** Verify the proposed lifecycle `ACTIVE → WORKING_RELEASE → PERSISTENCE_PENDING → COMMITTING → IDLE`. Is it sound to drain, synchronize, detach sampler and remove sequence 1 before waiting for Konvo, retaining only accepted-token/operation evidence? Identify any commit step that still accidentally assumes sequence-1 KV is available. Verify explicit rejection, ambiguity, timeout and shutdown handling.

4. **Synchronization:** Verify the server's `llama_synchronize()` conditional at `server-context.cpp:4640–4646`. Does the spec require explicit synchronization in every needed prompt-only, failed-batch, cancel and cleanup path? Are there API/backend caveats or double-sync concerns? Keep device-lost handling distinct from a normal synchronization barrier.

5. **WP0:** Verify that the test explicitly measures dynamic graph reallocation/peak growth when runtime `n_new_g` exceeds the initial 256 reserve cap, and includes prompt-only batch → explicit synchronize → `seq_cp` → `seq_rm` → synchronize/control comparison. Are the integrity controls and measurements adequate?

6. **Consistency scan:** Check for contradictory statements elsewhere in the revision, especially sequence-1 availability during `PERSISTENCE_PENDING`, cleanup timing, CFG status, draft parameter propagation, `prompt_clear()` caller inventory, and owner decision gates.

## Required response format

### 1. Verdict
Choose one: `READY FOR OWNER REVIEW`, `READY WITH REQUIRED CHANGES`, or `NOT READY`.

### 2. Findings
For each finding: severity, classification, exact source path/lines, issue, required correction.

### 3. Contradictions / omissions
List any remaining inconsistent wording, missing call sites or failure paths.

### 4. Owner decisions
Confirm the exact decisions that remain for the owner: numeric WP0 latency/memory/reallocation limits; CFG v1 policy; pre-ACK seq1 removal; Konvo durable `op_id` acknowledgement/reconciliation; authoritative renderer/EOS/EOT framing.

### 5. Final recommendation
State whether the document is ready for owner review, and whether WP0 or WP1 may be authorized. Do not make that authorization decision on the owner's behalf.
