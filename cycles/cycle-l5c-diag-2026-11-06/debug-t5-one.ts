// Debug ONE retreat flight with kickOver > 2: trace per-tick state.
// Run from ~/workspace/SoccerAnalystAI:
//   node cycles/cycle-l5c-diag-2026-11-06/debug-t5-one.ts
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
let traced: { target: any; startTick: number } | null = null;
let done = false;
for (let tick = 1; tick <= 162000 && !done; tick++) {
  const clampBefore = sim.retreatFlightClampCount;
  const backBefore = sim.retreatBackstopCount;
  sim.step(tick);
  const f = sim.flight;
  if (!traced && f && f.kind === "pass" && f.targetPlayer) {
    const tp = f.targetPlayer;
    const atkDir = tp.side === "home" ? 1 : -1;
    const runDirAtk = tp.runDirX * atkDir;
    const sl = secondLast(sim, tp.side);
    const kickOver = attackX(tp.side, tp.x) - sl;
    const isRetreat =
      tp.runKind !== null && runDirAtk < 0 &&
      tp.runPossSide === sim.possession && tp.runCarrier === f.passer;
    if (isRetreat && kickOver > 2) {
      traced = { target: tp, startTick: f.startTick };
      console.log(
        `KICK tick=${tick} target=${tp.input.name} kind=${tp.runKind} branch=${tp.runBranch} ` +
          `runDirAtk=${runDirAtk.toFixed(2)} kickOver=${kickOver.toFixed(2)} ` +
          `flightTargetX=${f.targetX.toFixed(2)} flightTargetY=${f.targetY.toFixed(2)} ` +
          `passer=${f.passer.input.name} runCarrier==passer=${tp.runCarrier === f.passer}`,
      );
    }
  }
  if (traced) {
    const tp = traced.target;
    const sl = secondLast(sim, tp.side);
    const over = attackX(tp.side, tp.x) - sl;
    console.log(
      `  tick=${tick} off=${tick - traced.startTick} x=${tp.x.toFixed(2)} y=${tp.y.toFixed(2)} ` +
        `atkX=${attackX(tp.side, tp.x).toFixed(2)} line=${sl.toFixed(2)} over=${over.toFixed(2)} ` +
        `runKind=${tp.runKind} branch=${tp.runBranch} effort=${tp.effort} ` +
        `flight=${sim.flight ? sim.flight.kind + "@" + sim.flight.targetX.toFixed(1) + "," + sim.flight.targetY.toFixed(1) : "none"} ` +
        `clamp+${sim.retreatFlightClampCount - clampBefore} back+${sim.retreatBackstopCount - backBefore}`,
    );
    if (tick - traced.startTick >= 12 || !sim.flight) done = true;
  }
}
