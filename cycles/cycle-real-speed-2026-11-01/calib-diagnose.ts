// CALIBRATION DIAGNOSIS, vòng 7 (measurement only, no behavior change).
// Questions: (1) why 39.4 shots/match vs target 22-28 — decide-roll volume
// vs set-piece volume? (2) why 1.3 pens/match vs real ~0.3 — box-foul rate
// vs the 25% box-foul->pen roll? (3) save rate post-D3?
// Shot-type split is HEURISTIC (events carry no kind field): long = detail
// starts "long shot"; header = detail contains "header"; pen/FK = a
// penalty/free_kick event for the same team within the previous 300 ticks;
// else open (decide-roll box shot).
import { Sim } from "../../engine/src/sim.ts";
import { loadFixture } from "../../engine/src/fixtures.ts";

const fixture = loadFixture(
  new URL("../../engine/fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
const posOf = new Map(
  [...fixture.home.players, ...fixture.away.players].map((p) => [p.name, p.position]),
);
const ATT = ["STC", "AMC", "AML", "AMR"];
const dist = (x1: number, y1: number, x2: number, y2: number) => Math.hypot(x1 - x2, y1 - y2);
const PITCH_L = 110, PITCH_W = 68;

let shots = 0, goals = 0, saves = 0, blocks = 0;
const shotByType = new Map<string, number>();
const goalByType = new Map<string, number>();
let fouls = 0, boxFouls = 0, pens = 0, fkEvents = 0, cornerEvents = 0;
let boxSnap = 0, longSnap = 0, boxSnapAtt = 0, boxSnapNonAtt = 0, longSnapElig = 0, totalSnap = 0;
const boxCarrierPos = new Map<string, number>();
for (const seed of [42, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
  const r = new Sim(fixture.home, fixture.away, {
    seed, matchDurationSeconds: 5400, ticksPerSecond: 30,
    engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  }).run();
  const ev = r.events;
  const lastMode = (tick: number, team: string, type: string): boolean => {
    for (let i = ev.length - 1; i >= 0; i--) {
      if (ev[i].tick > tick) continue;
      if (tick - ev[i].tick > 300) return false;
      if (ev[i].type === type && ev[i].team === team) return true;
      if (ev[i].type === "shot" || ev[i].type === "goal") continue;
    }
    return false;
  };
  for (const e of ev) {
    if (e.type === "shot") {
      shots += 1;
      let t = "open";
      if ((e.detail ?? "").startsWith("long shot")) t = "long";
      else if ((e.detail ?? "").includes("header")) t = "header";
      else if (lastMode(e.tick, e.team, "penalty")) t = "pen";
      else if (lastMode(e.tick, e.team, "free_kick")) t = "fk";
      shotByType.set(t, (shotByType.get(t) ?? 0) + 1);
    }
    if (e.type === "goal") {
      goals += 1;
      let t = "open";
      if (lastMode(e.tick, e.team, "penalty")) t = "pen";
      else if (lastMode(e.tick, e.team, "free_kick")) t = "fk";
      else if ((e.detail ?? "").includes("header")) t = "header";
      goalByType.set(t, (goalByType.get(t) ?? 0) + 1);
    }
    if (e.type === "save") saves += 1;
    if (e.type === "block") blocks += 1;
    if (e.type === "foul") {
      fouls += 1;
      if ((e as any).distToFoulerGoal < 18) boxFouls += 1;
    }
    if (e.type === "penalty") pens += 1;
    if (e.type === "free_kick") fkEvents += 1;
    if (e.type === "corner") cornerEvents += 1;
  }
  for (const s of (r as any).snapshots as any[]) {
    if (!s.carrier) continue;
    totalSnap += 1;
    const gx = s.possession === "home" ? PITCH_L : 0;
    // Carrier position: find the carrier player in this snapshot.
    const cp = s.players.find((p: any) => p.name === s.carrier);
    if (!cp) continue;
    const d = dist(cp.x, cp.y, gx, PITCH_W / 2);
    const pos = posOf.get(s.carrier) ?? "?";
    if (d < 16) {
      boxSnap += 1;
      boxCarrierPos.set(pos, (boxCarrierPos.get(pos) ?? 0) + 1);
      if (ATT.includes(pos) || d < 12) boxSnapAtt += 1; else boxSnapNonAtt += 1;
    } else if (d < 30) {
      longSnap += 1;
      if (["MC", "DM", "DC", "DL", "DR", "WBL", "WBR", "AMC", "AML", "AMR"].includes(pos)) longSnapElig += 1;
    }
  }
}
const off = shots - goals - saves - blocks;
console.log(`SHOTS total=${shots} (${(shots / 10).toFixed(1)}/match) byType=${JSON.stringify(Object.fromEntries(shotByType))}`);
console.log(`GOALS total=${goals} byType=${JSON.stringify(Object.fromEntries(goalByType))}`);
console.log(`OFF=${off} SAVES=${saves} BLOCKS=${blocks} saveRateLocked=${(saves / (saves + goals) * 100).toFixed(1)}%`);
console.log(`FOULS=${fouls} boxFouls(dist<18,carrier-based)=${boxFouls} (${(boxFouls / 10).toFixed(1)}/match) PENS=${pens} (${(pens / 10).toFixed(2)}/match) impliedBoxToPen=${(pens / Math.max(boxFouls, 1) * 100).toFixed(1)}% (code roll 25% on fouler-based dist)`);
console.log(`FK events=${fkEvents} corner events=${cornerEvents}`);
console.log(`SNAPSHOTS with carrier=${totalSnap}: boxRange(<16m)=${boxSnap} longRange(16-30m)=${longSnap}`);
console.log(`  box snapshots: attacker-or-<12m=${boxSnapAtt} (decide-eligible) vs other=${boxSnapNonAtt}`);
console.log(`  long snapshots eligible-position=${longSnapElig}`);
console.log(`  decisions-in-range ~= snapshots/3 (decisions every 90 ticks, snapshots every 30): boxDecisions~${Math.round(boxSnapAtt / 3)} longDecisions~${Math.round(longSnapElig / 3)}`);
console.log(`  EXPECTED decide-shots = boxDecisions*0.07 + longDecisions*0.02 = ${(boxSnapAtt / 3 * 0.07 + longSnapElig / 3 * 0.02).toFixed(0)} vs actual open+long=${(shotByType.get("open") ?? 0) + (shotByType.get("long") ?? 0)}`);
console.log(`  box-range carrier positions: ${JSON.stringify(Object.fromEntries([...boxCarrierPos.entries()].sort((a, b) => b[1] - a[1])))}`);
