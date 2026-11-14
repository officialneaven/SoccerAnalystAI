// Slice 2 diagnostic: do injuries fire, and does a dropped ball
// follow? Mirrors the restarts.test.ts dropped-ball scan (8 seeds
// x 90 min) but prints the counts, so a vacuous pass is visible.
import { Sim } from "./src/sim.ts";
import { loadFixture } from "./src/fixtures.ts";

const fixture = loadFixture(
  new URL("./fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
let injuries = 0, dropped = 0, guardSkipped = 0;
for (const seed of [42, 1, 2, 3, 4, 5, 6, 7]) {
  const r = new Sim(fixture.home, fixture.away, {
    seed,
    matchDurationSeconds: 5400,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  }).run();
  const inj = r.events.filter((e) => e.type === "injury");
  const dr = r.events.filter((e) => e.type === "dropped_ball");
  const restarts = r.events.filter((e) => ["goal_kick", "throw_in", "free_kick", "corner", "dropped_ball"].includes(e.type));
  let skipped = 0;
  for (const i of inj) {
    const near = restarts.some((x) => Math.abs(x.tick - i.tick) <= 300 && x.tick >= i.tick - 300);
    if (!near && !dr.some((d) => d.tick === i.tick)) skipped += 1;
  }
  injuries += inj.length; dropped += dr.length; guardSkipped += skipped;
  console.log(`seed ${seed}: injuries=${inj.length} dropped=${dr.length} unexplained-missing=${skipped}`);
}
console.log(`TOTAL 8 seeds: injuries=${injuries} dropped=${dropped} unexplained-missing=${guardSkipped}`);
