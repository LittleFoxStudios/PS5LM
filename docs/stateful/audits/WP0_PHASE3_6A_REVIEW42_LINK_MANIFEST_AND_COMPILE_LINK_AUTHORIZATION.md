# WP0 Phase 3.6A — REVIEW_42 link manifest and compile/link authorization checkpoint

**Date:** 2027-01-01  
**Repository:** `LittleFoxStudios/PS5LM`  
**Documentation branch:** `stateful/v0.13.0-restart`  
**Runtime scope:** WP0 diagnostic title `PPSA99576`; production application `PPSA99575` remains protected.  
**Implementation worktree:** ISO diagnostic worktree `/home/josh/src/PS5LM-wp0-r26-diag`.  
**Protected worktree:** `/home/josh/src/PS5LM-wp0`.  
**Disposition:** owner authorization received for the isolated compile/link operation; execution and resulting ELF are not yet evidenced.

## 1. Why this checkpoint exists

The REVIEW_36–REVIEW_38 source implementation and host validation are complete as reported in the preceding checkpoint. The remaining production-harness compile/link gate was then subjected to a read-only preflight and a separately authored link manifest.

The owner explicitly authorized the isolated compile/link operation in this conversation on 2027-01-01. This record supersedes the prior statement that compile/link authorization was still outstanding. It does **not** claim that the command has run or that the target is link-compatible.

## 2. REVIEW_42 manifest — independent structural audit

Manifest: [REVIEW_42_LINK_MANIFEST.txt](https://github.com/LittleFoxStudios/GPT/blob/main/SCRATCH/TEST_REVIEW/REVIEW_42/REVIEW_42_LINK_MANIFEST.txt)  
Git blob SHA: `1f020ebb9e9d0272ce4c627a1a6d93350d0fa087`.

ChatGPT fetched the published file from GitHub and independently checked the complete linker manifest:

| Check | Result |
|---|---:|
| `DEF_SYMBOLS` entries | 83 |
| Unique symbols | 83 |
| Generated version-map entries | 83 |
| Missing / extra / duplicate map entries | 0 / 0 / 0 |
| `--wrap` arguments | 17 |
| SDK shared libraries | 32 |
| Final ELF output argument | Present |
| Truncated final linker command | None |

The final command contains both version scripts, six object files, the llama/ggml archive group, compatibility and generated SDK heap archives, three generated stubs, the RADV archive under whole-archive, SDK runtime archives, LLVM builtins and the explicit SDK shared-library list. The manifest ends at the requested ELF output; it does not include signing, SELF conversion, packaging, staging, transfer, installation or launch.

This is a structural consistency audit only. It does not prove that the compiler or linker succeeds, that all inputs are present, or that the resulting ELF is valid for the PS5.

## 3. Mandatory execution-time correction

Before invoking the final link command, the local executor must apply these safeguards to archive discovery:

```bash
export LC_ALL=C

/usr/bin/find "$OUT/cmake/llama" -type f -name '*.a' -print0 |
  /usr/bin/sort -z > "$OUT/logs/llama-archives.list0"

mapfile -d '' -t LLAMA_ARCHIVES < "$OUT/logs/llama-archives.list0"

(("${#LLAMA_ARCHIVES[@]}" > 0)) || {
  echo "ERROR: no llama/ggml archives found" >&2
  exit 1
}
```

The output list is kept inside `$OUT`; the locale and archive ordering are deterministic; discovery is restricted to regular archive files; and an empty archive set fails explicitly.

## 4. Authorized operation and exact endpoint

**Owner authorization:** explicitly granted on 2027-01-01 for isolated compile/link only, after applying the correction above.

**Only authorized output endpoint:**

```text
/home/josh/src/PS5LM-wp0-r26-diag/build/review38-shared-cfg-link-only/artifacts/llvm-pie.elf
```

The local executor must revalidate immediately before starting that the output directory does not already exist. If it exists, abort; do not reuse, overwrite or clean it. Create build artifacts, logs, generated files, temporary files and the ELF only under the fresh `$OUT` directory.

The operation is ISO-only. It must use the already prepared source and patch state without editing source, replaying patches, resetting/cleaning the worktree, changing submodule state or modifying the checked-out SDK. Any SDK heap preparation that is part of the approved recipe must be performed only in the extracted/generated copy under `$OUT`, never in the SDK checkout.

Do not execute:
- `build-wp0-ps5.sh`;
- `scripts/apply-patches.sh` or any patch replay/reset/clean helper;
- `radv-link.sh` (its generated map path is outside the approved output directory);
- any operation that mutates the SDK checkout or the existing RADV map.

The manifest's generated version map must remain under `$OUT/generated/`. Do not reuse the older `build/review28-instrumented-link-only` artifacts.

## 5. Explicit exclusions and stop condition

Stop immediately after `$OUT/artifacts/llvm-pie.elf` is written.

Not authorized by this approval:
- source edits, patch application/replay, reset/clean, submodule changes or SDK-checkout mutation;
- signing, `ps5-native-tool link`, SELF/fSELF conversion, packaging, title staging or ZIP creation;
- FTP/USB transfer, console configuration changes, installation/import or launch;
- any access to or modification of production title `PPSA99575`;
- any additional output outside the fresh `$OUT` directory.

A successful compile/link would establish only target compile/link compatibility for these exact inputs. It would not demonstrate PS5 runtime consumption of `app-args.txt`, effective `n_ubatch=128`, latency, the remaining runtime matrix, lifecycle acceptance, total GPU allocation stability, APR hardware activity or production Stateful integration. Those remain separate gates.

## 6. Execution and evidence status

**Authorization:** RECEIVED.  
**Manifest structural audit:** PASS.  
**Compile/link execution:** PENDING — no command transcript, exit code, ELF size or ELF hash has been supplied in this checkpoint.  
**Resulting ELF audit:** PENDING.

The ChatGPT GitHub connection can read and update repository documentation, but this session has no shell connected to the owner's WSL worktree. ChatGPT therefore did not execute the local compile/link operation and does not represent this limitation as a build failure. A local WSL-capable executor must run the narrowly authorized operation and return the complete command record and logs for independent review.

Required post-run evidence includes the exact commands/tool versions, configure/build/link logs and exit codes, warnings, resolved linker inputs, output ELF size and SHA-256, and before/after worktree/submodule/SDK/RADV-map identities. Any unexpected source, submodule, SDK-checkout, patch-state or protected-worktree mutation is a stop condition. Do not proceed to signing or deployment based solely on a successful link.

