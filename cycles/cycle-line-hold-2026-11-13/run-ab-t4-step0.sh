#!/bin/bash
# T4 step 0 A/B: gains {0, 0.05, 0.25} x 10 seeds, sequential (DESIGN-T4-DELTA §1).
# Run AFTER the sim.ts:2297 flip (default 0 -> 0.25). Gains are passed
# explicitly by measure-line-hold-ab.ts, so each file measures its own gain.
# Usage: nohup ./run-ab-t4-step0.sh > ab-t4-step0.log 2>&1 &
# ~90 min total (10 seeds x ~3 min each x 3 gains). Then merge:
#   python3 merge-ab-t4-step0.py  -> ab-t4-step0.json
set -u
CYC="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(dirname "$(dirname "$CYC")")"
cd "$CYC" || exit 1
for spec in "0 g0" "0.05 g005" "0.25 g025"; do
  set -- $spec
  gain="$1"; suffix="$2"
  echo "=== gain $gain -> ab-t4-step0-$suffix.json $(date -u +%H:%M:%S) ==="
  node measure-line-hold-ab.ts "$ROOT" "ab-t4-step0-$suffix.json" "$gain" ab
  echo "=== gain $gain done $(date -u +%H:%M:%S) ==="
done
echo "=== merging ==="
python3 merge-ab-t4-step0.py "$CYC"
echo "=== ALL DONE $(date -u +%H:%M:%S) ==="
