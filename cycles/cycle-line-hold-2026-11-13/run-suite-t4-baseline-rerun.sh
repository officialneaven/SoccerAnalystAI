#!/bin/bash
# T4 baseline re-run: the 4 files whose child processes died mid-run in the
# full baseline suite (file-level 'test failed', 0 tests reported each).
# Run SEQUENTIALLY, one file at a time, to avoid the memory/CPU contention
# of the full concurrent run. Usage:
#   nohup ./run-suite-t4-baseline-rerun.sh > lh-suite-t4-baseline-rerun.log 2>&1 &
# Each file writes its own log: lh-suite-t4-baseline-rerun-<name>.log
set -u
CYC="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(dirname "$(dirname "$CYC")")"
cd "$ROOT/engine" || exit 1
for f in basic-rules d4-fields defending restarts; do
  echo "=== $f $(date -u +%H:%M:%S) ==="
  node --test "test/$f.test.ts" > "$CYC/lh-suite-t4-baseline-rerun-$f.log" 2>&1
  echo "=== $f exit=$? $(date -u +%H:%M:%S) ==="
  grep -E "^ℹ (tests|pass|fail|cancelled)" "$CYC/lh-suite-t4-baseline-rerun-$f.log" || true
done
echo "=== ALL DONE $(date -u +%H:%M:%S) ==="
