# WP0 Phase 3.6A — Gate A partial pass and 128K PREAD capacity-probe specification

**Date:** 2027-01-01  
**Repository documentation branch:** LittleFoxStudios/PS5LM, stateful/v0.13.0-restart  
**Reviewed documentation parent:** 17981abbfde57268d0c1f308d6ae4ec4af9b7519  
**Local diagnostic path:** /home/josh/src/PS5LM-wp0-r26-diag (owner/Gemini-reported; not directly inspected by ChatGPT)  
**Status:** Gate A PARTIAL PASS. 128K PREAD probe SPECIFIED, NOT EXECUTED and NOT AUTHORIZED FOR LAUNCH by this checkpoint. Gate B is READ-ONLY research only.

## 1. Scope and evidence classes

This document reconciles the owner's supplied Gemini read-only Gate A audit with ChatGPT's earlier inspection of upstream PR #128/#129 source and the REVIEW_43/45/47 GitHub evidence packet.

- **OWNER/GEMINI-REPORTED:** Local WSL source identities, hashes, source line references, native-link output, local readelf output and source control-flow observations in the supplied audit. ChatGPT did not access WSL or the local files.
- **INDEPENDENTLY CHECKED GITHUB EVIDENCE:** Upstream PR descriptions/source files, public documentation branch state, and REVIEW_43/45/47 evidence previously fetched from GitHub.
- **INFERENCE:** Conclusions that reconcile the above but are not directly proven by a local binary inspection or firmware export.
- **PROPOSAL:** The next read-only and capacity-probe steps described here.
- **UNVERIFIED:** Facts requiring a PS5-aware import parser, exact SDK/firmware export data, source-to-binary map or physical console observation.

No source/config files were changed, no tests/builds/signing/package/install/transfer/launch were performed, and no PS5 runtime action occurred for this report.

## 2. Gate A verdict

**Local 0041/0042 implementation presence: PASS; selected binary fingerprints: PASS; complete source-to-binary feature parity: PARTIAL/UNVERIFIED.**

| Check | Verdict | Meaning |
|---|---|---|
| 0041 APR base implementation present in local source | PASS | Owner/Gemini reports ps5_apr_engine, SCE declarations, resolver, file-size check, command/data Direct Memory pools, read_ranges, has_apr and apr_stats. |
| 0042 APR Turbo implementation present in local source | PASS | Owner/Gemini reports graph_prerecord hook through ggml backend/Vulkan, prerecord env gates, APR pipeline/prefetch/PREAD controls and shadow-router hooks. |
| Qwen4 token-embedding / PLE streaming present | PASS | Owner/Gemini reports lazy/streaming tok_embd and per_layer_tok_embd paths in qwen4exp.cpp. |
| Selected REVIEW_45/47 binary fingerprints | PASS | Runtime resolver/fallback log and 0042-derived shadow-router configuration string are present; REVIEW_43 prerecord-related compiler warning is supporting build evidence. |
| Complete local source-to-final-binary parity | PARTIAL / UNVERIFIED | Presence of code and selected runtime strings do not prove all listed features were included in the exact final executable. |
| Exact upstream 0040/0041/0042 patch parity | UNKNOWN | Significant local custom overlay, absent patch stamp and custom max_batch divergence prevent claiming exact patch parity. |
| Native linker supplied Ampr stub / ELF dependency metadata | PASS | The owner-reported link command includes --stub libSceAmpr.so; eboot.elf declares libSceAmpr.prx and libkernel.prx with Sony dynamic metadata. |
| NID-level import-to-library mapping | UNKNOWN | GNU readelf did not decode the Sony-specific import table; nine raw NIDs and their PLT/import references still need parsing. |
| Firmware 13.60 export compatibility | UNKNOWN | Must compare those NIDs with the exact matching Sony SDK and preferably the console firmware exports. |
| Shutdown waits before Direct Memory release | PASS as ordering | Owner/Gemini reports copier stop and pending-bank waits before command/sync/prefetch memory release. |
| Wait timeout/cancel/watchdog/recovery | OPEN / FAIL as a safety-feature check | No timeout, cancellation or watchdog is reported around synchronous APR waits. |
| APR DMA in REVIEW_47 | NOT ACTIVE | Resolver failed for the loose /data model, no file ID was resolved, and the code returned to PREAD before file-size/pool setup. |

### 2.1 Source and build identities (owner/Gemini-reported)

| Item | Identity |
|---|---|
| ISO root | HEAD 03eaf691c1012f8d4d99e8107eeef0db5ae8151e; branch wp0/sequence-clone-harness; modified llama.cpp submodule and untracked ps5/wp0_harness |
| llama.cpp submodule | HEAD d2bceda3de6d61429b885f4f012bc983c6dcfd50; 83 tracked files changed; tracked diff SHA-256 ffede2f549a290ed005625efffca153415be86a070c366f5452f917cb6b4c05f |
| patch stamp | ps5lm-patches absent at the two inspected locations; meaning/expected state remains to be explained |
| REVIEW_43 llvm-pie.elf | 145,036,400 bytes; SHA-256 d6113bc22a6face68ee74b2c829fa29cc6bdb26879f565013d27a7ddcd46dcdb |
| REVIEW_45 eboot.elf | 67,116,792 bytes; SHA-256 108e1bae10323cfcfe1070b074e4220214710ef3c5d7d8e3878808f4bd593cc3 |
| REVIEW_45 eboot.bin | 66,538,575 bytes; SHA-256 30be5a9d439ed0eccb894d78fd93adce387a972fc67e5a9b2dd8dda3f121e8af |

Additional source SHA-256 values supplied in the owner/Gemini report:

| File | SHA-256 |
|---|---|
| src/llama-model.cpp | be9f38d8f12f871160ca0d64b22cecb9251fb8b7b0a80d2307637b93f9074db2 |
| src/llama-moe-cache.cpp | 36ff69c430a834aad310e472f2863512531a85fc5ee0d7931d195ab8ff5e0ee9 |
| src/llama-context.cpp | 096be6884ff18c78d9dc61c4a0ca52336e6ad92abca49bb408e83623e95cfc7a |
| ggml/src/ggml-backend-impl.h | dfbd9e4c30d74d25b2211f1ff26aadd2907d3d2326626076b07323216006687e |
| ggml/src/ggml-backend.cpp | d5f5a5e2eea6a2acf99001d9c29b01858e56864bd0eb74e6d40940dd7aed26e1 |
| ggml/src/ggml-vulkan/ggml-vulkan.cpp | 3fefa4ef7ffbd23a73483d5febcc7fdfc270c5c18d34b117ca757335299015a1 |
| src/models/qwen4exp.cpp | 04e0102868197b3b7adc4cf62992b667e20d9051d2db0ba1242c486b265ec3f7 |
| ps5/wp0_harness/wp0_harness.cpp | 2a7ed27139209799e487cc09a876c6db41bc5960fa995bacdce17860615d84ed |
| ps5/wp0_harness/wp0_shared_config.hpp | 0b7f9726246a5ab9318ad9309525ea2d53dcbc5dbcb62ae8bc18df131b4b2266 |

These hashes are owner/Gemini-reported and have not been recomputed from the local WSL tree by ChatGPT.

### 2.2 APR activation diagnosis

The reported REVIEW_47 runtime line records resolver rc=0xffffffff, invalid ID 0xffffffff and apr_sz=0, followed by PREAD fallback. In the source path reported by Gemini, zero resolved IDs cause an early return before GetFileSize and before APR Direct Memory pool allocation. Therefore apr_sz=0 is not evidence that GetFileSize returned zero.

The upstream issue #164 reports that a different PS5 on firmware 13.00 resolved PPR-installed files but not loose /data paths. That supports a model-placement hypothesis, but it is external evidence and not a local firmware 13.60 reproduction. Missing NID/export verification or initialization behavior remains a competing explanation.

The APR wait path is another independent issue. Draining pending DMA before releasing memory is good shutdown ordering; it does not make an unbounded blocking wait safe. Keep live APR activation NO-GO until NID/export mapping and an acceptable liveness/recovery design are reviewed.

## 3. Controlled 128K × 16K output × 16K M4 stress PREAD probe

**Purpose:** A single, zero-rebuild capacity probe on the existing REVIEW_47 PPSA99576 executable. It is intended to evaluate the proposed 128K per-sequence context configuration, 16,384-token output envelope and 16,384-token M4 engineering-stress input on the existing PREAD path. It is not an APR benchmark and does not complete the 56-transaction WP0 matrix.

### 3.1 Immutable baseline

- Title: PPSA99576 only.
- eboot.bin SHA-256 must equal: 30be5a9d439ed0eccb894d78fd93adce387a972fc67e5a9b2dd8dda3f121e8af.
- Do not rebuild, re-sign, replace or repackage the executable.
- Do not modify /data/PS5LM/app-args.txt. Preserve the entire file byte-for-byte; the reviewed arguments include -b 256, -ub 256 and --moe-cache-mib 5632. Record the full before/after SHA-256.
- Preserve the existing /data model path and model identity. No /app0 path change is part of this PREAD test.
- Do not add APR/Turbo environment variables. Confirm runtime evidence shows failed/unavailable APR resolution and actual PREAD activity; do not call it PREAD merely because APR was not intentionally changed.
- Keep PS5LM_WP0_SINGLE_TX=1 and all unrelated env.txt entries unchanged.

### 3.2 Proposed env.txt delta — not applied

The only planned file change for a later separately approved run is /data/PS5LM/env.txt:

~~~~text
PS5LM_WP0_CTX_TIER=131072
PS5LM_WP0_OUTPUT_TIER=16384
PS5LM_WP0_M4_LEN=16384
PS5LM_WP0_RUN_ID=<fresh unique ID selected after device-side collision check>
PS5LM_WP0_LOG=/data/PS5LM/<fresh-unused-run-name>.log
PS5LM_WP0_JSONL=/data/PS5LM/<fresh-unused-run-name>.jsonl
~~~~

The actual unique RUN_ID and filenames must be chosen only after inspecting existing console files/run records and proving there is no collision. They are intentionally placeholders in this specification.

Before/after env comparison must demonstrate that only the three selector keys, fresh RUN_ID and the two output paths changed. No other env value may change.

### 3.3 Read-only preflight — completed (owner/Gemini-reported)

The most important unresolved question is the harness's behavior when the strict <15 s latency threshold is exceeded. Do not infer it from the expected result or from the exit code alone.

The owner/Gemini read-only preflight must inspect the exact harness revision and report:

1. Every latency comparison and every exit/return/abort path for a transaction.
2. The order of generation, output completion, seq0 invariance checks, seq1 cleanup, memory/Kpool capture and final latency verdict.
3. Whether a slow M4 only makes the final latency field fail, or aborts/cancels generation before the full requested output.
4. Whether any timer, process watchdog or error monitor can kill the process before output completion.
5. How output_tier is consumed and whether actual generated-token count is recorded separately from the configured maximum. A configured ceiling is not a successful full-output test.
6. Whether 131,072 / 16,384 / 16,384 is accepted by the selectors and whether the model/runtime has enough output/context budget. Confirm context accounting includes the shared prefix, existing prompt, M4 and generated tokens.
7. Whether memory telemetry continuously records peaks or only point samples at phase boundaries. If point-sampled, this zero-rebuild run cannot prove the 0.75 GiB intra-call Direct Memory reserve, no matter how large the sampled free block appears.
8. The precise meaning of the unified-KV context assertion. n_ctx_seq >= 131,072 is a per-sequence limit/capacity readback, not proof that two independent 128K KV allocations coexist. Record actual simultaneous occupancy, shared-prefix behavior and seq0/seq1 live state.

If the latency branch aborts before full generation or cleanup, this proposed run cannot provide both a full 16K output capacity result and the 16K M4 stress measurement under its current one-run design. Revise the test design and obtain a new explicit approval before any launch.

**Preflight result (owner/Gemini-reported):** the exact 131072 / 16384 / 16384 selectors are accepted. The normal transaction order is seq0 baseline capture → seq1 clone → M4 append/prefill → full generation → seq1 removal/cleanup verification → seq0 post-cleanup invariants → telemetry capture → latency verdict. The strict 15-second expression is (clone_us + m4_prefill_us + first_token_us) < 15.0s; it is evaluated after the normal-path work and does not abort generation. The failure records latency_ge_15s and exit code 1.

suppress_eog=true forces the generation loop to continue through EOG/EOS tokens; full output stress requires JSONL req_toks=16384 and gen_toks=16384, without generation/device-loss failure reason.

Unified KV sets n_ctx_seq=n_ctx with two sequence identities. The reported occupancy is 98,240 shared prefix + 16,384 M4 + 16,384 generated tokens = 131,008 unique cells, leaving 64 nominal positions. It is not two independent 128K allocations.

**Hard telemetry limit:** Direct Memory values are discrete samples, not continuous peaks. dm_min_including_prefill_bytes is only a sampled minimum; the binary cannot prove a continuous 0.75 GiB reserve. Actual MoE allocation and total GPU allocation stability remain hardcoded UNVERIFIED.

**Failure-path limit:** device-loss and std::bad_alloc paths skip normal seq1 cleanup. These are failed/aborted cases and cannot be counted as successful cleanup outcomes. No watchdog is present in the harness; external PS5 OS/ShadowMount+ monitor behavior remains unknown.

**Disposition:** GO TO SEPARATE RUN-APPROVAL REVIEW, NOT RUN APPROVAL. Any approval must explicitly accept the memory/allocation telemetry gaps and one-shot diagnostic nature. If 0.75 GiB continuous reserve proof is a mandatory precondition to attempting the run, this binary is insufficient and the run must not proceed.

### 3.4 Expected timing — owner estimate only

The 16K M4 stress run has no reliable timing estimate from REVIEW_47's 4K-M4 observation. Do not linearly extrapolate a duration. Record the actual measured time. The product-profile M4 cap remains 8K; this probe deliberately exercises the separate 16K engineering-stress point in the existing WP0 matrix.

The existing strict <15.000 s gate must be reported separately, and its applicability to this new tuple must be classified rather than silently assumed to be a new acceptance threshold. If the harness emits its existing latency verdict and the new profile exceeds it, report that result exactly; functional/memory/sequence results are usable only if preflight proves the transaction continues. A latency failure is not a latency pass, and it is not automatically proof the model cannot sustain the capacity profile.

### 3.4.1 Product profile versus engineering stress

The product-profile M4 maximum in the accepted APR Turbo roadmap remains **8,192 tokens**. This pre-execution probe intentionally selects **16,384 M4 tokens** because the WP0 engineering matrix retains the 16K M4 stress point. The test must be reported as a 128K / 16K output / 16K M4 stress tuple, not as proof that the product's normal M4 setting is 16K. Its one transaction does not satisfy the other matrix cases or repeated lifecycle cycles.

Do not claim a 29–30 second estimate for this 16K M4 case. The earlier estimate referred to 8K M4 and was itself unverified; no reliable duration is extrapolated from REVIEW_47's 4K case.

### 3.5 Required observations and separate verdicts

| Axis | Required evidence | Acceptance/reporting |
|---|---|---|
| Binary identity | Exact eboot.bin SHA-256 before run | Must equal REVIEW_47 hash |
| app-args | Before/after full file hash and byte comparison | Must be identical |
| env.txt | Before/after SHA-256 and exact diff | Only the six planned values/paths change |
| Effective context | n_ctx, n_ctx_seq, eff_n_ctx, eff_n_ctx_seq, n_seq_max, kv_unified | Record live values; must match intended per-sequence capacity |
| Context occupancy | Shared-prefix and per-sequence live token occupancy across seq0/seq1 | Explain shared unified-KV capacity; don't equate per-seq ceiling with two full independent allocations |
| M4/output | Actual M4 input count, generated-token count and completion marker | M4 16,384; output actual 16,384 required for full output-stress success |
| Latency | M4 prefill, first-token, combined, cleanup and exit code | Strict <15s verdict reported independently |
| PREAD/APR | Resolver result, APR submission/completion counters, PREAD calls/bytes | PREAD must be demonstrably active; APR DMA must not be claimed |
| Memory | Phase/time-stamped DM/Vulkan/CPU observations and allocator counters | Distinguish sampled minima from continuous peak; 0.75GiB reserve PASS only with suitable peak instrumentation |
| Kpool/MoE | Actual allocation counters if available, configured budget, cache profile | Do not call configured 5,632 MiB actual allocation |
| seq0 invariance | Pre/post tensor/state/fingerprint/Kpool evidence | Must remain invariant |
| seq1 lifecycle | Clone/refresh, temporary append, empty/reset, cleanup evidence | Must fully clear with no residual/leak |
| Runtime | Allocation failure, graph error, device-loss flags and shutdown | Zero failures/errors/device loss; clean cleanup/shutdown |

A passing context allocation alone is not full capacity success. A configured 16K output limit alone is not 16K generation success. A point-sampled 3.08 GiB free observation is not peak-memory proof. A configured 5,632 MiB MoE cache is not actual-allocation proof.

### 3.6 Stop conditions

Do not start or continue a later authorized run if any preflight condition is unresolved. During a run, classify as failure/stop according to the harness's safe behavior if:

- binary hash or pinned model identity differs;
- app-args hash changes;
- env changes exceed the planned selector/ID/path delta;
- RUN_ID or destination files already exist;
- effective config differs from the target;
- context initialization fails;
- APR unexpectedly activates;
- allocation failure, device loss or graph error occurs;
- seq0 fingerprint/tensor/Kpool invariant fails;
- seq1 is not cleared;
- required output completion is not reached;
- Direct Memory reserve is measured below 0.75 GiB;
- telemetry is insufficient to establish a required gate.

If telemetry is point-sampled only, the intra-call reserve remains UNVERIFIED, not PASS. Preserve the raw result and do not automatically retry under a single-run approval.

### 3.7 Post-run evidence bundle

Only after a separate launch approval:

- eboot.bin hash; app-args before/after hash and byte comparison; env before/after hash and exact diff.
- Fresh RUN_ID; raw log and JSONL; title/process/ShadowMount+ lifecycle records; actual exit code and start/finish markers.
- Full effective configuration, transaction record, input/M4/output token counts, end-of-generation marker, latency components and PREAD/APR counters.
- All memory observations, allocation counters, Kpool and seq0/seq1 invariants.
- Recomputed hashes for all collected files; raw evidence retained unchanged.

**Current execution status: NOT RUN.** No env.txt edit was made. app-args and the REVIEW_47 binary are unchanged. This document is a pre-execution specification, not authorization to edit or launch.

## 4. Gate B — read-only PPR packaging and firmware 13.60 feasibility

**READ-ONLY GO. No packer execution, build, signing, package creation, install, transfer, launch or cleanup.**

### 4.1 Upstream design and model-placement hypothesis

Upstream PR #128 merged as cc114dfad4bb31ce7b8f8cc5f7e5ef856b558bbb and describes APR streaming/prefetch plus a native tools/pprpack packager. Its pprpack README describes packaging the PPR eboot/title assets and models, installing the package, and accessing the model under /app0/models. The PR build script has a distinct eboot-ppr.bin output. PR #129 merged as 4b9821be298791e3f1aa73cccc2f6e62080f0fef and adds the 0042 Turbo layer.

Upstream issue #164 reports an APR activation experiment on firmware 13.00 / kstuff-ng 1.04 with Qwen4-35B-A3B UD-IQ2_XXS (23.47GB), not our firmware 13.60 or RP-Uncensored i1-IQ2_XS. It reports that PPR-installed paths resolved while loose /data paths returned errno 25, with 2/2 files resolving and DMA active in that separate environment. It also reports downloadDataSize >=256 MiB and LibUltraPkg v3.0.0 package behavior on firmware 13.00. Treat all of these as external hypotheses, not copied requirements or guaranteed results for our target.

### 4.2 Firmware 13.60 evidence is not one coherent compatibility guarantee

Current public sources do not establish this exact PPR workflow on the user's firmware:

- PS5Upload's current FAQ says fake PS5 packages can be installed/played on firmware 11.61–13.60 with the latest kstuff supporting fake-package installation.
- Ferry's current firmware table separately lists PS5 fPKG for 13.00–13.60 as unconfirmed/unsupported.
- Current PFS/ShadowMount+ documentation lists various PFS image formats as experimental through 13.60, while AMPR asset packs have no published firmware range and are unverified.

These may concern different package types and routes. Specifically distinguish upstream pprpack PPR package + eboot-ppr.bin + /app0 model from standard PS5 fPKG, PFS/FFPFS/FFPFSC images, Kraken mounts and AMPR Emu asset packs. A firmware table about fPKG is not evidence for or against every PPR package path.

### 4.3 Read-only feasibility checklist

1. Record exact firmware/build, kstuff variant/version and ShadowMount+ version from existing console records. Do not load, update or change payloads.
2. Inspect whether the local diagnostic checkout contains the exact pprpack source and whether it is identical to PR #128. Record all source/tool hashes and dependency versions.
3. Inspect pprpack.py's dependency path: it imports pkgfmt and documents a small donor .pkg with matching ContentID/passcode for static key material. Identify the expected donor, its provenance, and whether the local build environment has the dependency without executing the packer.
4. Determine whether the current REVIEW_47 title includes eboot-ppr.bin or only standard eboot.bin. Read-only inspect the exact script/build manifest that would create the PPR-specific executable. Do not assume eboot.bin is interchangeable with eboot-ppr.bin.
5. Establish the exact PPR metadata requirements, title ContentID, passcode/key inputs, PlayGo/download metadata, file layout, alignment and mount path. Treat the issue #164 downloadDataSize constraint as FW13.00-only until confirmed for FW13.60.
6. Confirm where the model would be mounted and how the harness can accept its path. The currently reported kPinnedModelPath hard-pins /data/PS5LM/models/...; /app0 requires a separate, reviewed C++ allowlist change. Do not include that change in this read-only work or in the PREAD capacity probe.
7. Calculate source/package/staging/install/rollback storage requirements from actual free-space readings for the 22,822,007,232-byte GGUF. Do not infer free space from nominal storage capacity.
8. Prepare a manifest with every title asset and model file, byte size and SHA-256; package SHA-256; target title PPSA99576; expected mounted path; and later installed model read-back hash procedure.
9. Verify the true install-completion condition using persistent filesystem/read-back evidence, not merely package-install task dispatch/completion. Keep PPSA99575 unused and avoid simultaneous service/port 8081 ownership.
10. Document the supported install route on the exact 13.60 environment, including any PPR patch/helper prerequisites, package installer method and rollback. Do not launch any helper or installer as part of research.
11. Compare PR #128's PPR packager and LibUltraPkg v3.0.0 report as separate tools until provenance proves a relationship; do not silently substitute one for the other.

**Gate B exit:** a reviewed, firmware-specific feasibility report covering toolchain, donor/content identity, PPR metadata, executable variant, storage, install route, readback and rollback. No package or install is authorized by that exit.

## 5. Offline NID verification with GhidraProspero

Use REVIEW_45's plain eboot.elf (SHA-256 108e1bae10323cfcfe1070b074e4220214710ef3c5d7d8e3878808f4bd593cc3) as the first offline analysis input. This avoids relying on GNU readelf's incomplete understanding of Sony-specific dynamic imports.

1. Use Ghidra 12.0+ with the GhidraProspero extension installed in an offline analysis VM/workstation.
2. Load eboot.elf with the Prospero ELF loader (PS5 ELF ABI v2/v3 support). Confirm it is recognized as the PS5 Prospero format, not merely a generic ELF.
3. Inspect the Sony dynamic import records and library-specific import groups. The plugin documentation says it groups imports under libraries using DT_SCE_IMPORT_LIB_1 and names NIDs through the NID Resolver's data/nid_db.xml.
4. Enumerate the nine expected imports: five sceAmpr* symbols under libSceAmpr.prx and four sceKernelApr* symbols under libkernel.prx.
5. For every import, save the raw NID, module/library ID, resolved name (if available), import stub/PLT address, relocation reference and call sites.
6. Any NID absent from the plugin database must remain explicitly unresolved with its raw value preserved. A resolver label is a database match, not proof a target firmware exports it.
7. Compare every raw NID against the exact matching SDK export metadata and, if available, firmware 13.60 libSceAmpr.prx/libkernel export tables. Record hashes/versions of the export sources.
8. Inspect whether the final PLT/import stubs refer to those import records rather than accidentally executing the local generated -1 stub body. The link command's --stub flag and NEEDED entry alone do not prove this.
9. Save the import table CSV/JSON, Ghidra project, loader/plugin version and hashes, unresolved NIDs and SDK/firmware comparison evidence. Do not alter the ELF or binary.

**NID verification result remains UNKNOWN until all nine imports and target exports are accounted for.** GhidraProspero is an offline parser/analysis aid, not an oracle for unavailable firmware exports.

## 6. Next gates and authorization

| Work | Status |
|---|---|
| Gate A local source/build audit | COMPLETED PARTIAL PASS |
| Selected REVIEW_45/47 binary fingerprints | PASS |
| Complete source-to-binary feature parity | PARTIAL / UNVERIFIED |
| NID-level imports and firmware 13.60 export compatibility | OPEN / UNKNOWN |
| APR wait watchdog/cancel/recovery | OPEN; no live APR authorization |
| 128K PREAD probe specification | COMPLETED AS SPECIFICATION ONLY |
| Harness latency-flow and memory-telemetry preflight | PROPOSED READ-ONLY |
| Actual 128K / 16K / 8K test | NOT RUN; requires separate explicit run authorization |
| Gate B PPR feasibility research | READ-ONLY GO |
| Package/build/sign/install/transfer | NOT AUTHORIZED |
| APR activation on PS5 | NO-GO |
| PPSA99575 and /home/josh/src/PS5LM-wp0 | PROTECTED / UNTOUCHED |

The documentation checkpoint does not approve source/config edits, app-args or env changes, builds, signing, package creation, installation, deployment, transfer, launch, APR activation or production Stateful integration.