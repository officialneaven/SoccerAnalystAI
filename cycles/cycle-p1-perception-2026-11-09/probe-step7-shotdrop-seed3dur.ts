import { pathToFileURL } from "node:url";
const { Sim } = await import(pathToFileURL(`../../engine/src/sim.ts`).href);
const { loadFixture } = await import(pathToFileURL(`../../engine/src/fixtures.ts`).href);
const fixture = loadFixture(`../../engine/fixtures-mu-vs-arsenal.json`);
for (const secs of [1800, 5400]) {
  const r: any = new Sim(fixture.home, fixture.away, { seed: 3, matchDurationSeconds: secs, ticksPerSecond: 30, engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03", tacticVersion: "4-2-3-1-placeholder" }).run();
  const count = (t: string) => r.events.filter((e: any) => e.type === t).length;
  const lastEv = r.events[r.events.length - 1];
  console.log(`FIX seed=3 dur=${secs}s passes=${count("pass")} shots=${count("shot")} goal_kick=${count("goal_kick")} lastEvent=${lastEv?.type}@${lastEv?.tick} totalEvents=${r.events.length}`);
}
