# WP0 Phase 3.6A — APR Turbo / 128K dual-sequence Qwen4 roadmap

**Date:** 2027-01-01  
**Status:** ROADMAP ACCEPTED AS THE CURRENT PLANNING DIRECTION — EXECUTION NOT AUTHORIZED  
**Target title:** PPSA99576 only  
**Model:** Qwen4-35B-A3B-RP-Uncensored.i1-IQ2_XS.gguf  
**Prior result:** REVIEW_47 scoped latency pass, 14.8604 s at context 65,536 / output 8,192 / M4 4,096, n_batch=256 / n_ubatch=256, configured MoE cache budget 5,632 MiB.

## 1. Target validation profile

The working target profile is:

| Dimension | Target |
|---|---:|
| Effective context capacity | 128K tokens **per sequence** |
| Internal sequences | 2 |
| Sequence roles | seq0 = committed/resident; seq1 = temporary working sequence |
| Maximum M4 input | 8K tokens |
| Maximum generated output | 16K tokens |
| Model | Exact existing Qwen4 RP-Uncensored i1-IQ2_XS GGUF |
| Fast path | APR Turbo, with resolver and real DMA activity demonstrated |

**Interpretation recorded:** "128K / SEQ=2" means a 128K effective context for each of two internal sequences, not 128K total shared between them. This is a target requirement, not a proven setting. Before assigning `-c` or allocating memory, Gate A must establish how the exact runtime maps `n_ctx`, `n_ctx_seq`, `eff_n_ctx`, `eff_n_ctx_seq`, and `n_seq_max`. Do not assume that a single 128K global context provides 128K to each sequence.

**Interpretation recorded:** "MAX 16K tokens" means maximum generated output; "MAX 8K tokens" means maximum M4 input. If either dimension was intended differently, amend this roadmap before execution.

The two-sequence target means two internal sequence identities, not two concurrent transactions or two public server slots. Preserve the existing one-transaction-at-a-time ownership model.

## 2. APR Turbo provenance — external references, not local proof

The relevant external PS5LM references are:

- [PR #128 — APR MoE streaming, prefetch and PPR packager](https://github.com/cobanov/PS5LM/pull/128). Its description identifies patches 0040/0041 for hardware APR MoE streaming and non-blocking APR prefetch, plus native PPR packaging support.
- [PR #129 — APR Turbo](https://github.com/cobanov/PS5LM/pull/129). Its description identifies patch 0042 as an opt-in layer adding zero-copy UMA transfers, multithreaded pread, row/token-embedding streaming and Vulkan command-buffer prerecording, among other optimizations.
- [Issue #164 — APR activation recipe and measured results](https://github.com/cobanov/PS5LM/issues/164). The report says loose `/data` files did not resolve in that author's firmware 13.00 test, while PPR-installed files did; it also reports a 5.1x prefill result on a different Qwen4 quantization/model package and console setup.

These are external project reports. They do **not** prove that our REVIEW_43-derived ELF contains the exact 0040/0041/0042 patch set, that its linked APR symbols resolve to the correct system implementation, or that the reported performance gain will reproduce on our firmware 13.60 console and exact RP-Uncensored GGUF.

Potential runtime settings mentioned by the external reports include `LLAMA_PREAD_THREADS`, `LLAMA_STREAM_ROWS`, `LLAMA_STREAM_TOK_EMBD`, `GGML_VK_PRERECORD`, `LLAMA_COMPACT_KPOOL`, and `LLAMA_MOE_SPAN_GAP`. Treat these as audit candidates, not a preset to enable blindly. Determine which are present, supported, required and safe in our exact source/build before any configuration change.

## 3. Gate A — read-only APR Turbo source/build provenance audit

**Next proposed gate. No source edits, build, package, install or PS5 run.**

1. Retrieve and inspect the exact merged patch content and relevant documentation from external PRs #128 and #129; record their base commits, patch identities and scope.
2. Compare the external 0040/0041/0042 changes against the actual REVIEW_43-derived source overlay, including the owner-reported dirty llama.cpp diff and exact local file identities. Do not infer inclusion from a similar function name or from the fact that the build starts.
3. Reconcile source provenance with the REVIEW_43 ELF/build manifest and linked/imported APR symbols. Identify generated link stubs versus the intended runtime-resolved Ampr implementation, and establish whether the Turbo code paths are actually present in that binary.
4. Trace the full path from model file resolution through APR command-buffer submission, wait/completion and destination memory. Verify that waits cannot block the main thread without a safe watchdog/recovery design.
5. Identify the actual opt-in switches and defaults for the exact source revision. Audit the candidate environment knobs listed above, including interactions with existing MoE streaming, Kpool and memory settings.
6. Confirm supported firmware/SDK/API assumptions for our console. External issue #164's `downloadDataSize` and packaging observations were made on firmware 13.00; do not assume those constraints or toolchain results apply unchanged to our firmware 13.60.
7. Produce a read-only pass/fail/unknown report and a package/build go/no-go recommendation.

**Gate A exit:** evidence that the exact binary/source contains a compatible APR Turbo implementation, or a precisely scoped gap report explaining what would be required. No patch application is implied.

## 4. Gate B — PPR packaging and installation feasibility

**Proposed design/preflight only until separately authorized.**

1. Establish the exact model file set and SHA-256 from the owner-controlled source. The REVIEW_47 raw log identifies the current single GGUF as 22,822,007,232 bytes; confirm that the selected model still has this exact identity before packaging.
2. Determine package size, storage headroom, PPR content layout, title metadata, `downloadDataSize` behavior and install requirements for this console's actual firmware and SDK.
3. Evaluate the external report's LibUltraPkg v3.0.0 route against the actual local toolchain. Do not assume its successful firmware 13.00 install proves compatibility with our firmware.
4. Plan a self-contained installed model under the isolated `PPSA99576` title. Verify the installed model bytes by read-back hashing; package task dispatch/completion messages are not integrity proof.
5. Account for the reported single-title/port-8081 constraint: only the diagnostic title should be active during the test. Never use or modify `PPSA99575`.
6. Record storage, recovery, rollback and cleanup plans before any package/install authorization.

**Gate B exit:** a reviewed package/install plan with exact file identities, target paths, title ID, verified toolchain assumptions and recovery steps.

## 5. Gate C — prove APR activation on PPSA99576

**Requires separate explicit approval for packaging, installation and the one-shot hardware smoke test.**

1. Install only under `PPSA99576`; do not alter production title or either protected worktree.
2. Confirm the resolver returns valid IDs for every expected model file. A zero-resolved-file fallback must be treated as APR not active.
3. Capture APR command-buffer submissions, completions, bytes/pieces transferred, pool allocation and any errors. Distinguish actual APR DMA traffic from a log line saying APR is available.
4. Capture PREAD activity and determine which reads are expected under the Turbo design versus an APR fallback. Do not equate the presence of multithreaded pread support with APR DMA activation.
5. Confirm model load, first inference and clean shutdown on the diagnostic title. Stop if resolver, DMA, allocation, device-loss, memory-reserve or sequence integrity gates fail.

**Gate C exit:** positive evidence that APR DMA is actively transferring the intended model data on this exact console/model/build, with no silent zero-file fallback.

## 6. Gate D — matched PREAD versus APR Turbo benchmark

After APR activation is proven, compare the existing PREAD path with APR Turbo using the same exact model bytes, PS5, firmware, title build where possible, context/sequence settings, prompt fixture, M4 length and output length.

- Preserve a PREAD control and an APR Turbo candidate.
- Pre-register cold-start and warm measurements, reboot/warmup rules, sample count and aggregation method.
- Capture first-token latency, prefill tokens/s, decode tokens/s, full-output time, model-load time, I/O counters and memory telemetry.
- Keep both arms on the same console/session conditions and record any unavoidable difference such as package placement.
- Report variance and raw samples; do not copy the external report's 5.1x result as an expected result or acceptance promise.

**Gate D exit:** reproducible measured improvement (or an honest no-go) on our exact Qwen4 model. No assumed speedup multiplier.

## 7. Gate E — 128K / two-sequence profile validation

Only after APR activation and matched baseline evidence:

1. Validate the context allocation semantics and live effective values: per-sequence 131,072 tokens, two sequence identities, one transaction at a time.
2. Exercise the proposed profile with M4 inputs up to 8,192 tokens and generated outputs up to 16,384 tokens.
3. Verify seq0 committed-state tensor/fingerprint/Kpool invariance and exact seq1 refresh, empty-state and cleanup behavior.
4. Exercise boundaries and repeated cycles. Keep the existing required WP0 matrix and its 16K M4 stress case as engineering coverage; the product-profile M4 cap of 8K does not silently remove the existing 16K M4 test.
5. Preserve the existing strict <15 s latency gate where already defined. Do not silently extend that numeric threshold to a new context/M4/output combination without defining and approving the benchmark acceptance rule first.
6. Require actual MoE allocation and total GPU allocation stability evidence. Direct Memory must preserve at least 0.75 GiB throughout the relevant peak, not merely in point-in-time samples.
7. Capture allocator/device-loss/graph errors, APR/PREAD counters, Kpool state, output completion, memory peaks and full raw/JSONL telemetry.
8. Run the full required matrix and lifecycle cycles before claiming full WP0 acceptance. A scoped profile pass is not a matrix pass.

## 8. Non-negotiable boundaries

- Keep `PPSA99575` unchanged and unused for WP0.
- Keep `/home/josh/src/PS5LM-wp0` protected; work only in the explicitly designated diagnostic workspace when a future scope authorizes it.
- Do not apply external APR patches, modify runtime configuration, rebuild, sign, package, install or launch from this roadmap alone.
- No cache-budget increase is implied. Begin with the proven REVIEW_47 5,632 MiB configured budget unless a separately reviewed memory plan justifies another value.
- Keep the strict latency, sequence/Kpool invariance, allocation/device-loss and 0.75 GiB reserve requirements.
- Keep Phase 1 Stateful implementation **PROPOSED — NOT IMPLEMENTATION APPROVAL**. WP0 APR Turbo feasibility does not authorize production Stateful integration.

## 9. Current next action

**PROPOSED:** Gate A, the read-only APR Turbo source/build provenance audit. This roadmap checkpoint records the target and ordering only. It does not authorize source changes, builds, configuration edits, packaging, installation, deployment, or another hardware run.
