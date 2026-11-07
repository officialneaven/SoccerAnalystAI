import test from 'node:test';
import assert from 'node:assert/strict';
import {
  attackDir,
  attackX,
  zoneOf,
  isInBox,
  frameAt,
  isGK,
  gapSplitLines,
  median,
  normAction,
  segmentMinTeammateDist,
  deriveLineBroken,
} from '../common.js';

const META = { teams: { MU: 'home', BOU: 'away' } };

test('attackDir: home/left attack +x, away/right attack -x, unknown is null', () => {
  assert.equal(attackDir('MU', META), 1);
  assert.equal(attackDir('BOU', META), -1);
  assert.equal(attackDir('left', {}), 1);
  assert.equal(attackDir('right', {}), -1);
  assert.equal(attackDir('???', META), null);
  assert.equal(attackDir('MU', { attackDir: { MU: -1 } }), -1);
});

test('attackX and zones follow file 61 edges (own < 36.7, mid < 73.3)', () => {
  assert.equal(attackX(-55, 1), 0);
  assert.equal(attackX(55, 1), 110);
  assert.equal(zoneOf(17), 'own');
  assert.equal(zoneOf(36.69), 'own');
  assert.equal(zoneOf(36.7), 'mid');
  assert.equal(zoneOf(73.29), 'mid');
  assert.equal(zoneOf(73.3), 'final');
});

test('isInBox: 16.5 m deep, 20.16 m half-width', () => {
  assert.equal(isInBox(50, 0, 1), true); // attackX 105, central
  assert.equal(isInBox(50, 21, 1), false);
  assert.equal(isInBox(30, 0, 1), false); // attackX 85 < 93.5
  assert.equal(isInBox(-50, 0, -1), true); // away team attacks -x
});

test('isGK matches the GK id convention only', () => {
  assert.equal(isGK('MU_GK'), true);
  assert.equal(isGK('BOU_GK'), true);
  assert.equal(isGK('MU_CB1'), false);
  assert.equal(isGK('GK'), true);
});

test('gapSplitLines splits at the two largest gaps', () => {
  assert.deepEqual(gapSplitLines([-40, -39, -38, 0, 1, 30, 31]), [
    [-40, -39, -38],
    [0, 1],
    [30, 31],
  ]);
  assert.deepEqual(gapSplitLines([5]), [[5]]);
  assert.deepEqual(gapSplitLines([1, 2]), [[1], [2]]);
});

test('frameAt picks the nearest frame; median handles even counts', () => {
  const frames = [{ t: 0 }, { t: 0.5 }, { t: 1 }];
  assert.equal(frameAt(frames, 0.6).t, 0.5);
  assert.equal(frameAt([], 0), null);
  assert.equal(median([3, 1, 2]), 2);
  assert.equal(median([1, 2, 3, 4]), 2.5);
  assert.equal(median([]), null);
});

test('normAction lowercases BAS-style labels', () => {
  assert.equal(normAction('Pass'), 'pass');
  assert.equal(normAction('  Tackle '), 'tackle');
});

function frame(t, ball, players) {
  return { t, phase: 'build_up', ball, players };
}
function pl(id, team, x, z) {
  return { id, team, x, z, speed_m_s: 0, heading_deg: 0, anim: 'Idle.fbx' };
}

test('segmentMinTeammateDist excludes the passer and returns null without ball', () => {
  const frames = [
    frame(0, { x: 0, z: 0 }, [pl('A1', 'A', 0, 0), pl('A2', 'A', 2, 0)]),
    frame(1, { x: 10, z: 0 }, [pl('A1', 'A', 0, 0), pl('A2', 'A', 10, 0)]),
  ];
  assert.equal(segmentMinTeammateDist(frames, 0, 1, 'A', 'A1'), 0);
  const noBall = [frame(0, null, [pl('A1', 'A', 0, 0)])];
  assert.equal(segmentMinTeammateDist(noBall, 0, 0, 'A', 'A1'), null);
});

test('deriveLineBroken: ball passing the nearest ahead cluster centroid', () => {
  // Attacker team A (dir +1). Start ball u = -30. Opponent clusters
  // ahead of the ball: [-10] (centroid -10), [20], [22]. The ball ends
  // at u = -5, past the nearest ahead centroid (-10) -> broken.
  // A ball ending at u = -20 stays behind it -> not broken.
  const f = frame(
    0,
    { x: -30, z: 0 },
    [
      pl('A1', 'A', -30, 0),
      pl('B1', 'B', -10, 0),
      pl('B2', 'B', 20, 0),
      pl('B3', 'B', 22, 0),
    ],
  );
  assert.equal(deriveLineBroken(f, 'A', 1, { x: -30, z: 0 }, { x: -5, z: 0 }), true);
  assert.equal(deriveLineBroken(f, 'A', 1, { x: -30, z: 0 }, { x: -20, z: 0 }), false);
});
