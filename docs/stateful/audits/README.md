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
- WP0_PHASE3_5A_WSL_DIAGNOSTIC_FOLLOWUP_CHECKPOINT.md — user-run read-only WSL follow-up: SDK ancestry now PASS (78 commits ahead); r32 reverse-check PASS; canonical reverse-check mismatch isolated to the Rev3.1/Rev3.2 probe comment in `llama-context.cpp`; live stamp state matches the helper's recomputed state and predicts reset/clean/replay on patch-list correction; stale WSL harness and no-build stop conditions remain.
- WP0_PHASE3_5A_T9_HELPER_REPLAY_AND_BACKUP_CHECKPOINT.md — verified 16-file recovery backup and live-source parity; actual frozen patch helper executed in a disposable checkout; 63-patch stamp/order, state hash, reverse-checks and seven untracked files pass; T9 diffstat and post-status reconciled with line-ending and four pre-existing UI baseline differences; live WSL checkout remains unchanged.
- WP0_PHASE3_5A_LIVE_REMEDIATION_T8_2_HARNESS_CHECKPOINT.md — live llama.cpp normalized to the approved 63-patch state with all source/diff/status checks passing; 19/19 T8.2 package hashes and 10/10 destination harness files verified; existing wp0_probe.h and legacy README preserved; no build performed.
- WP0_PHASE3_5B_T8_2_REGRESSION_AND_PREFLIGHT_PASS.md — corrected Windows lock simulation test fixture; owner-run T8.2 host regression suite 26/26 PASS; post-fix read-only WSL preflight PASS; original test backup preserved; next gate is the explicitly authorized isolated WP0 PS5 cross-build.
- WP0_PHASE3_5C_CROSS_BUILD_PASS.md — guarded T8.2 WP0 cross-build exited 0; final manifest stage=complete and provenance_valid=True; produced/staged eboot.bin hashes match; root status and pinned llama.cpp identity preserved; install/console launch not run.

- WP0_PHASE3_5D_POST_BUILD_AUDIT_PASS.md — corrected owner-run read-only post-build audit: zero audit errors; all three manifests/references, five artifacts, five staged title files, supplementary visual assets and EBOOT/title identity hashes verified; zero actual build-log error matches; 80 unique compiler-warning lines documented without source changes; fresh install/launch and runtime matrix remain pending.

- WP0_PHASE3_5E_LAUNCH_DIAGNOSIS_AND_SCOPE_REANCHOR.md — corrects the official-app versus WP0 termination-hook attribution; records the inconclusive terminal launch, unverified argv/parser/log/model stages, and the read-only WP0 bootstrap diagnosis as the sole next gate. No rebuild, patch, reinstall or further launch authorized.

## Next review

The WP0 cross-build and corrected post-build integrity audit have passed for build ID `wp0-phase35b-20261229-01`. The owner-run audit reports zero audit errors, zero actual build-log error matches, all five staged title files matching the manifest, all five build artifacts matching their hashes, and produced/staged `eboot.bin` identity. The initial 2-versus-5 inventory discrepancy was an audit-script schema error: `staged_files` is the full title inventory and `staged_title_assets` records the two supplementary visual assets. See [WP0_PHASE3_5D_POST_BUILD_AUDIT_PASS.md](WP0_PHASE3_5D_POST_BUILD_AUDIT_PASS.md).

Primary WP0 objective remains RAM-resident sequence cloning: preserve seq0, clone to seq1, append temporary M4 to seq1, generate, clear seq1, and prove seq0 unchanged. Next gate is separately authorized installation and fresh console smoke testing of title `PPSA99576` only. After a successful smoke test, run the 16 context/output/M4 combinations and 40 lifecycle cycles. Total GPU allocation stability and APR hardware activity remain explicit unverified gates. Keep production title `PPSA99575` untouched; no SSD/disk-backed sequence snapshots; WP1/production integration remains unauthorized.
