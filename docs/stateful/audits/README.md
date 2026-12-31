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






- WP0_PHASE3_6A_REVIEW23_SINGLE_TRANSACTION_RUNTIME_PASS.md — independent REVIEW_23 readback: one clean default-tuple PS5 runtime pass, stale-log root-cause closure, raw JSONL parsing, selector-path limitation, memory/allocation caveats and the next env-file selector gate.
- WP0_PHASE3_6A_REVIEW31_OFFLINE_FSELF_SIGNING_PASS.md — REVIEW_24–REVIEW_31 reconciliation: env-file selector and latency result, read-only M4 bottleneck audit, isolated diagnostic instrumentation/ELF link, six-archive provenance caveat, and offline fSELF signing. It explicitly does not claim PS5 runtime validation.


- WP0_PHASE3_6A_REVIEW32_34_PS5_RUNTIME_AND_CONFIG_OWNERSHIP_CHECKPOINT.md — REVIEW_32 deployment preflight, REVIEW_33 PPSA99576 clean install, REVIEW_34 env-file update, first instrumented test-title runtime evidence, the effective-ubatch-64 discrepancy, and the approved app-args/env configuration-ownership design direction. It distinguishes PPSA99575's official app.log from PPSA99576 WP0 evidence and gates the next step to a read-only diagnostic-worktree audit.

## Latest checkpoint

WP0 Phase 3.6A REVIEW_32–REVIEW_34 is now the latest engineering checkpoint: [installation, runtime diagnostics and configuration ownership](WP0_PHASE3_6A_REVIEW32_34_PS5_RUNTIME_AND_CONFIG_OWNERSHIP_CHECKPOINT.md). REVIEW_33 reports a fresh isolated `PPSA99576` install and registration; REVIEW_34 reports an exact `/data/PS5LM/env.txt` update/read-back with run ID `phase36a-m4diag-20261231T091024Z-e50b`.

The first instrumented WP0 runtime launch completed. The uploaded WP0 JSONL/raw logs show 8,192/8,192 output tokens, seq0 invariance and seq1 cleanup PASS, but M4=4,096 combined latency failed at 23.7632 seconds in the later capture (24.2975 seconds in the other archived capture). Both captures share the same run ID and report effective `n_ubatch=64`; the intended ubatch-128 run is not demonstrated. The supplied official `PPSA99575` app.log is explicitly excluded as evidence about the `PPSA99576` test EBOOT.

The owner approved the design direction for WP0 to consume a validated allowlist of shared model-runtime settings from `app-args.txt`, while keeping WP0 transaction selectors and log/run controls in `env.txt`. The next gate is Gemini's **read-only** inspection of the exact `/home/josh/src/PS5LM-wp0-r26-diag` worktree and its argument path into llama context creation. The original `/home/josh/src/PS5LM-wp0` worktree remains protected. No source edit, build, console configuration change or new launch is authorized. The strict <15-second latency gate and all sequence, Kpool and memory-safety gates remain unchanged.
