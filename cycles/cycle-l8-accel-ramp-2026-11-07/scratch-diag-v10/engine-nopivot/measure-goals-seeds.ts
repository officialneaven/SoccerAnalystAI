// Goals-focused multi-seed measurement (Stage B/D calibration):
// 5 seeds proved too few for goals (one wild match swings the mean
// by ~1.0 — seed 42's 5-3 at GK base 0.80). 10 seeds tightens the
// estimate before any further GK step. Reports per-seed scores so
// outliers stay visible instead of hiding in the mean.
import { Sim } from "./src/sim.ts";
import { loadFixture } from "./src/fixtures.ts";

const fixture = loadFixture(
  new URL("./fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
const seeds = [42, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const goals: number[] = [];
const shots: number[] = [];
const offs: number[] = [];
for (const seed of seeds) {
  const r = new Sim(fixture.home, fixture.away, {
    seed,
    matchDurationSeconds: 5400,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  }).run();
  const g = r.events.filter((e) => e.type === "goal").length;
  const s = r.events.filter((e) => e.type === "shot").length;
  const o = r.events.filter((e) => e.type === "offside").length;
  goals.push(g); shots.push(s); offs.push(o);
  console.log(`seed ${seed}: ${r.scoreHome}-${r.scoreAway} goals=${g} shots=${s} off=${o}`);
}
const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
const median = (a: number[]) => {
  const s = [...a].sort((x, y) => x - y);
  return (s[4] + s[5]) / 2;
};
console.log(`goals/match: mean ${mean(goals).toFixed(2)}, median ${median(goals).toFixed(1)} (target 2.5-3.0)`);
console.log(`shots/match: mean ${mean(shots).toFixed(1)} (target 22-28)`);
console.log(`offsides/match: mean ${mean(offs).toFixed(2)} (target 2-3)`);
