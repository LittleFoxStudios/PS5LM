# WP0 T6 Phase 3 — Independent Phase 2 Source Audit

**Date:** 2026-12-29  
**Review mode:** Read-only GitHub source audit; no source edits, builds, PS5 activity, or submodule initialization.  
**Reviewer baseline:** T5 archive compared with the owner-provided T6 package.

## 1. Scope and exact evidence

The reviewed package is [LittleFoxStudios/GPT — SCRATCH/T6](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/T6), on GPT `main` at observed HEAD `c9d76a46ff5566f84fc5eec6c9ec676149df1ba1`.

The archived baseline is [SCRATCH/T5/wp0_harness](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/T5/wp0_harness). T6 contains seven harness files, the 80,433-byte `PHASE2_VS_T5.diff`, a test transcript, and `PPSA99576/sce_sys/param.json`.

### 1.1 File integrity

All seven file contents were independently fetched and SHA-256 recomputed. Every digest exactly matches the hash supplied in Gemini's Phase 2 report:

| File | Independently recomputed SHA-256 | Result |
|---|---|---|
| `wp0_harness_safety.hpp` | `B7125E67FB11191EA4E0042205F5A003B5ECA39EA4F125D3B42BCAE01E25E13F` | PASS |
| `wp0_harness.cpp` | `F4044047A906D82031A1938A483005CBA36CE3A0D19CB74701AA7A71275EBEE9` | PASS |
| `wp0_build_support.py` | `D7ACA9EF9A90B6E26C50331B105DF6AC007DF72C8DAE49801D4F64E02EAE4DA6` | PASS |
| `build-wp0-ps5.sh` | `C16805959A25ACB44AE986F5D6996E12F2E6A15E0CF568341251365A8448A798` | PASS |
| `CMakeLists.txt` | `4512457310FCDD5D3487CFDD721BB257BF6038B48D506C6B13D531A56742FF6D` | PASS |
| `tests/wp0_harness_safety_test.cpp` | `7B8D242C6C691FD907BB0B8FD8C0BA79A6C7694A02E0EB0D0484DB411AB4896D` | PASS |
| `tests/test_wp0_review.py` | `772B3073CAB3E555171875C47B9A499CE193BF9B69E1BF5DC0C59E532037408E` | PASS |

### 1.2 T5-to-T6 diff integrity

Each of the seven T5 baseline blobs and seven T6 result blobs was checked against the corresponding `diff --git` section. The patch sections were applied to the archived T5 text and the reconstructed output compared byte-for-byte with T6. All seven sections reconstructed their T6 files exactly; every observed old/new Git blob SHA also matched the corresponding archived/result file.

| File | Added | Removed | Diff reconstruction |
|---|---:|---:|---|
| `wp0_harness_safety.hpp` | 149 | 4 | PASS |
| `wp0_harness.cpp` | 195 | 51 | PASS |
| `wp0_build_support.py` | 346 | 28 | PASS |
| `build-wp0-ps5.sh` | 11 | 2 | PASS |
| `CMakeLists.txt` | 11 | 0 | PASS |
| `tests/wp0_harness_safety_test.cpp` | 68 | 7 | PASS |
| `tests/test_wp0_review.py` | 242 | 93 | PASS |

**Conclusion:** the T6 diff is complete and exact for the seven supplied files. This is an integrity/reconstruction result, not a compilation or runtime result.

## 2. Corrections confirmed by source inspection

### 2.1 Callback lifetime gate — source-level improvement; backend contract UNVERIFIED

In `wp0_harness_safety.hpp`, `CallbackDrain::Lease` increments/decrements an in-flight count under a mutex. `close_and_wait()` closes admission and waits for accepted leases to leave. The three callback-reachable state objects in `wp0_harness.cpp` — `g_log`, `g_failure_counts`, and `g_callback_drain` — are intentionally heap-allocated and never destroyed. The logger callback acquires a lease before touching logging/counter state; a callback arriving after the gate closes returns without touching those objects.

`close_logs()` unregisters with `llama_log_set(nullptr, nullptr)`, closes/drains the gate, then flushes and closes the log files.

This addresses the static-destruction/use-after-free concern in the harness-owned callback state. However, the pinned `llama_log_set()` implementation and its callback-dispatch/quiescence contract were not inspected because the local pinned llama.cpp submodule is uninitialized. The audit therefore does **not** establish whether unregistering is synchronous, whether backend dispatch can continue after unregister, or whether any backend-owned callback source remains active. Retain this as **UNVERIFIED** pending inspection of the exact pinned source in a separate clean checkout.

### 2.2 WP0 title/package metadata — transformation verified; platform acceptance UNVERIFIED

The source build script stages its generated title metadata from `$root/ps5/app/sce_sys/param.json` and invokes `stage-param`; it does not directly copy the T6 reference file. The Python helper transforms the selected source JSON and replaces these four fields:

- `titleId` → `PPSA99576`
- `conceptId` → `99576`
- `contentId` → `UP9000-PPSA99576_00-PS5LMWP0TEST0001`
- `localizedParameters[defaultLanguage].titleName` → `PS5LM WP0`

The helper accepts only the approved WP0 title ID and rejects production ID `PPSA99575` and all other IDs. The staged JSON validator checks the same identity fields and finalization calls that validator again.

The T6 reference file was compared with the current PS5LM production `ps5/app/sce_sys/param.json` fetched from `stateful/v0.13.0-restart`. Exactly the four identity fields above differ; all other JSON values match. This supports the conclusion that the four-field transformation is consistent with the supplied T6 WP0 reference, assuming the local source template matches the fetched project template. It also corrects an imprecise description in the Phase 2 report: the reference JSON supplies/records the approved values, while the actual build helper transforms the existing app template using hardcoded constants.

No PS5 SDK/package validation or console installation was run. PS5 platform acceptance of this content ID and metadata remains **UNVERIFIED**.

### 2.3 Strict CLI parsing — meaningful improvement, with residual gaps

The parser now rejects unknown/misspelled options and missing values, uses strict numeric conversions, checks several value ranges, and catches parsing exceptions before log/backend initialization. A top-level exception boundary and transaction exception handling are also present.

The parser does not validate all option semantics:
- `-ctk` and `-ctv` accept arbitrary strings; `parse_kv_type()` silently falls back to `GGML_TYPE_Q8_0` for an unknown cache type.
- The tier lists are required to be non-empty, but individual zero entries are not rejected by the parser.

These are **P2** configuration-validation gaps. The fixed default matrix remains unchanged, but malformed custom configuration can still be silently normalized or accepted.

### 2.4 Build provenance, tool checks, assets and locking — improvements confirmed

Source inspection confirms:
- `command_record()` records executable path/hash, return code, timeout and exception state; required host and SDK tool checks fail closed.
- The approved icon and selected splash SHA-256 values are pinned, with PNG/DDS header/dimension checks and source/staged verification.
- Per-build output directories are allocated uniquely.
- The build script wraps the shared-worktree build in a nonblocking lock, using POSIX `fcntl.flock` or Windows `msvcrt.locking`.
- The build log is finalized only after the build and `tee` pipeline exit.
- Device-loss checks were added after the sweep and lifecycle `llama_memory_clear()` calls.
- The default context/output/M4 values and 20-cycle default are unchanged.

The Windows lock-contention regression test is recorded as passing. The POSIX `flock` path was not executed. The wrapper uses `WP0_BUILD_LOCK_HELD=1` as its recursion marker; an externally pre-set marker can bypass the wrapper lock, so the script should consider a less caller-spoofable lock handoff or explicitly validate the invocation state.

## 3. Remaining source defects requiring correction

### P1-1 — OOM classification has a broad substring false positive

`classify_llama_log_line()` lowercases the log line and classifies any occurrence of the substring `oom` as an allocation failure. This will also match ordinary words such as `room`, `classroom`, or `zoom`. A benign log line can therefore increment the allocation-failure counter, cause the transaction to be marked unsafe, and suppress cleanup.

The current fixture tests a positive line containing `(oom)`, but does not test negative embedded-substring cases. Replace the broad substring rule with explicit phrases or token-boundary matching, and add negative regression cases such as `classroom initialized` and `zoom level`.

### P1-2 — Cleanup does not stop on newly observed allocation/graph failures

At transaction entry, `fail_before` snapshots allocation/graph counters, while device-loss checks use the earlier context snapshot. The initial cleanup decision uses allocation/graph deltas only since transaction entry.

After cleanup begins, the code checks only for device loss after `llama_memory_seq_rm`, synchronization and diagnostic queries. It does not re-check allocation-failure or graph-error counters after those operations before continuing to later backend calls. A new allocation/graph failure during cleanup can therefore be followed by more synchronization/probes; it may also leave `context_unusable` unset even though the final transaction record reports `zero_alloc_fail=false`.

Use a unified failure snapshot/baseline and re-check all fatal categories after every backend operation involved in cleanup. Stop further backend calls and mark the context unusable as soon as any prohibited failure appears. Add behavioral tests for each point in the cleanup sequence.

### P1-3 — `std::bad_alloc` is handled as an ordinary transaction exception

The transaction catch blocks currently catch `std::exception` and route it to `finalize_failure(..., true)`. `std::bad_alloc` is a `std::exception`; it therefore reaches the ordinary cleanup-allowed path unless construction of the diagnostic string itself throws. That path may call sequence removal, synchronization and probes even though the host-side failure is specifically an allocation failure and the transaction's state may be uncertain.

Catch `std::bad_alloc` explicitly before the generic `std::exception` handler and route it to a conservative context-unusable/no-backend-cleanup policy. Add a test that demonstrates this specific classification and decision.

### P1-4 — Host-tool version probes are not portable to common Ubuntu/WSL defaults

**File:** wp0_build_support.py, collect_build_inputs() (host-tool records around lines 647–659)

The host-tool inventory builds every command record with the same argv shape: [tool, "--version"]. The inventory includes both sh and awk.

On a common Ubuntu/WSL setup, /bin/sh is dash; its documented option synopsis does not include a GNU-style --version option. Ubuntu's mawk implementation documents -W version as its version query, and its default MAWK_LONG_OPTIONS behavior is to reject GNU-style long options unless explicitly configured otherwise. The current generic --version invocation therefore fails for these otherwise valid tool implementations. Since preflight treats each unsuccessful tool record as an error, the build can be blocked before patching even when sh and awk are installed and functional.

References: [Ubuntu dash manual](https://manpages.ubuntu.com/manpages/noble/man1/sh.1.html), [Ubuntu mawk manual](https://manpages.ubuntu.com/manpages/resolute/man1/mawk.1.html), [mawk long-option behavior](https://www.invisible-island.net/mawk/manpage/mawk.html).

This is an **environment-dependent static finding**, not a test of the owner's actual WSL distribution. Confirm the exact WSL implementations, then use tool-specific version arguments or portable execution probes such as sh -c 'exit 0' and awk 'BEGIN { exit 0 }'. Add regression tests that emulate dash/mawk-style rejection so the generic probe cannot reappear.

## 4. Test harness / testability issues

### P2-1 — C++ fixture assertions can disappear

The C++ fixture uses `assert()` for all checks. A build defining `NDEBUG` (for example, a Release CMake configuration) compiles those checks out, allowing the test executable to report success without checking its conditions. Use a test assertion mechanism that remains active in Release or explicitly ensure assertions stay enabled for this target.

### P2-2 — Callback-drain fixture has a scheduling race

The test sets `close_started=true` immediately before calling `close_and_wait()`, then sleeps 10 ms and checks that close has not returned. It does not first wait until the gate actually reports `is_accepting()==false`. The closer thread may be descheduled between setting the flag and entering `close_and_wait()`, so the test can pass without proving the closer reached the wait. Wait for the gate to close before asserting that close is blocked by the held lease; add a bounded timeout to prevent a hung fixture.

The fixture exercises the gate class, not the real logger callback or the pinned backend setter contract.

### P2-3 — CMake host fixture target is not a self-contained test path

The CMake file adds `wp0_harness_safety_test` under CTest, but the project also unconditionally declares the main WP0 executable and includes `../../third_party/llama.cpp/vendor/hash/sha256/sha256.c`. If the llama.cpp submodule is uninitialized, CMake generation can fail before the independent safety target can be built. The shell build script does not configure this harness CMake project or run CTest; it configures llama.cpp separately and manually compiles the PS5 harness.

Provide a genuinely standalone host-test configuration (or an option that excludes the PS5 executable) and link `Threads::Threads` for portable `std::thread` support. Then actually configure, compile and run CTest on a Linux/WSL host.

### P2-4 — Python build-lock test leaks captured pipes

The reported test transcript shows two `ResourceWarning` messages for unclosed stdout/stderr readers in `test_build_lock_blocks_concurrent_holder`. The test reports PASS, but should use `communicate()`, close the streams, or avoid unnecessary pipes.

## 5. Reported host test results and hard blockers

The uploaded `test_output.txt` reports:
- Python syntax compilation: PASS (exit 0).
- Python regression suite: PASS, 19 tests in 8.653 seconds.
- The test log contains two `ResourceWarning` messages for unclosed pipe readers; the suite still exits 0.
- Bash `bash -n`: BLOCKED by `Bash/E_ACCESSDENIED`.
- C++20 fixture compile/run: BLOCKED; no `g++`, `clang++`, `cl`, or `cmake` was available on the Windows host.
- Selected `pic1.dds`: MISSING in the current Windows WP0 checkout.
- Pinned llama.cpp submodule/logger contract and exact patch application: BLOCKED / UNVERIFIED; submodule is uninitialized and was not initialized during this audit.

No builds or tests were executed by this reviewer. No PS5 cross-build, manifest generation, install, launch, runtime test, APR activity test, or total GPU allocation stability test was performed. The 16-case matrix and 40 lifecycle cycles remain outstanding. The earlier Rev3.2 one-transaction result remains a historical single-case pass and does not validate T6.

## 6. Overall verdict

**T6 package integrity: PASS.** Seven SHA-256 values match Gemini's report, and the supplied seven-file T5-to-T6 patch reconstructs all seven T6 files exactly.

**Phase 2 source improvements: substantially confirmed.** The title identity transform, callback gate structure, strict unknown-option handling, build-tool preflight, pinned asset checks, build lock and unchanged matrix are present in source.

**WP0 build readiness: BLOCKED.** The three direct P1 failure-classification/cleanup defects above and the environment-dependent P1 shell/awk preflight compatibility finding should be resolved or tested against the actual WSL environment before build validation. The native C++ fixture also needs a self-contained, assertion-safe host test path, and Bash/POSIX-lock validation remains outstanding.

### Recommended next gate

1. Make targeted corrections for P1-1 through P1-3, and test/fix P1-4 against the actual Ubuntu/WSL shell and awk implementations.
2. Make the C++ safety fixture self-contained and robust against `NDEBUG` and scheduling races; fix the Python test pipe warnings.
3. Confirm the WP0 content ID and package metadata against the actual SDK/title registration conventions without inventing values.
4. Restore the exact approved `pic1.dds` in the isolated WP0 checkout.
5. Run Python tests, C++20 host fixture/CTest, Bash syntax validation and POSIX lock contention in Linux/WSL.
6. Inspect logger registration/unregistration and clean patch order against the exact pinned llama.cpp commit in a separate clean checkout—not the owner's existing submodule worktree.

Only after those gates pass should a separate owner approval be requested for the WP0 cross-build. Do not install or launch WP0, initialize or mutate the owner's existing llama.cpp worktree, or integrate anything into production Stateful as part of this audit.

## 7. Audit boundary

This was a read-only GitHub source audit. No files in either repository were changed by the review itself. No local checkout, branch, index, submodule, build output, model, or PS5 console was accessed or mutated. The documentation checkpoint update that records this report is a separate docs-only action in `LittleFoxStudios/PS5LM`.
