import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyPasses } from '../pass-classifier.js';

const META = { teams: { MU: 'home', BOU: 'away' } };
function pl(id, team, x, z) {
  return { id, team, x, z, speed_m_s: 0, heading_deg: 0, anim: 'Idle.fbx' };
}
// One pass: event at t=0, segment end at t=1. Ball start/end given in
// x (MU attacks +x, so attackX = x + 55). Teammate at the end ball
// position decides success; opponent distance to the passer decides
// pressure.
function onePass({ startX, endX, startZ = 0, endZ = 0, oppDist = 30, mateAtEnd = true, ballNull = false }) {
  const passer = pl('MU_P', 'MU', startX, startZ);
  const mate = pl('MU_M', 'MU', mateAtEnd ? endX : endX + 20, endZ);
  const opp = pl('BOU_O', 'BOU', startX + oppDist, startZ);
  const ball0 = ballNull ? null : { x: startX, z: startZ };
  const ball1 = ballNull ? null : { x: endX, z: endZ };
  return {
    meta: META,
    players: [passer, mate, opp].map((p) => ({ id: p.id, team: p.team })),
    events: [{ t: 0, player: 'MU_P', action: 'pass' }],
    frames: [
      { t: 0, phase: 'build_up', ball: ball0, players: [passer, mate, opp] },
      { t: 1, phase: 'build_up', ball: ball1, players: [passer, mate, opp] },
    ],
  };
}

test('build-up: advancing from own zone, not pressed', () => {
  const out = classifyPasses(onePass({ startX: -40, endX: -25 }));
  const p = out.passes[0];
  assert.equal(p.class, 'build-up');
  assert.equal(p.inputs.advancing, true);
  assert.equal(p.inputs.zone, 'own');
  assert.equal(p.success, true);
  assert.equal(p.flags.press_escape, false);
});

test('escape: pressed, own half, not advancing', () => {
  const out = classifyPasses(onePass({ startX: -40, endX: -38, oppDist: 2 }));
  const p = out.passes[0];
  assert.equal(p.class, 'escape');
  assert.equal(p.inputs.under_pressure, true);
  assert.equal(p.flags.press_escape, false); // pressed but not advancing
});

test('pressEscape is a flag, not a class: pressed + advancing stays build-up', () => {
  const out = classifyPasses(onePass({ startX: -40, endX: -25, oppDist: 2 }));
  const p = out.passes[0];
  assert.equal(p.class, 'build-up');
  assert.equal(p.flags.press_escape, true);
});

test('progression: advancing from mid zone', () => {
  const out = classifyPasses(onePass({ startX: 0, endX: 15 }));
  assert.equal(out.passes[0].class, 'progression');
});

test('circulation: not advancing, not pressed, mid zone', () => {
  const out = classifyPasses(onePass({ startX: 0, endX: 2 }));
  assert.equal(out.passes[0].class, 'circulation');
});

test('final-third with subtypes; cross needs a wide origin into the box', () => {
  const general = classifyPasses(onePass({ startX: 25, endX: 30 })).passes[0];
  assert.equal(general.class, 'final-third');
  assert.equal(general.subtype, 'general');
  const cross = classifyPasses(
    onePass({ startX: 25, endX: 40, startZ: 25, endZ: 0 }),
  ).passes[0];
  assert.equal(cross.class, 'final-third');
  assert.equal(cross.subtype, 'cross');
  const intoBox = classifyPasses(
    onePass({ startX: 25, endX: 40, startZ: 0, endZ: 0 }),
  ).passes[0];
  assert.equal(intoBox.subtype, 'into-box');
});

test('failed pass keeps its context class; success needs a teammate within 3 m', () => {
  const out = classifyPasses(onePass({ startX: -40, endX: -25, mateAtEnd: false }));
  assert.equal(out.passes[0].class, 'build-up');
  assert.equal(out.passes[0].success, false);
  assert.equal(out.summary.per_class['build-up'].attempts, 1);
  assert.equal(out.summary.per_class['build-up'].successes, 0);
});

test('ball = null blanks the class, never guesses', () => {
  const out = classifyPasses(onePass({ startX: -40, endX: -25, ballNull: true }));
  assert.equal(out.passes[0].class, 'BLANK');
  assert.match(out.passes[0].blank_reason, /ball/);
});

test('transition never fires for timeline data; per90 stays BLANK', () => {
  const out = classifyPasses(onePass({ startX: -40, endX: -25 }));
  assert.equal(out.summary.transition_window_available, false);
  assert.equal(out.summary.per_class.transition.attempts, 0);
  assert.equal(out.summary.per90, null);
});

test('effective/sterile shares follow file 61 formulas', () => {
  // One successful build-up pass: effective 1/1, sterile 0/1.
  const out = classifyPasses(onePass({ startX: -40, endX: -25 }));
  assert.equal(out.summary.effective_share, 1);
  assert.equal(out.summary.sterile_share, 0);
});
