# PS5LM 0.13.0 — Independent Source Review Packet for Gemini

## Mission

Perform an independent, read-only engineering review of PS5LM's KV-cache, context-checkpoint, and shared-prefix anchor implementation as it relates to Konvo's required M1/M2/M4 lifecycle.

Do not edit files, propose patches as if they are implemented, or claim GitHub branches/commits/releases were independently verified. You do not have GitHub access. The source identities and excerpts below were fetched and checked by ChatGPT against the public repository; treat them as supplied source material.

Your job is to challenge the interpretation, identify gaps, and propose the smallest decisive test. Distinguish:
- **SOURCE FACT** — directly stated by code/docs/tests included here.
- **INFERENCE** — conclusion drawn from those facts.
- **UNKNOWN** — requires more source or runtime evidence.
- **PROPOSAL** — design/test recommendation, not implemented behaviour.

## Konvo requirements to evaluate

- M1 = stable initial context (system instructions, shared-safe lore/cards/summaries).
- M2 = growing recent responder-safe shared conversation projection.
- M4 = temporary current-beat context (new user input, retrieval, responder-private facts, candidate-specific material).
- After each beat is durably saved in Konvo, retire only M4 while retaining M1/M2 resident so the next beat does not need a full prefill.
- Privacy/correctness outrank cache reuse. No stale private or alternative-specific state may leak into another responder or alternative.
- Current desired behaviour is a stable shared prefix plus replaceable/retirable beat suffix. A full reset/rebuild after every beat is undesirable.

## Exact runtime under test

PS5LM app reported version 0.13.0. Loaded model:
`Qwen4-35B-A3B-RP-Uncensored.i1-IQ2_XS.gguf`

User's startup arguments included:

```text
-c 262144
-fa on
-ctk q8_0
-ctv q8_0
-np 1
-ctxcp 1
-cram 0
--host 0.0.0.0
--port 8081
--backend-sampling
--moe-stream
--moe-cache-mib 5632
--temp 1.0
--top-p 0.95
--top-k 20
--min-p 0
--metrics
```

There was **no** `--sys-cache-dir`, `--sys-cache-mib`, or `--sys-cache-anchors` in the recorded startup arguments. Disk Cache UI was set OFF for these tests. No evidence indicates the disk prompt cache was active.

## Verified source identity (ChatGPT-verified; not Gemini-verifiable)

- Repository: `cobanov/PS5LM`
- Release tag: `v0.13.0`
- Tag resolves to commit: `5b62773f0e93779d7bbdc6c9346db8d85bb65b7a`
- Submodule `third_party/llama.cpp`: `ggml-org/llama.cpp` commit `d2bceda3de6d61429b885f4f012bc983c6dcfd50`
- PS5LM release commit is unsigned according to GitHub's commit verification field.
- `docs/AUDIT.md` says its project audit was run on PC and the console tests are separately described; do not treat every test in that document as a PS5 runtime test.

Useful source URLs:

- https://github.com/cobanov/PS5LM/tree/v0.13.0
- https://github.com/cobanov/PS5LM/blob/v0.13.0/docs/BUILDING.md
- https://github.com/cobanov/PS5LM/blob/v0.13.0/docs/AUDIT.md
- https://github.com/cobanov/PS5LM/blob/v0.13.0/patches/0095-system-prompt-cache.patch
- https://github.com/cobanov/PS5LM/blob/v0.13.0/patches/0096-system-cache-persist.patch
- https://github.com/cobanov/PS5LM/blob/v0.13.0/patches/0103-sys-cache-anchors.patch
- https://github.com/cobanov/PS5LM/blob/v0.13.0/patches/0105-sys-cache-review-fixes.patch
- https://github.com/cobanov/PS5LM/blob/v0.13.0/patches/0107-sys-cache-restore-guards.patch
- https://github.com/cobanov/PS5LM/blob/v0.13.0/tests/server_checkpoints_test.py
- https://github.com/cobanov/PS5LM/blob/v0.13.0/tests/server_cache_state_test.py
- https://github.com/ggml-org/llama.cpp/tree/d2bceda3de6d61429b885f4f012bc983c6dcfd50/tools/server

## Runtime benchmark evidence

### Long prompt, initial request

The near-max request had 236,542 prompt tokens in the completion response. It returned `BR-2086`, which was **incorrect** for the requested target. The desired answer was in ARCHIVE COPY 095, Record 018: `SABLE-417`. `BR-2086` appears in Record 017 and `COPPER-629` in Record 019. Retrieval accuracy failed; this does not invalidate the cache metrics.

Response figures:

- `prompt_tokens`: 236,542
- `cached_tokens`: 33,280
- `prompt_n`: 203,262
- `prompt_ms`: 2,705,655.684 (about 2,705.66 s)
- `prompt_per_second`: 75.1249

### Sequential append turns

Beat 2 preserved the full previous prompt and appended prior assistant output + a follow-up user message:

- `prompt_tokens`: 236,626
- `cached_tokens`: 236,553
- `prompt_n`: 73
- `prompt_ms`: 3,144.946
- Answer: `COPPER-629` (incorrect retrieval)

Beat 3 again appended a short turn:

- `prompt_tokens`: 236,696
- `cached_tokens`: 236,637
- `prompt_n`: 59
- `prompt_ms`: 1,977.006
- Answer: `BEAT-3-ACK` (expected control acknowledgement)

**SOURCE/RUNTIME OBSERVATION:** Sequential exact-prefix continuation worked extremely well in this setup: almost the entire prior prompt was reported as cached.

### Tail replacement attempt

A large tail-replacement attempt was aborted by the user after it visibly began processing from the start. It was not allowed to finish. Do not treat it as a measured result.

### Small A/B branch experiment

Two supplied JSON requests shared the same initial user-message content and then diverged to suffix A versus suffix B. A returned `BRANCH-A-ACK`; B returned `BRANCH-B-ACK`.

A:
- prompt_tokens 2,353
- cached_tokens 0
- prompt_n 2,353
- prompt_ms 18,284.508

B:
- prompt_tokens 2,357
- cached_tokens 0
- prompt_n 2,357
- prompt_ms 15,231.027

The requests were issued sequentially to the same PS5LM server. Neither reported cached prompt tokens.

**Critical caveat:** this experiment did not configure `--sys-cache-dir` / `--sys-cache-anchors`. Also, the common archive/content was in a **user message**, not in the pre-first-user system/tools prefix. Therefore this is not a valid test of the optional system-prefix anchor feature described below. It only shows that the configured standard request path did not report a cache hit for this changed-tail A/B shape.

## Important source facts to evaluate

### 1. PS5LM has a distinct optional disk-backed system-prefix cache

`docs/BUILDING.md` says:

- `LLAMA_ARG_CACHE_DISK`, `_MIB`, `_PRESAVE_MS` control the prompt cache on the drive (`--cache-disk` etc.).
- `LLAMA_ARG_SYS_CACHE_DIR`, `_MIB`, `_ENTRIES`, `_ANCHORS` retain the state of system prompts across restarts.
- **The app does not set the system-cache variables.**

The patch 0096 adds:

```cpp
{"--sys-cache-dir"}, "DIR",
"directory that keeps the system/tools prefix state across restarts (default: disabled)"
```

and `--sys-cache-mib`. It constructs `sys_cache` only when `params_base.sys_cache_dir` is non-empty and the fingerprint is valid.

This is distinct from ordinary in-memory slot continuation and distinct from `--cache-disk`.

### 2. `first_user_message_pos()` means the start of the first user-role message

Patch 0095 adds this method to `common_chat_msg_spans`:

```cpp
// the position of the first user message: the end of the system/tools prefix
int32_t first_user_message_pos() const {
    for (const auto & it : spans) {
        if (it.role == COMMON_CHAT_ROLE_USER) {
            return (int32_t) it.pos;
        }
    }
    return -1;
}
```

So the first-user position is the token position where the first user message begins. The comment calls the material before it the system/tools prefix.

### 3. Learned shared-prefix anchors are only considered before the first user message

Patch 0103 adds `--sys-cache-anchors` (default 4, 0 disables learning). It describes a learned anchor as a prefix shared by prompts that diverge later, and explicitly says it lives on disk because keeping it in RAM would cost a pinned checkpoint per prompt.

The key detection condition in patch 0103 is:

```cpp
const auto & toks = slot.task->tokens;
const int64_t first_user_pos = slot.task->params.message_spans.first_user_message_pos();

if (first_user_pos > 0) {
    const size_t lcp = sys_cache->lcp_scan(toks);
    if (lcp >= kAnchorMinPos && lcp + (size_t) n_batch < (size_t) first_user_pos) {
        // snap back to a line start within 256 tokens
        ...
        const bool worth = d >= kAnchorMinPos &&
            (int64_t) d >= (int64_t) n_past + (int64_t) kAnchorMinGain &&
            (int64_t) d < (int64_t) toks.size() - (int64_t) n_batch &&
            !sys_cache->anchor_blocked(toks, d);
        if (worth) slot.anchor_pos = (int32_t) d;
    }
}
```

Constants in the patch:
- minimum anchor position: 2,048 tokens
- must gain at least 1,024 tokens over current restore point
- line snap-back search window: 256 tokens

When anchor position is reached, the server calls `save_sys_anchor(...)`, which snapshots the prefix and saves it as an anchor in `sys_cache`.

**Likely implication (please challenge):** this anchor-learning logic is scoped to shared material before the first user message — i.e. the system/tools prefix. If Konvo puts its stable M1/M2 content in later user/assistant messages, this exact anchor path may not help. If Konvo can assemble stable M1/M2 into the system/tools prefix, the design may fit better. Check all edge cases and tokenizer/template details before accepting this inference.

### 4. The cache-restore guard constrains what can be restored

Patch 0107 adds `sys_cache_plain(...)` and the restore path limits `n_past_max` by:
- total task tokens
- `n_tokens_shared`, if present
- first decision token position, if present
- aLoRA invocation start, if present

It disables system-cache reuse for non-plain state (interventions / active LoRA, with the aLoRA-before-invocation exception) and skips cache restoration for stateless tasks. If load fails, it removes the entry and clears partial context/speculative state.

Assess whether this is correct for Konvo's multi-responder/private-context design. In particular, would any user-specific or secret-bearing material ever be eligible to persist as a shared anchor? It must not be.

### 5. Checkpoints and prompt cache are not the same thing

`tests/server_checkpoints_test.py` uses `--ctx-checkpoints 1` with a tiny recurrent fixture. It checks that after a different assistant continuation, a later request can restore a checkpoint from four tokens before the previous prompt's end; the expected cache count is `first.prompt_n - 4`. This is a recurrent rollback/checkpoint test, not a Qwen4 PS5 runtime test and not the learned system-prefix anchor test.

The user startup args included `-ctxcp 1`. Review patch 0095 and patch 0010 to understand which in-memory checkpoints are kept/evicted and when a changed suffix can be rolled back.

## Questions for Gemini — please answer all

1. Precisely distinguish these mechanisms in v0.13.0: (a) normal in-memory longest-common-prefix slot reuse, (b) in-memory `--ctx-checkpoints`, (c) `--cache-disk`, and (d) `--sys-cache-dir` / learned anchors. What can each restore, and under which preconditions?
2. Is the small A/B test evidence that PS5LM cannot branch-reuse? Or is that conclusion invalid because `sys-cache-dir` was disabled and common content was after the first user boundary? Explain.
3. Does the anchor algorithm in patch 0103 only learn anchors before the first user message? Trace `first_user_message_pos()` and the full call path. What exactly is eligible to become an anchor?
4. Could Konvo's stable M1 and M2 both be placed in the system/tools prefix such that branch-specific M4 is later in the prompt, and then have PS5LM restore the stable M1/M2 state? What are the product/API/template implications, risks and limitations?
5. If M2 is a growing projection of recent turns, can it remain in a system message without introducing role/attribution or chat-template problems? Would a single large system message materially alter model behavior versus actual role-separated conversation messages? Do not assume equivalence.
6. Does the `--sys-cache-dir` feature only work when the application starts llama-server with explicit options/env? Could our stock PS5LM app have used it in these tests? Verify from docs and source.
7. Does `--sys-cache-anchors` require at least one prior divergent prompt / saved system-prefix entry before a new anchor can be learned? What is the lifecycle across prompts and across app/server restarts?
8. What tests are present in the release for system-prefix caching, anchors, context checkpoints, and branch divergence? Which are host-only, fixture-based, or console-verified? What is not tested?
9. Identify correctness/privacy hazards: model fingerprint, LoRA, interventions, speculative state, `n_tokens_shared`, stateless tasks, decision positions, aLoRA, media chunks, cache eviction, corruption, partial state restore.
10. Propose the smallest decisive experiment to test the relevant path on the user's PS5 **without another 45-minute prompt**. Ideally use a 2–4K stable system/tools prefix (over 2,048 tokens) and two different short suffixes, with required launch settings explicitly enabled if safe and possible. Specify exactly what logs and response stats constitute PASS/FAIL.
11. Is a disk-backed system-prefix checkpoint acceptable for a roleplay beat loop where low latency is important, or would a direct in-memory sequence checkpoint / clone / truncate API be preferable? Explain trade-offs.
12. List what evidence would make you change your conclusion. Challenge ChatGPT's inferences where warranted.

## Required response format

1. Executive verdict (one paragraph).
2. Source facts with file/patch references.
3. What the existing runtime tests actually prove / do not prove.
4. M1/M2/M4 fit assessment.
5. Risks and unresolved questions.
6. Cheapest next test with concrete procedure and expected metrics.
7. Independent alternative design, if you disagree with the anchor/checkpoint direction.

Do not claim any tests were run by you. Do not claim GitHub branch or commit status independently verified. No code changes or repository mutations.
