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
  TICKS_PER_SECOND,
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

// AMEND-C §4.1 (unit law §2): execution-speed helpers return METRES
// PER SECOND — the movePlayer per-tick displacement × TICKS_PER_SECOND.
// The pre-fix test asserted m/tick values (0.1495 / 0.175 / 0.315) and
// thereby encoded the DIAG-L5 units bug; those assertions are DELETED,
// not kept in parallel. Lockstep is two-way: helper / TICKS_PER_SECOND
// equals the movePlayer displacement formula on the same input (formula
// check), AND helper equals the known m/s value (unit check). This test
// FAILS on L5-broken code (helpers returned 0.1495/0.175/0.315 there).
test("jogSpeedMS/sprintSpeedMS return m/s (movePlayer displacement x 30)", () => {
  // pace 15, full energy: jog 4.485 m/s, sprint 8.073 m/s.
  assert.ok(Math.abs(jogSpeedMS(15, 100, false) - 4.485) < 1e-9);
  assert.ok(Math.abs(sprintSpeedMS(15, 100, false) - 8.073) < 1e-9);
  // pace 20, full energy: jog 5.25 m/s, sprint 9.45 m/s.
  assert.ok(Math.abs(jogSpeedMS(20, 100, false) - 5.25) < 1e-9);
  assert.ok(Math.abs(sprintSpeedMS(20, 100, false) - 9.45) < 1e-9);
  // Energy 50 scales by 0.775 (jog 3.476 m/s); injury halves (2.2425 m/s).
  assert.ok(Math.abs(jogSpeedMS(15, 50, false) - 4.485 * 0.775) < 1e-9);
  assert.ok(Math.abs(jogSpeedMS(15, 100, true) - 4.485 * 0.5) < 1e-9);
  // Sprint/jog ratio 1.8 (unchanged).
  assert.ok(Math.abs(sprintSpeedMS(15, 100, false) - jogSpeedMS(15, 100, false) * 1.8) < 1e-12);
  // Lockstep, two-way: helper / 30 = movePlayer displacement formula
  // (0.1495 m/tick at pace 15 / energy 100; 0.175 at pace 20),
  // and the helper itself is the known m/s value (asserted above).
  assert.ok(Math.abs(jogSpeedMS(15, 100, false) / TICKS_PER_SECOND - 0.1495) < 1e-9);
  assert.ok(Math.abs(jogSpeedMS(20, 100, false) / TICKS_PER_SECOND - 0.175) < 1e-9);
  assert.ok(Math.abs(jogSpeedMS(15, 50, false) / TICKS_PER_SECOND - 0.1495 * 0.775) < 1e-9);
  assert.equal(TICKS_PER_SECOND, 30);
});

// AMEND-C §4.2: lead regression on the fixed-point range 4–17 m.
// Cases recreated from diag-l5-raw.json group means (script
// scratch-b1/run-b1.ts, QC-verified): carrier (20,34), receiver
// (20+d0, 34), direction away (+x, goalward). Expected leads are the
// TRUE fixed-point outputs (exec × t*, t* self-consistent), NOT the
// linear exec × tFlight — the linear values (8.91 / 4.33 / 13.21 m)
// are wrong for the away direction (amplification 1/(1 − exec/20)).
// Each case ±30%; all three away leads must also lie in 4–17 m.
// exec is DERIVED from the helpers (group mean pace/energy from the
// raw data — sprint 15.16/58.70, jog 14.45/61.16, no-live 14.60/71.12),
// NOT a literal: on L5-broken code the helpers returned m/tick, so
// exec would be 0.22/0.12/0.13 and the leads 0.26–0.82 m — this test
// FAILS there. Literal execs would pass on broken code, because
// computeLeadPoint itself was never broken; only the helper lied.
test("amend-C lead regression: fixed-point leads in 4-17 m (away)", () => {
  const cases: { name: string; exec: number; tableExec: number; d0: number; expected: number }[] = [
    { name: "sprint-run", exec: sprintSpeedMS(15.16, 58.7, false), tableExec: 6.61, d0: 28.96, expected: 14.27 },
    { name: "jog-run", exec: jogSpeedMS(14.45, 61.16, false), tableExec: 3.63, d0: 26.02, expected: 5.77 },
    { name: "no-live-run", exec: jogSpeedMS(14.6, 71.12, false), tableExec: 3.85, d0: 68.84, expected: 16.38 },
  ];
  for (const c of cases) {
    // The derived exec must match the table mean (guards the derivation).
    assert.ok(
      Math.abs(c.exec - c.tableExec) / c.tableExec < 0.01,
      `${c.name}: derived exec ${c.exec.toFixed(3)} vs table ${c.tableExec}`,
    );
    const lead = computeLeadPoint(20, 34, 20 + c.d0, 34, 1, 0, { execSpeedMS: c.exec });
    const leadDist = Math.hypot(lead.x - (20 + c.d0), lead.y - 34);
    assert.ok(
      Math.abs(leadDist - c.expected) / c.expected <= 0.3,
      `${c.name}: leadDist ${leadDist.toFixed(2)} vs expected ${c.expected} (±30%)`,
    );
    assert.ok(
      leadDist >= 4 && leadDist <= 17,
      `${c.name}: leadDist ${leadDist.toFixed(2)} outside fixed-point range 4–17 m`,
    );
  }
});

// AMEND-D §1.4 T1: two-phase lead — same 3 DIAG-L5b cases as the
// AMEND-C regression above, now with jogSpeedMS passed through.
// Expected values are the OUTPUT OF THE FIXED FUNCTION (check-s1.ts
// verified: sprint 11.71, jog 5.77, no-live 16.38, all within 0.05 m),
// NOT a linear exec × t estimate — the fixed-point amplification is
// what the one-speed values (14.27 / 5.77 / 16.38) missed. ±10%
// distinguishes the two-phase sprint lead (11.71) from the one-speed
// lead (14.27, +21.9%): on L5b code the jog option is ignored and
// the sprint case FAILS.
test("amend-D T1: two-phase lead (sprint 11.71 / jog 5.77 / no-live 16.38)", () => {
  const cases: { name: string; pace: number; energy: number; sprint: boolean; d0: number; expected: number }[] = [
    { name: "sprint-run", pace: 15.16, energy: 58.7, sprint: true, d0: 28.96, expected: 11.71 },
    { name: "jog-run", pace: 14.45, energy: 61.16, sprint: false, d0: 26.02, expected: 5.77 },
    { name: "no-live-run", pace: 14.6, energy: 71.12, sprint: false, d0: 68.84, expected: 16.38 },
  ];
  for (const c of cases) {
    const jog = jogSpeedMS(c.pace, c.energy, false);
    const exec = c.sprint ? sprintSpeedMS(c.pace, c.energy, false) : jog;
    const lead = computeLeadPoint(20, 34, 20 + c.d0, 34, 1, 0, { execSpeedMS: exec, jogSpeedMS: jog });
    const leadDist = Math.hypot(lead.x - (20 + c.d0), lead.y - 34);
    assert.ok(
      Math.abs(leadDist - c.expected) / c.expected <= 0.1,
      `${c.name}: two-phase leadDist ${leadDist.toFixed(2)} vs expected ${c.expected} (±10%)`,
    );
  }
});

// AMEND-D §1.4 T2: two-phase invariants — damping never lengthens
// the lead; short flights (t ≤ t0) are unchanged; the taper still
// stops the lead at the edge.
test("amend-D T2: two-phase lead invariants", () => {
  // (a) Two-phase ≤ one-speed on the same input (away canonical),
  // STRICTLY shorter by a meaningful margin: on L5b the jog option
  // is ignored, so the two values are identical and this assert
  // FAILS there (the ≤ alone would pass on both builds).
  const two = computeLeadPoint(35, 34, 55, 34, 0, 0, { execSpeedMS: 8.073, jogSpeedMS: 4.485, runDirX: 1, runDirY: 0 });
  const one = computeLeadPoint(35, 34, 55, 34, 0, 0, { execSpeedMS: 8.073, runDirX: 1, runDirY: 0 });
  assert.ok(two.x <= one.x, `two-phase ${two.x} must not exceed one-speed ${one.x}`);
  assert.ok(one.x - two.x > 1, `two-phase must be strictly shorter: gap ${one.x - two.x} m`);
  assert.ok(Math.abs(two.x - 65.38) < 0.05, `away two-phase ${two.x}`);
  // (b) t ≤ t0 → identical (toward canonical: lead reached before
  // the receiver's initial flight time is up, so the jog phase
  // never starts).
  const twoT = computeLeadPoint(75, 34, 55, 34, 0, 0, { execSpeedMS: 8.073, jogSpeedMS: 4.485, runDirX: 1, runDirY: 0 });
  const oneT = computeLeadPoint(75, 34, 55, 34, 0, 0, { execSpeedMS: 8.073, runDirX: 1, runDirY: 0 });
  assert.ok(Math.abs(twoT.x - oneT.x) < 1e-9, `toward two-phase ${twoT.x} vs one-speed ${oneT.x}`);
  // (c) The taper still binds with jog passed: sideline sprint
  // stops exactly at the touchline, it does not overshoot.
  const tap = computeLeadPoint(20, 34, 50, 66, 0, 9.45, { execSpeedMS: 9.45, jogSpeedMS: 4.485 });
  assert.equal(tap.y, 68);
  assert.equal(tap.x, 50);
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
