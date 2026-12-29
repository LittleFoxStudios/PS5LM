# WP0 Phase 3.5A — T9-equivalent disposable helper replay and recovery checkpoint

**Date:** 2026-12-29  
**Repository:** LittleFoxStudios/PS5LM  
**Documentation branch at start of update:** stateful/v0.13.0-restart  
**Branch head before this checkpoint:** bdafaf387c359018418aeac945a83b92b7df09f2  
**WP0 frozen root baseline:** 03eaf691c1012f8d4d99e8107eeef0db5ae8151e  
**Pinned llama.cpp gitlink:** d2bceda3de6d61429b885f4f012bc983c6dcfd50  
**Owner's WSL checkout:** /home/josh/src/PS5LM-wp0  
**WP0 title:** PPSA99576; production title remains PPSA99575.

## 1. Outcome

**Recovery backup: PASS.** The owner-run backup manifest verified every listed file (16/16), and the separate source-parity check confirmed the backup matches the live WSL checkout for the harness, patch stamp, Git index, helper, HEAD, Git status, tracked diffs, and all untracked files.

**Actual patch-helper replay in a disposable checkout: PASS.** The frozen apply-patches.sh was executed against a separate disposable clone, not the live WSL submodule. It completed with exit code 0 and produced the approved 63-entry patch stamp.

**T9 diffstat comparison: PASS.** The replay's diffstat exactly matches the published T9 diffstat after normalizing Windows CRLF and Linux LF line endings: 83 files changed, 19,729 insertions, 1,001 deletions.

**T9 post-status comparison: PASS after a documented baseline adjustment.** T9's original pre-status already contained four unrelated modified UI configuration files. Removing only those four pre-existing entries from T9's post-status makes it exactly match the new replay's normalized post-status.

**Live WSL checkout: unchanged and still matches its verified backup.** No live reset, clean, patch application, harness replacement, CMake configure, build, install or console launch was performed.

**Disposition:** disposable helper behavior and approved patch payload are now validated. This does not authorize live WSL remediation or a cross-build. WP0 remains STOPPED pending separate approval for live remediation; the WSL harness remains stale pre-T8.2.

## 2. Recovery backup and source parity

Backup directory:

/home/josh/backups/wp0_pre_remediation_20261229T063953Z

The owner-run SHA-256 manifest reported all 16 files OK. It covers:
- The complete seven-file stale WP0 harness snapshot.
- The patch stamp and Git index.
- The llama.cpp HEAD, status, staged and unstaged diffs, and full tracked diff from HEAD.
- The archive of all seven untracked files.
- The exact apply-patches.sh helper used by the checkout.

The subsequent read-only source-parity check passed:
- Harness directory comparison.
- Patch stamp, index and helper byte comparisons.
- HEAD and porcelain-v2 status comparisons.
- Tracked binary diff, staged diff and unstaged diff comparisons.
- Untracked path-set comparison and byte-for-byte comparison of every archived untracked file.

The seven untracked files were:
- ggml/src/ggml-rpc/park.h
- ggml/src/ggml-vulkan/ggml-vulkan-uma.h
- models/templates/openbmb-MiniCPM-V-4.7-1B.jinja
- tools/server/server-disk-io.h
- tools/server/server-introspect.cpp
- tools/server/server-introspect.h
- tools/server/server-park.h

This is owner-run WSL evidence supplied in the conversation. ChatGPT reviewed the command output; it did not access the owner's physical WSL filesystem directly.

## 3. Disposable state reconstruction

Disposable rehearsal directory:

/home/josh/rehearsals/wp0_patch_replay_20261229T065158Z

The owner created the rehearsal clone from the live llama.cpp checkout using git clone --shared --no-checkout, checked out the pinned commit detached, restored staged and unstaged diffs separately, restored all untracked files, and copied the old patch stamp into the disposable Git directory.

The reconstructed disposable state hash exactly matched both:
- The live checkout's state hash.
- The old stamp's first-line state hash.

All three values were f05900bf346e6c5e667be91bc591cd166285b8cc. The disposable checkout HEAD was d2bceda3de6d61429b885f4f012bc983c6dcfd50. The old stamp contained 64 patch entries.

The owner independently verified the helper identity:
- apply-patches.sh Git blob: 25681fbdeed199d9e46b6729c8a86987433c2b57
- Canonical T8.2 probe patch Git blob: f37cf194bc2e5bf9898ef89b0e5dfd7ef4899f28

The approved input list contained 52 base patches, 10 fleet patches and one canonical probe patch: 63 total. The old separate r32 stamp entry was not included as a separate replay patch.

## 4. Actual helper replay results

The owner executed the actual frozen scripts/apply-patches.sh against only the disposable checkout. The helper returned exit code 0.

Independent post-replay checks reported:

| Check | Result |
|---|---|
| New patch stamp entries | 63 |
| Exact expected patch hashes and order | PASS |
| Recomputed state equals new stamp state | PASS |
| Canonical probe reverse-check | PASS |
| Separate r32 reverse-check | PASS |
| Seven regenerated untracked file hashes | 7/7 PASS |
| T9 tracked diffstat | PASS after line-ending normalization |
| T9 post-status | PASS after four-entry baseline adjustment |
| Live WSL checkout untouched | PASS |

The seven regenerated untracked-file hashes exactly matched the expected T9 values. The canonical and r32 reverse-checks both succeeded on the resulting source tree.

The replay produced the published T9 diffstat summary:

83 files changed, 19,729 insertions(+), 1,001 deletions(-)

## 5. Reconciliation with the published T9 evidence

ChatGPT independently fetched and inspected these published files from LittleFoxStudios/GPT, SCRATCH/T9:
- patch_replay_log.json — records T9's 63/63 manual replay, zero skips, zero SHA mismatches, failed=false, and the separate r32 reverse-check after canonical.
- patch_replay_diff_stat.txt — the exact 83-file / 19,729-insertion / 1,001-deletion diffstat.
- patch_replay_post_status.txt — the T9 post-replay porcelain-v2 status.

T9 itself manually rehearsed the patch algorithm; its log explicitly does not establish execution of the actual apply-patches.sh helper. The current owner-run rehearsal closes that specific gap by executing the real helper against a disposable checkout.

### 5.1 Diffstat

The first comparison reported a mismatch because the published T9 file contains Windows CRLF line endings while the WSL-generated file uses Linux LF line endings. The subsequent diff --strip-trailing-cr comparison passed exactly. No file-count or insertion/deletion discrepancy remained.

### 5.2 Post-status

T9's recorded pre-status already contained four unrelated modified UI configuration paths:
- ui/apps/chat/.env.example
- ui/apps/chat/.npmrc
- ui/lib/ui/.npmrc
- ui/lib/voice/.npmrc

Those same four paths remain in T9's recorded post-status. The new helper replay starts from the pinned source reconstructed for the rehearsal and takes the helper's reset/clean/replay path, so those unrelated starting modifications are absent.

The owner removed only those four paths from the T9 post-status reference, normalized line endings, and compared it with the new replay's status. The comparison passed exactly. No other status differences remained.

### 5.3 Binary diff hash correction

An earlier attempted acceptance check compared a binary diff SHA-256 and byte count that were not established by the published T9 acceptance evidence. That comparison failed, but it was not a valid T9 equivalence criterion and is superseded by the actual published diffstat and post-status comparisons documented above. Do not use that unverified hash/byte pair as a replay acceptance test.

## 6. Live-checkout safety and operation boundary

The owner-run comparisons confirmed that the live WSL checkout still matches the verified backup after the disposable rehearsal. The rehearsal target had a different Git directory from the live submodule.

No live llama.cpp reset, clean, patch application or stamp replacement occurred. The stale pre-T8.2 WSL harness was not replaced. No CMake configure, compiler/build command, packaging, install, PS5 launch, parameter matrix or lifecycle-cycle run occurred.

This checkpoint records evidence and changes documentation only. It does not authorize any mutation in the live WSL checkout.

## 7. Next gate

The next proposed work item is a bounded live-remediation plan, for separate explicit owner approval. It should:
1. Reconfirm the live checkout still matches the saved backup immediately before mutation.
2. Normalize the live llama.cpp patch state using exactly the 52 base + 10 fleet + canonical probe patch list already validated in the disposable rehearsal.
3. Verify the resulting live stamp, state hash, reverse-checks, 83-file diffstat and seven untracked-file hashes against this checkpoint.
4. Replace the stale WSL harness only from the approved T8.2 harness package, after checking every source file against its manifest and checking destination paths.
5. Run a read-only build-input/preflight audit after remediation.

Do not combine these steps with a cross-build. CMake configure/build, packaging, installation, console launch, the 16 parameter combinations, 40 lifecycle cycles, total GPU allocation stability, APR hardware activity and production Stateful integration remain separate gates and approvals.

Preserve the frozen WP0 root baseline 03eaf691c1012f8d4d99e8107eeef0db5ae8151e and llama.cpp gitlink d2bceda3de6d61429b885f4f012bc983c6dcfd50. Do not merge the documentation branch into WP0. Preserve RAM-resident sequence cloning; do not introduce SSD/disk-backed snapshots. Konvo remains the canonical story-state owner; PS5LM remains inference/runtime only.

**Final disposition: BACKUP VERIFIED; DISPOSABLE ACTUAL-HELPER REPLAY PASS; T9 DIFFSTAT PASS; T9 STATUS PASS AFTER FOUR-ENTRY BASELINE RECONCILIATION; LIVE WSL CHECKOUT UNCHANGED; WP0 STILL STOPPED.**
