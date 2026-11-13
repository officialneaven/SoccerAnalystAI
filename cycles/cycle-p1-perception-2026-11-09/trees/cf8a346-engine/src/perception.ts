// P1-SUB — perception substrate (DESIGN-P1 §2, v4.1).
// World State (what the engine knows) is SEPARATE from Perception
// State (what each player knows). Pure module: no Sim state, no RNG
// (pipeline rule R6 — every schedule is a deterministic function of
// tick + player index, so A/B reproduction stays digit-for-digit).
// Lazy evaluation: between scans a track is NOT updated per tick;
// estimated position + confidence are computed only when READ:
//   estPos = last + v * dt,  dt = (tick - lastSeenTick) / 30.
// No position noise in R1: perception limits show up as (a)
// staleness — the prediction drifts from truth, (b) confidence-gated
// usability — a BLANK track falls back to the role prior (the
// object's expected anchor position), never to true coordinates,
// (c) visibility layers. UNKNOWN_POSITION != UNKNOWN_ROLE: a BLANK
// track still knows the object's role/expected zone (its anchor).

export type Visibility = "DIRECT" | "PERIPHERAL" | "MEMORY";

export interface PerceivedTrack {
  lastX: number;
  lastY: number;
  vx: number; // observed velocity at last update (m/s)
  vy: number;
  lastSeenTick: number;
  visibility: Visibility; // layer of the LAST update
}

export interface PlayerPerception {
  ball: PerceivedTrack;
  mates: Map<number, PerceivedTrack>; // key = index in Sim.players (0-21)
  opps: Map<number, PerceivedTrack>;
  nextScanTick: number;
  scanCount: number; // per-player, for metrics
}

// --- Constants (PROVISIONAL tuning, round-02 — NOT measured data) ---
export const TICKS_PER_SECOND = 30;
// Pitch 110 x 68 m (same world fact as sim.ts/pass.ts, which keep
// their own copies — perception.ts is a pure module and imports
// neither, so the constants live here too).
export const PITCH_LENGTH_M = 110;
export const PITCH_WIDTH_M = 68;
export const BLANK_CONFIDENCE = 0.15; // BLANK when C < 0.15
export const DIRECT_C0 = 1.0; // confidence AT the moment of a DIRECT update
export const PERIPHERAL_C0 = 0.5; // confidence AT a PERIPHERAL update
export const MEMORY_C0 = 0.0; // never seen: no confidence at all
export const DIRECT_FOV_DEG = 60; // functional cone, half-angle
export const PERIPHERAL_FOV_DEG = 100; // peripheral cone, half-angle
export const DIRECT_RANGE_M = 40; // beyond 40 m, in-cone is only PERIPHERAL
export const PERIPHERAL_RADIUS_M = 15; // within 15 m, any direction is PERIPHERAL
export const BLANK_FALLBACK_PENALTY = 0.15; // §6: score penalty when the receiver track is BLANK
export const PERIPHERAL_CHECK_PERIOD_TICKS = 3; // peripheral 10 Hz

// --- Scan intervals (PROVISIONAL, round-02 §2.2 ranges, midpoint) ---
// CM/DM 1.7 s; CB 2.0 s; FB/WB 2.25 s; Winger 2.6 s; ST 2.85 s;
// GK 1.75 s default, 1.0 s when the ball is in the GK's own third
// (dangerAttack > 73), 2.5 s otherwise.
export function scanIntervalSeconds(position: string, gkDanger?: boolean): number {
  switch (position) {
    case "DM":
    case "MC":
    case "AMC":
      return 1.7;
    case "DC":
      return 2.0;
    case "DL":
    case "DR":
    case "WBL":
    case "WBR":
      return 2.25;
    case "ML":
    case "MR":
    case "AML":
    case "AMR":
      return 2.6;
    case "STC":
      return 2.85;
    case "GK":
      return gkDanger === undefined ? 1.75 : gkDanger ? 1.0 : 2.5;
    default:
      return 2.0; // unknown position (e.g. SW): CB band
  }
}

// Stagger: (playerIndex % 5) x 3 ticks. playerIndex = index in
// Sim.players (0-21, home 0-10, away 11-21). Deterministic, no RNG.
export function scanStaggerTicks(playerIndex: number): number {
  return (playerIndex % 5) * 3;
}

// Full scan period for one player (interval + its fixed stagger, so
// the phase spread is permanent, not a one-off offset).
export function scanPeriodTicks(position: string, playerIndex: number, gkDanger?: boolean): number {
  return Math.round(scanIntervalSeconds(position, gkDanger) * TICKS_PER_SECOND) + scanStaggerTicks(playerIndex);
}

// --- Confidence decay (PER-02): C(t) = C0 * e^(-lambda * t),
// lambda = ln2 / halfLife. C0 is the confidence AT the update;
// decay applies after that. ---
export type TrackKind = "ball" | "mate" | "opp" | "oppGk";

// Half-life (PROVISIONAL, round-02 §2.4): ball flying 0.4 s;
// ball on the ground 0.7 s; near opp 1.2 s; near mate 2.0 s;
// far opp 2.0 s; far mate 3.0 s; opp GK 1.5 s.
// "Near" = estimated distance < 15 m at read time; "far" otherwise.
export function halfLifeSeconds(kind: TrackKind, near: boolean, ballFlying: boolean): number {
  if (kind === "ball") return ballFlying ? 0.4 : 0.7;
  if (kind === "oppGk") return 1.5;
  if (kind === "opp") return near ? 1.2 : 2.0;
  return near ? 2.0 : 3.0; // mate
}

export function confidenceAt(track: PerceivedTrack, tick: number, halfLifeS: number): number {
  const c0 =
    track.visibility === "DIRECT"
      ? DIRECT_C0
      : track.visibility === "PERIPHERAL"
        ? PERIPHERAL_C0
        : MEMORY_C0;
  if (c0 <= 0) return 0;
  const dt = Math.max(0, (tick - track.lastSeenTick) / TICKS_PER_SECOND);
  return c0 * Math.exp((-Math.LN2 / halfLifeS) * dt);
}

export function isBlank(track: PerceivedTrack, tick: number, halfLifeS: number): boolean {
  return confidenceAt(track, tick, halfLifeS) < BLANK_CONFIDENCE;
}

// Estimated position + velocity at read time (FIX-STEP7 F3 —
// replaces the R1 linear extrapolation `last + v*dt`, which let a
// stale fast track run the estimate off the pitch, e.g. last
// (95,34), vx=8, stale 5 s → (135,34), C≈0.31 not BLANK, lead
// (155,7,34); 17 out-of-pitch leads on 3 seeds):
//   (a) the observed velocity DECAYS with the track's own
//       half-life — v(t) = v0 · 2^(−dt/H) — so the position is the
//       integral of the decaying velocity, NOT v0·dt:
//       effDt = (H/ln2)·(1 − 2^(−dt/H)); at dt=0 effDt=0, and as
//       dt→∞ the displacement saturates at v0·H/ln2 instead of
//       growing without bound. The half-life is the SAME one the
//       confidence/BLANK check uses for this track kind: how fast
//       knowledge of the track goes stale is one quantity, not two.
//       (PROVISIONAL coupling — no separate velocity-decay constant
//       is introduced; if measurement shows velocity goes stale
//       faster/slower than confidence, split it then.)
//   (b) the position is CLAMPED into the pitch — the carrier knows
//       the pitch boundaries, so a perceived position outside them
//       is impossible knowledge, not a stale-but-plausible one.
//       Clamp happens HERE (at the estimate), before any lead or
//       openness computation — not post-hoc on the lead output
//       (the taper forbids that). The returned velocity is the
//       decayed instantaneous velocity v(t), used by the lead
//       solver; a stale track no longer lends a full-speed lead.
export function estimatedPosition(
  track: PerceivedTrack,
  tick: number,
  velocityHalfLifeS: number,
): { x: number; y: number; vx: number; vy: number } {
  const dt = Math.max(0, (tick - track.lastSeenTick) / TICKS_PER_SECOND);
  const decay = Math.pow(0.5, dt / velocityHalfLifeS);
  const effDt = (velocityHalfLifeS / Math.LN2) * (1 - decay);
  const x = track.lastX + track.vx * effDt;
  const y = track.lastY + track.vy * effDt;
  return {
    x: Math.min(Math.max(x, 0), PITCH_LENGTH_M),
    y: Math.min(Math.max(y, 0), PITCH_WIDTH_M),
    vx: track.vx * decay,
    vy: track.vy * decay,
  };
}

// --- Visibility classification (QC-1 C5/R1) ---
// DIRECT: inside the +/-60 deg functional cone AND within 40 m.
// PERIPHERAL: inside +/-100 deg OR within 15 m (any direction).
// MEMORY: anything else (no update — the track keeps predicting).
export function classifyVisibility(angleDegAbs: number, distM: number): Visibility {
  if (angleDegAbs <= DIRECT_FOV_DEG && distM <= DIRECT_RANGE_M) return "DIRECT";
  if (angleDegAbs <= PERIPHERAL_FOV_DEG || distM <= PERIPHERAL_RADIUS_M) return "PERIPHERAL";
  return "MEMORY";
}

// Absolute angular difference between two headings, in [0, 180] deg.
export function angleDiffDeg(aDeg: number, bDeg: number): number {
  let d = Math.abs(aDeg - bDeg) % 360;
  if (d > 180) d = 360 - d;
  return d;
}

// --- Facing (PROVISIONAL R1 simplification + caveat, QC-1 C4) ---
// Facing = headingCurr when non-null AND the player moved in the
// last 30 ticks; otherwise facing = direction to the ball.
// headingCurr is a movement-direction proxy, NOT true facing (code
// comment sim.ts:241-243); when jockeying/marking a player runs one
// way while facing the ball/carrier — R1 accepts this approximation
// on purpose. Foveal +/-5 deg (round-02 §1.4) is NOT used in R1.
export function facingAngleRad(
  x: number,
  y: number,
  headingCurr: number | null,
  movedRecently: boolean,
  ballX: number,
  ballY: number,
): number {
  if (headingCurr !== null && movedRecently) return headingCurr;
  return Math.atan2(ballY - y, ballX - x);
}

// --- BLANK fallback (§6) ---
// When a receiver track is BLANK the passer uses the role prior —
// the receiver's expected anchor position (+ the side's current
// shift) — never the true coordinates — and the score is penalised.
export function applyBlankPenalty(score: number): number {
  return score - BLANK_FALLBACK_PENALTY;
}

// Fresh perception state for a player at construction. Tracks start
// MEMORY (never seen, confidence 0) at the player's own position;
// the first scan fills them. nextScanTick spreads the first scans
// by the same stagger as the period.
export function newPlayerPerception(playerIndex: number, x: number, y: number): PlayerPerception {
  const blankTrack = (): PerceivedTrack => ({
    lastX: x,
    lastY: y,
    vx: 0,
    vy: 0,
    lastSeenTick: -100000,
    visibility: "MEMORY",
  });
  return {
    ball: blankTrack(),
    mates: new Map(),
    opps: new Map(),
    nextScanTick: scanStaggerTicks(playerIndex),
    scanCount: 0,
  };
}
