// Slice 1 summary: 5 seeds, 90 min, MU vs Arsenal fixture.
import { Sim } from "./src/sim.ts";
import { loadFixture } from "./src/fixtures.ts";
const fixture = loadFixture(new URL("./fixtures-mu-vs-arsenal.json", import.meta.url).pathname);
for (const seed of [42, 1, 2, 3, 4]) {
  const r = new Sim(fixture.home, fixture.away, { seed, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03", tacticVersion: "4-2-3-1-placeholder" }).run();
  const c = (t: string) => r.events.filter((e) => e.type === t).length;
  const passes = c("pass");
  const fails = c("pass_failed");
  const passPct = passes + fails > 0 ? (passes / (passes + fails) * 100).toFixed(1) : "n/a";
  const yellows = r.events.filter((e) => e.type === "yellow_card").length;
  console.log(`seed ${seed}: score ${r.scoreHome}-${r.scoreAway} goals=${r.scoreHome + r.scoreAway} shots=${c("shot")} pass=${passes}/${passes + fails}=${passPct}% offside=${c("offside")} yellow=${yellows} goal_kick=${c("goal_kick")} throw_in=${c("throw_in")} corner=${c("corner")} gk_8s=${c("gk_8s_corner")}`);
}
