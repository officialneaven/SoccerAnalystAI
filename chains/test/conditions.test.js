import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateConditions, ACTION_CATALOGS } from '../chain-of-conditions.js';
import { buildSnapshot } from '../common.js';
import { makeTimeline, P } from './helpers.js';

// A rich snapshot: HOME_10 carrier at (0,0), teammate at (10,0),
// opponents spread out (GK 50, two more at 40/30) so the offside
// line (2nd-largest attackX) is 95 and the receiver at 65 is onside.
function richTimeline() {
  return makeTimeline({
    players: [
      P('HOME_10', 'HOME', 0, 0),
      P('HOME_9', 'HOME', 10, 0),
      P('AWAY_1', 'AWAY', 50, 0),
      P('AWAY_2', 'AWAY', 40, 5),
      P('AWAY_3', 'AWAY', 30, -5),
    ],
    ball: { x: 0, z: 0 },
  });
}

test('catalogs are acyclic and every condition id is unique per catalog', () => {
  const snap = buildSnapshot(richTimeline(), 0, 'HOME_10');
  for (const [action, entry] of Object.entries(ACTION_CATALOGS)) {
    const ids = entry.conditions.map((c) => c.id);
    assert.equal(new Set(ids).size, ids.length, `duplicate condition id in catalog '${action}'`);
    const res = evaluateConditions(action, snap, { receiverId: 'HOME_9', receiverPos: { x: 10, z: 0 }, receiverOppDist_m: 20 });
    assert.ok(['GO', 'BLOCKED', 'UNKNOWN'].includes(res.verdict), `catalog '${action}' produced verdict ${res.verdict}`);
  }
});

test('pass GO when all required gates pass (receiver onside, open, lane clear)', () => {
  const snap = buildSnapshot(richTimeline(), 0, 'HOME_10');
  const res = evaluateConditions('pass', snap, { receiverId: 'HOME_9', receiverPos: { x: 10, z: 0 }, receiverOppDist_m: 20 });
  assert.equal(res.verdict, 'GO');
  assert.deepEqual(res.blocking, []);
  const byId = new Map(res.conditions.map((c) => [c.id, c]));
  assert.equal(byId.get('has_ball').status, 'PASS');
  assert.equal(byId.get('not_offside').status, 'PASS');
  assert.equal(byId.get('receiver_open').status, 'PASS');
  assert.equal(byId.get('lane_clear').status, 'PASS');
});

test('context FAIL does not block: pass to a pressed receiver still GO', () => {
  const snap = buildSnapshot(richTimeline(), 0, 'HOME_10');
  const res = evaluateConditions('pass', snap, { receiverId: 'HOME_9', receiverPos: { x: 10, z: 0 }, receiverOppDist_m: 1 });
  assert.equal(res.verdict, 'GO');
  const byId = new Map(res.conditions.map((c) => [c.id, c]));
  assert.equal(byId.get('receiver_open').status, 'FAIL');
  assert.deepEqual(res.blocking, []);
});

test('offside FAIL blocks the pass and names the blocking link', () => {
  const snap = buildSnapshot(richTimeline(), 0, 'HOME_10');
  // Receiver at x=48 -> attackX 103, ahead of the 95 line.
  const res = evaluateConditions('pass', snap, { receiverId: 'HOME_9', receiverPos: { x: 48, z: 0 }, receiverOppDist_m: 20 });
  assert.equal(res.verdict, 'BLOCKED');
  assert.ok(res.blocking.some((b) => b.condition === 'not_offside'));
  const link = res.blocking.find((b) => b.condition === 'not_offside');
  assert.equal(link.measured.receiver_attackX, 103);
  assert.equal(link.measured.line_attackX, 95);
});

test('ball null: ball_known BLANK propagates to dependents as BLANK, verdict UNKNOWN (never BLOCKED)', () => {
  const tl = makeTimeline({
    players: [P('HOME_10', 'HOME', 0, 0), P('HOME_9', 'HOME', 10, 0)],
    ball: null,
  });
  const snap = buildSnapshot(tl, 0, 'HOME_10');
  const res = evaluateConditions('pass', snap, { receiverId: 'HOME_9', receiverPos: { x: 10, z: 0 }, receiverOppDist_m: 20 });
  assert.equal(res.verdict, 'UNKNOWN');
  assert.deepEqual(res.blocking, []);
  const byId = new Map(res.conditions.map((c) => [c.id, c]));
  assert.equal(byId.get('ball_known').status, 'BLANK');
  assert.equal(byId.get('has_ball').status, 'BLANK');
  assert.match(byId.get('has_ball').note, /depends on ball_known/);
});

test('tackle BLOCKED at ball_within_tackle_reach names the measured distance', () => {
  const tl = makeTimeline({
    players: [P('HOME_10', 'HOME', 0, 0), P('AWAY_9', 'AWAY', 9.42, 0)],
    ball: { x: 9.42, z: 0 },
  });
  const snap = buildSnapshot(tl, 0, 'HOME_10');
  const res = evaluateConditions('tackle', snap, {});
  assert.equal(res.verdict, 'BLOCKED');
  const link = res.blocking.find((b) => b.condition === 'ball_within_tackle_reach');
  assert.ok(link, 'blocking link must name ball_within_tackle_reach');
  assert.equal(link.measured, 9.42);
});

test('unknown action and ungated outcome both yield UNKNOWN with a reason, never GO/BLOCKED', () => {
  const snap = buildSnapshot(richTimeline(), 0, 'HOME_10');
  const unknown = evaluateConditions('celebrate', snap, {});
  assert.equal(unknown.verdict, 'UNKNOWN');
  assert.match(unknown.reason, /no gate catalog/);
  const out = evaluateConditions('out', snap, {});
  assert.equal(out.verdict, 'UNKNOWN');
  assert.match(out.reason, /outcome/);
});

test('drive maps to the dribble gate; header aerial is always BLANK', () => {
  const snap = buildSnapshot(richTimeline(), 0, 'HOME_10');
  const drive = evaluateConditions('drive', snap, {});
  assert.match(drive.mapped_catalog, /dribble/);
  const header = evaluateConditions('header', snap, {});
  const aerial = header.conditions.find((c) => c.id === 'ball_aerial');
  assert.equal(aerial.status, 'BLANK');
  assert.match(aerial.note, /height is not recorded/);
});

test('GK status without a GK marker is BLANK, not assumed', () => {
  const snap = buildSnapshot(richTimeline(), 0, 'HOME_10');
  const gk = evaluateConditions('goalkeeper', snap, {});
  const isGk = gk.conditions.find((c) => c.id === 'is_goalkeeper');
  assert.equal(isGk.status, 'BLANK');
  const gkSnap = buildSnapshot(makeTimeline({
    players: [P('HOME_GK', 'HOME', -50, 0), P('AWAY_9', 'AWAY', -40, 0)],
    ball: { x: -40, z: 0 },
  }), 0, 'HOME_GK');
  const gk2 = evaluateConditions('goalkeeper', gkSnap, {});
  assert.equal(gk2.conditions.find((c) => c.id === 'is_goalkeeper').status, 'PASS');
});
