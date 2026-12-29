# WP0 Phase 3.5A — WSL Toolchain Discovery & Pre-Build Blockers Checkpoint

**Date:** 2026-12-29  
**Repository:** `LittleFoxStudios/PS5LM`  
**Documentation branch:** `stateful/v0.13.0-restart`  
**Branch head at review start:** `1c0c701c8cfa7544c6a0de944fead2dc3c327234`  
**Frozen WP0 root baseline:** `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`  
**Pinned llama.cpp:** `d2bceda3de6d61429b885f4f012bc983c6dcfd50`  
**WP0 title:** `PPSA99576`; production title remains `PPSA99575`.

## 1. Outcome

**Phase 3.5A initial WSL inventory: CAPTURED; readiness review remains OPEN.**  
**WSL host tools, dependency source trees and key compiled artifacts: REPORTED PRESENT.**  
**Approved harness in WSL: STALE / BUILD BLOCKER.**  
**Mesa patch 0010 in compiled RADV archive: UNVERIFIED.**  
**WSL llama.cpp patch identity/provenance: UNVERIFIED.**  
**WP0 cross-build: NOT AUTHORIZED. WP0 remains STOPPED.**

The new evidence materially improves the environment picture: Ubuntu 24.04.5 LTS under WSL2 appears to contain the required host build tools, PS5 Vulkan/Mesa/PayloadSDK source trees, Vulkan headers and the main prebuilt PS5 artifacts. This corrects the earlier Windows-only view, but it does not establish that the WSL checkout is safe to build. Its `ps5/wp0_harness/` is an older pre-T8.2 harness, the already-patched llama.cpp contents have not been proven identical to the approved patch replay, and the compiled RADV archive has not yet been verified to contain the behaviour added by Mesa patch 0010.

## 2. Evidence provenance and limits

- **T10 — independently reviewed published evidence:** [LittleFoxStudios/GPT — SCRATCH/T10](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/T10). T10 is a read-only Windows-sandbox snapshot. Its original verdict remains correct for that inspected Windows sandbox: the required PS5 dependency paths and host tools were absent there, and WSL could not be inspected from that sandbox. The earlier independent review recomputed all nine payload-file SHA-256 values against T10's manifest and obtained 9/9 matches.
- **T10.1 — Gemini-reported local evidence package:** `D:\CODEX\SCRATCH\T10_1\`. Gemini reports five evidence payload files plus `SHA256SUMS.txt`, with `T10_1_VERIFY_OK=5 FAIL=0`. The five reported payload digests are listed below. The T10.1 package has not yet been published to GitHub or supplied as files in this review, so ChatGPT has not independently fetched its contents or recomputed those five hashes. Treat its local observations and manifest result as **REPORTED BY GEMINI**, not independently verified facts.
- **Raw local audit inputs:** `D:\CODEX\SCRATCH\wsl_audit.txt` and `D:\CODEX\SCRATCH\wsl_artifact_audit.txt` were read by Gemini in the user's Windows environment. ChatGPT cannot directly inspect the user's WSL filesystem from this session.
- **Change boundary reported by Gemini:** T10, both checkouts and WSL `ps5/wp0_harness/` were left untouched while T10.1 was prepared. No cross-build, CMake configure, patch-helper execution, dependency installation, title installation or console launch was reported.

### T10.1 payload hashes reported by Gemini

| File | Reported SHA-256 |
|---|---|
| `README.md` | `A4B643760A1369FB0C804BB4E8149A3FDE7A8F9599623D5F06DDE80F6DA25CA8` |
| `T10_1_WSL_TOOLCHAIN_READINESS.md` | `F74195CC56F51A25A96B08C9C488FB57A6ABA8328F83E70F288F77DE0849DB2A` |
| `T10_1_STALE_HARNESS_FINDING.md` | `F63A06D8C74206635474B0625F3AF073F13BEC7AA04849C3CDD824805191868F` |
| `T10_1_PATCH_STATE_AND_RADV_VERIFICATION.md` | `E1C262D4099C6A2E0E9DA514D121BA46520FD691089A37121F8DC8A351C0A75A` |
| `VALIDATION_RESULTS.txt` | `8E7F569D581B9FFC9D82C18FE39ED551379FA690F93B0B27436A801817AE4754` |

The `SHA256SUMS.txt` file is not self-hashed. These values are transcribed from Gemini's report and are not a substitute for independent verification of the T10.1 package.

## 3. WSL environment and dependency inventory

Gemini reports that the read-only audit was captured at `2026-12-29T04:54:05+00:00` in:

- Ubuntu 24.04.5 LTS, WSL2
- Kernel: `5.15.167.4-microsoft-standard-WSL2 x86_64`
- WP0 root: `/home/josh/src/PS5LM-wp0`

### Host tools reported present

| Tool | Reported version |
|---|---|
| Python | `3.12.3` |
| CMake | `3.28.3` |
| Ninja | `1.11.1` |
| glslc / shaderc | `2023.8-1build1` |
| Clang / Clang++ | `18.1.3` |
| Git | `2.43.0` |
| GNU Make | `4.3` |
| GNU patch | `2.7.6` |

Gemini also reports the required shell and utility set present: `bash`, `sh`, `env`, `tee`, `grep`, `awk`, `sort`, `find`, `tar`, `sed`, `cp`, `chmod`, and `sha256sum`. This inventory is promising and appears to cover the host tools identified in the T8.2 WP0 build-support preflight; exact executable resolution and preflight execution have not been performed as part of this read-only audit.

### Dependency source trees reported present

| Path | Reported inventory |
|---|---:|
| `.deps/src/PS5_Vulkan` | 621 entries |
| `.deps/src/PS5_Mesa` | 327 entries |
| `.deps/src/PS5_PayloadSDK` | 224 entries |
| `.deps/ps5-vk-headers/include` | 51 entries |
| `.deps/ps5-vk-headers/cmake` | 2 entries |

The earlier explicit `ABSENT` results were false negatives: the first audit checked `.deps/<name>` while the actual source checkouts are under `.deps/src/<name>`. The corrected paths above are the relevant ones.

### Compiled artifacts reported present

| Artifact | Path relative to WP0 root | Reported size / timestamp |
|---|---|---|
| RADV archive | `.deps/src/PS5_Vulkan/.deps/native/radv-release/lib/libvulkan_radeon.ps5.a` | 273,709,938 bytes; Dec 27 23:39 |
| `prospero-lld` | `.deps/src/PS5_Vulkan/.deps/native/ps5-payload-sdk/bin/prospero-lld` | 2,016 bytes |
| `ps5-native-tool` | `.deps/src/PS5_Vulkan/build/host/ps5-native-tool` | 212,816 bytes; Dec 27 23:31 |
| `libc.prx` | `.deps/src/PS5_Vulkan/runtime/libc.prx` | Present; exact size/timestamp not captured in the supplied summary |

The SDK tool suite reportedly also contains `clang`, `clang++`, `ld.lld`, `llvm-ar`, `llvm-nm`, `llvm-objcopy`, `llvm-ranlib`, `llvm-strip` and the `prospero-*` tools. Presence and file size do not prove ABI compatibility, correct provenance, or that every required target library is available. The SDK fork's exact revision and all required link inputs still need a read-only check.

## 4. Critical WSL harness mismatch

The WSL checkout is reported at branch `wp0/sequence-clone-harness`, root commit `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`. Its current `ps5/wp0_harness/` is an older pre-T8.2 harness, not the approved harness package.

| File | WSL copy | Approved T8.2 |
|---|---:|---:|
| `wp0_harness.cpp` | 69,188 bytes | 101,572 bytes |
| `build-wp0-ps5.sh` | 13,118 bytes | 16,330 bytes |
| `CMakeLists.txt` | 1,433 bytes | 2,124 bytes |
| `wp0_harness_safety.hpp` | Missing | 13,840 bytes |
| `wp0_build_support.py` | Missing | 57,051 bytes |
| `tests/test_wp0_review.py` | Missing | Present |
| `tests/wp0_harness_safety_test.cpp` | Missing | Present |

The WSL copy also contains `wp0_probe.h` and `WP0_README.md`, which are not in the approved T8.2 inventory. The approved T8.2 package had previously passed independent package/hash review (31/31 entries in the relevant manifest).

**Build blocker:** invoking the current WSL `ps5/wp0_harness/build-wp0-ps5.sh` would build the old, unhardened harness. Do not run it. Do not merge individual files into the stale directory. Any future restoration must preserve a backup of the old directory, stage the exact approved T8.2 contents, remove/segregate stale-only files only under an explicitly approved bounded procedure, and verify the resulting destination against the approved T8.2 manifest.

## 5. llama.cpp patch-state and Mesa patch 0010

### WSL llama.cpp

Gemini reports the WSL submodule at the expected pinned commit `d2bceda3de6d61429b885f4f012bc983c6dcfd50`, with 83 modified tracked files, 7 untracked files, 19,729 insertions and 1,001 deletions. Those counts match T9's isolated disposable-copy replay (63 patches applied; 83 files changed, 19,729 insertions and 1,001 deletions).

**Limit:** matching aggregate counts do not prove the same patch contents were applied. The exact diff, untracked-file inventory/content, patch stamp or manifest, and provenance of the WSL result remain **UNVERIFIED**. Do not execute `scripts/apply-patches.sh` or the build script until the current tree and helper's behaviour against it have been inspected. T9's manual replay did not execute the patch helper itself.

### Mesa patch 0010 and RADV archive

Gemini reports direct source inspection of `patches/mesa/0010-radv-ps5-the-submission-statistics-line-only-when-as.patch`. It changes `radv_ps5_cs.c` with eight insertions so `radv_ps5_note_submission` is gated by `debug_get_bool_option("RADV_PS5_SUBMIT_STATS", false)`.

- **Source patch:** reported inspected; change description recorded above.
- **Compiled archive inclusion:** **UNVERIFIED**. No archive-member/symbol/string check was executed, and RADV was not rebuilt.
- A simple `grep -aq RADV_PS5_SUBMIT_STATS <archive>` is only a preliminary string-presence check, not conclusive proof of correct object inclusion or executable behaviour.

Next read-only verification should inspect archive members and the relevant compiled object/symbol or string evidence using the SDK's `llvm-ar`, `llvm-nm` and/or `llvm-objdump`, with the result tied to the exact archive path and hash. Do not rebuild RADV for this check.

## 6. Git alignment and preserved project scope

At review start, GitHub reported `stateful/v0.13.0-restart` at `1c0c701c8cfa7544c6a0de944fead2dc3c327234`. A fresh comparison against frozen WP0 parent `03eaf691...` returned **49 commits ahead, 0 behind, 24 changed paths**; every changed path is under `docs/stateful/`. No runtime source, build script or submodule gitlink is part of that comparison.

Keep the local WP0 baseline frozen at `03eaf691...` and llama.cpp pinned at `d2bceda3...`. Do not pull, merge or rebase the documentation branch into WP0. The WSL checkout's reported root and submodule state are local observations, not GitHub-published branch state.

Architecture scope remains unchanged: WP0 tests only RAM-resident sequence cloning (`seq0` → clone `seq1` → append temporary M4 → generate on `seq1` → remove `seq1` → prove `seq0` unchanged). No SSD/disk-backed sequence snapshots. Konvo remains canonical owner of story/chat state; PS5LM remains inference/runtime only.

## 7. Current verdict and next gates

**Current verdict:** the WSL environment has the necessary-looking host tools, dependency source trees and key prebuilt artifacts, according to Gemini's read-only report. It is **not yet approved for cross-build**. The stale harness is a definite blocker; the RADV patch-0010 binary check, exact SDK-fork readiness, and WSL llama.cpp patch identity/provenance remain open.

Recommended order:

1. **Read-only closure checks:** verify the RADV archive contains the expected Mesa 0010 change at object/symbol level; record the exact archive SHA-256; inspect the SDK fork revision and required target link inputs; record exact WSL llama.cpp diff/untracked-file hashes and patch stamp/manifest; and determine whether the build helper would reapply, skip or reset/clean the already-patched tree. No patch helper execution.
2. **Separate harness-restoration approval:** only after the read-only evidence is reviewed, preserve the stale WSL harness as a backup and replace it with the exact approved T8.2 package. Verify every destination file against the approved manifest and reconcile stale-only files. This is a filesystem mutation and is not authorized by this checkpoint.
3. **Separate cross-build approval:** only after the harness and all dependencies pass their gates may the owner separately authorize the WP0 PS5 cross-build. CMake configure/build, patch application, packaging, install, console launch, the 16-case matrix, 40 lifecycle cycles and production Stateful integration remain distinct gates.

Until then: no CMake configure, no patch application, no build, no install, no launch, and no production integration. WP0 remains STOPPED.