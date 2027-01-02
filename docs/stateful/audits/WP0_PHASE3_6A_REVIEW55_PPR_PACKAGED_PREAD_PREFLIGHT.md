# WP0 Phase 3.6A — REVIEW_55 PPR-Packaged PREAD Preflight

**Date:** 2027-01-02  
**Repository / documentation branch:** LittleFoxStudios/PS5LM, stateful/v0.13.0-restart  
**Reviewed parent HEAD:** 4ec457de7686055a6b9b431796648c74884ac022  
**Purpose:** Define the approved read-only REVIEW_55 inspection scope and acceptance requirements for a later PPR-packaged, APR-disabled PREAD smoke test.  
**Status:** REVIEW_55 READ-ONLY PREFLIGHT IS APPROVED. Minimal integration, diagnostic builds, package creation, installation, launch and APR activation are NOT authorized by this record.

## 1. Executive disposition

The accepted five-stage route is:

1. REVIEW_55 read-only PPR packaging and APR-disabled PREAD preflight.
2. Minimal WP0 PPR integration: exact model-path allowlist, tests and reproducible PPR build/staging procedure.
3. PPR package build, installation and bounded launch on PPSA99576 with APR explicitly disabled.
4. APR lifecycle remediation based on REVIEW_52/REVIEW_53 and closure of Sony native API gates NG-1–NG-8.
5. APR activation proof and matched PREAD-versus-APR validation, only after Stage 4 passes its independent gates.

Only Stage 1 is authorized here. Stages 2–5 require separately scoped owner approval. This record does not authorize source changes, test execution, a diagnostic build, signing, packer execution, package creation, transfer, installation, console launch or another hardware run.

PPR installation and model access do not themselves submit native APR commands. A PREAD-only smoke test can therefore precede lifecycle remediation **only after REVIEW_55 verifies that the exact WP0 build contains and obeys the disable guard and that every APR submit path is unreachable while disabled**.

## 2. Verified GitHub source facts

ChatGPT independently retrieved the following files from the active development branch and upstream cobanov/PS5LM main. Their Git blob SHA-1 identifiers match exactly:

| File | Git blob SHA-1 |
|---|---|
| tools/pprpack/Makefile | 52b4cb3d96adf2979a20323fdc2167054a956da5 |
| tools/pprpack/README.md | 75f9cad34913a5e2006f5c9043c58aefdf8fd0ff |
| tools/pprpack/crypto.c | c8b12f31691d8e2054607ba2be605e5e4bd5f6f6 |
| tools/pprpack/crypto.h | ded69360e4a17477d1351576eff969ecf1f0ba14 |
| tools/pprpack/pprpack.c | cb865a6ed8f3490b07660fa8e0425886b49075f7 |
| tools/pprpack/pprpack.py | 01d48716071ba131167aeb937d04444cfdf4ab04 |

This closes remote source presence/provenance for the six files. It does not independently prove the bytes in the owner's local D:\CODEX checkout, local SDK/toolchain readiness, a generated PPR eboot, donor availability, or working firmware 13.60 installation.

The active branch's scripts/build-app.sh (blob 1ca0d1b67432bbefa6175c6ac55f1da952db6c57) contains separate signing commands for the normal eboot.bin and PPR-specific eboot-ppr.bin at lines 329–330. The PPR output is distinct from the ordinary title eboot. The script's presence does not prove that the exact WP0 diagnostic ELF has a corresponding PPR eboot.

Relevant source references:

- [pprpack README](https://github.com/LittleFoxStudios/PS5LM/blob/stateful/v0.13.0-restart/tools/pprpack/README.md)
- [build-app.sh PPR and normal SELF outputs](https://github.com/LittleFoxStudios/PS5LM/blob/stateful/v0.13.0-restart/scripts/build-app.sh#L329-L330)
- [APR disable guard in patch 0041](https://github.com/LittleFoxStudios/PS5LM/blob/stateful/v0.13.0-restart/patches/0041-ps5-apr-prefetch.patch#L231-L235)
- [MoE read counters in patch 0040](https://github.com/LittleFoxStudios/PS5LM/blob/stateful/v0.13.0-restart/patches/0040-moe-stream.patch#L180-L190)
- [MoE read counter updates](https://github.com/LittleFoxStudios/PS5LM/blob/stateful/v0.13.0-restart/patches/0040-moe-stream.patch#L1095-L1107)
- [POSIX pread implementation](https://github.com/LittleFoxStudios/PS5LM/blob/stateful/v0.13.0-restart/patches/0040-moe-stream.patch#L275-L324)
- [APR-disabled fallback routing in patch 0041](https://github.com/LittleFoxStudios/PS5LM/blob/stateful/v0.13.0-restart/patches/0041-ps5-apr-prefetch.patch#L657-L679)
- [Turbo APR-active guards in patch 0042](https://github.com/LittleFoxStudios/PS5LM/blob/stateful/v0.13.0-restart/patches/0042-ps5-apr-turbo.patch#L5282-L5309)

## 3. REVIEW_55 read-only inspection scope

Inspect the designated diagnostic checkout and existing evidence only. Do not create or modify staging files.

### 3.1 PPR packer and donor/modulus inputs

- Verify the six local tools/pprpack files against the remote Git blob identities above; report exact local hashes and file sizes.
- Compare the native C packer and Python packer interfaces and dependencies. Identify which route is intended for this package; do not assume the two implementations are interchangeable.
- Determine whether the native C packer's required donor PKG, modulus input, title/ContentID and fixed passcode assumptions can be satisfied. The C implementation's all-zero passcode behavior must be reconciled with the donor's actual requirements; do not infer compatibility.
- Determine whether the Python route's pkgfmt dependency and PKGFMT_DIR are present from existing records.
- Record donor/modulus file presence, provenance, sizes and appropriate hashes without printing passcodes, private key material or unrelated credentials. Do not upload secret material.

### 3.2 Exact WP0 executable provenance

- Identify the exact WP0 diagnostic ELF and the exact normal eboot.bin produced from it, using existing manifests and hashes.
- Determine how the PPR SELF magic 0xEEF51454 is applied to that exact ELF and whether an existing matching eboot-ppr.bin is already present.
- Distinguish the generic scripts/build-app.sh PPR output from the WP0 diagnostic output. A PPR eboot from a different build is not an acceptable substitute.
- Inspect the intended package entrypoint/staging name and --eboot-last behavior. Produce a proposed manifest only.
- Confirm title metadata targets PPSA99576 only. PPSA99575 remains protected.

No build or signing tool may be invoked. Do not create eboot-ppr.bin.

### 3.3 WP0 model-path and model-identity dataflow

Trace the complete model path from CLI/config parsing through final configuration, path validation, model open, file identity checks and APR resolver input.

The proposal remains an exact two-literal allowlist for the same pinned model:

- /data/PS5LM/models/Qwen4-35B-A3B-RP-Uncensored.i1-IQ2_XS.gguf
- /app0/models/Qwen4-35B-A3B-RP-Uncensored.i1-IQ2_XS.gguf

Preserve the existing filename, expected byte size, SHA-256 validation, and rejection of every other path. Identify every source location requiring a change and provide a minimal unified diff as text only. Do not apply it.

### 3.4 Exact APR-disabled control-flow audit

The tracked patch 0041 checks LLAMA_APR_DISABLE at the start of ps5_apr_engine::init(), logs the explicit disable message, and returns before APR filepath resolution and Direct Memory allocation. The patch also declares the engine inactive by default. Patch 0042's asynchronous read entry points check the engine's active state before using APR-specific paths.

For the exact WP0 diagnostic source/build, verify:

- The relevant 0041 and 0042 changes are actually present in the source used for the diagnostic ELF.
- LLAMA_APR_DISABLE is read before every APR resolver call and before any native APR submission can become reachable.
- All synchronous and asynchronous APR submit paths are gated by the same inactive state; no alternate path bypasses it.
- The ordinary non-APR path reaches read_at()/pread_full() for the packaged model when moe_stream remains enabled.
- The resulting PPR eboot plan uses the exact same diagnostic ELF and preserves that control flow.

**Critical distinction:** the APR engine object/model teardown still occurs. The intended disabled path prevents outstanding native APR work, not ordinary destruction. A clean disabled-mode process exit does not validate REVIEW_52 scheduler-error exits, active-DMA teardown, fatal abort, or monitor force-kill behavior.

If the exact WP0 build's disable guard or all-submit-path gating cannot be proved, Stage 3 is NO-GO.

## 4. Stage 3 evidence requirements — APR-disabled PREAD smoke test

These are acceptance requirements for a future, separately approved test. They do not authorize that test now.

### 4.1 Layer A — logical MoE read requests

The tracked patch 0040 defines MoE statistics including misses, read_calls, read_ranges and read_bytes, updates the file-read counters in the expert-fill path, and emits an INFO-level read-from-file summary when streaming is enabled. The counter declarations and updates in the retrieved patch are not visibly wrapped in a separate compile-time debug guard. Nevertheless, exact WP0 source/build provenance and runtime availability remain UNVERIFIED.

Before relying on Layer A, REVIEW_55 must establish that the exact diagnostic source and ELF contain this instrumentation and that the relevant MoE streaming/statistics path is enabled. If it is absent or unavailable, mark Layer A UNAVAILABLE; do not interpret missing counters as zero reads. Adding instrumentation would require separate source/build approval.

The later Stage 3 run must use:

- A fresh process and newly loaded model/cache instance.
- A cold in-process MoE expert cache so expert misses and file-read requests are meaningful.
- Positive expert misses and positive read_calls, read_ranges and read_bytes.

A fresh process is not proof of a cold OS/filesystem page cache. Do not claim cold storage-cache behavior unless separately controlled and measured. The existing stats_file values are cumulative for the cache object's lifetime, not an M4-only decomposition.

### 4.2 Layer B — actual POSIX pread execution

Logical read counters show that the MoE cache requested file reads; they do not prove that the OS executed pread syscalls.

REVIEW_55 must first determine, from existing tools and records, whether a reliable firmware 13.60 syscall-tracing mechanism can observe pread calls for the actual GGUF file descriptor and report successful bytes. Do not assume strace, ktrace, or another tracer is available or can attach correctly.

Preferred evidence is a trace filtered to the packaged GGUF file descriptor/path, showing successful pread calls and positive returned-byte totals.

If no reliable existing tracer is available, a narrowly scoped counter at the actual POSIX pread() call inside pread_full() is the proposed fallback. That would count successful syscall invocations and returned bytes for the model file; it is not part of this read-only authorization. It requires a separate diagnostic source/build approval and a distinct, fingerprinted diagnostic ELF before Stage 3 can claim actual PREAD execution.

If neither method is available, Layer B remains UNVERIFIED and the PREAD smoke test cannot claim that PREAD activity was demonstrated. Do not substitute throughput similarity, file-read request counters, or timing inference.

### 4.3 Logging and negative evidence

The relevant patch messages use LLAMA_LOG_INFO, including:

- PS5 APR disabled via LLAMA_APR_DISABLE
- PS5 APR resolved file
- PS5 APR unavailable for file ... falling back to pread
- PS5 APR active

Before interpreting message absence, verify the effective runtime log threshold and the actual log sink/capture method. Capture complete process logs from before model initialization through shutdown, with INFO messages enabled and retained.

Required disabled-mode evidence:

| Check | Required evidence |
|---|---|
| Disable guard taken | Explicit PS5 APR disabled via LLAMA_APR_DISABLE message present |
| Resolver bypassed | No resolved-file or resolver-failure/fallback messages, with complete INFO capture |
| APR activation | No PS5 APR active message |
| Native submissions | Source-to-binary control-flow proof that submit paths are unreachable while disabled; any available counters are supporting evidence only |
| MoE requests | Positive misses, read_calls, read_ranges and read_bytes when Layer A is available |
| Actual PREAD | Positive successful model-file pread calls/bytes from Layer B |
| Model identity | Exact expected size and SHA-256 verified |
| Packaged model path | Model opened from /app0/models/<exact pinned filename> |
| Streaming | moe_stream remains enabled |
| Bounded inference | Completes without allocator, device-loss, graph or model-read errors |
| Clean process exit | Graceful normal shutdown with recorded exit result; no crash, hang, or forced kill |

A zero/uninitialized APR counter is not proof of a disabled engine. The disable message plus verified early-return and all-submit-path guards are the primary disabled-state evidence. Counters are supplementary only.

### 4.4 Clean process exit qualification

The bounded test should gracefully stop the process after inference and record the normal exit result. It must not use force-kill as the success path.

With APR disabled, the engine object's destructor/shutdown still runs, but the early-return route should leave no submitted native APR commands pending. This checks ordinary disabled-mode teardown. It does not test the REVIEW_52 scheduler-error path under active APR, nor prove DMA drain on fatal abort or process force-kill.

## 5. Five-stage route and approval boundaries

| Stage | Scope | Status |
|---|---|---|
| 1. REVIEW_55 | Read-only donor/modulus, local source provenance, exact WP0 ELF/PPR eboot, staging, path validation, instrumentation, logging and PREAD-evidence feasibility | APPROVED READ-ONLY ONLY |
| 2. Minimal PPR integration | Exact /data + /app0 allowlist, tests and reproducible WP0 PPR build/staging route | PROPOSED; separate implementation approval required |
| 3. PPR build/install/launch with APR disabled | PPR package under PPSA99576, APR disabled, moe_stream retained, packaged PREAD path and bounded clean-exit smoke test | PROPOSED; separate build/package/install/launch approval required |
| 4. APR lifecycle remediation | REVIEW_52/53 ownership, command ledger, idempotent retirement, error handling, shutdown, quarantine, and Sony NG-1–NG-8 | DESIGN CANDIDATE; implementation and tests require separate approval |
| 5. APR activation proof | Resolver success, native command submissions/completions and actual DMA, followed by matched benchmarking | NOT AUTHORIZED; only after Stage 4 acceptance and API gates close |

Stage 3 is intentionally before Stage 4 because it must remain a PREAD-only test. If REVIEW_55 cannot prove APR remains disabled for the exact diagnostic binary, Stage 3 must wait until that control-flow gap is resolved.

## 6. Remaining unknowns

- Exact local diagnostic source and build provenance; exact WP0 ELF and matching PPR eboot.
- Local donor and modulus availability/provenance and the correct packer variant/passcode assumptions.
- Whether the existing environment supports reliable model-FD syscall tracing.
- Whether the exact WP0 build exposes the MoE instrumentation and INFO logs.
- Effective runtime log level and complete capture sink.
- Firmware 13.60 PPR install route, ShadowMount+/kstuff compatibility, PlayGo metadata, destination storage, and rollback.
- Exact /app0 model path acceptance and final-path hash/size validation.

Issue #164 is an external firmware 13.00 report, not proof of PPR install compatibility on this firmware 13.60 console.

## 7. Actions and limits

This record authorizes only the read-only REVIEW_55 inspection in Stage 1 and the documentation checkpoint that records its scope. It does not authorize:

- Editing WP0 source, headers, tests, build scripts, env.txt, app-args.txt, or runtime configuration.
- Running tests or building a diagnostic executable.
- Running make, pprpack, pprpack.py, signing tools, or package builders.
- Creating the PPR staging tree, package, or eboot-ppr.bin.
- Transferring or installing a package, changing mounts/services, launching PPSA99576, or performing console cleanup.
- Additional PREAD/APR hardware runs or APR activation.
- Accessing or modifying PPSA99575 or the protected production worktree /home/josh/src/PS5LM-wp0.

Gemini is a local-file reviewer only and does not independently verify GitHub state. ChatGPT independently verifies remote GitHub branch/commit and tracked-source facts. No local WSL files, donor/modulus bytes, exact WP0 ELF, SDK, or physical console were inspected by ChatGPT for this record.

## 8. REVIEW_55 deliverable

Return a read-only report with:

- FACT / OWNER-REPORTED / EXTERNAL REPORT / INFERENCE / PROPOSAL / UNVERIFIED labels.
- Local file presence, exact sizes and hashes; no secrets or passcodes.
- Exact WP0 diagnostic ELF and matching PPR eboot provenance or a clear blocker.
- Donor/modulus and chosen packer route feasibility.
- Proposed PPR package manifest and title metadata; no staging tree created.
- Exact model-path dataflow and proposal-only minimal diff.
- Exact APR-disable guard and all-submit-path reachability proof for the WP0 source/build.
- Layer A instrumentation availability, cold expert-cache discipline, Layer B syscall-trace feasibility/fallback approval requirement, and INFO log capture proof.
- Firmware 13.60 install/storage/rollback assessment and exact next blockers.

**Final REVIEW_55 verdict:** READ-ONLY PREFLIGHT COMPLETE / BLOCKED / PARTIAL, with each gate separately classified. A successful REVIEW_55 report is not permission to implement, build, package, install, launch, or activate APR.


## 9. Corrected packaging-route finding — donor/modulus are not global prerequisites (2027-01-02)

The original REVIEW_55 inspection scope focused on the repository's native `tools/pprpack` implementations and correctly asked whether their donor/modulus assumptions could be satisfied. The later bounded local scan reported neither input in the scanned trees. **That result is specific to those packer implementations; it does not prove all PPR title-package routes require a donor PKG or modulus.** Any wording above that might be read as a project-wide packaging blocker is superseded by this correction.

**EXTERNAL REPORT:** [cobanov/PS5LM issue #164](https://github.com/cobanov/PS5LM/issues/164) reports a working PPR-packaged title on firmware 13.00 / kstuff-ng 1.04. It identifies LibUltraPkg v3.0.0 as installing and launching cleanly and offers a Pack.dll build; the older LibProsperoPkg route failed with EICV 0x80020060. The report describes a PPR-installed Qwen4-35B-A3B model pair resolving 2/2 ACTIVE and measured 5.1× prefill / 1.59× cold TTFT versus PREAD. The user selects this as our primary route and confirms that it does not follow the donor-PKG route.

**FACT — GitHub metadata:** the candidate source archive `LittleFoxStudios/GPT/main/SCRATCH/ULTRAPACK ampr-emu-ng-0.5.2-source.tar.gz` exists at 693,025 bytes, blob SHA-1 `5dce0a66ca317d88c3b4c89bf2f32115163b043b`. **OWNER-REPORTED:** local copy at `D:\\GPT\\GPT\\SCRATCH\\ULTRAPACK ampr-emu-ng-0.5.2-source.tar.gz` and untracked GUI `D:\\GPT\\GPT\\SCRATCH\\TOOLS\\PS5 UltraPack\\PS5 UltraPack.exe`. The archive bytes were not unpacked and the local GUI executable was not inspected. It remains UNVERIFIED whether these are the exact LibUltraPkg v3.0.0 / Pack.dll implementation described by issue #164.

**Corrected disposition:**
- Missing donor/modulus: BLOCKS only the native C `tools/pprpack` route; not a blocker for the selected LibUltraPkg/UltraPack route.
- Missing `pkgfmt`: blocks only the Python `pprpack.py` route.
- UltraPack route equivalence, exact WP0 PPR SELF eboot, PPSA99576 package inputs, firmware 13.60 compatibility, PlayGo/install/storage/rollback and post-install SHA-256 read-back: OPEN / UNVERIFIED.
- Issue #164's `downloadDataSize >= 256 MiB` is a firmware 13.00 observation; verify units and current target firmware requirements.
- The next gate is a proposed read-only inspection of the archive/GUI and package plan. No GUI/packer execution, build, signing, package creation, installation, console launch or hardware test is authorized by this correction.

The APR-disabled PREAD acceptance criteria, exact WP0 APR-disable/all-submit-path proof requirement, INFO log requirements, Layer A/Layer B read evidence, Stage 4 APR lifecycle gate and Sony NG-1–NG-8 remain unchanged. Live APR remains NO-GO.
