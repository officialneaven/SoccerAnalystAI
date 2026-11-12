import { pathToFileURL } from "node:url";
const SEEDS = [42, 1, 2, 3, 7, 5, 6, 8, 13, 21];
async function measure(root: string, label: string) {
  const { Sim } = await import(pathToFileURL(`${root}/src/sim.ts`).href);
  const { loadFixture } = await import(pathToFileURL(`${root}/src/fixtures.ts`).href);
  const fixture = loadFixture(`${root}/fixtures-mu-vs-arsenal.json`);
  let totGK = 0, totShots = 0;
  for (const seed of SEEDS) {
    const r: any = new Sim(fixture.home, fixture.away, { seed, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03", tacticVersion: "4-2-3-1-placeholder" }).run();
    const gk = r.events.filter((e: any) => e.type === "goal_kick").length;
    const sh = r.events.filter((e: any) => e.type === "shot").length;
    totGK += gk; totShots += sh;
    console.log(`${label} seed=${seed} goal_kick=${gk} shots=${sh}`);
  }
  console.log(`${label} TOTAL(10x5400s) goal_kick=${totGK} mean=${(totGK / 10).toFixed(1)}/match shots=${totShots} mean=${(totShots / 10).toFixed(1)}/match`);
}
await measure("trees/step7-engine", "STEP7");
await measure("../../engine", "FIX");
