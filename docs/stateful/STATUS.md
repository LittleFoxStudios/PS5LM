# PS5LM Stateful — Current Status

**Last updated:** 2026-12-27  
**Current phase:** Phase 1.0 — detailed implementation specification  
**Current gate:** Independent review of the Phase 1.0 specification  
**Implementation status:** Not started; no source changes authorized

## 1. Verified GitHub baseline

| Item | Verified value |
|---|---|
| Repository | LittleFoxStudios/PS5LM |
| Default branch | main |
| Baseline version | 0.13.0 |
| Baseline commit | 828786fc645cec64e3fdb2673b673b740384520a |
| Restart branch | stateful/v0.13.0-restart |
| Current branch HEAD before this documentation update | 03eaf691c1012f8d4d99e8107eeef0db5ae8151e |
| Pinned llama.cpp submodule | d2bceda3de6d61429b885f4f012bc983c6dcfd50 |

This GitHub record does not inspect or change the user's local working tree. Verify local status independently before local implementation work.

## 2. Completed

- [x] Verify the PS5LM v0.13.0 baseline and create the restart branch.
- [x] Add and verify the initial documentation bootstrap.
- [x] Complete the Phase 0.3–0.11 source-level feasibility investigation and consolidated synthesis.
- [x] Trace internal sequence capacity versus public slot count.
- [x] Identify unified-KV and idle-slot-cache requirements for the proposed two-sequence/one-slot configuration.
- [x] Identify server queue yielding/concurrency constraints and the need for nonblocking DRAINING admission.
- [x] Identify sequence-sensitive slot.id call sites, including sampler binding and mixed-prompt batch construction.
- [x] Establish token-boundary handling requirements for stop strings and exact assistant commit.
- [x] Record Kpool sequence-copy isolation, graph-growth and PS5 memory risks as unresolved.
- [x] Exclude SSD/disk-backed snapshot caching from candidate architectures.
- [x] Prepare the Phase 1.0 implementation specification with WP1–WP7, dependencies, acceptance evidence and review gates.

## 3. Current design direction

- One public server slot.
- Two internal sequence identities in unified KV: committed sequence 0 and disposable working sequence 1.
- RAM-resident sequence cloning remains a candidate, not proven safe.
- Canonical rebuild from Konvo-owned data is the recovery path when inference state cannot be trusted.
- Konvo remains the canonical owner of chat/story data.
- MTP/speculative decoding and streaming output are disabled for the initial prototype.
- SSD/disk-backed snapshots are excluded.

The detailed source synthesis is in audits/PHASE_0.3-0.11_SYNTHESIS.md. The implementation plan is in PHASE_1_IMPLEMENTATION_SPEC.md.

## 4. Unresolved blockers

| Priority | Blocker | Status |
|---|---|---|
| P0 | Prove sequence 0 is not modified by sequence 1 clone/re-pooling/divergent decode/removal | Unverified |
| P0 | Implement internal n_seq_max=2 while retaining public n_parallel=1 | Specification drafted |
| P0 | Enforce kv_unified=true and cache_idle_slots=false in stateful mode after final parameter processing | Specification drafted |
| P0 | Prove queue admission and pending-task handoff cannot race or deadlock | Specification drafted |
| P0 | Capture accepted token IDs and commit exact canonical assistant framing | Specification drafted |
| P0 | Define application persistence acknowledgement/readback boundary | Open protocol detail |
| P1 | Measure Kpool graph growth and PS5 memory headroom | Unverified |
| P1 | Validate repeated lifecycle and recovery on actual PS5 hardware | Not tested |

## 5. Next action

Send PHASE_1_IMPLEMENTATION_SPEC.md and the relevant supplied source/report set to Gemini for independent read-only review. ChatGPT will reconcile the review against the pinned source. The project owner then reviews and explicitly approves or revises WP1 before any implementation begins.

## 6. Execution boundary

This phase's work is documentation and design only. No C/C++ source, patch, build script, submodule, runtime setting or test file has been changed. No builds, tests or hardware runs are claimed. The documentation update itself is not approval to implement.
