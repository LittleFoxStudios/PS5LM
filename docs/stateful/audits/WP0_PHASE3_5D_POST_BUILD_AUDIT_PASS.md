# WP0 Phase 3.5D — post-build integrity audit pass

**Date:** 2026-12-29  
**Repository:** LittleFoxStudios/PS5LM  
**Documentation branch:** `stateful/v0.13.0-restart`  
**Branch head before this checkpoint:** `b44e195984d331f64970aa1a2632d7aa2d6204d2`  
**Frozen WP0 root HEAD:** `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`  
**WP0 root branch:** `wp0/sequence-clone-harness` (local; not published)  
**Pinned llama.cpp gitlink/HEAD:** `d2bceda3de6d61429b885f4f012bc983c6dcfd50`  
**Build ID:** `wp0-phase35b-20261229-01`  
**WP0 title:** `PPSA99576`; production title `PPSA99575` remains out of scope.

## 1. Outcome

**Owner-run read-only post-build integrity audit: PASS, zero audit errors.**

The owner ran the corrected audit against the final build output and supplied the complete terminal result. The audit reported:

- `AUDIT_ERROR_COUNT=0`
- `AUDIT_RESULT=PASS`
- `REAL_BUILD_ERROR_MATCHES=0`
- `TITLE_INVENTORY_MATCH=True`
- `CURRENT_STATUS_EQUALS_BASELINE=True`
- `INSTALL_NOT_RUN=YES`
- `CONSOLE_LAUNCH_NOT_RUN=YES`

This is a successful static build-artifact/provenance audit. It is **not** PS5 runtime acceptance and does not establish successful installation, fresh launch, full sequence-clone matrix completion, total GPU allocation stability or APR hardware activity.

The evidence in this checkpoint is the owner's supplied WSL command output. ChatGPT read and updated the documentation branch through GitHub, but did not directly inspect the owner's WSL filesystem.

## 2. Primary objective — what WP0 is proving

WP0 is an isolated feasibility experiment for **RAM-resident sequence cloning** in the pinned PS5LM/llama.cpp runtime:

1. Keep committed sequence `seq0` resident and unchanged.
2. Clone its state into a separate working sequence `seq1`.
3. Append temporary M4 input only to `seq1`.
4. Generate on `seq1`.
5. Remove/clear `seq1`.
6. Prove `seq0` is unchanged and `seq1` is empty after cleanup.

The intended value is preserving the committed prompt/state without rebuilding the full context for every beat. WP0 tests the runtime primitive and its lifecycle, not the production Konvo architecture.

Hard boundaries:

- Konvo remains the canonical owner of story/chat state; PS5LM remains the inference runtime.
- No SSD/disk-backed sequence snapshots. The experiment is RAM-resident cloning only.
- WP0 is isolated under title `PPSA99576`.
- Production checkout/title `PPSA99575` must remain untouched.
- WP1 and production Stateful integration are not authorized by this checkpoint.

The full runtime target remains 16 combinations (context 65,536/131,072 × output 8,192/16,384 × M4 1,024/4,096/8,192/16,384) and 40 lifecycle cycles (20 per context tier).

## 3. What we encountered on the way here

This checkpoint preserves the important obstacles and their disposition rather than reducing the history to "the build worked":

1. **Patch and environment readiness.** Earlier WSL readiness work exposed a stale harness, patch-stamp/order discrepancies and a canonical reverse-check discrepancy around the WP0 probe patch. The T9 helper replay and T8.2 remediation/preflight sequence reconciled the approved patch state without moving the frozen WP0 root HEAD or pinned llama.cpp HEAD.
2. **Cross-platform test failure.** The T8.2 Windows lock-error test attempted to import Windows-only `msvcrt` while running under POSIX. The approved correction mocked `msvcrt` in the test fixture only; production `wp0_build_support.py` was not changed. The host regression suite then passed 26/26, and the post-fix preflight passed with zero validation errors.
3. **Guarded cross-build.** The isolated build completed with `BUILD_EXIT=0` and `TEE_EXIT=0`; the final manifest reported `stage=complete`, `provenance_valid=True`, and title `PPSA99576`.
4. **Audit-script defects.** The first post-build checker assumed the JSON manifests lived at the output root instead of under `manifests/`. A subsequent checker used `staged_title_assets` as the complete title inventory and expected a `path` field in records that instead use `staged`. The corrected schema interpretation is: `staged_files` is the complete five-file title inventory; `staged_title_assets` is a supplementary two-entry record for the visual assets `icon0.png` and `pic1.dds`. The corrected audit uses these fields separately.
5. **False-positive log matches.** The earlier broad scan matched C++ symbol names such as `std::logic_error` inside `why-extract.txt`; that file is a linker extraction report, not a diagnostic build log. The corrected scan excluded it and reported zero actual build-log error matches.
6. **Compiler warnings.** The build has warning debt, recorded below. No warning-driven source patch or rebuild was made; the successful build output remains preserved and immutable for this checkpoint.

## 4. Corrected post-build audit evidence

### 4.1 Manifest identity and provenance

All three manifests were found under `$OUT/manifests/` and had the same build ID, `wp0-phase35b-20261229-01`.

| Manifest | Size (bytes) | SHA-256 |
|---|---:|---|
| `pre-build-manifest.json` | 2,335,983 | `54BF7CDBFD6E3704A249642D9CD38F708286EE1E0F3DF5447E02D5D4479A6785` |
| `post-patch-llama.json` | 595,325 | `F3CF8E35F03D8192386016DEB92A9E3E3A461EFC286051896451F117FDA36DD4` |
| `build-manifest.json` | 2,974,502 | `5AEF1415962621614DA791BF4C4F018D675B2E05EF0B39AA587ADE3AD37237B3` |

Pre-build status was `valid`; validation was `valid=true` with an empty error list. The final build manifest reported `stage=complete`, `provenance_valid=true`, and `title_id=PPSA99576`.

Manifest references were independently rechecked against actual files by the owner-run audit:

| Referenced file | Size (bytes) | SHA-256 |
|---|---:|---|
| Build log | 206,556 | `977BF6A1C4DDB848FB41B06A762568E575A189734488CDE48C236A5592523330` |
| Effective flags | 20,852 | `567EDE521F4CB51BD5B1FEDA8E08E6F8273A97FEA241C44ABFAC705518E8D514` |

All four manifest-reference checks passed: pre-build manifest, post-patch manifest, build log and effective-flags file.

### 4.2 Build artifacts

All five artifact records matched actual file size and SHA-256:

| Artifact | Size (bytes) | SHA-256 |
|---|---:|---|
| `llvm_pie_elf` | 144,974,720 | `6AA4C0B1C9E2C5CB5746B5B1D3208D4B3BD21943E3400E674CCEFA1B29EADD52` |
| `eboot_elf` | 67,065,368 | `5A05F1A23BFC1D0D501AE4867E84E1D2ED4B99FAEC43EED59AD5519BB4D30C69` |
| `produced_eboot_bin` | 66,482,303 | `170E20D92285FA4A5C2644CD0163C8F545BD470A84DCC10943B51CEE9863C62B` |
| `staged_eboot_bin` | 66,482,303 | `170E20D92285FA4A5C2644CD0163C8F545BD470A84DCC10943B51CEE9863C62B` |
| `libc_prx` | 1,284,674 | `E6FF45D16ADF687855CC3B33B0C8A4132B6504360B221E0A34C7E99FB3BA0036` |

The manifest's `staged_eboot_matches_produced` flag was `true`; produced and staged EBOOT size and hash matched.

### 4.3 Complete title inventory

The manifest's `staged_files` record contains the complete title inventory. The actual title directory contained the same five relative paths; every entry passed its size/hash check.

| Relative title path | Size (bytes) | SHA-256 |
|---|---:|---|
| `eboot.bin` | 66,482,303 | `170E20D92285FA4A5C2644CD0163C8F545BD470A84DCC10943B51CEE9863C62B` |
| `sce_module/libc.prx` | 1,284,674 | `E6FF45D16ADF687855CC3B33B0C8A4132B6504360B221E0A34C7E99FB3BA0036` |
| `sce_sys/icon0.png` | 13,433 | `5C9D1D8BD19B8C1AAF7223133DEDD7395BED229710A06D0220E1C5B892535850` |
| `sce_sys/param.json` | 908 | `20AEC9DDBBF640872A5B70098430D9CA03A9B602F55B4308AEB C46FE3CEE502C` |
| `sce_sys/pic1.dds` | 8,294,548 | `3C3AD6E69C1689A61AEFF3833DEDD7395BED229710A06D0220E1C5B892535850` |

The two supplementary visual-asset records (`icon0.png` and `pic1.dds`) both had `verified=true`, and their source/staged hashes matched. Their recorded format checks also passed. The parsed `sce_sys/param.json` contained `titleId=PPSA99576`.

**Inventory reconciliation:** `staged_files` = five complete title files; `staged_title_assets` = two supplementary visual assets. The earlier apparent 2-versus-5 discrepancy was an audit-script schema error, not a missing-file finding.

### 4.4 Build logs and warnings

The corrected scan covered the distinct build/compile/configure/link/package/patch logs and intentionally excluded `why-extract.txt` and the duplicate console-log copy.

- Actual build error-pattern matches: **0**.
- Unique warning lines across the scanned log set: **80**.
- Warning categories reported across log occurrences: `unreachable-code-generic-assoc` (360), `missing-field-initializers` (6), `deprecated-declarations` (8), and `format` (2). The occurrence totals include repeated warning lines in overlapping build-log representations; 80 is the deduplicated line count.

The owner inspected the WP0 harness source around the actionable warnings:

- `ps5/wp0_harness/wp0_harness.cpp:1045`: `-Wformat` reports that the selected value is `unsigned long long` while the format expects `unsigned long`. The source expression uses `0ULL` in a conditional expression involving `uint64_t`. A possible focused correction is to use a zero literal explicitly typed as `uint64_t`, then recompile and review the target ABI/format contract. **No correction was applied in this checkpoint.**
- Lines 382–383: deprecated `llama_batch_init()` / `llama_batch_free()`.
- Lines 714 and 1323: deprecated `llama_decode()`.

The `unreachable-code-generic-assoc` samples originate in the pinned llama.cpp/ggml header `ggml-impl.h` around lines 602, 605 and 612; they concern qualified associations in generic selection. They are warning-only observations here, not a proven runtime failure. The deprecation warnings are recorded as API migration debt, not treated as build errors.

No source files were changed and no rebuild was performed to silence warnings. Keep this build's evidence immutable; any warning cleanup must be a separate, reviewed source/build checkpoint.

### 4.5 Git/worktree identity

Owner-run audit output confirmed:

| Item | Result |
|---|---|
| WP0 root branch | `wp0/sequence-clone-harness` |
| WP0 root HEAD | `03eaf691c1012f8d4d99e8107eeef0db5ae8151e` |
| llama.cpp HEAD | `d2bceda3de6d61429b885f4f012bc983c6dcfd50` |
| Root porcelain-v2 entries | 13 |
| Current status equals pre-build baseline | `true` |

This means the root status remained identical to the captured pre-build status; it does **not** claim the worktree was clean. The intentional WP0 test-fixture change remained part of that baseline.

## 5. What is still not proven

The audit establishes that the cross-build output is internally consistent and matches the manifest. It does not establish runtime behavior.

Still unverified:

- Fresh installation and launch of this build on the PS5.
- Fresh model-load and context-initialization success with this exact build.
- Fresh sequence-clone / temporary-M4 / generation / cleanup transaction with this exact build.
- All 16 context/output/M4 combinations.
- All 40 lifecycle cycles.
- Total GPU allocation stability (callback/graph telemetry is not a substitute for complete allocator accounting).
- APR hardware activity.
- Full WP0 feasibility acceptance.
- WP1 or production Stateful readiness.

The older Rev3.2 65,536-context / 8,192-output / 1,024-token-M4 transaction remains a **historical single-case pass only**. It must not be conflated with a fresh runtime test of build `wp0-phase35b-20261229-01`.

## 6. What we do next

1. **Preserve this build unchanged.** Do not rebuild, patch, overwrite or clean the current build output for warning cleanup.
2. **Separate installation authorization.** Obtain explicit approval before installing or launching. The approved target must be only title `PPSA99576`; explicitly protect production title `PPSA99575`.
3. **Fresh console smoke test.** After authorization, install the staged package and capture fresh event/log evidence for launch, model identity verification, backend initialization, model load, 65,536-token context initialization, seq0 prefill, seq0→seq1 clone, temporary M4 prefill, generation, seq1 cleanup and seq0 invariance.
4. **Stop and diagnose on first failure.** Do not silently continue into the matrix if model load, context init, clone equivalence, seq0 preservation or cleanup fails.
5. **Full matrix only after smoke pass.** Run all 16 context/output/M4 combinations and 40 lifecycle cycles, preserving per-run evidence. Track total GPU allocation stability and APR hardware activity as separate acceptance gates.
6. **No production integration yet.** WP1 remains unauthorized; Konvo remains canonical story-state owner. No SSD/disk-backed sequence snapshots.

## 7. Filesystem/build mutation statement

This Phase 3.5D action is a documentation checkpoint only. The owner-provided audit was read-only. No WSL source, test fixture, submodule, build artifact, staged title file, PS5 installation or console state was changed by the documentation publication. The GitHub changes are limited to this checkpoint, `docs/stateful/STATUS.md` and `docs/stateful/audits/README.md`.

**Disposition: T8.2 HOST REGRESSION PASS; PREFLIGHT PASS; ISOLATED WP0 CROSS-BUILD PASS; CORRECTED POST-BUILD INTEGRITY AUDIT PASS (ZERO AUDIT ERRORS); 5/5 TITLE FILES AND 5/5 BUILD ARTIFACTS VERIFIED; WARNINGS DOCUMENTED, NOT PATCHED; INSTALL/LAUNCH NOT RUN; FRESH SMOKE TEST AND FULL RUNTIME MATRIX PENDING.**
