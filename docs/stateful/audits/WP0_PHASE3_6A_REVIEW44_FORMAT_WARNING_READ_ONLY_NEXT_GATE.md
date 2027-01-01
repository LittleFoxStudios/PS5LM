# WP0 Phase 3.6A — REVIEW_44 proposed next gate: format-warning source audit

**Date:** 2027-01-01  
**Repository:** `LittleFoxStudios/PS5LM`  
**Branch:** `stateful/v0.13.0-restart`  
**Target worktree:** ISO diagnostic worktree `/home/josh/src/PS5LM-wp0-r26-diag`  
**Mode:** READ-ONLY source inspection and remediation proposal only. No source edit, test execution, rebuild, link, signing or runtime action is authorized by this checkpoint.

## 1. Why this is the next gate

The REVIEW_43 ChatGPT GitHub log audit independently re-hashed all nine published log files and confirmed that the actual 179 linker arguments exactly match the GitHub-published REVIEW_42 manifest.

The published Stage D log confirms a real format diagnostic in the WP0 harness:

- Value expression at reported `wp0_harness.cpp:1051` has type `unsigned long long`.
- Format conversion at reported `wp0_harness.cpp:1076` is `%lu`, which expects `unsigned long`.

The equal 64-bit width on x86-64 LP64 does not make these variadic argument types interchangeable. The warning is therefore a real type mismatch, not merely a width warning. It may affect the correctness of the logged Direct Memory telemetry.

The already produced ELF and all REVIEW_43 build artifacts must remain unchanged throughout this next gate.

## 2. Exact read-only investigation scope

Inspect the current ISO source and report its SHA-256 before analysis. Expected REVIEW_43 source hash:

`2a7ed27139209799e487cc09a876c6db41bc5960fa995bacdce17860615d84ed`

Read the complete function containing the reported expression and format string, including:
- the declaration/type of `r.dm_min_largest`;
- the conditional expression and its common type;
- the exact format string and every corresponding argument;
- surrounding format arguments and format attributes/macros, if any;
- relevant integer typedefs and target ABI assumptions;
- all other format warnings or potentially affected call sites in the same source.

Do not assume that changing `%lu` to `%llu`, casting the value, or using `PRIu64` is automatically correct. Evaluate the portable and project-consistent fix from the actual declaration and format context. Explain the tradeoffs and recommend the smallest type-correct correction.

## 3. Telemetry semantics and regression impact

Read-only trace the affected telemetry field from value creation through formatting and output:
- identify the event/JSON key and its documented meaning;
- determine whether the value may be a sentinel (the expression shows a `uint64_t::max()` check and a zero fallback);
- verify that the proposed fix preserves the sentinel-to-zero behavior, units, field name, numeric value and event ordering;
- inspect existing tests or source-contract checks that consume this field;
- determine whether JSON serialization expects an integer, string or formatted text.

Do not change the schema or field semantics as part of a format correction. Do not weaken existing tests.

## 4. Required read-only result

Return a short audit containing:
1. Before-analysis source SHA-256 and exact source lines.
2. Types of the expression, format conversion and relevant typedefs.
3. The full surrounding format call with argument-to-conversion mapping.
4. A concise explanation of why the current call is undefined or type-mismatched under variadic formatting.
5. The smallest recommended correction and why it is correct for the target and host compilers.
6. A minimal regression-test proposal.
7. A unified diff proposal only; do not apply it.
8. Confirmation that the existing REVIEW_43 ELF and output directory were not modified.
9. A list of remaining compile warnings after separating this one warning from the four deprecated llama API notices and Stage C warnings.

If the source hash does not match the REVIEW_43 hash, report the exact difference and stop before proposing a patch. Do not repair or normalize the worktree.

## 5. Approval gates after the audit

The read-only audit does not authorize a source edit.

After the owner reviews the findings, request separate explicit approval for:
- one minimal source correction in the ISO diagnostic worktree only;
- any targeted test change or addition;
- host test execution;
- a fresh PS5-target compile/link into a new, unique output directory.

The existing `build/review38-shared-cfg-link-only` directory and ELF are immutable evidence. Never overwrite or rebuild in place.

The new source correction and its validation must have a new source identity, build identity, logs, output hash and before/after worktree checks. Do not replay patches or modify the SDK checkout.

Do not infer permission to sign, convert SELF/fSELF, package, stage, transfer, install or launch. Each remains a separate future approval gate.

## 6. Other open items — keep separate

### Python host-suite 50/52

The two failures recorded in the REVIEW_38 host checkpoint are in the pre-existing `test_wp0_env_oneshot.py` source-contract checks. They expect older literal source expressions for `load_env_file` and `require_exclusive_logs`. They are not failures from the new shared-config parser CTest (3/3 PASS).

Treat them as likely stale source-contract assertions pending a separate semantic comparison with the current source. Do not change them during this format-warning audit and do not label them external to the project without provenance evidence.

### Remaining WP0 acceptance

A successful compile/link does not prove runtime behavior. After a corrected binary exists, runtime testing must separately establish:
- shared `app-args.txt` is read and its SHA/size/provenance emitted;
- effective `n_ubatch=128` is read back from the live llama context;
- the strict combined clone + M4 prefill + first-token target remains below 15 seconds;
- seq0 tensor/fingerprint/Kpool invariance and seq1 cleanup;
- Kpool and memory safety, 0.75 GiB largest-free Direct Memory reserve, allocation/device-loss checks;
- remaining configuration tuples, lifecycle cycles, 16K stress, representative RP corpus, total GPU allocation stability and APR hardware activity.

No relaxation of existing acceptance thresholds is permitted.

## 7. Absolute scope boundaries

Preserve:
- protected ORIG worktree `/home/josh/src/PS5LM-wp0`;
- production title `PPSA99575`;
- current ISO llama.cpp HEAD/dirty diff and patch-state stamp;
- existing SDK checkout and RADV map;
- the completed REVIEW_43 ELF and its logs.

This gate is read-only. No source edits, tests, builds, link operations, cleanup, patch replay, SDK mutation, signing, packaging, staging, transfer, installation, console configuration changes or launch.

**Current status: REVIEW_43 logged compile/link PASS; REVIEW_44 format-warning source audit PROPOSED / NOT YET RUN; any source correction and rebuild require fresh explicit owner approval.**
