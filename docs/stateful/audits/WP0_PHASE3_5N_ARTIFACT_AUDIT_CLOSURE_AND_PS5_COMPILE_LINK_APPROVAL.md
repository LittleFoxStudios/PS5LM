# WP0 Phase 3.5N — artifact audit closure and PS5 compile/link approval

**Date:** 2026-12-30  
**Repository:** LittleFoxStudios/PS5LM  
**Documentation branch:** `stateful/v0.13.0-restart`  
**Prior documentation head:** `01721fbee9b785bc2ffb708a15877345494217cd`  
**Scope:** Documentation checkpoint only. Records the REVIEW_5 artifact review, the owner-supplied provenance limitation, and explicit approval for the next isolated PS5 SDK compile/link gate.

## 1. Executive result

**Phase 3.5K patch and host-test audit: PASS, with one documented provenance limitation.** The approved minimal MoE CPU expert override is present in the reviewed diff; the embedded Python source-contract test was independently inspected; the owner-reported 52-test host suite passed; and the post-patch harness inventory is available.

**Owner authorization:** The owner explicitly approved proceeding to the PS5 SDK compile/link gate for isolated WP0 title `PPSA99576` only.

**Execution update (2026-12-30 03:35:20Z):** Gemini subsequently reported that the approved isolated PS5 SDK compile and fresh unsigned link completed with exit code 0 for `PPSA99576`. The changed `wp0_harness.cpp` was reportedly compiled fresh; six dependency archives and runtime objects were reused from the prior REVIEW_3 link-only build. The raw log and binaries remain owner-local and have not yet been independently inspected, so this is an **owner-reported PASS pending unsigned artifact audit**, not an independently verified build result. Details are recorded in Section 8 below.\n\n**Not authorized by this approval:** signing, packaging, modifying app environment/configuration, installation, console launch, or any change to production title `PPSA99575`.

## 2. What is proven or supported

### 2.1 C++ source patch

- Pre-edit `wp0_harness.cpp`: 106,596 bytes; SHA-256 `8F7DEAB01011DC04CAA5783B1762643820087D15C226C9EEF940D78FFC056CC7`.
- Post-edit `wp0_harness.cpp`: 107,056 bytes; SHA-256 `BD780794018FE1E9633558483370B5F995B695717D3863B705E5EAB075827EC3`.
- The uploaded 962-byte unified diff (Git blob `e29d0bf248ff1df0c4d4609d1f1efc495a46ce58`) contains only the approved nine-line guarded `cpu_moe_overrides` insertion after the current model-parameter assignments and before model loading.
- The owner reports that the patch was diffed directly against `/tmp/wp0_harness_review3_pre35k.cpp`; the original source was hash-gated before editing.
- The recovered backup remains at SHA-256 `8686F30C15142CD7449529C1496DC121D40B267B72F5F5AFB5A7F3596585F696`, reported unchanged before and after.

### 2.2 Host tests and test-source review

- Owner-reported original host suite: 48 passed, exit 0.
- Owner-reported new source-contract tests: 4 passed, exit 0.
- Owner-reported combined suite: 52 passed, exit 0.
- The new test source is 4,085 bytes, SHA-256 `4AAD1CB7DA160ACABC8ECC23FBB56C17845F422550A020FE75C42B07FA887D7F`.
- ChatGPT independently inspected the full source embedded in `wsl_phase35k_artifact_audit.txt` (Git blob `ec7dd672c9a660061b3652cce2610b366ac39d53`). The four tests check declaration/reference count, regex/CPU buffer/null terminator, guarded assignment and ordering before model load, and absence of duplicate/unguarded tensor-buffer override references.
- The test is correctly scoped as a Python source-contract test. It does not compile C++ or prove runtime model-load behavior.

### 2.3 Directory inventory and baseline comparison

The owner supplied a post-patch inventory of all 14 files in WSL `ps5/wp0_harness/`, with sizes and SHA-256 values. It includes the patched C++ source and new test above.

The owner reports that 11 of the 14 files match the untouched Windows REVIEW_3 / T8_2 baseline byte-for-byte:
`CMakeLists.txt`, `WP0_README.md`, `build-wp0-ps5.sh`, all three patch files, `tests/test_wp0_env_oneshot.py`, `tests/wp0_harness_safety_test.cpp`, `wp0_build_support.py`, `wp0_harness_safety.hpp`, and `wp0_probe.h`.

## 3. Exact provenance limitation

No saved pre-Phase-3.5K WSL-side file-level SHA-256 inventory exists for `/home/josh/src/PS5LM-wp0/ps5/wp0_harness/`. Therefore, the complete nested directory change scope cannot be cryptographically reconstructed from a pre-edit WSL manifest.

The remaining file is `tests/test_wp0_review.py`:
- Live WSL: 48,176 bytes; SHA-256 `6C72F6F45A14666CA904CE963B4B250E5E8B92C1A1951CE29D971FA5202A84F7`.
- Windows T8_2 / PS5LM-wp0 baseline: 47,968 bytes; SHA-256 `C9A4E3B68959ED842A10F327B0580E8677509245A01D47DCD693291858388699`.
- The 208-byte difference is explained by the supplied exact diff: a POSIX portability adjustment in the Windows lock-error test, injecting a fake `msvcrt` module and checking three lock-error cases.
- WSL mtime supplied by owner: 2026-12-29 09:01:34.602916751 UTC, approximately 18 hours before the patched C++ and new test mtimes (2026-12-30 02:54:41.396477763 UTC).

The timestamp and exact benign diff strongly support that this adjustment predates Phase 3.5K, and the owner reports the Phase 3.5K patch script did not touch this file. However, there is no pre-Phase-3.5K WSL hash for it. **It is not described as cryptographically proven unchanged.** The limitation is accepted and remains attached to this checkpoint.

## 4. What has been done — progression

1. **Phase 3.5H:** REVIEW_4 runtime failure was isolated to low-level MoE model loading before context initialization; no sequence-clone test occurred.
2. **Phase 3.5I–J:** pinned API and historical source were investigated; the recovered backup was identified as a reference for the missing CPU expert override, not a wholesale replacement.
3. **Phase 3.5K:** the minimal guarded override and source-contract test scope were reviewed and explicitly approved.
4. **Phase 3.5L:** owner reports the narrow source patch and 48+4 host tests passed.
5. **Phase 3.5M:** REVIEW_5 diff and test log were independently fetched; initial evidence gaps were identified.
6. **Phase 3.5N:** the new artifact audit report supplied the embedded test source and post-patch 14-file inventory. Test implementation and the exact 208-byte portability diff were reviewed; the missing historical WSL manifest limitation is now explicitly recorded. The owner has approved the isolated PS5 SDK compile/link gate.

## 5. Next work — authorized compile/link gate

The next action is an isolated PS5 SDK compile/link of the WP0 harness for title `PPSA99576`, using the current approved patched source and pinned llama.cpp submodule. The work must preserve the existing REVIEW_3 safeguards and the minimal MoE override. No source refactor or unrelated patch is included in this approval.

Required evidence to return for independent review:
- exact command lines and toolchain/SDK identity;
- source/root and llama.cpp submodule HEADs;
- build start/end status and exit codes;
- compiler and linker logs, including warnings/errors;
- generated unsigned ELF path, size and SHA-256;
- dependency/import and ELF identity audit;
- before/after Git status and confirmation that production checkout/title `PPSA99575` was untouched.

**Stop conditions:** Any source mutation beyond the approved override, unexpected submodule/worktree change, build-script behavior that signs/stages/packages, or need to edit environment/configuration must stop and be raised for separate review. Do not run signing, packaging, environment edits, installation or console launch under this approval.

## 6. Still not proven / later gates

- PS5 SDK compile/link: Gemini owner-reports fresh harness compilation and fresh unsigned ELF link with exit code 0; independent audit of the raw log and binaries is pending.
- Signed/staged executable and package: separate future gates.
- Environment one-shot activation, installation and dashboard launch: separate future gates.
- Model load with the corrected override on PS5: not yet demonstrated.
- Sequence clone `seq0 -> seq1`, M4 append/generation, `seq1` cleanup and proof `seq0` remains unchanged: not yet demonstrated after this correction.
- Full 16 context/output/M4 combinations, 40 lifecycle cycles, total GPU allocation stability and APR hardware activity: unverified.
- Production Stateful integration / WP1: unauthorized.
- SSD/disk-backed sequence snapshots: out of scope and prohibited.

Production title `PPSA99575` remains untouched. Konvo remains the canonical owner of story/chat state; PS5LM remains inference-runtime state only.

## 7. Evidence references

- REVIEW_5 directory: https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_5
- Uploaded patch diff: `phase35k_wp0_moe_override.diff` (962 bytes).
- Uploaded test log: `wsl_phase35k_patch_and_tests.txt` (19,827 bytes).
- Artifact audit, embedded test source and 14-file inventory: `wsl_phase35k_artifact_audit.txt` (5,865 bytes).
- REVIEW_5 upload commit: `cf7efb3364358233b17af5985d5323a922b4fb77`.

**Changes in this checkpoint:** documentation only. No WP0 source, build, package, environment, console or production files were modified. No PS5 compile/link was run while preparing this report.


## 8. Phase 3.5N execution update — PS5 SDK compile/link (2026-12-30)

This section records the post-authorization execution result supplied by Gemini. It is **owner-reported evidence**, not yet independently verified against the raw log or binaries.

Gemini reports build ID `phase35n-compilelink-20261230T033520Z` and final status PASS for isolated WP0 title `PPSA99576`.

### Preflight

- WP0 root: `/home/josh/src/PS5LM-wp0`; branch `wp0/sequence-clone-harness`; HEAD `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`.
- llama.cpp pin: `d2bceda3de6d61429b885f4f012bc983c6dcfd50`; Gemini reports 90 status lines preserved and no submodule status change.
- Patched harness: 107,056 bytes; SHA-256 `BD780794018FE1E9633558483370B5F995B695717D3863B705E5EAB075827EC3`.
- PS5 SDK revision `b83202be73e930050e00de0f1b4d9ec46c0391bf`; SDK fork HEAD `88d6e41ec7ee7e76d871ff14cd78b5cc4c8e5989`.
- Toolchain: Ubuntu clang 18.1.3 (target `x86_64-sie-ps5`), Ubuntu LLD 19.1.1, CMake 3.28.3, Ninja 1.11.1.
- RADV archive `libvulkan_radeon.ps5.a` reportedly contains `RADV_PS5_SUBMIT_STATS`.

### Build method and result

- Configure reused the unchanged `cmake/llama` six `.a` archives, runtime objects, `libps5lm_heap.a` and stubs from `review3-linkonly-20261230T011421Z`.
- The modified `wp0_harness.cpp` was compiled fresh with `ps5cxx`: `COMPILE_EXIT_CODE=0`.
- Five warnings at lines 390, 391, 722, 1061 and 1339 were classified as pre-existing; zero new warnings were reported.
- A fresh unsigned `llvm-pie.elf` was linked with `prospero-lld`: `LINK_EXIT_CODE=0`.
- The normal `build-wp0-ps5.sh` was intentionally not executed because Gemini reports that it signs/stages the title. A separate compile/link-only invocation was used.

The result therefore represents a reported fresh compile of the changed harness and a fresh link, with dependency archives/runtime objects reused. It is not a clean rebuild of every runtime dependency from source.

### Reported artifact outputs

| Artifact | Bytes | SHA-256 |
|---|---:|---|
| `wp0_harness.o` | 212,328 | `4785F78502289C29C3A2610C284E3101AC5273713FF6F451CDB74074128FB7D6` |
| `llvm-pie.elf` | 144,975,448 | `A1C33BA9C6FCED01209EB8DC069122449A798F094D9F8EC2FF6D912BCB2A9C88` |

The object reportedly contains undefined references to `ggml_backend_cpu_buffer_type` and `llama_model_load_from_file`, and the expected expert regex literal. The final ELF is described as ELF 64-bit LSB PIE, x86-64, dynamically linked, with debug info and not stripped.

The artifacts directory reportedly contains only `llvm-pie.elf`; no `eboot.elf`, `eboot.bin` or `title/` directory was created. The prior reference ELF is reported intact at SHA-256 `D31B6845F2CF87F78D545EB78DE21BFA1FCDE9D1B15024A1DC58230ECC50495C`.

### Reported boundary verification

Gemini reports unchanged post-build WP0 root status (` m third_party/llama.cpp`, `?? ps5/wp0_harness/`), unchanged llama.cpp status, and: `SIGNED=NO`, `PACKAGED=NO`, `ENV_EDITED=NO`, `INSTALLED=NO`, `PS5_LAUNCHED=NO`, `COMMIT_PUSH=NO`.

The report is stored locally at:

- WSL: `/home/josh/src/PS5LM-wp0/build/wp0-phase35n-compile-link/phase35n-compilelink-20261230T033520Z/logs/phase35n-compile-link.txt`.
- Windows: `D:\\CODEX\\SCRATCH\\wsl_phase35n_compile_link_phase35n-compilelink-20261230T033520Z.txt` (8,547 bytes).

The local log and binaries have not yet been provided to ChatGPT as retrievable artifacts. Consequently, the commands, toolchain outputs, warning classification, output formats, symbols/imports and hashes remain Gemini-reported and require independent inspection.

### Updated next gate

**Current state: OWNER-REPORTED COMPILE/LINK PASS — INDEPENDENT UNSIGNED ARTIFACT AUDIT PENDING.**

Obtain the full compile/link log and the two output artifacts (or an independently verifiable package/manifest). Recheck source/submodule identity, exact commands and exit codes, compiler warnings, ELF type/imports/dependencies, object symbols, and recomputed SHA-256 values. Do not sign, package, edit environment/configuration, install or launch under this approval. Production title `PPSA99575` remains untouched.

The compile/link report does not establish successful PS5 runtime model loading, sequence-clone behavior, M4 generation, sequence cleanup, GPU allocation stability, APR hardware operation or the full 16-combination/40-cycle acceptance matrix.
