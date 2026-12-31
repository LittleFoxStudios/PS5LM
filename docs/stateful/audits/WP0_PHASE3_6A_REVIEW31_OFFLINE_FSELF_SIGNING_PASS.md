# WP0 Phase 3.6A — REVIEW_31 Offline fSELF Preparation and Signing Pass

**Date:** 2026-12-31  
**Repository:** LittleFoxStudios/PS5LM  
**Documentation branch inspected:** stateful/v0.13.0-restart  
**Branch HEAD before this checkpoint:** 2ca188e5d7087718e5f89a0dc360bc03ffdd651d  
**WP0 root HEAD reported by REVIEW_31:** 03eaf691c1012f8d4d99e8107eeef0db5ae8151e  
**llama.cpp submodule HEAD reported by REVIEW_31:** d2bceda3de6d61429b885f4f012bc983c6dcfd50  
**Source classification:** isolated WP0 diagnostic copy derived from the WP0 worktree; diagnostic instrumentation is in the WP0 harness overlay. The six llama.cpp archives reused for the REVIEW_28 link were produced from the historical build directory and remain subject to the REVIEW_30 provenance limitation.  
**Verdict:** OFFLINE fSELF PREPARATION AND SIGNING PASS — NOT TRANSFERRED OR TESTED ON PS5.

## 1. Purpose and authorization boundary

The owner explicitly authorized offline conversion and signing of the exact REVIEW_28 instrumented ELF inside the isolated diagnostic worktree. The scope excluded PS5 transfer, installation, mounting, launch, execution, env-file changes, production title PPSA99575, recompilation/relinking via prospero-lld, modification of the original WP0 worktree, installable package creation and Git mutation.

This checkpoint records the REVIEW_24–REVIEW_31 progression and closes only the offline artifact preparation/signing gate. It does not authorize or claim PS5 runtime validation.

## 2. Evidence inspected

ChatGPT independently fetched the following five files from [the published REVIEW_31 packet](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_31):

| File | Git blob SHA-1 |
|---|---|
| REVIEW_31_OFFLINE_FSELF_PREPARATION.md | 1f7a1c8a67a8b514ad0d7b8a487851f386252974 |
| 01_preflight.txt | 33f24b929a2c6074214d435bd171213449e4686d |
| 02_ps5_native_tool_link.txt | 660041a560850a0ff5c0784d3b6e98ffc8ffc524 |
| 03_ps5_native_tool_sign.txt | 39b9cabd12fa1e6f06fb1d43a1c64b2dedc1066d |
| 04_self_inspect.txt | 20b4994d8fb331718afbc0fbd26769a93154a93d |

The report was cross-checked against the separate preflight, link, signing and inspect outputs. The source review records REVIEW_28/29/30 were also checked for continuity of input ELF identity and the archive provenance caveat.

**Evidence limitation:** the signed eboot.bin and intermediate eboot.elf binary files themselves were not included in the published REVIEW_31 packet. Their size and SHA-256 values below are internally consistent across the report and command-output records, but ChatGPT did not independently recompute those file hashes from binary bytes.

## 3. REVIEW_24–REVIEW_30 context

### REVIEW_24 — selector path

The env-file selector path resolved the complete tuple 65,536 context / 8,192 output / 4,096 M4 with selector_source="env" and env_origin="env_file". Generation completed 8,192/8,192 tokens; clone equivalence, seq0 invariance, seq1 cleanup and Direct Memory checks passed. The transaction nevertheless failed the strict latency gate: 23.8232 seconds combined, comprising 23.763772 seconds M4 prefill, 13.522 ms clone and 45.902 ms first token. Harness exit code was 1 due to latency_ge_15s. The process exited cleanly; this was not reported as a crash or SIGSYS.

### REVIEW_25 — read-only bottleneck audit

The read-only audit compared REVIEW_23 M4=1,024 prefill (6.2889 seconds) with REVIEW_24 M4=4,096 prefill (23.7638 seconds). It traced the harness timer to decode_tokens_for_seq(), llama_synchronize() and during-M4 memory snapshots; fixture construction, hashing and Kpool probes were outside the timer. The synthetic prompt fixture had only 96 unique token IDs. The audit inferred per-ubatch MoE-streamed prefill was the dominant cost but did not prove a full split among GPU compute, router-ID wait, expert-file reads and Kpool repooling. It recommended diagnostic instrumentation and explicitly rejected relaxing the 15-second requirement.

### REVIEW_26 — instrumentation design

The opt-in WP0_M4_DIAG_TIMING instrumentation patch was limited to wp0_harness.cpp in the isolated worktree /home/josh/src/PS5LM-wp0-r26-diag. The original worktree was reported unchanged. The audit clarified that llama_moe_cache::max_batch is 512 while the harness default n_ubatch is 64. The timing design measured harness-level CPU preparation, decode-call wall time, synchronization, memory snapshot overhead and chunk timing; it did not implement internal GPU-only or full MoE sub-stage timing.

### REVIEW_27 — timer-boundary refinement

The isolated harness reserved the per-chunk timing vector before entering the M4 timer. Isolated source hash: 25b51aeee765cca7fc0e221788d18dbd85acbcb1788a4e76b6b5d91aa3b3dee5. Original source hash: b5a57e06684e1d52a830a1034c60d275a6f98c1e84e3991f75fb8874bc3435c0. A standalone diagnostic object compile was reported successful. No binary execution, CTest, PS5 test or Git mutation was reported.

### REVIEW_28 — instrumented ELF link

The isolated compile and link reported exit code 0, five warnings, passing ELF inspection and required diagnostic strings. The opt-in macro was scoped to wp0_harness.cpp only. Output ELF:

- Path: /home/josh/src/PS5LM-wp0-r26-diag/build/review28-instrumented-link-only/artifacts/llvm-pie.elf
- Size: 144,993,896 bytes
- SHA-256: eed6962f5591d832c74c5e228de993332c8a8858d93571b0b3293b0e66fc5317

No host execution, CTest, signing, PS5 access or runtime test occurred.

### REVIEW_29 — linker input inventory and preservation audit

The audit expanded the linker command and inventoried objects, six reused llama.cpp archives, generated heap/compatibility archives, RADV/SDK libraries, shared libraries and linker scripts. It rechecked the REVIEW_28 ELF hash and reported that the original WP0 worktree and harness source were preserved. No rebuild, relink, sign, execute, PS5 transfer or Git mutation was reported.

### REVIEW_30 — archive build-time source provenance

The read-only archive audit found CMake/Ninja metadata and records for all six llama.cpp archives in one Ninja invocation. It recorded Ubuntu Clang 18.1.3 in sampled archive member compiler comments and found no WP0_M4_DIAG_TIMING define in the llama.cpp compile commands.

**UNVERIFIED — retained limitation:** the historical build evidence directory did not contain a per-file source SHA-256 snapshot or Git diff snapshot from archive build time. Exact historical dirty-source bytes used to create the six reused archives therefore cannot be cryptographically attested. Current source equivalence and timestamps are insufficient. This limitation is acceptable only for this controlled diagnostic artifact; it is not release-grade source provenance. Rebuilding archives after the fact would not restore the missing historical proof.

## 4. REVIEW_31 signing operation

### 4.1 Worktree and input identity

The report records these identities:

- Original WP0 worktree: root HEAD 03eaf691c1012f8d4d99e8107eeef0db5ae8151e; llama.cpp HEAD d2bceda3de6d61429b885f4f012bc983c6dcfd50; original status contained the reported modified llama.cpp submodule marker and untracked ps5/wp0_harness directory.
- Isolated diagnostic worktree: same root HEAD and llama.cpp HEAD; same status shape; isolated instrumented wp0_harness.cpp retained its expected REVIEW_27 hash.
- REVIEW_28 source ELF: 144,993,896 bytes; SHA-256 eed6962f5591d832c74c5e228de993332c8a8858d93571b0b3293b0e66fc5317.
- REVIEW_31 copied input ELF: same size and SHA-256.

The report says original REVIEW_28 ELF, copied input and original WP0 worktree remained intact.

### 4.2 Signing utility

Reported utility:

- Path: /home/josh/src/PS5LM-wp0-r26-diag/.deps/src/PS5_Vulkan/build/host/ps5-native-tool
- Size: 212,816 bytes
- SHA-256: cee4d715507ccc892b6db41692d923b42f23848ec76a259401c2fab04d4a82e4
- File identity: ELF 64-bit LSB PIE executable, x86-64, dynamically linked.
- Version string: not supplied as a separate version field. The utility's executable SHA-256 identifies the exact reported tool binary.

### 4.3 PS5-format ELF post-processing

The reported command was ps5-native-tool link with the REVIEW_28 llvm-pie.elf as input, separate eboot.elf output, the PS5 SDK stub directory and explicit AGC/AGC Driver/AMPR stubs, module SDK 0x02000009 and companion SDK 0x08050001.

Exit code: 0.

Reported output:
- eboot.elf
- 67,081,816 bytes
- SHA-256: 0f54ba9479aedb47b18e552a39f21b1576367a5a4664748e79ea0c40b02eceef

This is PS5-format ELF post-processing by ps5-native-tool link. It is not a prospero-lld relink or source recompilation.

### 4.4 fSELF conversion and signing

The reported command was:

ps5-native-tool self --sign --in eboot.elf --out eboot.bin --magic 0x1D3D154F

Exit code: 0.

Reported output:
- eboot.bin
- 66,502,047 bytes
- SHA-256: d379bb6b65aaeafe8a6ef91f57994eea9f0270ba4190b47e779f47fb60c092f3

Reported first 16 bytes:
4f 15 3d 1d 00 01 01 12 01 01 00 00 60 05 10 05

The leading bytes encode the requested little-endian magic 0x1D3D154F.

### 4.5 Read-only inspection

The reported self --inspect command exited 0 and returned:

- container: signed, plaintext
- segments: 12
- authority: 0x3100000000000002
- program type: 0x0000000000000001
- app version: 0x0000000000000000
- firmware version: 0x0000000000000000
- digest: f950fc53f07e31a0e886d095486f9aa1826311dc1bc7025fed1aa2b900e8fe93
- integrity: valid

The inspect digest is container metadata and is not the same value as the reported SHA-256 of the complete eboot.bin file.

## 5. Boundary and preservation findings

**FACT — as reported in the REVIEW_31 evidence:** original REVIEW_28 ELF intact; copied input intact; original WP0 worktree intact; isolated source/status intact.

**FACT — reported not performed:** no prospero-lld relink/recompile, host execution, PS5 connection/transfer/install/launch, /data/PS5LM/env.txt edit, PPSA99575 touch, .pkg/.fpkg creation, Git commit or Git push.

**INDEPENDENT REVIEW LIMIT:** ChatGPT independently fetched and cross-checked the five text files in the published REVIEW_31 packet. The two binary outputs themselves were not published in that packet, so their byte hashes have not been independently recomputed in this review.

## 6. Final classification

- **FACT:** the REVIEW_31 packet records successful PS5-format ELF post-processing, fSELF signing and self-inspection, each with exit code 0.
- **FACT:** self-inspection reports a signed, plaintext container with 12 segments and integrity valid.
- **FACT:** the reported input ELF hash matches the REVIEW_28 and REVIEW_30 references.
- **UNVERIFIED:** independent byte-level recomputation of eboot.elf and eboot.bin hashes; the binary files were not included in the published packet.
- **UNVERIFIED:** historical build-time dirty-source provenance for the six reused llama.cpp archives, retained from REVIEW_30.
- **UNVERIFIED:** actual PS5 installation, launch, runtime behaviour, M4 timing, sequence invariance under this signed artifact, and the strict <15-second combined latency gate.
- **PROPOSAL:** after independent review of this checkpoint, the owner may separately authorize the first PS5-side transfer/install/diagnostic run using PPSA99576 only. That authorization is not included in REVIEW_31.
- **PROHIBITED:** production title PPSA99575 and production Stateful integration remain outside WP0 scope.

## 7. Next gate

The next gate is a separately approved, single PS5 diagnostic run using only PPSA99576, preserving the existing runtime correctness checks and strict latency requirement. Do not infer transfer, installation or launch permission from the offline signing authorization. Capture the new diagnostic event and all existing WP0 correctness/memory evidence. Do not tune ubatch, relax latency, change environment defaults, expand the matrix or begin production integration as part of that first diagnostic run without a separate owner-approved scope.

For any later console-side fSELF read-back, account for the established ftpsrv SELF-aware behaviour: default FTP RETR can unwrap SELF; raw on-console fSELF byte verification requires disabling that behaviour before read-back.

**Final verdict: OFFLINE fSELF PREPARATION AND SIGNING PASS — NOT YET TRANSFERRED OR TESTED ON PS5.**
