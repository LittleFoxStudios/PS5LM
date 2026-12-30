# WP0 Phase 3.5H — REVIEW_4 dashboard runtime failure and source-recovery gate

**Date:** 2026-12-30  
**Repository:** `LittleFoxStudios/PS5LM`  
**Documentation branch baseline:** `stateful/v0.13.0-restart` at `c748f0a8d2581c81323b6634a6a27cd699b9373d`  
**Scope:** WP0 title `PPSA99576` only. Production title `PPSA99575` remains out of scope and must remain untouched.

## 1. Disposition

<badge>RUNTIME TEST FAILED — MODEL LOAD</badge>

The first dashboard-launched REVIEW_3 package did start on the PS5, but the WP0 harness stopped during its own low-level model-load stage. The run did **not** reach context initialization, committed-sequence prefill, sequence cloning, M4 prefill, generation or working-sequence cleanup.

This is a model-load failure, not a sequence-clone test result. It is not evidence that sequence cloning failed. The available logs also do not establish a kernel crash: the harness reported model-load failure and followed its explicit fatal/exit path.

## 2. REVIEW_4 runtime evidence

The REVIEW_4 evidence is in [LittleFoxStudios/GPT — TEST_REVIEW/REVIEW_4](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_4). The supplied archives included the BF Pilot download and ShadowMount+ logs.

### 2.1 Launch and sandbox

- ShadowMount+ reported installation of `PS5LM WP0 (PPSA99576)`, mapped the title's data directory into the per-title sandbox, and started the app.
- The process appeared as `eboot.bin` PID 123 in the supplied process listing. It later stopped and the process exited.
- The app log independently reports that `/data` was opened and that the WP0 app read its environment file.
- The shsrv shell's inability to list `/data/PS5LM` is explained by its different view of the per-title mount namespace. It is not evidence that the app lacked its data directory. Do not reopen this as a primary failure hypothesis without new contrary evidence.

### 2.2 Exact WP0 failure point

The WP0 event log records a terminal fatal event with:

- `run_id=wp0-rev3.2`
- `phase=before_model_load`
- `selected_ctx_tier=65536`
- `selected_out_tier=8192`
- `selected_m4_len=1024`
- `reason=model_load_failed`

The WP0 low-level llama log reports:

```text
--moe-stream found no routed expert tensor in host memory:
keep the experts in the CPU (--cpu-moe, or an override for ffn_*_exps),
or drop --moe-stream for a model without routed experts
```

The recorded allocation-failure, device-loss and graph-error flags were false. There is no WP0 `after_model_load`, context-initialization, seq0-prefill, clone, M4, generation, cleanup or successful transaction event after this failure.

The general PS5LM application's `llama_server` log is a separate layer. Its model-loaded/listening messages do not override the WP0 harness's own low-level model-load failure.

## 3. REVIEW_3 source regression identified

The exact REVIEW_3 source reviewed for the prior build is:

- [REVIEW_3/wp0_harness.cpp](https://github.com/LittleFoxStudios/GPT/blob/main/SCRATCH/TEST_REVIEW/REVIEW_3/wp0_harness.cpp)
- SHA-256: `8F7DEAB01011DC04CAA5783B1762643820087D15C226C9EEF940D78FFC056CC7`
- Size: 106,596 bytes.

Its low-level model-parameter setup assigns `n_gpu_layers` and `moe_stream`, but does not assign `mparams.tensor_buft_overrides`. The earlier WP0 correction documented in [PS5LM STATUS.md, sections 4.2–4.3](../STATUS.md) supplied a static, null-terminated CPU expert-tensor override:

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

The override places routed expert tensors in host memory for MoE streaming; it does not move the entire model to CPU or disable GPU-layer offload.

**Current finding:** the reviewed REVIEW_3 source omits the previously documented override, and the omission matches the precise WP0 runtime diagnostic. This is the immediate source-level regression to recover. The exact historical source file, hash, provenance and compatibility against the pinned llama.cpp headers are still being checked in Gemini's read-only source-recovery audit. Do not treat that provenance audit as complete until the report is received and independently reviewed.

## 4. One-shot configuration was not active

The REVIEW_4 BF Pilot `env.txt` contained only:

```text
PS5LM_SCREEN=off
```

No `PS5LM_WP0_*` values were present. The default run ID `wp0-rev3.2` and first default tuple therefore appeared:

- Context: 65,536
- Output: 8,192
- M4: 1,024

The dashboard one-shot environment path was not activated in this run. This is a separate configuration gap; it did **not** cause the MoE model-load failure. The REVIEW_3 one-shot code remains work that must be preserved in any combined correction.

## 5. Package and evidence preservation

Phase 3.5G created and audited the title-folder ZIP for `PPSA99576`:

- Build ID: `review3-pkg-20261230T015449Z`
- Size: 21,211,324 bytes
- SHA-256: `762FC77BCB8477EF300857316923F54F9AED239A82F2B22758205E3F2D03616E`
- Archive CRC/unzip test, exact five-entry inventory, metadata, staged assets and signed EBOOT SELF inspection passed.
- This is the repository's title-folder ZIP convention, **not** a Sony `.pkg` or `.fpkg`.

The user subsequently installed and dashboard-launched the title. Preserve the original archive and REVIEW_4 logs as immutable evidence; do not assume the package itself needs to be recreated until a reviewed source correction is approved.

## 6. Credential exposure

The REVIEW_4 BF Pilot archive's `settings.json` contains an API key. Treat that credential as exposed because it was included in a GitHub-hosted evidence artifact. The key value is intentionally not reproduced here.

Required security follow-up:
1. Rotate/revoke the exposed key in the relevant application/provider.
2. Remove or replace the public evidence copy with a redacted archive; redact retained copies before republishing.
3. Check other copies of the same evidence package for the credential.
4. Never include the secret in a new report, log excerpt or handoff.

Completion of rotation and redaction has not been verified in this checkpoint.

## 7. Revised gated work plan

1. **Preserve and freeze:** retain REVIEW_4 logs, current ZIP, signed title and all prior source snapshots. No source patch, environment edit, rebuild, re-sign, repackage, install or relaunch while source recovery is under review.
2. **Gemini read-only source recovery (in progress):** identify the exact earlier source that contains the override; report path, size, SHA-256, relevant lines and provenance; compare it with REVIEW_3; inspect the pinned llama.cpp API/header and regex behavior; produce a minimal proposed unified diff only.
3. **Independent review before mutation:** independently verify candidate identity, source lineage, patch scope and compatibility. Confirm the combined diff retains the complete REVIEW_3 one-shot behavior and does not alter sequence cloning, Kpool, scheduler, generation, cleanup or telemetry.
4. **Separate owner approval:** only after the read-only report and independent review, obtain explicit approval to apply the minimal patch in the isolated WP0 checkout. Preserve backups and produce a narrow diff/hash record.
5. **Host and target validation:** distinguish source-contract/Python tests from tests that execute compiled C++ behavior. Run the approved host suite, then the separately authorized PS5-target compile/link and artifact audit. Do not claim a runtime fix from source tests or compilation alone.
6. **Rebuild/package gate:** verify the new signed/staged `PPSA99576` artifact and package hashes, title metadata and assets. Keep `PPSA99575` untouched.
7. **One-shot environment gate:** separately review and approve the exact `PS5LM_WP0_*` values and unique run/log paths before editing the app environment. Verify the resulting BF Pilot snapshot actually contains the intended settings; do not repeat the prior default-matrix run unintentionally.
8. **Controlled smoke test:** only after all earlier gates, separately authorize one dashboard launch of `PPSA99576`. Require a fresh unique run ID and evidence through model load, context init, seq0 prefill, clone, M4 prefill, generation, seq1 cleanup and seq0 invariance. Stop immediately on a new failure.
9. **Full acceptance:** after the smoke test passes, run all 16 context/output/M4 combinations and 40 lifecycle cycles. Total GPU allocation stability and APR hardware activity remain separate acceptance gates.

## 8. Explicit non-actions and boundaries

At the time this checkpoint was written:

- Gemini's source-recovery work is read-only and in progress.
- No source patch, copy, build, link, sign, package, environment edit, install or relaunch has been authorized by this checkpoint.
- No new sequence-clone evidence was produced by REVIEW_4.
- The prior one-shot implementation is to be preserved, not discarded.
- Production checkout/title `PPSA99575`, WP1 and production Stateful integration remain out of scope.
- No SSD/disk-backed sequence snapshots are permitted; Konvo remains the canonical story-state owner.

**Next gate:** receive Gemini's read-only source-recovery report, then independently review it before any code mutation.
