# WP0 Phase 3.5F — REVIEW_3 source, PS5-target compile/link, signed staging and package gate

**Date:** 2026-12-30  
**Repository:** LittleFoxStudios/PS5LM  
**Documentation branch:** stateful/v0.13.0-restart  
**Documentation checkpoint parent:** 6e23fa02be05fd40b90c94832c5cd599fd355780  
**WP0 local root HEAD (owner-reported and recorded in build reports):** 03eaf691c1012f8d4d99e8107eeef0db5ae8151e  
**WP0 work branch:** wp0/sequence-clone-harness  
**Pinned llama.cpp commit:** d2bceda3de6d61429b885f4f012bc983c6dcfd50  
**WP0 title:** PPSA99576  
**Production title (strictly out of scope):** PPSA99575

## 1. Executive checkpoint

Since the Phase 3.5E launch-diagnosis checkpoint, the owner-approved WP0-only dashboard one-shot configuration was implemented in the isolated harness, reviewed through three rounds, copied into the isolated WSL checkout with source hashes verified, tested, compiled for the PS5 target, linked, audited as an unsigned ELF, signed and staged. The installable package operation is the next authorized action, but it has not yet been reported complete. No installation, PS5 environment-file edit or console launch has occurred in this phase.

This is a build-and-staging milestone, **not a fresh PS5 runtime pass** and not final sequence-clone acceptance.

## 2. REVIEW_3 one-shot configuration implementation

The isolated ps5/wp0_harness/wp0_harness.cpp gained environment-driven dashboard one-shot configuration. The source was independently reviewed and corrected over REVIEW_1, REVIEW_2 and REVIEW_3.

### 2.1 Configuration behavior

- PS5LM_WP0_SINGLE_TX accepts only 0 or 1 when CLI --wp0-single-tx has not already selected one-shot mode.
- Explicit CLI one-shot selection takes precedence over the environment flag.
- When one-shot mode is active, PS5LM_WP0_RUN_ID, PS5LM_WP0_LOG and PS5LM_WP0_JSONL can supply run/log identifiers and destinations unless corresponding CLI values were explicitly supplied.
- One-shot requires a non-empty run ID. Environment-driven one-shot requires an explicit environment or CLI run ID; an empty run ID is rejected for either CLI- or environment-selected one-shot mode.
- One-shot environment log destinations must be non-empty, distinct, and not the default destinations. Exclusive creation uses open(O_WRONLY | O_CREAT | O_EXCL) followed by fdopen, with cleanup if the second log cannot be opened.
- When the environment one-shot flag is absent or 0 and CLI one-shot was not supplied, the one-shot run ID/log path variables are ignored so full-matrix defaults remain unchanged.
- The configuration is read after load_env_file and before logger/backend initialization. CLI path/run-ID options retain precedence.

### 2.2 Source and tests

- Final reviewed wp0_harness.cpp: 106,596 bytes; SHA-256  
  8F7DEAB01011DC04CAA5783B1762643820087D15C226C9EEF940D78FFC056CC7.
- WP0_README.md: SHA-256  
  0944CDD3B4EBCB0F95C30CABE5DCAF43B08F0D132805C85239CA8AF592E9AE8D.
- tests/test_wp0_env_oneshot.py: 15,909 bytes; SHA-256  
  2E0ACD4A056EA73D05BC7CA771C3B44D0709EDFC5735D456D3438F611D718991.
- Owner-reported combined suite after the verified README was copied into WSL: **48/48 passed** (26 T8.2 baseline tests + 22 environment one-shot tests; Ran 48 tests, OK).
- The tests provide host-side regression/source-contract coverage; they do not execute the PS5 C++ runtime or prove console libc behavior.

The four initial review issues and the subsequent empty-run-ID edge case were corrected. The package reports record the final source and test hashes above.

## 3. PS5-target compile and link

### 3.1 Compiler identity and harness object

Owner-provided compile report:

- Compiler: Ubuntu Clang 18.1.3.
- Target: x86_64-sie-ps5.
- PS5 SDK revision: b83202be73e930050e00de0f1b4d9ec46c0391bf.
- Compile exit code: 0; zero errors.
- Harness object: 211,304 bytes; SHA-256  
  8393021635E96BEDC90221EDFBD3BAF6EC6D243F9B2EA4EF0F7CC5B245C620CA.

Five warnings were recorded and left unchanged: deprecated llama_batch_init, deprecated llama_batch_free, two deprecated llama_decode calls, and one pre-existing PRIu64/integer-format mismatch. None was reported in the new environment-override or exclusive-log-creation code. Unrelated warning cleanup was deliberately excluded from this patch.

### 3.2 Unsigned linked executable

Owner-provided link-only report:

- Build ID: review3-linkonly-20261230T011421Z.
- Unsigned llvm-pie.elf: 144,975,336 bytes.
- SHA-256:  
  D31B6845F2CF87F78D545EB78DE21BFA1FCDE9D1B15024A1DC58230ECC50495C.
- Link exit code: 0.
- The object file hash matched the standalone compile result byte-for-byte.

### 3.3 Read-only ELF/dependency audit

The owner-provided audit reports:

- ELF64, little-endian, ET_DYN PIE, x86-64 machine.
- No PT_INTERP segment and no .interp section.
- No Linux .so dependency was reported; no RPATH/RUNPATH entry.
- Eight PS5 system module dependencies: libSceAgc.prx, libSceAgcDriver.prx, libSceAmpr.prx, libSceLibcInternal.sprx, libSceNet.sprx, libScePosixForWebKit.sprx, libSceVideoOut.sprx, and libkernel.sprx.
- 349 undefined dynamic symbols were reported. The linked image contains imports such as open, fdopen, close, remove, fopen, and environment access functions.
- The presence/resolution of these imports at link time does **not** prove the behavior of open(O_EXCL) plus fdopen on PS5 hardware.

The unsigned reference ELF was preserved with the exact size and hash above.

## 4. Signing and staging

Owner-provided sign/stage report:

- Build ID: review3-signstage-20261230T013727Z.
- WP0 root branch/HEAD recorded as wp0/sequence-clone-harness / 03eaf691c1012f8d4d99e8107eeef0db5ae8151e.
- PS5 SDK revision: b83202be73e930050e00de0f1b4d9ec46c0391bf.
- Signing/staging tool: ps5-native-tool; SHA-256  
  CEE4D715507CCC892B6DB41692D923B42F23848EC76A259401C2FAB04D4A82E4.
- ps5-native-tool link: exit 0; eboot.elf 67,065,368 bytes; SHA-256  
  1221782D2C2C46C022BAD2E7277533BABCDF40BDEE15AE4BA3F67994DE570576.
- ps5-native-tool self --sign: exit 0; signed eboot.bin 66,484,159 bytes; SHA-256  
  D89518278A88F902D6C8A37D20D4EBBA318485FDD8347AA92DAE8C95D78185EC.
- stage-param and independent parameter/asset validation: exit 0.
- Staged EBOOT matched the signed build output byte-for-byte by size and SHA-256.
- Staged title directory:  
  build/wp0-review3-sign-stage/review3-signstage-20261230T013727Z/title/PPSA99576.
- param.json: title ID PPSA99576, concept ID 99576, content ID UP9000-PPSA99576_00-PS5LMWP0TEST0001, title name PS5LM WP0.
- icon0.png: present, 512×512 PNG.
- pic1.dds: present, 3840×2160, DX10 BC7_UNORM, one mip.

Staged inventory reported:

| File | Bytes | SHA-256 |
|---|---:|---|
| eboot.bin | 66,484,159 | D89518278A88F902D6C8A37D20D4EBBA318485FDD8347AA92DAE8C95D78185EC |
| sce_module/libc.prx | 1,284,674 | E6FF45D16ADF687855CC3B33B0C8A4132B6504360B221E0A34C7E99FB3BA0036 |
| sce_sys/icon0.png | 13,433 | 5C9D1D8BD19B8C1AAF722313E6A1F119F4A3918BD1250DB81D44B48B700C14F6 |
| sce_sys/param.json | 908 | 20AEC9DDBBF640872A5B70098430D9CA03A9B602F55B4308AEBC46FE3CEE502C |
| sce_sys/pic1.dds | 8,294,548 | 3C3AD6E69C1689A61AEFF3833DEDD7395BED229710A06D0220E1C5B892535850 |

The sign/stage report states that the unsigned reference ELF remained intact and that the pre-/post-build root Git status was unchanged: m third_party/llama.cpp and ?? ps5/wp0_harness/. This is not a claim that the local WP0 worktree is clean.

### 4.1 Build-script identity correction

The correct unchanged build-wp0-ps5.sh SHA-256 is:

DCD887AE57826242D345325A79EA9438912432BA7AB2BA1AA702DC2A165FC3EB.

The alternate hash previously quoted in the handoff was a 32+32-character copy/paste splice: the first half came from the build-script hash and the second half came from the REVIEW_3 C++ source hash. Windows staging, WSL, and preserved historical baselines all reportedly contain the correct full hash. No build-script modification or rebuild was required to reconcile it.

### 4.2 Reporting wrapper defect

The sign/stage wrapper's final reporting step exited 1 because it referenced an unbound PRE_BRANCH variable instead of $BRANCH. The report shows the pre- and post-branch values matching, and the individual link/sign/stage/validation operations exited 0. Record this as a reporting-script defect; it did not invalidate the reported artifact checks.

## 5. Scope and non-mutation record

The owner reports:

- SIGNED=YES, STAGED=YES.
- PACKAGED=NO, INSTALLED=NO, ENV_EDITED=NO, PS5_LAUNCHED=NO.
- No production checkout/title changes; production title PPSA99575 remains off-limits.
- No Git branch change, commit or push in the local WP0 worktree.
- The local WP0 root HEAD remained 03eaf691c1012f8d4d99e8107eeef0db5ae8151e.
- The unsigned reference ELF remained preserved.

**Evidence classification:** The file hashes and WSL/PS5 build outputs above are recorded from owner-provided reports. This documentation branch update is separately committed through GitHub; it does not constitute direct access to the owner's WSL filesystem or PS5 console.

## 6. Remaining unknowns and acceptance gates

Not yet demonstrated:

1. Actual PS5 runtime behavior of open(O_WRONLY | O_CREAT | O_EXCL) followed by fdopen, including no-overwrite behavior and error cleanup.
2. Reading the new one-shot environment configuration from the PS5 /data/PS5LM/env.txt file.
3. A fresh dashboard-launched one-shot transaction using this REVIEW_3 signed build.
4. Full matrix: 16 context/output/M4 parameter combinations.
5. Lifecycle stress: 40 cycles.
6. Total GPU allocation stability.
7. Actual APR hardware activity.

The historical 2026-12-28 Rev3.2 transaction at context 65,536 / output 8,192 / M4 1,024 remains a single-case historical PASS. It is not a fresh runtime result for this REVIEW_3 signed/staged build. The second historical pass had no captured terminal transaction record.

## 7. Next step — authorized package creation and audit

The owner has now authorized creation and audit of an installable package from the verified staged WP0 title PPSA99576.

The next operation is limited to:

1. Inspect the exact package command/tool and its inputs.
2. Create the installable WP0 package from the verified staged title.
3. Verify package metadata/title ID, internal file inventory, signed EBOOT identity, sizes, and package SHA-256.
4. Preserve the staged title, signed EBOOT, unsigned ELF reference, logs and prior audit evidence.
5. Return a package-only audit report.

**Explicitly not authorized in this gate:** PS5 installation, editing /data/PS5LM/env.txt, console launch, production title changes, or the 16-case/40-cycle runtime suite. Installation and launch require a separate explicit authorization after package review.

After the package audit passes, request separate approval to install only PPSA99576. The first console run should be a tightly controlled dashboard one-shot smoke test; the runtime configuration must be reviewed before any environment-file edit. Stop on any startup, log creation, model-load, clone, cleanup or seq0-invariance failure.

WP0 remains a feasibility harness only. Do not touch production title PPSA99575, WP1, production Stateful integration, or SSD/disk-backed sequence snapshots.
