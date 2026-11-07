// Throw-in logic (slice 2, item 2) — PURE functions, following
// the penalty.ts pattern: sim.ts owns the flight, the exit
// routing, the restriction and the event; this module owns ONLY
// the throw-in decisions (when to clear, where the clearance
// goes, which touchline a deflection leaves by), so they are
// unit-testable in isolation. No imports, no state, no RNG.
//
// Why a clearance exists at all: pass exits alone could not
// supply throw-ins (measured: 0 in 4x30 min — receivers never
// run out, so leads stay in-bounds). The clearance is the real
// throw-in source: a pressed back-line carrier hoofs it out
// instead of attempting a shaky pass.
//
// All thresholds are slice-2 calibration values (our own, not
// repo-sourced): defensive third < 37 m attack-x, press < 4 m,
// shaky pass < 0.80. They are PROVISIONAL until a calibration
// round revisits them.
export const BACK_LINE_POSITIONS = ["DC", "DL", "DR", "WBL", "WBR"];
export const CLEAR_DEFENSIVE_THIRD_X = 37;
export const CLEAR_PRESS_DIST_M = 4;
export const CLEAR_SHAKY_PASS_P = 0.80;
export const CLEAR_UPFIELD_M = 20;

export function shouldClear(
  position: string,
  attackX: number,
  isRestartTaker: boolean,
  nearestOppDist: number | null,
  passProb: number,
): boolean {
  return (
    BACK_LINE_POSITIONS.includes(position) &&
    attackX < CLEAR_DEFENSIVE_THIRD_X &&
    !isRestartTaker &&
    nearestOppDist !== null &&
    nearestOppDist < CLEAR_PRESS_DIST_M &&
    passProb < CLEAR_SHAKY_PASS_P
  );
}

// Clearance target: 20 m upfield (attack direction) and 5 m past
// the nearest touchline (touchlines at y 0/68, so -5/73), so the
// exit path classifies it out and routes it to a real
// takeThrowIn for the opponents (the clearer touched it last).
// Not a pass: no target player, no pass counters.
export function clearanceTarget(
  side: "home" | "away",
  x: number,
  y: number,
): { x: number; y: number } {
  return {
    x: side === "home" ? x + CLEAR_UPFIELD_M : x - CLEAR_UPFIELD_M,
    y: y < 34 ? -5 : 73,
  };
}

// Touchline spot for a tackle deflection-out: on the line itself
// (y 0/68), nearest side. The clearance target above goes PAST
// the line; this one sits ON it (the ball is placed for the
// throw, not flown out).
export function touchlineSpotY(y: number): number {
  return y < 34 ? 0 : 68;
}
