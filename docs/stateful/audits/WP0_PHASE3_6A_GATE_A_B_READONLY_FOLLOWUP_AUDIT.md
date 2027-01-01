# WP0 Phase 3.6A — Gate A/B Read-Only Follow-up Audit and Parser Failure Reconciliation

**Date:** 2027-01-01  
**Repository / documentation branch:** `LittleFoxStudios/PS5LM`, `stateful/v0.13.0-restart`  
**Reviewed documentation parent:** `0cbbaea82ae65db6ef363c6ad350ae342f641571`  
**Owner/Gemini local diagnostic root:** `/home/josh/src/PS5LM-wp0-r26-diag` (reported; not directly accessed by ChatGPT)  
**Reported local root HEAD:** `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`  
**Reported llama.cpp submodule HEAD:** `d2bceda3de6d61429b885f4f012bc983c6dcfd50`  
**Primary owner-supplied evidence:** `GATE_A_EBOOT_IMPORTS.zip`

## 1. Executive disposition

**Gate A: OPEN / NOT CLOSED. Live APR activation: NO-GO.** The supplied import-extraction script did not enumerate valid ELF imports or NIDs. Its empty CSV/JSON are parser failure output, not evidence that the ELF has no imports. The local source report identifies nine distinct APR-related functions called in source, but those are not nine verified ELF imports. A separate source-level APR wait audit reports four synchronous/unbounded wait call sites, with two ignored return codes and no source-level timeout/cancel/abort/status-query recovery. Exact SDK and firmware 13.60 API semantics remain unverified.

**Gate B: PARTIAL.** Local PPR packager files and `scripts/build-app.sh` are reported present, but exact provenance against upstream PR #128, SDK/toolchain identity, a PPR-specific `eboot-ppr.bin`, donor package identity/passcode, PlayGo metadata, firmware 13.60 install/rollback route and actual destination-filesystem headroom remain open or unverified.

**PREAD accounting correction:** the local `stats_file` member is reported as an accumulating cache-object counter with no per-M4 reset identified. The 56,283.42 ms read summary is not an M4-only timing metric and must not be attributed as such.

No source/config/build/package/console mutation is authorized by this report. The earlier owner approval was for read-only Gate A/B inspection only.

## 2. Evidence provenance and reviewer boundary

### 2.1 Supplied bundle

ChatGPT reopened all four ZIP members and recalculated their hashes:

| Member | Size | SHA-256 |
|---|---:|---|
| `GATE_AB_READONLY_RAW.txt` | 14,208 B | `d452fa85b65b1ad39b108d282f0a6cd0b30ab34dd41b2fcfb696af6dbe0aa56f` |
| `GATE_A_EBOOT_IMPORTS.csv` | 40 B | `bbc725bffa50aac64ba35fcc74337afe73b48cafaacc44386683b03888aebe56` |
| `GATE_A_EBOOT_IMPORTS.json` | 592 B | `9a4fa3f31d737dbe376f343f113fc726a70fd92df0de38ce8e5c076133793ec5` |
| `gate_ab_readonly_audit.sh` | 7,466 B | `59cf733676f8b54e95c4b8a5d192929dc4280da6fa22c385e89bcd61bd6ea74d` |

The raw report timestamp is `2027-01-01T11:09:30Z`. It reports the diagnostic root HEAD and llama.cpp submodule SHA shown above.

### 2.2 Classification

- **OWNER-REPORTED:** local WSL source paths, line numbers, file hashes, ELF size/hash, Ghidra search result, local packager inventory, environment variables and console `statfs` snapshot. These are taken from the supplied raw report; ChatGPT did not directly access that WSL worktree or the physical console.
- **FACT — bundle readback:** the archive contents, exact empty CSV/JSON output, audit-script control flow and the archive-member SHA-256 values above were independently inspected in this session.
- **EXTERNAL REPORT:** the current GhidraProspero README describes a PS5 Prospero ELF/SELF loader for ABI v2/v3, import grouping from `DT_SCE_IMPORT_LIB_1`, NID naming through `data/nid_db.xml`, `.sce_dynlib_data` as a `PT_LOAD` segment with no access flags, and Ghidra 12.0+ as a requirement. See [GhidraProspero](https://github.com/shadps5-emu/GhidraProspero).
- **INFERENCE:** the zero-import result is caused by invalid address translation in the supplied parser. It cannot be used to infer absence of imports.
- **UNVERIFIED:** raw NIDs, ELF import library names, exact SDK export matches, firmware 13.60 export compatibility, physical APR activation, and exact PPR install feasibility.

The report identifies REVIEW_45 `eboot.elf` as 67,116,792 bytes with SHA-256 `108e1bae10323cfcfe1070b074e4220214710ef3c5d7d8e3878808f4bd593cc3`. This ELF itself was not included in the ZIP, so ChatGPT did not independently rehash or parse its bytes.

## 3. Corrected PREAD / MoE read-counter scope

The local source report gives these locations in `src/llama-moe-cache.cpp`:

- `stats_file` member: line 481.
- Accumulation sites: lines 1531–1535, 2210–2214 and 2237–2242.
- Log emission: lines 2319–2321.
- Result-field copy: lines 2356–2359.

The inspected source report found no per-M4 reset of this accumulator. The run log's `19,072 calls / 317,649 ranges / 95,275.61 MiB / 56,283.42 ms` therefore represents the accumulated read total for the owning cache object, not a phase-local M4 timer. This does not negate the separately recorded 82.4267 s M4-prefill duration; it means the read accumulator cannot apportion that phase into PREAD, expert-cache work, compute, or synchronization. A proper phase breakdown would require new evidence and is outside this documentation checkpoint.

## 4. Gate A — ELF import/NID parser failure

### 4.1 What the supplied parser emitted

The report gives:

- ELF file length: 67,116,792 bytes, ending at offset `0x4001ef8`.
- `DT_STRTAB=0x4062c60` (size 5,857).
- `DT_SYMTAB=0x4064348`.
- `DT_JMPREL=0x4066418` (size 216).
- `DT_RELA=0x40664f0` (size 649,632).
- Eight dynamic import-library metadata entries were observed, but names were blank.
- `JMPREL_COUNT=0`, `MATCHED_IMPORTS=0`; CSV contained only its header; JSON had `imports: []` and empty library names.

Each dynamic address listed above is beyond the reported file size. In the supplied script:

1. The dynamic tags are stored directly as `strtab_off`, `symtab_off`, `jmprel_off` and `rela_off`.
2. `parse_relas()` returns an empty array when `roff >= len(data)`.
3. The symbol loop calculates offsets from the unadjusted `symtab_off`, so it cannot read symbol records at those offsets.
4. The code conditionally records `sce_dynlib_off` for a `p_type == 0x61000000` match but does not use it to translate the dynamic virtual addresses.
5. Its comment assumes virtual addresses may be file offsets or contained in a special `PT_SCE_DYNLIBDATA` segment. The referenced GhidraProspero loader instead describes `.sce_dynlib_data` as a `PT_LOAD` segment with no access flags.

**Conclusion:** the produced empty import list is a parser artifact. It is not a valid NID audit and is not proof of zero imports. The local WSL report also says Ghidra was not on PATH and no installation was found by the bounded `find /home/josh /opt -maxdepth 3` search. That is a bounded observation, not proof that Ghidra is absent from every machine/path.

### 4.2 Source call targets are not ELF imports

The report lists ten APR/AMPR prototypes. `sceAmprCommandBufferGetCurrentOffset` is declaration-only in the inspected source. It lists nine distinct functions called in source:

1. `sceKernelAprResolveFilepathsToIds` — line 1913.
2. `sceKernelAprGetFileSize` — line 1915.
3. `sceKernelAprSubmitCommandBufferAndGetId` — lines 2087 and 2110.
4. `sceKernelAprWaitCommandBuffer` — lines 1986, 2022, 2130 and 2370.
5. `sceAmprCommandBufferConstructor` — line 1830.
6. `sceAmprAprCommandBufferConstructor` — line 1831.
7. `sceAmprCommandBufferSetBuffer` — line 1832.
8. `sceAmprAprCommandBufferReadFile` — line 1839.
9. `sceAmprCommandBufferReset` — lines 2079 and 2102.

These are local source call targets only. Without a valid ELF import/stub/relocation decode, they cannot be promoted into an actual binary import list, library mapping or NID table.

## 5. APR wait handling — source-level recovery blocker

The supplied source excerpts report four `sceKernelAprWaitCommandBuffer` call sites in `src/llama-model.cpp`:

| Line | Context | Return-code handling |
|---:|---|---|
| 1986 | shutdown drain of pending prefetch bank | ignored |
| 2022 | reuse/drain pending prefetch bank | ignored |
| 2130 | matching prefetch bank wait | captured and checked; bank invalidated on error |
| 2370 | synchronous APR wait path | captured and accumulated; subsequent handling exists in surrounding path |

The owner report states that each wait is synchronous/unbounded and executes while the relevant mutex is held. The shutdown path locks the mutex, shuts down the copier, drains pending bank command IDs, then clears bank state; pool-release ordering is after the drain in the inspected source. The source search found no timeout, cancellation, abort or status-query primitive in that inspected path.

**Safety interpretation:** do not free or reuse Direct Memory merely because an external watchdog reports a long wait. If DMA may still reference that memory, a timeout at the caller does not prove ownership has returned. A safe recovery design must be grounded in exact SDK/firmware semantics for command completion, process exit, failed waits and memory ownership.

**Still UNVERIFIED:** whether the matching SDK/FW13.60 exports provide a documented bounded wait, cancellation or safe abort mechanism; what happens on a never-returning wait; and whether the source call actually reaches the expected firmware import. Keep live APR activation NO-GO until the import table, export compatibility and ownership/recovery disposition are proved.

## 6. Gate B — PPR packager, SDK, storage and model-path evidence

### 6.1 Local packager presence

The owner/Gemini report finds these six files under the diagnostic worktree's `tools/pprpack/`:

| File | Reported SHA-256 |
|---|---|
| `Makefile` | `54c2b625ee56610e916c46ba61151cf645322aea09263a2f29baa26e6483cd06` |
| `README.md` | `da857f8b1011d3986dbc91eabf6045299ad33eb6cad9bb74d63503ac99c48c22` |
| `crypto.c` | `a977e62d1c8af473b3559920df46595fd3e869ff2b146b0fe56336c63d7f1fef` |
| `crypto.h` | `2bcd3e125090c4155273540fe496ca393059ddbbf336e28722649a16f5fe1070` |
| `pprpack.c` | `d9d4d4ceb1560b29d19ee8230d1d14b427fea17ebdc5e8a28671d179ecbef1df` |
| `pprpack.py` | `0591a1585198690b83afead2664e22d2b06787d6597c8f323bcb9ac571ce75a7` |

The local `scripts/build-app.sh` is also reported present. The audit did not compare these local files against the exact upstream PR #128 blobs, establish their source commit, or run the packager. Local presence is therefore established only as an owner/Gemini-reported inventory, not provenance or operational readiness.

### 6.2 PPR executable, donor and toolchain

The bounded worktree search did not find `eboot-ppr.bin` or a donor `.pkg`. The WSL shell reported Python 3.12.3 and no `PS5_PAYLOAD_SDK` or `PKGFMT_DIR` environment variables. Those facts do not prove that SDK components, toolchain files, `pkgfmt` or donor material are absent elsewhere. The exact SDK revision, PPR-specific signing route, generated PPR executable, donor ContentID/passcode and PlayGo metadata are still UNVERIFIED. No `make`, packer, signing tool or package tool was run as part of this review.

Do not conflate the native packer, Python donor-based packer, generic fPKG tooling, PFS/FFPFSC, Kraken mounts or AMPR asset packs. A normal `eboot.bin` is not a substitute for the distinct PPR-specific `eboot-ppr.bin` without direct evidence.

### 6.3 Console storage

The owner/Gemini report gives a `statfs` snapshot for `/data/homebrew`:

- Total: 673,863,368,704 B.
- Free: 187,077,165,056 B.
- Available: 126,830,182,400 B (approximately 118.12 GiB).
- Target model file: 22,822,007,232 B (approximately 21.25 GiB).

The model-copy estimate suggests the snapshot may be promising for a multi-copy plan, but this is not a storage PASS. The audit did not measure the filesystem backing `/data/PS5LM` or the actual PPR installation destination, nor its quota/namespace semantics, temporary installer workspace, package coexistence or rollback overhead. Obtain exact read-only filesystem identity, free and available bytes for both source and destination paths before any later storage decision.

### 6.4 Proposal-only model path allowlist

The report finds the current exact model path pinned in `wp0_shared_config.hpp` at lines 19–20 and defaulted at line 31, with validation/CLI checks at lines 354, 481, 581 and 584. Existing tests at lines 111, 173, 176, 179, 328, 334, 337, 339 and 358 cover the existing path.

The smallest proposed path set is exact-string allowlisting of:

- `/data/PS5LM/models/Qwen4-35B-A3B-RP-Uncensored.i1-IQ2_XS.gguf`
- `/app0/models/Qwen4-35B-A3B-RP-Uncensored.i1-IQ2_XS.gguf`

This is **PROPOSAL ONLY**. Before any patch is separately approved, trace model path validation, final config merge, model identity size/hash verification and every model-open/resolver path. Tests must cover both accepted literals and reject all other paths. No source/header/test/config change was made.

## 7. Updated gate matrix

| Item | Result | Evidence status |
|---|---|---|
| `stats_file` phase scope | Cumulative cache-object accumulator; not M4-only | Owner-reported local source excerpts |
| REVIEW_45 ELF identity | Size/hash reported | Owner-reported; ELF bytes not supplied for independent hash |
| Actual ELF APR import/NID table | **NOT PRODUCED** | Parser output invalid |
| Nine APR source call targets | Identified | Owner-reported grep/line excerpts; not binary imports |
| APR wait return handling | Two unchecked, two checked; synchronous/unbounded | Owner-reported local source excerpts |
| Exact SDK/FW13.60 exports | OPEN | Not supplied |
| Local PPR packager/build script presence | Found | Owner-reported inventory |
| PPR packager provenance | OPEN | No exact upstream comparison |
| PPR-specific `eboot-ppr.bin` | Not found in bounded search | Not proof of global absence |
| Donor .pkg / ContentID / passcode | OPEN | Not supplied/found in bounded search |
| SDK/toolchain identity | OPEN | Environment vars unset; no version proof |
| Firmware 13.60 PPR install/rollback | OPEN | No exact route evidence |
| Actual PPR destination storage | OPEN | Only `/data/homebrew` snapshot supplied |
| `/app0` path allowlist | PROPOSAL ONLY | No patch applied |
| Live APR activation | **NO-GO** | Import/export and wait recovery blockers |

## 8. Next read-only work

1. Decode imports with Ghidra 12.0+ and GhidraProspero in an already available environment, or fix the parser to map dynamic virtual addresses through the actual ELF segment layout. Produce every raw NID, import library, stub/relocation address and source call relationship.
2. Compare every imported NID with the exact matching PS5 SDK exports and firmware 13.60 export material. Preserve unresolved NIDs as unresolved.
3. Establish APR wait/submit/completion semantics and safe buffer ownership/recovery from exact SDK docs and firmware exports. Do not invent a timeout/cancel API or free possibly DMA-owned memory.
4. Verify local `tools/pprpack` file provenance against exact PR #128 source blobs; identify SDK and signing tool versions from existing records; inspect (do not create) PPR executable, package layout and PlayGo metadata; establish authorized donor metadata without publishing secrets.
5. Read current storage measurements for `/data/PS5LM` and the real PPR destination, including temporary install and rollback peak needs.
6. Keep the exact `/data` + `/app0` path list as a design proposal until the complete model identity and final-path validation flow is audited.

## 9. Scope and actions

The prior owner approval covers read-only Gate A/B inspection only. This checkpoint records evidence and does not widen that approval.

No source/header/test/build-script edit, runtime config edit, path allowlist change, test, build, signing, packer execution, package creation, transfer, installation, deployment, mount/service modification, console launch/cleanup, additional PREAD/APR run or live APR activation was performed or authorized. Keep `PPSA99575` and the protected `/home/josh/src/PS5LM-wp0` worktree untouched. Production Stateful integration remains unapproved.

**ChatGPT actions for this review:** read the supplied ZIP and verify its four member hashes; read the relevant GitHub docs/branch and current GhidraProspero README; prepare documentation changes only. ChatGPT did not directly inspect the local WSL source tree, REVIEW_45 ELF bytes, SDK or physical console.
