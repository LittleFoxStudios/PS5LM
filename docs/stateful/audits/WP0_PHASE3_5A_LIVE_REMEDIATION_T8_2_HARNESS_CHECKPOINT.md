# WP0 Phase 3.5A — live llama.cpp normalization and T8.2 harness overlay checkpoint

**Date:** 2026-12-29  
**Repository:** LittleFoxStudios/PS5LM  
**Documentation branch:** stateful/v0.13.0-restart  
**Branch head before this checkpoint:** 6dfc702c6a9614fa7c2c5b04b73203c212fb1d5c  
**Frozen WP0 parent/root HEAD:** 03eaf691c1012f8d4d99e8107eeef0db5ae8151e  
**Pinned llama.cpp gitlink/HEAD:** d2bceda3de6d61429b885f4f012bc983c6dcfd50  
**Live WSL root:** /home/josh/src/PS5LM-wp0  
**WP0 title:** PPSA99576; production title remains PPSA99575.

## 1. Outcome

**Live llama.cpp patch normalization: PASS.** The owner rechecked the complete recovery backup immediately before mutation, confirmed the current 64-entry stamp and matching live state hash, then ran the frozen actual scripts/apply-patches.sh against the live WP0 llama.cpp submodule using exactly 52 base patches + 10 fleet patches + the T8.2 canonical probe patch. The helper exited 0. The resulting 63-entry stamp/order, state hash, canonical and r32 reverse-checks, seven regenerated untracked-file hashes, T9 diffstat and normalized T9 post-status all passed.

**T8.2 package: PASS.** All 19 internal package manifest entries verified. The DDS external reference matched directly. The param.json external reference mismatch was explained by line endings: the local WSL LF bytes hash to 08E7475E...A8250B6, and conversion to the package's Windows CRLF representation hashes to the expected 8DDA6B81...1D2D4AB. The JSON content matches; no asset or parameter file was modified.

**T8.2 harness overlay: PASS.** All 10 manifest-managed harness files were copied over the stale WSL harness and then independently verified against the package manifest. The pre-existing wp0_probe.h and WP0_README.md, neither of which is in the T8.2 package manifest, were preserved byte-for-byte. The root Git status outside ps5/wp0_harness/ was unchanged by the overlay.

**Build / CMake / install / console launch: NOT RUN.** The current gate is now read-only build-input/preflight review. Cross-build is not yet authorized. WP0 remains STOPPED at the pre-build gate.

## 2. Live llama.cpp normalization

The owner-run command revalidated the backup manifest (16/16 entries) and exact source parity immediately before invoking the helper:
- Backup: /home/josh/backups/wp0_pre_remediation_20261229T063953Z.
- Backup SHA-256 manifest: all 16 listed files reported OK.
- Harness, stamp, index and helper comparisons passed.
- HEAD, porcelain-v2 status, tracked binary diff, staged diff and unstaged diff matched the backup.
- All seven untracked paths and their archived bytes matched the backup.

The live pre-mutation stamp had 64 entries:
- #63 stale probe blob 93b512fd12382d9aaeb0ff265e12975690dff3cd.
- #64 separate r32 blob 51f8e7e7310e0a62eb5377fbed9ea238fc40c7ac.
- The live state() hash matched the stamp first line.

The owner invoked the exact frozen helper identity 25681fbdeed199d9e46b6729c8a86987433c2b57 against /home/josh/src/PS5LM-wp0/third_party/llama.cpp with:
- 52 files from patches/*.patch;
- 10 files from patches/fleet/*.patch;
- exactly one final canonical WP0 probe patch, blob f37cf194bc2e5bf9898ef89b0e5dfd7ef4899f28.

Observed output:
- LIVE_HELPER_EXIT=0
- NEW_STAMP_COUNT=63
- PATCH_ORDER_AND_HASHES=PASS
- NEW_STATE_MATCHES_STAMP=PASS
- CANONICAL_REVERSE_CHECK=PASS
- R32_REVERSE_CHECK=PASS
- UNTRACKED_FILE_VERIFICATION=PASS
- T9_DIFFSTAT_PARITY=PASS
- T9_POST_STATUS_PARITY=PASS
- Final HEAD remains d2bceda3de6d61429b885f4f012bc983c6dcfd50.

The seven regenerated files match their independently expected SHA-256 values:
- ggml/src/ggml-rpc/park.h: 49F2A2ED2F52F9B2B5BD7A1B3B8FFD2ADC90A9A80E190B2A7AB99066FE64AA59
- ggml/src/ggml-vulkan/ggml-vulkan-uma.h: 4A1606F78CED6C0198178400B3B0A55D43A0C178094842ABEAA5CCD09E85DBB4
- models/templates/openbmb-MiniCPM-V-4.7-1B.jinja: C4531CACBF2A0AB65170433D7A4F371D11B7599CF96C04B192E6372432636C70
- tools/server/server-disk-io.h: 2BCA30768C2B72C89B0A4AA69D54939824B60874154ACED0A9A051B26BF97107
- tools/server/server-introspect.cpp: 9F9B5184A4BD1C6025795F7C1956850B0AEFE4A67BD0052FD4BCB818B1EEEC6B
- tools/server/server-introspect.h: E37F697E13460906B0CE44DCC9AB8C3371F3ED7B9A6ACC6D5A7831C470191C08
- tools/server/server-park.h: 2C20D1499728E1A51A5D7442A80A29A3CA0AB8A11C1F9086926C58C51EB4B427

The diffstat is exactly 83 files changed, 19,729 insertions and 1,001 deletions. The T9 status comparison passes after excluding exactly four unrelated UI configuration modifications that were already present in T9's pre-status. This is the same baseline adjustment reconciled in the preceding disposable helper checkpoint.

The actual helper log is at:
/home/josh/rehearsals/wp0_patch_replay_20261229T065158Z/live-helper-replay.log

## 3. T8.2 harness package verification

The owner-run sha256sum -c verified all 19 internal package entries from SCRATCH/T8_2/SHA256SUMS.txt, including documentation/manifest files and the 10 files under wp0_harness/. All 19 reported OK.

The external package references were also reconciled:
- third_party/ps5-homebrew-ui/sce_sys/pic1.dds matched the expected SHA-256 3C3AD6E69C1689A61AEFF3833DEDD7395BED229710A06D0220E1C5B892535850.
- ps5/app/sce_sys/param.json local LF SHA-256 was 08E7475EB8806C26FA3B27638B60D5596B4B185FC8E04B01302E73B92A8250B6; after CRLF normalization its SHA-256 was exactly the package's expected 8DDA6B81608F752859A59FF89216DBDB305ACA0DACCF4F1ED7645EC211D2D4AB. JSON content parity passed. No file was rewritten.

## 4. Probe-header compatibility and preservation

T8.2's package manifest does not contain wp0_probe.h, but the T8.2 wp0_harness.cpp includes it and the patched llama.cpp translation units include it too. The existing WSL header was therefore retained rather than deleted or reconstructed.

Read-only comparison confirmed:
- All five probe functions invoked by T8.2 are declared in the existing header and defined in the normalized llama.cpp source.
- The canonical patch's referenced wp0_fkvr_info, wp0_kpool_seq_info, wp0_seq_fingerprint and wp0_graph_alloc_stats members match the existing header's member layout and field names, including the graph-allocation fields.
- The canonical patch's methods that fill Kpool and sequence fingerprint structures write the fields declared by the retained header.
- The existing header's SHA-256 before overlay was 6483a5bb5ec717587ec8198a427a55e63b7262ffa8f4fa0ba26b7fd73e2c7aba.
- Its SHA-256 after overlay remained the same.

The legacy WP0_README.md was also outside the T8.2 manifest and preserved byte-for-byte (pre-overlay hash 2f3c66628ab160ed68146bc5f937ec149688dabac0edf9bbed69032e0f98fa7d).

## 5. T8.2 harness overlay results

The existing harness first matched the backup exactly. Then the owner copied only the contents of the T8.2 wp0_harness/ directory over the existing directory (no recursive deletion or replacement of the whole directory). The resulting ten manifest-managed files passed independent destination checksum verification:

- CMakeLists.txt
- build-wp0-ps5.sh
- patches/wp0-probe-hooks-canonical.patch
- patches/wp0-probe-hooks-r32.patch
- patches/wp0-probe-hooks.patch
- tests/test_wp0_review.py
- tests/wp0_harness_safety_test.cpp
- wp0_build_support.py
- wp0_harness.cpp
- wp0_harness_safety.hpp

Observed output:
- DESTINATION_MANIFEST=PASS
- DESTINATION_FILES=10
- PROBE_HEADER_PRESERVED=PASS
- LEGACY_README_PRESERVED=PASS
- REQUIRED_T8_2_FILES_PRESENT=PASS
- OUTSIDE_HARNESS_UNCHANGED=PASS
- T8_2_HARNESS_OVERLAY=PASS
- LLAMA_PATCH_COUNT=63
- BUILD_NOT_RUN=YES
- CONSOLE_INSTALL_NOT_RUN=YES

## 6. Scope, safety and remaining gates

The only live mutations in this remediation were:
1. the approved apply-patches.sh reset/clean/replay against the WP0 llama.cpp submodule;
2. the ten-file T8.2 manifest-managed harness overlay.

The backup directory remains preserved. Production checkout and title PPSA99575 were not targeted. WP0 root parent HEAD remains frozen at 03eaf691c1012f8d4d99e8107eeef0db5ae8151e; llama.cpp remains pinned at d2bceda3de6d61429b885f4f012bc983c6dcfd50.

No CMake configure, compiler invocation, build, packaging, title install, PS5 launch or matrix test was run. The next gate is a read-only execution of the T8.2 build-support preflight subcommand with its manifest output directed outside the WP0 root, plus host-only Python regression tests. The preflight subcommand hashes and inventories the inputs and calls tool-version / SDK archive checks; it writes a pre-build manifest only to the supplied temporary output directory. It does not invoke the patch helper, CMake, compiler, linker or packager.

After review of those results, a separate explicit owner approval is required before the PS5 cross-build. Packaging, installation, launch, the 16 parameter combinations, 40 lifecycle cycles, total GPU allocation stability, APR hardware activity and production Stateful integration remain separate gates.

Preserve the WP0 objective: RAM-resident sequence clone only (preserve seq0, clone to seq1, append temporary M4, generate on seq1, remove seq1, prove seq0 unchanged). No SSD/disk-backed sequence snapshots. Konvo remains canonical story-state owner; PS5LM remains inference/runtime only.

**Final disposition: LIVE LLAMA NORMALIZATION PASS; T8.2 HARNESS OVERLAY PASS; BACKUP PRESERVED; BUILD AND CONSOLE INSTALL NOT RUN; WP0 AT READ-ONLY PREFLIGHT GATE.**
