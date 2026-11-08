// Direct free-kick flight parameters (slice 2, item 5) — PURE
// functions, following the gk.ts/penalty.ts pattern: the sim
// (sim.ts) owns placement, the wall, the flight and the rolls;
// this module owns the FK numbers so they are unit-testable in
// isolation. RNG enters only via explicit 0-1 arguments.
//
// Source + licence: our own model (no repo code). The launch
// mapping reuses the dormant freekickLaunch in ball-physics.ts
// (OUR code, Sakura v1 mapping: power -> speed, hitX -> spin,
// hitY -> elevation); the parameters below choose the inputs to
// it from REAL fixture attributes (technique — see
// stat-provenance.ts). The bend estimate is calibrated from the
// ball-physics comment (a 25 m FK at 25 m/s with max spin bends
// 2-4 m — midpoint 3 m), as bend = c x spin x (dist/speed)^2
// (Magnus bend grows with the square of flight time), giving
// c = 3 / (60 x 1^2) = 0.05. It is an APPROXIMATION (the true
// bend integrates the drag + Magnus step by step) — the sim
// aims offset by the estimate so a curled ball lands near its
// intended target instead of bending past it; the residual
// error is sub-metre for typical FKs (bend/dist is small).

import { freekickLaunch, MAX_SPIN } from "./ball-physics.ts";

/** Elevation: 10 + technique/20 x 12 degrees (10-22 deg). Higher technique lifts it over the wall. */
export function fkElevation(technique: number): number {
  return 10 + (technique / 20) * 12;
}

/**
 * Curl direction (+1/-1 spin sign): the spin must bend the ball
 * toward the target side. The flight's perpendicular is (-dirY,
 * dirX); for a mostly-x kick direction, +perp points +y when
 * attacking +x and -y when attacking -x, so the sign flips with
 * the attack direction. This uses the dominant (x) axis only —
 * an approximation for FKs (which are kicked mostly toward the
 * goal, not sideways).
 */
export function fkCurlDir(side: "home" | "away", fromY: number, targetY: number): number {
  const towardTarget = targetY > fromY ? 1 : -1;
  const attackX = side === "home" ? 1 : -1;
  return towardTarget * attackX;
}

/** Spin in rad/s: technique/20 x MAX_SPIN x curl direction. */
export function fkSpin(technique: number, curlDir: number): number {
  return (technique / 20) * MAX_SPIN * curlDir;
}

/** Lateral bend (metres) at the target distance, from the calibration above. */
export function fkBend(spin: number, speed: number, dist: number): number {
  const t = dist / Math.max(speed, 1);
  return 0.05 * Math.abs(spin) * t * t;
}

/** Full launch (speed, elevation, spin) via the ball-physics mapping. */
export function fkLaunch(
  technique: number,
  curlDir: number,
): { speed: number; elevationDeg: number; spin: number } {
  const elevation = fkElevation(technique);
  // freekickLaunch maps hitY -> elevation as base - hy x 8, so
  // hy = (base - elevation) / 8 recovers the wanted elevation;
  // hitX = technique/20 x curlDir recovers the spin. Base 14
  // (not the default 12) centres the hy range on the FK
  // elevation band [10,22]: base 12 would clip the top end at
  // 20 deg (hy clamps to [-1,1]).
  return freekickLaunch(25, (technique / 20) * curlDir, (14 - elevation) / 8, 14);
}
