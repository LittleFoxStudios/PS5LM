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
- WP0_PHASE3_6A_REVIEW35_CONFIG_OWNERSHIP_AUDIT.md — REVIEW_35 read-only source/dataflow audit, exact diagnostic-worktree identity, proof that WP0 does not read app-args.txt, and a compatibility flaw in the proposed fail-closed parser because the owner's real app-args file contains known WP0-owned/server-only options. Gates next work to a design-only REVIEW_36 refinement.
- WP0_PHASE3_6A_REVIEW42_LINK_MANIFEST_AND_COMPILE_LINK_AUTHORIZATION.md — REVIEW_36–REVIEW_38 follow-through and REVIEW_42 manifest structural audit; records the owner's explicit ISO-only compile/link authorization, exact ELF stop endpoint, required deterministic archive-discovery correction and the fact that local WSL execution/result are still pending.
- WP0_PHASE3_6A_REVIEW43_OWNER_REPORTED_POST_BUILD_AUDIT.md — owner-supplied Gemini read-only post-build report; records the reported unsigned ELF identity, Stage B–G exits, 179 linker arguments, six archive hashes, warning inventory, preservation checks and the remaining independent-evidence/SDK/ORIG/write-trace limitations.
- WP0_PHASE3_6A_REVIEW43_CHATGPT_GITHUB_LOG_AUDIT.md — ChatGPT's read-only GitHub retrieval of all nine REVIEW_43 log files, independent SHA-256 recomputation, exact 179-argument ordered comparison against REVIEW_42, archive-list and why-extract review, warning triage, ELF-byte limitation and ORIG read-access clarification.
- WP0_PHASE3_6A_REVIEW44_FORMAT_WARNING_READ_ONLY_NEXT_GATE.md — proposed read-only source audit of the `%lu` / `unsigned long long` mismatch and affected Direct Memory telemetry, with strict separate approvals for any source correction, tests, fresh build/link and later runtime validation.
- WP0_PHASE3_6A_REVIEW45_CHATGPT_RUNTIME_LOG_AUDIT.md — ChatGPT read-only reconciliation of the fresh REVIEW_43-derived fSELF deployment and PPSA99576 launch, shared app-args provenance/effective ubatch=128, first 4K-M4 transaction, latency failure, sequence checks, APR fallback and MoE profile evidence.
- WP0_PHASE3_6A_REVIEW46_M4_APR_MOE_READ_ONLY_NEXT_GATE.md — proposed read-only audit of the exact ISO APR call path, dirty-overlay max_batch/check_stream and cache budget, ubatch=256 + 7680 MiB feasibility, and REVIEW_24/REVIEW_45 M4 timing/profile evidence.
- WP0_PHASE3_6A_REVIEW46_GEMINI_AUDIT_RECONCILED.md — owner/Gemini-reported read-only source audit and ChatGPT reconciliation, including dirty-overlay max_batch=512, config-only ubatch/cache acceptance, memory caveats, M4 timing/profile findings and external APR path corroboration.
- [CHECKPOINT_UPDATE_RULES.md](../CHECKPOINT_UPDATE_RULES.md) — required future-session checklist to keep live STATUS/PROJECT summaries, audit README/latest checkpoint, decision records and individual evidence reports synchronized.
- WP0_PHASE3_6A_APR_TURBO_128K_ROADMAP.md — accepted planning direction for the exact Qwen4 model: APR Turbo provenance audit, PPR package feasibility, APR activation proof, matched PREAD comparison, then 128K-per-sequence / two-sequence validation with up to 8K M4 and 16K output; no implementation or run authorization.
- WP0_PHASE3_6A_REVIEW47_CHATGPT_RUNTIME_EVIDENCE_RECONCILED.md — ChatGPT's GitHub review of the published REVIEW_47 packet, exact app-args/env diffs, ShadowMount+ lifecycle and full JSONL transaction: 14.8604 s scoped latency pass at ubatch 256/cache 5,632 MiB, with incomplete matrix and explicit memory/allocation/APR/format-warning qualifications.
- WP0_PHASE3_6A_REVIEW47_UBATCH256_CONFIG_ONLY_TEST_GATE.md — proposed single-variable 65,536 / 8,192 / M4=4,096 hardware test at n_ubatch=256 while retaining the 5,632 MiB cache budget; requires separate owner approval.


- WP0_PHASE3_6A_GATE_A_PARTIAL_PASS_AND_128K_PREAD_CAPACITY_PROBE.md — reconciles the owner/Gemini local Gate A audit: 0041/0042 implementation presence and selected REVIEW_45/47 fingerprints pass; complete source-to-binary parity remains partial/unverified; NID/firmware compatibility and APR wait-recovery remain open. Includes the non-authorizing zero-rebuild 128K / 16K output / 8K M4 PREAD pre-execution specification, harness latency-flow and memory-telemetry preconditions, Gate B firmware 13.60 PPR research and an offline GhidraProspero NID procedure.- WP0_PHASE3_6A_GATE_A_PARTIAL_PASS_AND_128K_PREAD_CAPACITY_PROBE.md — Gate A PARTIAL PASS reconciliation, immutable REVIEW_47 PREAD baseline and amended 128K / 16K output / 16K M4 engineering-stress probe specification. Includes the required read-only latency/abort-flow, output-completion, unified-KV occupancy and memory-telemetry preflight; no env edit or launch authorization.
- WP0_PHASE3_6A_128K_16K_M4_PREFLIGHT_AUDIT.md — owner/Gemini-reported read-only source preflight: exact 131072/16384/16384 selectors accepted; normal path completes full forced 16K generation, seq1 cleanup and seq0 checks before the clone+M4-prefill+first-token latency verdict; 64-token unified-KV shared-capacity margin; Direct Memory is point-sampled and cannot prove continuous 0.75 GiB reserve; actual MoE allocation remains unverified; fatal device-loss/bad_alloc cleanup caveats; next gate is separate run-approval review only.

- [WP0_PHASE3_6A_128K_16K_M4_POSTRUN_AND_GATE_B_NID_READONLY_HANDOFF.md](WP0_PHASE3_6A_128K_16K_M4_POSTRUN_AND_GATE_B_NID_READONLY_HANDOFF.md) — GitHub-reconciled result of the single 128K / 16K output / 16K M4 PREAD run: normal-path functional/output/sequence/cleanup checks pass but overall harness fails the 82.4973 s latency gate; sampled-memory and MoE/GPU allocation caveats; detailed read-only Gemini handoff for Gate A NID/wait-recovery and Gate B PPR/firmware 13.60 feasibility.

- [WP0_PHASE3_6A_GATE_A_B_READONLY_FOLLOWUP_AUDIT.md](WP0_PHASE3_6A_GATE_A_B_READONLY_FOLLOWUP_AUDIT.md) — ChatGPT's read-only reconciliation of the owner/Gemini Gate A/B bundle: identifies the failed ELF import parser (empty output is not zero imports), confirms the local `stats_file` counter is cumulative rather than M4-specific, records nine source APR call targets versus four wait sites/two unchecked return codes, and classifies Gate A as OPEN / live APR NO-GO and Gate B as PARTIAL with toolchain, PPR, firmware 13.60 and storage blockers remaining.


- [WP0_PHASE3_6A_REVIEW53_APR_RETIREMENT_DESIGN_REVIEW.md](WP0_PHASE3_6A_REVIEW53_APR_RETIREMENT_DESIGN_REVIEW.md) — design-only APR retirement/teardown review; ChatGPT independently verified all nine published REVIEW_53 deliverable hashes; records six source-level lifetime/ownership defects, proposed graph lease and command ledger, idempotent retirement, lock separation and arena quarantine; verdict DESIGN-READY-WITH-OPEN-API-GATES; Sony NG-1–NG-8 remain UNVERIFIED and Gate A remains OPEN / NO-GO.

## Latest checkpoint

The latest hardware result remains the single PREAD run `wp0-128k-16k-m4-20270101T101222Z` on `PPSA99576` (2027-01-01). Normal-path functional/output/sequence-invariance/cleanup checks pass, but combined clone + M4 prefill + first-token latency is 82.4973 s against the strict <15 s gate; M4 prefill was 82.4267 s. This remains one diagnostic transaction, not full WP0 acceptance (0/56 required matrix transactions).

Memory evidence remains 317 point samples with a minimum sampled Direct Memory largest-free-block of 3,110,076,416 B (about 2.8965 GiB); continuous 0.75 GiB reserve, actual MoE allocation and total GPU allocation stability remain UNVERIFIED. The run confirms APR resolver failure and PREAD fallback. The 95,275.61 MiB / 56,283.42 ms `stats_file` read summary is a cumulative cache-object accumulator, not an M4-only timing decomposition.

**Latest design evidence: REVIEW_53 — DESIGN-READY-WITH-OPEN-API-GATES.** The owner/Gemini read-only diagnostic reports six APR source-level lifetime/ownership defects and recommends an operation lease, model-owned fixed-slot command ledger, idempotent retirement, DRAINING shutdown, arena-level quarantine, and an explicit status-returning pre-destruction drain API with destructor fallback. ChatGPT independently verified all nine published REVIEW_53 deliverable hashes (9/9); local WSL source and Git provenance remain owner-reported. The remediation remains a proposal and has not been implemented or tested.

**Gate A remains OPEN / NO-GO.** NG-1–NG-8 (official ABI/NID/export match, submit/wait semantics, DMA quiescence/cache visibility, timeout/cancellation, multi-ID wait safety, in-flight reset/unmap, and process termination drain) remain UNVERIFIED. Keep `LLAMA_APR_DISABLE=1` / PREAD fallback. No live APR recommendation is made.

**Gate B remains PARTIAL.** PPR packager provenance, SDK/toolchain identity, PPR-specific eboot, donor metadata, PlayGo, firmware 13.60 install/rollback route, and actual destination storage remain open / unverified.

**Next gate:** continue read-only closure of Sony NG-1–NG-8 and resolve the REVIEW_53 design carry-forwards (all submit paths covered by lifecycle admission, leases spanning callbacks/buffer consumption, serialized waits until supported, fixed-ledger capacity, and no-fail quarantine storage). Any source edit, test, build, packaging, deployment, console action, additional hardware run or APR activation requires separate explicit approval. Product-profile M4 remains 8K; 16K was engineering stress. Protect `PPSA99575` and `/home/josh/src/PS5LM-wp0`. Phase 1 Stateful implementation remains PROPOSED — NOT IMPLEMENTATION APPROVAL.
