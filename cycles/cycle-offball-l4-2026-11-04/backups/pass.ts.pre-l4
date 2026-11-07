// Pass model helpers — pure functions, no I/O, no RNG.
// Video-study parity job (Pass 3): receiver lead, relative progress,
// lateral cost, receiver readiness, turn cost, situational error.
// All constants below are PROVISIONAL (Sakura's own, not measured
// impact cells) and must be re-tuned against the before/after
// measurement, not treated as calibrated truth.

export const PITCH_LENGTH = 110;
export const PITCH_WIDTH = 68;

/** Provisional ground-pass speed (m/s). Real short/medium passes travel
 *  roughly 15-25 m/s; 20 is the middle of that band. */
export const PASS_SPEED_M_S = 20;
/** Provisional shot speed (m/s) for flight delivery. */
export const SHOT_SPEED_M_S = 25;
/** Arrival radius (m): ball within this of its target point resolves. */
export const ARRIVAL_RADIUS_M = 2.0;
/** Control radius (m): receiver within this of the landing point may
 *  control the ball at arrival. */
export const CONTROL_RADIUS_M = 3.0; // tuned 2026-10-31 from 2.5 m (see sim.ts kick-base note)

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export interface LeadPoint {
  x: number;
  y: number;
  /** Ball travel time (s) at PASS_SPEED_M_S. */
  travelTime: number;
}

/**
 * Where the receiver WILL be when the ball arrives, assuming they keep
 * their current velocity (m/s). This is the pass target: a through ball
 * is aimed at the runner's future position, not their current one.
 * Clamped to the pitch.
 */
export function computeLeadPoint(
  carrierX: number,
  carrierY: number,
  rx: number,
  ry: number,
  rvx: number,
  rvy: number,
): LeadPoint {
  const dist = Math.hypot(rx - carrierX, ry - carrierY);
  const travelTime = dist / PASS_SPEED_M_S;
  // Slice 2: the lead point is a PHYSICAL prediction, not clamped
  // to the pitch. A receiver sprinting toward the touchline has a
  // lead outside it — and the ball flies there and goes out
  // (throw-in / goal kick / corner via the slice-1 exit path +
  // slice-2 actions). Clamping it hid every overhit pass and made
  // throw_in a dead path (file 71). The passer discounts (not
  // forbids) out-of-bounds leads in target scoring (sim.ts), so
  // exits stay occasional, not systematic.
  return {
    x: rx + rvx * travelTime,
    y: ry + rvy * travelTime,
    travelTime,
  };
}

export interface PassTargetScoreInput {
  /** Relative forward progress, -1 (fully backward) to 1 (fully forward),
   *  measured from carrier to lead point, normalised by 40 m. */
  relProg: number;
  /** Openness 0-1: nearest opponent distance to the lead point / 20 m. */
  open: number;
  /** Role fit bonus (existing roleBonus table, unchanged). */
  roleBonus: number;
  /** Lateral share 0-1: |lateral| / pass distance. */
  lateralShare: number;
  /** D3 (2026-11-01): distance-scaled GK-target penalty, 0 when absent.
   * Only set for GK targets; see gkTargetPenalty. */
  gkPenalty?: number;
}

/**
 * D3 GK-target penalty by carrier-to-lead distance (PROVISIONAL anchors,
 * evidence d3-step0-20261101.md): 0 up to 30 m (preserves the measured
 * 89.5% success bucket at 20-30 m), linear to -0.4 at 60 m, flat -0.4
 * beyond (measured success is 0/449 beyond 70 m; attempts are bimodal
 * with an empty 40-70 m gap, so the ramp middle is untested but harmless).
 * -0.4 flips a typical GK (~0.47, open-driven) below a covered forward
 * (~0.42) on long balls, while leaving short own-third recycle untouched.
 */
export function gkTargetPenalty(distM: number): number {
  if (distM <= 30) return 0;
  if (distM >= 60) return 0.4;
  return (0.4 * (distM - 30)) / 30;
}

/**
 * Pass target score. The old sim scored ABSOLUTE advanced position
 * (attackCoord/110), which rewards sideways balls to advanced wide
 * players and produced the measured zigzag (76.8% lateral-dominant
 * passes). This scores RELATIVE forward progress from the carrier
 * plus openness plus role fit, minus a lateral tax.
 */
export function scorePassTarget(s: PassTargetScoreInput): number {
  const relProg01 = (clamp(s.relProg, -1, 1) + 1) / 2;
  return (
    relProg01 * 0.55 +
    clamp(s.open, 0, 1) * 0.35 +
    s.roleBonus -
    clamp(s.lateralShare, 0, 1) * 0.15 -
    (s.gkPenalty ?? 0)
  );
}

/**
 * Receiver readiness at arrival, from movement geometry only (the sim
 * has no body-orientation state, so facing is NOT modelled — see
 * turnPenalty for the velocity-direction proxy used at kick time).
 * A receiver moving laterally across the ball path, or sprinting, is
 * harder to control for; a receiver jogging onto the ball is easiest.
 * Returns a multiplier for the first-touch control probability,
 * clamped to [0.95, 1.02] so readiness can never dominate skill.
 * Floor raised 0.90 -> 0.95 in Stage C round 1 (2026-10-31), then
 * coefficients halved in round 2: the round-1 mix showed the
 * floor rise alone cut control-lost only 856 -> 814 (most
 * control losses sit at MID-range readiness, not at the floor),
 * so the per-m/s penalties halve (lateral 0.02 -> 0.01, sprint
 * 0.01 -> 0.005). Both constants were provisional; the control
 * formula itself (skill, pressure) is untouched.
 */
export function receiverReadiness(
  speedMS: number,
  lateralMS: number,
): number {
  return clamp(
    1.0 - lateralMS * 0.01 - Math.max(0, speedMS - 5) * 0.005,
    0.95,
    1.02,
  );
}

/**
 * Turn cost at kick time. The passer has no orientation state, so
 * velocity direction is used as a PROXY for facing (labelled as such:
 * players usually face their movement direction). Passing/shooting
 * behind the direction of travel costs accuracy; forward is free.
 * Returns a probability penalty to subtract (pass) or multiply
 * (shot: pGoal *= 1 - penalty).
 */
export function turnPenalty(
  passerSpeedMS: number,
  passerVelX: number,
  passerVelY: number,
  dirX: number,
  dirY: number,
): number {
  if (passerSpeedMS < 0.5) return 0.03; // standing: still must turn
  const vLen = Math.hypot(passerVelX, passerVelY) || 1;
  const dLen = Math.hypot(dirX, dirY) || 1;
  const cos =
    (passerVelX * dirX + passerVelY * dirY) / (vLen * dLen);
  const angleDeg = (Math.acos(clamp(cos, -1, 1)) * 180) / Math.PI;
  if (angleDeg > 90) return 0.1;
  if (angleDeg > 45) return 0.05;
  return 0;
}

/**
 * Situational execution error (video-1 lesson: error must scale with
 * the situation, not be a flat coin flip). On a failed kick, the ball
 * lands this many metres from the intended point, in a random
 * direction (caller supplies two seeded [0,1) draws). Error grows
 * with pressure and distance: a pressured 40 m ball goes far more
 * astray than a free 10 m ball.
 */
export function failureErrorMeters(
  passDistM: number,
  pressure01: number,
): number {
  return (0.5 + clamp(pressure01, 0, 1)) * (passDistM / 25) * 2.0;
}

export function failureOffset(
  passDistM: number,
  pressure01: number,
  randAngle01: number,
): { dx: number; dy: number } {
  const err = failureErrorMeters(passDistM, pressure01);
  const a = randAngle01 * Math.PI * 2;
  return { dx: Math.cos(a) * err, dy: Math.sin(a) * err };
}
