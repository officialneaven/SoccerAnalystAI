#!/bin/bash
# Calibration driver: 8 single-constant branches off baseline 94697f0.
# For each: create branch, apply calibration (assert 1 match), commit,
# run suite + A/B headline (seeds 42,1,2) + lead (seeds 42,1,2).
# Run from the repo root, in background. Logs everything; a failed step
# is recorded and the driver continues to the next branch (suite/A-B
# failures are DATA, not driver errors). Ends on main 94697f0.
set -u
ROOT=/home/hatch/workspace/SoccerAnalystAI
CYCLE=$ROOT/cycles/cycle-ramp-calibration-2026-11-08
BASE=94697f0
cd "$ROOT" || exit 1

run_branch() {
  local name="$1" branch="$2" desc="$3"
  echo "=== $name ($branch) $(date +%H:%M:%S) ===" | tee -a "$CYCLE/driver.log"
  git checkout -b "$branch" "$BASE" >> "$CYCLE/driver.log" 2>&1 || { echo "CHECKOUT FAIL $name" | tee -a "$CYCLE/driver.log"; return 1; }
  python3 "$CYCLE/apply-calibration.py" "$name" >> "$CYCLE/driver.log" 2>&1 || { echo "APPLY FAIL $name" | tee -a "$CYCLE/driver.log"; git checkout main --quiet; return 1; }
  git diff --stat >> "$CYCLE/driver.log" 2>&1
  git add engine/src/sim.ts
  git commit -m "Calib $name: $desc (branch-and-compare, NOT for merge)" >> "$CYCLE/driver.log" 2>&1 || { echo "COMMIT FAIL $name" | tee -a "$CYCLE/driver.log"; git checkout main --quiet; return 1; }
  echo "$name $branch $(git rev-parse --short HEAD)" >> "$CYCLE/branches.log"
  echo "--- suite $name $(date +%H:%M:%S) ---" | tee -a "$CYCLE/driver.log"
  (cd engine && node --test --test-concurrency=1 test/*.test.ts > "$CYCLE/suite-$name.log" 2>&1; echo "suite-$name exit=$?" >> "$CYCLE/suite-$name.log")
  echo "--- headline $name $(date +%H:%M:%S) ---" | tee -a "$CYCLE/driver.log"
  node --experimental-strip-types "$CYCLE/measure-headline.ts" 42,1,2 "$CYCLE/headline-$name.json" > "$CYCLE/headline-$name.log" 2>&1; echo "headline-$name exit=$?" >> "$CYCLE/driver.log"
  echo "--- lead $name $(date +%H:%M:%S) ---" | tee -a "$CYCLE/driver.log"
  node --experimental-strip-types "$CYCLE/measure-lead-seeds.ts" "$CYCLE/headline-$name.json" "$CYCLE/lead-$name.json" 42,1,2 > "$CYCLE/lead-$name.log" 2>&1; echo "lead-$name exit=$?" >> "$CYCLE/driver.log"
  git checkout main --quiet
  echo "=== done $name $(date +%H:%M:%S) ===" | tee -a "$CYCLE/driver.log"
}

: > "$CYCLE/driver.log"
: > "$CYCLE/branches.log"
run_branch turn450  diag/calib-turn450  "TURN_MAX 300 -> 450 deg/s"
run_branch turn600  diag/calib-turn600  "TURN_MAX 300 -> 600 deg/s"
run_branch turnk3   diag/calib-turnk3   "TURN_K 2.0 -> 3.0 m/s"
run_branch turnk4   diag/calib-turnk4   "TURN_K 2.0 -> 4.0 m/s"
run_branch pivot4   diag/calib-pivot4   "D_PIVOT 3.0 -> 4.0 m"
run_branch pivot5   diag/calib-pivot5   "D_PIVOT 3.0 -> 5.0 m"
run_branch abrake6  diag/calib-abrake6  "ABRAKE 4.0 -> 6.0 m/s^2"
run_branch abrake8  diag/calib-abrake8  "ABRAKE 4.0 -> 8.0 m/s^2"
git checkout main --quiet
git rev-parse --short HEAD >> "$CYCLE/driver.log"
md5sum engine/src/sim.ts >> "$CYCLE/driver.log"
echo "ALL DONE $(date +%H:%M:%S)" | tee -a "$CYCLE/driver.log"
