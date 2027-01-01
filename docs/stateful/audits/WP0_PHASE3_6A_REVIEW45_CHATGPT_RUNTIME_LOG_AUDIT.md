# WP0 Phase 3.6A — REVIEW_45 ChatGPT runtime and log audit

## 49. WP0 Phase 3.6A — REVIEW_45 deployment, effective config and first M4=4K hardware result (2027-01-01)

The owner published the REVIEW_45 evidence packet at [LittleFoxStudios/GPT/SCRATCH/TEST_REVIEW/REVIEW_45](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_45). ChatGPT retrieved and parsed the preflight, conversion/signing/SELF-inspection records, supplementary-asset verification, app-args/env snapshots, ShadowMount+ log, raw runtime log and JSONL. This is a log/content audit; it does not claim fresh SHA-256 recomputation of every REVIEW_45 file or direct PS5 access by ChatGPT.

### 49.1 Deployment and provenance

The published preflight records expected ISO root HEAD 03eaf691c1012f8d4d99e8107eeef0db5ae8151e, harness SHA-256 2a7ed27139209799e487cc09a876c6db41bc5960fa995bacdce17860615d84ed, REVIEW_43 ELF size 145036400 and SHA-256 d6113bc22a6face68ee74b2c829fa29cc6bdb26879f565013d27a7ddcd46dcdb. The signing tool SHA-256 is reported as cee4d715507ccc892b6db41692d923b42f23848ec76a259401c2fab04d4a82e4.

The tool output reports converted eboot.elf: 67,116,792 bytes, SHA-256 108e1bae10323cfcfe1070b074e4220214710ef3c5d7d8e3878808f4bd593cc3; signed eboot.bin: 66,538,575 bytes, SHA-256 30be5a9d439ed0eccb894d78fd93adce387a972fc67e5a9b2dd8dda3f121e8af. SELF inspection reports signed/plaintext, 12 segments and integrity valid. All four listed supplementary files report PASS against expected hashes; param.json identifies PPSA99576.

The ShadowMount+ log records removal of the prior PPSA99576 source, installation of the new title (Installed NEW!), launch mount/sandbox preparation and process start as PPSA99576 PID 101. It later records process exit and runtime-layer release. These records establish the reported deployment/launch path for the test title; they do not imply access to PPSA99575.

### 49.2 Shared configuration — PASS

The captured app-args.txt is 369 bytes and contains -b 256 / -ub 128. Runtime JSONL shared_config reports source /data/PS5LM/app-args.txt, size 369, SHA-256 1e7c0aafb7d48ea071b6b3dc264d41ec13a6c0d6bb7101385b443cee6b220b6e; requested n_batch=256 / n_ubatch=128; both imported; no rejected options or CLI overrides; parse validation PASS.

The subsequent effective_config event reports live n_batch=256, n_ubatch=128, context 65,536, unified KV, Flash Attention, q8_0 K/V, MoE streaming enabled, configured MoE cache budget 5,905,580,032 bytes (5,632 MiB), and effective_config_validation PASS. This is the first direct evidence that the shared file reaches the live llama context. moe_actual_alloc_bytes remains UNVERIFIED; the reported cache budget is configuration, not a measured physical allocation.

### 49.3 Bounded transaction result

Run ID: phase36a-r45-20270101T033015Z. Tuple: context 65,536; output 8,192; M4 4,096; one transaction. The M4 fixture hash matches REVIEW_24: D249A286FAF31576637FC0F0E140BF50C91B1F05A75FE6EC4CA422BD94E221FB; 96 unique tokens; diversity 0.0234.

| Metric | REVIEW_45 |
|---|---:|
| Clone | 13,860 µs |
| M4 prefill | 21,294,183 µs |
| First token | 365,197 µs |
| Combined | 21.6732 s |
| Cleanup | 17,158 µs |
| Generated tokens | 8,192 / 8,192 |
| DM minimum-largest-free sample | 4,330,618,880 bytes |

The strict combined latency requirement remains <15.0 s. REVIEW_45 therefore FAILS latency by 6.6732 s. M4 prefill is the dominant measured term. Do not lower M4 length, output, context or the latency threshold to turn this into a pass.

Transaction correctness fields report clone equivalence, seq0 tensor/fingerprint/Kpool matches, seq1 refreshed/empty, cleanup verified and zero allocation-failure flags as true. The transaction reports no context unusable condition. total_gpu_alloc_stability remains UNVERIFIED. JSONL memory records are point-in-time samples, not an intra-call peak; Direct Memory acceptance remains qualified by the known %lu / unsigned long long source warning. The 0.75 GiB reserve threshold is unchanged.

### 49.4 APR and file-read evidence

The raw runtime log says PS5 APR is unavailable for the 22,822,007,232-byte model file at /data/PS5LM/models/Qwen4-35B-A3B-RP-Uncensored.i1-IQ2_XS.gguf and falls back to pread (reported rc=0xffffffff, id=0xffffffff, apr_sz=0). The end-of-run MoE log reports 77,126.19 MiB read from file across 18,188 calls / 257,475 ranges in 41,600 ms (1,853.99 MiB/s). This is a run-level aggregate, not an M4-only read-time measurement. APR failure cause, initialization prerequisites and path requirements remain unknown pending REVIEW_46 source inspection.

### 49.5 REVIEW_24 vs REVIEW_45 comparison and caveats

Both runs use the same 4,096-token M4 fixture hash and the same 65,536 / 8,192 tuple. REVIEW_24 effective ubatch was 64; REVIEW_45 effective ubatch was 128.

- M4 prefill: 23.763772 s to 21.294183 s (about 10.4% lower; about 11.6% higher token throughput).
- Combined: 23.8232 s to 21.6732 s (about 9.0% lower).
- The latency gate still fails in both runs.

The sampled in-M4 MoE profile lines are not equivalent windows and must not be treated as integrated M4 totals:
- REVIEW_24 at elapsed_us=673176952: 33,600 copies; 8.2 ms/copy; 6.7 ms waiting for expert IDs; 1.51 ms read; 6.3 ms between copies; 3.8 fills/copy.
- REVIEW_45 at elapsed_us=645485929: 16,800 copies; 14.2 ms/copy; 12.2 ms waiting for expert IDs; 2.07 ms read; 7.6 ms between copies; 5.0 fills/copy.

These one-line samples do not show router-ID wait or file-read time dropping at ubatch 128; in the displayed sample they are higher. Because cumulative copy counts and sampling windows differ, this alone does not prove ubatch 128 worsened the aggregate. REVIEW_45 has two JSONL during_m4_prefill memory snapshots at 637190442 and 647626084 µs, then after_m4_prefill at 657192514 µs. Its JSONL has no event named m4_diag_timing; its raw .log contains no M4/prefill/clone/timing lines. REVIEW_24 similarly exposes point snapshots and terminal tx timing, not a per-substage timer stream. Do not invent missing stage boundaries.

### 49.6 Disposition

PASS: Fresh test-title signing/inspection and reported PPSA99576 install/launch; shared app-args provenance and live effective n_ubatch=128; one transaction's sequence/Kpool preservation and seq1 cleanup.

FAIL: Strict combined latency target for M4=4,096 (21.6732 s).

UNVERIFIED / OPEN: APR availability root cause; actual MoE cache allocation; total GPU allocation stability; full memory-safety acceptance; complete 56-test/configuration/lifecycle/stress matrix; representative RP corpus; Direct Memory aggregate trust pending format-warning correction.

See the [REVIEW_45 evidence packet](https://github.com/LittleFoxStudios/GPT/tree/main/SCRATCH/TEST_REVIEW/REVIEW_45).

