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
- WP0_PHASE3_5F_REVIEW3_SIGNED_STAGE_AND_PACKAGE_GATE.md — REVIEW_3 dashboard one-shot configuration implementation and review; 48/48 host tests; PS5-target compile/link and unsigned ELF/dependency audit; signed/staged PPSA99576 artifact inventory and hashes; build-script hash typo reconciliation; remaining console-runtime unknowns; and the separately authorized installable-package creation/audit gate. The report distinguishes owner-provided local build evidence from independently reviewed GitHub documentation state.
- WP0_PHASE3_5G_PACKAGE_ARCHIVE_CREATION_AND_AUDIT.md — owner-reported Phase 3.5G Python ZIP creation and archive audit for WP0 PPSA99576; records the five-entry title-folder ZIP, package/EBOOT hashes, archive CRC and metadata/asset/SELF checks, unchanged local source state, and distinction from a Sony .pkg/.fpkg. The next gate is confirmation of the console-side import/transfer method, not installation or launch.

- WP0_PHASE3_5H_REVIEW4_RUNTIME_FAILURE_AND_SOURCE_RECOVERY_GATE.md — REVIEW_4 dashboard run failed before context initialization because the WP0 low-level MoE model load found no routed expert tensor in host memory; records the REVIEW_3 omission of the earlier CPU expert override, the separate inactive one-shot environment, the resolved shsrv/app sandbox namespace confusion, credential exposure, and the strict read-only source-recovery gate.

## Next review

Phase 3.5H records the first dashboard launch of title `PPSA99576` from the Phase 3.5G title-folder ZIP. The app started and the per-title sandbox was mounted, but the WP0 harness failed during low-level model loading with `--moe-stream found no routed expert tensor in host memory`. It did not reach context initialization or sequence cloning. The exact REVIEW_3 source hash and the missing CPU expert-tensor override are recorded in [WP0 Phase 3.5H — REVIEW_4 runtime failure and source-recovery gate](WP0_PHASE3_5H_REVIEW4_RUNTIME_FAILURE_AND_SOURCE_RECOVERY_GATE.md). Gemini's source-lineage/provenance audit is in progress and must remain read-only.

**Immediate gate:** receive and independently review Gemini's exact earlier source candidate, hash/provenance and proposed minimal diff. Do not patch, copy, build, sign, package, edit `/data/PS5LM/env.txt`, reinstall or relaunch before a separate explicit approval. Preserve REVIEW_4 logs and the existing ZIP. The REVIEW_3 one-shot logic must be retained; the absence of `PS5LM_WP0_*` values in REVIEW_4 was separate from the MoE error.

**Security gate:** rotate/revoke the API key exposed in REVIEW_4 `settings.json` and redact or replace the public archive before further sharing. Completion is not yet verified.

After the source correction is approved, reviewed, rebuilt, signed and packaged, separately approve exact one-shot environment settings and one controlled dashboard smoke test. Only after model load, context initialization, clone/M4/generation, seq1 cleanup and seq0 invariance pass should WP0 proceed toward all 16 context/output/M4 combinations and 40 lifecycle cycles. Total GPU allocation stability and APR hardware activity remain separate unverified acceptance gates. Keep production title `PPSA99575` untouched; no SSD/disk-backed sequence snapshots; WP1/production integration remains unauthorized.
