import test from 'node:test';
import assert from 'node:assert/strict';
import { buildThought, buildThoughtsForTimeline, perceive, interpret } from '../chain-of-thought.js';
import { buildSnapshot } from '../common.js';
import { makeTimeline, P } from './helpers.js';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const realTimeline = JSON.parse(readFileSync(join(here, '..', '..', 'viewer-3d', 'timelines', 'soccertrack-117093-real-cross-header-shot.json'), 'utf8'));

test('thought trace as a whole is always INFERRED, even with a recorded choice', () => {
  const tl = makeTimeline({
    players: [P('HOME_10', 'HOME', 0, 0), P('HOME_9', 'HOME', 10, 0), P('AWAY_1', 'AWAY', 50, 0)],
    ball: { x: 0, z: 0 },
  });
  const snap = buildSnapshot(tl, 0, 'HOME_10');
  const withRecord = buildThought(snap, { event: { t: 0, player: 'HOME_10', action: 'pass' } });
  const withoutRecord = buildThought(snap, {});
  // Same output shape either way.
  assert.deepEqual(Object.keys(withRecord).sort(), Object.keys(withoutRecord).sort());
  assert.equal(withRecord.epistemic, 'INFERRED');
  assert.equal(withoutRecord.epistemic, 'INFERRED');
  // The record upgrades only the choice source, never the rationale.
  assert.equal(withRecord.decide.choice_source, 'RECORDED');
  assert.equal(withRecord.decide.choice, 'pass');
  assert.equal(withRecord.decide.epistemic, 'INFERRED');
  assert.equal(withoutRecord.decide.choice_source, 'INFERRED');
});

test('perceive: ball null blanks ball items; energy and body orientation always BLANK', () => {
  const tl = makeTimeline({
    players: [P('HOME_10', 'HOME', 0, 0)],
    ball: null,
  });
  const snap = buildSnapshot(tl, 0, 'HOME_10');
  const items = perceive(snap);
  const byName = new Map(items.map((i) => [i.item, i]));
  assert.equal(byName.get('ball_position').epistemic, 'BLANK');
  assert.equal(byName.get('ball_carrier').epistemic, 'BLANK');
  assert.equal(byName.get('energy').epistemic, 'BLANK');
  assert.equal(byName.get('body_orientation').epistemic, 'BLANK');
  // But measured positions are still perceived.
  assert.equal(byName.get('actor_position').epistemic, 'MEASURED');
});

test('decide always carries rejected alternatives with reasons', () => {
  const tl = makeTimeline({
    players: [P('HOME_10', 'HOME', 0, 0), P('HOME_9', 'HOME', 10, 0), P('AWAY_1', 'AWAY', 50, 0)],
    ball: { x: 0, z: 0 },
  });
  const snap = buildSnapshot(tl, 0, 'HOME_10');
  const th = buildThought(snap, { event: { t: 0, player: 'HOME_10', action: 'pass' } });
  assert.ok(th.decide.rejected.length > 0);
  for (const r of th.decide.rejected) {
    assert.ok(r.action && r.reason, 'each rejected alternative needs an action and a reason');
    assert.equal(r.epistemic, 'INFERRED');
  }
  assert.ok(!th.decide.rejected.some((r) => r.action === 'pass'), 'the chosen action is not listed as rejected');
});

test('interpret labels a carrier under pressure from measured geometry', () => {
  const tl = makeTimeline({
    players: [P('HOME_10', 'HOME', 0, 0), P('AWAY_9', 'AWAY', 1, 0)],
    ball: { x: 0, z: 0 },
  });
  const snap = buildSnapshot(tl, 0, 'HOME_10');
  assert.equal(snap.isCarrier, true);
  assert.equal(snap.underPressure, true);
  const interp = interpret(snap);
  assert.match(interp.situation, /carrier under pressure/);
  assert.equal(interp.epistemic, 'INFERRED');
});

test('ball unknown: situation is UNKNOWN (never a guessed off-ball read) and no options are weighed', () => {
  const tl = makeTimeline({
    players: [P('HOME_10', 'HOME', 0, 0), P('HOME_9', 'HOME', 10, 0)],
    ball: null,
  });
  const snap = buildSnapshot(tl, 0, 'HOME_10');
  const th = buildThought(snap, { event: { t: 0, player: 'HOME_10', action: 'pass' } });
  assert.match(th.interpret.situation, /^unknown/);
  assert.deepEqual(th.evaluate, []);
  assert.equal(th.decide.choice, 'pass');
  assert.equal(th.decide.choice_source, 'RECORDED');
});

test('outcome/restart events are marked applicability outcome-or-restart', () => {
  const tl = makeTimeline({
    players: [P('HOME_10', 'HOME', 0, 0)],
    ball: { x: 0, z: 0 },
  });
  const snap = buildSnapshot(tl, 0, 'HOME_10');
  assert.equal(buildThought(snap, { event: { t: 0, player: 'HOME_10', action: 'out' } }).applicability, 'outcome-or-restart');
  assert.equal(buildThought(snap, { event: { t: 0, player: 'HOME_10', action: 'pass' } }).applicability, 'decision');
});

test('actor absent from the frame still yields a trace (BLANK, no crash)', () => {
  const tl = makeTimeline({ players: [P('HOME_10', 'HOME', 0, 0)], ball: { x: 0, z: 0 } });
  const snap = buildSnapshot(tl, 0, 'HOME_99');
  const th = buildThought(snap, {});
  assert.equal(th.epistemic, 'INFERRED');
  assert.ok(th.perceive.some((i) => i.epistemic === 'BLANK'));
});

test('real timeline: one thought per event, all INFERRED, all choices RECORDED', () => {
  const thoughts = buildThoughtsForTimeline(realTimeline);
  assert.equal(thoughts.length, 8);
  for (const th of thoughts) {
    assert.equal(th.epistemic, 'INFERRED');
    assert.equal(th.decide.choice_source, 'RECORDED');
    assert.ok(th.decide.why, 'every decision carries a why');
  }
  // The GK header thought: at header contact the GK IS the nearest body
  // to the ball, so INTERPRET priority (carrier > defender > GK >
  // off-ball) labels him a carrier, not a goalkeeper. Possession beats
  // role label — this priority is now a tightened definition (see
  // DEFINITIONS.md: INTERPRET_PRIORITY).
  const headerThought = thoughts.find((th) => th.t === 2.88);
  assert.ok(headerThought);
  assert.match(headerThought.interpret.situation, /carrier/);
});
