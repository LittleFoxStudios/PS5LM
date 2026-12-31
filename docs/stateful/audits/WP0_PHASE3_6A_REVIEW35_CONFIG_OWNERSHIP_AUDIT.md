# WP0 Phase 3.6A — REVIEW_35 configuration ownership audit

**Date:** 2026-12-31  
**Repository:** `LittleFoxStudios/PS5LM`  
**Documentation branch:** `stateful/v0.13.0-restart`  
**Scope:** WP0 diagnostic test title `PPSA99576`; official application `PPSA99575` remains distinct and protected.  
**Audit report:** `LittleFoxStudios/GPT/SCRATCH/TEST_REVIEW/REVIEW_35/REVIEW_35_CONFIG_OWNERSHIP_AUDIT.md` (blob `48c1896ff640ed5cf0223b1cf5cf057f3eb327d1`).  
**Mode:** Gemini read-only audit; no edits, builds, tests, PS5 actions or Git mutations.

## 1. Executive finding

REVIEW_35 confirms the direct reason the WP0 diagnostic runtime retained `n_ubatch=64`: the standalone `wp0_harness.cpp` never reads `/data/PS5LM/app-args.txt`. Its `Wp0Config` defaults `n_batch=256` and `n_ubatch=64`; the PS5 test title launches the harness without CLI arguments; `env.txt` supplies WP0 selectors/run identity/log paths but does not set batch or ubatch; context creation therefore passes 256/64 to llama.cpp. The harness then reads back those effective values with `llama_n_batch(ctx)` and `llama_n_ubatch(ctx)`, and validates them against its own defaults. This is why the runtime JSONL could report a successful batch-configuration check while never applying the owner's intended `-ub 128`.

The audit verifies the exact diagnostic source identity and leaves the proposed implementation unapplied. It does **not** authorize source edits, host tests, builds, signing, installation, or another PS5 launch.

## 2. Exact worktree identity and preservation

Gemini reports the diagnostic worktree `/home/josh/src/PS5LM-wp0-r26-diag`:
- Branch: `wp0/sequence-clone-harness`.
- Root HEAD: `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`.
- Harness: 114,256 bytes, 2,319 lines, SHA-256 `25b51aeee765cca7fc0e221788d18dbd85acbcb1788a4e76b6b5d91aa3b3dee5`, exact REVIEW_27 match.
- Safety header: SHA-256 `cf7b39055c93e1af75f2e4fe1a65ceed095aca18a6a82736308090fc25cef2c3`.
- Harness CMake: SHA-256 `34c120f88f5121cf7a454f85fe14f858c4b9656c1c9e1bf766cfbfd0fd26de8c`.
- Selector test: SHA-256 `fecdfa3ea97016696e6ec8b09d1198262af033ebe52eb89ea1981dca6d961a09`.
- Worktree status: modified submodule marker `third_party/llama.cpp`; untracked `ps5/wp0_harness/`; no staged diff; unstaged tracked diff is the zero-line submodule dirty marker.
- Recursive submodule SHAs: ftpsrv `dc45a4924789eb67905d5934eed3227b16e3dce8`; llama.cpp `d2bceda3de6d61429b885f4f012bc983c6dcfd50`; ps5-homebrew-ui `bf44d80384d5b8f8f4f213cf98d748887211328d`.

The protected original `/home/josh/src/PS5LM-wp0` is reported unchanged:
- Root HEAD `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`.
- llama.cpp HEAD `d2bceda3de6d61429b885f4f012bc983c6dcfd50`.
- Original harness SHA-256 `b5a57e06684e1d52a830a1034c60d275a6f98c1e84e3991f75fb8874bc3435c0`.
- Status remains modified llama.cpp submodule marker plus untracked harness directory.

These are Gemini-reported local-worktree facts, recorded from the published REVIEW_35 evidence. ChatGPT did not access the owner's WSL filesystem directly.

## 3. Source dataflow and root cause

The audit traces the diagnostic harness as follows:

1. `Wp0Config` defaults at lines 813–847: `n_batch=256`, `n_ubatch=64`.
2. `main(argc, argv)` calls `parse_args(argc, argv)` at lines 1570–1578.
3. The WP0 CLI parser applies `-b` and `-ub` overrides at lines 893–894 and validates positive values and `n_ubatch <= n_batch`.
4. `load_env_file(cfg.env_file, &sel_env)` is called at line 1588. It imports WP0 selector controls, one-shot state, run ID and log destinations; it does not assign `cfg.n_batch` or `cfg.n_ubatch`.
5. Context creation at line 1902 assigns `cparams.n_batch=cfg.n_batch` and `cparams.n_ubatch=cfg.n_ubatch`.
6. `log_and_validate_effective_config` reads `llama_n_batch(ctx)` and `llama_n_ubatch(ctx)`, and compares them with the harness configuration.

The complete audited source tree has zero matches for `app-args.txt` / `app_args` within `ps5/wp0_harness/` and `third_party/llama.cpp/`. References under `ps5/app/` are the separate official application code and are not linked into the standalone WP0 EBOOT.

**FACT within REVIEW_35 source inspection:** the WP0 harness does not consume the official application's argument file.  
**FACT within the supplied WP0 runtime evidence:** both uploaded captures report effective `n_ubatch=64`.  
**Conclusion:** the test did not exercise ubatch 128; it exercised the harness's default of 64.

## 4. Source/build provenance limits

REVIEW_35 reports this chain for the diagnostic harness:
- REVIEW_27 source SHA `25b51aeee765cca7fc0e221788d18dbd85acbcb1788a4e76b6b5d91aa3b3dee5`.
- REVIEW_27/28 harness object SHA `75ec1376a0f57b03eef5d9bfb2b000db3fc089371eff3fda139932faeb2173bd`.
- REVIEW_28 LLVM PIE SHA `eed6962f5591d832c74c5e228de993332c8a8858d93571b0b3293b0e66fc5317`.
- REVIEW_31 PS5-format `eboot.elf` SHA `0f54ba9479aedb47b18e552a39f21b1576367a5a4664748e79ea0c40b02eceef`.
- REVIEW_31 signed `eboot.bin` SHA `d379bb6b65aaeafe8a6ef91f57994eea9f0270ba4190b47e779f47fb60c092f3`.

Still unresolved:
1. REVIEW_30 could not cryptographically attest the exact dirty-tree source bytes used to build the six reused llama.cpp archives.
2. REVIEW_33 FTP read-back did not establish the raw on-console fSELF hash because SELF-aware FTP RETR unwraps SELF/fSELF.
3. The current REVIEW_35 source report verifies the harness source identity; the historical build lineage still inherits the archive source-attestation limitation above.

## 5. Proposed shared-configuration design — not approved for implementation yet

REVIEW_35 proposes reading a one-token-per-line shared configuration from `/data/PS5LM/app-args.txt`, importing a bounded set of runtime settings, retaining WP0 selectors/run/log destinations in `env.txt`, and logging file path/size/hash plus requested and effective batch values.

Proposed import candidates are:
- `-ngl`
- `-b`
- `-ub`
- `-ctk`
- `-ctv`
- `-fa`
- `--moe-stream` / `--no-moe-stream`
- `--moe-cache-mib`
- `--temp`, `--top-p`, `--top-k`, `--min-p`

WP0 must continue to own:
- pinned model identity/path/hash;
- context tier selected by WP0 selector controls;
- output tier and M4 length;
- `n_seq_max=2`, `n_rs_seq=0`, unified-KV and sequence-isolation behaviour;
- one-shot run ID and exclusive raw/JSONL destinations;
- Kpool/memory/cleanup safety checks.

The proposed precedence is compiled defaults → imported shared settings → explicit WP0 CLI overrides → WP0-owned safety constraints. This remains a proposal pending review of real-file compatibility and exact source integration.

## 6. Important compatibility defect in the proposed parser

The REVIEW_35 proposed helper rejects every token that is not in its import allowlist (or the two MoE boolean flags). That behavior is not compatible with the actual `app-args.txt` content previously supplied by the owner.

The supplied file includes, in addition to the import candidates:
- `-m` and its model path;
- `-fit off`;
- `-lm none`;
- `-c 262144`;
- `-np 1`;
- `-ctxcp 1`;
- `-cram 0`;
- `--host 0.0.0.0`;
- `--port 8081`;
- `--backend-sampling`;
- `-ctkd q8_0`;
- `-ctvd q8_0`;
- `--metrics`.

The draft marks several of these as rejected and its helper rejects other non-allowlisted items as unknown/disallowed. Therefore, applying the draft literally would fail on the existing owner-supplied configuration (starting with `-m`) instead of getting to the desired `-ub 128` setting.

**Required refinement before any source implementation:** produce a complete option inventory against the owner's actual file and classify each token and its value/arity:
1. **Imported options:** applied to WP0 when a genuine C-API equivalent exists.
2. **WP0-owned shadow options:** recognized, consumed and explicitly logged as not applied because WP0 owns the value (for example, `-c` versus the selector-selected test context). For `-m`, verify it agrees with the pinned model path or fail on mismatch; never let it replace the pinned identity.
3. **Known non-applicable official/server options:** recognized with correct arity, explicitly logged as ignored/not consumed by the C-API harness (for example host/port, metrics, disk-cache-only types, or server-only facilities that have no WP0 equivalent).
4. **Unknown or malformed options:** fail closed.

Do not silently ignore unrecognized values, and do not blindly forward the complete official server argument vector. The implementation must hash and parse the same exact byte buffer (avoid a separate hash-then-reopen TOCTOU window), record imported/ignored/rejected items and reasons, and preserve the actual file's line format. Confirm whether the file is mandatory or optional and make that state explicit in telemetry.

The exact treatment of `-fit`, `-lm`, `-cram`, `-np`, `-ctxcp`, `-ctkd`, `-ctvd`, `--backend-sampling`, and any server-only flags must be justified against the WP0 C-API implementation. A known ignored option must never alter the WP0 context, model identity, sequence count or disk-cache policy.

## 7. Regression-test requirements

The existing REVIEW_35 test plan is retained and expanded to require:
- one-token-per-line parsing; LF and CRLF; blank lines and comments if supported;
- exact arity and value consumption, including boolean no-value options;
- every option in the owner's actual `app-args.txt` fixture;
- import, WP0-owned-shadow, known-non-applicable-ignore, duplicate/conflict, and truly-unknown-option cases;
- `-m` matching the pinned path and mismatching the pinned path;
- `-c` / `-np` / `-ctxcp` being unable to override WP0 safety-owned values;
- `-ub 128` imported and reflected by effective `llama_n_ubatch(ctx)`;
- explicit CLI precedence, if retained, recorded unambiguously;
- same-buffer config hash/size provenance;
- invalid numeric values, missing values, overflow and `n_ubatch > n_batch`;
- existing selector, exclusive-log, one-shot, sequence, Kpool, Direct Memory and allocation-failure regression tests.

## 8. Current disposition and next gate

**REVIEW_35 READ-ONLY AUDIT: PASS.** The diagnostic worktree identity, baseline preservation and source-level configuration root cause are established by the published packet.

**PROPOSED PATCH: NOT APPROVED / NOT APPLIED.** The current proposed helper is incompatible with the owner's actual argument file because it rejects known official options which are present in that file.

**Next gate:** ask Gemini for a design-only REVIEW_36 refinement: revise the option classification, exact precedence, telemetry and proposed diff/tests to handle the complete actual file. This refinement remains read-only: no source edits, host test additions/execution, build/link/sign/package, console configuration changes, transfer/install/launch or Git source mutations.

The owner-approved design direction (D-0009) remains active. It does not authorize source implementation. The original `/home/josh/src/PS5LM-wp0` remains protected; only the isolated diagnostic worktree is the candidate for any later, separately authorized implementation.

## 9. Explicit non-actions

No source, test, build, signing, package, EBOOT, installed title, PS5 configuration, or Git source branch was changed by REVIEW_35. Gemini performed no tests or builds. This checkpoint is documentation of the read-only audit and its design caveat only.
