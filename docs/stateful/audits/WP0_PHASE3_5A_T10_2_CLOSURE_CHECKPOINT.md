# WP0 Phase 3.5A — T10.2 Closure Audit Checkpoint

**Date:** 2026-12-29  
**Repository:** `LittleFoxStudios/PS5LM`  
**Documentation branch:** `stateful/v0.13.0-restart`  
**WP0 frozen root baseline:** `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`  
**Pinned llama.cpp gitlink:** `d2bceda3de6d61429b885f4f012bc983c6dcfd50`  
**WP0 title:** `PPSA99576`; production title remains `PPSA99575`.

## 1. Outcome

**T10.2 package integrity: PASS — 6/6 payload SHA-256 values independently recomputed from the published GitHub files.**  
**RADV Mesa patch 0010 in the compiled archive: REPORTED VERIFIED by T10.2 object-level disassembly evidence.**  
**SDK fork and link inputs: PARTIALLY VERIFIED; required revision ancestry remains open.**  
**WSL llama.cpp patch provenance: DIVERGENCE CONFIRMED; exact effect of the additional r32 stamp entry remains unresolved.**  
**WSL harness: STALE pre-T8.2; BUILD BLOCKER.**  
**WP0 cross-build: NOT AUTHORIZED. WP0 remains STOPPED.**

The T10.2 package is published at [LittleFoxStudios/GPT — SCRATCH/T10_2](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/T10_2). ChatGPT fetched all seven files, parsed the six-entry manifest, independently recomputed all six payload SHA-256 hashes, and obtained **6/6 matches**. The manifest is intentionally not self-hashed.

## 2. T10.2 package integrity and evidence inventory

Published payload files:
- `README.md`
- `T10_2_RADV_MESA_0010_VERIFICATION.md`
- `T10_2_SDK_FORK_AND_LINK_INPUTS.md`
- `T10_2_LLAMA_PATCH_PROVENANCE.md`
- `T10_2_GIT_AND_DEPENDENCY_IDENTITY.md`
- `VALIDATION_RESULTS.txt`
- `SHA256SUMS.txt` (manifest; excludes itself)

Independent package check:
- Manifest entries: 6
- Payload files: 6
- SHA-256 matches: 6
- Failures: 0

This verifies the integrity of the published T10.2 text evidence. It does not independently reproduce commands run inside the user's WSL2 environment or validate the physical artifacts directly.

## 3. RADV Mesa patch 0010

T10.2 reports object-level disassembly evidence for:

`/home/josh/src/PS5LM-wp0/.deps/src/PS5_Vulkan/.deps/native/radv-release/lib/libvulkan_radeon.ps5.a`

Reported archive identity:
- Size: 273,709,938 bytes
- SHA-256: `4287E3A50E3863ADFAD97EEE011869DFEAC891C6750C2E29624CF4EDAD79D0F3`

T10.2 identifies archive member `winsys_ps5_radv_ps5_cs.c.o`, function `radv_ps5_note_submission`, and disassembly showing `debug_get_bool_option("RADV_PS5_SUBMIT_STATS", false)` followed by an early return before `os_time_get_nano`.

**Assessment:** the reported object-level evidence is materially stronger than a whole-archive string search and is consistent with Mesa patch 0010 being compiled into the archive. The classification is retained as **VERIFIED BY T10.2 / REPORTED WSL EXECUTION**; ChatGPT independently verified the report package hashes but did not itself access or disassemble the WSL archive. No RADV rebuild was reported or authorized.

## 4. SDK fork and target inputs

T10.2 reports:
- SDK fork HEAD: `88d6e41ec7ee7e76d871ff14cd78b5cc4c8e5989`
- SDK revision file: `b83202be73e930050e00de0f1b4d9ec46c0391bf`
- Five active `patches/sdk/0001..0005` files present.
- 16/16 SDK `bin` tools present.
- 32 target `.so` stubs and required CRT/static/linker inputs reported present.
- 16/16 enumerated WP0 build/link inputs reported present.

**Open verification:** the audit did not execute `git cat-file -t` or `git merge-base --is-ancestor` for `b83202be...` against SDK fork HEAD `88d6e41e...`. The revision reachability and archiveability required by the build script therefore remain **UNVERIFIED**. Do not call SDK readiness complete until that read-only check is captured.

## 5. llama.cpp patch provenance — divergence and critical interpretation

T10.2 reports WSL `third_party/llama.cpp` at expected pinned HEAD `d2bceda3...` and compares its `ps5lm-patches` stamp with the published T9 rehearsal stamp:

| Stamp item | T9 approved rehearsal | WSL reported stamp |
|---|---|---|
| Base/fleet patch blobs #1–#62 | 62 entries | 62/62 exact matches |
| Entry #63 | Canonical WP0 probe patch, blob `f37cf194bc2e5bf9898ef89b0e5dfd7ef4899f28` | Stale probe patch, blob `93b512fd12382d9aaeb0ff265e12975690dff3cd` |
| Entry #64 | Absent | `wp0-probe-hooks-r32.patch`, blob `51f8e7e7310e0a62eb5377fbed9ea238fc40c7ac` |

T10.2 also reports seven untracked files matching the T9 rehearsal after CRLF-to-LF normalization (7/7), but the WSL `git diff --binary HEAD` SHA-256 and byte count differ from T9. Therefore the WSL tree is **not byte-identical** to the T9 replay and is not the approved T8.2/T9 patch state.

### Important correction: a stamp entry does not prove a patch changed the tree

ChatGPT independently fetched the frozen WP0 parent's `scripts/apply-patches.sh` at commit `03eaf691...` and inspected its control flow. For each patch, the helper runs:

`git apply --reverse --check "$patch" || git apply "$patch"`

It then appends the patch hash to the stamp in either case. Consequently, a patch hash present in `ps5lm-patches` proves that the helper processed/listed that patch, **not** that it necessarily applied new hunks during that run. If reverse-check passed, the patch was already represented in the tree and the helper skipped applying it.

Therefore:
- WSL stamp entry #64 proves `r32` was included in the processed patch list.
- It does **not**, by itself, prove that #64 introduced additional source changes.
- The T9 rehearsal's reverse-check for r32 passed after the canonical patch, demonstrating that the canonical patch already contains the r32 hunks in that T9 replay.
- Whether WSL's stale #63 already contains all r32 hunks, or whether #64 changed any additional source, must be established from the WSL read-only patch comparison/check output. Do not state “r32 was applied on top” based on the stamp alone.

The published helper's reset/clean branch is a serious safety concern. If the live working-tree state still matches the stamp, and a future approved T8.2 patch list is non-append-only relative to the WSL 64-entry stamp, with no `edited` marker, the helper's source logic removes the stamp and runs `git reset --hard HEAD` plus `git clean -fd` before reapplying. If the state differs from the stamp, it marks the tree edited and avoids that reset path, but may still attempt patch operations. **Never run the helper to discover which branch applies.**

## 6. Uploaded read-only WSL follow-up script reviewed

The uploaded `inspect_93b512fd_and_sdk_ro.sh` was read in full. It:
- Hashes WSL patch #63 and the T8.2 canonical patch.
- Prints a unified diff between those two patch files.
- Runs `git apply --reverse --check` for WSL r32 and canonical patches.
- Recomputes the same `state()` inputs used by the frozen `apply-patches.sh` and compares the result with stamp line 1.
- Checks SDK revision object type and ancestor relationship.
- Writes its report to `/mnt/d/CODEX/SCRATCH/wsl_t10_2_remediation_ro.txt`.

The inspected commands are read-only with respect to the repositories, stamp, harness and build outputs. The only intended write is the report file. The script was **not run** during this review.

**Important scope note:** if the state hash matches the stamp, the helper may take its reset/clean branch when the approved T8.2 patch list is supplied later and differs non-append-only. If it does not match, the helper treats the tree as edited and follows the no-reset patch-by-patch path. Neither condition makes running the helper safe or authorized.

The user's separate Git command block is redundant for the SDK ancestry test because the uploaded script already performs that check. Run the uploaded script from Ubuntu WSL, not Windows Git Bash, and do not run the standalone commands as well.

The script's r32 reverse-check can establish that r32 hunks are currently present; it cannot by itself attribute those hunks to patch #63 versus #64. The patch #63-vs-canonical diff and all output must be reviewed before drawing that conclusion.

## 7. Remaining blockers and next gates

1. **Read-only WSL follow-up:** run the reviewed uploaded script in Ubuntu WSL and return `wsl_t10_2_remediation_ro.txt`. Review patch #63-vs-canonical differences, r32/canonical reverse-checks, exact live state hash vs stamp, and SDK revision ancestry.
2. **Harness remediation:** WSL `ps5/wp0_harness/` remains the stale pre-T8.2 seven-file harness. Any backup and exact replacement with the approved T8.2 harness requires separate explicit owner approval and destination-manifest verification.
3. **llama.cpp remediation:** do not reset, clean, re-patch, or run the patch helper until the read-only follow-up is reviewed and a complete recoverable backup plan is approved.
4. **Cross-build:** requires a separate explicit approval after harness and all dependency gates pass.
5. Packaging, title install, console launch, 16-case matrix, 40 lifecycle cycles and production Stateful integration remain separate gates.

## 8. Preserved scope and final disposition

Keep WP0 root frozen at `03eaf691c1012f8d4d99e8107eeef0db5ae8151e` and llama.cpp pinned at `d2bceda3de6d61429b885f4f012bc983c6dcfd50`. Do not merge the newer documentation branch into WP0.

The objective remains the isolated RAM-resident sequence-clone proof: preserve `seq0`, clone into `seq1`, append temporary M4 and generate on `seq1`, remove `seq1`, and prove `seq0` is unchanged. No SSD/disk-backed snapshots. Konvo remains the canonical story-state owner; PS5LM remains inference/runtime only.

**Final disposition: T10.2 evidence package integrity PASS; WSL toolchain has strong reported readiness evidence; llama.cpp patch state is divergent; harness is stale; SDK ancestry remains open; WP0 remains STOPPED. No remediation, patch application, CMake configure, build, install or console launch is authorized.**
