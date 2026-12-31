# WP0 Phase 3.6A — REVIEW_32–REVIEW_34 installation, runtime diagnostics and configuration-ownership checkpoint

**Date:** 2026-12-31  
**Repository:** `LittleFoxStudios/PS5LM`  
**Documentation branch:** `stateful/v0.13.0-restart`  
**Parent checkpoint commit:** `ca3870f07b862da68d6b74a2f559b9a444714690`  
**Scope:** WP0 test title `PPSA99576` only. Official/production application `PPSA99575` remains protected.  
**Disposition:** REVIEW_33 installation and REVIEW_34 environment update are owner-reported passes; one instrumented WP0 runtime completed, but the 4K-M4 latency gate failed and effective ubatch remained 64. Shared runtime-configuration ingestion is approved as a design direction; source implementation has not been approved or performed.

## 1. Executive result

This checkpoint advances the record beyond REVIEW_31. The signed diagnostic EBOOT was transferred and installed as the isolated WP0 test title, the WP0 environment file was assigned a fresh run ID and fresh log destinations, and the owner completed an instrumented test-title launch.

The 4,096-token M4 transaction completed all 8,192 requested output tokens and passed the recorded sequence-integrity and sequence-1 cleanup checks. It did **not** meet the strict combined latency requirement of less than 15 seconds. The two uploaded WP0 log captures share the same run ID but contain different transaction timings; both report effective `n_ubatch=64`.

The owner had saved `-ub 128` in `/data/PS5LM/app-args.txt` before launching. The WP0 evidence nevertheless reports 64. The supplied `app.log` that showed the official application's argument vector was subsequently identified by the owner as belonging to `PPSA99575`, not the WP0 test title. It is therefore **not evidence** of the arguments read by `PPSA99576`.

The current engineering objective is to make WP0 consume an explicit, validated allowlist of shared model-runtime settings from `app-args.txt`, while keeping WP0 transaction selectors, run identity and log paths in `env.txt`, and preserving WP0 safety-owned settings.

## 2. REVIEW_32 — read-only test-title deployment preflight

**Evidence source:** owner/Gemini report under `D:\CODEX\SCRATCH\REVIEW_32\`; complete packet was not independently fetched from the GitHub repository during this checkpoint.

Owner-reported findings:
- `/data/homebrew/PPSA99576` was present at the preflight stage; `/data/homebrew/PPSA99575` was reported absent at that path.
- FTP 2121 and shsrv 2323 were available; klogsrv 3232 was closed.
- FTP `RETR` on SELF-aware ftpsrv returns an unwrapped representation. A normal FTP read-back therefore does not prove the raw on-console fSELF bytes.
- The existing `/data/PS5LM/env.txt` still contained an old run ID and occupied log destinations, which would trip the exclusive-log guard if reused.
- No environment edit or launch was performed in REVIEW_32.

Do not interpret the reported absence of `/data/homebrew/PPSA99575` as proof that the official application was absent from every console namespace.

## 3. REVIEW_33 — fresh PPSA99576 installation

**Evidence source:** owner/Gemini report and summary supplied in conversation from `D:\CODEX\SCRATCH\REVIEW_33\`. The complete raw packet was not independently fetched from GitHub during this checkpoint; details below are classified as owner-reported.

The old `PPSA99576` application was removed by the owner before the fresh installation. `/data/PS5LM` was retained. The owner reports a clean installation using the established ShadowMount+ individual-file workflow, not a Sony `.pkg` or `.fpkg`.

Five files were uploaded and reported read back/registered:
- `eboot.bin`: 66,502,047 bytes; SHA-256 `d379bb6b65aaeafe8a6ef91f57994eea9f0270ba4190b47e779f47fb60c092f3`.
- `sce_module/libc.prx`: 1,284,674 bytes; SHA-256 `e6ff45d16adf687855cc3b33b0c8a4132b6504360b221e0a34c7e99fb3ba0036`.
- `sce_sys/icon0.png`: 13,433 bytes; SHA-256 `5c9d1d8bd19b8c1aaf722313e6a1f119f4a3918bd1250db81d44b48b700c14f6`.
- `sce_sys/param.json`: 908 bytes; SHA-256 `20aec9ddb bf640872a5b70098430d9ca03a9b602f55b4308aeec46fe3cee502c` (the exact value should be taken from the REVIEW_33 manifest before any future identity-sensitive operation).
- `sce_sys/pic1.dds`: 8,294,548 bytes; SHA-256 `3c3ad6e69c1689a61aeff3833de-dd7395bed229710a06d0220e1c5b892535850` (the exact value should be taken from the REVIEW_33 manifest before any future identity-sensitive operation).

The report states ShadowMount+ detected and mounted `/data/homebrew/PPSA99576`, created `/user/app/PPSA99576/mount.lnk`, and ShellCore `AppInstallAll` returned `0x00000000` with `[REG] Installed NEW!`. The title was reported installed.

**Read-back qualification remains open:** ftpsrv `RETR` returned 67,081,816 bytes for `eboot.bin`, the same size as the intermediate PS5-format `eboot.elf`, but its hash differed from the intermediate ELF hash. Since ftpsrv advertises SELF-aware `RETR`, this is not a raw fSELF read-back. The discrepancy was not explained by the supplied summary. The later successful test-title execution proves the installed title ran, but it does not independently establish raw on-console fSELF byte identity.

## 4. REVIEW_34 — environment update pass

The owner ran `D:\CODEX\SCRATCH\phase36a_review34_env_update.py`. The pasted terminal report states:

| Check | Reported result |
|---|---|
| Before `env.txt` | 329 bytes; SHA-256 `6a1506c17df3bf079bed5665d376667c61a7c14f51bfd02fb662e4bca8a4a5ca` |
| After `env.txt` | 338 bytes; SHA-256 `b615d7ffb2af0acdc52ff8196a8cbcc757373427148e60bfc3a0b90985da42cc7` |
| Read-back exact match | YES |
| New log paths unused at update time | YES |
| Selector values / unrelated keys preserved | YES |
| Launch performed by REVIEW_34 script | NO |
| Existing logs modified by REVIEW_34 script | NO |
| `PPSA99575` touched | NO |

The changed assignments were:
- Run ID: `phase36a-selector-20261231T050906Z` → `phase36a-m4diag-20261231T091024Z-e50b`.
- Log: `/data/PS5LM/wp0-phase36a-selector-20261231T050906Z.log` → `/data/PS5LM/wp0-phase36a-m4diag-20261231T091024Z-e50b.log`.
- JSONL: `/data/PS5LM/wp0-phase36a-selector-20261231T050906Z.jsonl` → `/data/PS5LM/wp0-phase36a-m4diag-20261231T091024Z-e50b.jsonl`.

The verified selector settings in the read-back were context 65,536, output 8,192, M4 4,096 and `PS5LM_WP0_SINGLE_TX=1`.

**Evidence boundary:** this is an owner-run terminal transcript, not an independent live PS5 read-back by ChatGPT. It is recorded as `ENV UPDATE PASS — NOT LAUNCHED` based on the supplied report.

## 5. Instrumented PPSA99576 runtime — uploaded WP0 evidence

The owner reports launching the installed WP0 title and that the application completed running. ChatGPT inspected the two uploaded archives `M4 DIAG TEST.tar` and `bfpilot-download.tar` in the conversation runtime and independently parsed their WP0 JSONL records.

Both archives contain WP0 log files for the same run ID:
`phase36a-m4diag-20261231T091024Z-e50b`.

The archive captures are not byte-identical and report different timings:

| Capture | JSONL bytes | Effective ubatch | Combined latency | Result |
|---|---:|---:|---:|---|
| `M4 DIAG TEST.tar` | 397,048 | 64 | 24.2975 s | Latency fail |
| `bfpilot-download.tar` | 397,047 | 64 | 23.7632 s | Latency fail |

Both JSONL files contain 1,049 valid records. The later `bfpilot-download.tar` raw log is 541,601 bytes, SHA-256 `9eeee4a4534f58fdf72fe38cccb690ed2e9d4f5a4fa072fbde95a76350e0defa`; its JSONL is SHA-256 `f2eacbf51987783817264d8ce84a92ad0e5ad528bb7f93ebad17f31d5cce336f`. The earlier archive's WP0 raw log SHA-256 is `fadfa08442df2e13eeded142761504675e8998749c3b1745dd7c43b70df70d0d`; its JSONL SHA-256 is `c042f7ecf222ac7894a6649ec7ff773bd646c277d609d4f7e9231ec2cdb4464a`.

### 5.1 Effective runtime configuration and transaction

The later WP0 capture's `effective_config` records:
- Context tier / effective context: 65,536 / 65,536.
- Batch / ubatch: 256 / **64**.
- `n_seq_max=2`, `n_rs_seq=0`, unified KV, Flash Attention enabled.
- Q8_0 K/V cache, MoE streaming enabled, configured MoE cache budget 5,632 MiB.
- Actual MoE allocation: `UNVERIFIED`.
- Selector source `env`, origin `env_file`, single transaction enabled.
- Selected tuple: 65,536 context / 8,192 output / 4,096 M4.

The raw WP0 log independently states `llama_context: n_ubatch = 64`. Thus the supplied test-title runtime evidence establishes that this transaction actually used ubatch 64; it does not establish a successful ubatch-128 test.

The later transaction recorded:
- 4,096 M4 tokens; 96 unique token IDs; diversity 0.0234.
- 8,192 requested and 8,192 generated output tokens.
- Clone 13.656 ms; M4 prefill 23.704134 s; first token 45.369 ms.
- Combined clone + M4 + first token: **23.7632 s**, failing the strict `<15 s` requirement.
- seq0 tensor, fingerprint and Kpool invariance all true.
- seq1 refresh, empty-state and cleanup verification all true.
- 161 valid Direct Memory samples, zero invalid; minimum largest-free-block measurement 4,412,407,808 bytes (4.109375 GiB).
- Zero allocation failures; `context_unusable=false`; graph allocation/free deltas zero in the transaction record.
- Total GPU allocation stability remains `UNVERIFIED`.

The instrumentation reports 16 decode calls, approximately 256 tokens per call and decode-call wall time 23.684568 s, accounting for nearly all M4 prefill time. CPU preparation, synchronization and memory-snapshot costs are small by comparison. This makes the decode path the priority for performance analysis; it does not yet isolate GPU compute, expert-streaming waits, file reads and Kpool work from one another.

The M4 corpus is synthetic and low-diversity (96 unique token IDs). Results are useful for controlled comparisons but are not yet representative of real RP/Konvo inputs.

### 5.2 Run-ID and log handling

The owner reports that the exclusive-log collision occurred again because the configured log destinations already existed. The owner deleted the previous two log files and reran. The two uploaded archive captures consequently share the same run ID but have different JSONL/raw-log contents and timings.

This is a traceability weakness, even though the exclusive-open guard behaved as designed. For all future attempts:
- generate a new run ID for every launch attempt;
- generate two new, unused log destinations for every attempt;
- preserve old files and archives rather than deleting them to reuse an identity;
- include the run ID in the evidence packet name and verify it matches both log streams.

The `app.log` and `llama.log` included in `M4 DIAG TEST.tar` are **not used as WP0 application-argument evidence**. The owner clarified that the supplied app log was from official title `PPSA99575`, not WP0 title `PPSA99576`. Do not attribute its startup arguments to the test title.

## 6. Configuration-source finding and approved design direction

The owner supplied an `app-args.txt` configuration containing `-b 256` and `-ub 128`, and confirmed it was saved before the test launch. The WP0 runtime artifacts nevertheless report effective ubatch 64.

Read-only source inspection of the published REVIEW_3 WP0 harness reference found:
- `Wp0Config` initializes `n_batch=256` and `n_ubatch=64`.
- The harness command-line parser supports `-ub` and writes that value into its own config.
- The harness loads `env.txt`; the inspected REVIEW_3 source contains no `app-args.txt` reference.
- Context construction assigns `cparams.n_batch=cfg.n_batch` and `cparams.n_ubatch=cfg.n_ubatch`, then verifies the effective values with `llama_n_ubatch(ctx)`.

This source inspection was of the published REVIEW_3 reference file, not yet a byte-for-byte audit of the exact REVIEW_26–REVIEW_31 diagnostic worktree/build. Therefore the final build-source attribution remains **UNVERIFIED** until the diagnostic worktree is inspected.

The owner approved the following **design direction** on 2026-12-31:
- WP0 should consume an explicit allowlist of shared model-runtime settings from `/data/PS5LM/app-args.txt`.
- WP0-specific selectors, one-shot controls, run ID and log destinations remain owned by `/data/PS5LM/env.txt`.
- WP0 safety-owned values must not be overridden by shared settings: pinned model identity/hash, context tier selected by WP0 selectors, `n_seq_max=2`, `n_rs_seq=0`, unified KV and sequence-isolation/cleanup constraints.
- The parser must record configuration path/hash and requested values, verify effective values through llama.cpp read-back, and fail closed on invalid or contradictory values rather than silently retaining compiled defaults.
- The complete allowlist, unsupported server-only flags, and explicit precedence rules must be proposed after source audit. Do not blindly forward every line from `app-args.txt`.

This approval is for the architecture/design direction only. It is **not** authorization to edit source, add tests, build, sign, package, install, change console configuration or launch another test.

## 7. Local worktree boundary and source identity

The owner supplied the following read-only WSL output for the original WP0 workspace:
- Root: `/home/josh/src/PS5LM-wp0`.
- Root HEAD: `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`.
- `ps5/wp0_harness/wp0_harness.cpp` SHA-256: `b5a57e06684e1d52a830a1034c60d275a6f98c1e84e3991f75fb8874bc3435c0`.
- `git status --short`: modified `third_party/llama.cpp` submodule marker and untracked `ps5/wp0_harness/`.

This original worktree is protected and must remain untouched. The diagnostic instrumentation was developed separately in `/home/josh/src/PS5LM-wp0-r26-diag`; REVIEW_27 reported a diagnostic harness SHA-256 `25b51aeee765cca7fc0e221788d18dbd85acbcb1788a4e76b6b5d91aa3b3dee5`. The exact current state of that diagnostic worktree, its source-to-ELF lineage and its post-runtime contents must be inspected before implementation. Do not substitute the original `PS5LM-wp0` worktree for the diagnostic worktree.

## 8. Current WP0 acceptance status

| Gate | Status |
|---|---|
| REVIEW_33 fresh `PPSA99576` install | Owner-reported PASS |
| REVIEW_34 `env.txt` update/read-back | Owner-reported PASS |
| Diagnostic WP0 runtime launch | Owner-reported launch; WP0 JSONL independently parsed |
| 65,536 / 8,192 / 4,096 generation | 8,192/8,192 generated |
| seq0 invariance and seq1 cleanup | PASS in the supplied WP0 transaction records |
| Strict combined latency <15 s at M4=4,096 | FAIL (23.7632 s later capture; earlier capture 24.2975 s) |
| Effective ubatch 128 | NOT DEMONSTRATED; both captures report 64 |
| Representative RP corpus | NOT RUN; current M4 corpus is low-diversity synthetic input |
| Remaining configuration matrix / 16K output stress | OPEN |
| 20-cycle lifecycle gates (64K and 128K) | OPEN |
| Total GPU allocation stability | UNVERIFIED |
| Actual MoE allocation / residency | UNVERIFIED |
| APR hardware activity | UNVERIFIED |
| Raw on-console fSELF byte identity through FTP | UNVERIFIED |

The 4K M4 case remains a latency failure. Do not relax the 15-second gate, reduce M4 size/output/context to manufacture a pass, weaken seq0 invariance or seq1 cleanup, or describe the 64-ubatch run as a 128-ubatch comparison.

## 9. Next gate — Gemini read-only diagnostic-worktree/source audit

Gemini is available again. The next step is a **read-only audit only**, targeting `/home/josh/src/PS5LM-wp0-r26-diag`:
1. Record exact root HEAD, branch, complete tracked/untracked status, submodule SHAs, file inventory and SHA-256 of the diagnostic harness.
2. Confirm the original `/home/josh/src/PS5LM-wp0` worktree remains unchanged from the owner-supplied baseline; do not mutate it.
3. Trace the exact diagnostic WP0 configuration path from file loading / command-line construction through `Wp0Config`, parser, `llama_context_params` and `llama_n_ubatch(ctx)`.
4. Search the complete diagnostic source for `app-args.txt`, `n_ubatch`, argument ingestion and any hardcoded or fallback assignment. Establish whether this exact diagnostic build reads `app-args.txt` at all.
5. Reconcile the runtime log's effective 64 against the owner's saved 128 setting without using the official `PPSA99575` app log as test-title evidence.
6. Identify and propose a narrow parser/config design: explicit shared-runtime allowlist from `app-args.txt`; WP0 selectors/run/log controls from `env.txt`; WP0-owned safety constraints retained; exact precedence; duplicate/malformed/unsupported-option behavior; config provenance; requested-versus-effective validation.
7. Provide a proposed diff (not applied), regression-test matrix and source/build provenance gaps.

**STOP:** Do not edit source or tests, build, link, sign, package, stage, modify environment files, transfer/install, access `PPSA99575`, or launch anything. Return the read-only findings and proposed patch for separate owner review/approval.

The strict <15-second combined latency gate, 0.75 GiB largest-free-Direct-Memory reserve, seq0 invariance, seq1 cleanup, Kpool safety, allocation/device-loss checks and WP0 matrix/lifecycle requirements remain unchanged. WP1 and production Stateful integration remain unauthorized.

## 10. Explicit non-actions

This checkpoint records documentation and evidence analysis only. No source file, WP0 harness, build artifact, EBOOT, console environment, installed title, or production title was changed by ChatGPT. No build, sign, package, install, transfer or launch was performed by ChatGPT. The owner/Gemini reports and uploaded runtime evidence are distinguished above from independent GitHub/source/log read-back.
