// P1-REC — receiver 3-phase anticipation block (DESIGN-P1 §5, §9).
// (A) store entry cancels a live M1 run; (B) the block cuts a live M1
// mid-run; B7 drops a live M2 when the store refreshes the player out;
// the fallback re-stamps the entry after a same-side carrier change.
// The live displacement bound is MECHANISM-DERIVED, not the literal
// §9 figure: the design's "1.5 m + 1 tick (~0.3 m)" counts the RUN's
// displacement but not the braking overshoot after the run is cut.
// Measured on step-6 code (probe-step6-rec.ts, 180 s, seeds 42/1/2,
// per-context, open-play only): max 2.91–3.15 m, p95 2.18–2.29 m,
// p99 2.41–3.15 m — vs v10 control max 34–43 m, p95 23–28 m.
// Bound 4.2 m = 1.5 cap + 0.3 issue lag + 2.4 worst-case sprint
// braking (9.45 m/s x TAU_DEC 0.25 s). A 10 m M1 anticipation run
// (the pre-P1 behaviour) breaches it by a wide margin.
import test from "node:test";
import assert from "node:assert/strict";
import { Sim } from "../src/sim.ts";
import { loadFixture } from "../src/fixtures.ts";
import type { MatchConfig } from "../src/types.ts";

const fixture = loadFixture(
  new URL("../fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
function config(seed: number, seconds = 180): MatchConfig {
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
const MAINOO = "Kobbie Mainoo";
const AMAD = "Amad";
const BRUNO = "Bruno Fernandes";

// Bound for the live displacement test (see file header): the
// anticipation cap (1.5) + one tick of issue lag (0.3) + worst-case
// sprint braking overshoot after the cut (2.4).
const B9_DISP_BOUND_M = 4.2;
// A live M1 run observed after a step can only be a run issued this
// tick with the cap not yet exhausted: at most 1.5 m from the entry
// plus one tick of travel (~0.32 m at sprint) — 1.9 m covers it.
const B9_LIVE_M1_BOUND_M = 1.9;

test("P1-REC B9 (A): entering the store cancels a live M1 run and stamps the entry", () => {
  const sim = newSim();
  const carrier = player(sim, MAINOO);
  sim.carrier = carrier;
  sim.possession = "home";
  const p = player(sim, AMAD);
  p.x = 50;
  p.y = 34;
  // Live M1 run, as currentRun would have issued it.
  p.runKind = "m1";
  p.runBranch = "goalward";
  p.runDirX = 1;
  p.runDirY = 0;
  p.runStartX = 50;
  p.runStartY = 34;
  p.runCapM = 10;
  p.runCarrier = carrier;
  p.runPossSide = "home";
  assert.equal(p.m2EntryX, null, "entry must start unset");
  sim.updateAnticipation({ side: "home", players: [p] }, 0);
  assert.equal(p.runKind, null, "live M1 must be cancelled on store entry (A)");
  assert.equal(p.runBranch, null);
  assert.equal(p.m2EntryX, 50);
  assert.equal(p.m2EntryY, 34);
  assert.equal(p.m2EntryPoss, "home");
  assert.equal(p.m2EntryCarrier, carrier);
});

test("P1-REC B9 (B): a live M1 is cut the first tick the anticipation block holds", () => {
  const sim = newSim();
  const carrier = player(sim, MAINOO);
  sim.carrier = carrier;
  sim.possession = "home";
  const p = player(sim, AMAD);
  // In the store, entry stamped at (50, 34), live M1 run from there.
  p.x = 50;
  p.y = 34;
  p.m2EntryX = 50;
  p.m2EntryY = 34;
  p.m2EntryPoss = "home";
  p.m2EntryCarrier = carrier;
  sim.anticipation = { side: "home", players: [p] };
  p.runKind = "m1";
  p.runBranch = "goalward";
  p.runDirX = 1;
  p.runDirY = 0;
  p.runStartX = 50;
  p.runStartY = 34;
  p.runCapM = 10;
  p.runCarrier = carrier;
  p.runPossSide = "home";
  // Still inside the cap: the live run continues.
  const kept = sim.currentRun(p, 50, 34);
  assert.ok(kept !== null, "live M1 inside the cap must continue");
  assert.equal(p.runKind, "m1");
  // 2 m from the entry (cap exhausted): the run is cut, no M2 is
  // issued (cap 0), the block returns null and the loop reads HOLD.
  p.x = 52;
  p.y = 34;
  const cut = sim.currentRun(p, 50, 34);
  assert.equal(cut, null, "live M1 past the cap must be cut (B)");
  assert.equal(p.runKind, null, "cut run must not stay live");
});

test("P1-REC B9 live: per-context pre-kick displacement from store entry stays within the mechanism bound (180 s, seed 42)", () => {
  const sim = newSim(42);
  sim.kickoff(0, "home");
  // Same measurement as probe-step6-rec.ts: per-context (a context
  // change resets the entry baseline by design), open-play only
  // (restart / loose-ball windows are their own regimes and bypass
  // currentRun), flight targets and teleports reset the entry.
  const entry = new Map<any, { x: number; y: number; tick: number }>();
  const prevPos = new Map<any, { x: number; y: number }>();
  let prevCarrier: any = null;
  let prevPoss: string | null = null;
  let maxDisp = 0;
  let maxWho = "";
  let maxTick = 0;
  let liveM1Over = 0;
  for (let tick = 1; tick <= 5400; tick++) {
    sim.step(tick);
    if (sim.carrier !== prevCarrier || sim.possession !== prevPoss) {
      entry.clear();
      prevCarrier = sim.carrier;
      prevPoss = sim.possession;
    }
    const ant = sim.anticipation;
    const ctxFresh =
      sim.anticipationContext !== null &&
      sim.anticipationContext.possession === sim.possession &&
      sim.anticipationContext.carrier === sim.carrier;
    const regimeOk =
      ctxFresh && !sim.restartPending && !sim.restartRestriction && !sim.looseBall;
    if (!regimeOk) entry.clear();
    const inStore = new Set(ant ? ant.players : []);
    for (const p of sim.players) {
      const pp = prevPos.get(p);
      if (pp && Math.hypot(p.x - pp.x, p.y - pp.y) > 1) entry.delete(p);
      prevPos.set(p, { x: p.x, y: p.y });
      if (sim.flight && sim.flight.targetPlayer === p) {
        entry.delete(p);
        continue;
      }
      if (!regimeOk) continue;
      const wasIn = entry.has(p);
      if (inStore.has(p)) {
        if (!wasIn) {
          entry.set(p, { x: p.x, y: p.y, tick });
        } else {
          const e = entry.get(p)!;
          const d = Math.hypot(p.x - e.x, p.y - e.y);
          if (d > maxDisp) {
            maxDisp = d;
            maxWho = `${p.input.name} ${p.input.position}/${p.side}`;
            maxTick = tick;
          }
          // A LIVE M1 run past the cap point must have been cut.
          // "Live" is the continuation predicate (dist from run
          // start < cap), NOT the runKind label: issue() with a
          // ~0 gate cap leaves a STALE runKind behind (pre-existing
          // v10 quirk — a run whose cap is exhausted is never
          // cleared until the context changes; the block rule
          // preserves the label by preventing re-issue). A stale
          // label stands still under HOLD (vCurr 0); only a live
          // run moves the player, so only liveness is asserted.
          const liveM1 =
            p.runKind === "m1" &&
            Math.hypot(p.x - p.runStartX, p.y - p.runStartY) < p.runCapM;
          if (liveM1 && d > B9_LIVE_M1_BOUND_M) liveM1Over++;
        }
      } else if (wasIn) {
        entry.delete(p);
      }
    }
  }
  assert.ok(
    maxDisp <= B9_DISP_BOUND_M,
    `max pre-kick displacement from store entry ${maxDisp.toFixed(2)} m (${maxWho} tick ${maxTick}) exceeds ${B9_DISP_BOUND_M} m`,
  );
  assert.equal(
    liveM1Over,
    0,
    `${liveM1Over} observations of a live M1 run more than ${B9_LIVE_M1_BOUND_M} m from the store entry (the (B) cut must fire first)`,
  );
});

test("P1-REC B10: a dropped M2 runner stays blocked (intent, not M1) for 3 ticks", () => {
  const sim = newSim();
  const carrier = player(sim, MAINOO);
  sim.carrier = carrier;
  sim.possession = "home";
  const p = player(sim, AMAD);
  p.x = 50;
  p.y = 34;
  // Live M2 run, in the store, entry stamped at the run start.
  p.runKind = "m2";
  p.runBranch = "goalward";
  p.runDirX = 1;
  p.runDirY = 0;
  p.runStartX = 50;
  p.runStartY = 34;
  p.runCapM = 1.5;
  p.runCarrier = carrier;
  p.runPossSide = "home";
  p.m2EntryX = 50;
  p.m2EntryY = 34;
  p.m2EntryPoss = "home";
  p.m2EntryCarrier = carrier;
  // The store refresh drops the runner; a live intent is set
  // directly (R19 precondition — as micro-decide would have issued).
  sim.anticipation = { side: "home", players: [] };
  p.offBallIntent = {
    kind: "HOLD_SHAPE",
    tx: 52,
    ty: 34,
    issuedTick: 0,
    untilTick: 900,
    issuedPoss: "home",
    issuedCarrier: carrier,
    guard: false,
  };
  // currentRun must NOT continue the M2 run (B7) and must NOT fall
  // through to M1 (block rule) — it returns null 3 ticks running,
  // and the entry survives (the eager clear only fires on a context
  // mismatch, and the stamp still matches).
  for (let t = 0; t < 3; t++) {
    const run = sim.currentRun(p, 50, 34);
    assert.equal(run, null, `tick ${t}: dropped M2 runner must get no run (B7 + block)`);
    assert.equal(p.runKind, null, `tick ${t}: live M2 must be invalidated (B7)`);
    const k = sim.episodeKey(p, 52, 34);
    assert.ok(k.key.startsWith("intent:"), `tick ${t}: expected intent:*, got ${k.key}`);
  }
  assert.equal(p.m2EntryX, 50, "entry must survive the store-drop (no eager clear without a context change)");
  assert.equal(p.m2EntryY, 34);
});

test("P1-REC B9 fallback: after a same-side carrier change, a store member still gets M2 (not M1)", () => {
  const sim = newSim();
  const carrier0 = player(sim, MAINOO);
  sim.carrier = carrier0;
  sim.possession = "home";
  const p = player(sim, AMAD);
  p.x = 50;
  p.y = 34;
  // In the old store, entry stamped under the old carrier.
  p.m2EntryX = 50;
  p.m2EntryY = 34;
  p.m2EntryPoss = "home";
  p.m2EntryCarrier = carrier0;
  sim.anticipation = { side: "home", players: [p] };
  // Keep the guards clear: opponents far from the M2 ray and the
  // second-last line (fresh-sim anchors can put a midfielder within
  // the 2 m press exclusion, which would refuse M2 legitimately).
  for (const o of sim.players) {
    if (o.side === "away") {
      o.x = 105;
      o.y = 10 + (sim.players.indexOf(o) % 11) * 4;
    }
  }
  // Carrier changes to another home player (pass completed) — the
  // helper has not run yet, so the store is stale and the entry
  // still carries the old carrier's stamp.
  const carrier1 = player(sim, BRUNO);
  sim.carrier = carrier1;
  p.runKind = null;
  p.runBranch = null;
  const run = sim.currentRun(p, 50, 34);
  assert.equal(p.m2EntryX, 50, "fallback must re-stamp the entry at the current position");
  assert.equal(p.m2EntryCarrier, carrier1);
  assert.equal(p.runKind, "m2", `expected an M2 run from the fallback, got ${p.runKind}`);
  assert.ok(run !== null, "fallback M2 run must be returned");
});
