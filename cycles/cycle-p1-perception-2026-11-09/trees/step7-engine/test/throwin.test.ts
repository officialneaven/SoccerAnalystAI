// throwin.ts module tests — pure, no sim needed.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  shouldClear,
  clearanceTarget,
  touchlineSpotY,
} from "../src/throwin.ts";

test("clearance trigger: all five conditions, each failing alone blocks it", () => {
  const ok = { position: "DC", attackX: 20, isRestartTaker: false, nearestOppDist: 3, passProb: 0.7 };
  assert.equal(shouldClear(ok.position, ok.attackX, ok.isRestartTaker, ok.nearestOppDist, ok.passProb), true);
  assert.equal(shouldClear("MC", ok.attackX, ok.isRestartTaker, ok.nearestOppDist, ok.passProb), false); // not back line
  assert.equal(shouldClear(ok.position, 37, ok.isRestartTaker, ok.nearestOppDist, ok.passProb), false); // not defensive third
  assert.equal(shouldClear(ok.position, ok.attackX, true, ok.nearestOppDist, ok.passProb), false); // restart taker must pass
  assert.equal(shouldClear(ok.position, ok.attackX, ok.isRestartTaker, 4, ok.passProb), false); // not closely pressed
  assert.equal(shouldClear(ok.position, ok.attackX, ok.isRestartTaker, null, ok.passProb), false); // no nearest opponent
  assert.equal(shouldClear(ok.position, ok.attackX, ok.isRestartTaker, ok.nearestOppDist, 0.8), false); // pass not shaky
  // Boundary-adjacent passes: 36.9 / 3.9 / 0.79 still clear.
  assert.equal(shouldClear("WBL", 36.9, false, 3.9, 0.79), true);
});

test("clearance target: 20 m upfield, 5 m past the nearest touchline", () => {
  assert.deepEqual(clearanceTarget("home", 30, 20), { x: 50, y: -5 });
  assert.deepEqual(clearanceTarget("home", 30, 50), { x: 50, y: 73 });
  assert.deepEqual(clearanceTarget("away", 80, 20), { x: 60, y: -5 });
  assert.deepEqual(clearanceTarget("away", 80, 50), { x: 60, y: 73 });
});

test("touchline spot: on the line, nearest side", () => {
  assert.equal(touchlineSpotY(10), 0);
  assert.equal(touchlineSpotY(60), 68);
  assert.equal(touchlineSpotY(34), 68); // midline goes high side (y < 34 is low)
});
