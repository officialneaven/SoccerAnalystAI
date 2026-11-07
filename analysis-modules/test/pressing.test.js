import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzePressing } from '../pressing-from-trajectory.js';

function pl(id, team, x, z, speed = 0, anim = 'Idle.fbx') {
  return { id, team, x, z, speed_m_s: speed, heading_deg: 0, anim };
}
// Carrier A1 static at (0,0). Defender B1 moves along x from `from`
// toward the carrier in `n` frames (t = i * 0.1). A second defender B2
// optionally stands near the carrier at episode start (coordinated).
function buildTimeline({ n = 10, from = 4, to = 1, speeds = null, b2 = false, passAt = null, carrierBecomesB1At = null }) {
  const frames = [];
  const events = [];
  for (let i = 0; i < n; i++) {
    const t = Math.round(i * 0.1 * 10) / 10;
    const x = from + ((to - from) * i) / Math.max(n - 1, 1);
    const speed = speeds ? speeds[i] : 5;
    const players = [pl('A1', 'A', 0, 0)];
    if (carrierBecomesB1At !== null && i >= carrierBecomesB1At) {
      // Ball moves to B1's feet: carrier flips to the presser.
      players.push(pl('B1', 'B', x, 0, speed));
      frames.push({ t, phase: 'build_up', ball: { x, z: 0 }, players });
    } else {
      players.push(pl('B1', 'B', x, 0, speed));
      if (b2) players.push(pl('B2', 'B', 3, 3));
      frames.push({ t, phase: 'build_up', ball: { x: 0, z: 0 }, players });
    }
  }
  if (passAt !== null) events.push({ t: passAt, player: 'A1', action: 'pass' });
  return { meta: { teams: { A: 'home', B: 'away' } }, players: [], events, frames };
}

test('straight approach, decelerating, committed, solo', () => {
  const speeds = [8, 8, 8, 8, 8, 2, 2, 2, 2, 2];
  const out = analyzePressing(buildTimeline({ speeds }));
  assert.equal(out.episodes.length, 1);
  const e = out.episodes[0];
  assert.equal(e.defender, 'B1');
  assert.equal(e.approach, 'straight');
  assert.equal(e.decelerated, true);
  assert.equal(e.commitment, 'committed'); // closes to 1 m
  assert.equal(e.coordinated, false);
  assert.equal(e.outcome, 'unresolved'); // no recovery, no pass
});

test('curved approach: path much longer than displacement', () => {
  // Defender walks a wide arc: positions detour in z.
  const frames = [];
  const arc = [
    [4, 0], [3.5, 2], [3, 4], [2, 4], [1, 2], [1, 0],
  ];
  arc.forEach(([x, z], i) => {
    frames.push({
      t: Math.round(i * 0.1 * 10) / 10,
      phase: 'build_up',
      ball: { x: 0, z: 0 },
      players: [pl('A1', 'A', 0, 0), pl('B1', 'B', x, z, 5)],
    });
  });
  const out = analyzePressing({ meta: { teams: { A: 'home', B: 'away' } }, players: [], events: [], frames });
  assert.equal(out.episodes.length, 1);
  assert.equal(out.episodes[0].approach, 'curved');
});

test('coordinated when a second presser is within 5 m at episode start', () => {
  // B2 stands at (3, 3), 4.24 m from the carrier, so B2 opens an
  // episode of his own too: both pressers are coordinated, none solo.
  const out = analyzePressing(buildTimeline({ b2: true }));
  assert.equal(out.episodes.length, 2);
  assert.equal(out.episodes.find((e) => e.defender === 'B1').coordinated, true);
  assert.equal(out.summary.coordinated, 2);
  assert.equal(out.summary.solo, 0);
});

test('effective only when the presser himself becomes carrier', () => {
  const out = analyzePressing(buildTimeline({ carrierBecomesB1At: 5 }));
  assert.equal(out.episodes[0].outcome, 'effective');
  assert.equal(out.summary.effective, 1);
});

test('bypassed for the nearest presser on a pass attempt', () => {
  const out = analyzePressing(buildTimeline({ passAt: 0.5 }));
  assert.equal(out.episodes[0].outcome, 'bypassed');
  assert.equal(out.summary.bypassed, 1);
});

test('short window: approach and deceleration are UNKNOWN', () => {
  const out = analyzePressing(buildTimeline({ n: 3 }));
  assert.equal(out.episodes.length, 1);
  assert.equal(out.episodes[0].approach, 'UNKNOWN');
  assert.equal(out.episodes[0].decelerated, 'UNKNOWN');
});

test('containment when the defender never closes within 1.5 m', () => {
  const out = analyzePressing(buildTimeline({ from: 4, to: 2.5 }));
  assert.equal(out.episodes[0].commitment, 'containment');
});

test('ball = null blanks the whole module', () => {
  const tl = buildTimeline({});
  tl.frames.forEach((f) => { f.ball = null; });
  const out = analyzePressing(tl);
  assert.equal(out.blank, true);
  assert.equal(out.episodes.length, 0);
  assert.match(out.blank_reason, /ball/);
});

// ---- Containment spells (C2 fix) ----
// Geometry note for all spell tests: carrier A1 (team A = home, attacks
// +x) stands at (0,0); defender B1 (team B = away, own goal at +55) is
// goal-side iff x > 0. Spell band is 5 m < dist <= 15 m.

test('(a) containment posture produces a spell and NOT an episode', () => {
  // B1 holds at (8, 0): goal-side, in band, never closes, 15 frames.
  const out = analyzePressing(buildTimeline({ n: 15, from: 8, to: 8 }));
  assert.equal(out.episodes.length, 0);
  assert.equal(out.spells.length, 1);
  const s = out.spells[0];
  assert.equal(s.defender, 'B1');
  assert.equal(s.frames_n, 15);
  assert.equal(s.duration_s, 1.4);
  assert.equal(s.coordinated, false);
  assert.equal(out.summary.spells, 1);
  assert.equal(out.summary.spells_solo, 1);
});

test('(b) a closing defender produces an episode and NOT a spell', () => {
  // B1 closes 8 m -> 1 m: spell candidate opens in band, then the
  // defender enters the episode radius, so the candidate is discarded.
  const out = analyzePressing(buildTimeline({ n: 10, from: 8, to: 1 }));
  assert.equal(out.episodes.length, 1);
  assert.equal(out.spells.length, 0);
  assert.equal(out.summary.spells, 0);
});

test('(b-strong) sustained hold that later closes is still NOT a spell', () => {
  // B1 holds (8, 0) for 15 frames (would qualify as a spell) and THEN
  // closes to 1 m: the close discards the candidate. Containment is
  // a posture that never resolves into an episode, not a prelude.
  const frames = [];
  for (let i = 0; i < 15; i++) {
    frames.push({ t: Math.round(i * 0.1 * 10) / 10, phase: 'build_up', ball: { x: 0, z: 0 }, players: [pl('A1', 'A', 0, 0), pl('B1', 'B', 8, 0, 0)] });
  }
  [4, 3, 2, 1].forEach((x, j) => {
    const i = 15 + j;
    frames.push({ t: Math.round(i * 0.1 * 10) / 10, phase: 'build_up', ball: { x: 0, z: 0 }, players: [pl('A1', 'A', 0, 0), pl('B1', 'B', x, 0, 5)] });
  });
  const out = analyzePressing({ meta: { teams: { A: 'home', B: 'away' } }, players: [], events: [], frames });
  assert.equal(out.episodes.length, 1);
  assert.equal(out.spells.length, 0);
});

test('(c) a far-away idle defender produces neither', () => {
  // B1 holds at (30, 0): goal-side but outside the 15 m band.
  const out = analyzePressing(buildTimeline({ n: 15, from: 30, to: 30 }));
  assert.equal(out.episodes.length, 0);
  assert.equal(out.spells.length, 0);
});

test('not goal-side produces neither, even inside the band', () => {
  // B1 holds at (-8, 0): 8 m from the carrier (in band) but on the
  // far side of the carrier from B's own goal — not containment.
  const out = analyzePressing(buildTimeline({ n: 15, from: -8, to: -8 }));
  assert.equal(out.episodes.length, 0);
  assert.equal(out.spells.length, 0);
});

test('coordinated spells when two defenders hold posture together', () => {
  // B1 at (8, 0) and B2 at (8, 3): both goal-side, both in band.
  const frames = [];
  for (let i = 0; i < 15; i++) {
    frames.push({ t: Math.round(i * 0.1 * 10) / 10, phase: 'build_up', ball: { x: 0, z: 0 }, players: [pl('A1', 'A', 0, 0), pl('B1', 'B', 8, 0, 0), pl('B2', 'B', 8, 3, 0)] });
  }
  const out = analyzePressing({ meta: { teams: { A: 'home', B: 'away' } }, players: [], events: [], frames });
  assert.equal(out.episodes.length, 0);
  assert.equal(out.spells.length, 2);
  assert.equal(out.spells.every((s) => s.coordinated), true);
  assert.equal(out.summary.spells_coordinated, 2);
  assert.equal(out.summary.spells_solo, 0);
});

test('(d) ball = null blanks spells with a reason', () => {
  const tl = buildTimeline({ n: 15, from: 8, to: 8 });
  tl.frames.forEach((f) => { f.ball = null; });
  const out = analyzePressing(tl);
  assert.equal(out.blank, true);
  assert.equal(out.spells.length, 0);
  assert.equal(out.summary, null);
  assert.match(out.blank_reason, /ball/);
});
