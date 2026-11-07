import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeShapes } from '../shape-from-positions.js';

const META = { teams: { MU: 'home', BOU: 'away' } };
function pl(id, team, x, z) {
  return { id, team, x, z, speed_m_s: 0, heading_deg: 0, anim: 'Idle.fbx' };
}
function frame(t, phase, ball, players) {
  return { t, phase, ball, players };
}

// Team MU (home, attacks +x): 4 deep (x=-40), 3 mid (x=0), 3 high
// (x=+30), GK at x=-52. Team BOU (away): mirror image.
// Ball at (-20, 0): carrier is a MU player, so MU is the attacking
// team and only MU gets a rest-defence count (4 deep players behind
// the ball's u = -20).
function buildTimeline(ball) {
  const mu = [
    pl('MU_GK', 'MU', -52, 0),
    ...[-40, -40, -40, -40].map((x, i) => pl(`MU_D${i}`, 'MU', x, -20 + i * 12)),
    ...[0, 0, 0].map((x, i) => pl(`MU_M${i}`, 'MU', x, -10 + i * 10)),
    ...[30, 30, 30].map((x, i) => pl(`MU_A${i}`, 'MU', x, -10 + i * 10)),
  ];
  const bou = [
    pl('BOU_GK', 'BOU', 52, 0),
    ...[40, 40, 40, 40].map((x, i) => pl(`BOU_D${i}`, 'BOU', x, -20 + i * 12)),
    ...[0, 0, 0].map((x, i) => pl(`BOU_M${i}`, 'BOU', x, -10 + i * 10)),
    ...[-30, -30, -30].map((x, i) => pl(`BOU_A${i}`, 'BOU', x, -10 + i * 10)),
  ];
  return {
    meta: META,
    players: [...mu, ...bou].map((p) => ({ id: p.id, team: p.team })),
    events: [],
    frames: [frame(0, 'build_up', ball, [...mu, ...bou])],
  };
}

test('formation lines come from position clusters, not labels', () => {
  const out = analyzeShapes(buildTimeline({ x: -20, z: 0 }));
  const mu = out.phases.build_up.MU;
  assert.equal(mu.formation, '4-3-3');
  assert.deepEqual(mu.line_counts_median, [4, 3, 3]);
  assert.equal(mu.frames_n, 1);
  assert.equal(mu.outfield_n, 10); // GK excluded
  assert.equal(mu.width_m, 36); // outfield z from -20 to 16
});

test('rest defence is measured only for the carrier team', () => {
  // Ball at (-38, -8): 2 m from MU_D1 (-40, -8), so the carrier team
  // is MU. MU rest defence = the 4 deep players with u < -38.
  // BOU never carries in this frame, so its rest defence is BLANK.
  // (An earlier version of this test put the ball at (-20, 0), where
  // a BOU attacker was actually nearest — the module was right and
  // the test was wrong.)
  const out = analyzeShapes(buildTimeline({ x: -38, z: -8 }));
  assert.equal(out.phases.build_up.MU.rest_defence.count_median, 4);
  const bouRest = out.phases.build_up.BOU.rest_defence;
  assert.equal(bouRest.count_median, null);
  assert.match(bouRest.blank_reason, /not in possession/);
});

test('ball = null blanks rest defence but keeps width/depth', () => {
  const out = analyzeShapes(buildTimeline(null));
  const mu = out.phases.build_up.MU;
  assert.equal(mu.rest_defence.count_median, null);
  assert.match(mu.rest_defence.blank_reason, /ball = null/);
  assert.equal(typeof mu.width_m, 'number');
  assert.equal(mu.formation, '4-3-3'); // lines need no ball
});

test('unknown attack direction blanks formation, keeps direction-agnostic fields', () => {
  const tl = buildTimeline({ x: -20, z: 0 });
  tl.meta = { teams: {} };
  const out = analyzeShapes(tl);
  const mu = out.phases.build_up.MU;
  assert.equal(mu.formation, null);
  assert.match(mu.formation_note, /attack direction unknown/);
  assert.equal(typeof mu.width_m, 'number');
});
