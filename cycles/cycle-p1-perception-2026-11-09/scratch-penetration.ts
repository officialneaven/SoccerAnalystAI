import { pathToFileURL } from "node:url";
const engineRoot = process.argv[2];
const { Sim } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
const fixture = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
function config(seed: number, seconds = 1800): any {
  return { seed, matchDurationSeconds: seconds, ticksPerSecond: 30, engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03", tacticVersion: "4-2-3-1-placeholder" };
}
for (const seed of [42, 1, 2, 3]) {
  const r: any = new Sim(fixture.home, fixture.away, config(seed)).run();
  const byThird = (type: string) => ["own", "mid", "final"].map((t) => `${t}:${r.events.filter((e: any) => e.type === type && e.third === t).length}`).join(" ");
  console.log(`seed=${seed} pass [${byThird("pass")}] pass_failed [${byThird("pass_failed")}] shot=${r.events.filter((e: any) => e.type === "shot").length}`);
}
