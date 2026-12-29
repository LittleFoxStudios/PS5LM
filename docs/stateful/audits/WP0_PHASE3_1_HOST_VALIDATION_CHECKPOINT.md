# WP0 Phase 3.1 — Isolated Linux Host Validation Checkpoint

**Date:** 2026-12-29  
**Scope:** Owner-reported Phase 2.1.1–2.1.3 corrections followed by isolated host-only validation.  
**Review boundary:** No PS5 cross-build, install, launch, or production integration. This checkpoint records the supplied validation report and ChatGPT's review; it is not a direct inspection of the owner's local filesystem.

## 1. Outcome

**Phase 3.1 host-validation gate: PASS (scoped).**  
**Overall WP0 feasibility/build gate: OPEN / NOT PASSED.** WP0 remains stopped.

The owner supplied a Phase 3.1 report stating that validation was run against byte-for-byte SHA-256-verified copies of the current local WP0 harness files in an isolated Linux sandbox VM. The Windows host's WSL attempt failed with `Wsl/E_ACCESSDENIED`; Git Bash failed to initialize MSYS shared memory (`0xC0000022`). The isolated Linux VM was therefore used for C++ and Bash checks. The Python regression suite was run in the Windows WP0 working directory.

## 2. Phase 2.1.1–2.1.3 corrections represented in the supplied diffs

The user supplied the staged diffs and implementation reports in this conversation. The reported corrections cover:

- OOM matching now uses token boundaries rather than unrestricted `oom` substring matching, with negative cases such as `classroom`, `room`, and `zoom`.
- Cleanup now derives device-loss, allocation-failure and graph-error flags from one counter snapshot and checks all three categories after each cleanup backend operation, stopping and marking the context unusable on an unsafe failure.
- `std::bad_alloc` has a specific catch path that avoids ordinary backend cleanup, sets `zero_alloc_fail=false`, marks the context unusable, and uses static failure metadata and a dedicated emergency JSONL record path.
- The emergency logger's six variadic arguments were supplied to match the six format specifiers. Its literal-only JSON segment uses `fputs`.
- Control-character escaping now emits lowercase hexadecimal manually through a static lookup table and `fputc`, avoiding a variadic `%x` argument-type mismatch.

These source changes were reviewed from the supplied diffs and excerpts. **The full T7 source package has not yet been published or independently re-fetched**, so the reported hashes and exact package integrity remain owner-reported rather than independently recomputed in this checkpoint.

## 3. Host validation results reported by the owner

### 3.1 C++ safety fixture — PASS

Reported environment: `g++ (Debian 12.2.0-14+deb12u1) 12.2.0`.

The fixture `tests/wp0_harness_safety_test.cpp` was compiled and executed with:

```bash
g++ -std=c++20 -Wall -Wextra -Wformat=2 -Werror=format -pthread tests/wp0_harness_safety_test.cpp -o wp0_harness_safety_test
./wp0_harness_safety_test
```

Reported results: build exit 0, run exit 0, no compiler warnings/errors, assertions enabled (`NDEBUG` not defined). The staged SHA-256 values for `wp0_harness_safety.hpp` and the C++ fixture reportedly matched the local WP0 source files exactly.

### 3.2 Emergency JSON escaping helper — PASS

A temporary host test reportedly compiled the exact `fprint_json_escaped()` function extracted from `wp0_harness.cpp` using the same warning flags. It exercised:

- Control characters `0x01` through `0x1F`, including named JSON escapes and lowercase `\\u00xx` output.
- Quotes, backslashes, tabs, newlines, carriage returns, backspace and form feed.
- Printable ASCII.
- Null `FILE *` and null string-pointer handling.

Reported build and execution exit codes were both 0. The temporary test directory `/tmp/wp0_phase31` was reportedly deleted.

### 3.3 Bash syntax — PASS

Reported Bash version: GNU Bash 5.2.15.  
Command: `bash -n build-wp0-ps5.sh`  
Reported exit code: 0. The build script was not executed.

### 3.4 Python regression suite — PASS

Reported Python version: 3.12. The owner ran `py_compile` followed by `python -m unittest tests.test_wp0_review -v` from the WP0 harness directory.

Reported result: **21 tests passed in 8.500 seconds**, exit code 0. The supplied verbose output lists all 21 tests as `ok`.

The report's warnings section mentions two ResourceWarnings for unclosed subprocess pipes, but the pasted verbose transcript does not display those warnings. Treat the warning count as **reported but not corroborated by the supplied output**; it is a test-harness hygiene item, not a Phase 3.1 failure.

## 4. Reported source hashes

The owner supplied the following SHA-256 values for the seven harness files:

| File | Reported SHA-256 | Status |
|---|---|---|
| `wp0_harness_safety.hpp` | `611C15F58760A28A5544F4275F8EFF710E50E0446740C4B3714E7E1A66F76213` | Reported modified |
| `wp0_harness.cpp` | `87BFA89ED052D4966BBE3F42C5A508B38B3B9709363C87D5FF216BA14756FE64` | Reported modified |
| `tests/wp0_harness_safety_test.cpp` | `CEC57DB113574488BA68B2825DFAA8A5C46114E6A343317133C8475A114527F1` | Reported modified |
| `tests/test_wp0_review.py` | `9FAFF6F6E75AD9E8672D19F4A8B4552864702AB53DBF8DBE4F8564CBA7D7A986` | Reported modified |
| `wp0_build_support.py` | `D7ACA9EF9A90B6E26C50331B105DF6AC007DF72C8DAE49801D4F64E02EAE4DA6` | Reported unchanged |
| `build-wp0-ps5.sh` | `C16805959A25ACB44AE986F5D6996E12F2E6A15E0CF568341251365A8448A798` | Reported unchanged |
| `CMakeLists.txt` | `4512457310FCDD5D3487CFDD721BB257BF6038B48D506C6B13D531A56742FF6D` | Reported unchanged |

The production parameter template hash was reported unchanged at `8DDA6B81608F752859A59FF89216DBDB305ACA0DACCF4F1ED7645EC211D2D4AB`.

These hashes are transcribed from the owner-supplied report. They have **not** been independently recomputed from a published T7 package or the local working tree.

## 5. Scope boundaries and remaining unknowns

The owner reports that the repository status remained only `?? ps5/wp0_harness/`, and that production files, the llama.cpp submodule, patches, build scripts, CMake, Git history/index and PS5 console were untouched. ChatGPT did not inspect the local Windows filesystem; these non-modification statements remain owner-reported.

Phase 3.1 did **not** compile or link the complete `wp0_harness.cpp` executable against the pinned llama.cpp revision or PS5 SDK. It did not validate the PS5 target ABI, SDK link, package acceptance, runtime logger registration behaviour, or the full build manifest.

The following remain open:

- Independent publication and verification of the complete T7 source snapshot and the complete T6-to-T7 diff.
- The exact pinned llama.cpp `llama_log_set()` callback-dispatch/unregistration contract.
- Clean-checkout application/reverse-check of the approved probe patches against pinned llama.cpp commit `d2bceda3de6d61429b885f4f012bc983c6dcfd50`.
- The earlier environment-dependent concern about generic `sh --version` and `awk --version` preflight probes. Phase 3.1 ran Bash syntax validation, but did not report execution of `collect_build_inputs()` on the Linux VM; the Python suite ran on Windows. This portability concern is therefore **UNVERIFIED**, not closed.
- Exact approved `pic1.dds` availability and source/staged hash parity in the current WP0 build checkout.
- CMake standalone host-test configuration and Release/`NDEBUG` assertion safety remain P2 concerns; Phase 3.1 used a direct compiler command with assertions enabled.
- Full WP0 executable build, PS5 cross-build, package/install/launch, the 16-case matrix, 40 lifecycle cycles, total GPU allocation stability, and APR hardware activity remain unverified.
- Production Stateful integration remains unauthorized.

## 6. Next phase — Phase 3.2 integration-readiness audit (read-only first)

The next phase is **not** a PS5 cross-build. Begin with a read-only audit and provenance closeout:

1. Publish a complete T7 snapshot containing all seven harness files, the full T6-to-T7 unified diff, the Phase 2.1.1–2.1.3 change history, all seven SHA-256 hashes, and the Phase 3.1 validation transcript. ChatGPT independently verifies the contents, hashes, and diff reconstruction.
2. In a separate clean checkout, inspect the exact pinned llama.cpp logger setter/dispatch implementation and verify the approved patch application order against the exact pinned commit. Do not initialize, reset, overwrite, or mutate the owner's existing llama.cpp worktree.
3. Exercise the actual Linux preflight/tool inventory path, specifically the `sh` and `awk` version probes, on the intended Linux/WSL environment. If the portability defect reproduces, propose a bounded fix and tests; do not silently assume Bash syntax validation closed it.
4. Verify the selected `pic1.dds` exists in the intended WP0 checkout and matches the approved SHA-256 and DDS header.
5. Review the remaining P2 test-harness weaknesses and decide which are required before a full harness build, without broad unrelated refactoring.

**Stop after the read-only findings and any separately approved bounded correction.** A PS5 cross-build requires a separate explicit owner approval after the provenance, pinned-source and build-input gates pass. Installation, launch and production integration each remain separate approval gates.

## 7. Overall verdict

**Phase 3.1 host validation: PASS (scoped, owner-reported execution with reported staged hash parity).**  
**Source-package integrity: PENDING independent T7 verification.**  
**Full WP0 build readiness: BLOCKED / NOT ESTABLISHED.**  
**WP0 status: STOPPED.**
