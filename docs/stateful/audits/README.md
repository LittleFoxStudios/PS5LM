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

## Next review

The Phase 3.1 host-validation checkpoint is recorded in [WP0_PHASE3_1_HOST_VALIDATION_CHECKPOINT.md](WP0_PHASE3_1_HOST_VALIDATION_CHECKPOINT.md). The scoped host checks are reported PASS: C++20 safety fixture, standalone extracted emergency JSON escaping helper, Bash syntax, and 21/21 Python tests. This does not prove the full WP0 executable builds or runs on PS5. The complete T7 package and its hashes are pending independent retrieval and verification. Phase 3.2 is a read-only integration-readiness audit: publish/verify T7 and the T6-to-T7 diff; inspect the exact pinned llama.cpp logger callback contract and clean patch order in a separate checkout; exercise Linux tool preflight for the actual `sh`/`awk` implementations; and verify the selected splash asset. Do not mutate the owner's existing llama.cpp worktree. WP0 remains stopped. No PS5 cross-build, install, launch, full matrix run, 40-cycle run, or production Stateful integration is authorized; a cross-build requires a separate explicit approval.
