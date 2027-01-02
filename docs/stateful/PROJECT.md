# PS5LM Stateful — Restart Project

**Parallel WP0 feasibility track:** The latest hardware result remains the single 128K / 16K output / 16K M4 PREAD diagnostic on PPSA99576: normal-path generation, seq0 invariance and seq1 cleanup passed, but the strict combined-latency gate failed at 82.4973 s versus <15 s. Gate A remains OPEN / NO-GO for live APR; Sony NG-1–NG-8 remain UNVERIFIED. Gate B's primary packaging direction is corrected: follow the field-tested LibUltraPkg v3.0.0 / Pack.dll PPR title-package route reported in cobanov/PS5LM issue #164 (firmware 13.00, kstuff-ng 1.04). Missing donor/modulus inputs block only the repository's native tools/pprpack implementation, not this alternate route. The UltraPack source archive is present in LittleFoxStudios/GPT (693,025 bytes; blob 5dce0a66ca317d88c3b4c89bf2f32115163b043b); the owner also reports a local untracked PS5 UltraPack.exe. Whether these artifacts are the same as or wrap the exact LibUltraPkg v3.0.0 / Pack.dll build remains UNVERIFIED. Next gate is a proposed read-only tool/source equivalence and firmware 13.60 package/install qualification. Exact WP0 PPR eboot, model/title manifest, SDK/toolchain, PlayGo, target install/rollback, destination storage and /app0 model-path validation remain open. No packer execution, build, signing, package creation, installation, launch or APR activation is authorized. Keep PPSA99575 and protected worktrees untouched. The 16K M4 result remains engineering stress, product-profile M4 remains 8K, the WP0 matrix remains incomplete, and production Stateful integration remains unapproved.  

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
