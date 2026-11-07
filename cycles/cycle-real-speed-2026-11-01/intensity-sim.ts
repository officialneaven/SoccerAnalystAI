// INTENSITY MEASURE ONLY (cycle-real-speed, intensity check).
// Never modifies src/ or test/. Runs 10 seeds (MU-Arsenal fixture,
// current engine code) and reports intensity quantities that can be
// compared, with stated limits, against real-match video observation:
// distance/player, speed-band distances (1s-window speeds from
// snapshots, same chord method as diag2 — NOT peak per-tick speed),
// press/tackle/foul rates, snapshot state shares, H1 vs H2 split
// (fatigue effect on intensity). Speed bands are PROVISIONAL:
// walk <2, jog/run 2-5.5, high-speed 5.5-7, sprint >=7 m/s.
import { Sim } from "../../engine/src/sim.ts";
import { loadFixture } from "../../engine/src/fixtures.ts";

const fixture = loadFixture(
  new URL("../../engine/fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
const HT = 81000;
const band = (v: number): string =>
  v < 2 ? "walk" : v < 5.5 ? "jog" : v < 7 ? "high" : "sprint";

const tot = {
  dist: 0, walk: 0, jog: 0, high: 0, sprint: 0, players: 0, matches: 0,
  press: 0, tackle: 0, foul: 0, pass: 0, topSpeed: 0,
  pressH1: 0, pressH2: 0, distH1: 0, distH2: 0,
  statePress: 0, stateNamed: 0,
};
for (const seed of [42, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
  const r = new Sim(fixture.home, fixture.away, {
    seed,
    matchDurationSeconds: 5400,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  }).run();
  tot.matches += 1;
  const cnt = (t: string) => r.events.filter((e) => e.type === t).length;
  tot.press += cnt("press"); tot.tackle += cnt("tackle");
  tot.foul += cnt("foul"); tot.pass += cnt("pass") + cnt("pass_failed");
  tot.pressH1 += r.events.filter((e) => e.type === "press" && e.tick < HT).length;
  tot.pressH2 += r.events.filter((e) => e.type === "press" && e.tick >= HT).length;
  const snaps = r.snapshots;
  const prev = new Map<string, { x: number; y: number; tick: number }>();
  for (const s of snaps) {
    for (const p of s.players) {
      if (p.state && p.state !== "undefined") {
        tot.stateNamed += 1;
        if (p.state === "Pressing") tot.statePress += 1;
      }
      const k = p.name;
      const pr = prev.get(k);
      if (pr) {
        const dt = (s.tick - pr.tick) / 30;
        if (dt > 0) {
          const d = Math.hypot(p.x - pr.x, p.y - pr.y);
          const v = d / dt;
          tot.dist += d;
          tot[band(v)] += d;
          if (v > tot.topSpeed) tot.topSpeed = v;
          if (s.tick < HT) tot.distH1 += d; else tot.distH2 += d;
        }
      }
      prev.set(k, { x: p.x, y: p.y, tick: s.tick });
    }
  }
  tot.players += 22;
  console.log(`seed ${seed}: press=${cnt("press")} tackle=${cnt("tackle")} foul=${cnt("foul")} pass=${cnt("pass") + cnt("pass_failed")}`);
}
const perPlayer = (v: number) => (v / tot.players).toFixed(0);
const perMatch = (v: number) => (v / tot.matches).toFixed(1);
console.log("=== INTENSITY, 10 seeds, per player per match (1s-window) ===");
console.log(`distance=${perPlayer(tot.dist)}m walk=${perPlayer(tot.walk)} jog=${perPlayer(tot.jog)} high=${perPlayer(tot.high)} sprint=${perPlayer(tot.sprint)} top1s=${tot.topSpeed.toFixed(2)} m/s`);
console.log(`press/match=${perMatch(tot.press)} (${(tot.press / tot.matches / 90).toFixed(1)}/min) tackle/match=${perMatch(tot.tackle)} foul/match=${perMatch(tot.foul)} pass/match=${perMatch(tot.pass)}`);
console.log(`press H1=${tot.pressH1} H2=${tot.pressH2} (per match ${(tot.pressH1 / tot.matches).toFixed(0)} vs ${(tot.pressH2 / tot.matches).toFixed(0)})`);
console.log(`distance H1/player=${perPlayer(tot.distH1)}m H2/player=${perPlayer(tot.distH2)}m`);
console.log(`snapshot Pressing share of named states=${(tot.statePress / Math.max(1, tot.stateNamed) * 100).toFixed(1)}%`);
