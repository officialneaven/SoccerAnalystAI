// ORBIT tests (DESIGN-ORBIT §5.3) — turn-cap orbit fix for restart takers.
// T-ORB-1: worst-case taker (pace 17, 6.5 m away, heading 120° off)
//   picks up within 300 ticks on the fixed tree.
// T-ORB-2: forced-long restartPending latches the watchdog walk
//   (effort -> walk, watchdogWalkInterventions = 1 exactly once)
//   and the restart still completes.
// T-ORB-3: retreatTarget degenerate d = 0 — opponent on the spot
//   retreats to exactly r+1 away, never onto the spot.
import test from "node:test";
import assert from "node:assert/strict";
import { Sim } from "../src/sim.ts";
import { loadFixture } from "../src/fixtures.ts";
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
  const sim: any = new Sim(fixture.home, fixture.away, config(seed));
  sim.kickoff(0, "home");
  sim.refreshTeamRoles(0);
  return sim;
}
function player(sim: any, name: string): any {
  return sim.players.find((p: any) => p.input.name === name);
}
// Marcus Rashford: home, pace 17 (worst case in the fixture).
// Matthijs de Ligt: home, pace 14 (the §2 worked example).
const RASHFORD = "Marcus Rashford";
const DE_LIGT = "Matthijs de Ligt";

// Set up a single pending restart: ball dead at (55, 34), taker
// 6.5 m west of it, heading 120° off the direction to the ball,
// moving at 5 m/s (the Yoro case, DIAG-STEP5-STALL §2: 6.5 m,
// ~120° off, sprint 5.2–7.7 m/s — here the fix jogs instead).
function setupPending(sim: any, takerName: string): any {
  const taker = player(sim, takerName);
  sim.ballX = 55; sim.ballY = 34;
  taker.x = 48.5; taker.y = 34;
  taker.energy = 100;
  taker.vCurr = 5;
  taker.headingCurr = (120 * Math.PI) / 180; // 120° off east (to ball)
  sim.carrier = null;
  sim.restartPending = {
    kind: "indirect_fk", side: "home", x: 55, y: 34, taker,
    sinceTick: 0, watchdogWalk: false,
  };
  return taker;
}

// Step until the FIRST observed pickup (restartPending null and the
// taker is the carrier), or maxTicks. Returns the pickup tick or null.
function runToPickup(sim: any, taker: any, maxTicks: number): number | null {
  for (let tick = 1; tick <= maxTicks; tick++) {
    sim.step(tick);
    if (sim.restartPending === null && sim.carrier === taker) return tick;
  }
  return null;
}

// ---------------------------------------------------------------- T-ORB-1
test("T-ORB-1: pace-17 taker, 6.5 m away, heading 120° off — pickup within 300 ticks", () => {
  const sim = newSim();
  const taker = setupPending(sim, RASHFORD);
  assert.equal(taker.input.attributes.pace, 17, "Rashford must be pace 17 (worst case)");
  const pickupTick = runToPickup(sim, taker, 300);
  assert.ok(
    pickupTick !== null,
    "pace-17 taker 6.5 m away at 120° off never picked up within 300 ticks (orbit)",
  );
  assert.ok(pickupTick! <= 300, `pickup took ${pickupTick} ticks (bound 300)`);
});

test("T-ORB-1: pace-14 taker, 6.5 m away, heading 120° off — pickup within 300 ticks", () => {
  const sim = newSim();
  const taker = setupPending(sim, DE_LIGT);
  assert.equal(taker.input.attributes.pace, 14, "de Ligt must be pace 14 (§2 example)");
  const pickupTick = runToPickup(sim, taker, 300);
  assert.ok(
    pickupTick !== null,
    "pace-14 taker 6.5 m away at 120° off never picked up within 300 ticks (orbit)",
  );
  assert.ok(pickupTick! <= 300, `pickup took ${pickupTick} ticks (bound 300)`);
});

// ---------------------------------------------------------------- T-ORB-2
test("T-ORB-2: forced-long restartPending latches walk once (watchdogWalkInterventions = 1) and completes", () => {
  const sim = newSim();
  const taker = setupPending(sim, DE_LIGT);
  // Force the pending state to look old: sinceTick 2000 ticks in
  // the past, so tick 1 already exceeds RESTART_WATCHDOG_TICKS.
  sim.restartPending.sinceTick = -2000;
  assert.equal(sim.watchdogWalkInterventions, 0, "counter must start at 0");
  assert.equal(sim.watchdogSnapInterventions, 0, "snap counter must start at 0");
  sim.step(1); // trigger fires here (after assignEffort, so tick-1 effort is still jog)
  assert.equal(sim.restartPending.watchdogWalk, true, "watchdog must latch at tick 1");
  assert.equal(sim.watchdogWalkInterventions, 1, "walk counter must be exactly 1 after the latch");
  sim.step(2); // assignEffort now reads the latched flag
  assert.equal(taker.effort, "walk", `latched taker must walk, got effort=${taker.effort}`);
  // The restart must still complete, and the counter must stay 1
  // (no double-count on subsequent ticks).
  const pickupTick = runToPickup(sim, taker, 600);
  assert.ok(pickupTick !== null, "latched walk taker never completed the restart within 600 ticks");
  assert.equal(sim.watchdogWalkInterventions, 1, "walk counter must stay exactly 1 (one latch, one increment)");
  assert.equal(sim.watchdogSnapInterventions, 0, "no snap intervention may occur in this vòng");
});

// ---------------------------------------------------------------- T-ORB-3
test("T-ORB-3: opponent on the spot retreats exactly r+1 away from the taker", () => {
  const sim = newSim();
  const taker = player(sim, DE_LIGT);
  const opp = sim.players.find((q: any) => q.side === "away" && q.input.position === "MC");
  // Spot mid-pitch (far from the boundary so the clamp cannot
  // distort the r+1 assertion). Opponent exactly on the spot,
  // taker 5 m east of it; indirect_fk r = 9.15.
  taker.x = 60; taker.y = 34;
  opp.x = 55; opp.y = 34;
  const [tx, ty] = sim.retreatTarget(opp, "indirect_fk", "home", 55, 34, taker);
  const d = Math.hypot(tx - 55, ty - 34);
  assert.ok(Math.abs(d - 10.15) < 1e-9, `target must be exactly r+1 = 10.15 m from the spot, got ${d}`);
  assert.ok(Math.abs(tx - 44.85) < 1e-9 && Math.abs(ty - 34) < 1e-9,
    `target must be away from the taker (44.85, 34), got (${tx}, ${ty})`);
});

test("T-ORB-3: taker also on the spot — centre fallback, exact centre guard (1, 0)", () => {
  const sim = newSim();
  const taker = player(sim, DE_LIGT);
  const opp = sim.players.find((q: any) => q.side === "away" && q.input.position === "MC");
  // Spot exactly at the pitch centre (55, 34): sign(55−55) =
  // sign(34−34) = 0, so the (0, 0) guard must yield (1, 0).
  taker.x = 55.2; taker.y = 34.1;
  opp.x = 55; opp.y = 34;
  const [tx, ty] = sim.retreatTarget(opp, "indirect_fk", "home", 55, 34, taker);
  const d = Math.hypot(tx - 55, ty - 34);
  assert.ok(Math.abs(d - 10.15) < 1e-9, `target must be exactly r+1 = 10.15 m from the spot, got ${d}`);
  assert.ok(Math.abs(tx - 65.15) < 1e-9 && Math.abs(ty - 34) < 1e-9,
    `centre guard must yield target (65.15, 34), got (${tx}, ${ty})`);
});

test("T-ORB-3: corner spot with taker on the spot — centre fallback (DESIGN-ORBIT §4.3 example)", () => {
  const sim = newSim();
  const taker = player(sim, DE_LIGT);
  const opp = sim.players.find((q: any) => q.side === "away" && q.input.position === "MC");
  // Spot (0, 68), corner r = 9.15, taker within 0.5 m of the spot:
  // unit = normalize(sign(55−0), sign(34−68)) = (0.7071, −0.7071),
  // target ≈ (7.18, 60.82), exactly 10.15 m from the spot.
  taker.x = 0.2; taker.y = 67.9;
  opp.x = 0; opp.y = 68;
  const [tx, ty] = sim.retreatTarget(opp, "corner", "home", 0, 68, taker);
  const d = Math.hypot(tx - 0, ty - 68);
  assert.ok(Math.abs(d - 10.15) < 1e-9, `target must be exactly r+1 = 10.15 m from the spot, got ${d}`);
  assert.ok(Math.abs(tx - 7.177) < 0.01 && Math.abs(ty - 60.823) < 0.01,
    `target must be ≈ (7.18, 60.82), got (${tx}, ${ty})`);
});
