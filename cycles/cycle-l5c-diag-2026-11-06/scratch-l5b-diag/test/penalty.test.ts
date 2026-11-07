// Penalty model tests (slice 2, item 4) — pure functions, exact
// values, no RNG, no sim. Mirrors the gk.test.ts pattern of
// testing the module in isolation.
import test from "node:test";
import assert from "node:assert/strict";
import {
  penaltyPOnTarget,
  penaltyCorrectSideProb,
  penaltySaveProb,
  penaltyXg,
  penaltyPlacementSide,
  penaltyDiveSide,
  penaltySideY,
  penaltyGkEarlyLeave,
} from "../src/penalty.ts";

test("penalty probabilities span their documented ranges", () => {
  assert.equal(penaltyPOnTarget(10), 0.85);
  assert.equal(penaltyPOnTarget(20), 0.95);
  assert.equal(penaltyCorrectSideProb(10), 0.25);
  assert.equal(penaltySaveProb(10), 0.625);
});

test("penalty xG is on-target times not-(right-dive and saved)", () => {
  const xg = penaltyXg(0.85, 0.25, 0.625);
  assert.ok(Math.abs(xg - 0.85 * (1 - 0.25 * 0.625)) < 1e-12);
  // A perfect taker vs a static GK still misses sometimes; a
  // perfect GK reading every dive still concedes on wrong dives.
  assert.ok(penaltyXg(0.95, 0.15, 0.45) > 0.85);
  assert.ok(penaltyXg(0.75, 0.35, 0.8) < 0.6);
});

test("placement sides follow the 40/40/20 split at the boundaries", () => {
  assert.equal(penaltyPlacementSide(0.0), "L");
  assert.equal(penaltyPlacementSide(0.399), "L");
  assert.equal(penaltyPlacementSide(0.4), "R");
  assert.equal(penaltyPlacementSide(0.799), "R");
  assert.equal(penaltyPlacementSide(0.8), "C");
  assert.equal(penaltyPlacementSide(0.99), "C");
  assert.equal(penaltySideY("L"), 31);
  assert.equal(penaltySideY("C"), 34);
  assert.equal(penaltySideY("R"), 37);
});

test("dive side matches placement on a correct read, else another side", () => {
  assert.equal(penaltyDiveSide("L", 0.25, 0.1, 0.0), "L");
  assert.equal(penaltyDiveSide("L", 0.25, 0.5, 0.0), "C");
  assert.equal(penaltyDiveSide("L", 0.25, 0.5, 0.99), "R");
  assert.equal(penaltyDiveSide("C", 0.25, 0.5, 0.0), "L");
  assert.equal(penaltyDiveSide("C", 0.25, 0.5, 0.99), "R");
});

test("GK early-leave is a 10% flat roll", () => {
  assert.equal(penaltyGkEarlyLeave(0.05), true);
  assert.equal(penaltyGkEarlyLeave(0.1), false);
  assert.equal(penaltyGkEarlyLeave(0.9), false);
});
