# WP0 Phase 3.5K — minimal CPU expert override patch review

**Date:** 2026-12-30  
**Repository:** \`LittleFoxStudios/PS5LM\`  
**Documentation branch baseline:** \`stateful/v0.13.0-restart\` at \`3bde0d1c72212e6b9952680bd7cb03543d9915de\`  
**Scope:** Isolated WP0 title \`PPSA99576\` only. Production title \`PPSA99575\` remains untouched.

## 1. Disposition

The owner supplied the read-only comparison between the preserved pre-remediation source and the current REVIEW_3 source. The diff confirms that the recovered override block existed in the older source and is absent from REVIEW_3.

**Technical review result: READY FOR OWNER APPROVAL.** The minimal proposed insertion is consistent with the pinned llama.cpp API and restores the previously documented expert tensor placement behavior. No source mutation is authorized by this checkpoint; the owner must explicitly approve the patch, source-contract test addition and 48-test rerun before any code file changes.

## 2. Source identities

| Source | Path | Size | SHA-256 |
|---|---|---:|---|
| Recovered pre-remediation backup | \`/home/josh/backups/wp0_pre_remediation_20261229T063953Z/wp0_harness/wp0_harness.cpp\` | 69,188 bytes | \`8686f30c15142cd7449529c1496dc121d40b267b72f5f5afb5a7f3596585f696\` |
| Current WSL REVIEW_3 source | \`/home/josh/src/PS5LM-wp0/ps5/wp0_harness/wp0_harness.cpp\` | 106,596 bytes | The pasted digest appears truncated/malformed; Gemini reports an exact match to the verified REVIEW_3 source hash below, but the visible \`sha256sum\` line does not show a complete 64-character digest. |
| Verified REVIEW_3 source reference | \`LittleFoxStudios/GPT/SCRATCH/TEST_REVIEW/REVIEW_3/wp0_harness.cpp\` | 106,596 bytes | \`8F7DEAB01011DC04CAA5783B1762643820087D15C226C9EEF940D78FFC056CC7\` |

Gemini reports the WSL REVIEW_3 copy is an exact match to the verified REVIEW_3 file. The visible command transcript's copied SHA text is incomplete, so the exact current WSL hash should be re-captured cleanly before an approved source edit. File size agrees with the REVIEW_3 source reference.

The prior Phase 3.5A checkpoint documents the containing backup's 16/16 SHA-256 manifest verification and source-parity PASS against the pre-remediation live WSL checkout. This supports the backup candidate's source provenance. The recovered file predates the newer REVIEW_3 harness changes; its exact link to a compiled executable or the earlier successful runtime remains **UNVERIFIED**.

## 3. Recovered override block

The owner's read-only \`sed -n '1036,1064p'\` output shows:

\`\`\`cpp
// Keep routed MoE expert tensors in host memory for moe_stream.
// This reproduces the CPU expert override normally added by CLI parsing.
static const llama_model_tensor_buft_override cpu_moe_overrides[] = {
    {
        "\\\\.ffn_(up|down|gate|gate_up)_(ch|)exps",
        ggml_backend_cpu_buffer_type()
    },
    { nullptr, nullptr },
};

llama_model_params mparams = llama_model_default_params();
mparams.n_gpu_layers = cfg.n_gpu_layers;
mparams.moe_stream   = cfg.moe_stream;

if (cfg.moe_stream) {
    mparams.tensor_buft_overrides = cpu_moe_overrides;
}
\`\`\`

The override is guarded by \`cfg.moe_stream\`. Its array has static storage duration and is null-terminated. The owner-provided source excerpt confirms the regex and CPU buffer function.

The earlier independent API inspection of pinned llama.cpp commit \`d2bceda3de6d61429b885f4f012bc983c6dcfd50\` confirmed:
- \`include/llama.h\`: the \`llama_model_tensor_buft_override\` struct and \`llama_model_params::tensor_buft_overrides\` field are declared.
- \`ggml/include/ggml-backend.h\`: \`ggml_backend_cpu_buffer_type()\` is declared.
- \`common/common.h\`: the regex is exactly \`"\\\\.ffn_(up|down|gate|gate_up)_(ch|)exps"\` and the upstream helper returns that regex paired with the CPU buffer type.

This is an API/source review, not a compiled C++ result.

## 4. What the source diff establishes

The owner-provided unified diff context shows:

- The recovered 69,188-byte pre-remediation source contained the override immediately after \`llama_backend_init()\`.
- REVIEW_3 omitted both the static array and the assignment.
- REVIEW_3 added newer \`FailureSnapshot\` / \`device_loss_since\` checks around backend and model initialization.
- REVIEW_3 added structured fatal-event reporting and cleanup on model-load failure.
- REVIEW_3 contains the later dashboard one-shot environment implementation and associated safety checks, which are absent from the older backup snapshot.

Therefore the older backup must **not** replace REVIEW_3 wholesale. The correct change is a small insertion in REVIEW_3's current model-parameter setup, retaining its newer failure handling and every one-shot safeguard.

The proposed insertion location is immediately after:

\`\`\`cpp
llama_model_params mparams = llama_model_default_params();
mparams.n_gpu_layers = cfg.n_gpu_layers;
mparams.moe_stream   = cfg.moe_stream;
\`\`\`

and before the existing \`emit_mem_event("before_model_load"...)\` call and \`FailureSnapshot before_model_load\` capture.

## 5. Proposed minimal diff

\`\`\`diff
--- a/ps5/wp0_harness/wp0_harness.cpp
+++ b/ps5/wp0_harness/wp0_harness.cpp
@@ -1664,6 +1664,15 @@ int main(int argc, char ** argv) {
     llama_model_params mparams = llama_model_default_params();
     mparams.n_gpu_layers = cfg.n_gpu_layers;
     mparams.moe_stream   = cfg.moe_stream;
+    if (cfg.moe_stream) {
+        // Keep routed MoE expert tensors in host memory for moe_stream.
+        // This reproduces the CPU expert override normally added by CLI parsing.
+        static const llama_model_tensor_buft_override cpu_moe_overrides[] = {
+            { "\\\\.ffn_(up|down|gate|gate_up)_(ch|)exps", ggml_backend_cpu_buffer_type() },
+            { nullptr, nullptr },
+        };
+        mparams.tensor_buft_overrides = cpu_moe_overrides;
+    }
     emit_mem_event("before_model_load", 0, 0, -1, capture_mem_snapshot());
     const FailureSnapshot before_model_load = g_failure_counts.snapshot();
     llama_model * model = llama_model_load_from_file(cfg.model_path.c_str(), mparams);
\`\`\`

The override array's block scope is valid because it is \`static\`; its storage lifetime is not limited to the \`if\` block. When MoE streaming is disabled, the assignment is skipped and the default model-parameter pointer remains unchanged. No header addition is needed because REVIEW_3 already includes \`ggml-backend.h\`.

## 6. Required tests after approval

**Python source-contract test (new):**
- Check that the source contains the static override array.
- Check the exact expert regex.
- Check \`ggml_backend_cpu_buffer_type()\`.
- Check the null-terminator entry.
- Check assignment to \`mparams.tensor_buft_overrides\` occurs only inside the \`if (cfg.moe_stream)\` guard.
- Fail clearly if the declaration or assignment is duplicated or moved into an unrelated block.

This test verifies source structure/contract only. It does not execute the C++ parameter setup or llama model loader.

**Existing host tests:**
- Re-run the full previously reported 48-test suite: 26 baseline tests plus 22 one-shot environment tests.
- Preserve the existing CLI precedence, strict 0/1 validation, non-empty run-ID requirement, unique/exclusive log path checks, full-matrix defaults, and log creation tests.
- Report exact command, test count and exit status. Do not describe Python tests as PS5 runtime evidence.

**Later, separate gates:**
- PS5 SDK compile/link checks the C++ code against the pinned target SDK/submodule.
- Signed/staged package identity and hashes must be checked.
- Exact one-shot environment values must be separately reviewed and verified before editing the app environment.
- A controlled dashboard smoke test must prove model load, context initialization, seq0 prefill, clone, M4 prefill, generation, seq1 cleanup and seq0 invariance.
- Only after smoke success proceed to all 16 parameter combinations and 40 lifecycle cycles. Total GPU allocation stability and APR activity remain distinct unverified acceptance criteria.

## 7. Mutation boundary and approval

No source files, backups, tests, build products, environment files, console state, or production files were changed during this review. No build, link, sign, package, install or launch was run.

**Requested owner decision:** explicitly authorize:
1. applying only the minimal override insertion to the isolated current REVIEW_3 WP0 source;
2. adding the Python source-contract regression test; and
3. rerunning the existing 48 host tests.

This approval would not authorize PS5 target compilation, signing, packaging, environment editing, installation or console launch. Those remain separate gates.

Production title \`PPSA99575\`, WP1, production Stateful integration and SSD/disk-backed sequence snapshots remain out of scope. Konvo remains canonical story-state owner.
