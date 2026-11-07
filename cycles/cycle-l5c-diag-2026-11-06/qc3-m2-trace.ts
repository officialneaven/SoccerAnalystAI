// QC-3 scratch v4: controlled T6 variants on the SCRATCH copy (exclusion
// removed only — simulates AMEND-D §3 change 1 WITHOUT the new helper).
// Live engine untouched. Ball is placed at the carrier's feet.
// V1: BuildUp role (lastPossessionTick=-1000, ball attackX 46 ->
//   progression phase -> DC role BuildUp), store null (seed 1).
// V2: Progress role (lastPossessionTick=0, attacking_transition ->
//   DC role Progress), store null (seed 1).
// V3: BuildUp role + CB in store (seed 42).
// Run from ~/workspace/SoccerAnalystAI:
//   node cycles/cycle-l5c-diag-2026-11-06/qc3-m2-trace.ts
import { Sim } from "./scratch-t6-m2/src/sim.ts";
import { loadFixture } from "./scratch-t6-m2/src/fixtures.ts";
import type { MatchConfig } from "./scratch-t6-m2/src/types.ts";

const fixture = loadFixture(
  new URL("./scratch-t6-m2/fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);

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

function trace(label: string, seed: number, lastPossTick: number) {
  const sim: any = new Sim(fixture.home, fixture.away, config(seed));
  sim.kickoff(0, "home");
  sim.refreshTeamRoles(0);
  const cb = sim.players.find(
    (p: any) => p.side === "home" && p.input.position === "DC",
  );
  const carrier = sim.players.find(
    (p: any) => p.side === "home" && p.input.position === "DM",
  );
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
  const names = ant ? ant.players.map((p: any) => p.input.name) : [];
  const cbInStore = ant ? ant.players.includes(cb) : false;
  if (!sim.carrier) {
    sim.flight = null;
    sim.carrier = carrier;
    sim.possession = "home";
    sim.ballX = carrier.x;
    sim.ballY = carrier.y;
  }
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
    `${label}: store=[${names.join(", ")}] CB-in-store=${cbInStore} ` +
      `role@tick1=${roleAtTick1} firstM1Tick=${firstM1Tick} firstM1DirX=${firstM1Dir.toFixed(2)} ` +
      `m2Ticks=${m2Ticks} m1Ticks=${m1Ticks} netAttackDisp=${net.toFixed(2)}m ` +
      `carrierLostAt=${carrierLostAt} ` +
      `T6a=${firstM1Tick !== null && firstM1Tick <= 30 && firstM1Dir > 0 ? "PASS" : "FAIL"} ` +
      `T6b=${net > 0 && net <= 10.5 ? "PASS" : "FAIL"}`,
  );
}

trace("V1 BuildUp-role, store null ", 1, -1000);
trace("V2 Progress-role, store null", 1, 0);
trace("V3 BuildUp-role, CB in store", 42, -1000);
