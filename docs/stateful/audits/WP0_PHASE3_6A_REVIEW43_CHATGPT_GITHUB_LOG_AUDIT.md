# WP0 Phase 3.6A — REVIEW_43 ChatGPT GitHub log audit

**Date:** 2027-01-01  
**Repository:** `LittleFoxStudios/PS5LM`  
**Documentation branch:** `stateful/v0.13.0-restart`  
**Evidence repository:** `LittleFoxStudios/GPT`, branch `main`  
**Evidence path:** `SCRATCH/TEST_REVIEW/REVIEW_43/ATTACHMENTS/logs/`  
**Mode:** Read-only GitHub evidence retrieval, content hashing and static comparison. No local WSL commands, rebuilds or artifact mutations were performed by ChatGPT.

## 1. Executive result

**Disposition: PASS for the logged isolated compile/link operation; ELF byte-level verification remains unperformed.**

ChatGPT fetched all nine files from the published REVIEW_43 logs directory and independently recomputed SHA-256 over the returned UTF-8/NUL-containing file contents. All nine values exactly match the SHA-256 values stated in the owner-supplied REVIEW_43 report.

ChatGPT independently parsed `stage_g_linker_args.txt`, reconstructed the ordered expected argument vector from the GitHub-published REVIEW_42 manifest with the documented path expansions, and compared every element. Result: **179 expected arguments, 179 actual arguments, zero mismatches**.

The archive list is NUL-delimited and contains six paths in ascending C-locale/ASCII order. The Stage F log reports the six regular archive inputs, their SHA-256 values and the guarded count. The Stage G log records `STAGE_G_EXIT=0`, the authorized ELF path, 145,036,400-byte size and the previously reported ELF SHA-256.

The actual ELF file was not supplied (it is over 100 MB), so ChatGPT has not independently recomputed the ELF SHA-256 or inspected the binary bytes. The ELF digest is verified as a value recorded inside the independently hash-verified Stage G log, not as an independently rehashed artifact.

## 2. Source files and independently recomputed hashes

All nine files below were fetched from GitHub at `LittleFoxStudios/GPT/main/SCRATCH/TEST_REVIEW/REVIEW_43/ATTACHMENTS/logs/`.

| File | Size (bytes) | Lines / records | Recomputed SHA-256 | Result |
|---|---:|---:|---|---|
| `llama-archives.list0` | 643 | 6 NUL-delimited paths | `22688c835d1d3c1819793bf6571fd8be1abb20f9701206382126d3ed3efb6c03` | MATCH |
| `stage_b_cmake_configure.log` | 2,512 | 52 | `ae92760f5a24ebe02c7f5d7877b7b546ac30fd4c79b6b02e825595880fc25946` | MATCH |
| `stage_c_build.log` | 205,559 | 2,027 | `f16185dfcaa757faa226adfc88acd12ca5539d8ba8ae551548fc36dd364ccb6b` | MATCH |
| `stage_d_objects_stubs.log` | 5,683 | 65 | `4cc766b2528d291cbeaf0656a6101e704f99378b829f993a6eac9676684b1dde` | MATCH |
| `stage_e_map.log` | 567 | 11 | `38118f66137c6a6343bddc8be67655b054b0ecd0d692fb3e090e4827466014a3` | MATCH |
| `stage_f_archives.log` | 1,987 | 18 | `4143ee8f5cb6de6e6d60043e3bc02159fbe57db29f37c9ebec10205ffe24441d` | MATCH |
| `stage_g_link_and_verify.log` | 2,885 | 39 | `4b7d6a6b34a00a07ab7f4c858515ecf2827eabae74034acc5e79ad15be394747` | MATCH |
| `stage_g_linker_args.txt` | 9,933 | 179 arguments plus final newline | `ac61915109bcce1eadc90ba5d577a083ea6c349429ef28a21264649bcfdc03fd` | MATCH |
| `why-extract.txt` | 86,657 | 300 non-empty lines (header + 299 records) | `321f01809c7cf34ee095518665c823ea7fd0518239a3305dc0eaab476d7b6ed6` | MATCH |

These recomputed SHA-256 values match the values published in the REVIEW_43 summary. Git blob identities are distinct Git object IDs and are not substituted for the SHA-256 checks above.

## 3. Published REVIEW_42 manifest verification

ChatGPT fetched the published [REVIEW_42_LINK_MANIFEST.txt](https://github.com/LittleFoxStudios/GPT/blob/main/SCRATCH/TEST_REVIEW/REVIEW_42/REVIEW_42_LINK_MANIFEST.txt) directly from GitHub.

- Git blob: `1f020ebb9e9d0272ce4c627a1a6d93350d0fa087`.
- SHA-256 of fetched text: `de347150754938b7d7f965b00b10039d61a8331c49462fcb0b6272e75b5b3643`.
- `DEF_SYMBOLS`: 83 entries, 83 unique.
- Generated version map: 83 entries, 83 unique; zero missing and zero extra symbols.
- `WRAP_ARGS`: 17.
- SDK shared-library paths: 32.
- Final output path: the authorized `$OUT/artifacts/llvm-pie.elf`.

The manifest's internal consistency is independently re-established here.

## 4. Actual linker argument comparison — exact ordered PASS

The actual `stage_g_linker_args.txt` contains one argument per line. Excluding its final newline, it has exactly 179 elements.

ChatGPT reconstructed the expected vector from the published manifest, including expansion of `$ISO`, `$VK`, `$SDK`, `$OUT`, `$ARCHIVE` and `$BUILTINS`, and compared the complete ordered arrays element-by-element.

| Category | Expected / actual |
|---|---:|
| Linker script option and path | 2 |
| Library search-path option and path entries | 4 |
| `--eh-frame-hdr` | 1 |
| `--wrap` arguments | 17 |
| `--defsym` mappings | 83 |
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

**Comparison result: 179 / 179 exact ordered matches; zero mismatches.**

The actual argument file includes the two version scripts, six object files, six llama/ggml archives, compatibility archive, generated SDK heap archive, three generated stubs, RADV archive, five SDK runtime archives and all 32 explicit SDK shared libraries. Its output argument points to the authorized unsigned ELF.

This closes the previous evidence gap about direct comparison of the actual argument list against the GitHub-published manifest.

## 5. Archive discovery and archive inputs

The published `llama-archives.list0` content contains six NUL-separated paths. ChatGPT confirmed:
- six non-empty entries;
- every path ends in `.a`;
- paths are in bytewise ascending order (the paths are ASCII, so this agrees with C-locale sort order);
- the ordered entries exactly match the six archive paths in the actual linker argument vector.

The Stage F log reports the six archive paths and hashes:

| # | Archive | Size (bytes) | SHA-256 |
|---:|---|---:|---|
| 0 | `ggml/src/ggml-rpc/libggml-rpc.a` | 681,760 | `4c85ae8f8064a0b0b89dd5f2d72ef8e0bf56ae72acc512eadbb5514620ed0c15` |
| 1 | `ggml/src/ggml-vulkan/libggml-vulkan.a` | 37,658,242 | `d4f5e301b9ca492f8dbb34d28f96539556de128958d9592ec4d4d3a108c86048` |
| 2 | `ggml/src/libggml-base.a` | 1,624,118 | `6150ebfa5b8936b49269b48d97f10eea731ba768e71f4bb79bb583317cfd6546` |
| 3 | `ggml/src/libggml-cpu.a` | 2,083,264 | `20c5edde04d24c7222612c105806dd8004bb982e16a76c03c06d9adf111708e2` |
| 4 | `ggml/src/libggml.a` | 71,902 | `1c6bd433c93f83d1ad86a221064a4c923055e4b1f6dfa4ad57300c25c7ea3e7a` |
| 5 | `src/libllama.a` | 11,235,922 | `084be969f233a808a79314b50f0721ffbcd0eb07f8484db1d5042187036566ed` |

The Stage F log also reports `LLAMA_ARCHIVES_COUNT=6` and the list-file digest. The list itself is independently hash-verified. Its GitHub text preserves NUL separators.

**Qualification:** the regular-file/non-symlink property is reported by Gemini's local audit and reflected in the Stage F report; GitHub-published archive paths and hashes alone do not permit ChatGPT to independently stat the WSL files.

## 6. Stage logs and warning analysis

### Stage B — configure

The log reports Clang 18.1.3 as the C/C++ compiler identification and uses the WP0 `ps5cc` / `ps5cxx` wrappers. It identifies the native GCC/G++ compiler separately for the host `vulkan-shaders-gen` tool. CMake reports Vulkan 1.3.275, x86_64 processor architecture, CPU/RPC/Vulkan backends and a successful configure/generate completion (`STAGE_B_EXIT=0`).

### Stage C — llama/ggml build

The log shows a 419-step Ninja build, ending with the llama and ggml static libraries. ChatGPT counted exactly 183 warning diagnostics:
- 180 `-Wunreachable-code-generic-assoc`;
- three `-Wmissing-field-initializers` for `graph_prerecord`.

No `error:`, undefined-reference or fatal-error diagnostics were found in the Stage C log. It ends with `STAGE_C_EXIT=0`.

The generic-association diagnostics arise from qualified floating-point associations after lvalue conversion in C `_Generic` selection, with SDK math macros shown in the expansion notes. They are warnings, not a failed compilation. The three missing-initializer warnings are also non-fatal, but should remain visible in the build record rather than being described as zero-warning.

### Stage D — harness and support objects

The raw log confirms five warnings:
- deprecated `llama_batch_init`;
- deprecated `llama_batch_free`;
- deprecated `llama_decode` at two call sites;
- one format mismatch in `wp0_harness.cpp`: the format specifies `unsigned long` (`%lu`) but the argument expression has type `unsigned long long`.

The last warning is a real variadic format-type mismatch. Equal width on LP64 does not make the types interchangeable for a `printf` conversion. It may invalidate the Direct Memory minimum telemetry value. Correct it in a separately authorized source change before relying on that field in later runtime validation. Do not alter or rebuild the completed ELF under this checkpoint.

The Stage D log includes hashes for the six link objects, compatibility archive and three generated stub libraries and ends with `STAGE_D_EXIT=0`.

### Stage E — generated map

The log reports 86 map lines, 83 entries and 83 unique entries, with `MAP_VALIDATION=PASS`. The generated map under `$OUT/generated/` and existing RADV map have the same reported SHA-256:
`99fa3cc3f2b248dbaf3b0bc0fe7676ef1b4b1ea4dfca024e8544a5b05fc95427`.
Stage E exits 0.

### Stage F — archive list

The log records the six ordered archive paths and six archive SHA-256 values above; it records `LLAMA_ARCHIVES_COUNT=6` and the list-file hash. Stage F exits 0.

### Stage G — final link and post-link check

The log reports:
- `DEF_SYMBOLS_COUNT=83`;
- `WRAP_ARGS_COUNT=17`;
- `LLAMA_ARCHIVES_COUNT=6`;
- `SDK_SHARED_LIBS_COUNT=32`;
- `TOTAL_LINK_ARGS=179`;
- ELF path and size 145,036,400 bytes;
- ELF SHA-256 `d6113bc22a6face68ee74b2c829fa29cc6bdb26879f565013d27a7ddcd46dcdb`;
- `STAGE_G_EXIT=0`.

No signing, SELF/fSELF conversion, packaging or staging is present in the supplied Stage G log.

## 7. Important scope clarification — ORIG was read during Stage G

The Stage G log explicitly records:
- `ORIG_HEAD=03eaf691c1012f8d4d99e8107eeef0db5ae8151e`;
- SHA-256 reads of `/home/josh/src/PS5LM-wp0/ps5/wp0_harness/wp0_harness.cpp` and `CMakeLists.txt`.

Therefore, the compile procedure's Stage G post-link integrity check **did read ORIG**. This is inconsistent with the stricter Gemini handoff instruction that ORIG was not to be accessed. The values match the previously known ORIG HEAD and file hashes, and no modification is indicated by the reported values; however, the access must not be described as “no ORIG access.”

The REVIEW_43 audit script itself states that it did not re-read ORIG; that statement can be true for the later audit even though Stage G had already read it. The log shows read-only inspection, not an ORIG write.

The supplied logs do not demonstrate access to production title `PPSA99575`; no console operation appears in the stages. The report states it was not accessed. This remains an owner/Gemini-reported exclusion rather than an independently inspected console state.

## 8. Preservation and output-boundary limits

The Stage G log records unchanged:
- ISO root HEAD and branch, plus the known llama.cpp submodule marker/status;
- WP0 harness, shared-config header, CMake and Python host-test source hashes;
- llama.cpp HEAD, tracked-diff SHA and seven untracked files;
- 64-entry patch stamp SHA;
- SDK_FORK HEAD/status;
- existing RADV map SHA;
- ORIG HEAD and two file hashes (read-only access noted in §7).

The Stage E generated-map hash matches the existing RADV map; the Stage C generated SDK heap archive hash matches the previously recorded value. The REVIEW_43 report additionally records the SDK revision marker `b83202be73e930050e00de0f1b4d9ec46c0391bf`, while noting `$SDK` is not a Git repository.

Output inventories and logged paths support that generated files were placed under `$OUT`; the generated map and extracted SDK heap copy are explicitly under `$OUT/generated/`. No kernel-level write trace was collected, so a filesystem-wide no-write-outside-`$OUT` guarantee is not established. The non-Git SDK checkout also lacks a complete Git cleanliness comparison.

## 9. ELF limitation

The Stage G log itself was SHA-256 verified and contains the ELF's size and digest. However, the ELF bytes are not in the repository log attachment folder and were not uploaded separately because of their size.

Accordingly:
- the Stage G-recorded ELF digest is independently visible in an integrity-checked log;
- ChatGPT has not recomputed the digest from the ELF bytes;
- Gemini's `file` / `readelf` report remains the reported binary-header observation;
- this limitation does not invalidate the successful Stage G command record or the exact actual-argument comparison, but it remains a binary-byte verification gap.

## 10. Final classification and next gate

**PASS — logged isolated compile/link operation independently corroborated by published logs and exact linker-argument comparison.** All nine log files match Gemini's claimed SHA-256 values; the actual 179 linker arguments exactly match the GitHub-published REVIEW_42 manifest; archive ordering/count and Stage E/F evidence are consistent; Stage G records exit 0 and the expected ELF size/digest.

**Not claimed:** independently recomputed ELF bytes, full non-Git SDK checkout cleanliness, kernel-level write containment, no ORIG read (Stage G did read ORIG), or PS5 runtime success.

Before later runtime validation, separately review and correct the Stage D `%lu` / `unsigned long long` mismatch through a new, explicit source-change/build authorization. The completed ELF must remain untouched. Signing, SELF/fSELF conversion, packaging, staging, transfer, installation, launch and production Stateful integration remain unauthorized.

