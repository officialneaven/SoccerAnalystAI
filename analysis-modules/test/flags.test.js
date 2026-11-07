import test from 'node:test';
import assert from 'node:assert/strict';
import { flagActions } from '../action-flags.js';

function pl(id, team, x, z) {
  return { id, team, x, z, speed_m_s: 0, heading_deg: 0, anim: 'Idle.fbx' };
}
const META = { teams: { MU: 'home', BOU: 'away' } };

// Pass timeline: passer MU_P at (-40, 0); ball goes to (endX, 0).
// Teammate MU_M stands at the end ball position when mateAtEnd.
function passTimeline({ endX = -25, mateAtEnd = true, ballNull = false }) {
  const passer = pl('MU_P', 'MU', -40, 0);
  const mate = pl('MU_M', 'MU', mateAtEnd ? endX : endX + 20, 0);
  const opp = pl('BOU_O', 'BOU', 30, 0);
  const ball = ballNull ? null : { x: endX, z: 0 };
  return {
    meta: META,
    players: [],
    events: [{ t: 0, player: 'MU_P', action: 'pass' }],
    frames: [
      { t: 0, phase: 'build_up', ball: ballNull ? null : { x: -40, z: 0 }, players: [passer, mate, opp] },
      { t: 1, phase: 'build_up', ball, players: [passer, mate, opp] },
    ],
  };
}

test('pass flag carries expectation + outcome; success when a teammate is reached', () => {
  const out = flagActions(passTimeline({}));
  const main = out.records.find((r) => r.action === 'pass_reaches_teammate');
  assert.equal(main.flag, 'success');
  assert.match(main.expectation, /control reach/);
  assert.equal(main.outcome.min_teammate_dist_m, 0);
});

test('pass flag fails when no teammate comes within reach', () => {
  const out = flagActions(passTimeline({ mateAtEnd: false }));
  const main = out.records.find((r) => r.action === 'pass_reaches_teammate');
  assert.equal(main.flag, 'failed');
  assert.equal(main.outcome.min_teammate_dist_m, 20);
});

test('pass flag is BLANK when the ball is missing, never failed', () => {
  const out = flagActions(passTimeline({ ballNull: true }));
  const main = out.records.find((r) => r.action === 'pass_reaches_teammate');
  assert.equal(main.flag, 'BLANK');
  assert.match(main.blank_reason, /ball/);
});

test('line_break_pass: main flag BLANK when keypass cannot be measured', () => {
  // Pass that breaks a line: opponents clustered ahead at u ~ +10..12
  // (x = 10, 12), ball ends past their centroid (x = 15).
  const passer = pl('MU_P', 'MU', -40, 0);
  const mate = pl('MU_M', 'MU', 15, 0);
  const opps = [pl('BOU_1', 'BOU', 10, 0), pl('BOU_2', 'BOU', 12, 0)];
  const tl = {
    meta: META,
    players: [],
    events: [{ t: 0, player: 'MU_P', action: 'pass' }],
    frames: [
      { t: 0, phase: 'build_up', ball: { x: -40, z: 0 }, players: [passer, mate, ...opps] },
      { t: 1, phase: 'build_up', ball: { x: 15, z: 0 }, players: [passer, mate, ...opps] },
    ],
  };
  const out = flagActions(tl);
  const lbp = out.records.find((r) => r.action === 'line_break_pass');
  assert.ok(lbp, 'line_break_pass record exists when a line is broken');
  assert.equal(lbp.flag, 'BLANK');
  assert.equal(lbp.components.find((c) => c.name === 'line_broken').value, true);
  assert.equal(lbp.components.find((c) => c.name === 'keypass').value, null);
});

test('dribble flag: success only when ball kept AND next actor is the dribbler', () => {
  const drib = pl('MU_W', 'MU', 0, 0);
  const opp = pl('BOU_O', 'BOU', 30, 0);
  const tl = {
    meta: META,
    players: [],
    events: [
      { t: 0, player: 'MU_W', action: 'dribble' },
      { t: 1, player: 'MU_W', action: 'pass' },
    ],
    frames: [
      { t: 0, phase: 'final_third', ball: { x: 0, z: 0 }, players: [drib, opp] },
      { t: 1, phase: 'final_third', ball: { x: 2, z: 0 }, players: [pl('MU_W', 'MU', 2, 0), opp] },
    ],
  };
  const out = flagActions(tl);
  const d = out.records.find((r) => r.action === 'dribble_keeps_ball_then_acts');
  assert.equal(d.flag, 'success');
  assert.equal(d.components.find((c) => c.name === 'ball_kept').value, true);
  assert.equal(d.components.find((c) => c.name === 'acts_next').value, true);
});

test('tackle flag: success only when the tackler himself becomes carrier', () => {
  const tackler = pl('BOU_T', 'BOU', 5, 0);
  const carrier = pl('MU_C', 'MU', 0, 0);
  const mk = (ballPos, players) => ({
    meta: META,
    players: [],
    events: [{ t: 0, player: 'BOU_T', action: 'tackle' }],
    frames: [
      { t: 0, phase: 'build_up', ball: { x: 0, z: 0 }, players: [tackler, carrier] },
      { t: 0.5, phase: 'build_up', ball: ballPos, players },
    ],
  });
  const won = flagActions(mk({ x: 5, z: 0 }, [pl('BOU_T', 'BOU', 5, 0), pl('MU_C', 'MU', 0, 0)]));
  assert.equal(won.records[0].flag, 'success');
  const lost = flagActions(mk({ x: 0, z: 0 }, [tackler, carrier]));
  assert.equal(lost.records[0].flag, 'failed');
});

test('shot flag is BLANK without xG/xGoT; no record is ever bare', () => {
  const tl = {
    meta: META,
    players: [],
    events: [{ t: 0, player: 'MU_S', action: 'shot' }],
    frames: [{ t: 0, phase: 'final_third', ball: { x: 40, z: 0 }, players: [pl('MU_S', 'MU', 40, 0)] }],
  };
  const out = flagActions(tl);
  assert.equal(out.records[0].flag, 'BLANK');
  assert.match(out.records[0].blank_reason, /xG/);
  // Structural law: every record carries a non-empty expectation.
  for (const r of out.records) {
    assert.ok(r.expectation && r.expectation.length > 0, 'bare flag found');
    assert.ok('outcome' in r, 'record without outcome field found');
    assert.ok(['success', 'failed', 'BLANK'].includes(r.flag));
  }
});
