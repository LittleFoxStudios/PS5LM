# WP0 — RAM-Resident Sequence Clone Feasibility Harness

**Prepared:** 2026-12-28  
**Repository:** `LittleFoxStudios/PS5LM`  
**Expected branch:** `stateful/v0.13.0-restart`  
**Verified remote HEAD at preparation:** `0b52c9b904715485389518944b4ce26d5a888a5c`  
**Pinned llama.cpp:** `d2bceda3de6d61429b885f4f012bc983c6dcfd50`  
**Scope:** WP0 ONLY — isolated throwaway feasibility harness, PS5 build and PS5 runtime experiments.  
**Owner authorization:** WP0 explicitly authorized. WP1 and all subsequent production implementation remain unauthorized.

---

## 0. Mission and boundaries

Build and run the smallest practical **throwaway PS5 harness** that answers this question:

> Can the pinned PS5LM/llama.cpp runtime clone a resident committed sequence into a second internal sequence, append temporary M4 input and generate on that working sequence, then fully remove it while proving the committed sequence is unchanged — at the owner's initial 64K and 128K context tiers, with 8K–16K output capability?

This is a feasibility experiment, not a production Stateful implementation.

### Authorized

- Inspect local Git state and source before making changes.
- Create a dedicated local worktree/throwaway branch based on the verified current remote branch tip.
- Add an isolated WP0-only harness and minimal instrumentation needed to build/run it on the PS5.
- Make temporary local changes to the PS5LM tree and, only if essential, temporary changes/patches inside the pinned llama.cpp submodule in this throwaway worktree.
- Build the PS5 title/harness using the existing PS5 toolchain.
- Install/launch/run the harness on the user's PS5 and gather runtime evidence, if the console connection and required model are available.
- Produce detailed logs and a WP0 report.

### Not authorized / prohibited

- **Do not implement WP1 or any production Stateful server feature.**
- Do not modify the production server queue, HTTP admission control, transaction state machine, sampler routing or production prompt/response commit path.
- Do not change the model planner to account for two recurrent sequences; planner changes belong to WP1.
- Do not change public server slots or the normal launch path just to make the harness work.
- Do not change the pinned submodule commit or any submodule gitlink.
- Do not add SSD/disk-backed sequence snapshots, snapshot/restore transaction rollback, or disk-cache dependencies. No test data or sequence snapshots are to be persisted to disk as a substitute for RAM cloning.
- Do not change default behaviour for ordinary PS5LM launches.
- Do not push, merge, open a PR, or modify the remote branch. Keep all WP0 work isolated and local until the owner reviews the result.
- Do not proceed to WP1 even if WP0 passes. Stop and report the WP0 result for owner review.

If a required design choice would broaden the scope beyond this section, stop and present the smallest alternative rather than silently expanding scope.

---

## 1. Git/worktree preflight — do this first

1. Locate the actual local `PS5LM` repository. Do not assume a path.
2. Record:
   - `git rev-parse --show-toplevel`
   - current branch and `git rev-parse HEAD`
   - `git status --short --branch`
   - all staged, unstaged and untracked changes
   - `git submodule status --recursive`
3. Verify the remote branch `stateful/v0.13.0-restart` currently points to `0b52c9b904715485389518944b4ce26d5a888a5c` (or fetch and record the newer tip if it has advanced). The current remote tip was verified on 2026-12-28; do not assume it is still current.
4. Verify the llama.cpp submodule is exactly `d2bceda3de6d61429b885f4f012bc983c6dcfd50`. Also record:
   - ftpsrv `dc45a4924789eb67905d5934eed3227b16e3dce8`
   - ps5-homebrew-ui `bf44d80384d5b8f8f4f213cf98d748887211328d`
5. Do not stash, reset, clean, checkout over, or otherwise disturb any existing user worktree or changes.
6. Create a **separate local worktree** and branch from the verified remote branch tip, e.g. `wp0/sequence-clone-harness`. If that branch or worktree already exists, inspect it and do not overwrite it. Keep the original worktree untouched.
7. Initialize/check out the submodules in the new worktree at the exact gitlink SHAs. Do not update submodule pointers.
8. Record the source HEAD and all submodule SHAs in the WP0 report and in every log bundle.

If the local working tree is dirty in a way that makes a clean isolated worktree unsafe, stop and report the exact blocker. Do not “fix” it by cleaning the user's tree.

---

## 2. Verify test target and actual launch configuration

Before implementation or build, inspect the user's current PS5LM model selection and last known-good console launch records. Use the actual console/application files and logs where accessible, including:

- `/data/PS5LM/app-args.txt`
- `/data/PS5LM/model.txt`
- `/data/PS5LM/env.txt`
- `/data/PS5LM/app.log`
- `/data/PS5LM/llama.log`
- the actual model path(s) and split GGUF shards

The current conversation suggests a Qwen4-35B-A3B/Qwen4-EXP workload may be relevant, but **do not assume the exact GGUF, quantization, path or hash**. Discover and record the actual selected model. Compute SHA-256 for every GGUF shard and record total size. Also record GGUF metadata including architecture, `n_ctx_train`, layer count, vocabulary size and any relevant Kpool/indexer/PLE metadata.

Record the exact effective runtime configuration, including:

- actual launch argument vector (redact secrets only; do not omit non-secret flags);
- whether arguments came from the model planner or `app-args.txt` override;
- preset and planned context/KV-cache types;
- effective `n_ctx`, `n_batch`, `n_ubatch`, `n_seq_max`, `n_rs_seq`, `kv_unified`, Flash Attention setting, K/V cache types and GPU offload settings;
- `-fit off` / model-fit setting if present;
- MTP/draft/speculative decoding disabled and effective `n_rs_seq == 0`;
- `LLAMA_COMPACT_KPOOL=0` in the initial Qwen4EXP clone test;
- **whether `LLAMA_KV_ROWS_DISABLE` is absent or present, and its exact value if present** (presence disables `auto_fkvr` even when value is `0`);
- final `fused_kv_rows` on/off state and the `llm_fused_op_flash_attn_kv_rows_probe` result/log, including any device mismatch/fallback;
- any other env variables affecting model loading, graph building, Vulkan, RADV or cache allocation.

Do not silently override the console's normal model configuration to make the harness pass. For the harness, `n_seq_max=2` and `kv_unified=true` are required; `n_parallel` / public slot count must remain 1 if the harness uses the server initialization path. Explain every unavoidable difference between the ordinary launch manifest and harness configuration.

**Important:** A standalone C-API harness that loads the model with different model/context/device/Flash-Attention/cache settings is not a faithful test of the PS5LM workload. Prefer reusing the same common initialization and exact effective parameters as the application/server. If exact parity cannot be achieved, label the result as a lower-level diagnostic, not a pass for the full PS5LM configuration.

If the model or exact launch manifest cannot be identified, stop before model-specific testing and report what is missing. Do not guess a model.

---

## 3. Harness shape — minimal and isolated

The harness must exercise the actual pinned llama.cpp memory implementation with **one committed sequence and one disposable working sequence**:

1. Load the exact target model on the PS5 Vulkan/RADV backend using the same effective model settings as PS5LM.
2. Set up one llama context with:
   - one public/externally visible slot if server initialization is reused;
   - two internal sequence IDs: committed `seq0=0`, working `seq1=1`;
   - `n_seq_max=2`;
   - `kv_unified=true`;
   - MTP/draft/speculation disabled (`n_rs_seq=0`);
   - initial Qwen4EXP storage mode `LLAMA_COMPACT_KPOOL=0`;
   - all other cache, K/V, Flash-Attention and device parameters recorded and matched to the target launch.
3. Populate `seq0` with deterministic, tokenized M1+M2 test content at the requested resident-prefix length. Prefer an actual non-sensitive test conversation/roleplay fixture and the same canonical template/tokenization path. If no suitable fixture or renderer is available, use a documented deterministic synthetic text corpus with varied content; do not use one repeated token ID as the only test input. Record exactly how tokens were generated/tokenized and the exact token counts.
4. Call full-sequence copy `llama_memory_seq_cp(mem, 0, 1, -1, -1)` (or the exact equivalent used by the harness). Note the API returns `void`; a return from the call is not proof of success or isolation.
5. Append M4 only to `seq1` using explicit sequence IDs and positions. Never submit M4 to `seq0`.
6. Run generation only on `seq1`, with a sampler bound to `seq1` if the harness uses llama sampling APIs. Prove every M4 and generated token batch targets sequence 1.
7. Synchronize GPU work before integrity comparisons and cleanup.
8. Detach/destroy any sampler state associated with `seq1`.
9. Remove the complete working sequence: `llama_memory_seq_rm(mem, 1, -1, -1)` (or exact API wrapper), synchronize, then verify `seq1` is empty and its Kpool/indexer/recurrent state has been released.
10. Verify `seq0` still exactly matches its pre-clone state.

Do not rely only on successful API return codes, token counts, or visible text. The core pass/fail criterion is that all state belonging to `seq0` remains unchanged through clone, divergent M4 append/decode and full `seq1` cleanup.

### 3.1 Integrity proof for seq0

Preferred method: use the pinned sequence-state serialization API as a byte-level integrity oracle:

- `llama_state_seq_get_size_ext(ctx, 0, LLAMA_STATE_SEQ_FLAGS_NONE)`
- allocate a temporary RAM buffer of that exact size;
- `llama_state_seq_get_data_ext(ctx, buffer, size, 0, LLAMA_STATE_SEQ_FLAGS_NONE)`;
- SHA-256 the complete serialized bytes;
- free the buffer immediately;
- repeat after `seq1` cleanup and compare hashes and serialized sizes.

Take the pre-transaction hash and free its temporary buffer **before** cloning. Take the post-cleanup hash only after `seq1` has been removed. This avoids holding the snapshot buffer during the working transaction. Keep serialization/hash time and its temporary allocation separate from clone/first-token latency and peak-workload memory figures.

Pinned-source basis:

- `include/llama.h` declares the sequence state APIs, including `llama_state_seq_get_size_ext` and `llama_state_seq_get_data_ext`.
- `src/llama-context.cpp` synchronizes before sequence-state export.
- `src/llama-memory-hybrid.cpp` serializes attention and recurrent state.
- `src/llama-memory-hybrid-idx.cpp` serializes the base hybrid state plus the indexer state.

Confirm from the actual effective patched tree that this includes all target model state relevant to attention KV, recurrent state, indexer/Kpool and PLE components. Record any exclusions or state not covered by the serializer. Do not claim full byte-level proof if any relevant component is omitted.

If full serialization is too large or does not include a relevant component, propose an alternative backend-level digest/invariant that covers all sequence-owned state. Do not write snapshots to disk. If a reliable complete integrity proof cannot be made, WP0 cannot pass the isolation gate.

### 3.2 Working-sequence cleanup proof

After every cleanup:

- check `llama_memory_seq_pos_min(mem, 1) == -1` and `llama_memory_seq_pos_max(mem, 1) == -1` where supported;
- verify the serialized state size for empty `seq1` is consistent with the runtime's empty-sequence representation;
- inspect indexer/Kpool ownership metadata or other backend counters so no destination pooled rows / recurrent state / sequence references remain;
- verify a subsequent `seq0` state hash is identical to its pre-clone hash.

If `seq_rm` fails, state remains uncertain, or seq1 cannot be proven empty, stop the run and mark the context poisoned. Never continue to another cycle on uncertain state.

---

## 4. Owner-approved WP0 test envelope

### 4.1 Context and output targets

The owner has approved the initial context tiers as **total model context windows**, with generated output included in the total:

| Total context | Output reserve | Maximum input budget before template/other overhead |
|---:|---:|---:|
| 64K (65,536 tokens) | 16K (16,384) | 48K (49,152) |
| 128K (131,072 tokens) | 16K (16,384) | 112K (114,688) |
| 64K (65,536 tokens) | 8K (8,192) | 56K (57,344) |
| 128K (131,072 tokens) | 8K (8,192) | 120K (122,880) |

These are upper bounds before any actual renderer/template overhead and any other model-specific reservations. Use effective context values reported by llama.cpp, not just requested argument values. If the model cannot safely/effectively run a tier due to its metadata or RoPE configuration, record that as a limitation; do not silently lower the tier.

Run full output-capability tests for both output budgets at both context tiers where feasible (64K/8K, 64K/16K, 128K/8K, 128K/16K). A run counts only if it actually generates the requested number of tokens; early EOS/EOG does not count as completion. Use a test sampler/configuration that avoids premature EOG where the runtime permits, while recording the exact sampler policy. Do not silently substitute a shorter response.

### 4.2 M4 input sizing

The owner has not selected a fixed maximum M4 token budget. Do not invent one as a product requirement.

Make M4 size a harness parameter and run a documented sweep, preferably including 1K, 4K, 8K and 16K token M4 inputs when they fit. These are **diagnostic sweep points**, not approved product limits. For each context/output combination, report:

- exact M1+M2 prefix length;
- exact M4 token count;
- renderer/template overhead;
- total input tokens;
- remaining output capacity;
- clone, M4 prefill and first-decode timing.

Determine the maximum viable resident M1+M2 prefix as a function of M4 size and output reserve. Preserve the distinction between M1+M2 prefix, M4 and template overhead.

### 4.3 Latency

Owner requirement: **under 15 seconds**.

Measure and report separately:

1. time to copy `seq0` → `seq1`;
2. time to append/prefill M4 into `seq1`;
3. time for first decode / first sampled response token;
4. total clone + M4 prefill + first-token latency.

The combined clone + M4 prefill + first-token latency must be strictly below 15 seconds at the declared tested prefix/M4 sizes. Do not substitute total response generation time for this metric. Report p50/p95 or per-run values across repeated samples, plus model/context and exact token counts.

### 4.4 Direct Memory reserve

Owner accepts Claude's proposed **0.75 GiB minimum** for the initial WP0 gate.

Measure PS5 Direct Memory at minimum at:

- before model load;
- after model load and context creation;
- after seq0 M1+M2 prefill;
- after clone;
- after M4 prefill;
- after first decode;
- at output-generation peak;
- after seq1 cleanup;
- after every repeated cycle.

Record both total available Direct Memory and largest contiguous free block using the PS5 kernel APIs, plus the existing PS5LM heap figures (`mapped`, `peak`, `in_use` when available, segments/arenas and libc fallbacks) and ggml/Vulkan device memory figures.

For the conservative acceptance check, apply the 0.75 GiB reserve to the **largest contiguous free Direct Memory block** at the lowest observed point, unless the owner explicitly revises it. Label the measurement correctly: largest free block is not total free bytes. The test passes this criterion only if the measured largest block stays at or above 0.75 GiB during the workload.

Do not run the existing `probe_memory(false)` large-block allocation while the model is loaded. It explicitly allocates memory only when no model is loaded. Use non-invasive sampling while the model is resident.

### 4.5 Graph allocation / reallocation

Do not invent an arbitrary maximum number of initial graph growth events before seeing the actual workload.

During warm-up and the first maximum-size workload, record:

- each Kpool/graph allocation and reallocation event;
- old and new allocation sizes;
- cumulative bytes allocated/freed;
- peak temporary graph/buffer memory;
- Vulkan allocation failures and device-loss/errors;
- the point in the run and the Kpool stale-pool count/shape that triggered growth, where available.

Owner-approved acceptance rule:

- initial warm-up growth is allowed if fully recorded and no allocation fails;
- after the maximum intended workload has warmed the graph, identical subsequent workloads must cause **no further graph growth**;
- no continuing accumulation of allocated memory across cycles;
- no Vulkan allocation failures, OOM, device loss or graph-build failures.

If instrumentation cannot distinguish graph growth from unrelated Vulkan/cache allocations, state that limitation and do not claim the graph-stability criterion passed.

### 4.6 Repeated lifecycle stability

Owner approved **20 cycles**.

Run at least 20 consecutive transactions at the largest initial workload that passes the earlier one-shot checks (128K if it passes; otherwise 64K). Each cycle must execute:

`seq0 baseline → clone seq0 to seq1 → append M4 → decode a short working response → synchronize → detach sampler → remove seq1 completely → verify seq1 empty → verify seq0 digest unchanged`.

Use a bounded short generation (e.g. 32–128 tokens) for the 20-cycle stability series so the test focuses on repeated cloning/cleanup rather than repeatedly generating 16K. Separately run full 8K and 16K output-capability tests under §4.1. Record the actual short-output length and do not represent this 20-cycle series as a 16K-output stress test.

Pass requirements:

- all 20 cycles complete without error;
- every cycle's `seq0` before/after digest is identical;
- `seq1` is empty after every cycle;
- no accumulation of seq1 cells, Kpool rows, indexer references or sampler objects;
- no accumulating Direct Memory / Vulkan / app-heap usage after cleanup;
- no post-warm-up graph growth in identical cycles;
- 0.75 GiB contiguous free Direct Memory reserve remains intact.

---

## 5. Model and configuration test order

Use the following order when those exact models/files are installed and available:

1. A conventional attention-only model to validate the basic `n_seq_max=2`, unified-KV copy/append/remove harness path.
2. Qwen3 / Qwen3-MoE.
3. Qwen3.5 / Qwen3.5-MoE.
4. Qwen4-EXP using `LLAMA_COMPACT_KPOOL=0`.

The core user decision concerns the PS5 target model. If only one target model is available, test it and mark the other matrix rows `NOT RUN — model unavailable`; do not fetch or substitute an unapproved model.

For Qwen4-EXP, record that `LLAMA_COMPACT_KPOOL=0` removes the compact storage representation but does **not** itself prove pooled-row isolation. `llama_memory_hybrid_idx::seq_cp()` marks the destination indexer pools stale after copying; the actual output graph and sequence-0 digest are the decisive evidence.

Do not enable MTP/speculative decoding during WP0.

---

## 6. Source-level facts that the harness must respect

Pinned source: llama.cpp `d2bceda3de6d61429b885f4f012bc983c6dcfd50`.

- `include/llama.h` declares `llama_memory_seq_cp()` as returning `void`; a successful return cannot establish correctness.
- `include/llama.h` declares `llama_memory_seq_rm()` and sequence position query APIs.
- `include/llama.h` declares sequence state serialization APIs, including `llama_state_seq_get_size_ext()` and `llama_state_seq_get_data_ext()`.
- `src/llama-context.cpp` synchronizes before exporting sequence state through `llama_state_seq_get_data_ext()`.
- `src/llama-memory-hybrid.cpp` sequence copy copies both attention and recurrent state.
- `src/llama-memory-hybrid-idx.cpp` `seq_cp()` permits whole-sequence copies, copies the indexer sequence, then marks destination pooled state stale from position zero. Its source comment says the destination rebuilds its layout and re-pools into the same rows while the source keeps its pooled keys.
- `src/llama-memory-hybrid-idx.cpp` state serialization writes base hybrid state and indexer state; confirm the final effective patched code and the target PLE/Kpool coverage before using this as a complete digest oracle.
- `llama_context_params` exposes `n_seq_max`, `n_rs_seq`, `flash_attn_type` and `kv_unified`; query the actual effective context values after construction.

PS5LM current source at remote HEAD `0b52c9b...`:

- `ps5/app/main.cpp` starts `llama_server` on its own thread (`run_server`, around lines 650–674).
- The PS5 app selects planner arguments or verbatim `app-args.txt` overrides (`Models::args_for` / boot path, around lines 784–809 and 1230–1288).
- `env.txt` accepts prefixed RADV/MESA/ACO/GGML/LLAMA/PS5LM variables before GPU/backend initialization (around lines 950–963).
- `ps5/app/heap_info.hpp/.cpp` exposes app-heap measurements and a weak hook for largest available Direct Memory.
- `ps5/app/probes.cpp::probe_memory(false)` may allocate the largest free Direct Memory block and must not be run with a model loaded; with a model loaded, the probe intentionally skips that allocation.
- `scripts/build-llama.sh` applies top-level `patches/*.patch`.
- `scripts/build-app.sh` applies top-level `patches/*.patch` and `patches/fleet/*.patch` to llama.cpp, then applies `patches/ftpsrv/*.patch` to ftpsrv. Record the actual applied patch set and order. The fleet overlay is part of the effective build and must not be omitted.

Relevant exact source links:

- [PS5LM current branch tip](https://github.com/LittleFoxStudios/PS5LM/commit/0b52c9b904715485389518944b4ce26d5a888a5c)
- [PS5LM main app](https://github.com/LittleFoxStudios/PS5LM/blob/0b52c9b904715485389518944b4ce26d5a888a5c/ps5/app/main.cpp)
- [PS5LM heap instrumentation](https://github.com/LittleFoxStudios/PS5LM/blob/0b52c9b904715485389518944b4ce26d5a888a5c/ps5/app/heap_info.cpp)
- [PS5LM PS5 build script](https://github.com/LittleFoxStudios/PS5LM/blob/0b52c9b904715485389518944b4ce26d5a888a5c/scripts/build-app.sh)
- [llama.h at pinned SHA](https://github.com/ggml-org/llama.cpp/blob/d2bceda3de6d61429b885f4f012bc983c6dcfd50/include/llama.h)
- [llama-memory-hybrid-idx.cpp at pinned SHA](https://github.com/ggml-org/llama.cpp/blob/d2bceda3de6d61429b885f4f012bc983c6dcfd50/src/llama-memory-hybrid-idx.cpp)
- [llama-memory-hybrid.cpp at pinned SHA](https://github.com/ggml-org/llama.cpp/blob/d2bceda3de6d61429b885f4f012bc983c6dcfd50/src/llama-memory-hybrid.cpp)
- [llama-context.cpp at pinned SHA](https://github.com/ggml-org/llama.cpp/blob/d2bceda3de6d61429b885f4f012bc983c6dcfd50/src/llama-context.cpp)

---

## 7. Instrumentation requirements

Use a structured machine-readable event log (JSONL preferred) plus human-readable build/runtime logs. Every event should include:

- timestamp with monotonic elapsed microseconds;
- run ID, model ID/hash, context tier and output tier;
- sequence IDs and current test phase;
- requested and actual token counts;
- clone / M4 prefill / first-decode / output / cleanup durations;
- Direct Memory total and largest free block;
- app heap mapped / peak / in-use (when supported) / segments / arenas / libc fallbacks;
- ggml/Vulkan device free/total memory, buffer allocations and graph reserve/reallocation details where available;
- Kpool configuration, `LLAMA_KV_ROWS_DISABLE` presence/value, final `fused_kv_rows`, fused probe result;
- seq0 serialized-state size and SHA-256 before/after (integrity runs);
- seq1 position min/max and cleanup evidence;
- return codes, errors, allocation failures and any device-loss messages.

Add a single run summary that clearly distinguishes:

- **FACT** — directly observed logs, hashes, measurements and source facts;
- **INFERENCE** — interpretation of results;
- **UNVERIFIED** — tests not run, unavailable measurements, or instrumentation gaps.

Preserve raw logs and hashes. Do not only provide a screenshot or a hand-transcribed summary.

---

## 8. Stop conditions

Stop immediately and do not continue additional cycles on the affected context if any of these occur:

- `seq0` serialized digest changes after clone/M4/decode/seq1 removal;
- sequence 1 cannot be proven fully removed;
- a Kpool/indexer/recurrent component remains shared or cannot be verified;
- any allocation failure, OOM, Vulkan device loss, graph-build error or invalid decode occurs;
- largest contiguous free Direct Memory falls below 0.75 GiB;
- a cleanup/synchronize operation fails or leaves backend state uncertain;
- a repeated cycle accumulates memory or causes additional graph growth after warm-up;
- clone + M4 prefill + first token is 15 seconds or longer at the declared test point;
- actual model/configuration cannot be shown to match the recorded target.

If 64K passes but 128K fails, report the 64K tier as a possible initial operating tier and describe exactly why 128K failed. Do not widen the architecture or start WP1 automatically. If 64K fails the sequence-integrity or cleanup gate, do not recommend integrating RAM cloning into the production server; propose the next safe investigation instead.

---

## 9. Expected deliverables

1. **Isolated WP0 harness source** and any temporary local patches required to build it.
2. **Reproducible build record:** exact commands, compiler/SDK/RADV versions, submodule SHAs, applied patch inventory, build success/failure and artifact hashes.
3. **Exact model manifest:** every GGUF shard path, size and SHA-256; metadata; actual launch args; env; effective context/KV/Flash-Attention/sequence settings.
4. **Raw runtime evidence:** JSONL metrics, app/llama logs, Vulkan/RADV logs and sequence state hashes.
5. **WP0 result report** with a pass/fail/NOT RUN table for each tier and each criterion, including separate 64K/128K and 8K/16K output outcomes.
6. **Graph allocation analysis:** warm-up growth events, peak temporary allocation, and whether later cycles grew further.
7. **Integrity evidence:** sequence 0 pre/post hashes for every repeated cycle, sequence 1 cleanup verification, and explicit serializer coverage/exclusions.
8. **Final Git diff/status** for the isolated worktree; confirm the original worktree and remote branch were not changed.
9. **Clear next recommendation:** WP0 PASS / PARTIAL / FAIL, and what evidence is required before any separate WP1 decision.

Do not call WP0 passed because the harness compiled, the clone API returned, or a short prompt succeeded. It passes only if the owner-approved criteria are satisfied with actual PS5 runtime evidence.

---

## 10. Owner-approved acceptance summary

| Criterion | Owner-approved initial target |
|---|---|
| Initial total context tiers | 64K and 128K (output included in total) |
| Output capability | 8K and 16K; 16K stress target; 4K is insufficient |
| Clone + M4 prefill + first token | Strictly under 15 seconds at declared workload |
| Minimum contiguous free Direct Memory | At least 0.75 GiB at the lowest observed point |
| Repeated lifecycle stability | 20 consecutive cycles |
| Sequence-0 corruption | Zero; identical pre/post serialized digest each cycle |
| Sequence-1 cleanup | Fully removed and verified every cycle |
| Allocation failures / OOM / device loss | Zero |
| Initial graph growth | Allowed only during warm-up; fully measured |
| Post-warm-up graph growth | Zero for repeated identical workloads |
| Memory accumulation | Zero across repeated cycles after cleanup |
| Disk/SSD snapshots | Excluded |
| WP1 or later production implementation | Not authorized |
| Later 256K goal | **Retained as a stretch/final expansion milestone if 64K/128K architecture and runtime tests succeed** |

**256K is not abandoned.** Do not cap the harness or architecture at 128K. Keep the configuration scalable and record any current context/allocator limits. However, 256K testing is outside this initial WP0 acceptance envelope; it is a later expansion milestone after the initial design has been proven.

