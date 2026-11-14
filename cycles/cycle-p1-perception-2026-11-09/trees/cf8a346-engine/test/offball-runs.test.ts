import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  m1Direction,
  m1BuildUpDirectionBackLine,
  m2Direction,
  shiftedReference,
  secondLastAttackX,
  laneClear,
  reflectAtEdge,
  runTarget,
  attackRunGate,
  runBranchFromDir,
  wallClampTargetX,
  wallBackstopX,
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

// AMEND-D §2.5 T3: gate margin M_GATE_M = 0.55 m. d is the distance
// to the line (secondLast − attackX, home frame). 0 ≤ d < 0.55 →
// lateral (the JOINT_NEITHER band: median dIssue 0.23 m); d ≥ 0.55
// → goalward, capped at the line; d < 0 → retreat, unchanged.
// Float note: x = 54.45 against line 55 gives d = 0.549999… < 0.55
// in binary, so the boundary case uses line 20 / x 19.45
// (d = 0.5500000000000007 ≥ 0.55). On L5b (no margin) the d = 0.23
// and d = 0.54 cases return goalward — both asserts FAIL there.
test("amend-D T3: attackRunGate margin (d=0.23/0.54 lateral, 0.55/2 goalward, -1 retreat)", () => {
  const g023 = attackRunGate("home", 54.77, 34, 55, 110, 68);
  assert.deepEqual([g023.dirX, g023.dirY], [0, 1]);
  assert.equal(g023.branch, "lateral");
  assert.equal(g023.marginLateral, true);
  const g054 = attackRunGate("home", 54.46, 34, 55, 110, 68);
  assert.deepEqual([g054.dirX, g054.dirY], [0, 1]);
  assert.equal(g054.branch, "lateral");
  assert.equal(g054.marginLateral, true);
  const g055 = attackRunGate("home", 19.45, 34, 20, 110, 68);
  assert.deepEqual([g055.dirX, g055.dirY], [1, 0]);
  assert.equal(g055.branch, "goalward");
  assert.ok(Math.abs(g055.capM - 0.55) < 1e-9, `boundary cap ${g055.capM}`);
  const g2 = attackRunGate("home", 53, 34, 55, 110, 68);
  assert.deepEqual([g2.dirX, g2.dirY], [1, 0]);
  assert.equal(g2.branch, "goalward");
  assert.equal(g2.capM, 2);
  const gNeg = attackRunGate("home", 56, 34, 55, 110, 68);
  assert.deepEqual([gNeg.dirX, gNeg.dirY], [-1, 0]);
  assert.equal(gNeg.branch, "retreat");
  assert.equal(gNeg.capM, 1);
});

// AMEND-D §2.5 T4: runBranchFromDir pure helper + static checks
// that the SimPlayer run state is initialised and cleared together
// with runKind (a missing initialiser makes the field `undefined`
// instead of `null`; a missing clear leaves a stale branch on a
// player whose run was invalidated).
test("amend-D T4: runBranchFromDir + runBranch init/clear (static)", () => {
  assert.equal(runBranchFromDir(1, 0, 1), "goalward");
  assert.equal(runBranchFromDir(-1, 0, 1), "retreat");
  assert.equal(runBranchFromDir(0, 1, 1), "lateral");
  assert.equal(runBranchFromDir(0, -1, 1), "lateral");
  // attackDir −1 (away) flips the sign.
  assert.equal(runBranchFromDir(1, 0, -1), "retreat");
  assert.equal(runBranchFromDir(-1, 0, -1), "goalward");
  assert.equal(runBranchFromDir(0, 1, -1), "lateral");
  // Static checks on the Sim source (read, not executed).
  const src = readFileSync(new URL("../src/sim.ts", import.meta.url), "utf8");
  const initCount = (src.match(/runBranch: null/g) ?? []).length;
  assert.equal(initCount, 2, `runBranch: null must appear in both SimPlayer constructor literals, found ${initCount}`);
  assert.ok(src.includes("let retreatHeld = false"), "let retreatHeld = false must exist next to the per-tick locals");
  // Every `runKind = null` site must clear runBranch on the same
  // or the next line.
  const lines = src.split("\n");
  for (let i = 0; i < lines.length; i++) {
    if (/\.runKind = null/.test(lines[i]) && !/runBranch/.test(lines[i])) {
      const next = lines[i + 1] ?? "";
      assert.ok(
        /runBranch = null/.test(next),
        `sim.ts:${i + 1} sets runKind = null without clearing runBranch on the next line`,
      );
    }
  }
});

// AMEND-D §3.3(a): m1BuildUpDirectionBackLine — the CB's BuildUp
// direction is computed FROM THE PLAYER toward the support point,
// not from the carrier. Standard scenario (CB at anchor, carrier
// 20 m ahead on the same axis): direction points UP toward the
// support point (attack-component > 0), never back toward the
// own goal.
test("amend-D §3 helper: m1BuildUpDirectionBackLine points from the player to the support point", () => {
  const d = m1BuildUpDirectionBackLine([25, 34], [30, 34], [45, 34], 1);
  assert.deepEqual(d, [1, 0]);
  assert.ok(Math.abs(Math.hypot(d[0], d[1]) - 1) < 1e-9, "unit length");
  // Degenerate axis (|v| < 1 m) → lateral, nearest flank.
  assert.deepEqual(m1BuildUpDirectionBackLine([30, 20], [30, 20.5], [45, 20], -1), [0, -1]);
  // Too close to the carrier (< 5 m) → lateral, never crowd.
  assert.deepEqual(m1BuildUpDirectionBackLine([44, 34], [30, 34], [45, 34], 1), [0, 1]);
  // Recovery: CB already ahead of the support point → back toward it.
  const back = m1BuildUpDirectionBackLine([35, 34], [30, 34], [45, 34], 1);
  assert.ok(back[0] < 0, `recovery direction ${back}`);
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

// AMEND-B §2.1(i): wall target clamp (pure).
test("wallClampTargetX caps a goalward run target at the line", () => {
  // Home runner, target beyond the line (60 > 55) → capped at 55.
  assert.equal(wallClampTargetX("home", 60, 55, 110), 55);
  // Away mirrors: tx = 50 is attack 60 > 55 → floored at 110 − 55 = 55.
  assert.equal(wallClampTargetX("away", 50, 55, 110), 55);
  // Onside targets are untouched (lateral coordinate never moves).
  assert.equal(wallClampTargetX("home", 50, 55, 110), 50);
  assert.equal(wallClampTargetX("away", 60, 55, 110), 60);
  // Exactly at the line is onside.
  assert.equal(wallClampTargetX("home", 55, 55, 110), 55);
});

// AMEND-B §2.1(ii): wall position backstop (pure).
test("wallBackstopX puts a runner back on the line", () => {
  assert.equal(wallBackstopX("home", 60, 55, 110), 55);
  assert.equal(wallBackstopX("away", 50, 55, 110), 55);
  assert.equal(wallBackstopX("home", 50, 55, 110), 50);
  assert.equal(wallBackstopX("away", 60, 55, 110), 60);
});

// AMEND-B §6.2 sim-level scan: rule (a) flight effort, the wall
// target clamp counter, and both backstop exemptions — observed by
// stepping the sim tick by tick (run() cannot show mid-flight
// state). One scan pass collects all four observations; the quotas
// are existence proofs, not calibrations. Scan conditions exclude
// the branches that stand BEFORE the flight branch in assignEffort
// (loose-ball sprint) so the observed effort can only come from
// rule (a); a flight counts only when it predates the tick (its
// effort was set while it was active).
test("amend-B sim-level scan: rule (a) effort, wall clamp, backstop exemptions", () => {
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
  let sprintInFlight = 0;
  let jogFloor = 0;
  let flightBeyondLine = 0;
  let retreatBeyondLine = 0;
  for (const seed of [42, 1, 2]) {
    if (sprintInFlight >= 3 && jogFloor >= 3 && flightBeyondLine >= 1 && retreatBeyondLine >= 1) break;
    const config: MatchConfig = {
      seed,
      matchDurationSeconds: 5400,
      ticksPerSecond: 30,
      engineVersion: "0.7.0",
      datasetVersion: "fm84-2026-07-03",
      tacticVersion: "4-2-3-1-placeholder",
    };
    const sim: any = new Sim(fixture.home, fixture.away, config);
    sim.kickoff(0, "home");
    sim.refreshTeamRoles(0);
    for (let tick = 1; tick <= 162000; tick++) {
      sim.step(tick);
      const f = sim.flight;
      // Rule (a): flight receiver effort.
      if (
        f && f.kind === "pass" && f.targetPlayer && f.startTick < tick &&
        !sim.looseBall
      ) {
        const r = f.targetPlayer;
        if (!r.injured) {
          const liveSprintRun =
            r.runKind !== null && r.runSpeed === "sprint" &&
            r.runPossSide === sim.possession && r.runCarrier === f.passer;
          if (liveSprintRun) {
            assert.equal(r.effort, "sprint", `seed ${seed} tick ${tick}: receiver ${r.input.name} on a live sprint run must sprint in flight`);
            sprintInFlight += 1;
          } else {
            assert.equal(r.effort, "jog", `seed ${seed} tick ${tick}: receiver ${r.input.name} with no live sprint run must keep the jog floor in flight`);
            jogFloor += 1;
          }
          // Backstop flight exemption: a flight receiver beyond the
          // line at end of tick proves the backstop did not snap
          // them (a snap would leave attackX == secondLast).
          if (attackX(r.side, r.x) > secondLast(sim, r.side)) flightBeyondLine += 1;
        }
      }
      // Backstop retreat exemption: a retreating runner on a LIVE
      // run (within cap, same side as the carrier, no restart,
      // not injured, not back line) beyond the line at end of tick
      // proves the backstop did not snap them back to the line.
      if (sim.carrier && !sim.restartPending && !sim.restartRestriction) {
        for (const p of sim.players) {
          if (p.side !== sim.carrier.side || p.injured) continue;
          if (p.input.position === "GK" || ["DC", "DL", "DR", "WBL", "WBR"].includes(p.input.position)) continue;
          if (p.runKind === null) continue;
          const atkComp = p.runDirX * (p.side === "home" ? 1 : -1);
          if (atkComp > 0) continue;
          const runDist = Math.hypot(p.x - p.runStartX, p.y - p.runStartY);
          if (runDist >= p.runCapM) continue;
          if (attackX(p.side, p.x) > secondLast(sim, p.side)) retreatBeyondLine += 1;
        }
      }
      if (sprintInFlight >= 3 && jogFloor >= 3 && flightBeyondLine >= 1 && retreatBeyondLine >= 1) break;
    }
  }
  assert.ok(sprintInFlight >= 3, `expected ≥3 sprint-run receivers in flight, found ${sprintInFlight}`);
  assert.ok(jogFloor >= 3, `expected ≥3 jog-floor receivers in flight, found ${jogFloor}`);
  assert.ok(flightBeyondLine >= 1, `expected ≥1 flight receiver beyond the line, found ${flightBeyondLine}`);
  assert.ok(retreatBeyondLine >= 1, `expected ≥1 retreating runner beyond the line, found ${retreatBeyondLine}`);
});

// AMEND-B §6.2: the wall target clamp must fire in a real match
// (goalward runs near the line are routine), and through-balls
// must survive the wall (hard gate §5.3: completions > 0).
test("wall target clamp fires and through-balls survive (seed 42)", () => {
  const fixture = loadFixture(
    new URL("../fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
  );
  const config: MatchConfig = {
    seed: 42,
    matchDurationSeconds: 5400,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  };
  const sim = new Sim(fixture.home, fixture.away, config);
  const r = sim.run();
  assert.ok(sim.wallTargetClampCount > 0, `wall target clamp never fired (count ${sim.wallTargetClampCount})`);
  const through = r.playerMetrics.reduce((a, p) => a + p.passThrough, 0);
  assert.ok(through > 0, `through-ball completions must be > 0, got ${through}`);
});

// AMEND-C §4.3: receivers in flight must actually move (seed 42).
// Exact-tick join — receiver position at kick tick vs resolve tick —
// observed by stepping the sim tick by tick (run() cannot show
// mid-flight state), same pattern as the §6.2 scan above. Set =
// SUCCESS flights with a live sprint run at kick and flightTicks ≥ 30
// (long enough to move visibly at ~6.6 m/s). On L5-broken code this
// set has n = 189, static 100.0%, mean exactDisp 0.36 m (DIAG-L5 §1),
// so both asserts FAIL there. SUCCESS-only is mandatory: counting
// failed flights too drops static to 84.5% on broken code, and a
// < 100% bar would pass there. Mean (not per-receiver) because a
// receiver wall-clamped at the line may legitimately stand at target.
test("amend-C sim-level: sprint-run receivers move in flight (seed 42)", () => {
  const fixture = loadFixture(
    new URL("../fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
  );
  const config: MatchConfig = {
    seed: 42,
    matchDurationSeconds: 5400,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  };
  const sim: any = new Sim(fixture.home, fixture.away, config);
  sim.kickoff(0, "home");
  sim.refreshTeamRoles(0);
  type Tracked = {
    target: any;
    targetName: string;
    startTick: number;
    kickX: number;
    kickY: number;
    sprintRun: boolean;
  };
  let active: Tracked | null = null;
  const disps: number[] = [];
  for (let tick = 1; tick <= 162000; tick++) {
    const prevEvents = sim.events.length;
    sim.step(tick);
    const f = sim.flight;
    const newEvents = sim.events.slice(prevEvents);
    // 1. The tracked flight resolved this tick (flight gone, or
    // replaced by a new flight launched in the same tick — decide
    // runs after flight resolution inside step()).
    if (active && (!f || f.startTick !== active.startTick)) {
      const ok = newEvents.some(
        (e: any) => e.type === "pass" && (e.detail ?? "").includes(`to ${active!.targetName}`),
      );
      const flightTicks = tick - active.startTick;
      if (ok && active.sprintRun && flightTicks >= 30) {
        disps.push(
          Math.hypot(active.target.x - active.kickX, active.target.y - active.kickY),
        );
      }
      active = null;
    }
    // 2. A new pass flight started this tick: record kick-time state.
    // (Post-step position IS the kick-time position: decide() launches
    // after the movement loop inside step(), same capture point as
    // the DIAG-L5 instrumentation in launchFlight.)
    if (f && f.kind === "pass" && f.targetPlayer && (!active || active.startTick !== f.startTick)) {
      const tp = f.targetPlayer;
      const liveRun =
        tp.runKind !== null &&
        tp.runPossSide === sim.possession &&
        tp.runCarrier === f.passer;
      active = {
        target: tp,
        targetName: tp.input.name,
        startTick: f.startTick,
        kickX: tp.x,
        kickY: tp.y,
        sprintRun: liveRun && tp.runSpeed === "sprint",
      };
    }
  }
  assert.ok(disps.length > 0, "expected at least one SUCCESS sprint-run flight with flightTicks >= 30");
  const mean = disps.reduce((a, b) => a + b, 0) / disps.length;
  const staticN = disps.filter((d) => d < 1).length;
  assert.ok(mean >= 1, `mean exactDisp ${mean.toFixed(2)} m over ${disps.length} flights (expected >= 1 m)`);
  assert.ok(
    staticN / disps.length < 0.5,
    `static fraction ${staticN}/${disps.length} = ${(staticN / disps.length).toFixed(2)} (expected < 50%)`,
  );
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
