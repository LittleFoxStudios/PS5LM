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

**READ-ONLY FEASIBILITY RESEARCH APPROVED 2027-01-01. No packer execution, package build, signing, install, transfer, launch or console mutation.**

**Read-only follow-up (2027-01-01): PARTIAL, not a feasibility pass.** Local `tools/pprpack` files and `scripts/build-app.sh` are reported present, but exact PR #128 provenance and SDK/toolchain identity are not established. No `eboot-ppr.bin` or donor `.pkg` was found in the bounded worktree search; SDK environment variables were unset in that WSL shell, which does not prove global absence. The only supplied storage snapshot is for `/data/homebrew`; the filesystems backing `/data/PS5LM` and the actual PPR destination were not measured. Donor, PlayGo, firmware 13.60 install and rollback conditions remain open.


**Remote GitHub provenance follow-up (2027-01-02): PASS for tracked source identity.** ChatGPT independently retrieved all six files under tools/pprpack/ from LittleFoxStudios/PS5LM on this branch and cobanov/PS5LM main. All six Git blob identifiers match exactly. The tracked scripts/build-app.sh contains separate normal and PPR SELF signing outputs. This supersedes the earlier remote-provenance uncertainty only; it does not establish the local D:\CODEX checkout bytes, local SDK/toolchain, matching WP0 PPR eboot, donor/modulus, PlayGo, firmware 13.60 installation or destination storage.

1. Establish the exact model file set and SHA-256 from the owner-controlled source. The REVIEW_47 raw log identifies the current single GGUF as 22,822,007,232 bytes; confirm that the selected model still has this exact identity before packaging.
2. Determine package size, storage headroom, PPR content layout, title metadata, `downloadDataSize` behavior and install requirements for this console's actual firmware and SDK.
3. Evaluate the external report's LibUltraPkg v3.0.0 route against the actual local toolchain. Do not assume its successful firmware 13.00 install proves compatibility with our firmware.
4. Plan a self-contained installed model under the isolated `PPSA99576` title. Verify the installed model bytes by read-back hashing; package task dispatch/completion messages are not integrity proof.
5. Account for the reported single-title/port-8081 constraint: only the diagnostic title should be active during the test. Never use or modify `PPSA99575`.
6. Record storage, recovery, rollback and cleanup plans before any package/install authorization.

**Gate B exit:** a reviewed package/install plan with exact file identities, target paths, title ID, verified toolchain assumptions and recovery steps.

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

**NEXT — APPROVED READ-ONLY ONLY: REVIEW_55.** Inspect local pprpack/donor/modulus provenance, exact WP0 diagnostic ELF and matching PPR eboot path, title staging and /app0 model-path validation; verify the exact WP0 APR-disable guard and every submit-path gate; establish MoE instrumentation availability, cold expert-cache procedure, INFO logging/capture, actual PREAD syscall-trace feasibility, firmware 13.60 install/rollback and destination storage. The six PPR source files' remote GitHub provenance is already PASS; do not repeat that comparison as an unresolved discovery task. See [REVIEW_55 PPR-packaged PREAD preflight](WP0_PHASE3_6A_REVIEW55_PPR_PACKAGED_PREAD_PREFLIGHT.md).

This approval covers only the read-only REVIEW_55 preflight and this documentation checkpoint. It does not authorize minimal PPR integration, source/config/test changes, diagnostic instrumentation builds, signing, packer execution, package creation, transfer, installation, deployment, console launch/cleanup, another hardware run, or APR activation. Stages 2–5 require separate explicit owner approval. Keep PPSA99575 and /home/josh/src/PS5LM-wp0 protected. Product-profile M4 remains 8K; the completed 16K M4 run is engineering stress only.

## 10. Sequencing amendment — PPR-first, APR-disabled packaged smoke test (2027-01-02)

This amendment inserts a PREAD-only package-path validation before live APR activation. It changes the order of work, not the APR safety gate.

1. **REVIEW_55 read-only preflight — APPROVED.** Verify donor/modulus, WP0 ELF/PPR eboot provenance, staging, exact path allowlist proposal, APR-disable source-to-binary behavior, instrumentation/log availability, actual PREAD evidence method, firmware 13.60 install route, storage and rollback.
2. **Minimal PPR integration — PROPOSED.** After separate approval, add only the exact /data and /app0 model paths with unchanged model filename/size/SHA-256 checks, tests, and a reproducible WP0 PPR eboot/staging route.
3. **PPR package/install/launch with APR disabled — PROPOSED.** After separate approval, build/install only PPSA99576 and perform a bounded smoke test with LLAMA_APR_DISABLE=1 and moe_stream still enabled. Prove exact /app0 model identity, logical expert reads, actual PREAD syscalls, INFO-level logs, and graceful clean exit. Do not rely on zero/uninitialized APR counters. This checks PREAD-mode package/mount functionality and ordinary teardown; it does not close active-APR lifecycle hazards.
4. **APR lifecycle remediation — DESIGN CANDIDATE; NOT APPROVED.** Resolve REVIEW_52/53 defects and Sony NG-1–NG-8 under separately approved source/test scopes.
5. **APR activation proof — NOT AUTHORIZED.** Only after Stage 4 is independently accepted and native API gates close: prove resolver success, actual APR submissions/completions and DMA, then run matched PREAD/APR benchmarking.

The PPR installation/disabled-mode launch may precede lifecycle remediation only if REVIEW_55 proves the exact diagnostic build takes the early disable return and every native APR submit path is unreachable. The engine object and normal model teardown still run. If the binary's disable path or submit gating is uncertain, Stage 3 is NO-GO until corrected and separately approved.

This sequencing amendment does not relax the strict latency, sequence/Kpool invariance, Direct Memory reserve, allocation/device-loss, full-matrix or protected-title requirements. Phase 1 Stateful implementation remains PROPOSED — NOT IMPLEMENTATION APPROVAL.
