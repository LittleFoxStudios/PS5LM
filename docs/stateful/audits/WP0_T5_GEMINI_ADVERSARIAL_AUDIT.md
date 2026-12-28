# WP0 T5 — Gemini Independent Adversarial Audit and Reconciliation

**Date:** 2026-12-29  
**Reviewer:** Gemini (independent read-only audit)  
**Reconciliation:** ChatGPT source review and project checkpoint synthesis  
**T5 package:** https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/T5/wp0_harness  
**WP0 source origin reported by Codex:** `D:\CODEX\PS5LM-wp0\ps5\wp0_harness`  
**Expected llama.cpp gitlink:** `d2bceda3de6d61429b885f4f012bc983c6dcfd50`

## 1. Evidence boundary

Gemini reports that the audit was read-only. No files were modified, built, deployed, or launched. The production checkout `D:\CODEX\PS5LM` and production title `PPSA99575` were not modified. Gemini did not verify GitHub branch, commit, or remote state.

- Source inspection: completed for the listed T5 harness, safety header, build script, build-support helper, CMake file, patches, tests, and WP0 `param.json`.
- Host test execution: none during this audit.
- Cross-build: none; WSL/PS5 SDK unavailable to the reviewer.
- PS5 runtime: none; WP0 remained stopped.

This is an independent source audit, not build/runtime evidence.

## 2. Gemini's confirmed improvements

Gemini independently confirms the following T5 improvements:

- Failure counters are now protected by a mutex and read through synchronized snapshots.
- Build output directories are allocated uniquely per build ID.
- Final `build.log` hashing occurs after the build and `tee` processes exit.
- llama.cpp worktree-root, parent-gitlink, and expected-pinned-SHA checks are present.
- Device-loss checks were added around pre-transaction and lifecycle seq0 prefill paths.
- Asset staging and build-input inventory are substantially expanded.

These findings are consistent with ChatGPT's T5 source inspection. Codex's reported 16 Python tests and static checks remain reported results only; Gemini did not rerun them.

## 3. Gemini findings

### P0-1 — Production identity leaks into WP0 `param.json`; title ID is not validated

**Classification:** FACT (based on Gemini's inspection of the WP0 staging `param.json` and T5 staging script)  
**Locations reported:** `build-wp0-ps5.sh:18, 30, 268-269`; `wp0_build_support.py:535, 616-691`; `ps5/app/sce_sys/param.json:10, 12, 28, 39`.

The source parameter file reportedly contains production values including `conceptId=99575`, `contentId=UP9000-PPSA99575_00-PS5LMVULKAN00001`, `titleName=PS5LM`, and `titleId=PPSA99575`. T5 changes only `titleId` through `sed`. It does not validate `WP0_TITLE_ID`, forbid `PPSA99575`, parse/validate the resulting JSON, or consistently rewrite/verify the other identity fields.

**Decision:** ACCEPT — P0 blocker. This is a stronger issue than the initially identified title metadata validation gap. WP0 must reject production title ID `PPSA99575` before creating output paths or packaging. Use a WP0-specific parameter template or a carefully validated transformation; parse and verify JSON during staging and again during finalization. Do not invent platform-specific `contentId`/concept naming without confirming the expected PS5 format.

**Required tests:** Reject production ID, empty ID, malformed ID, and path-like input. Verify staged `titleId`, `contentId`, `conceptId`, and `titleName` form an internally consistent WP0 identity and never retain production identifiers.

### P0-2 — Duplicate hunks in the two WP0 probe patches

**Classification:** Gemini: FACT that the patches overlap; Gemini: potential clean-apply blocker.  
**Locations reported:** `build-wp0-ps5.sh:65-70`, `patches/wp0-probe-hooks.patch`, `patches/wp0-probe-hooks-r32.patch`.

Gemini reports that the R32 patch's Kpool bookkeeping/contiguous-cell additions and fused-KV-row probe additions already occur in the main WP0 patch. Both are passed to `apply-patches.sh`.

**Reconciliation:** DOWNGRADE — duplicate content is confirmed by source comparison, but a clean-application failure is **not established**. The pinned base-commit `scripts/apply-patches.sh` attempts `git apply --reverse --check "$patch"` before applying a patch. If the second patch is already fully represented by the first patch, reverse-check can recognize it and skip reapplication. This was independently inspected by ChatGPT. No clean pinned-checkout application test has been run.

**Decision:** UNVERIFIED validation item, not a confirmed P0 blocker. Retain the exact patch sequence until a clean pinned-checkout test proves the result. Simplifying the redundant patch may be reasonable later, but do not remove it merely on assumption.

**Required test:** Initialize an isolated clean worktree at the expected pinned SHA, run the exact ordered patch list with the pinned helper, assert exit code 0, and verify the expected final diff/hash. Do not reset or clean the owner's existing submodule worktree.

### P0-3 — Callback drain does not alone prove delayed-dispatch safety or static lifetime

**Classification:** FACT for the delayed-entry/static-lifetime hazard; UNVERIFIED for pinned `llama_log_set` synchronization semantics.  
**Locations reported:** `wp0_harness_safety.hpp:11-70`; `wp0_harness.cpp:236-245, 270-271, 284-301, 352-380`.

The lease mechanism waits for callbacks that have acquired a lease. A callback dispatched before unregistration but delayed before `CallbackDrain::enter()` is not included in the in-flight count. The drain, logger, and failure-counter objects have static storage duration; a delayed callback entering after static destruction would encounter destroyed synchronization state.

**Decision:** ACCEPT — P0 blocker. Establish the exact logger setter contract and ensure the callback-entry gate remains alive for any delayed callback. An immortal function-local heap singleton for the drain is a reasonable safety design: a late callback can safely acquire the gate, see it closed, and return without touching logger/file state. Accepted leases must still be drained before closing files. Also verify that changing the global logger callback occurs only after llama logging activity is quiescent, respecting the pinned API's thread-safety contract. Making every global object immortal may be defensively acceptable, but the minimum lifetime requirement is that no late callback can touch a destroyed drain object or any logger state after rejection.

**Required tests:** Include a callback dispatched before unregister but paused before `enter()`, then release it after the drain closes and after file closure. Verify it is rejected without touching logger state. Test accepted in-flight callbacks are drained. Compile/run under TSan where supported. Inspect pinned logger API source/header on a valid initialized checkout.

### P1-1 — CLI parsing and exception safety remain incomplete

**Classification:** FACT  
**Locations:** `wp0_harness.cpp:740-773`, transaction and main paths reported by Gemini around lines 877-1824.

Unknown arguments are silently ignored, so a typo in `--wp0-single-tx` may leave full-matrix defaults active. Numeric parsing uses unguarded `std::stoi/stoul/stoull/stof`. The reviewed source lacks a complete top-level exception boundary, so parsing/runtime exceptions may bypass controlled cleanup and log finalization.

**Decision:** ACCEPT. Reject all unknown options and missing/malformed values before backend/model initialization. Add bounded parsing and controlled exception handling. Ensure exceptions after seq1 can hold state flow through cleanup policy where safe, emit a terminal record, and close logs without claiming recovery when backend state is unknown.

**Required tests:** Unknown/misspelled flags, `--wp0-single-tx=1`, trailing `-b`, nonnumeric values, overflow values, and an injected transaction exception. Verify non-zero controlled exit, zero model loads for parse failures, and no accidental full matrix.

### P1-2 — Device-loss matching is case-sensitive; generic decode return code hides classification

**Classification:** FACT  
**Locations:** `wp0_harness.cpp:360-369, 675-680, 1082-1086, 1169-1172, 1561, 1621` (Gemini's line references).

Log classification uses case-sensitive substring searches. Mixed-case and underscore variants may not increment the device-loss counter. `decode_tokens_for_seq()` returns generic `-2` for device-loss detection, while callers report a generic prefill/generation failure reason. Gemini also notes checks should follow `llama_memory_clear()`.

**Decision:** ACCEPT with refinement. Normalize messages once before matching. Preserve typed failure semantics so callers can report device-loss distinctly; the transaction's synchronized device-loss snapshot already blocks cleanup if classification succeeds, so merely changing the cleanup boolean is not sufficient if the matcher fails. Add guards after memory-clearing operations and other risky probes before proceeding.

**Required tests:** Mixed-case/underscore device-loss and OOM strings during backend/context init, seq0 prefill, M4 prefill, generation, and cleanup. Verify context invalidation, no further GPU cleanup/probes after detected loss, and specific terminal reasons.

### P1-3 — Tool-version invocation errors do not fail preflight

**Classification:** FACT  
**Locations:** `wp0_build_support.py:58-75, 423-456`.

`command_record()` can return a path/hash plus an error string or version output from a non-zero exit. Preflight checks path/hash but does not consistently reject non-zero version-command exit, timeout, or invocation failure for host and PS5 SDK tools.

**Decision:** ACCEPT. Record explicit return code and timeout/exception state; any required tool missing, unhashed, timed out, or returning non-zero must make preflight invalid.

**Required tests:** Mock missing tool, non-zero `--version`, timeout, and invocation exception for both host and SDK tools.

### P1-4 — Assets are not pinned to approved hashes or format properties

**Classification:** FACT  
**Locations:** `wp0_build_support.py:21-24, 246-261, 544-583`; the WP0 splash source directory was reportedly absent on Gemini's host.

T5 checks source-to-staged equality, but any replacement file at the declared source path can pass. It does not pin owner-approved hashes or validate PNG/DDS signatures and dimensions. Codex separately reported that the selected splash source is absent in the current WP0 staging checkout; preflight therefore correctly blocks the build until restored.

**Decision:** ACCEPT. Pin the previously owner-approved source hashes and check PNG signature/IHDR dimensions and DDS magic/header/dimensions. Restore the exact selected splash source, not a substitute.

Previously owner-approved values:
- `icon0.png`: `5c9d1d8bd19b8c1aaf7223133e6a1e119f4a3918bd1250db81d44b48b700c14f6`
- `pic1.dds`: `3c3ad6e69c1689a61aeff3833dedd7395bed229710a06d0220e1c5b892535850`

### P2-1 — Cleanup may run after OOM/graph errors

**Classification:** FACT  
**Locations:** `wp0_harness_safety.hpp:82-84`; `wp0_harness.cpp:958-1000, 1085, 1171`.

The current cleanup gate blocks only on device loss. If an OOM or graph error is logged without a device-loss event, failure finalization may still call sequence removal, synchronization, state-size queries, and Kpool probes. Failure cleanup also lacks a dedicated DM snapshot after that attempt.

**Decision:** ACCEPT. Define an explicit policy for OOM, graph errors, device loss, and ordinary recoverable return codes. One conservative option is to mark context unusable and skip GPU cleanup after OOM/graph errors; if cleanup is retained for a specific error class, instrument it and verify device-loss state between operations. Record `cleanup_attempted`, `cleanup_verified`, context usability, and skip reason.

**Required tests:** Inject each failure type and verify exact cleanup/invalidation/telemetry fields.

### P2-2 — C++ safety fixture is not wired into test build; some Python checks are textual

**Classification:** FACT  
**Locations:** `CMakeLists.txt:1-40`; `tests/wp0_harness_safety_test.cpp`; `tests/test_wp0_review.py`.

The C++ fixture depends only on the standard library and safety header, so it can be compiled independently of the PS5 SDK where a host C++20 compiler exists. The provided CMake file does not register it as a target or CTest. Several Python tests check for source substrings rather than executing behavior.

**Decision:** ACCEPT. Add a separate host-only CMake target or exact documented compiler invocation, wire it to CTest if useful, and keep static text checks labelled as static checks. Add behavioral host tests for parsing, matcher, and one-shot state transitions.

**Required tests:** Compile/run the fixture on a C++20 host; use TSan/ASan/UBSan where supported. Do not claim this substitutes for PS5 cross-build/runtime evidence.

### P2-3 — Shared llama.cpp patching lacks an exclusive build lock

**Classification:** FACT that patching modifies the shared worktree; PROPOSAL to add a lock.

**Locations:** `build-wp0-ps5.sh:65-72`.

Build outputs are per-build-ID, but the script still applies patches in the shared `third_party/llama.cpp` tree. Serial single-developer operation can be acceptable, but concurrent invocations can race.

**Decision:** ACCEPT as a hardening item, not a current P0 blocker. Add a non-blocking lock or an explicit fail-closed serial-build guard if supported by the WSL/Linux build host. Preserve all existing submodule modifications.

### P3 — Logging/event and inventory hygiene

Gemini reports:
- Several early effective-config/baseline failure events write zero output/M4 tuple fields rather than the selected tuple.
- Some device-loss early exits do not emit a `case_failure` event.
- Log-open failure closes file handles without nulling pointers.
- Recursive llama.cpp input inventory may traverse ignored build/cache files.
- The 16 sweep and 40 lifecycle defaults remain present; one-shot verdict remains separate from full-matrix completion.

**Decision:** ACCEPT as hygiene improvements. Ensure early events report the intended tuple or a clearly named context-level failure. Respect ignore rules or explicitly constrain the inventory scope without omitting build inputs.

## 4. Consolidated priority and approval boundary

| Priority | Item | Decision |
|---|---|---|
| P0 | Production identity in WP0 `param.json`; reject production title ID | Confirmed blocker |
| P0 | Callback delayed-entry and static lifetime safety | Confirmed blocker |
| P0 | CLI/exception failures can trigger wrong execution mode or uncontrolled exit | Treat as release-blocking safety defect; fix before any one-shot run |
| P0/P1 | Duplicate patch overlap | Not confirmed as failure; clean pinned test required |
| P1 | Device-loss normalization, typed failure, checks after memory operations | Required |
| P1 | Tool-version command return-code/timeout handling | Required |
| P1 | Pinned approved asset hashes and format checks; restore splash | Required |
| P2 | OOM/graph-error cleanup policy | Required before runtime testing |
| P2 | Host C++ fixture wiring and behavioral tests | Required validation |
| P2 | Shared-worktree build lock | Recommended hardening |
| P3 | Early failure tuple/event and ignored-file inventory hygiene | Cleanup |

The exact categorization of CLI/exception safety is slightly elevated in the consolidated table: while Gemini labeled it P1, the risk of a typo silently invoking the full matrix makes it a hard gate before any execution.

## 5. Next phase recommendation

Gemini has completed Phase 1 and stopped without making changes, as instructed. Recommend assigning her a bounded **targeted implementation pass**, but only after the project owner explicitly approves it.

The implementation order should be:
1. WP0-specific `param.json` identity and strict title-ID validation.
2. Callback-drain lifetime and callback-unregistration contract.
3. Strict CLI parser and exception boundaries.
4. Device-loss normalization/typed errors and safe checks.
5. Explicit OOM/graph-error cleanup policy.
6. Tool-version preflight return-code handling.
7. Pinned asset hashes and PNG/DDS validation.
8. Host C++ fixture integration, behavioral tests, and serial build lock.
9. Clean pinned-checkout patch-order test when WSL/Linux is available.

Keep all implementation confined to the isolated WP0 staging checkout. No changes to production checkout `D:\CODEX\PS5LM`, production title `PPSA99575`, model files, or unrelated llama.cpp modifications. Do not stage or commit source changes without a separate checkpoint review. No PS5 install/launch until source review, real cross-build, and manifest validation pass.

## 6. Runtime facts retained

The first Rev3.2 65,536-context / 8,192-output / 1,024-token-M4 transaction remains a historical pass for that one case. It is not T5 runtime evidence. The 16 parameter combinations and 40 lifecycle cycles remain outstanding. Total GPU allocation stability and APR hardware activity remain unverified. Production Stateful integration remains unauthorized.
