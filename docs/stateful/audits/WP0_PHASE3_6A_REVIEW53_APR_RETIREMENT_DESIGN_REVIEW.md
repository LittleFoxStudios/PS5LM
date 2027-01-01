# WP0 Phase 3.6A — REVIEW_53 APR Retirement and Teardown Design Review

**Date:** 2027-01-01  
**Repository / documentation branch:** `LittleFoxStudios/PS5LM`, `stateful/v0.13.0-restart`  
**Review evidence:** [LittleFoxStudios/GPT — REVIEW_53](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_53)  
**Diagnostic workspace:** `/home/josh/src/PS5LM-wp0-r26-diag` (OWNER-REPORTED; not directly accessed by ChatGPT)  
**Final verdict:** **DESIGN-READY-WITH-OPEN-API-GATES**  
**Gate A:** **OPEN / NO-GO** for live APR. Keep `LLAMA_APR_DISABLE=1` and PREAD fallback as the baseline.

## 1. Scope and independent evidence boundary

REVIEW_53 is a design-only, read-only source review. Its report states that no source, build, test, runtime, console, or Git mutations occurred; no ZIP was created; and the protected root worktree `/home/josh/src/PS5LM-wp0`, production title `PPSA99575`, and PS5 console were not accessed.

**ChatGPT/GitHub verification:** retrieved all nine non-manifest deliverables and `SHA256SUMS.txt` from the published REVIEW_53 directory. Independently recomputed SHA-256 for all nine retrieved file contents; **9/9 match** the manifest. The directory contains nine deliverables plus the checksum file (10 files total), with no ZIP.

**Reviewer boundary:** local WSL source bytes, the diagnostic worktree's Git state, SDK files, firmware exports, and physical DMA behavior were not directly inspected by ChatGPT. Source findings and local worktree provenance are therefore attributed to REVIEW_53's owner/Gemini evidence, not presented as a fresh local-source audit by ChatGPT.

## 2. Worktree and source provenance

**OWNER-REPORTED by REVIEW_53:**
- Parent worktree branch: `wp0/sequence-clone-harness`; HEAD `03eaf691c1012f8d4d99e8107eeef0db5ae8151e`.
- Parent status: modified submodule entry `third_party/llama.cpp` and untracked `ps5/wp0_harness/`.
- Submodule `third_party/llama.cpp`: detached at `d2bceda3de6d61429b885f4f012bc983c6dcfd50`; dirty with 83 changed files, 19,729 insertions, 1,001 deletions, and six untracked files.
- REVIEW_53 attributes all APR modifications to local dirty submodule changes, not committed upstream source.

The report records exact byte counts, line counts, and SHA-256 values for 13 audited files in `SOURCE_IDENTITY.txt`. Its hashes for `llama-model.cpp`, `llama-moe-cache.cpp`, `llama-context.cpp`, and `ggml-backend.cpp` match the preceding REVIEW_49–REVIEW_52 source identities as reported by the local audit.

### REVIEW_52 `llama-context.cpp` fingerprint reconciliation

REVIEW_53 reports that the actual local file is 225,792 bytes / 6,148 lines with SHA-256:

`096be6884ff18c78d9dc61c4a0ca52336e6ad92abca49bb408e83623e95cfc7a`

It states that all four local REVIEW_52 references match this full 64-character hash. ChatGPT separately re-fetched the four published GitHub REVIEW_52 records (`RAW_EVIDENCE.txt`, `INFERENCE_ERROR_PROPAGATION.md`, `MODEL_CONTEXT_OWNERSHIP.md`, and `SCHEDULER_SPLIT_EXECUTION.md`) and confirmed that all four published copies also contain that exact full hash. The local source recomputation remains OWNER-REPORTED.

## 3. Six source-level defects recorded by REVIEW_53

The following are **REVIEW_53 source findings** from its owner/Gemini diagnostic-workspace audit:

1. **Multi-wave command-ID tracking loss:** later sync-wave submissions can overwrite stack-local `w_ids[cur_bank]` while persistent `pending_w_ids[0..1]` remain stale (`llama-model.cpp:2352, 2395, 2399`).
2. **Shutdown omits sync-wave retirement:** `shutdown()` does not wait on `pending_w_ids[0..1]` before releasing `cmd_mem`, `sync_mem`, and `pf_mem` (`:1981–2001`).
3. **Unsafe wait-error handling:** the four wait sites at `:1986, :2022, :2130, :2370` ignore errors or permit pending-state clearing, command-buffer reset, or backing-buffer reuse without proof of native completion.
4. **Submit-error assumption:** the prefetch submit path records a pending ID only on a zero return; a nonzero result is treated as non-acceptance even though native acceptance semantics are unverified (`:2087–2095, :2110`).
5. **Shared Direct Memory arenas:** sync and prefetch command buffers share `cmd_mem`; sync bounce banks share `sync_mem`; prefetch banks share `pf_mem`. A narrow per-bank quarantine cannot safely free a shared backing arena.
6. **Over-broad engine mutex scope:** `ps5_apr_engine::mtx` spans all four native waits, copier-pool work, and `post_wait_cb` / backend synchronization, creating blocking and lock-order risks.

These are implementation-source findings attributed to REVIEW_53 evidence; they are not physical-device DMA observations.

## 4. Proposed remediation design

REVIEW_53 recommends carrying forward the seven-part design candidate, refined as follows:

- Acquire a graph-scoped operation lease before scheduler execution; initially allow only one active graph operation per engine.
- Replace `pending_async`, `pending_w_ids[0..1]`, and local `w_ids[2]` with a model-owned fixed-slot ledger recording every sync and prefetch command, its ID, owner, operation lease, state, and backing arena.
- Make retirement single-owner and idempotent: `SUBMITTED → RETIRING → RETIRED`. Split B retires normally; a graph-exit finalizer retires remaining records after nonfatal scheduler/decode exits without double-waiting records already retired.
- Shutdown transitions to `DRAINING`, rejects new work, waits for active operations, then retires every remaining sync and prefetch command before releasing resources.
- Any ambiguous submit or nonzero/exceptional wait quarantines the affected shared arena(s); do not reset, reuse, unmap, or release them.
- If APR is ever reconsidered after the external gates close, start with one operation and synchronous single-wave behavior; defer pipelining and concurrent graph operations.
- Keep APR disabled and PREAD as the active baseline while external native API gates remain unresolved.

### `void llama_model_free()` handling

The proposed hybrid is an explicit pre-destruction drain API returning a status (for example `OK`, `DISABLED`, or `QUARANTINED`), plus an idempotent destructor/shutdown fallback. If completion cannot be established, backing Direct Memory is detached into a leak-only quarantine holder rather than freed.

**Implementation clarifications to preserve:**
- Every submission path—including prefetch paths outside the graph scheduler—must participate in the lifecycle admission/active-operation mechanism. A graph lease alone is insufficient if any independent submit path can race shutdown.
- The operation lease must remain active through native retirement, `post_wait_cb`, copier completion, and any CPU consumption of the bounce buffer. Moving callbacks outside state locks must preserve the required wait → backend synchronization → data-consumption order.
- Until NG-6 establishes concurrent-wait safety, serialize native waits rather than making wait serialization merely optional.
- Prove fixed-ledger capacity and fail closed on exhaustion; no command ID may become untracked.
- A quarantine registry must be available without allocation failure on the failure path (prefer preallocated/non-throwing storage before APR can be enabled). A leaked heap pointer avoids C++ static destruction, but does **not** prove that OS process termination drains APR DMA.
- Fatal `GGML_ABORT` / `GGML_ASSERT` do not run ordinary C++ destructors; graph-scope RAII cannot solve those exits.

These are design-review constraints, not implementation authorization.

## 5. Native API gates that remain open

REVIEW_53 records eight unresolved Sony contract gates:

- NG-1: official ABI, structure layouts, calling conventions, export/NID and firmware 13.60 match.
- NG-2: submit-error acceptance semantics.
- NG-3: wait-success guarantee for DMA quiescence and CPU/cache visibility.
- NG-4: wait-error and post-error DMA state.
- NG-5: timeout, cancellation, or abort availability and semantics.
- NG-6: concurrent waits and multi-ID lifetime safety.
- NG-7: in-flight command-buffer reset and Direct Memory unmap/destroy semantics.
- NG-8: normal process exit, fatal abort, and monitor force-kill APR drain behavior.

Do not assume zero wait return proves quiescence/visibility, nonzero wait or submit return proves no work remains, reset/unmap cancels DMA, or process termination guarantees a safe drain. Closure requires authoritative Sony SDK documentation or authorized firmware evidence.

## 6. Decision and next gate

**Verdict:** DESIGN-READY-WITH-OPEN-API-GATES.  
**Gate A:** OPEN / NO-GO. `LLAMA_APR_DISABLE=1` / PREAD fallback remains the required baseline.  
**Gate B:** remains PARTIAL; this review does not close PPR/toolchain/install/storage gates.  
**WP0:** the latest 128K / 16K output / 16K M4 PREAD run remains a functional normal-path result with an overall strict-latency FAIL (82.4973 s versus <15 s); the full matrix remains incomplete.  
**Stateful Phase 1:** remains PROPOSED — NOT IMPLEMENTATION APPROVAL.

Next gate is read-only closure of NG-1 through NG-8 and any remaining design questions above. Any source changes, tests, builds, packaging, deployment, hardware validation, or APR activation require separate, explicit authorization.

## 7. Actions and limitations

REVIEW_53 reports zero source, build, test, runtime, console, or Git mutations. ChatGPT's independent action in this checkpoint was GitHub retrieval and SHA-256 verification of the nine published deliverables. ChatGPT did not inspect the local WSL worktree or console. This PS5LM checkpoint is a separate docs-only update.
