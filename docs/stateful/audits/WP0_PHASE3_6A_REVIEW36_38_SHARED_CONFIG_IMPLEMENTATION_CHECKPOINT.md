# WP0 Phase 3.6A — REVIEW_36–REVIEW_38 shared configuration implementation and host checkpoint

**Date:** 2026-12-31  
**Repository:** LittleFoxStudios/PS5LM  
**Documentation branch:** stateful/v0.13.0-restart  
**Runtime scope:** WP0 diagnostic title PPSA99576; production title PPSA99575 remains protected.  
**Implementation worktree:** ISO only, /home/josh/src/PS5LM-wp0-r26-diag.  
**Protected worktree:** /home/josh/src/PS5LM-wp0.  
**Current status:** bounded source implementation and host validation reported complete; production harness compile/link and PS5 runtime consumption remain unproven.

## 1. Executive summary

REVIEW_35 established the configuration-ownership root cause: the standalone WP0 diagnostic harness did not read /data/PS5LM/app-args.txt, so its compiled n_batch=256 / n_ubatch=64 defaults remained active when the title launched without harness CLI arguments. The owner-approved D-0009 direction was to import a deliberately classified subset of shared runtime options from that file while keeping WP0 selectors, run identity and log destinations under WP0 control in env.txt.

After review refinement, the owner explicitly authorized a bounded implementation in the ISO diagnostic worktree. REVIEW_38_IMPL, its follow-up, the checkpoint packet and the test-contract-fix packet report that the parser and actual shared CLI merge are implemented and covered by host tests.

**Current disposition:**
- **PASS:** bounded ISO source integration and safety-only host CTest (3/3).
- **PARTIAL:** Python host suite 50/52; two existing source-contract mismatches in test_wp0_env_oneshot.py remain.
- **NOT PROVEN:** production wp0_harness.cpp compile/link against llama.cpp, PS5 target compatibility, PS5 runtime consumption of app-args.txt, and effective PS5 n_ubatch=128.
- **NEXT:** read-only audit of the build script and patch-stack write boundaries, followed by a separate compile/link authorization if the preflight finds a safe isolated command.

## 2. Evidence packets

- [REVIEW_35](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_35) — read-only configuration ownership/root-cause audit.
- [REVIEW_38_IMPL](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_38_IMPL) — initial bounded implementation report.
- [REVIEW_38_IMPL_FOLLOWUP](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_38_IMPL_FOLLOWUP) — telemetry separation and source/test follow-up.
- [REVIEW_38_CHECKPOINT](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_38_CHECKPOINT) — source hashes, actual CLI-helper coverage and host test record.
- [REVIEW_38_TEST_CONTRACT_FIX](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_38_TEST_CONTRACT_FIX) — corrected Python source-contract assertion and latest host test record.

ChatGPT independently fetched and inspected the published REVIEW_38_CHECKPOINT source copies for wp0_shared_config.hpp and tests/wp0_shared_config_test.cpp; both SHA-256 values matched the packet manifest. ChatGPT also examined the test-fix diff and found the semantic change confined to the parser-source contract assertion. Local WSL worktree preservation statements remain evidence reported in the packets, not direct filesystem inspection by ChatGPT.

## 3. Implementation summary

### 3.1 Shared parser

The ISO implementation adds wp0_shared_config.hpp with:
- a bounded stream/file loading path;
- parsing and hashing over the same bytes, avoiding a separate hash-then-reopen window;
- exact 1 MiB acceptance and one-byte-over rejection;
- deterministic stream read-error handling;
- option classification and fail-closed validation for malformed, duplicated, contradictory or unsupported inputs;
- pinned-model checks and WP0 safety-owned values that shared server arguments cannot override.

The test fixture uses the owner's actual app-args.txt argument set, including its one-token-per-line layout and CRLF handling.

### 3.2 Actual shared CLI integration

A single production helper is provided: wp0::shared_cfg::merge_cli_args(Config&, int, char**, const ExtraArgFn&, std::string&).

The harness CLI wrapper delegates shared-option handling to this helper and supplies a callback for WP0-specific options. Host tests invoke the same helper directly, so shared-option CLI precedence and validation are not merely simulated by a separate test implementation.

The harness main path performs the config path / opt-out prepass, loads the shared configuration, merges explicit CLI arguments, and applies final validation. Duplicate aliases, invalid values, pinned model path mismatch and MoE boolean conflicts are represented in the test set.

### 3.3 Telemetry ordering

The implementation intentionally distinguishes:
- parse_validation: emitted in the early shared_config event after file/argument parsing;
- effective_config_validation: set only in the effective-config path after the live llama context has been created and queried for effective values, including llama_n_batch(ctx) and llama_n_ubatch(ctx).

This distinction is important: parser success is not evidence that llama.cpp accepted or applied a value.

## 4. Host validation

### 4.1 Safety-only CTest

Configuration: WP0_SAFETY_TEST_ONLY=ON, GNU 13.3.0.

| Test | Result |
|---|---:|
| wp0_harness_safety_test | PASS |
| wp0_selector_test | PASS — 136 checks |
| wp0_shared_config_test | PASS — 95 checks |
| **CTest total** | **3/3 passed** |

The shared-config test covers the owner fixture, line endings, empty/missing input, aliases, duplicate/conflict cases, CLI merge through the actual production helper, exact 1 MiB boundary, one byte over the bound, and a simulated read error.

### 4.2 Python host suite

Latest result: **50/52 passed**, process exit code 1.

The corrected test test_phase2_safety_contracts_in_cpp_and_build_script now searches both wp0_harness.cpp and wp0_shared_config.hpp for the parser's "unknown or malformed option" contract. That is the appropriate semantic correction after moving shared parser implementation into the header.

The two remaining failures are in the separate, unchanged test_wp0_env_oneshot.py:
1. test_ordering_after_load_env_and_before_logs_and_backend expects the old exact load_env_file(cfg.env_file); call, while the current source uses the two-argument form load_env_file(cfg.env_file, &sel_env).
2. test_atomic_o_excl_replaces_unverified_wx expects an older exact require_exclusive_logs expression.

They remain open source-contract mismatches. Inspect actual source semantics before changing either the code or tests. Do not weaken the assertions or add comments solely to satisfy a literal substring test.

### 4.3 Line endings and diff interpretation

The test-contract correction is semantically a one-line assertion replaced by a two-line assertion. The before-file was CRLF; the updated file is LF, so the raw diff reports extensive line-ending churn. The evidence reports LF/no-trailing-whitespace checks passing across the five checked files. Retain LF; do not reintroduce CRLF merely to shrink the raw diff. For future review, compare semantic content with line endings normalized when interpreting the patch.

### 4.4 What these results do not establish

The CTest configuration is safety-only. It builds the three host test executables and does not compile the actual production wp0_harness.cpp translation unit against the current llama.cpp tree. Therefore:
- no production-harness C++ compile or link pass is claimed;
- no PS5 SDK build or PS5 target compatibility is established;
- no PS5 runtime read of /data/PS5LM/app-args.txt is established;
- no effective PS5 n_ubatch=128 result is established.

## 5. Worktree identity and preservation record

The latest REVIEW_38_TEST_CONTRACT_FIX packet reports these ISO values unchanged before/after the test-contract correction:

| Item | Reported value |
|---|---|
| ISO branch | wp0/sequence-clone-harness |
| ISO root HEAD | 03eaf691c1012f8d4d99e8107eeef0db5ae8151e |
| llama.cpp HEAD | d2bceda3de6d61429b885f4f012bc983c6dcfd50 |
| llama.cpp dirty diff SHA-256 | ffede2f549a290ed005625efffca153415be86a070c366f5452f917cb6b4c05f |
| wp0_harness.cpp SHA-256 | 2a7ed27139209799e487cc09a876c6db41bc5960fa995bacdce17860615d84ed |
| CMakeLists.txt SHA-256 | 29cd58c71424eedd53e68be174bc53efa85281c2e73245d4a4b82dc4671094b1 |
| wp0_shared_config.hpp SHA-256 | 0b7f9726246a5ab9318ad9309525ea2d53dcbc5dbcb62ae8bc18df131b4b2266 |
| wp0_shared_config_test.cpp SHA-256 | dcfab1c5a7210d5625c976e2eaa8887f7a66a30f36437cea85a9100e9176f44b |
| corrected test_wp0_review.py SHA-256 (reported) | 44263cdcae01cbcc05509609f73910033e2ae2e1c369831b748bf1e926659e6f |

The same packet reports the protected ORIG worktree unchanged:
- wp0_harness.cpp: b5a57e06684e1d52a830a1034c60d275a6f98c1e84e3991f75fb8874bc3435c0.
- CMakeLists.txt: 34c120f88f5121cf7a454f85fe14f858c4b9656c1c9e1bf766cfbfd0fd26de8c.

These are packet-reported local values; they are not presented as direct ChatGPT inspection of the two WSL worktrees. The implementation report says no ISO commit/push, PS5 build, SDK mutation, transfer, install or launch occurred.

## 6. Runtime context retained from earlier evidence

The earlier Phase 3.6A M4=4,096 test still failed the strict combined latency gate:
- earlier capture: 24.2975 seconds;
- later capture: 23.7632 seconds;
- both used effective n_ubatch=64;
- all 8,192 requested output tokens and sequence safety checks passed, but latency did not.

The shared-config host tests exercise a helper-level -ub override; they do not replace a PS5 runtime proof. A new runtime result must show the config-file provenance and live effective context read-back. Keep the approved <15-second combined clone + M4 prefill + first-token gate unchanged. Do not tune or relax it to obtain a nominal pass.

Other open WP0 acceptance work remains: the remaining context/output/M4 matrix entries, lifecycle cycles, 16K output stress, representative RP corpus, total GPU allocation stability and APR hardware activity. WP1 / production Stateful integration remains unauthorized.

## 7. Next steps and authorization boundaries

### Step 1 — read-only ISO build preflight (next action)

Inspect, without executing:
- build-wp0-ps5.sh;
- WP0 CMakeLists.txt and any included build fragments;
- root/fleet/probe patch-stack manifests and patch helper scripts;
- the current ISO llama.cpp status, tracked diff and untracked inputs;
- build directory selection, generated files and cleanup behavior.

Produce a command-by-command write map. Identify whether the build script applies or replays root, fleet and canonical wp0-probe-hooks patches, whether those operations are idempotent, and whether they would modify the already-dirty llama.cpp tree. Do not run the script, patch helper, reset, submodule operation or cleanup command during this audit.

The preflight must identify whether a minimal production-harness compile/link can run against the current prepared ISO state without changing patch inputs or source. If it cannot, stop and report the separate patch-replay decision required; do not make that decision implicitly.

### Step 2 — request separate compile/link approval

Only after the read-only preflight is reviewed, request explicit owner approval for a PS5 compile/link only. If approved:
- use ISO only, never ORIG;
- use a fresh unique build/output directory;
- preserve the current llama.cpp HEAD and dirty diff exactly unless separately authorized;
- do not edit or replay patch stacks, modify the SDK, or change project source beyond the approved build operation;
- do not sign, package, transfer, install, launch or touch console configuration.

A successful link would prove only that the diagnostic harness builds against the selected inputs. It would not prove runtime correctness, latency, -ub 128 effectiveness or WP0 matrix acceptance.

### Step 3 — post-build independent evidence audit

Only after a separately authorized compile/link, inspect the complete configure/build/link command records, warnings, linker inputs, output hashes and before/after worktree identity. Stop if any source, submodule, patch or protected-worktree state changes unexpectedly. Deployment, signing, transfer and runtime validation must remain separate authorization gates.

### Step 4 — non-blocking Python contract cleanup

Separately inspect the two failing test_wp0_env_oneshot.py assertions against the current source. Decide whether the production code or the literal source expectations are stale. Do not weaken tests, insert dummy strings, or bundle speculative changes into the build preflight.

## 8. Safety and scope invariants

All later work must preserve:
- protected original worktree /home/josh/src/PS5LM-wp0;
- production title PPSA99575;
- isolated WP0 test title PPSA99576;
- pinned llama.cpp commit and current patch/diff state unless a separate decision explicitly authorizes a change;
- seq0 tensor/fingerprint/Kpool invariance and seq1 cleanup;
- Kpool/memory safety and the 0.75 GiB largest-free Direct Memory reserve;
- allocation/device-loss checks and the strict <15-second combined latency target;
- unique run IDs and unused raw/JSONL destinations for future runtime captures.

**Current next gate: READ-ONLY ISO build-script and patch-stack preflight only.** No PS5 target compile/link, patch replay, signing, package creation, transfer, installation, console launch, environment edit or production Stateful integration is authorized by this checkpoint.
