import test from "node:test";
import assert from "node:assert/strict";
import {
  computeLeadPoint,
  scorePassTarget,
  receiverReadiness,
  turnPenalty,
  failureOffset,
  PITCH_LENGTH,
  PITCH_WIDTH,
} from "../src/pass.ts";

// Video-study parity helpers (engine/src/pass.ts): pure functions, no
// I/O, no RNG — the randomness lives in the sim's seeded rng and is
// passed in as an explicit argument (failureOffset's rand01).

test("lead point moves forward with receiver velocity", () => {
  const lead = computeLeadPoint(50, 34, 60, 34, 5, 0);
  // Passer at 50, receiver at 60 running +x at 5 m/s; ball at 20 m/s
  // over 10 m takes 0.5 s, so the lead is 2.5 m ahead: 62.5.
  assert.ok(lead.x > 60 && lead.x < 64);
  assert.equal(lead.y, 34);
});

// Slice 2 INTENTIONAL CHANGE (file 72, item 2): the lead point is
// now a physical prediction, NOT clamped to the pitch. The old
// clamp hid every overhit pass and made throw_in a dead path
// (5x90 min, throw_in = 0). A receiver sprinting toward the line
// has a lead outside it — and the ball flies there and goes out,
// routed by the exit path to a real throw-in / goal kick / corner.
// The passer discounts (not forbids) out-of-bounds leads in target
// scoring (sim.ts), so exits stay occasional, not systematic.
test("lead point is a physical prediction, not clamped to the pitch", () => {
  const lead = computeLeadPoint(100, 34, 108, 34, 8, 0);
  // Ball at 20 m/s over 8 m takes 0.4 s; receiver at 8 m/s runs
  // 3.2 m further: lead.x = 108 + 3.2 = 111.2 — past the goal line.
  assert.ok(lead.x > PITCH_LENGTH);
  assert.equal(lead.y, 34);
});

test("scorer prefers a forward open pass over a lateral advanced one", () => {
  const forward = scorePassTarget({
    relProg: 0.5,
    open: 0.8,
    roleBonus: 0,
    lateralShare: 0.1,
  });
  const lateral = scorePassTarget({
    relProg: 0.1,
    open: 0.8,
    roleBonus: 0,
    lateralShare: 0.9,
  });
  assert.ok(forward > lateral);
});

test("backward passes score lower than forward ones", () => {
  const fwd = scorePassTarget({ relProg: 0.5, open: 0.8, roleBonus: 0, lateralShare: 0.2 });
  const back = scorePassTarget({ relProg: -0.5, open: 0.8, roleBonus: 0, lateralShare: 0.2 });
  assert.ok(back < fwd);
});

test("readiness falls with lateral movement and with sprinting", () => {
  const still = receiverReadiness(0, 0);
  const lateral = receiverReadiness(5, 5);
  const sprinting = receiverReadiness(9, 0);
  assert.ok(lateral < still);
  assert.ok(sprinting < still);
  assert.ok(still <= 1.02 && lateral >= 0.9);
});

test("turn penalty is 0.10 behind, 0.05 diagonal, ~0.03 still, 0 forward", () => {
  // Running +x at 5 m/s, passing -x (behind): 0.10.
  assert.equal(turnPenalty(5, 5, 0, -10, 0), 0.1);
  // Running +x, passing +x (forward): 0.
  assert.equal(turnPenalty(5, 5, 0, 10, 0), 0);
  // Standing still (speed < 0.5): 0.03.
  assert.equal(turnPenalty(0, 0, 0, -10, 0), 0.03);
  // Running +x, passing diagonally (+x, +y at 45-90 deg): 0.05.
  assert.equal(turnPenalty(5, 5, 0, 0, 10), 0.05);
});

test("failure error grows with pressure and distance", () => {
  const free = failureOffset(10, 0, 0.5);
  const pressedLong = failureOffset(40, 1, 0.5);
  const freeErr = Math.hypot(free.dx, free.dy);
  const pressedErr = Math.hypot(pressedLong.dx, pressedLong.dy);
  assert.ok(pressedErr > freeErr);
  // Same rand01 gives the same direction (deterministic shape).
  const a = failureOffset(20, 0.5, 0.25);
  const b = failureOffset(20, 0.5, 0.25);
  assert.equal(a.dx, b.dx);
  assert.equal(a.dy, b.dy);
});
