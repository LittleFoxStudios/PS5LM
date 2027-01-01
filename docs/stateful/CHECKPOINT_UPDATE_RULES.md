# Checkpoint Update Rules for Future Sessions

**Purpose:** Prevent stale or contradictory project summaries when creating Git checkpoints. Read this file before preparing any documentation checkpoint on `stateful/v0.13.0-restart`.

## 1. Read the current repository state first

1. Confirm the repository and target branch with GitHub. Never rely only on a remembered SHA, a local summary, Gemini output, or a previous chat.
2. Read the current branch HEAD and fetch the current versions of `STATUS.md`, `PROJECT.md`, `DECISIONS.md`, and `audits/README.md`.
3. Read the relevant current audit/gate document and preserve its exact scope.
4. If the branch moved since the review began, stop and reconcile against the new head before writing.

## 2. Update every current-status surface

A checkpoint is not complete merely because a new audit file or a numbered STATUS section was appended. Review and update all applicable surfaces in the same docs-only checkpoint:

- **`STATUS.md` introductory fields:** update Last updated, Current phase, Current gate, Current restrictions, and Implementation status. These are live summaries, not historical notes. They must describe the latest completed evidence and the actual next gate.
- **`STATUS.md` history:** append the next chronological numbered section. Do not erase or silently rewrite prior evidence sections.
- **`PROJECT.md` introduction:** update the Parallel WP0 feasibility track whenever WP0 state or its roadmap changes. Keep the overall Project status / Stateful architecture phase separate; WP0 progress does not approve production Stateful implementation.
- **`audits/README.md`:** add links for new audit/roadmap records and refresh Latest checkpoint so it names the current result and next planned gate. Do not leave a completed gate described as proposed or pending.
- **`DECISIONS.md`:** add a dated entry when a decision, authorization boundary, or accepted roadmap changes. Preserve older decisions as history; do not imply a later approval that was not granted.
- **Dedicated audit/roadmap document:** create or update the focused evidence record, with FACT / OWNER-REPORTED / EXTERNAL REPORT / INFERENCE / PROPOSAL / UNVERIFIED distinctions as appropriate.

If a surface is not changed, verify that it remains accurate and record why it did not need changing.

## 3. Preserve approval boundaries

- Mark every next step clearly as **PROPOSED**, **APPROVED**, **IN PROGRESS**, or **COMPLETED**. A proposed roadmap is not permission to edit source, change runtime configuration, build, package, install, deploy, or run hardware tests.
- A completed scoped test is not full matrix acceptance unless every required matrix item has passed.
- Do not promote point-in-time memory samples into an intra-call peak guarantee.
- Do not promote configured cache budget into actual allocation evidence.
- Do not present APR as active unless resolver success and actual APR/DMA activity are demonstrated by runtime evidence.
- Keep production title `PPSA99575` protected. Keep the isolated WP0 and production worktrees separate.
- Keep the Phase 1 implementation specification **PROPOSED — NOT IMPLEMENTATION APPROVAL** until the owner explicitly approves a separately scoped implementation step. WP0 progress does not change this.

## 4. Verify the checkpoint before declaring it complete

1. Build the Git commit from the exact reviewed parent HEAD; use an expected-head guard when moving the branch ref.
2. Inspect the commit diff and confirm that only the intended documentation files changed.
3. Read every changed file back from the target branch and compare it with the authored content.
4. Read the branch head back and confirm it equals the new commit.
5. Report the commit SHA, changed files, and any evidence that remains owner-reported or unverified.
6. Never claim to have inspected local WSL files, a physical console, or raw bytes unless that access actually occurred.

## 5. Required checkpoint summary

Every user-facing checkpoint report should state:

- What evidence/result became current.
- What changed in Git (commit SHA and exact file list).
- What passed, what remains incomplete or UNVERIFIED.
- The next gate and whether it is only proposed or separately approved.
- Explicitly out-of-scope actions that remain unauthorized.

**Rule of thumb:** update the evidence record, the live STATUS header, the PROJECT WP0 summary, the audit index/latest checkpoint, and the decision record together. Never leave different documents telling different stories about what is current.
