// D8 DIAGNOSIS (measurement only): why is buildup-stop 0?
// Foul intent logic (code, sim.ts): counter-stop if ticksSincePossession
// <= 150; else dangerous-stop if foulThird low + distToFoulerGoal < 25;
// else buildup-stop if foulThird mid + chainPassCount >= 3; else other.
// Uses the D4 foul fields on 10 seeds. Recomputes expected intent from
// the fields to validate the branch reading, then shows which condition
// starves buildup-stop.
import { Sim } from "../../engine/src/sim.ts";
import { loadFixture } from "../../engine/src/fixtures.ts";

const fixture = loadFixture(
  new URL("../../engine/fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
const expected = (f: any): string => {
  if (f.ticksSincePossession <= 150) return "counter-stop";
  if (f.foulThird === "low" && f.distToFoulerGoal < 25) return "dangerous-stop";
  if (f.foulThird === "mid" && f.chainPassCount >= 3) return "buildup-stop";
  return "other";
};
const intentCount = new Map<string, number>();
let mismatch = 0, total = 0;
const mid22 = new Map<string, number>(); // mid-third: ticks x chain
const chainDist = new Map<number, number>();
const ticksSplit = { le150: 0, gt150: 0 };
let midTotal = 0, chainGe3 = 0, ticksGt150 = 0;
for (const seed of [42, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
  const r = new Sim(fixture.home, fixture.away, {
    seed, matchDurationSeconds: 5400, ticksPerSecond: 30,
    engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  }).run();
  for (const e of r.events) {
    if (e.type !== "foul") continue;
    total += 1;
    intentCount.set(e.intent, (intentCount.get(e.intent) ?? 0) + 1);
    if (expected(e) !== e.intent) mismatch += 1;
    const c = Math.min(e.chainPassCount, 5);
    chainDist.set(c, (chainDist.get(c) ?? 0) + 1);
    if (e.ticksSincePossession <= 150) ticksSplit.le150 += 1; else ticksSplit.gt150 += 1;
    if (e.chainPassCount >= 3) chainGe3 += 1;
    if (e.ticksSincePossession > 150) ticksGt150 += 1;
    if (e.foulThird === "mid") {
      midTotal += 1;
      const k = `${e.ticksSincePossession <= 150 ? "ticks<=150" : "ticks>150"} x ${e.chainPassCount >= 3 ? "chain>=3" : "chain<3"}`;
      mid22.set(k, (mid22.get(k) ?? 0) + 1);
    }
  }
}
console.log(`fouls=${total} intent=${JSON.stringify(Object.fromEntries(intentCount))} recompute-mismatch=${mismatch}`);
console.log(`chain distribution at fouls (5 = 5+): ${JSON.stringify(Object.fromEntries([...chainDist.entries()].sort((a, b) => a[0] - b[0])))}`);
console.log(`ticks<=150: ${ticksSplit.le150} (${(ticksSplit.le150 / total * 100).toFixed(1)}%), ticks>150: ${ticksSplit.gt150}`);
console.log(`chain>=3 at fouls: ${chainGe3} (${(chainGe3 / total * 100).toFixed(1)}%)`);
console.log(`mid-third fouls=${midTotal}, 2x2:`);
for (const [k, v] of mid22) console.log(`  ${k}: ${v}`);
