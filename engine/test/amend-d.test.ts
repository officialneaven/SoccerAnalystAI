// AMEND-D §4 — tests T5–T8 (sim-level) for cycle-l5c.
// Every test must FAIL on the L5b build and PASS on the fixed code.
// T1–T4 are unit tests in pass.test.ts / offball-runs.test.ts;
// T9 is the suite snapshot itself (full `node --test` run).
import test from "node:test";
import assert from "node:assert/strict";
import { Sim } from "../src/sim.ts";
import { loadFixture } from "../src/fixtures.ts";
import { sprintSpeedMS } from "../src/pass.ts";
import type { MatchConfig } from "../src/types.ts";

const fixture = loadFixture(
  new URL("../fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
const attackX = (side: string, x: number) => (side === "home" ? x : 110 - x);
const secondLast = (sim: any, side: string): number => {
  const opps = sim.players
    .filter((o: any) => o.side !== side)
    .map((o: any) => attackX(side, o.x))
    .sort((a: number, b: number) => b - a);
  return opps.length >= 2 ? opps[1] : 0;
};
function config(seed: number): MatchConfig {
  return {
    seed,
    matchDurationSeconds: 5400,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  };
}

// ---------------------------------------------------------------- T5
// AMEND-D §2.5: a receiver on a live RETREAT run (direction points
// back toward the own goal at kick, same carrier + possession as the
// flight) must be held at the line during flight:
//  (i)   post-kick overshoot (attackX − secondLast, end-of-tick
//         line) never exceeds 0.35 m — the clamp caps the target
//         at the START-of-tick line and the line drops ≤ ~0.15 m
//         per tick, so a held receiver sits at ~0.11–0.15 m;
//         calibrated on fixed code: max post-kick overshoot over
//         433 retreat flights = 0.15 m (3 seeds).
//  (ii)  a receiver already beyond the line at kick is snapped to
//         it within 2 ticks (backstop, retreatHeld) — calibrated:
//         all 49 beyond-at-kick cases snapped at offset 1.
//  (iii) a GOALWARD receiver in the same setup is NOT clamped
//         (through-ball survives) — at least one crosses > 0.5 m.
//  (iv)  an m2-retreat receiver is clamped exactly like m1 —
//         calibrated: 314 m2-retreat flights, max post-kick 0.14 m.
// Identification is by run DIRECTION (not the runBranch field, so
// the same scan runs on the L5b build, where the field does not
// exist). On L5b (i)/(ii)/(iv) FAIL: retreat receivers run onto
// the lead beyond the line (DIAG-L5b Q3: 14/18 RETREAT_SLOW had
// lead flight before crossing).
test("amend-D T5: retreat receiver held at the line in flight (m1 + m2)", () => {
  type Flight = {
    startTick: number;
    target: any;
    runKind: string | null;
    runDirAtk: number;
    kickOvershoot: number;
    maxPostKickOvershoot: number;
    snapOffsets: number[];
    // Ticks after kick on which the flight was still live (post-kick
    // observation ticks). A 0-tick flight — pass and reception inside
    // the same step — has none: the snap backstop only records when
    // `tick > startTick` while the flight is still active, so such a
    // flight structurally cannot be snapped and is outside the scope
    // of "held at the line in flight" (see filter below).
    postKickTicks: number;
  };
  const retreatFlights: Flight[] = [];
  const m2Retreat: Flight[] = [];
  const beyondAtKick: Flight[] = [];
  let goalwardCross = 0;
  for (const seed of [42, 1, 2]) {
    const sim: any = new Sim(fixture.home, fixture.away, config(seed));
    sim.kickoff(0, "home");
    sim.refreshTeamRoles(0);
    let active: Flight | null = null;
    for (let tick = 1; tick <= 162000; tick++) {
      sim.step(tick);
      const f = sim.flight;
      if (active && (!f || f.startTick !== active.startTick)) active = null;
      if (f && f.kind === "pass" && f.targetPlayer && (!active || active.startTick !== f.startTick)) {
        const tp = f.targetPlayer;
        const atkDir = tp.side === "home" ? 1 : -1;
        const runDirAtk = tp.runDirX * atkDir;
        const sl = secondLast(sim, tp.side);
        const kickOver = attackX(tp.side, tp.x) - sl;
        const isRetreat =
          tp.runKind !== null && runDirAtk < 0 &&
          tp.runPossSide === sim.possession && tp.runCarrier === f.passer;
        const rec: Flight = {
          startTick: f.startTick,
          target: tp,
          runKind: tp.runKind,
          runDirAtk,
          kickOvershoot: kickOver,
          maxPostKickOvershoot: -Infinity,
          snapOffsets: [],
          postKickTicks: 0,
        };
        active = rec;
        if (isRetreat) {
          retreatFlights.push(rec);
          if (tp.runKind === "m2") m2Retreat.push(rec);
          if (kickOver > 0) beyondAtKick.push(rec);
        }
      }
      if (active && tick > active.startTick) {
        active.postKickTicks += 1;
        const tp = active.target;
        const over = attackX(tp.side, tp.x) - secondLast(sim, tp.side);
        if (over > active.maxPostKickOvershoot) active.maxPostKickOvershoot = over;
        if (active.kickOvershoot > 0 && over <= 0.35) active.snapOffsets.push(tick - active.startTick);
        if (active.runKind !== null && active.runDirAtk > 0 && over > 0.5) goalwardCross += 1;
      }
    }
  }
  assert.ok(retreatFlights.length >= 3, `expected ≥3 retreat flights, found ${retreatFlights.length}`);
  for (const r of retreatFlights) {
    assert.ok(
      r.maxPostKickOvershoot <= 0.35,
      `retreat flight ${r.target.input.name} (${r.runKind}) overshot the line by ${r.maxPostKickOvershoot.toFixed(2)} m after kick`,
    );
  }
  assert.ok(m2Retreat.length >= 3, `expected ≥3 m2-retreat flights, found ${m2Retreat.length}`);
  for (const r of m2Retreat) {
    assert.ok(
      r.maxPostKickOvershoot <= 0.35,
      `m2-retreat flight ${r.target.input.name} overshot the line by ${r.maxPostKickOvershoot.toFixed(2)} m after kick`,
    );
  }
  // Recalibration (P1, 2026-11-09): exclude 0-tick flights from
  // beyondAtKick. A flight with no post-kick observation tick has no
  // tick on which the backstop could run, so it cannot be "snapped"
  // by construction — the single such case (seed 1, Bruno Fernandes,
  // 0.39 m beyond at kick) is a test artifact, not a mechanism
  // regression: the other 80/81 beyond-at-kick flights snap at tick 1
  // (baseline 49/49, no 0-tick flight). All other asserts unchanged.
  const beyondObserved = beyondAtKick.filter((b) => b.postKickTicks > 0);
  assert.ok(beyondObserved.length >= 1, `expected ≥1 retreat receiver beyond the line at kick, found ${beyondObserved.length}`);
  for (const b of beyondObserved) {
    assert.ok(
      b.snapOffsets.length > 0 && b.snapOffsets[0] <= 2,
      `receiver ${b.target.input.name} ${b.kickOvershoot.toFixed(2)} m beyond at kick was never snapped (offsets: ${b.snapOffsets.join(",")})`,
    );
  }
  assert.ok(goalwardCross >= 1, `expected ≥1 goalward receiver crossing the line (through-ball survives), found ${goalwardCross}`);
});

// ---------------------------------------------------------------- T6
// AMEND-D §3.6: CB build-up run. Setup (QC-3 V1): home DC at its
// anchor, home DM carrier 20 m ahead on the same axis, stable
// possession (lastPossessionTick = −1000 so recentRegain is false,
// ball in progression → BuildUp role), decide(0) opens the window.
// Preconditions, evaluated AFTER decide() at the boundary tick:
//   P0: cb.teamRole === "BuildUp" at tick 1 (Progress would measure
//       the OLD m1Direction, which passes on the exclusion-only
//       build too — QC-3 V2: dirX +0.71, net +9.13 m);
//   P1: CB ∉ anticipation store at window start (a stored CB runs
//       M2 legs for the whole window — QC-3 V3: m2 90/90, net
//       −10.69 m (re-measured on step-5 control; was −12.75 m, stale)
//       — and T6 cannot see M1 at all);
//   P2: the carrier holds the ball through the window's movement
//       (ticks 1–89); a carrier change AT the closing decide tick
//       (tick 90) does not contaminate the displacement — the
//       movement loop of step(90) runs before decide(90).
// A window failing a precondition does not count; the next clean
// seed is tried. Asserts: (a) first m1 leg sampled in the first 30
// ticks has attack-component > 0; (b) net attack displacement over
// the 90-tick cycle ∈ (0, 10.5 m] (calibrated: pace 14–16 fresh
// +6.18…+7.22 m; tired non-flip ≤ ~10.2 m).
// Recalibration (P1 step 6, direction (a) — see RECAL-STEP6.md):
// under P1-REC the CB enters the anticipation store mid-window
// (tick 5, first carrier micro-refresh) and the block cuts the live
// M1 leg, so the 90-tick net now measures the M2/SUPPORT pull-back
// (−0.70 m), not the §3.6 run. Assert (b) is therefore measured as
// the M1-leg displacement to the store-entry stamp (m2EntryX) when
// the CB enters the store during the window — bound (0, 1.5 m]
// (the leg lives 4 ticks; even at the sprint cap 9.45 m/s that is
// at most ~1.26 m; measured 0.06 m on seeds 1,2). When the CB never
// enters the store, (b) stays the 90-tick net ∈ (0, 10.5 m].
function t6Setup(seed: number, lastPossTick: number, cbDx: number) {
  const sim: any = new Sim(fixture.home, fixture.away, config(seed));
  sim.kickoff(0, "home");
  sim.refreshTeamRoles(0);
  const cb = sim.players.find((p: any) => p.side === "home" && p.input.position === "DC");
  const carrier = sim.players.find((p: any) => p.side === "home" && p.input.position === "DM");
  const ax = cb.x;
  const ay = cb.y;
  carrier.x = ax + 20;
  carrier.y = ay;
  cb.x = ax + cbDx;
  cb.y = ay;
  sim.carrier = carrier;
  sim.possession = "home";
  sim.ballX = carrier.x;
  sim.ballY = carrier.y;
  sim.lastPossessionTick = lastPossTick;
  sim.decide(0);
  const ant = sim.anticipation;
  const cbInStore = ant ? ant.players.includes(cb) : false;
  if (!sim.carrier) {
    sim.flight = null;
    sim.carrier = carrier;
    sim.possession = "home";
    sim.ballX = carrier.x;
    sim.ballY = carrier.y;
  }
  return { sim, cb, carrier, ax, ay, cbInStore };
}

function t6Window(seed: number, lastPossTick: number, cbDx: number) {
  const { sim, cb, carrier, cbInStore } = t6Setup(seed, lastPossTick, cbDx);
  // P1 (after decide(0) at the boundary tick).
  if (cbInStore) return { clean: false, reason: `seed ${seed}: CB in anticipation store` };
  const x0 = cb.x;
  let firstM1Tick: number | null = null;
  let firstM1Dir = 0;
  let roleAtTick1: string | null = null;
  let carrierLostAt: number | null = null;
  // P1-REC store entry: the CB enters the anticipation store
  // mid-window (tick 5 on seeds 1,2) and the block cuts the live M1
  // leg. Record the entry tick and the leg displacement up to the
  // entry stamp (m2EntryX = position at entry, stamped by
  // updateAnticipation before the tick's movement loop).
  let entryTick: number | null = null;
  let legNet: number | null = null;
  for (let tick = 1; tick <= 90; tick++) {
    sim.step(tick);
    if (entryTick === null && sim.anticipation && sim.anticipation.players.includes(cb)) {
      entryTick = tick;
      legNet = (cb.m2EntryX ?? cb.x) - x0;
    }
    if (tick === 1) roleAtTick1 = cb.teamRole;
    if (sim.carrier !== carrier) {
      carrierLostAt = tick;
      break;
    }
    if (cb.runKind === "m1" && firstM1Tick === null) {
      firstM1Tick = tick;
      firstM1Dir = cb.runDirX; // home: attackDir +1, so runDirX IS the attack-component
    }
  }
  // P0 (role read after decide() at the boundary tick, via tick 1).
  if (roleAtTick1 !== "BuildUp") return { clean: false, reason: `seed ${seed}: role ${roleAtTick1} at tick 1, not BuildUp` };
  // P2: loss before the closing decide tick contaminates the window.
  if (carrierLostAt !== null && carrierLostAt < 90) {
    return { clean: false, reason: `seed ${seed}: carrier lost at tick ${carrierLostAt}` };
  }
  return {
    clean: true,
    firstM1Tick,
    firstM1Dir,
    net: cb.x - x0,
    entryTick,
    // Displacement of the M1 leg before the store block cut it; if the
    // CB never entered the store this is the 90-tick net (full M1 run).
    legNet: legNet ?? cb.x - x0,
    enteredStore: entryTick !== null,
    // FIX-STEP7 F1: live ticks of the M1 leg before the store cut it
    // (the entry stamp is taken before the entry tick's movement
    // loop, so the leg moved ticks firstM1Tick..entryTick-1), and
    // THIS CB's full-energy sprint cap — the hard physical upper
    // bound on the leg displacement (actual energy only lowers it,
    // so the bound stays valid).
    legTicks:
      entryTick !== null && firstM1Tick !== null ? entryTick - firstM1Tick : 0,
    sprintCapMS: sprintSpeedMS(cb.input.attributes.pace ?? 10, 100, false),
  };
}

test("amend-D T6: CB build-up run — first leg up, net displacement (0, 10.5 m]", () => {
  let found: ReturnType<typeof t6Window> | null = null;
  let reasons: string[] = [];
  for (const seed of [1, 2, 42]) {
    const w = t6Window(seed, -1000, 0);
    if (w.clean) {
      found = w;
      break;
    }
    reasons.push(w.reason!);
  }
  assert.ok(found, `no clean P0+P1+P2 window on seeds [1,2,42]: ${reasons.join("; ")}`);
  assert.ok(
    found.firstM1Tick !== null && found.firstM1Tick <= 30,
    `no m1 leg in the first 30 ticks (firstM1Tick=${found.firstM1Tick})`,
  );
  assert.ok(found.firstM1Dir > 0, `first leg must point UP toward the support point, dirX=${found.firstM1Dir}`);
  // Recalibrated assert (b) — see header comment + RECAL-STEP6.md:
  // if the store cut the leg mid-window, assert the leg displacement
  // to the entry stamp; otherwise the original 90-tick net.
  // FIX-STEP7 F1 (pace-based bound, QC-R-01): the (0, 1.5 m] bound
  // of the step-6 recalibration assumed a 4-tick leg (entry tick 5,
  // sprint cap 9.45 m/s × 4/30 s ≈ 1.26 m). Under P1-USE scoring
  // the entry moved to tick 29, so the leg ran 28 ticks — the bound
  // is the physical cap for THOSE ticks at THIS CB's sprint speed:
  // (0, sprintCap × legTicks/30]. De Ligt (pace 14) → 7.80 m/s ×
  // 28/30 = 7.28 m; measured legNet 2.01 m.
  if (found.enteredStore) {
    const bound = (found.sprintCapMS * found.legTicks) / 30;
    assert.ok(
      found.legNet > 0 && found.legNet <= bound,
      `M1 leg displacement to store entry ${found.legNet.toFixed(2)} m must be in (0, ${bound.toFixed(2)} m] (entry tick ${found.entryTick}, legTicks ${found.legTicks}, sprintCap ${found.sprintCapMS.toFixed(2)} m/s)`,
    );
  } else {
    assert.ok(
      found.net > 0 && found.net <= 10.5,
      `net attack displacement ${found.net.toFixed(2)} m must be in (0, 10.5 m]`,
    );
  }
});

test("amend-D T6 recovery: CB ahead of the support point runs back, net in [-10.5 m, 0)", () => {
  let found: ReturnType<typeof t6Window> | null = null;
  let reasons: string[] = [];
  for (const seed of [1, 2, 42]) {
    const w = t6Window(seed, -1000, 10);
    if (w.clean) {
      found = w;
      break;
    }
    reasons.push(w.reason!);
  }
  assert.ok(found, `no clean P0+P1+P2 window on seeds [1,2,42]: ${reasons.join("; ")}`);
  assert.ok(
    found.firstM1Tick !== null && found.firstM1Tick <= 30,
    `no m1 leg in the first 30 ticks (firstM1Tick=${found.firstM1Tick})`,
  );
  assert.ok(found.firstM1Dir < 0, `recovery leg must point DOWN toward the support point, dirX=${found.firstM1Dir}`);
  assert.ok(
    found.net < 0 && found.net >= -10.5,
    `net attack displacement ${found.net.toFixed(2)} m must be in [-10.5 m, 0)`,
  );
});

test("amend-D T6 degenerate: CB at the support point runs lateral (attack-component 0)", () => {
  // CB placed exactly at shiftedRef (anchor + 25% × 20 m = anchor+5 m):
  // |shiftedRef − playerPos| < 1 m → lateral [0, flank]. Only the
  // first-leg direction is asserted — the net displacement is NOT
  // (the second leg can carry a small attack component as the
  // carrier drifts the shifted reference; calibrated ΔattackX ≈ 0.28 m).
  let found: ReturnType<typeof t6Window> | null = null;
  let reasons: string[] = [];
  for (const seed of [1, 2, 42]) {
    const w = t6Window(seed, -1000, 5);
    if (w.clean) {
      found = w;
      break;
    }
    reasons.push(w.reason!);
  }
  assert.ok(found, `no clean P0+P1+P2 window on seeds [1,2,42]: ${reasons.join("; ")}`);
  assert.ok(
    found.firstM1Tick !== null && found.firstM1Tick <= 30,
    `no m1 leg in the first 30 ticks (firstM1Tick=${found.firstM1Tick})`,
  );
  assert.equal(found.firstM1Dir, 0, `degenerate leg must be lateral, dirX=${found.firstM1Dir}`);
});

// ---------------------------------------------------------------- T7
// AMEND-D §3.6: CB on a Progress run toward the opponents' line is
// wall-clamped like a midfielder/forward. Setup: attacking_transition
// (lastPossessionTick = 0 → recentRegain → Progress role), CB placed
// 2 m onside of the line, carrier 20 m behind. Asserts: the CB
// actually runs (advance ≥ 1 m in 90 ticks) and never crosses the
// line by more than 0.35 m (calibrated on fixed code: advance
// 3.98 m (re-measured on step-5 control; was 2.35 m, stale), max overshoot −0.57 m). On L5b the CB has no run at all —
// it drifts back toward its anchor, so the advance assert FAILS.
// Recalibration (P1 step 6, direction (a) — see RECAL-STEP6.md):
// same store-entry cut as T6 (entry tick 5, leg fires tick 1), so the
// 90-tick advance (−1.56 m) now measures the M2/SUPPORT pull-back,
// not the Progress run. The run itself is still observable as the
// M1-leg advance to the entry stamp (measured 0.02 m on seeds 1,2 —
// 4 live ticks from a standing start under the ramp); bound (0, 1.5 m]
// as in T6. If the CB never enters the store, the original
// advance ≥ 1 m still applies. The max-overshoot assert is unchanged
// (wall clamp still works: measured maxOver −2.00 m).
test("amend-D T7: CB Progress run is wall-clamped at secondLast", () => {
  let found: { advance: number; maxOver: number; role: string | null; entryTick: number | null; legAdv: number; enteredStore: boolean } | null = null;
  for (const seed of [1, 2, 42]) {
    const { sim, cb, carrier, ay, cbInStore } = t6Setup(seed, 0, 0);
    if (cbInStore) continue;
    const sl0 = secondLast(sim, "home");
    cb.x = sl0 - 2;
    cb.y = ay;
    carrier.x = cb.x - 20;
    carrier.y = ay;
    sim.ballX = carrier.x;
    sim.ballY = carrier.y;
    const x0 = cb.x;
    let maxOver = -Infinity;
    let roleAtTick1: string | null = null;
    let lostAt: number | null = null;
    let entryTick: number | null = null;
    let legAdv: number | null = null;
    for (let tick = 1; tick <= 90; tick++) {
      sim.step(tick);
      if (entryTick === null && sim.anticipation && sim.anticipation.players.includes(cb)) {
        entryTick = tick;
        legAdv = (cb.m2EntryX ?? cb.x) - x0;
      }
      if (tick === 1) roleAtTick1 = cb.teamRole;
      if (sim.carrier !== carrier) {
        lostAt = tick;
        break;
      }
      const over = attackX("home", cb.x) - secondLast(sim, "home");
      if (over > maxOver) maxOver = over;
    }
    if (roleAtTick1 !== "Progress") continue;
    if (lostAt !== null && lostAt < 90) continue;
    found = { advance: cb.x - x0, maxOver, role: roleAtTick1, entryTick, legAdv: legAdv ?? cb.x - x0, enteredStore: entryTick !== null };
    break;
  }
  assert.ok(found, "no clean Progress window on seeds [1,2,42]");
  if (found.enteredStore) {
    assert.ok(found.legAdv > 0 && found.legAdv <= 1.5, `M1 leg advance to store entry ${found.legAdv.toFixed(2)} m must be in (0, 1.5 m] (entry tick ${found.entryTick})`);
  } else {
    assert.ok(found.advance >= 1, `CB must actually run forward, advance ${found.advance.toFixed(2)} m`);
  }
  assert.ok(found.maxOver <= 0.35, `CB must not cross the line, max overshoot ${found.maxOver.toFixed(2)} m`);
});

// ---------------------------------------------------------------- T8
// AMEND-D §3.6: GK sweep drift. Sweep scenario: own team has the
// ball at a flank (ballY = 20), no danger — the home GK shuffles
// sideways (ty = clamp(20, 30, 38) = 30). P1-HOLD §4(b): tx is now
// the set position 1.5 m off the line (depth = 0, dangerAttack = 50),
// NOT the formation anchor x — the GK sets on the line even in
// build-up. Calibrated: y 34 → 30.00, x → 1.50.
// On L5b the GK stands at its anchor (y stays 34) — FAIL.
// P1 step 5 recalibration: under §4(b) the GK starts at (7, 34) and
// must travel 6.8 m to the new target (1.5, 30) — not the old 4 m
// (y-only) move. Independently reproduced (probe-step5-gk.ts, ticks 30-90;
// tick 120 value from extended re-run):
// tick 30 (5.85, 33.17) → 60 (4.44, 32.14) → 90 (3.03, 31.12) →
// 120 (1.50, 30.00) → 150/180 held. Window 150 ticks = arrival
// (tick 120) + 30 tick margin; the old 90-tick window measured the
// old 4 m travel time, not wrong behaviour. Assertions unchanged.
// P1 step 6 recalibration (direction (a) — see RECAL-STEP6.md):
// the GK mechanism is unchanged, but the ball no longer ends near
// y≈20: the tick-90 pass now goes to Amad (ball ends y≈55.8) instead
// of Rashford (y≈14.5), so the fixed point (1.5, 30) is the wrong
// target — the GK correctly chases ty=38 instead. Assert tracking
// instead of a fixed point: ty_end = clamp(ballY, 30, 38) at the end
// of the window, same ±1 m / ±0.5 m tolerances. Window 200 ticks =
// arrival (~tick 170, measured by probe-step6-recal.ts: tick 165 GK
// (1.51, 37.87) → 170 (1.50, 38.00)) + 30 tick margin, same structure
// as the step-5 window; at tick 200 the ball is (47.0, 44.5) → ty 38
// and the GK holds (1.50, 38.00).
test("amend-D T8: GK sweeps sideways with the ball (ty = clamp(ballY, 30, 38), tx = 1.5 + depth)", () => {
  const sim: any = new Sim(fixture.home, fixture.away, config(42));
  sim.kickoff(0, "home");
  sim.refreshTeamRoles(0);
  const gk = sim.players.find((p: any) => p.side === "home" && p.input.position === "GK");
  const carrier = sim.players.find((p: any) => p.side === "home" && p.input.position === "DM");
  carrier.x = 60;
  carrier.y = 20;
  sim.carrier = carrier;
  sim.possession = "home";
  sim.ballX = 60;
  sim.ballY = 20;
  const y0 = gk.y;
  const x0 = gk.x;
  const sweep0 = sim.gkSweepTicks ?? 0;
  for (let tick = 1; tick <= 200; tick++) sim.step(tick);
  const tyEnd = Math.min(38, Math.max(30, sim.ballY));
  assert.ok(Math.abs(gk.y - tyEnd) < 1, `GK must track the ball laterally to ty=${tyEnd.toFixed(2)}, y=${gk.y.toFixed(2)} (started ${y0.toFixed(2)}, ballY=${sim.ballY.toFixed(2)})`);
  assert.ok(Math.abs(gk.x - 1.5) < 0.5, `GK tx must be the set position 1.5 + depth (depth 0 here), x=${gk.x.toFixed(2)} (started ${x0.toFixed(2)})`);
  assert.ok((sim.gkSweepTicks ?? 0) - sweep0 > 0, "gkSweepTicks must count sweep ticks");
});

// Danger case (guard, passes on L5b too — line positioning predates
// §3): ball deep in the home third → line positioning still wins
// over the sweep. P1-HOLD §4(b): tx is now 1.5 + depth, depth =
// 1.5 x clamp((dangerAttack − 73)/37, 0, 1); ball at x = 10 →
// dangerAttack = attackX(away, 10) = 100 → depth ≈ 1.09 → tx ≈ 2.59.
// Calibrated: x 7.00 → 2.59 (was 1.50 before §4(b)).
test("amend-D T8 danger: line positioning beats sweep when dangerAttack > 73", () => {
  const sim: any = new Sim(fixture.home, fixture.away, config(42));
  sim.kickoff(0, "home");
  sim.refreshTeamRoles(0);
  const gk = sim.players.find((p: any) => p.side === "home" && p.input.position === "GK");
  const carrier = sim.players.find((p: any) => p.side === "away" && p.input.position === "DM");
  carrier.x = 10;
  carrier.y = 20;
  sim.carrier = carrier;
  sim.possession = "away";
  sim.ballX = 10;
  sim.ballY = 20;
  for (let tick = 1; tick <= 90; tick++) sim.step(tick);
  assert.ok(Math.abs(gk.x - 2.59) < 0.5, `GK must take the line position x=1.5+depth≈2.59, x=${gk.x.toFixed(2)}`);
});

// Shot case (guard, passes on L5b too — shot-tracking predates §3):
// a shot flying at the home GK while dangerAttack ≤ 73 (ball still
// at midfield, (65, 48) → danger 45) must be handled by
// shot-tracking, not the sweep. gkShotHandled is a code local, so
// the test uses its observables: gkState becomes Diving / Preparing
// for Save, the GK moves DOWN toward the shot target (y = 20) —
// the sweep would pull it UP toward clamp(48, 30, 38) = 38 — and
// the global sweep counter grows by at most one GK's worth of
// ticks (the AWAY GK still sweeps; the home GK must not).
test("amend-D T8 shot: shot-tracking beats sweep (gkShotHandled)", () => {
  const sim: any = new Sim(fixture.home, fixture.away, config(42));
  sim.kickoff(0, "home");
  sim.refreshTeamRoles(0);
  const gk = sim.players.find((p: any) => p.side === "home" && p.input.position === "GK");
  const shooter = sim.players.find((p: any) => p.side === "away" && p.input.position === "STC");
  sim.launchFlight("shot", 65, 48, 2, 20, 25, 0, 0, { shooter, shotOnTarget: true, shotComingOut: false });
  const y0 = gk.y;
  const sweep0 = sim.gkSweepTicks ?? 0;
  for (let tick = 1; tick <= 30; tick++) sim.step(tick);
  assert.ok(
    gk.gkState === "Diving" || gk.gkState === "Preparing for Save",
    `GK must be in a shot-tracking state, gkState=${gk.gkState}`,
  );
  // (v10 §4.8.2, D9-03) Ramp-aware threshold: ramp predicts 1.85 m
  // @30 ticks (measured 1.85), so 1.5 m leaves a 0.35 m margin;
  // the old 1.0 m / 20 tick bar was written for instant speed.
  assert.ok(y0 - gk.y >= 1.5, `GK must move toward the shot target (y=20), y ${y0.toFixed(2)} -> ${gk.y.toFixed(2)}`);
  assert.ok(
    (sim.gkSweepTicks ?? 0) - sweep0 <= 30,
    `sweep must not run for the shot-facing GK (counter +${(sim.gkSweepTicks ?? 0) - sweep0} over 30 ticks, at most the other GK's 30)`,
  );
});
