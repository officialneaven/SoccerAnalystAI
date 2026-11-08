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
  /** Ball travel time (s) at PASS_SPEED_M_S. Legacy path: carrier-to-
   * receiver. AMEND-B path: carrier-to-lead (self-consistent). */
  travelTime: number;
}

/** Fixed timestep of the engine: 30 ticks/s (MatchConfig.ticksPerSecond).
 * Speeds in m/s are per-tick displacements × this constant. The value
 * is enforced by the Sim constructor (assert ticksPerSecond === 30,
 * next to the 11-player check) — if the tick rate ever becomes
 * configurable, these helpers must take it as a parameter instead.
 * (AMEND-C: the pre-fix helpers returned m/tick here while the name
 * said m/s, and computeLeadPoint multiplied by seconds — leads 30×
 * too short. See DIAG-L5 §1.) */
export const TICKS_PER_SECOND = 30;

/** AMEND-B §1.2 (b1): execution speeds, pure — the SAME formula as
 * movePlayer (sim.ts): (0.073 + pace/20 × 0.102) × energyFactor ×
 * effortMult, jog 1.0 / sprint 1.8. Returns METRES PER SECOND:
 * movePlayer's per-tick displacement × TICKS_PER_SECOND. Unit tests
 * must keep these in lockstep with movePlayer on the same input. */
export function jogSpeedMS(pace: number, energy: number, injured: boolean): number {
  const energyFactor = (0.55 + (0.45 * energy) / 100) * (injured ? 0.5 : 1);
  // Returns METRES PER SECOND: movePlayer's per-tick displacement × 30.
  // (DIAG-L5: the pre-fix version returned m/tick here, and
  // computeLeadPoint multiplied it by seconds — leads 30× too short.)
  return (0.073 + (pace / 20) * 0.102) * energyFactor * TICKS_PER_SECOND;
}

export function sprintSpeedMS(pace: number, energy: number, injured: boolean): number {
  return jogSpeedMS(pace, energy, injured) * 1.8;
}

// ---------------------------------------------------------------- L8 (2026-11-07, DRAFT-L8 v8 §5/§6)
// Accel ramp, calibrated on SoccerTrack GSR (PROVISIONAL): the ramp
// time constant is a continuous function of FM acceleration — no
// tiers. tau_acc = 2.2 - 0.06*acc (acc 12 -> 1.48 s, 17 -> 1.18 s).
export function accelTau(acceleration: number): number {
  return 2.2 - 0.06 * acceleration;
}

// Deceleration time constant (s), calibrated directly on the
// mid-flight metric (real 4.5 -> 2.5 m/s in 0.40 s = 1.609*tau).
// Independent of acceleration in v1 (BLANK — GSR cannot link an
// episode to one FM player).
export const TAU_DEC = 0.25;

// Average speed over [0, T] of an exponential approach from v0
// toward asymptote vA with time constant tau:
//   v(t) = vA - (vA - v0)*e^(-t/tau)
//   vAvg = vA - (vA - v0)*(tau/T)*(1 - e^(-T/tau))
// (T -> 0: vAvg -> v0; v0 = vA: vAvg = vA; works for accel and decel.)
export function rampedAvgSpeed(v0: number, vAsymptote: number, tau: number, T: number): number {
  if (T <= 0) return v0;
  return vAsymptote - (vAsymptote - v0) * (tau / T) * (1 - Math.exp(-T / tau));
}

// Average speed over [0, T] of the ramp toward vTop, CLIPPED at
// vCap (the curve rises toward vTop then holds at vCap):
//   t_x = tau*ln((vTop - v0)/(vTop - vCap)) (time the cap is hit)
//   T <= t_x -> rampedAvgSpeed(v0, vTop, tau, T)
//   T >  t_x -> (rampedAvgSpeed(v0, vTop, tau, t_x)*t_x + vCap*(T - t_x)) / T
// Guards (M-new-01), in this order — the pure formula's precondition
// v0 <= vCap is NOT assumed:
//   1. T <= 0 -> v0 (the phase-2 call starts with T2 = 0).
//   2. vCap >= vTop -> unclipped average (the cap never binds; with
//      v0 = vTop, t_x would be tau*ln(0/0) = NaN).
//   3. v0 >= vCap -> decel toward the cap with TAU_DEC (t_x would be
//      negative; the unguarded formula silently returns ~2.11 m/s
//      where the true decel average is ~5.11 m/s).
export function rampedAvgSpeedClipped(v0: number, vTop: number, vCap: number, tau: number, T: number): number {
  if (T <= 0) return v0;
  if (vCap >= vTop) return rampedAvgSpeed(v0, vTop, tau, T);
  if (v0 >= vCap) return rampedAvgSpeed(v0, vCap, TAU_DEC, T);
  const tX = tau * Math.log((vTop - v0) / (vTop - vCap));
  if (T <= tX) return rampedAvgSpeed(v0, vTop, tau, T);
  return (rampedAvgSpeed(v0, vTop, tau, tX) * tX + vCap * (T - tX)) / T;
}

/** AMEND-B §1.4: discount for a lead the receiver cannot reach even at
 * a sprint. D_REACH = 0.50 PROVISIONAL (target scores span only ~0.5,
 * so 0.50 flips a normal choice without forbidding: when every
 * candidate is discounted, the best of the bad still wins).
 * vNeed = (dist(receiver, lead) − CONTROL_RADIUS_M) / tFlight, with
 * tFlight = dist(carrier, lead) / PASS_SPEED_M_S. Returns 0 when
 * vNeed ≤ vSprint (including the boundary vNeed == vSprint: the
 * receiver CAN reach it) and when vNeed ≤ 0 (already in control
 * radius). Pure — unit-testable without a Sim. */
export const D_REACH = 0.5;

export function unreachableLeadDiscount(
  receiverX: number,
  receiverY: number,
  leadX: number,
  leadY: number,
  carrierX: number,
  carrierY: number,
  vSprintMS: number,
): number {
  const tFlight = Math.hypot(leadX - carrierX, leadY - carrierY) / PASS_SPEED_M_S;
  if (tFlight <= 0) return 0;
  const vNeed =
    (Math.hypot(leadX - receiverX, leadY - receiverY) - CONTROL_RADIUS_M) / tFlight;
  return vNeed > vSprintMS ? D_REACH : 0;
}

/** Earliest edge-crossing time along a straight trajectory (per axis,
 * only when moving toward that edge). The receiver stops at the FIRST
 * edge hit — velocity after that instant is 0 on all axes. Shared by
 * the legacy path and the AMEND-B iterated path so the taper is
 * identical in both: the taper applies to the velocity BEFORE the
 * multiplication, never to the result. */
function taperPoint(
  rx: number,
  ry: number,
  vx: number,
  vy: number,
  t: number,
): [number, number] {
  let effT = t;
  // Edge that limits travel on each axis (time + exact boundary value).
  // The limiting coordinate IS the boundary — the receiver stops AT the
  // edge — not rx + vx*effT, whose multiply/divide round-trip can leave
  // ~1e-15 outside the pitch (L5b fix1: leadX = -3.55e-15 at x=0).
  // This is the analytic value, not an output clamp.
  let xEdge: { tc: number; at: number } | null = null;
  let yEdge: { tc: number; at: number } | null = null;
  if (vx > 0) xEdge = { tc: (PITCH_LENGTH - rx) / vx, at: PITCH_LENGTH };
  else if (vx < 0) xEdge = { tc: (0 - rx) / vx, at: 0 };
  if (vy > 0) yEdge = { tc: (PITCH_WIDTH - ry) / vy, at: PITCH_WIDTH };
  else if (vy < 0) yEdge = { tc: (0 - ry) / vy, at: 0 };
  for (const e of [xEdge, yEdge]) {
    if (e && e.tc >= 0 && e.tc < effT) effT = e.tc;
  }
  const x = xEdge && xEdge.tc === effT ? xEdge.at : rx + vx * effT;
  const y = yEdge && yEdge.tc === effT ? yEdge.at : ry + vy * effT;
  return [x, y];
}

export interface LeadPointOptions {
  /** Velocity the receiver WILL execute in flight (m/s). When given,
   * the lead is projected with this speed (in the direction of the
   * current velocity, or the run direction when |v| ≈ 0) instead of
   * the current velocity — AMEND-B §1.2 (b1). */
  execSpeedMS?: number;
  /** Run direction (unit) to use when the current velocity is ~0. */
  runDirX?: number;
  runDirY?: number;
  /** AMEND-D §1.2: jog (check/control) speed (m/s) for the second
   * phase of the lead projection — the receiver runs at `exec` only
   * until t0, then at `jog`. Same pace/energy/injured as exec, no
   * new constant. When absent, jog defaults to exec and the
   * projection is exactly the one-speed AMEND-B behaviour (all old
   * callers/tests unchanged). */
  jogSpeedMS?: number;
}

/**
 * AMEND-D §1.2: position on the two-phase trajectory at time t,
 * with the edge stop (mirror of taperPoint, L5b fix1 snap).
 * Displacement along dir: D(t) = exec*min(t, t0) + jog*max(0, t-t0)
 * — the receiver runs at the execution speed only until t0 (the
 * carrier-to-receiver flight time), then at jog speed to check and
 * control the ball. Per axis, the edge time is computed on the
 * two-phase trajectory (exec before t0, jog after — via the position
 * at t0); the receiver stops at the FIRST edge hit, and the limiting
 * coordinate IS the exact boundary value (analytic, not an output
 * clamp). Verified against the Python mirror (compute-b1.py):
 * away pace 15 → 10.38 m, toward → 5.73 m, lateral → 8.45 m.
 */
function pointAtTwoPhase(
  rx: number,
  ry: number,
  dirX: number,
  dirY: number,
  exec: number,
  jog: number,
  t0: number,
  t: number,
): [number, number] {
  const disp = (tt: number): number =>
    exec * Math.min(tt, t0) + jog * Math.max(0, tt - t0);
  // Edge time on one axis (null when the direction has no component
  // on that axis or never reaches the edge).
  const edgeTime = (
    r: number,
    d: number,
    lo: number,
    hi: number,
  ): { tc: number; at: number } | null => {
    if (Math.abs(d) < 1e-12) return null;
    const bound = d > 0 ? hi : lo;
    const p0 = r + d * exec * t0; // position at t0 on this axis
    const v1 = d * exec;
    if (v1 !== 0) {
      const tc1 = (bound - r) / v1;
      if (tc1 >= 0 && tc1 <= t0) return { tc: tc1, at: bound };
    }
    const v2 = d * jog;
    if (v2 !== 0) {
      const tc2 = t0 + (bound - p0) / v2;
      if (tc2 > t0) return { tc: tc2, at: bound };
    }
    return null;
  };
  let effT = t;
  const xEdge = edgeTime(rx, dirX, 0, PITCH_LENGTH);
  const yEdge = edgeTime(ry, dirY, 0, PITCH_WIDTH);
  for (const e of [xEdge, yEdge]) {
    if (e && e.tc >= 0 && e.tc < effT) effT = e.tc;
  }
  const dd = disp(effT);
  const x = xEdge && xEdge.tc === effT ? xEdge.at : rx + dirX * dd;
  const y = yEdge && yEdge.tc === effT ? yEdge.at : ry + dirY * dd;
  return [x, y];
}

/**
 * Where the receiver WILL be when the ball arrives, assuming they keep
 * their current velocity (m/s) — except at the pitch edge, where a
 * real receiver checks their run instead of sprinting out of the
 * pitch (L4 amendment A §2.2, boundary-aware receiver prediction).
 * This is the pass target: a through ball is aimed at the runner's
 * future position, not their current one.
 *
 * The edge rule is a change to the RECEIVER MOTION MODEL inside
 * this prediction, NOT a clamp on the output: if the receiver's
 * straight-line trajectory would cross a pitch edge within the
 * travel time, their velocity after the first edge crossing is 0
 * (they stop at the edge), so the lead sits at the edge instead of
 * flying out. The ball's travelTime itself is unchanged (it is
 * carrier-to-receiver distance / PASS_SPEED_M_S); the receiver
 * simply waits at the edge for the remaining flight time.
 * A genuinely overhit ball still fails: the receiver waiting at
 * the edge does not conjure arrival — if they cannot reach the
 * landing point in time, the arrival resolves `notReached` /
 * `intercepted` as before. The old Slice-2 concern (clamping hid
 * every overhit pass and killed the throw-in path, file 71) does
 * not apply here because the lead is still the physical
 * prediction — only the receiver's impossible out-of-pitch
 * continuation is removed.
 */
export function computeLeadPoint(
  carrierX: number,
  carrierY: number,
  rx: number,
  ry: number,
  rvx: number,
  rvy: number,
  opts?: LeadPointOptions,
): LeadPoint {
  const dist = Math.hypot(rx - carrierX, ry - carrierY);
  const t0 = dist / PASS_SPEED_M_S;
  // Legacy path (no exec speed given): current velocity, single travel
  // time, earliest-edge taper. All old callers/tests unchanged.
  if (opts?.execSpeedMS === undefined) {
    const [x, y] = taperPoint(rx, ry, rvx, rvy, t0);
    return { x, y, travelTime: t0 };
  }
  // AMEND-B §1.2 (b1+b2) as amended by AMEND-D §1.2: project with the
  // velocity that WILL be executed, with a self-consistent (lead,
  // travelTime) fixed point — but two-phase: the receiver runs at
  // exec only until t0, then at jog (check/control speed). The
  // fixed-point map now contracts at jog/20 ≤ 0.26 (was exec/20 ≤
  // 0.47), so 8 iterations still reach the 0.1 m criterion. When
  // jog is absent it defaults to exec and this is exactly the old
  // one-speed projection (legacy callers/tests unchanged).
  const exec = opts.execSpeedMS;
  const jog = opts.jogSpeedMS ?? exec;
  const speedNow = Math.hypot(rvx, rvy);
  let dirX: number;
  let dirY: number;
  if (speedNow > 1e-9) {
    dirX = rvx / speedNow;
    dirY = rvy / speedNow;
  } else if (
    opts.runDirX !== undefined &&
    opts.runDirY !== undefined &&
    Math.hypot(opts.runDirX, opts.runDirY) > 1e-9
  ) {
    const l = Math.hypot(opts.runDirX, opts.runDirY);
    dirX = opts.runDirX / l;
    dirY = opts.runDirY / l;
  } else {
    // No motion and no run direction: lead is the current position.
    return { x: rx, y: ry, travelTime: t0 };
  }
  // Fixed-point iteration: tₙ₊₁ = dist(carrier, leadₙ₊₁)/20, with the
  // two-phase boundary taper composed INSIDE every iteration (same
  // rule as taperPoint — never a post-hoc output clamp). The map
  // contracts (|v_jog|/20 ≤ 0.26), so 8 iterations reach the 0.1 m
  // criterion even in the worst case; the last value is used if it
  // has not converged (N1 fix: cap 8, not 4).
  let t = t0;
  let [lx, ly] = pointAtTwoPhase(rx, ry, dirX, dirY, exec, jog, t0, t);
  for (let i = 0; i < 8; i++) {
    const nextT = Math.hypot(lx - carrierX, ly - carrierY) / PASS_SPEED_M_S;
    const [nx, ny] = pointAtTwoPhase(rx, ry, dirX, dirY, exec, jog, t0, nextT);
    const dLead = Math.hypot(nx - lx, ny - ly);
    lx = nx;
    ly = ny;
    t = nextT;
    if (dLead < 0.1) break;
  }
  return {
    x: lx,
    y: ly,
    travelTime: Math.hypot(lx - carrierX, ly - carrierY) / PASS_SPEED_M_S,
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
