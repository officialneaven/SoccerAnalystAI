// Pass failure-mix diagnosis (Stage C): across MORE seeds than the
// baseline 5, split every failed pass into kick-failed (kick roll),
// intercepted, receiver-not-reached, control-lost. Calibration
// adjusts ONLY the diagnosed levers (kick base, control base,
// control radius, interception radius) — never by weakening the
// arrival contests themselves.
import { Sim } from "./src/sim.ts";
import { loadFixture } from "./src/fixtures.ts";
import type { MatchConfig } from "./src/types.ts";

const fixture = loadFixture(
  new URL("./fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);

function config(seed: number): MatchConfig {
  return {
    seed,
    matchDurationSeconds: 5400,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  };
}

const seeds = [42, 1, 2, 3, 4, 5, 6, 7, 8, 9];
let passes = 0;
let failed = 0;
const mix: Record<string, number> = {
  kickFailed: 0, intercepted: 0, notReached: 0, controlLost: 0, outOfPlay: 0, other: 0,
};
let kickProbSum = 0;
let kickProbN = 0;

for (const seed of seeds) {
  const r = new Sim(fixture.home, fixture.away, config(seed)).run();
  for (const e of r.events) {
    if (e.type === "pass") {
      passes += 1;
      const m = (e.detail ?? "").match(/p=([\d.]+)/);
      if (m) { kickProbSum += parseFloat(m[1]); kickProbN += 1; }
    } else if (e.type === "pass_failed") {
      failed += 1;
      const d = e.detail ?? "";
      if (d.includes("intercepted by")) mix.intercepted += 1;
      else if (d.includes("didn't reach landing")) mix.notReached += 1;
      else if (d.includes("first touch lost")) mix.controlLost += 1;
      else if (d.includes("out of play")) mix.outOfPlay += 1;
      else if (d.includes("err=")) mix.kickFailed += 1;
      else mix.other += 1;
    }
  }
}

const tot = passes + failed;
console.log(`seeds: ${seeds.length} x 90 min`);
console.log(`pass success: ${(100 * passes / Math.max(1, tot)).toFixed(1)}% (${passes}/${tot})`);
console.log(`mean kick p (successful passes): ${(kickProbSum / Math.max(1, kickProbN)).toFixed(3)}`);
console.log("failure mix (share of all failures):");
for (const [k, v] of Object.entries(mix)) {
  console.log(`  ${k}: ${v} (${(100 * v / Math.max(1, failed)).toFixed(1)}%)`);
}
