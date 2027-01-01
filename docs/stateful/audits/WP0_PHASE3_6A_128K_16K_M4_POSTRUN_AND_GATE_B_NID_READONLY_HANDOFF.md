# WP0 Phase 3.6A — 128K / 16K Output / 16K M4 PREAD Run Result and Gate A/B Read-Only Handoff

**Date:** 2027-01-01  
**Repository / branch reviewed:** `LittleFoxStudios/PS5LM`, `stateful/v0.13.0-restart`  
**Parent documentation checkpoint:** `3d04b7779db55df3ae9b7a8504d9c2e201eb31ec`  
**Run evidence packet:** [LittleFoxStudios/GPT — WP0_128K_16K_M4](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/WP0_128K_16K_M4)  
**Run evidence packet commit read during review:** `LittleFoxStudios/GPT/main` at `91cd5488bc03a91337a04266e5dc7ffc1d8c0aeb`  
**Run ID:** `wp0-128k-16k-m4-20270101T101222Z`  
**Target:** `PPSA99576` only; ShadowMount+ log records PID 94 and app_id `0x00000018`.

## 1. Executive disposition

**Dimensioned result:** normal-path functional, configuration, forced-output, sequence-invariance and seq1-cleanup checks PASS for this one transaction. The strict combined-latency gate FAILS. The harness transaction and summary therefore remain `ok=false`, `overall_verdict="FAIL"`, `exit_code=1`, `reason="latency_ge_15s"`.

This is not a full WP0 acceptance. JSONL reports `completed_ok_tx_count=0` of `required_tx_count=56`; the full matrix and lifecycle-cycle requirements remain incomplete.

**Next authorized work:** read-only Gate A NID/export verification plus APR wait-recovery assessment, and read-only Gate B PPR packaging / firmware 13.60 feasibility research. These investigations are authorized but not yet completed. They do not authorize source/config changes, packer execution, build, signing, packaging, installation, transfer, launch, APR activation or another hardware run.

## 2. Run evidence and provenance

### 2.1 GitHub evidence independently inspected by ChatGPT

The following are direct readbacks from the published packet:

- The JSONL file parses as 2,014 JSON records, with zero parse errors.
- Its `selector_config` selects context 131,072, output 16,384 and M4 16,384 from the environment.
- Its `effective_config` reports `eff_n_ctx=131072`, `eff_n_ctx_seq=131072`, `n_seq_max=2`, `kv_unified=1`, `n_batch=256`, `n_ubatch=256`, and configured MoE cache budget 5,905,580,032 bytes (5,632 MiB). `moe_actual_alloc_bytes` is explicitly `UNVERIFIED`.
- The before/after app-args files have the same Git blob SHA and are therefore byte-identical in the published packet. The JSONL `shared_config` hash is `b106dd7be85b00cf1494aa7e26116296eadd1757acbdd4351965682619b3c8fc`.
- The published environment diff changes only RUN_ID, LOG, JSONL, CTX_TIER, OUTPUT_TIER and M4_LEN.
- All 1,687 `llama_log` JSONL records report `is_alloc_fail=false`, `is_dev_loss=false` and `is_graph_err=false`.
- The ShadowMount+ post-run log identifies the process as `PPSA99576 pid=94 app_id=0x00000018`, started at 15:50:07 and stopped at 16:11:11 on 2027-01-01. It records firmware 13.60 and ShadowMount+ v1.7beta7.
- The model loader log confirms APR resolver failure for the loose `/data/PS5LM/models/...` path (`rc=0xffffffff`, invalid ID) and fallback to PREAD, with the reported model file size `22822007232` bytes.

**Owner-reported, not independently rehashed from the packet:** local REVIEW_47 `eboot.bin` size/hash match (`66,538,575` bytes; SHA-256 `30be5a9d439ed0eccb894d78fd93adce387a972fc67e5a9b2dd8dda3f121e8af`), pre/post `env.txt` SHA-256 values and their preservation procedure. The binary itself was not included in the packet, so ChatGPT did not independently hash its bytes.

### 2.2 Transaction result

| Metric | Published result | Disposition |
|---|---:|---|
| Requested / generated tokens | 16,384 / 16,384 | PASS — forced stress generation |
| Unified-KV cells | 131,008 / 131,072 | PASS — 64 nominal cells remain |
| Shared prefix | 98,240 cells | Recorded; shared, not two independent 128K allocations |
| M4 append | 16,384 tokens | PASS |
| Clone equivalence | true | PASS |
| Seq0 tensor / fingerprint / Kpool match | true / true / true | PASS |
| Seq1 refresh / empty after cleanup | true / true | PASS |
| Cleanup attempted / verified | true / true | PASS |
| Allocation failure / device loss / graph error | 0 / 0 / 0 | PASS |
| Discrete DM samples | 317; invalid 0 | Sampled only |
| Minimum sampled largest-free-block value | 3,110,076,416 B (about 2.8965 GiB) | Sampled result only |
| Actual MoE allocation | UNVERIFIED | OPEN |
| Total GPU allocation stability | UNVERIFIED | OPEN |
| Continuous 0.75 GiB Direct Memory reserve | UNVERIFIED | OPEN |

Because `suppress_eog=true`, 16,384 generated tokens prove the forced token-count stress path, not natural EOS behaviour or output quality. The fixture is low-diversity: `m4_unique=96`, `m4_diversity=0.0059`. Record this when interpreting the stress result.

### 2.3 Latency result

The transaction record reports:

- `clone_us=26608` (0.0266 s)
- `m4_prefill_us=82426681` (82.4267 s)
- `first_token_us=44033` (0.0440 s)
- `combined_sec=82.4973`
- Required threshold: strictly less than 15.0 s
- Result: `latency_ok=false`, `reason="latency_ge_15s"`

The 15-second predicate measures clone + M4 prefill + first token; it is not the duration of full output generation. It is evaluated after normal-path generation, seq1 cleanup and seq0 verification. The latency failure did not interrupt this run's normal path.

### 2.4 PREAD / MoE read accounting — do not over-attribute

The run log reports a model-file read summary:

```text
llama_moe_cache: read from file: 19072 calls, 317649 ranges,
95275.61 MiB in 56283.42 ms (1692.78 MiB/s)
```

This is strong evidence that the run performed substantial MoE model-file reads on the PREAD fallback path. However, **it does not establish that 99.91% of the 82.4973-second combined metric, or all of the 82.4267-second M4 prefill phase, was PREAD time.**

The upstream PR #128 implementation stores these read counters in the MoE-cache `stats_file` accumulator and prints the resulting totals; the accumulator is not visibly reset per M4 phase in that upstream patch. Gemini must verify the exact local overlay's counter lifetime and scope. Unless the local source proves phase-local accounting, the 56.28342-second value must be treated as a cache/context-lifetime aggregate, not as an M4-only timer. The M4-prefill timer itself includes all work measured inside that phase.

**Required next analysis:** separate per-phase prompt-prefill compute, synchronous PREAD reads, expert-cache fill/upload, synchronization/wait time and model-load time using existing logs/source/instrumentation. Do not infer those components from the APR resolver failure alone. No new benchmark or instrumentation patch is authorized by this handoff.

## 3. Memory and capacity qualifications

- The sampled minimum of 3,110,076,416 B is approximately 2.8965 GiB, above the 0.75 GiB threshold at the observed sample points.
- The recorder takes discrete point-in-time samples. It does not establish an intra-call hardware high-water mark or continuous reserve.
- `moe_actual_alloc_bytes` and `total_gpu_alloc_stability` remain explicitly `UNVERIFIED`. The configured 5,632 MiB MoE cache budget is not proof of actual allocation.
- Unified-KV occupancy was 131,008 of 131,072 cells, leaving only 64 nominal positions. The evidence describes a shared prefix, not two independent 128K allocations.
- One transaction does not satisfy the 16 combination cases or 40 lifecycle cycles.

## 4. Gate A — offline NID verification and APR wait-recovery handoff

**Authorization:** APPROVED READ-ONLY. Not yet completed. No binary modification, source/config edit, rebuild, package or live APR activation.

### 4.1 Exact input and analysis environment

Use the plain REVIEW_45 `eboot.elf` as the primary offline analysis input:

- Expected SHA-256: `108e1bae10323cfcfe1070b074e4220214710ef3c5d7d8e3878808f4bd593cc3`.
- Confirm the hash on the local copy before loading it.
- Use Ghidra 12.0+ with the GhidraProspero extension from [shadps5-emu/GhidraProspero](https://github.com/shadps5-emu/GhidraProspero).
- Save the exact Ghidra version, plugin release/commit and plugin file hash.

The plugin README describes a Prospero ELF/SELF loader for ABI v2/v3 and places imports under libraries using `DT_SCE_IMPORT_LIB_1`; its NID Resolver names database-known NIDs from `data/nid_db.xml`. This is a parser/resolver aid, not proof that a name is exported by firmware 13.60.

### 4.2 Import-table deliverable

Enumerate the imports actually present in REVIEW_45's ELF import metadata, expected by the existing audit to be nine APR imports: five from `libSceAmpr.prx` and four from `libkernel.prx`. Do not hardcode the count if the ELF says otherwise; explain every discrepancy.

For every import, record:

1. Import library/module identifier and exact library name.
2. Raw NID value (hex), resolver label if available, and whether the label is database-derived or independently confirmed.
3. Import/stub/PLT address, relocation/import-record relationship, and all relevant call sites.
4. Whether the call site reaches the dynamic import entry or a local failure stub.
5. Matching SDK export entry and (where available) firmware 13.60 export entry, with exact source file/version/hash.

**Cross-check:** upstream PR #128's 0041 patch declares six `sceAmpr*` prototypes, but `sceAmprCommandBufferGetCurrentOffset` appears only as a declaration in that patch and has no call reference there. This is a reason to count actual ELF imports and references rather than treating every header declaration as an imported symbol. Verify the local source overlay independently.

Keep unresolved NIDs raw and unresolved. A Ghidra database label, `NEEDED` library entry or linker `--stub` argument alone is not target firmware export proof.

### 4.3 APR wait-recovery assessment

Inspect the exact local 0041-derived implementation and all call sites of `sceKernelAprWaitCommandBuffer`, `sceKernelAprSubmitCommandBufferAndGetId`, and APR command-buffer APIs.

Report:

- Every synchronous wait location and the thread/callback context in which it executes.
- Whether wait return codes are checked and what happens after a failed wait.
- Shutdown/drain ordering, ownership of each in-flight command ID and Direct Memory buffer, and which cleanup actions occur before/after the final wait.
- Whether the SDK documents a timeout, cancellation, abort, status-query or other bounded recovery API; verify availability in the exact SDK/firmware export material rather than assuming one exists.
- Behaviour for invalid/stale IDs, failed submit, partial submit, device loss, process exit and a wait that never returns.
- Whether a watchdog can safely report a hung wait without freeing memory still potentially owned by DMA.
- A ranked set of design options and explicit NO-GO conditions. Do not implement any option.

If the only available primitive is an unbounded wait, say so. Do not invent a cancellation function, swallow an error or propose releasing DMA memory while a command may still reference it.

### 4.4 Gate A exit

Return the import table as CSV/JSON plus a short evidence report containing raw NIDs, library IDs, call-site/stub analysis, exact SDK/FW13.60 comparisons, unresolved rows, plugin/export-source hashes and the APR wait-recovery assessment. Gate A remains PARTIAL PASS / OPEN until all required imports and target exports are accounted for and the wait-recovery blocker has a documented disposition. Live APR activation remains NO-GO.

## 5. Gate B — read-only PPR packaging and firmware 13.60 feasibility handoff

**Authorization:** APPROVED READ-ONLY RESEARCH. No packer execution, dry-run that writes files, build, signing, package creation, install, transfer, launch, console cleanup or APR activation.

### 5.1 Upstream reference facts to verify against the local checkout

PR #128 in [cobanov/PS5LM](https://github.com/cobanov/PS5LM/pull/128), merged as `cc114dfad4bb31ce7b8f8cc5f7e5ef856b558bbb`, adds the 0040/0041 APR path and `tools/pprpack`.

Read-only GitHub review of that PR's current files found:

- `tools/pprpack/README.md` describes packaging a large GGUF plus `eboot-ppr.bin` into a PPR package and mounting the model beneath `/app0/models/`.
- The README says `make -C tools/pprpack` builds the native packer, with Linux and PS5/FreeBSD build targets.
- `scripts/build-app.sh` produces a normal `eboot.bin` and a separate `eboot-ppr.bin` from `eboot.elf`, using different SELF magic values. Do not substitute the existing REVIEW_47 `eboot.bin` without proving equivalence; it is not the PPR-specific output.
- Upstream `tools/pprpack/pprpack.py` is a separate Python implementation that imports `pkgfmt` (via `PKGFMT_DIR`; its checked-in default is a developer-specific path).
- The Python packer requires `--donor <reference.pkg>`. Its module documentation describes a small `--mode none` donor with the same ContentID and passcode, from which it takes ContentID-bound key tables and generated `sce_sys` / PlayGo templates. The CLI's default passcode is 32 ASCII zero characters; this is only correct when it matches the donor package's actual passcode. The source calls `pkgfmt.obcc_keys(content_id, passcode)`.
- Keep this Python donor-based packer, the native `pprpack` tool, and any LibUltraPkg/LibProsperoPkg tooling distinct until exact local source/dependency provenance proves a relationship.

Relevant upstream source snapshots inspected:
- [pprpack README](https://github.com/cobanov/PS5LM/blob/main/tools/pprpack/README.md) — blob `75f9cad34913a5e2006f5c9043c58aefdf8fd0ff`.
- [pprpack.py](https://github.com/cobanov/PS5LM/blob/main/tools/pprpack/pprpack.py) — blob `01d48716071ba131167aeb937d04444cfdf4ab04`.
- [build-app.sh](https://github.com/cobanov/PS5LM/blob/main/scripts/build-app.sh) — blob `1ca0d1b67432bbefa6175c6ac55f1da952db6c57`.
- [0041 APR patch](https://github.com/cobanov/PS5LM/blob/main/patches/0041-ps5-apr-prefetch.patch) — blob `defef3a01d1b0b7ad46120f020c75357e13af568`.
- [0040 MoE-stream patch](https://github.com/cobanov/PS5LM/blob/main/patches/0040-moe-stream.patch) — blob `b83c546799347f9ea2b4ca98131fece688432e23`.

### 5.2 Local source, SDK and executable audit

In the designated diagnostic worktree only, inspect without changing files:

1. Determine whether local `tools/pprpack` exists and compare its files, commit, submodules and hashes with the PR #128 sources. Identify any divergence.
2. Inspect `Makefile`, native packer source, Python packer, `pkgfmt` dependency, `PKGFMT_DIR`, Python interpreter/version and required PS5 Payload SDK tools. Do not run `make`, `pprpack`, `pprpack.py`, signing tools or package tools.
3. Record actual SDK version/revision and paths from existing manifests/environment files. Determine which local executable creates SELF files and which SDK/tool version signs the PPR magic.
4. Inspect the local `build-app.sh` equivalent and outputs. Prove whether the reviewed build produced `eboot-ppr.bin`; capture file presence, size and hash from an existing artifact if present. Do not create it.
5. Compare the current REVIEW_47 title manifest against the PPR staging requirements: `eboot-ppr.bin`, `sce_sys/`, required modules/assets and `models/<exact GGUF filename>`.
6. Verify the title ContentID, title ID `PPSA99576`, donor-package identity and passcode requirements. Record provenance and authorization for any donor; do not use or expose unrelated package credentials. Do not assume the 32-zero default is correct.
7. Trace the package metadata and PlayGo construction, including `downloadDataSize` or any equivalent size field. The external issue #164 report's `downloadDataSize >= 256 MiB` observation is from a different firmware 13.00 test and is not an established firmware 13.60 requirement. The inspected Python source uses donor PlayGo templates; determine exactly where any such size field is encoded.
8. Separate PPR PKG from ordinary fPKG, PFS/FFPFSC images, Kraken mounts and AMPR asset packs. Generic fPKG/installer support on firmware 13.60 does not prove that this exact PPR package layout, PPR executable magic and `/app0` model route works.

### 5.3 Firmware 13.60 and install-route feasibility

The published ShadowMount+ run log records firmware 13.60 and ShadowMount+ v1.7beta7. It does not identify the exact active kstuff variant/version or prove a PPR install path.

From existing records only, determine:

- Exact FW 13.60 build and currently installed/running kstuff variant/version.
- Whether the PPR patch/helper required by this PPR format is present and version-compatible; do not load or update any payload.
- Supported install route for this exact PPR package: normal system Package Installer, supported PPR-specific mechanism, or another documented path. Distinguish package installation from mounting a package file.
- Whether ShadowMount+ v1.7beta7 can register/mount this PPR content as expected, and whether any other mount service must be absent. Do not start, stop or reconfigure services.
- What persistent filesystem/read-back evidence proves installation completion. An install task dispatch or success toast alone is insufficient.
- Failure/rollback plan and how the existing PREAD title remains recoverable. No uninstall, cleanup or title mutation is permitted in this research.

Current external 13.60 information is route-specific and mixed. PS5Upload's FAQ describes fake-package support through 13.60 with the latest kstuff in its documented route; this must not be treated as a PPR-specific compatibility guarantee. An independent kstuff-lite issue reports a case where a PKG succeeded through the console's normal Package Installer while programmatic installers failed. Treat it as a warning to verify the precise install method, not as proof about this PPR workflow.

### 5.4 Console storage headroom

The run packet's ShadowMount+ log contains an earlier `statfs` observation for `/data/homebrew`:

- Total: `673,863,368,704 B`
- Free: `187,077,165,056 B`
- Available: `126,830,182,400 B` (about 118.12 GiB)

The target GGUF is `22,822,007,232 B` (about 21.25 GiB). This is a useful recent snapshot, not proof of current available space at `/data/PS5LM` or the future PPR install destination. Re-read the exact filesystem/mount backing `/data/PS5LM` and the package/install target from existing read-only status commands or records. Record both free and available bytes, filesystem identity and timestamp. Do not assume `/data/homebrew` and every app-visible path have identical quota/namespace semantics.

Build a storage ledger for:
- Existing original model under `/data/PS5LM/models` (preserve it for rollback).
- Local/host staging copy, if any.
- PPR package file on console during installation, if applicable.
- Installed PPR title/model content and any installer/PlayGo temporary workspace.
- Existing title files/assets, package overhead and required free-space reserve.
- Rollback copy and read-back verification workspace.

Calculate peak simultaneous storage, not just final installed size. The package and installed model may coexist with the original GGUF; do not assume the installer streams in-place or frees staging space. Provide a byte-level best-case and worst-case requirement and a firm NO-GO threshold if available space is insufficient.

### 5.5 Minimal `/app0` model-path allowlist proposal — no source edit

The earlier Gate A audit reports that the local harness pins the model to `/data/PS5LM/models/...` and would need a separate path-validation change for `/app0`. Gemini must inspect the exact current `wp0_shared_config.hpp`, all references to the pinned path, model-open calls, model identity verification and APR resolver path construction before proposing any diff.

Return a **proposal only** for the smallest exact allowlist change, likely allowing just these two literal full paths for the same pinned model:

- Existing PREAD path: `/data/PS5LM/models/Qwen4-35B-A3B-RP-Uncensored.i1-IQ2_XS.gguf`
- Candidate PPR path: `/app0/models/Qwen4-35B-A3B-RP-Uncensored.i1-IQ2_XS.gguf`

Do not broaden to arbitrary `/app0` paths, wildcards, directory-prefix acceptance or an untrusted runtime-supplied model path. Preserve the exact model filename, expected file size/hash verification, and the current PREAD path. Identify whether additional code paths outside `wp0_shared_config.hpp` also hard-code the old path. Provide a minimal unified diff as text only, with exact source line references and a short rationale. **Do not apply it.**

### 5.6 Gate B deliverable and exit

Return a read-only feasibility report with:

- Local pprpack source/toolchain provenance and hashes.
- SDK version, exact PPR SELF generation/signing route and proof of whether a PPR eboot artifact already exists.
- Donor ContentID/passcode dependency and local donor availability/provenance (no secret disclosure).
- Package metadata / PlayGo / download-size conclusions, including unknowns.
- Exact FW 13.60 / kstuff / ShadowMount+ compatibility evidence and documented install path.
- Storage ledger with current filesystem identity and peak staging/install requirement.
- PPR title manifest proposal, installed-path and read-back integrity plan.
- Minimal `/app0` allowlist diff proposal (not applied).
- Failure/rollback plan and explicit blockers.

Gate B exits only with an owner-reviewed feasibility conclusion for the exact 13.60 environment. Gate B exit does not authorize running the packer or any package/install operation.

## 6. Required Gemini report format

Please return:

1. **FACT** — exact local file hashes, line ranges, SDK/plugin/tool versions, firmware/build and read-only console storage evidence.
2. **OWNER-REPORTED** — claims that rely on user-provided local reports or captures.
3. **EXTERNAL REPORT** — PR/issue/forum instructions tied to their exact firmware/toolchain.
4. **INFERENCE** — causal explanations that fit the evidence but are not directly timed/proven.
5. **PROPOSAL** — path allowlist and wait-recovery options, with no patch applied.
6. **UNVERIFIED / BLOCKED** — every missing SDK export, NID, firmware-specific behavior, donor credential/provenance, storage value or runtime condition.

Attach raw read-only command output, import CSV/JSON, Ghidra project metadata/export, file hashes and source line ranges. Do not return secrets or donor passcodes in the report.

## 7. Absolute authorization boundaries

This handoff authorizes only offline/read-only inspection and research. It explicitly prohibits:

- Editing `wp0_shared_config.hpp` or any other source/header/build script.
- Editing `env.txt`, `app-args.txt` or any runtime configuration.
- Running/building/signing `eboot.bin` or `eboot-ppr.bin`.
- Running `make`, `pprpack`, `pprpack.py`, package builders, installers or transfer tools.
- Creating, modifying, signing, transferring, installing or uninstalling a package.
- Loading/updating kstuff or ShadowMount+, changing mounts/services or deleting files.
- Launching `PPSA99576` or any other title; performing another PREAD/APR test or micro-benchmark.
- Enabling APR or claiming APR DMA is active.
- Accessing/modifying `PPSA99575` or the protected `/home/josh/src/PS5LM-wp0` worktree.

The only permitted next deliverable is the read-only Gate A NID/wait-recovery report and Gate B PPR/FW13.60 feasibility report. Any code-path allowlist, build, package, install, transfer, console run or APR activation requires a new, separately scoped owner approval.

## 8. Source references

- [PS5LM PR #128 — APR MoE streaming, prefetch and native pprpack](https://github.com/cobanov/PS5LM/pull/128), merged as `cc114dfad4bb31ce7b8f8cc5f7e5ef856b558bbb`.
- [GhidraProspero](https://github.com/shadps5-emu/GhidraProspero) — Prospero ELF loader and NID database resolver; Ghidra 12.0+.
- [PS5Upload FAQ](https://ps5upload.phantomptr.com/faq/) — current route-specific package/firmware notes; not PPR-specific proof.
- [kstuff-lite issue #86](https://github.com/EchoStretch/kstuff-lite/issues/86) — 13.60 report of differing normal versus programmatic package-install behaviour; external report only.
- [Existing run evidence packet](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/WP0_128K_16K_M4).

**Actions taken for this checkpoint:** GitHub documentation only. ChatGPT did not access local WSL, the local SDK, the physical console or raw `eboot.elf` bytes. No source/config file, build, binary, package, console title or mount was changed; no tests or hardware run were performed.
