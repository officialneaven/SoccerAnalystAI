// v0.7 attrition measurement: one 90-min match, energy at half-time
// and full-time, injuries, first-half vs second-half rates, pass types.
// Usage: node measure-attrition.ts [fixtureFile] [seed]
import { Sim } from "./src/sim.ts";
import { analyse } from "./src/analytics.ts";
import { loadFixture } from "./src/fixtures.ts";

const fixtureFile = process.argv[2] ?? "./fixtures-mu-3421-vs-arsenal.json";
const seed = Number(process.argv[3] ?? 100);
const fixture = loadFixture(new URL(fixtureFile, import.meta.url).pathname);
const r = new Sim(fixture.home, fixture.away, {
  seed, matchDurationSeconds: 5400, ticksPerSecond: 30,
  engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03",
  tacticVersion: "foundation-v0.7",
}).run();
const a = analyse(r);
const half = 81000;
const snapAt = (tick: number) => r.snapshots.reduce((best, s) => Math.abs(s.tick - tick) < Math.abs(best.tick - tick) ? s : best, r.snapshots[0]);
const halfSnap = snapAt(half);
const fullSnap = r.snapshots[r.snapshots.length - 1];
const avgEnergy = (snap: typeof halfSnap, side: string) => {
  const ps = snap.players.filter((p) => p.side === side);
  return (ps.reduce((s, p) => s + (p.energy ?? 0), 0) / ps.length).toFixed(0);
};
console.log(`=== ${r.manifest.homeClub} ${r.scoreHome}-${r.scoreAway} ${r.manifest.awayClub} | seed ${seed} | v0.7 ===`);
console.log(`Avg energy half-time: MU ${avgEnergy(halfSnap, "home")}, ARS ${avgEnergy(halfSnap, "away")} | full-time: MU ${avgEnergy(fullSnap, "home")}, ARS ${avgEnergy(fullSnap, "away")}`);
console.log("Lowest energy at full-time:");
for (const p of [...fullSnap.players].sort((x, y) => (x.energy ?? 0) - (y.energy ?? 0)).slice(0, 8)) {
  console.log(`  ${p.side === "home" ? "MU" : "ARS"} ${p.name} (${p.position}): energy ${p.energy}${p.injured ? " INJURED" : ""}`);
}
const injuries = r.events.filter((e) => e.type === "injury");
console.log(`Injuries: ${injuries.length} ${injuries.map((e) => `${e.player} (${e.detail})`).join("; ") || "(none)"}`);
const halfEvents = (lo: number, hi: number) => r.events.filter((e) => e.tick >= lo && e.tick < hi);
const h1 = halfEvents(0, half), h2 = halfEvents(half, 162000);
const count = (arr: any[], type: string, team: string) => arr.filter((e) => e.type === type && e.team === team).length;
console.log(`H1: goals MU ${count(h1, "goal", "home")}/ARS ${count(h1, "goal", "away")}, passes MU ${count(h1, "pass", "home")}/ARS ${count(h1, "pass", "away")}, failed MU ${count(h1, "pass_failed", "home")}/ARS ${count(h1, "pass_failed", "away")}`);
console.log(`H2: goals MU ${count(h2, "goal", "home")}/ARS ${count(h2, "goal", "away")}, passes MU ${count(h2, "pass", "home")}/ARS ${count(h2, "pass", "away")}, failed MU ${count(h2, "pass_failed", "home")}/ARS ${count(h2, "pass_failed", "away")}`);
const passTypes: Record<string, number> = {};
for (const e of r.events.filter((e) => e.type === "pass")) {
  const d = e.detail ?? "";
  const t = d.startsWith("through") ? "through" : d.startsWith("one-touch") ? "one-touch" : d.startsWith("cross") ? "cross" : d.startsWith("short") ? "short" : d.startsWith("long") ? "long" : "normal";
  passTypes[t] = (passTypes[t] ?? 0) + 1;
}
console.log("Pass types (successful):", passTypes);
console.log(`Fouls ${r.events.filter((e) => e.type === "foul").length}, corners ${r.events.filter((e) => e.type === "corner").length}, penalties ${r.events.filter((e) => e.type === "penalty").length}, offsides ${r.events.filter((e) => e.type === "offside").length}, yellows ${r.events.filter((e) => e.type === "yellow_card").length}`);
console.log(`Team totals: shots ${a.home.shots}/${a.away.shots}, xG ${a.home.xgSum.toFixed(2)}/${a.away.xgSum.toFixed(2)}, pass comp ${Math.round(a.home.passCompletion! * 100)}%/${Math.round(a.away.passCompletion! * 100)}%`);
