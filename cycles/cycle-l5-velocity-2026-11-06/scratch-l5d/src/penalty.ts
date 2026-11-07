// Penalty model (slice 2, item 4) — PURE functions, following the
// gk.ts pattern: the sim (sim.ts) owns placement, flight, movement
// and rolls; this module owns the penalty numbers so they are
// unit-testable in isolation. RNG enters only via explicit 0-1
// arguments (the sim's seeded RNG supplies them), so tests pass
// exact values.
//
// Source + licence: our own model (no repo code). Parameters are
// structural (file 72 design, slice 2): placement corners 40/40
// and centre 20, GK early-leave 10% flat, save roll 0.45 +
// handling/20 x 0.35. Attributes are REAL fixture stats
// (penalty_taking, anticipation, handling — see
// stat-provenance.ts); a missing attribute falls back to 10 (the
// 1-20 midpoint, the fixture's neutral rule) at the call site,
// never here.
//
// Sides are pitch-y sides (L = low y, R = high y), NOT the
// taker's or GK's perspective — the sim is 2D, so L/R are defined
// on the y axis and shared by placement and dive (dive ==
// placement means the GK dove to the same y-zone).

export type PenaltySide = "L" | "C" | "R";

/** On-target probability: 0.75 + penalty_taking/20 x 0.20 (0.75-0.95). */
export function penaltyPOnTarget(penaltyTaking: number): number {
  return 0.75 + (penaltyTaking / 20) * 0.2;
}

/** Probability the GK dives to the placement side: 0.15 + anticipation/20 x 0.20 (0.15-0.35). */
export function penaltyCorrectSideProb(anticipation: number): number {
  return 0.15 + (anticipation / 20) * 0.2;
}

/** Save probability GIVEN the GK dove the right way: 0.45 + handling/20 x 0.35 (0.45-0.80). */
export function penaltySaveProb(handling: number): number {
  return 0.45 + (handling / 20) * 0.35;
}

/**
 * Penalty xG (event expectation, model-based, not flat): the
 * taker scores unless the ball is on target AND the GK dives the
 * right way AND saves it.
 */
export function penaltyXg(pOnTarget: number, correctProb: number, saveProb: number): number {
  return pOnTarget * (1 - correctProb * saveProb);
}

/** Placement side from a 0-1 roll: corners 40/40, centre 20 (structural). */
export function penaltyPlacementSide(rng01: number): PenaltySide {
  if (rng01 < 0.4) return "L";
  if (rng01 < 0.8) return "R";
  return "C";
}

/** Goal-line y for a side: L = 31, C = 34, R = 37 (goal mouth 30.34-37.66). */
export function penaltySideY(side: PenaltySide): number {
  return side === "L" ? 31 : side === "R" ? 37 : 34;
}

/**
 * Dive side: the placement side with probability correctProb,
 * else a uniform random OTHER side (rngOther01 picks it).
 */
export function penaltyDiveSide(
  placement: PenaltySide,
  correctProb: number,
  rng01: number,
  rngOther01: number,
): PenaltySide {
  if (rng01 < correctProb) return placement;
  const others = (["L", "C", "R"] as PenaltySide[]).filter((s) => s !== placement);
  return others[Math.floor(rngOther01 * others.length)];
}

/** GK early-leave (both feet off the line before the kick): 10% flat structural. */
export function penaltyGkEarlyLeave(rng01: number): boolean {
  return rng01 < 0.1;
}
