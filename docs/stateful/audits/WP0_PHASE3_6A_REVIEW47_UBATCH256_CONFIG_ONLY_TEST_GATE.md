# WP0 Phase 3.6A — REVIEW_47 proposed gate: single-variable ubatch=256 hardware test

**Date:** 2027-01-01  
**Target:** PPSA99576 only  
**Mode:** PROPOSED — no execution authorized.

## Objective

Measure the effect of raising only n_ubatch from 128 to 256 on the existing REVIEW_45 M4=4,096 workload. Do not combine this with a MoE cache increase.

## Proposed tuple

- Context: 65,536
- Output: 8,192
- M4: 4,096
- n_batch: 256
- n_ubatch: 256
- MoE cache budget: retain 5,632 MiB
- Same model, corpus fixture, selector mode, sequence correctness checks and logging semantics.
- Combined clone + M4 prefill + first token remains strictly below 15 seconds.

## Preconditions / report reconciliation

Before any run, resolve what the REVIEW_45 raw line "Vulkan0 MoE cache size = 5631.38 MiB for 8910.00 MiB of host experts" measures and reconcile it with moe_actual_alloc_bytes=UNVERIFIED in JSONL. The Direct Memory format warning from REVIEW_43 must not be marked fixed without mapping the exact warning call and its field. Preserve the 0.75 GiB reserve and all allocation/device-loss checks.

The REVIEW_46 owner-supplied source report says local dirty-overlay max_batch=512 and check_stream(256) requires no more slot capacity than check_stream(128), because the Qwen4 expert dimension caps the slot request. Verify the current source identities before modifying runtime configuration. Do not use the public upstream max_batch=32 value as a substitute for the dirty ISO overlay.

## Single-variable change

Change only n_ubatch from 128 to 256 in the existing shared configuration. Keep n_batch=256 and cache budget=5,632 MiB. Preserve every other option and WP0 selector. Use a new run ID and unique log destinations; record exact before/after file hashes and diff. The exact env/config mutation is not authorized yet.

## Runtime stop rules

- Confirm live effective n_ubatch=256 before the transaction.
- Stop if effective value differs or config validation fails.
- Do not reduce context/output/M4 or relax the latency target.
- Stop on allocation failure, device loss, sequence/Kpool mismatch, cleanup failure or Direct Memory reserve breach.
- Treat point-in-time DM samples as qualified evidence, not a complete intra-call peak.
- Capture every MoE profile line and memory event.
- Preserve the existing REVIEW_43/45 binaries, packages, logs and source tree.

## Separate future APR experiment

External PS5LM issue #164 reports that loose /data model files do not resolve through APR, while PPR-packaged/installed paths do. A PPR-packaged model experiment may be a high-value later performance lever, but it requires a separate package/deployment plan and explicit approval. Do not combine package changes with the ubatch-only test.

## Authorization

This document is a proposed gate only. No app-args/env edits, PS5 run, packaging, source changes, build, signing, deployment, installation or launch are authorized by this checkpoint. Obtain separate explicit owner approval before execution.
