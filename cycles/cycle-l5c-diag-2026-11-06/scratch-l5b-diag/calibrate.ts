// Calibration run: full 90-min matches, MU vs Arsenal, several seeds.
// Prints per-match and average rates vs FM84 2025 PL targets:
// goals/team ~1.2-1.6, shots ~11-14, xG ~1.3-1.6, passes attempted
// ~440-545, pass completion ~90%, tackles ~10.
// Run: node calibrate.ts [nSeeds]
import { Sim } from "./src/sim.ts";
import { analyse } from "./src/analytics.ts";
import { loadFixture } from "./src/fixtures.ts";

const n = Number(process.argv[2] ?? 10);
const fixture = loadFixture(
  new URL("./fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
const rows: any[] = [];
for (let i = 0; i < n; i++) {
  const seed = 100 + i;
  const r = new Sim(fixture.home, fixture.away, {
    seed,
    matchDurationSeconds: 5400,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  }).run();
  const a = analyse(r);
  const tackH = r.events.filter((e) => e.type === "tackle" && e.team === "home").length;
  const tackA = r.events.filter((e) => e.type === "tackle" && e.team === "away").length;
  rows.push({
    seed, score: `${r.scoreHome}-${r.scoreAway}`,
    shotsH: a.home.shots, shotsA: a.away.shots,
    xgH: +a.home.xgSum.toFixed(2), xgA: +a.away.xgSum.toFixed(2),
    passH: a.home.passes + a.home.passesFailed, passA: a.away.passes + a.away.passesFailed,
    compH: a.home.passCompletion, compA: a.away.passCompletion,
    tackH, tackA,
  });
  console.log(`seed ${seed}: ${r.scoreHome}-${r.scoreAway} | shots ${a.home.shots}/${a.away.shots} xG ${a.home.xgSum.toFixed(2)}/${a.away.xgSum.toFixed(2)} passes ${a.home.passes + a.home.passesFailed}/${a.away.passes + a.away.passesFailed} comp ${(a.home.passCompletion! * 100).toFixed(0)}%/${(a.away.passCompletion! * 100).toFixed(0)}% tackles ${tackH}/${tackA}`);
}
const avg = (k: string) => rows.reduce((s, r) => s + r[k], 0) / rows.length;
console.log(`\nAVG per team per 90: goals ${(rows.reduce((s, r) => s + Number(r.score.split("-")[0]) + Number(r.score.split("-")[1]), 0) / rows.length / 2).toFixed(2)} | shots ${avg("shotsH").toFixed(1)}/${avg("shotsA").toFixed(1)} | xG ${avg("xgH").toFixed(2)}/${avg("xgA").toFixed(2)} | passes ${avg("passH").toFixed(0)}/${avg("passA").toFixed(0)} | comp ${(avg("compH") * 100).toFixed(0)}%/${(avg("compA") * 100).toFixed(0)}% | tackles ${avg("tackH").toFixed(1)}/${avg("tackA").toFixed(1)}`);
console.log("TARGETS (FM84 2025 PL): goals 1.2-1.6 | shots 11-14 | xG 1.3-1.6 | passes 440-545 | comp ~90% | tackles ~10");
