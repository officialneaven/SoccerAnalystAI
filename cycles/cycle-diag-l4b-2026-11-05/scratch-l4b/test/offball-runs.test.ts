import test from "node:test";
import assert from "node:assert/strict";
import {
  m1Direction,
  m2Direction,
  shiftedReference,
  secondLastAttackX,
  laneClear,
  reflectAtEdge,
  runTarget,
  attackRunGate,
  RUN_CAP_M1_M,
  RUN_CAP_M2_M,
} from "../src/offball.ts";
import { computeLeadPoint } from "../src/pass.ts";
import { Sim } from "../src/sim.ts";
import { loadFixture } from "../src/fixtures.ts";
import type { MatchConfig } from "../src/types.ts";

// Design M1: Attack runs straight at the goal; Progress runs upfield
// + diagonal to the nearest touchline.
test("m1 Attack direction is the goal direction for both sides", () => {
  assert.deepEqual(m1Direction("Attack", "home", 50, 34, 60, 34, 50, 34, 68), [1, 0]);
  assert.deepEqual(m1Direction("Attack", "away", 50, 34, 40, 34, 50, 34, 68), [-1, 0]);
});

test("m1 Progress direction is upfield + nearest touchline", () => {
  const low = m1Direction("Progress", "home", 50, 20, 60, 34, 50, 20, 68);
  assert.ok(low[0] > 0 && low[1] < 0, `low flank ${low}`);
  const high = m1Direction("Progress", "home", 50, 50, 60, 34, 50, 50, 68);
  assert.ok(high[0] > 0 && high[1] > 0, `high flank ${high}`);
  assert.ok(Math.abs(Math.hypot(low[0], low[1]) - 1) < 1e-9, "unit length");
});

// Design M1 BuildUp: carrier→shifted-reference axis, lateral when
// degenerate or within 5 m of the carrier (never crowd the carrier).
test("m1 BuildUp direction follows the shifted-reference axis", () => {
  // Carrier at 60, shifted ref at 52 (behind the carrier from home's
  // view) → direction points back toward the reference axis.
  const d = m1Direction("BuildUp", "home", 50, 34, 60, 34, 52, 34, 68);
  assert.ok(d[0] < 0 && Math.abs(d[1]) < 1e-9, `axis ${d}`);
});

test("m1 BuildUp goes lateral when close to the carrier", () => {
  // Player 1.4 m from the carrier (< 5 m) → lateral, nearest flank.
  const d = m1Direction("BuildUp", "home", 59, 33, 60, 34, 52, 34, 68);
  assert.deepEqual(d, [0, -1]);
});

test("m1 BuildUp goes lateral when the axis is degenerate", () => {
  const d = m1Direction("BuildUp", "home", 50, 50, 60, 34, 60, 34, 68);
  assert.deepEqual(d, [0, 1]);
});

test("m1 unknown role returns no run (anchor drift)", () => {
  assert.deepEqual(m1Direction("Press", "home", 50, 34, 60, 34, 50, 34, 68), [0, 0]);
  assert.deepEqual(m1Direction(null, "home", 50, 34, 60, 34, 50, 34, 68), [0, 0]);
});

// Vong-08 shift verbatim: 25% toward carrier, capped 6 m from anchor.
test("shiftedReference caps at 6 m from the anchor", () => {
  assert.deepEqual(shiftedReference(50, 34, 50, 34, 90, 34), [56, 34]);
  assert.deepEqual(shiftedReference(50, 34, 50, 34, 54, 34), [51, 34]);
});

// Offside guard input: second-last defender in the attacking frame.
// Input is already opponents-only (callers filter by side first).
test("secondLastAttackX mirrors the decide() computation", () => {
  const opps = [{ x: 20 }, { x: 40 }, { x: 60 }];
  assert.equal(secondLastAttackX(opps, "home", 110), 40);
  assert.equal(secondLastAttackX(opps, "away", 110), 70);
  assert.equal(secondLastAttackX([{ x: 30 }], "home", 110), 0);
});

// Lane corridor: 5 m ray, 2.5 m half width.
test("laneClear blocks only opponents inside the corridor", () => {
  const p = { x: 50, y: 34 };
  assert.equal(laneClear([{ x: 53, y: 34 }], p.x, p.y, 1, 0), false);
  assert.equal(laneClear([{ x: 56, y: 34 }], p.x, p.y, 1, 0), true);
  assert.equal(laneClear([{ x: 53, y: 37 }], p.x, p.y, 1, 0), true);
  assert.equal(laneClear([{ x: 48, y: 34 }], p.x, p.y, 1, 0), true);
});

// Edge reflection keeps run targets reachable (never equal to position).
test("reflectAtEdge flips components pointing out near an edge", () => {
  assert.deepEqual(reflectAtEdge(109, 34, 1, 0, 110, 68), [-1, 0]);
  assert.deepEqual(reflectAtEdge(50, 1, 0, -1, 110, 68), [0, 1]);
  assert.deepEqual(reflectAtEdge(50, 34, 1, 0, 110, 68), [1, 0]);
});

test("runTarget clamps to the pitch", () => {
  assert.deepEqual(runTarget(108, 34, 1, 0, 110, 68), [110, 34]);
  assert.deepEqual(runTarget(50, 34, 0, 1, 110, 68), [50, 44]);
});

// M2: no defender → goal direction; defender ahead → away + goal blend.
test("m2Direction blends away-from-defender with goal-side", () => {
  assert.deepEqual(m2Direction("home", 50, 34, null, null), [1, 0]);
  const d = m2Direction("home", 50, 34, 52, 34);
  assert.ok(d[0] < 0, `away from the defender ahead: ${d}`);
  assert.ok(Math.abs(Math.hypot(d[0], d[1]) - 1) < 1e-9, "unit length");
});

test("run caps match the design constants", () => {
  assert.equal(RUN_CAP_M1_M, 10);
  assert.equal(RUN_CAP_M2_M, 3);
});

// L4 amendment A §1.2: M1 Attack line gate at ISSUE.
test("attackRunGate caps goalward runs at the line", () => {
  // Home runner 2 m from the line: goalward exactly 2 m, not 10.
  const g = attackRunGate("home", 53, 34, 55, 110, 68);
  assert.deepEqual([g.dirX, g.dirY], [1, 0]);
  assert.equal(g.capM, 2);
  assert.equal(g.branch, "goalward");
  // Far from the line: plain M1 cap.
  const far = attackRunGate("home", 20, 34, 55, 110, 68);
  assert.equal(far.capM, 10);
  assert.equal(far.branch, "goalward");
  // Away side mirrors (attack frame = 110 - x).
  const away = attackRunGate("away", 57, 34, 55, 110, 68);
  assert.deepEqual([away.dirX, away.dirY], [-1, 0]);
  assert.equal(away.capM, 2);
  assert.equal(away.branch, "goalward");
});

test("attackRunGate goes lateral at the line, retreat beyond it", () => {
  // At the line (home x = secondLast): lateral, nearest flank.
  const at = attackRunGate("home", 55, 20, 55, 110, 68);
  assert.deepEqual([at.dirX, at.dirY], [0, -1]);
  assert.equal(at.branch, "lateral");
  const atHigh = attackRunGate("home", 55, 50, 55, 110, 68);
  assert.deepEqual([atHigh.dirX, atHigh.dirY], [0, 1]);
  // Beyond the line: retreat toward own goal, capped at the line.
  const beyond = attackRunGate("home", 60, 34, 55, 110, 68);
  assert.deepEqual([beyond.dirX, beyond.dirY], [-1, 0]);
  assert.equal(beyond.capM, 5);
  assert.equal(beyond.branch, "retreat");
  const beyondAway = attackRunGate("away", 50, 34, 55, 110, 68);
  assert.deepEqual([beyondAway.dirX, beyondAway.dirY], [1, 0]);
  assert.equal(beyondAway.capM, 5);
  assert.equal(beyondAway.branch, "retreat");
});

// L4 amendment A §2.2: boundary-aware lead prediction.
test("computeLeadPoint stops the lead at the touchline", () => {
  // Receiver sprinting at the touchline (y = 66, vy = 9.45):
  // carrier-receiver distance is hypot(30, 32) ≈ 43.86 m, so
  // travelTime ≈ 2.19 s; unchecked lead would be
  // y = 66 + 9.45 * 2.19 ≈ 86.7 (out); tapered lead stops at
  // y = 68 (edge), x unchanged (vx = 0).
  const lead = computeLeadPoint(20, 34, 50, 66, 0, 9.45);
  assert.ok(Math.abs(lead.travelTime - Math.hypot(30, 32) / 20) < 1e-9);
  assert.ok(lead.y <= 68, `lead y ${lead.y} must stay in pitch`);
  assert.ok(Math.abs(lead.y - 68) < 1e-9, `lead y ${lead.y} must sit at the edge`);
  assert.equal(lead.x, 50);
});

test("computeLeadPoint is unchanged mid-pitch", () => {
  const lead = computeLeadPoint(20, 34, 50, 34, 5, 0);
  assert.equal(lead.travelTime, 1.5);
  assert.deepEqual([lead.x, lead.y], [57.5, 34]);
});

test("computeLeadPoint stops at the FIRST edge on a diagonal run", () => {
  // Diagonal sprint toward the corner: y-edge hit first
  // (8/9.45 = 0.846 s) vs x-edge (10/9.45 = 1.058 s) — the
  // receiver stops at the touchline, not sliding along it.
  const lead = computeLeadPoint(60, 34, 100, 60, 9.45, 9.45);
  assert.ok(Math.abs(lead.y - 68) < 1e-6, `lead y ${lead.y}`);
  assert.ok(Math.abs(lead.x - 108) < 0.01, `lead x ${lead.x}`);
  assert.ok(lead.x <= 110 && lead.y <= 68, "lead in pitch");
});

// §2.2(b) success case: a sideline receiver's lead lands at/near
// the edge, in pitch — the pass to it is not an out-of-bounds exit.
test("sideline receiver lead is receivable at the edge", () => {
  const lead = computeLeadPoint(30, 60, 60, 67, 5, 5);
  assert.ok(lead.y <= 68 && lead.y >= 67, `lead y ${lead.y}`);
  assert.ok(lead.x >= 0 && lead.x <= 110, `lead x ${lead.x}`);
});

// Smoke test: a short sim must complete and produce events. (Runs
// were REVERTED 2026-11-03 after L3 measurement falsified the
// design, and RE-IMPLEMENTED 2026-11-04 as L4 with the amendment-A
// line gate + boundary-aware lead. This test asserts only that a
// sim runs; run behaviour is asserted by the pure-helper tests
// above and by the A/B + 10-seed measurement gates.)
test("short sim completes", () => {
  const fixture = loadFixture(
    new URL("../fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
  );
  const config: MatchConfig = {
    seed: 42,
    matchDurationSeconds: 180,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  };
  const r = new Sim(fixture.home, fixture.away, config).run();
  assert.equal(r.totalTicks, 5400);
  assert.ok(r.events.length > 0, "events must be produced");
});
