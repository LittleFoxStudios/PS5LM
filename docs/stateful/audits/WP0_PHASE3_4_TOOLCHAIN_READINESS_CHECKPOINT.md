# WP0 Phase 3.4 — Read-Only Toolchain Readiness Checkpoint

**Date:** 2026-12-29  
**Repository:** `LittleFoxStudios/PS5LM`  
**Documentation branch:** `stateful/v0.13.0-restart`  
**Frozen WP0 root baseline:** `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`  
**Pinned llama.cpp:** `d2bceda3de6d61429b885f4f012bc983c6dcfd50`  
**WP0 title:** `PPSA99576`; production title remains `PPSA99575`.

## 1. Outcome

**Phase 3.4 read-only audit: COMPLETE.**  
**T10 package integrity: PASS (9/9 SHA-256 entries).**  
**WP0 PS5 cross-build readiness from the Windows sandbox: NOT READY.**  
**WP0 remains STOPPED. No PS5 cross-build, install, launch, full matrix, or production Stateful integration is authorized by this checkpoint.**

The T10 evidence package is published at [LittleFoxStudios/GPT — SCRATCH/T10](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/T10). ChatGPT independently fetched all nine payload files and recomputed their SHA-256 digests against `SHA256SUMS.txt`; all nine match. The checksum file itself is excluded from its own manifest by design.

The local Windows and WSL observations below are reported by Gemini from the user's environment. ChatGPT independently checked the published GitHub state and source requirements, but cannot directly inspect `D:\CODEX\` or the user's WSL filesystem. Do not upgrade those local observations into a claim about every available Linux machine.

## 2. Git alignment and preserved baseline

### GitHub references independently checked

| Item | Reference |
|---|---|
| `PS5LM/main` | `828786fc645cec64e3fdb2673b673b740384520a` — v0.13.0 release merge |
| Pre-checkpoint `stateful/v0.13.0-restart` tip | `a37b59c6dbfc4969138903145912a95857a391c5` |
| Intermediate branch head after initial checkpoint publication | `42cbe3aa0d2436560edccf33939b9544496b97a4` |
| Last branch head read back before final text reconciliation | `8d4e8f36ee89d9210c95e603d3959d7c6f2a031c` |
| WP0 frozen parent | `03eaf691c1012f8d4d99e8107eeef0db5ae8151e` |
| llama.cpp gitlink | `d2bceda3de6d61429b885f4f012bc983c6dcfd50` |

At the start of the Phase 3.4 review, the Stateful documentation branch was at `a37b59c6...`: **40 commits ahead, 0 behind**, with 23 changed paths, all under `docs/stateful/`. The initial checkpoint publication produced intermediate head `42cbe3aa...`, 43 commits ahead with 24 changed paths. Three subsequent documentation-only reconciliation commits advanced the branch to `8d4e8f36...`; the pre-final-text-reconciliation comparison was **46 commits ahead, 0 behind**, with 24 changed paths, all under `docs/stateful/`. The final reconciliation edits recorded in this checkpoint also touch only documentation paths. No runtime source, build script, or submodule gitlink changes appear in these comparisons. This is expected documentation drift, not a reason to update the WP0 code baseline.

Keep the WP0 worktree frozen at `03eaf691...`. Do not merge, rebase, or pull the newer documentation branch into WP0. The local WP0 branch remains unpublished and its harness remains local/untracked.

### Local checkout snapshot reported in T10

Gemini reports the following read-only observations:

- `D:\CODEX\PS5LM-wp0` is a linked worktree on `wp0/sequence-clone-harness`, at `03eaf691...`, with no tracked changes and only untracked `ps5/wp0_harness/`.
- Phase 3.3B is now reported **COMPLETE**: the WP0 `third_party/llama.cpp` submodule is populated, detached, clean and at exact gitlink `d2bceda3...`; standard worktree submodule metadata is used and the `ps5lm-patches` stamp is absent. It is reported unpatched.
- The `third_party/ps5-homebrew-ui` directory contains the required `sce_sys/pic1.dds` asset; its full UI implementation is not required by the headless WP0 build. `third_party/ftpsrv` is empty and is not a WP0 build dependency.
- The production checkout `D:\CODEX\PS5LM` is reported clean at `03eaf691...`, with its llama.cpp submodule clean at the same pinned SHA.

These local checkout facts are Gemini-reported, not directly verified by ChatGPT against the user's filesystem. T9's earlier dependency-initialization report recorded the operation as blocked inside the Windows sandbox; T10's later checkout snapshot supersedes that earlier status and reports the actual WP0 submodule initialized outside the blocked session.

## 3. T9 prerequisite evidence carried forward

The T9 evidence package records an isolated replay against a disposable copy beginning at exact pinned llama.cpp commit `d2bceda3...`:

- 62 prerequisite patches plus the canonical WP0 probe patch: **63/63 applied**.
- **0 skipped**, **0 SHA-256 mismatches**, and no reported patch failure.
- Disposable-copy diff summary: 83 files changed, 19,729 insertions and 1,001 deletions.
- The overlapping `wp0-probe-hooks-r32.patch` was excluded from application; its reverse-check passed after the canonical patch.

Important limit: T9 did **not** execute `scripts/apply-patches.sh` directly. It manually rehearsed the patch algorithm in a disposable copy. It therefore does not validate the helper's Bash runtime/path behaviour, nor does it constitute a PS5 cross-build.

## 4. WP0 build-input cross-check

ChatGPT compared T10's dependency description against the published T8.2 WP0 harness source snapshot and the frozen PS5LM parent tree.

### Required PS5 dependencies

The harness script resolves these paths by default (environment overrides are optional where shown):

- PS5_Vulkan root: `$root/.deps/src/PS5_Vulkan` unless `PS5_VULKAN_ROOT` overrides it.
- Payload SDK: `$vk/.deps/native/ps5-payload-sdk`; the script exports `PS5_PAYLOAD_SDK` after resolving the path.
- SDK source fork: `$vk/../PS5_PayloadSDK` unless `PS5_PAYLOAD_SDK_FORK` overrides it.
- RADV archive: `$vk/.deps/native/radv-release/lib/libvulkan_radeon.ps5.a`.
- PS5 Vulkan headers/CMake package: `$root/.deps/ps5-vk-headers/{include,cmake}`.
- Supporting PS5_Vulkan inputs include `build/host/ps5-native-tool`, `runtime/libc.prx`, `tooling/native`, `tools/radv-link.sh`, the Prospero clang wrapper and SDK linker/binutils.
- The RADV archive is explicitly checked for `RADV_PS5_SUBMIT_STATS`, supplied by `patches/mesa/0010`.

**SDK-fork requirement clarified:** the frozen parent contains five `patches/sdk/*.patch` files (0001–0005). Therefore the build script's SDK-fork branch is active for this baseline; `PS5_PayloadSDK` is a current required source dependency, not merely a hypothetical conditional dependency. The branch uses the SDK revision file, `git archive`, `tar`, `patch` and `make` to build the patched heap objects.

### Host tools explicitly checked by WP0 preflight

The T10 table omitted several host tools from the harness's own `collect_build_inputs()` preflight. The required set includes:

- `python3`, `cmake`, `ninja`, `glslc`, `clang`, `clang++` (or configured overrides).
- `bash`, `sh`, `env`, `git`, `tee`, `grep`, `awk`, `sort`, `find`.
- `make`, `patch`, `tar`, `sed`, `cp`, `chmod`, `sha256sum`.

The T10 inventory should be supplemented with `sh`, `env`, `tee`, `sed`, `cp` and `chmod` when the Linux environment is checked. The script also uses ordinary shell/coreutils commands during execution.

### Dependencies that are not required for WP0

- The full `ps5-homebrew-ui` UI/OpenGL implementation and the `ps5-opengl` SDK are not used by the headless WP0 harness.
- The WP0 title still requires the pinned `icon0.png` and `pic1.dds` assets. The source map resolves `pic1.dds` from `third_party/ps5-homebrew-ui/sce_sys/pic1.dds`.
- `third_party/ftpsrv`, application artwork/font-generation tools, and the normal app's loopback FTP packaging are not required for WP0.

### Patch-helper safety

`build-wp0-ps5.sh` directly invokes `scripts/apply-patches.sh` against the WP0 llama.cpp submodule. The helper contains a conditional path that removes its patch stamp and executes `git reset --hard HEAD` plus `git clean -fd` when it considers a previously patched tree's patch set non-append-only and the tree is not marked as manually edited.

T10 reports the actual WP0 submodule is currently clean, exact-pinned and has no patch stamp. That is a useful precondition, but the build helper still mutates the WP0 submodule by applying the 63-patch set and writing its stamp. Do not run it until a separate cross-build approval is given. Never run it against production or an unrelated/dirty submodule.

## 5. Phase 3.4 environment findings

Gemini reports that, under both Windows checkouts, all 13 expected `.deps` paths were absent, including PS5_Vulkan, PS5_PayloadSDK, PS5_Mesa/RADV, the RADV archive, `ps5-native-tool`, `libc.prx`, `prospero-lld`, and `ps5-vk-headers`. The report also records the expected host cross-build executables missing from the Windows `PATH`.

The WSL check returned `Wsl/E_ACCESSDENIED`. Thus:

- **FACT as reported by Gemini:** those dependency paths and tools were not present in the inspected Windows checkout/PATH.
- **UNVERIFIED:** whether the dependencies already exist inside the user's WSL distribution or another Linux build machine.
- **NOT READY:** a cross-build cannot be started from the inspected Windows sandbox state.
- **Not established:** that no usable Linux build environment exists anywhere.

The five environment variables listed as unset by T10 are observations, not five independent blockers. The WP0 script derives default paths for `PS5_VULKAN_ROOT` and `PS5_PAYLOAD_SDK_FORK`, and exports `PS5_PAYLOAD_SDK` after resolving its internal SDK path. The absence of `VULKAN_SDK` or `LLVM_DIR` alone was not shown by the inspected WP0 script/preflight to be a hard blocker. The underlying SDK, RADV, headers and executable paths are the decisive requirements.

## 6. Review record and limits

- T10 package: nine payload-file hashes independently recomputed; **9/9 match**.
- GitHub branch comparison: independently checked; Stateful documentation branch is 40 commits ahead of the frozen WP0 parent and the compared paths are documentation-only.
- WP0 build-script and helper requirements: source-cross-checked against the published T8.2 harness snapshot.
- SDK fork: five SDK patches verified in the frozen parent, so its conditional build path is active.
- T10 local filesystem and Windows environment results: Gemini-reported; ChatGPT did not inspect the user's local machine.
- No CMake configure, compiler invocation, patch application, PS5 cross-build, install, launch, or console test was performed during Phase 3.4.
- No source, Git checkout, branch, submodule, environment variable, or production file mutation was reported for Phase 3.4.

## 7. Next gate — Phase 3.5A (read-only Linux toolchain discovery)

Run a read-only inventory from an unrestricted WSL/Linux shell or the actual Linux build machine. First determine whether the existing environment already contains the required PS5_Vulkan, PS5_PayloadSDK fork, nested payload SDK, patched RADV archive, Vulkan/SPIR-V headers, compiler/linker tools, CMake/Ninja/glslc and all WP0 preflight utilities. Record exact paths, versions, commits, git status and required file hashes.

Do not download or install dependencies, configure CMake, invoke the patch helper, compile, package, install or launch WP0 during Phase 3.5A. If dependencies are missing, report the minimal gap and propose a bounded acquisition plan for separate approval.

A PS5 cross-build requires a separate explicit owner approval after Linux toolchain readiness is established. Packaging, installation, launch, the full matrix/40-cycle run and production Stateful integration remain separate gates.

**Architecture scope remains unchanged:** WP0 tests only RAM-resident sequence cloning — preserve `seq0`, clone to `seq1`, append temporary M4 and generate on `seq1`, remove `seq1`, and prove `seq0` is unchanged. No SSD/disk-backed sequence snapshots are introduced.
