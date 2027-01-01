# WP0 Phase 3.6A — REVIEW_47 ChatGPT runtime evidence reconciliation

**Date:** 2027-01-01  
**Result:** SCOPED LATENCY PASS; VALIDATION MATRIX INCOMPLETE  
**Target:** PPSA99576 only  
**Configuration:** n_batch=256, n_ubatch=256, MoE cache budget=5,632 MiB  
**Run ID:** `phase36a-r47-20270101T042809Z`

## 1. Authorization and scope

The owner explicitly approved one controlled hardware transaction on `PPSA99576` using `-b 256`, `-ub 256`, and `--moe-cache-mib 5632`. The approval excluded a 7,680 MiB cache change, C++ rebuild, changes to `PPSA99575`, and any access to the protected `/home/josh/src/PS5LM-wp0` worktree.

The supplied evidence packet is [LittleFoxStudios/GPT — SCRATCH/TEST_REVIEW/REVIEW_47](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_47). ChatGPT independently fetched the packet files from GitHub and inspected the configuration copies, diffs, ShadowMount+ log, raw runtime log and JSONL telemetry. The local WSL worktree and physical console were not directly accessible to ChatGPT; statements about owner-side execution actions remain attributed to the supplied evidence and owner attestation.

## 2. Configuration provenance and file integrity

The packet contains before/after copies and diffs for both runtime configuration files.

### `/data/PS5LM/app-args.txt`

- Before and after file sizes: 369 bytes each.
- Owner-reported before SHA-256: `1E7C0AAFB7D48EA071B6B3DC264D41EC13A6C0D6BB7101385B443CEE6B220B6E`.
- Owner-reported after SHA-256: `B106DD7BE85B00CF1494AA7E26116296EADD1757ACBDD4351965682619B3C8FC`.
- Independent content/diff check: the before file becomes the after file by exactly one substitution, the single `-ub\r\n128\r\n` occurrence to `-ub\r\n256\r\n`. No other bytes or options changed.
- `-b 256` and `--moe-cache-mib 5632` remain unchanged.

The JSONL `shared_config` event independently records the same 369-byte config and `config_sha256=b106dd7be85b00cf1494aa7e26116296eadd1757acbdd4351965682619b3c8fc`, matching the owner-reported after-hash. It records requested n_batch=256, requested n_ubatch=256, parse validation PASS, no rejected options and no CLI overrides.

### `/data/PS5LM/env.txt`

- Before and after file sizes: 314 bytes each.
- Owner-reported before SHA-256: `96F9EABA4FAAB1EDFDD7A163409085D74DB0BEF837F10CCB494A418274883A18`.
- Owner-reported after SHA-256: `DD902307F8C8328B0BF36C67D98554D2774847C17AB46C7028535B551776A80D`.
- Independent content/diff check: only the RUN_ID, LOG destination and JSONL destination changed. All other environment entries and selector values are identical.

Fresh run identity and destinations:

- `PS5LM_WP0_RUN_ID=phase36a-r47-20270101T042809Z`
- `PS5LM_WP0_LOG=/data/PS5LM/wp0-phase36a-r47-20270101T042809Z.log`
- `PS5LM_WP0_JSONL=/data/PS5LM/wp0-phase36a-r47-20270101T042809Z.jsonl`
- Tuple retained: context 65,536; output 8,192; M4 length 4,096.

**Hash provenance note:** the SHA-256 values above are transcribed from the owner’s evidence report. ChatGPT checked the published file contents, byte sizes, exact diffs and the telemetry’s config-hash read-back; it does not represent the owner-reported remote-console hashes as independently recomputed from the console's original files.

## 3. Launch and telemetry artifacts

The packet includes:

| Artifact | Published size | Reported SHA-256 |
|---|---:|---|
| `02_wp0-phase36a-r47-20270101T042809Z.log` | 515,311 bytes | `6EC44958310C887DDE32196F7A52CBE380CE19B06DF6DDBFC9A9FBD111223481` |
| `02_wp0-phase36a-r47-20270101T042809Z.jsonl` | 384,553 bytes | `EBCF55FE96EC62D2372C75315272A7319CEF0F71DBEFF23D7F1D6AF19FDD59C8` |
| `02_shadowmount_debug_post.log` | 7,224 bytes | `F1AFD65C4BF1A75F0F9B27F6C17AA7AD671C2459E14EAF3EFB4417D1DB62DCA9` |

The SHA-256 values in this table are owner-reported packet values, not claimed as independently recomputed here. ChatGPT independently fetched and parsed the JSONL: 1,038 records total (1 selector_config, 1 shared_config, 166 memory, 867 llama_log, 1 effective_config, 1 tx and 1 summary). The raw runtime log contains 4,389 lines.

The ShadowMount+ post-run log records:

- `PPSA99576` started as PID 97 at 10:21:10.
- Its 60-second game-error monitor expired at 10:22:10.
- The same process exited at 10:34:00.
- Runtime layers were released at 10:34:01.

The published post-run ShadowMount+ log shows the PPSA99576 lifecycle. The owner's statement that `PPSA99575` and the protected ORIG worktree were not accessed is retained as an owner attestation; absence of those actions cannot be proven solely from these runtime log files.

## 4. Effective configuration and transaction result

The JSONL `effective_config` event reports:

- `effective_config_validation=PASS`, `valid=true`.
- `n_batch=256`, `n_ubatch=256`.
- Context 65,536.
- MoE stream enabled.
- Configured MoE cache budget `5,905,580,032` bytes (5,632 MiB).
- `moe_actual_alloc_bytes=UNVERIFIED`.
- Budget semantics explicitly identify this as a configured context-cache budget, not actual allocation.

Exactly one `tx` record exists for the fresh RUN_ID. It reports:

| Measurement | Result |
|---|---:|
| Clone | 13,511 µs |
| M4 prefill (4,096 tokens) | 14,800,785 µs |
| First token | 46,122 µs |
| Combined clone + M4 + first token | **14.8604 s** |
| Cleanup | 16,378 µs |
| Generated output | 8,192 / 8,192 tokens |

The exact sum of the component durations is 14,860,418 µs (14.860418 s), which rounds to the reported 14.8604 s. Against the unchanged strict 15.000 s threshold, the margin is 139,582 µs (approximately 139.6 ms). The latency gate is therefore **PASS** for this single scoped transaction.

The M4 fixture is identified by SHA-256 `D249A286FAF31576637FC0F0E140BF50C91B1F05A75FE6EC4CA422BD94E221FB`, with 4,096 tokens, 96 unique tokens and diversity 0.0234. The result is measured on this specific synthetic, low-diversity fixture; it should not be generalized to all workloads.

## 5. Sequence, cleanup and memory observations

The transaction record reports PASS/true for:

- Destination clone equivalence.
- Seq0 tensor, fingerprint and Kpool matches.
- Seq1 refreshed and empty.
- Cleanup verified.
- Post-cleanup stale Kpool count: zero.
- Zero allocation-failure flag.

The record also reports 161 Direct Memory samples, zero invalid samples, `dm_ok=true`, and a minimum sampled largest-free block of 4,198,498,304 bytes (approximately 3.9102 GiB). This is a **sampled observation**, not a complete peak guarantee: the summary explicitly states `mem_snapshot_semantics=point_in_time_not_intra_call_peak`. The 0.75 GiB reserve criterion therefore remains **UNVERIFIED as an intra-call reserve gate**, despite the sampled minimum being well above 0.75 GiB.

Other unresolved allocation fields:

- `moe_actual_alloc_bytes=UNVERIFIED`.
- `total_gpu_alloc_stability=UNVERIFIED`.

The raw log reports `Vulkan0 MoE cache size = 5631.38 MiB for 8910.00 MiB of host experts`. The JSONL separately defines the 5,632 MiB setting as a configured budget, not actual allocation. The 5631.38 MiB line is preserved as an observation; its allocation/accounting semantics are **not** upgraded to a verified actual-allocation measurement.

## 6. APR and whole-run I/O

The raw runtime log reports APR unavailable for the loose model path `/data/PS5LM/models/Qwen4-35B-A3B-RP-Uncensored.i1-IQ2_XS.gguf`, with `rc=0xffffffff`, `id=0xffffffff`, `apr_sz=0`, followed by pread fallback.

The final whole-run I/O aggregate reports 9,870 reads, 172,593 ranges, 52,841.89 MiB read in 35,231.04 ms (1,499.87 MiB/s). This is a whole-run aggregate, **not an M4-only** read volume or timer.

APR remains unavailable in this run. PPR packaging or path changes are not part of REVIEW_47 and are not authorized by this result checkpoint.

## 7. Matrix completeness and overall disposition

The JSONL summary reports:

- `execution_mode=single_tx`, `single_tx=true`.
- One required transaction completed successfully; zero failed transactions.
- `stress_8k_ok=true`, `stress_16k_ok=false`.
- No completed 64K or 128K validation cycles.
- `required_tx_count=56`, `completed_ok_tx_count=1`.
- `required_matrix_complete=false`.
- `total_gpu_alloc_stability=UNVERIFIED`.
- `overall_verdict=SCOPED_PASS_MATRIX_INCOMPLETE`, `exit_code=0`.

This is a valid **scoped latency pass**, not full WP0 acceptance and not completion of the 56-transaction validation matrix. The latency threshold must remain unchanged.

Compared with REVIEW_45's previously recorded 21.294183 s M4 prefill and 21.6732 s combined time, REVIEW_47 is approximately 30.5% faster on M4 prefill and 31.4% faster on the combined metric. This comparison is between the recorded single-run results; it is not a statistical repeatability study.

## 8. Remaining gates and stop point

Keep the following open:

1. Full required validation matrix, including stress and repeated-cycle coverage.
2. Actual MoE allocation measurement and total GPU allocation stability.
3. Direct Memory reserve semantics that cover intra-call peaks, not only point samples.
4. Meaning of the raw 5,631.38 MiB MoE cache-size line versus configured-budget telemetry.
5. REVIEW_44's exact format-string/type warning mapping; REVIEW_47 does not close it.
6. APR activation for the loose `/data` model path.

**Stop point:** REVIEW_47 evidence review is complete. No additional hardware run, config change, cache increase, source change, C++ rebuild, signing, packaging, deployment or production-title action is authorized by this checkpoint. Each requires separate explicit approval.
