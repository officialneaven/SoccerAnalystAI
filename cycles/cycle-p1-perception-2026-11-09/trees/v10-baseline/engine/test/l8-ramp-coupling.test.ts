// L8 accel ramp — coupling pure functions (DRAFT-L8 v8, §6).
// These tests import NEW exports from pass.ts, so on the control
// build this whole file fails to load (import error) — that IS the
// T-L8-00 fail-check for this file. On L8 it must PASS.
import test from "node:test";
import assert from "node:assert/strict";
import {
  rampedAvgSpeed,
  rampedAvgSpeedClipped,
  accelTau,
  TAU_DEC,
} from "../src/pass.ts";

const approx = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol;

// ---------------------------------------------------------------- T-L8-06a
test("T-L8-06a: rampedAvgSpeed — T->0 returns v0; v0=vA returns vA; accel from 0", () => {
  assert.equal(rampedAvgSpeed(5, 8.07, 1.35, 0), 5, "T=0 must return v0");
  assert.ok(approx(rampedAvgSpeed(8.07, 8.07, 1.35, 1), 8.07, 1e-9), "v0=vA must stay vA");
  // From standing, vTop 8.07, tau 1.35, T=1 s: 8.07*(1-1.35*(1-e^-0.7407)) ~= 2.37.
  assert.ok(approx(rampedAvgSpeed(0, 8.07, 1.35, 1), 2.37, 0.02), `accel avg ${rampedAvgSpeed(0, 8.07, 1.35, 1)}`);
  // Decel: 7 -> 4.5 with TAU_DEC 0.25 over 1 s ~= 5.11.
  assert.ok(approx(rampedAvgSpeed(7, 4.5, 0.25, 1), 5.11, 0.02), `decel avg ${rampedAvgSpeed(7, 4.5, 0.25, 1)}`);
});

test("T-L8-06a: rampedAvgSpeedClipped — clip at t_x; guards (M-new-01)", () => {
  // T=1 < t_x (1.101): no clip binds yet, same as unclipped.
  assert.ok(approx(rampedAvgSpeedClipped(0, 8.07, 4.5, 1.35, 1), 2.37, 0.02));
  // T=2 > t_x: (avg[0,t_x]*t_x + 4.5*(2-t_x))/2 ~= 3.43.
  assert.ok(approx(rampedAvgSpeedClipped(0, 8.07, 4.5, 1.35, 2), 3.43, 0.02), `clipped T=2: ${rampedAvgSpeedClipped(0, 8.07, 4.5, 1.35, 2)}`);
  // Guard 1: T=0 -> v0.
  assert.equal(rampedAvgSpeedClipped(3, 8.07, 4.5, 1.35, 0), 3);
  // Guard 2: vCap == vTop (sprint receiver at cap, deadband-snapped)
  // -> no NaN, exactly vTop.
  const g2 = rampedAvgSpeedClipped(8.07, 8.07, 8.07, 1.35, 1);
  assert.ok(!Number.isNaN(g2) && approx(g2, 8.07, 1e-9), `vCap==vTop must give vTop, got ${g2}`);
  // Guard 3: v0 >= vCap (running fast, exec is jog) -> decel with
  // TAU_DEC, ~= 5.11 — NOT the naive 2.11 the unguarded formula gives.
  const g3 = rampedAvgSpeedClipped(7, 8.1, 4.5, 1.35, 1);
  assert.ok(approx(g3, 5.11, 0.02), `v0>=vCap must give ~5.11 (decel), got ${g3}`);
});

test("T-L8-06a: accelTau is monotone decreasing in acceleration", () => {
  assert.ok(approx(accelTau(12), 1.48, 1e-9), `tau(12)=${accelTau(12)}`);
  assert.ok(approx(accelTau(17), 1.18, 1e-9), `tau(17)=${accelTau(17)}`);
  assert.ok(accelTau(20) < accelTau(10), "higher acceleration must give smaller tau");
  assert.equal(TAU_DEC, 0.25, "TAU_DEC must be 0.25 s");
});

// ---------------------------------------------------------------- T-L8-06c
test("T-L8-06c: phase 2 — sprint receiver still running has vAvg2 > jog (DRAFT §6 step 3 numbers)", () => {
  // t0 = 1 s, v0 = 4.5, vTop = 8.07, tau = 1.35, exec = sprint.
  const v1 = Math.min(8.07 - (8.07 - 4.5) * Math.exp(-1 / 1.35), 8.07);
  assert.ok(approx(v1, 6.38, 0.02), `v1=${v1} expected ~6.38`);
  const jog = 4.5;
  const tau2 = jog >= v1 ? 1.35 : TAU_DEC;
  assert.equal(tau2, TAU_DEC, "jog < v1 so phase 2 must use TAU_DEC");
  const vAvg2 = rampedAvgSpeed(v1, jog, tau2, 0.5);
  assert.ok(approx(vAvg2, 5.31, 0.05), `vAvg2=${vAvg2} expected ~5.31`);
  assert.ok(vAvg2 > jog, "phase-2 average must exceed the jog cap for a running sprinter");
  // From standing (v0 = 0): v1 = 4.24, vAvg2 (T2 = 0.5) ~= 4.28.
  const v1b = Math.min(8.07 - 8.07 * Math.exp(-1 / 1.35), 8.07);
  assert.ok(approx(v1b, 4.24, 0.02), `v1 from standing=${v1b} expected ~4.24`);
  const vAvg2b = rampedAvgSpeed(v1b, jog, jog >= v1b ? 1.35 : TAU_DEC, 0.5);
  assert.ok(approx(vAvg2b, 4.28, 0.05), `vAvg2 from standing=${vAvg2b} expected ~4.28`);
});
