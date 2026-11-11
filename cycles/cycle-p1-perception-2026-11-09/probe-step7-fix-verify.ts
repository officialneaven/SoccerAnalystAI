// FIX-STEP7 verification probe — F3 only: list every pass_failed event
// whose intended lead is out of pitch (same Part B as
// probe-step7-diag.ts). Target after the F3 fix: 0 on all seeds.
// Usage: node probe-step7-fix-verify.ts <engineRoot>  (from the cycle dir)
import { pathToFileURL } from "node:url";
const engineRoot = process.argv[2];
const { Sim } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
const fixture = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
function config(seed: number, seconds = 5400): any {
  return {
    seed,
    matchDurationSeconds: seconds,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  };
}
let total = 0;
for (const seed of [42, 1, 2]) {
  const r: any = new Sim(fixture.home, fixture.away, config(seed)).run();
  const bad = r.events.filter(
    (e: any) =>
      e.type === "pass_failed" &&
      (e.leadX < 0 || e.leadX > 110 || e.leadY < 0 || e.leadY > 68),
  );
  const nFailed = r.events.filter((e: any) => e.type === "pass_failed").length;
  console.log(`B seed=${seed} pass_failed=${nFailed} out-of-pitch leads=${bad.length}`);
  for (const e of bad) {
    console.log(`B   seed=${seed} tick=${e.tick} leadX=${e.leadX} leadY=${e.leadY} detail=${e.detail}`);
  }
  total += bad.length;
}
console.log(`PROBE-STEP7-FIX-VERIFY done total=${total}`);
