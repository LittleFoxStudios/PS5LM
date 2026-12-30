# WP0 Phase 3.5P — read-only unsigned ELF audit (owner report)

**Date:** 2026-12-30  
**Repository:** LittleFoxStudios/PS5LM (documentation record)  
**Evidence repository:** LittleFoxStudios/GPT / REVIEW_6 (build/source package)  
**Build ID:** `phase35n-compilelink-20261230T033520Z`  
**Owner-side report:** `wsl_phase35n_elf_readobj.txt`  
**Owner-reported report size:** 9,373,044 bytes; 423,044 lines  
**Owner-reported generation time:** 2026-12-30T04:39:42Z  
**Scope:** Read-only inspection of the unsigned PS5-target `llvm-pie.elf`. No install or launch.

## 1. Disposition

**OWNER-REPORTED READ-ONLY ELF AUDIT: PASS.** The owner's supplied results report matching file size and SHA-256, PS5 module dependencies, no `PT_INTERP`, expected WP0 symbols and a full expanded linker command line.

**Independent report read-back: PENDING.** The raw 9,373,044-byte `wsl_phase35n_elf_readobj.txt` was not present in the linked REVIEW_6 directory listing and was not available as a current conversation/library attachment when this checkpoint was prepared. The detailed findings below are therefore recorded as owner-supplied audit results; ChatGPT has not independently inspected the 423,044-line report or the actual 144,975,448-byte ELF payload.

The previously fetched REVIEW_6 LFS pointer declares the same ELF size and SHA-256 that the owner now reports from `sha256sum`. The pointer-to-build-hash equality was independently checked in Phase 3.5O; the payload's actual bytes were not downloaded in that review.

## 2. Artifact identity (owner report)

- Path: `/home/josh/src/PS5LM-wp0/build/wp0-phase35n-compile-link/phase35n-compilelink-20261230T033520Z/artifacts/llvm-pie.elf`
- Size: 144,975,448 bytes (approximately 138.26 MiB).
- SHA-256: `A1C33BA9C6FCED01209EB8DC069122449A798F094D9F8EC2FF6D912BCB2A9C88`.
- `file` output: ELF 64-bit LSB PIE executable, x86-64, SYSV, dynamically linked, with debug info, not stripped.
- Owner reports `INTEGRITY=PASS`.

These size/hash values are consistent with the LFS pointer previously inspected in REVIEW_6.

## 3. Linker invocation (owner report)

The owner reports that the complete expanded `prospero-lld` command is on line 16 of `wsl_phase35n_elf_readobj.txt` and that no response file was used.

The summarized command contains:
- PS5 PIE unwind linker script and `--eh-frame-hdr`;
- `--wrap` / `--defsym` compatibility shims;
- RADV and application version scripts;
- `--exclude-libs=ALL`, `--why-extract`, and entry point `_start`;
- whole-archive inclusion of `libvulkan_radeon.ps5.a`;
- six reused `cmake/llama/*.a` archives;
- PS5LM compatibility and heap archives;
- generated AGC/AGC Driver/Ampr stubs;
- C++ runtime, ABI, unwind, compiler builtins and platform archives;
- SDK target shared libraries passed with `--as-needed`.

The exact argument vector has not been independently read from line 16 because the raw report is not yet retrievable in this review. The list above is the owner's summary, not a verbatim transcription.

## 4. ELF structure and dependencies (owner report)

Reported `llvm-readobj` header fields:
- ELF class: `elf64-x86-64`.
- Endianness: little-endian.
- OS/ABI: System V (0x0).
- Type: `SharedObject (0x3)`, i.e. ELF `ET_DYN`; this is compatible with a PIE executable and is not, by itself, evidence of a Linux shared library.
- Machine: `EM_X86_64 (0x3E)`.
- Entry: `0x120`.
- Program headers: 5.
- Section headers: 34.
- Section-name string table index: 32.

The owner reports zero `PT_INTERP` / `.interp` hits. That means the ELF does not declare a conventional Linux dynamic-loader path; the result is consistent with the PS5's platform loading model, but this fact alone does not prove runtime compatibility.

The eight reported `DT_NEEDED` modules are:
1. `libSceAgc.prx`
2. `libSceAgcDriver.prx`
3. `libSceAmpr.prx`
4. `libSceLibcInternal.sprx`
5. `libSceNet.sprx`
6. `libScePosixForWebKit.sprx`
7. `libSceVideoOut.sprx`
8. `libkernel.sprx`

The owner reports zero Linux `.so` entries in `NeededLibraries`.

## 5. Symbols (owner report)

The report is said to contain 45,028 `Symbol {` entries, including:
- `ggml_backend_cpu_buffer_type`;
- `llama_model_load_from_file` and `llama_model_load_from_file_ptr`;
- `wp0_probe_graph_alloc_reset`;
- `wp0_probe_fused_kv_rows`;
- `wp0_probe_graph_alloc_snapshot`;
- `wp0_probe_seq_fingerprint`;
- `wp0_probe_kpool_bookkeeping`;
- `_start`.

Reported line numbers in the large readobj report are recorded in the owner's source message. They have not been independently confirmed against the raw text.

## 6. Safety boundary

Owner reports the following final flags:
`READ_ONLY=YES SIGNED=NO PACKAGED=NO ENV_EDITED=NO INSTALLED=NO PS5_LAUNCHED=NO`.

**Do not install or launch this `llvm-pie.elf` on the PS5. It is unsigned.** The unsigned ELF audit does not authorize signing, fSELF conversion, staging, archive creation, installation or launch. The production title `PPSA99575` and `D:\\CODEX\\PS5LM` remain untouched.

## 7. Progression and next authorization gate

- Phase 3.5K–M: minimal CPU MoE override and host-test audit closed with the preserved historical WSL hash-manifest limitation.
- Phase 3.5N: Gemini reports fresh PS5-target harness compile and fresh unsigned link; source/object identities and the ELF LFS pointer metadata were independently checked in Phase 3.5O.
- Phase 3.5P: owner reports read-only unsigned ELF inspection PASS, including ELF headers, no `PT_INTERP`, eight PS5 runtime dependencies, WP0 symbols and exact expanded linker command line.
- Remaining reviewer evidence gap: place the raw 9.37 MB `wsl_phase35n_elf_readobj.txt` in REVIEW_6/REVIEW_7 or provide an accessible file link so the full command line and report findings can be read back independently. This is required to upgrade the report from owner-reported to independently read-back verified.
- Next proposed gate, requiring a separate explicit owner approval: signing/fSELF conversion and staging for isolated title `PPSA99576` only. Optional ShadowMountPlus mode-`0755` ZIP packaging must be explicitly included or excluded in that approval.
- Installation and console launch remain separate approvals and are not authorized by a signing/staging approval.
- Full WP0 runtime acceptance remains open: corrected model load, sequence clone, M4 append/generation, cleanup/seq0 invariant, 16 parameter combinations, 40 lifecycle cycles, total GPU allocation stability and APR hardware activity.

This checkpoint does not claim that the unsigned ELF has been installed, launched, or runtime-tested.
