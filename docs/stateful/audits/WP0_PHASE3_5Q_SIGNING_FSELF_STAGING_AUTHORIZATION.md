# WP0 Phase 3.5Q — signing/fSELF conversion and staging authorization

**Date:** 2026-12-30  
**Repository:** LittleFoxStudios/PS5LM  
**Documentation branch:** `stateful/v0.13.0-restart`  
**Build ID:** `phase35n-compilelink-20261230T033520Z`  
**Target title:** `PPSA99576` only  
**Authorization:** Explicit owner approval received in chat on 2026-12-30.

## 1. Owner authorization

The owner explicitly approved:

**APPROVED:** signing / fSELF conversion and local staging of the existing unsigned WP0 executable for isolated title `PPSA99576` only.

**EXPLICITLY EXCLUDED:**
- ShadowMountPlus ZIP packaging, including any mode-`0755` ZIP.
- Installation/import to the PS5.
- Console launch or execution.
- Editing `/data/PS5LM/env.txt` or any application environment/configuration.
- Any modification to production title `PPSA99575` or production checkout `D:\\CODEX\\PS5LM`.
- WP1 or production Stateful integration.

This is authorization for signing/conversion and local staging only. It does not authorize downstream installation or runtime testing.

## 2. Input artifact identity

The approved input is the unsigned ELF produced by Phase 3.5N:

- Build ID: `phase35n-compilelink-20261230T033520Z`.
- Owner-reported path: `/home/josh/src/PS5LM-wp0/build/wp0-phase35n-compile-link/phase35n-compilelink-20261230T033520Z/artifacts/llvm-pie.elf` (confirm the actual directory path before running commands).
- Size: 144,975,448 bytes.
- SHA-256: `A1C33BA9C6FCED01209EB8DC069122449A798F094D9F8EC2FF6D912BCB2A9C88`.
- PS5 SDK revision reported for the build: `b83202be73e930050e00de0f1b4d9ec46c0391bf`.
- SDK fork HEAD reported for the build: `88d6e41ec7ee7e76d871ff14cd78b5cc4c8e5989`.

The raw unsigned ELF must be rechecked immediately before signing. If size or hash differs, stop and report; do not sign a different input under this approval.

The source/build worktree identity and pinned llama.cpp revision recorded in Phase 3.5N/3.5O must be rechecked read-only before execution.

## 3. Execution constraints

Before mutation, inspect read-only the exact Native Tool command(s), staging directory and title metadata that will be used. Do not invoke an all-in-one WP0 build script if it would also rebuild, clean, package/ZIP, sign unrelated outputs, edit configuration, install or launch.

Run only the narrow operations required to:
1. Convert/link the approved unsigned ELF into the SDK's expected intermediate SELF/ELF form, if required by the documented PS5 SDK flow.
2. Sign/fSELF-convert the result for title `PPSA99576`.
3. Stage the signed output and only the required title metadata/assets into the isolated WP0 staging directory.

Do not guess tool flags. Use the exact SDK/Native Tool syntax established by the existing WP0 build script or prior verified build logs. Record exact commands and tool versions. Preserve the original unsigned `llvm-pie.elf` unchanged.

If the known staging process would delete/recreate a directory, write outside the isolated WP0 build output, change application configuration, create a ZIP, install or launch, stop before that operation and report the blocker.

## 4. Required evidence

Return:
- Pre-operation source root HEAD, branch and Git status.
- Pinned llama.cpp HEAD/status.
- SDK revision, fork HEAD, Native Tool path/version and hash if available.
- Exact input ELF path, size and SHA-256 immediately before signing.
- Exact conversion and signing command lines.
- Exit codes and complete logs, including warnings/errors.
- Output inventory with paths, byte sizes, file classifications and SHA-256.
- Confirmation that staged title ID is exactly `PPSA99576`.
- Read-only inspection of resulting SELF/fSELF metadata and title layout.
- Recomputed hash of original unsigned ELF after operation, proving it was not modified.
- Before/after Git status and confirmation pinned submodule is unchanged.
- Explicit flags: `SIGNED=YES`, `FSELF_CONVERTED=YES` (if applicable), `STAGED=YES`, `ZIP_PACKAGED=NO`, `ENV_EDITED=NO`, `INSTALLED=NO`, `PS5_LAUNCHED=NO`.
- Confirmation production `PPSA99575` and `D:\\CODEX\\PS5LM` were not accessed for mutation.

Do not overstate SELF/fSELF status: record the exact output type and Native Tool result. If conversion or signing is not required by the actual SDK flow, document that from inspected toolchain evidence rather than silently skipping it.

## 5. Stop conditions

Stop immediately if:
- The input hash/size is wrong.
- Build/SDK/source identity differs from the approved Phase 3.5N record.
- The staging target cannot be unambiguously confined to `PPSA99576`.
- Any command would create the ZIP, install, launch, edit environment/configuration or alter production files.
- The signing tool reports warnings/errors or a non-zero exit code.
- The resulting output identity/type is ambiguous.

No cleanup, blanket staging, `git clean`, reset, submodule reset, source edits or unrelated builds.

## 6. State and next gates

**Authorization received; execution not yet reported.**

After the signed/staged artifacts are returned, independently audit hashes, SELF/fSELF type, title metadata, required assets and exact file inventory.

Only after that audit may the owner consider a separate approval for ZIP packaging if needed. Installation/import and PS5 launch each require their own separate explicit approval.

The unsigned ELF must never be installed or launched. Production title `PPSA99575` remains protected. The 16 configuration combinations, 40 lifecycle cycles, corrected model load, sequence clone/M4/generation/cleanup, total GPU allocation stability and APR hardware activity remain unverified.
