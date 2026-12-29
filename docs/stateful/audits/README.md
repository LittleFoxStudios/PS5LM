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

## Next review

Phase 3.5A initial WSL inventory has been captured, but toolchain readiness is **not yet established**. Gemini's local T10.1 report says the Ubuntu 24.04.5 WSL2 environment contains the required host tools, PS5_Vulkan/Mesa/PayloadSDK source trees, Vulkan headers and key prebuilt artifacts. The T10.1 package is currently at `D:\CODEX\SCRATCH\T10_1\`; it has not yet been published to GitHub or independently rehashed by ChatGPT. T10 remains the published Windows-only snapshot and is unchanged.

The immediate blockers are: (1) WSL has a stale pre-T8.2 harness; (2) exact WSL llama.cpp patch contents/provenance and helper stamp are unverified despite matching T9 aggregate diff counts; (3) Mesa patch 0010 source was inspected, but the compiled RADV archive has not been proven to contain the change; and (4) SDK-fork revision and all required target link inputs still need read-only confirmation.

**Next gate — Phase 3.5A read-only closure checks:** verify the RADV archive at object/symbol level and record its hash; inspect the SDK fork revision and target link inputs; record the exact WSL llama.cpp diff, untracked-file hashes and patch stamp/manifest; and determine how the build helper would behave against that already-patched tree without executing it. Do not run `scripts/apply-patches.sh`, configure CMake or build.

After review of those checks, harness backup/replacement with the exact T8.2 package requires separate explicit owner approval and destination SHA-256 verification. A PS5 cross-build requires another separate explicit approval. Packaging, installation, console launch, the 16-case matrix, 40 lifecycle cycles and production Stateful integration remain separate gates.

Keep WP0 frozen at `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`, llama.cpp pinned at `d2bceda3de6d61429b885f4f012bc983c6dcfd50`, preserve the RAM-resident sequence-clone scope, and do not introduce SSD/disk-backed snapshots.