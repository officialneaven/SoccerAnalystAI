import { pathToFileURL } from "node:url";
const SEEDS = [42, 1, 2, 3, 7];
async function measure(root: string, label: string) {
  const { Sim } = await import(pathToFileURL(`${root}/src/sim.ts`).href);
  const { loadFixture } = await import(pathToFileURL(`${root}/src/fixtures.ts`).href);
  const fixture = loadFixture(`${root}/fixtures-mu-vs-arsenal.json`);
  const prev: Record<string, number> = {};
  let tot = 0;
  for (const seed of SEEDS) {
    const r: any = new Sim(fixture.home, fixture.away, { seed, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03", tacticVersion: "4-2-3-1-placeholder" }).run();
    for (let i = 0; i < r.events.length; i++) {
      if (r.events[i].type === "goal_kick") {
        tot++;
        const p = r.events[i - 1];
        const key = p ? p.type : "none";
        prev[key] = (prev[key] ?? 0) + 1;
      }
    }
  }
  console.log(`${label} goal_kicks(5 seeds)=${tot} preceded by: ${JSON.stringify(prev)}`);
}
await measure("trees/step7-engine", "STEP7");
await measure("../../engine", "FIX");
