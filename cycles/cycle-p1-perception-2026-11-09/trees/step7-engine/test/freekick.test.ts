// Free-kick flight parameter tests (slice 2, item 5) — pure
// functions, exact values, no RNG, no sim.
import test from "node:test";
import assert from "node:assert/strict";
import {
  fkElevation,
  fkCurlDir,
  fkSpin,
  fkBend,
  fkLaunch,
} from "../src/freekick.ts";
import { MAX_SPIN } from "../src/ball-physics.ts";

test("FK elevation rises with technique (10-22 deg)", () => {
  assert.equal(fkElevation(0), 10);
  assert.equal(fkElevation(10), 16);
  assert.equal(fkElevation(20), 22);
});

test("FK curl direction bends toward the target on both attack directions", () => {
  // Home attacks +x: +perp is +y, so a high target needs +spin.
  assert.equal(fkCurlDir("home", 34, 37), 1);
  assert.equal(fkCurlDir("home", 34, 31), -1);
  // Away attacks -x: +perp is -y, so a high target needs -spin.
  assert.equal(fkCurlDir("away", 34, 37), -1);
  assert.equal(fkCurlDir("away", 34, 31), 1);
});

test("FK spin scales with technique and bend matches the calibration", () => {
  assert.equal(fkSpin(20, 1), MAX_SPIN);
  assert.equal(fkSpin(10, -1), -MAX_SPIN / 2);
  // Calibration point: max spin, 25 m/s, 25 m -> ~3 m.
  assert.ok(Math.abs(fkBend(MAX_SPIN, 25, 25) - 3) < 1e-9);
  // Bend grows with the square of flight time (double distance,
  // same speed -> 4x bend).
  assert.ok(Math.abs(fkBend(MAX_SPIN, 25, 50) - 12) < 1e-9);
  assert.equal(fkBend(0, 25, 25), 0);
});

test("FK launch recovers speed 25, the wanted elevation, and the spin", () => {
  const l = fkLaunch(10, 1);
  assert.equal(l.speed, 25);
  assert.equal(l.elevationDeg, 16);
  assert.equal(l.spin, MAX_SPIN / 2);
  const l2 = fkLaunch(20, -1);
  assert.equal(l2.spin, -MAX_SPIN);
  assert.equal(l2.elevationDeg, 22);
});
