# WP0 Phase 3.5J — recovered CPU expert override source and REVIEW_4 log rotation

**Date:** 2026-12-30  
**Repository:** \`LittleFoxStudios/PS5LM\`  
**Documentation branch baseline:** \`stateful/v0.13.0-restart\` at \`4cce0a67a69d5a5ba951666ac75ba0b11aa50ea5\`  
**Scope:** Isolated WP0 title \`PPSA99576\` only. Production title \`PPSA99575\` remains untouched.

## 1. Executive disposition

The owner-run read-only WSL scan found a preserved \`wp0_harness.cpp\` in the pre-remediation recovery backup that contains the missing CPU expert tensor override.

**Recovered candidate:**
- Path: \`/home/josh/backups/wp0_pre_remediation_20261229T063953Z/wp0_harness/wp0_harness.cpp\`
- SHA-256: \`8686f30c15142cd7449529c1496dc121d40b267b72f5f5afb5a7f3596585f696\`
- Reported matching lines: 1044, 1046 and 1057.
- The file declares \`static const llama_model_tensor_buft_override cpu_moe_overrides[]\`, contains the expected expert-tensor regex, and assigns \`mparams.tensor_buft_overrides = cpu_moe_overrides\`.

The current WSL WP0 source is:
- Path: \`/home/josh/src/PS5LM-wp0/ps5/wp0_harness/wp0_harness.cpp\`
- The pasted terminal output reports no override and shows a 41-hex-character digest string. That is not a complete SHA-256 value; rerun \`sha256sum\` for an exact value. The previously verified REVIEW_3 SHA-256 is \`8F7DEAB01011DC04CAA5783B1762643820087D15C226C9EEF940D78FFC056CC7\`.

This closes the WSL discovery gate and recovers the earlier source artifact. The backup's relationship to the earlier live WSL checkout is supported by the pre-existing Phase 3.5A backup audit (16/16 manifest entries verified and source parity reported PASS). However, a byte-level diff against the current REVIEW_3 source and the exact build/runtime provenance of this candidate have not yet been established. Do not replace the REVIEW_3 file wholesale with this older candidate.

**No code mutation is authorized.** The recovered source is a reference for the minimal correction and lineage comparison only.

## 2. Source provenance

The recovered file is in:

\`/home/josh/backups/wp0_pre_remediation_20261229T063953Z/wp0_harness/wp0_harness.cpp\`

The existing [Phase 3.5A T9 helper replay and backup checkpoint](WP0_PHASE3_5A_T9_HELPER_REPLAY_AND_BACKUP_CHECKPOINT.md) documents that this recovery directory:
- had a 16-file SHA-256 manifest, all 16 entries verified;
- contained the complete seven-file stale WP0 harness snapshot;
- included patch stamp, Git index, llama.cpp HEAD/status/diffs, apply-patches helper and untracked-file archive;
- passed source-parity checks against the live WSL checkout, including harness directory comparison, patch stamp, index, helper, HEAD, status, tracked diffs and untracked file parity;
- was the pre-remediation backup captured before the live T8.2 harness overlay.

This provides provenance for the candidate as a preserved copy of the pre-remediation WSL source tree. The owner’s command output independently gives the candidate's exact file path, hash and matching override lines. ChatGPT did not access the local WSL filesystem directly.

**Still UNVERIFIED:** whether this exact source hash was used to produce the executable/build associated with the earlier successful 64K single-transaction pass. The backup's chronology and parity are strong source-lineage evidence, but an exact build manifest/source-hash link has not yet been shown.

## 3. Override content identified by the owner-run scan

The owner-run grep output identifies:
- line 1044: declaration of \`cpu_moe_overrides\`;
- line 1046: regex \`"\\\\.ffn_(up|down|gate|gate_up)_(ch|)exps"\`;
- line 1057: assignment to \`mparams.tensor_buft_overrides\`.

The exact surrounding code has not yet been supplied in this checkpoint. Before applying anything, inspect the complete model-parameter setup block and compare the candidate against REVIEW_3. In particular, verify the null terminator, CPU buffer-type expression, conditional guard and pointer lifetime. Prior pinned-API review confirmed that \`llama_model_tensor_buft_override\`, \`llama_model_params::tensor_buft_overrides\`, \`ggml_backend_cpu_buffer_type()\` and the regex are valid at llama.cpp commit \`d2bceda3de6d61429b885f4f012bc983c6dcfd50\`.

## 4. Relationship to REVIEW_3

REVIEW_3 remains SHA-256 \`8F7DEAB01011DC04CAA5783B1762643820087D15C226C9EEF940D78FFC056CC7\` and omits \`mparams.tensor_buft_overrides\`. The current WSL file is the REVIEW_3 source, but the digest copied into the latest WSL terminal message is malformed/truncated and must be re-read before we treat the current WSL copy as independently hash-confirmed.

The recovered backup is an older pre-remediation WP0 harness snapshot, not a drop-in replacement for REVIEW_3. Its size, full source diff and function-level lineage comparison against REVIEW_3 were not included in the owner's scan output. Do not copy or replace the newer harness with the older snapshot. Use a narrow comparison to establish the exact override implementation and decide how to carry only that correction forward.

The REVIEW_3 one-shot configuration remains required and must be preserved:
- CLI precedence and strict \`0/1\` validation;
- explicit non-empty run ID in one-shot mode;
- exclusive log creation and path checks;
- full-matrix defaults when one-shot is not enabled;
- all other approved dashboard one-shot behavior.

Sequence cloning, Kpool, scheduler, generation, cleanup and telemetry logic must remain unchanged.

## 5. REVIEW_4 log-file rotation — old content question

The BF Pilot archive contains one WP0 structured log (\`wp0-events.jsonl\`, 1,816 bytes) and one WP0 raw log (\`wp0-raw.log\`, 83,395 bytes), plus separate application \`llama.log\` and \`app.log\` files. The WP0 pair records \`wp0-rev3.2\` and the model-load failure.

ChatGPT inspected the exact REVIEW_3 logger code:
- when \`require_exclusive_logs\` is true, it uses \`wp0_open_log_exclusive()\`;
- otherwise, it calls \`std::fopen(cfg.raw_log_path.c_str(), "w")\` and \`std::fopen(cfg.jsonl_path.c_str(), "w")\` at source lines 1614–1615.

The C stdio \`"w"\` mode truncates an existing file on successful open. REVIEW_4's \`env.txt\` has only \`PS5LM_SCREEN=off\`; its \`app-args.txt\` has ordinary model-server arguments and no \`--wp0-single-tx\` switch or custom WP0 paths. The observed dashboard run therefore used the default log-path branch, which would truncate the previous default log files before writing the current run.

**Conclusion:** there is no evidence that an old WP0 run's contents were simply appended alongside the REVIEW_4 run in the same default log files. A separately saved older log elsewhere is not ruled out, but no second WP0 raw/events log pair was found in the REVIEW_4 archive. The application-server \`llama.log\` is a separate log stream and must not be confused with an older WP0 log.

## 6. Next read-only comparison

Run the following in WSL2 to capture exact file sizes, the complete candidate override block, the corresponding REVIEW_3 parameter block, and the matching diff context. It does not modify either source:

\`\`\`bash
backup=/home/josh/backups/wp0_pre_remediation_20261229T063953Z/wp0_harness/wp0_harness.cpp
current=/home/josh/src/PS5LM-wp0/ps5/wp0_harness/wp0_harness.cpp

printf '\\n=== FILE IDENTITY ===\\n'
wc -c "$backup" "$current"
sha256sum "$backup" "$current"

printf '\\n=== RECOVERED OVERRIDE BLOCK ===\\n'
sed -n '1036,1064p' "$backup"

printf '\\n=== CURRENT REVIEW_3 MODEL PARAMETER BLOCK ===\\n'
grep -n -B 6 -A 16 'llama_model_params mparams' "$current"

printf '\\n=== RELEVANT DIFF CONTEXT ===\\n'
diff -u --label recovered-backup --label current-review3 "$backup" "$current" |
  grep -n -C 14 -E 'cpu_moe_overrides|tensor_buft_overrides|mparams\\.moe_stream|llama_model_load_from_file' |
  head -n 140 || true
\`\`\`

Then compare the recovered implementation with the pinned upstream API. Confirm that the candidate’s code uses the expected CPU buffer type and null terminator and that no other candidate changes should be carried forward.

## 7. Decision gate and non-actions

1. Complete the read-only source comparison above.
2. ChatGPT independently reviews the exact code and diff and identifies the minimal patch to the current REVIEW_3 source.
3. Only then request separate explicit owner approval to patch the isolated WP0 source.
4. After approval, preserve the recovered backup unchanged, apply only the minimal override to the current REVIEW_3 source, retain all one-shot behavior, and run the approved host tests.
5. PS5 compile/link, signed package, exact one-shot environment and console launch each remain separate gates requiring their own review/approval.

No source edit, copy, build, link, sign, package, environment edit, install, launch, commit or push affecting WP0 source/runtime was performed for this checkpoint.

The 16 configuration combinations, 40 lifecycle cycles, total GPU allocation stability and APR hardware activity remain unverified. Production title \`PPSA99575\`, WP1, production Stateful integration and SSD/disk-backed sequence snapshots remain out of scope. Konvo remains canonical story-state owner.
