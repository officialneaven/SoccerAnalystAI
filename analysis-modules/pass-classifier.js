// pass-classifier.js — exactly ONE class per pass, per file 61.
// Priority (file 61): 0 TRANSITION > 1 ESCAPE > 2 FINAL-THIRD >
// 3 BUILD-UP > 4 PROGRESSION > 5 CIRCULATION.
// pressEscape is a FLAG, never a class (file 61 correction of file 50).
//
// Inputs per pass event (demo timeline format):
//   - segment = [event.t, next event t] (or timeline end). Start ball =
//     ball at event frame, end ball = ball at segment-end frame.
//   - zone / ownHalf from start-ball attackX (file 61 zone edges).
//   - underPressure = nearest opponent <= 3 m from the passer at the
//     event frame (file 61 / file 50 standard, NOT the sim's 10 m
//     breaksPress signal).
//   - advancing = end attackX - start attackX >= 10 m (file 50).
//   - lineBroken = DERIVED geometric proxy (PROVISIONAL): the ball's
//     end attack coordinate passes the centroid of the nearest
//     opponent line-cluster ahead of the start ball. File 54's
//     lineBroken is a sim event tag with no geometric definition, so
//     this adaptation is labeled PROVISIONAL wherever it appears.
//   - success = min ball-to-teammate distance over the segment
//     (passer excluded) <= 3.0 m control reach (PROVISIONAL).
//     Failed passes still carry their context class (file 61:
//     attempts include failures).
//   - transition window: the timeline format carries no possession-
//     regain info, so priority 0 can NEVER fire here. It is recorded
//     as unavailable, never guessed (file 62 test 7).
//   - FINAL-THIRD subtype: cross (wide origin into box) / into-box /
//     general. keypass is NOT determinable from timeline data (it
//     needs the receiver's next action to be a shot) and is never
//     claimed.
// Missing inputs -> class BLANK with the reason, never a guess.

import {
  attackDir,
  attackX,
  zoneOf,
  isInBox,
  frameAt,
  playersOf,
  nearestOpponent,
  deriveLineBroken,
  segmentMinTeammateDist,
  normAction,
  CONTROL_REACH_M,
  PRESSURE_RADIUS_M,
  PROGRESSIVE_M,
} from './common.js';

const WIDE_ORIGIN_Z = 22; // PROVISIONAL: clearly outside box width (20.16).

export function classifyPasses(timeline) {
  const frames = timeline.frames || [];
  const meta = timeline.meta || {};
  const events = (timeline.events || [])
    .map((e, i) => ({ ...e, _index: i }))
    .filter((e) => normAction(e.action) === 'pass')
    .sort((a, b) => a.t - b.t);
  const allEvents = [...(timeline.events || [])].sort((a, b) => a.t - b.t);
  const lastT = frames.length ? frames[frames.length - 1].t : null;

  const passes = events.map((ev) => {
    const nextEv = allEvents.find((e) => e.t > ev.t);
    const segEndT = nextEv ? nextEv.t : lastT;
    return classifyOnePass(timeline, ev, segEndT);
  });

  const classes = ['transition', 'escape', 'final-third', 'build-up', 'progression', 'circulation', 'BLANK'];
  const perClass = {};
  for (const c of classes) {
    const rows = passes.filter((p) => p.class === c);
    const attempts = rows.length;
    const successes = rows.filter((p) => p.success === true).length;
    const known = rows.filter((p) => p.success === true || p.success === false).length;
    perClass[c] = {
      attempts,
      successes,
      success_rate: known > 0 ? round3(successes / known) : null,
      success_rate_note: known < attempts ? `${attempts - known} pass(es) with unknown success excluded from the denominator` : null,
    };
  }
  const total = passes.length;
  const effSucc =
    (perClass['build-up'].successes || 0) +
    (perClass.progression.successes || 0) +
    (perClass['final-third'].successes || 0) +
    (perClass.transition.successes || 0);
  const sterileSucc =
    (perClass.circulation.successes || 0) + (perClass.escape.successes || 0);
  const summary = {
    total_passes: total,
    per_class: perClass,
    effective_share: total > 0 ? round3(effSucc / total) : null,
    sterile_share: total > 0 ? round3(sterileSucc / total) : null,
    // File 61: per90 needs matches/minutes, which a timeline segment
    // does not carry -> BLANK, never estimated.
    per90: null,
    per90_note: 'BLANK: timeline segment carries no matches/minutes, so per90 cannot be computed (file 61)',
    transition_window_available: false,
    transition_note: 'priority-0 TRANSITION never fires for timeline data: no possession-regain info in the format',
  };
  return { module: 'pass-classifier', passes, summary };
}

function classifyOnePass(timeline, ev, segEndT) {
  const frames = timeline.frames || [];
  const meta = timeline.meta || {};
  const startFrame = frameAt(frames, ev.t);
  const endFrame = frameAt(frames, segEndT);
  const base = {
    event_t: ev.t,
    passer: ev.player,
    class: null,
    subtype: null,
    flags: { press_escape: null },
    inputs: {},
    success: null,
    blank_reason: null,
    notes: [],
  };
  if (!startFrame || !endFrame) {
    base.class = 'BLANK';
    base.blank_reason = 'no frame at event time or segment end';
    return base;
  }
  const passer = playersOf(startFrame).find((p) => p.id === ev.player);
  if (!passer) {
    base.class = 'BLANK';
    base.blank_reason = `passer ${ev.player} not present in the frame at t=${ev.t}`;
    return base;
  }
  const dir = attackDir(passer.team, meta);
  if (dir === null) {
    base.class = 'BLANK';
    base.blank_reason = `attack direction unknown for team ${passer.team}`;
    return base;
  }
  const startBall = startFrame.ball;
  const endBall = endFrame.ball;
  if (!startBall || !endBall) {
    base.class = 'BLANK';
    base.blank_reason = 'ball position missing at segment start or end (ball = null); zone/advancing cannot be measured, never guessed';
    return base;
  }
  const startAX = attackX(startBall.x, dir);
  const endAX = attackX(endBall.x, dir);
  const zone = zoneOf(startAX);
  const ownHalf = startAX < 55;
  const advancing = endAX - startAX >= PROGRESSIVE_M;
  const opp = nearestOpponent(startFrame, passer);
  const underPressure = opp ? opp.dist_m <= PRESSURE_RADIUS_M : null;
  if (underPressure === null) {
    base.class = 'BLANK';
    base.blank_reason = 'no opponent in the frame, so pressure cannot be judged';
    return base;
  }
  const intoBox = isInBox(endBall.x, endBall.z, dir);
  const lineBroken = deriveLineBroken(startFrame, passer.team, dir, startBall, endBall);

  base.inputs = {
    zone,
    own_half: ownHalf,
    start_attack_x: round2(startAX),
    end_attack_x: round2(endAX),
    progress_m: round2(endAX - startAX),
    advancing,
    under_pressure: underPressure,
    nearest_opponent_m: round2(opp.dist_m),
    line_broken_derived: lineBroken,
    line_broken_note: 'PROVISIONAL geometric derivation, not a sim lineBroken tag (file 54 has no geometric definition)',
    into_box: intoBox,
    transition_window_available: false,
  };
  base.flags.press_escape = underPressure && advancing;

  // Priority ladder, file 61. Transition (0) is unreachable here.
  if (underPressure && ownHalf && !advancing) {
    base.class = 'escape';
  } else if (zone === 'final') {
    base.class = 'final-third';
    if (intoBox && Math.abs(startBall.z) >= WIDE_ORIGIN_Z) base.subtype = 'cross';
    else if (intoBox) base.subtype = 'into-box';
    else base.subtype = 'general';
    base.notes.push('keypass subtype not determinable from timeline data; never claimed');
  } else if (advancing && zone === 'own') {
    base.class = 'build-up';
  } else if (advancing) {
    base.class = 'progression';
  } else {
    base.class = 'circulation';
  }
  if (underPressure === false && base.class === 'circulation') {
    base.notes.push('pressure known (not pressed); circulation is the residual class, not an escape');
  }

  // Success: ball reaches a teammate (passer excluded) within control
  // reach at any point of the segment. Failed passes keep their class.
  // Shared helper (common.js) so action-flags measures the same thing
  // the same way instead of reimplementing it.
  const minTeammateDist = segmentMinTeammateDist(frames, ev.t, segEndT, passer.team, passer.id);
  if (minTeammateDist === null) {
    base.success = null;
    base.notes.push('success unknown: no frame in the segment has a ball position');
  } else {
    base.success = minTeammateDist <= CONTROL_REACH_M;
    base.inputs.min_teammate_dist_m = round2(minTeammateDist);
  }
  return base;
}

function round2(v) {
  return v === null || v === undefined ? null : Math.round(v * 100) / 100;
}
function round3(v) {
  return v === null || v === undefined ? null : Math.round(v * 1000) / 1000;
}
