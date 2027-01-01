# WP0 Phase 3.6A — REVIEW_46 proposed next gate: read-only M4, APR and MoE tuning audit

## 50. WP0 Phase 3.6A — REVIEW_46 next gate: read-only M4, APR and MoE tuning/source audit (2027-01-01)

PROPOSED — READ-ONLY SOURCE AND LOG AUDIT. This is the next task. It supersedes REVIEW_44 as the immediate priority; REVIEW_44 is still not completed. No source change, test change/execution, configuration edit, rebuild, hardware rerun, signing, deployment or console action is authorized.

### 50.1 Exact sources and immutable evidence

Use the exact local ISO diagnostic worktree /home/josh/src/PS5LM-wp0-r26-diag and the REVIEW_45 packet. Before analysis, record ISO root HEAD/status and exact third_party/llama.cpp HEAD/status, actual dirty llama.cpp diff hash, relevant source-file SHA-256 values, compiled harness source SHA-256 and REVIEW_43 ELF identity. The REVIEW_45 preflight reported root HEAD 03eaf691c1012f8d4d99e8107eeef0db5ae8151e; llama.cpp HEAD d2bceda3de6d61429b885f4f012bc983c6dcfd50; submodule working tree modified; harness directory untracked. If material source identity differs, document it and stop analysis of that changed source until provenance is reconciled. Do not inspect or modify ORIG.

### 50.2 APR failure — exact call path, not guesses

Trace the exact PS5 APR unavailable log site and its caller/callee chain in the local ISO llama.cpp overlay. Explain:
- What rc=0xffffffff, id=0xffffffff, apr_sz=0 mean according to the actual API types/implementation.
- Which APR initialization, file registration, path or storage-location conditions are required on PS5.
- Whether /data/PS5LM/models/... is an eligible path and what path the runtime actually passes to APR.
- Whether failure is due to unsupported location/registration, initialization order, permissions, file sizing/representation, unavailable API/runtime capability or another demonstrated cause.
- Which source and logs prove the conclusion; distinguish FACT from inference.

Do not propose copying the 22.8 GB model to another path, changing mounts, registering APR assets, or changing initialization as an action. Identify candidate prerequisites only. No PS5 filesystem or config mutations.

### 50.3 Zero-rebuild tuning hypothesis: ubatch 256 + MoE cache 7680 MiB

The owner proposes evaluating -b 256 -ub 256 and --moe-cache-mib 7680 using existing shared configuration, without C++ changes. Audit this as a feasibility question only.

Inspect the exact local:
- llama_moe_cache::max_batch declaration and all uses.
- Complete check_stream() function, token/slot-capacity guards.
- llama context n_batch / n_ubatch validation and any MoE-specific ubatch clamping.
- Cache-budget parsing, bytes/MiB conversion, allocation/eviction policy and actual-allocation telemetry.
- Transient scratch/graph allocations that may grow at ubatch 256.
- Shared app-args allowlist/precedence and whether ubatch 256 plus 7680 MiB would be accepted and read back without a C++ change.

Important source discrepancy: public pinned upstream commit d2bceda3de6d61429b885f4f012bc983c6dcfd50 has static constexpr int64_t max_batch = 32 in src/llama-moe-cache.cpp (line 369 in that upstream snapshot), with check_stream() rejecting zero, over-max_batch or slot-capacity-exceeding token batches (around line 698). This does not establish the value in the dirty ISO overlay actually used for REVIEW_43. The previously discussed 512 may be a local overlay value; verify exact local source and diff before using it.

Current REVIEW_45 facts: effective n_batch=256 / n_ubatch=128; configured cache budget 5,632 MiB; moe_actual_alloc_bytes=UNVERIFIED; point-sampled minimum largest-free Direct Memory block 4,330,618,880 bytes (~4.03 GiB); memory sampling is not an intra-call peak; total GPU allocation stability UNVERIFIED.

Arithmetic-only scenario: 7,680 MiB minus 5,632 MiB is +2,048 MiB (=2 GiB). Subtracting 2 GiB from the observed ~4.03 GiB sample gives ~2.03 GiB, above the 0.75 GiB reserve floor. This is not a fit/safety proof: configured budget is not actual allocation, the current sample is point-in-time/largest-contiguous-free, ubatch 256 can increase transient scratch/graph demand, and no concurrent peak/allocation-stability measurement exists. Provide a defensible bound or classify fit as UNVERIFIED. Do not call it cleanly fitting unless actual source math and evidence support that conclusion.

### 50.4 REVIEW_45 / REVIEW_24 profile and timer reconstruction

Use the exact JSONL and raw logs in the published REVIEW_45 and REVIEW_24 packets. Re-extract every MoE profile record around seq0 prefill, clone, M4 prefill, first decode and generation, with elapsed_us, cumulative copy count, in-copy time, expert-ID wait, between-copy time, file-read time, uploads and fills/copy. Extract exact JSONL memory phase timestamps. Locate source timer start/stop boundaries and determine what m4_prefill_us includes/excludes. Check whether distinct m4_diag_timing or an equivalent exists in source/raw log.

REVIEW_45 JSONL currently shows point-in-time M4 memory events plus aggregate tx.m4_prefill_us; the raw log has no M4/prefill/clone/timing lines. Do not sum overlapping/cumulative profile averages as if they were elapsed M4 time. Do not attribute the full-run 77,126.19 MiB / 41.6 s file-read summary to M4. Distinguish sample averages from cumulative totals and M4-only counters. Reconcile why the sampled REVIEW_45 line (12.2 ms expert-ID wait / 2.07 ms read per copy) is higher than the REVIEW_24 sampled line (6.7 ms / 1.51 ms) despite the lower total M4 prefill. Determine what can and cannot be inferred.

### 50.5 Deliverable and stop condition

Return a read-only report with source identities/hashes; APR call path, API semantics and proven path prerequisites; exact dirty-overlay max_batch/check_stream logic; cache-budget allocation behavior; a GO / NO-GO / UNVERIFIED assessment of ubatch 256 + 7680 MiB with assumptions and memory calculations; REVIEW_24/REVIEW_45 timing/profile comparison and timer boundaries; FACT / INFERENCE / UNVERIFIED findings; one recommended next experiment; and confirmation no files/config/tests/build/SDK/console/Git refs were modified.

Stop after the report. Any app-args change or PS5 rerun—including testing ubatch 256/cache 7680—requires separate explicit owner approval. Any source edits, instrumentation, build or deployment each require separate authorization. Preserve REVIEW_43 and REVIEW_45 artifacts unchanged.

Objective: understand APR root cause, identify the true M4 bottleneck, and rigorously assess the proposed config-only tuning before authorizing another hardware run.

