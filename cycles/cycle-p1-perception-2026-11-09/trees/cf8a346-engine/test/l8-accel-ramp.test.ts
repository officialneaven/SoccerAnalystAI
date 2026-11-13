// L8 accel ramp — behaviour tests (DRAFT-L8 v8, §11).
// Mechanism tests (01a/01b/02a/02b/03a/03b/05a/06b) must FAIL on the
// control build (L5b+§1+§2+§3, no ramp) and PASS on L8 — T-L8-00.
// Guard tests (07a/08a/08b/08c) assert §10 NOT-CHANGED invariants:
// they PASS on control by design (the invariant already holds there)
// and must keep passing on L8; a guard failing on L8 is a regression.
import test from "node:test";
import assert from "node:assert/strict";
import { Sim } from "../src/sim.ts";
import { loadFixture } from "../src/fixtures.ts";
import { computeLeadPoint, jogSpeedMS, sprintSpeedMS } from "../src/pass.ts";
import type { MatchConfig } from "../src/types.ts";

const fixture = loadFixture(
  new URL("../fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
function config(seed: number, seconds = 5400): MatchConfig {
  return {
    seed,
    matchDurationSeconds: seconds,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  };
}
function newSim(seed = 42): any {
  return new Sim(fixture.home, fixture.away, config(seed));
}
function player(sim: any, name: string): any {
  return sim.players.find((p: any) => p.input.name === name);
}
// Amad: pace 16, acc 16 — jog cap 4.64 ≥ 4.5 (pace-15 jog cap 4.485
// never reaches the 4.5 threshold, so a pace-15 player cannot be
// the jog-cap test subject). vTop 8.35, tau 1.24.
const AMAD = "Amad";
// Benjamin Šeško: pace 17, acc 15. Kobbie Mainoo: home MC carrier.
const SESKO = "Benjamin Šeško";
const MAINOO = "Kobbie Mainoo";

// ---------------------------------------------------------------- T-L8-01a
// Velocity state init + episode gating (DRAFT §4.1/§4.2 step 2).
test("T-L8-01a: velocity state inits at 0/null and resets at kickoff", () => {
  const sim = newSim();
  const p = player(sim, AMAD);
  assert.equal(p.vCurr, 0, "vCurr init 0");
  assert.equal(p.headingCurr, null, "headingCurr init null");
  assert.equal(p.prevDist, 0, "prevDist init 0");
  assert.equal(p.prevEpisodeKey, null, "prevEpisodeKey init null");
  assert.equal(p.episodeKind, "anchor", "episodeKind init 'anchor'");
  assert.equal(p.approachDist, 0, "approachDist init 0");
  assert.equal(p.episodeStartVCurr, 0, "episodeStartVCurr init 0");
  // Junk the fields, then kickoff must reset them all (M5-01).
  p.vCurr = 5; p.headingCurr = 1.2; p.prevDist = 3;
  p.prevEpisodeKey = "run:m1:0:home:50:34"; p.episodeKind = "run";
  p.approachDist = 9; p.episodeStartVCurr = 4;
  p.x = 90; p.y = 60; p.vx = 8; p.vy = -3;
  sim.kickoff(0, "home");
  assert.equal(p.vCurr, 0, "vCurr reset at kickoff");
  assert.equal(p.headingCurr, null, "headingCurr reset at kickoff");
  assert.equal(p.prevDist, 0, "prevDist reset at kickoff");
  assert.equal(p.prevEpisodeKey, null, "prevEpisodeKey reset at kickoff");
  assert.equal(p.episodeKind, "anchor", "episodeKind reset at kickoff");
  assert.equal(p.approachDist, 0, "approachDist reset at kickoff");
  assert.equal(p.episodeStartVCurr, 0, "episodeStartVCurr reset at kickoff");
  assert.equal(p.vx, 0, "vx reset at kickoff (pre-existing)");
});

test("T-L8-01a: episodeKey changes when runSig changes or the run caps out", () => {
  const sim = newSim();
  assert.equal(typeof sim.episodeKey, "function", "episodeKey helper missing (L8 not implemented)");
  const carrier = player(sim, MAINOO);
  sim.carrier = carrier;
  sim.possession = "home";
  const p = player(sim, AMAD);
  p.x = 50; p.y = 34;
  p.runKind = "m1"; p.runDirX = 1; p.runDirY = 0;
  p.runStartX = 50; p.runStartY = 34; p.runCapM = 10;
  p.runCarrier = carrier; p.runPossSide = "home";
  const k1 = sim.episodeKey(p, 60, 34);
  assert.ok(k1.key.startsWith("run:m1:"), `run key expected, got ${k1.key}`);
  assert.equal(k1.kind, "run");
  // runSig change (m1 -> m2) must change the key.
  p.runKind = "m2";
  const k2 = sim.episodeKey(p, 60, 34);
  assert.notEqual(k2.key, k1.key, "key must change when runKind changes");
  assert.ok(k2.key.startsWith("run:m2:"), `run:m2 key expected, got ${k2.key}`);
  // Run cap reached: player 11 m from run start -> liveness false -> anchor.
  p.runKind = "m1";
  p.x = 61; p.y = 34;
  const k3 = sim.episodeKey(p, 60, 34);
  assert.equal(k3.key, "anchor", `capped run must fall to anchor, got ${k3.key}`);
  assert.equal(k3.kind, "anchor");
});

// P1-CLK (DESIGN-P1 §3(g) / QC-3 R12): the episodeKey intent branch.
// A live intent keys 'intent:<kind>' (after run, before anchor);
// with NO intent set, a capped run still keys 'anchor' (the
// assertion above — this test only ADDS the intent case, it does
// not change the anchor case).
test("P1-CLK: episodeKey keys intent:HOLD_SHAPE when a live intent exists", () => {
  const sim = newSim();
  const carrier = player(sim, MAINOO);
  sim.carrier = carrier;
  sim.possession = "home";
  const p = player(sim, AMAD);
  p.x = 50; p.y = 34;
  // No run, no defend state, no flight: without an intent this is anchor.
  p.runKind = null; p.runBranch = null;
  p.defState = null; p.markTarget = null;
  p.offBallIntent = null;
  assert.equal(sim.episodeKey(p, 50, 34).key, "anchor");
  // Set a live HOLD_SHAPE intent directly (as micro-decide would).
  p.offBallIntent = {
    kind: "HOLD_SHAPE",
    tx: 52,
    ty: 34,
    issuedTick: 0,
    untilTick: 90,
    issuedPoss: "home",
    issuedCarrier: carrier,
    guard: false,
  };
  const k = sim.episodeKey(p, 52, 34);
  assert.equal(k.key, "intent:HOLD_SHAPE", `expected intent:HOLD_SHAPE, got ${k.key}`);
  assert.equal(k.kind, "intent");
});

test("T-L8-01a: anchor -> defend transition follows defState, not stale state", () => {
  const sim = newSim();
  assert.equal(typeof sim.episodeKey, "function", "episodeKey helper missing (L8 not implemented)");
  const homeCarrier = player(sim, MAINOO);
  const awayMid = sim.players.find((q: any) => q.side === "away" && q.input.position === "MC");
  const p = player(sim, AMAD); // home attacker
  // Same-side carrier: no defend branch -> anchor.
  sim.carrier = homeCarrier; sim.possession = "home";
  p.defState = null; p.markTarget = null;
  assert.equal(sim.episodeKey(p, 50, 34).key, "anchor");
  // Opponent carrier + Pressing defState -> defend key.
  sim.carrier = awayMid; sim.possession = "away";
  p.defState = "Pressing"; p.markTarget = null;
  const k = sim.episodeKey(p, awayMid.x, awayMid.y);
  assert.equal(k.key, "defend:Pressing:-", `expected defend:Pressing:-, got ${k.key}`);
  assert.equal(k.kind, "defend");
});

test("T-L8-01a: restriction via immediate pickup (M6-01/R7-01) — opponent OUTSIDE the restart zone keys 'anchor'", () => {
  const sim = newSim();
  assert.equal(typeof sim.episodeKey, "function", "episodeKey helper missing (L8 not implemented)");
  const taker = player(sim, "Noussair Mazraoui"); // home DR
  const opp = sim.players.find((q: any) => q.side === "away" && q.input.position === "MC");
  // Stale live-play defState from before the restriction.
  opp.defState = "Pressing"; opp.markTarget = null;
  opp.x = 30; opp.y = 34; // far outside the throw-in zone (radius 2 m)
  sim.carrier = taker; sim.possession = "home";
  sim.restartRestriction = { kind: "throw_in", side: "home", taker, x: 55, y: 34 };
  // R7-01: assertion on the OUTSIDE-zone case — this is the only
  // branch that distinguishes fix from no-fix (no-fix: 'defend:Pressing:-').
  const kOut = sim.episodeKey(opp, opp.x, opp.y);
  assert.equal(kOut.key, "anchor", `outside-zone opponent must key 'anchor', got ${kOut.key}`);
  // Sanity check only (does NOT distinguish fix/no-fix — override
  // wins over defend either way): opponent INSIDE the zone retreats.
  opp.x = 55.5; opp.y = 34;
  const kIn = sim.episodeKey(opp, opp.x, opp.y);
  assert.equal(kIn.key, "override:restart:retreat", `inside-zone opponent must retreat, got ${kIn.key}`);
  assert.equal(kIn.kind, "override");
});

// ---------------------------------------------------------------- T-L8-01b
test("T-L8-01b: velocity state resets at penalty setup (taker + GK + all others)", () => {
  const sim = newSim();
  sim.kickoff(0, "home");
  for (const p of sim.players) {
    p.vCurr = 5; p.headingCurr = 1; p.prevDist = 3;
    p.prevEpisodeKey = "run:m1:0:home:50:34"; p.episodeKind = "run";
    p.approachDist = 9; p.episodeStartVCurr = 4;
  }
  sim.takePenalty(0, "home");
  for (const p of sim.players) {
    assert.equal(p.vCurr, 0, `${p.input.name}: vCurr reset at penalty`);
    assert.equal(p.headingCurr, null, `${p.input.name}: headingCurr reset at penalty`);
    assert.equal(p.prevEpisodeKey, null, `${p.input.name}: prevEpisodeKey reset at penalty`);
    assert.equal(p.episodeKind, "anchor", `${p.input.name}: episodeKind reset at penalty`);
    assert.equal(p.approachDist, 0, `${p.input.name}: approachDist reset at penalty`);
    assert.equal(p.episodeStartVCurr, 0, `${p.input.name}: episodeStartVCurr reset at penalty`);
  }
});

test("T-L8-01b: velocity state resets at free-kick wall setup (taker + wall)", () => {
  const sim = newSim();
  sim.kickoff(0, "home");
  // Identify taker + wall BEFORE the call (same selection as code).
  const homeOut = sim.players.filter((p: any) => p.side === "home" && p.input.position !== "GK");
  const taker = [...homeOut].sort((a: any, b: any) => (b.input.attributes.long_shots ?? 10) - (a.input.attributes.long_shots ?? 10))[0];
  const wall = sim.players
    .filter((p: any) => p.side === "away" && p.input.position !== "GK")
    .sort((a: any, b: any) => Math.hypot(a.x - 80, a.y - 20) - Math.hypot(b.x - 80, b.y - 20))
    .slice(0, 3);
  for (const p of [taker, ...wall]) {
    p.vCurr = 5; p.headingCurr = 1; p.prevDist = 3;
    p.prevEpisodeKey = "run:m1:0:home:50:34"; p.episodeKind = "run";
    p.approachDist = 9; p.episodeStartVCurr = 4;
  }
  sim.takeFreeKick(0, "home", 80, 20);
  for (const p of [taker, ...wall]) {
    assert.equal(p.vCurr, 0, `${p.input.name}: vCurr reset at wall setup`);
    assert.equal(p.headingCurr, null, `${p.input.name}: headingCurr reset at wall setup`);
    assert.equal(p.prevEpisodeKey, null, `${p.input.name}: prevEpisodeKey reset at wall setup`);
    assert.equal(p.episodeKind, "anchor", `${p.input.name}: episodeKind reset at wall setup`);
  }
});

// ---------------------------------------------------------------- T-L8-02a
// Ramp curve through movePlayer directly (Amad, pace 16 / acc 16:
// vTop 8.35, tau 1.24; t(4.5) ~0.96 s, t(7) ~2.26 s).
function timeToSpeed(sim: any, p: any, target: [number, number], threshold: number, maxTicks = 600): number {
  let prevX = p.x; let prevY = p.y;
  for (let tick = 1; tick <= maxTicks; tick++) {
    sim.movePlayer(p, target[0], target[1]);
    const speed = Math.hypot(p.x - prevX, p.y - prevY) * 30;
    if (speed >= threshold) return tick / 30;
    prevX = p.x; prevY = p.y;
  }
  return Infinity;
}

test("T-L8-02a: jog-cap player reaches 4.5 m/s in [0.8, 1.6] s (C-01 regression)", () => {
  const sim = newSim();
  const p = player(sim, AMAD);
  p.x = 30; p.y = 34; p.energy = 100; p.effort = "jog";
  const t = timeToSpeed(sim, p, [105, 34], 4.5);
  assert.ok(t >= 0.8 && t <= 1.6, `t_to_jog ${t} s outside [0.8, 1.6] (control: 0.033 s)`);
});

test("T-L8-02a: sprint reaches 7.0 m/s in [2.0, 4.0] s", () => {
  const sim = newSim();
  const p = player(sim, AMAD);
  p.x = 30; p.y = 34; p.energy = 100; p.effort = "sprint";
  const t = timeToSpeed(sim, p, [105, 34], 7.0);
  assert.ok(t >= 2.0 && t <= 4.0, `t_to_sprint ${t} s outside [2.0, 4.0] (control: 0.033 s)`);
});

test("T-L8-02a: tau is monotone in acceleration (faster acc -> faster to 4.5)", () => {
  const tFast = (() => {
    const sim = newSim();
    const p = player(sim, "Bukayo Saka"); // pace 16, acc 17, tau 1.18
    p.x = 30; p.y = 34; p.energy = 100; p.effort = "sprint";
    return timeToSpeed(sim, p, [105, 34], 4.5);
  })();
  const tSlow = (() => {
    const sim = newSim();
    const p = sim.players.find((q: any) => q.input.name === "Martín Zubimendi"); // pace 11, acc 12, tau 1.48
    p.x = 30; p.y = 34; p.energy = 100; p.effort = "sprint";
    return timeToSpeed(sim, p, [105, 34], 4.5);
  })();
  assert.ok(tFast < tSlow, `acc 17 (${tFast} s) must beat acc 12 (${tSlow} s) to 4.5 m/s`);
});

// ---------------------------------------------------------------- T-L8-02b
// Ablation: arrival speed @1 m with vAllow ON must be in G-L8-4b
// band [2.0, 4.2]; with vAllow OFF it must fall OUT of band
// (sprint, approach 10 m, from standing: ~6.9). G-L8-4 (t 4.5->2.5)
// must stay in [0.25, 0.65] in BOTH cases (decel uses TAU_DEC
// either way — M-new-07).
test("T-L8-02b: ablation — arrival speed @1 m in band with vAllow, out of band without", () => {
  const runApproach = (vAllowOff: boolean): any => {
    const sim = newSim();
    assert.ok(Array.isArray(sim.arrivalRecords), "arrivalRecords missing (L8 not implemented)");
    sim.disableVAllow = vAllowOff;
    const p = player(sim, AMAD);
    p.x = 55; p.y = 34; p.energy = 100; p.effort = "sprint";
    for (let tick = 1; tick <= 300; tick++) {
      sim.movePlayer(p, 65, 34);
      if (sim.arrivalRecords.length > 0) break;
    }
    assert.ok(sim.arrivalRecords.length > 0, "hook never recorded an arrival");
    return sim.arrivalRecords[0];
  };
  const on = runApproach(false);
  assert.ok(on.vCurr >= 2.0 && on.vCurr <= 4.2, `vAllow ON: arrival speed ${on.vCurr} outside [2.0, 4.2]`);
  assert.ok(Math.abs(on.approachDist - 10) < 0.5, `approachDist ${on.approachDist} expected ~10`);
  assert.ok(on.episodeStartVCurr < 0.5, "episode must start from standing");
  assert.equal(on.episodeKind, "anchor");
  const off = runApproach(true);
  assert.ok(off.vCurr > 4.2, `vAllow OFF: arrival speed ${off.vCurr} must be OUT of band (> 4.2)`);
});

test("T-L8-02b: G-L8-4 (t 4.5->2.5) stays in [0.25, 0.65] with vAllow on AND off", () => {
  const runDecel = (vAllowOff: boolean): number => {
    const sim = newSim();
    sim.disableVAllow = vAllowOff;
    const p = player(sim, AMAD);
    p.x = 55; p.y = 34; p.energy = 100; p.effort = "walk";
    p.vCurr = 7.0; p.headingCurr = 0; // sprinting, then told to walk
    let prevX = p.x; let prevY = p.y;
    let tLastGe45 = -1; let tFirstLt25 = -1;
    for (let tick = 1; tick <= 300; tick++) {
      sim.movePlayer(p, 105, 34);
      const speed = Math.hypot(p.x - prevX, p.y - prevY) * 30;
      if (speed >= 4.5) tLastGe45 = tick;
      else if (tLastGe45 >= 0 && speed < 2.5 && tFirstLt25 < 0) tFirstLt25 = tick;
      prevX = p.x; prevY = p.y;
      if (tFirstLt25 > 0) break;
    }
    assert.ok(tLastGe45 >= 0 && tFirstLt25 > 0, "decel 4.5->2.5 never completed");
    return (tFirstLt25 - tLastGe45) / 30;
  };
  const tOn = runDecel(false);
  const tOff = runDecel(true);
  assert.ok(tOn >= 0.25 && tOn <= 0.65, `vAllow ON: t 4.5->2.5 = ${tOn} s outside [0.25, 0.65]`);
  assert.ok(tOff >= 0.25 && tOff <= 0.65, `vAllow OFF: t 4.5->2.5 = ${tOff} s outside [0.25, 0.65]`);
});

// ---------------------------------------------------------------- T-L8-03a/b
test("T-L8-03a: 180-degree turn at sprint (7-8 m/s) takes >= ~2.7 s", () => {
  const sim = newSim();
  const p = player(sim, SESKO); // pace 17, vTop 8.62
  p.x = 55; p.y = 34; p.energy = 100; p.effort = "sprint";
  p.vCurr = 7.5; p.headingCurr = 0; // running east, target due west
  let prevHeading = p.headingCurr;
  let maxTurnDps = 0;
  let turnedAt = Infinity;
  for (let tick = 1; tick <= 600; tick++) {
    sim.movePlayer(p, 5, 34);
    let d = p.headingCurr - prevHeading;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    if (p.vCurr >= 7 && p.vCurr <= 8.1) maxTurnDps = Math.max(maxTurnDps, Math.abs(d) * 30 * 180 / Math.PI);
    prevHeading = p.headingCurr;
    let toTarget = Math.PI - p.headingCurr;
    while (toTarget > Math.PI) toTarget -= 2 * Math.PI;
    while (toTarget < -Math.PI) toTarget += 2 * Math.PI;
    if (Math.abs(toTarget) < 0.05) { turnedAt = tick / 30; break; }
  }
  assert.ok(Number.isFinite(turnedAt), `180-degree turn never completed (turnedAt=${turnedAt})`);
  assert.ok(turnedAt >= 2.7, `180-degree turn took ${turnedAt} s, expected >= ~2.7 s (control: 1 tick)`);
  assert.ok(maxTurnDps > 0, "no turn was measured at all — test setup is vacuous");
  assert.ok(maxTurnDps <= 71, `TURN_RATE at 7-8 m/s ${maxTurnDps} deg/s, expected <= ~70 (R3-05)`);
});

test("T-L8-03b: headingCurr=null takes hWant on the first tick; free pivot below 0.5 m/s", () => {
  const sim = newSim();
  const p = player(sim, "Carlos Baleba");
  p.x = 55; p.y = 34; p.energy = 100; p.effort = "jog";
  p.vCurr = 0; p.headingCurr = null;
  sim.movePlayer(p, 55, 44); // due north
  assert.ok(Math.abs(p.headingCurr - Math.PI / 2) < 1e-9, `headingCurr=null must take hWant pi/2, got ${p.headingCurr}`);
  // Pivot: slow + facing east, target north -> snap to north in 1 tick.
  p.x = 55; p.y = 34; p.vCurr = 0.2; p.headingCurr = 0;
  sim.movePlayer(p, 55, 44);
  assert.ok(Math.abs(p.headingCurr - Math.PI / 2) < 1e-9, `pivot below 0.5 m/s must take hWant, got ${p.headingCurr}`);
});

// ---------------------------------------------------------------- T-L8-05a/06b
// Forced backstop snap: offside line at x=70 (two away players at
// x=70, all others at x=60), home STC at (72, 36) on a live goalward
// diagonal run (0.7, -0.7). The run target is wall-clamped to
// (70, 29), so movePlayer carries him toward the line and the
// backstop clamps him back 2 m in one tick: a >0.35 m snap.
function setupBackstopSnap(): any {
  const sim = newSim();
  sim.kickoff(0, "home");
  sim.refreshTeamRoles(0);
  const stc = player(sim, SESKO);
  const carrier = player(sim, MAINOO);
  carrier.x = 55; carrier.y = 34;
  sim.carrier = carrier; sim.possession = "home";
  let placed = 0;
  for (const q of sim.players.filter((o: any) => o.side === "away")) {
    if (placed < 2) { q.x = 70; q.y = placed === 0 ? 20 : 48; placed++; }
    else { q.x = 60; q.y = 34; }
  }
  stc.x = 72; stc.y = 36; stc.energy = 100;
  stc.runKind = "m1"; stc.runDirX = 0.7; stc.runDirY = -0.7;
  stc.runStartX = 72; stc.runStartY = 36; stc.runCapM = 10;
  stc.runCarrier = carrier; stc.runPossSide = "home"; stc.runSpeed = "jog";
  stc.runBranch = "goalward";
  return { sim, stc, carrier };
}

test("T-L8-05a: backstop snap resets state and restores pre-backstop vx/vy", () => {
  const { sim, stc } = setupBackstopSnap();
  sim.step(1);
  assert.equal(sim.wallBackstopCount, 1, `expected exactly 1 wall backstop, got ${sim.wallBackstopCount}`);
  assert.equal(stc.x, 70, `snapped player must sit on the line, x=${stc.x}`);
  assert.equal(stc.vCurr, 0, `vCurr must reset to 0 after a snap, got ${stc.vCurr}`);
  assert.equal(stc.headingCurr, null, `headingCurr must reset to null after a snap, got ${stc.headingCurr}`);
  // Restored locomotion velocity is small (~0.2 m/s); the un-restored
  // control value is (70-72)*30 = -60 m/s.
  assert.ok(Math.abs(stc.vx) < 1, `vx must be restored locomotion (|vx|<1), got ${stc.vx}`);
  assert.ok(Math.abs(stc.vy) < 1, `vy must be restored locomotion (|vy|<1), got ${stc.vy}`);
});

test("T-L8-06b: lead after a backstop snap follows the true running direction (same-tick decide)", () => {
  const { sim, stc, carrier } = setupBackstopSnap();
  sim.step(1); // tick N: snap happens inside the movement loop
  assert.equal(sim.wallBackstopCount, 1);
  // M3-02: decide() in tick N itself, BEFORE the next movePlayer.
  sim.decide(1);
  // True running direction this tick: toward the clamped target
  // (70, 29) from (72, 36) = (-0.275, -0.962).
  const trueDir = Math.atan2(29 - 36, 70 - 72);
  const exec = jogSpeedMS(17, stc.energy, false);
  const lead = computeLeadPoint(carrier.x, carrier.y, stc.x, stc.y, stc.vx, stc.vy, {
    execSpeedMS: exec,
    jogSpeedMS: exec,
    runDirX: 0.7,
    runDirY: -0.7,
  });
  const leadDir = Math.atan2(lead.y - stc.y, lead.x - stc.x);
  let diff = Math.abs(leadDir - trueDir);
  while (diff > Math.PI) diff = Math.abs(diff - 2 * Math.PI);
  assert.ok(diff < 0.35, `lead direction off by ${(diff * 180 / Math.PI).toFixed(1)} deg from true running direction (control: ~70 deg)`);
});

// ---------------------------------------------------------------- T-L8-07a (guard)
test("T-L8-07a: peakSpeedInstant stays clean (<= 9.45) after a match with backstop snaps", () => {
  const sim = newSim(42);
  const r = new Sim(fixture.home, fixture.away, config(42, 180)).run();
  void sim;
  for (const pm of r.playerMetrics) {
    assert.ok(pm.peakSpeedInstant <= 9.46, `${pm.name}: peakSpeedInstant ${pm.peakSpeedInstant} > 9.45`);
  }
});

// ---------------------------------------------------------------- T-L8-08a/b/c (guards)
test("T-L8-08a: vWant formula unchanged (golden jog/sprint caps)", () => {
  assert.ok(Math.abs(jogSpeedMS(15, 100, false) - 4.485) < 1e-9, `jog cap pace 15 = ${jogSpeedMS(15, 100, false)}`);
  assert.ok(Math.abs(sprintSpeedMS(15, 100, false) - 8.073) < 1e-9, `sprint cap pace 15 = ${sprintSpeedMS(15, 100, false)}`);
  // Steady state: a sprinting player settles AT the (unchanged) sprint cap.
  // Start at x=5 so 300 ticks (~83 m at ~8.3 m/s) cannot reach the target.
  const sim = newSim();
  const p = player(sim, AMAD);
  p.x = 5; p.y = 34; p.energy = 100; p.effort = "sprint";
  let prevX = p.x; let prevY = p.y; let speed = 0;
  for (let tick = 1; tick <= 300; tick++) {
    sim.movePlayer(p, 105, 34);
    speed = Math.hypot(p.x - prevX, p.y - prevY) * 30;
    prevX = p.x; prevY = p.y;
  }
  assert.ok(Math.abs(speed - sprintSpeedMS(16, p.energy, false)) < 0.1, `steady sprint speed ${speed} must equal the sprint cap`);
});

test("T-L8-08b: decide() still fires only on 90-tick boundaries", () => {
  const sim: any = new Sim(fixture.home, fixture.away, config(42, 180));
  const ticks: number[] = [];
  const orig = sim.decide.bind(sim);
  sim.decide = (t: number) => { ticks.push(t); return orig(t); };
  sim.run();
  assert.ok(ticks.length >= 1, "decide never fired");
  for (const t of ticks) assert.equal(t % 90, 0, `decide fired at tick ${t}, not a 90-tick boundary`);
});

test("T-L8-08c: drain after N sprint ticks equals pre-L8 (effort-label drain)", () => {
  const sim = newSim();
  const p = player(sim, AMAD); // stamina 14 -> scale 0.9
  p.x = 30; p.y = 34; p.energy = 100; p.effort = "sprint";
  for (let tick = 1; tick <= 300; tick++) sim.movePlayer(p, 105, 34);
  const expected = 100 - 300 * 0.0022 * (1.6 - 14 / 20);
  assert.ok(Math.abs(p.energy - expected) < 0.02, `energy ${p.energy} expected ${expected}`);
});

// ---------------------------------------------------------------- T-L8-03c/d (v9, pivot — REQ-L8-11)
// T-L8-03c: goal-kick stall regression on the seed-42 trajectory
// (IMPLEMENT-L8 §4). Full match from kickoff; detect the FIRST
// goal_kick pending dynamically (no hardcoded tick 9354) and latch
// the FIRST tick pickup is observed (restartPending === null &&
// carrier === taker). Assert latch − pending ≤ 150 ticks (forecast
// ~74 on the v8 trajectory, §4.7.4). Latch, not end-of-window:
// after pickup the taker only holds the ball until the next
// decide() (~22 ticks), so asserting state at tick+150 would fail
// spuriously (R9-01). Fail-check: FAILS on L8-v8 (permanent stall),
// PASSES on control pre-L8 (no heading state, no stall) by design.
test("T-L8-03c: goal-kick stall regression (seed 42) — pickup within 150 ticks of pending", () => {
  const sim: any = new Sim(fixture.home, fixture.away, config(42));
  sim.kickoff(0, "home");
  sim.refreshTeamRoles(0);
  const totalTicks = 5400 * 30;
  let pendingTick: number | null = null;
  let taker: any = null;
  let pickupTick: number | null = null;
  for (let tick = 1; tick <= totalTicks; tick++) {
    // Half-time rest, mirroring run() (stall is at ~tick 9354, well
    // before this, but keep the drive faithful if the scan runs long).
    if (tick === 81000) {
      for (const p of sim.players) p.energy = Math.min(100, p.energy + 12);
    }
    sim.step(tick);
    const rp = sim.restartPending;
    if (pendingTick === null && rp && rp.kind === "goal_kick") {
      pendingTick = tick;
      taker = rp.taker;
    } else if (pendingTick !== null && pickupTick === null) {
      if (sim.restartPending === null && sim.carrier === taker) {
        pickupTick = tick; // latch the FIRST observed pickup tick
      }
    }
    if (pickupTick !== null) break;
  }
  assert.ok(pendingTick !== null, "no goal_kick pending observed in the full match (seed 42)");
  assert.ok(
    pickupTick !== null,
    `goal_kick pending @${pendingTick} never picked up within the full match (stall)`,
  );
  assert.ok(
    pickupTick! - pendingTick! <= 150,
    `pickup took ${pickupTick! - pendingTick!} ticks after pending @${pendingTick} (expected ≤ 150, forecast ~74)`,
  );
});

// T-L8-03d: pivot unit tests via movePlayer directly (Lammens,
// pace 11 / acc 12 — worst case, tau = 1.48 s).
const LAMMENS = "Senne Lammens";
function lammensSetup(sim: any): any {
  const p = player(sim, LAMMENS);
  p.x = 50; p.y = 34; p.energy = 100;
  return p;
}

test("T-L8-03d(i): pivot snaps heading in 1 tick at d = 3.00 m (and logs it)", () => {
  const sim: any = newSim();
  const p = lammensSetup(sim);
  p.effort = "sprint";
  p.vCurr = 5; p.headingCurr = Math.PI; // facing west, target due east
  const snapsBefore = sim.snapTicks.length;
  const d0 = Math.hypot(53 - p.x, 34 - p.y);
  assert.ok(Math.abs(d0 - 3.0) < 1e-9, `setup distance must be exactly 3.00 m, got ${d0}`);
  sim.movePlayer(p, 53, 34);
  assert.ok(Math.abs(p.headingCurr - 0) < 1e-9, `heading must snap to hWant=0 in 1 tick, got ${p.headingCurr}`);
  const d1 = Math.hypot(53 - p.x, 34 - p.y);
  assert.ok(d1 < d0, `distance must shrink after the snap, ${d0.toFixed(3)} -> ${d1.toFixed(3)}`);
  assert.equal(sim.snapTicks.length, snapsBefore + 1, "one pivot snap must be logged");
  assert.equal(sim.snapTicks[sim.snapTicks.length - 1].kind, "pivot", "logged snap kind must be 'pivot'");
});

test("T-L8-03d(ii): pivot closes 3.00 -> 1.5 m within 45 ticks from standing, jog (worst case)", () => {
  const sim: any = newSim();
  const p = lammensSetup(sim);
  p.effort = "jog";
  p.vCurr = 0; p.headingCurr = Math.PI; // standing, facing away
  let closedAt = -1;
  for (let tick = 1; tick <= 45; tick++) {
    sim.movePlayer(p, 53, 34);
    if (Math.hypot(53 - p.x, 34 - p.y) < 1.5) { closedAt = tick; break; }
  }
  assert.ok(closedAt > 0, "distance 3.00 -> <1.5 m must close within 45 ticks (1-D sim: ~27 worst case)");
});

test("T-L8-03d(iii): boundary — NO snap at d = 3.01 m (heading turns at most one cap step)", () => {
  const sim: any = newSim();
  const p = lammensSetup(sim);
  p.effort = "sprint";
  p.vCurr = 5; p.headingCurr = Math.PI; // facing west, target due east
  const snapsBefore = sim.snapTicks.length;
  sim.movePlayer(p, 53.01, 34);
  // hWant = 0; a snap would set headingCurr to exactly 0. The turn
  // cap at ~5 m/s is ~86 deg/s, i.e. ~0.05 rad/tick — one cap step.
  assert.ok(p.headingCurr !== 0, `heading must NOT snap at 3.01 m, got ${p.headingCurr}`);
  assert.ok(p.headingCurr < Math.PI, `heading must still rotate toward the target, got ${p.headingCurr}`);
  assert.ok(
    Math.PI - p.headingCurr < 0.06,
    `heading must move at most one turn-cap step (~0.05 rad), moved ${(Math.PI - p.headingCurr).toFixed(4)} rad`,
  );
  assert.equal(sim.snapTicks.length, snapsBefore, "no pivot snap must be logged at 3.01 m");
});
