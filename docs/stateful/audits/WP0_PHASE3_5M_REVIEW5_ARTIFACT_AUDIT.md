# WP0 Phase 3.5M — REVIEW_5 artifact audit

**Date:** 2026-12-30  
**Repository:** \`LittleFoxStudios/PS5LM\`  
**Documentation branch baseline:** \`stateful/v0.13.0-restart\` at \`98aae04d5c7c1e1deb2c250aa257b7c1759dff4f\`  
**Evidence source:** [LittleFoxStudios/GPT — TEST_REVIEW/REVIEW_5](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_5)  
**Scope:** Isolated WSL WP0 source and host tests only. Production title \`PPSA99575\` remains untouched.

## 1. Disposition

ChatGPT independently fetched and inspected both files published in REVIEW_5:

| File | Bytes | Git blob SHA |
|---|---:|---|
| \`phase35k_wp0_moe_override.diff\` | 962 | \`e29d0bf248ff1df0c4d4609d1f1efc495a46ce58\` |
| \`wsl_phase35k_patch_and_tests.txt\` | 19,827 | \`6d311818fab2635f9046dfceda0ae3099c84a02e\` |

The REVIEW_5 upload commit is \`cf7efb3364358233b17af5985d5323a922b4fb77\`; its commit file list contains exactly those two paths.

**Review result:**
- The uploaded unified diff matches the exact approved Phase 3.5K source insertion.
- The uploaded execution log contains the named 48-test, 4-test and 52-test runs; all report \`OK\` and exit code 0.
- The diff introduces no change outside the single model-parameter setup hunk.
- The log records the source and test hashes, backup unchanged, and the stated boundary flags.
- The test source itself and a file-level before/after inventory of the untracked WP0 harness directory are not included in REVIEW_5. Their implementation/content and the complete nested file-change scope are therefore not independently verified by this review.

The visible evidence supports **PATCH DIFF VERIFIED** and **52 HOST TESTS REPORTED PASS**. It does not yet support declaring the entire untracked directory's contents fully audited.

## 2. Unified diff review

The 962-byte patch adds only the following guarded block immediately after the existing assignments to \`mparams.n_gpu_layers\` and \`mparams.moe_stream\`:

\`\`\`cpp
if (cfg.moe_stream) {
    // Keep routed MoE expert tensors in host memory for moe_stream.
    // This reproduces the CPU expert override normally added by CLI parsing.
    static const llama_model_tensor_buft_override cpu_moe_overrides[] = {
        { "\\\\.ffn_(up|down|gate|gate_up)_(ch|)exps", ggml_backend_cpu_buffer_type() },
        { nullptr, nullptr },
    };
    mparams.tensor_buft_overrides = cpu_moe_overrides;
}
\`\`\`

The insertion is followed by the original \`before_model_load\` event, \`FailureSnapshot\` capture, and \`llama_model_load_from_file\` call. The hunk does not modify:
- REVIEW_3 one-shot environment handling or CLI precedence;
- strict boolean validation or run-ID enforcement;
- exclusive log creation and path validation;
- FailureSnapshot/device-loss/fatal-event/cleanup paths;
- sequence cloning, Kpool, scheduler, generation or telemetry.

The code shape was previously checked against pinned llama.cpp commit \`d2bceda3de6d61429b885f4f012bc983c6dcfd50\`. REVIEW_5's uploaded diff itself is syntactically consistent with that reviewed insertion.

## 3. Test-log review

The 19,827-byte log gives complete per-test output for three commands:

| Run | Command | Log result | Exit |
|---|---|---:|---:|
| Original suite | \`python3 -m unittest -v tests/test_wp0_review.py tests/test_wp0_env_oneshot.py\` | 48 tests, \`OK\` | 0 |
| New source-contract suite | \`python3 -m unittest -v tests/test_wp0_moe_override.py\` | 4 tests, \`OK\` | 0 |
| Combined suite | \`python3 -m unittest -v tests/test_wp0_review.py tests/test_wp0_env_oneshot.py tests/test_wp0_moe_override.py\` | 52 tests, \`OK\` | 0 |

The four newly named test cases cover:
1. exactly one static CPU MoE override declaration;
2. no duplicate or unguarded tensor buffer override assignment;
3. regex, CPU buffer function and null terminator;
4. a single guarded assignment before model load.

The log's test names and successful execution are visible and independently checked against the supplied text. However, \`test_wp0_moe_override.py\` was not included in REVIEW_5, so ChatGPT has not inspected its source implementation, assertions, path resolution or false-positive/false-negative behavior. Treat the four passes as **owner-run source-contract test execution reported in the log**, not independent review of the test implementation and not C++ behavior testing.

## 4. Identity and post-edit integrity claims

The log reports:

| Item | Owner-reported value |
|---|---|
| Pre-edit root HEAD | \`03eaf691c1012f8d4d99e8107eeef0db5ae8151e\` |
| Pre-edit harness | 106,596 bytes; SHA-256 \`8F7DEAB01011DC04CAA5783B1762643820087D15C226C9EEF940D78FFC056CC7\` |
| Recovered backup | SHA-256 \`8686F30C15142CD7449529C1496DC121D40B267B72F5F5AFB5A7F3596585F696\` |
| Post-edit harness | 107,056 bytes; SHA-256 \`BD780794018FE1E9633558483370B5F995B695717D3863B705E5EAB075827EC3\` |
| New test | 4,085 bytes; SHA-256 \`4AAD1CB7DA160ACABC8ECC23FBB56C17845F422550A020FE75C42B07FA887D7F\` |
| Backup after edit | Same SHA-256; \`BACKUP_UNCHANGED=PASS\` |
| \`git diff --check\` | Exit 0 |
| Pre/post \`git status --short\` | Same text: \` m third_party/llama.cpp\`; \`?? ps5/wp0_harness/\` |

These are values reported in the owner-run evidence. ChatGPT has not accessed the physical WSL files or independently recomputed their SHA-256 hashes.

### Untracked-directory inventory caveat

The whole \`ps5/wp0_harness/\` directory is shown as untracked both before and after. Identical short status output does not enumerate which files exist inside that directory, so it cannot prove that only the harness source and new test file changed. The unified diff confirms one tracked-style source hunk, but the new test is an untracked file and is not represented in that patch.

The REVIEW_5 upload commit contains only the diff and text log. It does not contain:
- \`ps5/wp0_harness/tests/test_wp0_moe_override.py\`;
- the test source's SHA-256 as recomputed from uploaded bytes;
- a before/after path-and-hash inventory for all files beneath \`ps5/wp0_harness/\`;
- exact command output enumerating directory contents and identifying any additional new/modified files.

Consequently, the source change itself is visibly narrow, but the complete directory-level change scope remains **NOT FULLY VERIFIED**.

## 5. Boundary flags

The owner-run log explicitly reports:

- \`PS5_COMPILE=NO\`
- \`PS5_LINK=NO\`
- \`SIGNED=NO\`
- \`PACKAGED=NO\`
- \`ENV_EDITED=NO\`
- \`INSTALLED=NO\`
- \`PS5_LAUNCHED=NO\`
- \`COMMIT_PUSH=NO\`

No evidence in REVIEW_5 contradicts those flags. This review does not perform or authorize any later-stage operation.

## 6. Required follow-up before PS5 compile/link

1. Publish or provide the complete \`test_wp0_moe_override.py\` source so its four test implementations can be reviewed.
2. Provide a file-level inventory of every path beneath \`ps5/wp0_harness/\`, including size and SHA-256, plus a reliable comparison to the pre-edit directory state. Identify explicitly which paths were new, modified or unchanged. Preserve the pre-existing \`m third_party/llama.cpp\` state.
3. Confirm the only intended source change is the nine-line override insertion and the only intended test addition is the new test file.
4. ChatGPT independently reviews those artifacts and then updates the checkpoint disposition.

Until these are supplied, record Phase 3.5L as **owner-reported host validation pass; diff independently reviewed; test implementation and full untracked-directory inventory pending**.

After the artifact review is complete, request a separate explicit approval for PS5-target compile/link. That approval will not authorize signing, packaging, editing \`/data/PS5LM/env.txt\`, installation or console launch. Each remains a separate gate.

The full 16 configuration combinations, 40 lifecycle cycles, total GPU allocation stability and APR hardware activity remain unverified. No SSD/disk-backed sequence snapshots; production title \`PPSA99575\`, WP1 and production Stateful integration remain out of scope. Konvo remains canonical story-state owner.
