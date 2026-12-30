# WP0 Phase 3.5L — MoE CPU override patch and host tests pass

**Date:** 2026-12-30  
**Repository:** \`LittleFoxStudios/PS5LM\`  
**Documentation branch baseline:** \`stateful/v0.13.0-restart\` at \`69fbcd69cf76761e4f688adbe8ad8e8cb9f08aa5\`  
**Scope:** Isolated WSL WP0 checkout \`/home/josh/src/PS5LM-wp0\`, title \`PPSA99576\`. Production title \`PPSA99575\` remains untouched.

## 1. Disposition

The owner reports Phase 3.5K implementation and host validation completed in the isolated WSL WP0 checkout. The exact approved minimal CPU expert-tensor override was added to the current REVIEW_3 harness, a Python source-contract test was added, and all 52 host tests passed.

**Owner-reported result: PASS.** The detailed console output and hashes are recorded below. ChatGPT has reviewed the pasted unified diff and summary, but has not directly accessed the WSL filesystem or independently recomputed local-file hashes. The full saved evidence files remain to be provided for detailed independent artifact review.

No PS5 target compile/link, signing, package creation, environment edit, installation, console launch, commit or push was performed.

## 2. Evidence locations

The owner reports saving the local evidence at:

- \`D:\\CODEX\\SCRATCH\\wsl_phase35k_patch_and_tests.txt\`
- \`D:\\CODEX\\SCRATCH\\phase35k_wp0_moe_override.diff\`

The evidence content is owner-supplied in the conversation. These Windows paths are not repository links and have not been independently fetched by ChatGPT.

## 3. Pre-edit identity gate — owner-reported PASS

| Item | Value |
|---|---|
| WP0 root HEAD | \`03eaf691c1012f8d4d99e8107eeef0db5ae8151e\` |
| Current source size | 106,596 bytes |
| Current source SHA-256 | \`8F7DEAB01011DC04CAA5783B1762643820087D15C226C9EEF940D78FFC056CC7\` |
| Recovered backup SHA-256 | \`8686F30C15142CD7449529C1496DC121D40B267B72F5F5AFB5A7F3596585F696\` |
| Pre-edit \`git status --short\` | \` m third_party/llama.cpp\`; \`?? ps5/wp0_harness/\` |

The owner reports the current source hash was re-captured as 64 hex characters and exactly matched the reviewed REVIEW_3 source. The recovered backup's hash was rechecked and matched the prior Phase 3.5J value.

## 4. Applied source change

The pasted exact unified diff inserts only the approved guarded static CPU expert override after the existing \`mparams.n_gpu_layers\` and \`mparams.moe_stream\` assignments, before \`before_model_load\` telemetry and the existing failure snapshot.

The added behavior:
- Declares one \`static const llama_model_tensor_buft_override cpu_moe_overrides[]\`.
- Uses regex \`\\\\.ffn_(up|down|gate|gate_up)_(ch|)exps\`.
- Uses \`ggml_backend_cpu_buffer_type()\`.
- Includes the null terminator \`{ nullptr, nullptr }\`.
- Assigns \`mparams.tensor_buft_overrides\` only when \`cfg.moe_stream\` is true.

The diff leaves the existing REVIEW_3 \`FailureSnapshot\`, device-loss checks, fatal event and cleanup path in place. It does not alter the one-shot configuration block, sequence clone, Kpool, scheduler, generation, cleanup, or telemetry code beyond the added model-parameter override.

### Post-edit source identity — owner-reported

| Item | Value |
|---|---|
| \`wp0_harness.cpp\` size | 107,056 bytes |
| SHA-256 | \`BD780794018FE1E9633558483370B5F995B695717D3863B705E5EAB075827EC3\` |
| Size delta | +460 bytes |

### New source-contract test — owner-reported

| Item | Value |
|---|---|
| Path | \`ps5/wp0_harness/tests/test_wp0_moe_override.py\` |
| Size | 4,085 bytes |
| SHA-256 | \`4AAD1CB7DA160ACABC8ECC23FBB56C17845F422550A020FE75C42B07FA887D7F\` |

The owner states the four Python test cases cover seven requirements: single static declaration, exact regex, CPU buffer type, null terminator, single assignment, conditional guard, and absence of duplicate/unguarded assignments. These are source-contract checks, not execution of the C++ model-loading path.

## 5. Host test results — owner-reported PASS

| Run | Command | Result | Exit |
|---|---|---|---:|
| Existing suite | \`python3 -m unittest -v tests/test_wp0_review.py tests/test_wp0_env_oneshot.py\` | 48 tests, OK | 0 |
| New source-contract test | \`python3 -m unittest -v tests/test_wp0_moe_override.py\` | 4 tests, OK | 0 |
| Combined suite | \`python3 -m unittest -v tests/test_wp0_review.py tests/test_wp0_env_oneshot.py tests/test_wp0_moe_override.py\` | 52 tests, OK | 0 |

Reported durations: 2.482 s, 0.010 s and 1.834 s respectively. The tests retain the distinction between host Python/source-contract validation and actual PS5-target C++ behavior.

## 6. Integrity checks and interpretation

Owner-reported results:
- \`git diff --check\`: exit 0.
- Recovered backup post-edit SHA-256 unchanged.
- Pre/post \`git status --short\` text identical: \` m third_party/llama.cpp\`; \`?? ps5/wp0_harness/\`.

**Important audit limitation:** the entire \`ps5/wp0_harness/\` directory appears as untracked (\`??\`). Git's short status does not enumerate file-level changes beneath an untracked directory. Therefore identical pre/post status does not, by itself, prove that only the harness source and new test changed. The supplied exact unified diff and file inventory should be independently checked before advancing to a PS5-target build. \`git diff --check\` also does not necessarily inspect untracked files unless the test/diff was supplied to it by an explicit method. The owner reports it passed, but the exact command/context should be included in the evidence log.

The pasted source diff is consistent with the intended narrow addition. Full independent confirmation of the on-disk patch, test contents, and changed-file inventory remains pending receipt of the saved evidence artifacts.

## 7. Explicit boundary flags

Owner-reported:

- \`PS5_COMPILE=NO\`
- \`PS5_LINK=NO\`
- \`SIGNED=NO\`
- \`PACKAGED=NO\`
- \`ENV_EDITED=NO\`
- \`INSTALLED=NO\`
- \`PS5_LAUNCHED=NO\`
- \`COMMIT_PUSH=NO\`

This checkpoint records only the approved source patch, Python source-contract test and host test execution. It does not authorize any later stage.

## 8. Next gate

1. Provide the two saved evidence artifacts or publish their contents in a reviewable scratch location: the complete test log and exact unified diff.
2. Include a file-level inventory/hash list of \`ps5/wp0_harness/\` before/after, or an equivalent comparison proving only the source and new test changed; retain the pre-existing \`m third_party/llama.cpp\` state.
3. ChatGPT independently reviews the actual new test and patch evidence and verifies no one-shot or sequence/Kpool/scheduler/generation/cleanup/telemetry changes slipped in.
4. Only after that independent review, request a separate explicit approval for PS5-target compile/link. Compile/link does not imply signing, packaging, environment edit, install or launch; those remain separate approvals.

The 16 context/output/M4 combinations, 40 lifecycle cycles, total GPU allocation stability and APR hardware activity remain unverified. No SSD/disk-backed sequence snapshots; production title \`PPSA99575\`, WP1 and production Stateful integration remain out of scope. Konvo remains canonical story-state owner.
