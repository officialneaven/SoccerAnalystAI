// INTENSITY v2 (clean, movePlayer accumulation — no restart-snap
// contamination): aggregates Sim playerMetrics over 10 seeds.
// Effort bands are EFFORT labels (sprint/jog/walk), NOT speed
// thresholds — distSprint overstates true >7 m/s sprint distance
// because sprint effort at low energy moves at 5.2-9.45 m/s.
import { Sim } from "../../engine/src/sim.ts";
import { loadFixture } from "../../engine/src/fixtures.ts";

const fixture = loadFixture(
  new URL("../../engine/fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
let n = 0, players = 0;
const s = { dist: 0, sprint: 0, jog: 0, walk: 0, h1: 0, h2: 0, pressEp: 0, pressDist: 0, steal: 0, peak: 0, tackA: 0, tackW: 0, pressEv: 0, foul: 0 };
for (const seed of [42, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
  const r = new Sim(fixture.home, fixture.away, {
    seed, matchDurationSeconds: 5400, ticksPerSecond: 30,
    engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  }).run();
  const pm = (r as any).playerMetrics as any[];
  if (!pm) { console.log("NO playerMetrics; result keys:", Object.keys(r).join(",")); break; }
  n += 1; players += pm.length;
  for (const p of pm) {
    s.dist += p.distanceCovered; s.sprint += p.distSprint; s.jog += p.distJog; s.walk += p.distWalk;
    s.h1 += p.distH1; s.h2 += p.distH2; s.pressEp += p.pressEpisodes; s.pressDist += p.pressDist;
    s.steal += p.sprintToStealCount; s.tackA += p.tacklesAttempted; s.tackW += p.tacklesWon;
    if (p.peakSpeedInstant > s.peak) s.peak = p.peakSpeedInstant;
  }
  s.pressEv += r.events.filter((e) => e.type === "press").length;
  s.foul += r.events.filter((e) => e.type === "foul").length;
}
const pp = (v: number) => (v / players).toFixed(0);
console.log(`matches=${n} players=${players}`);
console.log(`CLEAN distance/player=${pp(s.dist)}m sprintEffort=${pp(s.sprint)} jog=${pp(s.jog)} walk=${pp(s.walk)} H1=${pp(s.h1)} H2=${pp(s.h2)}`);
console.log(`pressEpisodes/player=${(s.pressEp / players).toFixed(1)} pressDist/player=${pp(s.pressDist)}m sprintToSteal/player=${(s.steal / players).toFixed(1)}`);
console.log(`tacklesAttempted/player=${(s.tackA / players).toFixed(1)} won=${(s.tackW / players).toFixed(1)} peakSpeedInstant(max)=${s.peak.toFixed(2)} m/s`);
console.log(`pressEvents/match=${(s.pressEv / n).toFixed(0)} foul/match=${(s.foul / n).toFixed(1)}`);
