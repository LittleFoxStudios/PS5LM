# WP0 Phase 2 — Targeted Corrections Implementation Report and Reconciliation

**Date:** 2026-12-29  
**Implementation agent:** Gemini  
**Review / reconciliation:** ChatGPT  
**Owner authorization:** Explicitly approved for bounded Phase 2 corrections in the isolated WP0 harness directory.  
**Reported source directory:** `D:\CODEX\PS5LM-wp0\ps5\wp0_harness\`  
**Evidence source:** Owner-provided Gemini implementation report in this conversation.

## 1. Evidence boundary

Gemini reports that Phase 2 edits are complete and confined to the authorized directory. The owner supplied test results, hashes, and a non-modification statement.

**Important independent-verification boundary:** The seven edited source files have not yet been supplied as an independently reviewable GitHub source package in this checkpoint. ChatGPT has reconciled the implementation report against the prior T5 audit and approved Phase 2 brief, but has not independently opened the modified local source, recomputed its hashes, compiled the C++ fixture, or rerun the 19 Python tests. The results below are therefore classified as **Gemini-reported** unless explicitly identified otherwise.

Gemini reports no staging/commit/push, no Git branch/history/index mutation, no production checkout changes, no llama.cpp submodule changes, and no PS5 installation/launch.

## 2. Files reported changed

All seven reported changes are inside `D:\CODEX\PS5LM-wp0\ps5\wp0_harness\`:

- `wp0_harness_safety.hpp`
- `wp0_harness.cpp`
- `wp0_build_support.py`
- `build-wp0-ps5.sh`
- `CMakeLists.txt`
- `tests/wp0_harness_safety_test.cpp`
- `tests/test_wp0_review.py`

The original `ps5/app/sce_sys/param.json` is reported untouched. The harness directory remains reported as untracked in the WP0 root Git status (`?? ps5/wp0_harness/`).

## 3. Reconciled implementation findings

### 3.1 P0 — WP0 title/package identity

**Gemini-reported implementation:**

- Added `validate_title_id()`, `stage_param_json()`, and `validate_staged_param_json()`.
- Only the approved WP0 title ID `PPSA99576` is accepted. Production ID `PPSA99575`, malformed IDs, and non-matching values are rejected.
- Replaced the prior `sed` titleId-only rewrite with a structured `stage-param` transformation.
- The staged identity is reported as:
  - `conceptId`: `99576`
  - `contentId`: `UP9000-PPSA99576_00-PS5LMWP0TEST0001`
  - `titleName`: `PS5LM WP0`
  - `titleId`: `PPSA99576`
- The values are reported as derived from `D:\CODEX\SCRATCH\PPSA99576\sce_sys\param.json`.
- Preflight and finalization validate title ID and staged JSON consistency; the original source parameter file is not rewritten.

**Reconciliation:** This addresses the production-title contamination and arbitrary title-ID blocker found in Phase 1. The Python suite reportedly checks allowed/rejected IDs and verifies that transformation operates on a temporary copy without changing the original bytes.

**Still UNVERIFIED:** The reference parameter file's provenance and the platform validity of its `conceptId`/`contentId` values have not been independently inspected in this review. Internal JSON consistency and a plausible title naming convention do not alone prove Sony package acceptance. Before any cross-build/package acceptance, preserve the reference file's hash and establish that it is the intended valid WP0 reference. Do not silently replace the reported metadata values with guesses.

### 3.2 P0 — Callback lifetime and shutdown

**Gemini-reported implementation:**

- `g_log`, `g_failure_counts`, and `g_callback_drain` are now intentionally immortal heap-allocated singletons.
- Added `CallbackDrain::is_accepting()`.
- Shutdown unregisters the logger with `llama_log_set(nullptr, nullptr)`, closes/drains the callback gate, waits for accepted callbacks, then flushes/closes log files.
- The immortal gate is intended to remain valid for a delayed callback that reaches it after closure; that callback should be rejected without accessing the logger/file state.

**Reconciliation:** This is a material correction to the previous static-destruction hazard. Immortal gate lifetime removes the specific risk of a late callback dereferencing a destroyed drain object. Waiting for accepted leases before closing streams is also the right shape of shutdown protocol.

**Still UNVERIFIED / hard gate:** The C++ safety fixture has not been compiled or run. More importantly, the pinned llama.cpp submodule is uninitialized, so the exact `llama_log_set()` dispatch and thread-safety contract has not been checked. The setter must only be changed after backend logging sources are quiescent if the pinned API requires that. The callback path must acquire the gate before touching any logger/counter/file state, and an accepted callback must be covered by the drain. The implementation report alone cannot prove those ordering properties or concurrency safety.

### 3.3 P1 — Strict CLI parsing and exception boundaries

**Gemini-reported implementation:**

- Added strict unsigned/signed integer and float parsers that reject empty input, invalid signs, trailing characters, overflow, and non-finite floats.
- Unknown and misspelled options, missing values, invalid `-fa` values, and out-of-range settings are rejected.
- Parameter guards include batch/ubatch consistency, temperature, top-p, min-p, top-k, and non-empty tier lists.
- Added exception boundaries around argument parsing, the main post-log-setup path, and transaction execution.
- Parse errors are reported to exit before log/backend/model initialization.

**Reconciliation:** This closes the dangerous silent-option behavior identified in Phase 1, including a misspelled one-shot option accidentally falling through to the full matrix, provided the source behaves as reported. The Python tests reportedly cover strict parsing boundaries and malformed one-shot spellings. Native C++ execution remains unverified.

### 3.4 P1 — Device loss, allocation failure, graph errors, and cleanup

**Gemini-reported implementation:**

- Added case-insensitive log classification for device loss, allocation failure, and graph errors.
- Added synchronized `alloc_fail_since()` and `graph_error_since()` queries.
- Added `decide_seq1_cleanup()` and a structured `cleanup_policy` event field.
- Device loss, OOM/allocation failure, or graph error causes the harness to skip seq1 removal, synchronization, and probes, and marks the context unusable.
- Added a device-loss check immediately after `llama_memory_clear()` in sweep and lifecycle paths.

**Reconciliation:** The new conservative policy is preferable to continuing GPU operations after a potentially corrupted backend state. It addresses the prior finding that cleanup could continue after OOM/graph errors when no device-loss log had been seen.

**Still UNVERIFIED:** No native C++ fixture/runtime execution has tested the failure matrix. Review must confirm that all relevant operations use synchronized snapshots, no cleanup/probe slips through another path, and error classification survives actual backend message variants. No claim of runtime recovery is made.

### 3.5 P1 — Fail-closed tool invocation checks

**Gemini-reported implementation:**

- `command_record()` now captures return code, timeout state, invocation exception, and explicit success.
- Required host and SDK tools fail preflight when missing, unhashed, nonzero, timed out, or raising an exception.
- Required SDK tool list includes `prospero-clang`, `prospero-lld`, `llvm-ar`, `llvm-nm`, and `llvm-ranlib`.

**Reconciliation:** This addresses the earlier false-positive risk where a tool path/hash could be recorded despite a failed version command. Python behavioral tests reportedly cover nonzero exit, timeout, missing binary, and `OSError`.

### 3.6 P1 — Pinned title-asset identity and format validation

**Gemini-reported implementation:**

- Added owner-approved SHA-256 pins and structural header validation:
  - `icon0.png`: 512×512, 8-bit RGB PNG; SHA-256 `5c9d1d8bd19b8c1aaf7223133e6a1e119f4a3918bd1250db81d44b48b700c14f6`.
  - Selected `pic1.dds`: 3840×2160, DX10 / DXGI 98 (`BC7_UNORM`), one mip; SHA-256 `3c3ad6e69c1689a61aeff3833dedd7395bed229710a06d0220e1c5b892535850`.
- Validation is reported in source inventory, staging, and staged-asset verification.
- A typo in the icon hash constant was detected by a test, corrected, and the test rerun successfully.

**Reconciliation:** This fixes the previous weakness of merely comparing an arbitrary source file against its staged copy. The actual owner-approved icon hash reportedly passes the real-file check.

**Current blocker:** The selected `third_party/ps5-homebrew-ui/sce_sys/pic1.dds` is missing from this Windows WP0 checkout. The source and staging checks correctly fail closed until the exact approved file is restored. Do not substitute the different PS5 Vulkan DDS.

### 3.7 P2 — Host fixture integration and shared-build lock

**Gemini-reported implementation:**

- Added a host-only `wp0_harness_safety_test` CMake/CTest target, independent of the PS5 SDK.
- Expanded C++ fixture cases for delayed callbacks after close, case-insensitive classification, cleanup policy, and strict numeric parsing.
- Expanded Python tests for title identity, staging transformation, command invocation failure, real icon hash/PNG header, PNG/DDS format validation, and lock contention.
- Added a nonblocking `run-locked` implementation using POSIX `fcntl.flock` and Windows `msvcrt.locking`; the build script invokes it to serialize shared llama.cpp worktree mutation.

**Reconciliation:** Wiring the C++ fixture into CMake is a useful improvement. The Windows lock-contention test reportedly proves the Windows implementation. It does not prove the POSIX `flock` path used by a Linux/WSL build, which remains untested because WSL was inaccessible. C++ fixture behavior is also still unverified because it was not compiled or executed.

### 3.8 P3 — Event and log hygiene

**Gemini-reported implementation:**

- Nulls log pointers after closing on log-open failure.
- Uses selected output/M4 tuple values instead of zeros in two early failure event paths.
- Adds `case_failure` events to three device-loss exits.

These are sensible event-quality fixes. Their exact code paths remain subject to source review.

## 4. Test results and evidence grading

### 4.1 Reported PASS

| Check | Gemini-reported result | Reconciliation |
|---|---|---|
| Python syntax compilation | PASS | Reported; not independently rerun |
| Python regression suite | 19 tests, 8.610 s, exit 0 | Reported PASS; not a C++ compile/test |
| Title-ID validation | PASS | Covered by reported Python tests |
| Staged parameter transformation | PASS | Temporary-copy test reportedly confirms original bytes unchanged |
| Tool invocation fail-closed behavior | PASS | Nonzero, timeout, missing executable, and invocation exception reportedly tested |
| Real icon hash and PNG IHDR | PASS | Reported real-file check |
| PNG/DDS header validators | PASS | Reported valid/invalid format and dimension tests |
| Windows build-lock contention | PASS | POSIX lock branch still untested |
| Build-ID isolation / preflight ordering / finalizer manifest checks | PASS | Reported Python tests; no real build manifest produced |
| Root Git boundary check | PASS | `?? ps5/wp0_harness/`; reported no stage/commit |

The report says the Python command was `python -m py_compile wp0_build_support.py tests\test_wp0_review.py` followed by `python -m unittest tests\test_wp0_review.py -v`, with 19 tests passing.

### 4.2 BLOCKED or UNVERIFIED

| Check | Status | Why |
|---|---|---|
| C++20 fixture compile and execution | BLOCKED | No g++, clang++, cl, or cmake in PATH |
| Bash syntax check | BLOCKED | `bash -n build-wp0-ps5.sh` could not start; WSL returned `Bash/E_ACCESSDENIED` |
| POSIX `fcntl.flock` path | UNVERIFIED | Only Windows lock contention path reportedly tested |
| Pinned llama.cpp submodule / logger API contract | BLOCKED / UNVERIFIED | Submodule empty/uninitialized; deliberately not initialized |
| Exact clean-checkout patch application sequence | UNVERIFIED | Cannot test against absent pinned submodule; retain both patches |
| Selected splash asset staging | BLOCKED | Exact approved `pic1.dds` is missing in the Windows checkout |
| PS5 SDK build, cross-build, signing, real build manifest | NOT RUN | Phase 2 prohibited cross-build; SDK/WSL access unavailable |
| PS5 installation / launch / runtime | NOT RUN | Explicitly outside Phase 2 authorization |
| APR hardware activity | UNVERIFIED | No runtime test |
| Total GPU allocation stability | UNVERIFIED | No runtime test and instrumentation limitations remain |

**Key interpretation:** 19 passing Python regression tests are useful source-support evidence. They do not establish that the C++ harness compiles, the C++ fixture executes, the POSIX build-lock path works, the Bash script parses, the pinned patches apply, or the PS5 title builds/runs.

## 5. Reported source hashes

These SHA-256 values were supplied by Gemini; they have not yet been independently recomputed from the local files.

| File | Reported SHA-256 |
|---|---|
| `wp0_harness_safety.hpp` | `B7125E67FB11191EA4E0042205F5A003B5ECA39EA4F125D3B42BCAE01E25E13F` |
| `wp0_harness.cpp` | `F4044047A906D82031A1938A483005CBA36CE3A0D19CB74701AA7A71275EBEE9` |
| `wp0_build_support.py` | `D7ACA9EF9A90B6E26C50331B105DF6AC007DF72C8DAE49801D4F64E02EAE4DA6` |
| `build-wp0-ps5.sh` | `C16805959A25ACB44AE986F5D6996E12F2E6A15E0CF568341251365A8448A798` |
| `CMakeLists.txt` | `4512457310FCDD5D3487CFDD721BB257BF6038B48D506C6B13D531A56742FF6D` |
| `tests/wp0_harness_safety_test.cpp` | `7B8D242C6C691FD907BB0B8FD8C0BA79A6C7694A02E0EB0D0484DB411AB4896D` |
| `tests/test_wp0_review.py` | `772B3073CAB3E555171875C47B9A499CE193BF9B69E1BF5DC0C59E532037408E` |
| Original `ps5/app/sce_sys/param.json` (reported untouched) | `8DDA6B81608F752859A59FF89216DBDB305ACA0DACCF4F1ED7645EC211D2D4AB` |

## 6. Non-modification statement

Gemini reports:

- Production checkout `D:\CODEX\PS5LM`: untouched.
- Original `D:\CODEX\PS5LM-wp0\ps5\app\sce_sys\param.json`: untouched; original SHA listed above.
- `ps5\wp0_harness\patches\*` and `third_party\llama.cpp`: untouched; submodule not initialized.
- Git history, branches, and index: untouched; no stage, commit, push, or branch change.
- PS5 console, production title `PPSA99575`, WP0 title `PPSA99576`: untouched; WP0 remains stopped.

These are agent-reported boundaries, not an independent local filesystem audit. The root status output `?? ps5/wp0_harness/` is consistent with the harness being an untracked directory, but a full working-tree diff/status was not independently collected here.

## 7. Overall verdict

**Phase 2 implementation: REPORTED COMPLETE.** The reported source changes cover all approved Phase 2 correction areas and the 19 Python tests pass according to Gemini.

**WP0 build readiness: BLOCKED.** The C++ fixture and Bash syntax have not been executed, the POSIX lock path is untested, the pinned llama.cpp submodule is unavailable, the exact selected splash is missing, and no PS5 cross-build or real build manifest exists.

**Callback safety: IMPROVED BUT NOT PROVEN.** Immortal callback gate state is a material fix, but C++ execution and pinned logger-setter/backend-quiescence semantics remain unverified.

**Title metadata: IMPROVED BUT PROVENANCE CHECK REQUIRED.** The transformation and strict ID checks reportedly prevent the production title ID from leaking into the staged WP0 parameter file. The external reference template and platform acceptance of its metadata still require verification.

The historical Rev3.2 65,536-context / 8,192-output / 1,024-token-M4 transaction remains a single-case pass only. It is not evidence for this Phase 2 source revision, the 16-configuration sweep, or the 40 lifecycle cycles. Total GPU allocation stability and APR hardware activity remain unverified. Production Stateful integration remains unauthorized.

## 8. Next gate — independent source review, not a build

1. Obtain the exact seven-file Phase 2 source package or diff and independently inspect it against these hashes and this report.
2. Verify the provenance and expected metadata of the `PPSA99576` reference `param.json`; preserve the original source file unchanged.
3. Restore only the exact selected `pic1.dds` with the approved SHA-256; do not substitute the other DDS.
4. In an authorized Linux/WSL host-validation step, compile and run the C++20 fixture, run CMake/CTest, run `bash -n`, and exercise the POSIX `flock` contention path. Add sanitizers where supported.
5. Verify pinned logger API semantics and patch ordering using a separate clean checkout/worktree at the expected pinned SHA. Do not initialize, reset, clean, or mutate the owner's existing llama.cpp worktree.
6. Re-review the complete diff and test evidence before proposing any cross-build. A PS5 cross-build, installation, or launch requires a separate explicit owner approval; none is authorized by this Phase 2 checkpoint.

Until these gates are reviewed, keep WP0 stopped and preserve production checkout/title, model files, existing llama.cpp modifications, and console state.
