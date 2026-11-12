import { pathToFileURL } from "node:url";
const { Sim } = await import(pathToFileURL(`../../engine/src/sim.ts`).href);
const { loadFixture } = await import(pathToFileURL(`../../engine/src/fixtures.ts`).href);
const fixture = loadFixture(`../../engine/fixtures-mu-vs-arsenal.json`);
const r: any = new Sim(fixture.home, fixture.away, { seed: 3, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03", tacticVersion: "4-2-3-1-placeholder" }).run();
let prev = 0, maxGap = 0, maxGapAt = 0;
for (const e of r.events) {
  const gap = e.tick - prev;
  if (gap > maxGap) { maxGap = gap; maxGapAt = prev; }
  prev = e.tick;
}
console.log(`max event gap=${maxGap} ticks (${(maxGap / 30).toFixed(0)}s) after tick ${maxGapAt}`);
const around = r.events.filter((e: any) => e.tick >= 3000 && e.tick <= 90000).slice(0, 12);
for (const e of around) console.log(`  ${e.type}@${e.tick} ${String(e.detail ?? "").slice(0, 60)}`);
