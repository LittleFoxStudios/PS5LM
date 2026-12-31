# WP0 Phase 3.6A — selector-based multi-configuration preparation review

**Date:** 2026-12-31  
**Branch:** stateful/v0.13.0-restart  
**Evidence packet:** [REVIEW_13](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_13)

## Purpose

Prepare WP0 to run the context/output/M4 matrix using one corrected PS5 binary, selecting one tuple per launch through /data/PS5LM/env.txt. This avoids requiring dashboard CLI arguments and avoids rebuilding for each tuple.

The prior Phase 3.5T runtime pass is a distinct result: 65,536 context / 8,192 output / 1,024 M4, with 8,192 generated tokens, seq1 cleanup, seq0 invariance and 6.6432 seconds combined clone + M4 + first-token latency. It does not test the remaining matrix.

## REVIEW_13 reported work

- Stage 1 preflight and source inventory.
- Stage 2 selector/prelog source changes.
- Stage 3 host safety/selector tests and evidence.
- CMake safety-test-only configuration with warning flags.
- CTest: 2/2 reported passing.
- Selector test: 136 checks reported passing.
- PS5 target binary build: NO.
- Signing/package/install/launch: NO.

The host build produced the safety and selector test executables only. It did not compile the modified production wp0_harness.cpp; therefore the reported warning-clean host build is not a production integration compile result.

## Source review

The selector implementation provides strict tuple parsing and provenance checks, rejects duplicate/partial/conflicting/mixed-source selector values, enforces allowed values and the context margin, and requires single-transaction mode for environment tuple selection. Existing CLI tuple selection is retained.

The prelog helper uses a process-local mutex around open-to-close and a whole-file POSIX fcntl lock around EOF inspection and append. It handles unterminated existing tails by inserting a separator, retries interrupted I/O, treats zero-byte writes as errors, preserves the first failure and records secondary unlock/close errors. It does not claim crash durability without fsync.

The selector test source is now present in REVIEW_13. Its reported SHA-256 matches the value in the evidence file: 2F24530EA0E77D2BB9EA91F042AAB048981CC7820F02FACA0D6D861F3E5D4E8F.

## Review finding requiring correction

The test declares global g_pass as a plain int, while the concurrent test calls check() from multiple worker threads. Incrementing that shared counter without synchronization is a C++ data race. The recommended narrow fix is an atomic counter (the source already includes <atomic>) and an atomic load when reporting the final count. Gemini is preparing a test-only correction and separate follow-up evidence. REVIEW_13 should remain immutable.

The concurrent test uses a mocked lock callback. It checks process-mutex serialization but does not independently prove real cross-process fcntl behavior. SDK header inspection establishes API declarations/constants only.

## Gate disposition

**Completed/reported:** REVIEW_13 Stages 1–3 host-side preparation.  
**Pending:** narrow test counter correction and independent follow-up review.  
**Not yet authorized/performed:** production PS5 target compile; PS5 binary build; signing; packaging; installation; console launch.  
**Still open:** all 16 runtime tuples, 40 lifecycle cycles, total GPU allocation stability and APR hardware activity.

The intended execution sequence after separate approval is: compile the corrected harness for PS5, produce one corrected binary, then change only the environment tuple in /data/PS5LM/env.txt between test launches while preserving the same binary identity. The Phase 3.5T binary cannot be assumed to contain or support these selectors.

Production Stateful integration remains unauthorized.