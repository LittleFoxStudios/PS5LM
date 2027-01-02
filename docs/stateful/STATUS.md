# PS5LM Stateful — Current Status

**Last updated:** 2027-01-02  
**Current phase:** WP0 Phase 3.6A — the latest hardware result remains the single 128K / 16K output / 16K M4 PREAD diagnostic on PPSA99576. Normal-path functional, forced-output, seq0 invariance and seq1 cleanup checks PASS; the strict combined-latency gate FAILS at 82.4973 s versus <15 s. The PPR-first validation sequence remains the plan: validate a packaged /app0 model with APR disabled before any live APR activation.  
**Current gate:** Gate B — corrected packaging-route qualification. The primary route is the field-tested LibUltraPkg v3.0.0 / Pack.dll PPR title-package workflow reported in [cobanov/PS5LM issue #164](https://github.com/cobanov/PS5LM/issues/164) (firmware 13.00, kstuff-ng 1.04). Missing donor/modulus inputs block only the repository's native `tools/pprpack` route; they are NOT a global blocker for the selected alternate route. The source archive `ULTRAPACK ampr-emu-ng-0.5.2-source.tar.gz` is present in [LittleFoxStudios/GPT](https://github.com/LittleFoxStudios/GPT/blob/main/SCRATCH/ULTRAPACK%20ampr-emu-ng-0.5.2-source.tar.gz) (693,025 bytes; blob `5dce0a66ca317d88c3b4c89bf2f32115163b043b`). Owner reports a local untracked `PS5 UltraPack.exe`; its bytes/version and its relationship to LibUltraPkg v3.0.0 / Pack.dll are not independently verified. Next gate: read-only tool/source equivalence, exact WP0 PPR eboot/title-input and firmware 13.60 compatibility qualification.  
**Current restrictions:** This checkpoint authorizes documentation and records the owner's selection of the alternate packaging route only. The next tool/source qualification is proposed and read-only. No packer/GUI execution, source/header/test/build-script change, runtime configuration change, build, PPR signing, package creation, transfer, installation, deployment, console launch/cleanup, additional hardware run, or APR activation is authorized. Stages 2–5 remain separately gated. Keep PPSA99575 and /home/josh/src/PS5LM-wp0 protected. Product-profile M4 remains 8K; the 16K M4 run was engineering stress. Production Stateful integration remains unauthorized.  
**Implementation status:** REVIEW_47 remains the immutable PREAD baseline (eboot.bin SHA-256 30be5a9d439ed0eccb894d78fd93adce387a972fc67e5a9b2dd8dda3f121e8af; app-args unchanged). No PPR integration or APR lifecycle remediation has been implemented. Tracked patch 0041 contains an early LLAMA_APR_DISABLE return before resolver/Direct Memory setup; patch 0040 contains MoE read-request counters and INFO output; however, exact WP0 diagnostic source/ELF provenance, counter availability, logging configuration and PREAD syscall tracing method remain UNVERIFIED. Keep LLAMA_APR_DISABLE=1 / PREAD as the intended packaged smoke-test mode. REVIEW_53's lifecycle design remains PROPOSAL — NOT IMPLEMENTATION APPROVAL. Sony NG-1–NG-8 remain UNVERIFIED; live APR remains NO-GO.

## 1. Verified Git baseline and scope

| Item | Verified value |
|---|---|
| Repository | LittleFoxStudios/PS5LM |
| Default branch | main |
| Baseline version | 0.13.0 |
| Baseline commit | 828786fc645cec64e3fdb2673b673b740384520a |
| Documentation / design branch | stateful/v0.13.0-restart |
| Previous documentation checkpoint before Phase 3.4 | a37b59c6dbfc4969138903145912a95857a391c5 (`docs(stateful): update WP0 next audit gate`; pre-checkpoint branch tip) |
| Intermediate documentation branch head after initial checkpoint publication | 42cbe3aa0d2436560edccf33939b9544496b97a4 |
| Last branch head read back before final text reconciliation | 8d4e8f36ee89d9210c95e603d3959d7c6f2a031c |
| Last pre-final-reconciliation comparison | 46 commits ahead, 0 behind; 24 compared paths, all under `docs/stateful/` |
| Local WP0 parent/root HEAD reported by owner | 03eaf691c1012f8d4d99e8107eeef0db5ae8151e |
| Pinned llama.cpp submodule | d2bceda3de6d61429b885f4f012bc983c6dcfd50 |
| Local WP0 work branch | wp0/sequence-clone-harness (not published; GitHub branch search returned no match) |

T10's latest local checkout snapshot (Gemini-reported; not directly inspectable by ChatGPT) supersedes the older local submodule state recorded in earlier audit sections:
- WP0 root worktree: `D:\\CODEX\\PS5LM-wp0`, branch `wp0/sequence-clone-harness`, HEAD `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`; no tracked changes and only untracked `ps5/wp0_harness/`.
- WP0 `third_party/llama.cpp`: initialized in the standard worktree submodule location, detached and clean at exact gitlink `d2bceda3de6d61429b885f4f012bc983c6dcfd50`, with no `ps5lm-patches` stamp (reported unpatched).
- WP0 `third_party/ps5-homebrew-ui`: the required `sce_sys/pic1.dds` is present; the full UI/OpenGL implementation is not required by the headless WP0 harness. `third_party/ftpsrv` is empty and not required by WP0.
- Production checkout `D:\\CODEX\\PS5LM`: reported clean at `03eaf691...`, with its llama.cpp submodule clean at the exact pinned SHA.

The GitHub documentation branch is separate from the frozen local WP0 worktree. The current remote documentation branch is at `a37b59c6...`, 40 commits ahead of the WP0 parent and documentation-only in the independently checked comparison. Keep WP0 frozen; do not pull, merge or rebase it to that newer docs head. Do not use blanket staging, `git clean`, reset, submodule reset, or cleanup commands.

## 2. WP0 mission and boundaries

WP0 is an isolated, headless, auto-running PS5 feasibility harness. It tests whether the pinned runtime can clone a resident committed sequence into a second internal sequence, append temporary M4 input, generate on that working sequence, remove it, and prove the committed sequence remained unchanged.

Required test targets:
- Context tiers: 65,536 and 131,072 tokens.
- Output targets: 8,192 and 16,384 tokens.
- M4 sweep: 1,024 / 4,096 / 8,192 / 16,384 tokens.
- 16 context/output/M4 combinations.
- 20 lifecycle cycles per context tier (40 total).

WP0 is not the production PS5LM application and is not intended to recreate its graphical UI. Its blank screen is expected for this harness and is not itself a startup failure.

WP0 harness/build/runtime work is authorized by `docs/stateful/DESIGN/WP0_CODEX_EXECUTION_BRIEF.md`. WP1 and all production Stateful integration remain unauthorized. Preserve production title `PPSA99575`; WP0 uses the separate title ID `PPSA99576`.

## 3. Completed and verified

- [x] Verify the PS5LM v0.13.0 baseline and create the restart branch.
- [x] Complete the Phase 0.3–0.11 source-level feasibility investigation and consolidated synthesis.
- [x] Prepare the Phase 1.0 implementation specification; production implementation remains gated.
- [x] Prepare the isolated WP0 harness and PS5 build artifacts in the local WP0 worktree.
- [x] Install and launch WP0 title `PPSA99576` on the PS5.
- [x] Verify the initial harness process started and reached model identity verification, backend initialization, and model loading.
- [x] Capture the first runtime failure in `/data/PS5LM/wp0-events.jsonl` and `/data/PS5LM/wp0-raw.log`.
- [x] Identify the missing low-level CPU expert tensor override required by MoE streaming.
- [x] Verify the actual MoE-cache ubatch limit from source; retain ubatch 64.
- [x] Apply the targeted CPU expert tensor-buffer override to the WP0 low-level model parameters.
- [x] Review the targeted source diff; the reported diff check was clean and showed only the intended override addition.
- [x] Rebuild and package the WP0 PS5 title after that source correction.
- [x] Confirm the newly generated artifact hashes against the build output.
- [x] Update the WP0 build script to stage mandatory `icon0.png` and selected prebuilt `pic1.dds` after title-directory recreation.
- [x] Validate the splash DDS header (DX10 / DXGI 98, 3840×2160, one mip) during packaging.
- [x] Rebuild WP0 with the asset-staging change; capture and verify `BUILD_EXIT=0`.
- [x] Verify the staged icon and splash SHA-256 values match their audited sources.
- [x] Retest the corrected WP0 executable on PS5 and observe `after_model_load`.
- [x] Initialize the first 65,536-token context and validate the effective runtime configuration.

## 4. WP0 runtime diagnosis and correction

### 4.1 Initial PS5 execution

The PS5 launched `PPSA99576` as `eboot.bin`. The process later exited without user intervention.

The JSONL events showed:
- `before_backend_init` at `elapsed_us=360684832`.
- `before_model_load` at `elapsed_us=360687678`.
- A llama log error at `elapsed_us=362236379`.

The approximately 360.7-second delay before backend initialization is consistent with hashing the 22.8 GB model file before loading. The event progression confirmed model identity verification passed and backend initialization was reached.

The process exit was explained by the harness's explicit failure path after model loading returned null; the evidence did not establish an operating-system crash. No model-generation or sequence-clone test ran in that first attempt.

### 4.2 Initial model-load error

The exact error was:

```text
--moe-stream found no routed expert tensor in host memory:
keep the experts in the CPU (--cpu-moe, or an override for ffn_*_exps),
or drop --moe-stream for a model without routed experts
```

WP0 used the low-level llama model API directly. It set `mparams.n_gpu_layers` and `mparams.moe_stream`, but left `mparams.tensor_buft_overrides` null. Unlike the normal CLI argument-processing path, this low-level path did not automatically add the CPU expert override.

### 4.3 Recovered pre-remediation source — provenance partly verified (Phase 3.5J)

The owner-run WSL scan found the earlier CPU expert override in this preserved source:

`/home/josh/backups/wp0_pre_remediation_20261229T063953Z/wp0_harness/wp0_harness.cpp`

SHA-256: `8686f30c15142cd7449529c1496dc121d40b267b72f5f5afb5a7f3596585f696`.

The scan found:
- line 1044: `static const llama_model_tensor_buft_override cpu_moe_overrides[]`;
- line 1046: the expected expert-tensor regex `\\.ffn_(up|down|gate|gate_up)_(ch|)exps`;
- line 1057: `mparams.tensor_buft_overrides = cpu_moe_overrides`.

The backup's provenance as a preserved copy of the pre-remediation live WSL source tree is supported by the earlier Phase 3.5A backup checkpoint: the 16-file recovery manifest passed 16/16; it contained the complete seven-file stale harness snapshot; and the owner-run source-parity check against the live WSL checkout passed. The recovery backup was captured before the live T8.2 harness overlay. This supports that the recovered candidate came from the earlier live WSL source tree.

**Still unverified:** whether this exact source hash produced the executable/build associated with the earlier successful single 64K transaction. A complete candidate-versus-REVIEW_3 diff and exact build-manifest/source-hash link have not yet been supplied.

Do not replace the current REVIEW_3 harness wholesale with this older backup. Use it only to identify and compare the narrowly scoped CPU expert override. The exact read-only comparison is recorded in [WP0 Phase 3.5J](audits/WP0_PHASE3_5J_RECOVERED_OVERRIDE_SOURCE_AND_LOG_ROTATION.md). No source mutation is authorized until that comparison is reviewed and separately approved.

### 4.4 Ubatch finding: keep 64

The CLI help text for `--moe-stream` says it limits ubatch to 32, but the actual pinned source inspected on the worktree says:
- `src/llama-moe-cache.h`: `llama_moe_cache::max_batch = 512`.
- `src/llama-context.cpp`: the context clamps `n_ubatch` only when it exceeds that maximum.

WP0 uses `n_batch=256` and `n_ubatch=64`; 64 is within the actual 512-token cache limit. Keep it at 64.

### 4.5 Corrected WP0 build artifacts

Build output packaged the title under:

`/home/josh/src/PS5LM-wp0/build/wp0-ps5-r32/title/PPSA99576/`

Reported SHA-256 values after the CPU override build:

| Artifact | SHA-256 |
|---|---|
| `llvm-pie.elf` | `020c81d9042c3fda475585973793f75d800edbb29ba2bba03d4c1d389f43c86e` |
| `eboot.elf` | `ba5226030725a0556a08a2923b26d3eea39dd9326c642da3d87c39d24e4aeabf` |
| `eboot.bin` | `96fc83d5b74fe33bc410d33fabe277ca987e0a56f883962ae4605e34fbb69372` |
| `sce_module/libc.prx` | `e6ff45d16adf687855cc3b33b0c8a4132b6504360b221e0a34c7e99fb3ba0036` |

The first CPU-override build emitted compiler warnings and packaged the executable; the later asset-enabled rebuild reported **8 compiler warnings**, no reported compile/link errors, and a correctly captured `BUILD_EXIT=0`. The final build completed signing and packaging successfully.

The asset-enabled rebuild reported these SHA-256 values:

| Artifact | SHA-256 |
|---|---|
| `llvm-pie.elf` | `020c81d9042c3fda475585973793f75d800edbb29ba2bba03d4c1d389f43c86e` |
| `eboot.elf` | `ba5226030725a0556a08a2923b26d3eea39dd9326c642da3d87c39d24e4aeabf` |
| `eboot.bin` | `96fc83d5b74fe33bc410d33fabe277ca987e0a56f883962ae4605e34fbb69372` |
| `sce_module/libc.prx` | `e6ff45d16adf687855cc3b33b0c8a4132b6504360b221e0a34c7e99fb3ba0036` |
| `sce_sys/icon0.png` | `5c9d1d8bd19b8c1aaf722313e6a1f119f4a3918bd1250db81d44b48b700c14f6` |
| `sce_sys/pic1.dds` | `3c3ad6e69c1689a61aeff3833dedd7395bed229710a06d0220e1c5b892535850` |

The user verified the final staging directory contains `icon0.png` (512×512 RGB PNG), `param.json`, and `pic1.dds` (3840×2160 BC7 DDS). The build-script copy checks and DDS header validation both passed. The icon and splash staged hashes exactly match their audited source hashes.

The latest package is therefore complete with respect to the required title assets. The PS5 runtime has not yet been retested with this build; successful model loading remains unverified.

## 4.6 Second PS5 run — model load and 64K context (2026-12-28)

The owner installed and launched the asset-enabled WP0 package under title ID `PPSA99576`. The process remained alive as `eboot.bin` (PID 183 in the supplied process listing). It had 14 threads and reported state `RUN` / wait channel `ucond` in the supplied diagnostics; a later `procstat` snapshot showed the same PID with 14 threads and `WCHAN=ucond`. Earlier `getblk` / single-thread observations were therefore transient and did not represent the final state.

The new event log (run ID `wp0-rev3.2`) proves:
- `before_backend_init` at `elapsed_us=360695579`.
- `before_model_load` at `elapsed_us=360697739`.
- **`after_model_load` at `elapsed_us=380632885`** — model load succeeded.
- `before_ctx_init` for `ctx_tier=65536` at `elapsed_us=380638842`.
- **`after_ctx_init` for `ctx_tier=65536` at `elapsed_us=382159799`** — 65,536-token context initialization succeeded.
- `effective_config` at `elapsed_us=382160833` reported `valid=true`, `eff_n_ctx=65536`, `eff_n_ctx_seq=65536`, `n_seq_max=2`, `kv_unified=1`, `flash_attn=1`, `fused_kv_rows=1`, K/V cache `q8_0`, batch/ubatch `256/64`, `eff_moe_has_stream=1`, and configured MoE cache budget `5905580032` bytes (5,632 MiB). Actual MoE cache allocation remains unverified.

The next recorded phase was `during_seq0_prefill`, with `ctx_tier=65536` and `out_tier=8192`. The latest supplied event was at `elapsed_us=562675662`. Repeated MoE cache profile messages reported copy counts increasing from 2,400 through 24,000. The supplied llama-log records had `is_alloc_fail=false`, `is_dev_loss=false`, and `is_graph_err=false`. Memory telemetry validity fields (`dm_valid`, `vk_valid`, `cpu_valid`) remained true in the displayed events.

At `after_ctx_init`, telemetry reported `dm_largest_free_block_bytes=4607442944`, `vk_free=0`, `vk_total=13086228480`, and `cpu_free=2291924992`. These are recorded as raw instrumentation values only; they do not by themselves prove total GPU allocation stability. At the latest supplied prefill event, `dm_largest_free_block_bytes=4452253696`. RADV-internal/out-of-scheduler Kpool allocations remain outside complete instrumentation.

**Current interpretation:** The latest scratch capture `LittleFoxStudios/GPT/SCRATCH/T3.md` includes the terminal `tx` record for the first transaction. This supersedes the earlier interpretation that generation completion and isolation were still unknown. The transaction reports `ok=true`, `reason=""`, `req_toks=8192`, `gen_toks=8192`, `dst_clone_equiv_ok=true`, `seq0_tensor_match=true`, `seq0_fp_match=true`, `seq0_kpool_match=true`, `seq1_refreshed_ok=true`, and `seq1_empty=true`. The first 64K / 8K-output / M4-1K transaction therefore passes its own generation, clone-equivalence, committed-sequence preservation, and working-sequence cleanup checks.

This is a pass for the first transaction only. The complete WP0 feasibility objective is not yet passed: the 16 context/output/M4 combinations and 40 lifecycle cycles remain unrun, total GPU allocation stability is explicitly `UNVERIFIED`, and APR hardware activity is still unverified. A subsequent `during_seq0_prefill` event appears after the successful `tx` record (same run ID, ctx 65536, output tier 8192, cycle -1); the supplied scratch ends during that follow-on prefill. Its purpose/terminal result is not yet identified and must be observed before deciding whether the harness is starting another smoke/diagnostic pass or continuing an internal stage.

### 4.7 First 64K sequence-clone flow (run ID `wp0-rev3.2`, 2026-12-28)

The owner supplied the continuing `wp0-events.jsonl` output. The event sequence demonstrates that WP0 progressed through the first committed-sequence / temporary-M4 workflow at `ctx_tier=65536`, `out_tier=8192`:

| Event / phase | elapsed_us | Interpretation |
|---|---:|---|
| `after_seq0_prefill` | 670,299,942 | Committed sequence 0 prefill completed |
| `after_clone` | 679,304,032 | Clone stage returned to the harness |
| `during_m4_prefill` | 684,989,682 | Temporary M4 prefill began |
| `after_m4_prefill` | 689,732,717 | Temporary M4 prefill completed |
| `after_first_decode` | 690,105,741 | First decode completed |
| `during_gen` | 691,746,038 onward | Generation was in progress |

The first seq0 prefill completed roughly 289.7 seconds after the `after_ctx_init` event. The clone-stage marker appeared about 9.0 seconds after seq0 prefill completion. The M4 prefill and first decode then completed, and generation entered its active phase.

The generation log included MoE cache `shadow-live` diagnostics, with profiling copy counts increasing from 36,000 to 50,400 in the displayed portion. The shown llama-log records continued to report `is_alloc_fail=false`, `is_dev_loss=false`, and `is_graph_err=false`. These profiling metrics should be retained for later analysis but are not an error indication by themselves.

Memory telemetry in the displayed generation records reported:
- `dm_largest_free_block_bytes=4406116352` (approximately 4.10 GiB).
- `dm_valid=true`, `vk_valid=true`, and `cpu_valid=true`.
- `vk_free=0` with `vk_total=13086228480`; interpret this as the instrumentation's reported value only, not proof of total GPU allocation stability.
- `moe_actual_alloc_bytes=UNVERIFIED` remains the effective-config declaration.

**Current result (updated from T3.md):** One 64K / 8,192-output / 1,024-token-M4 transaction completed successfully. Its transaction summary reports clone time 17,197 µs, M4 prefill 6,264,849 µs, first-token latency 359,148 µs, combined time 6.6412 s, cleanup time 16,642 µs, diagnostic pre-hash 4,531,172 µs, and diagnostic post-hash 4,630,667 µs. The summary asserts clone equivalence, seq0 tensor/fingerprint/Kpool equality, seq1 refreshed and empty after cleanup, required Kpool M4 layout/stale-clean/by-order/contiguous checks, `dm_ok=true`, `latency_ok=true`, `zero_alloc_fail=true`, and `ok=true`.

Memory/allocator summary: 162 DM samples, zero invalid samples, minimum/end DM largest-free-block metric 4,406,116,352 bytes, `dm_ok=true`; scheduler size-change delta 0; graph alloc/free deltas 0; graph peak 74,052,648 bytes. Crucially, the transaction explicitly reports `total_gpu_alloc_stability=UNVERIFIED`; do not reinterpret callback/graph telemetry as proof of total GPU stability or APR activity.

### 4.8 First transaction summary — PASS (T3.md, run ID `wp0-rev3.2`, 2026-12-28)

The owner linked `LittleFoxStudios/GPT/SCRATCH/T3.md`. The GitHub file contains a process snapshot showing WP0 PID 183, 14 threads, `WCHAN=-`, followed by the event log and this terminal transaction summary:

| Field | Observed value |
|---|---:|
| Context tier | 65,536 |
| Requested output / generated tokens | 8,192 / 8,192 |
| M4 input | 1,024 tokens |
| Clone duration | 17,197 µs (17.197 ms) |
| M4 prefill | 6,264,849 µs (6.265 s) |
| First-token latency | 359,148 µs (359.148 ms) |
| Combined time | 6.6412 s |
| Working-sequence cleanup | 16,642 µs (16.642 ms) |
| Diagnostic pre-hash / post-hash | 4,531,172 / 4,630,667 µs |
| Transaction result | `ok=true`, empty reason |

The transaction assertions all passed:
- `dst_clone_equiv_ok=true`.
- `seq0_tensor_match=true`, `seq0_fp_match=true`, and `seq0_kpool_match=true` — committed sequence 0 matched across all three diagnostics after temporary generation.
- `seq1_refreshed_ok=true` and `seq1_empty=true` after cleanup.
- Kpool cleanup: post-index min/max `-1/-1`, stale count 0.
- M4 Kpool layout checks: present, stale-clean, by-order, and contiguous all true.
- `latency_ok=true` and `zero_alloc_fail=true`.

Memory / allocation telemetry in this transaction:
- DM samples: 162; invalid samples: 0.
- Minimum and end DM largest-free-block metric: 4,406,116,352 bytes; `dm_ok=true`.
- Scheduler callback registered; scheduler size-change delta: 0.
- Reallocation callback delta: 74 (backend 2, graph 2).
- Graph alloc/free deltas: 0/0; graph peak: 74,052,648 bytes.
- **`total_gpu_alloc_stability=UNVERIFIED`** remains explicitly unverified. This test must not be described as proving total GPU allocation stability.

**Assessment:** The first 64K / 8K-output / M4-1K smoke transaction is a pass for generation, clone equivalence, committed-sequence preservation as measured by tensor/fingerprint/Kpool equality, and working-sequence cleanup. It does not establish completion of the planned 16-case parameter matrix or 40 lifecycle cycles. APR hardware activity remains a separate unverified question; MoE streaming/profile diagnostics are not evidence of APR DMA.

After the `tx` summary, the scratch log shows new `during_seq0_prefill` memory events at `elapsed_us=876168312`, `883170722`, `889682097`, and `896351971`, still at context 65,536, output tier 8,192, cycle -1. The scratch capture ends during this subsequent prefill. Record its final result and establish its purpose before treating the run as completely idle or advancing the test matrix.


### 4.9 T4 follow-on pass and stopped application — 2026-12-28

The owner supplied `LittleFoxStudios/GPT/SCRATCH/T4.md` after the first successful transaction and subsequently confirmed that WP0 was stopped. T4 begins with a process snapshot for PID 183 (`eboot.bin`), 14 threads, `WCHAN=-`, followed by the event log.

The T4 JSONL capture contains 1,136 parseable JSON records and no JSON parse failures. The first terminal transaction remains the same PASS recorded in §4.8:

- First `tx`: `elapsed_us=874736883`, `ok=true`.
- A new `during_seq0_prefill` begins at `elapsed_us=876168312`, approximately 1.43 seconds after the first `tx` event.
- The second pass uses the same `run_id=wp0-rev3.2`, `ctx_tier=65536`, `out_tier=8192`, and `cycle=-1`.

Observed second-pass progression:

| Event / phase | elapsed_us | Result |
|---|---:|---|
| Second `during_seq0_prefill` begins | 876,168,312 | Started |
| `after_seq0_prefill` | 1,094,960,908 | Completed |
| `after_clone` | 1,103,342,141 | Reached |
| `during_m4_prefill` | 1,108,739,685 | Started |
| `after_m4_prefill` | 1,128,734,786 | Completed |
| `after_first_decode` | 1,128,784,876 | Reached |
| `during_gen` | 1,130,136,868 onward | Active in captured log |
| Last captured event | 1,151,912,491 | `llama_log` during generation |

No second `tx` summary, `after_gen_peak`, or `after_seq1_cleanup` appears in T4. Therefore the second pass's final generation count, sequence cleanup, and terminal status are unknown. Do not mark it PASS or FAIL. The owner stopped the application after preserving T4; no further WP0 launch should occur until the source-level control-flow audit is complete.

Second-pass diagnostics in the captured interval:
- 49 memory events were recorded in the second-pass segment; all displayed `dm_valid`, `vk_valid`, and `cpu_valid` flags remained valid.
- The DM largest-free-block metric remained at 4,406,116,352 bytes in the captured memory samples.
- No captured llama-log record set `is_alloc_fail`, `is_dev_loss`, or `is_graph_err` to true.
- These observations are limited to the captured instrumentation. They do not establish total GPU allocation stability, actual MoE allocation, or APR hardware activity.

**Interpretation:** T4 establishes that the harness automatically progressed beyond the first successful transaction into another seq0-prefill → clone → M4-prefill → first-decode → generation sequence. It does **not** establish why this happened or whether it was intended. The persistent `cycle=-1` must be explained from source, not guessed from telemetry. The absence of a second terminal summary is because the available capture ends during generation; no further conclusion should be inferred.

**Next gate — read-only source audit, no mutations:**
1. Trace the code immediately after emission of the first `tx` event and identify the exact caller/loop that starts the second seq0 prefill.
2. Explain why this pass retains `cycle=-1` and whether it is a dedicated smoke/repeat path or unintended control flow.
3. Identify all transaction, pass, cycle, and generation limits, including whether there is a deterministic one-shot mode.
4. Explain why a second `tx` event was not emitted before T4 ended and whether shutdown/cleanup paths are safe.
5. Report exact files, line numbers, functions, call chains, and evidence. Keep FACT / PROPOSAL / UNVERIFIED separate.

Do not patch, rebuild, relaunch, or integrate production Stateful during this audit. After the audit, propose the smallest deterministic one-shot harness change for explicit approval before implementation. The app being stopped is the current state; keep the saved T4 log intact.


### 4.10 Read-only control-flow audit — second pass explained (2026-12-28)

The owner supplied Gemini's read-only audit of:

`D:\\CODEX\\PS5LM-wp0\\ps5\\wp0_harness\\wp0_harness.cpp`

**Source provenance limitation:** Gemini reported that `/home/josh/src/PS5LM-wp0` was inaccessible from its Windows environment (`Wsl/E_ACCESSDENIED`) and audited the Windows staging checkout described as the closed Rev3.2 source. Gemini also reported that `T4.md` was not present under `D:\\CODEX`; its timeline analysis used the previously supplied T4 content. The audited Windows file has not yet been proven byte-identical to the exact Linux WP0 source tree/build used for the installed PS5 title. The source-level findings below are therefore attributed to Gemini's staging-copy audit pending source/build identity reconciliation; do not silently promote them to independently verified facts about the deployed binary.

#### 4.10.1 Explanation of the second pass

**Gemini-reported source finding (FACT within the audited staging checkout):** The main test flow is nested as follows:

`main()` → context-tier loop → output-tier loop → M4-sweep loop → seq0 prefill → `run_transaction()` → emit `tx` → return to the M4-sweep loop.

The reported source locations are `wp0_harness.cpp:998` (`main`), `1095` (context loop), `1129` (output loop), `1130` (M4 loop), `1146` (seq0 prefill), `1153` (transaction call), and `947–991` (terminal `tx` emission).

The first transaction used `ctx_tier=65536`, `out_tier=8192`, `m4_len=1024`. After it returned successfully, the inner M4 loop advanced to `m4_len=4096` for the same context/output pair. The prefix lengths reported by Gemini are:
- First transaction: `65536 - 8192 - 1024 - 64 = 56256`.
- Second transaction: `65536 - 8192 - 4096 - 64 = 53184`.

This explains the second seq0 prefill → clone → M4 prefill → first decode → generation sequence in T4. It is the next intended matrix case, not duplicate memory sampling and not evidence of an accidental infinite loop.

**Cycle label:** The sweep transaction passes `cycle=-1` to its memory event lambda and `run_transaction()` call (reported lines 1143 and 1153). Positive cycle indices are reserved for the later lifecycle loop (reported lines 1190–1194). Thus `cycle=-1` labels a non-lifecycle sweep transaction in the audited source.

#### 4.10.2 Default test size and one-shot capability

Gemini reports these defaults and options in the audited source:

| Parameter | Default | Reported source lines |
|---|---|---|
| Context tiers | 65,536; 131,072 | 622 |
| Output tiers | 8,192; 16,384 | 623 |
| M4 sweep | 1,024; 4,096; 8,192; 16,384 | 624 |
| Lifecycle cycles | 20 | 51, 625 |
| Cycle output | 64 | 52, 626 |
| Generation diagnostic sample interval | 64 tokens | 53 |

With default settings, the intended plan is 16 sweep transactions (`2 × 2 × 4`) plus 40 lifecycle transactions (`2 × 20`) = 56 transactions, assuming no failures/skips.

**Gemini-reported finding:** No dedicated one-shot mode exists. Subsetting the tier/sweep CLI options and setting `--wp0-cycles 0` does not produce a clean one-transaction run in the audited source: the lifecycle block still performs a separate seq0 prefill before its zero-iteration cycle loop, and the mandatory completion logic still compares against the full required matrix/cycle targets.

#### 4.10.3 Why T4 has no second terminal `tx`

Gemini reports that `run_transaction()` emits its `tx` event only after generation, seq1 cleanup, and post-cleanup seq0 checks (reported lines 849–904 and 945–992). Some early returns do not emit a terminal `tx` record (reported lines 768–832 and 865–869).

In T4, the second pass reached `after_first_decode` at `1128784876` µs; the first captured `during_gen` sample is at `1130136868` µs and the final captured event is at `1151912491` µs. Thus the last event is 23.13 seconds after the `after_first_decode` marker, or approximately 21.78 seconds after the recorded `during_gen` phase began. No second `after_gen_peak`, `after_seq1_cleanup`, or `tx` appears in the captured T4.

**Interpretation:** The owner stopped the app while the second transaction was still generating. Its final generation count, cleanup result, and transaction verdict are unknown. Do not classify that second transaction as PASS or FAIL.

#### 4.10.4 Cleanup, log persistence, and shutdown findings

Gemini reports the following from the audited staging source:

- Normal seq1 cleanup removes the working sequence, synchronizes, and verifies the sequence is empty and Kpool cleanup checks pass (reported lines 881–893).
- Some early transaction failure returns bypass explicit seq1 cleanup and rely on context destruction in `main()` (reported lines 815, 821, 831, 868, and context free at 1251).
- Log records call `fflush()` immediately after writes, including memory, llama callback, effective-config, transaction, skipped-case and cycle-trend records (reported lines 250, 273, 296, 733, 991, 1091, 1239).
- Both log files open with mode `"w"`, so relaunch truncates prior logs (reported lines 1008–1009).
- Normal completion explicitly flushes and closes log files (reported lines 1317–1320); some fatal returns omit explicit fclose and rely on process teardown.
- No SIGINT/SIGTERM handler is registered. An external app close prevents final summary emission and explicit normal-path fclose, but previously flushed complete JSONL records remain on disk.

These are Gemini-reported source facts for the staging copy, pending reconciliation with the exact deployed source. The T4 capture itself was preserved before the owner stopped the app.

#### 4.10.5 Recommended next change — proposal only, not approved or implemented

**PROPOSAL:** Add an opt-in deterministic one-transaction mode (for example, `--wp0-single-tx`) that:
1. Runs exactly the first selected context/output/M4 combination and exits the sweep loops immediately after its terminal `tx`.
2. Skips the lifecycle prefill and lifecycle loop in this mode; separately make `--wp0-cycles 0` skip lifecycle setup/prefill rather than merely executing a zero-iteration loop.
3. Emits an explicit scope marker such as `single_tx=true` and preserves `required_matrix_complete=false`.
4. Reports scoped transaction success separately from full-matrix completeness. An intentionally scoped smoke test should not be misrepresented as a full WP0 pass, but should also not be reported as a transaction failure merely because the full matrix was intentionally not run.
5. Preserves the default invocation's full 56-transaction test behavior.

Before implementation, reconcile the exact audited source against the WP0 Linux checkout and installed build provenance. Then review loop-break/exit behavior, summary semantics, log closure, and regression tests. No implementation, build, app launch, or production integration is authorized by this audit.

**Regression tests proposed:** (a) single-transaction mode emits exactly one terminal `tx`, no lifecycle prefill, and a scoped-success / incomplete-matrix summary; (b) default mode retains the 16+40 execution plan; (c) `--wp0-cycles 0` performs no lifecycle prefill and reports cycle scope accurately; (d) injected transaction failure still records an explicit terminal failure event and cleans seq1 safely; (e) both logs are flushed/closed on all controlled exit paths.



### 4.11 Rev3.2 source/build identity reconciliation and one-shot design review (2026-12-28)

The owner supplied Gemini's read-only reconciliation report for the Windows staging checkout.

#### 4.11.1 Windows staging checkout facts

| Item | Reported value |
|---|---|
| Repository root | `D:\\CODEX\\PS5LM-wp0` |
| Branch | `wp0/sequence-clone-harness` |
| HEAD | `03eaf691c1012f8d4d99e8107eeef0db5ae8151e` |
| `git status --short` | `?? ps5/wp0_harness/` (no tracked modifications reported) |
| Harness source | `ps5/wp0_harness/wp0_harness.cpp` |
| Source size | 68,718 bytes |
| LastWriteTimeUtc | 2026-12-28 01:49:11 |
| Source SHA-256 | `6D3BCF0F01938E0366C1FFDA7AE1223EDD7D83752D6A26A79327E8E34863A9A9` |

The reported harness directory contains `build-wp0-ps5.sh`, `CMakeLists.txt`, `wp0_harness.cpp`, `wp0_probe.h`, `WP0_README.md`, and two probe patch files.

#### 4.11.2 Build script facts

Gemini reports that `ps5/wp0_harness/build-wp0-ps5.sh` resolves its root relative to its own script path (line 10), sets the llama.cpp and output paths under that root (lines 16 and 18), records root HEAD and recursive submodule status in `build/wp0-ps5-r32/logs/baseline.log` (lines 35–37), applies the two WP0 probe patches (lines 40–45), compiles the harness source at line 96, and records executable/package artifact SHA-256 values at lines 210–211.

The script itself was not run in the Windows environment. Gemini reports no `build/`, `logs/`, `baseline.log`, `artifact-sha256.txt`, or built PS5 artifacts exist under the Windows staging checkout.

#### 4.11.3 Source/build identity verdict

**FACT (reported Windows staging state):** The above branch, HEAD, untracked harness directory, source file size/hash, and build-script source-root behavior were inspected in the Windows staging checkout.

**UNVERIFIED:** Gemini's WSL invocation failed with `Wsl/E_ACCESSDENIED`. Therefore it could not inspect:
- `/home/josh/src/PS5LM-wp0/ps5/wp0_harness/*` and compare the harness source/header/build-script/patch hashes.
- The Linux build's `baseline.log` and `artifact-sha256.txt`.
- The actual Linux build output files and their relationship to the deployed PS5 `eboot.bin`.
- Whether the Windows staging source hash `6D3BCF0F...` is byte-identical to the source compiled into Rev3.2.

The local source/build identity is therefore **not reconciled**. Do not claim the Windows staging file is the exact deployed Rev3.2 source. The Linux build script records the root and submodule revisions and output artifact hashes, but the supplied report does not establish that it recorded a harness-source hash at compile time. A future reproducible build should capture source hashes before compilation as well as artifact hashes afterward.

**Environment check in this ChatGPT session:** Neither `/home/josh/src/PS5LM-wp0` nor `/mnt/d/CODEX/PS5LM-wp0` was mounted/available. No local source file was changed or built.

#### 4.11.4 One-shot implementation proposal — review findings, no authorization

Gemini's proposed `--wp0-single-tx` design is directionally sound: add an opt-in config flag, run one selected sweep case, skip lifecycle setup, mark the result as scoped rather than full-matrix completion, and preserve the default 16+40 plan.

Before implementation, resolve these additional design requirements:

1. **Stop on the first selected case attempt, not merely after `run_transaction()` returns.** The proposed `stop_after_single_tx` flag is set after transaction accounting, but seq0 prefill can fail before `run_transaction()` is called. The one-shot mode must terminate after that first selected case's setup/prefill failure too; it must not silently advance to another context/output/M4 combination.
2. Define the selected-case/skip semantics. If the first combination is skipped by a prerequisite, specify whether single-tx mode terminates with a scoped skip or advances to the first eligible combination. Record the selected tuple explicitly.
3. Track a dedicated case-attempt/result state rather than relying only on global transaction counters. Distinguish seq0 prefill failure, transaction failure, scoped pass, scoped fail, and scoped skip.
4. Keep `required_matrix_complete=false` for intentionally scoped runs. If a one-shot transaction passes, prefer an unambiguous verdict such as `SCOPED_PASS_MATRIX_INCOMPLETE` with `execution_mode=single_tx`; do not label the full WP0 study PASS. The process exit code may be 0 for a valid scoped pass only if all existing consumers are updated/checked to respect `required_matrix_complete=false`.
5. A `--wp0-cycles 0` run should skip all lifecycle setup and prefill. The full-matrix completeness rules must continue to report that lifecycle coverage is incomplete.
6. On controlled failure after seq1 may have been populated, attempt `seq_rm` + synchronization and verify cleanup; if cleanup cannot be verified, mark the context unusable and rely on context teardown as the final safety boundary. Ensure sampler/batch resources are released on every path (prefer RAII).
7. Close logs only after backend callbacks can no longer write to them (e.g. after synchronization/context teardown as appropriate). A mutex-protected `close_logs()` helper alone is insufficient if asynchronous callbacks can still arrive. Ensure each controlled fatal path emits a final fatal/status event before flush/close where safe.
8. Preserve full default behavior and the mandatory matrix accounting when the opt-in flag is absent.

#### 4.11.5 Required implementation tests

- One-shot happy path with explicit tuple: exactly one selected case, one terminal result, no lifecycle prefill, verified seq1 cleanup, `single_tx=true`, scoped success, and `required_matrix_complete=false`.
- One-shot with default lists: stops after the first selected tuple and does not run the next M4 size.
- One-shot seq0-prefill failure: emits scoped failure and exits without advancing to another tuple.
- One-shot controlled transaction failure: emits explicit failure outcome, attempts seq1 cleanup, records cleanup success/failure, and closes logs safely.
- One-shot skipped-first-case behavior: matches the documented selection policy and never executes an unintended second case.
- `--wp0-cycles 0`: completes the sweep matrix but performs no lifecycle setup/prefill; lifecycle completeness remains false.
- Default invocation: preserves the intended 16 sweep + 40 lifecycle transactions and existing mandatory completeness rules.
- Log shutdown: controlled exits flush/close after callbacks have stopped; no post-close callback writes occur.

**Status:** Reconciliation is complete as a report but source/build identity remains UNVERIFIED. The one-shot feature remains a proposal only. No WP0 source mutation, build, relaunch, production Stateful integration, or GUI change is authorized by this checkpoint.


### 4.12 Final Rev3.2 source/build provenance check — identity remains UNVERIFIED (2026-12-28)

The owner supplied a second read-only Gemini report. The Windows staging checkout remains accessible, but WSL access to the Linux build checkout continues to fail with `Wsl/E_ACCESSDENIED`. No permissions were changed and no recovery, source mutation, build, app launch, or Git mutation was performed in that environment.

#### Windows staging input hashes (reference only)

| File | SHA-256 |
|---|---|
| `ps5/wp0_harness/wp0_harness.cpp` | `6D3BCF0F01938E0366C1FFDA7AE1223EDD7D83752D6A26A79327E8E34863A9A9` |
| `ps5/wp0_harness/wp0_probe.h` | `6483A5BB5EC717587EC8198A427A55E63B7262FFA8F4FA0BA26B7FD73E2C7ABA` |
| `ps5/wp0_harness/build-wp0-ps5.sh` | `62A6F6263BA586722D899F987A78EF68C1267BF68A301E536658F32772F9DDB0` |
| `patches/wp0-probe-hooks.patch` | `893AABD744AAB5F631B3E54380CD5D24C459A535B99B259CC83A90F974984D11` |
| `patches/wp0-probe-hooks-r32.patch` | `15EA98F667470D54E0D260A6F8D33C38470ECED59F101B2A255DCA2D6B12CAE6` |

These values identify only the Windows staging inputs. They are not Linux checkout hashes and do not prove the deployed source identity.

#### Build provenance findings

Gemini reports that the Windows build script:
- Records root Git HEAD and recursive submodule status in `baseline.log`.
- Compiles `wp0_harness.cpp` directly.
- Hashes the resulting executable/package artifacts.
- Does **not** hash `wp0_harness.cpp`, `wp0_probe.h`, or the patch files before compilation.

No Linux build directory, `baseline.log`, `artifact-sha256.txt`, build logs, or executable artifacts were readable from the Windows environment. Therefore, the available evidence cannot compare Linux source inputs or Rev3.2 artifacts against the recorded Windows staging values.

The Windows `build-wp0-ps5.sh` hash is `62A6F626...`, differing from the earlier recorded pre-R32-patch value `5D9B4A4A...`. Treat these as different script revisions; do not conflate their provenance.

#### Final verdict

| Identity question | Verdict |
|---|---|
| Windows staging harness hash | Known |
| Linux harness source hash | UNVERIFIED |
| Linux build inputs / patch hashes | UNVERIFIED |
| Linux build artifact hashes | UNVERIFIED |
| Installed Rev3.2 artifact identity | UNVERIFIED |
| Rev3.2 deployed-source identity | **UNVERIFIED** |

A matching Git root HEAD would not by itself establish the untracked WP0 harness source or patch identity. The deployed Rev3.2 executable must not be attributed to the Windows staging source as a verified fact.

#### Next-build provenance requirement

Since historical Rev3.2 provenance cannot currently be reconstructed, make the next build reproducible rather than guessing:
1. Before compilation, hash the complete WP0 build-input set: harness source/header, build script, both probe patches, relevant CMake/config files, and the llama.cpp submodule revision plus any intentional dirty/untracked source inputs.
2. Record root HEAD, branch, complete worktree status, submodule status, compiler/toolchain identity, effective build flags, build script hash, and every WP0 input hash in a build manifest.
3. Build only from the explicitly identified WP0 checkout.
4. Hash `llvm-pie.elf`, `eboot.elf`, `eboot.bin`, and `libc.prx`; tie these output hashes to that manifest and preserve the complete build log.
5. Verify the staged/installed title artifact against the produced `eboot.bin` hash before any PS5 launch.

This is a provenance requirement for the **next** build; it does not retroactively verify Rev3.2.

**Status:** Source/build identity reconciliation is complete as far as available evidence permits, with all Linux/deployed identity verdicts remaining UNVERIFIED. WP0 remains stopped. The owner has authorized WP0 source changes and local build/test work in the candidate checkout. The implementation review found blocking build-manifest/asset and C++ concurrency/cleanup issues; fix and re-review before any real cross-build. PS5 deployment/launch and production integration are not authorized.


### 4.13 Owner approval — reproducible WP0 baseline and deterministic one-shot implementation (2026-12-28)

The owner explicitly approved:
- Using `D:\\CODEX\\PS5LM-wp0` as the candidate source baseline for the next controlled WP0 revision.
- Implementing deterministic opt-in one-transaction mode.
- Adding a reproducible pre-build input manifest and post-build artifact provenance.
- The reviewed safeguards for failure reporting, seq1 cleanup, lifecycle skipping, and callback-safe log shutdown.

**Important provenance boundary:** This approval does not retroactively prove that the Windows staging source produced the deployed Rev3.2 executable. Rev3.2 source/build/artifact identity remains UNVERIFIED. The Windows checkout is a candidate baseline for a new revision, not a verified reconstruction of the old deployed build.

#### Approved implementation scope

**A. Reproducible build provenance**
- Record root repository path, branch, HEAD, full porcelain status (including untracked paths), recursive submodule status, and relevant Git diffs.
- Hash every WP0 build input before build-time patch application: `wp0_harness.cpp`, `wp0_probe.h`, `build-wp0-ps5.sh`, `CMakeLists.txt`, `WP0_README.md`, both probe patches, and any other source/config/resource file actually consumed by the build.
- Record llama.cpp baseline submodule commit, tracked modifications, untracked build inputs, patch hashes, and post-patch resulting source/diff identity. Do not treat root HEAD as sufficient for untracked WP0 or dirty submodule inputs.
- Record compiler, linker, SDK/toolchain versions, relevant environment, effective flags/configuration and build command.
- Hash all output artifacts (`llvm-pie.elf`, `eboot.elf`, `eboot.bin`, `libc.prx`) and staged title assets. Bind outputs to the manifest/build ID and preserve complete logs.
- Verify the title-staged `eboot.bin` exactly matches the produced artifact before deployment. Do not launch until a separate owner-directed PS5 test step.

**B. Deterministic one-transaction mode**
- Add opt-in `--wp0-single-tx`; defaults and behavior without the flag must remain unchanged.
- Run exactly one selected first tuple (context/output/M4 in configured iteration order). Record the selected tuple. Define the first tuple as the selection; if it is skipped or fails prerequisites, terminate with a scoped skip/failure rather than silently advancing to another tuple.
- Stop after the first selected case attempt even when seq0 prefill fails before `run_transaction()`. Do not set the stop condition only after a successful/returned transaction.
- Break out of all relevant sweep loops and avoid entering lifecycle setup/prefill.
- Make `--wp0-cycles 0` skip all lifecycle setup/prefill and cycle execution while keeping lifecycle coverage incomplete in the summary.
- Emit structured, unambiguous scope/result fields, including `execution_mode`, `single_tx`, selected tuple, case/transaction result, `scoped_tx_ok` where applicable, and `required_matrix_complete=false` for intentionally scoped runs.
- Use a scoped-success verdict (for example `SCOPED_PASS_MATRIX_INCOMPLETE`) distinct from the full-matrix PASS. A zero process exit for scoped success is allowed only if all consumers and scripts are audited to key on the explicit scope/completeness fields. Scoped failures/skips must not report success.
- Preserve the default required plan of 16 sweep transactions plus 40 lifecycle transactions, subject to existing documented failure/skip behavior.

**C. Controlled failure, cleanup and resource safety**
- Ensure every controlled transaction failure has a terminal structured failure outcome and exact reason; failures before `run_transaction()` (such as seq0 prefill) also require an explicit terminal case-level event.
- Track whether seq1 may contain state. On controlled failure after sequence copy/state mutation may have occurred, attempt sequence removal and synchronization, then verify emptiness/Kpool cleanup where safe.
- If cleanup cannot be verified, record failure, mark the context unusable, and use context teardown as final boundary rather than continuing another case.
- Use RAII or equivalent reliable cleanup for sampler/batch resources on all paths.
- Do not overreach into unsafe cleanup after a confirmed device-loss/corrupt-context condition; document and test that case separately.

**D. Log closure and callback lifetime**
- Preserve per-record flushes.
- Ensure callbacks are unregistered, disabled, or otherwise quiesced and synchronized before closing file handles. A mutex alone is not sufficient if new callbacks can still arrive after close.
- Emit final controlled fatal/summary records where safe; flush and close both logs on controlled exits.
- Keep abrupt external termination limitations explicit; do not claim a signal-safe shutdown unless a tested mechanism is implemented.

#### Mandatory regression tests before PS5 deployment

1. One-shot happy path: exactly one selected tuple and one terminal case/transaction result; no second M4 case and no lifecycle prefill; seq1 cleanup verified; summary says `single_tx=true`, scoped success, and `required_matrix_complete=false`.
2. Default-list one-shot: stops after the first configured tuple, not merely after first transaction in a reduced list.
3. First-case skipped/prerequisite failure: records scoped skip/failure and does not advance to a later tuple.
4. Seq0-prefill failure: records terminal case failure and does not enter another tuple.
5. Controlled transaction failure after seq1 mutation: failure reason emitted, cleanup attempted and measured, sampler/batch released, context not reused if cleanup fails.
6. `--wp0-cycles 0`: full sweep runs but lifecycle setup/prefill is entirely skipped; lifecycle completeness remains false.
7. Default invocation: retains planned 16+40 transaction accounting and mandatory completeness semantics.
8. Callback/log shutdown: no callback writes after log closure; controlled exits flush/close both logs and preserve a parseable terminal record.
9. Build-manifest audit: source/patch/submodule/toolchain/flags input identity and artifact hashes are recorded, and staged EBoot hash matches built EBoot.

#### Workspace and deployment boundaries

- Candidate source root for this approved revision: `D:\\CODEX\\PS5LM-wp0`.
- Keep production checkout `D:\\CODEX\\PS5LM` and production title `PPSA99575` untouched.
- Keep WP0 title ID `PPSA99576`.
- Preserve the existing WP0 source branch and all intentional submodule modifications/untracked inputs. No `git clean`, reset, submodule reset, blanket staging, or unrelated file removal.
- Do not alter model files, unrelated prompt-cache settings, or use SSD-backed sequence snapshots.
- Do not integrate production Stateful or modify the normal GUI as part of this task.
- Build/test artifacts may be generated only in the WP0 checkout's dedicated output directory. The PS5 app remains stopped; no install or launch is part of this approval.

**Approval status:** Owner-approved implementation scope. This authorizes source changes and local WP0 build/test work within the above boundaries. It does not authorize deployment/launch on the PS5, production integration, changes to the production checkout/title, or any destructive Git cleanup. Before any PS5 launch, report the source diff, manifest, build results, artifact hashes, and regression evidence for owner review.


### 4.14 Approved implementation delivered in Windows staging checkout — build blocked (2026-12-28)

The owner supplied the implementation report for changes in:

`D:\\CODEX\\PS5LM-wp0\\ps5\\wp0_harness\\`

**Files modified:** exactly two files are reported:
- `ps5/wp0_harness/wp0_harness.cpp` — 1,579 lines; reported 808-line unified diff.
- `ps5/wp0_harness/build-wp0-ps5.sh` — 21,755 bytes.

No files in the production checkout `D:\\CODEX\\PS5LM`, llama.cpp submodule, or production title `PPSA99575` were modified. No Git commits/pushes, reset/clean operations, PS5 installs, or launches occurred.

#### 4.14.1 Before/after WP0 input hashes

| WP0 input | Before SHA-256 | After SHA-256 |
|---|---|---|
| `wp0_harness.cpp` | `6D3BCF0F01938E0366C1FFDA7AE1223EDD7D83752D6A26A79327E8E34863A9A9` | `9C4340FACC118788389728623CFFC703AD9FD45FF27FD04A3C350290630228BB` |
| `build-wp0-ps5.sh` | `62A6F6263BA586722D899F987A78EF68C1267BF68A301E536658F32772F9DDB0` | `B20AB80CE21C1D678AAE03398BE6CD9EC4122DCE178D981B0A41F82FED39C36D` |
| `wp0_probe.h` | `6483A5BB5EC717587EC8198A427A55E63B7262FFA8F4FA0BA26B7FD73E2C7ABA` | unchanged |
| `CMakeLists.txt` | `F04908813E78247DCFF0F50DACEA3030213960879BC0A6DFB03F41E9AC28B045` | unchanged |
| `WP0_README.md` | `2F3C66628AB160ED68146BC5F937EC149688DABAC0EDF9BBED69032E0F98FA7D` | unchanged |
| `wp0-probe-hooks.patch` | `893AABD744AAB5F631B3E54380CD5D24C459A535B99B259CC83A90F974984D11` | unchanged |
| `wp0-probe-hooks-r32.patch` | `15EA98F667470D54E0D260A6F8D33C38470ECED59F101B2A255DCA2D6B12CAE6` | unchanged |

These are owner-reported Windows staging hashes. They do not resolve the historical Rev3.2 source identity.

#### 4.14.2 Reported build-manifest implementation

The revised build script reportedly:
- Creates a unique build ID and per-build manifest/log directories without deleting prior manifest/log files.
- Generates a pre-build manifest before patch application, recording root repository identity/status, WP0 input hashes, probe-patch hashes, llama.cpp baseline identity/status/diff and untracked-file hashes, toolchain versions, environment and effective flags.
- Records post-patch llama.cpp identity/diff.
- Hashes executable/package outputs and staged title assets.
- Compares staged `eboot.bin` byte size and SHA-256 against the produced EBoot and exits with code 4 on mismatch.
- Writes a post-build manifest connecting input-manifest hashes, post-patch metadata, build-log hash, output artifacts and staged assets.

**Validation boundary:** Python syntax checks passed; the pre-build manifest generator ran against the Windows checkout. The post-build manifest generator was exercised with mocked artifacts. The positive and negative staged-EBoot equality tests used mocked files. No real PS5 artifacts or real post-build manifest from a compiled artifact set were produced.

#### 4.14.3 Reported one-shot and lifecycle changes

The revised harness reportedly adds:
- `--wp0-single-tx` while leaving default lists and the default 16 sweep + 40 lifecycle plan unchanged.
- Stop-after-first-selected-case behavior, including skipped cases and failures before `run_transaction()` (context init, effective config, baseline seq1, and seq0 prefill).
- Explicit selected tuple and scoped execution/result fields.
- `SCOPED_PASS_MATRIX_INCOMPLETE` with exit code 0 only for a successful scoped one-shot; mandatory full-matrix completeness remains false.
- Lifecycle setup/prefill skipped for single-tx and `--wp0-cycles 0`.
- Structured `case_failure` and terminal `tx` failure events.
- RAII wrappers for batch/sampler lifetime.
- Best-effort seq1 removal/synchronization and verification on controlled failure; a context is marked unusable when cleanup cannot be verified.

These implementation details are based on the owner's supplied implementation report. The 808-line source diff has not yet been independently reviewed in this checkpoint.

#### 4.14.4 Logging/shutdown changes and remaining review point

The revised source reportedly adds an `accepting` atomic flag, a closed state, guards on log emitters, callback unregistration via `llama_log_set(nullptr, nullptr)`, mutex-protected flush/close/nulling of both log streams, and fatal events on controlled fatal exits. Signal-safe SIGINT/SIGTERM shutdown is explicitly not claimed.

**Review requirement:** Static checks alone do not establish callback-lifetime safety. Before relying on this implementation, review the exact callback registration/unregistration contract, races between in-flight callbacks and `close_logs()`, all early-return paths, and the order of backend synchronization/context destruction relative to log closure. No callback may access a closed stream or destroyed logging state.

#### 4.14.5 Test/build status

| Check | Reported result |
|---|---|
| Python syntax for manifest generators | PASS |
| Pre-build manifest generation on Windows checkout | PASS |
| Post-build manifest generation | PASS with mocked artifacts |
| Staged EBoot comparison | PASS with mocked positive/negative cases |
| Static single-tx/control-flow checks | PASS |
| Static lifecycle guard and default 16+40 accounting checks | PASS |
| Static RAII/failure/logging checks | PASS; compiled/runtime unverified |
| C++ compilation | BLOCKED — no host compiler / WSL unavailable |
| PS5 cross-build, link and signing | NOT RUN — WSL `Wsl/E_ACCESSDENIED` |
| Compiled C++ regression tests | NOT RUN |
| PS5 runtime tests | NOT RUN |
| New real artifact hashes / real post-build manifest | NOT PRODUCED |

The Windows staging root is reported at branch `wp0/sequence-clone-harness`, HEAD `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`, with root `git status --short` showing `?? ps5/wp0_harness/`. The WP0 harness directory is untracked in Git; the two modified files remain within it. The Windows staging llama.cpp submodule is not initialized. The original Linux checkout's intentional submodule modifications must be preserved; do not overwrite that worktree with this staging tree or reset its submodule.

**Overall status:** Implementation source changes are reported complete in the Windows staging checkout; static checks are encouraging. This is **not yet a compiled or build-verified revision**. No PS5 deployment/launch is authorized by this result. The next gate is a real Linux/WSL build environment with the PS5 SDK and initialized/preserved llama.cpp inputs, followed by exact diff review, compilation, regression testing, manifest/artifact verification, and owner review before deployment.


### 4.15 Read-only review of implementation package SCRATCH/T4 — blockers before cross-build (2026-12-29)

The owner supplied the implementation review package at LittleFoxStudios/GPT/SCRATCH/T4. Reviewed the complete WP0 harness source and diff, complete build script and diff, probe header and both probe patches, plus all manifest samples and static/mock validation outputs. This review was read-only; no source files, local checkouts, builds, or PS5 deployment state were changed.

#### 4.15.1 P0 — Mandatory title assets are not staged

The uploaded build-wp0-ps5.sh creates sce_sys and sce_module, then stages EBoot, param.json, and libc.prx. It does not copy the mandatory ps5/app/sce_sys/icon0.png or selected third_party/ps5-homebrew-ui/sce_sys/pic1.dds.

The uploaded build-manifest.sample.json confirms its staged asset list contains only eboot.bin, sce_module/libc.prx, and sce_sys/param.json. The finalizer checks only produced-vs-staged EBoot equality; it does not assert required icon/splash presence or source hash equality. The mocked EBoot test can therefore pass while the title package omits mandatory assets.

**Required correction:** Restore icon and splash staging, add their source hashes to the pre-build input manifest, and fail closed unless both required staged assets exist and match their expected source hashes. Add positive and missing/corrupt-asset negative tests.

#### 4.15.2 P0 — Uninitialized llama.cpp is not distinguished from the root repository

The owner reports the Windows staging checkout's llama.cpp submodule is uninitialized. However, the live Windows pre-build manifest sample records llama_cpp_baseline.head as root HEAD 03eaf691c1012f8d4d99e8107eeef0db5ae8151e, status_porcelain as the root repository's seven untracked WP0 files, tracked_diff_bytes=0 with the empty-input SHA-256, untracked_files={}, and submodule_status as an MSYS/Windows error string.

The sample therefore does not reliably identify the llama.cpp worktree; it records root-repository identity in llama fields instead of an explicit UNINITIALIZED/ERROR state. The script serializes failed Git commands as text and does not fail preflight when the resolved Git top-level path is not the expected llama.cpp directory.

**Required correction:** Resolve git -C "$llama" rev-parse --show-toplevel, canonicalize it, and require exact equality with the expected llama.cpp directory. Require a valid submodule HEAD and readable status before patch application. If the submodule is absent, uninitialized, or Git commands fail, record an explicit invalid/incomplete state and stop before patching/building. Never attribute root HEAD/status to llama.cpp.

#### 4.15.3 P1 — Build-input manifest is incomplete

The pre-build manifest hashes the seven enumerated WP0 files, but the build script also consumes or invokes build inputs not currently hashed explicitly, including:
- ps5/app/toolchain.cmake, ps5/app/ps5cxx, ps5/app/ps5cc, and app support sources such as heap_info.cpp, compat_app.c, and cpp_runtime.cpp.
- scripts/apply-patches.sh, root patches/*.patch and patches/fleet/*.patch sets, and optional patches/sdk/*.patch.
- The RADV link recipe/script and generated effective linker flags.
- PS5 native packaging tool, Vulkan/RADV archive, runtime libc.prx, SDK/compiler/linker/ar/nm tools and relevant SDK revision/input files.
- ps5/app/sce_sys/param.json, mandatory icon0.png, and selected pic1.dds.

The root manifest records porcelain status but not a root tracked-diff hash or hashes for all consumed untracked/modified files. The llama.cpp baseline and post-patch records use git diff --binary, which omits staged/index changes; untracked files are listed separately, but ignored generated files and dirty nested-submodule inputs are not comprehensively captured.

**Required correction:** Generate an explicit dynamic input inventory from actual build commands and patch globs, and hash every consumed input. Record root staged+unstaged tracked diff (for example, git diff HEAD --binary digest), root untracked inputs, llama staged+unstaged diff and untracked inputs, and nested-submodule status/diffs where consumed. Required missing hashes must invalidate the manifest rather than silently become null.

#### 4.15.4 P1 — Build IDs do not isolate actual build outputs

The script gives each run unique manifest and log directories, but retains shared paths for $out/obj, $out/llama (CMake cache/build directory), $out/llvm-pie.elf, eboot.elf, eboot.bin, and $out/title/$wp0_title_id. Build IDs therefore do not isolate CMake cache, object files, produced artifacts, or staged title. Previous artifacts are overwritten and later runs can invalidate paths referenced by older manifests. The shared CMake build directory can retain compiler/toolchain cache state.

**Required correction:** Use a per-build-ID output root for CMake, object files, generated stubs, artifacts and staged title, or otherwise provide an equivalent immutable per-run build directory. Preserve previous build outputs and make each manifest refer only to its own artifacts.

#### 4.15.5 P1 — Build log hash is captured before the log is complete

The script redirects output to a still-running tee -a "$build_log" process. PY_POST hashes build_log while redirection is still active, before the finalizer's own output and the final packaged line have been emitted and the tee pipe has closed. The final manifest's build_log entry is therefore not demonstrably the hash of the complete final build log.

**Required correction:** Close the logging pipe and wait for tee before computing the final log hash, or have a parent wrapper generate/finalize the manifest after the build process exits. Label any intermediate log hash as partial.

#### 4.15.6 P1 — C++ log counters are read without synchronization

wp0_llama_log_cb increments g_log.alloc_fail_events, g_log.dev_loss_events, and g_log.graph_err_events while holding g_log.mu. These are plain uint64_t fields, but run_transaction reads them without acquiring the mutex when taking fail_before/dev_loss_before, calculating dev_loss_seen, deciding whether cleanup is safe, and setting zero_alloc_fail.

This is a C++ data race/undefined behavior and can undermine the new device-loss-aware cleanup decision.

**Required correction:** Make these counters atomic with defined loads/increments, or use a consistent mutex-protected snapshot helper. Cleanup decisions must read reliable device-loss state.

#### 4.15.7 P1 — Normal completion cleanup does not check device loss before touching seq1

The new finalize_failure path checks device-loss state and skips seq1 removal when device loss has already been observed. The normal generation-completion path, however, calls llama_memory_seq_rm() and llama_synchronize() before checking whether g_log.dev_loss_events increased; context_unusable is set only afterward.

**Required correction:** Take a synchronized device-loss snapshot before normal cleanup. If device loss occurred, do not call sequence cleanup/probes on the potentially lost/corrupt context; mark it unusable, emit a failure result, and tear it down safely.

#### 4.15.8 P1 — Callback quiescence must be proven before log closure

The callback-side accepting check, closed check under g_log.mu, and file-pointer nulling are useful safeguards. However, the implementation does not explicitly track/drain callbacks already in flight before close_logs returns. Confirm llama_backend_free fully quiesces and joins all possible logger-callback sources before the logger is replaced and streams are closed; otherwise add an in-flight callback drain. A callback that entered before accepting=false must not remain queued against a mutex/global state destroyed at process exit.

The llama.cpp public header documentation states that a null llama_log_set callback routes future logging to stderr and that logger state is global and the setter is not thread-safe. The setter must only be changed after all llama logging activity is quiescent. Preserve the order in which contexts/model/backend are freed before normal-path close_logs(), and verify the same on fatal paths. Confirm the exact behavior against the pinned submodule header during Linux build review.

#### 4.15.9 P2 — Additional one-shot and RAII hardening

- For failures before the output/M4 loops (ctx_init, effective-config, baseline seq1, or context-level skip), the summary sets selected context but leaves selected output/M4 at zero. Record the intended first tuple or explicitly distinguish a context-level pre-case failure from a selected tuple.
- BatchGuard and SamplerGuard provide RAII destruction, but initialization success is not checked before dereferencing batch arrays or adding samplers. Add allocation/null validation and a controlled terminal failure path.
- Static brace/parenthesis checks and text-based control-flow checks do not establish C++ compilation, runtime behavior, logger concurrency correctness, or SDK API compatibility.

#### 4.15.10 Review verdict and next gate

**Positive findings:** The one-shot sweep break logic is broadly consistent with the approved scope; it handles a skip and seq0-prefill failure, avoids lifecycle setup in single-tx mode, adds scoped summary fields, and leaves default 16+40 matrix accounting in place. The --wp0-cycles 0 lifecycle guard is present. Python manifest blocks parse and run in the Windows mock/test environment, and the mocked produced-vs-staged EBoot positive/negative comparison behaves as reported.

**Blocking findings:** Mandatory title-asset staging is missing; the manifest does not fail closed for an uninitialized/misidentified llama.cpp submodule; input coverage and build output isolation are insufficient for reproducible builds; the build-log hash is incomplete; C++ counter synchronization and device-loss cleanup need correction; callback quiescence requires proof.

**Current verdict:** Implementation is not ready for cross-build review or PS5 deployment. No cross-build, compiled C++ tests, or runtime tests have been performed. The current source may be corrected in the approved WP0 staging checkout, but keep the app stopped. After these issues are corrected, review the new diff and manifest, then attempt a real Linux/WSL cross-build. PS5 installation/launch remains a separate approval gate.

## 5. Configuration to preserve

| Setting | WP0 value / decision |
|---|---|
| Model | `Qwen4-35B-A3B-RP-Uncensored.i1-IQ2_XS.gguf` |
| Model size | 22,822,007,232 bytes |
| GPU layers | 999 |
| MoE streaming | Enabled |
| Routed expert placement | CPU buffer override now applied locally |
| MoE cache budget | 5,632 MiB |
| Batch / ubatch | 256 / 64 |
| K/V cache | Q8_0 / Q8_0 |
| Flash Attention | Enabled |
| Context tiers | 65,536 and 131,072 |
| Output tiers | 8,192 and 16,384 |
| M4 sweep | 1,024 / 4,096 / 8,192 / 16,384 |
| Lifecycle cycles | 20 per context tier |
| SSD-backed sequence snapshots | Excluded |

Do not disable MoE streaming as a workaround. Do not move all model tensors to CPU. Preserve the existing GPU/offload configuration and unrelated prompt-cache settings. SSD-backed sequence snapshots remain excluded.

## 6. WP0 title assets and GUI plan

### 6.1 Required branding sources

The owner identified the authoritative sources in the production checkout:

- App icon source: `D:\CODEX\PS5LM\ps5\app\sce_sys\icon0.png`.
- Branded splash source: `D:\CODEX\PS5LM\brand\ps5lm-background.svg`.

Owner verification on 2026-12-28 established the following exact asset facts:

| Asset | Reported format / dimensions | SHA-256 |
|---|---|---|
| Production icon `ps5/app/sce_sys/icon0.png` | PNG, 512×512, 8-bit RGB | `5c9d1d8bd19b8c1aaf722313e6a1f119f4a3918bd1250db81d44b48b700c14f6` |
| WP0 icon source `ps5/app/sce_sys/icon0.png` | PNG, 512×512, 8-bit RGB | `5c9d1d8bd19b8c1aaf722313e6a1f119f4a3918bd1250db81d44b48b700c14f6` |
| Branded splash `brand/ps5lm-background.svg` | SVG; `viewBox="0 0 3840 2160"` | `284019ca509227e7b02802926dc699a52f0f141ced16b13857ff98b5a0fe1c66` |

The production icon and WP0 icon source are byte-for-byte identical, so the existing WP0 source is authoritative and no icon redesign or production-file copy is necessary.

The user's PATH probe for `magick`, `convert`, `ffmpeg`, `texconv`, and `ddsconv` found only `/usr/bin/ffmpeg`. This is not proof that FFmpeg can encode BC7 DDS; no SVG rasterization / DDS encoding pipeline has yet been verified. Do not assume that renaming a raster image or the source SVG to `.dds` is valid.

The owner has designated the existing `D:\\CODEX\\PS5LM\\third_party\\ps5-homebrew-ui\\sce_sys\\pic1.dds` as the ready-to-stage WP0 launch background. Use the corresponding file in the WP0 checkout at `third_party/ps5-homebrew-ui/sce_sys/pic1.dds` as the packaging source. The alternative `.deps/src/PS5_Vulkan/sce_sys/pic1.dds` is a different file and is not selected.

The required installable WP0 destination for the icon is:

`PPSA99576\sce_sys\icon0.png`

**Owner-confirmed packaging requirement:** if `icon0.png` is not present in the installed title's `sce_sys` directory, the application will not be shown after installation. Therefore the icon is a mandatory title-package asset, not an optional cosmetic extra.

The original SVG remains the editable branding artwork, but conversion is not required for the current WP0 package: the owner has identified an existing prebuilt `pic1.dds`. Copy that DDS directly into `sce_sys/pic1.dds`; do not regenerate it during the build. `pic0.dds` is the selection background and remains optional.

### 6.1.1 Read-only source audit and selected assets (2026-12-28)

The owner confirmed the authoritative asset locations and ran read-only checks:

| Source | Format / dimensions | SHA-256 |
|---|---|---|
| Production icon `/mnt/d/CODEX/PS5LM/ps5/app/sce_sys/icon0.png` | PNG, 512×512, RGB | `5c9d1d8bd19b8c1aaf722313e6a1f119f4a3918bd1250db81d44b48b700c14f6` |
| WP0 icon `ps5/app/sce_sys/icon0.png` | PNG, 512×512, RGB | `5c9d1d8bd19b8c1aaf722313e6a1f119f4a3918bd1250db81d44b48b700c14f6` |
| Branded editable SVG `/mnt/d/CODEX/PS5LM/brand/ps5lm-background.svg` | SVG viewBox `0 0 3840 2160` | `284019ca509227e7b02802926dc699a52f0f141ced16b13857ff98b5a0fe1c66` |
| Selected WP0 splash DDS `third_party/ps5-homebrew-ui/sce_sys/pic1.dds` | DDS DX10, 3840×2160, DXGI 98 (`BC7_UNORM`), one mip | `3c3ad6e69c1689a61aeff3833dedd7395bed229710a06d0220e1c5b892535850` |

The production and WP0 icon files are byte-for-byte identical. The WP0 icon source is suitable for staging at `PPSA99576/sce_sys/icon0.png`.

**Owner-selected splash package source:** `D:\\CODEX\\PS5LM\\third_party\\ps5-homebrew-ui\\sce_sys\\pic1.dds`. The corresponding file inside the WP0 checkout was inspected and is the selected direct-copy input. Its validated DDS properties are:
- 3840×2160 dimensions.
- DX10 header with DXGI format ID 98 (`BC7_UNORM`).
- One mip level.
- File size 8,294,548 bytes.

The alternative `.deps/src/PS5_Vulkan/sce_sys/pic1.dds` has a different hash (`bedd7c3198a599337fc1fa35483ac9c703fa77cdb7b1bdaf8fba1845755f9d8a`) and is not selected. The exact production checkout DDS hash has not yet been independently compared with the WP0 checkout copy; the build should use the selected file inside the WP0 checkout.

The branded SVG was successfully rendered by FFmpeg/librsvg to `/tmp/ps5lm-background-3840x2160.png` (3840×2160 RGBA), SHA-256 `e28b0dd965f2efa33379e2a7eb049810bf7dc46eb47e88721e82d25637b2ae12`. This confirms SVG decoding, but the PNG is not required for the current packaging path because the prebuilt DDS is selected.

The previous Compressonator/BC7 encoder investigation is superseded. No encoder download, installation, SVG conversion, or build-time network dependency is required for WP0 title packaging.
 
### 6.2 Build-script packaging requirement

The WP0 build script still deletes and recreates the title staging directory with:

```bash
rm -rf -- "$app"
mkdir -p "$app/sce_sys" "$app/sce_module"
```

Immediately after recreating the directories, the script now:
1. Requires `$root/ps5/app/sce_sys/icon0.png` and copies it to `$app/sce_sys/icon0.png`.
2. Requires `$root/third_party/ps5-homebrew-ui/sce_sys/pic1.dds` and copies it directly to `$app/sce_sys/pic1.dds`.
3. Compares staged and source files byte-for-byte.
4. Validates the DDS file size, DX10 header, 3840×2160 dimensions, DXGI format 98, and one mip level.
5. Prints the staged asset hashes.

The local script passed `bash -n`; the exact diff showed only the intended asset-staging block. The subsequent full WP0 build completed with `BUILD_EXIT=0` and produced the verified title assets listed above.

This is a WP0-only local source change. It must not alter production source, production title `PPSA99575`, or llama.cpp. The local WP0 source remains unpublished; the GitHub checkpoint is documentation-only.

### 6.3 GUI restoration

WP0 remains headless by design. The normal PS5LM application and GUI are not being discarded. After WP0 proves or disproves the sequence-clone approach, the next separate application phase can restore/use the normal PS5LM GUI and integrate only the validated backend behavior. No GUI work is required to pass the WP0 feasibility gate, and no production GUI integration is authorized by this checkpoint.

## 7. Remaining blockers and next actions

| Priority | Item | Status |
|---|---|---|
| P0 | Stage mandatory `icon0.png` and selected prebuilt `pic1.dds` during every WP0 build | Complete |
| P0 | Verify staged asset hashes and DDS header properties | Complete |
| P0 | Rebuild WP0 and verify complete package / `BUILD_EXIT=0` | Complete |
| P0 | Preserve the current run's logs before any future relaunch because the harness opens logs in write/truncate mode | Complete — T4 snapshot captured before owner stopped WP0 |
| P0 | Complete the first 64K / 8K / M4-1K transaction | Complete — `ok=true` |
| P0 | Verify committed seq0 tensor/fingerprint/Kpool equality after temporary generation | Complete — all true |
| P0 | Verify working seq1 cleanup / empty Kpool state | Complete — `seq1_empty=true` |
| P0 | Explain the follow-on pass after the first `tx` | Complete in Gemini's Windows staging-source audit — next intended M4=4,096 sweep case; second pass stopped during generation, no terminal verdict |
| P0 | Reconcile audited Windows staging source with exact Linux WP0 source/build provenance | Complete as far as available evidence permits — Linux/build/deployed identity remains UNVERIFIED |
| P0 | Audit WP0 post-transaction control flow, `cycle=-1`, generation bounds, and second-pass terminal behavior | Pending — source audit only; no mutations |
| P0 | Implement reproducible next-build manifest covering WP0/submodule inputs, toolchain/flags and output hashes | Partial; review found missing inputs, submodule identity fail-open, shared outputs, incomplete log hash |
| P0 | Implement deterministic one-transaction mode, including prefill-failure stop, skip semantics, scoped result, cleanup and callback-safe log closure | Static path present; C++ counter/device-loss/callback-quiescence corrections required before cross-build |
| P1 | Execute the 16 required context/output/M4 combinations | Not started |
| P1 | Execute the 40 lifecycle cycles | Not started |
| P1 | Validate clone isolation, working-sequence cleanup, and committed-sequence integrity | Not started |
| P1 | Prove total GPU allocation stability; RADV-internal and out-of-scheduler Kpool allocations remain uninstrumented | Unverified |
| P1 | Establish APR hardware activity separately from MoE streaming | Unverified |

The first 64K / 8K / M4-1K transaction passes its generation, clone-equivalence, seq0 preservation, and seq1 cleanup assertions. Gemini's read-only audit of the Windows staging source explains the T4 follow-on as the intended next M4=4,096 sweep transaction, not an accidental loop. The owner stopped WP0 about 23.13 seconds into that second generation, so no second terminal verdict exists. Before any patch or relaunch, reconcile the audited staging file with the exact Linux WP0 source/build provenance and approve the proposed one-transaction mode. The 16-case matrix, 40 lifecycle cycles, total GPU allocation stability, and APR activity remain outstanding or unverified.

## 8. Execution boundary

This checkpoint records the current local WP0 progress and owner-confirmed title-asset requirements. The GitHub update is documentation-only. It does not publish the local WP0 branch, stage the user's local submodule changes, change production source/title `PPSA99575`, modify the model file, or deploy anything to the console.

Preserve the user's local worktree and all intentional llama.cpp modifications. No `git clean`, reset, submodule reset, blanket staging, or unrelated rebuilds. Production Stateful integration and GUI changes remain separate future work and are not authorized by this WP0 checkpoint.


## 9. T5 correction checkpoint (2026-12-29)

Codex's T5 editing pass is complete in the isolated WP0 Windows staging folder. The complete source-review package is archived at [LittleFoxStudios/GPT — SCRATCH/T5/wp0_harness](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/T5/wp0_harness). This does not publish the WP0 source branch or change the PS5LM production checkout.

The T5 source review confirms improvements to counter synchronization, llama.cpp worktree/pin validation, per-build output directories, asset staging, final log hashing, lifecycle prefill invalidation, and allocation guards. The current preflight correctly fails closed when the llama.cpp submodule is uninitialized and required local dependencies/assets are absent. Codex reports 16 Python tests and static parsing/delimiter checks passed; no native C++ compile/test, sanitizer run, Bash syntax check, clean pinned patch test, PS5 build, or runtime test has been completed.

Remaining blockers include callback lifetime/quiescence proof, strict CLI parsing and exception handling, case-insensitive device-loss detection, an explicit OOM/graph-error cleanup policy, pinned asset identity and `param.json` validation, tool-version return-code checks, and execution of the C++ safety fixture. The duplicate probe-patch overlap is not confirmed to break clean application because the pinned `apply-patches.sh` checks for already-applied patches; clean-checkout patch-order validation remains unverified. Detailed findings and the independent review brief are in [audits/WP0_T5_IMPLEMENTATION_REVIEW.md](audits/WP0_T5_IMPLEMENTATION_REVIEW.md).

**Next owner/agent action:** Gemini performs a read-only adversarial review of the T5 package. No concurrent source editing is requested during that review. After reconciling her findings, authorize only targeted edits. Keep WP0 stopped and do not install or launch T5 until the source gates, real cross-build, and manifest checks pass. The first Rev3.2 transaction remains a historical single-case pass; the 16-case matrix, 40 lifecycle cycles, total GPU allocation stability, and APR activity remain outstanding or unverified.


## 10. Gemini T5 adversarial audit and reconciliation (2026-12-29)

Gemini completed the requested Phase 1 read-only audit. No files were modified, built, deployed, or launched during her audit. She did not verify GitHub remote state. Her full report and ChatGPT reconciliation are recorded in [audits/WP0_T5_GEMINI_ADVERSARIAL_AUDIT.md](audits/WP0_T5_GEMINI_ADVERSARIAL_AUDIT.md).

**Confirmed P0 blockers:** (1) WP0 packaging changes only `titleId` in `param.json`, leaving production `contentId`/`conceptId` metadata, and `WP0_TITLE_ID` is not validated or forbidden from being `PPSA99575`; (2) callback draining does not protect a delayed callback entering after static destruction, and the pinned logger-setter synchronization contract remains unverified. Strict CLI parsing/exception safety is also treated as execution-blocking because an unknown/misspelled one-shot flag can be silently ignored and trigger the full matrix.

**Additional required corrections:** case-insensitive device-loss classification and typed failure reporting; checks after memory-clearing operations; explicit OOM/graph-error cleanup policy; fail-closed host/SDK tool-version checks; pin approved icon/splash hashes and validate PNG/DDS formats/dimensions; wire and run the host C++ safety fixture; test patch order against a clean pinned submodule; and consider a non-blocking serial build lock. Early event tuple fields and ignored-file inventory are lower-priority hygiene.

**Disputed finding:** the WP0 probe patches contain duplicate hunks, but ChatGPT inspected the pinned base-commit `scripts/apply-patches.sh`, which tries `git apply --reverse --check` before applying a patch. Thus duplicate content does not prove clean-checkout failure. Mark clean patch-order behavior **UNVERIFIED** until tested; do not remove the patch on assumption.

**Next step:** Gemini is proposed for a bounded targeted implementation pass within the isolated WP0 staging checkout, only after explicit owner approval. No source changes are authorized by this checkpoint. Keep production checkout/title `PPSA99575`, user llama.cpp modifications, model files, and console untouched. No WP0 install/launch until source corrections, cross-build, and manifest checks pass.

## 11. Gemini Phase 2 targeted corrections — implementation reported complete (2026-12-29)

The owner explicitly approved Gemini's bounded Phase 2 implementation pass in the isolated D:\CODEX\PS5LM-wp0\ps5\wp0_harness directory. Gemini reports seven files changed there: wp0_harness_safety.hpp, wp0_harness.cpp, wp0_build_support.py, build-wp0-ps5.sh, CMakeLists.txt, tests/wp0_harness_safety_test.cpp, and tests/test_wp0_review.py. No source package has yet been independently re-opened in this checkpoint; exact hashes and full reconciliation are recorded in audits/WP0_T5_PHASE2_IMPLEMENTATION_REPORT.md.

### 11.1 Reported corrections

- **WP0 title identity:** structured staged-JSON transformation and validation; only PPSA99576 accepted, production PPSA99575 rejected. Reported staged metadata derives from D:\CODEX\SCRATCH\PPSA99576\sce_sys\param.json. Verify this reference's provenance and platform validity before packaging; internal consistency alone is insufficient.
- **Callback lifetime:** logger, failure-counter, and callback-drain state changed to intentionally immortal heap-allocated singletons; closed callback gate rejects delayed entrants; accepted callbacks drain before log files close. This addresses the prior static-destruction hazard, but pinned llama_log_set() semantics and backend logging quiescence remain UNVERIFIED, and the C++ test was not executed.
- **CLI/exception safety:** strict numeric parsers, unknown/missing option rejection, range checks, and exception boundaries added. Python tests reportedly cover malformed/misspelled options and parsing failures.
- **Failure cleanup:** case-insensitive device-loss/allocation/graph classification, synchronized failure snapshots, explicit cleanup policy, and context invalidation; memory-clear paths check for device loss.
- **Tool preflight:** required host/SDK tool checks now fail closed on missing executable, nonzero result, timeout, or invocation exception.
- **Assets:** approved icon/splash SHA-256 pins and PNG/DDS structural validation added. The exact selected pic1.dds is still missing in the Windows WP0 checkout, so asset staging/build preflight remains blocked.
- **Host validation and locking:** C++ fixture wired into CMake/CTest; nonblocking lock uses POSIX fcntl.flock and Windows msvcrt.locking. Windows lock test reportedly passes; POSIX path remains untested.
- **Event/log hygiene:** selected tuple fields are retained on early failures, device-loss exits emit case_failure, and log pointers are nulled after close.

### 11.2 Test and build state

| Check | Current status |
|---|---|
| Python syntax and 19 Python regression tests | **PASS — Gemini-reported** |
| Title-ID/metadata transform, tool failure paths, icon hash/PNG and PNG/DDS validators | **PASS — Gemini-reported Python tests** |
| Windows lock contention | **PASS — Gemini-reported** |
| C++20 fixture compile and execution | **BLOCKED** — no host compiler/CMake available |
| Bash -n | **BLOCKED** — WSL returned Bash/E_ACCESSDENIED |
| POSIX fcntl.flock path | **UNVERIFIED** |
| Pinned llama.cpp logger contract and patch sequence | **BLOCKED / UNVERIFIED** — submodule not initialized |
| Selected splash staging | **BLOCKED** — exact approved pic1.dds missing |
| PS5 cross-build, real build manifest, install/launch/runtime | **NOT RUN** — outside Phase 2 approval |

The 19-test Python PASS does not establish C++ compilation/runtime correctness, callback concurrency safety, Bash syntax, POSIX locking, clean pinned patch application, or PS5 build/runtime success.

### 11.3 Source hashes and workspace boundary

At the time the Phase 2 report was first checkpointed, the seven SHA-256 values had not yet been independently recomputed. This was superseded by the read-only T6 Phase 3 audit: all seven T6 source-file hashes now independently match Gemini's report, and the complete supplied seven-file diff reconstructs all seven files exactly from the archived T5 blobs. See Section 12 and audits/WP0_T6_PHASE3_INDEPENDENT_AUDIT.md.

Gemini reports root git status --short as ?? ps5/wp0_harness/, with no stage/commit/push/branch change. The original production checkout, parameter template, patches, llama.cpp submodule, model files and PS5 console remain agent-reported untouched; this audit did not inspect the local Windows filesystem or independently verify those local non-modification claims.

### 11.4 Verdict and next gate

**Phase 2 implementation: REPORTED COMPLETE. WP0 build readiness: BLOCKED.** The independent T6 source audit has now superseded the source-diff/hash review gate. Its remaining P1/P2 findings and next actions are recorded in Section 12 and audits/WP0_T6_PHASE3_INDEPENDENT_AUDIT.md.

No cross-build, PS5 installation, or launch is authorized by the Phase 2 approval. Obtain a separate owner approval for any additional source-correction phase and later for a cross-build. The 16 required parameter combinations, 40 lifecycle cycles, total GPU allocation stability, and APR hardware activity remain outstanding or unverified; production Stateful integration remains unauthorized.

## 12. T6 Phase 3 independent source audit (2026-12-29)

The owner supplied [LittleFoxStudios/GPT — SCRATCH/T6](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/T6), containing the seven Phase 2 source files, an 80,433-byte unified diff against T5, a test transcript and the WP0 reference `PPSA99576/sce_sys/param.json`. The full read-only audit is preserved in [audits/WP0_T6_PHASE3_INDEPENDENT_AUDIT.md](audits/WP0_T6_PHASE3_INDEPENDENT_AUDIT.md).

### 12.1 Integrity and diff reconstruction — PASS

- Independently recomputed SHA-256 for all seven Phase 2 files; all seven exactly match Gemini's reported hashes.
- Compared the archived T5 and T6 Git blobs for each file.
- Applied each corresponding section of `PHASE2_VS_T5.diff` to the T5 text; all seven reconstructed outputs match the T6 files exactly.
- The package contains exactly the seven expected changed-file sections. This establishes package integrity and diff consistency, not compilation or runtime correctness.

### 12.2 Source corrections confirmed

- **Callback gate:** accepted callbacks hold a lease; shutdown closes admission and waits; callback-reachable logger/counter/gate objects are immortal; logs close after the gate drains. The exact pinned llama.cpp `llama_log_set()` dispatch/quiescence semantics remain UNVERIFIED because the submodule was not initialized or inspected.
- **Title metadata:** staging uses the existing app `param.json` as its template, then replaces and validates `titleId`, `conceptId`, `contentId` and localized `titleName`. The supplied T6 WP0 reference and fetched production template differ in exactly these four fields; other JSON values match. The WP0 ID is restricted to `PPSA99576`, and `PPSA99575` is rejected. This supports source-level transformation consistency, not PS5 package/platform acceptance.
- **CLI, build tooling and assets:** unknown/missing flags and malformed numeric values are rejected; required host/SDK tool checks fail closed; asset hashes and PNG/DDS headers are pinned/validated; per-build paths and a cross-platform lock wrapper are present; the fixed context/output/M4 matrix and 20-cycle default are unchanged.
- Device-loss checks now follow both sweep and lifecycle `llama_memory_clear()` calls; failure-policy recording and context invalidation were added.

### 12.3 Remaining source defects

**P1 — OOM classifier false positives:** `classify_llama_log_line()` checks for the substring `oom`, which also occurs in ordinary words such as `room`, `classroom` and `zoom`. A benign message can therefore increment the allocation-failure counter and alter cleanup/verdict telemetry. Replace this with phrase or token-boundary matching and add negative tests.

**P1 — cleanup only re-checks device loss:** the initial cleanup decision uses allocation/graph counters captured at transaction entry, but after sequence removal, synchronization and cleanup probes the code rechecks only device loss. A new allocation or graph failure during cleanup may be followed by more backend calls and may not set `context_unusable`. Use a unified failure baseline; re-check device-loss, allocation-failure and graph-error state after every backend operation; stop immediately and mark the context unusable on any prohibited failure.

**P1 — host `std::bad_alloc` handling:** transaction catch blocks route `std::bad_alloc` through generic `std::exception` handling and `finalize_failure(..., true)`. This can permit backend cleanup after host allocation failure. Add a specific `std::bad_alloc` branch that selects a conservative no-backend-cleanup/context-unusable path.

**P1 — non-portable WSL tool probes:** `collect_build_inputs()` sends `--version` to every host utility, including `sh` and `awk`. Common Ubuntu/WSL dash and mawk implementations reject these generic probes, which can make preflight fail despite both utilities being installed. This is an environment-dependent static finding; test the exact WSL host and use per-tool or portable no-op probes. See the Phase 3 audit for upstream manual references.

**P2 — parser completeness:** cache-type arguments `-ctk` and `-ctv` still accept arbitrary strings, and `parse_kv_type()` silently falls back to Q8_0 for unknown values. Individual zero entries in tier lists are not rejected.

**P2 — C++ test validity:** the fixture relies entirely on `assert()`, so `NDEBUG` builds can compile the checks out. Its callback test sets a flag before entering `close_and_wait()` and sleeps, without first waiting for the gate to become closed; scheduling can allow a false-positive pass. Make assertions release-safe, wait for observable gate closure and use bounded synchronization.

**P2 — CMake test target is not standalone:** the CMake project unconditionally declares the main harness target and references the llama.cpp SHA256 source even when only the independent safety fixture is desired. An uninitialized submodule can prevent CMake generation. The shell build script does not configure this harness CMake project or run CTest. Split/guard the host fixture project and link portable thread support, then execute it.

**P2 — build lock and Python-test hygiene:** POSIX `flock` was not exercised. The shell recursion marker `WP0_BUILD_LOCK_HELD=1` is caller-settable and can bypass lock acquisition if pre-set. The reported Python lock test passes but emits two ResourceWarnings for unclosed subprocess pipe readers.

### 12.4 Validation boundary and next gate

The supplied test transcript reports Python syntax and 19 Python regression tests PASS (19 tests, 8.653 seconds). The transcript also records two unclosed-pipe ResourceWarnings. Bash `-n` was BLOCKED by WSL access denial; C++20 fixture compile/run was BLOCKED because no compiler/CMake was in PATH; selected `pic1.dds` is missing in the Windows checkout; pinned llama.cpp/logger contract and clean patch application remain BLOCKED/UNVERIFIED.

No build or test was run by the reviewer. No cross-build, manifest, deployment, install, launch, APR activity, or full GPU allocation test was performed. The 16 parameter combinations and 40 lifecycle cycles remain outstanding.

**Current verdict: T6 integrity PASS; source review found three direct P1 safety defects plus one environment-dependent P1 preflight compatibility risk; WP0 build readiness BLOCKED.** The next phase should be an owner-approved, narrowly scoped correction pass for P1-1 through P1-4, followed by a standalone assertion-safe C++ host test path and Linux/WSL validation (C++20 fixture/CTest, Bash syntax and POSIX lock). Restore the exact approved splash asset and inspect the pinned logger contract/patch sequence in a separate clean pinned checkout. Do not mutate the owner's existing submodule worktree. No PS5 cross-build, install, launch or production integration is authorized by this audit.


## 13. Phase 3.1 host validation checkpoint and Phase 3.2 next gate (2026-12-29)

The owner reports that Phase 3.1 isolated host validation passed in a Linux sandbox VM using SHA-256-verified staged copies of the current WP0 harness files. The reported checks were: C++20 safety fixture compile/run with `g++ 12.2.0` and warning flags (`-Wall -Wextra -Wformat=2 -Werror=format -pthread`), standalone compile/run of the exact extracted `fprint_json_escaped()` helper, GNU Bash 5.2.15 `bash -n`, and the Python regression suite (21/21). The Windows WSL and Git Bash attempts were blocked by environment access errors; the isolated VM was used instead. The full report and limits are documented in [audits/WP0_PHASE3_1_HOST_VALIDATION_CHECKPOINT.md](audits/WP0_PHASE3_1_HOST_VALIDATION_CHECKPOINT.md).

**Scope verdict:** Phase 3.1 host validation PASS. This is not a complete WP0 executable build or PS5 target validation. The complete T7 source snapshot has not yet been independently retrieved; its seven file hashes and the reported Linux staged-copy parity remain owner-reported. The supplied Phase 3.1 transcript does not establish execution of the Linux `collect_build_inputs()` preflight path, so the earlier `sh --version` / `awk --version` portability concern remains UNVERIFIED. The exact pinned llama.cpp logger callback contract and clean patch order, selected `pic1.dds` availability/hash in the intended WP0 build checkout, and whole-program PS5 SDK integration remain open.

**Next phase — Phase 3.2 integration-readiness audit:** Begin read-only. Publish a complete T7 package (seven files, full T6-to-T7 diff, change history, hashes, and validation transcript); independently verify its hashes and reconstruction; inspect the exact pinned llama.cpp logger setter/dispatch contract and clean patch application in a separate checkout; exercise the Linux host-tool preflight using the actual intended `sh` and `awk`; and verify the approved splash asset. Do not touch the owner's existing llama.cpp worktree. Any source correction must be separately bounded and reviewed. A PS5 cross-build requires separate explicit approval after these gates pass; installation, launch, and production integration remain separate approvals.

**Current disposition:** WP0 STOPPED. No cross-build, install, launch, full matrix run, 40-cycle run, or production integration is authorized by this checkpoint.

## 14. WP0 Phase 3.4 — Read-only toolchain readiness (2026-12-29)

## 1. Outcome

**Phase 3.4 read-only audit: COMPLETE.**  
**T10 package integrity: PASS (9/9 SHA-256 entries).**  
**WP0 PS5 cross-build readiness from the Windows sandbox: NOT READY.**  
**WP0 remains STOPPED. No PS5 cross-build, install, launch, full matrix, or production Stateful integration is authorized by this checkpoint.**

The T10 evidence package is published at [LittleFoxStudios/GPT — SCRATCH/T10](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/T10). ChatGPT independently fetched all nine payload files and recomputed their SHA-256 digests against `SHA256SUMS.txt`; all nine match. The checksum file itself is excluded from its own manifest by design.

The local Windows and WSL observations below are reported by Gemini from the user's environment. ChatGPT independently checked the published GitHub state and source requirements, but cannot directly inspect `D:\CODEX\` or the user's WSL filesystem. Do not upgrade those local observations into a claim about every available Linux machine.

## 2. Git alignment and preserved baseline

### GitHub references independently checked

| Item | Reference |
|---|---|
| `PS5LM/main` | `828786fc645cec64e3fdb2673b673b740384520a` — v0.13.0 release merge |
| `stateful/v0.13.0-restart` | `a37b59c6dbfc4969138903145912a95857a391c5` |
| WP0 frozen parent | `03eaf691c1012f8d4d99e8107eeef0db5ae8151e` |
| llama.cpp gitlink | `d2bceda3de6d61429b885f4f012bc983c6dcfd50` |

At the start of the Phase 3.4 review, the Stateful documentation branch was at `a37b59c6...` (40 commits ahead, 0 behind; 23 compared paths, all under `docs/stateful/`). The initial checkpoint publication moved it to intermediate head `42cbe3aa...`; three subsequent documentation-only reconciliation commits brought it to `8d4e8f36...`. The last comparison before this text reconciliation was 46 commits ahead, 0 behind, with 24 compared paths, all under `docs/stateful/`. The final text-reconciliation commits also touch only these documentation paths. No runtime source, build script or submodule gitlink changed. This is expected documentation drift, not a reason to update the WP0 code baseline.

Keep the WP0 worktree frozen at `03eaf691...`. Do not merge, rebase, or pull the newer documentation branch into WP0. The local WP0 branch remains unpublished and its harness remains local/untracked.

### Local checkout snapshot reported in T10

Gemini reports the following read-only observations:

- `D:\CODEX\PS5LM-wp0` is a linked worktree on `wp0/sequence-clone-harness`, at `03eaf691...`, with no tracked changes and only untracked `ps5/wp0_harness/`.
- Phase 3.3B is now reported **COMPLETE**: the WP0 `third_party/llama.cpp` submodule is populated, detached, clean and at exact gitlink `d2bceda3...`; standard worktree submodule metadata is used and the `ps5lm-patches` stamp is absent. It is reported unpatched.
- The `third_party/ps5-homebrew-ui` directory contains the required `sce_sys/pic1.dds` asset; its full UI implementation is not required by the headless WP0 build. `third_party/ftpsrv` is empty and is not a WP0 build dependency.
- The production checkout `D:\CODEX\PS5LM` is reported clean at `03eaf691...`, with its llama.cpp submodule clean at the same pinned SHA.

These local checkout facts are Gemini-reported, not directly verified by ChatGPT against the user's filesystem. T9's earlier dependency-initialization report recorded the operation as blocked inside the Windows sandbox; T10's later checkout snapshot supersedes that earlier status and reports the actual WP0 submodule initialized outside the blocked session.

## 3. T9 prerequisite evidence carried forward

The T9 evidence package records an isolated replay against a disposable copy beginning at exact pinned llama.cpp commit `d2bceda3...`:

- 62 prerequisite patches plus the canonical WP0 probe patch: **63/63 applied**.
- **0 skipped**, **0 SHA-256 mismatches**, and no reported patch failure.
- Disposable-copy diff summary: 83 files changed, 19,729 insertions and 1,001 deletions.
- The overlapping `wp0-probe-hooks-r32.patch` was excluded from application; its reverse-check passed after the canonical patch.

Important limit: T9 did **not** execute `scripts/apply-patches.sh` directly. It manually rehearsed the patch algorithm in a disposable copy. It therefore does not validate the helper's Bash runtime/path behaviour, nor does it constitute a PS5 cross-build.

## 4. WP0 build-input cross-check

ChatGPT compared T10's dependency description against the published T8.2 WP0 harness source snapshot and the frozen PS5LM parent tree.

### Required PS5 dependencies

The harness script resolves these paths by default (environment overrides are optional where shown):

- PS5_Vulkan root: `$root/.deps/src/PS5_Vulkan` unless `PS5_VULKAN_ROOT` overrides it.
- Payload SDK: `$vk/.deps/native/ps5-payload-sdk`; the script exports `PS5_PAYLOAD_SDK` after resolving the path.
- SDK source fork: `$vk/../PS5_PayloadSDK` unless `PS5_PAYLOAD_SDK_FORK` overrides it.
- RADV archive: `$vk/.deps/native/radv-release/lib/libvulkan_radeon.ps5.a`.
- PS5 Vulkan headers/CMake package: `$root/.deps/ps5-vk-headers/{include,cmake}`.
- Supporting PS5_Vulkan inputs include `build/host/ps5-native-tool`, `runtime/libc.prx`, `tooling/native`, `tools/radv-link.sh`, the Prosper​o clang wrapper and SDK linker/binutils.
- The RADV archive is explicitly checked for `RADV_PS5_SUBMIT_STATS`, supplied by `patches/mesa/0010`.

**SDK-fork requirement clarified:** the frozen parent contains five `patches/sdk/*.patch` files (0001–0005). Therefore the build script's SDK-fork branch is active for this baseline; `PS5_PayloadSDK` is a current required source dependency, not merely a hypothetical conditional dependency. The branch uses the SDK revision file, `git archive`, `tar`, `patch` and `make` to build the patched heap objects.

### Host tools explicitly checked by WP0 preflight

The T10 table omitted several host tools from the harness's own `collect_build_inputs()` preflight. The required set includes:

- `python3`, `cmake`, `ninja`, `glslc`, `clang`, `clang++` (or configured overrides).
- `bash`, `sh`, `env`, `git`, `tee`, `grep`, `awk`, `sort`, `find`.
- `make`, `patch`, `tar`, `sed`, `cp`, `chmod`, `sha256sum`.

The T10 inventory should be supplemented with `sh`, `env`, `tee`, `sed`, `cp` and `chmod` when the Linux environment is checked. The script also uses ordinary shell/coreutils commands during execution.

### Dependencies that are not required for WP0

- The full `ps5-homebrew-ui` UI/OpenGL implementation and the `ps5-opengl` SDK are not used by the headless WP0 harness.
- The WP0 title still requires the pinned `icon0.png` and `pic1.dds` assets. The source map resolves `pic1.dds` from `third_party/ps5-homebrew-ui/sce_sys/pic1.dds`.
- `third_party/ftpsrv`, application artwork/font-generation tools, and the normal app's loopback FTP packaging are not required for WP0.

### Patch-helper safety

`build-wp0-ps5.sh` directly invokes `scripts/apply-patches.sh` against the WP0 llama.cpp submodule. The helper contains a conditional path that removes its patch stamp and executes `git reset --hard HEAD` plus `git clean -fd` when it considers a previously patched tree's patch set non-append-only and the tree is not marked as manually edited.

T10 reports the actual WP0 submodule is currently clean, exact-pinned and has no patch stamp. That is a useful precondition, but the build helper still mutates the WP0 submodule by applying the 63-patch set and writing its stamp. Do not run it until a separate cross-build approval is given. Never run it against production or an unrelated/dirty submodule.

## 5. Phase 3.4 environment findings

Gemini reports that, under both Windows checkouts, all 13 expected `.deps` paths were absent, including PS5_Vulkan, PS5_PayloadSDK, PS5_Mesa/RADV, the RADV archive, `ps5-native-tool`, `libc.prx`, `prospero-lld`, and `ps5-vk-headers`. The report also records the expected host cross-build executables missing from the Windows `PATH`.

The WSL check returned `Wsl/E_ACCESSDENIED`. Thus:

- **FACT as reported by Gemini:** those dependency paths and tools were not present in the inspected Windows checkout/PATH.
- **UNVERIFIED:** whether the dependencies already exist inside the user's WSL distribution or another Linux build machine.
- **NOT READY:** a cross-build cannot be started from the inspected Windows sandbox state.
- **Not established:** that no usable Linux build environment exists anywhere.

The five environment variables listed as unset by T10 are observations, not five independent blockers. The WP0 script derives default paths for `PS5_VULKAN_ROOT` and `PS5_PAYLOAD_SDK_FORK`, and exports `PS5_PAYLOAD_SDK` after resolving its internal SDK path. The absence of `VULKAN_SDK` or `LLVM_DIR` alone was not shown by the inspected WP0 script/preflight to be a hard blocker. The underlying SDK, RADV, headers and executable paths are the decisive requirements.

## 6. Review record and limits

- T10 package: nine payload-file hashes independently recomputed; **9/9 match**.
- GitHub branch comparison: independently checked; Stateful documentation branch is 40 commits ahead of the frozen WP0 parent and the compared paths are documentation-only.
- WP0 build-script and helper requirements: source-cross-checked against the published T8.2 harness snapshot.
- SDK fork: five SDK patches verified in the frozen parent, so its conditional build path is active.
- T10 local filesystem and Windows environment results: Gemini-reported; ChatGPT did not inspect the user's local machine.
- No CMake configure, compiler invocation, patch application, PS5 cross-build, install, launch, or console test was performed during Phase 3.4.
- No source, Git checkout, branch, submodule, environment variable, or production file mutation was reported for Phase 3.4.

## 7. Next gate — Phase 3.5A (read-only Linux toolchain discovery)

Run a read-only inventory from an unrestricted WSL/Linux shell or the actual Linux build machine. First determine whether the existing environment already contains the required PS5_Vulkan, PS5_PayloadSDK fork, nested payload SDK, patched RADV archive, Vulkan/SPIR-V headers, compiler/linker tools, CMake/Ninja/glslc and all WP0 preflight utilities. Record exact paths, versions, commits, git status and required file hashes.

Do not download or install dependencies, configure CMake, invoke the patch helper, compile, package, install or launch WP0 during Phase 3.5A. If dependencies are missing, report the minimal gap and propose a bounded acquisition plan for separate approval.

A PS5 cross-build requires a separate explicit owner approval after Linux toolchain readiness is established. Packaging, installation, launch, the full matrix/40-cycle run and production Stateful integration remain separate gates.

**Architecture scope remains unchanged:** WP0 tests only RAM-resident sequence cloning — preserve `seq0`, clone to `seq1`, append temporary M4 and generate on `seq1`, remove `seq1`, and prove `seq0` is unchanged. No SSD/disk-backed sequence snapshots are introduced.


## 15. WP0 Phase 3.5A — WSL initial toolchain discovery (2026-12-29)

Gemini's T10.1 report records Ubuntu 24.04.5 WSL2 with the WP0 host tools, `.deps/src/PS5_Vulkan`, `.deps/src/PS5_Mesa`, `.deps/src/PS5_PayloadSDK`, Vulkan headers, the RADV archive, `prospero-lld`, `ps5-native-tool` and `libc.prx` present. The earlier `.deps` ABSENT results were path-prefix false negatives. These are local-environment observations reported by Gemini; the T10.1 package remains local and has not yet been independently rehashed by ChatGPT.

The WSL harness is pre-T8.2 and missing the approved safety header, Python build-support module and tests. The current WSL build script must not be run. The WSL llama.cpp tree is already patched at the pinned SHA, but only aggregate diff counts match T9; exact patch content/provenance and stamp remain unverified. Mesa patch 0010 source was inspected, but its inclusion in the compiled RADV archive is unverified. The exact SDK-fork revision and all target link inputs also remain open.

**Disposition:** initial WSL inventory captured; readiness gate remains OPEN; WP0 STOPPED. Next perform read-only closure checks on RADV, SDK revision/link inputs and llama.cpp patch provenance. Harness backup/replacement requires separate explicit approval; a PS5 cross-build requires a further separate approval. See [WP0 Phase 3.5A checkpoint](audits/WP0_PHASE3_5A_WSL_TOOLCHAIN_READINESS_CHECKPOINT.md).


## 16. WP0 Phase 3.5A — T10.2 WSL diagnostic follow-up (2026-12-29)

The owner-run read-only WSL follow-up is published in [GPT/SCRATCH/WSL_DIAGNOSTIC](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/WSL_DIAGNOSTIC) and reconciled in [WP0_PHASE3_5A_WSL_DIAGNOSTIC_FOLLOWUP_CHECKPOINT.md](audits/WP0_PHASE3_5A_WSL_DIAGNOSTIC_FOLLOWUP_CHECKPOINT.md).

- **SDK ancestry:** PASS. Expected revision `b83202be73e930050e00de0f1b4d9ec46c0391bf` is a commit, is an ancestor of fork HEAD `88d6e41ec7ee7e76d871ff14cd78b5cc4c8e5989`, and the fork is 78 commits ahead.
- **Patch reverse-checks:** WSL #64 `r32` reverse-check PASS. Old #63 fails because it is stale relative to the combined source. Canonical reverse-check fails only in the `llama-context.cpp` probe hunk: current source says Rev3.1, canonical expects Rev3.2; the current diff contains the canonical probe-body additions and the canonical hybrid-index hunk succeeds. This strongly indicates the functional probe content is present, but is not a substitute for clean canonical replay.
- **Helper state:** the live `state()` hash equals stamp line 1 (`f05900bf346e6c5e667be91bc591cd166285b8cc`). Replacing the 64-entry list with the approved 63-entry list is expected to take the helper's reset/clean/replay path. It would remove the seven untracked files before replay.
- **Harness:** WSL `ps5/wp0_harness/` remains pre-T8.2 and is still a build blocker. The current WSL build script must not be run.

No reset, clean, patch operation, harness replacement, CMake configure, build, packaging, install, launch or console test was performed. The next safe gate is an owner-approved full backup and a separately approved, bounded remediation plan; a dedicated disposable checkout should be used to validate the actual helper before touching the live WSL tree. Cross-build, installation, launch, the 16-case matrix, 40 lifecycle cycles and production integration remain separate approvals. Preserve the frozen WP0 root and llama.cpp gitlink; do not introduce disk-backed sequence snapshots.

## 17. WP0 Phase 3.5A — backup and actual disposable helper replay (2026-12-29)

The owner created and verified the recovery backup at /home/josh/backups/wp0_pre_remediation_20261229T063953Z. Its SHA-256 manifest reports 16/16 files OK. A separate read-only parity check compared the harness, patch stamp, Git index, helper, HEAD, Git status, tracked diffs and all seven untracked files byte-for-byte; BACKUP_SOURCE_PARITY=PASS.

The owner reconstructed a separate disposable checkout at /home/josh/rehearsals/wp0_patch_replay_20261229T065158Z/tree, proving its state hash matched the live state and original stamp. The actual frozen scripts/apply-patches.sh was then executed against that disposable checkout only. It exited 0 and produced exactly 63 expected patch hashes in the approved order (52 base + 10 fleet + canonical probe; no separate r32 entry). The new state matched the stamp; canonical and r32 reverse-checks passed; all seven regenerated untracked files matched their expected SHA-256 values.

The resulting diffstat exactly matched published T9 after CRLF/LF normalization: 83 files changed, 19,729 insertions, 1,001 deletions. T9's published post-status had four unrelated UI configuration modifications already present in its pre-status. After removing only those four entries from the T9 comparison reference and normalizing line endings, the post-status matched exactly. The earlier unverified binary-diff hash/byte comparison is superseded and is not an acceptance criterion.

The owner also verified that the live WSL checkout remained unchanged and matched the recovery backup after the disposable replay. The live llama.cpp submodule was not reset, cleaned or patched; the stale WSL harness was not replaced; no CMake configure, build, packaging, install or console launch was performed.

**Disposition:** recovery backup PASS; actual helper replay on disposable checkout PASS; T9 diffstat and adjusted post-status parity PASS; live WSL checkout unchanged. This closes the helper-behavior rehearsal gate, not the live-remediation or cross-build gates. See [WP0_PHASE3_5A_T9_HELPER_REPLAY_AND_BACKUP_CHECKPOINT.md](audits/WP0_PHASE3_5A_T9_HELPER_REPLAY_AND_BACKUP_CHECKPOINT.md). Live remediation requires separate explicit approval.

## 18. WP0 Phase 3.5A — live llama.cpp normalization and T8.2 harness overlay (2026-12-29)

The owner revalidated the recovery backup (16/16 manifest entries and full source parity) immediately before live patch normalization. The frozen apply-patches.sh helper exited 0 against the live WP0 llama.cpp submodule using exactly 52 base patches, 10 fleet patches and the canonical T8.2 probe patch. The resulting 63-entry patch stamp/order, state hash, canonical and r32 reverse-checks, all seven regenerated untracked-file hashes, T9 diffstat (83 files / 19,729 insertions / 1,001 deletions) and normalized T9 post-status passed. The pinned llama.cpp HEAD remains d2bceda3de6d61429b885f4f012bc983c6dcfd50.

The owner verified all 19 internal T8.2 package manifest entries. The DDS external reference matched. The param.json hash difference was only LF versus CRLF representation; normalized JSON content matches the T8.2 external reference. No param.json or title asset was changed.

The owner overlaid the 10 manifest-managed T8.2 harness files and verified all ten destination hashes. The pre-existing wp0_probe.h (not included in T8.2) and WP0_README.md were preserved byte-for-byte. Read-only comparison confirmed the probe header declares all five probe functions used by the T8.2 harness, the patched llama.cpp source defines them, and the canonical patch's referenced probe structure fields align with the retained header. Project files outside ps5/wp0_harness/ were unchanged by the overlay.

No CMake configure, compiler invocation, build, packaging, title install, console launch or matrix test was performed. The next gate is a read-only build-input preflight with output directed outside the WP0 root and host-only Python regression tests. Review those results before separately requesting approval for the PS5 cross-build. WP0 remains STOPPED at the pre-build gate. See [WP0_PHASE3_5A_LIVE_REMEDIATION_T8_2_HARNESS_CHECKPOINT.md](audits/WP0_PHASE3_5A_LIVE_REMEDIATION_T8_2_HARNESS_CHECKPOINT.md).



## 19. WP0 Phase 3.5B — T8.2 regression and read-only preflight pass (2026-12-29)

The owner manually transferred the corrected T8.2 test fixture from `LittleFoxStudios/GPT` branch `fix/t8-2-windows-lock-test` after WSL Git/raw-file transport failures. The transferred test file SHA-256 was verified as `6C72F6F45A14666CA904CE963B4B250E5E8B92C1A1951CE29D971FA5202A84F7`; the original test file SHA-256 was verified before replacement and a byte-for-byte backup was preserved outside the WP0 root at `/home/josh/wp0_preflight_only_XS77DZ/test_wp0_review.py.before_fix_20261229T090134Z`. Only `ps5/wp0_harness/tests/test_wp0_review.py` was intentionally replaced. The fixture correction injects a mocked `msvcrt` module through `sys.modules` to exercise the Windows lock-error fail-closed behavior under POSIX. The production `wp0_build_support.py` was not changed.

The complete T8.2 host regression suite then passed: 26 tests run, all passed, `PYTHON_TEST_EXIT=0`, with output at `/home/josh/wp0_preflight_fix_htBBOs/python-tests.log`. The post-fix read-only build-input preflight printed `WP0 preflight valid` and exited 0; its output/manifest directory was `/home/josh/wp0_preflight_fix_htBBOs`.

The owner captured root porcelain-v2 status immediately before the tests/preflight and after them; both snapshots matched (`ROOT_STATUS_UNCHANGED=PASS`). This comparison began after the intentional fixture-file replacement. The WP0 root is not claimed to be clean: the test replacement is a deliberate local worktree modification. The pre-existing backup remains preserved.

No CMake configure, compilation, linking, cross-build, package/sign, title installation, console launch or runtime matrix test was performed in this validation step. The owner has explicitly authorized the next isolated WP0 PS5 cross-build. That build is the next gate, not a claim of build completion. Packaging/install/launch/runtime verification must be established from their own output. The historical single 64K / 8K-output / 1K-M4 transaction remains a single-case result; the 16 combinations, 40 lifecycle cycles, total GPU allocation stability and APR hardware activity remain unverified.

See [WP0_PHASE3_5B_T8_2_REGRESSION_AND_PREFLIGHT_PASS.md](audits/WP0_PHASE3_5B_T8_2_REGRESSION_AND_PREFLIGHT_PASS.md). Preserve the frozen WP0 parent/root HEAD `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`, llama.cpp gitlink/HEAD `d2bceda3de6d61429b885f4f012bc983c6dcfd50`, WP0 title `PPSA99576`, and production title `PPSA99575`. No SSD/disk-backed sequence snapshots; Konvo remains canonical story-state owner.


## 20. WP0 Phase 3.5C — isolated PS5 cross-build and title staging pass (2026-12-29)

Following the 26/26 T8.2 host regression pass and valid read-only preflight, the owner ran the guarded T8.2 WP0 build script with build ID `wp0-phase35b-20261229-01`. The guard checked the frozen WP0 root HEAD/branch, pinned llama.cpp HEAD, recomputed llama.cpp state hash versus its patch stamp, and the exact 63 expected patch hashes/order. It reported `PATCH_ORDER_AND_HASHES=PASS`, `PATCH_STATE_MATCH=PASS`, and `PATCH_HELPER_EXPECTED_ACTION=NO_OP`.

Owner-reported build results: `BUILD_EXIT=0`, `TEE_EXIT=0`. The final manifest reported `stage=complete`, `build_id=wp0-phase35b-20261229-01`, `title_id=PPSA99576`, and `provenance_valid=True`. The pre-build manifest reported `pre_build_status=valid`, `validation_valid=True`, and `validation_errors=0`; the post-patch llama manifest was created for the same build ID.

Owner-reported artifacts:
- `llvm_pie_elf`: 144,974,720 bytes; SHA-256 `6AA4C0B1C9E2C5CB5746B5B1D3208D4B3BD21943E3400E674CCEFA1B29EADD52`.
- `eboot_elf`: 67,065,368 bytes; SHA-256 `5A05F1A23BFC1D0D501AE4867E84E1D2ED4B99FAEC43EED59AD5519BB4D30C69`.
- Produced `eboot_bin`: 66,482,303 bytes; SHA-256 `170E20D92285FA4A5C2644CD0163C8F545BD470A84DCC10943B51CEE9863C62B`.
- Staged `eboot_bin`: 66,482,303 bytes; the same SHA-256 as the produced binary.
- `libc_prx`: 1,284,674 bytes; SHA-256 `E6FF45D16ADF687855CC3B33B0C8A4132B6504360B221E0A34C7E99FB3BA0036`.

The build output directory is `/home/josh/src/PS5LM-wp0/build/wp0-ps5-r32/wp0-phase35b-20261229-01`; the owner's captured console log is `/home/josh/wp0_crossbuild_qiAgF8/build-console.log`. Root status comparison around the build reported `ROOT_STATUS_UNCHANGED=PASS`; llama.cpp remained at `d2bceda3de6d61429b885f4f012bc983c6dcfd50`. The intentional local test-fixture replacement from Phase 3.5B remains part of the pre-build working-tree state; root-status equality here indicates the build added no further reported status difference.

The build script completed its configure/compile/link/self-sign and title-staging path and finalization wrote a provenance-valid manifest. This checkpoint records the owner's supplied summary rather than an independent read of the full WSL manifest/log files. The supplied summary explicitly states `INSTALL_NOT_RUN=YES` and `CONSOLE_LAUNCH_NOT_RUN=YES`.

The full WP0 runtime objective remains incomplete: no fresh console smoke test has run after this build; all 16 context/output/M4 combinations, 40 lifecycle cycles, total GPU allocation stability and APR hardware activity remain unverified. The historical 64K / 8K-output / 1K-M4 sequence transaction remains a single-case pass, not full acceptance.

Next, inspect the complete final manifest, build log and staged title inventory/hash list using read-only commands. After that evidence review, separately authorize PS5 installation and console launch under title `PPSA99576`. Production checkout/title `PPSA99575` must remain untouched. Preserve the complete build output and logs; no cleanup, blanket staging, reset, rebase or submodule reset. No SSD/disk-backed sequence snapshots.

See [WP0_PHASE3_5C_CROSS_BUILD_PASS.md](audits/WP0_PHASE3_5C_CROSS_BUILD_PASS.md).


## 21. WP0 Phase 3.5D — post-build integrity audit pass (2026-12-29)

The owner ran the corrected read-only post-build audit for build ID `wp0-phase35b-20261229-01`. It returned `AUDIT_RESULT=PASS`, `AUDIT_ERROR_COUNT=0`, `REAL_BUILD_ERROR_MATCHES=0`, `TITLE_INVENTORY_MATCH=True`, and `CURRENT_STATUS_EQUALS_BASELINE=True`.

**Primary objective:** prove the RAM-resident WP0 sequence-clone lifecycle: preserve committed `seq0`, clone to working `seq1`, append temporary M4 only to `seq1`, generate there, remove `seq1`, and prove `seq0` unchanged. This is a runtime feasibility harness; Konvo remains canonical story-state owner. No SSD/disk-backed sequence snapshots; WP1/production Stateful integration remains unauthorized.

**What was encountered and resolved:** earlier WSL readiness and patch-state discrepancies were handled through T9 helper replay and T8.2 remediation/preflight. The Windows lock-error regression test needed a POSIX-safe mocked `msvcrt` fixture; production helper code was not changed, and the host suite passed 26/26. The guarded cross-build completed with exit 0 and a provenance-valid manifest. Initial post-build audit scripts then exposed two checker defects: wrong manifest directory assumption and confusion between complete `staged_files` and supplementary `staged_title_assets`. The corrected schema audit reconciled all five staged title files. A broad linker-report scan had also generated false positives; the corrected real build-log scan found zero errors.

**Post-build evidence:** all three manifests were found under `manifests/`; all manifest references, five artifacts, five staged title files, two supplementary visual assets and the title ID passed size/hash/identity checks. Produced and staged EBOOT hashes match. Build ID is consistent across manifests. WP0 root HEAD remains `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`, llama.cpp remains `d2bceda3de6d61429b885f4f012bc983c6dcfd50`, and the root porcelain-v2 status matches its pre-build snapshot (13 entries; not a claim that the tree is clean).

**Warning debt:** 80 unique warning lines remain in the scanned logs. The owner inspected the `-Wformat` mismatch at `wp0_harness.cpp:1045`, deprecated `llama_batch_init/free` at lines 382–383, and deprecated `llama_decode` at lines 714 and 1323. No source correction or rebuild was made. The earlier single Rev3.2 64K/8K/1K transaction remains historical single-case evidence and is not a fresh runtime pass for this build.

**Next:** keep this build immutable; after separate explicit approval, install/launch only `PPSA99576` and perform a fresh smoke test covering model load, 64K context initialization, clone/M4/generation, seq1 cleanup and seq0 invariance. Stop on failure. Only after smoke success run all 16 combinations and 40 lifecycle cycles. Total GPU allocation stability and APR hardware activity remain separate unverified gates. Do not touch production title `PPSA99575`; do not proceed to WP1.


## 22. WP0 Phase 3.5E — launch diagnosis and scope re-anchor (2026-12-30)

The Phase 3.5D cross-build and corrected post-build integrity audit remain PASS for build ID `wp0-phase35b-20261229-01`. After that checkpoint, the owner authorized a WP0-only console launch attempt for title `PPSA99576`. The terminal-launched invocation used one-shot arguments targeting 65,536 context / 8,192 output / 1,024 M4 and a distinct run ID ending in `-02`. The requested custom `-02` raw and JSONL log files were absent after the attempt. The default `/data/PS5LM/wp0-raw.log` and `wp0-events.jsonl` files existed but were zero bytes, with timestamps matching the earlier dashboard-launched process (2026-12-29 17:27:07 IST). This does not prove that the terminal attempt reached model loading or started a transaction.

**Argument/startup evidence:** the owner-provided shsrv `help` output confirms that the `launch` command exists. The inspected shsrv source at commit `6f320637d56d344a0e7797753099e33238bbf146` forwards arguments after the program name to `sceSystemServiceLaunchApp`; this is source-level evidence only. The WP0 harness source already supports `--wp0-single-tx` and has source SHA-256 `87bfa89ed052d4966bbe3f42c5a508b38b3b9709363c87d5ff216ba14756fe64`. In the inspected WP0 flow, `parse_args()` runs before the custom log files are opened. Therefore an argument/parse failure could return before custom log creation, but a log-open failure is also possible. Actual process `argc/argv`, parser result, log-open result, environment/model validation, backend initialization and model load are all **UNVERIFIED** for this terminal attempt. The missing post-exit `/mnt/sandbox/PPSA99576_000` path does not prove the sandbox mapping failed during execution.

**Important correction:** the earlier `catchReturnFromMain()`/shell-exit experiment was performed on the official PS5LM application, not WP0. It is not WP0 runtime evidence. WP0's pinned CRT source contains a weak no-op hook followed by ordinary `exit(status)`, but the claim that this caused WP0's observed `SIGSYS` is **UNVERIFIED** and the previous “strongly supported diagnosis” wording is withdrawn. No WP0-specific termination-hook patch or validation has occurred. The ShadowMountPlus 1.7 source also shows the `/data` sandbox alias mounted using `nullfs` flags 0; do not assume that alias is inherently read-only.

**Re-anchored next gate:** read-only WP0 bootstrap diagnosis only, in order: shsrv command → process parameters/actual argv → WP0 CRT → `application_main` → `parse_args` → log creation → environment/model validation → backend initialization → model load → context initialization → one-shot transaction. Use existing evidence and source first. If a diagnostic change is needed, propose it for separate approval. No further console launch, rebuild, source patch, reinstall, or production-app change is authorized by this checkpoint. Do not modify Stateful sequence/checkpoint/KV/kpool behavior to address an unlocalized startup issue.

The 16 configuration combinations, 40 lifecycle cycles, total GPU allocation stability and APR hardware activity remain unverified. Production title `PPSA99575`, WP1, production Stateful integration and SSD/disk-backed sequence snapshots remain out of scope. See [WP0_PHASE3_5E_LAUNCH_DIAGNOSIS_AND_SCOPE_REANCHOR.md](audits/WP0_PHASE3_5E_LAUNCH_DIAGNOSIS_AND_SCOPE_REANCHOR.md).


## 23. WP0 Phase 3.5F — REVIEW_3 source, PS5-target compile/link, signed staging and package gate (2026-12-30)

The isolated WP0 harness received the owner-approved dashboard one-shot environment configuration in REVIEW_3. The reviewed source SHA-256 is 8F7DEAB01011DC04CAA5783B1762643820087D15C226C9EEF940D78FFC056CC7; the README SHA-256 is 0944CDD3B4EBCB0F95C30CABE5DCAF43B08F0D132805C85239CA8AF592E9AE8D; the updated environment test SHA-256 is 2E0ACD4A056EA73D05BC7CA771C3B44D0709EDFC5735D456D3438F611D718991. The implementation preserves CLI precedence, rejects invalid one-shot flag values, requires a non-empty run ID in one-shot mode, ignores leftover one-shot path variables in default full-matrix mode, and uses exclusive open(O_EXCL) creation plus fdopen for selected one-shot log paths. The four original review defects and the subsequent CLI-one-shot/empty-run-ID edge case were corrected.

The owner reports that the exact source, README and updated test were hash-verified in the isolated WSL checkout and that the combined host suite passed **48/48** (26 baseline + 22 one-shot tests). This test result is host regression/source-contract evidence, not PS5 runtime evidence.

The harness compiled with Ubuntu Clang 18.1.3 targeting x86_64-sie-ps5, PS5 SDK revision b83202be73e930050e00de0f1b4d9ec46c0391bf, exit code 0. The 211,304-byte harness object SHA-256 is 8393021635E96BEDC90221EDFBD3BAF6EC6D243F9B2EA4EF0F7CC5B245C620CA. Five existing warnings were recorded: deprecated llama_batch_init, llama_batch_free, two llama_decode calls, and a PRIu64 format mismatch. The complete unsigned link succeeded: llvm-pie.elf 144,975,336 bytes, SHA-256 D31B6845F2CF87F78D545EB78DE21BFA1FCDE9D1B15024A1DC58230ECC50495C.

The owner-provided read-only ELF audit reports an x86-64 ET_DYN PIE with no PT_INTERP or .interp, no Linux .so dependencies and no RPATH/RUNPATH. Eight PS5 system module dependencies were listed. The linked image contains imports including open, fdopen, close and remove; link-time presence does not prove PS5 runtime behavior.

The owner reports that build ID review3-signstage-20261230T013727Z successfully linked, signed and staged WP0 title PPSA99576. Signed eboot.bin: 66,484,159 bytes, SHA-256 D89518278A88F902D6C8A37D20D4EBBA318485FDD8347AA92DAE8C95D78185EC. The staged copy matched exactly. param.json validated title ID PPSA99576, concept ID 99576, content ID UP9000-PPSA99576_00-PS5LMWP0TEST0001, title name PS5LM WP0. The required icon0.png and pic1.dds assets were present and validated. The unsigned reference ELF remained intact. The report records the expected local status as m third_party/llama.cpp and ?? ps5/wp0_harness/ before and after the operation; the worktree is not claimed clean.

The build-script SHA-256 discrepancy was reconciled as a reporting copy/paste splice, not a file change. Correct unchanged hash: DCD887AE57826242D345325A79EA9438912432BA7AB2BA1AA702DC2A165FC3EB. The sign/stage report wrapper's overall exit 1 came from an unbound PRE_BRANCH reporting variable; the reported build/link/sign/stage/validation commands each exited 0 and pre-/post-branch values matched.

**Current next gate:** the owner has authorized creating and auditing an installable package from the staged PPSA99576 directory. Package creation/audit is not yet reported complete. Installation, /data/PS5LM/env.txt modification and PS5 launch remain unauthorized. The first console run will require a separate approval after package review and should be a controlled dashboard one-shot test. Runtime open(O_EXCL)/fdopen, environment ingestion, fresh transaction result, 16-case matrix, 40 lifecycle cycles, total GPU allocation stability and APR hardware activity remain unverified. Production title PPSA99575, WP1, production Stateful integration and SSD/disk-backed sequence snapshots remain out of scope.

See [WP0_PHASE3_5F_REVIEW3_SIGNED_STAGE_AND_PACKAGE_GATE.md](audits/WP0_PHASE3_5F_REVIEW3_SIGNED_STAGE_AND_PACKAGE_GATE.md).


## 24. WP0 Phase 3.5G — title-folder ZIP package creation and audit (2026-12-30)

The owner created and audited a title-folder ZIP archive from the signed/staged WP0 title `PPSA99576`. Build ID: `review3-pkg-20261230T015449Z`. The archive is 21,211,324 bytes with SHA-256 `762FC77BCB8477EF300857316923F54F9AED239A82F2B22758205E3F2D03616E`. The archive CRC/unzip test, exact five-entry inventory, title metadata, staged asset hashes, signed EBOOT identity and SELF inspection passed. The archive follows the repository's title-folder ZIP release convention; it is **not** a Sony `.pkg` or `.fpkg`. See [WP0_PHASE3_5G_PACKAGE_ARCHIVE_CREATION_AND_AUDIT.md](audits/WP0_PHASE3_5G_PACKAGE_ARCHIVE_CREATION_AND_AUDIT.md).

The owner subsequently installed and dashboard-launched this title, so the earlier Phase 3.5G pre-install gate is superseded by the REVIEW_4 runtime result below. Keep the original ZIP and logs immutable.

## 25. WP0 Phase 3.5H — REVIEW_4 model-load failure and source-recovery gate (2026-12-30)

The owner installed and dashboard-launched the Phase 3.5G package under title ID `PPSA99576`. ShadowMount+ logs record the install, per-title sandbox mapping and app launch; the process appeared as PID 123 and later exited. The app log reports that `/data` was open and its environment file was read. The shsrv shell's inability to list `/data/PS5LM` is a separate mount-namespace view and is not the cause established by these logs.

The WP0 events terminate with `fatal`, run ID `wp0-rev3.2`, phase `before_model_load`, selected tuple 65,536 context / 8,192 output / 1,024 M4, and reason `model_load_failed`. The low-level llama log says `--moe-stream found no routed expert tensor in host memory` and requests CPU placement or an override for routed expert tensors. Allocation-failure, device-loss and graph-error flags are false. No `after_model_load`, context initialization, seq0 prefill, sequence clone, M4 prefill, generation or cleanup event followed. This is not a sequence-clone result and does not establish a kernel crash; the harness followed its model-load failure path.

The exact REVIEW_3 source SHA-256 is `8F7DEAB01011DC04CAA5783B1762643820087D15C226C9EEF940D78FFC056CC7`. It sets `mparams.n_gpu_layers` and `mparams.moe_stream` but omits `mparams.tensor_buft_overrides`. The earlier documented correction uses a static null-terminated `llama_model_tensor_buft_override` list matching `\\.ffn_(up|down|gate|gate_up)_(ch|)exps` to `ggml_backend_cpu_buffer_type()`, assigned only when MoE streaming is enabled. The omission matches the runtime error. Exact earlier source lineage/provenance and pinned-header compatibility remain under Gemini's read-only audit; do not call those checks complete yet.

The BF Pilot `env.txt` contained only `PS5LM_SCREEN=off`; no `PS5LM_WP0_*` settings were present. The default run ID `wp0-rev3.2` and first default tuple therefore appeared. The one-shot environment configuration was not activated; this is independent of the MoE model-load failure. Preserve the REVIEW_3 one-shot functionality in the proposed correction.

**Next gate:** complete Gemini's read-only source recovery, independently review the exact candidate/hash/provenance and minimal diff, then obtain separate owner approval before any source mutation. No patch, copy, build, link, sign, package, environment edit, install or relaunch is authorized now. The full 16-case matrix, 40 lifecycle cycles, total GPU allocation stability and APR hardware activity remain unverified. See [WP0_PHASE3_5H_REVIEW4_RUNTIME_FAILURE_AND_SOURCE_RECOVERY_GATE.md](audits/WP0_PHASE3_5H_REVIEW4_RUNTIME_FAILURE_AND_SOURCE_RECOVERY_GATE.md).

**Owner update:** the owner stated that the API-key concern in REVIEW_4 is no longer an issue. Per owner direction it is not an active WP0 blocker; no credential value is recorded here.


## 26. WP0 Phase 3.5I — source inventory and pinned override API check (2026-12-30)

Gemini's read-only Windows inventory reports 13 `wp0_harness.cpp` files beneath `D:\CODEX`; all lack `mparams.tensor_buft_overrides`, `cpu_moe_overrides` and the expected expert regex. The exact groups, sizes and hashes are in [WP0_PHASE3_5I_SOURCE_INVENTORY_AND_LOG_RECONCILIATION.md](audits/WP0_PHASE3_5I_SOURCE_INVENTORY_AND_LOG_RECONCILIATION.md). These are Gemini-reported local filesystem findings, not direct ChatGPT inspection. Both local STATUS.md copies were also reported as older 3,427-byte bootstrap versions.

This changes the interpretation of historical Section 4.3: the earlier documentation recorded that a corrected local source existed, but the present Windows inventory has not recovered it. The exact source path/hash/build lineage is now **UNVERIFIED**, pending a read-only search of `/home/josh` in WSL2. If that search finds no corrected source, stop calling this source recovery and treat the documented minimal diff as a new reconstructed patch proposal.

ChatGPT independently re-fetched and parsed the REVIEW_4 BF Pilot archive from GitHub. It contains `wp0-events.jsonl` (1,816 bytes) and `wp0-raw.log` (83,395 bytes), in addition to separate `llama.log` and `app.log` files. The WP0 raw log includes the exact `--moe-stream found no routed expert tensor in host memory` error and `llama_model_load_from_file_impl: failed to load model`; the WP0 event file identifies run `wp0-rev3.2` and fatal phase `before_model_load`. The separate application-server `llama.log` has its own model-loaded/listening messages. The prior report's claim that the actual failure log was not available was incorrect. The archive contains one WP0 structured log and one WP0 raw log; no second, separately named older WP0 log was identified, although the archive alone cannot rule out stale content appended within a raw file.

The proposed override was source-checked against pinned llama.cpp commit `d2bceda3de6d61429b885f4f012bc983c6dcfd50`: `include/llama.h` lines 326–337 define the override struct and model-parameter pointer; `ggml/include/ggml-backend.h` lines 474–477 declare `ggml_backend_cpu_buffer_type()`; `common/common.h` lines 1292 and 1302–1304 define the exact regex and return the same CPU-buffer override. This establishes API compatibility by source inspection only, not a compile/runtime pass.

**Next gate:** run the read-only WSL2 `find /home/josh -name 'wp0_harness.cpp'` scan. If it finds a corrected source, verify provenance; if not, close the recovery search and prepare the API-checked minimal patch as a new proposal. No patch, copy, build, link, sign, package, environment edit, install or relaunch is authorized. Keep REVIEW_3 one-shot logic and all sequence/Kpool/scheduler/generation/cleanup/telemetry behavior unchanged. The full 16 combinations, 40 lifecycle cycles, total GPU allocation stability and APR hardware activity remain unverified.


## 27. WP0 Phase 3.5J — recovered CPU override source and log-rotation reconciliation (2026-12-30)

The owner-run WSL scan found the missing CPU expert override in `/home/josh/backups/wp0_pre_remediation_20261229T063953Z/wp0_harness/wp0_harness.cpp`, SHA-256 `8686f30c15142cd7449529c1496dc121d40b267b72f5f5afb5a7f3596585f696`. Reported matching lines: declaration at 1044, regex at 1046, and assignment at 1057. The current WSL path `/home/josh/src/PS5LM-wp0/ps5/wp0_harness/wp0_harness.cpp` has no override; the pasted digest for that file is malformed/truncated, so rerun `sha256sum` before treating the current WSL file's hash as independently confirmed. The previously verified REVIEW_3 source hash is `8F7DEAB01011DC04CAA5783B1762643820087D15C226C9EEF940D78FFC056CC7`.

The recovery backup's provenance as a preserved copy of the pre-remediation WSL source tree is supported by the earlier Phase 3.5A backup audit: 16/16 manifest entries verified, complete seven-file stale harness snapshot included, and source parity with the live WSL checkout reported PASS. The backup predates the live T8.2 harness overlay. Exact linkage from this source hash to a prior compiled executable or successful runtime remains **UNVERIFIED**.

ChatGPT also inspected the REVIEW_3 logger at lines 1614–1615. In the non-exclusive/default branch it opens both default WP0 log paths with `std::fopen(..., "w")`, which truncates prior contents on successful open. REVIEW_4's `env.txt` only contains `PS5LM_SCREEN=off`, and its app arguments contain no WP0 one-shot switch or custom WP0 paths. Therefore there is no evidence that an older WP0 log was appended alongside the REVIEW_4 run in the same files. REVIEW_4 contains one WP0 structured/raw log pair and a separate app-server `llama.log`.

**Next gate:** perform the read-only candidate-versus-REVIEW_3 comparison in [WP0_PHASE3_5J_RECOVERED_OVERRIDE_SOURCE_AND_LOG_ROTATION.md](audits/WP0_PHASE3_5J_RECOVERED_OVERRIDE_SOURCE_AND_LOG_ROTATION.md), including exact current-file hash, file sizes, the full override/model-parameter blocks and diff context. Do not copy, replace or patch either source yet. After review, request separate explicit approval for a minimal patch to the current REVIEW_3 source. All one-shot logic and sequence/Kpool/scheduler/generation/cleanup/telemetry behavior must remain unchanged. The 16 configuration combinations, 40 lifecycle cycles, total GPU allocation stability and APR hardware activity remain unverified.


## 28. WP0 Phase 3.5K — recovered override comparison and minimal patch review (2026-12-30)

The owner supplied a read-only WSL comparison with file sizes, hashes, recovered override block, current REVIEW_3 model-parameter block and filtered unified diff. The recovered source is 69,188 bytes, SHA-256 `8686f30c15142cd7449529c1496dc121d40b267b72f5f5afb5a7f3596585f696`. It contains the static CPU expert override, regex and guarded assignment at the reported lines 1044–1057. The current REVIEW_3 file is 106,596 bytes and contains no override. Gemini reports its exact hash matches the verified REVIEW_3 reference `8F7DEAB01011DC04CAA5783B1762643820087D15C226C9EEF940D78FFC056CC7`; the visible pasted current-file digest is incomplete and should be captured cleanly before any approved source modification.

The older backup predates newer REVIEW_3 functionality, including FailureSnapshot/device-loss checks and model-load fatal-event cleanup, as well as the later one-shot environment safeguards. The unified diff shows those newer checks in REVIEW_3 and the removal of the old override. The backup is a reference for the missing block only; it is not a drop-in replacement. The earlier Phase 3.5A 16/16 manifest and source-parity audit support its provenance as a preserved pre-remediation WSL source snapshot. Exact linkage to an executable/build associated with the historical runtime pass remains unverified.

The minimal proposed insertion is after the current REVIEW_3 assignments to `mparams.n_gpu_layers` and `mparams.moe_stream`, before the existing pre-model-load telemetry and failure snapshot. It defines the static null-terminated override within the `if (cfg.moe_stream)` block and assigns `mparams.tensor_buft_overrides`. Pinned llama.cpp API/type/regex compatibility was previously confirmed by source inspection. No include is needed; REVIEW_3 already includes `ggml-backend.h`.

**Review result: technically ready for owner approval.** The approved change scope, if accepted, is only the minimal override insertion, a Python source-contract test for the static array/regex/CPU buffer/null terminator/conditional assignment, and rerun of the existing 48 host tests. Those Python tests prove source contract only, not compiled C++ behavior. This approval would not authorize PS5 compile/link, signing, packaging, app environment edits, install or launch; each remains a separate gate.

No WP0 source, backup, test, build product, environment, console or production file was modified for Phase 3.5K. The 16 configuration combinations, 40 lifecycle cycles, total GPU allocation stability and APR hardware activity remain unverified. See [WP0_PHASE3_5K_MINIMAL_OVERRIDE_PATCH_REVIEW.md](audits/WP0_PHASE3_5K_MINIMAL_OVERRIDE_PATCH_REVIEW.md).


## 29. WP0 Phase 3.5L — MoE override patch and host tests pass (2026-12-30)

The owner reports completion of the explicitly approved Phase 3.5K scope in isolated WSL checkout `/home/josh/src/PS5LM-wp0`: minimal guarded CPU expert override inserted into the current REVIEW_3 source, Python source-contract regression test added, and the original plus new host tests run.

Owner-reported pre-edit source identity matched REVIEW_3 exactly: 106,596 bytes, SHA-256 `8F7DEAB01011DC04CAA5783B1762643820087D15C226C9EEF940D78FFC056CC7`. Recovered backup identity remained `8686F30C15142CD7449529C1496DC121D40B267B72F5F5AFB5A7F3596585F696`.

Owner-reported post-edit harness is 107,056 bytes, SHA-256 `BD780794018FE1E9633558483370B5F995B695717D3863B705E5EAB075827EC3`. New test `ps5/wp0_harness/tests/test_wp0_moe_override.py` is 4,085 bytes, SHA-256 `4AAD1CB7DA160ACABC8ECC23FBB56C17845F422550A020FE75C42B07FA887D7F`. The pasted unified diff contains only the approved guarded static override insertion.

Owner-reported tests: original 48 tests passed (exit 0); new source-contract test 4 tests passed (exit 0); combined suite 52 tests passed (exit 0). The Python source-contract test checks the declaration, exact regex, CPU buffer type, null terminator, guarded assignment and no duplicate/unguarded assignment. These are host-side source-contract results, not execution of C++ model loading or a PS5 runtime result.

Owner-reported `git diff --check` exited 0, recovered backup hash remained unchanged, and pre/post `git status --short` strings matched. The status was ` m third_party/llama.cpp` and `?? ps5/wp0_harness/`. Since the full harness directory is untracked, identical short status does not independently prove its internal file inventory was unchanged; file-level artifact review remains an explicit next gate. The saved logs are at owner-reported paths `D:\CODEX\SCRATCH\wsl_phase35k_patch_and_tests.txt` and `D:\CODEX\SCRATCH\phase35k_wp0_moe_override.diff`; ChatGPT has not directly accessed those local files.

**Next:** independently inspect the full test log, actual new test source, exact diff and file-level inventory/hash list. Only after that review should the owner request separate approval for PS5-target compile/link. Signing, packaging, exact one-shot environment, install and console launch remain separate gates and are not authorized. The full 16-case matrix, 40 lifecycle cycles, total GPU allocation stability and APR activity remain unverified. See [WP0_PHASE3_5L_MOE_OVERRIDE_PATCH_AND_HOST_TESTS_PASS.md](audits/WP0_PHASE3_5L_MOE_OVERRIDE_PATCH_AND_HOST_TESTS_PASS.md).


## 30. WP0 Phase 3.5M — REVIEW_5 artifact audit (2026-12-30)

ChatGPT fetched and inspected the two REVIEW_5 artifacts from `LittleFoxStudios/GPT`:
- `phase35k_wp0_moe_override.diff`, 962 bytes, Git blob `e29d0bf248ff1df0c4d4609d1f1efc495a46ce58`;
- `wsl_phase35k_patch_and_tests.txt`, 19,827 bytes, Git blob `6d311818fab2635f9046dfceda0ae3099c84a02e`.

The REVIEW_5 upload commit is `cf7efb3364358233b17af5985d5323a922b4fb77` and lists exactly those two paths. The uploaded unified diff independently matches the approved single guarded CPU expert override insertion after the current REVIEW_3 model-parameter assignments. No one-shot, FailureSnapshot/device-loss/fatal cleanup, sequence clone, Kpool, scheduler, generation or telemetry logic is changed by the shown hunk.

The uploaded run log contains full named test output. It reports the original 48 tests passed, the four newly named source-contract tests passed, and the combined 52-test suite passed, all with exit code 0. The log reports source hash `BD780794018FE1E9633558483370B5F995B695717D3863B705E5EAB075827EC3`, test hash `4AAD1CB7DA160ACABC8ECC23FBB56C17845F422550A020FE75C42B07FA887D7F`, unchanged recovered backup hash and no build/sign/package/environment/install/launch/commit/push. These local hashes and execution claims are owner-reported; ChatGPT did not directly access or re-hash local WSL files.

**Audit limitation:** REVIEW_5 does not contain the new `test_wp0_moe_override.py` source or a file-level before/after inventory of `ps5/wp0_harness/`. Its upload commit contains only the diff and log. Since the entire `ps5/wp0_harness/` directory appears as untracked in Git status, unchanged short status text does not prove its nested file inventory is unchanged. Thus the diff is independently verified and the 52 host test passes are reported in the uploaded log, but the test implementation and complete directory-level mutation scope remain pending independent review.

**Next gate:** provide the actual new test source and a full file-level before/after path/size/SHA-256 inventory for the untracked harness directory, then independently review them. Do not proceed to PS5-target compile/link until that review is complete and separate explicit approval is obtained. Signing, packaging, app environment edit, install and launch each remain separate gates. The 16 parameter combinations, 40 lifecycle cycles, total GPU allocation stability and APR hardware activity remain unverified. See [WP0_PHASE3_5M_REVIEW5_ARTIFACT_AUDIT.md](audits/WP0_PHASE3_5M_REVIEW5_ARTIFACT_AUDIT.md).


## 31. WP0 Phase 3.5N — artifact audit closure and compile/link approval (2026-12-30)

The Phase 3.5K patch and host-test audit is closed as PASS with one documented provenance limitation. ChatGPT independently inspected the exact REVIEW_5 diff and the complete Python source-contract test embedded in the new artifact-audit report. The diff contains only the approved guarded CPU expert override. The four test cases check the declaration/reference count, expected regex/CPU buffer/null terminator, guarded assignment/order before model load, and absence of duplicate or unguarded tensor-buffer override references. The test is source-contract evidence only, not C++ compile/runtime proof. The owner-reported original 48 tests, new 4 tests and combined 52 tests all passed with exit 0.

The owner supplied the complete post-patch 14-file WSL inventory and reports 11 files byte-identical to the untouched Windows REVIEW_3/T8_2 baseline. The patched harness and new test match the reported post-patch hashes. The recovered backup hash is unchanged. No pre-Phase-3.5K WSL file-level hash manifest exists. In particular, `tests/test_wp0_review.py` differs by 208 bytes from Windows T8_2; the exact diff is a POSIX portability adjustment to the Windows lock-error test, and its WSL mtime predates the C++ patch by approximately 18 hours. This strongly supports a pre-existing adjustment, but it is not a cryptographic historical proof. Keep this limitation explicit.

**Owner authorization recorded:** proceed with PS5 SDK compile/link for isolated WP0 title `PPSA99576` only. The compile/link is approved but not yet performed. Preserve the current approved patch, REVIEW_3 safeguards and pinned llama.cpp. Capture SDK/toolchain identity, exact commands, source/submodule HEADs, exit codes, compiler/linker logs, unsigned ELF size/hash, dependency/import audit and before/after status. Stop on unexpected source/submodule changes or any step that would sign, stage, package or edit app configuration.

**Not authorized by this gate:** signing, packaging, environment changes, install, console launch, production title `PPSA99575`, WP1/production Stateful integration. The 16 configuration combinations, 40 lifecycle cycles, total GPU allocation stability and APR hardware activity remain unverified. See [WP0_PHASE3_5N_ARTIFACT_AUDIT_CLOSURE_AND_PS5_COMPILE_LINK_APPROVAL.md](audits/WP0_PHASE3_5N_ARTIFACT_AUDIT_CLOSURE_AND_PS5_COMPILE_LINK_APPROVAL.md).


## 32. WP0 Phase 3.5N — PS5 SDK compile/link execution (2026-12-30)

**Evidence classification:** Gemini owner-reported build result; the raw build log and output binaries have not yet been independently inspected by ChatGPT.

Gemini reports that isolated WP0 compile/link run `phase35n-compilelink-20261230T033520Z` completed with configure, compile and link success for title `PPSA99576`.

### Source, toolchain and preflight (owner-reported)

- WP0 root: `/home/josh/src/PS5LM-wp0`; branch `wp0/sequence-clone-harness`; HEAD `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`.
- Pinned llama.cpp: `d2bceda3de6d61429b885f4f012bc983c6dcfd50`; Gemini reports the submodule status was unchanged (90 status lines before/after).
- `wp0_harness.cpp`: 107,056 bytes; SHA-256 `BD780794018FE1E9633558483370B5F995B695717D3863B705E5EAB075827EC3`.
- PS5 SDK revision: `b83202be73e930050e00de0f1b4d9ec46c0391bf`; SDK fork HEAD: `88d6e41ec7ee7e76d871ff14cd78b5cc4c8e5989`.
- Compiler: Ubuntu clang 18.1.3, target `x86_64-sie-ps5`; linker: Ubuntu LLD 19.1.1; CMake 3.28.3; Ninja 1.11.1.
- RADV archive: `libvulkan_radeon.ps5.a`; Gemini reports `RADV_PS5_SUBMIT_STATS` was present.

### Configure, compile and link result (owner-reported)

- Configure reused the unchanged `cmake/llama` six static archives, runtime objects, `libps5lm_heap.a` and stubs from `review3-linkonly-20261230T011421Z`.
- `wp0_harness.cpp` was compiled fresh with `ps5cxx`; reported `COMPILE_EXIT_CODE=0`.
- Five warnings were reported at source lines 390, 391, 722, 1061 and 1339, all classified by Gemini as pre-existing; zero new warnings were reported.
- A fresh unsigned `llvm-pie.elf` was linked with `prospero-lld`; reported `LINK_EXIT_CODE=0`.
- The normal `build-wp0-ps5.sh` was not run because Gemini reports that script signs/stages outputs. The compile/link-only route was used instead.

This is a successful owner-reported compile of the changed harness and fresh link using reused dependency archives/objects. It is **not** evidence of a clean rebuild of every runtime dependency from source.

### Reported outputs

| Artifact | Size | SHA-256 |
|---|---:|---|
| `wp0_harness.o` | 212,328 B | `4785F78502289C29C3A2610C284E3101AC5273713FF6F451CDB74074128FB7D6` |
| `llvm-pie.elf` | 144,975,448 B | `A1C33BA9C6FCED01209EB8DC069122449A798F094D9F8EC2FF6D912BCB2A9C88` |

Gemini reports that `wp0_harness.o` contains undefined references to `ggml_backend_cpu_buffer_type` and `llama_model_load_from_file`, plus the expected expert-regex literal. The linked ELF is described as an ELF 64-bit LSB PIE executable for x86-64, dynamically linked, with debug info and not stripped.

The build's `artifacts/` directory reportedly contains only `llvm-pie.elf`; it contains no `eboot.elf`, `eboot.bin` or `title/` directory. The prior reference ELF is reported intact at SHA-256 `D31B6845F2CF87F78D545EB78DE21BFA1FCDE9D1B15024A1DC58230ECC50495C`.

### Boundary and status

Gemini reports unchanged post-build root Git status (` m third_party/llama.cpp`, `?? ps5/wp0_harness/`), unchanged llama.cpp status, and these boundaries: `SIGNED=NO`, `PACKAGED=NO`, `ENV_EDITED=NO`, `INSTALLED=NO`, `PS5_LAUNCHED=NO`, `COMMIT_PUSH=NO`.

Reported log locations:

- WSL: `/home/josh/src/PS5LM-wp0/build/wp0-phase35n-compile-link/phase35n-compilelink-20261230T033520Z/logs/phase35n-compile-link.txt`.
- Windows copy: `D:\\CODEX\\SCRATCH\\wsl_phase35n_compile_link_phase35n-compilelink-20261230T033520Z.txt` (8,547 bytes).

The raw log has not yet been uploaded to the documentation repository or REVIEW_6, and neither output binary has been independently re-hashed or inspected in this review. All hashes, toolchain details, warning classification and boundary flags in this section are therefore explicitly **Gemini-reported**.

### Current progression and next gate

1. **Completed:** REVIEW_5 source diff/test review and closure of Phase 3.5K artifact audit, with the documented historical WSL inventory limitation retained.
2. **Completed by owner report:** isolated PS5 SDK compile of the patched harness and fresh unsigned link for `PPSA99576`.
3. **Current gate:** independent unsigned artifact audit. Obtain the full 8,547-byte compile/link log plus `wp0_harness.o` and `llvm-pie.elf` (or a verifiable artifact package/manifest). Verify exact commands, source and submodule identity, warning counts, object/ELF format, symbols/imports/dependencies, and recomputed SHA-256 values.
4. **Not authorized:** signing, packaging, environment edits, installation, console launch, or any change to production title `PPSA99575`. These require separate explicit approval.
5. **Later runtime gates:** corrected model load; seq0-to-seq1 clone; M4 append; generation; seq1 cleanup; and seq0 invariant checks.
6. **Full acceptance remains open:** all 16 configuration combinations, 40 lifecycle cycles, total GPU allocation stability and APR hardware activity.

The compile/link result does not prove PS5 runtime success, successful MoE model loading, sequence-clone behavior, or the full WP0 acceptance matrix.


## 33. WP0 Phase 3.5O — REVIEW_6 compile/link evidence audit (2026-12-30)

The owner uploaded REVIEW_6 to `LittleFoxStudios/GPT`. ChatGPT independently fetched the README, complete compile/link log, Phase 3.5K diff, Python source-contract test, patched C++ source, object file and ELF LFS pointer.

Independent SHA-256 recomputation passed for:
- `wp0_harness.cpp`: 107,056 bytes, `BD780794018FE1E9633558483370B5F995B695717D3863B705E5EAB075827EC3`.
- `test_wp0_moe_override.py`: 4,085 bytes, `4AAD1CB7DA160ACABC8ECC23FBB56C17845F422550A020FE75C42B07FA887D7F`.
- `wp0_harness.o`: 212,328 bytes, `4785F78502289C29C3A2610C284E3101AC5273713FF6F451CDB74074128FB7D6`.

The object parsed as ELF64 little-endian, ET_REL, x86-64, with 308 sections. Its symbol table contains undefined references to `ggml_backend_cpu_buffer_type` and `llama_model_load_from_file`, plus the static `cpu_moe_overrides` symbol. The expert regex string is present in the object's read-only string data. The object hash matches the build log exactly.

The `llvm-pie.elf` Git LFS pointer is 134 bytes in the Git tree, but declares an LFS payload of 144,975,448 bytes (approximately 138.26 MiB) with SHA-256 `A1C33BA9C6FCED01209EB8DC069122449A798F094D9F8EC2FF6D912BCB2A9C88`. This OID matches the SHA-256 and size in the compile/link log and README. The earlier observation of a 134-byte Git blob was the pointer size, not the executable size. The actual LFS payload bytes were not retrieved for independent byte-level hash and ELF header/dynamic-dependency inspection in this review.

The raw compile/link log prints the complete harness compile command and exit 0, but not the exact linker command line. It reports six reused llama.cpp archives and reuse of runtime objects/heap/stubs from the prior REVIEW_3 link-only build; it is therefore a fresh harness compile and fresh link, not a clean source rebuild of every dependency. Five compiler warnings are listed. Gemini labels them pre-existing and none are from the newly inserted override lines, but no pre-patch compiler log is included for a strict baseline comparison. The source header's historical "NOT compiled, linked" note is now stale; no source edit was made during this audit.

REVIEW_6 upload commit: `6e96ba71cd3725579c3a136ba26dac5d6e0c053c`.  
Separate LFS pointer commit: `2c31ac7d1b8c348da8bc82c2eba1ab2037325bdc`.

**Current disposition: PARTIAL PASS — source and object artifact identities independently verified; LFS pointer metadata matches; final unsigned ELF payload audit and exact linker-command provenance remain open.** Signing, packaging, environment changes, installation, console launch and production title `PPSA99575` remain unauthorized. The 16 configuration combinations, 40 lifecycle cycles, corrected model load, sequence cloning/M4/generation/cleanup, total GPU allocation stability and APR hardware activity remain unverified.

See [WP0 Phase 3.5O — REVIEW_6 compile/link evidence audit](audits/WP0_PHASE3_5O_REVIEW6_COMPILE_LINK_EVIDENCE_AUDIT.md).


## 34. WP0 Phase 3.5P — read-only unsigned ELF audit (2026-12-30)

The owner reports that `wsl_phase35n_elf_readobj.txt` (9,373,044 bytes; 423,044 lines; generated at 2026-12-30T04:39:42Z) completes the read-only inspection of `phase35n-compilelink-20261230T033520Z/artifacts/llvm-pie.elf`.

Owner-reported output:
- ELF size 144,975,448 bytes and SHA-256 `A1C33BA9C6FCED01209EB8DC069122449A798F094D9F8EC2FF6D912BCB2A9C88`, matching the prior build report and Git LFS pointer metadata.
- ELF64 x86-64 PIE / `ET_DYN`, entry 0x120, five program headers, 34 section headers.
- No `PT_INTERP` / `.interp`.
- Eight reported PS5 `.prx/.sprx` dependencies and no Linux `.so` entries.
- 45,028 symbol records, including the WP0 probe and llama/backend symbols.
- Full expanded `prospero-lld` command on report line 16; no response file used.
- `READ_ONLY=YES SIGNED=NO PACKAGED=NO ENV_EDITED=NO INSTALLED=NO PS5_LAUNCHED=NO`.

This is technically coherent with the PS5-target PIE build. In particular, ELF type `ET_DYN` is normal for PIE and the absence of `PT_INTERP` means no conventional Linux dynamic-loader path is declared. Neither fact alone is a runtime guarantee.

**Evidence limitation:** The raw 9,373,044-byte report was not present in the linked REVIEW_6 directory listing or retrievable in the current review context. The detailed readobj findings and exact linker-command location are therefore recorded as owner-reported, not independently read-back verified. The previously fetched LFS pointer's size and OID were already checked against the compile/link report; the payload itself was not byte-downloaded in this review.

**Safety:** Do not install or launch this unsigned ELF on the PS5. The report claims the inspection was read-only and that it remains unsigned/unpackaged/uninstalled/unlaunched. Production `PPSA99575` and `D:\\CODEX\\PS5LM` remain untouched.

**Current status:** OWNER-REPORTED READ-ONLY ELF AUDIT PASS — INDEPENDENT RAW-REPORT READ-BACK PENDING. The next proposed gate is separate explicit approval for signing/fSELF conversion and staging to isolated title `PPSA99576` only. State explicitly whether optional ShadowMountPlus mode-`0755` ZIP packaging is included. Installation and console launch each require separate approval. Full WP0 runtime acceptance remains unverified.

See [WP0 Phase 3.5P — read-only unsigned ELF audit](audits/WP0_PHASE3_5P_READ_ONLY_UNSIGNED_ELF_AUDIT.md).


## 35. WP0 Phase 3.5Q — signing/fSELF conversion and staging authorization (2026-12-30)

The owner explicitly approved signing/fSELF conversion and local staging for isolated WP0 title `PPSA99576` only. This is authorization, not evidence that signing or staging has happened.

The input is the Phase 3.5N unsigned ELF, 144,975,448 bytes, SHA-256 `A1C33BA9C6FCED01209EB8DC069122449A798F094D9F8EC2FF6D912BCB2A9C88`. Recheck this exact identity immediately before use. Inspect actual SDK/Native Tool syntax and narrow stage operations first; avoid any all-in-one script that would package or perform excluded actions.

**Explicit exclusions:** ZIP packaging (including mode-`0755` ShadowMountPlus archive), environment/configuration edits, installation/import, console launch, production title `PPSA99575`, and production checkout `D:\\CODEX\\PS5LM`. Those remain unauthorized. The unsigned ELF must not be installed or launched.

Required evidence: exact tool/command/version, full logs/exit codes, signed/fSELF type, staged title ID and file inventory, per-file sizes/SHA-256, unchanged unsigned input hash, source/submodule identity and before/after status. Stop on input mismatch, ambiguous title target, unexpected mutation or any attempt to enter an excluded gate.

**Current state: OWNER APPROVAL RECEIVED — SIGNING/STAGING EXECUTION PENDING.** Next is independent audit of signed/staged artifacts. ZIP packaging may be considered only in a later separate approval. Installation and console launch each require separate explicit owner approval.

See [WP0 Phase 3.5Q — signing/fSELF conversion and staging authorization](audits/WP0_PHASE3_5Q_SIGNING_FSELF_STAGING_AUTHORIZATION.md).


## 36. WP0 Phase 3.5T — corrected-binary single-transaction PS5 runtime pass (2026-12-30)

The owner reports a complete dashboard-launched WP0 single-transaction pass on the same audited Phase 3.5Q signed EBOOT, without source modification, rebuild, re-sign, reinstall or binary replacement. Run ID: `phase35t-retry-20261230T064800Z`.

The independently audited JSONL event stream confirms the following runtime measurements and outcomes:
- total wall time 873.529 s; clean process exit `exit_code=0`;
- synchronous model-file SHA-256 completed and `before_backend_init` emitted at 360.666 s;
- Qwen4 model load completed in 19.922 s with the CPU expert override;
- 65,536-context initialization completed in 1.532 s;
- effective configuration valid, `n_seq_max=2`, unified KV, Flash Attention, Q8_0 K/V, fused KV rows active, `LLAMA_COMPACT_KPOOL=0`, `LLAMA_KV_ROWS_DISABLE` unset;
- seq0 prefill completed; clone duration 16.68 ms and destination equivalence passed;
- M4 prefill of 1,024 tokens completed in 6.266 s;
- first token in 360.6 ms; combined clone + M4 + first token 6.6432 s (under the 15-second target);
- exactly 8,192 / 8,192 requested tokens generated;
- seq1 cleanup verified in 16.02 ms; seq1 empty;
- seq0 tensor, fingerprint and Kpool matches all true;
- Direct Memory minimum 4,406,116,352 bytes (approximately 4.10 GiB), 162 samples and zero invalid samples;
- reported graph allocation/free deltas zero, graph peak 74,052,648 bytes, heap peak 210 MiB, zero libc fallbacks, allocation failures and device losses.

**Disposition:** OWNER-REPORTED SCOPED PASS for the single 65,536 / 8,192 / 1,024 transaction. This is the first reported complete runtime transaction after the MoE expert override correction. The complete runtime JSONL/raw log have not yet been placed in the ChatGPT-readable REVIEW_10 packet, so the event chronology and metrics remain owner-supplied and require independent raw-evidence read-back.

The supplied summary explicitly leaves `total_gpu_alloc_stability=UNVERIFIED`; APR hardware activity is also not proven. The remaining 15 matrix entries, 20 lifecycle cycles at each context tier (40 total), total GPU allocation stability and APR hardware activity remain open. No WP1/production Stateful integration is authorized.

The temporary WP0 environment remains active by owner choice (`ENV_RESTORED=NO`). The owner confirms production application `PPSA99575` is not installed on the console, so there is no active production-app coexistence concern for this test. The filesystem path `/data/PS5LM/env.txt` is shared, but the temporary WP0 settings are intentionally retained for WP0 work. Restore the original environment before reinstalling or returning to production-app use.

Remaining supplementary evidence: the separate per-run text `wp0-phase35t-retry-20261230T064800Z.log` and model manifest are not in the current capture. Their absence does not block the structured JSONL audit, but they should be added if available for record completeness. The full matrix remains gated by the outstanding configuration, lifecycle, total-GPU-allocation and APR acceptance criteria.


## 37. WP0 Phase 3.5T — independent raw-event audit checkpoint (2026-12-30)

ChatGPT independently fetched and parsed the shell-captured `RAW_LOGS` artifact at `LittleFoxStudios/GPT/SCRATCH/TEST_REVIEW/REVIEW_10/ps5_after/RAW_LOGS`, Git blob SHA-1 `ad16a6c770f9d36e74546e5242061c365f984810`. For run ID `phase35t-retry-20261230T064800Z`, 1,048 records were parsed: 167 memory, 878 llama log, one effective configuration, one transaction digest and one summary. The first JSON object carried a two-character `ps` shell-boundary prefix; stripping that prefix recovered the expected valid record. No other malformed JSON records were found.

The raw records confirm the 65,536-context / 8,192-output / 1,024-M4 single transaction, effective runtime configuration, 8,192/8,192 generated tokens, seq0 tensor/fingerprint/Kpool invariance, verified seq1 cleanup, 162 valid transaction Direct Memory samples (minimum 4.1035 GiB), zero allocation-failure/device-loss/graph-error flags, 6.6432 s combined clone + M4 + first-token latency, and clean exit code 0. The detailed inventory and timing table are in [the Phase 3.5T audit](audits/WP0_PHASE3_5T_SINGLE_TRANSACTION_RUNTIME_PASS.md).

**Disposition:** INDEPENDENTLY AUDITED SCOPED PASS — MATRIX INCOMPLETE. The summary still reports one completed transaction out of 56 required, no lifecycle cycles completed, 16K output stress false, and 18 missing-gate strings (15 remaining configuration combinations, two lifecycle gates and one output-stress gate). Total GPU allocation stability and APR hardware activity remain UNVERIFIED. The standalone per-run text `.log` and model manifest are not present in the capture; this does not invalidate the structured JSONL audit. The owner-reported local source/EBOOT provenance is not independently re-established by this event audit. No source/build/runtime artifact was changed as part of this documentation checkpoint.

## 38. WP0 Phase 3.6A — selector-based multi-configuration preparation (2026-12-31)

The Phase 3.5T one-shot runtime test remains the first independently audited successful PS5 transaction: context 65,536, output 8,192, M4 1,024. It generated all 8,192 requested tokens, verified seq1 cleanup and seq0 invariance, and achieved 6.6432 seconds combined clone + M4 + first-token latency. This is a scoped runtime pass, not full WP0 acceptance.

The next objective is to exercise the 16 context/output/M4 combinations without rebuilding the application for every tuple. The dashboard does not provide a supported way to pass the harness CLI tuple selectors. Phase 3.6A therefore adds strict environment-based tuple selection, allowing a single corrected PS5 binary to select each test tuple from /data/PS5LM/env.txt between launches. This plan requires the selector implementation to be compiled into the PS5 binary first; the Phase 3.5T binary does not contain these new selectors and cannot be assumed to support them.

Allowed selector values are context 65,536 or 131,072; output 8,192 or 16,384; and M4 1,024, 4,096, 8,192 or 16,384. The selected tuple must satisfy the harness context/output/M4 margin guard. All three selectors must be supplied together from one source; partial, duplicated, conflicting or mixed-source assignments fail closed. Environment tuple selection requires single-transaction mode. Existing CLI tuple selection remains supported and cannot be mixed with environment tuple selection.

REVIEW_13 (LittleFoxStudios/GPT/SCRATCH/TEST_REVIEW/REVIEW_13) records the reported completion of one-time Stage 1–3 preparation: source preflight, selector/prelog source changes, safety/selector host tests and evidence capture. The host safety-test-only CMake configuration built two test executables; CTest reported 2/2 passing and the selector test reported 136 checks passing. The production wp0_harness.cpp was not part of that host build, so those results do not establish that the modified production harness compiles for PS5. No PS5 target binary was built, signed, packaged, installed or launched as part of REVIEW_13.

ChatGPT source review found the selector resolution and prelog design coherent overall, subject to the evidence limits recorded in the REVIEW_13 review. The selector test source was subsequently added to REVIEW_13 and its reported SHA-256 matched the evidence manifest: 2F24530EA0E77D2BB9EA91F042AAB048981CC7820F02FACA0D6D861F3E5D4E8F. A test-code race was then identified: global g_pass is a plain int incremented by check() from concurrent worker threads. This is a C++ data race. A narrowly scoped atomic-counter correction and new follow-up evidence are pending; REVIEW_13 is preserved unchanged.

The concurrency test uses a mocked lock callback and does not independently demonstrate real cross-process fcntl locking. The PS5 SDK header evidence confirms the required fcntl declarations/constants are available, but production-target compilation and runtime behavior remain unverified.

**Current disposition:** Phase 3.6A selector-test counter correction independently reviewed and host-test evidence reported PASS. Production PS5 target compilation remains the next separate gate and has not yet been authorized. Production PS5 target compilation is the next separate gate and has not yet been authorized. The planned one-binary / env.txt-driven matrix is a design objective, not a completed runtime result. The 16 runtime combinations, 40 lifecycle cycles, total GPU allocation stability and APR hardware activity remain open/unverified. Production Stateful integration remains unauthorized.

See [WP0 Phase 3.6A selector-based multi-configuration preparation review](audits/WP0_PHASE3_6A_SELECTOR_ENV_PREPARATION_REVIEW13.md).


## 39. WP0 Phase 3.6A — REVIEW_14 selector-test race correction audit (2026-12-31)

REVIEW_14 is published at [LittleFoxStudios/GPT/SCRATCH/TEST_REVIEW/REVIEW_14](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_14). It preserves REVIEW_13 unchanged and contains the updated selector test, SHA-256 manifest, exact two-line diff, build output, direct selector-test output, CTest output, Git status and evidence summary.

Independent source comparison against REVIEW_13 confirms exactly two source-line changes in ps5/wp0_harness/tests/wp0_selector_test.cpp: line 16 changes the global counter from int to std::atomic<int>{0}; line 446 reads the result with g_pass.load(). The existing ++g_pass at line 23 is a valid atomic pre-increment operation. The concurrent test's shared MockFs callbacks are serialized through the same process-local mutex; the counter is atomic. No additional unsynchronized shared state was identified in the reviewed two-thread test path.

ChatGPT independently recomputed SHA-256 over the fetched source bytes. REVIEW_13 source: 2F24530EA0E77D2BB9EA91F042AAB048981CC7820F02FACA0D6D861F3E5D4E8F (20,770 bytes). REVIEW_14 source: FECDFA3EA97016696E6EC8B09D1198262AF033EBE52EB89EA1981DCA6D961A09 (20,789 bytes). Both match the published values. The fetched unified diff contains only those two intended changes.

Published REVIEW_14 host evidence: GNU 13.3.0; the build output contains no compiler-warning lines and builds only wp0_harness_safety_test and wp0_selector_test. Direct selector-test output is 'ALL 136 CHECKS PASSED'; CTest reports 2/2 passed, total 0.17 seconds. The owner-provided command record states -Wall -Wextra -Wpedantic were requested; the published build output itself does not echo the full configure command/flags. REVIEW_14 summary reports both commands exited 0. These are host test results only, not a PS5-target compile. The test uses mocked I/O and does not verify real cross-process fcntl behavior, crash durability without fsync, or ThreadSanitizer results.

The published Git status reports branch wp0/sequence-clone-harness at root HEAD 03eaf691c1012f8d4d99e8107eeef0db5ae8151e, with the same existing modified llama.cpp submodule marker and untracked ps5/wp0_harness directory. Gemini reports no commit/push and no PS5 binary, signing, packaging, installation or launch. These local working-tree details are recorded as uploaded evidence, not independently queried from the user's WSL filesystem.

**Disposition:** REVIEW_14 closes the specific test-counter data-race finding. Phase 3.6A host-side test correction is reviewed. Production PS5-target compilation remains a separate authorization gate; no PS5 compile/build/sign/package/install/launch has occurred. The one-shot Phase 3.5T runtime pass remains the only independently audited PS5 transaction. The 16 runtime tuples, 40 lifecycle cycles, total GPU allocation stability and APR hardware activity remain open. Production Stateful integration remains unauthorized.

See [REVIEW_14 evidence packet](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_14).


## 40. WP0 Phase 3.6A — REVIEW_23 clean default-selector runtime pass (2026-12-31)

Evidence packet: [REVIEW_23](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_23). This supersedes the earlier §38–39 gate statement that PS5-target compilation and launch had not yet occurred. REVIEW_23 was one explicitly authorized launch of the already installed WP0 title `PPSA99576`; it did not rebuild, resign, repackage, reinstall or remount the title.

### Runtime result

Run ID: `phase36a-diag-20261231T042435Z`.

- Launch: one manual home-screen launch; PID 107, app ID `0x00004018`; observed runtime approximately 14m35s.
- Exit: harness `exit_code=0`; no crash or SIGSYS; ShadowMount sandbox/runtime layers released cleanly.
- The stale-log diagnosis from §22 is confirmed: the old Phase 3.5T destinations tripped the exclusive-log overwrite guard. The fresh Phase 3.6A paths allowed the same installed binary to pass that guard and complete the selected transaction.
- Fresh raw log: `/data/PS5LM/wp0-phase36a-diag-20261231T042435Z.log`, 541,631 bytes, owner-reported SHA-256 `F55C9FFCA926A9CFE3EA51B790C730815EAA28962957391E20BFF11F3129ED16`.
- Fresh JSONL: `/data/PS5LM/wp0-phase36a-diag-20261231T042435Z.jsonl`, 389,818 bytes / 1,049 lines, owner-reported SHA-256 `2E285DCCE8256B5655955EFFE25595D57FD421BB21E665C1D414EE0347E160CE`.
- `env.txt` readback: 243 bytes, SHA-256 `E2EDA2BC3C585AEDA86E9C0949AE5524008D1F4C46C52B7BE055D50682FFD98E`. Historical Phase 3.5T log files retained exact byte/hash matches. Production title `PPSA99575` was not touched.

### Independent evidence readback

ChatGPT fetched all nine REVIEW_23 files from `LittleFoxStudios/GPT` `main`, including the standalone raw log and JSONL. The JSONL Git blob `82b6c087904bd2117213b1bb96ac675783c45981` was independently parsed: 1,049 records, zero malformed JSON records. Event counts: 1 selector_config, 167 memory, 878 llama_log, 1 effective_config, 1 tx and 1 summary. The raw-log Git blob is `5b4a9b12f0bd9192524b42948c7bf965b63942b4`.

The records show the Qwen4-35B-A3B-RP-Uncensored target loaded with effective context 65,536, `n_seq_max=2`, unified KV, Flash Attention, fused KV rows, Q8_0 K/V cache and MoE streaming enabled. The one transaction selected `65536x8192xm4=1024` and reports:

| Check | Result |
|---|---:|
| Requested/generated output | 8,192 / 8,192 |
| Clone | 17.107 ms |
| M4 prefill (1,024 tokens) | 6.288897 s |
| First token | 362.501 ms |
| Combined clone + M4 + first token | 6.6685 s |
| seq0 tensor / fingerprint / Kpool invariance | all true |
| seq1 refreshed / empty / cleanup verified | all true |
| Direct Memory sampled minimum | 4,399,824,896 B (~4.10 GiB), 162 valid samples |
| Allocation failures / device loss / graph allocation delta | zero / zero / zero |
| 8K stress / 16K stress | true / false |

Latency is below the owner-approved strict 15-second target for this tested tuple. The sampled Direct Memory minimum is above the 0.75 GiB threshold, but the event states `mem_snapshot_semantics=point_in_time_not_intra_call_peak`; it is not a complete intra-call peak proof. Total GPU allocation stability remains `UNVERIFIED`, as does APR hardware activity.

### Important selector limitation

This run did **not** exercise the new environment selector path: the JSONL records `selector_source="default"`, `env_origin="none"`, with all three requested selector values at default. It proves the Phase 3.6A selector-capable binary starts and completes the default tuple, but does not yet prove that an env-file override is consumed and applied.

The harness summary records one completed transaction, 15 remaining context/output/M4 tuples, no lifecycle cycles, `stress_16k_ok=false`, and `required_matrix_complete=false`. The overall verdict is correctly `SCOPED_PASS_MATRIX_INCOMPLETE`, not a full WP0 pass.

### Next recommended gate — not yet authorized

1. Run one selector-backed one-shot using a remaining valid tuple, preferably `PS5LM_WP0_CTX_TIER=65536`, `PS5LM_WP0_OUTPUT_TIER=8192`, `PS5LM_WP0_M4_LEN=4096`. The selector implementation requires all three values together, from one origin, with `PS5LM_WP0_SINGLE_TX=1`; the tuple satisfies the guard `m4 + output + 256 < context`.
2. Give that run a fresh unique run ID and two unused output paths. Verify `selector_source="env"`, `env_origin="env_file"`, exact selected tuple and a passing transaction before proceeding to the remaining matrix. Use one launch per tuple and preserve every prior log.
3. Before lifecycle testing, reconcile the scope wording: current `STATUS.md` and the harness summary model 20 cycles at each context tier (40 total), while §4.6 of `WP0_CODEX_EXECUTION_BRIEF.md` describes 20 cycles at the largest passing workload. Do not expand or reduce the approved lifecycle target by inference.

Still open: the remaining 15 configuration tuples (including the full 16K output capability test), repeated-lifecycle coverage, total GPU allocation stability, APR hardware activity and the scope clarification above. WP1 and production Stateful integration remain unauthorized. No source, binary, build, install, production-title or WP0 worktree mutation was performed by this documentation audit.

## 41. WP0 Phase 3.6A — REVIEW_24–REVIEW_31 M4 prefill diagnostic and offline fSELF checkpoint (2026-12-31)

This checkpoint reconciles the selector runtime result and the subsequent M4 diagnostic-artifact work from REVIEW_24 through REVIEW_31. It supersedes the older next-gate wording in §40. It does not close WP0 runtime acceptance.

### 41.1 REVIEW_24 — environment selector path verified; latency gate failed

Evidence: [REVIEW_24](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_24).

The env-file selector was recognized with selector_source="env", env_origin="env_file" and single_tx=true. All three values resolved exactly: context 65,536; output 8,192; M4 4,096. The selected transaction generated all 8,192 requested tokens. The clone-equivalence, seq0 tensor/fingerprint/Kpool invariance, seq1 refresh/empty/cleanup and Direct Memory checks passed. There were no allocation failures, device losses or graph-allocation deltas.

The transaction failed the strict combined latency requirement: M4 prefill 23.763772 seconds, clone 13.522 ms, first token 45.902 ms, combined 23.8232 seconds. The process exited cleanly with harness exit code 1 due to the latency gate, not a reported crash or SIGSYS. This is a functional/sequence-safety pass with a latency failure, not a passing WP0 tuple.

### 41.2 REVIEW_25 — read-only M4 prefill performance audit

Evidence: [REVIEW_25](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_25).

The read-only audit recorded:
- M4=1,024: 6.2889 seconds prefill; combined 6.6685 seconds.
- M4=4,096: 23.7638 seconds prefill; combined 23.8232 seconds.
- The measured M4 timer covers decode_tokens_for_seq(), llama_synchronize() and during-M4 memory snapshots; fixture generation, hashing and Kpool probes are outside the timer.
- The synthetic fixture has only 96 unique token IDs, limiting representativeness for real Konvo RP.
- The observed llama_moe_cache profile included router-ID wait and expert-file-read time. The audit inferred per-ubatch MoE-streamed prefill was the dominant cost; the precise split among GPU compute, router wait, file reads and Kpool work remained unverified.

The recommendation was to retain the strict <15-second combined gate, add bounded diagnostic timing, and only then consider controlled performance experiments. No source edits, builds, tests, benchmarks, PS5 activity, env changes or Git mutations were reported for REVIEW_25.

### 41.3 REVIEW_26–REVIEW_27 — isolated diagnostic instrumentation

Evidence: [REVIEW_26](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_26) and [REVIEW_27](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_27).

REVIEW_26 designed an opt-in harness instrumentation patch guarded by WP0_M4_DIAG_TIMING, applied only to the isolated copy at /home/josh/src/PS5LM-wp0-r26-diag. The original worktree remained protected. The audit corrected an important source assumption: llama_moe_cache::max_batch is 512; the harness's default n_ubatch=64 is a separate setting. The patch was intended to measure harness CPU preparation, decode-call wall time, synchronization, memory snapshot overhead and per-chunk timing. It did not add detailed internal GPU/MoE sub-stage instrumentation.

REVIEW_27 refined the patch by reserving the chunk timing vector before the M4 timer. The isolated harness source hash became 25b51aeee765cca7fc0e221788d18dbd85acbcb1788a4e76b6b5d91aa3b3dee5. The original source hash remained b5a57e06684e1d52a830a1034c60d275a6f98c1e84e3991f75fb8874bc3435c0. A standalone diagnostic object compile was reported as successful; no executable run, host test, PS5 run or Git mutation was reported.

### 41.4 REVIEW_28–REVIEW_29 — isolated instrumented ELF and linker-input audit

Evidence: [REVIEW_28](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_28) and [REVIEW_29](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_29).

REVIEW_28 reported an isolated preflight, compile and link pass: compile exit 0, link exit 0, five pre-existing warnings, ELF inspection and diagnostic-string checks PASS. The WP0_M4_DIAG_TIMING=1 macro was scoped to wp0_harness.cpp only. The resulting REVIEW_28 llvm-pie.elf was 144,993,896 bytes with SHA-256 eed6962f5591d832c74c5e228de993332c8a8858d93571b0b3293b0e66fc5317. It was not executed on the host; no CTest, PS5 transfer, signing or runtime test occurred.

REVIEW_29 inventoried the expanded linker command and its inputs, including six reused llama.cpp static archives, generated heap/compatibility inputs, RADV/SDK libraries, shared libraries and linker/version scripts. It verified the REVIEW_28 ELF size/hash again and recorded preservation of the original WP0 worktree. No rebuild, relink, signing, execution, PS5 activity, environment change or Git mutation was reported.

### 41.5 REVIEW_30 — historical archive source-attestation limitation

Evidence: [REVIEW_30](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_30).

The archive audit found CMake/Ninja metadata, 310 compile_commands entries, 594 Ninja log lines and records for all six llama.cpp archives within the same Ninja build invocation. Sampled archive member metadata and compiler comments were consistent with Ubuntu Clang 18.1.3. The diagnostic timing macro was not present in the llama.cpp compile commands.

**UNVERIFIED — retained limitation:** the original build evidence directory did not retain a per-file source SHA-256 snapshot or Git diff snapshot from archive build time. The six reused llama.cpp archive inputs therefore lack cryptographic historical dirty-source attestation. Current source-tree equivalence and build timestamps do not repair that missing historical proof. This is accepted only as a controlled diagnostic limitation, not release-grade provenance. Do not rebuild archives merely to make this historical record appear stronger.

### 41.6 REVIEW_31 — offline fSELF preparation and signing

Evidence packet: [REVIEW_31](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_31). The packet contains the preparation report, preflight record, link output, signing output and self-inspection output. The report mirror was SHA-1 blob 1f7a1c8a67a8b514ad0d7b8a487851f386252974.

**FACT — packet evidence:** the exact REVIEW_28 input ELF was reported as 144,993,896 bytes with SHA-256 eed6962f5591d832c74c5e228de993332c8a8858d93571b0b3293b0e66fc5317. The copied input matched. Original REVIEW_28 ELF, copied input and original WP0 worktree were reported intact.

The reported signing utility was /home/josh/src/PS5LM-wp0-r26-diag/.deps/src/PS5_Vulkan/build/host/ps5-native-tool, size 212,816 bytes, SHA-256 cee4d715507ccc892b6db41692d923b42f23848ec76a259401c2fab04d4a82e4. No standalone semantic version string was supplied; the executable hash identifies the tool binary used.

The two-step procedure completed with exit code 0 for each operation:
1. ps5-native-tool link converted the LLVM PIE input into a PS5-format eboot.elf. Reported output: 67,081,816 bytes; SHA-256 0f54ba9479aedb47b18e552a39f21b1576367a5a4664748e79ea0c40b02eceef. This is PS5-format post-processing, not a prospero-lld relink.
2. ps5-native-tool self --sign --magic 0x1D3D154F produced eboot.bin. Reported output: 66,502,047 bytes; SHA-256 d379bb6b65aaeafe8a6ef91f57994eea9f0270ba4190b47e779f47fb60c092f3.

The recorded 16-byte header begins 4f 15 3d 1d, matching the requested magic. Read-only self --inspect returned container "signed, plaintext", 12 segments and integrity "valid"; its reported container digest was f950fc53f07e31a0e886d095486f9aa1826311dc1bc7025fed1aa2b900e8fe93.

**Independent review boundary:** ChatGPT independently fetched all five published REVIEW_31 packet files and cross-checked the report against the preflight, link, sign and inspect outputs. The binary eboot.bin and intermediate eboot.elf were not included in the published REVIEW_31 packet, so their SHA-256 values are consistent report/log claims but were not independently recomputed from the binary bytes during this documentation review. The tool's inspect output does independently support the recorded signed/plaintext container and valid-integrity result as reported in the packet.

**FACT — reported scope compliance:** no prospero-lld relink/recompile, host execution, PS5 connection/transfer/install/launch, env.txt edit, PPSA99575 touch, .pkg/.fpkg creation or Git commit/push was reported. No console runtime result is claimed.

### 41.7 Current disposition and next gate

**PASS — offline fSELF preparation/signing only.** REVIEW_31 establishes that the existing REVIEW_28 diagnostic ELF was converted to a PS5-format ELF and signed into an fSELF according to the published tool output and inspection record.

It does NOT establish that the title installs, launches, loads the model, emits the new diagnostic event, meets the <15-second combined latency gate, or preserves sequence invariants at runtime. The REVIEW_30 archive build-time source-attestation limitation remains open.

The next PS5-side step is a separate owner-authorization gate for transfer, installation and one controlled diagnostic run using only WP0 test title PPSA99576. Production title PPSA99575 remains prohibited. Keep the existing context/output/M4 tuple and runtime correctness gates unchanged; do not tune n_ubatch, relax latency, alter environment settings or begin matrix expansion as part of the first diagnostic run without separate review and approval. Preserve the established raw fSELF verification nuance for any later console read-back: the default ftpsrv SELF-aware RETR path can unwrap SELF, so a normal FTP download is not sufficient evidence of raw on-console fSELF byte identity.

The full configuration matrix, repeated lifecycle tests, total GPU allocation stability, APR hardware activity, 16K output stress and production Stateful integration remain open or unauthorized.


## 42. WP0 Phase 3.6A — REVIEW_32–REVIEW_34 installation, runtime diagnostics and configuration ownership (2026-12-31)

See [the detailed REVIEW_32–REVIEW_34 checkpoint](audits/WP0_PHASE3_6A_REVIEW32_34_PS5_RUNTIME_AND_CONFIG_OWNERSHIP_CHECKPOINT.md). This section supersedes the REVIEW_31-only disposition in §41.7.

The owner/Gemini reports record a read-only PPSA99576 deployment preflight (REVIEW_32), fresh isolated test-title installation/registration (REVIEW_33), and a successful env.txt update/read-back using a fresh run ID and two previously unused log destinations (REVIEW_34). The diagnostic title was then launched once and completed its one-shot transaction. ChatGPT independently parsed the uploaded WP0 JSONL/raw log captures; the supplied app.log was identified by the owner as belonging to official title PPSA99575 and is excluded from WP0 argument provenance.

The WP0 transaction generated all 8,192 requested output tokens and passed seq0 tensor/fingerprint/Kpool invariance, seq1 empty-state and cleanup verification. The 4,096-token M4 case failed the strict combined latency gate: two different uploaded captures under the same run ID report 24.2975 seconds and 23.7632 seconds. Both report effective n_ubatch=64. The current uploaded evidence does not demonstrate an ubatch-128 run. The low-diversity synthetic M4 corpus (96 unique token IDs) limits workload representativeness. Direct Memory samples remained above the 0.75 GiB threshold, but total GPU allocation stability and actual MoE allocation remain unverified.

The owner approved the design direction to have WP0 read an explicit allowlist of shared model-runtime settings from app-args.txt, while keeping WP0 test selectors, run ID and log destinations in env.txt. This is architecture approval only; the exact allowlist, precedence and error behavior remain to be source-reviewed. The next gate is a Gemini read-only audit of /home/josh/src/PS5LM-wp0-r26-diag, including exact source identity and the argument path through context creation. The original /home/josh/src/PS5LM-wp0 worktree remains protected. No source mutation, build, install or additional launch is authorized by this checkpoint.


## 43. WP0 Phase 3.6A — REVIEW_35 configuration ownership audit (2026-12-31)

See [the detailed REVIEW_35 audit checkpoint](audits/WP0_PHASE3_6A_REVIEW35_CONFIG_OWNERSHIP_AUDIT.md) and [the published REVIEW_35 packet](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_35). Gemini's read-only audit confirms that the exact diagnostic harness SHA matches REVIEW_27, the protected original worktree remains unchanged, and the WP0 harness never reads `app-args.txt`. Its defaults (`n_batch=256`, `n_ubatch=64`) remain active when PPSA99576 starts without harness CLI arguments; `env.txt` supplies WP0 selectors/run/log controls but not batch/ubatch.

The owner-approved shared-config direction remains in force. However, the REVIEW_35 proposed parser must not be implemented as written: it rejects known options present in the owner's actual `app-args.txt`, including `-m`, `-fit`, `-lm`, `-c`, `-np`, `-ctxcp`, `-cram`, `-ctkd`, `-ctvd`, `--host`, `--port`, `--backend-sampling` and `--metrics`. REVIEW_36 is therefore limited to a design-only refinement: inventory the complete actual file, classify imported / WP0-owned-shadow / known non-applicable / unknown options, define precedence and telemetry, and revise the unapplied diff/tests. No source edit, host test execution, build, PS5 action or new launch is authorized by this checkpoint.


## 44. WP0 Phase 3.6A — REVIEW_36–REVIEW_38 shared configuration implementation and host checkpoint (2026-12-31)

This section supersedes §43's REVIEW_36 design-only next gate. See the [detailed REVIEW_36–REVIEW_38 implementation checkpoint](audits/WP0_PHASE3_6A_REVIEW36_38_SHARED_CONFIG_IMPLEMENTATION_CHECKPOINT.md) and the published [REVIEW_38_IMPL](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_38_IMPL), [REVIEW_38_IMPL_FOLLOWUP](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_38_IMPL_FOLLOWUP), [REVIEW_38_CHECKPOINT](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_38_CHECKPOINT) and [REVIEW_38_TEST_CONTRACT_FIX](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_38_TEST_CONTRACT_FIX) evidence packets.

### 44.1 Implementation outcome

Following the user-authorized bounded implementation scope, the ISO diagnostic worktree now contains:
- a shared parser/loader in wp0_shared_config.hpp, including bounded same-buffer parsing/hash provenance, exact 1 MiB boundary handling and deterministic read-error coverage;
- a single production merge_cli_args helper used by the harness wrapper and called directly by host tests;
- main-path configuration prepass, shared config load, CLI merge and final validation;
- distinct parse_validation and effective_config_validation telemetry, with the latter set only after live llama context read-back.

The C++ shared-config suite reports 95 checks, including the owner's actual app-args.txt fixture, CRLF handling, aliases/duplicates/conflicts, model-path pinning, MoE option conflicts, actual CLI merge, size-boundary and read-error cases.

### 44.2 Host test results and remaining failures

- Safety-only CTest with WP0_SAFETY_TEST_ONLY=ON: **3/3 passed**. The three targets are harness safety, selector (136 checks), and shared-config (95 checks).
- Complete Python host suite: **50/52 passed**, exit code 1.
- The source-contract test affected by moving the parser into wp0_shared_config.hpp was correctly changed to inspect both wp0_harness.cpp and the shared header.
- Two failures remain in the separate, unchanged test_wp0_env_oneshot.py: one expects the old one-argument load_env_file expression, and one expects an older require_exclusive_logs expression. These are open source-contract mismatches; inspect the actual source semantics before changing code or expectations. Do not weaken either test or insert dummy strings.

The test-contract correction is semantically one assertion expanded to two lines. The prior file was CRLF and the result is LF, which makes the raw diff look much larger than the semantic edit. The reported whitespace checks pass; retain LF.

**Test boundary:** CTest used WP0_SAFETY_TEST_ONLY=ON. It did not compile the actual production wp0_harness.cpp translation unit against llama.cpp. No production harness compile/link or PS5 build is claimed.

### 44.3 Source identity and preservation limits

The latest ISO preservation packet reports root HEAD 03eaf691c1012f8d4d99e8107eeef0db5ae8151e, llama.cpp HEAD d2bceda3de6d61429b885f4f012bc983c6dcfd50, and the existing llama.cpp dirty diff SHA-256 ffede2f549a290ed005625efffca153415be86a070c366f5452f917cb6b4c05f unchanged. It also reports the protected ORIG harness and CMake hashes unchanged. The detailed file hashes and evidence limitations are recorded in the linked audit.

These are owner/Gemini-reported local worktree preservation facts; ChatGPT independently inspected published source/test copies and selected hashes but did not directly inspect the WSL worktrees. No ISO commit/push, PS5 build, SDK mutation, patch replay, signing, packaging, transfer, installation, launch or console environment edit was reported for the implementation packets.

### 44.4 Runtime interpretation

The prior M4=4,096 PS5 run remains a latency failure: combined clone + M4 prefill + first token was 23.7632–24.2975 seconds at effective n_ubatch=64. The shared-config host tests prove parser/helper behavior, not PS5 consumption of app-args.txt. Effective PS5 n_ubatch=128 has not been demonstrated. Retain the strict <15-second gate and all seq0/seq1, Kpool and memory-safety checks. The configuration matrix, lifecycle cycles, 16K output stress, representative RP workload, total GPU allocation stability and APR hardware activity remain open or unverified. Production Stateful integration remains unauthorized.

### 44.5 Previous gate — read-only ISO build preflight (superseded by §45)

**Historical note:** The steps below record the gate as it stood when §44 was written. Section §45 records the subsequent owner authorization and is the current gate.

1. Inspect build-wp0-ps5.sh, WP0 CMake files, root/fleet/probe patch-stack manifests/helpers, current ISO llama.cpp status/diff and build-output/cleanup behavior. Produce a command-by-command write map.
2. In particular, determine whether the build script applies/replays root, fleet and canonical wp0-probe-hooks patches, and whether doing so would mutate the existing dirty llama.cpp tree. Do not execute the script or any patch-application, replay, reset, submodule or cleanup command during this preflight.
3. Identify a minimal safe production-harness compile/link procedure against the prepared ISO state. If that cannot be done without source/patch mutation, stop and report the separate decision required.
4. Only after the read-only preflight is reviewed should a separate explicit authorization be requested for compile/link only. That scope must be ISO-only with a fresh output directory; no patch replay/edit, SDK mutation, signing, package creation, transfer, installation, launch, console configuration edit or PPSA99575 access.
5. After any separately approved compile/link, audit full configure/compile/link logs, warnings, linker inputs, output hashes and before/after preservation. The two Python contract mismatches can be audited separately and must not be bundled into the build preflight.

Preserve the protected original worktree, production title PPSA99575, isolated test title PPSA99576, the pinned llama.cpp HEAD/dirty diff, seq0 tensor/fingerprint/Kpool invariance, seq1 cleanup, the 0.75 GiB Direct Memory reserve, allocation/device-loss checks, the strict <15-second combined latency target, and unique run IDs/unused log paths for any later runtime capture.

**Current next gate: READ-ONLY ISO build-script and patch-stack preflight only.** No PS5 compile/link, patch replay, signing, packaging, transfer, installation, launch, environment edit or production Stateful integration is authorized by this checkpoint.

## 45. WP0 Phase 3.6A — REVIEW_42 link manifest audit and compile/link authorization (2027-01-01)

This section supersedes the **authorization state** in §44.5. The REVIEW_36–REVIEW_38 implementation and host checkpoint remain unchanged. The owner has now explicitly authorized the isolated compile/link operation after the REVIEW_42 manifest audit and the mandatory archive-discovery correction.

The published [REVIEW_42 link manifest](https://github.com/LittleFoxStudios/GPT/blob/main/SCRATCH/TEST_REVIEW/REVIEW_42/REVIEW_42_LINK_MANIFEST.txt) was fetched directly from GitHub (blob `1f020ebb9e9d0272ce4c627a1a6d93350d0fa087`). The independent structural audit found 83 unique `DEF_SYMBOLS`, 83 matching version-map entries, zero missing/extra/duplicate entries, 17 wrap arguments, 32 SDK shared libraries, a complete final linker command and the requested ELF output argument. This validates manifest consistency only, not compilation or link compatibility.

### 45.1 Mandatory execution-time correction

Before the link stage, export `LC_ALL=C`; discover only regular `*.a` files with `/usr/bin/find "$OUT/cmake/llama" -type f -name '*.a' -print0`; sort NUL-delimited paths with `/usr/bin/sort -z` into `$OUT/logs/llama-archives.list0`; load with `mapfile -d ''`; and abort if the list is empty. This makes archive ordering deterministic and keeps the list inside the approved output directory.

### 45.2 Authorization and endpoint

**OWNER AUTHORIZATION RECEIVED — 2027-01-01.** The only authorized endpoint is:

```text
/home/josh/src/PS5LM-wp0-r26-diag/build/review38-shared-cfg-link-only/artifacts/llvm-pie.elf
```

The executor must recheck that the output directory is absent immediately before starting; if it exists, abort rather than reuse or clean it. Use the ISO diagnostic worktree only and keep all generated files, temporary files and logs under the fresh output directory.

Do not run the all-in-one `build-wp0-ps5.sh`, patch helpers/replay, reset/clean commands or `radv-link.sh`. Do not modify source, submodule state, the SDK checkout or the existing RADV map. Any SDK heap preparation in the recipe must occur only in an extracted/generated copy under the approved output directory.

No signing, PS5-native linking, SELF/fSELF conversion, packaging, staging, transfer, console configuration change, installation or launch is authorized. Production title `PPSA99575` remains off-limits. Stop immediately after the specified ELF is written.

### 45.3 Authorization-stage status — superseded by §46

**Historical status at the time of the authorization checkpoint: compile/link was authorized but not yet evidenced.** Section §46 records the subsequent REVIEW_43 report. The ChatGPT GitHub connection cannot execute commands in the owner's WSL worktree, so no local build command was run in this session. This is an execution-capability boundary, not a build pass or build failure. A WSL-capable local executor must perform the approved operation and return complete logs, exit codes, tool versions, linker inputs, ELF size/hash, and before/after worktree, submodule, SDK and RADV-map identities for independent review.

A successful link would not prove PS5 runtime consumption of `app-args.txt`, effective `n_ubatch=128`, the strict latency target, the configuration/lifecycle matrix, total GPU allocation stability, APR hardware activity or production Stateful integration. Those gates remain open, as do the two Python host-suite source-contract mismatches recorded in §44.2.

See [the REVIEW_42 authorization checkpoint](audits/WP0_PHASE3_6A_REVIEW42_LINK_MANIFEST_AND_COMPILE_LINK_AUTHORIZATION.md).


## 46. WP0 Phase 3.6A — REVIEW_43 read-only post-build evidence checkpoint (2027-01-01)

The owner supplied Gemini's REVIEW_43 read-only post-build report (run timestamp 2027-01-01T02:54:13Z; reported audit exit 0). It reports that the authorized Stage B–G isolated compile/link completed and stopped after producing the unsigned `llvm-pie.elf`.

### 46.1 Reported compile/link result

Reported ELF:
- Path: `/home/josh/src/PS5LM-wp0-r26-diag/build/review38-shared-cfg-link-only/artifacts/llvm-pie.elf`
- Size: 145,036,400 bytes.
- SHA-256: `d6113bc22a6face68ee74b2c829fa29cc6bdb26879f565013d27a7ddcd46dcdb`.
- Format: ELF64 little-endian x86-64 PIE (`DYN`), dynamically linked, not stripped; 5 program headers and 34 section headers.
- Sole reported artifact under `$OUT/artifacts/`; no signed/SELF artifact.

Stages B–G are all reported exit 0. Stage C reports 183 compiler warning lines, Stage D reports five; Stages B, E, F and G report zero warning/error lines. Stage G reports zero linker errors, warnings or unresolved-symbol lines.

### 46.2 Actual-link argument and archive results — reported local audit

Gemini reports 179 arguments passed to `prospero-lld` (excluding the executable path), with category counts adding to 179. The reported list contains 83 `DEF_SYMBOLS`, 17 `WRAP_ARGS`, six llama/ggml archives, six object files, two version scripts, three generated stubs, the RADV whole-archive section, five SDK runtime archives and 32 SDK shared libraries. Gemini reports exact ordered comparisons to its local REVIEW_42 manifest and the authorized ELF output path.

The guarded NUL-delimited archive list is reported to contain six regular, non-symlink `.a` files in C-locale order. Gemini reports that Stage G read it with `mapfile -d ''`, checked the count was six and logged `LLAMA_ARCHIVES_COUNT=6`. The report supplies SHA-256 values for all six archives and the archive-list file.

ChatGPT independently re-fetched the published REVIEW_42 manifest and rechecked its 83 unique symbol definitions and 83 matching version-map entries, 17 wraps, 32 SDK shared libraries and final ELF path. However, the actual Stage G linker-argument file and local manifest bytes were not attached; direct independent comparison of the actual 179 arguments with the GitHub-published manifest remains pending.

### 46.3 Warnings requiring follow-up

The 183 Stage C warnings are reported as 180 SDK C `_Generic` qualified-association diagnostics and three ggml missing-field-initializer diagnostics. Stage D's five warnings include four deprecated llama.cpp API notices and one `-Wformat` mismatch: an `unsigned long long` argument is passed for `%lu` in `wp0_harness.cpp` (reported value line 1051, format line 1076).

Do not dismiss the format warning solely because both integer types are 64-bit on LP64: the variadic format type does not match. Review and correct it in a separately authorized source change before later runtime validation. Do not modify the completed ELF or bundle speculative changes into this evidence checkpoint.

### 46.4 Preservation and evidence limits

Gemini reports the ISO HEAD/status, harness and shared-config source hashes, CMake and Python test hashes, llama.cpp HEAD/dirty-diff hash/seven untracked files, 64-entry patch-stamp hash, SDK_FORK HEAD/status, SDK revision marker and existing RADV map hash all match its Stage A baseline. The generated SDK heap archive reportedly matches its prior audited SHA-256; the generated RADV version map reportedly matches the existing map byte-for-byte. The output directory inventory supports containment under `$OUT`, but no kernel-level write trace was taken.

The SDK checkout is not a Git repository in this environment; only its revision marker is reported, so full SDK checkout cleanliness is not established. REVIEW_43 intentionally did not re-read ORIG post-build, relying on the Stage G report for its pre/post identity. The official title `PPSA99575` was not accessed. No console state was inspected.

### 46.5 Disposition and next gate

**PARTIAL PASS — OWNER/GEMINI-REPORTED ISOLATED COMPILE/LINK SUCCESS.** The reported Stage G exit is 0 and the expected unsigned ELF was produced with the reported matching hash. This is not yet an independent ChatGPT raw-artifact audit: the ELF and actual log bytes have not been supplied in this conversation. See [the REVIEW_43 post-build checkpoint](audits/WP0_PHASE3_6A_REVIEW43_OWNER_REPORTED_POST_BUILD_AUDIT.md).

The next evidence step is to supply the ELF and Stage B–G logs, actual linker arguments, archive list and `why-extract.txt` as attachments or in a REVIEW_43 packet, so hashes and arguments can be independently recomputed. The format warning must be reviewed separately before future runtime validation. Signing, packaging, staging, transfer, installation, launch and production Stateful integration remain unauthorized.



## 47. WP0 Phase 3.6A — REVIEW_43 ChatGPT GitHub log audit (2027-01-01)

ChatGPT fetched all nine REVIEW_43 files from [the published logs directory](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_43/ATTACHMENTS/logs) and independently recomputed their SHA-256 values. All nine match the values in the Gemini summary.

ChatGPT also fetched the published REVIEW_42 manifest from GitHub, confirmed its 83 unique symbol names and exact 83-entry version map, and reconstructed the complete expected linker argument vector with path expansion. The actual `stage_g_linker_args.txt` has 179 arguments and matches all 179 expected arguments in exact order, with zero mismatches. The NUL-delimited archive list contains six ordered paths matching the archive arguments. Stage E reports 83 unique map entries and the generated map hash matches the existing RADV map hash.

The Stage C log contains 183 warnings (180 `-Wunreachable-code-generic-assoc`, three `-Wmissing-field-initializers`) and no errors. Stage D contains four deprecated API warnings and one genuine `%lu` versus `unsigned long long` format-type mismatch. Correct the latter in a separately authorized source change before relying on the affected Direct Memory telemetry in later runtime validation; do not modify the completed ELF.

**Disposition: PASS for the logged isolated compile/link operation.** Stage G records `STAGE_G_EXIT=0`, the approved ELF path, size 145,036,400 bytes and digest `d6113bc22a6face68ee74b2c829fa29cc6bdb26879f565013d27a7ddcd46dcdb`. The ELF bytes were not uploaded, so ChatGPT has not recomputed the digest from the artifact; it is a value recorded in the independently hash-verified Stage G log.

**Scope clarification:** the Stage G post-link integrity log records `ORIG_HEAD` and reads the ORIG harness and CMake hashes. This was a read-only ORIG access, despite the stricter handoff instruction not to access ORIG. The recorded values match the known baseline; no modification is shown. Do not describe the compile procedure as having made no ORIG access. The REVIEW_43 audit script itself did not re-read ORIG. No console operation appears in the logs; non-access to `PPSA99575` remains owner/Gemini-reported.

The output inventory supports build outputs under `$OUT`, but there is no kernel-level write trace. The SDK checkout lacks Git metadata, so full file-by-file cleanliness is unverified. See [the detailed ChatGPT GitHub log audit](audits/WP0_PHASE3_6A_REVIEW43_CHATGPT_GITHUB_LOG_AUDIT.md).

**Next gate:** separately review and obtain authorization for the format-string correction before further runtime validation. No signing, SELF/fSELF conversion, packaging, staging, transfer, installation, launch or production Stateful integration is authorized.


## 48. WP0 Phase 3.6A — next gate: read-only format-warning source audit (2027-01-01)

Following §47, the next engineering action is a **read-only inspection** of the format diagnostic confirmed in the published REVIEW_43 Stage D log. The harness passes an `unsigned long long` expression (reported line 1051) to a `%lu` conversion (reported line 1076). Equal 64-bit widths on LP64 do not make the variadic types compatible; the warning must not be dismissed as harmless. It may affect the Direct Memory telemetry output.

### 48.1 Authorized status

**PROPOSED — READ-ONLY AUDIT ONLY.** No source correction, test mutation, test execution, rebuild or new link is authorized by this checkpoint. First verify the exact ISO harness SHA-256 against REVIEW_43 (`2a7ed27139209799e487cc09a876c6db41bc5960fa995bacdce17860615d84ed`); if it differs, stop and reconcile the source identity.

Inspect the complete format call, expression types, typedefs/ABI, event field semantics, sentinel handling and consumers. Recommend the smallest type-correct portable fix (considering the actual project conventions and target compiler) and provide a proposed diff only. Preserve the field name, units, value semantics, sentinel-to-zero behavior and event ordering.

See [the REVIEW_44 proposed read-only format-warning audit](audits/WP0_PHASE3_6A_REVIEW44_FORMAT_WARNING_READ_ONLY_NEXT_GATE.md).

### 48.2 Subsequent gates — not authorized yet

After reviewing the read-only findings, request separate owner approval before any ISO source edit, targeted test change/execution or fresh compile/link. If approved, use a new unique output directory; preserve the completed REVIEW_43 ELF and logs unchanged. Do not patch in place, reuse the previous output directory, replay patches or mutate the SDK checkout.

Signing, SELF/fSELF conversion, packaging, staging, transfer, installation and launch remain separate future approval gates.

### 48.3 Parallel items — keep independent

The two Python host-suite failures (50/52) remain likely stale source-contract assertions in the existing `test_wp0_env_oneshot.py`; they are not failures of the new shared-config CTest (3/3). Inspect their actual semantics separately and do not bundle them into the format-warning work.

After a corrected binary is built and separately approved for deployment/runtime, the remaining WP0 hardware acceptance gates still include config-file consumption and effective `n_ubatch=128`, the strict under-15-second combined latency target, sequence/Kpool/memory safety, the remaining configuration/lifecycle matrix, 16K output stress, representative RP workload, total GPU allocation stability and APR hardware activity. No threshold relaxation is allowed.

**Current next action: read-only REVIEW_44 format-warning source audit.** The REVIEW_43 ELF remains an immutable, unsigned compile/link artifact.

## 49. WP0 Phase 3.6A — REVIEW_45 deployment, effective config and first M4=4K hardware result (2027-01-01)

The owner published the REVIEW_45 evidence packet at [LittleFoxStudios/GPT/SCRATCH/TEST_REVIEW/REVIEW_45](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_45). ChatGPT retrieved and parsed the preflight, conversion/signing/SELF-inspection records, supplementary-asset verification, app-args/env snapshots, ShadowMount+ log, raw runtime log and JSONL. This is a log/content audit; it does not claim fresh SHA-256 recomputation of every REVIEW_45 file or direct PS5 access by ChatGPT.

### 49.1 Deployment and provenance

The published preflight records expected ISO root HEAD 03eaf691c1012f8d4d99e8107eeef0db5ae8151e, harness SHA-256 2a7ed27139209799e487cc09a876c6db41bc5960fa995bacdce17860615d84ed, REVIEW_43 ELF size 145036400 and SHA-256 d6113bc22a6face68ee74b2c829fa29cc6bdb26879f565013d27a7ddcd46dcdb. The signing tool SHA-256 is reported as cee4d715507ccc892b6db41692d923b42f23848ec76a259401c2fab04d4a82e4.

The tool output reports converted eboot.elf: 67,116,792 bytes, SHA-256 108e1bae10323cfcfe1070b074e4220214710ef3c5d7d8e3878808f4bd593cc3; signed eboot.bin: 66,538,575 bytes, SHA-256 30be5a9d439ed0eccb894d78fd93adce387a972fc67e5a9b2dd8dda3f121e8af. SELF inspection reports signed/plaintext, 12 segments and integrity valid. All four listed supplementary files report PASS against expected hashes; param.json identifies PPSA99576.

The ShadowMount+ log records removal of the prior PPSA99576 source, installation of the new title (Installed NEW!), launch mount/sandbox preparation and process start as PPSA99576 PID 101. It later records process exit and runtime-layer release. These records establish the reported deployment/launch path for the test title; they do not imply access to PPSA99575.

### 49.2 Shared configuration — PASS

The captured app-args.txt is 369 bytes and contains -b 256 / -ub 128. Runtime JSONL shared_config reports source /data/PS5LM/app-args.txt, size 369, SHA-256 1e7c0aafb7d48ea071b6b3dc264d41ec13a6c0d6bb7101385b443cee6b220b6e; requested n_batch=256 / n_ubatch=128; both imported; no rejected options or CLI overrides; parse validation PASS.

The subsequent effective_config event reports live n_batch=256, n_ubatch=128, context 65,536, unified KV, Flash Attention, q8_0 K/V, MoE streaming enabled, configured MoE cache budget 5,905,580,032 bytes (5,632 MiB), and effective_config_validation PASS. This is the first direct evidence that the shared file reaches the live llama context. moe_actual_alloc_bytes remains UNVERIFIED; the reported cache budget is configuration, not a measured physical allocation.

### 49.3 Bounded transaction result

Run ID: phase36a-r45-20270101T033015Z. Tuple: context 65,536; output 8,192; M4 4,096; one transaction. The M4 fixture hash matches REVIEW_24: D249A286FAF31576637FC0F0E140BF50C91B1F05A75FE6EC4CA422BD94E221FB; 96 unique tokens; diversity 0.0234.

| Metric | REVIEW_45 |
|---|---:|
| Clone | 13,860 µs |
| M4 prefill | 21,294,183 µs |
| First token | 365,197 µs |
| Combined | 21.6732 s |
| Cleanup | 17,158 µs |
| Generated tokens | 8,192 / 8,192 |
| DM minimum-largest-free sample | 4,330,618,880 bytes |

The strict combined latency requirement remains <15.0 s. REVIEW_45 therefore FAILS latency by 6.6732 s. M4 prefill is the dominant measured term. Do not lower M4 length, output, context or the latency threshold to turn this into a pass.

Transaction correctness fields report clone equivalence, seq0 tensor/fingerprint/Kpool matches, seq1 refreshed/empty, cleanup verified and zero allocation-failure flags as true. The transaction reports no context unusable condition. total_gpu_alloc_stability remains UNVERIFIED. JSONL memory records are point-in-time samples, not an intra-call peak; Direct Memory acceptance remains qualified by the known %lu / unsigned long long source warning. The 0.75 GiB reserve threshold is unchanged.

### 49.4 APR and file-read evidence

The raw runtime log says PS5 APR is unavailable for the 22,822,007,232-byte model file at /data/PS5LM/models/Qwen4-35B-A3B-RP-Uncensored.i1-IQ2_XS.gguf and falls back to pread (reported rc=0xffffffff, id=0xffffffff, apr_sz=0). The end-of-run MoE log reports 77,126.19 MiB read from file across 18,188 calls / 257,475 ranges in 41,600 ms (1,853.99 MiB/s). This is a run-level aggregate, not an M4-only read-time measurement. APR failure cause, initialization prerequisites and path requirements remain unknown pending REVIEW_46 source inspection.

### 49.5 REVIEW_24 vs REVIEW_45 comparison and caveats

Both runs use the same 4,096-token M4 fixture hash and the same 65,536 / 8,192 tuple. REVIEW_24 effective ubatch was 64; REVIEW_45 effective ubatch was 128.

- M4 prefill: 23.763772 s to 21.294183 s (about 10.4% lower; about 11.6% higher token throughput).
- Combined: 23.8232 s to 21.6732 s (about 9.0% lower).
- The latency gate still fails in both runs.

The sampled in-M4 MoE profile lines are not equivalent windows and must not be treated as integrated M4 totals:
- REVIEW_24 at elapsed_us=673176952: 33,600 copies; 8.2 ms/copy; 6.7 ms waiting for expert IDs; 1.51 ms read; 6.3 ms between copies; 3.8 fills/copy.
- REVIEW_45 at elapsed_us=645485929: 16,800 copies; 14.2 ms/copy; 12.2 ms waiting for expert IDs; 2.07 ms read; 7.6 ms between copies; 5.0 fills/copy.

These one-line samples do not show router-ID wait or file-read time dropping at ubatch 128; in the displayed sample they are higher. Because cumulative copy counts and sampling windows differ, this alone does not prove ubatch 128 worsened the aggregate. REVIEW_45 has two JSONL during_m4_prefill memory snapshots at 637190442 and 647626084 µs, then after_m4_prefill at 657192514 µs. Its JSONL has no event named m4_diag_timing; its raw .log contains no M4/prefill/clone/timing lines. REVIEW_24 similarly exposes point snapshots and terminal tx timing, not a per-substage timer stream. Do not invent missing stage boundaries.

### 49.6 Disposition

PASS: Fresh test-title signing/inspection and reported PPSA99576 install/launch; shared app-args provenance and live effective n_ubatch=128; one transaction's sequence/Kpool preservation and seq1 cleanup.

FAIL: Strict combined latency target for M4=4,096 (21.6732 s).

UNVERIFIED / OPEN: APR availability root cause; actual MoE cache allocation; total GPU allocation stability; full memory-safety acceptance; complete 56-test/configuration/lifecycle/stress matrix; representative RP corpus; Direct Memory aggregate trust pending format-warning correction.

See the [REVIEW_45 evidence packet](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_45).


## 50. WP0 Phase 3.6A — REVIEW_46 next gate: read-only M4, APR and MoE tuning/source audit (2027-01-01)

PROPOSED — READ-ONLY SOURCE AND LOG AUDIT. This is the next task. It supersedes REVIEW_44 as the immediate priority; REVIEW_44 is still not completed. No source change, test change/execution, configuration edit, rebuild, hardware rerun, signing, deployment or console action is authorized.

### 50.1 Exact sources and immutable evidence

Use the exact local ISO diagnostic worktree /home/josh/src/PS5LM-wp0-r26-diag and the REVIEW_45 packet. Before analysis, record ISO root HEAD/status and exact third_party/llama.cpp HEAD/status, actual dirty llama.cpp diff hash, relevant source-file SHA-256 values, compiled harness source SHA-256 and REVIEW_43 ELF identity. The REVIEW_45 preflight reported root HEAD 03eaf691c1012f8d4d99e8107eeef0db5ae8151e; llama.cpp HEAD d2bceda3de6d61429b885f4f012bc983c6dcfd50; submodule working tree modified; harness directory untracked. If material source identity differs, document it and stop analysis of that changed source until provenance is reconciled. Do not inspect or modify ORIG.

### 50.2 APR failure — exact call path, not guesses

Trace the exact PS5 APR unavailable log site and its caller/callee chain in the local ISO llama.cpp overlay. Explain:
- What rc=0xffffffff, id=0xffffffff, apr_sz=0 mean according to the actual API types/implementation.
- Which APR initialization, file registration, path or storage-location conditions are required on PS5.
- Whether /data/PS5LM/models/... is an eligible path and what path the runtime actually passes to APR.
- Whether failure is due to unsupported location/registration, initialization order, permissions, file sizing/representation, unavailable API/runtime capability or another demonstrated cause.
- Which source and logs prove the conclusion; distinguish FACT from inference.

Do not propose copying the 22.8 GB model to another path, changing mounts, registering APR assets, or changing initialization as an action. Identify candidate prerequisites only. No PS5 filesystem or config mutations.

### 50.3 Zero-rebuild tuning hypothesis: ubatch 256 + MoE cache 7680 MiB

The owner proposes evaluating -b 256 -ub 256 and --moe-cache-mib 7680 using existing shared configuration, without C++ changes. Audit this as a feasibility question only.

Inspect the exact local:
- llama_moe_cache::max_batch declaration and all uses.
- Complete check_stream() function, token/slot-capacity guards.
- llama context n_batch / n_ubatch validation and any MoE-specific ubatch clamping.
- Cache-budget parsing, bytes/MiB conversion, allocation/eviction policy and actual-allocation telemetry.
- Transient scratch/graph allocations that may grow at ubatch 256.
- Shared app-args allowlist/precedence and whether ubatch 256 plus 7680 MiB would be accepted and read back without a C++ change.

Important source discrepancy: public pinned upstream commit d2bceda3de6d61429b885f4f012bc983c6dcfd50 has static constexpr int64_t max_batch = 32 in src/llama-moe-cache.cpp (line 369 in that upstream snapshot), with check_stream() rejecting zero, over-max_batch or slot-capacity-exceeding token batches (around line 698). This does not establish the value in the dirty ISO overlay actually used for REVIEW_43. The previously discussed 512 may be a local overlay value; verify exact local source and diff before using it.

Current REVIEW_45 facts: effective n_batch=256 / n_ubatch=128; configured cache budget 5,632 MiB; moe_actual_alloc_bytes=UNVERIFIED; point-sampled minimum largest-free Direct Memory block 4,330,618,880 bytes (~4.03 GiB); memory sampling is not an intra-call peak; total GPU allocation stability UNVERIFIED.

Arithmetic-only scenario: 7,680 MiB minus 5,632 MiB is +2,048 MiB (=2 GiB). Subtracting 2 GiB from the observed ~4.03 GiB sample gives ~2.03 GiB, above the 0.75 GiB reserve floor. This is not a fit/safety proof: configured budget is not actual allocation, the current sample is point-in-time/largest-contiguous-free, ubatch 256 can increase transient scratch/graph demand, and no concurrent peak/allocation-stability measurement exists. Provide a defensible bound or classify fit as UNVERIFIED. Do not call it cleanly fitting unless actual source math and evidence support that conclusion.

### 50.4 REVIEW_45 / REVIEW_24 profile and timer reconstruction

Use the exact JSONL and raw logs in the published REVIEW_45 and REVIEW_24 packets. Re-extract every MoE profile record around seq0 prefill, clone, M4 prefill, first decode and generation, with elapsed_us, cumulative copy count, in-copy time, expert-ID wait, between-copy time, file-read time, uploads and fills/copy. Extract exact JSONL memory phase timestamps. Locate source timer start/stop boundaries and determine what m4_prefill_us includes/excludes. Check whether distinct m4_diag_timing or an equivalent exists in source/raw log.

REVIEW_45 JSONL currently shows point-in-time M4 memory events plus aggregate tx.m4_prefill_us; the raw log has no M4/prefill/clone/timing lines. Do not sum overlapping/cumulative profile averages as if they were elapsed M4 time. Do not attribute the full-run 77,126.19 MiB / 41.6 s file-read summary to M4. Distinguish sample averages from cumulative totals and M4-only counters. Reconcile why the sampled REVIEW_45 line (12.2 ms expert-ID wait / 2.07 ms read per copy) is higher than the REVIEW_24 sampled line (6.7 ms / 1.51 ms) despite the lower total M4 prefill. Determine what can and cannot be inferred.

### 50.5 Deliverable and stop condition

Return a read-only report with source identities/hashes; APR call path, API semantics and proven path prerequisites; exact dirty-overlay max_batch/check_stream logic; cache-budget allocation behavior; a GO / NO-GO / UNVERIFIED assessment of ubatch 256 + 7680 MiB with assumptions and memory calculations; REVIEW_24/REVIEW_45 timing/profile comparison and timer boundaries; FACT / INFERENCE / UNVERIFIED findings; one recommended next experiment; and confirmation no files/config/tests/build/SDK/console/Git refs were modified.

Stop after the report. Any app-args change or PS5 rerun—including testing ubatch 256/cache 7680—requires separate explicit owner approval. Any source edits, instrumentation, build or deployment each require separate authorization. Preserve REVIEW_43 and REVIEW_45 artifacts unchanged.

Objective: understand APR root cause, identify the true M4 bottleneck, and rigorously assess the proposed config-only tuning before authorizing another hardware run.


## 51. WP0 Phase 3.6A — REVIEW_46 Gemini read-only audit (owner-supplied findings, 2027-01-01)

The owner supplied Gemini's REVIEW_46 report. The report states that no source/config/test/build/console/Git mutation occurred. ChatGPT records these as **owner/Gemini-reported** findings; it has not directly inspected the local WSL worktree or independently recomputed the local hashes.

### 51.1 Source identity and dirty overlay

Gemini reports ISO root HEAD `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`, branch `wp0/sequence-clone-harness`, with the llama.cpp submodule modified and `ps5/wp0_harness/` untracked. Reported llama.cpp HEAD is `d2bceda3de6d61429b885f4f012bc983c6dcfd50`; dirty diff SHA-256 is `ffede2f549a290ed005625efffca153415be86a070c366f5452f917cb6b4c05f`. The harness hash matches the REVIEW_43/45 preflight value. Gemini supplied hashes for the relevant harness/shared-config/context/MoE/mmap/hparams/model files; see the full report.

The protected ORIG worktree was not inspected according to the owner-supplied report. This was not independently observable by ChatGPT.

### 51.2 APR resolver

Gemini reports the local dirty overlay calls `sceKernelAprResolveFilepathsToIds(&p, 1, &id, &bad)` with the normalized model path and no separate file-registration call immediately before resolution. The guard requires `rc == 0`, a non-invalid ID, and successful file-size equality. With REVIEW_45 values `rc=0xffffffff` and `id=0xffffffff`, `sceKernelAprGetFileSize` is short-circuited; `apr_sz=0` is not evidence that the file-size API itself returned zero. With no resolved files, the model loader does not allocate the APR command/bounce pools and uses the pread path. The build-time Ampr stub returns -1 as a link-time placeholder; whether runtime import resolution selects the intended system implementation is an implementation detail in the local report, not independently re-proven here.

**Additional independent context found by ChatGPT:** open issue [cobanov/PS5LM #164](https://github.com/cobanov/PS5LM/issues/164), created 2026-12-12, reports hardware testing that loose `/data` files fail APR resolution (reported errno 25), while PPR-packaged and installed files under `/app0` or `/user/app/...` resolve. The issue reports 2/2 packaged model files resolving and a measured 5.1x prefill improvement on its own Qwen4 test setup. This strongly supports the hypothesis that REVIEW_45's loose `/data/PS5LM/models/...` path is ineligible for APR. It is separate hardware evidence on a different setup/model/package and does not prove the user's console result or guarantee the same performance gain. Firmware/package constraints in that issue should not be assumed applicable without checking our console firmware and packaging process.

**Disposition:** APR path restriction is the leading explanation, not yet confirmed on our PS5 by a PPR-packaged model. Do not move/copy files or alter package layout without separate deployment authorization.

### 51.3 Dirty-overlay batch limit and config parser

Gemini reports local dirty-overlay `llama_moe_cache::max_batch=512` in `src/llama-moe-cache.h:42`, distinct from public pinned upstream HEAD's value 32. Local `check_stream()` rejects ubatch above the cap or a requested slot count exceeding allocated group slots. Context code clamps ubatch to min(n_batch, requested n_ubatch), then to max_batch, and invokes `check_stream()`.

For Qwen4EXP, Gemini reports the requested slot count is capped by the expert dimension at the same value for ubatch 128 and 256. This supports source-level acceptance of ubatch 256 when n_batch is 256, subject to the actual cache slot capacity already satisfying the guard. The shared-config parser reportedly accepts non-zero uint32 batch/ubatch values and checked uint64 MiB cache budgets. Therefore the proposed settings are **config-accepted without C++ edits**, not yet proven safe or performance-positive on hardware.

### 51.4 Memory/tuning assessment

Gemini's arithmetic scenario:
- REVIEW_45 configured MoE cache budget: 5,632 MiB.
- Proposed budget: 7,680 MiB (additional 2,048 MiB / 2 GiB).
- REVIEW_45 point-sampled largest-free Direct Memory block: 4,330,618,880 bytes (~4.03 GiB).
- Estimated additional ubatch-256 compute/graph scratch over ubatch 128: approximately 128–145 MiB.
- Nominal remainder after subtracting both: approximately 1.89 GiB, above the 0.75 GiB reserve floor by approximately 1.14 GiB.

This is only a rough bound. It does not establish actual allocation, contiguous allocation success, intra-call peak, fragmentation or total GPU allocation stability. REVIEW_45 JSONL explicitly marks `moe_actual_alloc_bytes` and `total_gpu_alloc_stability` UNVERIFIED and memory sample semantics as point-in-time. The raw runtime log also states `Vulkan0 MoE cache size = 5631.38 MiB for 8910.00 MiB of host experts`; REVIEW_46 should reconcile whether this is actual reserved/allocated cache capacity, configured/usable capacity or another accounting quantity. Do not use the nominal subtraction as a PASS.

**Assessment:** combined ubatch=256 / cache=7,680 MiB remains UNVERIFIED. Do not change both values in one experiment.

### 51.5 Timing/profile analysis

REVIEW_46 reports:
- `m4_prefill_us` decreased from 23.763772 s at ubatch 64 (REVIEW_24) to 21.294183 s at ubatch 128 (REVIEW_45), approximately 10.4% faster.
- Whole-run pread fell from 116,029.64 MiB in 57,852.63 ms to 77,126.19 MiB in 41,600 ms. This is not M4-only.
- Selected in-M4 profile sample at ubatch 64: 8.2 ms in-copy, 6.7 ms expert-ID wait, 1.51 ms read.
- Selected in-M4 profile sample at ubatch 128: 14.2 ms in-copy, 12.2 ms expert-ID wait, 2.07 ms read.
- Selected sample windows have different cumulative copy counts; per-copy averages cannot be treated as complete M4 totals. The higher per-copy wait at ubatch 128 does not by itself demonstrate worse aggregate waiting when copy frequency is lower.

The M4 aggregate timer surrounds `decode_tokens_for_seq(...)` plus `llama_synchronize(ctx)`. Gemini reports an optional `m4_diag_timing` source event exists behind `WP0_M4_DIAG_TIMING`, but the macro was not enabled in REVIEW_43/45. Activating that substage timer therefore requires a separate instrumented build; it cannot be turned on by the existing runtime args alone.

### 51.6 Warning and remaining qualification

Gemini notes the current source prints one Direct Memory field using `PRIu64`. This observation alone does not close the distinct REVIEW_43 Stage D compiler warning until the precise warning's value expression and format call are mapped to the full call. Keep REVIEW_44 open and do not declare the previously reported `%lu` / `unsigned long long` mismatch fixed without that reconciliation.

**Disposition:** REVIEW_46 source/log audit is recorded as owner/Gemini-reported complete. APR path cause is strongly supported by separate upstream-project hardware evidence; ubatch 256 is source/config-accepted in the reported dirty overlay; memory safety of cache=7,680 remains UNVERIFIED; the <15 s M4 gate remains failed.


## 52. WP0 Phase 3.6A — REVIEW_47 proposed next gate: one-variable ubatch=256 test

**PROPOSED — NOT AUTHORIZED.** The narrowest next hardware experiment is one bounded transaction with:
- context 65,536;
- output 8,192;
- M4 4,096;
- n_batch=256;
- n_ubatch=256;
- MoE cache budget held at 5,632 MiB;
- same model, synthetic fixture, selectors, invariants and <15 s combined gate.

Change only ubatch from REVIEW_45. Do not raise the cache budget to 7,680 MiB in this run. This isolates the ubatch effect and avoids stacking a 2 GiB cache increase. Before the run, separately review the raw log's 5,631.38 MiB MoE cache-size line and establish what it measures. Capture the live effective ubatch, all memory snapshots, allocation/device-loss checks, seq0 tensor/fingerprint/Kpool invariance, seq1 cleanup, M4 timing and profile records.

This requires explicit owner approval for the narrowly scoped app-args update and one PPSA99576 run. No approval is implied by this proposal. Do not edit configuration, run tests, rebuild, sign, deploy or operate the PS5 under this checkpoint.

If the one-variable test still misses the <15 s target, consider a separately gated PPR-packaged model experiment to activate APR, based on the external PS5LM #164 report that loose /data paths do not resolve. That would require a new package/deployment plan and must be measured on this console; do not combine it with the ubatch test.

## 53. WP0 Phase 3.6A — REVIEW_47 scoped hardware result (2027-01-01)

**SCOPED LATENCY PASS — MATRIX INCOMPLETE.** The owner approved one `PPSA99576` hardware transaction with `-b 256`, `-ub 256`, and `--moe-cache-mib 5632`; no 7,680 MiB cache change or C++ rebuild was included. The owner supplied the [REVIEW_47 evidence packet](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_47). ChatGPT fetched the packet contents and reconciled the config copies/diffs, ShadowMount+ lifecycle log, raw runtime log and JSONL.

The app-args before/after copies are both 369 bytes. The only change is `-ub 128` to `-ub 256`; `-b 256` and cache=5,632 MiB are unchanged. The env file's only changes are the fresh RUN_ID and two output paths. The JSONL shared-config event reports the after-config SHA-256 and live requested options, with `parse_validation=PASS`. The effective-config event confirms `n_batch=256`, `n_ubatch=256`, configured cache budget 5,632 MiB and `effective_config_validation=PASS`.

Run ID: `phase36a-r47-20270101T042809Z`. ShadowMount+ records PPSA99576 PID 97 start, error-monitor expiry, process exit and runtime-layer release. The JSONL contains one transaction record: clone 13,511 µs; M4 prefill 14,800,785 µs; first token 46,122 µs; combined 14.8604 s; cleanup 16,378 µs. Component sum is 14.860418 s, 139.582 ms below the unchanged strict 15.000 s gate. The 4,096-token fixture has 96 unique tokens and diversity 0.0234. Seq0 clone/tensor/fingerprint/Kpool checks pass; seq1 refresh/empty and cleanup checks pass; zero allocation-failure flag is true.

This is a **single-run scoped pass**, not full acceptance. Summary still reports `required_tx_count=56`, `completed_ok_tx_count=1`, `required_matrix_complete=false`, no completed 64K/128K cycles, `stress_16k_ok=false`, and `overall_verdict=SCOPED_PASS_MATRIX_INCOMPLETE` with exit code 0.

Keep memory and allocation qualifications open: `moe_actual_alloc_bytes=UNVERIFIED`, `total_gpu_alloc_stability=UNVERIFIED`, and memory snapshots are point-in-time rather than intra-call peak. The 3.9102 GiB sampled minimum is an observation, not proof of the 0.75 GiB intra-call reserve gate. Raw log reports 5,631.38 MiB MoE cache size but that field's allocation semantics are still unresolved. APR still fails to resolve the loose `/data` model file and falls back to pread. Whole-run pread totals are not M4-only. REVIEW_44's exact format warning remains open.

The complete evidence reconciliation, artifact locations, owner-reported SHA-256 values, exact diffs, telemetry and remaining gates are recorded in [REVIEW_47 ChatGPT runtime evidence reconciliation](audits/WP0_PHASE3_6A_REVIEW47_CHATGPT_RUNTIME_EVIDENCE_RECONCILED.md). The earlier [REVIEW_47 proposed gate](audits/WP0_PHASE3_6A_REVIEW47_UBATCH256_CONFIG_ONLY_TEST_GATE.md) is retained as the pre-execution specification. No subsequent hardware run or source/config/build/deployment change is authorized by this checkpoint.


## 54. WP0 Phase 3.6A — APR Turbo / 128K dual-sequence roadmap (2027-01-01)

**ROADMAP ACCEPTED AS CURRENT PLANNING DIRECTION — EXECUTION NOT AUTHORIZED.** The target Qwen4 profile is 128K effective context per sequence, 2 internal sequences (seq0 committed/resident, seq1 temporary), M4 input up to 8K, generated output up to 16K, with APR Turbo positively active. The interpretation of 128K is per sequence, not aggregate; exact `n_ctx` / `n_ctx_seq` allocation semantics must be proven before configuration. One transaction at a time remains mandatory.

The next proposed gate is a read-only APR Turbo source/build provenance audit. External [PR #128](https://github.com/cobanov/PS5LM/pull/128) describes the 0040/0041 MoE APR streaming and prefetch base; [PR #129](https://github.com/cobanov/PS5LM/pull/129) describes the 0042 APR Turbo layer; [issue #164](https://github.com/cobanov/PS5LM/issues/164) reports PPR-packaged-file activation and performance on a different firmware/model setup. These external references do not prove that the REVIEW_43-derived binary contains or activates the same implementation. Gate A must compare exact patch/source/build provenance, linked APR symbols, runtime resolver/DMA path and version-specific configuration knobs.

After Gate A, the proposed sequence is: (B) package/install feasibility design for the exact 22,822,007,232-byte GGUF and firmware 13.60; (C) separately approved one-shot APR activation proof on PPSA99576; (D) matched PREAD-versus-APR Turbo benchmarking on the exact model; (E) 128K/two-sequence profile validation with full sequence, memory, latency and lifecycle gates. The external issue's firmware 13.00 packaging constraints and 5.1x performance result are not acceptance assumptions for our console.

The existing WP0 56-transaction matrix and 16K M4 engineering stress case remain intact. The product target of 8K maximum M4 does not silently remove the existing 16K M4 coverage. Keep the strict <15 s threshold where already defined; define/approve any new threshold for other profile combinations before testing. Actual MoE allocation, total GPU allocation stability, intra-call Direct Memory peak and the 0.75 GiB reserve remain mandatory.

The complete roadmap is [WP0 APR Turbo / 128K dual-sequence Qwen4 roadmap](audits/WP0_PHASE3_6A_APR_TURBO_128K_ROADMAP.md). Future documentation checkpoints must follow [Checkpoint Update Rules](CHECKPOINT_UPDATE_RULES.md). Phase 1 Stateful implementation remains PROPOSED — NOT IMPLEMENTATION APPROVAL. No source changes, build, config edit, package, install, deployment or additional hardware run is authorized by this roadmap.

## 55. WP0 Phase 3.6A — Gate A local audit PARTIAL PASS and 128K PREAD capacity-probe specification (2027-01-01)

**GATE A LOCAL AUDIT: PARTIAL PASS. PROBE: SPECIFICATION ONLY — NOT EXECUTED OR AUTHORIZED FOR EXECUTION BY THIS CHECKPOINT.** The owner supplied Gemini’s read-only audit of /home/josh/src/PS5LM-wp0-r26-diag. ChatGPT reconciled it with the previously reviewed PR #128/#129 implementation, REVIEW_43 build evidence and REVIEW_45/47 runtime fingerprints. ChatGPT did not access WSL, the physical PS5 or raw local artifacts; local hashes, source line numbers and command outputs below remain owner/Gemini-reported unless separately identified as independently checked GitHub facts.

### 55.1 Gate A classification

- **Local 0041/0042 implementation presence: PASS.** The reported source contains the APR engine, resolver, DM pools, range-read APIs, Vulkan graph-prerecord hook, APR Turbo controls, MoE shadow-router hooks and Qwen4 embedding/PLE streaming paths.
- **Selected binary fingerprints: PASS.** REVIEW_45/47 runtime logs show the 0041 resolver failure/fallback path and the 0042-derived shadow-router configuration message. REVIEW_43 build evidence includes the graph-prerecord-related compile warnings. These fingerprints prove selected code paths are represented in the deployed build; they do not prove every listed feature.
- **Complete source-to-binary feature parity: PARTIAL/UNVERIFIED.** The diagnostic llama.cpp overlay is materially customized (owner-reported 83 tracked files changed; diff SHA-256 ffede2f549a290ed005625efffca153415be86a070c366f5452f917cb6b4c05f), and the patch stamp is absent. Feature presence is not exact patch-set parity or proof every source feature was linked into the final executable.
- **Native dependency/link metadata: PASS.** The reported native link command included --stub libSceAmpr.so, and the final eboot.elf declares libSceAmpr.prx and libkernel.prx with Sony dynamic metadata. This is not NID-level verification.
- **NID-level import binding and firmware 13.60 export compatibility: UNKNOWN.** The reported GNU readelf output cannot decode the Sony import structures. The nine expected imports must be inspected with a PS5-aware parser and compared with the exact target firmware/SDK export identities.
- **APR shutdown drain ordering: PASS as a source-order finding.** The reported shutdown path stops the copier and waits for pending prefetch banks before releasing command/sync/prefetch Direct Memory.
- **APR wait recovery: OPEN / FAIL as a safety-feature check.** Wait calls are synchronous under a mutex and no timeout, cancellation or watchdog is implemented. Shutdown ordering does not establish liveness if a wait never completes.
- **APR active in REVIEW_47: NO.** The resolver returned rc=0xffffffff / invalid ID and the engine fell back to PREAD before file-size checks and APR pool allocation.
- **PPR path constraint: CONFIRMED for the current harness.** The reported kPinnedModelPath is pinned to /data/PS5LM/models/...; a different /app0 path is rejected unless a separately approved source change is made. This is not proof that a PPR package can install or APR can resolve on this firmware.

### 55.2 Owner-reported local identities and artifacts

| Item | Reported identity |
|---|---|
| ISO root | HEAD 03eaf691c1012f8d4d99e8107eeef0db5ae8151e; branch wp0/sequence-clone-harness |
| llama.cpp | HEAD d2bceda3de6d61429b885f4f012bc983c6dcfd50; tracked diff SHA-256 ffede2f549a290ed005625efffca153415be86a070c366f5452f917cb6b4c05f |
| REVIEW_43 llvm-pie.elf | 145,036,400 bytes; SHA-256 d6113bc22a6face68ee74b2c829fa29cc6bdb26879f565013d27a7ddcd46dcdb |
| REVIEW_45 eboot.elf | 67,116,792 bytes; SHA-256 108e1bae10323cfcfe1070b074e4220214710ef3c5d7d8e3878808f4bd593cc3 |
| REVIEW_45 eboot.bin | 66,538,575 bytes; SHA-256 30be5a9d439ed0eccb894d78fd93adce387a972fc67e5a9b2dd8dda3f121e8af |

Important source hashes reported by Gemini: llama-model.cpp be9f38d8f12f871160ca0d64b22cecb9251fb8b7b0a80d2307637b93f9074db2; llama-moe-cache.cpp 36ff69c430a834aad310e472f2863512531a85fc5ee0d7931d195ab8ff5e0ee9; llama-context.cpp 096be6884ff18c78d9dc61c4a0ca52336e6ad92abca49bb408e83623e95cfc7a; ggml-backend-impl.h dfbd9e4c30d74d25b2211f1ff26aadd2907d3d2326626076b07323216006687e; ggml-backend.cpp d5f5a5e2eea6a2acf99001d9c29b01858e56864bd0eb74e6d40940dd7aed26e1; ggml-vulkan.cpp 3fefa4ef7ffbd23a73483d5febcc7fdfc270c5c18d34b117ca757335299015a1; qwen4exp.cpp 04e0102868197b3b7adc4cf62992b667e20d9051d2db0ba1242c486b265ec3f7. These are owner/Gemini-reported, not locally rehashed by ChatGPT.

### 55.3 Controlled 128K × 16K × 8K M4 PREAD probe — pre-execution specification

**Purpose:** Test the intended 128K per-sequence context configuration, 16,384-token output envelope and 16,384-token M4 stress input using the existing PREAD path. This is one bounded capacity probe, not the complete 56-transaction WP0 matrix and not an APR benchmark.

**Target identity and immutable inputs:**
- Title: PPSA99576 only.
- Exact REVIEW_47 eboot.bin SHA-256: 30be5a9d439ed0eccb894d78fd93adce387a972fc67e5a9b2dd8dda3f121e8af. Verify this exact hash on the device before any later approved run; no rebuild, re-sign, repack or binary replacement.
- Leave /data/PS5LM/app-args.txt byte-for-byte unchanged. The relevant reviewed settings remain -b 256, -ub 256 and --moe-cache-mib 5632; preserve every other existing argument as-is and record the full file SHA-256 before and after.
- Keep the model at its current /data/PS5LM/models/... path. Do not edit kPinnedModelPath or move/package the model for this probe.
- PREAD only: do not set APR/Turbo activation variables or modify any APR-related source/config. Preserve all other existing env.txt keys unless listed below.

**Only planned file mutation for a later, separately approved run:** /data/PS5LM/env.txt. Planned selector/log changes:

~~~~text
PS5LM_WP0_CTX_TIER=131072
PS5LM_WP0_OUTPUT_TIER=16384
PS5LM_WP0_M4_LEN=16384
PS5LM_WP0_RUN_ID=<fresh unique ID, selected after checking existing runs>
PS5LM_WP0_LOG=/data/PS5LM/<fresh-unused-run-name>.log
PS5LM_WP0_JSONL=/data/PS5LM/<fresh-unused-run-name>.jsonl
~~~~

Do not invent the RUN_ID or filenames in advance. On the console, first inventory existing run IDs and target paths; prove the chosen ID and both output paths are unused. Preserve PS5LM_WP0_SINGLE_TX=1 and all current non-selector environment values. The before/after env diff must show only the three selectors, fresh RUN_ID and two output destinations changed. No change is made now by this checkpoint.

**Pre-run read-only gates (mandatory before seeking execution approval):**
1. Trace wp0_harness.cpp control flow for output_tier=16384 and the 131072/8192 selector combination. Confirm it is accepted and that the run requests/records the full output count.
2. Locate every strict <15,000 ms latency comparison, every early return/exit/abort path and the order of generation, output completion, seq0 verification, seq1 cleanup and latency-verdict evaluation. Prove whether a slow M4 can still complete the full 16,384-token generation and all invariants. Do not assume the latency verdict is evaluated after the transaction. If it aborts early, this specification must be revised before the test can serve both purposes.
3. Verify the harness has no timer/error-monitor path that terminates the transaction or app before output completion when the latency threshold is crossed.
4. Verify how output length is measured: configured ceiling versus actual generated_token_count. Define capacity success as actual completion at the requested 16,384 tokens with a completion event, not merely setting the limit. If natural EOS can stop early, report that as incomplete output stress rather than 16K success.
5. Read the exact effective-config fields for context and sequences. Expected readback is n_ctx=131072, n_ctx_seq/effective per-sequence capacity at least 131072, n_seq_max=2 and unified KV=true. Preserve one transaction at a time. Since KV is unified/shared, n_ctx_seq is a per-sequence capacity ceiling, not proof two independent 128K allocations can coexist; record simultaneous live occupancy, shared prefix, seq0 and seq1 occupancy/copy semantics.
6. Inspect current telemetry coverage. Determine whether memory metrics are continuous/peak-tracked or only point-sampled at phase boundaries. If only point samples exist, the run can provide sampled observations but cannot prove the 0.75 GiB intra-call Direct Memory reserve. Do not label point-sampled free bytes as peak headroom.

**Expected timing classification:** The owner estimates M4=8192 may take about 29–30 seconds based on REVIEW_47's 4K-M4 run. This is an OWNER ESTIMATE, not a prediction or acceptance value; doubling M4 does not guarantee linear scaling. The existing strict <15 s gate should be recorded as its own metric/verdict. A latency failure does not by itself negate functional capacity, but it must not be relabeled a latency pass. Most importantly, the test may serve as a full-output capacity probe only if pre-run source tracing proves the harness continues after the latency threshold is exceeded.

**Telemetry and acceptance axes:**
- Configuration: actual binary hash, model identity/size/hash if already available, env and app-args SHA-256, effective n_ctx/n_ctx_seq/n_seq_max/kv_unified, n_batch/n_ubatch and cache budget.
- Generation: actual input/prefill token count, M4 token count exactly 8192, actual generated token count up to/at 16384, first-token time, M4 prefill time, total combined time, completion marker and return/exit code.
- PREAD proof: resolver/fallback log, PREAD call/byte counters nonzero, and no successful APR file resolution or APR DMA submissions. A zero resolved-file count means APR is inactive; do not describe the run as APR.
- Memory: capture every existing Direct Memory free/largest-block observation with phase/timestamp, Vulkan free/total, CPU free and allocator counters. Report observed minimum separately from an actual measured intra-call peak. Record actual MoE/Kpool allocation only if the runtime exposes a real allocation counter; 5,632 MiB configured budget is not an allocation measurement.
- Sequence safety: seq0 committed-state hash/fingerprint/tensor/Kpool observations before and after; seq1 identity, clone/refresh/temporary append, empty/reset and cleanup; no seq0 mutation; no seq1 residual state or allocation leak.
- Runtime safety: zero allocation failures, device loss, graph errors and invalid effective config; successful generation completion and successful cleanup/shutdown.
- Classification: separate latency gate, functional output completion, context/sequence capacity, memory reserve, Kpool invariance, cleanup and telemetry completeness. Overall result must remain scoped and matrix-incomplete.

**Stop / fail conditions:** wrong binary hash; any app-args change; model identity mismatch; selector parse/readback mismatch; duplicate RUN_ID or output path; unexpected env change; unexpected APR activation; context allocation failure; allocation/device-loss/graph error; seq0 fingerprint/Kpool invariant failure; seq1 not cleared; output ends before the required token count; or inability to prove the harness will continue after latency-gate failure. A measured Direct Memory reserve breach below 0.75 GiB is a safety failure. If telemetry is only point sampled, classify peak reserve UNVERIFIED, not PASS.

**Post-run evidence package (only after a later explicit run approval):**
- Exact eboot.bin hash; app-args before/after hashes and byte comparison; env before/after hashes and exact diff.
- Fresh RUN_ID; raw .log and .jsonl; title/process/ShadowMount+ lifecycle evidence; actual process exit code and start/finish markers.
- Full JSONL summary, per-transaction record, generation token count/completion, latency components, context/sequence effective config, PREAD/APR counters, all available memory telemetry and seq0/seq1 invariant records.
- Recompute artifact hashes; preserve raw evidence unchanged; no retries or extra cycles under the single-run authorization.

**Execution status:** NOT RUN. The env file has not been changed. app-args and the REVIEW_47 binary have not been modified. This document is not approval to edit env.txt or launch PPSA99576.

### 55.4 Gate B — read-only PPR packaging and firmware 13.60 feasibility

**Status: READ-ONLY RESEARCH / FEASIBILITY ONLY. No package build, signing, install, transfer, launch or console mutation.**

**External APR/PPR design reference:** PR #128 (merged as cc114dfad4bb31ce7b8f8cc5f7e5ef856b558bbb) adds 0040/0041 APR streaming/prefetch and tools/pprpack; its pprpack README describes staging the PPR eboot plus title assets and model files, then mounting model data under /app0. Its build script has a distinct eboot-ppr.bin output. PR #129 (merged as 4b9821be298791e3f1aa73cccc2f6e62080f0fef) adds 0042 Turbo. These are upstream design references, not proof of local availability or FW13.60 compatibility.

**External issue #164 is not our firmware test.** The report describes firmware 13.00 / kstuff-ng 1.04, a different Qwen4 quantization/model package and an installed PPR path. It says /data did not resolve, PPR-installed /app0 paths did, and APR resolved 2/2 files in that setup. It reports downloadDataSize >=256 MiB and LibUltraPkg v3.0.0 behavior on firmware 13.00. Do not carry those values or success claims forward to firmware 13.60 without version-specific evidence.

**Public firmware 13.60 information is mixed and concerns different package/mount paths.** PS5Upload's current FAQ says fake PS5 packages can install/play on 11.61–13.60 with the latest kstuff supporting fake packages; Ferry's current firmware table separately lists PS5 fPKG as unconfirmed/unsupported on 13.00–13.60. Other community documentation treats PFS images and AMPR asset packs as separate experimental formats. These sources do not establish that the upstream pprpack PPR workflow, its eboot-ppr.bin, and the model-as-PPR-content path work on this specific 13.60 console. Do not equate PS5 fPKG, PPR PKG, PFS/FFPFS/FFPFSC images or AMPR Emu asset packs.

**Read-only Gate B checks:**
1. Confirm the exact console firmware/build, loaded kstuff version/variant, ShadowMount+ version and supported install/mount route from existing state/logs. Do not load/update payloads as part of this research.
2. Inspect the exact upstream pprpack version/source and local equivalent. The upstream Python packer imports pkgfmt and documents a donor .pkg with the same ContentID/passcode for static key material. Identify the actual donor source, license/authority, tool versions, environment paths and whether the local toolchain can satisfy those inputs without running the packer.
3. Confirm whether the current REVIEW_47 title tree contains the correct PPR-specific executable (eboot-ppr.bin) or only the standard fSELF eboot.bin. No assumption that the existing signed REVIEW_47 eboot.bin can be substituted.
4. Inventory title metadata, ContentID, passcode/key dependencies, PlayGo/download metadata, package format, file ordering, alignment, model path and exact expected PPR mount point. Treat downloadDataSize >=256 MiB as a FW13.00 issue report until verified for FW13.60.
5. Confirm storage headroom on PC and console for the 22,822,007,232-byte GGUF, package/staging copy, PlayGo/install staging, installed title image and rollback copy. Estimate from actual free-space outputs; do not infer from nominal disk size.
6. Define a complete package manifest before approval: eboot/metadata/assets/model filename and byte size, SHA-256 per file, package hash, title ID PPSA99576, and expected installed path. Read-back hash the installed model before any APR activation proof.
7. Confirm installation is actually complete using filesystem/readback evidence, not the installer task's dispatch/completion message. Keep PPSA99575 unused; only PPSA99576 may bind the server port during any future separately approved run.
8. Review failure handling, package removal/rollback, storage cleanup and recovery of the existing PREAD title. No cleanup or mutation is authorized during this research.
9. Compare the local PS5 SDK and native toolchain with the exact eboot-ppr.bin generation/signing requirements. Keep PR128's LibUltraPkg v3.0.0 and its PPR generator distinct until source/build provenance proves they are the same or compatible tools.

**Gate B exit:** a version-specific, owner-reviewed package/install feasibility report for firmware 13.60, exact PPR file layout, donor/tool dependencies, title metadata, storage plan and rollback. This does not authorize packaging or installation.

### 55.5 Offline Sony NID verification plan

Use the plain REVIEW_45 eboot.elf first (SHA-256 108e1bae10323cfcfe1070b074e4220214710ef3c5d7d8e3878808f4bd593cc3); do not rely on GNU readelf's empty dynsym/relocation view for Sony-specific imports.

1. Install Ghidra 12.0+ and the GhidraProspero extension in an offline analysis environment. Its PS5 loader supports Prospero ELF/SELF ABI v2/v3, groups imports by library using DT_SCE_IMPORT_LIB_1, and has a NID Resolver that names imports from its nid_db.xml.
2. Import eboot.elf using the Prospero ELF loader. Confirm the executable is parsed as PS5 Prospero ELF and inspect dynamic/import metadata, not only strings or NEEDED dependencies.
3. Enumerate the expected nine APR imports and retain raw values: five sceAmpr* symbols from libSceAmpr.prx and four sceKernelApr* symbols from libkernel.prx. Capture library/module identifiers, raw NID, resolved function name (if database-known), import stub/PLT address and relocation/call references.
4. If a NID is unresolved in nid_db.xml, retain its raw NID and library/module identifiers. Do not invent a name from nearby strings. Check whether the analyzer supports the exact tag and import format emitted by this ps5-native-tool version.
5. Compare every raw NID against authoritative exports from the matching PS5 SDK and, where possible, firmware 13.60's actual libSceAmpr.prx/libkernel export tables. A NID database label only proves a database match, not firmware availability or runtime binding.
6. Inspect the caller stubs/PLT and library import record to verify the call sites target import entries rather than a local -1 stub body. The `--stub` argument and NEEDED entry alone do not establish this.
7. Save the Ghidra project/script output, plugin version and hash, eboot.elf SHA-256, import table export (CSV/JSON), unresolved NIDs and SDK/firmware comparison source hashes. No executable or binary is modified.

**NID exit criteria:** all nine NIDs are decoded or transparently left raw; all nine map to the expected Sony library; each is present in the matching SDK/firmware export set; no call site resolves to a local failure stub. Until then, NID binding and runtime compatibility remain UNKNOWN.

### 55.6 Next gates and authorization

- **Gate A read-only local audit:** completed PARTIAL PASS; NID-level import verification and wait-recovery design remain open.
- **128K PREAD capacity probe:** proposed and specified only. First complete the static harness control-flow / memory telemetry preflight. The actual one-run config edit and PS5 launch require separate explicit owner approval.
- **Gate B PPR / firmware 13.60 research:** read-only GO; no packer execution, build, signing, package creation, install or transfer.
- **APR activation / Gate C:** NO-GO until NID/export compatibility and a safe wait/recovery design are established, and until a separate package/install/run approval is granted.
- **Protected:** PPSA99575 and /home/josh/src/PS5LM-wp0 remain untouched.

**Actions taken for this checkpoint:** GitHub documentation only. No local WSL files were accessed or changed by ChatGPT; no source/config file, build, binary, package, console or PS5 title was changed; no tests or hardware run were performed.
## 56. WP0 Phase 3.6A — amend 128K PREAD capacity probe to 16K M4 stress (2027-01-01)

**SPECIFICATION AMENDED — NOT EXECUTED; NO ENV CHANGE OR PS5 RUN AUTHORIZED.** The owner changed the proposed M4 input from 8,192 to 16,384 tokens. The probe tuple is now context 131,072 / generated-output ceiling 16,384 / M4 input 16,384, using the immutable REVIEW_47 PREAD binary and unchanged app-args (`-b 256`, `-ub 256`, `--moe-cache-mib 5632`).

This deliberately exercises the existing 16K M4 engineering-stress point in the WP0 matrix. It does **not** change the separate product-profile M4 maximum of 8,192 tokens recorded in the APR Turbo roadmap. One transaction is not full matrix completion.

The only proposed runtime file change remains `/data/PS5LM/env.txt`, with `PS5LM_WP0_M4_LEN=16384` plus fresh collision-checked RUN_ID/log/JSONL paths and context/output selectors 131072/16384. No value or path has been selected or applied.

**Next action:** a read-only Gemini preflight of the exact diagnostic harness source. It must trace latency-threshold branches, output completion, early termination/watchdog paths, seq0 checks, seq1 cleanup and shutdown order; determine whether the latency failure can terminate a run before 16K output completion; and classify the memory telemetry as true intra-call peak tracking or point samples. It must also confirm selector acceptance and 128K unified-KV occupancy semantics. If full generation/cleanup cannot finish after the latency threshold is missed, report the combined one-run objective as infeasible and propose a separate design without editing code/config.

The existing REVIEW_47 binary, app-args, env.txt, local source, protected ORIG worktree and both PS5 titles remain unchanged. The read-only audit is authorized as the next investigation; env modification and PS5 launch still require separate approval.
## 57. WP0 Phase 3.6A — 128K / 16K output / 16K M4 read-only preflight complete; separate run-approval review (2027-01-01)

**READ-ONLY PREFLIGHT: OWNER/GEMINI-REPORTED PASS FOR NORMAL-PATH FEASIBILITY. HARDWARE RUN: NOT AUTHORIZED.** The owner supplied the complete Gemini preflight report saved at D:\CODEX\SCRATCH\WP0_128K_16K_M4_PREFLIGHT.txt. ChatGPT did not access the local file or WSL; the following findings are owner/Gemini-reported. The diagnostic root and llama.cpp identities remained unchanged per that report.

### 57.1 Normal-path findings

- The exact 131072 / 16384 / 16384 selectors are accepted by the existing harness; no source edit is needed.
- The latency predicate is clone_us + m4_prefill_us + first_token_us < 15.0s. It is a clone + M4 prefill + first-token metric, not full 16K generation duration.
- The predicate is evaluated after generation, seq1 removal/cleanup verification, seq0 post-cleanup SHA/fingerprint/Kpool checks and telemetry capture. A latency failure sets latency_ge_15s and overall exit code 1; it does not abort the normal path.
- suppress_eog=true remaps EOG/EOS tokens in the generation loop, allowing the requested 16,384-token stress generation. JSONL must show req_toks=16384 and gen_toks=16384, with no generation/device-loss failure reason.
- Unified KV sets n_ctx_seq=n_ctx; two sequence identities share backing cells. The harness calculates prefix=98,240, M4=16,384 and generated output=16,384 for 131,008 unique cells, leaving 64 tokens of nominal capacity margin. This is shared-prefix occupancy, not two independent 128K allocations.
- The ordinary latency-failure path completes seq1 cleanup and seq0 checks before setting the latency failure result.

### 57.2 Limits and failure-path qualifications

- Direct Memory observations are discrete point samples, including phase-boundary snapshots and periodic decode samples. dm_min_including_prefill_bytes is the lowest sampled largest-free-block value, not a continuous hardware high-water measurement. This binary cannot prove the 0.75 GiB reserve continuously.
- moe_actual_alloc_bytes and total_gpu_alloc_stability are hardcoded UNVERIFIED; the configured 5,632 MiB cache budget is not actual allocation proof.
- The harness source contains no watchdog/deadline of its own. External PS5 OS / ShadowMount+ termination behavior remains UNKNOWN.
- Device-loss paths deliberately skip normal seq1 cleanup; std::bad_alloc uses finalize_no_cleanup_static. These are failed/aborted cases, not successful lifecycle validation. The clean normal path and latency-failure path are not evidence that cleanup is guaranteed after every fatal error.
- The 64-token nominal KV margin is narrow. Actual run telemetry must confirm requested M4/output counts and must not silently consume extra tokens outside the stated accounting.

### 57.3 Run-approval position

**GO TO SEPARATE RUN-APPROVAL REVIEW — NOT RUN APPROVAL.** The proposed one-run experiment is source-level feasible on the existing REVIEW_47 binary. It can separately report selector/context acceptance, full forced 16K output generation, 16K M4 stress behavior, normal-path seq0/seq1 checks and sampled memory. It cannot prove continuous 0.75 GiB Direct Memory reserve, actual MoE allocation, total GPU allocation stability or absence of an external watchdog.

Any separate owner authorization must explicitly classify this as a bounded diagnostic stress run whose memory-reserve result remains UNVERIFIED. If continuous reserve proof is a mandatory precondition for even attempting the stress run, STOP and do not launch with this binary. A point-sample above 0.75 GiB is not enough to close that gate.

The 15-second metric must be reported precisely as clone + M4 prefill + first token; its exit code 1 does not mean generation was interrupted. The 16K output is forced by EOG suppression and is a token-throughput/capacity stress, not a natural-EOS quality test.

### 57.4 Preservation and next action

The owner/Gemini report says the diagnostic root remains at 03eaf691c1012f8d4d99e8107eeef0db5ae8151e, llama.cpp at d2bceda3de6d61429b885f4f012bc983c6dcfd50, REVIEW_47 eboot hash matches exactly, and no source/config files were modified or built/launched. The spec document's absence from this worktree is expected for the separate documentation branch; it is not a source-worktree defect.

Next: prepare the separate run-approval review with the exact one-shot env diff, run-ID/path collision checks, binary/model verification, stop conditions and explicit acceptance of the telemetry limitations. No env.txt or app-args.txt edit, PS5 launch, build, package, installation, APR activation or production-title action is authorized by this checkpoint.

## 58. WP0 Phase 3.6A — 128K / 16K output / 16K M4 PREAD diagnostic result; Gate A/B read-only work approved (2027-01-01)

**RUN COMPLETED — NORMAL-PATH FUNCTIONAL/CAPACITY CHECKS PASS; OVERALL HARNESS FAILS STRICT LATENCY GATE.** The owner published the single authorized run packet at [GPT/SCRATCH/WP0_128K_16K_M4](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/WP0_128K_16K_M4). ChatGPT independently read the JSONL, run log, environment diff, app-args before/after files and ShadowMount+ post-run log from GitHub. Local WSL/device access and the exact deployed binary bytes were not available to ChatGPT.

### 58.1 Run identity and configuration

- RUN_ID: `wp0-128k-16k-m4-20270101T101222Z`.
- Target: PPSA99576 only; ShadowMount+ records PID 94 / app_id 0x00000018; process start 15:50:07 and stop 16:11:11 on 2027-01-01.
- ShadowMount+ record identifies firmware 13.60 and version v1.7beta7.
- Effective config: ctx=131072, per-sequence ctx=131072, n_seq_max=2, unified KV, batch/ubatch=256/256 and configured MoE cache budget 5,632 MiB.
- PREAD fallback is confirmed by the model loader: APR path resolution failed for the loose /data GGUF (rc=0xffffffff; invalid ID) and it fell back to PREAD.
- Published app-args before/after files share the exact same Git blob SHA. Published env diff changes only RUN_ID, LOG, JSONL and the three approved selectors.
- **Owner-reported binary identity:** REVIEW_47 eboot.bin size and SHA-256 match the approved baseline. The binary was not uploaded in this packet; ChatGPT did not independently rehash its bytes.

### 58.2 Dimensioned transaction result

- Requested / generated output: 16,384 / 16,384 tokens; forced with suppress_eog=true. This is a token-count stress result, not natural-EOS or quality validation.
- Unified-KV occupancy: 98,240 shared prefix + 16,384 M4 + 16,384 generated = 131,008 / 131,072 unique cells, leaving 64 nominal positions. This is not two independent 128K allocations.
- Clone equivalence, seq0 tensor/fingerprint/Kpool equality, seq1 refresh, seq1 empty state, cleanup attempted/verified: all true.
- Allocation failure, device loss and graph error: zero.
- M4 fixture diversity is low: 96 unique tokens; diversity 0.0059.

The normal-path functional/capacity/invariance/cleanup dimensions PASS for this transaction. The harness itself reports `ok=false`, `overall_verdict="FAIL"`, `exit_code=1`, `reason="latency_ge_15s"`; the summary reports 0 completed passing transactions out of 56 required. Full WP0 acceptance is not achieved.

### 58.3 Latency and PREAD accounting

- Clone: 26,608 µs (0.0266 s).
- M4 prefill: 82,426,681 µs (82.4267 s).
- First token: 44,033 µs (0.0440 s).
- Combined: 82.4973 s, failing the strict <15.0 s gate by 67.4973 s.
- The latency predicate is evaluated after normal-path generation, seq1 cleanup and seq0 verification; it did not abort this run.
- The log reports 19,072 model-file read calls, 317,649 ranges, 95,275.61 MiB read in 56,283.42 ms. This confirms substantial model-file reads under the PREAD fallback. It does **not** prove that 99.91% of the combined latency or the entire M4 prefill time is PREAD: the upstream MoE cache counters are cumulative rather than demonstrably M4-phase-specific. Gemini must verify the exact local overlay's counter scope and separate phase-specific I/O from prefill compute before making a causal claim.

### 58.4 Memory and outstanding limitations

- Transaction reports 317 discrete DM samples, zero invalid samples, and minimum sampled largest-free-block of 3,110,076,416 B (about 2.8965 GiB).
- This is sampled evidence only; it does not prove the continuous 0.75 GiB Direct Memory reserve.
- Actual MoE allocation and total GPU allocation stability remain UNVERIFIED.
- Unified-KV margin is 64 nominal cells.
- One transaction does not cover the 56-transaction matrix or the repeated lifecycle cycles.

### 58.5 Next authorized work — READ-ONLY

The owner explicitly approved:
1. Gate A offline NID verification using REVIEW_45 eboot.elf (expected SHA-256 108e1bae10323cfcfe1070b074e4220214710ef3c5d7d8e3878808f4bd593cc3), comparison against exact SDK / firmware 13.60 exports, and read-only APR wait-recovery assessment.
2. Gate B read-only PPR packaging / firmware 13.60 feasibility research: local tools/pprpack and SDK/toolchain provenance; eboot-ppr.bin versus eboot.bin; donor .pkg / ContentID / passcode and PlayGo/download metadata; actual console storage headroom; install and rollback route; and a proposal-only /app0 model-path allowlist diff.

The detailed Gemini handoff is [WP0 Phase 3.6A post-run result and Gate A/B read-only handoff](audits/WP0_PHASE3_6A_128K_16K_M4_POSTRUN_AND_GATE_B_NID_READONLY_HANDOFF.md).

**No further run, source edit, path allowlist change, env/app-args change, build, signing, packer execution, package creation, installation, transfer, deployment, cleanup, console launch or APR activation is authorized.** PPSA99575 and the protected /home/josh/src/PS5LM-wp0 worktree remain untouched.

## 59. WP0 Phase 3.6A — Gate A/B read-only follow-up; NID parser blocked, APR wait and PPR findings recorded (2027-01-01)

**READ-ONLY FOLLOW-UP RECEIVED AND RECONCILED — GATE A NOT CLOSED; GATE B PARTIAL.** The owner supplied the Gemini/WSL audit bundle `GATE_A_EBOOT_IMPORTS.zip` from the designated diagnostic worktree. ChatGPT reopened all four archive members and independently checked their hashes and contents. The local source/ELF/console were not directly accessible to ChatGPT; local line locations and environment observations below remain OWNER-REPORTED from the raw report.

### 59.1 Input identities and evidence limits

- Reported ISO root: `/home/josh/src/PS5LM-wp0-r26-diag`, HEAD `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`, branch `wp0/sequence-clone-harness`.
- Reported llama.cpp submodule HEAD: `d2bceda3de6d61429b885f4f012bc983c6dcfd50`.
- Reported REVIEW_45 `eboot.elf`: 67,116,792 bytes; SHA-256 `108e1bae10323cfcfe1070b074e4220214710ef3c5d7d8e3878808f4bd593cc3`. The ELF itself was not included in the bundle, so ChatGPT did not independently rehash its bytes.
- ChatGPT independently read the raw report, CSV, JSON and shell audit script in the supplied ZIP and recalculated their hashes; exact values and parser analysis are in [the focused Gate A/B follow-up audit](audits/WP0_PHASE3_6A_GATE_A_B_READONLY_FOLLOWUP_AUDIT.md).

### 59.2 PREAD counter correction

The local source report identifies `stats_file` as a `llama-moe-cache.cpp` member at line 481, incremented at 1531–1535, 2210–2214 and 2237–2242, logged at 2319–2321 and copied into result fields at 2356–2359. No per-M4 reset was identified. The 19,072-call / 317,649-range / 95,275.61 MiB / 56,283.42 ms read summary must therefore be treated as a cumulative cache-object accumulator, not an M4-phase-only timer. The M4-prefill timer remains a separately measured 82.4267 s phase; the read accumulator does not apportion that duration into PREAD versus compute or synchronization.

### 59.3 Gate A — ELF import/NID extraction failed; APR wait source audit found open risks

The supplied parser reports `DT_STRTAB=0x4062c60`, `DT_SYMTAB=0x4064348`, `DT_JMPREL=0x4066418` and `DT_RELA=0x40664f0`, all beyond the reported ELF file length of 67,116,792 bytes (end offset `0x4001ef8`). Its `parse_relas` function returns an empty list for offsets outside the file, and its symbol loop uses the same unadjusted addresses. It records a possible `sce_dynlib_off` but does not use it to translate the dynamic addresses. The script searches for `PT_SCE_DYNLIBDATA`; the referenced GhidraProspero loader describes `.sce_dynlib_data` as a `PT_LOAD` segment with no access flags.

The output CSV contains only its header; JSON reports `jmprel_count=0`, `imports=[]` and blank library names. This is **parser failure output**, not proof of zero imports. The bounded WSL search did not find Ghidra/GhidraProspero in the searched paths, but does not prove global absence. GhidraProspero's current README describes Prospero ELF/SELF ABI v2/v3 loading, import grouping via `DT_SCE_IMPORT_LIB_1`, NID database naming via `data/nid_db.xml`, and Ghidra 12.0+ as its requirement.

Ten APR/AMPR prototypes are reported, but `sceAmprCommandBufferGetCurrentOffset` is declaration-only. Nine distinct functions are reported called in source: `sceKernelAprResolveFilepathsToIds`, `sceKernelAprGetFileSize`, `sceKernelAprSubmitCommandBufferAndGetId`, `sceKernelAprWaitCommandBuffer`, `sceAmprCommandBufferConstructor`, `sceAmprAprCommandBufferConstructor`, `sceAmprCommandBufferSetBuffer`, `sceAmprAprCommandBufferReadFile` and `sceAmprCommandBufferReset`. These are source call targets, not decoded ELF imports.

Four wait call sites are reported at `llama-model.cpp` lines 1986, 2022, 2130 and 2370. They are synchronous/unbounded in the inspected source and run while the relevant mutex is held. The first two ignore the return code; the latter two capture/check it. Shutdown drains pending command IDs while holding the mutex before bank state/pool release. No timeout, cancellation, abort or status-query API was found in the inspected source. Exact SDK/FW13.60 API semantics remain UNVERIFIED; a watchdog must not free Direct Memory that may still be referenced by DMA.

**Disposition:** Gate A remains OPEN / NOT CLOSED. Import/NID enumeration and exact SDK/FW13.60 export matching did not complete. APR wait recovery remains an unresolved safety blocker; live APR activation is NO-GO.

### 59.4 Gate B — local packager present; provenance, install and storage gates remain open

The diagnostic worktree report finds `tools/pprpack/` with Makefile, README, native `pprpack.c`, `crypto.c/.h` and Python `pprpack.py`; `scripts/build-app.sh` is also reported present. All six packer-file hashes are recorded in the focused audit. This proves reported local presence only; the files were not compared against the exact upstream PR #128 blobs and no packer was run.

No `eboot-ppr.bin` or donor `.pkg` was found within the reported bounded worktree search. `PS5_PAYLOAD_SDK` and `PKGFMT_DIR` were unset in that WSL shell; Python 3.12.3 was reported. These observations do not prove SDK, pkgfmt, toolchain or donor absence globally. No SDK version/provenance or PPR-specific build/signing path was verified.

The only supplied console storage snapshot is for `/data/homebrew`: total 673,863,368,704 B; free 187,077,165,056 B; available 126,830,182,400 B (about 118.12 GiB). The GGUF is reported as 22,822,007,232 B (about 21.25 GiB). This may be promising for a multi-copy plan but is not a storage PASS: the filesystem backing `/data/PS5LM` and the actual PPR install destination were not measured.

The current model path is pinned in `wp0_shared_config.hpp` to `/data/PS5LM/models/Qwen4-35B-A3B-RP-Uncensored.i1-IQ2_XS.gguf`. Allowing that exact literal plus `/app0/models/Qwen4-35B-A3B-RP-Uncensored.i1-IQ2_XS.gguf` remains PROPOSAL ONLY; no source/config change was made.

**Disposition:** Gate B is PARTIAL. Packer/build-script presence is reported; provenance, SDK/toolchain, PPR-specific eboot, donor ContentID/passcode, PlayGo metadata, exact firmware 13.60 install/rollback route and actual destination-filesystem capacity remain OPEN / UNVERIFIED.

### 59.5 Next read-only gates and restrictions

1. Use Ghidra 12.0+ with GhidraProspero in an already available analysis environment, or correct the parser's ELF address mapping; produce raw NIDs/import libraries and compare against exact matching SDK and firmware 13.60 exports.
2. Resolve APR wait semantics and safe failure ownership before reconsidering live APR. Do not free possibly DMA-owned memory merely because a caller-side watchdog expires.
3. Compare local pprpack files against exact PR #128 source blobs; identify SDK/signing tools from existing records; verify PPR executable, donor metadata and PlayGo/install route without running packagers.
4. Obtain read-only filesystem identity/free/available measurements for `/data/PS5LM` and the actual PPR destination before any storage decision.
5. Keep the exact `/data` + `/app0` two-literal path allowlist proposal-only until final-path model identity/hash validation is traced.

No source/header/build-script edit, path allowlist change, runtime config edit, packer execution, build, signing, package creation, transfer, installation, deployment, mount/service change, console launch/cleanup, additional hardware run or APR activation is authorized. Protect `PPSA99575` and `/home/josh/src/PS5LM-wp0`. Phase 1 Stateful implementation remains PROPOSED — NOT IMPLEMENTATION APPROVAL.



## 60. WP0 Phase 3.6A — REVIEW_53 APR retirement and teardown remediation design review completed (2027-01-01)

**DESIGN REVIEW COMPLETE — DESIGN-READY-WITH-OPEN-API-GATES. GATE A REMAINS OPEN / NO-GO.** REVIEW_53 is a design-only, read-only source audit of APR command ownership, retirement, locking, and model teardown. Its owner/Gemini report records six source-level defects and recommends a graph-scoped operation lease, model-owned fixed-slot command ledger, idempotent retirement, lifecycle/ledger lock separation, arena-level quarantine, and explicit pre-destruction drain status with destructor fallback. These are PROPOSALS; no implementation or testing is approved by this checkpoint.

### 60.1 Package and provenance verification

- The owner reports REVIEW_53 contains nine deliverables plus `SHA256SUMS.txt`, no ZIP, and no source/build/test/Git mutations. It reports the protected root worktree, production title PPSA99575, and PS5 console were not accessed.
- ChatGPT independently retrieved all nine published deliverables from [GPT/SCRATCH/TEST_REVIEW/REVIEW_53](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_53) and recomputed their SHA-256 values. **All 9/9 match** the published manifest. The package file count is 10 including the manifest.
- The diagnostic worktree branch/HEAD, dirty parent/submodule state, and local source file identities below are OWNER-REPORTED in REVIEW_53; ChatGPT did not access the local WSL worktree. Reported parent HEAD: `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`; reported llama.cpp submodule HEAD: `d2bceda3de6d61429b885f4f012bc983c6dcfd50`, detached and locally dirty with 83 changed files plus six untracked files. The report attributes APR changes to local dirty submodule state, not committed upstream source.
- REVIEW_53 reports the `llama-context.cpp` source hash as `096be6884ff18c78d9dc61c4a0ca52336e6ad92abca49bb408e83623e95cfc7a` (225,792 bytes / 6,148 lines). It reports all four local REVIEW_52 references agree. ChatGPT independently checked the four published GitHub REVIEW_52 records and confirmed they all contain this same full 64-character value; local recomputation itself remains OWNER-REPORTED.

### 60.2 Six source-level defects recorded

The REVIEW_53 local source audit reports:
1. Multi-wave resubmission writes later command IDs into stack-local `w_ids[cur_bank]`, leaving persistent `pending_w_ids[0..1]` stale (`llama-model.cpp:2352, 2395, 2399`).
2. `shutdown()` omits outstanding sync-wave IDs before releasing shared `cmd_mem`, `sync_mem`, and `pf_mem` (`:1981–2001`).
3. Four wait callsites can ignore wait errors or permit state clearing/reset/reuse without verified native completion (`:1986, :2022, :2130, :2370`).
4. Prefetch submission treats a nonzero submit return as proof that no command was accepted (`:2087–2095, :2110`), although acceptance semantics are unverified.
5. Command buffers and transfer buffers share three Direct Memory arenas; per-bank quarantine alone is insufficient to justify releasing shared arenas.
6. The engine mutex is held across native waits, copier-pool work and the post-wait backend synchronization callback, creating blocking/lock-order concerns.

These are source-level findings from the REVIEW_53 owner/Gemini audit, not observed physical DMA failures. The prior REVIEW_45 runtime did not exercise active APR; it fell back to PREAD.

### 60.3 Proposed architecture and refinements

- One graph-scoped operation lease acquired before scheduler execution; initially one active graph operation per APR engine.
- A model-owned fixed-slot ledger for every sync and prefetch submission, with command ID, ownership, operation identity, state, wait/submission results, and backing-arena mask.
- Single-owner, idempotent retirement: `SUBMITTED → RETIRING → RETIRED`; normal Split B retirement plus an explicit finalizer on all nonfatal graph exits.
- Shutdown enters `DRAINING`, rejects new admissions, waits for all active operations, and drains all remaining sync and prefetch commands before releasing memory.
- Ambiguous submit or wait outcomes taint and quarantine the relevant shared arenas. Do not reset, reuse, unmap, or free quarantined resources.
- If native semantics are eventually proven, begin with one operation and synchronous single-wave execution. Defer pipelined or concurrent graph operations.
- For the `void llama_model_free()` constraint, REVIEW_53 proposes an explicit pre-destruction status-returning drain API plus an idempotent destructor fallback that quarantines rather than freeing uncertain memory.

**Required design carry-forwards before implementation:** every prefetch/submit path must also take part in lifecycle admission (not just graph scheduler paths); leases must cover backend synchronization and copier/bounce-buffer consumption; preserve wait → callback/synchronization → data consumption order while moving callbacks outside state locks; serialize native waits until API concurrency is documented; prove fixed-ledger capacity and fail closed on exhaustion; provision quarantine storage without allocating on the failure path. A leak-only process registry does not prove safety across OS process termination. Fatal `GGML_ABORT` / `GGML_ASSERT` bypass ordinary C++ unwinding.

### 60.4 External gates and next step

REVIEW_53's NG-1 through NG-8 remain UNVERIFIED: official ABI/NID/export matching; submit error semantics; zero-wait DMA quiescence and cache visibility; nonzero wait semantics; timeout/cancel/abort; concurrent wait and ID lifetime safety; in-flight reset/unmap/destroy; and process-termination drain behavior. These require authoritative Sony SDK documentation or authorized firmware evidence. Do not infer hardware quiescence from source control flow or a caller-side timeout.

**Next gate:** read-only closure of NG-1–NG-8 and resolution of the design carry-forwards above. Gate A remains OPEN / NO-GO; keep `LLAMA_APR_DISABLE=1` / PREAD fallback. Gate B remains PARTIAL and the complete WP0 matrix remains incomplete. No implementation, test, build, package, install, deployment, console activity, extra hardware run or APR activation is authorized. Phase 1 Stateful integration remains PROPOSED — NOT IMPLEMENTATION APPROVAL.

See [the focused REVIEW_53 checkpoint record](audits/WP0_PHASE3_6A_REVIEW53_APR_RETIREMENT_DESIGN_REVIEW.md) and [the published REVIEW_53 evidence package](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_53).

## 61. WP0 Phase 3.6A — REVIEW_55 PPR-first, APR-disabled PREAD preflight approved (2027-01-02)

**APPROVED: READ-ONLY REVIEW_55 PREFLIGHT ONLY.** The accepted route separates PPR/package-path validation from live APR lifecycle remediation. The next review will inspect local donor/modulus feasibility, exact WP0 diagnostic ELF provenance, a matching PPR eboot route, title staging, /app0 model-path validation, and firmware 13.60 install/storage/rollback conditions. No build, signing, packer execution, package creation, installation, transfer, launch, or hardware test is authorized.

### 61.1 Remote GitHub source verification

ChatGPT independently fetched the six files under tools/pprpack/ from LittleFoxStudios/PS5LM at this branch and cobanov/PS5LM main. All six exact Git blob identifiers match:

| File | Git blob SHA-1 |
|---|---|
| Makefile | 52b4cb3d96adf2979a20323fdc2167054a956da5 |
| README.md | 75f9cad34913a5e2006f5c9043c58aefdf8fd0ff |
| crypto.c | c8b12f31691d8e2054607ba2be605e5e4bd5f6f6 |
| crypto.h | ded69360e4a17477d1351576eff969ecf1f0ba14 |
| pprpack.c | cb865a6ed8f3490b07660fa8e0425886b49075f7 |
| pprpack.py | 01d48716071ba131167aeb937d04444cfdf4ab04 |

The tracked scripts/build-app.sh contains distinct commands for the normal eboot and PPR SELF output at lines 329–330. This closes remote source presence/provenance, not the identity or availability of a PPR eboot generated from the exact WP0 diagnostic ELF. Local D:\CODEX source/toolchain/file evidence remains to be inspected by REVIEW_55.

### 61.2 APR-disable source path and runtime proof limits

The tracked 0041 patch checks LLAMA_APR_DISABLE at the start of APR engine init(), emits PS5 APR disabled via LLAMA_APR_DISABLE, and returns before file resolution and Direct Memory allocation. The engine is inactive by default, and 0041/0042 non-APR read routing is guarded by the active state. The tracked 0040 patch defines and updates MoE read-request counters and emits an INFO-level file-read summary.

**Important qualification:** the APR engine object/model teardown still occurs. The intended disabled path prevents outstanding native APR commands from being submitted; it does not bypass ordinary model destruction. A clean disabled-mode exit does not validate active-DMA scheduler-error teardown, fatal abort, or monitor force-kill behavior. Exact WP0 source-to-binary parity and complete submit-path gating must be verified before any Stage 3 launch.

### 61.3 Stage 3 evidence refinements

The future Stage 3 PPR/PREAD smoke test must not rely on zero/uninitialized APR counters. Primary evidence is the explicit disable INFO banner, verified early-return/all-submit-path source-to-binary control flow, absence of resolver/active messages in a complete INFO-level log capture, and a traceable PREAD path. APR counters are supporting evidence only.

Layer A (logical MoE reads) requires confirmation that the exact WP0 source/ELF contains the 0040 instrumentation. The retrieved patch defines misses, read_calls, read_ranges and read_bytes and updates them in the expert-fill path; there is no separate compile-time debug guard visible around those patch additions. Nevertheless, the exact WP0 build and runtime availability remain UNVERIFIED. The test must use a fresh process and newly created MoE cache instance so the in-process expert cache is cold. Do not claim the OS/filesystem page cache is cold. The existing counters are cache-lifetime cumulative, not M4-only.

Layer B (actual POSIX pread execution) requires either a reliable existing syscall trace filtered to the GGUF file descriptor/path, or narrowly scoped instrumentation at the successful POSIX pread call in pread_full(). REVIEW_55 must assess trace feasibility. If no suitable trace exists, the instrumentation requires separate diagnostic source/build approval; it is not authorized by this checkpoint. Throughput similarity and logical read counters are not substitutes.

Before relying on the presence or absence of INFO messages, verify the effective log threshold and complete capture sink from before model initialization through shutdown. Include a graceful process exit and recorded exit result after bounded inference. This verifies ordinary disabled-mode teardown only; it does not close REVIEW_52/53 active-APR hazards.

### 61.4 Five-stage route and authorization

1. **Stage 1 — REVIEW_55:** read-only preflight. APPROVED.
2. **Stage 2 — minimal PPR integration:** exact /data + /app0 allowlist, tests and reproducible WP0 PPR build/staging procedure. PROPOSED; separate implementation approval required.
3. **Stage 3 — PPR package/install/launch with APR disabled:** keep LLAMA_APR_DISABLE=1 and moe_stream enabled; prove /app0 model identity, Layer A logical reads, Layer B actual PREAD, complete INFO capture, bounded inference and graceful exit. PROPOSED; separate build/package/install/launch approval required.
4. **Stage 4 — APR lifecycle remediation:** REVIEW_52/53 defects and Sony NG-1–NG-8. Design candidate only; separate implementation/test approval required.
5. **Stage 5 — APR activation proof:** resolver success, native command submission/completion and actual DMA, then matched PREAD comparison. NOT AUTHORIZED; only after Stage 4 acceptance and API gates close.

### 61.5 Remaining blockers and next gate

Gate A remains OPEN / NO-GO for live APR. Gate B remains PARTIAL despite verified remote PPR source provenance. Exact WP0 PPR eboot, local donor/modulus and packer assumptions, SDK/toolchain, PlayGo metadata, firmware 13.60 installation/rollback, actual destination storage, instrumentation availability, log capture and syscall-trace feasibility remain to be established. The full WP0 matrix remains incomplete; the 82.4973 s result remains a strict-latency FAIL. Phase 1 Stateful implementation remains PROPOSED — NOT IMPLEMENTATION APPROVAL.

See [REVIEW_55 PPR-packaged PREAD preflight](audits/WP0_PHASE3_6A_REVIEW55_PPR_PACKAGED_PREAD_PREFLIGHT.md).

## 62. WP0 Phase 3.6A — correct the primary PPR packaging route using field evidence (2027-01-02)

### 62.1 Route correction and external field evidence

**EXTERNAL REPORT — cobanov/PS5LM issue #164:** [APR DMA in the wild: activation recipe + measured results for 0041/0042](https://github.com/cobanov/PS5LM/issues/164), opened 2026-12-12, reports an end-to-end PPR-packaged title-PKG test on PS5 firmware 13.00 with kstuff-ng 1.04 and a 23,471,081,142-byte Qwen4-35B-A3B UD-IQ2_XXS pair. The author reports that loose `/data` files failed APR filepath resolution and fell back to PREAD, while the PPR-installed model resolved 2/2 files ACTIVE. Reported paired results include prefill 89.2 → 456.5 tok/s (5.1×), cold TTFT 15,685 → 9,843 ms (1.59×), and cold decode 26.8 → 41.0 tok/s (1.53×). These are the author's external results on their specific model, firmware and console; they are not expected WP0 results.

The issue identifies **LibUltraPkg v3.0.0** as the working packaging toolchain and says its packages install and launch cleanly. It reports that the older LibProsperoPkg route failed with `EICV 0x80020060`. The author also offers a Pack.dll build. The user explicitly selects this tested, no-donor-PKG route as our primary packaging direction.

### 62.2 Supplied UltraPack artifacts and evidence limits

- **FACT — GitHub repository metadata:** `LittleFoxStudios/GPT/main/SCRATCH/ULTRAPACK ampr-emu-ng-0.5.2-source.tar.gz` exists, size 693,025 bytes, Git blob SHA-1 `5dce0a66ca317d88c3b4c89bf2f32115163b043b`. The archive contents were not unpacked or inspected in this checkpoint.
- **OWNER-REPORTED:** local source archive path is `D:\\GPT\\GPT\\SCRATCH\\ULTRAPACK ampr-emu-ng-0.5.2-source.tar.gz`.
- **OWNER-REPORTED:** `D:\\GPT\\GPT\\SCRATCH\\TOOLS\\PS5 UltraPack\\PS5 UltraPack.exe` exists locally and is not tracked in Git.
- **UNVERIFIED:** local archive bytes versus the GitHub blob, executable SHA-256/version/signature, dependencies, source-to-binary relationship, and whether this `ampr-emu-ng-0.5.2` package is identical to or wraps the exact LibUltraPkg v3.0.0 / Pack.dll build used in issue #164. Do not infer equivalence from filenames.

### 62.3 Corrected blocker classification

The prior REVIEW_55 scan found no donor PKG or modulus in the bounded Windows trees. That result applies only to the selected native `tools/pprpack` implementation and its assumptions. It does **not** establish that all PPR title-package creation requires a donor PKG or modulus. The native C `pprpack` donor/modulus requirement is therefore removed as a blocker for the selected LibUltraPkg/UltraPack route. The Python `pprpack.py` route's missing `pkgfmt` dependency is likewise specific to that alternate implementation. These routes remain optional fallbacks, not prerequisites for the primary route.

The supplied UltraPack source archive/executable are candidate inputs, not yet a verified implementation of the field-tested LibUltraPkg v3.0.0 route. Route equivalence and package-generation details must be established before any packer is run.

### 62.4 Requirements to qualify the selected route

1. Read-only inspect the source archive and local GUI executable; record archive/executable hashes, version/build identity, dependencies, supported package format, PPR SELF handling, input/output contract and provenance. Compare these with the issue #164 LibUltraPkg v3.0.0 / Pack.dll description. Do not execute the GUI or packer during this review.
2. Establish the exact WP0 diagnostic ELF and its matching PPR SELF `eboot-ppr.bin`. The tracked `scripts/build-app.sh` has a distinct PPR signing output, but no generic or unrelated PPR eboot may substitute for the exact WP0 build.
3. Prepare an exact package input manifest for `PPSA99576`: correct title metadata/ContentID, `sce_sys/`, the model under the intended packaged path, and exact model filename, byte size and SHA-256. Preserve the title-ID boundary; never use `PPSA99575`.
4. Review the issue's reported `downloadDataSize >= 256 MiB` launch requirement as a **firmware 13.00 external observation**. Verify the field's units and actual `PPSA99576` metadata against firmware 13.60 requirements rather than blindly copying the 13.00 value. The earlier owner/Gemini report recorded `downloadDataSize=16384`; ChatGPT has not independently inspected that local file or established its units.
5. Verify firmware 13.60 compatibility of the package tool and install path, required kstuff/ShadowMount behavior, PlayGo staging, destination filesystem capacity, rollback and single-title/port-8081 operational constraints.
6. Treat package installation as asynchronous. The issue says the install task's quick "done" response is dispatch only; verify the final installed image/model by SHA-256 read-back after PlayGo staging/finalization. The report's approximately 5.2-minute staging observation is not a timing guarantee for our console.
7. For a later APR-disabled PREAD smoke test, retain the existing requirements: exact `/app0/models/<pinned filename>` identity, `LLAMA_APR_DISABLE=1`, `moe_stream` retained, all APR submit paths proven unreachable, complete INFO logs, positive MoE logical-read evidence, positive actual PREAD syscall evidence, bounded inference and graceful ordinary exit.

### 62.5 Updated gate sequence and authorization

- **Route selection:** APPROVED — use the issue #164 LibUltraPkg v3.0.0 / Pack.dll PPR title-package workflow as the primary route; investigate the supplied UltraPack source and local GUI as candidate implementation artifacts.
- **Next gate:** PROPOSED — read-only UltraPack/LibUltraPkg equivalence, WP0 input/eboot provenance, package metadata, and firmware 13.60 install/storage/rollback qualification.
- **Minimal WP0 path integration:** PROPOSED; separate source/test approval required.
- **PPR build/sign/package/install/launch on PPSA99576 with APR disabled:** PROPOSED; separate build/sign/package/install/launch approval required.
- **APR lifecycle remediation:** DESIGN CANDIDATE only; separate implementation/test approval required.
- **APR activation and matched benchmark:** NOT AUTHORIZED until lifecycle remediation is accepted and Sony NG-1–NG-8 are closed.

No archive extraction, GUI/packer execution, build, signing, package creation, transfer, install, console action, source/config/test mutation, additional hardware run or APR activation occurred in this checkpoint. REVIEW_53 live-APR NO-GO, the 82.4973 s strict-latency FAIL, incomplete WP0 matrix, memory-evidence qualifications, product M4 cap and protected-title/worktree restrictions are unchanged.

Evidence record: [REVIEW_55 PPR-packaged PREAD preflight — corrected route note](WP0_PHASE3_6A_REVIEW55_PPR_PACKAGED_PREAD_PREFLIGHT.md); [APR DMA field report, issue #164](https://github.com/cobanov/PS5LM/issues/164).
