// TRACE ONLY (cycle-real-speed, pre-D3): why do to-GK attempts explode
// in A (new speed + normalized diagonal) vs B (new speed + per-axis)?
// Never modifies src/ or test/. Same 10 seeds, same fixture.
// Receiver identification: detail "to <GK name>" (same rule as the
// measure script). Successful pass events carry passTags fields
// (distance/underPressure/progressive/third); pass_failed carries
// phase + fail mode ONLY — pressure/distance splits for failures
// are BLANK by construction and are NOT inferred here.
import { Sim } from "../../engine/src/sim.ts";
import { loadFixture } from "../../engine/src/fixtures.ts";

const fixture = loadFixture(
  new URL("../../engine/fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
const GK = ["Senne Lammens", "David Raya"];
const posByName = new Map<string, string>();
for (const side of [fixture.home, fixture.away]) {
  for (const p of side.players) posByName.set(p.name, p.position);
}
const toGk = (d: string): boolean => GK.some((g) => d.includes(`to ${g}`));
const failMode = (d: string): string => {
  if (d.includes("intercepted by")) return "intercepted";
  if (d.includes("didn't reach landing")) return "notReached";
  if (d.includes("first touch lost")) return "controlLost";
  if (d.includes("out of play")) return "outOfPlay";
  if (d.includes("err=")) return "kickFailed";
  return "other";
};
const bucket = (d: number): string =>
  d < 15 ? "<15" : d < 35 ? "15-35" : d < 50 ? "35-50" : "50+";

const agg = {
  attempts: 0, succ: 0, fail: 0,
  allAttempts: 0, allSucc: 0, allSuccPress: 0,
  gkSuccPress: 0, gkSuccProg: 0,
  gkDist: {} as Record<string, number>,
  gkThird: {} as Record<string, number>,
  gkPasserPos: {} as Record<string, number>,
  gkFailPhase: {} as Record<string, number>,
  gkFailMode: {} as Record<string, number>,
  gkFailPasserPos: {} as Record<string, number>,
};
const bump = (m: Record<string, number>, k: string) => { m[k] = (m[k] ?? 0) + 1; };
let sampleKeysPrinted = false;

for (const seed of [42, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
  const r = new Sim(fixture.home, fixture.away, {
    seed,
    matchDurationSeconds: 5400,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  }).run();
  for (const e of r.events) {
    const d = e.detail ?? "";
    if (e.type === "pass") {
      agg.allAttempts += 1; agg.allSucc += 1;
      if ((e as any).underPressure === true) agg.allSuccPress += 1;
      if (!sampleKeysPrinted) {
        sampleKeysPrinted = true;
        console.log("sample pass event keys:", Object.keys(e).join(","));
        console.log("sample pass event:", JSON.stringify(e).slice(0, 400));
      }
      if (toGk(d)) {
        agg.attempts += 1; agg.succ += 1;
        if ((e as any).underPressure === true) agg.gkSuccPress += 1;
        if ((e as any).progressive === true) agg.gkSuccProg += 1;
        if (typeof (e as any).distance === "number") bump(agg.gkDist, bucket((e as any).distance));
        if (typeof (e as any).third === "string") bump(agg.gkThird, (e as any).third);
        if (e.player) bump(agg.gkPasserPos, posByName.get(e.player) ?? "unknown");
      }
    } else if (e.type === "pass_failed") {
      agg.allAttempts += 1;
      if (toGk(d)) {
        agg.attempts += 1; agg.fail += 1;
        bump(agg.gkFailMode, failMode(d));
        if (e.phase) bump(agg.gkFailPhase, e.phase);
        if (e.player) bump(agg.gkFailPasserPos, posByName.get(e.player) ?? "unknown");
      }
    }
  }
}
console.log(JSON.stringify(agg, null, 1));
console.log(`toGK attempts=${agg.attempts} succ=${agg.succ} fail=${agg.fail} ` +
  `shareOfAll=${(agg.attempts / Math.max(1, agg.allAttempts) * 100).toFixed(1)}% ` +
  `succPress=${(agg.gkSuccPress / Math.max(1, agg.succ) * 100).toFixed(1)}% ` +
  `allSuccPress=${(agg.allSuccPress / Math.max(1, agg.allSucc) * 100).toFixed(1)}% ` +
  `succProg=${(agg.gkSuccProg / Math.max(1, agg.succ) * 100).toFixed(1)}%`);
