// action-flags.js — success/failed flags WITH their expectations.
// File 54 law: flag = outcome >= expectation. A bare flag (success
// with no stated expectation) is forbidden and is never emitted here:
// every record carries expectation + measured outcome + flag.
// A record whose expectation cannot be measured from timeline data
// is BLANK, never failed and never guessed (file 62 test 7).
//
// Flagged actions (expectations stated, all measurable from frames):
//   - pass_reaches_teammate (main pass flag): expectation = the ball
//     comes within 3.0 m control reach (PROVISIONAL) of a teammate
//     (passer excluded) during the pass segment [t, next event t].
//   - line_broken (component flag, kept beside the main flag per
//     file 54): expectation = the ball's end attack coordinate passes
//     the nearest opponent line-cluster centroid ahead of the start
//     ball (PROVISIONAL geometric derivation, shared helper).
//   - line_break_pass (file 54's defined action): expectation =
//     lineBroken AND keypass. Keypass needs the receiver's next action
//     to be a shot, which timeline data cannot show, so this record
//     is emitted ONLY for passes that actually broke a line, and its
//     main flag is always BLANK (keypass unknown) with both components
//     shown. A pass that broke no line is not a lineBreakPass attempt
//     and gets no such record.
//   - dribble_keeps_ball_then_acts (PROVISIONAL expectation, stated):
//     the dribbler keeps the ball within 3.0 m at some frame AND is
//     the actor of the next event. Both parts are shown.
//   - tackle_wins_ball (file 34 effective definition): the tackler
//     himself becomes the ball carrier within 1.0 s after the tackle.
//   - shot_quality (file 54): expectation = xGoT >= xG. Timeline data
//     carries no xG/xGoT, so shot records are always BLANK with the
//     reason (events without the required fields -> BLANK, file 54).
// Actions with no defined expectation (unknown action labels) get no
// record; they are counted in the summary as skipped, never silently
// dropped and never flagged.
// Ball = null: every ball-dependent outcome is BLANK with the reason.
// This module uses only common.js helpers; it never imports another
// analysis module's output (modules stay independent and composable).

import {
  attackDir,
  attackX,
  frameAt,
  playersOf,
  nearestPlayer,
  deriveLineBroken,
  segmentMinTeammateDist,
  normAction,
  dist2D,
  CONTROL_REACH_M,
} from './common.js';

const TACKLE_WINDOW_S = 1.0;

export function flagActions(timeline) {
  const frames = timeline.frames || [];
  const meta = timeline.meta || {};
  const events = [...(timeline.events || [])].sort((a, b) => a.t - b.t);
  const lastT = frames.length ? frames[frames.length - 1].t : null;
  const records = [];
  const skipped = [];

  for (let i = 0; i < events.length; i++) {
    const ev = events[i];
    const action = normAction(ev.action);
    const nextEv = events[i + 1] || null;
    const segEndT = nextEv ? nextEv.t : lastT;
    if (action === 'pass') {
      records.push(...flagPass(timeline, ev, segEndT));
    } else if (action === 'dribble') {
      records.push(flagDribble(timeline, ev, nextEv, segEndT));
    } else if (action === 'tackle') {
      records.push(flagTackle(timeline, ev));
    } else if (action === 'shot') {
      records.push({
        action: 'shot_quality',
        t: ev.t,
        player: ev.player,
        expectation: 'shot quality meets the model: xGoT >= xG (file 54)',
        outcome: null,
        flag: 'BLANK',
        components: [],
        blank_reason: 'timeline data carries no xG/xGoT, so the expectation cannot be measured (file 54: events without the required fields -> BLANK)',
      });
    } else {
      skipped.push({ t: ev.t, player: ev.player, action: ev.action, reason: 'no expectation defined for this action type' });
    }
  }

  const counted = records.filter((r) => r.flag === 'success' || r.flag === 'failed');
  const summary = {
    records: records.length,
    success: records.filter((r) => r.flag === 'success').length,
    failed: records.filter((r) => r.flag === 'failed').length,
    blank: records.filter((r) => r.flag === 'BLANK').length,
    skipped_action_types: skipped,
    success_rate_note: 'success rate uses success + failed only; BLANK records are excluded from the denominator (their expectation could not be measured)',
  };
  return { module: 'action-flags', records, summary };
}

function flagPass(timeline, ev, segEndT) {
  const frames = timeline.frames || [];
  const meta = timeline.meta || {};
  const startFrame = frameAt(frames, ev.t);
  const endFrame = frameAt(frames, segEndT);
  const records = [];
  const passer = startFrame ? playersOf(startFrame).find((p) => p.id === ev.player) : undefined;

  // Main flag: ball reaches a teammate.
  const minDist = passer
    ? segmentMinTeammateDist(frames, ev.t, segEndT, passer.team, passer.id)
    : null;
  const main = {
    action: 'pass_reaches_teammate',
    t: ev.t,
    player: ev.player,
    expectation: `ball comes within ${CONTROL_REACH_M} m control reach (PROVISIONAL) of a teammate, passer excluded, during [${ev.t}, ${segEndT}]`,
    outcome: minDist === null ? null : { min_teammate_dist_m: round2(minDist) },
    flag: minDist === null ? 'BLANK' : minDist <= CONTROL_REACH_M ? 'success' : 'failed',
    components: [],
    blank_reason: minDist === null
      ? (!passer ? `passer ${ev.player} not present in the frame at t=${ev.t}` : 'no frame in the segment has a ball position')
      : null,
  };
  records.push(main);

  // Component flag: line broken (PROVISIONAL derivation).
  if (passer && startFrame && endFrame && startFrame.ball && endFrame.ball) {
    const dir = attackDir(passer.team, meta);
    if (dir !== null) {
      const lb = deriveLineBroken(startFrame, passer.team, dir, startFrame.ball, endFrame.ball);
      records.push({
        action: 'line_broken_component',
        t: ev.t,
        player: ev.player,
        expectation: 'ball end attack coordinate passes the nearest opponent line-cluster centroid ahead of the start ball (PROVISIONAL geometric derivation)',
        outcome: { line_broken: lb },
        flag: lb === null ? 'BLANK' : lb ? 'success' : 'failed',
        components: [],
        blank_reason: lb === null ? 'no opponent line exists ahead of the start ball' : null,
      });
      // File 54 lineBreakPass: only when a line was actually broken.
      if (lb === true) {
        records.push({
          action: 'line_break_pass',
          t: ev.t,
          player: ev.player,
          expectation: 'lineBroken AND keypass (file 54: both parts required for the main flag)',
          outcome: { line_broken: true, keypass: null },
          flag: 'BLANK',
          components: [
            { name: 'line_broken', value: true },
            { name: 'keypass', value: null, blank_reason: 'keypass needs the receiver\'s next action to be a shot; timeline data cannot show it' },
          ],
          blank_reason: 'keypass component cannot be measured from timeline data, so the main flag stays BLANK (not failed)',
        });
      }
    }
  } else {
    records.push({
      action: 'line_broken_component',
      t: ev.t,
      player: ev.player,
      expectation: 'ball end attack coordinate passes the nearest opponent line-cluster centroid ahead of the start ball (PROVISIONAL geometric derivation)',
      outcome: null,
      flag: 'BLANK',
      components: [],
      blank_reason: 'passer, start frame, end frame, or ball position missing',
    });
  }
  return records;
}

function flagDribble(timeline, ev, nextEv, segEndT) {
  const frames = timeline.frames || [];
  const startFrame = frameAt(frames, ev.t);
  const dribbler = startFrame ? playersOf(startFrame).find((p) => p.id === ev.player) : undefined;
  let minDist = null;
  if (dribbler) {
    let best = Infinity;
    for (const f of frames) {
      if (f.t < ev.t || f.t > segEndT || !f.ball) continue;
      // Dribbler position moves across frames; use the frame's own row.
      const row = playersOf(f).find((p) => p.id === dribbler.id);
      if (row) {
        const dd = dist2D(row.x, row.z, f.ball.x, f.ball.z);
        if (dd < best) best = dd;
      }
    }
    minDist = best === Infinity ? null : best;
  }
  const keptBall = minDist !== null && minDist <= CONTROL_REACH_M;
  const nextActor = nextEv ? nextEv.player : null;
  const actsNext = nextActor === ev.player;
  let flag;
  let blankReason = null;
  if (minDist === null) {
    flag = 'BLANK';
    blankReason = dribbler ? 'no frame in the window has a ball position' : `dribbler ${ev.player} not present in the frame at t=${ev.t}`;
  } else if (!nextEv) {
    flag = 'BLANK';
    blankReason = 'no next event in the timeline, so the acts-next part cannot be judged';
  } else {
    flag = keptBall && actsNext ? 'success' : 'failed';
  }
  return {
    action: 'dribble_keeps_ball_then_acts',
    t: ev.t,
    player: ev.player,
    expectation: `PROVISIONAL (stated): dribbler keeps the ball within ${CONTROL_REACH_M} m at some frame AND is the actor of the next event`,
    outcome: {
      min_dribbler_ball_dist_m: minDist === null ? null : round2(minDist),
      ball_kept: minDist === null ? null : keptBall,
      next_event_t: nextEv ? nextEv.t : null,
      next_actor: nextActor,
      acts_next: nextEv ? actsNext : null,
    },
    flag,
    components: [
      { name: 'ball_kept', value: minDist === null ? null : keptBall },
      { name: 'acts_next', value: nextEv ? actsNext : null },
    ],
    blank_reason: blankReason,
  };
}

function flagTackle(timeline, ev) {
  const frames = timeline.frames || [];
  const startFrame = frameAt(frames, ev.t);
  const tackler = startFrame ? playersOf(startFrame).find((p) => p.id === ev.player) : undefined;
  let outcome = null;
  let flag = 'BLANK';
  let blankReason = null;
  if (!tackler) {
    blankReason = `tackler ${ev.player} not present in the frame at t=${ev.t}`;
  } else {
    const window = frames.filter((f) => f.t >= ev.t && f.t <= ev.t + TACKLE_WINDOW_S && f.ball);
    if (window.length === 0) {
      blankReason = `no frame with a ball position in [${ev.t}, ${ev.t + TACKLE_WINDOW_S}]`;
    } else {
      const carriers = window.map((f) => {
        const hit = nearestPlayer(f, f.ball.x, f.ball.z);
        return hit ? { t: f.t, carrier: hit.player.id, team: hit.player.team, dist_m: round2(hit.dist_m) } : null;
      }).filter(Boolean);
      const won = carriers.some((c) => c.carrier === ev.player);
      outcome = { carriers_in_window: carriers, tackler_became_carrier: won };
      flag = won ? 'success' : 'failed';
    }
  }
  return {
    action: 'tackle_wins_ball',
    t: ev.t,
    player: ev.player,
    expectation: `tackler himself becomes the ball carrier within ${TACKLE_WINDOW_S} s after the tackle (file 34 effective definition)`,
    outcome,
    flag,
    components: [],
    blank_reason: blankReason,
  };
}

function round2(v) {
  return v === null || v === undefined ? null : Math.round(v * 100) / 100;
}
