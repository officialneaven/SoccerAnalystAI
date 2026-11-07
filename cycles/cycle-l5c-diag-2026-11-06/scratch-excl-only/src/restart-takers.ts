// Restart taker selection, shared geometry (slice 2, items 2/6)
// — PURE function, following the penalty.ts pattern: sim.ts owns
// WHO is eligible (side filter, GK exclusion, the dropped-ball
// box rule) and the walk/pickup/event; this module owns ONLY
// "nearest candidate to a spot", so the three call sites
// (throw-in, indirect FK, dropped ball) share one implementation
// instead of three copies of the same reduce. No imports, no
// state, no RNG.
//
// Tie rule (preserved from the original reduces): strict <, so
// the FIRST candidate at the minimum distance wins.
// Empty input returns -1 (the original reduces would throw;
// callers check length first, this is defensive only).
export function nearestCandidateIndex(
  candidates: { x: number; y: number }[],
  x: number,
  y: number,
): number {
  let best = -1;
  let bestD = Infinity;
  for (let i = 0; i < candidates.length; i++) {
    const d = Math.hypot(candidates[i].x - x, candidates[i].y - y);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  return best;
}
