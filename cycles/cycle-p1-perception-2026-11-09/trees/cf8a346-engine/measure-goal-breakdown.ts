// Slice 2 diagnostic: where do goals come from now? Counts goal
// events by detail (penalty / free kick / header from corner /
// long shot / other open play) plus FK shots/goals (conversion)
// and corner headers/goals, per 90-min match. Same fixture +
// seeds as the parity baseline, so the breakdown reconciles with
// the parity goals/match.
import { Sim } from "./src/sim.ts";
import { loadFixture } from "./src/fixtures.ts";

const fixture = loadFixture(
  new URL("./fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
const tot = { goals: 0, pen: 0, fk: 0, corner: 0, long: 0, open: 0, fkShots: 0, fkGoals: 0, cornerShots: 0, cornerGoals: 0, penKicks: 0, penGoals: 0, injuries: 0, dropped: 0 };
for (const seed of [42, 1, 2, 3, 4]) {
  const r = new Sim(fixture.home, fixture.away, {
    seed,
    matchDurationSeconds: 5400,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  }).run();
  const goals = r.events.filter((e) => e.type === "goal");
  const pen = goals.filter((e) => (e.detail ?? "") === "penalty").length;
  const fk = goals.filter((e) => (e.detail ?? "") === "free kick").length;
  const corner = goals.filter((e) => (e.detail ?? "") === "header from corner").length;
  const long = goals.filter((e) => (e.detail ?? "") === "long shot").length;
  const open = goals.length - pen - fk - corner - long;
  const fkShots = r.events.filter((e) => e.type === "shot" && (e.detail ?? "").startsWith("free kick from")).length;
  const cornerShots = r.events.filter((e) => e.type === "shot" && (e.detail ?? "").startsWith("header from corner")).length;
  const penKicks = r.events.filter((e) => e.type === "penalty").length;
  const injuries = r.events.filter((e) => e.type === "injury").length;
  const dropped = r.events.filter((e) => e.type === "dropped_ball").length;
  tot.goals += goals.length; tot.pen += pen; tot.fk += fk; tot.corner += corner; tot.long += long; tot.open += open;
  tot.fkShots += fkShots; tot.fkGoals += fk; tot.cornerShots += cornerShots; tot.cornerGoals += corner;
  tot.penKicks += penKicks; tot.penGoals += pen; tot.injuries += injuries; tot.dropped += dropped;
  console.log(`seed ${seed}: goals=${goals.length} pen=${pen} fk=${fk} corner=${corner} long=${long} open=${open} fkShots=${fkShots} cornerShots=${cornerShots} penKicks=${penKicks} injuries=${injuries} dropped=${dropped}`);
}
console.log("=== AVG per match (5 seeds) ===");
for (const [k, v] of Object.entries(tot)) console.log(`${k}: ${(v / 5).toFixed(2)}`);
console.log(`FK conversion: ${tot.fkShots > 0 ? (tot.fkGoals / tot.fkShots * 100).toFixed(1) : "n/a"}% (${tot.fkGoals}/${tot.fkShots})`);
console.log(`Corner header conversion: ${tot.cornerShots > 0 ? (tot.cornerGoals / tot.cornerShots * 100).toFixed(1) : "n/a"}% (${tot.cornerGoals}/${tot.cornerShots})`);
console.log(`Penalty conversion: ${tot.penKicks > 0 ? (tot.penGoals / tot.penKicks * 100).toFixed(1) : "n/a"}% (${tot.penGoals}/${tot.penKicks})`);
