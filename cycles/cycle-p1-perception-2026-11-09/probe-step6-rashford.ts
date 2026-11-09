// P1-REC step 6 diagnostic: trace ONE worst-case receiver (Rashford,
// seed 42, maxDisp 9.31 m at tick 707) tick by tick to find which
// branch moves a store member past the 1.5 m cap.
// Usage: node probe-step6-rashford.ts <engineRoot>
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
// find his store-entry tick by watching anticipation
let entryTick = -1;
let entryPos = { x: 0, y: 0 };
for (let tick = 1; tick <= 720; tick++) {
  sim.step(tick);
  const ant = sim.anticipation;
  const inStore = !!ant && ant.players.includes(rash);
  if (inStore && entryTick === -1) {
    entryTick = tick;
    entryPos = { x: rash.x, y: rash.y };
    console.log(`entry tick ${tick} pos (${rash.x.toFixed(1)}, ${rash.y.toFixed(1)}) m2Entry=(${rash.m2EntryX?.toFixed(1)}, ${rash.m2EntryY?.toFixed(1)}) runKind=${rash.runKind}`);
  }
  if (entryTick !== -1 && tick >= entryTick && tick % 10 === 0) {
    const d = Math.hypot(rash.x - entryPos.x, rash.y - entryPos.y);
    const ep = sim.episodeKey(rash, rash.x, rash.y);
    console.log(
      `t=${tick} pos=(${rash.x.toFixed(1)},${rash.y.toFixed(1)}) dEntry=${d.toFixed(2)} ` +
      `run=${rash.runKind}/${rash.runBranch} cap=${rash.runCapM} intent=${rash.offBallIntent?.kind ?? "-"} ` +
      `carrier=${sim.carrier?.input.name ?? "-"} restart=${!!(sim.restartPending || sim.restartRestriction)} ` +
      `flight=${sim.flight ? sim.flight.kind + ":" + (sim.flight.targetPlayer?.input.name ?? "-") : "-"} ` +
      `ball=(${sim.ballX.toFixed(1)},${sim.ballY.toFixed(1)}) ep=${ep.key} vCurr=${rash.vCurr.toFixed(1)}`,
    );
  }
  if (tick === 707) {
    console.log(`t=707 dEntry=${Math.hypot(rash.x - entryPos.x, rash.y - entryPos.y).toFixed(2)}`);
  }
}
