# WP0 Phase 3.5T — corrected-binary single-transaction PS5 runtime pass

**Date:** 2026-12-30  
**Repository:** LittleFoxStudios/PS5LM (documentation record)  
**Documentation branch baseline:** `4b52808f654255904ba38285713c50c07cf17597`  
**WP0 worktree (owner-reported):** `/home/josh/src/PS5LM-wp0`  
**WP0 branch / HEAD (owner-reported):** `wp0/sequence-clone-harness` / `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`  
**Pinned llama.cpp (owner-reported):** `d2bceda3de6d61429b885f4f012bc983c6dcfd50`  
**Target title:** `PPSA99576` only  
**Run ID:** `phase35t-retry-20261230T064800Z`  
**Evidence classification:** The Phase 3.5T event stream was independently read back from the REVIEW_10 `RAW_LOGS` capture and parsed for run ID `phase35t-retry-20261230T064800Z`. The single-transaction event chronology, effective configuration, transaction digest and summary are independently audited below. Local source/EBOOT provenance and the fact that the same installed binary was reused remain owner-reported; this audit does not claim direct access to the WSL worktree or PS5.

## 1. Executive disposition

**INDEPENDENTLY AUDITED SCOPED PASS — one complete 65,536-context / 8,192-output / 1,024-token-M4 transaction.**

The owner reports that the same signed Phase 3.5Q executable was reused without source change, binary change, rebuild, re-sign, repackage or reinstall. The dashboard-launched process completed model verification, backend initialization, Qwen4 model load, 65,536-token context initialization, seq0 prefill, seq0-to-seq1 clone, M4 prefill, first decode, exactly 8,192 generated tokens, seq1 cleanup, seq0 integrity comparison and clean application exit with `exit_code=0`.

The independently parsed JSONL transaction and summary records confirm:
- `overall_verdict=SCOPED_PASS_MATRIX_INCOMPLETE`, `exit_code=0`, `tx.ok=true`;
- zero allocation-failure, device-loss and graph-error flags across 878 captured `llama_log` events;
- seq1 empty and cleanup verified;
- seq0 tensor, fingerprint and Kpool equality all true;
- 162 transaction Direct Memory samples, zero invalid samples, minimum 4,406,116,352 bytes (approximately 4.10 GiB), above the 0.75 GiB reserve;
- exactly 8,192 generated tokens from 8,192 requested tokens.

This is a **single configuration smoke-test pass**, not full WP0 acceptance.

## 2. Executable and source identity

Owner-reported identities:
- Same audited Phase 3.5Q EBOOT SHA-256:  
  `0D20636E496B04F116307778E9A07CF2F0256CEDFC8BE2618D0B1A61F4D514B8`.
- EBOOT size: 66,484,351 bytes.
- Harness source: 107,056 bytes, SHA-256  
  `BD780794018FE1E9633558483370B5F995B695717D3863B705E5EAB075827EC3`.
- WP0 root HEAD: `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`.
- llama.cpp: `d2bceda3de6d61429b885f4f012bc983c6dcfd50` (90 status lines reported).

The run report states:
`SAME_BINARY_REUSED=YES`, `SOURCE_CHANGED=NO`, `BINARY_CHANGED=NO`, `REINSTALLED=NO`.

The REVIEW_10 event capture does not independently establish local worktree or binary provenance; those status flags remain owner-reported. The runtime event sequence, effective configuration, transaction digest and summary are independently audited in §12.

## 3. Runtime chronology

Run ID: `phase35t-retry-20261230T064800Z`.

| Stage | elapsed_us | Observed result (raw JSONL) |
|---|---:|---|
| Model SHA-256 complete / `before_backend_init` | 360,665,832 | 360.666 s |
| `before_model_load` | 360,668,645 | Backend initialization follows model identity check |
| `after_model_load` | 380,590,959 | Model load duration 19.922 s |
| `before_ctx_init` | 380,597,090 | Context initialization begins |
| `after_ctx_init` | 382,129,250 | Context init duration 1.532 s; 65,536 context |
| `effective_config` | 382,130,197 | `valid=true`; `eff_n_ctx=65536`; `n_seq_max=2`; `kv_unified=1`; Flash Attention enabled |
| `after_seq0_prefill` | 670,276,104 | seq0 prefill duration 288.146 s |
| `after_clone` | 678,785,521 | Clone duration 16.68 ms; `dst_clone_equiv_ok=true` |
| M4 prefill complete | 689,231,871 | 1,024 tokens; 6.266 s |
| First token | 689,606,909 | 360.6 ms; combined clone + M4 + first token 6.6432 s |
| `during_gen` | 691,243,605 | Generation starts |
| `after_gen_peak` | 864,753,518 | Exactly 8,192 / 8,192 generated |
| `after_seq1_cleanup` | 864,777,385 | Cleanup 16.02 ms; seq1 empty |
| `tx` digest comparison | 873,433,330 | `ok=true` |
| `summary` / clean exit | 873,529,211 | Total 873.529 s; `exit_code=0` |

Total process wall time reported: **873.5 seconds (14 min 33.5 s)**.

The measured clone + M4-prefill + first-token latency is 6.6432 seconds, meeting the execution brief's strict under-15-second requirement for this one declared workload.

## 4. Effective configuration

The raw JSONL `effective_config` record confirms:
- `valid=true`;
- `eff_n_ctx=65536`;
- `n_seq_max=2`;
- `kv_unified=1`;
- `flash_attn=1`;
- `fused_kv_rows=1`;
- `auto_fkvr=0`;
- K/V cache: `q8_0` / `q8_0`;
- MoE streaming enabled;
- `LLAMA_COMPACT_KPOOL=0`;
- `LLAMA_KV_ROWS_DISABLE=<unset>`.

The runtime reported the expected environment configuration and fused-KV-row state. The actual GGUF shard SHA-256 values were not included in the supplied Phase 3.5T summary and remain a separate manifest item to verify from raw evidence.

## 5. Sequence integrity and cleanup

The raw JSONL `tx` record confirms:
- `dst_clone_equiv_ok=true`;
- `seq0_tensor_match=true`;
- `seq0_fp_match=true`;
- `seq0_kpool_match=true`;
- `seq1_empty=true`;
- `cleanup_verified=true`;
- `kp1_post_idx_min=-1`;
- `kp1_post_idx_max=-1`;
- `kp1_post_stale=0`;
- `context_unusable=false`.

The raw transaction record confirms the critical WP0 invariant: seq0 remained bit-identical under the harness's tensor/fingerprint/Kpool checks after divergent work on seq1 and complete seq1 cleanup. The 1,048-record capture contains the transaction and final summary, with no fatal event for this run and no contradictory sequence-integrity or cleanup event in the parsed stream.

## 6. Memory and allocation observations

Raw JSONL transaction digest and memory events:
- Direct Memory transaction samples: 162 (the capture contains 167 total `memory` event records, including non-transaction startup/phase snapshots).
- Invalid Direct Memory samples: 0.
- Minimum and end Direct Memory: 4,406,116,352 bytes (approximately 4.10 GiB).
- Heap peak: 220,200,960 bytes (210.0 MiB).
- Heap in-use: 180,917,472 bytes before cleanup; 171,357,344 bytes after seq1 cleanup.
- libc fallbacks: 0.
- Graph allocation delta: 0.
- Graph freed delta: 0.
- Graph peak: 74,052,648 bytes.
- Allocation failures: 0.
- Device losses: 0.

The raw transaction digest reports `dm_ok=true`; all 162 transaction Direct Memory samples were valid. The minimum largest-free-block value was 4,406,116,352 bytes (4.1035 GiB), and the ending value was identical. The memory snapshots are point-in-time observations, not proof of an intra-call transient peak; the JSONL summary explicitly records `mem_snapshot_semantics=point_in_time_not_intra_call_peak`.

**Explicitly UNVERIFIED:** total GPU allocation stability. The harness reports a RADV-internal/out-of-scheduler allocation observability caveat. Graph allocation deltas of zero must not be substituted for total GPU allocation proof. APR hardware activity is also not established by this one smoke run.

## 7. Environment and production boundary

Owner-reported:
- `ENV_TEMPORARILY_UPDATED=YES`;
- `ENV_RESTORED=NO`;
- `DASHBOARD_LAUNCH=YES`;
- production title `PPSA99575` untouched;
- production checkout `D:\\CODEX\\PS5LM` untouched.

The temporary WP0 environment remains active by explicit owner choice. The owner confirms production application `PPSA99575` is not installed on the console; accordingly, there is no currently installed production app that can conflict with this WP0 run. The path `/data/PS5LM/env.txt` is shared at the filesystem level, but this is not an active operational blocker for the present test setup. Restore the original environment before reinstalling or returning to production-app use.

No source or binary mutation occurred in Phase 3.5T according to the supplied report.

## 8. Remaining WP0 acceptance work

This scoped pass does not close the full feasibility objective.

Still open:
1. The remaining 15 context/output/M4 combinations in the initial 16-case matrix.
2. The approved 20-cycle repeated-lifecycle run at each context tier (40 total cycles as represented by current STATUS.md).
3. Total GPU allocation stability across the workload.
4. APR hardware activity verification.
5. Obtain the separate per-run text `.log` and model manifest if available; the JSONL event stream itself has now been independently audited.

The earlier execution brief and current STATUS.md differ in how they summarize the repeated-lifecycle scope; the governing current status record specifies 20 cycles per context tier (40 total). Preserve that target unless the owner explicitly revises it.

## 9. Evidence availability and next gate

The owner placed a shell-captured console transcript in `LittleFoxStudios/GPT/SCRATCH/TEST_REVIEW/REVIEW_10/ps5_after/RAW_LOGS`. ChatGPT independently fetched that capture (Git blob SHA-1 `ad16a6c770f9d36e74546e5242061c365f984810`) and parsed the embedded Phase 3.5T JSONL stream for the exact run ID `phase35t-retry-20261230T064800Z`. The JSONL content is embedded in the capture rather than published as a separate standalone `.jsonl` file. One shell-prompt boundary prefixed the first JSON object with `ps`; removing only that two-character prefix recovered a valid first event with the expected run ID. The parsed run contains 1,048 records: 167 `memory`, 878 `llama_log`, one `effective_config`, one `tx`, and one `summary`; zero malformed JSON records remained after that boundary repair.

The matching standalone `/data/PS5LM/wp0-phase35t-retry-20261230T064800Z.log` and model manifest were not present in the capture and remain supplementary evidence gaps. The absence of that separate text log does not invalidate the structured JSONL transaction audit. The capture also contains console text from other log snapshots; those are not treated as the missing per-run WP0 `.log`.

**Event-level audit complete for this single transaction.** The separate `.log` and model manifest may be added for provenance completeness, but the next WP0 execution gate can be planned from the audited JSONL result. Do not change source or rebuild to address the long model-file identity hash: Phase 3.5S identified that synchronous full-GGUF hashing occurs before the first WP0 event and Phase 3.5T successfully passed it. The production-stage requirement remains to move that full hash out of ordinary production startup while preserving explicit/offline integrity verification.

## 10. Final flags (owner report)

```
SAME_BINARY_REUSED=YES
SOURCE_CHANGED=NO
BINARY_CHANGED=NO
REINSTALLED=NO
FRESH_RUN_ID=YES
ENV_TEMPORARILY_UPDATED=YES
ENV_RESTORED=NO
DASHBOARD_LAUNCH=YES
BEFORE_BACKEND_INIT=PASS
MODEL_LOAD=PASS
CONTEXT_INIT=PASS
SEQ0_PREFILL=PASS
SEQ0_TO_SEQ1_CLONE=PASS
M4_APPEND=PASS
SEQ1_GENERATION=PASS
SEQ1_CLEANUP=PASS
SEQ0_INVARIANT=PASS
PRODUCTION_PPSA99575_TOUCHED=NO
PRODUCTION_CHECKOUT_TOUCHED=NO
FULL_MATRIX_RUN=NO
FULL_LIFECYCLE_SUITE_RUN=NO
TOTAL_GPU_ALLOC_STABILITY=UNVERIFIED
APR_HARDWARE_ACTIVITY=UNVERIFIED
```

**Disposition:** Phase 3.5T is an independently audited single-transaction runtime PASS for the stated 64K / 8K / M4-1K tuple. It does not pass or close the full WP0 matrix, repeated-lifecycle, total-GPU-allocation or APR criteria.


## 11. Production-stage model verification requirement

Phase 3.5S's owner-supplied source trace identifies an unconditional synchronous call to `file_sha256(cfg.model_path, actual_bytes, actual_sha)` at `wp0_harness.cpp:1640`, before the first `before_backend_init` event. The helper reads the entire approximately 22.8 GB GGUF through a 4 MiB buffer. Phase 3.5T measured this step at approximately 360.666 seconds.

This is not merely a diagnostic print: it performs a full-content SHA-256 computation as part of the harness's model-identity verification path. The precise comparison operands and mismatch/failure branch should be verified against the source before implementation, but the full-file fingerprint is the integrity evidence that this startup check produces.

**Production requirement:** do not retain this unconditional full-file hash in the normal production application startup path. A repeated six-minute synchronous read on every launch is unacceptable for ordinary startup.

Preserve model-integrity assurance through a separate design:
1. Verify the complete model hash and size during model provisioning/install or an explicit model-verification operation, rather than every ordinary launch.
2. Store a trusted manifest containing at minimum model identity, exact byte size and SHA-256; bind it to the installed model/configuration and update it whenever the model is replaced.
3. Use inexpensive startup checks (path, file presence, size and manifest/config identity) during normal launch.
4. Retain an explicit deep-verification mode for diagnostics, repair, model replacement and owner-requested integrity checks.
5. Define behavior when the model or manifest is missing, stale or mismatched; do not silently weaken model identity validation.

The current WP0 binary and its passing smoke-test behavior are not to be changed for this production-stage requirement. This is a recorded design requirement, not authorization to patch or rebuild now.


## 12. Independent raw-event audit — REVIEW_10 RAW_LOGS (2026-12-30)

The shell-captured `RAW_LOGS` artifact was independently fetched from `LittleFoxStudios/GPT/SCRATCH/TEST_REVIEW/REVIEW_10/ps5_after/RAW_LOGS` (Git blob SHA-1 `ad16a6c770f9d36e74546e5242061c365f984810`). Its embedded JSONL stream was parsed for run ID `phase35t-retry-20261230T064800Z`. The capture contains 1,048 valid records after a narrow shell-boundary repair: the first JSON object was prefixed with the two characters `ps`; stripping only that prefix produced a valid JSON object with the expected run ID. No other malformed JSON records were found.

Event inventory: 167 `memory` records, 878 `llama_log` records, one `effective_config` record, one `tx` digest and one `summary` record. All 878 llama log events had `is_alloc_fail=false`, `is_dev_loss=false` and `is_graph_err=false`.

The effective configuration record confirms `valid=true`, 65,536 context, `n_seq_max=2`, unified KV, Flash Attention, fused KV rows, Q8_0 K/V cache, batch 256, ubatch 64 and MoE streaming enabled. The transaction digest independently confirms 8,192/8,192 output tokens; clone 16.683 ms; M4 prefill 6.265878 s; first token 360.614 ms; combined clone + M4 + first token 6.6432 s; seq0 tensor/fingerprint/Kpool matches all true; seq1 empty and cleanup verified; context usable; 162 valid Direct Memory samples; minimum and ending largest-free-block values 4,406,116,352 bytes; graph allocation/free deltas zero; and total GPU allocation stability explicitly `UNVERIFIED`.

The summary confirms `SCOPED_PASS_MATRIX_INCOMPLETE`, clean exit code 0, one completed transaction out of 56 required, no completed lifecycle cycles at either context tier, 16K stress false, and the required matrix incomplete. Its 18 missing-gate strings comprise 15 remaining configuration combinations plus the two lifecycle-cycle gates and 16K output-stress gate.

The initial `before_backend_init` event occurs at 360.665832 s, independently confirming the approximately six-minute pre-backend startup delay observed during the earlier source trace. This supports the already recorded production requirement to avoid an unconditional full-GGUF hash on every ordinary production launch; it does not authorize modifying the passing WP0 binary.

**Audit limitations retained:** total GPU allocation stability and APR hardware activity remain unverified. The capture does not contain the separate matching per-run text `.log` or model manifest. Owner-reported WSL source and executable provenance are not independently re-established by this JSONL review. No source/build/runtime artifact was changed during this audit.