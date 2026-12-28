# PS5LM Stateful — Current Status

**Last updated:** 2026-12-28  
**Current phase:** WP0 — isolated RAM-resident sequence-clone feasibility harness  
**Current gate:** Deploy the corrected WP0 build with required title assets, then verify successful model loading on PS5  
**Implementation status:** The low-level MoE CPU expert override is implemented in the local WP0 harness and a new PS5 build was packaged. The corrected build has not yet been confirmed through a second PS5 model-load run. Production Stateful integration remains unauthorized.

## 1. Verified Git baseline and scope

| Item | Verified value |
|---|---|
| Repository | LittleFoxStudios/PS5LM |
| Default branch | main |
| Baseline version | 0.13.0 |
| Baseline commit | 828786fc645cec64e3fdb2673b673b740384520a |
| Documentation / design branch | stateful/v0.13.0-restart |
| Previous documentation checkpoint | 30637129374a4d9d84a70d3d59f993e65f760c71 (`docs(stateful): checkpoint WP0 runtime diagnosis`) |
| Local WP0 parent/root HEAD reported by owner | 03eaf691c1012f8d4d99e8107eeef0db5ae8151e |
| Pinned llama.cpp submodule | d2bceda3de6d61429b885f4f012bc983c6dcfd50 |
| Local WP0 work branch | wp0/sequence-clone-harness (not published; GitHub branch search returned no match) |

The local WP0 worktree previously reported root status:
- Modified submodule entry `third_party/llama.cpp`.
- Untracked `ps5/wp0_harness/`.
- The llama.cpp submodule contains numerous intentional source modifications and untracked helper files. Preserve all of them.

The documentation branch is separate from the local WP0 worktree. Updating this file does not publish the WP0 harness or the modified llama.cpp submodule. Do not use blanket staging, `git clean`, reset, submodule reset, or cleanup commands.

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

### 4.3 Confirmed correction now applied locally

The local WP0 source now supplies a static, null-terminated `llama_model_tensor_buft_override` list when MoE streaming is enabled, using the pinned expert-tensor regex and `ggml_backend_cpu_buffer_type()`.

The effective source pattern is:

```cpp
static const llama_model_tensor_buft_override cpu_moe_overrides[] = {
    {
        "\\.ffn_(up|down|gate|gate_up)_(ch|)exps",
        ggml_backend_cpu_buffer_type()
    },
    { nullptr, nullptr },
};

if (cfg.moe_stream) {
    mparams.tensor_buft_overrides = cpu_moe_overrides;
}
```

This keeps routed expert tensors in host memory as the source for MoE streaming. It does not move the entire model to CPU and does not disable GPU layer offload.

The change is present in the local WP0 worktree only. It has not been published as a WP0 source branch on GitHub.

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

The user independently checked the hashes against the build output. The build emitted compiler warnings but no reported compile/link errors; the shell command used to print `PIPESTATUS` did not reliably preserve the pipeline's exit status, so do not treat that printed status as an independently verified exit code.

The staged title currently contains `eboot.bin`, `sce_module/libc.prx`, and `sce_sys/param.json`. It does not yet contain the required `sce_sys/icon0.png` or the branded `sce_sys/pic1.dds`.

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

The existing generic `third_party/ps5-homebrew-ui/sce_sys/pic0.dds` and `pic1.dds` identify as 3840×2160 DXGI `BC7_UNORM`, but they are not the selected PS5LM branding and must not replace the branded SVG. The corresponding generic artwork files in `.deps/src/PS5_Vulkan/` have different hashes as well.

The required installable WP0 destination for the icon is:

`PPSA99576\sce_sys\icon0.png`

**Owner-confirmed packaging requirement:** if `icon0.png` is not present in the installed title's `sce_sys` directory, the application will not be shown after installation. Therefore the icon is a mandatory title-package asset, not an optional cosmetic extra.

The SVG is the source artwork; it must be rendered and converted to the appropriate PS5 DDS format for `sce_sys/pic1.dds`. Do not rename the SVG to `.dds`. The exact conversion settings should be verified against the PS5 title tooling/build conventions before packaging. `pic0.dds` is the selection background and is optional for the immediate WP0 test unless the owner later requests it.

### 6.1.1 Read-only source audit (2026-12-28)

The owner ran a read-only audit from the WP0 WSL checkout and confirmed:

| Source | Format / dimensions | SHA-256 |
|---|---|---|
| Production icon `/mnt/d/CODEX/PS5LM/ps5/app/sce_sys/icon0.png` | PNG, 512×512, RGB | `5c9d1d8bd19b8c1aaf722313e6a1f119f4a3918bd1250db81d44b48b700c14f6` |
| WP0 icon `ps5/app/sce_sys/icon0.png` | PNG, 512×512, RGB | `5c9d1d8bd19b8c1aaf722313e6a1f119f4a3918bd1250db81d44b48b700c14f6` |
| Branded SVG `/mnt/d/CODEX/PS5LM/brand/ps5lm-background.svg` | SVG viewBox `0 0 3840 2160` | `284019ca509227e7b02802926dc699a52f0f141ced16b13857ff98b5a0fe1c66` |

The production and WP0 icon files are byte-for-byte identical. The WP0 source icon is therefore suitable for staging at `PPSA99576/sce_sys/icon0.png`.

The named PATH probe checked `magick`, `convert`, `ffmpeg`, `texconv`, and `ddsconv`; it found only `/usr/bin/ffmpeg`. This is a limited PATH check, not proof that no other conversion utilities are installed elsewhere.

A second read-only tool/header audit was completed after that probe:

- FFmpeg advertises `librsvg` as an SVG decoder and successfully decoded the branded SVG to a null output (`SVG_DECODE_EXIT=0`).
- FFmpeg advertises a DDS decoder but no DDS/BC7 encoder.
- The lookup of `rsvg-convert`, `inkscape`, `resvg`, `texconv`, `texconv.exe`, `compressonatorcli`, and `nvcompress` found no executable on the current PATH; the searched existing dependency/tool directories also returned no matching converter binary.
- Both generic reference `pic1.dds` files have a 148-byte DX10 DDS header, dimensions 3840×2160, DXGI format ID 98 (`BC7_UNORM`), and mip-count field 1. Each file is exactly 8,294,548 bytes (148-byte header plus 8,294,400 bytes for one 4×4-block BC7 level).
- This identifies the target container layout for the branded splash, but does not yet verify that a newly compressed image is compatible. The next test must render the SVG at its native 3840×2160 viewBox dimensions, encode BC7 with one mip level, and inspect the resulting DDS header/dimensions/size before staging it.
- AMD GPUOpen documents Compressonator v4.6 (October 2026), a Linux `.deb` installation location, BC7 compression, CPU encoding (default), and a CLI `-miplevels` option whose default is one level. It is a candidate encoder, not yet installed or tested in this worktree. See [AMD Compressonator](https://gpuopen.com/compressonator/) and [CLI options](https://compressonator.readthedocs.io/en/stable/command_line_tool/commandline.html).

A subsequent owner-run render test successfully produced the temporary source PNG:

- Source: `/mnt/d/CODEX/PS5LM/brand/ps5lm-background.svg`.
- Output: `/tmp/ps5lm-background-3840x2160.png`.
- Verified format: PNG, 3840×2160, 8-bit RGBA (`ffprobe` reported `pix_fmt=rgba`).
- SHA-256: `e28b0dd965f2efa33379e2a7eb049810bf7dc46eb47e88721e82d25637b2ae12`.

The official GitHub latest-release API for `GPUOpen-Tools/compressonator` was independently checked on 2026-12-28 and returned V4.6.0 (published 2026-10-20). The official Linux x86_64 standalone CLI archive is `compressonatorcli_linux_x86_64_4.6.0.tar.gz` (20,269,081 bytes), with release digest `sha256:b5e6b9d30c7beceba2c4c18517fa89c087274443fdd33488eef068433422d093`. The matching `.deb` package is also published, but the standalone archive is preferred for a temporary, non-system-wide test. Do not install or extract until the downloaded archive's SHA-256 has been checked.

Current Compressonator CLI documentation confirms `-fd BC7`, `-EncodeWith` values including `CPU` and `HPC`, and `-miplevels 1` (one level is the default). Linux archive extraction, CLI startup/dependency checks, and BC7 encoding remain untested. See [official V4.6.0 release](https://github.com/GPUOpen-Tools/compressonator/releases/tag/V4.6.0) and [current CLI documentation](https://compressonator.readthedocs.io/en/stable/command_line_tool/commandline.html).



The generic `third_party/ps5-homebrew-ui/sce_sys/pic1.dds` reference was identified as 3840×2160 DXGI `BC7_UNORM`. The generic UI and PS5_Vulkan DDS candidates have different hashes; neither is the selected PS5LM branded artwork.

Microsoft DirectXTex `texconv` documents BC7 DDS output (for example, `texconv -f BC7_UNORM -y input.png`; see [Texconv usage](https://github.com/microsoft/DirectXTex/wiki/texconv)). The branded SVG still requires a separate SVG-to-raster rendering step before BC7 compression. The exact mip-count, color-space, alpha, and DDS-header settings are not yet established against the known PS5 reference asset. Do not package a DDS until those properties are verified.

The generic artwork candidates in `third_party/ps5-homebrew-ui/sce_sys/` and `.deps/src/PS5_Vulkan/sce_sys/` have different hashes and are not the chosen PS5LM branded splash source. Do not substitute them for `ps5lm-background.svg`.

### 6.2 Build-script packaging requirement

The WP0 build script currently deletes and recreates the title staging directory with:

```bash
rm -rf -- "$app"
mkdir -p "$app/sce_sys" "$app/sce_module"
```

It then stages the executable, parameter JSON, and `libc.prx`, but does not copy the icon or splash artwork. Consequently, manually adding assets to the staged title directory is not durable across rebuilds.

The next packaging change must:
1. Copy the authoritative `icon0.png` into `$app/sce_sys/icon0.png`.
2. Render/convert the authoritative SVG to `$app/sce_sys/pic1.dds` using verified PS5-compatible settings.
3. Leave `pic0.dds` out unless explicitly requested.
4. Fail the build if the mandatory icon source or staged icon is missing.
5. Verify staged file presence, dimensions/format where applicable, and SHA-256 before installation.

This is a WP0-only build-script change. It must not alter production source, production title `PPSA99575`, or llama.cpp.

### 6.3 GUI restoration

WP0 remains headless by design. The normal PS5LM application and GUI are not being discarded. After WP0 proves or disproves the sequence-clone approach, the next separate application phase can restore/use the normal PS5LM GUI and integrate only the validated backend behavior. No GUI work is required to pass the WP0 feasibility gate, and no production GUI integration is authorized by this checkpoint.

## 7. Remaining blockers and next actions

| Priority | Item | Status |
|---|---|---|
| P0 | Stage mandatory branded `icon0.png` in the WP0 title package | Pending |
| P0 | Render the branded SVG at 3840×2160 and verify the PNG output | Pending |
| P0 | Download and SHA-256 verify official Compressonator 4.6.0 Linux CLI archive; inspect/extract temporarily | Pending |
| P0 | Test Compressonator CLI startup/dependencies and encode the branded PNG to BC7 with one mip level | Pending |
| P0 | Verify generated DDS is DX10 / DXGI 98, 3840×2160, one mip level, expected payload size | Pending |
| P0 | Convert `brand/ps5lm-background.svg` to PS5-compatible `sce_sys/pic1.dds` | Pending |
| P0 | Update WP0 build script to stage both assets after recreating title directory | Pending |
| P0 | Verify complete staged package and hashes before installation | Pending |
| P0 | Preserve current PS5 logs before the next run because the harness opens logs in write/truncate mode | Pending |
| P0 | Deploy only title `PPSA99576` and verify `after_model_load` / successful model initialization | Pending |
| P1 | Execute the 16 required context/output/M4 combinations | Not started |
| P1 | Execute the 40 lifecycle cycles | Not started |
| P1 | Validate clone isolation, working-sequence cleanup, and committed-sequence integrity | Not started |
| P1 | Prove total GPU allocation stability; RADV-internal and out-of-scheduler Kpool allocations remain uninstrumented | Unverified |
| P1 | Establish APR hardware activity separately from MoE streaming | Unverified |

Do not start the full test matrix until the corrected model has loaded successfully on the PS5. Preserve the logs from each run before another launch.

## 8. Execution boundary

This checkpoint records the current local WP0 progress and owner-confirmed title-asset requirements. The GitHub update is documentation-only. It does not publish the local WP0 branch, stage the user's local submodule changes, change production source/title `PPSA99575`, modify the model file, or deploy anything to the console.

Preserve the user's local worktree and all intentional llama.cpp modifications. No `git clean`, reset, submodule reset, blanket staging, or unrelated rebuilds. Production Stateful integration and GUI changes remain separate future work and are not authorized by this WP0 checkpoint.
