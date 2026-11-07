import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPredictionsForThought } from '../chain-of-predictions.js';
import { buildThought } from '../chain-of-thought.js';
import { buildSnapshot } from '../common.js';
import { makeTimeline, P } from './helpers.js';

function thoughtFor() {
  const tl = makeTimeline({
    players: [P('HOME_10', 'HOME', 0, 0), P('HOME_9', 'HOME', 10, 0), P('AWAY_1', 'AWAY', 50, 0)],
    ball: { x: 0, z: 0 },
  });
  const snap = buildSnapshot(tl, 0, 'HOME_10');
  const th = buildThought(snap, {});
  return { th, snap };
}

test('every option gets a success chain and a failure chain, each at most 2 states, all INFERRED', () => {
  const { th, snap } = thoughtFor();
  const preds = buildPredictionsForThought(th, snap);
  assert.ok(preds.predictions.length > 0);
  for (const p of preds.predictions) {
    assert.ok(p.success_chain.length >= 1 && p.success_chain.length <= 2, 'success chain depth limit 2');
    assert.ok(p.failure_chain.length >= 1 && p.failure_chain.length <= 2, 'failure chain depth limit 2');
    assert.equal(p.epistemic, 'INFERRED');
    for (const s of [...p.success_chain, ...p.failure_chain]) {
      assert.equal(s.epistemic, 'INFERRED');
      assert.ok(s.state && s.requires !== undefined, 'each predicted state needs a description and requires list');
    }
  }
  assert.equal(preds.depth_limit, 2);
});

test('no numeric probabilities anywhere in predictions', () => {
  const { th, snap } = thoughtFor();
  const preds = buildPredictionsForThought(th, snap);
  const text = JSON.stringify(preds);
  assert.ok(!/probability/i.test(text), 'predictions must not invent probabilities');
  assert.ok(!/%/.test(text), 'no percentages either');
});

test('pass prediction: success state requires has_ball + receiver_exists; receiver assumption stated', () => {
  const { th, snap } = thoughtFor();
  const preds = buildPredictionsForThought(th, snap);
  const pass = preds.predictions.find((p) => p.option === 'pass');
  assert.ok(pass);
  assert.deepEqual(pass.success_chain[0].requires, ['has_ball', 'receiver_exists']);
  assert.match(pass.success_chain[0].note, /PROVISIONAL assumption/);
  assert.match(pass.success_chain[1].state, /becomes carrier/);
});

test('blocked and unknown-viability options still get chains (evaluation hides them, predictions do not)', () => {
  const { th, snap } = thoughtFor();
  // Force a blocked option into the thought by hand (shot from far is blocked in this snapshot? use the raw list).
  const blocked = { ...th, evaluate: [{ action: 'shot', expectation: 'xGoT >= xG', risk: '', reward: '', viability: 'blocked', viability_note: '', epistemic: 'INFERRED' }] };
  const preds = buildPredictionsForThought(blocked, snap);
  assert.equal(preds.predictions.length, 1);
  assert.equal(preds.predictions[0].viability, 'blocked');
  assert.ok(preds.predictions[0].success_chain.length >= 1);
});
