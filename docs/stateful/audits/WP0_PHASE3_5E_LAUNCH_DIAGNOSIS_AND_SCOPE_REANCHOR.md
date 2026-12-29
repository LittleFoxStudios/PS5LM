# WP0 Phase 3.5E — launch diagnosis and scope re-anchor (2026-12-30)

## Purpose

Record the first WP0 console-launch investigation after the Phase 3.5D build-integrity pass, correct an evidence-attribution error concerning the official PS5LM application, and re-anchor the next work to the isolated WP0 bootstrap path. This is a documentation-only checkpoint. It does not authorize source edits, rebuilding, reinstalling, another console launch, or production changes.

## 1. Baseline retained

The following Phase 3.5D facts remain unchanged:

- WP0 build ID: `wp0-phase35b-20261229-01`.
- Isolated WP0 title ID: `PPSA99576`.
- Frozen WP0 root HEAD: `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`.
- Pinned llama.cpp HEAD/gitlink: `d2bceda3de6d61429b885f4f012bc983c6dcfd50`.
- Corrected post-build audit: owner-run `AUDIT_RESULT=PASS`, zero audit errors, zero real build-log error matches, all five build artifacts and all five staged title files reconciled, produced/staged EBOOT hash equality.
- The prior Rev3.2 65,536-context / 8,192-output / 1,024-token-M4 transaction is historical single-case runtime evidence. It is not a fresh runtime acceptance of build ID `wp0-phase35b-20261229-01`.

The full 16-configuration matrix, 40 lifecycle cycles, total GPU allocation stability, and APR hardware activity remain unverified. WP1 and production Stateful integration remain unauthorized.

## 2. Corrected attribution: official PS5LM is not WP0

A previous investigation message incorrectly presented the `catchReturnFromMain()` termination-hook experiment as evidence about WP0. The owner clarified that this experiment was tried on the **official PS5LM application**, not on WP0.

That attribution is withdrawn:

- The official-app experiment must not be treated as a WP0 test result.
- No WP0-specific strong `catchReturnFromMain()` override has been implemented or runtime-validated as part of this investigation.
- Independent PS5 applications that use a shell-exit hook are examples of another implementation, not proof that the same change fixes WP0.
- The exact pinned PS5_Vulkan CRT source used by WP0 contains a weak no-op `catchReturnFromMain(int)`, followed by a call to ordinary `exit(status)` after `application_main()` returns. This is a static source/build fact, not proof that this path caused the observed WP0 `SIGSYS`.
- Therefore the earlier characterization of the CRT hook as a “strongly supported diagnosis” for WP0 is explicitly retracted. The causal relationship between WP0's observed process termination and this CRT path remains **UNVERIFIED**.

The relevant pinned CRT source is [PS5_Vulkan app_crt.cpp at commit 7f492b4c6f67a4e8c8c67a4272cfeef22abea9cc](https://github.com/mihawk-99/PS5_Vulkan/blob/7f492b4c6f67a4e8c8c67a4272cfeef22abea9cc/tooling/native/app_crt.cpp). Its presence in the WP0 build provenance does not transfer an experiment performed against the official app to WP0.

## 3. WP0 launch-path evidence

The owner attempted a terminal-launched WP0 invocation for title `PPSA99576` using one-shot arguments and a distinct run ID ending in `-02`. The intended one-shot tuple was 65,536 context / 8,192 output / 1,024 M4. The exact argument receipt by the running WP0 process has not been demonstrated.

Read-only findings recorded during this investigation:

1. The running `shsrv` help output confirms a built-in `launch` command exists.
2. The inspected `shsrv` source at commit `6f320637d56d344a0e7797753099e33238bbf146` tokenizes the command and passes the program name plus following arguments to `sceSystemServiceLaunchApp`. This establishes the source-level forwarding path, not the actual `argc/argv` received by WP0 on the console.
3. The WP0 harness source already contains `--wp0-single-tx`; no source edit is needed merely to make that option exist. The exact WP0 source SHA recorded in the build provenance is `87bfa89ed052d4966bbe3f42c5a508b38b3b9709363c87d5ff216ba14756fe64`.
4. In the inspected WP0 startup flow, argument parsing occurs before the requested raw-log and JSONL files are opened. A parse failure can therefore return before those custom files are created. The code also has a separate log-open failure path. The absence of files alone does not distinguish these cases.
5. After the terminal attempt, the requested custom `-02` log files were absent. The default `/data/PS5LM/wp0-raw.log` and `/data/PS5LM/wp0-events.jsonl` existed but were zero bytes; their timestamp (2026-12-29 17:27:07 IST) corresponds to the earlier dashboard-launched process. This does not establish that the terminal attempt loaded the model or began a transaction.
6. The ShadowMountPlus 1.7 source mounts the sandbox `/data` alias using `nullfs` with flags 0. Therefore the earlier suggestion that this alias is inherently mounted read-only is unsupported and is withdrawn. See [ShadowMountPlus 1.7 source](https://github.com/drakmor/ShadowMountPlus/blob/1.7/src/sm_fakelib.c).
7. The temporary `/mnt/sandbox/PPSA99576_000` path was absent after the title closed. Because the sandbox alias is tied to the mounted title lifecycle, absence after close does not establish that the mapping failed while the title was running.

### Current evidence classification

| Question | Classification | Basis |
|---|---|---|
| Was the shsrv `launch` command available? | **FACT** | Owner-provided `help` output |
| Does inspected shsrv source forward following argv entries? | **FACT (source-level)** | Pinned shsrv source |
| Did WP0 receive the intended one-shot `argc/argv`? | **UNVERIFIED** | No in-process argv evidence |
| Did `parse_args()` reject the arguments? | **UNVERIFIED** | Custom files absent; no captured parser diagnostic |
| Did log-file opening fail? | **UNVERIFIED** | No captured return/errno evidence |
| Did the terminal attempt reach model loading? | **UNVERIFIED** | No corresponding custom event log |
| Did this build complete a transaction? | **NOT DEMONSTRATED** | No current-build terminal transaction record |
| Did the WP0 CRT termination hook cause `SIGSYS`? | **UNVERIFIED** | Official-app experiment is not WP0 evidence |

Do not interpret a missing log file, a post-exit missing sandbox path, or a static CRT call path as proof of a specific runtime failure.

## 4. Re-anchored next gate — WP0 bootstrap diagnosis only

The next investigation is read-only and must follow the actual WP0 execution path in order:

`shsrv launch → PS5 process parameters → WP0 CRT → application_main → parse_args → log creation → environment/model validation → backend initialization → model load → context initialization → one-shot transaction`

The immediate questions are:

1. What exact `argc/argv` reaches WP0, including argument boundaries and the custom log paths?
2. If arguments arrive, does `parse_args()` accept them and select the requested one-shot tuple?
3. Are both custom log files opened successfully, and if not, what are the return values and error codes?
4. Which is the last positively evidenced startup stage: environment/model validation, backend initialization, model load, or context initialization?

Use existing evidence and source first. If the current binary has no safe way to expose the earliest startup state, prepare a minimal diagnostic proposal for explicit review; do not silently edit or rebuild to add instrumentation. Do not launch again until the failure point and any required diagnostic action have been reviewed and separately approved.

## 5. Scope and safety boundaries

- **WP0 only:** title `PPSA99576` and its isolated checkout/build outputs.
- Keep the Phase 3.5B build artifacts immutable while diagnosing this attempt.
- Do not alter the official PS5LM application as part of WP0 diagnosis.
- Do not touch production title `PPSA99575`, the production checkout, or `/data/homebrew/PPSA99575`.
- Do not delete or clean `/data/PS5LM`, logs, model files, backups, or build outputs.
- No rebuild, source patch, reinstall, or new console launch is authorized by this checkpoint.
- Do not modify llama.cpp KV removal, sequence cloning, checkpoint, speculative decoding, compact QSA/indexer/kpool behavior, or the selected Option A Stateful lifecycle to solve an unlocalized bootstrap failure.
- No SSD/disk-backed sequence snapshots. Konvo remains the canonical owner of story/chat state; PS5LM remains inference-runtime state only.
- WP1 and production Stateful integration remain unauthorized.

**Disposition:** Phase 3.5D build-integrity gate remains PASS. Fresh WP0 console smoke test is **NOT DEMONSTRATED**. Current gate is **OPEN — read-only WP0 bootstrap/argv diagnosis**. The official-app termination-hook experiment is excluded from WP0 evidence.

