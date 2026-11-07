// D3 STEP-0 (measurement only, no behavior change): distribution of
// to-GK attempt distances on current (D4) code, 10 seeds. Uses the D4
// distance field on pass/pass_failed events (passDist to the lead,
// ~carrier-to-GK since GK receivers barely move). Answers: where does
// success collapse (anchor for the penalty curve)? What fraction of
// attempts would the final-third ban remove?
import { Sim } from "../../engine/src/sim.ts";
import { loadFixture } from "../../engine/src/fixtures.ts";

const fixture = loadFixture(
  new URL("../../engine/fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
const gkNames = [...fixture.home.players, ...fixture.away.players]
  .filter((p) => p.position === "GK")
  .map((p) => p.name);
const isToGK = (e: any) =>
  (e.type === "pass" || e.type === "pass_failed") &&
  gkNames.some((n) => (e.detail ?? "").includes(`to ${n}`));
const failMode = (d: string) =>
  d.includes("ball out of play") ? "out" :
  d.includes("err=") ? "kickFailed" :
  d.includes("intercepted by") ? "intercepted" :
  d.includes("didn't reach") ? "notReached" :
  d.includes("first touch lost") ? "controlLost" : "other";
const buckets = new Map<string, { att: number; succ: number }>();
const byThird = new Map<string, { att: number; succ: number }>();
const failPhase = new Map<string, number>();
const failModeByBucket = new Map<string, Map<string, number>>();
let att = 0, succ = 0;
for (const seed of [42, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
  const r = new Sim(fixture.home, fixture.away, {
    seed, matchDurationSeconds: 5400, ticksPerSecond: 30,
    engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  }).run();
  for (const e of r.events) {
    if (!isToGK(e)) continue;
    att += 1;
    const ok = e.type === "pass";
    if (ok) succ += 1;
    const d = typeof e.distance === "number" ? e.distance : NaN;
    const b = Number.isFinite(d) ? `${Math.floor(d / 10) * 10}-${Math.floor(d / 10) * 10 + 10}` : "BLANK";
    const bk = buckets.get(b) ?? { att: 0, succ: 0 };
    bk.att += 1; if (ok) bk.succ += 1; buckets.set(b, bk);
    const t = byThird.get(e.third ?? "BLANK") ?? { att: 0, succ: 0 };
    t.att += 1; if (ok) t.succ += 1; byThird.set(e.third ?? "BLANK", t);
    if (!ok) {
      failPhase.set(e.phase ?? "BLANK", (failPhase.get(e.phase ?? "BLANK") ?? 0) + 1);
      const m = failModeByBucket.get(b) ?? new Map<string, number>();
      const mode = failMode(e.detail ?? "");
      m.set(mode, (m.get(mode) ?? 0) + 1); failModeByBucket.set(b, m);
    }
  }
}
console.log(`GK names: ${gkNames.join(", ")}`);
console.log(`attempts=${att} succ=${succ} fail=${att - succ} overall succ rate=${(succ / att * 100).toFixed(1)}%`);
console.log("--- by distance bucket (m) ---");
for (const b of [...buckets.keys()].sort((a, c) => parseInt(a) - parseInt(c))) {
  const v = buckets.get(b)!;
  console.log(`${b}: att=${v.att} succ=${v.succ} rate=${(v.succ / v.att * 100).toFixed(1)}%`);
}
console.log("--- by carrier third ---");
for (const [t, v] of byThird) console.log(`${t}: att=${v.att} succ=${v.succ} rate=${(v.succ / v.att * 100).toFixed(1)}%`);
console.log("--- fail phases ---");
for (const [p, n] of failPhase) console.log(`${p}: ${n}`);
console.log("--- fail modes by bucket ---");
for (const b of [...failModeByBucket.keys()].sort((a, c) => parseInt(a) - parseInt(c))) {
  console.log(`${b}: ${JSON.stringify(Object.fromEntries(failModeByBucket.get(b)!))}`);
}
