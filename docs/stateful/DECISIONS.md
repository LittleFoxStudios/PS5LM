# PS5LM Stateful — Decision Log

This log records approved project decisions. Proposals and unresolved questions belong in the status/audit records until the project owner approves them.

## D-0001 — Restart from PS5LM v0.13.0

- **Status:** APPROVED
- **Date:** 2026-12-27
- **Decision:** Start a new Stateful effort from the verified PS5LM v0.13.0 `main` source tree. Prior Stateful progress is design/research knowledge only; do not continue the old implementation branch or automatically reuse its patches.
- **Reason:** Establish a clean baseline against the newer PS5LM release and reassess the architecture against the actual source.
- **Baseline:** `828786fc645cec64e3fdb2673b673b740384520a`

## D-0002 — Dedicated restart branch

- **Status:** APPROVED
- **Date:** 2026-12-27
- **Decision:** Use `stateful/v0.13.0-restart`, created from the verified baseline commit in D-0001.
- **Scope:** The initial bootstrap commit may add project-tracking Markdown under `docs/stateful/` only. No C/C++ source, build scripts, submodules, patch files, application configuration or tests are to be changed in the bootstrap step.

## D-0003 — Read-only audit before implementation

- **Status:** APPROVED / CONTINUING
- **Date:** 2026-12-27
- **Decision:** **READ-ONLY AUDIT FIRST. NO MUTATIONS UNTIL EXPLICITLY APPROVED.**
- **Meaning:** Source inspection, repository verification and architecture review come first. Implementation, patch application, build/test execution or runtime changes require a separately scoped approval.

## D-0004 — Architecture A/B/C remains undecided

- **Status:** OPEN — NO FINAL DECISION
- **Date:** 2026-12-27
- **Context:**
  - **A:** committed base sequence plus a temporary working sequence.
  - **B:** capture and restore a boundary snapshot.
  - **C:** discard inference state and rebuild from canonical application data.
- **Current assessment:** A is a candidate requiring Qwen4 compact-Kpool, sequence-capacity, draft/MTP, token-framing and admission-control proof. B is not established as a usable Qwen4 snapshot path. C is the proposed safe recovery strategy.
- **Decision:** Do not implement or describe A, B or C as the approved architecture until Phase 0.3 and Phase 1 evidence is reviewed.

## D-0005 — Application data ownership

- **Status:** WORKING CONSTRAINT — RECONFIRM IN PHASE 1
- **Date:** 2026-12-27
- **Decision:** The working design keeps Konvo as the canonical owner of story/chat data and PS5LM as the inference runtime. PS5LM is not to become a second story database.
- **Qualification:** The exact persisted objects, transaction boundaries and protocol contract still need formal architecture approval.

## D-0006 — Independent review and repository verification

- **Status:** APPROVED
- **Date:** 2026-12-27
- **Decision:** ChatGPT and the user verify actual GitHub state. GPT Codex is used for local repository inspection and implementation. Gemini may review only the files/reports supplied to it and does not independently verify GitHub branch, commit, push or repository state.
- **Evidence rule:** A Gemini statement about GitHub status is not a verified repository fact without separate GitHub confirmation.

## D-0007 — Claim classification

- **Status:** APPROVED
- **Date:** 2026-12-27
- **Decision:** Technical claims must be identified as **FACT**, **INFERENCE**, **PROPOSAL** or **UNVERIFIED**. Important code claims should cite the exact source file and line range and distinguish unpatched llama.cpp source, PS5LM overlays and final runtime behaviour.
