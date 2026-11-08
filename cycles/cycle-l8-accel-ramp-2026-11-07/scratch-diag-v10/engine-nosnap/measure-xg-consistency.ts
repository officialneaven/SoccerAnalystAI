// Stage H: is the xG estimator consistent with the two-tier shot
// model? xG (recorded expectation) should approximate the actual
// goal rate per shot type: P(goal) = P(onTarget) x (1 - saveProb)
// for the two-tier (accuracy roll -> GK conversion roll). If mean
// xG is ~2x the goal rate, G-xG (the flagship Layer-2 stat) is
// systematically biased and the scale must be recalibrated —
// rescaling recorded xG changes NO behaviour (xG is never an
// input to decisions, only a recorded expectation).
import { Sim } from "./src/sim.ts";
import { loadFixture } from "./src/fixtures.ts";

const fixture = loadFixture(
  new URL("./fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
type Bucket = { n: number; xg: number; goals: number; onTarget: number };
const buckets: Record<string, Bucket> = {};
function bucket(name: string): Bucket {
  return (buckets[name] ??= { n: 0, xg: 0, goals: 0, onTarget: 0 });
}
for (const seed of [42, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
  const r = new Sim(fixture.home, fixture.away, {
    seed,
    matchDurationSeconds: 5400,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  }).run();
  for (const s of r.events.filter((e) => e.type === "shot")) {
    const d = s.detail ?? "";
    const name = d.startsWith("free kick") ? "free_kick"
      : d.startsWith("header") ? "header"
      : d.includes("long") ? "long"
      : "box";
    const b = bucket(name);
    b.n += 1;
    b.xg += s.expectation ?? 0;
    if (s.outcomeFlag === "success") b.goals += 1;
    // On-target proxy: a shot that reached the GK contest (has a
    // saveProb in the detail) or scored; off-target shots carry
    // onTarget=false (open play) or lack saveProb (headers/FKs).
    if (!d.includes("onTarget=false")) b.onTarget += 1;
  }
}
for (const [name, b] of Object.entries(buckets)) {
  const meanXg = b.xg / Math.max(b.n, 1);
  const rate = b.goals / Math.max(b.n, 1);
  const ot = b.onTarget / Math.max(b.n, 1);
  console.log(`${name}: n=${b.n} meanXg=${meanXg.toFixed(3)} goalRate=${rate.toFixed(3)} onTarget~${ot.toFixed(2)} ratio(xG/rate)=${(meanXg / Math.max(rate, 0.001)).toFixed(2)}`);
}
