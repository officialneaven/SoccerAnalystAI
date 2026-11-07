// Corner logic (slice 2, item 3) — PURE functions, following the
// penalty.ts pattern: sim.ts owns the walk, the flight, the
// movement overrides, the contest resolution and the events;
// this module owns ONLY the corner numbers (zone pick, contest
// scores, radii, grid slots), so they are unit-testable in
// isolation. No imports, no state; RNG enters only via explicit
// 0-1 arguments (the sim's seeded RNG supplies them at exactly
// the points the inline code used to roll, so the RNG stream
// order is preserved).
//
// Source + licence: our own model (no repo code). Attributes
// are REAL fixture stats (heading, jumping_reach, aerial_reach,
// handling — see stat-provenance.ts); a missing attribute falls
// back to 10 (the 1-20 midpoint, the fixture's neutral rule),
// applied here so the sim passes raw attributes.
//
// Zone pick (uniform thirds, seeded RNG): 6-yard-box centre,
// penalty spot, far-post zone. The zone is picked at AWARD time
// (takeCorner), not at launch, so box players take box positions
// during the taker's ~10 s walk instead of chasing a 2 s flight
// from 20-40 m out (measured: 0 header shots from 12 corners
// before the award-time pick).
export const CORNER_CONTEST_RADIUS_M = 3.5;
export const CORNER_ATTACKER_RUN_M = 45;
export const CORNER_DEFENDER_RUN_M = 30;
export const CORNER_GK_RUN_M = 8;
export const CORNER_GRID_SPACING_M = 1.5;

export function pickCornerZone(
  roll01: number,
  side: "home" | "away",
  cornerY: number,
): { x: number; y: number } {
  // Home attacks the 110 goal, away attacks the 0 goal (110 m
  // pitch); inward points back toward midfield from that goal.
  // The far post is the goal side away from the corner arc.
  const goalX = side === "home" ? 110 : 0;
  const inward = side === "home" ? -1 : 1;
  const farY = cornerY < 34 ? 40 : 28;
  if (roll01 < 1 / 3) return { x: goalX + inward * 6, y: 34 };
  if (roll01 < 2 / 3) return { x: goalX + inward * 11, y: 34 };
  return { x: goalX + inward * 6, y: farY };
}

// Contest score: outfield (heading + jumping_reach)/40, GK
// (aerial_reach + handling)/40, each + RNG x 0.3. The RNG term
// is the duel's scramble (who gets up first, who reads the
// flight); the attribute term is the skill. The 3.5 m radius is
// an AERIAL DUEL zone, not a contact radius: players converge on
// the drop point and jump for a ball at height, so a player
// 3-3.5 m out still challenges it.
export function cornerContestScore(
  attrs: {
    heading?: number;
    jumping_reach?: number;
    aerial_reach?: number;
    handling?: number;
  },
  isGk: boolean,
  rng01: number,
): number {
  const base = isGk
    ? ((attrs.aerial_reach ?? 10) + (attrs.handling ?? 10)) / 40
    : ((attrs.heading ?? 10) + (attrs.jumping_reach ?? 10)) / 40;
  return base + rng01 * 0.3;
}

// Grid slot around the delivery zone: a fixed 3x3 grid (spacing
// 1.5 m) keyed by the player's squad index, so the box clusters
// instead of stacking all players on one exact point. Max offset
// is sqrt(1.5^2 + 1.5^2) = 2.12 m, inside the 3.5 m contest
// radius, so every player who reaches their slot still contests.
export function cornerGridOffset(index: number): { dx: number; dy: number } {
  return {
    dx: ((index % 3) - 1) * CORNER_GRID_SPACING_M,
    dy: ((Math.floor(index / 3) % 3) - 1) * CORNER_GRID_SPACING_M,
  };
}
