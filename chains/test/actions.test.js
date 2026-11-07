import test from 'node:test';
import assert from 'node:assert/strict';
import { buildChains } from '../chain-of-actions.js';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const load = (name) => JSON.parse(readFileSync(join(here, '..', '..', 'viewer-3d', 'timelines', name), 'utf8'));
const real = load('soccertrack-117093-real-cross-header-shot.json');
const sample = load('mu-bou-sample-buildup-10s.json');

test('real timeline: one chain, 8 nodes, ends at ball out, branches where teams change', () => {
  const { chains, nodes, summary } = buildChains(real);
  assert.equal(summary.events, 8);
  assert.equal(chains.length, 1);
  const c = chains[0];
  assert.equal(c.nodes.length, 8);
  assert.equal(c.end_reason, 'ball out');
  assert.deepEqual(c.teams, ['LEFT', 'RIGHT']);
  // Team changes: CROSS LEFT -> HEADER RIGHT, HEADER RIGHT -> PASS LEFT.
  assert.equal(c.branch_points.length, 2);
  assert.equal(nodes[1].id, c.branch_points[0]); // HEADER RIGHT_99
  assert.equal(nodes[2].id, c.branch_points[1]); // PASS LEFT_36
});

test('cross-team continuation: GK header falls to an opponent inside the same chain', () => {
  const { nodes } = buildChains(real);
  const header = nodes.find((n) => n.action === 'header');
  const next = nodes.find((n) => n.id === header.link.next_id);
  assert.equal(header.chain_id, next.chain_id, 'possession change is a branch, not a break');
  assert.equal(header.link.taken_branch, 'opponent-path');
  assert.deepEqual(header.link.not_taken_branch.path, 'retained-path');
  assert.equal(header.link.not_taken_branch.taken, false);
});

test('every node carries expectation, outcome, and a flag (never a bare flag)', () => {
  const { nodes } = buildChains(real);
  for (const n of nodes) {
    assert.ok(n.expectation && n.expectation.length > 0, `node ${n.id} needs an expectation`);
    assert.ok(n.outcome && typeof n.outcome === 'object', `node ${n.id} needs an outcome`);
    assert.ok(['success', 'failed', 'BLANK'].includes(n.flag), `node ${n.id} flag must be success/failed/BLANK`);
    assert.ok(n.entry_conditions && ['GO', 'BLOCKED', 'UNKNOWN'].includes(n.entry_conditions.verdict));
  }
});

test('NEXT_CARRIER_RULE: tracking outcome is read at the next event frame, not 0.1 s after', () => {
  const { nodes } = buildChains(real);
  // Header by the GK: 0.1 s later the ball is still nearest the GK,
  // but at the next event (LEFT pass) it is with LEFT — the header
  // fell to an opponent, so the outcome is 'lost'.
  const header = nodes.find((n) => n.action === 'header');
  assert.equal(header.outcome.kind, 'tracking');
  assert.equal(header.outcome.label, 'lost');
  assert.equal(header.outcome.next_carrier.team, 'LEFT');
  // Cross: at the next event (the header) the ball is with RIGHT_99.
  const cross = nodes.find((n) => n.action === 'cross');
  assert.equal(cross.outcome.label, 'lost');
  assert.equal(cross.outcome.next_carrier.id, 'RIGHT_99');
  // Drive that continues to a same-team pass stays 'retained'.
  const drive = nodes.find((n) => n.t === 7.32);
  assert.equal(drive.outcome.label, 'retained');
});

test('real timeline: shot flag BLANK (no xG/xGoT); cross flag BLANK (no flags-module record)', () => {
  const { nodes } = buildChains(real);
  const shot = nodes.find((n) => n.action === 'shot');
  assert.equal(shot.flag, 'BLANK');
  assert.match(shot.flag_blank_reason, /xG/);
  const cross = nodes.find((n) => n.action === 'cross');
  assert.equal(cross.flag, 'BLANK');
  assert.match(cross.flag_blank_reason, /no flags-module record/);
});

test('real timeline: CROSS at t=1.0 has ball null, so its gates are UNKNOWN (not BLOCKED)', () => {
  const { nodes } = buildChains(real);
  const cross = nodes.find((n) => n.action === 'cross');
  assert.equal(cross.entry_conditions.verdict, 'UNKNOWN');
  assert.deepEqual(cross.entry_conditions.blocking, []);
  const ballKnown = cross.entry_conditions.conditions.find((c) => c.id === 'ball_known');
  assert.equal(ballKnown.status, 'BLANK');
});

test('real timeline: both passes are final-third successes with GO gates', () => {
  const { nodes } = buildChains(real);
  const passes = nodes.filter((n) => n.action === 'pass');
  assert.equal(passes.length, 2);
  for (const p of passes) {
    assert.equal(p.flag, 'success');
    assert.equal(p.entry_conditions.verdict, 'GO');
  }
});

test('sample timeline: tackle node BLOCKED at tackle reach (ball 9.42 m away), no terminators', () => {
  const { chains, nodes, summary } = buildChains(sample);
  assert.equal(summary.events, 6);
  assert.equal(chains.length, 1);
  assert.equal(chains[0].end_reason, 'timeline-end');
  const tackle = nodes.find((n) => n.action === 'tackle');
  assert.equal(tackle.entry_conditions.verdict, 'BLOCKED');
  const link = tackle.entry_conditions.blocking.find((b) => b.condition === 'ball_within_tackle_reach');
  assert.ok(link);
  assert.ok(link.measured > 2.0, 'tackle is blocked because the ball is beyond reach');
});

test('sample timeline: chains continue across teams (tackle by BOU, next pass by MU, same chain)', () => {
  const { nodes } = buildChains(sample);
  const tackle = nodes.find((n) => n.action === 'tackle');
  const next = nodes.find((n) => n.id === tackle.link.next_id);
  assert.equal(tackle.chain_id, next.chain_id);
  assert.equal(tackle.link.taken_branch, 'opponent-path');
});
