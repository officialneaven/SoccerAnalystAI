// chains/common.js — shared snapshot helpers for the three chain modules.
// Pure computation, no I/O, no timeline mutation. Geometry and
// conventions are REUSED from analysis-modules/common.js (imported,
// never re-implemented): distances, attack direction, zones, box,
// control reach, pressure radius. Anything computed here that the
// analysis modules do not already compute is new (nearest teammate
// to the ball WITH identity; second-last opponent line; goal distance)
// and lives here exactly once.
//
// Coordinate note: timelines carry x = pitch length, z = pitch width.
// The demo pitch is 110 m long (sample timeline); SoccerTrack GSR is
// 105 m long. Zone edges below come from file 61 on the 110 m scale;
// on GSR data they are shifted by up to 2.5 m at the ends. The chains
// modules use the shared helpers as-is (same convention as the
// analysis modules) and the DEFINITIONS.md catalog records this
// caveat — the chains do not silently invent a second zone scale.

import {
  dist2D,
  frameAt,
  playersOf,
  nearestOpponent,
  nearestPlayer,
  attackDir,
  attackX,
  zoneOf,
  isInBox,
  normAction,
  CONTROL_REACH_M,
  PRESSURE_RADIUS_M,
} from '../analysis-modules/common.js';
import { detectPhaseForTeam } from './phase-of-play.js';

export { dist2D, frameAt, playersOf, nearestOpponent, nearestPlayer, attackDir, attackX, zoneOf, isInBox, normAction, CONTROL_REACH_M, PRESSURE_RADIUS_M };

export function round2(v) {
  return v === null || v === undefined ? null : Math.round(v * 100) / 100;
}

// Actions that are outcomes or restarts, not gated decisions. Shared
// vocabulary for chain-of-conditions (verdicts) and chain-of-thought
// (applicability). A thought trace for one of these reconstructs the
// SITUATION only — there is no decision to reconstruct.
export const UNGATED_ACTIONS = new Set(['out', 'goal', 'free kick', 'throw in']);

// A situation snapshot: everything the chain modules may read for one
// actor at one moment. NOTHING in here is a thought, a judgment, or a
// prediction — it is measured positions plus quantities derived from
// them by stated rules. Fields that cannot be filled are null, and
// callers must turn them into BLANK, never into a guessed value.
export function buildSnapshot(timeline, t, actorId) {
  const frames = timeline.frames || [];
  const meta = timeline.meta || {};
  const frame = frameAt(frames, t);
  if (!frame) {
    return { t, actorId, frame: null, phase: null, actor: null, ball: null, ballKnown: false, blank_reason: 'no frame at this time' };
  }
  const actor = playersOf(frame).find((p) => p.id === actorId) || null;
  const ball = frame.ball || null;
  const ballKnown = ball !== null && ball !== undefined;
  const dir = actor ? attackDir(actor.team, meta) : null;
  const opp = actor ? nearestOpponent(frame, actor) : null;
  const mates = actor ? playersOf(frame, actor.team).filter((p) => p.id !== actor.id) : [];
  let nearestMate = null;
  if (actor && mates.length) {
    let bestD = Infinity;
    for (const m of mates) {
      const d = dist2D(actor.x, actor.z, m.x, m.z);
      if (d < bestD) { bestD = d; nearestMate = { player: m, dist_m: round2(d) }; }
    }
  }
  // Nearest player to the ball = the ball carrier by the shared
  // convention (nearest body to the ball). Null when ball unknown.
  const carrier = ballKnown ? nearestPlayer(frame, ball.x, ball.z) : null;
  // PHASE IS THE FIRST INPUT to every chain. Detected phase (from
  // phase-of-play.js, for the actor's team) wins; the frame's phase
  // label is only a fallback, and the source is recorded so a
  // fallback is never mistaken for a detection. When neither exists,
  // phase is null (BLANK).
  let phaseDetected = null;
  let phaseDetail = null;
  if (actor) {
    const det = detectPhaseForTeam(timeline, t, actor.team);
    if (det && det.phase) { phaseDetected = det.phase; phaseDetail = det; }
    else if (det && det.blank_reason) { phaseDetail = det; }
  }
  return {
    t,
    actorId,
    frame,
    // phase: detected first, frame label as fallback, else null.
    phase: phaseDetected || frame.phase || null,
    phase_detected: phaseDetected,
    phase_label: frame.phase || null,
    phase_source: phaseDetected ? 'detected' : (frame.phase ? 'label' : 'BLANK'),
    phase_detail: phaseDetail,
    actor: actor ? { id: actor.id, team: actor.team, x: actor.x, z: actor.z, speed_m_s: actor.speed_m_s ?? null, heading_deg: actor.heading_deg ?? null } : null,
    actorPresent: actor !== null,
    ball: ballKnown ? { x: ball.x, z: ball.z } : null,
    ballKnown,
    ballStatus: frame.ball_status ?? null,
    // Distance actor -> ball. Null when ball unknown or actor absent.
    actorBallDist_m: actor && ballKnown ? round2(dist2D(actor.x, actor.z, ball.x, ball.z)) : null,
    // True only when the actor is the nearest body to a known ball
    // within control reach. This is the chains' definition of
    // "has the ball" (see DEFINITIONS.md: HAS_BALL).
    isCarrier: actor && ballKnown && carrier && carrier.player.id === actor.id && carrier.dist_m <= CONTROL_REACH_M,
    carrier: carrier ? { id: carrier.player.id, team: carrier.player.team, dist_m: round2(carrier.dist_m) } : null,
    carrierIsOpponent: actor && carrier ? carrier.player.team !== actor.team : null,
    nearestOpponent: opp ? { id: opp.player.id, team: opp.player.team, dist_m: round2(opp.dist_m) } : null,
    nearestTeammate: nearestMate,
    teammates: mates.map((m) => ({ id: m.id, x: m.x, z: m.z })),
    opponents: playersOf(frame).filter((p) => actor && p.team !== actor.team).map((p) => ({ id: p.id, x: p.x, z: p.z })),
    attackDir: dir,
    actorAttackX: actor && dir !== null ? round2(attackX(actor.x, dir)) : null,
    zone: actor && dir !== null ? zoneOf(attackX(actor.x, dir)) : null,
    ballInBox: actor && dir !== null && ballKnown ? isInBox(ball.x, ball.z, dir) : null,
    // Distance actor -> opponent goal centre (x = dir*55, z = 0).
    // Null when attack direction unknown.
    distToGoal_m: actor && dir !== null ? round2(dist2D(actor.x, actor.z, dir * 55, 0)) : null,
    // Under pressure per file 61/50: nearest opponent <= 3 m.
    // NOT the sim's looser 10 m breaksPress signal (different signal).
    underPressure: opp ? opp.dist_m <= PRESSURE_RADIUS_M : null,
  };
}

export function snapshotForEvent(timeline, event) {
  const snap = buildSnapshot(timeline, event.t, event.player);
  snap.event = event;
  return snap;
}

// Nearest teammate to the ball inside [t0, t1], WITH identity.
// analysis-modules/common.js has segmentMinTeammateDist (distance
// only); this extends it with the player's id, it does not duplicate
// the distance scan logic's result — same window, same exclusion rule.
export function nearestTeammateToBall(frames, t0, t1, team, excludeId) {
  let best = null;
  let bestD = Infinity;
  for (const f of frames) {
    if (f.t < t0 || f.t > t1 || !f.ball) continue;
    for (const p of playersOf(f, team)) {
      if (p.id === excludeId) continue;
      const d = dist2D(p.x, p.z, f.ball.x, f.ball.z);
      if (d < bestD) { bestD = d; best = { id: p.id, t: f.t, dist_m: round2(d) }; }
    }
  }
  return best;
}

// Second-last opponent line (offside line) on the attacker's attackX
// scale: opponents nearest their own goal have the LARGEST attackX
// (110 = opponent goal line). The line is the 2nd-largest attackX
// among all 11 opponents (GK included, per the Laws: any two
// opponents count, not just outfielders). Returns null when the
// attack direction is unknown or fewer than 2 opponents exist.
// File 69: offside is judged at the first contact (the pass moment),
// so this is evaluated on the pass-time frame, not the reception.
export function secondLastOpponentLine(snapshot) {
  if (!snapshot.actor || snapshot.attackDir === null || snapshot.opponents.length < 2) return null;
  const vals = snapshot.opponents
    .map((p) => attackX(p.x, snapshot.attackDir))
    .sort((a, b) => b - a);
  return { line_attackX: round2(vals[1]), largest_attackX: round2(vals[0]), n_opponents: vals.length };
}

// Distance from a point to a segment (for lane checks). Pure geometry.
export function distPointToSegment(px, pz, ax, az, bx, bz) {
  const dx = bx - ax;
  const dz = bz - az;
  const len2 = dx * dx + dz * dz;
  if (len2 === 0) return dist2D(px, pz, ax, az);
  let t = ((px - ax) * dx + (pz - az) * dz) / len2;
  t = Math.max(0, Math.min(1, t));
  return dist2D(px, pz, ax + t * dx, az + t * dz);
}
