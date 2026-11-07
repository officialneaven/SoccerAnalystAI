import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PHASES, PAIR_CATALOG, PHASE_LENS, phaseLens, detectPhaseForTeam, detectMatchPhase,
  readPassThroughPhase, assertAsymmetricPair, validatePairsOverTimeline,
  TRANSITION_WINDOW_S,
} from '../phase-of-play.js';
import { makeTimeline, P } from './helpers.js';

// Timeline helper with several frames: frames is a list of
// {t, ball, players}. Ball null means no trusted position.
function multiTimeline(frames, events = []) {
  return {
    meta: { version: 'timeline-v1', kind: 'TEST_SYNTHETIC', teams: { HOME: 'home', AWAY: 'away' } },
    players: [],
    events,
    frames: frames.map((f) => ({
      t: f.t,
      phase: f.phase || 'build_up',
      ball: f.ball === undefined ? null : f.ball,
      players: (f.players || []).map((p) => ({ id: p.id, team: p.team, x: p.x, z: p.z, speed_m_s: 0, heading_deg: 0, anim: 'Idle.fbx' })),
    })),
  };
}

const here = dirname(fileURLToPath(import.meta.url));
const realTimeline = JSON.parse(readFileSync(join(here, '..', '..', 'viewer-3d', 'timelines', 'soccertrack-117093-real-cross-header-shot.json'), 'utf8'));
const sampleTimeline = JSON.parse(readFileSync(join(here, '..', '..', 'viewer-3d', 'timelines', 'mu-bou-sample-buildup-10s.json'), 'utf8'));

test('catalog: 10 states, every PAIR_CATALOG pair asymmetric, no (X,X), full lens per state; low/mid/high block split still RESERVED', () => {
  const ids = PHASES.map((p) => p.id);
  assert.deepEqual(ids, ['build_up', 'progression', 'final_third', 'attacking_transition', 'defensive_transition', 'defensive_organization', 'contest_press', 'contest_shield', 'restart_taking', 'restart_defending']);
  assert.ok(!ids.includes('set_piece'), 'set_piece is SUPERSEDED — detection never returns it');
  assert.ok(!ids.some((id) => id.includes('block')), 'low/mid/high block split is RESERVED, not in the catalog');
  for (const entry of PAIR_CATALOG) {
    assert.notEqual(entry.sides[0], entry.sides[1], `pair ${entry.sides} must be asymmetric (Law 2)`);
    assert.ok(ids.includes(entry.sides[0]) && ids.includes(entry.sides[1]), `pair sides must be catalog states: ${entry.sides}`);
  }
  assert.ok(!PAIR_CATALOG.some((e) => e.sides[0] === 'attacking_transition' && e.sides[1] === 'defensive_organization'), '(attacking_transition, defensive_organization) is impossible by the window definitions and must not be listed');
  for (const p of PHASES) {
    const lens = phaseLens(p.id);
    assert.ok(lens && lens.risk_acceptance && lens.pass_guidance && lens.press_guidance && lens.tackle_guidance, `phase ${p.id} needs a full lens`);
  }
  // Legacy string still resolves (scripted) instead of crashing.
  assert.equal(phaseLens('set_piece').risk_acceptance, 'scripted');
});

test('zone phases: own -> build_up, mid -> progression, final -> final_third (possession team)', () => {
  // HOME carrier (ball at feet) in each third. HOME attacks +x:
  // attackX = x + 55. Own third: x < -18.3; mid: -18.3..18.3; final: > 18.3.
  const mk = (x) => multiTimeline([{ t: 0, ball: { x, z: 0 }, players: [P('HOME_10', 'HOME', x, 0), P('AWAY_9', 'AWAY', 40, 0)] }]);
  assert.equal(detectPhaseForTeam(mk(-40), 0, 'HOME').phase, 'build_up');
  assert.equal(detectPhaseForTeam(mk(0), 0, 'HOME').phase, 'progression');
  assert.equal(detectPhaseForTeam(mk(40), 0, 'HOME').phase, 'final_third');
});

test('transition window: regain + advancing within 5 s -> attacking_transition (possession) + defensive_transition (loser); after 5 s -> settled', () => {
  // t=0: AWAY carrier at x=-20. t=1: HOME carrier at x=0 (regain).
  // t=2: HOME carrier at x=10 (advanced 10 > 2). t=7: HOME carrier at x=12.
  const tl = multiTimeline([
    { t: 0, ball: { x: -20, z: 0 }, players: [P('AWAY_9', 'AWAY', -20, 0), P('HOME_10', 'HOME', -10, 0)] },
    { t: 1, ball: { x: 0, z: 0 }, players: [P('HOME_10', 'HOME', 0, 0), P('AWAY_9', 'AWAY', -5, 0)] },
    { t: 2, ball: { x: 10, z: 0 }, players: [P('HOME_10', 'HOME', 10, 0), P('AWAY_9', 'AWAY', 0, 0)] },
    { t: 7, ball: { x: 12, z: 0 }, players: [P('HOME_10', 'HOME', 12, 0), P('AWAY_9', 'AWAY', 5, 0)] },
  ]);
  assert.equal(detectPhaseForTeam(tl, 2, 'HOME').phase, 'attacking_transition');
  assert.equal(detectPhaseForTeam(tl, 2, 'AWAY').phase, 'defensive_transition');
  assert.equal(detectPhaseForTeam(tl, 7, 'HOME').phase, 'progression'); // ballAX 67 -> mid, window expired
  assert.equal(detectPhaseForTeam(tl, 7, 'AWAY').phase, 'defensive_organization');
  assert.equal(TRANSITION_WINDOW_S, 5.0);
});

test('in-window but NOT advancing -> zone phase, not transition (file 61 rule)', () => {
  const tl = multiTimeline([
    { t: 0, ball: { x: -20, z: 0 }, players: [P('AWAY_9', 'AWAY', -20, 0), P('HOME_10', 'HOME', -10, 0)] },
    { t: 1, ball: { x: 0, z: 0 }, players: [P('HOME_10', 'HOME', 0, 0), P('AWAY_9', 'AWAY', -5, 0)] },
    { t: 2, ball: { x: 0.5, z: 0 }, players: [P('HOME_10', 'HOME', 0.5, 0), P('AWAY_9', 'AWAY', -5, 0)] },
  ]);
  // Advanced only 0.5 m (< 2 m): settled zone phase (mid -> progression).
  assert.equal(detectPhaseForTeam(tl, 2, 'HOME').phase, 'progression');
});

test('LAW 1 (no inverse inference): defender state does not track the attacker label — same own history, different opponent zone, same defensive state', () => {
  // AWAY never carries in either timeline (no loss observed) -> AWAY
  // is defensive_organization in both, even though HOME's phase
  // differs (build_up vs final_third). AWAY's state comes from
  // AWAY's own history, not from negating HOME's label.
  const mk = (x) => multiTimeline([{ t: 0, ball: { x, z: 0 }, players: [P('HOME_10', 'HOME', x, 0), P('AWAY_9', 'AWAY', 40, 0)] }]);
  const a = mk(-40);
  const b = mk(40);
  assert.equal(detectPhaseForTeam(a, 0, 'HOME').phase, 'build_up');
  assert.equal(detectPhaseForTeam(b, 0, 'HOME').phase, 'final_third');
  assert.equal(detectPhaseForTeam(a, 0, 'AWAY').phase, 'defensive_organization');
  assert.equal(detectPhaseForTeam(b, 0, 'AWAY').phase, 'defensive_organization');
});

test('LAW 2 enforcement: assertAsymmetricPair throws on a duplicate, allows BLANK', () => {
  assert.throws(() => assertAsymmetricPair({ HOME: 'build_up', AWAY: 'build_up' }), /PHASE PAIR VIOLATION/);
  assert.equal(assertAsymmetricPair({ HOME: 'build_up', AWAY: 'defensive_organization' }), true);
  assert.equal(assertAsymmetricPair({ HOME: null, AWAY: null }), true); // BLANK is not a state
});

test('LAW 2 + LAW 3/4: dead ball is the restart pair (never set_piece for both); throw-in -> build-up FIRST, then switch at the next event; restarts never open transition', () => {
  // HOME puts it out at t=5 (OUT actor HOME_10 -> AWAY takes it).
  // Throw-in by AWAY_9 at t=6 (deep: ball x=30). Pass by AWAY_9 at
  // t=7 with the ball in AWAY's final third (x=-30 -> attackX 85).
  const tl = multiTimeline([
    { t: 4, ball: { x: 20, z: 0 }, players: [P('HOME_10', 'HOME', 20, 0), P('AWAY_9', 'AWAY', 25, 0)] },
    { t: 5, ball: { x: 30, z: 0 }, players: [P('HOME_10', 'HOME', 30, 0), P('AWAY_9', 'AWAY', 35, 0)] },
    { t: 6, ball: { x: 30, z: 0 }, players: [P('AWAY_9', 'AWAY', 30, 0), P('HOME_10', 'HOME', 35, 0)] },
    { t: 7, ball: { x: -30, z: 0 }, players: [P('AWAY_9', 'AWAY', -30, 0), P('HOME_10', 'HOME', -20, 0)] },
    { t: 8, ball: { x: -35, z: 0 }, players: [P('AWAY_9', 'AWAY', -35, 0), P('HOME_10', 'HOME', -20, 0)] },
  ], [
    { t: 5, player: 'HOME_10', action: 'out' },
    { t: 6, player: 'AWAY_9', action: 'throw in' },
    { t: 7, player: 'AWAY_9', action: 'pass' },
  ]);
  // Dead ball between out and throw-in: asymmetric restart pair.
  assert.equal(detectPhaseForTeam(tl, 5.5, 'AWAY').phase, 'restart_taking');
  assert.equal(detectPhaseForTeam(tl, 5.5, 'HOME').phase, 'restart_defending');
  const deadPair = detectMatchPhase(tl, 5.5);
  assert.equal(deadPair.asymmetric_ok, true);
  assert.deepEqual(deadPair.pair, { HOME: 'restart_defending', AWAY: 'restart_taking' });
  // Post-restart window (throw-in at 6, no next event yet at 6.5):
  // AWAY enters BUILD_UP even though the ball is deep (x=30) — the
  // entry state, not the destination. NOT final_third, NOT transition.
  assert.equal(detectPhaseForTeam(tl, 6.5, 'AWAY').phase, 'build_up');
  assert.equal(detectPhaseForTeam(tl, 6.5, 'HOME').phase, 'defensive_organization');
  // The switch: at 7.5 (after the pass at 7, the next event) the
  // restart flip is excluded from regain/loss, so AWAY reads its
  // ZONE phase (final_third, ball attackX 85) — never a transition
  // faked by the restart.
  assert.equal(detectPhaseForTeam(tl, 7.5, 'AWAY').phase, 'final_third');
  assert.notEqual(detectPhaseForTeam(tl, 7.5, 'AWAY').phase, 'attacking_transition');
  assert.equal(detectPhaseForTeam(tl, 7.5, 'HOME').phase, 'defensive_organization');
});

test('LAW 4: goal kick = build-up first, same chain as throw-in (stoppage -> dead-ball pair -> execution -> build-up -> switch)', () => {
  // AWAY puts it over the goal line at t=4.5 (OUT actor AWAY_9 ->
  // HOME takes the goal kick). Goal kick executed by HOME_GK at
  // t=5. Pass by HOME_10 at t=6 with the ball in HOME's final third.
  const tl = multiTimeline([
    { t: 4, ball: { x: -40, z: 0 }, players: [P('HOME_10', 'HOME', -40, 0), P('AWAY_9', 'AWAY', -30, 0)] },
    { t: 4.5, ball: { x: -48, z: 0 }, players: [P('AWAY_9', 'AWAY', -48, 0), P('HOME_10', 'HOME', -40, 0)] },
    { t: 5, ball: { x: -45, z: 0 }, players: [P('HOME_GK', 'HOME', -45, 0), P('AWAY_9', 'AWAY', -30, 0)] },
    { t: 6, ball: { x: 40, z: 0 }, players: [P('HOME_10', 'HOME', 40, 0), P('AWAY_9', 'AWAY', 30, 0)] },
    { t: 7, ball: { x: 42, z: 0 }, players: [P('HOME_10', 'HOME', 42, 0), P('AWAY_9', 'AWAY', 30, 0)] },
  ], [
    { t: 4.5, player: 'AWAY_9', action: 'out' },
    { t: 5, player: 'HOME_GK', action: 'goal kick' },
    { t: 6, player: 'HOME_10', action: 'pass' },
  ]);
  // Dead ball between out and goal kick: HOME takes it.
  assert.equal(detectPhaseForTeam(tl, 4.8, 'HOME').phase, 'restart_taking');
  assert.equal(detectPhaseForTeam(tl, 4.8, 'AWAY').phase, 'restart_defending');
  // Post-restart (goal kick executed at 5): HOME build_up (entry
  // state, Law 4), not a zone jump, not a transition.
  assert.equal(detectPhaseForTeam(tl, 5.5, 'HOME').phase, 'build_up');
  assert.equal(detectPhaseForTeam(tl, 5.5, 'AWAY').phase, 'defensive_organization');
  // The switch (after the pass at 6): HOME reads its ZONE phase
  // (final_third, ball attackX 95) — the restart flip is excluded
  // from regain/loss, so no faked transition.
  assert.equal(detectPhaseForTeam(tl, 6.5, 'HOME').phase, 'final_third');
  assert.notEqual(detectPhaseForTeam(tl, 6.5, 'HOME').phase, 'attacking_transition');
  assert.equal(detectPhaseForTeam(tl, 6.5, 'AWAY').phase, 'defensive_organization');
});

test('LAW 5: loose ball after a header -> asymmetric contest pair (press vs shield), identified from closing/distances', () => {
  // AWAY heads at t=1 (ball at AWAY_9, x=0). Ball goes loose: at
  // t=1.6 the ball is at x=10, HOME_10 at 14 (dist 4, closing from
  // 10 at t=1.2), AWAY_9 at 0 (dist 10, not closing). HOME presses.
  const tl = multiTimeline([
    { t: 0, ball: { x: -20, z: 0 }, players: [P('AWAY_9', 'AWAY', -20, 0), P('HOME_10', 'HOME', -10, 0)] },
    { t: 1, ball: { x: 0, z: 0 }, players: [P('AWAY_9', 'AWAY', 0, 0), P('HOME_10', 'HOME', -5, 0)] },
    { t: 1.2, ball: { x: 5, z: 0 }, players: [P('AWAY_9', 'AWAY', 0, 0), P('HOME_10', 'HOME', 15, 0)] },
    { t: 1.6, ball: { x: 10, z: 0 }, players: [P('AWAY_9', 'AWAY', 0, 0), P('HOME_10', 'HOME', 14, 0)] },
  ], [
    { t: 1, player: 'AWAY_9', action: 'header' },
  ]);
  // Before the contest delay (0.2 s after the header): not contest yet.
  assert.equal(detectPhaseForTeam(tl, 1.2, 'AWAY').phase, 'progression');
  // Contest moment: asymmetric pair, never "both contesting".
  assert.equal(detectPhaseForTeam(tl, 1.6, 'HOME').phase, 'contest_press');
  assert.equal(detectPhaseForTeam(tl, 1.6, 'AWAY').phase, 'contest_shield');
  const m = detectMatchPhase(tl, 1.6);
  assert.equal(m.asymmetric_ok, true);
  assert.deepEqual(m.pair, { HOME: 'contest_press', AWAY: 'contest_shield' });
  assert.equal(m.possession_team, null); // nobody possesses a loose ball
});

test('LAW 5: contest evidence that does not separate the teams -> BLANK + unnamed observation, never a forced label', () => {
  // Same header, but at t=1.6 both teams sit 10 m from the ball and
  // neither player's distance to the ball's current spot shrank.
  const tl = multiTimeline([
    { t: 0, ball: { x: -20, z: 0 }, players: [P('AWAY_9', 'AWAY', -20, 0), P('HOME_10', 'HOME', -10, 0)] },
    { t: 1, ball: { x: 0, z: 0 }, players: [P('AWAY_9', 'AWAY', 0, 0), P('HOME_10', 'HOME', -5, 0)] },
    { t: 1.2, ball: { x: 5, z: 0 }, players: [P('AWAY_9', 'AWAY', 0, 0), P('HOME_10', 'HOME', 20, 0)] },
    { t: 1.6, ball: { x: 10, z: 0 }, players: [P('AWAY_9', 'AWAY', 0, 0), P('HOME_10', 'HOME', 20, 0)] },
  ], [
    { t: 1, player: 'AWAY_9', action: 'header' },
  ]);
  const res = detectPhaseForTeam(tl, 1.6, 'HOME');
  assert.equal(res.phase, null);
  assert.ok(res.unnamed_observation, 'unseparated contest must leave an evidence record, not a label');
  assert.equal(res.unnamed_observation.kind, 'contest_unseparated');
});

test('ball null at the moment -> phase BLANK (never guessed)', () => {
  const tl = multiTimeline([
    { t: 0, ball: { x: 0, z: 0 }, players: [P('HOME_10', 'HOME', 0, 0)] },
    { t: 1, ball: null, players: [P('HOME_10', 'HOME', 0, 0)] },
  ]);
  const res = detectPhaseForTeam(tl, 1, 'HOME');
  assert.equal(res.phase, null);
  assert.match(res.blank_reason, /ball/);
});

test('readPassThroughPhase (T1 DECIDED 2026-10-31): phase RECLASSIFIES the class; base preserved as class_file61', () => {
  // (a) Danny's anchor: lateral final-third pass under pressure,
  // not advancing -> class becomes escape, base preserved, reason recorded.
  const pressured = { file61Class: 'final-third', underPressure: true, advancing: false };
  const r = readPassThroughPhase(pressured, 'final_third');
  assert.equal(r.class, 'escape');
  assert.equal(r.reading, 'escape');
  assert.equal(r.class_file61, 'final-third'); // base NEVER dropped
  assert.equal(r.reclassified, true);
  assert.match(r.reclass_reason, /T1 anchor/);
  assert.match(r.explanation, /T1/);
  // (b) Build-up circulation stays circulation.
  const lateral = { file61Class: 'circulation', underPressure: false, advancing: false };
  const b = readPassThroughPhase(lateral, 'build_up');
  assert.equal(b.class, 'circulation');
  assert.equal(b.reclassified, false);
  // (c) Advancing final-third pass under pressure does NOT become
  // escape — it attempts penetration, not survival.
  const adv = readPassThroughPhase({ file61Class: 'final-third', underPressure: true, advancing: true }, 'final_third');
  assert.equal(adv.class, 'final-third');
  assert.equal(adv.reclassified, false);
  assert.match(adv.reclass_reason, /penetration/);
  // (d) Restart/contest behavior unchanged (class preserved).
  assert.equal(readPassThroughPhase({ file61Class: 'circulation', underPressure: false, advancing: false }, 'restart_taking').reading, 'routine');
  const rt = readPassThroughPhase({ file61Class: 'circulation', underPressure: false, advancing: false }, 'restart_taking');
  assert.equal(rt.class, 'circulation');
  assert.equal(rt.reclassified, false);
  const c = readPassThroughPhase({ file61Class: 'circulation', underPressure: false, advancing: false }, 'contest_press');
  assert.equal(c.reading, 'unclassified');
  assert.equal(c.class, 'circulation');
  assert.equal(c.class_file61, 'circulation');
  // (e) Defensive-phase pass still flagged mismatch, class preserved.
  const m = readPassThroughPhase({ file61Class: 'circulation', underPressure: false, advancing: false }, 'defensive_organization');
  assert.equal(m.reading, 'mismatch');
  assert.equal(m.class, 'circulation');
  assert.equal(m.reclassified, false);
});

test('reclassification mapping: counter window, probing, null base, functional classes', () => {
  // Counter window: advancing pass functions as counter opening.
  const t = readPassThroughPhase({ file61Class: 'progression', underPressure: false, advancing: true }, 'attacking_transition');
  assert.equal(t.class, 'transition');
  assert.equal(t.reading, 'transition');
  assert.equal(t.reclassified, true);
  // Non-advancing pass in the counter window does not open it.
  const t2 = readPassThroughPhase({ file61Class: 'circulation', underPressure: false, advancing: false }, 'attacking_transition');
  assert.equal(t2.class, 'circulation');
  assert.equal(t2.reclassified, false);
  // Final-third non-advancing WITHOUT pressure is probing, not survival.
  const p = readPassThroughPhase({ file61Class: 'final-third', underPressure: false, advancing: false }, 'final_third');
  assert.equal(p.class, 'final-third');
  assert.equal(p.reclassified, false);
  // Functional classes are never overridden by phase.
  assert.equal(readPassThroughPhase({ file61Class: 'escape', underPressure: true, advancing: false }, 'final_third').class, 'escape');
  assert.equal(readPassThroughPhase({ file61Class: 'transition', underPressure: false, advancing: true }, 'progression').class, 'transition');
  // Null base -> null class, never guessed.
  const n = readPassThroughPhase({ file61Class: null, underPressure: true, advancing: false }, 'final_third');
  assert.equal(n.class, null);
  assert.equal(n.class_file61, null);
  assert.equal(n.reclassified, false);
  // Unknown phase -> base preserved.
  const u = readPassThroughPhase({ file61Class: 'progression', underPressure: false, advancing: true }, 'no_such_phase');
  assert.equal(u.class, 'progression');
  assert.equal(u.reclassified, false);
});

test('detectMatchPhase returns the asymmetric pair (Law 2) + possession team', () => {
  const tl = multiTimeline([
    { t: 0, ball: { x: 0, z: 0 }, players: [P('HOME_10', 'HOME', 0, 0), P('AWAY_9', 'AWAY', 10, 0)] },
  ]);
  const m = detectMatchPhase(tl, 0);
  assert.equal(m.possession_team, 'HOME');
  assert.equal(m.asymmetric_ok, true);
  assert.deepEqual(m.pair, { HOME: 'progression', AWAY: 'defensive_organization' });
});

test('LAW 2 validation on real + sample timelines: zero duplicate pairs at EVERY frame', () => {
  const real = validatePairsOverTimeline(realTimeline);
  assert.equal(real.frames_checked, 155);
  assert.equal(real.violation_count, 0, `real timeline must have zero duplicate pairs, got: ${JSON.stringify(real.violations.slice(0, 3))}`);
  assert.ok(real.blank_frames > 0, 'ball-null frames must still be BLANK, not forced');
  const sample = validatePairsOverTimeline(sampleTimeline);
  assert.equal(sample.frames_checked, 101);
  assert.equal(sample.violation_count, 0, `sample timeline must have zero duplicate pairs, got: ${JSON.stringify(sample.violations.slice(0, 3))}`);
});
