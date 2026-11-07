// FOLLOW-UP ONLY to measure-calib-10seed.ts (cycle-8h hour 3).
// Never modifies src/ or test/. Same 10 seeds, sequential, prints
// ONLY goal-event details per seed, to explain seeds where total
// goals != shot-linked goals (penalty/header/other goal paths).
import { Sim } from "../../../engine/src/sim.ts";
import { loadFixture } from "../../../engine/src/fixtures.ts";

const fixture = loadFixture(
  new URL("../../../engine/fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
for (const seed of [42, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
  const r = new Sim(fixture.home, fixture.away, {
    seed,
    matchDurationSeconds: 5400,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  }).run();
  const goals = r.events.filter((e) => e.type === "goal");
  const shotKeys = new Set(
    r.events.filter((e) => e.type === "shot").map((e) => `${e.tick}|${e.team}|${e.player}`),
  );
  console.log(`seed ${seed} score=${r.scoreHome}-${r.scoreAway} goals=${goals.length}`);
  for (const g of goals) {
    const linked = shotKeys.has(`${g.tick}|${g.team}|${g.player}`);
    console.log(`  t=${g.tick} team=${g.team} player=${g.player} detail=${JSON.stringify(g.detail)} shotLinked=${linked}`);
  }
  const pens = r.events.filter((e) => e.type === "penalty").length;
  console.log(`  penalty events=${pens}`);
}
