#!/usr/bin/env python3
"""L5b diag instrumentation (scratch ONLY — never the live engine).
Same minimal patch as scratch-l5-instr (L5): diagNotReached array +
push in the NOT_REACHED branch of resolvePassFlight. Read-only logging:
no RNG calls, no logic changes, no mutation of state the sim reads.
Usage: instrument-l5b.py <scratch-sim.ts>"""
import sys
path = sys.argv[1]
with open(path) as f:
    s = f.read()
orig = s
applied = []

def rep(old, new, name):
    global s
    n = s.count(old)
    assert n == 1, f"{name}: anchor found {n}x (expected 1): {old[:90]!r}"
    s = s.replace(old, new, 1)
    applied.append(name)

rep(
    """  reachDiscountCount = 0;
  wallTargetClampCount = 0;
  wallBackstopCount = 0;

  private step(tick: number): void {""",
    """  reachDiscountCount = 0;
  wallTargetClampCount = 0;
  wallBackstopCount = 0;

  // DIAG-ONLY (scratch build, never in the live engine): every
  // NOT_REACHED failure with the receiver's run state at resolve
  // (= kick-time state — runs freeze during flight because
  // currentRun returns null with no carrier).
  diagNotReached: { tick: number; receiver: string; runKind: string | null; runSpeed: string; liveRun: boolean }[] = [];

  private step(tick: number): void {""",
    "diag-field",
)
rep(
    """    if (recvDist > CONTROL_RADIUS_M) {
      // Receiver never got to the landing point: loose ball.
""",
    """    if (recvDist > CONTROL_RADIUS_M) {
      // Receiver never got to the landing point: loose ball.
      // DIAG-ONLY (scratch build): record the receiver's run state
      // at resolve (= kick-time state, frozen during flight).
      this.diagNotReached.push({
        tick,
        receiver: target.input.name,
        runKind: target.runKind,
        runSpeed: target.runSpeed,
        liveRun:
          target.runKind !== null &&
          target.runPossSide === this.possession &&
          target.runCarrier === passer,
      });
""",
    "diag-push",
)
assert s != orig
with open(path, "w") as f:
    f.write(s)
print("applied:", applied)
