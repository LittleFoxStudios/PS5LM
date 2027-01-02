# PS5LM Stateful — Decision Log

This log records approved project decisions. Proposals and unresolved questions belong in the status/specification records until the project owner approves them.

## D-0001 — Restart from PS5LM v0.13.0

- **Status:** APPROVED
- **Date:** 2026-12-27
- **Decision:** Start a new Stateful effort from the verified PS5LM v0.13.0 main source tree. Prior Stateful progress is design/research knowledge only; do not continue the old implementation branch or automatically reuse its patches.
- **Reason:** Establish a clean baseline against the newer PS5LM release and reassess the architecture against the actual source.
- **Baseline:** 828786fc645cec64e3fdb2673b673b740384520a

## D-0002 — Dedicated restart branch

- **Status:** APPROVED
- **Date:** 2026-12-27
- **Decision:** Use stateful/v0.13.0-restart, created from the verified baseline commit in D-0001.
- **Scope:** The initial bootstrap commit may add project-tracking Markdown under docs/stateful/ only. No C/C++ source, build scripts, submodules, patch files, application configuration or tests are to be changed in the bootstrap step.

## D-0003 — Read-only audit before implementation

- **Status:** APPROVED / CONTINUING
- **Date:** 2026-12-27
- **Decision:** READ-ONLY AUDIT FIRST. NO MUTATIONS UNTIL EXPLICITLY APPROVED.
- **Meaning:** Source inspection, repository verification and architecture review come first. Implementation, patch application, build/test execution or runtime changes require a separately scoped approval.

## D-0004 — Initial A/B/C architecture research status

- **Status:** PARTIALLY SUPERSEDED BY D-0008
- **Date:** 2026-12-27
- **Context:** The initial research compared A, a committed base sequence plus a temporary working sequence; B, a snapshot/capture-and-restore path; and C, discard inference state and rebuild from canonical application data.
- **Current assessment:** A remains a candidate requiring proof of Kpool isolation, sequence-capacity configuration, queue ownership and exact token commit. C is the proposed safe recovery path. D-0008 excludes SSD/disk-backed snapshots from the candidate set.
- **Qualification:** No runtime architecture is approved as proven safe.

## D-0005 — Application data ownership

- **Status:** WORKING CONSTRAINT — RECONFIRM IN PHASE 1
- **Date:** 2026-12-27
- **Decision:** The working design keeps Konvo as the canonical owner of story/chat data and PS5LM as the inference runtime. PS5LM is not to become a second story database.
- **Qualification:** The exact persisted objects, transaction boundaries and protocol contract still need formal architecture approval.

## D-0006 — Independent review and repository verification

- **Status:** APPROVED
- **Date:** 2026-12-27
- **Decision:** ChatGPT and the user verify actual GitHub state. GPT Codex is used for local repository inspection and implementation. Gemini may review only the files/reports supplied to it and does not independently verify GitHub branch, commit, push or repository state.
- **Evidence rule:** A Gemini statement about GitHub status is not a verified repository fact without separate GitHub confirmation.

## D-0007 — Claim classification

- **Status:** APPROVED
- **Date:** 2026-12-27
- **Decision:** Technical claims must be identified as FACT, INFERENCE, PROPOSAL or UNVERIFIED. Important code claims should cite the exact source file and line range and distinguish unpatched llama.cpp source, PS5LM overlays and final runtime behaviour.

## D-0008 — Exclude SSD/disk-backed snapshot caching

- **Status:** APPROVED
- **Date:** 2026-12-27
- **Decision:** Do not pursue SSD/disk-backed sequence snapshots or disk-cache-based transaction rollback for this Stateful architecture.
- **Reason:** Avoid SSD wear and do not make the design depend on a disk-backed snapshot path.
- **Remaining candidates:** RAM-resident sequence cloning (A), only if sequence and Kpool isolation are proven; canonical rebuild from Konvo-owned data (C) as the recovery path.
- **Qualification:** This decision does not disable unrelated existing prompt-cache functionality. It excludes the disk-backed snapshot/rollback architecture only.

## D-0009 — WP0 consumes shared model-runtime settings from app-args.txt

- **Status:** APPROVED DESIGN DIRECTION — IMPLEMENTED IN ISO; LOGGED ISOLATED COMPILE/LINK PASS (REVIEW_43 CHATGPT GITHUB LOG AUDIT)
- **Date:** 2026-12-31
- **Decision:** WP0 should consume a deliberately allowlisted set of shared model-runtime settings from `/data/PS5LM/app-args.txt`, so the official application and the WP0 feasibility harness use one user-maintained source for common model-runtime values.
- **WP0-owned configuration:** Test context/output/M4 selectors, single-transaction mode, run ID and raw/JSONL log destinations remain in `/data/PS5LM/env.txt`. WP0 safety-owned invariants remain authoritative and cannot be overridden by `app-args.txt`: pinned model identity/hash, selector-selected context tier, `n_seq_max=2`, `n_rs_seq=0`, unified KV, and sequence-isolation/cleanup behavior.
- **Required behavior:** Parse an explicit allowlist; do not blindly forward every server argument. Record the actual configuration path, file size and SHA-256; record requested and effective settings; verify effective values through llama.cpp read-back (including `llama_n_ubatch(ctx)`); reject malformed, duplicated, unsupported or contradictory values rather than silently falling back to compiled defaults. The exact allowlist and precedence rules require a source-reviewed proposal.
- **Non-authorization:** This decision approves the architecture direction only. Source changes, tests, builds, signing, packaging, deployment, environment edits and console launches each remain separately gated.
- **Reason:** The WP0 runtime evidence reports effective `n_ubatch=64` despite the owner's saved `app-args.txt` containing `-ub 128`. The reviewed WP0 harness reference has its own `n_ubatch=64` default and no `app-args.txt` reader, while its command-line parser supports `-ub`. The exact diagnostic worktree/build source must be independently audited before final root-cause attribution or implementation.

### D-0009 implementation refinement note — REVIEW_35

- **Status:** DESIGN REVIEW REQUIRED; no implementation authorization added.
- REVIEW_35 proves the WP0 harness does not read `app-args.txt` and that its batch defaults remain active without CLI overrides.
- **Compatibility issue:** the proposed fail-closed parser rejects known options present in the owner's actual `app-args.txt` (including `-m`, `-c`, `-np`, `-ctxcp`, `-fit`, `-lm`, `-cram`, `-ctkd`, `-ctvd`, `--host`, `--port`, `--backend-sampling`, and `--metrics`). The proposed diff is therefore not accepted as implementation-ready.
- Before implementation, refine the option registry into imported settings, WP0-owned shadow settings (consumed/validated/logged but not applied), known non-applicable official/server settings (consumed with explicit ignored telemetry), and truly unknown/malformed options (fail closed). Preserve pinned model identity, selector-owned context, WP0 sequence/Kpool invariants and no-disk-cache policy. Verify parser arity/value consumption and hash/parse the same file bytes.
- **Next gate:** REVIEW_36 design-only revised allowlist, precedence, telemetry, unapplied diff and full actual-file regression fixture. D-0009's architecture direction remains approved; source edits/tests/build/deployment remain separately gated.


### D-0009 implementation and validation update — REVIEW_36–REVIEW_42 (2027-01-01)

REVIEW_36–REVIEW_38 refined the actual-file option classification and report the bounded shared-config parser, production CLI merge helper, main-path integration and parse/effective validation telemetry implemented in the ISO diagnostic worktree. The host checkpoint reports safety-only CTest 3/3 PASS and Python host suite 50/52 PASS, with two existing source-contract mismatches still open. This implementation status supersedes the earlier REVIEW_35 note that implementation authorization had not been added.

The owner separately authorized the isolated production-harness compile/link on 2027-01-01, ending only at the REVIEW_42 manifest's `llvm-pie.elf` endpoint. The link operation is authorized but its execution and result remain pending. This does not authorize signing, packaging, staging, transfer, installation, launch, SDK-checkout mutation, production-title access or Stateful production integration. See [the REVIEW_42 authorization checkpoint](audits/WP0_PHASE3_6A_REVIEW42_LINK_MANIFEST_AND_COMPILE_LINK_AUTHORIZATION.md).


### D-0009 compile/link validation update — REVIEW_43 (2027-01-01)

The owner supplied Gemini's REVIEW_43 report that the authorized isolated compile/link completed with Stage B–G exit code 0 and produced the expected unsigned ELF. The report's disposition is PARTIAL PASS because actual logs/artifact bytes have not been independently inspected by ChatGPT and SDK/ORIG/filesystem-wide write evidence remains limited. The `%lu` / `unsigned long long` compiler warning is a separate source-review item before later runtime validation. This does not approve signing, deployment, console launch or production Stateful integration. See [the REVIEW_43 post-build checkpoint](audits/WP0_PHASE3_6A_REVIEW43_OWNER_REPORTED_POST_BUILD_AUDIT.md).


### D-0009 REVIEW_43 log-audit update — 2027-01-01

ChatGPT fetched all nine published REVIEW_43 logs and independently recomputed their SHA-256 values. All match the Gemini report. The actual 179 linker arguments were compared element-by-element against a reconstruction from the GitHub-published REVIEW_42 manifest: exact ordered match, zero differences. Stage G records exit code 0 and the expected ELF path, size and SHA-256. The ELF itself was not uploaded, so its bytes were not independently rehashed.

A real `%lu` / `unsigned long long` format mismatch remains in the harness telemetry and must be corrected in a separately authorized source change before relying on that Direct Memory value in subsequent runtime validation. Stage G also contains read-only checks of ORIG HEAD and two ORIG source hashes, contrary to the stricter handoff instruction not to access ORIG; the values match the known baseline and no write is shown. No signing/deployment/runtime approval is added. See [the REVIEW_43 ChatGPT GitHub log audit](audits/WP0_PHASE3_6A_REVIEW43_CHATGPT_GITHUB_LOG_AUDIT.md).


### D-0009 next validation gate — REVIEW_44 proposed scope (2027-01-01)

Following the REVIEW_43 ChatGPT GitHub log audit, the next action is read-only analysis of the `%lu` / `unsigned long long` mismatch in the WP0 harness and its Direct Memory telemetry semantics. No source edit, test execution, rebuild or deployment is authorized by this checkpoint. A minimal correction, targeted regression test, and fresh compile/link require separate explicit owner approval and a new output directory; the completed REVIEW_43 ELF remains immutable. See [the REVIEW_44 proposed read-only audit](audits/WP0_PHASE3_6A_REVIEW44_FORMAT_WARNING_READ_ONLY_NEXT_GATE.md).

 
### D-0009 runtime verification update — REVIEW_45 (2027-01-01)

REVIEW_45 is the first hardware evidence that WP0 reads the shared /data/PS5LM/app-args.txt file and applies its values to the live llama context. The run reports parse validation PASS and effective n_batch=256 / n_ubatch=128 read-back PASS, with a 5,632 MiB configured MoE cache budget. One 65,536 / 8,192 / 4,096-M4 transaction passes seq0 preservation, seq1 cleanup and zero allocation-failure checks, but fails the unchanged <15 s combined latency gate at 21.6732 s (M4 prefill 21.294183 s). No threshold relaxation is accepted.

The REVIEW_45 log reports PS5 APR unavailable for the 22.82 GB model at /data/PS5LM/models/..., falling back to pread. Actual cache allocation, total GPU allocation stability and final Direct Memory peak semantics remain unverified. REVIEW_46 is a read-only audit of APR initialization/path requirements, the exact dirty ISO check_stream()/max_batch logic, the proposed n_ubatch=256 + --moe-cache-mib=7680 feasibility and the REVIEW_24/REVIEW_45 MoE/timing evidence. No config edit or rerun is authorized.

Important source-provenance caveat: public pinned upstream llama.cpp commit d2bceda3... shows max_batch=32 in src/llama-moe-cache.cpp; this is not necessarily the dirty ISO overlay used to produce REVIEW_43. The exact local source and diff must be verified before relying on the previously cited value 512. The +2 GiB configured-budget arithmetic against REVIEW_45's ~4.03 GiB point sample is only a rough scenario, not proof that the larger budget/ubatch fits or preserves the 0.75 GiB reserve. See the REVIEW_45 runtime checkpoint and REVIEW_46 proposed read-only audit.


### D-0009 runtime and performance update — REVIEW_46 (2027-01-01)

The owner supplied Gemini's read-only REVIEW_46 report. It identifies the actual dirty ISO overlay's max_batch=512, reports that the current shared-config parser accepts ubatch=256 and a 7,680 MiB cache budget without C++ edits, and recommends testing ubatch=256 at the existing 5,632 MiB cache budget first. Combined ubatch=256 / 7,680 MiB remains UNVERIFIED: the point-sampled 4.03 GiB largest-free block and estimated scratch increase are not an intra-call memory bound.

APR is now most strongly explained by model placement: the REVIEW_45 path is a loose /data file. Separate hardware report cobanov/PS5LM issue #164 says APR resolves PPR-packaged/installed paths and rejects loose /data paths, with a 5.1x prefill result on its distinct test setup. Treat this as external corroboration, not our console's validation. The next proposed test is one bounded ubatch=256 run with cache held at 5,632 MiB, pending explicit owner approval. PPR packaging/APR activation remains a separate later experiment.

The M4 prefill improved about 10.4% from REVIEW_24 ubatch=64 to REVIEW_45 ubatch=128, but remains 21.294183 s. Whole-run pread volume/time fell, while selected per-copy router-ID wait/read averages rose; samples are not complete M4 totals. The optional m4_diag_timing event is compile-time gated and was not enabled in the existing build.

The REVIEW_45 raw log's "Vulkan0 MoE cache size = 5631.38 MiB" requires source-semantic reconciliation with the JSONL moe_actual_alloc_bytes=UNVERIFIED field. The REVIEW_43 format-warning issue is not considered closed merely because another Direct Memory field uses PRIu64; map the precise warning before changing its status. See [REVIEW_46 Gemini audit reconciliation](audits/WP0_PHASE3_6A_REVIEW46_GEMINI_AUDIT_RECONCILED.md) and [REVIEW_47 proposed ubatch test gate](audits/WP0_PHASE3_6A_REVIEW47_UBATCH256_CONFIG_ONLY_TEST_GATE.md).

### D-0009 runtime and performance result — REVIEW_47 (2027-01-01)

The owner-authorized single-variable `PPSA99576` test executed with n_batch=256, n_ubatch=256 and the MoE cache budget held at 5,632 MiB. ChatGPT's packet review confirmed that app-args changed only `-ub 128` to `-ub 256`, env changed only the fresh RUN_ID and output destinations, and the live shared/effective config events passed validation. The single transaction reports 14.8604 s combined (14.860418 s from component microseconds), clearing the strict 15.000 s threshold by 139.582 ms. Seq0 preservation, seq1 cleanup and the zero-allocation-failure flag pass.

This is classified only as **SCOPED_PASS_MATRIX_INCOMPLETE**. The 56-transaction matrix remains incomplete (one completed transaction), no repeated cycles are complete, and 16K stress is false. Actual MoE allocation, total GPU allocation stability and intra-call Direct Memory reserve remain UNVERIFIED. APR remains unavailable on the loose `/data` model path and pread fallback continues. The raw 5,631.38 MiB MoE cache-size line is not treated as proof of actual allocation. REVIEW_44's exact format warning remains open. No further run, cache increase, source change, rebuild or deployment is approved by this result entry. See [REVIEW_47 evidence reconciliation](audits/WP0_PHASE3_6A_REVIEW47_CHATGPT_RUNTIME_EVIDENCE_RECONCILED.md).

### D-0010 WP0 APR Turbo / 128K dual-sequence roadmap (2027-01-01)

The owner accepted the APR Turbo / 128K roadmap as the current planning direction for the exact Qwen4-35B-A3B-RP-Uncensored i1-IQ2_XS model: 128K effective context per sequence, two internal sequences (seq0 committed, seq1 temporary), M4 input up to 8K, generated output up to 16K, and APR Turbo proven active. This is a target profile, not a claim that the current REVIEW_43-derived binary supports APR Turbo or that the context allocation semantics have been validated.

The next proposed step is Gate A, a read-only comparison of external PR #128 (APR streaming/prefetch base) and PR #129 (APR Turbo layer) against the exact local source overlay and REVIEW_43 build provenance. External issue #164 is a separate hardware report, not a guarantee for our firmware/model. The later gates are package/install feasibility, separately approved PPSA99576 APR activation proof, matched PREAD-versus-APR benchmarking and 128K dual-sequence validation.

The existing WP0 validation matrix, 16K M4 stress case, strict <15 s gate where already defined, 0.75 GiB Direct Memory reserve, sequence/Kpool invariance and allocation/device-loss requirements remain intact. No source patch, config edit, build, package, installation, deployment or further hardware run is authorized by this roadmap entry. Phase 1 Stateful implementation remains proposed and unapproved. See [APR Turbo / 128K roadmap](audits/WP0_PHASE3_6A_APR_TURBO_128K_ROADMAP.md).

### D-0011 — Gate A partial-pass reconciliation and 128K PREAD probe sequencing (2027-01-01)

- **Status:** APPROVED DOCUMENTATION / TEST-SEQUENCING DECISION; PROBE EXECUTION NOT AUTHORIZED BY THIS ENTRY.
- **Decision:** Record Gate A as PARTIAL PASS using the classification: Local 0041/0042 implementation presence: PASS; selected binary fingerprints: PASS; complete source-to-binary feature parity: PARTIAL/UNVERIFIED. NID-level import/firmware compatibility and APR wait-recovery remain open; APR DMA was not active in REVIEW_47.
- **Next proposed experiment:** prepare one zero-rebuild PREAD capacity probe on PPSA99576 using the exact REVIEW_47 eboot.bin identity, unchanged app-args (including -b 256, -ub 256 and --moe-cache-mib 5632), and a proposed env.txt-only selector change to ctx 131072 / output 16384 / M4 8192 with a fresh collision-checked run ID and output paths.
- **Preconditions:** before requesting launch approval, perform a read-only trace of the harness's latency-gate branch and output/cleanup order to establish whether a >15 s M4 continues through full output and invariant checks; inspect whether existing memory telemetry is peak-tracked or point-sampled; confirm the effective unified-KV capacity/occupancy semantics.
- **Authorization boundary:** this entry approves recording the decision and preparing the specification only. It does not authorize editing env.txt, launching PPSA99576, changing app-args, source edits, builds, signing, packaging, installation, deployment or APR activation. Gate B remains read-only research. Keep PPSA99575 and the protected PS5LM-wp0 worktree untouched.
- **Reason:** Separate PREAD capacity/memory investigation from APR packaging and source changes, preserve the REVIEW_47 baseline, and avoid treating a strict latency failure as proof that the rest of the transaction completed.
### D-0012 — Set the 128K PREAD probe's M4 to the 16K engineering-stress point (2027-01-01)

- **Status:** APPROVED DOCUMENTATION / TEST-SPECIFICATION AMENDMENT; EXECUTION NOT AUTHORIZED.
- **Decision:** Amend the proposed one-run PREAD capacity probe from M4=8,192 to M4=16,384 tokens. The complete proposed tuple is context=131,072 per sequence, generated-output ceiling=16,384, M4 input=16,384, one transaction, PREAD path, on the exact REVIEW_47 PPSA99576 binary.
- **Preserved settings:** `app-args.txt` remains byte-for-byte unchanged, including `-b 256`, `-ub 256` and `--moe-cache-mib 5632`. Only a later separately approved edit to `/data/PS5LM/env.txt` may change the context/output/M4 selectors and fresh collision-checked run ID/log/JSONL paths.
- **Product/stress distinction:** The accepted product-profile M4 maximum remains 8,192 tokens. This single probe deliberately tests the separate 16,384-token engineering-stress point already present in WP0's required matrix; it does not remove other matrix combinations or repeated cycles.
- **Next step:** read-only Gemini source audit of latency comparison/abort flow, actual output completion, watchdog/timer behavior, seq0 verification, seq1 cleanup, shutdown, selector acceptance, unified-KV occupancy semantics and whether memory telemetry is peak-tracked or point-sampled.
- **Authorization boundary:** This amendment authorizes the specification update and the read-only source preflight only. It does not authorize env/app-args changes, build, signing, packaging, installation, deployment, PS5 launch, APR activation or production-title activity. Keep `PPSA99575` and `/home/josh/src/PS5LM-wp0` protected.
- **Reason:** Test the demanding 16K M4 stress point while retaining the immutable REVIEW_47 PREAD baseline and keeping product-envelope requirements distinct from engineering stress coverage.
### D-0013 — 128K / 16K output / 16K M4 PREAD preflight and run-approval boundary (2027-01-01)

- **Status:** READ-ONLY PREFLIGHT ACCEPTED; RUN APPROVAL NOT GRANTED.
- **Decision:** Accept the owner/Gemini-reported source preflight that the exact 131072 / 16384 / 16384 selector combination is supported and that the normal transaction path completes 16,384 generation tokens, seq1 cleanup and seq0 checks before evaluating the existing latency predicate.
- **Latency semantics:** The existing 15-second predicate measures clone + M4 prefill + first-token time. Exceeding it sets latency_ge_15s / exit code 1 after normal-path generation and invariant/cleanup checks; it does not abort that path.
- **Context accounting:** The harness uses unified KV and shares a 98,240-token prefix, with 16,384 M4 tokens and 16,384 output tokens, totaling 131,008 cells and 64 nominal positions of margin. This does not represent two independent 128K KV allocations.
- **Telemetry qualification:** Direct Memory telemetry is discrete point sampling; this binary cannot prove a continuous 0.75 GiB reserve. Actual MoE allocation and total GPU allocation stability remain hardcoded UNVERIFIED. External OS/ShadowMount+ watchdog behavior remains unknown.
- **Failure handling:** Device-loss and std::bad_alloc paths skip normal seq1 cleanup; such outcomes must be treated as aborted/failed runs, not successful lifecycle results.
- **Next gate:** separate owner run-approval review for one bounded diagnostic stress run on the immutable REVIEW_47 PPSA99576 binary, with exact env-only delta and fresh paths. The approval must explicitly acknowledge that continuous reserve proof and actual MoE allocation cannot be supplied by this zero-rebuild binary.
- **Authorization boundary:** This decision records preflight findings only. It does not authorize editing env.txt, modifying app-args.txt, launching PPSA99576, building/signing/packaging/installing/deploying or activating APR. PPSA99575 and /home/josh/src/PS5LM-wp0 remain protected.

### D-0014 — Record 128K / 16K / 16K PREAD diagnostic and authorize Gate A/B read-only audits (2027-01-01)

- **Status:** APPROVED — DOCS-ONLY CHECKPOINT AND READ-ONLY AUDITS.
- **Decision:** Record the single authorized run `wp0-128k-16k-m4-20270101T101222Z` on `PPSA99576` as dimensioned normal-path functional/capacity/invariance/cleanup PASS, with an overall harness FAIL because the strict clone + M4 prefill + first-token latency was 82.4973 s against <15.0 s. The run generated 16,384 forced tokens and occupied 131,008 / 131,072 unified-KV cells. Its minimum Direct Memory largest-free-block observation was 3,110,076,416 B (about 2.8965 GiB) across 317 point samples; this does not prove continuous reserve. Actual MoE allocation and total GPU allocation stability remain UNVERIFIED. The full WP0 matrix remains incomplete.
- **Evidence qualification:** PREAD fallback is confirmed. The run log reports 19,072 model-file read calls, 317,649 ranges, 95,275.61 MiB and 56,283.42 ms, but these counters are not an M4-phase-specific timing breakdown without local source verification. Do not accept the unproven claim that 99.91% of M4/combined latency is PREAD.
- **Authorization:** Approve offline/read-only NID inspection of REVIEW_45 eboot.elf, exact SDK/firmware 13.60 export comparison and APR wait-recovery assessment; also approve read-only Gate B research of PPR packager/toolchain, eboot-ppr.bin, donor ContentID/passcode, PlayGo/download metadata, exact firmware 13.60 install route, console storage headroom, rollback and a proposal-only /app0 path allowlist diff.
- **Authorization boundary:** No source/header/build-script edit, path allowlist edit, runtime configuration edit, build, signing, packer execution, package creation, transfer, installation, deployment, console cleanup/launch, additional PREAD/APR run or APR activation is authorized. Any such work requires new, separately scoped approval. Keep PPSA99575 and /home/josh/src/PS5LM-wp0 protected.
- **Reason:** Close evidence gaps around APR symbol binding and firmware-specific PPR feasibility before any packaging, build or live APR decision, while preserving the one-shot PREAD result and the existing protected worktrees.

### D-0015 — Gate A/B read-only follow-up findings and continued no-mutation boundary (2027-01-01)

- **Status:** APPROVED — DOCUMENTATION-ONLY RECONCILIATION; EXISTING GATE A/B READ-ONLY AUTHORIZATION CONTINUES.
- **Decision:** Record the owner/Gemini diagnostic-worktree follow-up and ChatGPT's independent review of the supplied audit ZIP. The local `stats_file` read counters are cumulative and cannot be used as an M4-only timing decomposition. The supplied ELF import script's empty CSV/JSON output is invalid because it treats dynamic virtual addresses as direct file offsets; no valid NID/import enumeration or firmware export comparison was completed. Nine distinct APR functions were identified as source call targets, not as decoded ELF imports.
- **APR safety disposition:** Four source wait call sites were reported; two ignore the returned status and two inspect it. The calls are synchronous and unbounded in the inspected source, with no timeout/cancel/abort/status-query recovery found there. Exact SDK/firmware semantics remain UNVERIFIED, so live APR activation remains NO-GO until import/export and wait-recovery blockers are closed.
- **Gate B disposition:** Local packager/build-script presence is reported, but source provenance, SDK/toolchain, PPR-specific eboot, donor identity/passcode, PlayGo metadata, firmware 13.60 install/rollback route and actual destination-filesystem storage remain OPEN / UNVERIFIED. The exact two-literal `/data` + `/app0` model-path allowlist remains proposal-only.
- **Next step:** Continue only read-only analysis: valid GhidraProspero/corrected ELF import extraction and exact SDK/FW13.60 export mapping; APR wait safety assessment; and PPR source/toolchain/metadata/filesystem evidence. See [Gate A/B read-only follow-up audit](audits/WP0_PHASE3_6A_GATE_A_B_READONLY_FOLLOWUP_AUDIT.md).
- **Authorization boundary:** This entry authorizes documentation reconciliation only and does not expand the previously granted read-only scope. No source/header/build-script/config edit, packer execution, build/sign, package creation, transfer, installation, deployment, mount/service change, console launch/cleanup, additional hardware run or APR activation is authorized. Keep `PPSA99575` and the protected `/home/josh/src/PS5LM-wp0` unchanged.
- **Reason:** Correct the invalid import-parser result, avoid attributing cumulative file-read counters to M4, and preserve the APR/PPR no-go boundaries until the remaining evidence exists.


### D-0016 — REVIEW_53 APR retirement design checkpoint and continued live-APR no-go (2027-01-01)

- **Status:** APPROVED DOCUMENTATION CHECKPOINT; REMEDIATION ARCHITECTURE REMAINS PROPOSAL; IMPLEMENTATION NOT APPROVED.
- **Decision:** Record REVIEW_53's verdict **DESIGN-READY-WITH-OPEN-API-GATES**. Carry its model-owned command ledger, graph-operation lease, idempotent retirement, DRAINING shutdown, lock separation, arena-level quarantine, and explicit status-returning pre-destruction drain plus destructor fallback as the proposed remediation baseline for future review. This record does not approve source changes or tests.
- **Source/evidence qualification:** The six defects and local source hashes are reported from the owner/Gemini diagnostic workspace; ChatGPT independently retrieved the nine published REVIEW_53 deliverables and verified 9/9 SHA-256 manifest matches. The local WSL worktree and hardware were not accessed by ChatGPT in this review.
- **External blockers:** Sony NG-1–NG-8 remain UNVERIFIED. Do not infer submit rejection, wait completion, DMA quiescence/cache visibility, cancellation, or process-exit drain from local source alone. Keep `LLAMA_APR_DISABLE=1` / PREAD fallback. Gate A remains OPEN / NO-GO.
- **Required design refinements before implementation:** lifecycle admission must cover every submission path including prefetch; operation leases must span callbacks and buffer consumption; native waits must remain serialized until API concurrency is documented; fixed-ledger capacity must be bounded and fail closed; quarantine storage must be available without allocation on the failure path. A leaked process-lifetime registry does not establish OS process-termination DMA safety.
- **Next gate:** read-only closure of NG-1–NG-8 and design carry-forwards. Any implementation, tests, build, packaging, deployment, console activity, additional hardware run or APR activation requires separate explicit approval. Stateful Phase 1 remains PROPOSED — NOT IMPLEMENTATION APPROVAL.
- **Evidence:** [REVIEW_53 published evidence](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_53) and [focused checkpoint audit](audits/WP0_PHASE3_6A_REVIEW53_APR_RETIREMENT_DESIGN_REVIEW.md).

### D-0017 — PPR-first validation and APR-disabled PREAD smoke sequence (2027-01-02)

- **Status:** APPROVED — DOCUMENTATION CHECKPOINT AND READ-ONLY REVIEW_55 PREFLIGHT ONLY.
- **Decision:** Adopt the five-stage PPR-first sequence: (1) REVIEW_55 read-only PPR/donor/modulus/WP0 ELF/staging and firmware feasibility preflight; (2) minimal exact /data + /app0 WP0 integration, tests and reproducible PPR build/staging; (3) PPR package/install/launch on PPSA99576 with LLAMA_APR_DISABLE=1 and moe_stream retained; (4) REVIEW_52/53 APR lifecycle remediation and closure of Sony NG-1–NG-8; (5) APR activation proof and matched benchmark after Stage 4 acceptance.
- **Evidence basis:** ChatGPT independently verified all six tools/pprpack Git blobs match between this branch and cobanov/PS5LM main. The tracked scripts/build-app.sh creates a distinct PPR SELF output. Tracked patch 0041 has an early LLAMA_APR_DISABLE return before resolver and Direct Memory setup; patch 0040 contains MoE logical read counters and INFO output; patch 0042 routes through APR-specific entry points only when the engine is active. These are remote source facts, not proof of the local WP0 ELF or runtime.
- **Stage 3 safety condition:** PPR installation itself does not submit APR commands. A PREAD-only launch may precede APR lifecycle remediation only after REVIEW_55 proves that the exact WP0 source/ELF contains the disable guard and all native APR submit paths are unreachable while disabled. The APR engine object/model teardown still runs; the expected safe condition is no outstanding native APR command, not skipped model destruction.
- **Stage 3 evidence requirements:** Do not treat zero/uninitialized APR counters as proof of disablement. Require the explicit disable INFO banner, verified early-return/all-submit-path control flow, no resolver/active messages in complete INFO-level logs, exact /app0 model identity, moe_stream expert reads, fresh-process/cold in-process expert-cache discipline, and actual PREAD syscall evidence. Existing syscall tracing must be proven feasible; otherwise narrowly scoped pread() instrumentation requires separate diagnostic build approval. Include graceful clean process exit, qualified as ordinary disabled-mode teardown only—not proof of active-DMA scheduler-error or force-kill safety.
- **Approval boundaries:** This entry authorizes only documentation and read-only REVIEW_55. Stage 2 implementation, tests and builds; Stage 3 signing, package creation, installation, transfer and launch; Stage 4 source remediation/tests; and Stage 5 APR activation/hardware runs each require separate explicit approval. Keep PPSA99575, protected worktrees, the immutable REVIEW_47 PREAD baseline and existing WP0 acceptance thresholds intact.
- **Reason:** Validate the /app0 packaging/mount path using PREAD before exposing known APR lifetime defects, while keeping hardware APR activation behind the independent lifecycle/API safety gate.
- **Evidence record:** [REVIEW_55 PPR-packaged PREAD preflight](audits/WP0_PHASE3_6A_REVIEW55_PPR_PACKAGED_PREAD_PREFLIGHT.md); [APR Turbo / 128K roadmap](WP0_PHASE3_6A_APR_TURBO_128K_ROADMAP.md).

### D-0018 — Prefer the field-tested LibUltraPkg / UltraPack PPR package route (2027-01-02)

- **Status:** APPROVED — route selection and documentation only; tool execution and packaging remain gated.
- **Decision:** Follow the PPR title-package route reported as successful in [cobanov/PS5LM issue #164](https://github.com/cobanov/PS5LM/issues/164), which identifies LibUltraPkg v3.0.0 and a Pack.dll build as the working packaging toolchain. Treat the supplied UltraPack source archive and local `PS5 UltraPack.exe` as candidate artifacts to inspect for equivalence to that route.
- **Corrected blocker scope:** A donor PKG and modulus are requirements of the repository's native C `tools/pprpack` route, not universal requirements for PPR title packaging. Their absence does not block the selected LibUltraPkg/UltraPack route. The Python `pprpack.py` route's `pkgfmt` dependency is likewise specific to that alternate implementation.
- **External evidence:** Issue #164 reports a firmware 13.00 / kstuff-ng 1.04 Qwen4-35B-A3B test with PPR-installed files resolving 2/2 ACTIVE and measured prefill 5.1×, cold TTFT 1.59× versus PREAD. It identifies LibUltraPkg v3.0.0 as installing/launching cleanly; older LibProsperoPkg failed with EICV 0x80020060. The report's performance and compatibility are not assumed to transfer to our firmware 13.60 console or exact WP0 model.
- **Artifact provenance:** The GitHub source archive exists in LittleFoxStudios/GPT main at `SCRATCH/ULTRAPACK ampr-emu-ng-0.5.2-source.tar.gz`, 693,025 bytes, blob SHA-1 `5dce0a66ca317d88c3b4c89bf2f32115163b043b`. Owner reports local path `D:\\GPT\\GPT\\SCRATCH\\ULTRAPACK ampr-emu-ng-0.5.2-source.tar.gz` and untracked `D:\\GPT\\GPT\\SCRATCH\\TOOLS\\PS5 UltraPack\\PS5 UltraPack.exe`. The archive contents and executable hash/version/source relationship have not been independently inspected.
- **Required qualification before use:** Verify the source archive and EXE provenance/version/dependencies and prove their relationship to LibUltraPkg v3.0.0 / Pack.dll; establish exact WP0 PPR SELF eboot lineage, PPSA99576 title/model manifest, firmware 13.60 install/rollback/storage and final installed-image SHA-256 read-back. Issue #164's `downloadDataSize >= 256 MiB` is a firmware 13.00 report; verify field units and firmware 13.60 requirements rather than assuming equivalence.
- **Non-authorization:** This decision selects the route only. It does not authorize archive extraction to the project, GUI/packer execution, source/config/test changes, build, signing, package creation, transfer, installation, console launch, further hardware testing or APR activation. Those actions require separate explicit approval.
- **Reason:** Use the packaging workflow with an existing successful PS5 APR-DMA field result, instead of allowing a missing donor/modulus for one alternate packer to stall the project-wide PPR route.
- **Evidence record:** [REVIEW_55 PPR-packaged PREAD preflight — corrected route note](audits/WP0_PHASE3_6A_REVIEW55_PPR_PACKAGED_PREAD_PREFLIGHT.md); [APR Turbo / 128K roadmap](audits/WP0_PHASE3_6A_APR_TURBO_128K_ROADMAP.md#11-corrected-gate-b-route-libultrapkg-ultrapack); [issue #164](https://github.com/cobanov/PS5LM/issues/164).
