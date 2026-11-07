import test from "node:test";
import assert from "node:assert/strict";
import {
  computeLeadPoint,
  scorePassTarget,
  receiverReadiness,
  turnPenalty,
  failureOffset,
  jogSpeedMS,
  sprintSpeedMS,
  unreachableLeadDiscount,
  D_REACH,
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

// L4 amendment A §2.2 SUPERSEDES the Slice-2 rule below: the lead
// point is still a physical prediction, but the RECEIVER MODEL
// inside it is now boundary-aware — a receiver sprinting toward
// the line checks their run at the edge instead of running out
// of the pitch. The old unclamped lead (111.2 past the goal line)
// was the direct cause of 56–65 out-of-pitch pass_failed leads
// per match in the L3 A/B measurement. The new lead stops at the
// edge (110, 34): the ball flies there, the receiver waits there,
// and a genuinely overhit ball still fails via notReached /
// intercepted at arrival — the exit path is not plugged, only
// the impossible out-of-pitch continuation is removed.
test("lead point stops at the edge (boundary-aware receiver model)", () => {
  const lead = computeLeadPoint(100, 34, 108, 34, 8, 0);
  // Ball at 20 m/s over 8 m takes 0.4 s; receiver at 8 m/s would
  // run 3.2 m further (unchecked 111.2, past the goal line) but
  // hits the goal line after 0.25 s and stops: lead.x = 110.
  assert.equal(lead.x, PITCH_LENGTH);
  assert.equal(lead.y, 34);
  assert.equal(lead.travelTime, 0.4);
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

// AMEND-B §1.2 (b1): execution-speed helpers match movePlayer
// exactly — same formula, jog 1.0 / sprint 1.8. Speeds are in
// m/tick here (movePlayer units); ×30 ticks/s gives m/s.
test("jogSpeedMS/sprintSpeedMS match the movePlayer formula", () => {
  // pace 15, full energy: jog 0.1495 m/tick = 4.485 m/s,
  // sprint 0.2691 m/tick = 8.073 m/s.
  assert.ok(Math.abs(jogSpeedMS(15, 100, false) - 0.1495) < 1e-9);
  assert.ok(Math.abs(sprintSpeedMS(15, 100, false) - 0.1495 * 1.8) < 1e-9);
  // pace 20, full energy: jog 0.175 m/tick = 5.25 m/s,
  // sprint 0.315 m/tick = 9.45 m/s.
  assert.ok(Math.abs(jogSpeedMS(20, 100, false) - 0.175) < 1e-9);
  assert.ok(Math.abs(sprintSpeedMS(20, 100, false) - 0.315) < 1e-9);
  // Energy 50 scales by 0.775; injury halves.
  assert.ok(Math.abs(jogSpeedMS(15, 50, false) - 0.1495 * 0.775) < 1e-9);
  assert.ok(Math.abs(jogSpeedMS(15, 100, true) - 0.1495 * 0.5) < 1e-9);
  assert.ok(Math.abs(sprintSpeedMS(15, 100, false) - jogSpeedMS(15, 100, false) * 1.8) < 1e-12);
});

// AMEND-B §1.2 (b1): a standing receiver with a live run direction
// is projected at the EXECUTED speed, not the current (zero)
// velocity. Fixed point: lead = 50 + 8.073 × (lead − 20)/20 ≈ 70.31.
test("lead with exec speed uses the run direction when standing still", () => {
  const lead = computeLeadPoint(20, 34, 50, 34, 0, 0, {
    execSpeedMS: 8.073,
    runDirX: 1,
    runDirY: 0,
  });
  assert.ok(lead.x > 70 && lead.x < 71, `lead.x ${lead.x}`);
  assert.equal(lead.y, 34);
  // Self-consistent travel time: t = dist(carrier, lead)/20.
  assert.ok(Math.abs(lead.travelTime - (lead.x - 20) / 20) < 1e-9);
  // And the lead really is pos + v_exec × t.
  assert.ok(Math.abs(lead.x - (50 + 8.073 * lead.travelTime)) < 0.1);
});

// AMEND-B §1.2 (b1): when the receiver will only jog, the lead is
// SHORTER than the legacy projection at the current sprint velocity
// (50 + 8 × 1.5 = 62). Fixed point with exec 4.485: ≈ 58.67.
test("lead with exec speed is shorter when the receiver will only jog", () => {
  const lead = computeLeadPoint(20, 34, 50, 34, 8, 0, { execSpeedMS: 4.485 });
  assert.ok(Math.abs(lead.x - 58.67) < 0.1, `lead.x ${lead.x}`);
  assert.ok(lead.x < 62, "shorter than the legacy sprint-velocity lead");
  assert.equal(lead.y, 34);
});

// AMEND-B §1.2: no motion and no run direction → lead is the
// current position (old behaviour preserved).
test("lead with exec speed and no motion and no run direction stays put", () => {
  const lead = computeLeadPoint(20, 34, 50, 34, 0, 0, { execSpeedMS: 4.485 });
  assert.deepEqual([lead.x, lead.y], [50, 34]);
  assert.equal(lead.travelTime, 1.5);
});

// AMEND-B §1.2 (b2): the iterated (lead, travelTime) pair is
// self-consistent — |lead − pos| / v_exec ≈ dist(carrier, lead)/20
// within 0.1 s (toward-carrier case: fixed point ≈ 41.43).
test("iterated lead is self-consistent (toward-carrier case)", () => {
  const lead = computeLeadPoint(20, 34, 50, 34, -8, 0, { execSpeedMS: 8 });
  assert.ok(Math.abs(lead.x - 41.43) < 0.05, `lead.x ${lead.x}`);
  const tExec = Math.abs(lead.x - 50) / 8;
  const tBall = Math.hypot(lead.x - 20, lead.y - 34) / 20;
  assert.ok(Math.abs(tExec - tBall) < 0.05, `tExec ${tExec} vs tBall ${tBall}`);
});

// AMEND-B §1.3: the boundary taper composes INSIDE every iteration
// — a sideline sprint stops at the touchline, it does not overshoot
// and it does not slide along the edge.
test("taper composes inside the iteration at the touchline", () => {
  const lead = computeLeadPoint(20, 34, 50, 66, 0, 9.45, { execSpeedMS: 9.45 });
  assert.equal(lead.y, 68);
  assert.equal(lead.x, 50);
});

// AMEND-B §1.3: mid-pitch the taper never binds, so the iterated
// lead is the plain fixed point (fixed point ≈ (47.11, 39.48)).
test("mid-pitch iterated lead is unaffected by the taper", () => {
  const lead = computeLeadPoint(10, 10, 40, 30, 3, 4, { execSpeedMS: 5 });
  assert.ok(Math.abs(lead.x - 47.11) < 0.1, `lead.x ${lead.x}`);
  assert.ok(Math.abs(lead.y - 39.48) < 0.1, `lead.y ${lead.y}`);
  assert.ok(lead.x <= 110 && lead.y <= 68, "lead in pitch");
});

// AMEND-B §1.4: D_REACH = 0.50 when the lead is unreachable even
// at a sprint, 0 otherwise — including the exact boundary.
test("unreachableLeadDiscount is 0.50 only beyond sprint reach", () => {
  // tFlight = 60/20 = 3 s; vNeed = (30 − 3)/3 = 9 > 8.1 → discount.
  assert.equal(unreachableLeadDiscount(50, 34, 80, 34, 20, 34, 8.1), 0.5);
  // tFlight = 50/20 = 2.5 s; vNeed = (20 − 3)/2.5 = 6.8 ≤ 8.1 → 0.
  assert.equal(unreachableLeadDiscount(50, 34, 70, 34, 20, 34, 8.1), 0);
  // Boundary: vNeed = 20 × (75 − 53)/(75 − 20) = 8 exactly → 0.
  assert.equal(unreachableLeadDiscount(50, 34, 75, 34, 20, 34, 8), 0);
  // Just beyond the boundary (vSprint 7.99 < 8) → discount.
  assert.equal(unreachableLeadDiscount(50, 34, 75, 34, 20, 34, 7.99), 0.5);
  // Already inside control radius → vNeed < 0 → 0.
  assert.equal(unreachableLeadDiscount(50, 34, 50, 34, 20, 34, 8.1), 0);
  assert.equal(D_REACH, 0.5);
});
