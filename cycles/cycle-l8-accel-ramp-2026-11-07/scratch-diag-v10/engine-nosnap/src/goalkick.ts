// Goal-kick spot (slice 2, item 1) — PURE functions, following the
// penalty.ts pattern: sim.ts owns the GK hold, the distribution,
// the restriction and the event; this module owns ONLY the spot
// geometry, so it is unit-testable in isolation. No imports, no
// state, no RNG.
//
// Law 16: the kick is taken from the goal area near where the
// ball left. The sim passes the exit-side y (where the ball
// crossed the goal line, or the header/shot target y); this
// module places the spot 5.5 m out from the goal line (the
// 6-yard-box depth) and clamps y into the sim's goal-area
// placement band 27-41 (narrower than the full 6-yard-box width
// 24.84-43.16, keeping the kick central — the slice-2 choice,
// preserved here, not re-derived).
export function goalKickSpot(
  side: "home" | "away",
  spotY: number,
): { x: number; y: number } {
  // Home defends the 0 goal, away defends the 110 goal (110 m
  // pitch); the spot sits 5.5 m in front of the defended goal.
  const x = side === "home" ? 5.5 : 104.5;
  const y = Math.min(41, Math.max(27, spotY));
  return { x, y };
}
