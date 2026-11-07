// chain-of-actions.js — CHAIN OF ACTIONS (the sequence layer).
//
// Events become nodes; nodes link into chains. Each node carries:
//   action, actor, time, entry conditions (chain-of-conditions,
//   evaluated at that moment), expectation, outcome, flag (file 54).
// Flags are REUSED from analysis-modules/action-flags.js (imported,
// matched by t + player + action family) — this module never
// recomputes a flag, so a flag value has exactly one source.
// Outcomes without a flag record are TRACKING-DERIVED labels
// (retained / lost / unknown from the next carrier), clearly marked
// as such — they are not file-54 flags.
//
// Links: an action's outcome feeds the next action's entry. A chain
// continues ACROSS teams when the ball continues (a GK header that
// falls to an opponent continues the same ball-chain); a possession
// change is a BRANCH, not a break. Each node records both the taken
// branch and the branch that did NOT happen:
//   taken = 'retained-path' (next node same team) or 'opponent-path'
//     (next node opponent team), judged by team continuity, which is
//     factual, not by the flag (a flag can be BLANK while the ball
//     visibly continues).
//   not_taken = the other path, described hypothetically, taken:false.
// A chain ends at: goal, ball out, foul/whistle (free kick), or a
// full reset (kickoff — no kickoff event exists in BAS/timeline
// data, so 'reset' is documented but unobserved). A throw-in STARTS
// the next chain (it follows an out, which already closed the old
// one); it is not itself a terminator.

import { flagActions } from '../analysis-modules/action-flags.js';
import { evaluateConditions } from './chain-of-conditions.js';
import {
  buildSnapshot,
  nearestTeammateToBall,
  round2,
  normAction,
  playersOf,
  dist2D,
  frameAt,
} from './common.js';

// Expectations per normalized action. File 54 definitions are used
// verbatim where they exist; everything else is marked PROVISIONAL
// and states that it is not a flags-module definition.
export const EXPECTATIONS = {
  pass: 'ball within 3.0 m of a teammate (file 54 pass_reaches_teammate)',
  'high pass': 'ball within 3.0 m of a teammate (file 54 pass_reaches_teammate; high-pass variant)',
  cross: 'ball reaches a teammate in the box (file 54 early-cross main flag)',
  dribble: 'PROVISIONAL (flags module): dribbler keeps ball within 3.0 m and acts next',
  drive: 'PROVISIONAL (dribble-family): carrier keeps ball within 3.0 m and acts next — flag stays BLANK (flags module skips drive)',
  shot: 'xGoT >= xG (file 54 shot_quality)',
  tackle: 'tackler himself becomes the carrier within 1.0 s (file 34 effective definition)',
  'player successful tackle': 'tackler himself becomes the carrier within 1.0 s (file 34 effective definition; tackle-family mapping)',
  'ball player block': 'tackler himself becomes the carrier within 1.0 s (file 34 effective definition; tackle-family mapping)',
  header: 'PROVISIONAL: ball reaches a teammate or clears danger — no single flag definition in the flags module; outcome is tracking-derived only',
  receive: 'PROVISIONAL: ball controlled within 3.0 m of the receiver',
  control: 'PROVISIONAL: ball controlled within 3.0 m of the receiver',
  press: 'presser himself wins the ball (file 34 effective definition)',
  goalkeeper: 'PROVISIONAL: GK claims the ball or parries it to safety',
  out: 'outcome — no expectation (not a gated decision)',
  goal: 'outcome — no expectation (not a gated decision)',
  'free kick': 'restart — no expectation (not a gated decision)',
  'throw in': 'restart — no expectation (not a gated decision)',
};

// Which flags-module record is the MAIN flag for an event action.
// Returns null when the flags module defines no record for it.
function mainFlagRecordFor(records, ev) {
  const action = normAction(ev.action);
  const main = {
    pass: 'pass_reaches_teammate',
    dribble: 'dribble_keeps_ball_then_acts',
    tackle: 'tackle_wins_ball',
    shot: 'shot_quality',
  }[action];
  if (!main) return null;
  return records.find((r) => r.action === main && r.t === ev.t && r.player === ev.player) || null;
}

// Receiver identification for pass gates (in priority order):
//  1. next event's actor, if same team and within 3 s (the visible
//     continuation of the play);
//  2. nearest teammate to the ball inside the pass window (ball
//     evidence, not a guess about intent).
// Returns { id, pos, oppDist_m } or null. pos is the receiver's row
// in the EVENT frame (offside is judged at the pass moment, file 69).
// Exported so the pipeline reuses exactly this rule (one rule, one place).
export function identifyReceiver(timeline, ev, nextEv, segEndT) {
  const frames = timeline.frames || [];
  const startFrame = frameAt(frames, ev.t);
  if (!startFrame) return null;
  const actorRow = playersOf(startFrame).find((p) => p.id === ev.player);
  if (!actorRow) return null;
  let receiverId = null;
  if (nextEv && nextEv.player && nextEv.t - ev.t <= 3.0) {
    const nextRow = playersOf(startFrame).find((p) => p.id === nextEv.player);
    if (nextRow && nextRow.team === actorRow.team) receiverId = nextEv.player;
  }
  if (!receiverId) {
    const hit = nearestTeammateToBall(frames, ev.t, segEndT, actorRow.team, ev.player);
    if (hit) receiverId = hit.id;
  }
  if (!receiverId) return null;
  const row = playersOf(startFrame).find((p) => p.id === receiverId);
  if (!row) return null;
  let oppDist = null;
  for (const o of playersOf(startFrame)) {
    if (o.team === row.team) continue;
    const d = dist2D(row.x, row.z, o.x, o.z);
    if (oppDist === null || d < oppDist) oppDist = d;
  }
  return { id: receiverId, pos: { x: row.x, z: row.z }, oppDist_m: oppDist === null ? null : round2(oppDist) };
}

// Tracking-derived outcome when no flag record exists: who has the
// ball when play CONTINUES (tightened rule, NEXT_CARRIER_RULE).
// The carrier is read at the NEXT EVENT's frame — the visible
// continuation of play — not at the first ball-known frame after
// the event. The first-frame rule was wrong: 0.1 s after a header
// the ball is still nearest the header, so a header that falls to
// an opponent read as "retained". Reading at the next event says
// where the ball ENDED UP, which is what an action's outcome means.
// Fallback: if the next event's frame has no ball, use the last
// ball-known frame in (t, segEndT]. If none exists: unknown.
// The label is team continuity (retained/lost); the note carries
// the distance, and when that distance exceeds control reach it
// says so — "nearest body" at 5.86 m is not controlled possession.
function nearestBodyToBall(frame) {
  if (!frame || !frame.ball) return null;
  const hit = playersOf(frame).map((p) => ({ p, d: dist2D(p.x, p.z, frame.ball.x, frame.ball.z) })).sort((a, b) => a.d - b.d)[0];
  return hit ? { id: hit.p.id, team: hit.p.team, dist_m: round2(hit.d), t: frame.t } : null;
}

function trackingOutcome(timeline, ev, nextEv, segEndT) {
  const frames = timeline.frames || [];
  const startFrame = frameAt(frames, ev.t);
  const actorRow = startFrame ? playersOf(startFrame).find((p) => p.id === ev.player) : null;
  let nextCarrier = null;
  let readAt = null;
  if (nextEv) {
    const nextFrame = frameAt(frames, nextEv.t);
    nextCarrier = nearestBodyToBall(nextFrame);
    readAt = nextFrame ? `next event frame t=${nextFrame.t}` : null;
  }
  if (!nextCarrier) {
    const window = frames.filter((f) => f.t > ev.t && f.t <= segEndT && f.ball);
    if (window.length) {
      nextCarrier = nearestBodyToBall(window[window.length - 1]);
      readAt = `last ball-known frame in (${ev.t}, ${segEndT}]`;
    }
  }
  if (!nextCarrier) {
    return { kind: 'tracking', label: 'unknown', note: 'no frame with a ball position after the event — next carrier unknown', next_carrier: null };
  }
  if (!actorRow) {
    return { kind: 'tracking', label: 'unknown', note: 'actor row missing — team continuity cannot be judged', next_carrier: nextCarrier };
  }
  const beyondReach = nextCarrier.dist_m > 3.0
    ? ` (nearest body ${nextCarrier.dist_m} m away — beyond 3.0 m control reach, so "carrier" here means nearest body only, not controlled possession)`
    : '';
  return {
    kind: 'tracking',
    label: nextCarrier.team === actorRow.team ? 'retained' : 'lost',
    note: nextCarrier.team === actorRow.team
      ? `ball nearest ${nextCarrier.id} (same team) at ${readAt}${beyondReach}`
      : `ball nearest ${nextCarrier.id} (opponent team) at ${readAt} — possession changed${beyondReach}`,
    next_carrier: nextCarrier,
  };
}

const TERMINATORS = new Set(['goal', 'out', 'free kick']);

export function buildChains(timeline) {
  const frames = timeline.frames || [];
  const lastT = frames.length ? frames[frames.length - 1].t : null;
  const events = [...(timeline.events || [])].sort((a, b) => a.t - b.t);
  const flags = flagActions(timeline);

  // First pass: nodes with entry conditions, expectation, outcome, flag.
  const nodes = events.map((ev, i) => {
    const nextEv = events[i + 1] || null;
    const segEndT = nextEv ? nextEv.t : lastT;
    const snap = buildSnapshot(timeline, ev.t, ev.player);
    const action = normAction(ev.action);
    // Condition context: receiver for pass-family gates.
    let ctx = {};
    if (action === 'pass' || action === 'high pass') {
      const recv = identifyReceiver(timeline, ev, nextEv, segEndT);
      if (recv) ctx = { receiverId: recv.id, receiverPos: recv.pos, receiverOppDist_m: recv.oppDist_m };
    }
    const entry = evaluateConditions(ev.action, snap, ctx);
    const record = mainFlagRecordFor(flags.records, ev);
    const flag = record ? record.flag : 'BLANK';
    const flagBlankReason = record ? (record.blank_reason || null) : `no flags-module record for action '${action}' from timeline data (flags module defines pass/dribble/tackle/shot only)`;
    const outcome = record
      ? { kind: 'flag-record', record_action: record.action, outcome: record.outcome, components: record.components || [] }
      : trackingOutcome(timeline, ev, nextEv, segEndT);
    return {
      id: `n${i}`,
      action_raw: ev.action,
      action,
      actor: ev.player,
      team: snap.actor ? snap.actor.team : null,
      t: ev.t,
      phase: snap.phase,
      phase_source: snap.phase_source || null,
      phase_detected: snap.phase_detected || null,
      entry_conditions: entry,
      expectation: EXPECTATIONS[action] || `no expectation defined for action '${action}'`,
      outcome,
      flag,
      flag_blank_reason: flagBlankReason,
      link: null, // filled in the second pass
      chain_id: null, // filled in segmentation
    };
  });

  // Second pass: links (taken vs not-taken branch, by team continuity).
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    const next = nodes[i + 1] || null;
    if (!next || TERMINATORS.has(node.action)) {
      node.link = {
        type: 'chain-end',
        next_id: null,
        taken_branch: null,
        not_taken_branch: null,
        note: !next ? 'last event of the timeline' : `terminator '${node.action}' closes the chain`,
      };
    } else {
      const taken = next.team !== null && node.team !== null && next.team === node.team ? 'retained-path' : 'opponent-path';
      node.link = {
        type: 'continues',
        next_id: next.id,
        taken_branch: taken,
        not_taken_branch: taken === 'retained-path'
          ? { path: 'opponent-path', description: 'had the action failed, the opponent chain would start here', taken: false }
          : { path: 'retained-path', description: 'had the action succeeded, the same-team chain would continue here', taken: false },
        note: taken === 'retained-path' ? 'next node same team — ball stayed with the team' : 'next node opponent team — possession changed, same ball-chain continues',
      };
    }
  }

  // Segmentation: a chain ends after a terminator, or at timeline end.
  const chains = [];
  let current = [];
  function closeChain(endReason) {
    if (current.length === 0) return;
    const teams = [];
    for (const n of current) if (!teams.includes(n.team)) teams.push(n.team);
    const branchPoints = [];
    for (let k = 1; k < current.length; k++) {
      if (current[k].team !== null && current[k - 1].team !== null && current[k].team !== current[k - 1].team) branchPoints.push(current[k].id);
    }
    const chain = {
      id: `c${chains.length}`,
      nodes: current.map((n) => n.id),
      start_t: current[0].t,
      end_t: current[current.length - 1].t,
      end_reason: endReason,
      teams,
      branch_points: branchPoints,
      blocked_nodes: current.filter((n) => n.entry_conditions.verdict === 'BLOCKED').map((n) => ({ node: n.id, blocking: n.entry_conditions.blocking })),
      unknown_nodes: current.filter((n) => n.entry_conditions.verdict === 'UNKNOWN').map((n) => n.id),
    };
    for (const n of current) n.chain_id = chain.id;
    chains.push(chain);
    current = [];
  }
  for (const node of nodes) {
    current.push(node);
    if (TERMINATORS.has(node.action)) {
      closeChain(node.action === 'goal' ? 'goal' : node.action === 'out' ? 'ball out' : 'foul/whistle (free kick)');
    }
  }
  closeChain('timeline-end');

  return {
    module: 'chain-of-actions',
    chains,
    nodes,
    summary: {
      events: nodes.length,
      chains: chains.length,
      terminators: nodes.filter((n) => TERMINATORS.has(n.action)).length,
      branch_points: chains.reduce((a, c) => a + c.branch_points.length, 0),
      blocked_actions: nodes.filter((n) => n.entry_conditions.verdict === 'BLOCKED').length,
      unknown_actions: nodes.filter((n) => n.entry_conditions.verdict === 'UNKNOWN').length,
      go_actions: nodes.filter((n) => n.entry_conditions.verdict === 'GO').length,
      flags: {
        success: nodes.filter((n) => n.flag === 'success').length,
        failed: nodes.filter((n) => n.flag === 'failed').length,
        blank: nodes.filter((n) => n.flag === 'BLANK').length,
      },
    },
  };
}
