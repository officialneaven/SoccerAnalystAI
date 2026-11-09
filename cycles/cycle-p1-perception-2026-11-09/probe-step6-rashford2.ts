// P1-REC step 6 diagnostic #2: trace Rashford seed 42 around tick 707
// (per-context maxDisp 7.89 m) with loose-ball / restart state.
// Usage: node probe-step6-rashford2.ts <engineRoot>
import { pathToFileURL } from "node:url";
const engineRoot = process.argv[2];
const { Sim } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
const fixture = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
const sim: any = new Sim(fixture.home, fixture.away, {
  seed: 42, matchDurationSeconds: 180, ticksPerSecond: 30,
  engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03",
  tacticVersion: "4-2-3-1-placeholder",
});
sim.kickoff(0, "home");
const rash = sim.players.find((p: any) => p.input.name === "Marcus Rashford");
let entry: { x: number; y: number; tick: number } | null = null;
let prevCarrier: any = null;
let prevPoss: string | null = null;
for (let tick = 1; tick <= 720; tick++) {
  sim.step(tick);
  if (sim.carrier !== prevCarrier || sim.possession !== prevPoss) {
    entry = null;
    prevCarrier = sim.carrier;
    prevPoss = sim.possession;
  }
  const ant = sim.anticipation;
  const inStore = !!ant && ant.players.includes(rash);
  if (inStore && !entry) {
    entry = { x: rash.x, y: rash.y, tick };
    console.log(`entry tick ${tick} pos (${rash.x.toFixed(1)}, ${rash.y.toFixed(1)}) carrier=${sim.carrier?.input.name}`);
  }
  if (!inStore) entry = null;
  if (entry && tick >= 640 && tick <= 712 && tick % 4 === 0) {
    const d = Math.hypot(rash.x - entry.x, rash.y - entry.y);
    console.log(
      `t=${tick} pos=(${rash.x.toFixed(1)},${rash.y.toFixed(1)}) dEntry=${d.toFixed(2)} ` +
      `run=${rash.runKind}/${rash.runBranch} cap=${rash.runCapM} intent=${rash.offBallIntent?.kind ?? "-"} ` +
      `carrier=${sim.carrier?.input.name ?? "-"} loose=${sim.looseBall ? sim.looseBall.reason : "-"} ` +
      `restart=${!!(sim.restartPending || sim.restartRestriction)} ` +
      `flight=${sim.flight ? sim.flight.kind + ":" + (sim.flight.targetPlayer?.input.name ?? "-") : "-"} ` +
      `ball=(${sim.ballX.toFixed(1)},${sim.ballY.toFixed(1)}) vCurr=${rash.vCurr.toFixed(1)}`,
    );
  }
}
