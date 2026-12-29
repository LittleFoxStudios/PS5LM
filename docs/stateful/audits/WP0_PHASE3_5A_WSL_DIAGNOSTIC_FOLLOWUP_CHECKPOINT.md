# WP0 Phase 3.5A — WSL T10.2 Diagnostic Follow-up

**Date:** 2026-12-29  
**Repository:** `LittleFoxStudios/PS5LM`  
**Documentation branch:** `stateful/v0.13.0-restart`  
**Reviewed documentation-branch head before this checkpoint:** `70df30d7c7ffc7a9f8b8568e2000a019930e5520`  
**WP0 frozen root baseline:** `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`  
**Pinned llama.cpp gitlink:** `d2bceda3de6d61429b885f4f012bc983c6dcfd50`  
**WP0 title:** `PPSA99576`; production title remains `PPSA99575`.

## 1. Outcome

**T10.2 read-only WSL follow-up: COMPLETE.**  
**SDK revision ancestry: PASS; previous open item CLOSED.**  
**WSL patch-state interpretation: clarified; source appears functionally equivalent to the T8.2 canonical probe patch except for a stale revision-comment label.**  
**Patch-helper reset/clean behavior: deterministically predicted from the live stamp state; execution remains unauthorized.**  
**WSL harness: still stale pre-T8.2; BUILD BLOCKER.**  
**Cross-build: NOT AUTHORIZED. WP0 remains STOPPED.**

This checkpoint supplements, rather than rewrites, the historical [T10.2 closure checkpoint](WP0_PHASE3_5A_T10_2_CLOSURE_CHECKPOINT.md). The additional user-run evidence is published in [LittleFoxStudios/GPT — SCRATCH/WSL_DIAGNOSTIC](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/WSL_DIAGNOSTIC).

## 2. Evidence reviewed

The diagnostic folder contains the prior remediation analysis, the read-only inspection script, the WSL report and the verbose reverse-check report. Relevant published items:

- `wsl_t10_2_remediation_ro.txt` — Git blob `e2a527036c1f7e2eb88c332c73e503abf3a4e43b`, 4,401 bytes.
- `wsl_t10_2_reverse_verbose.txt` — Git blob `9fcd83dba1e45995a4ee6f3623ab54d9c7c6438b`, 134,832 bytes.
- `inspect_93b512fd_and_sdk_ro.sh` — Git blob `5640b5c0e9fdf824ca9c471347b3b5f618cced2c`, 3,542 bytes.

ChatGPT fetched and reviewed these published files from GitHub. The shell script and its output are owner-run WSL evidence; ChatGPT did not execute them inside the user's WSL environment. The reviewed script declares itself read-only, and its reported operations inspect hashes, Git state, reverse application and SDK ancestry; its only intended write is the report file under `D:\\CODEX\\SCRATCH`.

The earlier `T10_2_REMEDIATION_ANALYSIS.md` is a pre-follow-up analysis. Its statements that the inspection script had not yet been run and SDK ancestry remained open are superseded by the report and verbose output above.

## 3. SDK fork ancestry — PASS

The WSL report records:

- Expected SDK revision: `b83202be73e930050e00de0f1b4d9ec46c0391bf`.
- SDK fork HEAD: `88d6e41ec7ee7e76d871ff14cd78b5cc4c8e5989`.
- `git cat-file -t`: `commit`.
- `git merge-base --is-ancestor`: exit 0.
- `git rev-list --count expected..HEAD`: 78.

**FACT as reported by the WSL command output:** the expected revision object exists as a commit and is an ancestor of the reported fork HEAD. The previous T10.2 ancestry open item is closed. This does not by itself prove that every SDK binary, target stub or final link input is usable in a complete PS5 cross-build; those remain reported inventory evidence, not a completed link test.

## 4. llama.cpp patch identity and reverse-check interpretation

The WSL report records:

| Item | Identity / result |
|---|---|
| WSL stale probe patch #63 | Git blob `93b512fd12382d9aaeb0ff265e12975690dff3cd`; SHA-256 `2C7B80B2CF068EBB86A60DC419A01F3ED741184D993EF5ECEB1E034CB93686E3`; 20,534 bytes |
| T8.2 canonical probe patch | Git blob `f37cf194bc2e5bf9898ef89b0e5dfd7ef4899f28`; SHA-256 `87EE6BFC83A18DB452536A93DCC57B676DFA10C2931F0970723D75FADA6FEC49` |
| T8.2 `r32` patch #64 | Git blob `51f8e7e7310e0a62eb5377fbed9ea238fc40c7ac`; SHA-256 `15EA98F667470D54E0D260A6F8D33C38470ECED59F101B2A255DCA2D6B12CAE6` |
| `r32` reverse-check | PASS |
| Canonical reverse-check | FAIL; detail below |

### 4.1 What the verbose reverse-check actually proves

The old WSL #63 reverse-check fails in `llama-context.cpp` and `llama-memory-hybrid-idx.cpp`. The canonical reverse-check fails only in the larger probe block in `llama-context.cpp`; its relevant `llama-memory-hybrid-idx.cpp` hunk succeeds.

The verbose error shows that the canonical patch expects the comment:

`// WP0 Rev3.2 test-only read-only probes (consistent C linkage via wp0_probe.h).`

The current WSL source line reported by the same diagnostic is:

`3287:// WP0 Rev3.1 test-only read-only probes (consistent C linkage via wp0_probe.h).`

The current source diff printed by the diagnostic contains the canonical probe-body additions, including:

- `*out = {}` initialization;
- `n_rs_seq`;
- MoE stream presence and cache size;
- attention-cache type availability and K/V types;
- the `r32` bookkeeping additions for `kpool_by_order` and contiguous sequence cells.

The exact T8.2 `r32` patch independently reverse-checks successfully, and the canonical patch's hybrid-index hunk succeeds. The WSL patch-file diff also shows that the stale #63 file lacks the `r32` additions and has the old `Rev3.1` label, while the separate #64 patch contains the corresponding extra hunks.

**Assessment / high-confidence inference:** the current combined WSL source state (old #63 plus the source changes represented by #64) appears to contain the canonical patch's functional probe code; the observed canonical reverse-check blocker is the stale `Rev3.1` versus `Rev3.2` comment in `llama-context.cpp`. This is a source-state interpretation from the verbose error, current diff and successful `r32` reverse-check; it is not a clean replay of the canonical patch and does not establish exact whole-tree equivalence with T9.

**Important:** the #64 stamp entry alone still does not prove when or by which patch the `r32` changes entered the working tree. The reverse-check proves those hunks are present now, not their historical application order.

### 4.2 Patch-helper behavior predicted from live state

The WSL report gives:

- Stamp first line: `f05900bf346e6c5e667be91bc591cd166285b8cc`.
- Recomputed live `state()` hash: `f05900bf346e6c5e667be91bc591cd166285b8cc`.
- `STATE_MATCH=YES`.

The earlier source audit of the frozen `scripts/apply-patches.sh` established that the helper takes its non-append-only patch-list reset path when the state matches the stamp, desired patch list differs, and there is no `edited` marker. For a later invocation with the approved 63-entry list (62 base/fleet patches plus canonical #63, with separate #64 omitted), the expected path is therefore:

1. Remove the old stamp.
2. Run `git reset --hard HEAD`.
3. Run `git clean -fd`.
4. Reapply the 63 desired patches and write a fresh stamp.

This reset/clean path is **predicted, not executed**. It would remove the seven currently untracked files identified in the T10.2 report before replay. T9 records a successful 63/63 manual replay on a disposable copy, which supports the expected patch payload result, but T9 did not execute the actual `scripts/apply-patches.sh` runtime path.

Never run the helper on the live WSL tree merely to discover its behavior. Before any separately approved remediation, make and verify a complete recoverable backup of the harness, patch stamp, binary tracked diff, status and all seven untracked files.

## 5. Remaining blockers and next gates

1. **Stale WSL harness:** `ps5/wp0_harness/` remains pre-T8.2 and lacks the approved safety header, Python build-support module and tests. Do not run the current WSL build script. Exact T8.2 harness replacement requires explicit approval and destination-manifest verification.
2. **llama.cpp normalization:** after a complete backup and separate owner approval, use the exact 62 prerequisite patches plus the canonical T8.2 probe patch; do not retain a separate #64 entry. Prefer validating the actual helper only in a dedicated disposable checkout before considering any operation on the owner's WSL tree.
3. **Cross-build:** not authorized until harness, patch state and the remaining build/link input gates are closed and the owner separately approves the cross-build.
4. Packaging, title installation, PS5 launch, the 16-case parameter matrix, 40 lifecycle cycles and production Stateful integration remain separate gates.

The seven untracked files reported in T10.2 should be preserved in the backup even though the approved 62-patch replay is expected to recreate them. Do not assume successful recreation until a replay manifest and hashes prove it.

## 6. Preserved scope and final disposition

Keep the WP0 root frozen at `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`, and llama.cpp pinned at `d2bceda3de6d61429b885f4f012bc983c6dcfd50`. Do not merge the documentation branch into WP0.

WP0 remains the isolated RAM-resident sequence-clone experiment: preserve `seq0`, clone to `seq1`, append temporary M4 and generate on `seq1`, remove `seq1`, and prove `seq0` is unchanged. No SSD/disk-backed sequence snapshots. Konvo remains canonical story-state owner; PS5LM remains inference/runtime only.

**Final disposition:** SDK ancestry PASS; T10.2 WSL diagnostic captured and reconciled; current llama.cpp probe code is strongly indicated to be functionally aligned with T8.2 except for the stale revision comment, but clean replay is still required; patch-helper reset/clean path is predictable and destructive; stale WSL harness remains the build blocker. **WP0 STOPPED. No reset, clean, patch application, harness replacement, CMake configure, build, install, launch, matrix execution or production integration has been authorized or performed by this checkpoint.**
