import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluatePredictions } from '../chain-of-evaluation.js';

function predSet(phase, options) {
  return {
    module: 'chain-of-predictions',
    actor: 'HOME_10',
    t: 0,
    phase,
    predictions: options.map((o) => ({
      option: o.action,
      expectation: o.expectation || 'test expectation',
      viability: o.viability,
      phase,
      success_chain: [{ step: 1, state: 'success state', requires: [] }],
      failure_chain: [{ step: 1, state: 'failure state', requires: [] }],
      epistemic: 'INFERRED',
    })),
    depth_limit: 2,
  };
}

const thought = { decide: { choice: null, choice_source: 'INFERRED' } };

test('viable beats risky in the same phase; phase moves risky between tiers, never above viable', () => {
  const opts = [
    { action: 'pass', viability: 'risky' },
    { action: 'dribble', viability: 'viable' },
  ];
  const inBuildUp = evaluatePredictions(predSet('build_up', opts), thought, 'GO', null);
  assert.equal(inBuildUp.chosen, 'dribble'); // viable (tier 1) beats risky (tier 3: against in low phase)
  const inFinal = evaluatePredictions(predSet('final_third', opts), thought, 'GO', null);
  assert.equal(inFinal.chosen, 'dribble'); // viable still wins; risky only moves tier 3 -> tier 2
  const riskyBuildUp = inBuildUp.options.find((o) => o.option === 'pass');
  const riskyFinal = inFinal.options.find((o) => o.option === 'pass');
  assert.equal(riskyBuildUp.tier, 3);
  assert.equal(riskyFinal.tier, 2);
  assert.equal(riskyBuildUp.phase_fit, 'against');
  assert.equal(riskyFinal.phase_fit, 'fits');
});

test('blocked never chosen when alternatives exist; unknown viability is unranked, never chosen', () => {
  const opts = [
    { action: 'shot', viability: 'blocked' },
    { action: 'pass', viability: 'viable' },
    { action: 'run_into_space', viability: 'unknown' },
  ];
  const ev = evaluatePredictions(predSet('final_third', opts), thought, 'GO', null);
  assert.equal(ev.chosen, 'pass');
  const blocked = ev.options.find((o) => o.option === 'shot');
  assert.equal(blocked.ranked, true); // blocked still ranks (tier 4) but loses
  assert.equal(blocked.tier, 4);
  const unknown = ev.options.find((o) => o.option === 'run_into_space');
  assert.equal(unknown.ranked, false);
  assert.equal(unknown.tier, null);
});

test('no rankable option -> chosen null with a reason (not a forced pick)', () => {
  const opts = [{ action: 'run_into_space', viability: 'unknown' }];
  const ev = evaluatePredictions(predSet('build_up', opts), thought, 'GO', null);
  assert.equal(ev.chosen, null);
  assert.match(ev.chosen_reason, /no rankable option/);
});

test('set_piece: every open-play option is mismatch (routines rule)', () => {
  const opts = [{ action: 'pass', viability: 'viable' }];
  const ev = evaluatePredictions(predSet('set_piece', opts), thought, 'GO', null);
  assert.equal(ev.options[0].phase_fit, 'mismatch');
  assert.equal(ev.options[0].tier, 4);
});

test('restart pair states: every open-play option is mismatch (scripted risk, Law 2 pair)', () => {
  const opts = [{ action: 'pass', viability: 'viable' }];
  for (const phase of ['restart_taking', 'restart_defending']) {
    const ev = evaluatePredictions(predSet(phase, opts), thought, 'GO', null);
    assert.equal(ev.options[0].phase_fit, 'mismatch', `${phase} must mismatch open-play options`);
    assert.equal(ev.options[0].tier, 4);
  }
});

test('divergence with the recorded action is recorded, never hidden; agreement is recorded too', () => {
  const opts = [
    { action: 'pass', viability: 'viable' },
    { action: 'dribble', viability: 'risky' },
  ];
  const diverge = evaluatePredictions(predSet('build_up', opts), thought, 'GO', 'dribble');
  assert.equal(diverge.chosen, 'pass');
  assert.equal(diverge.divergence.type, 'diverge');
  assert.match(diverge.divergence.note, /NOT declared wrong/);
  const agree = evaluatePredictions(predSet('build_up', opts), thought, 'GO', 'pass');
  assert.equal(agree.divergence.type, 'agree');
});
