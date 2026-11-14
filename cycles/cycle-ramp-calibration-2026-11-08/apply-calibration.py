#!/usr/bin/env python3
"""Apply ONE turn-cap / vAllow calibration to engine/src/sim.ts
(branch-and-compare calibration round, forked from baseline 94697f0 v10).
Usage: python3 apply-calibration.py <turn450|turn600|turnk3|turnk4|pivot4|pivot5|abrake6|abrake8>
Each calibration changes exactly ONE constant. Run from the repo root, on
the corresponding diag/calib-* branch checked out from baseline 94697f0.
"""
import sys

PATH = "engine/src/sim.ts"

CALIBS = {
    "turn450": (
        "TURN_MAX 300 -> 450 deg/s (turn-rate cap +50%)",
        "const TURN_MAX = 300; // deg/s",
        "const TURN_MAX = 450; // deg/s // BRANCH-CALIB (diag/calib-turn450): 300 -> 450. NOT for merge.",
    ),
    "turn600": (
        "TURN_MAX 300 -> 600 deg/s (turn-rate cap x2)",
        "const TURN_MAX = 300; // deg/s",
        "const TURN_MAX = 600; // deg/s // BRANCH-CALIB (diag/calib-turn600): 300 -> 600. NOT for merge.",
    ),
    "turnk3": (
        "TURN_K 2.0 -> 3.0 m/s (cap relaxes less with speed)",
        "const TURN_K = 2.0; // m/s",
        "const TURN_K = 3.0; // m/s // BRANCH-CALIB (diag/calib-turnk3): 2.0 -> 3.0. NOT for merge.",
    ),
    "turnk4": (
        "TURN_K 2.0 -> 4.0 m/s (cap relaxes much less with speed)",
        "const TURN_K = 2.0; // m/s",
        "const TURN_K = 4.0; // m/s // BRANCH-CALIB (diag/calib-turnk4): 2.0 -> 4.0. NOT for merge.",
    ),
    "pivot4": (
        "D_PIVOT 3.0 -> 4.0 m (pivot snap heading sooner)",
        "const D_PIVOT = 3.0; // m (v10 §4.7, D9-01): close-range pivot —",
        "const D_PIVOT = 4.0; // m (v10 §4.7, D9-01): close-range pivot — // BRANCH-CALIB (diag/calib-pivot4): 3.0 -> 4.0. NOT for merge.",
    ),
    "pivot5": (
        "D_PIVOT 3.0 -> 5.0 m (pivot snap heading much sooner)",
        "const D_PIVOT = 3.0; // m (v10 §4.7, D9-01): close-range pivot —",
        "const D_PIVOT = 5.0; // m (v10 §4.7, D9-01): close-range pivot — // BRANCH-CALIB (diag/calib-pivot5): 3.0 -> 5.0. NOT for merge.",
    ),
    "abrake6": (
        "ABRAKE 4.0 -> 6.0 m/s^2 (vAllow cap +22%: sqrt(12d) vs sqrt(8d))",
        "const ABRAKE = 4.0;",
        "const ABRAKE = 6.0; // BRANCH-CALIB (diag/calib-abrake6): 4.0 -> 6.0. NOT for merge.",
    ),
    "abrake8": (
        "ABRAKE 4.0 -> 8.0 m/s^2 (vAllow cap +41%: sqrt(16d) vs sqrt(8d))",
        "const ABRAKE = 4.0;",
        "const ABRAKE = 8.0; // BRANCH-CALIB (diag/calib-abrake8): 4.0 -> 8.0. NOT for merge.",
    ),
}

def main():
    name = sys.argv[1]
    desc, old, new = CALIBS[name]
    t = open(PATH, encoding="utf-8").read()
    n = t.count(old)
    assert n == 1, f"calibration {name}: expected 1 match, found {n}"
    open(PATH, "w", encoding="utf-8").write(t.replace(old, new))
    print(f"applied {name}: {desc}")

if __name__ == "__main__":
    main()
