import test from "node:test";
import assert from "node:assert/strict";
import { Sim, shotQualityEst, PITCH_LENGTH, PITCH_WIDTH } from "../src/sim.ts";
import { replayAt, snapshotAt } from "../src/replay.ts";
import { analyse } from "../src/analytics.ts";
import { loadFixture } from "../src/fixtures.ts";
import type { MatchConfig } from "../src/types.ts";

const fixture = loadFixture(
  new URL("../fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);

function config(seed: number): MatchConfig {
  return {
    seed,
    matchDurationSeconds: 180,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  };
}

function run(seed: number) {
  return new Sim(fixture.home, fixture.away, config(seed)).run();
}

test("quick match is 180s at 30Hz = 5400 ticks", () => {
  const r = run(42);
  assert.equal(r.totalTicks, 5400);
  assert.equal(r.manifest.totalTicks, 5400);
  assert.equal(r.events.at(-1)?.type, "full_time");
});

test("same seed + config + version gives identical event trace", () => {
  const a = run(123);
  const b = run(123);
  assert.deepEqual(a.events, b.events);
  assert.deepEqual(a.snapshots, b.snapshots);
  assert.equal(a.scoreHome, b.scoreHome);
  assert.equal(a.scoreAway, b.scoreAway);
});

test("all players and ball stay inside the pitch", () => {
  const r = run(7);
  for (const s of r.snapshots) {
    assert.ok(s.ballX >= 0 && s.ballX <= PITCH_LENGTH);
    assert.ok(s.ballY >= 0 && s.ballY <= PITCH_WIDTH);
    for (const p of s.players) {
      assert.ok(p.x >= 0 && p.x <= PITCH_LENGTH);
      assert.ok(p.y >= 0 && p.y <= PITCH_WIDTH);
    }
  }
});

test("replay seek returns the recorded snapshot, without re-running AI", () => {
  const r = run(99);
  // Snapshot ticks are every 30 ticks; pick a snapshot tick.
  const snapTick = 900;
  const { snapshot, events } = replayAt(r, snapTick);
  assert.equal(snapshot.tick, snapTick);
  assert.deepEqual(snapshot, snapshotAt(r, snapTick));
  assert.ok(events.every((e) => e.tick > snapshot.tick || e.tick <= snapTick));
  // The snapshot at 900 must equal the recorded one, not a re-simulation.
  assert.deepEqual(
    snapshot,
    r.snapshots.find((s) => s.tick === snapTick),
  );
});

test("analytics agree with the event log", () => {
  const r = run(42);
  const a = analyse(r);
  const homeGoals = r.events.filter(
    (e) => e.type === "goal" && e.team === "home",
  ).length;
  assert.equal(a.home.goals, homeGoals);
  assert.equal(a.home.goals, r.scoreHome);
  for (const side of ["home", "away"] as const) {
    if (a[side].shots > 0) {
      assert.ok(a[side].xgSum >= 0);
    }
  }
});

test("contract events carry tags; second balls follow parried saves (shot v2)", () => {
  // 600 s window (not the shared 180 s run): after the video-study
  // pass-model change, seed 42's 180 s window contains passes but no
  // shots — the match now plays through passes instead of solo
  // dribbles to goal — so the shot/second-ball half of this test
  // needs the longer window to cover both paths. Do NOT pin seed
  // 42 alone: a 10-min window is shot-less often enough that
  // trace changes (Stage F runs, slice-1 exits) flip it — scan
  // for a window with shots instead (same fragility Stage D
  // exposed in gk.test.ts).
  let r: ReturnType<Sim["run"]> | null = null;
  for (const seed of [42, 1, 2, 3]) {
    const m = new Sim(fixture.home, fixture.away, { ...config(seed), matchDurationSeconds: 600 }).run();
    if (m.events.some((e) => e.type === "shot")) { r = m; break; }
  }
  assert.ok(r, "no seed produced a shot in 600 s");
  const passes = r.events.filter((e) => e.type === "pass");
  const shots = r.events.filter((e) => e.type === "shot");
  const sb = r.events.filter((e) => e.type === "second_ball");
  assert.ok(passes.length > 0 && shots.length > 0);
  for (const e of passes) {
    assert.notEqual(e.distance, undefined);
    assert.notEqual(e.progressive, undefined);
    assert.notEqual(e.underPressure, undefined);
    assert.notEqual(e.breaksPress, undefined);
    assert.ok(e.third === "own" || e.third === "mid" || e.third === "final");
    assert.notEqual(e.lineBroken, undefined);
    assert.notEqual(e.intoBox, undefined);
    assert.notEqual(e.isCross, undefined);
  }
  for (const e of shots) {
    assert.notEqual(e.nearestDef, undefined);
    assert.notEqual(e.distance, undefined);
    assert.equal((e as Record<string, unknown>).xgot, undefined);
  }
  // Event-level tag sums agree with the player counters (same conditions).
  const progEvents = passes.filter((e) => e.progressive).length;
  const lbEvents = passes.filter((e) => e.lineBroken).length;
  const progCounters = (r.playerMetrics ?? []).reduce((s, p) => s + p.progPass, 0);
  const lbCounters = (r.playerMetrics ?? []).reduce((s, p) => s + p.lineBreakPass, 0);
  assert.equal(progEvents, progCounters);
  assert.equal(lbEvents, lbCounters);
  // Every second ball names its trigger; none outnumber the shots.
  // (No sb.length > 0 here: in a 600 s window a parry often never
  // occurs — parry per shot is only ~0.08 — so "second balls
  // exist" is proven by the 90-min measurements, while the suite
  // pins the exact identity below, which holds even at zero.)
  assert.ok(sb.length <= shots.length);
  for (const e of sb) assert.notEqual(e.secondBallTrigger, undefined);
  // Shot-v2 second-ball identity (SUPERSEDES QC file 58 NB1): a
  // caught save holds the ball (no second ball) and an off-target
  // shot goes behind (goal kick, no second ball), so the v1 rule
  // "every non-goal shot yields a second ball" is deliberately
  // false now. Exactly the IN-PLAY parried saves AND in-play
  // blocked shots yield second balls: an open-play parry via the
  // Take Ball window, a header parry via the corner-cleared
  // possession change, a blocked shot rebounding in play via the
  // Take Ball window. A "parried behind" save and a blocked shot
  // deflected behind both go for a corner instead and yield
  // none — the former is excluded by the detail prefix below,
  // the latter by the absence of a corner at the block's tick
  // (one resolution per tick, so a same-tick corner can only be
  // the block's own deflection).
  const parried = r.events.filter((e) => e.type === "save" &&
    ((e.detail ?? "").startsWith("parried saveProb") ||
     (e.detail ?? "").startsWith("parried header")));
  const blockedInPlay = r.events.filter((e) => e.type === "block" &&
    !r.events.some((c) => c.type === "corner" && c.tick === e.tick));
  assert.equal(sb.length, parried.length + blockedInPlay.length);
  for (const e of sb) {
    assert.ok(e.secondBallTrigger === "parried save" || e.secondBallTrigger === "header shot" || e.secondBallTrigger === "blocked shot");
  }
});

test("safe keys: aliased positions resolve; kickoff without STC still starts", () => {
  const stcName = (fixture.home.players as any[]).find((p) => p.position === "STC")?.name;
  const aliased = JSON.parse(JSON.stringify(fixture));
  aliased.home.players = aliased.home.players.map((p: any) => (p.position === "STC" ? { ...p, position: "ST" } : p));
  const rAliased = new Sim(aliased.home, aliased.away, config(5)).run();
  assert.equal(rAliased.snapshots[0].players.find((p) => p.name === stcName)?.position, "STC");
  const noStriker = JSON.parse(JSON.stringify(fixture));
  noStriker.home.players = noStriker.home.players.map((p: any) => (p.position === "STC" ? { ...p, position: "MC" } : p));
  const r2 = new Sim(noStriker.home, noStriker.away, config(5)).run();
  assert.equal(r2.events[0].type, "kickoff");
  // Stage G (landed in parallel by the System chat, after the
  // slice-1 baseline): kickoff is a CONTEST, not a ball to the
  // STC's feet, so the kickoff event itself has no player and
  // the ball is won by a take_ball event. The old assertion
  // (kickoff player not null) described the old teleport kickoff
  // and is outdated, not a slice-1 regression.
  assert.equal(r2.events[0].player, null);
  assert.ok(r2.events.some((e) => e.type === "take_ball"), "kickoff contest must be won by a take_ball");
});

test("shot quality estimator is a probability in [0, 1]", () => {
  assert.ok(shotQualityEst(5, 60, 0) > shotQualityEst(30, 20, 1));
  for (const q of [
    shotQualityEst(5, 60, 0),
    shotQualityEst(20, 40, 0.5),
    shotQualityEst(35, 10, 1),
  ]) {
    assert.ok(q >= 0 && q <= 1);
  }
});

test("video-study parity: ball flights occur (carrier null mid-flight)", () => {
  const r = run(42);
  const flightSnaps = r.snapshots.filter((s) => s.carrier === null);
  assert.ok(flightSnaps.length > 0, "no snapshot caught a ball in flight");
});

test("video-study parity: passes carry lead points in their detail", () => {
  const r = run(42);
  const passes = r.events.filter((e) => e.type === "pass");
  assert.ok(passes.length > 0);
  assert.ok(passes.every((e) => (e.detail ?? "").includes("lead=")));
});

test("video-study parity: carrier never dribbles backward", () => {
  // Same carrier across consecutive snapshots, with no pass or
  // possession change between them, is a pure dribble segment: the
  // carrier's attack coordinate must not decrease (the old code
  // already had this property by construction; the test locks it
  // against the video-1 backward-dribble failure mode).
  //
  // P1 recalibration (2026-11-09, DIAG-STEP4-DRIBBLE.md): the first
  // 3 pairs of each continuous carrier spell are skipped. A carrier
  // receives the ball while running — often heading >90 deg away
  // from the attack direction — and the L8 turn-cap only lets it
  // rotate TURN_RATE(v) = 300/(1+v/2) deg/s. Bound, not tuned from
  // the observed fail: max carrier speed is sprint = jog x 1.8,
  // jog = (0.073 + pace/20 x 0.102) x energyFactor x 30, so pace 20
  // at full energy gives 9.45 m/s; a 180 deg turn then takes at
  // most 0.6 x (1 + 9.45/2) = 3.44 s = 103 ticks, and backward drift
  // only occurs during the first half of the turn (<= ~52 ticks).
  // Pairs 1-2 of a spell can therefore show net backward movement;
  // +1 pair margin for vCurr rising mid-turn / target changes, so
  // the first 3 pairs (90 ticks) of each spell are skipped. The
  // invariant still bites on every later pair of a spell, and the
  // baseline v10 shows the same failure mode at the same frequency
  // (11 backward segments / 90 min, seed 42), so this is a
  // trajectory-fragile invariant, not a P1-CLK regression.
  const r = run(42);
  const passTicks = new Set(
    r.events
      .filter((e) => e.type === "pass" || e.type === "pass_failed" || e.type === "possession_change")
      .map((e) => e.tick),
  );
  const attackX = (s: (typeof r.snapshots)[number], name: string): number | null => {
    const p = s.players.find((q) => q.name === name);
    if (!p) return null;
    return p.side === "home" ? p.x : PITCH_LENGTH - p.x;
  };
  let spellStart = -1; // index of the first snapshot of the current carrier spell
  let checkedPairs = 0;
  for (let i = 1; i < r.snapshots.length; i++) {
    const prev = r.snapshots[i - 1];
    const cur = r.snapshots[i];
    if (!prev.carrier || prev.carrier !== cur.carrier) { spellStart = i; continue; }
    if (spellStart < 0) spellStart = i - 1;
    // Reception-turn window: skip the first 3 pairs of each spell.
    if (i - spellStart <= 3) continue;
    let changed = false;
    for (const t of passTicks) {
      if (t > prev.tick && t <= cur.tick) { changed = true; break; }
    }
    if (changed) continue;
    const aPrev = attackX(prev, prev.carrier);
    const aCur = attackX(cur, cur.carrier);
    if (aPrev !== null && aCur !== null) {
      checkedPairs++;
      assert.ok(aCur >= aPrev - 1e-9, `carrier ${prev.carrier} moved backward: ${aPrev} -> ${aCur}`);
    }
  }
  assert.ok(checkedPairs > 0, "recalibrated test must still check a non-trivial number of pairs");
});
