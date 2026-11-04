# PS5LM Stateful WSL Snapshot — 2026-11-04

This package preserves the llama.cpp working-tree delta against its exact pinned baseline.

## Contents
- llama.cpp-working-tree.patch: complete tracked submodule overlay.
- llama.cpp-untracked/: two new server-introspect source files.
- e2e/: standalone API smoke-test harness; not Fur-AI E2E proof.
- parent-build-app.patch: copy of the parent build-script delta.
- llama.cpp-tracked-changes.txt and llama.cpp-diff-stat.txt: change inventory.
- EXCLUDED-INVENTORY.txt: excluded backups and unexplained empty files, recorded by hash.
- MANIFEST.txt and SHA256SUMS: snapshot metadata and integrity checks.

## Exact baselines
Parent: a95cb0f36c4ac0fc9bf238eb3a8c3fb4311d3786
llama.cpp: 04f7226a2c12c7f382c545a6db5a034266aa53cb

## Reconstructing the llama.cpp overlay
Start from the exact llama.cpp baseline above. From the parent repository root run:

git -C third_party/llama.cpp apply --binary "$PWD/snapshot-artifacts/2026-11-04/llama.cpp-working-tree.patch"

Then copy the two files from llama.cpp-untracked/tools/server/ into third_party/llama.cpp/tools/server/.

Do not apply this overlay to another submodule baseline.

## Important
The root patches/0010-stateful-chat-kv-append.patch is retained separately and is not automatically applied by the reconstruction instructions.
The harness does not prove Fur-AI IndexedDB persistence, sidecar readback, or full protocol conformance.
Excluded backups and unexplained zero-byte files remain untouched in the original checkout.

## Build reconciliation warning

See `BUILD-RECONCILIATION.txt` before building.

The root patch series and the captured current llama.cpp working-tree
overlay are two separate representations. Patch 0010 applies to the
clean pinned baseline, but neither forward nor reverse applicability
checks succeed against the current modified tree.

Do not apply the patch series on top of the captured overlay without
first reconciling them. The captured overlay has not been build-verified.
