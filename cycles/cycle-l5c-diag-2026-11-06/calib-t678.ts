// Calibrate T6/T7/T8 scenarios on the CURRENT (fixed) build.
// T6: QC-3 V1 construction (BuildUp, store null) + recovery +
// degenerate cases. T7: CB Progress near the line. T8: GK sweep.
// Run from ~/workspace/SoccerAnalystAI:
//   node cycles/cycle-l5c-diag-2026-11-06/calib-t678.ts
import { Sim } from "../../engine/src/sim.ts";
import { loadFixture } from "../../engine/src/fixtures.ts";
import type { MatchConfig } from "../../engine/src/types.ts";

const fixture = loadFixture(
  new URL("../../engine/fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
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

function setup(seed: number, lastPossTick: number) {
  const sim: any = new Sim(fixture.home, fixture.away, config(seed));
  sim.kickoff(0, "home");
  sim.refreshTeamRoles(0);
  const cb = sim.players.find((p: any) => p.side === "home" && p.input.position === "DC");
  const carrier = sim.players.find((p: any) => p.side === "home" && p.input.position === "DM");
  const ax = cb.x;
  const ay = cb.y;
  carrier.x = ax + 20;
  carrier.y = ay;
  cb.x = ax;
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

function traceT6(label: string, seed: number, lastPossTick: number, cbDx: number) {
  const { sim, cb, carrier, ax, ay, cbInStore } = setup(seed, lastPossTick);
  cb.x = ax + cbDx; // 0 = main case; +10 = recovery; shiftedRef ≈ +5 = degenerate
  const x0 = cb.x;
  let firstM1Tick: number | null = null;
  let firstM1Dir = 0;
  let m2Ticks = 0;
  let m1Ticks = 0;
  let roleAtTick1: string | null = null;
  let carrierLostAt: number | null = null;
  for (let tick = 1; tick <= 90; tick++) {
    sim.step(tick);
    if (tick === 1) roleAtTick1 = cb.teamRole;
    if (sim.carrier !== carrier) {
      carrierLostAt = tick;
      break;
    }
    if (cb.runKind === "m2") m2Ticks++;
    if (cb.runKind === "m1") {
      m1Ticks++;
      if (firstM1Tick === null) {
        firstM1Tick = tick;
        firstM1Dir = cb.runDirX;
      }
    }
  }
  const net = cb.x - x0;
  console.log(
    `${label}: storeCB=${cbInStore} role@1=${roleAtTick1} firstM1Tick=${firstM1Tick} ` +
      `firstM1DirX=${firstM1Dir.toFixed(2)} m2=${m2Ticks} m1=${m1Ticks} net=${net.toFixed(2)}m lostAt=${carrierLostAt}`,
  );
}

traceT6("T6 main (BuildUp, seed 1)", 1, -1000, 0);
traceT6("T6 main (BuildUp, seed 42)", 42, -1000, 0);
traceT6("T6 main (BuildUp, seed 2)", 2, -1000, 0);
traceT6("T6 recovery (CB +10)", 1, -1000, 10);
traceT6("T6 degenerate (CB +5 ≈ shiftedRef)", 1, -1000, 5);
traceT6("T6 Progress-role sanity (V2)", 1, 0, 0);

// T7: CB in attacking_transition, placed 2 m onside of the line,
// carrier 20 m behind. Expect: CB advances toward the line and
// never crosses it by more than EPS.
{
  const { sim, cb, carrier, ax, ay, cbInStore } = setup(1, 0);
  const sl0 = secondLast(sim, "home");
  cb.x = sl0 - 2;
  cb.y = ay;
  carrier.x = cb.x - 20;
  carrier.y = ay;
  sim.ballX = carrier.x;
  sim.ballY = carrier.y;
  const x0 = cb.x;
  let maxOver = -Infinity;
  let roleAt1: string | null = null;
  for (let tick = 1; tick <= 90; tick++) {
    sim.step(tick);
    if (tick === 1) roleAt1 = cb.teamRole;
    if (sim.carrier !== carrier) break;
    const over = attackX("home", cb.x) - secondLast(sim, "home");
    if (over > maxOver) maxOver = over;
  }
  console.log(`T7: role@1=${roleAt1} storeCB=${cbInStore} advance=${(cb.x - x0).toFixed(2)}m maxOver=${maxOver.toFixed(2)}m runKind=${cb.runKind}`);
}

// T8: GK sweep — ball at flank (ballY 20), no danger.
// Home GK anchor y = 34; sweep target ty = clamp(20,30,38) = 30.
{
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
  const sweep0 = sim.gkSweepTicks;
  for (let tick = 1; tick <= 90; tick++) sim.step(tick);
  console.log(`T8 sweep: GK y ${y0.toFixed(2)} -> ${gk.y.toFixed(2)} (target 30), x ${x0.toFixed(2)} -> ${gk.x.toFixed(2)}, gkSweepTicks +${sim.gkSweepTicks - sweep0}`);
}
// T8 danger case: ball deep (attackX away = 110-10 = 100 > 73) →
// line positioning wins: GK x -> 1.5.
{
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
  const x0 = gk.x;
  for (let tick = 1; tick <= 90; tick++) sim.step(tick);
  console.log(`T8 danger: GK x ${x0.toFixed(2)} -> ${gk.x.toFixed(2)} (target 1.5), y=${gk.y.toFixed(2)} state=${gk.gkState}`);
}
