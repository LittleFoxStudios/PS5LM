# WP0 Phase 3.6A — REVIEW_43 read-only post-build evidence checkpoint

**Date:** 2027-01-01  
**Report timestamp:** 2027-01-01T02:54:13Z  
**Repository:** `LittleFoxStudios/PS5LM`  
**Documentation branch:** `stateful/v0.13.0-restart`  
**Diagnostic worktree:** `/home/josh/src/PS5LM-wp0-r26-diag`  
**Protected worktree:** `/home/josh/src/PS5LM-wp0`  
**Runtime scope:** WP0 diagnostic harness only; no PS5 runtime, signing, staging or deployment in this checkpoint.  
**Evidence source:** owner-pasted Gemini REVIEW_43 summary. The raw ELF and logs were not attached to this ChatGPT conversation.

## 1. Executive disposition

**Gemini/owner-reported compile/link result: PASS.** Stages B–G reportedly exited 0; Stage G reports no linker warnings, errors or unresolved symbols. The ELF was produced at the exact REVIEW_42-authorized endpoint with the previously reported size and SHA-256.

**REVIEW_43 audit disposition: PARTIAL PASS (owner/Gemini-reported).** The evidence summary is internally consistent and reports read-only preservation checks. ChatGPT independently re-fetched and structurally rechecked the published REVIEW_42 manifest, but has not independently hashed the local REVIEW_43 logs or ELF bytes because those files were not supplied as attachments or published in a REVIEW_43 packet. Gemini's raw-file hashes and local comparisons remain reported evidence until the bytes are independently available.

No signing, PS5-native linking, SELF/fSELF conversion, packaging, staging, transfer, installation, console configuration change or launch is authorized by this checkpoint.

## 2. ELF identity — owner/Gemini-reported

| Property | Reported result |
|---|---|
| Exact output | `/home/josh/src/PS5LM-wp0-r26-diag/build/review38-shared-cfg-link-only/artifacts/llvm-pie.elf` |
| Artifact count | Sole file in `$OUT/artifacts/` |
| Size | 145,036,400 bytes |
| Modification time | 2027-01-01 02:49:10.368111502 UTC |
| SHA-256 | `d6113bc22a6face68ee74b2c829fa29cc6bdb26879f565013d27a7ddcd46dcdb` |
| `file` identification | ELF 64-bit LSB PIE executable, x86-64, dynamically linked, debug info, not stripped |
| ELF header | ELF64, little-endian, `DYN`, x86-64, entry `0x120`, 5 program headers, 34 section headers |
| Program headers | Four LOAD segments and one DYNAMIC segment |
| Signing/SELF | No signed/SELF artifact reported under `$OUT/artifacts/`; only the unsigned ELF was present |

The size and SHA-256 match the earlier Stage G summary supplied by the owner. ChatGPT has not independently recomputed the digest from the ELF bytes.

## 3. Stage outcomes — owner/Gemini-reported

| Stage | Reported exit | Warning lines | Error / undefined-symbol lines |
|---|---:|---:|---:|
| A — read-only baseline | 0 | — | — |
| B — CMake configure | 0 | 0 | 0 |
| C — llama/ggml build | 0 | 183 | 0 |
| D — objects and stubs | 0 | 5 | 0 |
| E — generated map | 0 | 0 | 0 |
| F — archive inventory | 0 | 0 | 0 |
| G — final link and verify | 0 | 0 | 0 |

Stage G's reported result supports completion of the authorized compile/link operation. The 188 compiler warnings in Stages C and D must not be conflated with Stage G linker warnings: the link log is reported as having zero warnings/errors, while the overall build was not warning-free.

## 4. Link argument reconciliation — reported local comparison

Gemini reports that `stage_g_linker_args.txt` contains 179 arguments passed to `prospero-lld`, excluding the executable path. The category counts sum to 179:

| Category | Argument count |
|---|---:|
| Linker script | 2 |
| Library search paths | 4 |
| `--eh-frame-hdr` | 1 |
| `--wrap` | 17 |
| `--defsym` | 83 |
| Version-script option and path pairs | 4 |
| `--exclude-libs=ALL` | 1 |
| `--why-extract` option | 1 |
| Entry-point option and value | 2 |
| Output option and path | 2 |
| Object files | 6 |
| Group delimiters | 4 |
| llama/ggml archives | 6 |
| Compatibility and SDK heap archives | 2 |
| Generated stub shared libraries | 3 |
| RADV whole-archive triplet | 3 |
| SDK runtime archives | 5 |
| `--as-needed` | 1 |
| SDK shared libraries | 32 |
| **Total** | **179** |

Gemini reports exact ordered equality for the 83 `DEF_SYMBOLS`, 17 `WRAP_ARGS`, 32 SDK shared libraries, six object files, six discovered llama/ggml archives, three stubs, version scripts, RADV whole-archive block and output path against a local manifest whose SHA-256 was reported as `de347150754938b7d7f965b00b10039d61a8331c49462fcb0b6272e75b5b3643`.

**Independent GitHub check:** ChatGPT fetched the published REVIEW_42 manifest at [the GitHub source](https://github.com/LittleFoxStudios/GPT/blob/main/SCRATCH/TEST_REVIEW/REVIEW_42/REVIEW_42_LINK_MANIFEST.txt), blob `1f020ebb9e9d0272ce4c627a1a6d93350d0fa087`. Its 83 symbol names are unique; the published version map contains 83 unique matching entries with no missing or extra names; the manifest has 17 wrap arguments, 32 SDK shared-library paths and the authorized ELF output path.

**Limit:** The actual `stage_g_linker_args.txt` and local manifest bytes were not attached here. ChatGPT therefore has not independently compared the 179 actual arguments against the GitHub-published manifest. Gemini's exact ordered comparison is recorded as its reported local audit result.

## 5. Archive discovery and hashes — owner/Gemini-reported

Gemini reports six entries in `llama-archives.list0`, all regular non-symlink `.a` files, sorted in C-locale order. It reports that Stage G loaded the NUL-delimited list with `mapfile -d '' -t`, checked for exactly six archives, and logged `LLAMA_ARCHIVES_COUNT=6`.

| # | Archive | Size (bytes) | SHA-256 |
|---:|---|---:|---|
| 0 | `ggml/src/ggml-rpc/libggml-rpc.a` | 681,760 | `4c85ae8f8064a0b0b89dd5f2d72ef8e0bf56ae72acc512eadbb5514620ed0c15` |
| 1 | `ggml/src/ggml-vulkan/libggml-vulkan.a` | 37,658,242 | `d4f5e301b9ca492f8dbb34d28f96539556de128958d9592ec4d4d3a108c86048` |
| 2 | `ggml/src/libggml-base.a` | 1,624,118 | `6150ebfa5b8936b49269b48d97f10eea731ba768e71f4bb79bb583317cfd6546` |
| 3 | `ggml/src/libggml-cpu.a` | 2,083,264 | `20c5edde04d24c7222612c105806dd8004bb982e16a76c03c06d9adf111708e2` |
| 4 | `ggml/src/libggml.a` | 71,902 | `1c6bd433c93f83d1ad86a221064a4c923055e4b1f6dfa4ad57300c25c7ea3e7a` |
| 5 | `src/libllama.a` | 11,235,922 | `084be969f233a808a79314b50f0721ffbcd0eb07f8484db1d5042187036566ed` |

Reported `llama-archives.list0` SHA-256: `22688c835d1d3c1819793bf6571fd8be1abb20f9701206382126d3ed3efb6c03`.

The summary reports the guard as executed, but the archive-list bytes and Stage F/G logs are not currently available to ChatGPT for direct verification.

## 6. Compiler warnings and follow-up

Gemini reports Clang 18.1.3, Vulkan 1.3.275, llama.cpp `1.0.0-dev` at `d2bceda3d-dirty`, and `prospero-lld`.

### Stage C — 183 warnings

- 180 `-Wunreachable-code-generic-assoc` warnings from qualified floating-point associations in the PS5 SDK's C `_Generic` macros in `target/include/math.h`.
- Three `-Wmissing-field-initializers` warnings for `graph_prerecord` fields in ggml backend struct initializers.

Gemini assesses these as non-fatal SDK/header and trailing-field-initialization diagnostics. This is a reported assessment; raw compiler log inspection remains pending.

### Stage D — five warnings

- Four deprecated API warnings for `llama_batch_init`, `llama_batch_free` and `llama_decode`.
- One format warning: an `unsigned long long` value is supplied for a `%lu` conversion in `wp0_harness.cpp` (reported value at line 1051 and format at line 1076).

**Follow-up required:** matching widths on LP64 do not make the variadic format types interchangeable. The `%lu` / `unsigned long long` mismatch is a genuine format-type mismatch and should be reviewed and corrected in a separately approved source change before relying on that diagnostic output in later validation. Do not change the completed build or bundle speculative source changes into this audit.

Stage G is reported to have zero linker warning/error/unresolved-symbol lines.

## 7. Preservation and output boundary — owner/Gemini-reported

The REVIEW_43 summary reports these values match its Stage A baseline:

- ISO branch `wp0/sequence-clone-harness`, root HEAD `03eaf691c1012f8d4d99e8107eeef0db5ae8151e), and worktree status `1 .M S.MU third_party/llama.cpp`, `? ps5/wp0_harness/`.
- `wp0_harness.cpp`: `2a7ed27139209799e487cc09a876c6db41bc5960fa995bacdce17860615d84ed`.
- `wp0_shared_config.hpp`: `0b7f9726246a5ab9318ad9309525ea2d53dcbc5dbcb62ae8bc18df131b4b2266`.
- CMakeLists: `29cd58c71424eedd53e68be174bc53efa85281c2e73245d4a4b82dc4671094b1`.
- Python test file: `44263cdcae01cbcc05509609f73910033e2ae2e1c369831b748bf1e926659e6f`.
- llama.cpp HEAD `d2bceda3de6d61429b885f4f012bc983c6dcfd50`; tracked dirty diff SHA-256 `ffede2f549a290ed005625efffca153415be86a070c366f5452f917cb6b4c05f`; seven untracked files.
- 64-entry patch stamp SHA-256 `a5b644ca26804c16d60e82ff0fceb6924439dd50c7718be35f98c5b15e5fabdf`.
- SDK_FORK HEAD `88d6e41ec7ee7e76d871ff14cd78b5cc4c8e5989`, clean `main`.
- SDK revision marker `.ps5-sdk-revision`: `b83202be73e930050e00de0f1b4d9ec46c0391bf`. The SDK checkout is not a Git repository in this environment, so file-by-file SDK checkout cleanliness is not established.
- Existing RADV map SHA-256 `99fa3cc3f2b248dbaf3b0bc0fe7676ef1b4b1ea4dfca024e8544a5b05fc95427`.

The generated SDK heap archive reportedly matches the prior audited hash `d42b6bb83bb1621e86dd819b6d6fdadccaf6e0c5ce248c050976078a295883f0`; the generated version map reportedly matches the existing RADV map hash above. Gemini reports the SDK heap patches were applied with `--fuzz=0` to the extracted/generated copy under `$OUT`.

The output inventory reportedly contains only the expected `artifacts/`, `cmake/`, `generated/`, `logs/`, `objects/` and `tmp/` directories. This supports output containment for the inspected inventory; it is not a kernel-level write trace or proof that no process wrote elsewhere.

The post-build audit intentionally did not re-read ORIG, relying instead on the Stage G owner output's reported pre/post comparison. The official title `PPSA99575` was not accessed. Those exclusions are respected; no direct post-build ORIG re-read or console inspection is claimed.

## 8. Evidence file hashes reported by Gemini

| File | Size (bytes) | SHA-256 |
|---|---:|---|
| `why-extract.txt` | 86,657 | `321f01809c7cf34ee095518665c823ea7fd0518239a3305dc0eaab476d7b6ed6` |
| `stage_g_linker_args.txt` | 9,933 | `ac61915109bcce1eadc90ba5d577a083ea6c349429ef28a21264649bcfdc03fd` |
| `llama-archives.list0` | 643 | `22688c835d1d3c1819793bf6571fd8be1abb20f9701206382126d3ed3efb6c03` |
| `stage_b_cmake_configure.log` | 2,512 | `ae92760f5a24ebe02c7f5d7877b7b546ac30fd4c79b6b02e825595880fc25946` |
| `stage_c_build.log` | 205,559 | `f16185dfcaa757faa226adfc88acd12ca5539d8ba8ae551548fc36dd364ccb6b` |
| `stage_d_objects_stubs.log` | 5,683 | `4cc766b2528d291cbeaf0656a6101e704f99378b829f993a6eac9676684b1dde` |
| `stage_e_map.log` | 567 | `38118f66137c6a6343bddc8be67655b054b0ecd0d692fb3e090e4827466014a3` |
| `stage_f_archives.log` | 1,987 | `4143ee8f5cb6de6e6d60043e3bc02159fbe57db29f37c9ebec10205ffe24441d` |
| `stage_g_link_and_verify.log` | 2,885 | `4b7d6a6b34a00a07ab7f4c858515ecf2827eabae74034acc5e79ad15be394747` |

Gemini reports `why-extract.txt` has 300 non-empty lines. The member-extraction summary is reported as: `libggml-vulkan.a` 167; `libllama.a` 50; `libggml-cpu.a` 14; `wp0_harness.o` 13; `libggml.a` 8; `<internal>` 8; `libggml-base.a` 7; `libc++abi.a` 7; `libggml-rpc.a` 5; `libps5platform.a` 5; `libunwind.a` 3; `libvulkan_radeon.ps5.a` 3; `libps5lm_heap.a` 2; `libc++.a` 2; `app_cpp_runtime.o` 2; `app_crt.o` 1; `heap_info.o` 1; `libclang_rt.builtins-x86_64.a` 1; `reference` 1.

The report states there is no saved Stage A log under `$OUT/logs/`, as expected because the output directory did not exist at baseline time.

## 9. FACT / INFERENCE / UNVERIFIED

**FACT — independently rechecked by ChatGPT from GitHub:**
- The published REVIEW_42 manifest remains at blob `1f020ebb9e9d0272ce4c627a1a6d93350d0fa087`.
- It contains 83 unique symbol definitions and a matching 83-entry generated version map with no missing or extra entries.
- It contains 17 wrap arguments, 32 SDK shared-library entries and the authorized ELF output path.
- The category counts in the pasted REVIEW_43 report add to 179.

**OWNER/GEMINI-REPORTED FACTS — raw bytes not independently inspected by ChatGPT:**
- Stage B–G exit statuses and warning counts.
- ELF existence, size, file/readelf output and SHA-256.
- The three previously reported evidence-log hashes and the remaining log hashes.
- Actual ordered linker argument list, archive paths/hashes and guard execution.
- Before/after local worktree, patch stamp, SDK fork, SDK revision marker and RADV-map observations.
- Output directory inventory and generated SDK heap/version-map hashes.

**INFERENCE:**
- The reported successful configure/build/object/link stages and exact ELF identity are consistent with an isolated compile/link pass.
- The SDK heap and version-map matching hashes support, but do not by themselves prove, the absence of writes elsewhere.

**UNVERIFIED / OPEN:**
- Independent recomputation by ChatGPT of ELF and log hashes.
- Direct byte-for-byte comparison of the actual 179 linker arguments against the GitHub-published manifest.
- File-by-file cleanliness of the non-Git SDK checkout.
- Direct post-build ORIG re-read and any console-state inspection.
- Kernel-level write containment outside `$OUT`.
- PS5 runtime behavior, `app-args.txt` consumption, effective `n_ubatch=128`, latency, remaining configuration/lifecycle matrix, total GPU allocation stability and APR hardware activity.

## 10. Final disposition and next gate

**PARTIAL PASS — OWNER/GEMINI-REPORTED ISOLATED COMPILE/LINK SUCCESS.**

The reported Stage G exit is 0, the exact authorized ELF was produced, and the reported pre/post preservation checks show no unexpected tracked source, submodule, patch-stamp, SDK-fork or RADV-map changes. The scope stopped at the unsigned ELF as authorized.

This does not yet constitute ChatGPT's independent raw-artifact audit. To close that evidence gap, supply the ELF and the Stage B–G logs, `stage_g_linker_args.txt`, `llama-archives.list0` and `why-extract.txt` as attachments or publish them in a REVIEW_43 evidence packet. ChatGPT can then recompute hashes and compare the actual link invocation against the GitHub manifest.

The `%lu` / `unsigned long long` format mismatch requires a separate source review before later runtime validation. Do not patch the completed artifact or proceed to signing by inference. Any source correction and rebuild requires a new narrowly scoped authorization. Signing, packaging, staging, transfer, installation and launch remain unauthorized.

