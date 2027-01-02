# WP0 Phase 3.6A — APR Turbo / 128K dual-sequence Qwen4 roadmap

**Date:** 2027-01-01  
**Status:** ROADMAP ACCEPTED AS THE CURRENT PLANNING DIRECTION — latest 128K / 16K output / 16K M4 PREAD diagnostic completed with normal-path functional/capacity/invariant checks PASS but overall strict-latency FAIL; Gate A follow-up found invalid ELF import extraction and unresolved APR wait recovery (OPEN / live APR NO-GO); Gate B local tools found but PPR/toolchain/firmware 13.60 install/storage evidence remains partial; follow-up remains READ-ONLY; no packaging, build, install or APR activation authorized
**Target title:** PPSA99576 only  
**Model:** Qwen4-35B-A3B-RP-Uncensored.i1-IQ2_XS.gguf  
**Prior result:** REVIEW_47 scoped latency pass, 14.8604 s at context 65,536 / output 8,192 / M4 4,096, n_batch=256 / n_ubatch=256, configured MoE cache budget 5,632 MiB.

## 1. Target validation profile

The working target profile is:

| Dimension | Target |
|---|---:|
| Effective context capacity | 128K tokens **per sequence** |
| Internal sequences | 2 |
| Sequence roles | seq0 = committed/resident; seq1 = temporary working sequence |
| Maximum M4 input | 8K tokens |
| Maximum generated output | 16K tokens |
| Model | Exact existing Qwen4 RP-Uncensored i1-IQ2_XS GGUF |
| Fast path | APR Turbo, with resolver and real DMA activity demonstrated |

**Interpretation recorded:** "128K / SEQ=2" means a 128K effective context for each of two internal sequences, not 128K total shared between them. This is a target requirement, not a proven setting. Before assigning `-c` or allocating memory, Gate A must establish how the exact runtime maps `n_ctx`, `n_ctx_seq`, `eff_n_ctx`, `eff_n_ctx_seq`, and `n_seq_max`. Do not assume that a single 128K global context provides 128K to each sequence.

**Interpretation recorded:** "MAX 16K tokens" means maximum generated output; "MAX 8K tokens" means maximum M4 input. If either dimension was intended differently, amend this roadmap before execution.

The two-sequence target means two internal sequence identities, not two concurrent transactions or two public server slots. Preserve the existing one-transaction-at-a-time ownership model.

## 2. APR Turbo provenance — external references, not local proof

The relevant external PS5LM references are:

- [PR #128 — APR MoE streaming, prefetch and PPR packager](https://github.com/cobanov/PS5LM/pull/128). Its description identifies patches 0040/0041 for hardware APR MoE streaming and non-blocking APR prefetch, plus native PPR packaging support.
- [PR #129 — APR Turbo](https://github.com/cobanov/PS5LM/pull/129). Its description identifies patch 0042 as an opt-in layer adding zero-copy UMA transfers, multithreaded pread, row/token-embedding streaming and Vulkan command-buffer prerecording, among other optimizations.
- [Issue #164 — APR activation recipe and measured results](https://github.com/cobanov/PS5LM/issues/164). The report says loose `/data` files did not resolve in that author's firmware 13.00 test, while PPR-installed files did; it also reports a 5.1x prefill result on a different Qwen4 quantization/model package and console setup.

These are external project reports. They do **not** prove that our REVIEW_43-derived ELF contains the exact 0040/0041/0042 patch set, that its linked APR symbols resolve to the correct system implementation, or that the reported performance gain will reproduce on our firmware 13.60 console and exact RP-Uncensored GGUF.

Potential runtime settings mentioned by the external reports include `LLAMA_PREAD_THREADS`, `LLAMA_STREAM_ROWS`, `LLAMA_STREAM_TOK_EMBD`, `GGML_VK_PRERECORD`, `LLAMA_COMPACT_KPOOL`, and `LLAMA_MOE_SPAN_GAP`. Treat these as audit candidates, not a preset to enable blindly. Determine which are present, supported, required and safe in our exact source/build before any configuration change.

## 3. Gate A — read-only APR Turbo source/build provenance audit (completed PARTIAL PASS; closure items open)

**Owner/Gemini local read-only audit supplied 2027-01-01; ChatGPT reconciliation is remote/GitHub-only.** No WSL or console access is claimed.

- Local 0041/0042 implementation presence: PASS.
- Selected REVIEW_45/47 binary fingerprints: PASS (APR resolver/fallback path and 0042-derived shadow-router configuration log; REVIEW_43 prerecord compile fingerprint).
- Complete source-to-binary feature parity: PARTIAL/UNVERIFIED. The local llama.cpp tree is a substantial custom overlay and the patch stamp is absent; implementation presence and selected fingerprints do not prove complete parity.
- Native link command supplied --stub libSceAmpr.so; final eboot.elf declares libSceAmpr.prx and libkernel.prx: PASS for dependency/link metadata.
- NID-level import mapping and firmware 13.60 export compatibility: UNKNOWN. The nine APR imports must be enumerated and compared with the exact firmware/SDK export tables.
- Shutdown drain ordering: PASS as a source-order finding. APR waits have no timeout/cancel/watchdog; wait-recovery remains OPEN before live APR activation.
- APR DMA was NOT ACTIVE in REVIEW_47: resolver failed for the loose /data model and code fell back to PREAD.

Gate A is therefore **PARTIAL PASS / NOT CLOSED**. No package, build, source/config change or APR activation is authorized. The detailed classification, local hashes and pre-execution probe are in [Gate A partial pass and 128K PREAD capacity probe](WP0_PHASE3_6A_GATE_A_PARTIAL_PASS_AND_128K_PREAD_CAPACITY_PROBE.md).

**Read-only follow-up (2027-01-01): Gate A remains OPEN / NOT CLOSED.** The import extractor produced an empty CSV/JSON because it treated dynamic virtual addresses as raw file offsets; no valid import list, raw NIDs or SDK/FW13.60 export comparison was obtained. The nine reported source call targets are not decoded ELF imports. Four synchronous/unbounded APR wait sites were reported, two with unchecked return codes and no source-level timeout/cancel/abort/status-query recovery. Exact SDK/FW13.60 API semantics remain UNVERIFIED. Live APR activation remains NO-GO. See [Gate A/B read-only follow-up audit](WP0_PHASE3_6A_GATE_A_B_READONLY_FOLLOWUP_AUDIT.md).

### Gate A closure items

1. Offline Sony NID import inspection and comparison with the matching SDK/firmware exports.
2. Explain whether the missing ps5lm-patches stamp is expected and preserve exact custom overlay provenance.
3. Decide and document APR wait liveness/recovery requirements before live APR activation.
## 4. Gate B — PPR packaging and installation feasibility

**CORRECTED PRIMARY ROUTE (2027-01-02):** Follow the field-tested LibUltraPkg v3.0.0 / Pack.dll PPR title-package workflow reported in [cobanov/PS5LM issue #164](https://github.com/cobanov/PS5LM/issues/164). The report says its firmware 13.00 / kstuff-ng 1.04 test packaged and installed a 23,471,081,142-byte Qwen4-35B-A3B model pair, resolved both packaged files ACTIVE, and measured 5.1× prefill and 1.59× cold TTFT versus PREAD. This is external evidence for that author's exact environment, not a result or compatibility guarantee for our firmware 13.60 WP0 target.

**Correction to REVIEW_55 blocker scope:** The missing donor PKG/modulus reported by the bounded local scan blocks only the repository's native C `tools/pprpack` implementation. It is not a universal prerequisite for PPR title packages and must not block the selected LibUltraPkg route. The Python `pprpack.py` route's missing `pkgfmt` dependency is likewise specific to that implementation. Keep those packers as optional alternatives only.

**Supplied candidate artifacts:** The source archive `LittleFoxStudios/GPT/main/SCRATCH/ULTRAPACK ampr-emu-ng-0.5.2-source.tar.gz` exists (693,025 bytes; Git blob SHA-1 `5dce0a66ca317d88c3b4c89bf2f32115163b043b`). The owner reports a local untracked `D:\\GPT\\GPT\\SCRATCH\\TOOLS\\PS5 UltraPack\\PS5 UltraPack.exe`. Their exact version, dependencies and relationship to the issue's LibUltraPkg v3.0.0 / Pack.dll implementation remain UNVERIFIED; the archive contents and EXE bytes were not inspected in this checkpoint.

**Gate B remains PARTIAL / NOT A PACKAGE-READINESS PASS.** The selected route is no longer blocked by donor/modulus absence, but these inputs and compatibility gates remain open:

1. Read-only inspect the archive and GUI executable: record hashes, version/build identity, dependencies, package format, PPR SELF handling, usage/input-output contract and source-to-binary relationship. Prove whether this is the issue #164 LibUltraPkg v3.0.0 / Pack.dll implementation. Do not execute either artifact during this gate.
2. Establish the exact WP0 diagnostic ELF and matching PPR SELF `eboot-ppr.bin`. The tracked `scripts/build-app.sh` has a distinct PPR signing output; a generic or unrelated PPR eboot is not acceptable.
3. Prepare the exact `PPSA99576` package manifest: correct title metadata/ContentID, `sce_sys/`, model path, pinned model filename, byte size and SHA-256. The current model is not the same quantization/package as issue #164; do not import its size or hash.
4. Check the reported `downloadDataSize >= 256 MiB` condition as a firmware 13.00 external observation. Confirm field units and target firmware 13.60 requirements. The earlier owner/Gemini report recorded `downloadDataSize=16384` in the PPSA99576 metadata; ChatGPT has not inspected that local file or established the units.
5. Qualify package tool, PPR signing, kstuff/ShadowMount, PlayGo staging, target storage headroom, installation finalization, rollback and single-title/port-8081 operation on firmware 13.60.
6. Treat installation as asynchronous. The external report says a quick package-task "done" is dispatch only; verify the final installed image/model with SHA-256 read-back after PlayGo staging/finalization. Its approximately 5.2-minute staging duration is not a promise for our console.
7. For a later PREAD-only smoke test, retain the APR-disable/all-submit-path proof, exact `/app0/models/<pinned filename>` identity, `moe_stream`, INFO capture, Layer A logical read evidence, Layer B actual successful PREAD evidence, bounded inference and graceful normal exit.

**Gate B exit:** a reviewed, firmware-13.60-specific package/install plan with proven tool identity, exact WP0 PPR eboot lineage, complete model/title manifest, storage/recovery/rollback steps and post-install byte-verification method. No packer execution or package/install action is authorized by this roadmap.
 

## 5. Gate C — prove APR activation on PPSA99576

**Requires separate explicit approval for packaging, installation and the one-shot hardware smoke test.**

1. Install only under `PPSA99576`; do not alter production title or either protected worktree.
2. Confirm the resolver returns valid IDs for every expected model file. A zero-resolved-file fallback must be treated as APR not active.
3. Capture APR command-buffer submissions, completions, bytes/pieces transferred, pool allocation and any errors. Distinguish actual APR DMA traffic from a log line saying APR is available.
4. Capture PREAD activity and determine which reads are expected under the Turbo design versus an APR fallback. Do not equate the presence of multithreaded pread support with APR DMA activation.
5. Confirm model load, first inference and clean shutdown on the diagnostic title. Stop if resolver, DMA, allocation, device-loss, memory-reserve or sequence integrity gates fail.

**Gate C exit:** positive evidence that APR DMA is actively transferring the intended model data on this exact console/model/build, with no silent zero-file fallback.

## 6. Gate D — matched PREAD versus APR Turbo benchmark

After APR activation is proven, compare the existing PREAD path with APR Turbo using the same exact model bytes, PS5, firmware, title build where possible, context/sequence settings, prompt fixture, M4 length and output length.

- Preserve a PREAD control and an APR Turbo candidate.
- Pre-register cold-start and warm measurements, reboot/warmup rules, sample count and aggregation method.
- Capture first-token latency, prefill tokens/s, decode tokens/s, full-output time, model-load time, I/O counters and memory telemetry.
- Keep both arms on the same console/session conditions and record any unavoidable difference such as package placement.
- Report variance and raw samples; do not copy the external report's 5.1x result as an expected result or acceptance promise.

**Gate D exit:** reproducible measured improvement (or an honest no-go) on our exact Qwen4 model. No assumed speedup multiplier.

## 7. Gate E — 128K / two-sequence profile validation

Only after APR activation and matched baseline evidence:

1. Validate the context allocation semantics and live effective values: per-sequence 131,072 tokens, two sequence identities, one transaction at a time.
2. Exercise the proposed profile with M4 inputs up to 8,192 tokens and generated outputs up to 16,384 tokens.
3. Verify seq0 committed-state tensor/fingerprint/Kpool invariance and exact seq1 refresh, empty-state and cleanup behavior.
4. Exercise boundaries and repeated cycles. Keep the existing required WP0 matrix and its 16K M4 stress case as engineering coverage; the product-profile M4 cap of 8K does not silently remove the existing 16K M4 test.
5. Preserve the existing strict <15 s latency gate where already defined. Do not silently extend that numeric threshold to a new context/M4/output combination without defining and approving the benchmark acceptance rule first.
6. Require actual MoE allocation and total GPU allocation stability evidence. Direct Memory must preserve at least 0.75 GiB throughout the relevant peak, not merely in point-in-time samples.
7. Capture allocator/device-loss/graph errors, APR/PREAD counters, Kpool state, output completion, memory peaks and full raw/JSONL telemetry.
8. Run the full required matrix and lifecycle cycles before claiming full WP0 acceptance. A scoped profile pass is not a matrix pass.

## 8. Non-negotiable boundaries

- Keep `PPSA99575` unchanged and unused for WP0.
- Keep `/home/josh/src/PS5LM-wp0` protected; work only in the explicitly designated diagnostic workspace when a future scope authorizes it.
- Do not apply external APR patches, modify runtime configuration, rebuild, sign, package, install or launch from this roadmap alone.
- No cache-budget increase is implied. Begin with the proven REVIEW_47 5,632 MiB configured budget unless a separately reviewed memory plan justifies another value.
- Keep the strict latency, sequence/Kpool invariance, allocation/device-loss and 0.75 GiB reserve requirements.
- Keep Phase 1 Stateful implementation **PROPOSED — NOT IMPLEMENTATION APPROVAL**. WP0 APR Turbo feasibility does not authorize production Stateful integration.

## 9. Current next action

**COMPLETED — one bounded PREAD diagnostic run:** `wp0-128k-16k-m4-20270101T101222Z` on PPSA99576 completed the normal transaction path. It generated 16,384 forced tokens, occupied 131,008 / 131,072 unified-KV cells, verified seq0 invariance and seq1 cleanup, and reported zero allocation/device-loss/graph errors. Its overall result is FAIL on the strict clone + M4 prefill + first-token gate: 82.4973 s (M4 prefill 82.4267 s), against <15.0 s. The minimum sampled Direct Memory largest-free-block value was about 2.8965 GiB across 317 samples; this is not continuous reserve proof. Actual MoE allocation and total GPU allocation stability remain UNVERIFIED. Full WP0 matrix remains incomplete.

The run confirms APR resolver failure for the loose /data GGUF and fallback to PREAD. The local follow-up reports the 95,275.61 MiB / 56,283.42 ms `stats_file` summary is cumulative for the cache object and is not an M4-only timing decomposition.

**ROUTE CORRECTION:** Do not spend further effort recovering a donor PKG/modulus as a prerequisite for Gate B. Follow the issue #164 LibUltraPkg v3.0.0 / Pack.dll packaged-title route. The UltraPack source archive is present in LittleFoxStudios/GPT (693,025 bytes; blob `5dce0a66ca317d88c3b4c89bf2f32115163b043b`); the owner reports the corresponding local untracked `PS5 UltraPack.exe`. Their equivalence to the field-tested implementation remains UNVERIFIED.

**NEXT — PROPOSED READ-ONLY ONLY:** inspect the UltraPack archive/GUI provenance, version, dependencies and package contract; compare with LibUltraPkg v3.0.0 / Pack.dll; establish exact WP0 ELF/PPR SELF eboot and title/model inputs; verify firmware 13.60 package metadata, PlayGo/install, storage and rollback constraints. Do not run the packer or GUI.

Only this documentation checkpoint and the route selection are approved. Tool execution, source/config/test changes, minimal /app0 integration, diagnostic build, PPR signing, package creation, transfer, installation, deployment, console launch/cleanup, another hardware run and APR activation remain unauthorized and require separate explicit approval. Keep PPSA99575 and /home/josh/src/PS5LM-wp0 protected. Product-profile M4 remains 8K; the completed 16K M4 run is engineering stress only. Sony NG-1–NG-8 remain UNVERIFIED; live APR remains NO-GO.

## 10. Sequencing amendment — PPR-first, APR-disabled packaged smoke test (2027-01-02)

This amendment inserts a PREAD-only package-path validation before live APR activation. It changes the order of work, not the APR safety gate.

1. **REVIEW_55 read-only preflight — APPROVED.** Verify donor/modulus, WP0 ELF/PPR eboot provenance, staging, exact path allowlist proposal, APR-disable source-to-binary behavior, instrumentation/log availability, actual PREAD evidence method, firmware 13.60 install route, storage and rollback.
2. **Minimal PPR integration — PROPOSED.** After separate approval, add only the exact /data and /app0 model paths with unchanged model filename/size/SHA-256 checks, tests, and a reproducible WP0 PPR eboot/staging route.
3. **PPR package/install/launch with APR disabled — PROPOSED.** After separate approval, build/install only PPSA99576 and perform a bounded smoke test with LLAMA_APR_DISABLE=1 and moe_stream still enabled. Prove exact /app0 model identity, logical expert reads, actual PREAD syscalls, INFO-level logs, and graceful clean exit. Do not rely on zero/uninitialized APR counters. This checks PREAD-mode package/mount functionality and ordinary teardown; it does not close active-APR lifecycle hazards.
4. **APR lifecycle remediation — DESIGN CANDIDATE; NOT APPROVED.** Resolve REVIEW_52/53 defects and Sony NG-1–NG-8 under separately approved source/test scopes.
5. **APR activation proof — NOT AUTHORIZED.** Only after Stage 4 is independently accepted and native API gates close: prove resolver success, actual APR submissions/completions and DMA, then run matched PREAD/APR benchmarking.

The PPR installation/disabled-mode launch may precede lifecycle remediation only if REVIEW_55 proves the exact diagnostic build takes the early disable return and every native APR submit path is unreachable. The engine object and normal model teardown still run. If the binary's disable path or submit gating is uncertain, Stage 3 is NO-GO until corrected and separately approved.

This sequencing amendment does not relax the strict latency, sequence/Kpool invariance, Direct Memory reserve, allocation/device-loss, full-matrix or protected-title requirements. Phase 1 Stateful implementation remains PROPOSED — NOT IMPLEMENTATION APPROVAL.

## 11. Corrected Gate B route — LibUltraPkg / UltraPack (2027-01-02)

This section supersedes any interpretation in Sections 4, 9 or 10 that donor/modulus availability is a project-wide prerequisite. The REVIEW_55 bounded search result is retained as historical evidence for the native `tools/pprpack` route only.

- **APPROVED route selection:** use the field-tested LibUltraPkg v3.0.0 / Pack.dll PPR title-package workflow described by [issue #164](https://github.com/cobanov/PS5LM/issues/164). Issue #164 reports firmware 13.00 / kstuff-ng 1.04, two PPR-installed Qwen4 model files resolving ACTIVE, and measured prefill 5.1× / cold TTFT 1.59× versus PREAD. The field numbers do not transfer as an expected result to our console/model.
- **User-supplied candidates:** source archive in LittleFoxStudios/GPT main, 693,025 bytes, Git blob `5dce0a66ca317d88c3b4c89bf2f32115163b043b`; local untracked `PS5 UltraPack.exe` reported by owner. The archive was not unpacked and the local EXE was not inspected. Equivalence to LibUltraPkg v3.0.0 / Pack.dll is UNVERIFIED.
- **Donor/modulus correction:** donor PKG/modulus are native C `tools/pprpack` route inputs only. Their absence does not block LibUltraPkg/UltraPack. `pkgfmt` absence affects only the Python `pprpack.py` route. Do not invoke either fallback packer unless the primary route is rejected and a new route decision is made.
- **Next gate — PROPOSED READ-ONLY:** verify archive/EXE version, provenance, dependencies and package contract; prove relationship to LibUltraPkg v3.0.0 / Pack.dll; inspect exact WP0 ELF/PPR SELF eboot provenance; assemble the PPSA99576 input manifest; verify the reported downloadDataSize condition and its units against firmware 13.60; qualify PlayGo, package installation, destination storage and rollback. No tool execution is included.
- **Package smoke-test prerequisites:** exact matching PPR SELF eboot; exact title metadata and ContentID for PPSA99576; `sce_sys/`; pinned model filename, exact bytes and SHA-256; verified model mount/open at `/app0/models`; verified target firmware compatibility; safe storage/recovery plan. Post-install bytes must be read back and hashed after asynchronous PlayGo staging/finalization. Do not rely on package-task status.
- **Approval boundary:** route selection and documentation are approved. Source/path integration, tests, build, PPR signing, packer execution, package creation, transfer, install, console launch/cleanup and APR-disabled smoke test require separately scoped explicit approval. Live APR activation remains blocked on REVIEW_53 remediation and Sony NG-1–NG-8.

