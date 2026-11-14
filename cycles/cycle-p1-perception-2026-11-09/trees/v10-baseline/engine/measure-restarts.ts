// Slice 2 baseline: restart-type counts per 90-min match.
// Run BEFORE slice 2 (all restarts are flips/instant) and AFTER
// each slice-2 item (restarts become real actions). Fixture +
// seeds are stated so the numbers are reproducible.
import { Sim } from "./src/sim.ts";
import { loadFixture } from "./src/fixtures.ts";

const fixture = loadFixture(
  new URL("./fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
const types = ["goal_kick", "throw_in", "corner", "penalty", "free_kick", "kickoff", "gk_8s_corner", "dropped_ball", "second_ball"];
const totals: Record<string, number> = {};
for (const t of types) totals[t] = 0;
for (const seed of [42, 1, 2, 3, 4]) {
  const r = new Sim(fixture.home, fixture.away, {
    seed,
    matchDurationSeconds: 5400,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  }).run();
  const line: string[] = [`seed ${seed}:`];
  for (const t of types) {
    const n = r.events.filter((e) => e.type === t).length;
    totals[t] += n;
    line.push(`${t}=${n}`);
  }
  // Slice 2, item 6a: split free_kick into direct (fouls) vs
  // indirect (offsides) by detail — the total alone would hide
  // the new indirect source.
  const fkDirect = r.events.filter((e) => e.type === "free_kick" && !(e.detail ?? "").startsWith("indirect")).length;
  const fkIndirect = r.events.filter((e) => e.type === "free_kick" && (e.detail ?? "").startsWith("indirect")).length;
  totals["fk_direct"] = (totals["fk_direct"] ?? 0) + fkDirect;
  totals["fk_indirect"] = (totals["fk_indirect"] ?? 0) + fkIndirect;
  line.push(`fk_direct=${fkDirect} fk_indirect=${fkIndirect}`);
  console.log(line.join(" "));
}
console.log("=== AVG per match (5 seeds) ===");
for (const t of types) console.log(`${t}: ${(totals[t] / 5).toFixed(1)}`);
console.log(`fk_direct: ${((totals["fk_direct"] ?? 0) / 5).toFixed(1)}`);
console.log(`fk_indirect: ${((totals["fk_indirect"] ?? 0) / 5).toFixed(1)}`);
