# WP0 Phase 3.6A — 128K / 16K output / 16K M4 read-only preflight audit

**Date:** 2027-01-01  
**Repository documentation branch:** LittleFoxStudios/PS5LM, stateful/v0.13.0-restart  
**Reviewed documentation parent:** 2fe7b5dd6dd8d907ffcfa747920c5f2128bd920e  
**Diagnostic workspace:** /home/josh/src/PS5LM-wp0-r26-diag (owner/Gemini-reported; not accessed by ChatGPT)  
**Owner-supplied report:** D:\CODEX\SCRATCH\WP0_128K_16K_M4_PREFLIGHT.txt  
**Status:** Read-only source preflight completed; GO TO SEPARATE RUN-APPROVAL REVIEW. No PS5 run authorized.

## 1. Evidence classification and scope

The owner supplied Gemini's complete read-only preflight report. All local source paths, line ranges, source hashes, binary hashes and control-flow claims below are OWNER/GEMINI-REPORTED. ChatGPT did not access the local WSL worktree or the saved report file and did not inspect local binary bytes.

The supplied report states no source/config changes, build, test, link or launch occurred. It also states the protected ORIG worktree /home/josh/src/PS5LM-wp0 was not accessed and PPSA99575 was untouched.

## 2. Identity checks (owner/Gemini-reported)

| Item | Reported value |
|---|---|
| ISO root HEAD | 03eaf691c1012f8d4d99e8107eeef0db5ae8151e |
| llama.cpp HEAD | d2bceda3de6d61429b885f4f012bc983c6dcfd50 |
| REVIEW_47 eboot.bin size | 66,538,575 bytes |
| REVIEW_47 eboot.bin SHA-256 | 30be5a9d439ed0eccb894d78fd93adce387a972fc67e5a9b2dd8dda3f121e8af |
| wp0_harness.cpp lines / SHA-256 | 2,313 / 2a7ed27139209799e487cc09a876c6db41bc5960fa995bacdce17860615d84ed |
| wp0_shared_config.hpp lines / SHA-256 | 685 / 0b7f9726246a5ab9318ad9309525ea2d53dcbc5dbcb62ae8bc18df131b4b2266 |

The local worktree does not contain the documentation-branch probe specification file. This is not a blocker: the documentation branch is separate and the diagnostic WSL worktree is intentionally not synchronized or mutated by this audit.

## 3. Latency metric and transaction control flow

The owner report says wp0_harness.cpp:63 defines kMaxClonePrefillFirstTokenSec = 15.0. At line 1498, the predicate is:

    (clone_us + m4_prefill_us + first_token_us) converted to seconds < 15.0

This is not full 16K output-generation duration. It measures clone + M4 prefill + first-token latency.

The owner report gives the normal run_transaction() sequence at wp0_harness.cpp:1017–1527:

1. seq0 pre-serialize SHA-256, fingerprint and Kpool probes (1218–1243).
2. seq1 clone, sync and split-SHA equivalence (1246–1263).
3. M4 append/prefill, sync and Kpool refresh check (1266–1328).
4. Full generation loop, sync and after_gen_peak snapshot (1330–1423).
5. seq1 removal, sync and cleanup verification (1425–1460).
6. seq0 post-cleanup SHA-256, split fingerprint and Kpool equality checks (1462–1471).
7. Graph-allocation probe deltas and DM tracker tail capture (1473–1497).
8. Latency comparison (1498), r.ok assignment and failure reason (1500–1512), transaction record emission (1517) and return (1518).

**Conclusion:** On the normal path, latency >=15.0 seconds does not abort generation. It is evaluated after output, seq1 cleanup and seq0 checks; the report says the failure reason becomes latency_ge_15s and overall exit code is 1.

The source report found no internal watchdog/deadline in wp0_harness.cpp. Whether an external PS5 OS or ShadowMount+ monitor can terminate the process is UNVERIFIED.

## 4. Full 16,384-token generation

The owner report states:

- The selectors 131072u, 16384u and 16384u are present in the accepted built-in lists (wp0_harness.cpp:836–838, 1837–1839).
- suppress_eog=true is passed at line 2052.
- The generation loop runs to max_gen_tokens (1371); EOG/EOS tokens are remapped (1380–1383) rather than stopping natural generation.
- JSONL event == tx contains req_toks and gen_toks (1039, 1059).
- The harness requires r.generated_toks == r.requested_toks (1503, 2054).

A full 16K stress generation should be accepted only when the recorded transaction has req_toks=16384 and gen_toks=16384, with no seq1_gen_failed_at_<i> or device_loss_* failure reason. Because EOG is suppressed, this is a forced token-count stress, not a natural-EOS behavior/quality test.

## 5. Unified KV capacity and exact occupancy

The owner report says wp0_harness.cpp:1896–1897 sets n_ctx=ctx_tier, n_seq_max=2, kv_unified=true and offload_kqv=true. src/llama-context.cpp:432–435 pads n_ctx to 256 and sets n_ctx_seq=n_ctx in unified mode; wp0_harness.cpp:920 asserts two sequence identities and effective global/per-sequence capacity at least ctx_tier.

For the chosen tuple, the reported harness accounting is:

| Segment | Tokens |
|---|---:|
| Shared seq0/seq1 prefix | 98,240 |
| seq1 M4 append | 16,384 |
| seq1 generated output | 16,384 |
| **Unique unified-KV cells** | **131,008** |
| Configured context capacity | 131,072 |
| **Nominal remaining positions** | **64** |

The reported skip guard passes: 16384 + 16384 + 256 = 33024 < 131072.

This is a shared-prefix two-sequence arrangement, not two independent 128K allocations. The 64-token margin is narrow. The eventual run must confirm the actual M4 and generated-token counts and any additional token/framing behavior visible in JSONL.

## 6. Memory, Kpool and allocation telemetry

The owner report states:

- Samples are point-in-time observations via capture_mem_snapshot() / dm_tracker.record(m).
- Sampling occurs at phase boundaries and every 64 decode tokens (kGenSampleInterval=64, report cites wp0_harness.cpp:66, 1410–1415), plus after_gen_peak and after_seq1_cleanup snapshots (1423, 1442).
- dm_min_including_prefill_bytes is the minimum sampled dm_largest_free_block_bytes; it is not a continuous hardware peak/high-water measurement.
- moe_actual_alloc_bytes and total_gpu_alloc_stability are hardcoded UNVERIFIED (947, 969, 1055, 1786).

**Conclusion:** This exact zero-rebuild binary cannot prove that Direct Memory stayed at or above the required 0.75 GiB reserve throughout the transaction. It can only report sampled observations. It cannot prove actual MoE allocation or total GPU allocation stability.

Do not describe any sample above 0.75 GiB as continuous reserve proof.

## 7. Sequence cleanup and fatal paths

**Normal and latency-failure path:** seq1 removal/cleanup and seq0 post-cleanup fingerprint/Kpool checks execute before the latency comparison.

**Error paths reported by Gemini:**

- Decode/M4/clone/Kpool errors call finalize_failure(reason, true) and run_checked_seq1_cleanup(...).
- Device-loss errors call finalize_failure(reason, false) and deliberately skip cleanup.
- std::bad_alloc calls finalize_no_cleanup_static (skipped_alloc_failure).

Therefore the preflight establishes cleanup on the normal path and on a latency-only failure, not all failure cases. Device-loss or bad-allocation outcomes must be classified as aborted/failed runs; they cannot count as successful seq1 lifecycle validation. The owner report does not establish external recovery behavior after such fatal errors.

## 8. Decision matrix

| Question | Result |
|---|---|
| 131072 / 16384 / 16384 selectors accepted | PASS |
| Context capacity per sequence | PASS (unified-KV limit/readback) |
| Shared unified-KV occupancy sufficient | PASS, 64 nominal token margin |
| Full 16384-token generation possible | PASS by forced EOG suppression; verify req/gen counts in JSONL |
| Latency threshold aborts normal generation | NO |
| Seq0 checks execute after latency-only failure | YES |
| Seq1 cleanup executes after latency-only failure | YES |
| Internal watchdog can terminate run | NO evidence in harness |
| External OS / ShadowMount+ watchdog | UNKNOWN |
| Continuous Direct Memory peak is measured | NO |
| 0.75 GiB reserve can be proven by this binary | NO |
| Actual MoE allocation is measurable | NO; hardcoded UNVERIFIED |
| Total GPU allocation stability is measurable | NO; hardcoded UNVERIFIED |
| One-run normal-path diagnostic objective feasible | YES, subject to explicit run approval and telemetry limitations |

## 9. Run-approval review — not authorization

**Recommendation: GO TO SEPARATE RUN-APPROVAL REVIEW.**

The read-only preflight supports one bounded diagnostic stress run on the immutable REVIEW_47 PPSA99576 binary with selectors 131072 / 16384 / 16384, unchanged app-args (-b 256, -ub 256, --moe-cache-mib 5632) and a proposed env-only selector/run-ID/log-path delta.

The run can test actual context initialization, forced 16K token generation, 16K M4 stress, normal-path seq1 cleanup and seq0 invariance, and sampled memory behavior. It cannot close the continuous 0.75 GiB Direct Memory reserve, actual MoE allocation or total GPU allocation stability gates.

Before authorization, the owner must explicitly decide whether this is acceptable as a bounded diagnostic stress run with those memory/allocation gates remaining UNVERIFIED. If continuous reserve proof is required before even attempting the stress run, the correct result is NO-GO for this binary.

The 15-second verdict is specifically clone + M4 prefill + first-token latency; it does not represent full generation duration. The expected latency-failure exit code of 1 does not mean generation/cleanup was interrupted on the normal path.

No run is authorized by this report.

## 10. Preservation statement

The owner/Gemini report states:

- Diagnostic root HEAD remained 03eaf691c1012f8d4d99e8107eeef0db5ae8151e.
- llama.cpp remained d2bceda3de6d61429b885f4f012bc983c6dcfd50.
- No tracked/untracked source/config files changed.
- No tests or binaries ran; no build/link occurred.
- No env.txt or app-args.txt changes occurred.
- No package/sign/install/transfer/deploy/launch activity occurred.
- Protected ORIG was not accessed and PPSA99575 was untouched.

ChatGPT did not independently inspect the local paths or saved Gemini report. The evidence remains owner/Gemini-reported.
