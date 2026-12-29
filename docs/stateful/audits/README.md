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

- WP0_T5_PHASE2_IMPLEMENTATION_REPORT.md — Gemini's owner-approved Phase 2 correction report and ChatGPT reconciliation, including reported 19-test Python PASS, remaining C++/Bash/WSL/splash/submodule blockers, source hashes, and the independent-review gate.

## Next review

Gemini's Phase 1 read-only T5 audit is recorded in WP0_T5_GEMINI_ADVERSARIAL_AUDIT.md. Her owner-approved Phase 2 implementation report and ChatGPT reconciliation are recorded in WP0_T5_PHASE2_IMPLEMENTATION_REPORT.md. The 19 Python tests are reported PASS, but the C++ fixture, Bash syntax, POSIX lock path, pinned logger contract, exact patch application, splash staging, and PS5 build/runtime remain blocked or unverified. Next gate is independent source-diff review and authorized Linux/WSL host validation; no cross-build or PS5 install/launch until a separate owner approval.
