# WP0 Phase 3.5B — T8.2 host regression and read-only preflight pass

**Date:** 2026-12-29  
**Repository:** LittleFoxStudios/PS5LM  
**Documentation branch:** stateful/v0.13.0-restart  
**Branch head before this checkpoint:** b1634d9cba80b598751581148e61d5abcf1bd8e7  
**Frozen WP0 parent/root HEAD:** 03eaf691c1012f8d4d99e8107eeef0db5ae8151e  
**Pinned llama.cpp gitlink/HEAD:** d2bceda3de6d61429b885f4f012bc983c6dcfd50  
**WP0 title:** PPSA99576; production title remains PPSA99575.

## 1. Outcome

**T8.2 host Python regression suite: PASS (26/26).** The previously failing `test_windows_lock_error_classification_and_fail_closed` test was corrected in the T8.2 test fixture only. The test injects a mocked `msvcrt` module through `sys.modules` while simulating the Windows host branch on POSIX, so the test exercises fail-closed lock behavior without requiring Windows Python. The production `wp0_build_support.py` implementation was not changed by this correction.

**Read-only WP0 build-input preflight: PASS.** The owner reran the T8.2 `preflight` command after applying the test-only correction. It exited 0 and printed `WP0 preflight valid`.

**Test/preflight repository safety: PASS.** The owner captured `git status --porcelain=v2 --untracked-files=all` immediately before the regression/preflight operations and again afterward; the two snapshots matched. This comparison began after the intentional test-fixture replacement. The replacement is therefore an intentional local WP0 worktree modification, not a claim that the checkout remained identical to its pre-fix state.

**Build / CMake / install / console launch: NOT RUN in the evidence recorded here.** The owner subsequently authorized moving to the next WP0 step, the cross-build. That authorization does not imply packaging, title installation, or console launch have already occurred; those remain separately observable operations and gates.

## 2. Test-fixture correction provenance

The corrected test was taken from the separate GitHub scratch package branch:

- Repository: `LittleFoxStudios/GPT`
- Branch: `fix/t8-2-windows-lock-test`
- Path: `SCRATCH/T8_2/wp0_harness/tests/test_wp0_review.py`
- GitHub blob SHA: `4f6bed188c9705d771edec05da9657967af46e13`
- Owner-verified file SHA-256: `6C72F6F45A14666CA904CE963B4B250E5E8B92C1A1951CE29D971FA5202A84F7`

The first attempted WSL delivery paths (raw-file curl and Git fetch) failed with HTTP 404 / interrupted HTTP transport. The owner then downloaded the file manually and placed it at `/home/josh/test_wp0_review.py.fixed`. Its SHA-256 was verified before application.

The original WP0 test file SHA-256 was verified as:

`C9A4E3B68959ED842A10F327B0580E8677509245A01D47DCD693291858388699`

A byte-for-byte backup was made before replacement:

`/home/josh/wp0_preflight_only_XS77DZ/test_wp0_review.py.before_fix_20261229T090134Z`

The corrected test file replaced only:

`/home/josh/src/PS5LM-wp0/ps5/wp0_harness/tests/test_wp0_review.py`

No production lock implementation or other WP0 source file was changed by this correction.

## 3. Owner-run validation evidence

### 3.1 Python regression suite

Command:

```bash
python3 -B -m unittest discover \
    -s "$HARNESS/tests" \
    -p "test_wp0_review.py" \
    -v
```

Observed:
- 26 tests run.
- 26 tests passed.
- `PYTHON_TEST_EXIT=0`.
- Runtime: 2.510 seconds.
- Output directory: `/home/josh/wp0_preflight_fix_htBBOs`.

The formerly failing Windows lock simulation now reports `ok`. The other 25 tests also report `ok`.

### 3.2 Build-input preflight

The owner reran the T8.2 `wp0_build_support.py preflight` command with:
- WP0 root: `/home/josh/src/PS5LM-wp0`
- WP0 title ID: `PPSA99576`
- Build ID: `preflight-fix-20261229`
- Build/preflight output directory: `/home/josh/wp0_preflight_fix_htBBOs`
- Vulkan tree: `$ROOT/.deps/src/PS5_Vulkan`
- SDK: `$VK/.deps/native/ps5-payload-sdk`
- SDK fork: `$VK/../PS5_PayloadSDK`
- Vulkan headers: `$ROOT/.deps/ps5-vk-headers`

Observed:
- CLI output: `WP0 preflight valid`
- `PREFLIGHT_EXIT=0`
- The command generated its pre-build manifest under the supplied external output directory, not under the WP0 root.

The preceding preflight run (before the test-fixture correction) also reported `PRE_BUILD_STATUS=valid`, `ERROR_COUNT=0`, and confirmed the frozen root/llama identities, host and SDK tools, and RADV archive marker. The post-fix rerun returned valid again.

### 3.3 Worktree status

Observed:
- The root porcelain-v2 status captured immediately before tests/preflight matched the status captured after those operations.
- `ROOT_STATUS_UNCHANGED=PASS`.
- The intentional changed test file remains a local worktree modification from the earlier approved fixture replacement.
- No claim is made that the WSL working tree is clean.

## 4. Scope and non-claims

The operations represented by this checkpoint were limited to:
1. Manually transferring one corrected Python test file into WSL.
2. Verifying its SHA-256.
3. Backing up the original test file outside the WP0 root.
4. Replacing that one test file in the WP0 harness.
5. Running the host-only Python regression suite.
6. Running the read-only build-input preflight, with its generated manifest directed outside the WP0 root.
7. Comparing the WP0 root porcelain-v2 status before and after tests/preflight.

Not performed as part of this evidence:
- CMake configure/generate.
- Compiler or linker invocation.
- PS5 cross-build.
- Packaging/signing.
- Installation to the PS5.
- Console launch or new runtime smoke test.
- Any of the 16 parameter combinations or 40 lifecycle cycles.
- New measurement proving total GPU allocation stability.
- New measurement proving APR hardware activity.
- WP1 or production Stateful integration.

The previously recorded single 65,536-context / 8,192-output / 1,024-token-M4 transaction remains a historical single-case pass only. It is not promoted to full WP0 acceptance.

## 5. Current gate and next step

The test-fixture and pre-build validation gate is closed: 26/26 tests PASS and the post-fix preflight PASS.

The owner has explicitly authorized proceeding to the next WP0 step: the isolated PS5 cross-build. The build must use the frozen WP0 tree and title `PPSA99576`; production checkout/title `PPSA99575` must remain untouched. Build output must remain isolated under the build ID-specific WP0 output directory provided by the T8.2 build support. Do not use blanket staging, `git clean`, reset/rebase, or submodule reset commands.

The cross-build result must be recorded from actual exit status and manifests/logs. A successful cross-build does not itself prove that packaging, installation, launch, or runtime tests passed. Those steps require their own evidence and explicit scope.

The WP0 objective remains RAM-resident sequence cloning only: preserve seq0, clone to seq1, append temporary M4, generate on seq1, remove seq1, and prove seq0 unchanged. No SSD/disk-backed sequence snapshots. Konvo remains the canonical story-state owner; PS5LM remains inference/runtime only.

**Disposition: T8.2 HOST REGRESSION PASS (26/26); READ-ONLY PREFLIGHT PASS; TEST-FIX BACKUP PRESERVED; CROSS-BUILD AUTHORIZED BUT NOT YET RUN; INSTALL AND CONSOLE SMOKE TEST NOT RUN.**
