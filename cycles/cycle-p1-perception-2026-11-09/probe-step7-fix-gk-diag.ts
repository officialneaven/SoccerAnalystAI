// DIAG-STEP7-FIX goal-kick diagnosis probe: count restart + attack
// events per seed in 1800 s windows (same windows as the restarts
// goal-kick test) on two engine trees, to find why goal kicks fell
// from >12 to 7 after the FIX-STEP7 F2/F3 changes.
// Usage: node probe-step7-fix-gk-diag.ts <engineRoot>  (from the cycle dir)
import { pathToFileURL } from "node:url";
const engineRoot = process.argv[2];
const { Sim } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
const fixture = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
function config(seed: number, seconds = 1800): any {
  return {
    seed,
    matchDurationSeconds: seconds,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  };
}
const TYPES = ["goal_kick", "throw_in", "corner", "free_kick", "shot", "goal", "pass", "pass_failed", "offside"];
let totals: Record<string, number> = {};
for (const t of TYPES) totals[t] = 0;
for (const seed of [42, 1, 2, 3]) {
  const r: any = new Sim(fixture.home, fixture.away, config(seed)).run();
  const counts: Record<string, number> = {};
  for (const t of TYPES) counts[t] = r.events.filter((e: any) => e.type === t).length;
  for (const t of TYPES) totals[t] += counts[t];
  console.log(`seed=${seed} ` + TYPES.map((t) => `${t}=${counts[t]}`).join(" "));
}
console.log("TOTAL " + TYPES.map((t) => `${t}=${totals[t]}`).join(" "));
