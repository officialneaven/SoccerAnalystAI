// chain-of-thought.js — CHAIN OF THOUGHT (the brain layer's first link).
//
// What this module does: given a situation snapshot, it reconstructs
// the deciding player's reasoning as four steps:
//   PERCEIVE -> INTERPRET -> EVALUATE -> DECIDE.
// What it does NOT do: measure thought. Thought is NOT observable
// from tracking data. Every trace produced here carries
// epistemic = 'INFERRED' at the top level, and every step carries its
// own epistemic tag. Steps built from measured positions are tagged
// MEASURED (the reading) or DERIVED (a quantity computed from measured
// positions by a stated rule); steps that interpret or choose are
// tagged INFERRED. Nothing in this module ever claims a thought was
// observed.
//
// Engine-style input: the module also accepts a decision record
// ({action, player, t, source}) or a timeline event as the recorded
// choice. The output SHAPE is identical either way. The only thing a
// record changes is decide.choice_source: 'RECORDED' (the action
// taken is on record) instead of 'INFERRED' (the module's own pick).
// A record NEVER upgrades the rationale: why/rejected stay INFERRED,
// because a record says WHAT was chosen, not WHY it was thought.
//
// Definitions (full catalog in DEFINITIONS.md; the tightened versions
// used here):
//   PERCEIVE = list what is observable in the snapshot (ball, bodies,
//     phase, zone, pressure). No judgment, no options yet.
//   INTERPRET = one situation label derived from PERCEIVE by stated
//     rules (carrier/defender/GK/off-ball + pressure + zone + phase).
//   EVALUATE = each plausible option with the expectation it would be
//     judged against (file 54: flag = outcome >= expectation), a risk,
//     a reward, and a viability verdict (viable/risky/blocked/unknown).
//   DECIDE = the chosen action + WHY + rejected alternatives with
//     reasons. WHY is always a reconstruction (INFERRED).

import {
  buildSnapshot,
  snapshotForEvent,
  round2,
  dist2D,
  normAction,
  UNGATED_ACTIONS,
  CONTROL_REACH_M,
  PRESSURE_RADIUS_M,
} from './common.js';
import { phaseLens } from './phase-of-play.js';

// Wide origin for a crossing position. PROVISIONAL, from the
// analysis-modules README (wide origin 22 m): a cross is a final-third
// action from |z| >= 22 m. A cross attempt from anywhere else is not
// "blocked" as a physical act — it is flagged as not-in-crossing-
// position in the evaluation, so the viability verdict stays honest
// about what the number means.
export const WIDE_ORIGIN_M = 22.0;
// Reasonable shot range for the EVALUATE step only. PROVISIONAL:
// file 50's >= 25 m threshold classifies a shot as LONG, it does not
// say a shot beyond some distance is impossible. 30 m here means
// "a shot from here is a reasonable option to weigh", nothing more.
// A shot beyond 30 m is evaluated as 'blocked' AS AN OPTION (not
// worth weighing), never as physically impossible.
export const SHOT_OPTION_RANGE_M = 30.0;
// Space that makes a dribble worth weighing. PROVISIONAL: the same
// 3 m pressure radius (file 61/50) — a dribble into a defender closer
// than 3 m is a duel, not open space.
export const DRIBBLE_SPACE_M = PRESSURE_RADIUS_M;

function blankPerceive(item, note) {
  return { item, value: null, epistemic: 'BLANK', note };
}

// PERCEIVE — observable facts only. Positions are MEASURED readings;
// distances/zone/carrier are DERIVED from them by stated rules;
// energy and body orientation are BLANK (no such data in any
// timeline format we consume — see DEFINITIONS.md).
export function perceive(snapshot) {
  const out = [];
  if (!snapshot.actorPresent) {
    out.push(blankPerceive('actor_present', `actor ${snapshot.actorId} has no row in the frame at t=${snapshot.t}`));
    return out;
  }
  out.push({ item: 'actor_position', value: { x: snapshot.actor.x, z: snapshot.actor.z }, epistemic: 'MEASURED', note: 'frame row, verbatim' });
  out.push({ item: 'phase', value: snapshot.phase, epistemic: snapshot.phase ? 'MEASURED' : 'BLANK', note: snapshot.phase ? 'frame.phase label (BAS-derived segment label, not engine phase detection)' : 'frame carries no phase' });
  out.push({ item: 'zone', value: snapshot.zone, epistemic: snapshot.zone ? 'DERIVED' : 'BLANK', note: snapshot.zone ? 'file 61 zones on attackX (own < 36.7, mid < 73.3, final)' : 'attack direction unknown, zone cannot be derived' });
  if (snapshot.ballKnown) {
    out.push({ item: 'ball_position', value: snapshot.ball, epistemic: 'MEASURED', note: 'frame ball coordinates' });
    out.push({ item: 'ball_carrier', value: snapshot.carrier, epistemic: 'DERIVED', note: 'nearest body to the ball (shared convention)' });
    out.push({ item: 'actor_ball_distance_m', value: snapshot.actorBallDist_m, epistemic: 'DERIVED', note: `control reach threshold is ${CONTROL_REACH_M} m (PROVISIONAL, engine calibration 2.5 -> 3.0 m)` });
  } else {
    out.push(blankPerceive('ball_position', 'ball = null in this frame (no trusted position) — nothing ball-dependent is perceived'));
    out.push(blankPerceive('ball_carrier', 'ball unknown, carrier cannot be derived'));
    out.push(blankPerceive('actor_ball_distance_m', 'ball unknown'));
  }
  out.push(snapshot.nearestOpponent
    ? { item: 'nearest_opponent', value: snapshot.nearestOpponent, epistemic: 'DERIVED', note: `distance from measured positions; under pressure means <= ${PRESSURE_RADIUS_M} m (file 61/50, NOT the sim's 10 m breaksPress)` }
    : blankPerceive('nearest_opponent', 'no opponent row in the frame'));
  out.push(snapshot.nearestTeammate
    ? { item: 'nearest_teammate', value: snapshot.nearestTeammate, epistemic: 'DERIVED', note: 'distance from measured positions' }
    : blankPerceive('nearest_teammate', 'no teammate row in the frame'));
  out.push({ item: 'under_pressure', value: snapshot.underPressure, epistemic: snapshot.underPressure === null ? 'BLANK' : 'DERIVED', note: `nearest opponent <= ${PRESSURE_RADIUS_M} m` });
  out.push(blankPerceive('energy', 'no energy data in any timeline format — fatigue gates are NOT evaluable here (see DEFINITIONS.md CHUA_XONG)'));
  out.push(blankPerceive('body_orientation', 'heading_deg is movement direction, not body orientation — a side-on shielding body cannot be read from this data'));
  return out;
}

// INTERPRET — one situation label from PERCEIVE by fixed rules.
// The label is INFERRED: two analysts with the same readings could
// word it differently, but the rules below make it reproducible.
// Priority (tightened, INTERPRET_PRIORITY): carrier > defending
// against carrier > goalkeeper > off-ball. Possession beats role
// label: a GK at header contact is the carrier, not "a goalkeeper".
// Ball unknown short-circuits everything: without a ball position
// there is no carrier, no defender, and no off-ball read — the
// situation is UNKNOWN, never a guessed role. (An earlier draft
// labeled ball-unknown actors "off-ball"; that was wrong and is
// fixed here — off-ball means "ball known and elsewhere".)
export function interpret(snapshot) {
  if (!snapshot.actorPresent) {
    return { situation: 'unknown', basis: ['actor_present'], epistemic: 'INFERRED', note: 'actor absent from the frame' };
  }
  if (!snapshot.ballKnown) {
    return {
      situation: `unknown — ball position missing, carrier status cannot be judged (zone ${snapshot.zone || 'unknown'}, phase ${snapshot.phase || 'unknown'})`,
      basis: ['ball_position', 'zone', 'phase'],
      epistemic: 'INFERRED',
      note: 'ball = null: no carrier/defender/off-ball read is possible; zone and phase are still known from the actor row',
    };
  }
  const zone = snapshot.zone || 'unknown-zone';
  const phase = snapshot.phase || 'unknown-phase';
  if (snapshot.isCarrier) {
    const press = snapshot.underPressure === true ? 'under pressure' : snapshot.underPressure === false ? 'with time' : 'pressure unknown';
    return {
      situation: `carrier ${press} in ${zone} (${phase})`,
      basis: ['actor_ball_distance_m', 'under_pressure', 'zone', 'phase'],
      epistemic: 'INFERRED',
      note: 'carrier = nearest body to ball within control reach',
    };
  }
  if (snapshot.carrierIsOpponent) {
    const d = snapshot.carrier ? snapshot.carrier.dist_m : null;
    return {
      situation: `defending against carrier ${d === null ? '(distance unknown)' : d + ' m away'} in ${zone} (${phase})`,
      basis: ['ball_carrier', 'actor_position', 'zone', 'phase'],
      epistemic: 'INFERRED',
      note: 'defender reading: distance to the ball carrier, not to the ball alone',
    };
  }
  if (snapshot.actor.id && /GK$/i.test(snapshot.actor.id)) {
    return {
      situation: `goalkeeper, ball ${snapshot.ballInBox === true ? 'in box' : snapshot.ballInBox === false ? 'outside box' : 'position unknown'} (${phase})`,
      basis: ['actor_position', 'ball_position', 'phase'],
      epistemic: 'INFERRED',
      note: 'GK reading: box position of the ball, not possession',
    };
  }
  return {
    situation: `off-ball in ${zone} (${phase})`,
    basis: ['actor_position', 'zone', 'phase'],
    epistemic: 'INFERRED',
    note: 'off-ball runs cannot be judged from positions alone (no run target in data)',
  };
}

// EVALUATE — plausible options for the interpreted situation, each
// with the expectation it would be judged against (file 54), a risk,
// a reward, and a viability verdict. Viability meanings (tightened):
//   viable = the option's expectation is measurable and its basic
//     geometry supports it; risky = executable but its expectation
//     is threatened by a measured fact; blocked = the option is not
//     worth weighing AS AN OPTION (out of range / wrong position /
//     no target) — never a claim of physical impossibility;
//   unknown = the expectation cannot be measured from this data.
function evaluateOptions(snapshot, situation) {
  const options = [];
  // Unknown situation (ball missing): no option can be weighed.
  // Returning options here would invent a decision context.
  if (situation.situation.startsWith('unknown')) return options;
  // Phase lens: every option carries how the current phase reads it.
  // The lens frames the rationale; it does NOT override viability
  // tiers (ranking by phase is future work — see DEFINITIONS.md).
  // In set_piece, open-play options are suspended by the lens note.
  const lens = phaseLens(snapshot.phase);
  const phaseNote = lens
    ? `phase ${snapshot.phase} (risk ${lens.risk_acceptance}): ${lens.notes}`
    : 'phase unknown — no lens applies';
  const isCarrier = snapshot.isCarrier === true;
  const press = snapshot.underPressure === true;
  const openMate = snapshot.teammates.length > 0; // openness refined below
  // Teammate openness: a teammate whose nearest opponent is > 3 m.
  // We only have teammate positions, not each teammate's nearest
  // opponent, in the snapshot — so openness is judged from the
  // actor's own nearest opponent plus teammate spread, and marked
  // accordingly. Do NOT claim a per-teammate pressure read we did
  // not compute.
  const mateSpread = snapshot.teammates.length > 0
    ? round2(Math.max(...snapshot.teammates.map((m) => dist2D(snapshot.actor.x, snapshot.actor.z, m.x, m.z))))
    : null;

  if (isCarrier) {
    options.push({
      action: 'pass',
      expectation: `ball within ${CONTROL_REACH_M} m of a teammate (file 54 pass_reaches_teammate)`,
      risk: press ? 'nearest opponent within 3 m — pass lane may be cut' : 'low immediate pressure',
      reward: 'keeps possession and can progress the ball',
      viability: openMate ? (press ? 'risky' : 'viable') : 'unknown',
      viability_note: openMate
        ? (press ? 'teammates exist but the passer is pressed' : 'teammates exist and passer has time')
        : 'no teammate row in the frame — pass target unknown',
      epistemic: 'INFERRED',
    });
    options.push({
      action: 'dribble',
      expectation: `PROVISIONAL (flags module): dribbler keeps ball within ${CONTROL_REACH_M} m and acts next`,
      risk: press ? 'defender already within 3 m — dribble starts as a duel' : 'space to carry into',
      reward: 'advances the ball while keeping the initiative',
      viability: snapshot.nearestOpponent && snapshot.nearestOpponent.dist_m > DRIBBLE_SPACE_M ? 'viable' : (snapshot.nearestOpponent ? 'risky' : 'unknown'),
      viability_note: snapshot.nearestOpponent
        ? `nearest opponent ${snapshot.nearestOpponent.dist_m} m vs ${DRIBBLE_SPACE_M} m space threshold`
        : 'no opponent row — space cannot be judged',
      epistemic: 'INFERRED',
    });
    const inFinal = snapshot.zone === 'final';
    const wide = snapshot.actor ? Math.abs(snapshot.actor.z) >= WIDE_ORIGIN_M : false;
    options.push({
      action: 'cross',
      expectation: 'ball reaches a teammate in the box (file 54 early-cross main flag)',
      risk: 'cross to a crowded box is a turnover risk',
      reward: 'creates a scoring chance from a wide position',
      viability: inFinal && wide ? 'viable' : (inFinal ? 'risky' : 'blocked'),
      viability_note: inFinal && wide
        ? 'final third and wide (|z| >= 22 m) — a crossing position'
        : inFinal ? 'final third but not wide — not a crossing position' : 'not in the final third — not a crossing position',
      epistemic: 'INFERRED',
    });
    // Header as a carrier option: a carrier CAN head the ball (a GK
    // heading a cross is the real-timeline example). Viability is
    // always 'unknown' — ball height is not in the data, so whether
    // the ball is headable cannot be judged. The option EXISTS (so
    // a recorded header matches an evaluated option) but it can
    // never be ranked above a judged option.
    options.push({
      action: 'header',
      expectation: 'PROVISIONAL: ball reaches a teammate or clears danger',
      risk: 'a mistimed header concedes possession in a dangerous area',
      reward: 'clears danger or redirects the ball to a teammate',
      viability: 'unknown',
      viability_note: 'ball height is not recorded — whether the ball is headable cannot be judged from tracking',
      epistemic: 'INFERRED',
    });
    options.push({
      action: 'shot',
      expectation: 'xGoT >= xG (file 54 shot_quality) — NOT measurable from timeline data',
      risk: 'a shot from here surrenders possession if it does not score',
      reward: 'the only action that can score directly',
      // A shot is NEVER 'viable' in thought: its quality expectation
      // (xGoT >= xG) cannot be measured from tracking, so the best
      // verdict inside range is 'risky'. (An earlier draft returned
      // 'viable' for in-range shots outside the final third; that
      // branch was also geometrically unreachable — within 30 m of
      // goal always implies final third — and it contradicted the
      // catalog. Fixed here to match DEFINITIONS.md.)
      viability: snapshot.distToGoal_m === null ? 'unknown' : (snapshot.distToGoal_m <= SHOT_OPTION_RANGE_M ? 'risky' : 'blocked'),
      viability_note: snapshot.distToGoal_m === null
        ? 'goal distance unknown (attack direction unknown)'
        : snapshot.distToGoal_m <= SHOT_OPTION_RANGE_M
          ? `goal ${snapshot.distToGoal_m} m away, within the ${SHOT_OPTION_RANGE_M} m option range — but quality is unmeasurable (no xG/xGoT), so never better than risky`
          : `goal ${snapshot.distToGoal_m} m away, beyond the ${SHOT_OPTION_RANGE_M} m option range — not worth weighing as an option`,
      epistemic: 'INFERRED',
    });
    void mateSpread;
  } else if (situation.situation.startsWith('defending')) {
    const carrierDist = snapshot.carrier ? snapshot.carrier.dist_m : null;
    options.push({
      action: 'press',
      expectation: 'presser himself wins the ball (file 34 effective definition)',
      risk: 'pressing alone past the ball leaves space behind',
      reward: 'forces an error or wins the ball high',
      viability: carrierDist === null ? 'unknown' : (carrierDist <= 5.0 ? 'viable' : 'risky'),
      viability_note: carrierDist === null ? 'carrier distance unknown' : `carrier ${carrierDist} m away vs 5 m episode radius (file 34, as used by the analysis modules)`,
      epistemic: 'INFERRED',
    });
    options.push({
      action: 'contain',
      expectation: 'PROVISIONAL: carrier does not advance past the defender within the next 2 s (no flags-module definition — stated here, not borrowed)',
      risk: 'gives the carrier time to pick a pass',
      reward: 'holds shape and avoids being beaten',
      viability: 'viable',
      viability_note: 'containment is always executable as an option; its expectation is PROVISIONAL and unmeasured',
      epistemic: 'INFERRED',
    });
    options.push({
      action: 'tackle',
      expectation: 'tackler himself becomes the carrier within 1.0 s (file 34 effective definition)',
      risk: 'a missed tackle removes the defender from the play for 1-3 beats',
      reward: 'wins the ball outright',
      viability: carrierDist === null ? 'unknown' : (carrierDist <= 2.0 ? 'viable' : 'blocked'),
      viability_note: carrierDist === null ? 'carrier distance unknown' : `carrier ${carrierDist} m away vs 2.0 m tackle-reach gate (PROVISIONAL, chain-of-conditions)`,
      epistemic: 'INFERRED',
    });
  } else if (situation.situation.startsWith('goalkeeper')) {
    options.push({
      action: 'goalkeeper_hold',
      expectation: 'PROVISIONAL: GK stays set and claims or parries the next ball into the box',
      risk: 'staying leaves a cross unclaimed',
      reward: 'keeps the goal covered',
      viability: 'viable',
      viability_note: 'holding position is always executable as an option',
      epistemic: 'INFERRED',
    });
    options.push({
      action: 'goalkeeper_come_out',
      expectation: 'PROVISIONAL: GK reaches the ball before any attacker',
      risk: 'beaten GK leaves an open goal',
      reward: 'claims a cross or through ball early',
      viability: snapshot.ballInBox === true ? 'risky' : 'blocked',
      viability_note: snapshot.ballInBox === true ? 'ball in the box — coming out is weighable but risky' : 'ball outside the box or unknown — not a coming-out situation',
      epistemic: 'INFERRED',
    });
    // GK header option (same aerial-unknown honesty as the carrier header).
    options.push({
      action: 'header',
      expectation: 'PROVISIONAL: ball reaches a teammate or clears danger',
      risk: 'a mistimed header concedes possession in a dangerous area',
      reward: 'clears danger or claims a cross',
      viability: 'unknown',
      viability_note: 'ball height is not recorded — whether the ball is headable cannot be judged from tracking',
      epistemic: 'INFERRED',
    });
  } else {
    options.push({
      action: 'run_into_space',
      expectation: 'PROVISIONAL: the run creates a passing lane — no lane measurement in timeline data',
      risk: 'a run without a lane only stretches shape',
      reward: 'opens a lane or drags a defender',
      viability: 'unknown',
      viability_note: 'off-ball runs have no target in the data, so no viability verdict is measurable',
      epistemic: 'INFERRED',
    });
    options.push({
      action: 'hold_shape',
      expectation: 'PROVISIONAL: team shape (file 55) is maintained for the phase',
      risk: 'holding shape concedes initiative',
      reward: 'keeps rest defence and compactness',
      viability: 'viable',
      viability_note: 'holding shape is always executable as an option',
      epistemic: 'INFERRED',
    });
  }
  for (const o of options) o.phase_note = phaseNote;
  return options;
}

// DECIDE — the chosen action + WHY + rejected alternatives.
// choice_source: 'RECORDED' when the action comes from a timeline
// event or an engine decision record; 'INFERRED' when it is this
// module's own top pick. WHY and rejected reasons are INFERRED in
// both cases (a record says WHAT, never WHY).
export function buildThought(snapshot, opts = {}) {
  const recorded = opts.event || opts.decisionRecord || null;
  const recordedAction = recorded ? normAction(recorded.action) : null;
  const perceived = perceive(snapshot);
  const situation = interpret(snapshot);
  const evaluated = evaluateOptions(snapshot, situation);

  let choice = null;
  let choiceSource = 'INFERRED';
  let why = null;
  const lens = phaseLens(snapshot.phase);
  const phaseClause = lens
    ? ` | phase ${snapshot.phase}: risk acceptance ${lens.risk_acceptance} — ${lens.notes}`
    : ' | phase unknown — no phase lens applies';
  // Family mapping for matching a recorded action to an evaluated
  // option: BAS labels differ from option labels (drive = dribble
  // family, high pass = pass family). The CHOICE stays the recorded
  // raw action; only the rationale lookup uses the family. Without
  // this, a recorded drive never matches the dribble option and its
  // rationale reads as unreconstructable when it is reconstructable.
  const FAMILY_MATCH = { drive: 'dribble', 'high pass': 'pass', 'player successful tackle': 'tackle', 'ball player block': 'tackle', control: 'receive' };
  if (recordedAction) {
    choice = recordedAction;
    choiceSource = 'RECORDED';
    const matchKey = FAMILY_MATCH[recordedAction] || recordedAction;
    const match = evaluated.find((o) => o.action === matchKey);
    why = match
      ? `recorded choice; reconstructed rationale: ${match.reward} (viability at the time: ${match.viability}${matchKey !== recordedAction ? `, matched via ${recordedAction} = ${matchKey} family` : ''})${phaseClause}`
      : `recorded choice; no evaluated option matches it — rationale cannot be reconstructed from this snapshot${phaseClause}`;
  } else {
    const pick = evaluated.find((o) => o.viability === 'viable') || evaluated.find((o) => o.viability === 'risky') || null;
    choice = pick ? pick.action : null;
    why = pick
      ? `module's own pick: first ${pick.viability} option — ${pick.reward} (INFERRED, not a measured decision)${phaseClause}`
      : `no option is viable, risky, or known — no choice is reconstructed${phaseClause}`;
  }
  const rejected = evaluated
    .filter((o) => o.action !== choice)
    .map((o) => ({ action: o.action, reason: `${o.viability}: ${o.viability_note}`, epistemic: 'INFERRED' }));

  return {
    module: 'chain-of-thought',
    actor: snapshot.actorId,
    team: snapshot.actor ? snapshot.actor.team : null,
    t: snapshot.t,
    phase: snapshot.phase,
    phase_source: snapshot.phase_source || null,
    phase_detected: snapshot.phase_detected || null,
    // Applicability: outcome/restart events carry a situation trace
    // only — there is no decision to reconstruct for them.
    applicability: recordedAction && UNGATED_ACTIONS.has(recordedAction) ? 'outcome-or-restart' : 'decision',
    // The whole trace is a reconstruction. This tag is unconditional.
    epistemic: 'INFERRED',
    epistemic_note: 'thought is not observable from tracking data; this trace is reconstructed from measured positions by stated rules',
    perceive: perceived,
    interpret: situation,
    evaluate: evaluated,
    decide: {
      choice,
      choice_source: choiceSource,
      why,
      rejected,
      epistemic: 'INFERRED',
      epistemic_note: choiceSource === 'RECORDED'
        ? 'the ACTION is on record; the WHY is still a reconstruction'
        : 'both the choice and the why are reconstructions',
    },
  };
}

// One thought per timeline event, with the event as the recorded
// choice. Events without an actor row still get a trace (perceive
// carries the BLANK), so no event is silently dropped.
export function buildThoughtsForTimeline(timeline) {
  const events = [...(timeline.events || [])].sort((a, b) => a.t - b.t);
  return events.map((ev) => buildThought(snapshotForEvent(timeline, ev), { event: ev }));
}
