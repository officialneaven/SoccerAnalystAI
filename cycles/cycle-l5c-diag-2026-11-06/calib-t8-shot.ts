// Calibrate T8 shot case: fabricated shot flight at the home GK
// while dangerAttack <= 73 (ball at 65,48). Shot-tracking must win
// over sweep: gkSweepTicks frozen, gkState Diving/Preparing, GK
// moves DOWN toward targetY=20 (sweep would pull UP toward 38).
import { Sim } from "../../engine/src/sim.ts";
import { loadFixture } from "../../engine/src/fixtures.ts";
import type { MatchConfig } from "../../engine/src/types.ts";

const fixture = loadFixture(
  new URL("../../engine/fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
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
const gk = sim.players.find((p: any) => p.side === "home" && p.input.position === "GK");
const shooter = sim.players.find((p: any) => p.side === "away" && p.input.position === "STC");
console.log(`GK start: x=${gk.x.toFixed(2)} y=${gk.y.toFixed(2)} state=${gk.gkState} sweepTicks=${sim.gkSweepTicks}`);
sim.launchFlight("shot", 65, 48, 2, 20, 25, 0, 0, { shooter, shotOnTarget: true, shotComingOut: false });
const y0 = gk.y;
const sweep0 = sim.gkSweepTicks;
for (let tick = 1; tick <= 20; tick++) {
  sim.step(tick);
  if (tick === 1 || tick === 10 || tick === 20) {
    console.log(`tick=${tick} GK y=${gk.y.toFixed(2)} x=${gk.x.toFixed(2)} state=${gk.gkState} ball=(${sim.ballX.toFixed(1)},${sim.ballY.toFixed(1)}) flight=${sim.flight ? "yes" : "no"} sweepTicks=${sim.gkSweepTicks}`);
  }
}
console.log(`delta y=${(gk.y - y0).toFixed(2)} (negative = toward shot target 20), sweep delta=${sim.gkSweepTicks - sweep0}`);
