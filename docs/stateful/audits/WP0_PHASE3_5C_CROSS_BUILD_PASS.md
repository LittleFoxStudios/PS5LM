# WP0 Phase 3.5C — isolated PS5 cross-build and title staging pass

**Date:** 2026-12-29  
**Repository:** LittleFoxStudios/PS5LM  
**Documentation branch:** stateful/v0.13.0-restart  
**Branch head before this checkpoint:** 5e4c7abcc8b518b41a02c49831d91cb1ce4bcbe3  
**Frozen WP0 parent/root HEAD:** 03eaf691c1012f8d4d99e8107eeef0db5ae8151e  
**Pinned llama.cpp gitlink/HEAD:** d2bceda3de6d61429b885f4f012bc983c6dcfd50  
**WP0 title:** PPSA99576; production title remains PPSA99575.

## 1. Outcome

**Isolated WP0 cross-build: PASS.** The owner ran the guarded T8.2 build script using build ID `wp0-phase35b-20261229-01`. The script completed with `BUILD_EXIT=0` and `TEE_EXIT=0`. The final manifest reported `stage=complete`, `title_id=PPSA99576`, and `provenance_valid=True`.

**Pre-build provenance: PASS.** The final pre-build manifest reported:
- `pre_build_status=valid`
- `validation_valid=True`
- `validation_errors=0`
- Build ID `wp0-phase35b-20261229-01`

The post-patch llama manifest was generated for the same build ID.

**Worktree/submodule preservation: PASS.**
- Root status comparison before and after the cross-build: `ROOT_STATUS_UNCHANGED=PASS`.
- llama.cpp HEAD after the build remained `d2bceda3de6d61429b885f4f012bc983c6dcfd50`.
- Production checkout/title `PPSA99575` was not targeted.
- The earlier approved local test-fixture correction remains the intentional WP0 harness worktree change; the status equality only says the build did not introduce another status difference.

**Title staging and signing: PASS as represented by the final manifest.** The build script's completed path includes llama/ggml configuration and compilation, WP0 object compilation, linking, PS5 ELF conversion, SELF signing, staging `eboot.bin`, `param.json`, `libc.prx`, `icon0.png`, and `pic1.dds`, then final provenance/hash verification. The owner-reported final manifest has `stage=complete` and `provenance_valid=True`. This does not mean the title has been installed on the console.

**Install / console launch: NOT RUN.** The owner explicitly reported `INSTALL_NOT_RUN=YES` and `CONSOLE_LAUNCH_NOT_RUN=YES`.

## 2. Exact build identity and paths

- WP0 root: `/home/josh/src/PS5LM-wp0`
- WP0 root HEAD: `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`
- WP0 branch: `wp0/sequence-clone-harness`
- llama.cpp HEAD: `d2bceda3de6d61429b885f4f012bc983c6dcfd50`
- Build ID: `wp0-phase35b-20261229-01`
- Build output: `/home/josh/src/PS5LM-wp0/build/wp0-ps5-r32/wp0-phase35b-20261229-01`
- Console/log capture: `/home/josh/wp0_crossbuild_qiAgF8/build-console.log`
- Final title staging directory (from T8.2 build script convention): `/home/josh/src/PS5LM-wp0/build/wp0-ps5-r32/wp0-phase35b-20261229-01/title/PPSA99576`

The pre-build guard verified the frozen root HEAD/branch and llama.cpp HEAD. It independently recomputed llama.cpp's working-state hash against the patch stamp and compared the exact 63 expected patch hashes/order (52 base + 10 fleet + canonical WP0 probe patch). It reported `PATCH_ORDER_AND_HASHES=PASS`, `PATCH_STATE_MATCH=PASS`, and `PATCH_HELPER_EXPECTED_ACTION=NO_OP` before invoking the build script. The script's own build preflight then returned valid.

## 3. Final manifest and artifact evidence reported by owner

Owner-reported final manifest:
- `stage=complete`
- `build_id=wp0-phase35b-20261229-01`
- `title_id=PPSA99576`
- `provenance_valid=True`

Artifact entries:

| Artifact | Size (bytes) | SHA-256 |
|---|---:|---|
| `llvm_pie_elf` | 144,974,720 | `6AA4C0B1C9E2C5CB5746B5B1D3208D4B3BD21943E3400E674CCEFA1B29EADD52` |
| `eboot_elf` | 67,065,368 | `5A05F1A23BFC1D0D501AE4867E84E1D2ED4B99FAEC43EED59AD5519BB4D30C69` |
| `produced_eboot_bin` | 66,482,303 | `170E20D92285FA4A5C2644CD0163C8F545BD470A84DCC10943B51CEE9863C62B` |
| `staged_eboot_bin` | 66,482,303 | `170E20D92285FA4A5C2644CD0163C8F545BD470A84DCC10943B51CEE9863C62B` |
| `libc_prx` | 1,284,674 | `E6FF45D16ADF687855CC3B33B0C8A4132B6504360B221E0A34C7E99FB3BA0036` |

Produced and staged `eboot.bin` have identical size and SHA-256 in the final manifest.

Other owner-reported final results:
- `BUILD_EXIT=0`
- `TEE_EXIT=0`
- `ROOT_STATUS_UNCHANGED=PASS`
- `LLAMA_HEAD_AFTER=d2bceda3de6d61429b885f4f012bc983c6dcfd50`
- `INSTALL_NOT_RUN=YES`
- `CONSOLE_LAUNCH_NOT_RUN=YES`

This checkpoint records the supplied command summary and final manifest fields. The full console log and complete JSON manifests remain at the owner WSL paths above; they were not independently read from the owner's filesystem by ChatGPT.

## 4. Scope and remaining acceptance work

The build's completion and provenance manifest do not prove:
- Successful installation or launch on the PS5.
- Fresh model-load/context-init/sequence-clone smoke-test success on the console.
- Completion of all 16 context/output/M4 combinations.
- Completion of 40 lifecycle cycles.
- Total GPU allocation stability.
- APR hardware activity.
- Full WP0 feasibility acceptance.
- WP1 or production Stateful readiness.

The historical first 65,536-context / 8,192-output / 1,024-token-M4 sequence-clone transaction remains a single-case pass only. It is not upgraded by a successful build.

## 5. Next gate

The isolated WP0 build and title staging are complete. Next, perform a read-only audit of the final build manifest, build log, staged title file inventory and SHA-256 values, then prepare the separate PS5 installation and fresh console smoke-test step. Do not install, launch, overwrite an existing title, or touch production title `PPSA99575` until the installation/launch scope is explicitly approved.

Preserve the frozen root HEAD `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`, pinned llama.cpp `d2bceda3de6d61429b885f4f012bc983c6dcfd50`, WP0 title `PPSA99576`, the complete build output and logs. No blanket staging, `git clean`, reset, rebase or submodule reset. No SSD/disk-backed sequence snapshots. Konvo remains the canonical story-state owner; PS5LM remains inference/runtime only.

**Disposition: T8.2 HOST REGRESSION PASS; READ-ONLY PREFLIGHT PASS; WP0 CROSS-BUILD PASS; FINAL MANIFEST PROVENANCE VALID; TITLE PPSA99576 STAGED AND SIGNED; INSTALL AND CONSOLE LAUNCH NOT RUN; RUNTIME MATRIX STILL PENDING.**
