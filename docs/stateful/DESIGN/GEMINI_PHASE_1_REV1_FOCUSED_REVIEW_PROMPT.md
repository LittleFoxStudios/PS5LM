# Gemini — Focused Independent Review of PS5LM Phase 1.0 Revision 1

Review the supplied **PHASE_1_IMPLEMENTATION_SPEC_REV1_REVIEW_DRAFT.md** against the supplied original Phase 1.0 document, Phase 0.3–0.11 synthesis and pinned source files.

This is a focused correction review, not a request to repeat the broad Phase 0 audit.

## Strict constraints

- READ-ONLY ONLY. Do not create, edit or modify files.
- Do not write patches, code or implementation.
- Do not run builds, tests, benchmark harnesses or PS5 hardware experiments.
- You do not have GitHub access. Do not claim to have verified branch heads, commits, pushes or current repository state.
- Use only the supplied reports/source files.
- Classify statements as FACT, INFERENCE, PROPOSAL or UNVERIFIED.
- Cite exact source paths and line ranges from the supplied pinned source.
- Challenge the revised design; do not simply confirm that prior reviewers were correct.

## Review scope

1. **WP0:** Is Qwen4EXP the right feasibility target? Does the benchmark test clone/re-pooling cost, >1,024-token stale-pool behaviour, dynamic graph reallocation, memory headroom and sequence-0 integrity adequately? Is the proposed control-context comparison meaningful? What thresholds must be predeclared?
2. **WP1:** Verify the exact order of `server_output_limits(params_base)`, `common_init_from_params()`, `common_fit_apply()`, CFG adjustment and sampler/context allocation. Is forcing `kv_unified=true` and `cache_idle_slots=false` before output-limit/common initialization correct? Is applying `max(cparams.n_seq_max, 2)` after CFG adequate, or does CFG need additional sequence capacity? Can the override leak into a draft context?
3. **WP2:** Audit every listed call site. Identify missing slot scheduler, `llama_state_seq_set_data_ext`, checkpoint, restore, prompt copy, batch, logits, embedding, shift, sequence add/remove, sampler and public-slot paths. Challenge the proposed expected identity for each operation.
4. **WP3:** Challenge persistent session ownership separately from per-operation state. Check ordinary inference between turns, read-only route safety, FIFO boundary semantics, currently active decode completion, pending-task wakeup, worker/main handoff, atomic multi-task `post()`, DRAINING cancellation reset, deferred/unhandled queues, scoped cancellation and shutdown.
5. **WP4:** Verify synchronization requirements on the pinned target backends. Check `try_clear_idle_slots()` independently of `cache_idle_slots`, all `prompt_clear()` callers, memory-pressure cleanup, slot restore, prompt/disk/system cache paths and idle sleep. Challenge whether noncompact Kpool and `seq_rm(1)` can ever prove sequence-0 integrity after partial graph failure.
6. **WP5:** Challenge Konvo's explicit M4 segmentation contract, canonical prompt ordering, current user-turn persistence, accepted assistant token/framing reconstruction, final sampled token, stop-string overlap and no duplicate EOT/EOS. Identify any ambiguity in the persistence ACK contract.
7. **WP6:** Challenge bounded ACK timeout, `AMBIGUOUS`/`RECONCILE_REQUIRED`, same-process `last_committed_op_id`, cross-restart idempotency, session epoch/version binding and canonical rebuild. Do not accept an exactly-once claim without evidence.
8. **WP7:** Check whether the fault-injection matrix is complete and whether model readiness gates distinguish Qwen3/Qwen3.5 from Qwen4EXP.

## Required report format

### 1. Executive verdict
Choose one:
- READY FOR OWNER REVIEW
- READY WITH REQUIRED CHANGES
- NOT READY

### 2. Findings
For each finding include severity (BLOCKER/HIGH/MEDIUM/LOW), classification, exact source path/lines, what is wrong or unproven, and the precise correction.

### 3. Source-call-site omissions
List omitted or misclassified functions, routes, queue paths, sequence operations, cache/cleanup/sleep paths and synchronization points.

### 4. State/concurrency analysis
Provide concrete state-transition traces for pending cancellation, ordinary-task drain, lost persistence ACK, shutdown and server restart.

### 5. Token/context integrity analysis
State what is source-proven, what is only proposed and what requires runtime evidence.

### 6. WP0 adequacy
State whether the benchmark can reject an unsafe or impractical RAM-clone design before full integration. Identify any missing measurement or flaw in the control comparison.

### 7. Revised dependencies and owner decisions
List any required dependency changes and decisions that must be made before approval.

Do not modify the supplied specification. Do not run anything. Do not assume agreement between prior reviewers proves runtime correctness.
