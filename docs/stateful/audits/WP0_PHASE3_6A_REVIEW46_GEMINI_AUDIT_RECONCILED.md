# WP0 Phase 3.6A — REVIEW_46 Gemini read-only audit reconciliation

**Date:** 2027-01-01  
**Source:** Owner-supplied Gemini REVIEW_46 report  
**Mode:** ChatGPT reconciliation of supplied findings plus read-only external APR corroboration. ChatGPT did not inspect the local WSL tree or independently recompute its source hashes.


## 51. WP0 Phase 3.6A — REVIEW_46 Gemini read-only audit (owner-supplied findings, 2027-01-01)

The owner supplied Gemini's REVIEW_46 report. The report states that no source/config/test/build/console/Git mutation occurred. ChatGPT records these as **owner/Gemini-reported** findings; it has not directly inspected the local WSL worktree or independently recomputed the local hashes.

### 51.1 Source identity and dirty overlay

Gemini reports ISO root HEAD `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`, branch `wp0/sequence-clone-harness`, with the llama.cpp submodule modified and `ps5/wp0_harness/` untracked. Reported llama.cpp HEAD is `d2bceda3de6d61429b885f4f012bc983c6dcfd50`; dirty diff SHA-256 is `ffede2f549a290ed005625efffca153415be86a070c366f5452f917cb6b4c05f`. The harness hash matches the REVIEW_43/45 preflight value. Gemini supplied hashes for the relevant harness/shared-config/context/MoE/mmap/hparams/model files; see the full report.

The protected ORIG worktree was not inspected according to the owner-supplied report. This was not independently observable by ChatGPT.

### 51.2 APR resolver

Gemini reports the local dirty overlay calls `sceKernelAprResolveFilepathsToIds(&p, 1, &id, &bad)` with the normalized model path and no separate file-registration call immediately before resolution. The guard requires `rc == 0`, a non-invalid ID, and successful file-size equality. With REVIEW_45 values `rc=0xffffffff` and `id=0xffffffff`, `sceKernelAprGetFileSize` is short-circuited; `apr_sz=0` is not evidence that the file-size API itself returned zero. With no resolved files, the model loader does not allocate the APR command/bounce pools and uses the pread path. The build-time Ampr stub returns -1 as a link-time placeholder; whether runtime import resolution selects the intended system implementation is an implementation detail in the local report, not independently re-proven here.

**Additional independent context found by ChatGPT:** open issue [cobanov/PS5LM #164](https://github.com/cobanov/PS5LM/issues/164), created 2026-12-12, reports hardware testing that loose `/data` files fail APR resolution (reported errno 25), while PPR-packaged and installed files under `/app0` or `/user/app/...` resolve. The issue reports 2/2 packaged model files resolving and a measured 5.1x prefill improvement on its own Qwen4 test setup. This strongly supports the hypothesis that REVIEW_45's loose `/data/PS5LM/models/...` path is ineligible for APR. It is separate hardware evidence on a different setup/model/package and does not prove the user's console result or guarantee the same performance gain. Firmware/package constraints in that issue should not be assumed applicable without checking our console firmware and packaging process.

**Disposition:** APR path restriction is the leading explanation, not yet confirmed on our PS5 by a PPR-packaged model. Do not move/copy files or alter package layout without separate deployment authorization.

### 51.3 Dirty-overlay batch limit and config parser

Gemini reports local dirty-overlay `llama_moe_cache::max_batch=512` in `src/llama-moe-cache.h:42`, distinct from public pinned upstream HEAD's value 32. Local `check_stream()` rejects ubatch above the cap or a requested slot count exceeding allocated group slots. Context code clamps ubatch to min(n_batch, requested n_ubatch), then to max_batch, and invokes `check_stream()`.

For Qwen4EXP, Gemini reports the requested slot count is capped by the expert dimension at the same value for ubatch 128 and 256. This supports source-level acceptance of ubatch 256 when n_batch is 256, subject to the actual cache slot capacity already satisfying the guard. The shared-config parser reportedly accepts non-zero uint32 batch/ubatch values and checked uint64 MiB cache budgets. Therefore the proposed settings are **config-accepted without C++ edits**, not yet proven safe or performance-positive on hardware.

### 51.4 Memory/tuning assessment

Gemini's arithmetic scenario:
- REVIEW_45 configured MoE cache budget: 5,632 MiB.
- Proposed budget: 7,680 MiB (additional 2,048 MiB / 2 GiB).
- REVIEW_45 point-sampled largest-free Direct Memory block: 4,330,618,880 bytes (~4.03 GiB).
- Estimated additional ubatch-256 compute/graph scratch over ubatch 128: approximately 128–145 MiB.
- Nominal remainder after subtracting both: approximately 1.89 GiB, above the 0.75 GiB reserve floor by approximately 1.14 GiB.

This is only a rough bound. It does not establish actual allocation, contiguous allocation success, intra-call peak, fragmentation or total GPU allocation stability. REVIEW_45 JSONL explicitly marks `moe_actual_alloc_bytes` and `total_gpu_alloc_stability` UNVERIFIED and memory sample semantics as point-in-time. The raw runtime log also states `Vulkan0 MoE cache size = 5631.38 MiB for 8910.00 MiB of host experts`; REVIEW_46 should reconcile whether this is actual reserved/allocated cache capacity, configured/usable capacity or another accounting quantity. Do not use the nominal subtraction as a PASS.

**Assessment:** combined ubatch=256 / cache=7,680 MiB remains UNVERIFIED. Do not change both values in one experiment.

### 51.5 Timing/profile analysis

REVIEW_46 reports:
- `m4_prefill_us` decreased from 23.763772 s at ubatch 64 (REVIEW_24) to 21.294183 s at ubatch 128 (REVIEW_45), approximately 10.4% faster.
- Whole-run pread fell from 116,029.64 MiB in 57,852.63 ms to 77,126.19 MiB in 41,600 ms. This is not M4-only.
- Selected in-M4 profile sample at ubatch 64: 8.2 ms in-copy, 6.7 ms expert-ID wait, 1.51 ms read.
- Selected in-M4 profile sample at ubatch 128: 14.2 ms in-copy, 12.2 ms expert-ID wait, 2.07 ms read.
- Selected sample windows have different cumulative copy counts; per-copy averages cannot be treated as complete M4 totals. The higher per-copy wait at ubatch 128 does not by itself demonstrate worse aggregate waiting when copy frequency is lower.

The M4 aggregate timer surrounds `decode_tokens_for_seq(...)` plus `llama_synchronize(ctx)`. Gemini reports an optional `m4_diag_timing` source event exists behind `WP0_M4_DIAG_TIMING`, but the macro was not enabled in REVIEW_43/45. Activating that substage timer therefore requires a separate instrumented build; it cannot be turned on by the existing runtime args alone.

### 51.6 Warning and remaining qualification

Gemini notes the current source prints one Direct Memory field using `PRIu64`. This observation alone does not close the distinct REVIEW_43 Stage D compiler warning until the precise warning's value expression and format call are mapped to the full call. Keep REVIEW_44 open and do not declare the previously reported `%lu` / `unsigned long long` mismatch fixed without that reconciliation.

**Disposition:** REVIEW_46 source/log audit is recorded as owner/Gemini-reported complete. APR path cause is strongly supported by separate upstream-project hardware evidence; ubatch 256 is source/config-accepted in the reported dirty overlay; memory safety of cache=7,680 remains UNVERIFIED; the <15 s M4 gate remains failed.



## External APR source

The original PS5LM repository issue [cobanov/PS5LM #164](https://github.com/cobanov/PS5LM/issues/164), created 2026-12-12, reports that loose /data paths fail APR file resolution (errno 25) while PPR-packaged/installed files under /app0 and /user/app resolve; its author reports 2/2 model files active after packaging. It reports 5.1x prefill on a separate PS5/model setup. Treat the issue as external hardware evidence, not as a reproduced result on the user's console.

