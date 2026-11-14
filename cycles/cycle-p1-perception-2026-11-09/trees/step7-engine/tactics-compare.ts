// Paired-seed tactic comparison: MU 4-2-3-1 vs MU 3-4-2-1, both
// against the same Arsenal 4-2-3-1, same seeds, 90 min each.
// A tactic wins on the paired difference, not on two independent
// averages, because seed variance is larger than most tactic effects.
// Run: node tactics-compare.ts [nSeeds]
import { Sim } from "./src/sim.ts";
import { analyse } from "./src/analytics.ts";
import { loadFixture } from "./src/fixtures.ts";

const n = Number(process.argv[2] ?? 20);
const base = loadFixture(
  new URL("./fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
const variant = loadFixture(
  new URL("./fixtures-mu-3421-vs-arsenal.json", import.meta.url).pathname,
);
function run(fixture: typeof base, seed: number, tactic: string) {
  const r = new Sim(fixture.home, fixture.away, {
    seed,
    matchDurationSeconds: 5400,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: tactic,
  }).run();
  const a = analyse(r);
  return { r, a };
}
let w = 0, d = 0, l = 0;
const diffs: any[] = [];
const baseStats: any[] = [];
const varStats: any[] = [];
for (let i = 0; i < n; i++) {
  const seed = 100 + i;
  const b = run(base, seed, "4-2-3-1-baseline");
  const v = run(variant, seed, "3-4-2-1-variant");
  const muPts = (sH: number, sA: number) => (sH > sA ? 3 : sH === sA ? 1 : 0);
  const pb = muPts(b.r.scoreHome, b.r.scoreAway);
  const pv = muPts(v.r.scoreHome, v.r.scoreAway);
  if (pv > pb) w++; else if (pv === pb) d++; else l++;
  const stat = (x: any) => ({ g: x.r.scoreHome, ga: x.r.scoreAway, shots: x.a.home.shots, xg: x.a.home.xgSum, pass: x.a.home.passes + x.a.home.passesFailed, comp: x.a.home.passCompletion, tack: x.r.events.filter((e: any) => e.type === "tackle" && e.team === "home").length });
  baseStats.push(stat(b));
  varStats.push(stat(v));
  diffs.push({
    g: v.r.scoreHome - b.r.scoreHome, ga: v.r.scoreAway - b.r.scoreAway,
    shots: v.a.home.shots - b.a.home.shots, xg: +(v.a.home.xgSum - b.a.home.xgSum).toFixed(2),
    pass: (v.a.home.passes + v.a.home.passesFailed) - (b.a.home.passes + b.a.home.passesFailed),
  });
  console.log(`seed ${seed}: baseline ${b.r.scoreHome}-${b.r.scoreAway} (shots ${b.a.home.shots}, xG ${b.a.home.xgSum.toFixed(2)}) | 3-4-2-1 ${v.r.scoreHome}-${v.r.scoreAway} (shots ${v.a.home.shots}, xG ${v.a.home.xgSum.toFixed(2)})`);
}
const avg = (arr: number[]) => arr.reduce((s, x) => s + x, 0) / arr.length;
const show = (label: string, arr: any[]) =>
  console.log(`  ${label}: goals ${avg(arr.map((x) => x.g)).toFixed(2)} conceded ${avg(arr.map((x) => x.ga)).toFixed(2)} shots ${avg(arr.map((x) => x.shots)).toFixed(1)} xG ${avg(arr.map((x) => x.xg)).toFixed(2)} passes ${avg(arr.map((x) => x.pass)).toFixed(0)} comp ${(avg(arr.map((x) => x.comp)) * 100).toFixed(0)}% tackles ${avg(arr.map((x) => x.tack)).toFixed(1)}`);
console.log(`\nAVERAGES per 90 min, MU only, ${n} paired seeds:`);
show("4-2-3-1 baseline", baseStats);
show("3-4-2-1 variant ", varStats);
console.log(`PAIRED DIFF (variant minus baseline): goals ${avg(diffs.map((x) => x.g)).toFixed(2)} | conceded ${avg(diffs.map((x) => x.ga)).toFixed(2)} | shots ${avg(diffs.map((x) => x.shots)).toFixed(1)} | xG ${avg(diffs.map((x) => x.xg)).toFixed(2)} | passes ${avg(diffs.map((x) => x.pass)).toFixed(0)}`);
console.log(`  Points outcome per seed (variant vs baseline): better ${w}, same ${d}, worse ${l}`);
console.log("Note: XI CA averages are 156.6 (3-4-2-1) vs 157.2 (4-2-3-1), so the diff is mostly shape, not player quality.");
