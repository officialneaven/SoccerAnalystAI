import test from 'node:test';
import assert from 'node:assert/strict';
import { runPipeline, PIPELINE_ORDER } from '../pipeline.js';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const load = (name) => JSON.parse(readFileSync(join(here, '..', '..', 'viewer-3d', 'timelines', name), 'utf8'));

test('pipeline order is Danny\'s order: definitions -> conditions -> thought -> predictions -> evaluation -> actions -> evaluation state', () => {
  assert.deepEqual(PIPELINE_ORDER, [
    'definitions (DEFINITIONS.md + phase catalog)',
    'chain of conditions (which conditions hold right now)',
    'chain of thought (situation defined, framed by phase of play)',
    'chain of predictions (one prediction chain per option)',
    'evaluation (bridge: predicted outcomes judged against expectations)',
    'chain of actions (chosen action executed)',
    'whole evaluation state (loop input for the next situation)',
  ]);
});

test('real timeline: 8 loop iterations, each with all 7 links + loop note', () => {
  const res = runPipeline(load('soccertrack-117093-real-cross-header-shot.json'));
  assert.equal(res.iterations.length, 8);
  for (const it of res.iterations) {
    assert.ok(it.phase && it.conditions && it.thought && it.predictions && it.evaluation && it.action_node && it.evaluation_state, 'every iteration carries all pipeline links');
    assert.ok(it.evaluation_state.loop_note, 'every iteration carries its loop note');
    // Predictions correspond exactly to evaluated options: iterations
    // with an unknown situation (ball null: cross t=1.0, shot t=13.28,
    // out t=14.28) legitimately predict for ZERO options — weighing
    // options without a situation would invent a decision context.
    assert.equal(it.predictions.predictions.length, it.thought.evaluate.length, 'one prediction chain per evaluated option, none invented');
    // Evaluation never jumps: chosen comes from ranked options or is null with a reason.
    if (it.evaluation.chosen !== null) {
      assert.ok(it.evaluation.options.some((o) => o.option === it.evaluation.chosen && o.ranked));
    } else {
      assert.match(it.evaluation.chosen_reason, /no rankable option/);
    }
  }
  // Last iteration has no next situation; earlier ones do.
  assert.equal(res.iterations[7].evaluation_state.next_situation, null);
  assert.ok(res.iterations[0].evaluation_state.next_situation);
  // Phase is present (actor-team or match level) on every iteration.
  assert.ok(res.summary.phases_present.length > 0);
});

test('real timeline: phases at events are recorded before any chain output', () => {
  const res = runPipeline(load('soccertrack-117093-real-cross-header-shot.json'));
  assert.equal(res.phases_at_events.length, 8);
  for (const p of res.phases_at_events) {
    assert.ok(p.t !== undefined && p.actor && p.action && p.match_phases, 'phase record per event');
  }
});

test('sample timeline: 6 loop iterations, chains intact', () => {
  const res = runPipeline(load('mu-bou-sample-buildup-10s.json'));
  assert.equal(res.iterations.length, 6);
  assert.equal(res.chains.length, 1);
});
