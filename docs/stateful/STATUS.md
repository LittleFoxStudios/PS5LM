# PS5LM Stateful — Current Status

**Last updated:** 2026-12-28  
**Current phase:** WP0 — isolated RAM-resident sequence-clone feasibility harness  
**Current gate:** Correct the WP0 low-level MoE-stream tensor placement, then prove full model loading  
**Implementation status:** WP0 harness is built and has executed on PS5, but currently exits through its explicit model-load failure path. Production Stateful integration has not started and remains unauthorized.

## 1. Verified Git baseline and scope

| Item | Verified value |
|---|---|
| Repository | LittleFoxStudios/PS5LM |
| Default branch | main |
| Baseline version | 0.13.0 |
| Baseline commit | 828786fc645cec64e3fdb2673b673b740384520a |
| Documentation / design branch | stateful/v0.13.0-restart |
| Local WP0 parent/root HEAD reported by the owner | 03eaf691c1012f8d4d99e8107eeef0db5ae8151e |
| Pinned llama.cpp submodule | d2bceda3de6d61429b885f4f012bc983c6dcfd50 |
| Local WP0 work branch | wp0/sequence-clone-harness (not found as a published GitHub branch at this checkpoint) |

The remote `stateful/v0.13.0-restart` branch was verified to be two commits ahead of local parent/root HEAD `03eaf691...` when this checkpoint was prepared. Those intervening commits are documentation changes. This status update is documentation-only; it does not publish or replace the owner's local WP0 harness or modified llama.cpp submodule.

The local WP0 worktree previously reported:
- Root: modified submodule entry `third_party/llama.cpp` and untracked `ps5/wp0_harness/`.
- The llama.cpp submodule contains numerous intentional source changes and untracked helper files. Preserve them. Do not use blanket staging, `git clean`, reset, submodule reset, or cleanup commands.
- WP0 build artifacts have recorded hashes from the prior checkpoint. Do not overwrite or rebuild them except as part of the explicitly scoped next WP0 build after the targeted correction.

## 2. WP0 mission and boundaries

WP0 is an isolated, throwaway PS5 feasibility harness. Its question is whether the pinned runtime can clone a resident committed sequence into a second internal sequence, append temporary M4 input, generate on that working sequence, remove it, and prove the committed sequence remained unchanged at the specified 64K/128K context tiers and 8K/16K output targets.

WP0 is not the production PS5LM application and is not intended to recreate its graphical UI. It is a headless, auto-running test executable. A blank screen is therefore not, by itself, a startup failure.

WP0 harness/build/runtime work is explicitly authorized by `docs/stateful/DESIGN/WP0_CODEX_EXECUTION_BRIEF.md`. WP1 and all production Stateful integration remain unauthorized. Preserve production title `PPSA99575`; WP0 uses separate title ID `PPSA99576`.

## 3. Completed and verified

- [x] Verify the PS5LM v0.13.0 baseline and create the restart branch.
- [x] Complete the Phase 0.3–0.11 source-level feasibility investigation and consolidated synthesis.
- [x] Prepare the Phase 1.0 implementation specification; production implementation remains gated.
- [x] Prepare the isolated WP0 harness and PS5 build artifacts in the local WP0 worktree.
- [x] Install and launch WP0 title `PPSA99576` on the PS5.
- [x] Verify the process can start: console showed `eboot.bin`, TitleId `PPSA99576`.
- [x] Verify the headless harness reached model identity verification, backend initialization, and the model-load call.
- [x] Capture the first runtime failure in `/data/PS5LM/wp0-events.jsonl` and `/data/PS5LM/wp0-raw.log`.
- [x] Identify the missing low-level CPU expert tensor override required by MoE streaming.
- [x] Verify the actual MoE-cache ubatch limit from source and retain WP0's configured ubatch of 64.

## 4. WP0 PS5 runtime checkpoint — 2026-12-28

### 4.1 Observed execution

The PS5 launched `PPSA99576` as `eboot.bin`. While it was alive, `procstat 144` showed one thread and `WCHAN=getblk`. The process later exited without user intervention.

The process exit is explained by the harness's explicit failure path after model loading returns null; the evidence does not establish an operating-system crash. No model-generation test or sequence-clone test ran.

At exit, the reported log sizes were:
- `/data/PS5LM/wp0-raw.log`: 83,395 bytes.
- `/data/PS5LM/wp0-events.jsonl`: 1,622 bytes.

The JSONL contained:
- `before_backend_init` at `elapsed_us=360684832`.
- `before_model_load` at `elapsed_us=360687678`.
- A llama log error at `elapsed_us=362236379`.

The approximately 360.7-second delay before backend initialization is consistent with the harness hashing the 22.8 GB model file before loading. The JSONL progression confirms model identity verification passed and backend initialization was reached.

### 4.2 Confirmed model-load failure

The exact llama.cpp error was:

```text
--moe-stream found no routed expert tensor in host memory:
keep the experts in the CPU (--cpu-moe, or an override for ffn_*_exps),
or drop --moe-stream for a model without routed experts
```

The harness then executes:

```cpp
llama_model * model = llama_model_load_from_file(cfg.model_path.c_str(), mparams);
if (!model) {
    std::fprintf(stderr, "WP0 FATAL: failed to load model\\n");
    return 2;
}
```

This deliberate `return 2` explains why the title closes after the model-load failure. The blank screen is expected for the headless harness; it is not the cause of this failure.

### 4.3 Root cause: low-level MoE-stream setup omitted CPU expert placement

WP0 currently creates default low-level model parameters and sets:
- `mparams.n_gpu_layers = cfg.n_gpu_layers` (default 999).
- `mparams.moe_stream = cfg.moe_stream` (default true).

It does not set `mparams.tensor_buft_overrides`, which remains null.

The normal llama.cpp argument-processing path in `common/arg.cpp` automatically supplies a CPU buffer override when MoE streaming is enabled. The helper is defined in `common/common.h`:

```cpp
const char * const LLM_FFN_EXPS_REGEX =
    "\\\\.ffn_(up|down|gate|gate_up)_(ch|)exps";

inline llama_model_tensor_buft_override llm_ffn_exps_cpu_override() {
    return { LLM_FFN_EXPS_REGEX, ggml_backend_cpu_buffer_type() };
}
```

The low-level WP0 path bypasses that CLI post-processing, so it must provide an equivalent, stable, null-terminated `llama_model_tensor_buft_override` list when `cfg.moe_stream` is true. This is the confirmed missing configuration behind the observed model-load error.

### 4.4 Ubatch finding: keep 64

The CLI help text for `--moe-stream` says it limits ubatch to 32, but the actual pinned source inspected on this worktree says otherwise.

- `src/llama-moe-cache.h`: `llama_moe_cache::max_batch = 512`.
- `src/llama-context.cpp`: the context clamps `n_ubatch` only when it is greater than `llama_moe_cache::max_batch`, and sets it to that maximum.
- WP0 config uses `n_batch=256` and `n_ubatch=64`; its effective-config validator compares the effective ubatch against the configured value.

Therefore 64 is within the actual 512-token cache limit and should remain unchanged. Do not lower it to 32 based solely on the stale/inconsistent CLI help text.

## 5. Current configuration to preserve

| Setting | WP0 value / decision |
|---|---|
| Model | `Qwen4-35B-A3B-RP-Uncensored.i1-IQ2_XS.gguf` |
| Model identity | Expected 22,822,007,232 bytes and SHA256 verified by harness |
| GPU layers | 999 |
| MoE streaming | Enabled |
| MoE expert placement | Missing CPU expert buffer override — next fix |
| MoE cache budget | 5,632 MiB |
| Batch / ubatch | 256 / 64 |
| K/V cache | Q8_0 / Q8_0 |
| Flash Attention | Enabled |
| Context tiers | 65,536 and 131,072 |
| Output tiers | 8,192 and 16,384 |
| M4 sweep | 1,024 / 4,096 / 8,192 / 16,384 |
| Lifecycle cycles | 20 per context tier, subject to the harness's mandatory checks |
| SSD-backed sequence snapshots | Excluded |

Do not disable MoE streaming as a workaround. Do not move all model tensors to CPU. The intended setup keeps routed experts in host memory as the streaming source while allowing other model tensors and the MoE cache to use GPU resources as designed.

## 6. Remaining blockers and next actions

| Priority | Item | Status |
|---|---|---|
| P0 | Add the CPU expert tensor-buffer override to WP0's low-level model parameters | Confirmed fix design; not yet applied |
| P0 | Preserve GPU layer count, MoE streaming, 5,632 MiB cache, batch 256 and ubatch 64 | Required |
| P0 | Build and deploy only the WP0 title after the targeted source correction | Pending |
| P0 | Verify `after_model_load` and successful model initialization before running tests | Pending |
| P1 | Execute the 16 required context/output/M4 combinations | Not started |
| P1 | Execute the 40 lifecycle cycles | Not started |
| P1 | Validate RAM-resident clone isolation, cleanup and repeated-cycle stability on PS5 | Not started |
| P1 | Prove total GPU allocation stability; RADV-internal and out-of-scheduler Kpool allocations remain uninstrumented | Unverified |
| P1 | Establish APR hardware activity separately from MoE streaming | Unverified |

### Immediate next step

Perform a WP0-only source correction:
1. Confirm the existing include exposes `llama_model_tensor_buft_override` and `ggml_backend_cpu_buffer_type()`; add the appropriate header only if required.
2. Provide a static, null-terminated CPU expert override list using the exact pinned `LLM_FFN_EXPS_REGEX` pattern and CPU buffer type.
3. Assign it to `mparams.tensor_buft_overrides` only when MoE streaming is enabled.
4. Keep `n_gpu_layers=999`, `moe_stream=true`, MoE cache 5,632 MiB, batch 256 and ubatch 64.
5. Review the source diff, build/deploy only WP0, and first verify successful model loading. Do not begin the full test matrix until that gate passes.

## 7. Execution boundary

This checkpoint records the observed local WP0 state and source-level findings. The GitHub update is documentation-only. It does not publish the local WP0 branch, stage the user's local submodule changes, or change production source, production title `PPSA99575`, the model file, or console-installed files.

Preserve the user's local worktree and intentional llama.cpp modifications. No `git clean`, reset, submodule reset, broad staging, or unrelated rebuilds. Production Stateful implementation remains unauthorized.
