# PS5LM Stateful — Current Status

**Last updated:** 2026-12-27  
**Current phase:** Phase 0 — source and architecture feasibility  
**Current gate:** Phase 0.3 read-only investigation  
**Implementation status:** Not started

## 1. Verified GitHub baseline

| Item | Verified value |
|---|---|
| Repository | `LittleFoxStudios/PS5LM` |
| Default branch | `main` |
| Baseline version | `0.13.0` |
| `main` commit at bootstrap | `828786fc645cec64e3fdb2673b673b740384520a` |
| Baseline tree | `207b6baf65ed1008ddce696ffa6775c33ba81166` |
| Version source | `ps5/app/version.hpp` defines `PS5LM_VERSION "0.13.0"` |
| Release record | `CHANGELOG.md` lists `0.13.0` dated `2026-12-24` |
| Restart branch | `stateful/v0.13.0-restart` |

The restart branch was created from the exact verified `main` commit above. The project records are documentation-only.

**Local clone caveat:** This GitHub bootstrap does not inspect or change the user's local working tree. A previous Codex read-only report stated that the local checkout was clean at this same root commit; run a fresh local status check before any local implementation work.

## 2. Completed

- [x] Confirm the repository and default branch through GitHub.
- [x] Verify the live `main` ref points to the v0.13.0 merge commit.
- [x] Verify `ps5/app/version.hpp` and the v0.13.0 changelog entry.
- [x] Confirm the proposed restart branch did not already exist.
- [x] Create `stateful/v0.13.0-restart` from `828786fc645cec64e3fdb2673b673b740384520a`.
- [x] Add and verify the initial project documentation commit.

## 3. Current architecture evidence

The Phase 0.2 Codex and Gemini reports were supplied in the project conversation. Their common direction is that a separate working sequence (Approach A) is a promising candidate, a generic RAM snapshot (Approach B) is not established for the current Qwen4 compact-Kpool configuration, and reset/rebuild (Approach C) is the safe recovery candidate.

**No architecture has been approved.** In particular, the Qwen4 compact-Kpool branch/copy/decode/removal lifecycle remains unverified.

## 4. Phase 0.3 decision gates

| Priority | Question | Current status |
|---|---|---|
| P0 | Can internal sequence capacity be 2 while retaining one public server slot? | Unverified |
| P0 | Does Qwen4 compact Kpool safely support copy, divergent decode and branch removal under the intended unified-KV configuration? | Unverified |
| P0 | Can MTP/draft and speculative state follow the same lifecycle, or must Stateful mode initially disable them? | Unverified |
| P0 | Can generated assistant token IDs be committed with exact role/template/end-of-turn framing? | Unverified |
| P0 | Can the stateful reservation exclude every ordinary API and slot-mutating route? | Unverified |
| P1 | What is the actual PS5 memory and context cost with the installed model metadata? | Unverified |
| P1 | What is the application's idempotent response-persistence and post-save readback boundary? | Unverified |

## 5. Next action

Perform Phase 0.3 as a read-only source audit on the exact v0.13.0 source and patch stack. Codex should trace the local checkout; Gemini should independently challenge the supplied evidence; ChatGPT should reconcile claims and verify repository facts.

No source edits, patch changes, configuration changes, builds or tests are authorized by the current phase.
