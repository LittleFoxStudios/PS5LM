# WP0 Phase 3.5O — REVIEW_6 compile/link evidence audit

**Date:** 2026-12-30  
**Repository:** LittleFoxStudios/PS5LM (documentation record)  
**Evidence repository:** LittleFoxStudios/GPT  
**Evidence path:** `SCRATCH/TEST_REVIEW/REVIEW_6/`  
**Build ID:** `phase35n-compilelink-20261230T033520Z`  
**Scope:** Read-only audit of Phase 3.5N source, test, compile log, object file and linked-ELF LFS metadata. No source, build, signing, package, environment or console mutation.

## 1. Executive result

**Disposition: PARTIAL PASS — compile/source/object evidence verified; linked ELF payload analysis and exact linker-command provenance remain open.**

The user correctly pointed out that `llvm-pie.elf` is a 138 MiB-class artifact. The GitHub contents API exposed its 134-byte Git LFS pointer, not the payload. The pointer itself declares a **144,975,448-byte (138.26 MiB / 144.98 MB) LFS object** and SHA-256 `A1C33BA9C6FCED01209EB8DC069122449A798F094D9F8EC2FF6D912BCB2A9C88`, exactly matching the build log and README. The earlier implication that no 138 MiB executable was present was incorrect; the object is represented in Git by an LFS pointer. The actual LFS bytes were not downloaded by the available file-fetch path in this audit, so their byte-level hash and ELF program/dynamic sections have not been independently recomputed/inspected.

ChatGPT independently fetched the raw log, C++ source, Python test source, patch diff, README, object bytes and LFS pointer from GitHub. It independently recomputed SHA-256 for the C++ source, Python test and object file. All three match the recorded build values.

## 2. REVIEW_6 publication record

The first REVIEW_6 upload commit is:

`6e96ba71cd3725579c3a136ba26dac5d6e0c053c` — `Add files via upload`.

Its changed paths are exactly:
- `SCRATCH/TEST_REVIEW/REVIEW_6/README.md`
- `SCRATCH/TEST_REVIEW/REVIEW_6/phase35k_wp0_moe_override.diff`
- `SCRATCH/TEST_REVIEW/REVIEW_6/phase35n-compile-link.txt`
- `SCRATCH/TEST_REVIEW/REVIEW_6/test_wp0_moe_override.py`
- `SCRATCH/TEST_REVIEW/REVIEW_6/wp0_harness.cpp`
- `SCRATCH/TEST_REVIEW/REVIEW_6/wp0_harness.o`

The ELF was added in a subsequent commit:

`2c31ac7d1b8c348da8bc82c2eba1ab2037325bdc` — `Added llvm-pie.elf to TEST_REVIEW_6`.

That commit adds the LFS tracking rule and the LFS pointer. The pointer text is:

```text
version https://git-lfs.github.com/spec/v1
oid sha256:a1c33ba9c6fced01209eb8dc069122449a798f094d9f8ec2ff6d912bcb2a9c88
size 144975448
```

Canonical pointer OID (normalized from the exact fetched pointer):  
`a1c33ba9c6fced01209eb8dc069122449a798f094d9f8ec2ff6d912bcb2a9c88`.

This equals the build log's uppercase SHA-256 after case normalization. The declared size is 144,975,448 bytes = approximately 138.26 MiB. GitHub's API reports 134 bytes for the Git blob because that is the pointer-file size; it is not the LFS payload size.

## 3. Independent artifact identity checks

| File | Retrieved bytes | Independently recomputed SHA-256 | Result |
|---|---:|---|---|
| `wp0_harness.cpp` | 107,056 | `BD780794018FE1E9633558483370B5F995B695717D3863B705E5EAB075827EC3` | MATCH |
| `test_wp0_moe_override.py` | 4,085 | `4AAD1CB7DA160ACABC8ECC23FBB56C17845F422550A020FE75C42B07FA887D7F` | MATCH |
| `wp0_harness.o` | 212,328 | `4785F78502289C29C3A2610C284E3101AC5273713FF6F451CDB74074128FB7D6` | MATCH |
| `llvm-pie.elf` LFS payload | 144,975,448 declared | Pointer OID matches build report; payload not fetched here | METADATA MATCH; BYTES NOT REHASHED |

The source C++ file matches the approved Phase 3.5K post-patch source identity. The test source matches the hash recorded in Phase 3.5L/M/N evidence.

### 3.1 Object-file structure and symbols

The downloaded object is independently parsed as:
- ELF magic present;
- ELF64, little-endian;
- ELF type `ET_REL` (1);
- machine `EM_X86_64` (62);
- 308 section headers.

The symbol table includes:
- undefined `ggml_backend_cpu_buffer_type`;
- undefined `llama_model_load_from_file`;
- the compiler-emitted static object symbol `_ZZ4mainE17cpu_moe_overrides` in the object data sections.

The exact expert pattern string `\.ffn_(up|down|gate|gate_up)_(ch|)exps` is present in the downloaded object's read-only string data. This is direct object-file evidence that the override's code/data reached the fresh harness object, not merely a source-text assertion.

The two undefined symbols are expected external references to be resolved by the final link; their presence alone is not a link failure.

## 4. Patch and Python test review

The 962-byte REVIEW_6 diff has the same Git blob SHA as the previously reviewed Phase 3.5K patch: `e29d0bf248ff1df0c4d4609d1f1efc495a46ce58`. It is the single guarded CPU MoE tensor-buffer override insertion.

The Python source has the expected 4,085 bytes and hash. It is explicitly scoped as a source-contract test, not a C++ runtime test. Its four checks cover one static override declaration, expected regex/CPU buffer/null terminator, assignment inside the `cfg.moe_stream` guard and before model loading, and absence of duplicate/unguarded tensor-buffer override references. This source matches the implementation reviewed in the previous checkpoint.

## 5. Compile/link log review

The uploaded `phase35n-compile-link.txt` is 8,547 bytes according to GitHub's file metadata. The fetched text records the following owner-run command and results:

- WP0 root HEAD: `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`.
- llama.cpp pin: `d2bceda3de6d61429b885f4f012bc983c6dcfd50`.
- Patched source: 107,056 bytes and SHA-256 matching the independently fetched source.
- PS5 SDK revision: `b83202be73e930050e00de0f1b4d9ec46c0391bf`; fork HEAD `88d6e41ec7ee7e76d871ff14cd78b5cc4c8e5989`.
- Compiler: Ubuntu clang 18.1.3, target `x86_64-sie-ps5`.
- Linker version: Ubuntu LLD 19.1.1; CMake 3.28.3; Ninja 1.11.1.
- The patched `wp0_harness.cpp` compile command is printed in full and reports `COMPILE_EXIT_CODE=0`.
- Five compiler warnings are printed at lines 390, 391, 722, 1061 and 1339. Gemini labels them pre-existing. No warning is emitted at the newly inserted override lines. However, no before/after baseline compiler log is included, so the claim that all five are historically pre-existing is not independently proven by a comparative build log.
- The log reports six llama.cpp static archives, runtime objects, SDK heap library and stubs reused from `review3-linkonly-20261230T011421Z`. This was not a clean rebuild of every dependency from source.
- `LINK_EXIT_CODE=0`; the linked ELF's reported size and SHA-256 match the LFS pointer metadata.

**Missing link provenance:** The submitted log contains the compile `CMD:` line, but does not print the exact linker command line or complete linker invocation. It records the linker phase, reused archive count, exit code and output metadata. Obtain the exact link command and verbose link response/command file to make the link fully reproducible and audit its inputs.

### 5.1 Source header note

The uploaded `wp0_harness.cpp` still has the original Rev3.1 header note saying it was “NOT compiled, linked, deployed, or runtime-tested on PS5.” The compile/link log now contradicts the “not compiled/linked” portion. This is a stale source comment, not evidence that the compile did not happen. Do not edit the source under this documentation audit; correct the historical note only in a separately reviewed source revision, with a new source hash/build if required.

## 6. ELF payload and limits of this review

The GitHub pointer declares the full 144,975,448-byte LFS object and an OID identical to the hash reported by the local build log. This is consistent with the user's 138 MB observation. However, the available GitHub file-fetch response yielded the 134-byte pointer text, not the LFS payload bytes. The actual ELF bytes therefore have not been independently parsed here.

Still required for full unsigned artifact closure:
1. Obtain the raw LFS payload in a form accessible to an independent reviewer, or obtain trustworthy local tool output generated directly from the payload.
2. Inspect ELF header, program headers, sections, dynamic segment, DT_NEEDED libraries, imports/exports, and PS5 identity/ABI expectations.
3. Independently recompute the ELF SHA-256 from the payload and compare it with the LFS OID and build log.
4. Provide the exact linker command line and link inputs/response file. Reconcile reused archive/object hashes to the referenced REVIEW_3 link-only build.
5. If the five warnings must be called pre-existing, supply the baseline compiler warning output or qualify them as owner-classified, not independently baseline-proven.

Suggested owner-side inspection output: `llvm-readobj --file-headers --program-headers --sections --needed-libs --symbols <llvm-pie.elf>`, plus `llvm-nm -u <llvm-pie.elf>` and a `sha256sum` of the actual file. Preserve the complete command output in REVIEW_7 or a new audit folder.

## 7. Boundary status and next gate

The log reports:
- `SIGNED=NO`
- `PACKAGED=NO`
- `ENV_EDITED=NO`
- `INSTALLED=NO`
- `PS5_LAUNCHED=NO`
- `COMMIT_PUSH=NO`

The uploaded artifacts and GitHub commits do not show a signed package or console launch. Production title `PPSA99575` remains outside scope.

**Current gate: partial pass on compile/source/object; final unsigned ELF audit remains open.** The next step is to provide exact linker invocation and ELF inspection/hash outputs. Do not sign, package, edit environment/configuration, install or launch until the unsigned artifact audit closes and separate explicit owner approval is obtained.

The 16 configuration combinations, 40 lifecycle cycles, total GPU allocation stability, APR hardware activity, corrected model load, seq0-to-seq1 clone, M4 generation and cleanup still remain unverified after this compile.
