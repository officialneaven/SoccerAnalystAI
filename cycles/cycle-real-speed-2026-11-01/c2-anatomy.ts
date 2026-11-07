// C2 ANATOMY (measurement only, post-C1): per-type shot anatomy.
// Shot type by detail prefix: "long shot" -> long; "q=" -> box;
// "free kick" -> fk; contains "penalty" -> pen; contains "header" ->
// header. Goals matched to shots by (tick, side, shooter); saves
// matched to GK-contest shot events (detail contains "saveProb=") by
// tick; blocks matched to "blocked by" shot events by tick.
// Same-tick collisions are rare; unmatched saves/blocks are counted.
import { Sim } from "../../engine/src/sim.ts";
import { loadFixture } from "../../engine/src/fixtures.ts";

const fixture = loadFixture(
  new URL("../../engine/fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
const typeOf = (d: string): string => {
  if (d.startsWith("long shot")) return "long";
  if (d.startsWith("q=")) return "box";
  if (d.startsWith("free kick")) return "fk";
  if (d.includes("penalty")) return "pen";
  if (d.includes("header")) return "header";
  return "OTHER";
};
const T: Record<string, { s: number; g: number; sv: number; b: number }> = {};
const bump = (t: string, k: "s" | "g" | "sv" | "b") => {
  T[t] ??= { s: 0, g: 0, sv: 0, b: 0 };
  T[t][k] += 1;
};
let unmatchedSv = 0, unmatchedBl = 0, unmatchedG = 0;
for (const seed of [42, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
  const r = new Sim(fixture.home, fixture.away, {
    seed, matchDurationSeconds: 5400, ticksPerSecond: 30,
    engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  }).run();
  const shots = r.events.filter((e) => e.type === "shot");
  const byTick = new Map<number, typeof shots>();
  for (const s of shots) {
    const arr = byTick.get(s.tick) ?? [];
    arr.push(s);
    byTick.set(s.tick, arr);
  }
  for (const s of shots) bump(typeOf(s.detail ?? ""), "s");
  for (const e of r.events) {
    if (e.type === "goal") {
      const m = (byTick.get(e.tick) ?? []).find(
        (s) => s.team === e.team && s.player === e.player,
      );
      if (m) bump(typeOf(m.detail ?? ""), "g"); else unmatchedG += 1;
    }
    if (e.type === "save") {
      const m = (byTick.get(e.tick) ?? []).find(
        (s) => (s.detail ?? "").includes("saveProb="),
      );
      if (m) bump(typeOf(m.detail ?? ""), "sv"); else unmatchedSv += 1;
    }
    if (e.type === "block") {
      const m = (byTick.get(e.tick) ?? []).find(
        (s) => (s.detail ?? "").includes("blocked by"),
      );
      if (m) bump(typeOf(m.detail ?? ""), "b"); else unmatchedBl += 1;
    }
  }
}
console.log("per-type (10 matches): shots goals saves blocks | onTarget conv saveRate");
for (const [t, v] of Object.entries(T).sort((a, b) => b[1].s - a[1].s)) {
  const ot = v.g + v.sv;
  console.log(`  ${t}: ${v.s} ${v.g} ${v.sv} ${v.b} | ot=${ot} conv=${(v.g / v.s * 100).toFixed(1)}% saveRate=${ot ? (v.sv / ot * 100).toFixed(1) : "-"}%`);
}
console.log(`unmatched: goals ${unmatchedG}, saves ${unmatchedSv}, blocks ${unmatchedBl}`);
