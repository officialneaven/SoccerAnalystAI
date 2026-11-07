import { Sim } from "./sim.ts";
import { loadFixture } from "./fixtures.ts";
const fixture = loadFixture(new URL("../../../engine/fixtures-mu-vs-arsenal.json", import.meta.url).pathname);
(globalThis as any).__cnt = { decide: 0, boxDec: 0, longDec: 0, boxShot: 0, longShot: 0 };
let shotEv = 0;
for (const seed of [42, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
  const r = new Sim(fixture.home, fixture.away, { seed, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03", tacticVersion: "4-2-3-1-placeholder" }).run();
  shotEv += r.events.filter((e) => e.type === "shot").length;
}
console.log("COUNTERS 10 matches:", JSON.stringify((globalThis as any).__cnt));
console.log("shot events:", shotEv);
const c = (globalThis as any).__cnt;
console.log(`decide calls/match=${(c.decide / 10).toFixed(0)} (max 1800) boxDec/match=${(c.boxDec / 10).toFixed(0)} longDec/match=${(c.longDec / 10).toFixed(0)}`);
console.log(`effective box roll=${(c.boxShot / Math.max(c.boxDec, 1) * 100).toFixed(2)}% (code 7%) long roll=${(c.longShot / Math.max(c.longDec, 1) * 100).toFixed(2)}% (code 2%)`);
console.log(`expected from counters: box ${Math.round(c.boxDec * 0.07)} long ${Math.round(c.longDec * 0.02)}`);
