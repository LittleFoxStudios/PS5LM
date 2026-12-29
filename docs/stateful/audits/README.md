# Stateful Audit Records

This directory holds auditable research records for the v0.13.0 restart effort.

## Recording rules

Every audit should state:

1. Repository, branch, commit SHA and submodule SHAs inspected.
2. Whether the source is base llama.cpp, a PS5LM patch overlay, or the fully patched result.
3. Exact files and relevant line ranges.
4. Questions investigated and conclusions classified as FACT, INFERENCE, PROPOSAL or UNVERIFIED.
5. Commands, builds or tests actually run — or an explicit statement that none were run.
6. Files changed, if any. Read-only audits must say so.
7. Remaining blockers and the next recommended investigation.

Keep independent reviewer reports separate from the consolidated synthesis. Do not rewrite an unverified claim as a fact merely because two reviewers agree; agreement is not a substitute for source or runtime evidence.

## Current records

- PHASE_0.3-0.11_SYNTHESIS.md — consolidated source-level findings on internal sequence capacity, unified KV, idle-slot caching, Qwen4 Kpool clone risks, queue concurrency, sequence identity, token-exact output and recovery constraints. It does not claim runtime validation.
- PHASE_1_IMPLEMENTATION_SPEC.md (in docs/stateful/) — detailed WP1–WP7 implementation proposal and acceptance gates. It is a specification for independent review, not implementation approval.
- WP0_T5_IMPLEMENTATION_REVIEW.md — T5 source-review checkpoint: improvements confirmed, remaining blockers, validation limits, and Gemini's next read-only review scope.
- WP0_T5_GEMINI_ADVERSARIAL_AUDIT.md — Gemini's independent read-only T5 audit and ChatGPT reconciliation, including the production title-identity blocker, callback lifetime, strict CLI/device-loss/tool/asset gaps, and the duplicate-patch finding kept unverified.

- WP0_T5_PHASE2_IMPLEMENTATION_REPORT.md — Gemini's owner-approved Phase 2 correction report and ChatGPT reconciliation, including the reported 19-test Python PASS and the then-outstanding C++/Bash/WSL/splash/submodule blockers.
- WP0_T6_PHASE3_INDEPENDENT_AUDIT.md — read-only independent audit of the complete T6 package: all seven hashes independently match, all seven T5-to-T6 patch sections reconstruct exactly, metadata transformation is reconciled, and three P1 source defects plus C++/CMake/test-path gaps are recorded.
- WP0_PHASE3_4_TOOLCHAIN_READINESS_CHECKPOINT.md — Phase 3.4 reconciliation of T7–T10, the T9 disposable 63-patch replay, reported Phase 3.3B submodule initialization, independently verified T10 package hashes, exact WP0 SDK/RADV/host-tool requirements, and the Windows-sandbox NOT READY verdict. It preserves the unverified status of the external WSL/Linux environment.
- WP0_PHASE3_5A_WSL_TOOLCHAIN_READINESS_CHECKPOINT.md — T10.1 WSL discovery update: reported Ubuntu 24.04.5 host tools, dependency trees and compiled PS5 artifacts; stale pre-T8.2 harness blocker; unverified RADV Mesa 0010 archive inclusion and llama.cpp patch provenance; and the gated next steps before any approved cross-build.
- WP0_PHASE3_5A_T10_2_CLOSURE_CHECKPOINT.md — T10.2 closure reconciliation: 6/6 published package hashes independently match; RADV Mesa 0010 object-level verification is reported in the package; SDK revision ancestry remains unverified; WSL llama.cpp has a confirmed #63 divergence and an extra r32 stamp entry, with the important caveat that the patch helper stamps both newly applied and already-present/reverse-checked patches; stale WSL harness and no-build stop conditions remain.

## Next review

T10.2 is now published at [LittleFoxStudios/GPT — SCRATCH/T10_2](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/T10_2). ChatGPT independently recomputed the six payload hashes against the package manifest: **6/6 match**. The package reports object-level RADV Mesa patch 0010 evidence and confirms a divergence between the WSL llama.cpp patch stamp and the approved T9 replay. The report's SDK revision ancestry remains unverified, and the WSL harness is still stale pre-T8.2.

A key interpretation correction is recorded in the T10.2 checkpoint: the frozen `scripts/apply-patches.sh` appends every patch hash to its stamp whether the patch was newly applied or whether reverse-check showed it was already present. Therefore WSL stamp entry #64 proves r32 was processed/listed, but does not prove it introduced additional source changes. The read-only follow-up script `inspect_93b512fd_and_sdk_ro.sh` has been inspected but **not run**. The standalone SDK Git commands in Gemini's message are redundant; use the reviewed script from Ubuntu WSL and return `wsl_t10_2_remediation_ro.txt` for review.

Do not run `scripts/apply-patches.sh`, reset/clean llama.cpp, replace the stale harness, configure CMake, or build. Harness restoration and cross-build remain separate explicit approval gates. See [WP0 T10.2 closure checkpoint](WP0_PHASE3_5A_T10_2_CLOSURE_CHECKPOINT.md) and [T10.2 evidence package](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/T10_2).

Keep WP0 frozen at `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`, llama.cpp pinned at `d2bceda3de6d61429b885f4f012bc983c6dcfd50`, preserve the RAM-resident sequence-clone scope, and do not introduce SSD/disk-backed snapshots.
