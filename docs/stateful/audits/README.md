# Stateful Audit Records

This directory holds auditable research records for the v0.13.0 restart effort.

## Recording rules

Every audit should state:

1. Repository, branch, commit SHA and submodule SHAs inspected.
2. Whether the source is base llama.cpp, a PS5LM patch overlay, or the fully patched result.
3. Exact files and relevant line ranges.
4. Questions investigated and conclusions classified as **FACT**, **INFERENCE**, **PROPOSAL** or **UNVERIFIED**.
5. Commands, builds or tests actually run — or an explicit statement that none were run.
6. Files changed, if any. Read-only audits must say so.
7. Remaining blockers and the next recommended investigation.

Keep independent reviewer reports separate from the consolidated synthesis. Do not rewrite an unverified claim as a fact merely because two reviewers agree; agreement is not a substitute for source or runtime evidence.

## Current inputs

The Phase 0 baseline, Phase 0.1 and Phase 0.2 reports were supplied in the project conversation. They are research inputs, not automatically approved architecture decisions. The Phase 0.2 Codex/Gemini reports should be reconciled and important claims rechecked against the pinned source before a consolidated record is accepted here.

The next planned record is the **Phase 0.3 read-only feasibility audit**. It must cover internal sequence capacity versus public slots, Qwen4 compact-Kpool branch correctness, MTP/draft state, exact assistant token framing, slot/API reservation and PS5 memory headroom.
