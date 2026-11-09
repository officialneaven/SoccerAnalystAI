// P1 step 7 (P1-USE) wiring probe: run a 180 s match on seed 42 and
// print the DESIGN-P1 §6 counters — perceivedScoreCount, blankFallbackCount,
// perceivedErrorAtKick (mean |est − true| at kick), FAR (a) pass and FAR
// (b) intent, scanCountTotal. Sanity checks (NOT gates):
//   perceivedScoreCount > 0 (scoring runs through perception),
//   falseAwarePassDen > 0 (passes were kicked),
//   scanCountTotal > 0 (scans run),
//   0 <= falseAwarePassNum <= falseAwarePassDen,
//   0 <= falseAwareIntentNum <= falseAwareIntentDen.
// Usage: node probe-step7-use.ts <engineRoot>  (from the cycle dir)
import { pathToFileURL } from "node:url";
const engineRoot = process.argv[2];
const { Sim } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
const fixture = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
function config(seed: number, seconds = 180): any {
  return {
    seed,
    matchDurationSeconds: seconds,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  };
}
const sim: any = new Sim(fixture.home, fixture.away, config(42));
sim.run();
const c = {
  perceivedScoreCount: sim.perceivedScoreCount,
  blankFallbackCount: sim.blankFallbackCount,
  perceivedErrorAtKick: sim.perceivedErrorAtKick,
  perceivedErrorAtKickCount: sim.perceivedErrorAtKickCount,
  falseAwarePassNum: sim.falseAwarePassNum,
  falseAwarePassDen: sim.falseAwarePassDen,
  falseAwareIntentNum: sim.falseAwareIntentNum,
  falseAwareIntentDen: sim.falseAwareIntentDen,
  scanCountTotal: sim.scanCountTotal,
  guardAdjustCount: sim.guardAdjustCount,
};
console.log(JSON.stringify(c, null, 2));
const farPass = c.falseAwarePassDen > 0 ? (c.falseAwarePassNum / c.falseAwarePassDen).toFixed(3) : "n/a";
const farIntent = c.falseAwareIntentDen > 0 ? (c.falseAwareIntentNum / c.falseAwareIntentDen).toFixed(3) : "n/a";
console.log(`FAR pass (a): ${farPass}  FAR intent (b): ${farIntent}`);
const ok =
  c.perceivedScoreCount > 0 &&
  c.falseAwarePassDen > 0 &&
  c.scanCountTotal > 0 &&
  c.falseAwarePassNum <= c.falseAwarePassDen &&
  c.falseAwareIntentNum <= c.falseAwareIntentDen;
console.log(ok ? "PROBE-STEP7-USE OK" : "PROBE-STEP7-USE FAIL");
process.exit(ok ? 0 : 1);
