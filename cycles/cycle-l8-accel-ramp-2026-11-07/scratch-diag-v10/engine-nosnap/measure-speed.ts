// Stage K: report BOTH speed quantities so the plan's 9-10 m/s
// target becomes testable. The plan target is INSTANTANEOUS peak
// (per-tick displacement rate, tracked as peakSpeedInstant since
// Stage A); the measure script reports SUSTAINED 1-second-window
// speed. They are different quantities and must never be compared
// as if one were the other. Diagonal movement can exceed axis
// speed (dx/dy clamped independently) — reported as-is.
import { Sim } from "./src/sim.ts";
import { loadFixture } from "./src/fixtures.ts";

const fixture = loadFixture(
  new URL("./fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
for (const seed of [42, 1]) {
  const r = new Sim(fixture.home, fixture.away, {
    seed,
    matchDurationSeconds: 5400,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  }).run();
  const peaks = (r.playerMetrics ?? [])
    .map((m) => ({ name: m.name, pos: m.position, peak: m.peakSpeedInstant ?? 0 }))
    .sort((a, b) => b.peak - a.peak);
  const top = peaks[0];
  const median = peaks[Math.floor(peaks.length / 2)].peak;
  console.log(`seed ${seed}: top instant peak ${top.peak.toFixed(2)} m/s (${top.name} ${top.pos}), median peak ${median.toFixed(2)} m/s`);
}
