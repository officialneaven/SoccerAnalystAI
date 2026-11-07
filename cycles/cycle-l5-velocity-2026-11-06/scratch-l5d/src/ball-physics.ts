// Ball flight physics — WIRED into sim.ts (stepBall advances every
// flight; launchState builds kick launches). Sakura v1: gravity +
// Magnus curve + grass bounce. No I/O, no RNG.
// NOTE: the old header said "NOT yet wired" — stale since the
// video-study round wired it; corrected 2026-10-31.
// Coordinates (metres): x = toward the target goal, z = lateral,
// y = up. Ball radius 0.11 m.

export interface BallState {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  spin: number; // sidespin, rad/s. +spin bends toward +z.
}

export const G = 9.81;
export const BALL_R = 0.11;
// Lateral acceleration = MAGNUS_K * spin * forward speed.
// Calibrated so a 25 m free kick at 25 m/s with max spin bends 2-4 m.
export const MAGNUS_K = 0.004;
export const DRAG_K = 0.012; // 1/s, light air drag
export const RESTITUTION = 0.62; // grass bounce: vy kept
export const GROUND_FRICTION = 0.85; // vx, vz kept per bounce
export const MAX_SPIN = 60; // rad/s (~9.5 rev/s), top curler

export function stepBall(s: BallState, dt: number): BallState {
  const speed = Math.hypot(s.vx, s.vy, s.vz);
  let ax = -DRAG_K * s.vx;
  let ay = -G - DRAG_K * s.vy;
  let az = MAGNUS_K * s.spin * s.vx - DRAG_K * s.vz;
  // Magnus uses forward speed; at very low speed it vanishes with vx.
  void speed;
  let { x, y, z, vx, vy, vz, spin } = s;
  vx += ax * dt;
  vy += ay * dt;
  vz += az * dt;
  x += vx * dt;
  y += vy * dt;
  z += vz * dt;
  if (y < BALL_R) {
    y = BALL_R;
    if (Math.abs(vy) > 0.5) {
      vy = -vy * RESTITUTION;
      vx *= GROUND_FRICTION;
      vz *= GROUND_FRICTION;
      spin *= 0.7;
    } else {
      vy = 0;
    }
  }
  return { x, y, z, vx, vy, vz, spin };
}

export interface FlightResult {
  points: { x: number; y: number; z: number; t: number }[];
  /** First landing point (y back to ground), or null if still flying. */
  firstLanding: { x: number; z: number; t: number } | null;
  apexY: number;
  /** Lateral position when the ball first reaches targetX, or null. */
  atTarget: { z: number; t: number } | null;
}

export function simulateShot(
  start: BallState,
  opts: { dt?: number; maxTime?: number; targetX?: number } = {},
): FlightResult {
  const dt = opts.dt ?? 1 / 240;
  const maxTime = opts.maxTime ?? 10;
  const targetX = opts.targetX;
  let s = { ...start };
  const points = [{ x: s.x, y: s.y, z: s.z, t: 0 }];
  let apexY = s.y;
  let firstLanding: FlightResult["firstLanding"] = null;
  let atTarget: FlightResult["atTarget"] = null;
  let prev = { ...s };
  for (let t = dt; t <= maxTime; t += dt) {
    prev = { ...s };
    s = stepBall(s, dt);
    if (s.y > apexY) apexY = s.y;
    if (targetX !== undefined && atTarget === null && prev.x < targetX && s.x >= targetX) {
      const f = (targetX - prev.x) / (s.x - prev.x || 1);
      atTarget = { z: prev.z + (s.z - prev.z) * f, t };
    }
    if (firstLanding === null && prev.y > BALL_R + 1e-9 && s.y <= BALL_R + 1e-9) {
      firstLanding = { x: s.x, z: s.z, t };
    }
    points.push({ x: s.x, y: s.y, z: s.z, t });
    const speed = Math.hypot(s.vx, s.vy, s.vz);
    if (s.y <= BALL_R + 1e-9 && speed < 0.5 && t > 0.2) break;
  }
  return { points, firstLanding, apexY, atTarget };
}

/**
 * Map freekick-repo inputs to a launch (Sakura v1 mapping — OUR choice,
 * not the repo's Unity units): power 0..30 -> speed 0..30 m/s;
 * hitX -1..1 (left..right of ball centre) -> sidespin;
 * hitY -1..1 (under..top of ball) -> elevation: hitting under the ball
 * lifts it, hitting the top keeps it flat.
 */
export function freekickLaunch(
  power: number,
  hitX: number,
  hitY: number,
  baseElevationDeg = 12,
): { speed: number; elevationDeg: number; spin: number } {
  const p = Math.max(0, Math.min(30, power));
  const hx = Math.max(-1, Math.min(1, hitX));
  const hy = Math.max(-1, Math.min(1, hitY));
  return {
    speed: p,
    elevationDeg: Math.max(1, baseElevationDeg - hy * 8),
    spin: hx * MAX_SPIN,
  };
}

export function launchState(
  speed: number,
  elevationDeg: number,
  spin: number,
  startX = 0,
  startZ = 0,
): BallState {
  const el = (elevationDeg * Math.PI) / 180;
  return {
    x: startX,
    y: BALL_R,
    z: startZ,
    vx: speed * Math.cos(el),
    vy: speed * Math.sin(el),
    vz: 0,
    spin,
  };
}
