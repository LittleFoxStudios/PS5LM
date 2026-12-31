# WP0 Phase 3.6A — REVIEW_23 single-runtime pass and root-cause closure

**Date:** 2026-12-31  
**Documentation branch:** `stateful/v0.13.0-restart`  
**PS5 evidence:** [REVIEW_23](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_23)  
**Prior selector preparation:** [REVIEW_13](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_13)  
**Prior selector test correction:** [REVIEW_14](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_14)  
**Pre-update docs branch HEAD inspected:** `e1eef1f8e7b795c28b806f40f57883606510aa9e`

## 1. Purpose and scope

Record the first PS5 runtime execution of the Phase 3.6A selector-capable WP0 binary after the Phase 3.6A target compile/link, signing, staging, package and installation gates. Independently inspect the uploaded REVIEW_23 packet and update the project checkpoint.

This is a documentation/evidence audit. No PS5 command, source mutation, rebuild, signing, packaging, install, remount, launch, model change, Git worktree mutation or production-title access was performed as part of this audit. The sole console launch described below is owner/Gemini evidence from REVIEW_23, not an action performed by ChatGPT.

## 2. Evidence inventory and independent readback

GitHub `LittleFoxStudios/GPT` `main` contains all nine expected REVIEW_23 files:

- `00_summary_and_flags.txt`
- `01_preflight_and_env_baseline.txt`
- `02_env_update_verification.txt`
- `03_launch_observation.txt`
- `04_runtime_diagnostics.txt`
- `05_new_run_raw_log.log`
- `06_new_run_events.jsonl`
- `07_post_run_integrity_and_scope.txt`
- `08_final_findings.txt`

ChatGPT independently fetched the raw JSONL Git blob `82b6c087904bd2117213b1bb96ac675783c45981` and parsed all 1,049 records. There were zero malformed lines. Event counts: 1 `selector_config`, 167 `memory`, 878 `llama_log`, 1 `effective_config`, 1 `tx`, and 1 `summary`. The raw text log was also fetched (Git blob `5b4a9b12f0bd9192524b42948c7bf965b63942b4`) and its model-load/runtime output inspected.

Owner evidence reports:
- raw log: 541,631 bytes, SHA-256 `F55C9FFCA926A9CFE3EA51B790C730815EAA28962957391E20BFF11F3129ED16`;
- JSONL: 389,818 bytes / 1,049 lines, SHA-256 `2E285DCCE8256B5655955EFFE25595D57FD421BB21E665C1D414EE0347E160CE`;
- run ID: `phase36a-diag-20261231T042435Z`.

These SHA-256 values are transcribed from the owner evidence packet; the independent readback here establishes the GitHub content and JSONL parsing, not an independent SHA-256 recomputation of the console files.

## 3. Runtime facts

The evidence records exactly one manual PS5 home-screen launch of installed title `PPSA99576` (PID 107, app ID `0x00004018`). It ran for approximately 14 minutes 35 seconds, reported no crash/SIGSYS, and exited with harness `exit_code=0). ShadowMount sandbox/runtime layers were released cleanly.

The effective configuration event identifies Qwen4-35B-A3B-RP-Uncensored, 65,536 context, `n_seq_max=2`, unified KV, Flash Attention, fused KV rows, Q8_0 K/V cache, batch 256 / ubatch 64 and MoE streaming enabled.

The completed one-shot transaction selected `65536x8192xm4=1024`:
- 8,192 requested and 8,192 generated tokens;
- clone 17,107 microseconds;
- M4 prefill 6,288,897 microseconds;
- first token 362,501 microseconds;
- combined clone + M4 prefill + first token 6.6685 seconds, below the strict 15-second target for this tuple;
- destination-clone equivalence and seq0 tensor/fingerprint/Kpool comparisons all true;
- seq1 refresh, empty-state and cleanup verification all true;
- 162 valid Direct Memory samples, zero invalid samples, minimum 4,399,824,896 bytes (~4.10 GiB);
- zero allocation failures, zero device-loss flags and zero graph allocation/free deltas in the recorded transaction.

Memory qualification: the JSONL declares `mem_snapshot_semantics="point_in_time_not_intra_call_peak"`. The sampled minimum is above the 0.75 GiB threshold, but it is not proof of the intra-call peak. The record explicitly leaves total GPU allocation stability `UNVERIFIED`. APR hardware activity was not established.

## 4. Root-cause closure

REVIEW_22 identified that the prior REVIEW_20 launch pointed `PS5LM_WP0_LOG` and `PS5LM_WP0_JSONL` at existing Phase 3.5T files. With `PS5LM_WP0_SINGLE_TX=1`, the exclusive-log guard at `wp0_harness.cpp:1629-1633` correctly refused to overwrite them and returned 2; the observed SIGSYS occurred during that exit path.

REVIEW_23 preflight confirmed the original `env.txt` size/hash and both old log-file baselines. It then changed only the run ID and two log destinations, verified the resulting 243-byte `env.txt` SHA-256 (`E2EDA2BC3C585AEDA86E9C0949AE5524008D1F4C46C52B7BE055D50682FFD98E`), and used two previously absent paths. The new run passed the overwrite guard, created both files and completed without SIGSYS. The Phase 3.5T logs retained their exact baseline byte counts and SHA-256 values.

**Conclusion — FACT from the recorded guard behaviour and successful controlled retry:** the stale log destinations caused the prior immediate exit. There is no evidence requiring a source fix, rebuild, resign, repackage or reinstall for this issue.

## 5. Selector result: default path only

The new binary contains the selector implementation, but this REVIEW_23 run did not test an environment override. Its JSONL records:
- `selector_source="default"`;
- `env_origin="none"`;
- requested context/output/M4 values all `"<default>"`.

The selected default tuple was `65536x8192xm4=1024`. Therefore, REVIEW_23 proves a clean default-config runtime transaction, not yet the env-file selector path.

The reviewed selector code in REVIEW_13's `phase36a_stage2.diff` uses three required keys: `PS5LM_WP0_CTX_TIER`, `PS5LM_WP0_OUTPUT_TIER`, and `PS5LM_WP0_M4_LEN`. It rejects partial, duplicate, mixed-origin and CLI-conflicting sets; requires single-transaction mode; and checks `m4 + output + 256 < context`. The first remaining tuple suggested for an env-file smoke is 65,536 / 8,192 / 4,096, which passes that arithmetic guard.

## 6. Acceptance status

| Gate | Current evidence |
|---|---|
| Phase 3.6A PS5 target binary build/sign/package/install | Completed in prior REVIEW_15–19 gates; REVIEW_23 reused installed title |
| Default tuple 65,536 / 8,192 / 1,024 | Scoped runtime PASS |
| Environment selector path | Not tested in REVIEW_23 |
| Remaining configuration tuples | 15 remain |
| 8K output | 8,192 / 8,192 generated; pass for this tuple |
| 16K output capability/stress | Not yet run; `stress_16k_ok=false` |
| Repeated lifecycle | No cycles completed |
| Direct Memory sampled minimum | 4.10 GiB; point-in-time samples only |
| Total GPU allocation stability | UNVERIFIED |
| APR hardware activity | UNVERIFIED |
| Full WP0 acceptance | OPEN; `SCOPED_PASS_MATRIX_INCOMPLETE` |

## 7. Next recommended gate

Not an authorization to launch. The next smallest useful runtime test is one selector-backed single transaction using all three environment keys in `/data/PS5LM/env.txt`:

```ini
PS5LM_WP0_CTX_TIER=65536
PS5LM_WP0_OUTPUT_TIER=8192
PS5LM_WP0_M4_LEN=4096
```

Keep `PS5LM_WP0_SINGLE_TX=1`. Use a new unique run ID and two unused output paths. Do not split selector keys between inherited process environment and env.txt, and do not combine them with CLI tuple selectors. Before continuing the matrix, require the resulting JSONL to show `selector_source="env"`, `env_origin="env_file"`, the exact requested/resolved tuple and a passing transaction. Each subsequent tuple needs its own fresh run ID and two fresh log paths; preserve all earlier logs.

The current status records 20 lifecycle cycles per context tier (40 total), and the harness summary exposes separate `0/20` lifecycle gates for 64K and 128K. However, §4.6 of `WP0_CODEX_EXECUTION_BRIEF.md` describes 20 cycles at the largest passing workload. This documentation discrepancy must be explicitly reconciled with the owner before lifecycle execution; this audit does not decide to change the target.

WP1 and production Stateful integration remain unauthorized. No source or production changes are implied by this scoped runtime pass.
