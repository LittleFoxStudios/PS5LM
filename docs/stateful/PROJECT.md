# PS5LM Stateful — Restart Project

**Parallel WP0 feasibility track:** The latest 128K / 16K output / 16K M4 PREAD diagnostic on PPSA99576 completed normal-path generation, seq0 invariance and seq1 cleanup, but failed the strict combined-latency gate (82.4973 s vs <15 s); continuous memory reserve, actual MoE allocation and total GPU allocation stability remain UNVERIFIED. The Gate A/B read-only follow-up remains open: the ELF parser did not produce valid NIDs, exact SDK/FW13.60 exports remain UNVERIFIED, and Gate B is PARTIAL. REVIEW_53 completed the APR retirement/teardown design review with verdict DESIGN-READY-WITH-OPEN-API-GATES: it records six source-level defects and proposes an operation lease, model-owned command ledger, idempotent retirement, arena quarantine and a pre-destruction drain API with destructor fallback. These remain PROPOSALS, not implementation approval. Gate A remains OPEN / NO-GO; keep `LLAMA_APR_DISABLE=1` / PREAD fallback. Sony NG-1–NG-8 remain UNVERIFIED. Next work is read-only native API evidence closure and resolution of design carry-forwards. No source/config edit, test, build, signing, packaging, installation, deployment, console activity, additional run or APR activation is authorized. Product M4 remains 8K; 16K was engineering stress; full WP0 matrix remains incomplete; production Stateful integration remains unapproved.
**Parallel WP0 feasibility track:** The latest single 128K / 16K output / 16K M4 PREAD diagnostic on PPSA99576 completed its normal path: 16,384 forced output tokens, 131,008/131,072 unified-KV cells, clone/seq0 invariance/seq1 cleanup checks PASS, and zero allocation/device-loss/graph errors. The overall harness result is FAIL on the strict combined-latency gate (82.4973 s; M4 prefill 82.4267 s). DM minimum 2.8965 GiB is point-sampled only; continuous 0.75 GiB reserve, actual MoE allocation and total GPU allocation stability remain UNVERIFIED. The Gate A/B follow-up is recorded: local `stats_file` counters are cumulative rather than M4-specific; the ELF import parser is invalid and has not enumerated NIDs; APR waits are synchronous/unbounded in the inspected source with two unchecked return sites. Gate A remains OPEN and live APR is NO-GO. Gate B is PARTIAL: local PPR packer/build-script presence is reported, but provenance, PPR eboot, donor, firmware 13.60 install route and destination storage remain UNVERIFIED. No further run, source/config edit, packer execution, build, signing, package/install, transfer, launch or APR activation is authorized. Product M4 remains 8K; 16K is engineering stress. Full matrix incomplete; production Stateful integration remains unapproved.
**Baseline:** PS5LM v0.13.0  
**Development branch:** `stateful/v0.13.0-restart`

## 1. Purpose

This is a fresh Stateful engineering effort based on the PS5LM v0.13.0 source tree. Earlier Stateful work is retained as research and design knowledge; it is not an implementation baseline, a binding protocol specification, or authority to reuse old patches.

The project goal is to develop a reliable inference-state lifecycle for applications such as Konvo. The central design problem is to preserve committed conversation context while allowing temporary, turn-specific information to influence generation without contaminating future turns.

The terminology **M1**, **M2**, and **M4** is inherited from earlier design exploration:
- **M1:** persistent/base context.
- **M2:** committed shared conversation context.
- **M4:** temporary context for the current generation/beat.

These labels are working terminology only. Their exact contents, boundaries, token representation and protocol semantics must be finalized in the architecture phase.

## 2. Architectural principles to validate

1. The application (Konvo) is intended to remain the canonical owner of story/chat records, branches, lore, memories, knowledge and committed story changes.
2. PS5LM should own inference-runtime state and operation evidence, not become a second story database.
3. Temporary/private responder information must not become visible to later responders unless the application explicitly commits an authorized public result.
4. A generation being complete, an application accepting/persisting the response, and an inference-state commit completing are distinct lifecycle events.
5. If inference state cannot be proven correct after an operation or failure, the safe recovery direction is to discard it and rebuild from application-owned canonical data.

These are project constraints and design objectives to validate, not claims that the current runtime already satisfies them.

## 3. Scope boundaries

**In scope**
- Stateful inference lifecycle and sequence/memory ownership.
- A well-defined API and operation lifecycle.
- Isolation of temporary context.
- Correct handling of generated token IDs and assistant-turn framing.
- Compatibility with ordinary PS5LM APIs.
- Cancellation, recovery, persistence boundaries and resource limits.
- Validation on the pinned llama.cpp source and actual PS5 hardware.

**Out of scope unless separately approved**
- Making PS5LM the canonical store for story/chat data.
- Reusing the old Stateful patch stack without re-audit.
- Treating prompt/disk caches as a transaction or selective-rollback API without proof.
- Implementing before the relevant architecture decision gate is approved.

## 4. Starting baseline

The restart branch is based on the current repository `main` commit verified during bootstrap:

- Repository: `LittleFoxStudios/PS5LM`
- Version: `0.13.0`
- Base commit: `828786fc645cec64e3fdb2673b673b740384520a`
- Base tree: `207b6baf65ed1008ddce696ffa6775c33ba81166`
- Branch: `stateful/v0.13.0-restart`

The baseline is identified by the Git commit and tree, not by a local directory name. Submodule source and applied patch overlays must be considered separately during audits and builds.

## 5. Engineering rules

- **READ-ONLY AUDIT FIRST. NO MUTATIONS UNTIL EXPLICITLY APPROVED.**
- **Checkpoint documentation:** before any Git status/audit checkpoint, read [CHECKPOINT_UPDATE_RULES.md](CHECKPOINT_UPDATE_RULES.md) and synchronize STATUS introductory fields/history, PROJECT WP0 summary, audit README index/latest checkpoint, and DECISIONS as applicable.
- Verify the actual GitHub branch, commit and changed files before relying on a checkpoint.
- Cite source paths and line ranges for implementation claims wherever possible.
- Label claims **FACT**, **INFERENCE**, **PROPOSAL**, or **UNVERIFIED**.
- Separate base llama.cpp source from PS5LM patch overlays and from the final built runtime.
- An audit, design recommendation or successful source trace is not permission to implement.
- Do not repeat completed audits unless new evidence invalidates them.
- Review the full diff before every approved implementation commit.

## 6. Working roles

- **User / project owner:** sets priorities, supplies hardware observations, reviews changes and grants explicit approval.
- **ChatGPT:** architecture, source-level verification, synthesis, acceptance criteria and adversarial review.
- **GPT Codex:** local repository inspection, implementation and build/test work within the approved scope.
- **Gemini:** independent review of files and reports supplied to it. Gemini does not have GitHub access; its statements about branches, commits, pushes or repository state are not independent GitHub verification.

## 7. Phase gates

0. **Baseline and feasibility audits:** establish the actual source, patch and runtime constraints.
1. **Architecture and protocol:** settle ownership, identities, operations, isolation and failure semantics.
2. **Native inference prototype:** prove the required low-level state lifecycle in a minimal controlled harness.
3. **PS5LM integration:** integrate the approved design while preserving ordinary API behaviour.
4. **Hardware validation:** test recovery, long context, memory pressure, cancellation and real PS5 runtime behaviour.

A phase advances only when its acceptance criteria and unresolved blockers are recorded in `STATUS.md` and relevant decisions are recorded in `DECISIONS.md`.
