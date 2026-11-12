// QC trace: seed 3, fix tree, WITH half-time rest (Sim.run trajectory).
// Window: corner @97921-98509 (589 ticks), taker Saka 69.24 m away.
// Sample taker distance + heading offset every 30 ticks: an orbit
// would show distance oscillating 3.5-6.5 m with heading ~90 deg off;
// an ordinary long walk shows distance falling steadily.
import { pathToFileURL } from "node:url";
const engineRoot = process.argv[2];
const { Sim } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
const f = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
const sim: any = new Sim(f.home, f.away, {
  seed: 3, matchDurationSeconds: 5400, ticksPerSecond: 30,
  engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03", tacticVersion: "4-2-3-1-placeholder",
});
sim.kickoff(0, "home");
sim.refreshTeamRoles(0);
for (let tick = 1; tick <= 98600; tick++) {
  if (tick === 81000) {
    for (const p of sim.players) p.energy = Math.min(100, p.energy + 12);
  }
  sim.step(tick);
  const rp = sim.restartPending;
  if (rp && tick >= 97921 && tick % 30 === 0) {
    const t = rp.taker;
    const d = Math.hypot(t.x - rp.x, t.y - rp.y);
    const want = Math.atan2(rp.y - t.y, rp.x - t.x);
    let off = (want - (t.headingCurr ?? want)) * 180 / Math.PI;
    while (off > 180) off -= 360; while (off < -180) off += 360;
    console.log(`tick ${tick} dist=${d.toFixed(2)} headingOff=${off.toFixed(1)}deg vCurr=${(t.vCurr ?? 0).toFixed(2)} effort=${t.effort} pos=(${t.x.toFixed(1)},${t.y.toFixed(1)})`);
  }
  if (tick === 98509) break;
}
console.log("TRACE done");
