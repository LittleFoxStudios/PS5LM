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

## Next review

Phase 3.4 is complete. T10's nine payload-file SHA-256 entries independently match its manifest. At review start, the frozen WP0 parent comparison showed 40 commits ahead and 23 documentation-only paths. The initial checkpoint publication and subsequent text reconciliations were also documentation-only; the last read-back before final text reconciliation showed 46 commits ahead, 0 behind, and 24 compared paths, all under `docs/stateful/`. The Phase 3.4 checkpoint records the Windows-sandbox NOT READY verdict, the reported Phase 3.3B submodule initialization, the T9 disposable patch replay, and the exact WP0 build prerequisites.

**Next gate — Phase 3.5A, read-only Linux toolchain discovery:** inspect the existing WSL/Linux or dedicated build-machine environment outside the restricted Windows sandbox. Verify exact paths, versions, Git identities, submodule states, required PS5 SDK/RADV artifacts, Vulkan/SPIR-V headers, and every WP0 host preflight tool. The SDK fork is required on this baseline because five `patches/sdk/*.patch` files are present. Include `sh`, `env`, `tee`, `sed`, `cp`, and `chmod` in addition to the tools already listed in T10.

Do not install/download dependencies, configure CMake, invoke `scripts/apply-patches.sh`, compile, package, install or launch WP0 during Phase 3.5A. A PS5 cross-build requires separate explicit owner approval after readiness is established; installation, launch, the full matrix/40-cycle run, and production Stateful integration each remain separate approval gates. WP0 stays frozen at `03eaf691...` with llama.cpp pinned to `d2bceda3...`.
