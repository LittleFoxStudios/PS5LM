# WP0 Phase 3.5I — source inventory, REVIEW_4 log reconciliation and override API check

**Date:** 2026-12-30  
**Repository:** \`LittleFoxStudios/PS5LM\`  
**Documentation branch baseline:** \`stateful/v0.13.0-restart\` at \`5f6de461f66b9f6f249fd53e1640516e8b9175e7\`  
**Scope:** Isolated WP0 title \`PPSA99576\` only. Production title \`PPSA99575\` remains untouched.

## 1. Executive disposition

The REVIEW_3 harness source is confirmed to omit \`mparams.tensor_buft_overrides\`, and the REVIEW_4 WP0 raw log contains the matching routed-expert placement error. Gemini's reported read-only Windows inventory found no candidate \`wp0_harness.cpp\` containing the override among 13 files under \`D:\\CODEX\`.

The previously documented CPU override is **not currently recovered as a source artifact**. The earlier source-recovery task must be revised: the next step is to search the WSL home tree. If that search also finds no source, the minimal correction should be treated as a reconstruction from the documented pattern and pinned API—not as a recovered/lineage-verified old source.

The proposed minimal override has now been independently checked against the pinned llama.cpp API at commit \`d2bceda3de6d61429b885f4f012bc983c6dcfd50\`. The types, pointer field, CPU buffer API, regex and upstream helper all match. This is an API/source compatibility check, not a compile or runtime test.

No source mutation, build, link, sign, package, environment edit, install or relaunch was performed for this checkpoint.

## 2. REVIEW_4 logs — prior statement corrected

The earlier source-recovery report said the actual PS5 failure log was not attached in the conversation or stored under \`D:\\CODEX\`. That statement does not account for the REVIEW_4 BF Pilot archive, which ChatGPT previously inspected and has now fetched and parsed again from:

[LittleFoxStudios/GPT — TEST_REVIEW/REVIEW_4](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_4)

The BF Pilot archive is GitHub blob \`326ef6804577c8823386ae7950c915b0dcf6f93e\` and contains these distinct log files:

| File | Size | Role |
|---|---:|---|
| \`wp0-events.jsonl\` | 1,816 bytes | WP0 harness structured events |
| \`wp0-raw.log\` | 83,395 bytes | WP0 harness / low-level llama raw output |
| \`llama.log\` | 1,053 bytes | Separate application-server llama log |
| \`app.log\` | 6,123 bytes | PS5LM application lifecycle log |

The WP0 event file records run ID \`wp0-rev3.2\`, \`before_backend_init\`, \`before_model_load\`, two WP0 llama-log events, and a fatal event at phase \`before_model_load\` with \`reason=model_load_failed\`, context 65,536, output 8,192 and M4 1,024.

The WP0 raw log contains both:

\`\`\`text
llama_model_load: error loading model: --moe-stream found no routed expert tensor in host memory:
keep the experts in the CPU (--cpu-moe, or an override for ffn_*_exps),
or drop --moe-stream for a model without routed experts
llama_model_load_from_file_impl: failed to load model
\`\`\`

The separate \`llama.log\` belongs to the application's server path and reports its own model-loaded/listening state. It must not be substituted for the WP0 raw log. The existence of that separate successful server log does not negate the WP0 harness's own failure.

**Log-mixing caution:** the archive contains one WP0 structured log and one WP0 raw log, not two separately named generations of WP0 logs. Their contents align with the \`wp0-rev3.2\` failed run. The archive inventory alone does not establish whether a raw log file had stale content appended before capture; no distinct older WP0 run ID was identified in the structured event file.

The BF Pilot \`env.txt\` contains only \`PS5LM_SCREEN=off\`. The absence of \`PS5LM_WP0_*\` values explains the default run ID/first tuple, but is independent of the MoE placement error.

## 3. Gemini-reported Windows source inventory

Gemini reports that it scanned all 13 \`wp0_harness.cpp\` files found under \`D:\\CODEX\` for \`tensor_buft_overrides\`, \`cpu_moe_overrides\` and the routed-expert regex. No candidate contained the override.

| Candidate path(s) | Size | SHA-256 | Override |
|---|---:|---|---|
| \`D:\\CODEX\\PS5LM-wp0\\ps5\\wp0_harness\\wp0_harness.cpp\`; \`D:\\CODEX\\SCRATCH\\REVIEW_3\\wp0_harness.cpp\` | 106,596 | \`8F7DEAB01011DC04CAA5783B1762643820087D15C226C9EEF940D78FFC056CC7\` | No |
| \`D:\\CODEX\\SCRATCH\\T7\\wp0_harness\\wp0_harness.cpp\`; \`T8\`; \`T8_1\`; \`T8_2\` | 101,572 each | \`87BFA89ED052D4966BBE3F42C5A508B38B3B9709363C87D5FF216BA14756FE64\` | No |
| \`D:\\CODEX\\SCRATCH\\T6\\wp0_harness\\wp0_harness.cpp\` | 98,529 | \`F4044047A906D82031A1938A483005CBA36CE3A0D19CB74701AA7A71275EBEE9\` | No |
| \`D:\\CODEX\\SCRATCH\\T5\\wp0_harness\\wp0_harness.cpp\` | 91,803 | \`1A92E5BCCDB28C6702682E73708FB637BC009E1279AF5A4C0D0682C6A8C0CA97\` | No |
| \`D:\\CODEX\\SCRATCH\\T4\\01_SOURCE\\wp0_harness.cpp\` | 80,070 | \`9C4340FACC118788389728623CFFC703AD9FD45FF27FD04A3C350290630228BB\` | No |
| \`D:\\CODEX\\WP0_SOURCE_REVIEW_PACKAGE_REV3_1\\wp0_harness.cpp\` | 56,286 | \`FFA5B8950E45378DD5F9885C3ABE0A05CA25AA7532A3E46250ADD7E89003DC31\` | No |
| \`D:\\CODEX\\WP0_SOURCE_REVIEW_PACKAGE_REV2\\ps5\\wp0_harness\\wp0_harness.cpp\` | 50,561 | \`D252858D93F65378F2F2407858E82071FCBD8848B76249F2290DFB7036962B8D\` | No |
| \`D:\\CODEX\\WP0_SOURCE_REVIEW_PACKAGE\\ps5\\wp0_harness\\wp0_harness.cpp\` | 44,157 | \`52B5AB6F36DEF46AEB08FFBBC18F76CCBC3A789C5C7C371718F1168D9E91202E\` | No |
| \`D:\\CODEX\\WP0_SOURCE_REVIEW_PACKAGE_REV3\\ps5\\wp0_harness\\wp0_harness.cpp\` | 43,817 | \`3B2FC2E9ED602160E6DA17D1050E41BD546A90DD2867B6A3F1E3089C02800EFE\` | No |

The inventory is Gemini-reported local-filesystem evidence; ChatGPT has not directly inspected \`D:\\CODEX\`. The grouped T7/T8/T8_1/T8_2 row represents four distinct files and four of the 13 total.

Gemini also reports that both local \`STATUS.md\` copies in \`D:\\CODEX\\PS5LM\` and \`D:\\CODEX\\PS5LM-wp0\` are 3,427-byte 2026-12-27 bootstrap documents that do not contain sections 4.2–4.3. This explains why those local copies cannot establish provenance for the later GitHub documentation claim.

## 4. Historical source claim is now qualified

The GitHub documentation's earlier Phase 3.5 record described the CPU expert override as already applied to a local WP0 source. The new Windows inventory did not recover such a source. Therefore:

- **FACT:** REVIEW_3's 106,596-byte source (SHA-256 above) has no \`mparams.tensor_buft_overrides\` assignment.
- **FACT:** the REVIEW_4 WP0 raw log records the matching missing-host-expert error.
- **GEMINI-REPORTED FACT:** all 13 \`D:\\CODEX\` source candidates scanned lack the override.
- **UNVERIFIED:** the identity, path, hash and build provenance of the earlier corrected source claimed by the historical status entry.
- **PENDING:** read-only scan of \`/home/josh\` in WSL2 for every \`wp0_harness.cpp\` candidate.

If WSL also contains no corrected source, stop describing this task as source recovery. Retain the earlier documentation as evidence of the prior technical finding, but treat the proposed minimal code as a new, narrowly reconstructed correction.

## 5. Independent pinned llama.cpp API check

The PS5LM submodule is pinned at \`d2bceda3de6d61429b885f4f012bc983c6dcfd50\`, whose upstream repository is \`ggml-org/llama.cpp\`. ChatGPT fetched the relevant files from that exact commit and verified:

| Source | Lines | Verified item |
|---|---:|---|
| \`include/llama.h\` | 326–329 | \`struct llama_model_tensor_buft_override\` contains \`pattern\` and \`buft\` |
| \`include/llama.h\` | 334–337 | \`llama_model_params::tensor_buft_overrides\` is a pointer to a NULL-terminated override list |
| \`ggml/include/ggml-backend.h\` | 474–477 | \`ggml_backend_cpu_buffer_type(void)\` is declared |
| \`common/common.h\` | 1292 | \`LLM_FFN_EXPS_REGEX = \"\\\\.ffn_(up|down|gate|gate_up)_(ch|)exps\"\` |
| \`common/common.h\` | 1302–1304 | \`llm_ffn_exps_cpu_override()\` returns the same regex paired with \`ggml_backend_cpu_buffer_type()\` |

This confirms the proposed code's type names, field, CPU buffer function and regex are consistent with the pinned public API. The proposed static local array has static storage duration and the documented NULL-terminated shape. This is source inspection only; no compiler or PS5 test was run.

The proposed snippet is functionally identical to the pinned source helper's returned override:

\`\`\`cpp
if (cfg.moe_stream) {
    static const llama_model_tensor_buft_override cpu_moe_overrides[] = {
        { \"\\\\.ffn_(up|down|gate|gate_up)_(ch|)exps\", ggml_backend_cpu_buffer_type() },
        { nullptr, nullptr },
    };
    mparams.tensor_buft_overrides = cpu_moe_overrides;
}
\`\`\`

The \`if (cfg.moe_stream)\` condition preserves the default empty override list when MoE streaming is disabled. The static array's lifetime safely exceeds the synchronous model-load call and any later reads of the params pointer.

## 6. Revised next steps

1. **WSL source inventory — the only immediate technical gate.** Run the read-only scan below in Ubuntu WSL2. It does not modify files:

   \`\`\`bash
   find /home/josh -name 'wp0_harness.cpp' -exec sh -c 'echo \"--- $1 ---\"; sha256sum \"$1\"; grep -nE \"tensor_buft_overrides|cpu_moe_overrides|ffn_\\\\(up\" \"$1\" || echo \"NO_OVERRIDE\"' _ {} \\;
   \`\`\`

   ChatGPT cannot execute commands inside the owner's WSL instance from this chat. The output must be supplied by the owner or returned by the local agent with its exact command/output. Do not let the command be replaced with a mutation/build action.

2. **If WSL finds a corrected candidate:** report exact path, size, SHA-256, relevant source lines and provenance; compare it with the REVIEW_3 source; verify it belongs to the same isolated WP0 source lineage and does not contain unrelated changes. Do not overwrite or copy it.
3. **If WSL finds none:** close the historical-source-recovery search. Treat the minimal override above as a new reconstructed patch proposal backed by the pinned API check; do not claim that an earlier corrected source was recovered.
4. **Test plan refinement:** add a Python source-contract test asserting the exact type, regex, CPU buffer function, null terminator and assignment under \`if (cfg.moe_stream)\`. Re-run the existing 48 host tests to protect the REVIEW_3 one-shot rules. Explicitly label these as source-contract tests, not execution of the C++ behavior.
5. **Only after read-only review:** request separate explicit approval for applying the minimal diff to the isolated WP0 source. Preserve REVIEW_3 one-shot code and leave sequence-clone, Kpool, scheduler, generation, cleanup and telemetry behavior unchanged.
6. **After approval:** separately validate host tests, PS5 target compile/link, signed/staged package, exact one-shot environment and a controlled \`PPSA99576\` smoke test. No full matrix until the smoke test reaches and passes model load, context init, clone/M4/generation, cleanup and seq0 invariance.

The 16 configuration combinations, 40 lifecycle cycles, total GPU allocation stability and APR hardware activity remain unverified.

## 7. Owner direction and non-actions

The owner stated that the API key noted in the earlier REVIEW_4 checkpoint is no longer an issue. Per owner direction, it is not an active WP0 blocker. This report does not reproduce any credential.

No source edit, copy, build, link, sign, package, environment edit, install, launch, commit or push affecting WP0 source/runtime was performed for this audit. The documentation checkpoint is the only intended mutation.

Production title \`PPSA99575\`, WP1, production Stateful integration and SSD/disk-backed sequence snapshots remain out of scope. Konvo remains canonical story-state owner.
