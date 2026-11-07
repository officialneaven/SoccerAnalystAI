// chain-of-conditions.js — CHAIN OF CONDITIONS (the gate layer).
//
// For each action we have, this module lists its preconditions as a
// DAG (conditions may depend on other conditions, never in a cycle)
// and evaluates them from a snapshot. Every condition carries: name,
// what it measures, a numeric threshold, a source (or PROVISIONAL
// with the reason), and its evaluation rule. Evaluation returns
// PASS / FAIL / BLANK per condition:
//   PASS  = measured and meets the threshold.
//   FAIL  = measured and misses the threshold.
//   BLANK = the snapshot lacks the inputs — never guessed (file 62).
// A dependent condition whose dependency is FAIL or BLANK evaluates
// to BLANK with the dependency named, never to FAIL: a gate that
// could not be checked is not a gate that failed.
//
// Verdicts for an action:
//   GO      = every REQUIRED condition PASSes (context conditions do
//             not gate; they inform risk only).
//   BLOCKED = at least one REQUIRED condition FAILs. The blocking
//             link is the failed REQUIRED condition WITH its measured
//             value and threshold — never just a boolean.
//   UNKNOWN = no REQUIRED condition FAILs, but at least one REQUIRED
//             condition is BLANK: the action cannot be judged.
// Verdict scope (stated on every result): ball/position gates only.
// Energy, body orientation, ball height, and xG are NOT in scope —
// they are listed as missing gates in DEFINITIONS.md, not silently
// treated as passed.
//
// Role discipline (tightened): REQUIRED = physical possibility or
// legality (has the ball, a receiver exists, not offside). Quality
// gates (receiver open, lane clear, in range) are CONTEXT: a pass to
// a marked receiver is still a pass, it is just a risky one. Making
// quality gates REQUIRED would BLOCK most real actions and lie
// about what a gate means.
//
// Action-label mapping (tightened, BAS labels differ from sim tags):
//   'high pass' -> pass catalog (a pass variant).
//   'drive'     -> dribble catalog (a carry; flags stay BLANK for
//                  drive — the flags module skips it — but the GATE
//                  is the dribble gate; the two are not conflated).
//   'player successful tackle' / 'ball player block' -> tackle
//                  catalog, noted as tackle-family (PROVISIONAL).
//   'out', 'goal', 'free kick', 'throw in' -> NOT gated decisions
//                  (outcomes / restarts); verdict UNKNOWN with the
//                  reason, never GO and never BLOCKED.

import {
  buildSnapshot,
  secondLastOpponentLine,
  distPointToSegment,
  round2,
  normAction,
  attackX,
  isInBox,
  UNGATED_ACTIONS,
  CONTROL_REACH_M,
  PRESSURE_RADIUS_M,
} from './common.js';
import { phaseLens } from './phase-of-play.js';

// ---- Thresholds. Every number below is named, sourced, and used by
// name in the catalog — no floating magic numbers in evaluations. ----
export const TACKLE_REACH_M = 2.0; // PROVISIONAL: a standing tackle
// connects within ~2 m of the ball (chain catalog; no sim/tracking
// source states a tackle reach, so this is PROVISIONAL, not borrowed).
export const HEAD_REACH_M = 2.0; // PROVISIONAL: a header connects
// within ~2 m horizontally of the ball (same honesty note as above).
export const BALL_INCOMING_M = 5.0; // PROVISIONAL: a ball within 5 m
// of the receiver is "incoming" for a first touch (the analysis
// modules' 5 m episode radius, reused for consistency, not a law).
export const PRESS_EPISODE_RADIUS_M = 5.0; // File 34, as used by the
// analysis modules: an episode starts inside 5 m. File 34 mentions
// 15-35 m radii only to reject them for coordinated counting.
export const SUPPORT_RADIUS_M = 5.0; // File 34 coordinated: another
// presser within 5 m at episode start.
export const SECOND_PRESSER_M = 5.0; // PROVISIONAL: a second opponent
// within 5 m makes a dribble a double-team (same radius family).
export const LANE_CLEAR_M = PRESSURE_RADIUS_M; // PROVISIONAL: a lane
// is "clear" when no opponent comes within 3 m of the segment — the
// pressure radius reused so one radius means one thing everywhere.
export const SHOT_LANE_M = PRESSURE_RADIUS_M; // Same rule, goal lane.
export const BEHIND_ANGLE_DEG = 45.0; // PROVISIONAL: an approach
// within 45 deg of the carrier's travel direction counts as
// from-behind (context only — the Laws judge careless/reckless,
// not geometry, so this never blocks a tackle by itself).
export const SHOT_RANGE_M = 30.0; // PROVISIONAL option range (see
// chain-of-thought.js: file 50's >= 25 m classifies LONG, it does
// not gate shootability).
export const REST_DEFENCE_MIN = 2; // PROVISIONAL: rest defence means
// at least 2 teammates behind the ball (context only).
export const WIDE_ORIGIN_M = 22.0; // PROVISIONAL wide origin (see
// chain-of-thought.js).
export const BOX_TEAMMATE_MIN = 1; // A cross needs a target: at
// least 1 teammate in the box (context only).

// Condition definition shape:
// { id, name, measures, threshold, source, role, dependsOn, evaluate }
// evaluate(snapshot, ctx) -> { status, value, note }.
// ctx carries action-specific extras: { receiverId, receiverPos }.
function cond(id, name, measures, threshold, source, role, dependsOn, evaluate) {
  return { id, name, measures, threshold, source, role, dependsOn, evaluate };
}

const cBallKnown = cond('ball_known', 'ball position known',
  'whether the frame carries a trusted ball position', 'ball != null', 'timeline ball field (ball_status != 0 in GSR terms)',
  'required', [],
  (s) => s.ballKnown
    ? { status: 'PASS', value: s.ball, note: 'ball position present' }
    : { status: 'BLANK', value: null, note: 'ball = null in this frame — nothing ball-dependent can be checked' });

const cActorPresent = cond('actor_present', 'actor present in frame',
  'whether the actor has a row in the frame at this time', 'row exists', 'timeline frame players',
  'required', [],
  (s) => s.actorPresent
    ? { status: 'PASS', value: s.actorId, note: 'actor row present' }
    : { status: 'BLANK', value: null, note: `actor ${s.actorId} has no row in the frame` });

function hasBallCond() {
  return cond('has_ball', 'actor has the ball',
    'distance actor -> ball', `<= ${CONTROL_REACH_M} m`, `file 54 control reach, PROVISIONAL (engine calibration 2.5 -> 3.0 m)`,
    'required', ['ball_known', 'actor_present'],
    (s) => s.actorBallDist_m === null
      ? { status: 'BLANK', value: null, note: 'ball or actor missing' }
      : s.actorBallDist_m <= CONTROL_REACH_M
        ? { status: 'PASS', value: s.actorBallDist_m, note: `actor ${s.actorBallDist_m} m from ball, within reach` }
        : { status: 'FAIL', value: s.actorBallDist_m, note: `actor ${s.actorBallDist_m} m from ball, beyond ${CONTROL_REACH_M} m reach` });
}

function carrierIsOpponentCond() {
  return cond('carrier_is_opponent', 'ball carrier is an opponent',
    'team of the nearest body to the ball', '!= actor team', 'shared carrier convention (nearest body to ball)',
    'required', ['ball_known', 'actor_present'],
    (s) => s.carrier === null
      ? { status: 'BLANK', value: null, note: 'carrier cannot be derived (ball unknown)' }
      : s.carrierIsOpponent
        ? { status: 'PASS', value: s.carrier, note: `carrier ${s.carrier.id} is an opponent` }
        : { status: 'FAIL', value: s.carrier, note: `carrier ${s.carrier.id} is a teammate — nothing to press/tackle here` });
}

// ---- Pass family ----
const passConditions = [
  cBallKnown, cActorPresent, hasBallCond(),
  cond('receiver_exists', 'pass receiver exists',
    'whether a receiver is identified (next same-team actor, else nearest teammate to the ball in the window)',
    'receiver id present', 'timeline events + ball window (chains/common.js)',
    'required', ['ball_known', 'actor_present'],
    (s, ctx) => ctx.receiverId
      ? { status: 'PASS', value: ctx.receiverId, note: `receiver ${ctx.receiverId}` }
      : { status: 'BLANK', value: null, note: 'no receiver identified — receiver-dependent gates cannot be checked' }),
  cond('not_offside', 'receiver not offside at the pass',
    'receiver attackX vs second-last opponent attackX at the pass moment', 'receiver attackX <= line, or receiver in own half (attackX <= 55)',
    'Laws of the Game offside (file 69: judged at first contact = pass moment); line = 2nd-largest opponent attackX',
    'required', ['receiver_exists'],
    (s, ctx) => {
      if (!ctx.receiverPos || s.attackDir === null) return { status: 'BLANK', value: null, note: 'receiver position or attack direction unknown' };
      const line = secondLastOpponentLine(s);
      if (!line) return { status: 'BLANK', value: null, note: 'fewer than 2 opponents — no offside line' };
      const rX = attackX(ctx.receiverPos.x, s.attackDir);
      if (rX <= 55) return { status: 'PASS', value: { receiver_attackX: round2(rX), line_attackX: line.line_attackX }, note: 'receiver in own half — offside cannot apply' };
      return rX <= line.line_attackX
        ? { status: 'PASS', value: { receiver_attackX: round2(rX), line_attackX: line.line_attackX }, note: 'receiver behind the second-last opponent' }
        : { status: 'FAIL', value: { receiver_attackX: round2(rX), line_attackX: line.line_attackX }, note: 'receiver ahead of the second-last opponent — the intended pass is offside' };
    }),
  cond('receiver_open', 'receiver is open',
    'nearest opponent to the receiver', `> ${PRESSURE_RADIUS_M} m`, 'file 61/50 pressure radius (3 m)',
    'context', ['receiver_exists'],
    (s, ctx) => {
      if (ctx.receiverOppDist_m === null || ctx.receiverOppDist_m === undefined) return { status: 'BLANK', value: null, note: 'receiver pressure unknown' };
      return ctx.receiverOppDist_m > PRESSURE_RADIUS_M
        ? { status: 'PASS', value: ctx.receiverOppDist_m, note: `receiver ${ctx.receiverOppDist_m} m from nearest opponent` }
        : { status: 'FAIL', value: ctx.receiverOppDist_m, note: `receiver pressed (${ctx.receiverOppDist_m} m)` };
    }),
  cond('lane_clear', 'passing lane clear',
    'closest opponent distance to the segment actor -> receiver', `> ${LANE_CLEAR_M} m`, 'PROVISIONAL: pressure radius reused for lane obstruction (one radius, one meaning)',
    'context', ['receiver_exists'],
    (s, ctx) => {
      if (!ctx.receiverPos || !s.actor) return { status: 'BLANK', value: null, note: 'receiver or actor position unknown' };
      let best = Infinity;
      let who = null;
      for (const o of s.opponents) {
        const d = distPointToSegment(o.x, o.z, s.actor.x, s.actor.z, ctx.receiverPos.x, ctx.receiverPos.z);
        if (d < best) { best = d; who = o.id; }
      }
      if (best === Infinity) return { status: 'BLANK', value: null, note: 'no opponent row to check the lane against' };
      return best > LANE_CLEAR_M
        ? { status: 'PASS', value: { min_lane_dist_m: round2(best), opponent: who }, note: 'no opponent within 3 m of the lane' }
        : { status: 'FAIL', value: { min_lane_dist_m: round2(best), opponent: who }, note: `opponent ${who} ${round2(best)} m from the lane` };
    }),
];

// ---- Dribble / carry family (drive maps here) ----
const dribbleConditions = [
  cBallKnown, cActorPresent, hasBallCond(),
  cond('space_ahead', 'space ahead to dribble into',
    'nearest opponent distance', `> ${PRESSURE_RADIUS_M} m`, 'file 61/50 pressure radius',
    'context', ['actor_present'],
    (s) => s.nearestOpponent === null
      ? { status: 'BLANK', value: null, note: 'no opponent row' }
      : s.nearestOpponent.dist_m > PRESSURE_RADIUS_M
        ? { status: 'PASS', value: s.nearestOpponent.dist_m, note: 'space ahead of the carrier' }
        : { status: 'FAIL', value: s.nearestOpponent.dist_m, note: 'defender already within 3 m — dribble starts as a duel' }),
  cond('not_double_teamed', 'not double-teamed',
    'second-nearest opponent distance', `> ${SECOND_PRESSER_M} m`, 'PROVISIONAL: 5 m radius family (file 34 episode radius)',
    'context', ['actor_present'],
    (s) => {
      if (!s.actor) return { status: 'BLANK', value: null, note: 'actor missing' };
      const ds = s.opponents.map((o) => Math.hypot(o.x - s.actor.x, o.z - s.actor.z)).sort((a, b) => a - b);
      if (ds.length < 2) return { status: 'BLANK', value: null, note: 'fewer than 2 opponents' };
      return ds[1] > SECOND_PRESSER_M
        ? { status: 'PASS', value: round2(ds[1]), note: 'second opponent further than 5 m' }
        : { status: 'FAIL', value: round2(ds[1]), note: `second opponent ${round2(ds[1])} m away — double-team shape` };
    }),
];

// ---- Shot ----
const shotConditions = [
  cBallKnown, cActorPresent, hasBallCond(),
  cond('in_shot_range', 'within reasonable shot range',
    'distance actor -> opponent goal centre', `<= ${SHOT_RANGE_M} m`, 'PROVISIONAL option range (file 50 long >= 25 m classifies LONG, it does not gate shootability)',
    'context', ['actor_present'],
    (s) => s.distToGoal_m === null
      ? { status: 'BLANK', value: null, note: 'goal distance unknown (attack direction unknown)' }
      : s.distToGoal_m <= SHOT_RANGE_M
        ? { status: 'PASS', value: s.distToGoal_m, note: 'within option range' }
        : { status: 'FAIL', value: s.distToGoal_m, note: `goal ${s.distToGoal_m} m away — beyond option range` }),
  cond('shot_lane_clear', 'shooting lane clear',
    'closest opponent distance to the segment actor -> goal centre', `> ${SHOT_LANE_M} m`, 'PROVISIONAL: pressure radius reused for lane obstruction',
    'context', ['actor_present'],
    (s) => {
      if (!s.actor || s.attackDir === null) return { status: 'BLANK', value: null, note: 'actor or attack direction unknown' };
      const gx = s.attackDir * 55;
      let best = Infinity;
      let who = null;
      for (const o of s.opponents) {
        const d = distPointToSegment(o.x, o.z, s.actor.x, s.actor.z, gx, 0);
        if (d < best) { best = d; who = o.id; }
      }
      if (best === Infinity) return { status: 'BLANK', value: null, note: 'no opponent row' };
      return best > SHOT_LANE_M
        ? { status: 'PASS', value: { min_lane_dist_m: round2(best), opponent: who }, note: 'no opponent within 3 m of the shot lane' }
        : { status: 'FAIL', value: { min_lane_dist_m: round2(best), opponent: who }, note: `opponent ${who} ${round2(best)} m from the shot lane` };
    }),
];

// ---- Tackle family (tackle, successful tackle, block) ----
const tackleConditions = [
  cBallKnown, cActorPresent, carrierIsOpponentCond(),
  cond('ball_within_tackle_reach', 'ball within tackle reach',
    'distance actor -> ball', `<= ${TACKLE_REACH_M} m`, 'PROVISIONAL tackle reach (chain catalog — no sim/tracking source states one)',
    'required', ['ball_known', 'actor_present'],
    (s) => s.actorBallDist_m === null
      ? { status: 'BLANK', value: null, note: 'ball or actor missing' }
      : s.actorBallDist_m <= TACKLE_REACH_M
        ? { status: 'PASS', value: s.actorBallDist_m, note: 'ball within tackle reach' }
        : { status: 'FAIL', value: s.actorBallDist_m, note: `ball ${s.actorBallDist_m} m away — beyond ${TACKLE_REACH_M} m tackle reach` }),
  cond('approach_not_from_behind', 'approach not directly from behind',
    'angle between carrier travel direction and actor->carrier vector', `> ${BEHIND_ANGLE_DEG} deg`, 'PROVISIONAL geometry; Laws judge careless/reckless, not angle — context only, never blocks alone',
    'context', ['carrier_is_opponent'],
    (s) => {
      if (!s.actor || !s.carrier || s.actor.heading_deg === null) return { status: 'BLANK', value: null, note: 'carrier heading (movement direction) unknown' };
      // Carrier heading: nearest body to ball, use its frame row heading.
      const carrierRow = s.frame ? (s.frame.players || []).find((p) => p.id === s.carrier.id) : null;
      if (!carrierRow || carrierRow.heading_deg === null || carrierRow.heading_deg === undefined) return { status: 'BLANK', value: null, note: 'carrier heading_deg missing' };
      const rad = (carrierRow.heading_deg * Math.PI) / 180;
      const hx = Math.cos(rad);
      const hz = Math.sin(rad);
      const vx = s.ball.x - s.actor.x;
      const vz = s.ball.z - s.actor.z;
      const vl = Math.hypot(vx, vz) || 1;
      const dot = (hx * vx + hz * vz) / vl;
      const ang = (Math.acos(Math.max(-1, Math.min(1, dot))) * 180) / Math.PI;
      return ang > BEHIND_ANGLE_DEG
        ? { status: 'PASS', value: round2(ang), note: `approach angle ${round2(ang)} deg — not from directly behind` }
        : { status: 'FAIL', value: round2(ang), note: `approach angle ${round2(ang)} deg — from behind (context only)` };
    }),
];

// ---- Header ----
const headerConditions = [
  cBallKnown, cActorPresent,
  cond('ball_within_head_reach', 'ball within head reach (horizontal)',
    'distance actor -> ball (horizontal only)', `<= ${HEAD_REACH_M} m`, 'PROVISIONAL head reach (chain catalog — no source states one)',
    'required', ['ball_known', 'actor_present'],
    (s) => s.actorBallDist_m === null
      ? { status: 'BLANK', value: null, note: 'ball or actor missing' }
      : s.actorBallDist_m <= HEAD_REACH_M
        ? { status: 'PASS', value: s.actorBallDist_m, note: 'ball within head reach' }
        : { status: 'FAIL', value: s.actorBallDist_m, note: `ball ${s.actorBallDist_m} m away — beyond ${HEAD_REACH_M} m head reach` }),
  cond('ball_aerial', 'ball is aerial',
    'ball height y', '> 1.5 m (head height)', 'Laws ball height — NOT in timeline data (ball y is fixed 0.16)',
    'context', ['ball_known'],
    () => ({ status: 'BLANK', value: null, note: 'ball height is not recorded in any timeline format (y fixed at 0.16) — aerial headers cannot be confirmed from tracking' })),
  cond('header_contested', 'header contested',
    'nearest opponent distance', `<= ${PRESSURE_RADIUS_M} m`, 'file 61/50 pressure radius',
    'context', ['actor_present'],
    (s) => s.nearestOpponent === null
      ? { status: 'BLANK', value: null, note: 'no opponent row' }
      : s.nearestOpponent.dist_m <= PRESSURE_RADIUS_M
        ? { status: 'FAIL', value: s.nearestOpponent.dist_m, note: `opponent ${s.nearestOpponent.dist_m} m away — contested header` }
        : { status: 'PASS', value: s.nearestOpponent.dist_m, note: 'uncontested header' }),
];

// ---- Receive / control ----
const receiveConditions = [
  cBallKnown, cActorPresent,
  cond('ball_incoming', 'ball incoming to the receiver',
    'distance actor -> ball', `<= ${BALL_INCOMING_M} m`, 'PROVISIONAL incoming radius (5 m family, analysis modules)',
    'required', ['ball_known', 'actor_present'],
    (s) => s.actorBallDist_m === null
      ? { status: 'BLANK', value: null, note: 'ball or actor missing' }
      : s.actorBallDist_m <= BALL_INCOMING_M
        ? { status: 'PASS', value: s.actorBallDist_m, note: 'ball within incoming radius' }
        : { status: 'FAIL', value: s.actorBallDist_m, note: `ball ${s.actorBallDist_m} m away — not incoming` }),
  cond('first_touch_space', 'space for the first touch',
    'nearest opponent distance', `> ${PRESSURE_RADIUS_M} m`, 'file 61/50 pressure radius',
    'context', ['actor_present'],
    (s) => s.nearestOpponent === null
      ? { status: 'BLANK', value: null, note: 'no opponent row' }
      : s.nearestOpponent.dist_m > PRESSURE_RADIUS_M
        ? { status: 'PASS', value: s.nearestOpponent.dist_m, note: 'space for a clean first touch' }
        : { status: 'FAIL', value: s.nearestOpponent.dist_m, note: `opponent ${s.nearestOpponent.dist_m} m away — contested first touch` }),
  cond('body_facing', 'body facing the ball',
    'body orientation vs ball direction', 'within 90 deg', 'NOT measurable: heading_deg is movement direction, not body orientation',
    'context', [],
    () => ({ status: 'BLANK', value: null, note: 'body orientation is not in timeline data — side-on receptions cannot be confirmed (atlas MISSING case)' })),
];

// ---- Press ----
const pressConditions = [
  cBallKnown, cActorPresent, carrierIsOpponentCond(),
  cond('carrier_within_press_radius', 'carrier within press radius',
    'distance actor -> carrier (ball)', `<= ${PRESS_EPISODE_RADIUS_M} m`, 'file 34 episode radius, as used by the analysis modules',
    'required', ['ball_known', 'actor_present'],
    (s) => s.actorBallDist_m === null
      ? { status: 'BLANK', value: null, note: 'ball or actor missing' }
      : s.actorBallDist_m <= PRESS_EPISODE_RADIUS_M
        ? { status: 'PASS', value: s.actorBallDist_m, note: 'carrier within press radius' }
        : { status: 'FAIL', value: s.actorBallDist_m, note: `carrier ${s.actorBallDist_m} m away — beyond ${PRESS_EPISODE_RADIUS_M} m press radius` }),
  cond('support_nearby', 'support nearby (coordinated)',
    'nearest teammate distance at episode start', `<= ${SUPPORT_RADIUS_M} m`, 'file 34 coordinated: another presser within 5 m at episode start',
    'context', ['actor_present'],
    (s) => s.nearestTeammate === null
      ? { status: 'BLANK', value: null, note: 'no teammate row' }
      : s.nearestTeammate.dist_m <= SUPPORT_RADIUS_M
        ? { status: 'PASS', value: s.nearestTeammate, note: 'teammate within 5 m — coordinated shape' }
        : { status: 'FAIL', value: s.nearestTeammate, note: 'no teammate within 5 m — solo shape' }),
  cond('rest_defence_cover', 'rest defence cover behind the ball',
    'teammates behind the ball (attackX below ball attackX)', `>= ${REST_DEFENCE_MIN}`, 'PROVISIONAL: file 55 rest defence concept, count threshold set by this catalog',
    'context', ['ball_known'],
    (s) => {
      if (!s.actor || s.attackDir === null || !s.ballKnown) return { status: 'BLANK', value: null, note: 'ball or attack direction unknown' };
      const ballAX = s.attackDir * s.ball.x + 55;
      const behind = (s.frame.players || []).filter((p) => p.team === s.actor.team && p.id !== s.actor.id && (s.attackDir * p.x + 55) < ballAX).length;
      return behind >= REST_DEFENCE_MIN
        ? { status: 'PASS', value: behind, note: `${behind} teammates behind the ball` }
        : { status: 'FAIL', value: behind, note: `only ${behind} teammates behind the ball — press leaves no cover` };
    }),
];

// ---- Goalkeeper ----
const gkConditions = [
  cBallKnown, cActorPresent,
  cond('is_goalkeeper', 'actor is the goalkeeper',
    'actor id suffix / role field', 'id ends GK or role = goalkeeper', 'timeline id convention (sample: MU_GK); GSR role is NOT carried into the demo format',
    'required', ['actor_present'],
    (s) => {
      if (!s.actor) return { status: 'BLANK', value: null, note: 'actor missing' };
      return /GK$/i.test(s.actor.id)
        ? { status: 'PASS', value: s.actor.id, note: 'GK-suffixed id' }
        : { status: 'BLANK', value: null, note: `no GK marker for ${s.actor.id} in timeline format — GSR role not carried over, cannot confirm GK status` };
    }),
  cond('ball_in_box', 'ball in the box',
    'ball inside opponent box for the GK team', 'isInBox (16.5 m deep, 40.32 m wide, Laws standard)', 'Laws box dimensions via analysis common.js',
    'context', ['ball_known'],
    (s) => s.ballInBox === null
      ? { status: 'BLANK', value: null, note: 'ball or attack direction unknown' }
      : s.ballInBox
        ? { status: 'PASS', value: true, note: 'ball in the box' }
        : { status: 'FAIL', value: false, note: 'ball outside the box' }),
];

// ---- Cross (own catalog: a cross is NOT a pass class) ----
const crossConditions = [
  cBallKnown, cActorPresent, hasBallCond(),
  cond('crossing_position', 'in a crossing position',
    'zone + width', `final third and |z| >= ${WIDE_ORIGIN_M} m`, 'PROVISIONAL wide origin (analysis README)',
    'context', ['actor_present'],
    (s) => {
      if (!s.actor) return { status: 'BLANK', value: null, note: 'actor missing' };
      const ok = s.zone === 'final' && Math.abs(s.actor.z) >= WIDE_ORIGIN_M;
      return ok
        ? { status: 'PASS', value: { zone: s.zone, z: s.actor.z }, note: 'final third and wide' }
        : { status: 'FAIL', value: { zone: s.zone, z: s.actor.z }, note: 'not a crossing position' };
    }),
  cond('teammates_in_box', 'teammates in the box',
    'count of teammates inside the opponent box', `>= ${BOX_TEAMMATE_MIN}`, 'cross needs a target (chain catalog)',
    'context', ['ball_known'],
    (s) => {
      if (!s.actor || s.attackDir === null) return { status: 'BLANK', value: null, note: 'actor or attack direction unknown' };
      const n = (s.frame.players || []).filter((p) => p.team === s.actor.team && p.id !== s.actor.id && isInBox(p.x, p.z, s.attackDir)).length;
      return n >= BOX_TEAMMATE_MIN
        ? { status: 'PASS', value: n, note: `${n} teammate(s) in the box` }
        : { status: 'FAIL', value: n, note: 'no teammate in the box — cross has no target' };
    }),
];

// Catalog: normalized action -> { catalog, note }. Raw BAS/sim labels
// are normalized by normAction before lookup.
export const ACTION_CATALOGS = {
  pass: { conditions: passConditions, note: 'file 61 pass family' },
  'high pass': { conditions: passConditions, note: 'mapped to pass catalog (a pass variant)' },
  cross: { conditions: crossConditions, note: 'own catalog — a cross is NOT a pass class (file 61 classifies passes; cross has its own expectation)' },
  dribble: { conditions: dribbleConditions, note: 'carry family' },
  drive: { conditions: dribbleConditions, note: 'mapped to dribble catalog (BAS Drive = carry); flags stay BLANK for drive (flags module skips it) — gate and flag are not conflated' },
  shot: { conditions: shotConditions, note: 'file 54 shot family; quality itself is BLANK (no xG/xGoT)' },
  tackle: { conditions: tackleConditions, note: 'file 34 effective definition' },
  'player successful tackle': { conditions: tackleConditions, note: 'mapped to tackle catalog (tackle-family, PROVISIONAL mapping)' },
  'ball player block': { conditions: tackleConditions, note: 'mapped to tackle catalog (tackle-family, PROVISIONAL mapping)' },
  header: { conditions: headerConditions, note: 'horizontal reach gate only; aerial component always BLANK (no ball height data)' },
  receive: { conditions: receiveConditions, note: 'receive/control family' },
  control: { conditions: receiveConditions, note: 'mapped to receive catalog' },
  press: { conditions: pressConditions, note: 'file 34 press family' },
  goalkeeper: { conditions: gkConditions, note: 'GK family; is_goalkeeper is BLANK without a GK marker in the format' },
};

// Reasons for the ungated actions (the set lives in common.js).
const UNGATED_REASONS = {
  out: 'out is an outcome (ball left the pitch), not a decision to gate',
  goal: 'goal is an outcome, not a decision to gate',
  'free kick': 'free kick is a restart after a foul/whistle, not a gated open-play decision',
  'throw in': 'throw-in is a restart, not a gated open-play decision',
};

// Topological evaluation of one action's condition DAG. Throws only
// on a catalog cycle (a catalog bug, never a data condition) — the
// test suite asserts the catalogs are acyclic.
export function evaluateConditions(actionRaw, snapshot, ctx = {}) {
  const action = normAction(actionRaw);
  const verdictScope = 'ball/position gates only — energy, body orientation, ball height, xG are NOT in scope (see DEFINITIONS.md CHUA_XONG)';
  // Phase is the FIRST input: it frames the reading, but it does NOT
  // change any gate. Physics and legality are phase-independent — a
  // tackle reach is a tackle reach in build-up and in the final
  // third. Phase changes interpretation (thought) and evaluation
  // (predictions), never the gates themselves. This is a stated
  // principle, not an oversight.
  const lens = phaseLens(snapshot.phase);
  const phaseNote = lens
    ? `phase ${snapshot.phase} frames the reading (risk ${lens.risk_acceptance}); gates unchanged by phase`
    : 'phase unknown — no lens applies; gates unchanged';
  const phaseFields = { phase: snapshot.phase || null, phase_source: snapshot.phase_source || null, phase_note: phaseNote };
  if (UNGATED_ACTIONS.has(action)) {
    return { action, mapped_catalog: null, verdict: 'UNKNOWN', verdict_scope: verdictScope, reason: UNGATED_REASONS[action], conditions: [], blocking: [], ...phaseFields };
  }
  const entry = ACTION_CATALOGS[action];
  if (!entry) {
    return { action, mapped_catalog: null, verdict: 'UNKNOWN', verdict_scope: verdictScope, reason: `no gate catalog for action '${actionRaw}'`, conditions: [], blocking: [], ...phaseFields };
  }
  const byId = new Map(entry.conditions.map((c) => [c.id, c]));
  const results = new Map();
  const visiting = new Set();
  function evalOne(c) {
    if (results.has(c.id)) return results.get(c.id);
    if (visiting.has(c.id)) throw new Error(`condition cycle at ${c.id} in catalog '${action}'`);
    visiting.add(c.id);
    // Dependencies first: a FAIL or BLANK dependency makes this
    // condition BLANK (not FAIL) with the dependency named.
    for (const depId of c.dependsOn) {
      const dep = byId.get(depId);
      if (!dep) continue;
      const depRes = evalOne(dep);
      if (depRes.status !== 'PASS') {
        const res = { id: c.id, name: c.name, measures: c.measures, threshold: c.threshold, source: c.source, role: c.role, status: 'BLANK', value: null, note: `depends on ${depId} (${depRes.status}) — cannot be checked` };
        results.set(c.id, res);
        visiting.delete(c.id);
        return res;
      }
    }
    visiting.delete(c.id);
    let r;
    try {
      r = c.evaluate(snapshot, ctx);
    } catch (e) {
      r = { status: 'BLANK', value: null, note: `evaluation error (treated as BLANK, never guessed): ${e.message}` };
    }
    const res = { id: c.id, name: c.name, measures: c.measures, threshold: c.threshold, source: c.source, role: c.role, status: r.status, value: r.value ?? null, note: r.note || '' };
    results.set(c.id, res);
    return res;
  }
  for (const c of entry.conditions) evalOne(c);
  const conditions = entry.conditions.map((c) => results.get(c.id));
  const required = conditions.filter((c) => c.role === 'required');
  const failedRequired = required.filter((c) => c.status === 'FAIL');
  const blankRequired = required.filter((c) => c.status === 'BLANK');
  let verdict;
  let reason;
  let blocking = [];
  if (failedRequired.length > 0) {
    verdict = 'BLOCKED';
    reason = `blocked by ${failedRequired.length} required condition(s)`;
    blocking = failedRequired.map((c) => ({ condition: c.id, name: c.name, measured: c.value, threshold: c.threshold, note: c.note }));
  } else if (blankRequired.length > 0) {
    verdict = 'UNKNOWN';
    reason = `${blankRequired.length} required condition(s) cannot be checked (BLANK) — action cannot be judged`;
  } else {
    verdict = 'GO';
    reason = 'all required conditions pass (context conditions do not gate)';
  }
  return { action, mapped_catalog: entry.note, verdict, verdict_scope: verdictScope, reason, conditions, blocking, ...phaseFields };
}

// Convenience: evaluate at an event's own time.
export function evaluateAtEvent(timeline, event, ctx = {}) {
  const snap = buildSnapshot(timeline, event.t, event.player);
  return { snapshot: snap, evaluation: evaluateConditions(event.action, snap, ctx) };
}
