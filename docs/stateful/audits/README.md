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

## Next review

Submit PHASE_1_IMPLEMENTATION_SPEC.md and the relevant source/report set to Gemini for independent read-only review. Gemini's review is not GitHub verification. ChatGPT and the project owner independently verify repository facts and reconcile the technical findings before any implementation approval.
