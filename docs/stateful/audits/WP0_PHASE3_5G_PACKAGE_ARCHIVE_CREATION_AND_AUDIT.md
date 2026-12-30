# WP0 Phase 3.5G — title-folder ZIP package creation and independent audit

**Date:** 2026-12-30  
**Repository:** LittleFoxStudios/PS5LM  
**Documentation branch:** stateful/v0.13.0-restart  
**Checkpoint parent:** d1ffe3081c9ad6a006df27e0869646f3352fa2fd  
**WP0 root HEAD (owner-reported):** 03eaf691c1012f8d4d99e8107eeef0db5ae8151e  
**WP0 local work branch:** wp0/sequence-clone-harness  
**Pinned llama.cpp commit (owner-reported):** d2bceda3de6d61429b885f4f012bc983c6dcfd50  
**WP0 title ID:** PPSA99576  
**Production title ID (strictly out of scope):** PPSA99575

## 1. Result

**Package creation and independent archive audit: PASS (owner-reported overall exit code 0).**

The archive was created from the previously verified signed/staged title directory for WP0 PPSA99576. All reported input hashes matched the earlier sign/stage checkpoint. The archive CRC, inventory, metadata, asset integrity and signed EBOOT inspection passed.

This artifact is a **title-folder ZIP archive**, not a Sony .pkg or .fpkg. The owner reports that its structure and Unix mode preservation follow the repository title-folder ZIP release convention in scripts/release-app.sh, which describes a ZIP containing the app title folder plus a SHA-256 sidecar. No Sony package builder was available in the WSL environment. Do not describe this archive as a Sony package or assume a particular console import/install procedure until that path is separately confirmed.

## 2. Source and pre-package identity

Package build ID: review3-pkg-20261230T015449Z.

Staged source title: build/wp0-review3-sign-stage/review3-signstage-20261230T013727Z/title/PPSA99576

Owner-reported pre-package identity:
- Root branch/HEAD: wp0/sequence-clone-harness at 03eaf691c1012f8d4d99e8107eeef0db5ae8151e.
- llama.cpp submodule: d2bceda3de6d61429b885f4f012bc983c6dcfd50.
- wp0_harness.cpp SHA-256: 8F7DEAB01011DC04CAA5783B1762643820087D15C226C9EEF940D78FFC056CC7.
- Unsigned reference llvm-pie.elf: 144,975,336 bytes; SHA-256 D31B6845F2CF87F78D545EB78DE21BFA1FCDE9D1B15024A1DC58230ECC50495C.
- Staged signed eboot.bin: 66,484,159 bytes; SHA-256 D89518278A88F902D6C8A37D20D4EBBA318485FDD8347AA92DAE8C95D78185EC.

The package preflight also reverified the staged libc.prx, icon0.png, param.json and pic1.dds hashes. All matched the preceding sign/stage report.

## 3. Package format and creation

The owner reports that no Sony package builder (orbis-pub-cmd, prospero-pub-cmd, pprpack, pkgfmt, or a donor .pkg) and no zip CLI were installed in WSL. The package was therefore created with Python 3.12.3 standard-library zipfile, using ZIP_DEFLATED compression, Unix create_system=3, and explicit regular-file permission bits. The reported mode preservation matches the repository release script title-folder ZIP convention.

The inspected repository scripts/release-app.sh states that it creates build/release/ps5lm-app-v<version>.zip, containing the app title folder and a SHA-256 sidecar. Its ZIP operation preserves the title directory hierarchy. This is the repository release-archive convention; it is not evidence that the output is a Sony-signed package container.

Output archive: build/wp0-review3-package/review3-pkg-20261230T015449Z/ps5lm-wp0-PPSA99576-review3-pkg-20261230T015449Z.zip

Archive size: **21,211,324 bytes**  
Archive SHA-256: **762FC77BCB8477EF300857316923F54F9AED239A82F2B22758205E3F2D03616E**

A .sha256 sidecar was also created.

## 4. Independent archive validation

Owner-reported checks:
- unzip -t: exit 0, no errors detected.
- Python zipfile.testzip(): CRC pass.
- Inventory: exactly five entries; no PPSA99575 or unrelated file.
- param.json read from inside the archive validated title ID PPSA99576, concept ID 99576, content ID UP9000-PPSA99576_00-PS5LMWP0TEST0001 and title name PS5LM WP0.
- icon0.png and pic1.dds validated directly from the archive.
- Extracted eboot.bin inspected with ps5-native-tool self --inspect: signed plaintext container, 12 segments, authority 0x3100000000000002, integrity valid; inspect exit 0.

| Archive entry | Size (bytes) | Mode | SHA-256 |
|---|---:|---:|---|
| PPSA99576/eboot.bin | 66,484,159 | 0755 | D89518278A88F902D6C8A37D20D4EBBA318485FDD8347AA92DAE8C95D78185EC |
| PPSA99576/sce_module/libc.prx | 1,284,674 | 0755 | E6FF45D16ADF687855CC3B33B0C8A4132B6504360B221E0A34C7E99FB3BA0036 |
| PPSA99576/sce_sys/icon0.png | 13,433 | 0644 | 5C9D1D8BD19B8C1AAF722313E6A1F119F4A3918BD1250DB81D44B48B700C14F6 |
| PPSA99576/sce_sys/param.json | 908 | 0644 | 20AEC9DDBBF640872A5B70098430D9CA03A9B602F55B4308AEBC46FE3CEE502C |
| PPSA99576/sce_sys/pic1.dds | 8,294,548 | 0755 | 3C3AD6E69C1689A61AEFF3833DEDD7395BED229710A06D0220E1C5B892535850 |

## 5. Git/source integrity and scope

Owner-reported before/after checks all passed:
- BRANCH_UNCHANGED=PASS.
- ROOT_HEAD_UNCHANGED=PASS.
- LLAMA_HEAD_UNCHANGED=PASS.
- GIT_STATUS_UNCHANGED=PASS; status remained m third_party/llama.cpp and ?? ps5/wp0_harness/.
- Harness C++ source unchanged.
- Unsigned reference ELF unchanged.
- Package create, archive test, independent audit and SELF inspect all exited 0.
- No warnings reported.

Final owner-reported flags:
- PACKAGED=YES (title-folder ZIP release archive).
- INSTALLED=NO.
- ENV_EDITED=NO.
- PS5_LAUNCHED=NO.

No local WP0 source commit/push was made. This documentation checkpoint does not change the frozen WP0 local branch or the production checkout.

## 6. What remains unverified

1. The exact supported PS5-side method to transfer/import this title-folder ZIP into the WP0 sandbox/title location.
2. Installation or mounting of the staged title on the PS5.
3. Dashboard-launched one-shot environment ingestion and unique log creation.
4. Actual console behavior of open(O_EXCL) and fdopen, including collision and cleanup paths.
5. A fresh REVIEW_3 runtime transaction, clone equivalence, seq0 invariance and seq1 cleanup.
6. All 16 context/output/M4 combinations and 40 lifecycle cycles.
7. Total GPU allocation stability and APR hardware activity.

The historical 2026-12-28 Rev3.2 64K/8K/1K-M4 transaction remains a single-case historical pass only; it is not a fresh runtime result for REVIEW_3.

## 7. Next gate

The package is now created and audited. The next task is a **read-only confirmation of the PS5-side title-folder ZIP import/transfer procedure** and its exact target path. Do not assume it is a Sony .pkg installer.

After confirming the procedure, request separate explicit approval before transferring/importing/installing title PPSA99576. Keep production title PPSA99575, the production checkout, /data/PS5LM/env.txt, and WP1 untouched. Do not launch WP0 until installation is separately approved and the dashboard one-shot runtime configuration is reviewed.

WP0 central objective remains RAM-resident sequence cloning: preserve committed seq0, clone to seq1, append M4 only to seq1, generate on seq1, remove it, and prove seq0 unchanged. SSD/disk-backed sequence snapshots remain out of scope.
