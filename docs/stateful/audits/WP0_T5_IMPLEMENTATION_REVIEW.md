# WP0 T5 Implementation Review Checkpoint

**Date:** 2026-12-29  
**Review status:** T5 source inspection complete; independent Gemini review requested; not build-ready  
**PS5LM documentation branch:** `stateful/v0.13.0-restart`  
**Parent checkpoint:** `91aae5bc501600e4c2bcfba3c989064f2bc94764`  
**WP0 root baseline reported by Codex:** `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`  
**Expected llama.cpp gitlink:** `d2bceda3de6d61429b885f4f012bc983c6dcfd50`

## 1. Scope and provenance

Codex reports that its T5 editing pass is complete and confined to:

`D:\CODEX\PS5LM-wp0\ps5\wp0_harness\`

The review package is in the separate scratch repository:

`https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/T5/wp0_harness`

It contains the harness, build script, build-support helper, safety header, Python regression tests, C++ safety fixture, patch files, README, and complete correction diff. This is a review package, not a published WP0 source branch or a commit to `LittleFoxStudios/PS5LM`.

Codex reports two existing files modified relative to T4 and four files added. It reports no edits to the production checkout `D:\CODEX\PS5LM`, no llama.cpp modifications, no Git staging/commit, and no PS5 installation or launch. ChatGPT inspected the uploaded T5 source files and the relevant base-commit `scripts/apply-patches.sh`; this inspection did not modify source.

## 2. Codex-reported changes and validation

T5 adds or improves:

- Per-build-ID output trees for CMake, objects, generated files, artifacts, title staging, logs, and manifests.
- Fail-closed validation of the llama.cpp Git worktree root, parent gitlink, pinned SHA, and recursive submodule state.
- Input inventories for harness files, scripts, patch sets, SDK/Vulkan trees, tools, libraries, and staged title assets.
- Staging and source-to-destination SHA-256 verification for `icon0.png` and `pic1.dds`.
- Final build-log hashing after the build and `tee` processes exit.
- Mutex-protected snapshots for allocation-failure, device-loss, and graph-error counters.
- A callback-drain lease mechanism, additional device-loss checks, seq1 cleanup guards, batch/sampler allocation checks, and RAII guards.
- One-shot result/tuple reporting while retaining the default 16 parameter combinations plus 40 lifecycle cycles.

Codex reports 16 Python regression tests passed, Python AST parsing passed, and a C++ delimiter-balance check passed. It did **not** run C++ compilation, the C++ fixture, ASan/UBSan/TSan, Bash syntax checking, clean pinned-submodule patch application, a PS5 cross-build, or a PS5 runtime test. No real final build manifest was produced.

The current Windows WP0 checkout reportedly has an uninitialized llama.cpp submodule, no `.deps` directory, and no selected `third_party/ps5-homebrew-ui/sce_sys/pic1.dds`. The icon source is present. T5 preflight produced an invalid pre-build manifest and stopped before patch application. This is the expected fail-closed outcome, not a build failure after compilation.

## 3. ChatGPT source-review findings

### Improvements confirmed by source inspection

**FACT — failure counters are synchronized.** Logger callbacks record through `FailureCounters::record()`, and transaction code reads through the mutex-protected `snapshot()` method. This addresses T4's plain-counter data race.

**FACT — llama.cpp identity checks are materially stronger.** `validate_llama_identity()` verifies that Git's reported top-level directory is the expected submodule path, compares its HEAD to the parent gitlink and pinned SHA, and checks that Git status can be read. The parent repository can no longer be mistaken for the llama.cpp worktree in the manifest.

**FACT — build outputs are build-ID scoped.** CMake cache and output artifacts are placed under `build/wp0-ps5-r32/<build_id>/`. This protects prior outputs from later builds reusing the same fixed paths. However, patch application still modifies the shared `third_party/llama.cpp` worktree; builds must remain serial unless source-tree isolation is added.

**FACT — asset staging and final log hashing are implemented.** T5 copies the selected icon and splash, checks staged hashes against the declared source hashes, and invokes finalization after the build/tee pipeline exits.

**FACT — lifecycle seq0-prefill failure now invalidates the context.** The lifecycle failure path sets `context_unusable` and prevents continuing with that context.

**FACT — allocation guards are added.** The harness checks batch storage and sampler allocations before use.

### Remaining blockers

**P0 — callback lifetime/quiescence is not fully established.** T5 unregisters through `llama_log_set(nullptr, nullptr)` and then calls `CallbackDrain::close_and_wait()`. The drain waits for callbacks that have acquired a lease, but the supplied fixture covers only a callback already inside the lease. It does not test a callback dispatched before unregistration but delayed before `CallbackDrain::enter()`. The drain and logger state also have static storage duration. Establish the exact pinned llama.cpp logger-setter contract and backend shutdown ordering; add a delayed-entry regression test and lifetime-safe drain/logger state if the API does not guarantee quiescence.

**P0 — CLI parsing is not fail-closed.** `parse_args()` still has no final unknown-argument error branch. Unknown or misspelled flags can be silently ignored, so a typo in `--wp0-single-tx` can leave the default matrix enabled. Numeric conversions still use `stoi`, `stoul`, `stoull`, and `stof` without controlled handling of missing/malformed values. Reject unknown/malformed arguments before backend/model initialization and add a controlled exception boundary.

**P1 — device-loss matching remains case-sensitive.** `wp0_llama_log_cb()` still searches spellings such as `ErrorDeviceLost`, `device lost`, and `DEVICE_LOST`. Normalize the message before classification and test mixed-case/underscore variants.

**P1 — OOM/graph-error cleanup policy remains unspecified.** `finalize_failure()` blocks cleanup after detected device loss, but can still attempt sequence removal, synchronization, and state/Kpool probes after allocation or graph errors when no device-loss string was recorded. Specify which failures permit cleanup and which invalidate the context immediately. Absence of a device-loss log does not prove backend health.

**P1 — title identity and asset identity are not fully pinned.** The build script still rewrites `param.json` with `sed`; it does not parse/validate JSON or verify `titleId` and `contentId` consistency. `WP0_TITLE_ID` is not visibly constrained to `PPSA[0-9]{5}`. Asset staging verifies equality with whichever source files are present, but preflight does not pin the previously owner-approved hashes or validate file format/signature/dimensions.

Previously owner-approved asset hashes:
- `icon0.png`: `5c9d1d8bd19b8c1aaf7223133e6a1e119f4a3918bd1250db81d44b48b700c14f6`
- `pic1.dds`: `3c3ad6e69c1689a61aeff3833dedd7395bed229710a06d0220e1c5b892535850`

**P1 — tool-version command failures are not all rejected.** `command_record()` can represent a non-zero `--version` result or invocation exception as text. Preflight checks tool presence/hash but does not reliably reject failed version invocations. Treat command failures/timeouts as preflight errors.

**P2 — the C++ safety fixture is not wired into the supplied CMake test configuration.** `CMakeLists.txt` defines the WP0 harness target but does not add a target/test for `tests/wp0_harness_safety_test.cpp`. The Python tests include static source-contract checks. Add a host compile/run path and exercise the C++ fixture, with sanitizers where available.

**P2 — exception handling remains incomplete.** Numeric parsing can throw before logs are initialized, and the supplied T5 source does not establish a complete exception boundary covering transaction cleanup and log finalization.

### Patch overlap correction

The two WP0 probe patches contain overlapping additions. The pinned base repository's `scripts/apply-patches.sh` first checks whether each patch reverses cleanly and can skip an already-applied patch. Therefore the overlap is **not confirmed to be a clean-build blocker**. No clean pinned-checkout patch-order test has been run, so this item remains **UNVERIFIED**, not resolved.

## 4. Current decision

**T5 is a meaningful source improvement, but it is not build-ready and must not be installed or launched.**

The first Rev3.2 smoke transaction remains a valid historical pass for its 65,536-context / 8,192-output / 1,024-token-M4 case. T5 has not been compiled or run, so it does not supersede that runtime result or establish the full feasibility objective.

The 16 parameter combinations and 40 lifecycle cycles remain outstanding. Total GPU allocation stability and APR hardware activity remain unverified. Production Stateful integration remains unauthorized.

## 5. Next action — Gemini independent review

Codex has completed this editing pass. The next agent task is an **independent read-only adversarial review** of the T5 package using the local T5 folder and the findings above as starting questions. Gemini should:

1. Independently confirm or reject each remaining finding against the actual T5 files, with file/line evidence.
2. Check callback API semantics and lifetime assumptions against the pinned source/header if available locally; mark unavailable source as UNVERIFIED.
3. Inspect one-shot control flow, all early failure paths, exception safety, device-loss handling, and OOM/graph-error cleanup.
4. Check `param.json`, title-ID handling, pinned asset identity, tool return codes, manifest claims, and shared-submodule mutation.
5. Determine whether the C++ fixture can be compiled/run independently of the PS5 SDK, and specify exact commands and missing test wiring.
6. Search for additional defects not listed here.

Gemini must make no file modifications, builds, deployments, or launches during this review and must not claim to have verified GitHub branch state. Report FACT / INFERENCE / PROPOSAL / UNVERIFIED, exact file/line, consequence, correction, and regression test.

After the independent report, ChatGPT and the owner will reconcile findings and authorize only necessary targeted edits. The production checkout, production title `PPSA99575`, llama.cpp submodule, model assets, and PS5 installation remain protected.

## 6. Evidence links

- T5 review package: https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/T5/wp0_harness
- T5 harness: https://github.com/LittleFoxStudios/GPT/blob/main/SCRATCH/T5/wp0_harness/wp0_harness.cpp
- T5 build script: https://github.com/LittleFoxStudios/GPT/blob/main/SCRATCH/T5/wp0_harness/build-wp0-ps5.sh
- T5 build helper: https://github.com/LittleFoxStudios/GPT/blob/main/SCRATCH/T5/wp0_harness/wp0_build_support.py
- T5 safety header: https://github.com/LittleFoxStudios/GPT/blob/main/SCRATCH/T5/wp0_harness/wp0_harness_safety.hpp
- T5 regression tests: https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/T5/wp0_harness/tests
