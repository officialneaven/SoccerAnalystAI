#!/usr/bin/env python3
"""Apply ONE ramp ablation to engine/src/sim.ts (branch-and-compare diagnosis).
Usage: python3 apply-ablation.py <novalow|noturncap|nosnapreset|slowdecel>
Each ablation changes exactly one mechanism. Run from the repo root, on the
corresponding diag/ramp-* branch checked out from baseline 94697f0 (v10).
"""
import sys

PATH = "engine/src/sim.ts"

ABLATIONS = {
    "novalow": (
        "disableVAllow: arrival braking OFF (vWantEff = vWant, no vAllow cap)",
        "  disableVAllow = false;",
        "  // BRANCH-ABLATION (diag/ramp-novalow): vAllow OFF — arrival braking\n  // skipped, vWantEff = vWant. Uses the existing T-L8-02b switch.\n  // NOT for merge.\n  disableVAllow = true;",
    ),
    "noturncap": (
        "turn-cap OFF: heading snaps to target every tick (no TURN_RATE cap)",
        """      } else {
        const maxTurn = (turnRateDegPerSec(p.vCurr) * Math.PI / 180) * dt;
        let d = hWant - p.headingCurr;
        while (d > Math.PI) d -= 2 * Math.PI;
        while (d < -Math.PI) d += 2 * Math.PI;
        p.headingCurr += Math.max(-maxTurn, Math.min(maxTurn, d));
      }""",
        """      } else {
        // BRANCH-ABLATION (diag/ramp-noturncap): turn-cap OFF — heading
        // snaps to the target every tick. Tests whether the turn-rate cap
        // causes the orbit/stand regression. NOT for merge.
        p.headingCurr = hWant;
      }""",
    ),
    "nosnapreset": (
        "snap-reset §4.5 OFF: backstop snap does NOT zero vCurr/headingCurr",
        """              p.vCurr = 0;
              p.headingCurr = null;
              p.vx = preVx;
              p.vy = preVy;""",
        """              // BRANCH-ABLATION (diag/ramp-nosnapreset): snap-reset OFF —
              // vCurr/headingCurr are NOT zeroed on a snap tick; the player
              // keeps movePlayer's velocity state through the teleport.
              // vx/vy restore kept (decide() input, not ramp state).
              // NOT for merge.
              p.vx = preVx;
              p.vy = preVy;""",
    ),
    "slowdecel": (
        "TAU_DEC -> tauAcc: decel uses the accel time constant (symmetric ramp)",
        "      p.vCurr += (vWantEff - p.vCurr) * (1 - Math.exp(-dt / TAU_DEC));",
        "      // BRANCH-ABLATION (diag/ramp-slowdecel): decel uses tauAcc (the\n      // accel time constant) instead of the fast TAU_DEC = 0.25 s.\n      // Tests whether fast braking near the target traps players in a\n      // slow creep. Pass.ts TAU_DEC untouched (lead model still uses it).\n      // NOT for merge.\n      p.vCurr += (vWantEff - p.vCurr) * (1 - Math.exp(-dt / tauAcc));",
    ),
}

def main():
    name = sys.argv[1]
    desc, old, new = ABLATIONS[name]
    t = open(PATH, encoding="utf-8").read()
    n = t.count(old)
    assert n == 1, f"ablation {name}: expected 1 match, found {n}"
    open(PATH, "w", encoding="utf-8").write(t.replace(old, new))
    print(f"applied {name}: {desc}")

if __name__ == "__main__":
    main()
