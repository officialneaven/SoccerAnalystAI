// CALIBRATION MEASUREMENT ONLY — cycle-8h hour 3 (2026-11-01).
// Never modifies src/ or test/. Runs ONE sequential pass over 10
// seeds (42,1..9, MU-Arsenal fixture, 90 min) and prints, per seed
// and in total, the JOINT funnel calibration needs in one place:
// shots (split + xG), GK saves/blocks, pass mix + to-GK + GK
// distribution, fouls/cards under each counting rule, offsides
// (events + diag2 correct-frame snapshot presence), corners.
// HONEST GAPS (do not fill from proxies):
// - pass_failed carries NO distance/underPressure/third (verified
//   from the 5-seed dump: pass events have them, pass_failed does
//   not). Any pass_failed split by those fields is BLANK until the
//   emit wiring lands (a future ba-approved change, NOT this run).
// - pass_failed event x/y = ball at RESOLVE (hour-2 review), NOT
//   passer position and NOT lead point. No distance is derived
//   from event x.
// - Flight-timeout attribution for a to-GK notReached is NOT
//   derivable from events alone (launch tick is not recorded);
//   only seed 42 is trace-attributed (hour 2). Other seeds: count
//   only, attribution BLANK.
import { Sim } from "../../engine/src/sim.ts";
import { loadFixture } from "../../engine/src/fixtures.ts";

const fixture = loadFixture(
  new URL("../../engine/fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
const GK = ["Senne Lammens", "David Raya"];
const PITCH = 110;
const seeds = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19];

const failMode = (d: string): string => {
  if (d.includes("intercepted by")) return "intercepted";
  if (d.includes("didn't reach landing")) return "notReached";
  if (d.includes("first touch lost")) return "controlLost";
  if (d.includes("out of play")) return "outOfPlay";
  if (d.includes("err=")) return "kickFailed";
  return "other";
};
const toGk = (d: string): string | null => {
  for (const g of GK) if (d.includes(`to ${g}`)) return g;
  return null;
};

const tot: Record<string, number> = {};
const bump = (k: string, n = 1) => { tot[k] = (tot[k] ?? 0) + n; };
const mix: Record<string, number> = {};
const mixToGk: Record<string, number> = {};
const mixGkDist: Record<string, number> = {};
const phaseFail: Record<string, number> = {};
const phaseToGkFail: Record<string, number> = {};
const xgBySeed: number[] = [];

for (const seed of seeds) {
  const r = new Sim(fixture.home, fixture.away, {
    seed,
    matchDurationSeconds: 5400,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  }).run();
  const ev = r.events;
  const cnt = (t: string) => ev.filter((e) => e.type === t).length;
  const goalKeys = new Set(
    ev.filter((e) => e.type === "goal").map((e) => `${e.tick}|${e.team}|${e.player}`),
  );
  let shots = 0, shotGoals = 0, shotSaved = 0, shotBlocked = 0, shotOff = 0, xgSum = 0;
  let cornerShots = 0, cornerOnTarget = 0, cornerGoals = 0;
  for (const e of ev) {
    if (e.type !== "shot") continue;
    shots += 1;
    const d = e.detail ?? "";
    const isGoal = goalKeys.has(`${e.tick}|${e.team}|${e.player}`);
    if (d.includes("blocked by")) shotBlocked += 1;
    else if (d.includes("gkDist=")) { if (isGoal) shotGoals += 1; else shotSaved += 1; }
    else shotOff += 1;
    if (e.xg !== undefined) xgSum += e.xg;
    if (d.startsWith("header from corner")) {
      cornerShots += 1;
      if (d.includes("onTarget=true")) cornerOnTarget += 1;
      if (isGoal) cornerGoals += 1;
    }
  }
  let passes = 0, failed = 0;
  let toGkPass = 0, toGkFail = 0, gkPass = 0, gkFail = 0;
  for (const e of ev) {
    const d = e.detail ?? "";
    if (e.type === "pass") {
      passes += 1;
      if (e.player && GK.includes(e.player)) gkPass += 1;
      if (toGk(d)) toGkPass += 1;
    } else if (e.type === "pass_failed") {
      failed += 1;
      const m = failMode(d);
      mix[m] = (mix[m] ?? 0) + 1;
      if (e.phase) phaseFail[e.phase] = (phaseFail[e.phase] ?? 0) + 1;
      if (e.player && GK.includes(e.player)) { gkFail += 1; mixGkDist[m] = (mixGkDist[m] ?? 0) + 1; }
      const g = toGk(d);
      if (g) {
        toGkFail += 1;
        mixToGk[m] = (mixToGk[m] ?? 0) + 1;
        if (e.phase) phaseToGkFail[e.phase] = (phaseToGkFail[e.phase] ?? 0) + 1;
      }
    }
  }
  // Offside: events + diag2 correct-frame snapshot presence.
  let presTot = 0, presCnt = 0;
  const presSide: Record<string, { tot: number; cnt: number }> = {
    home: { tot: 0, cnt: 0 }, away: { tot: 0, cnt: 0 },
  };
  for (const s of r.snapshots) {
    for (const side of ["home", "away"] as const) {
      const atk = (x: number) => (side === "home" ? x : PITCH - x);
      const att = s.players.filter((p) => p.side === side);
      const opp = s.players.filter((p) => p.side !== side).map((p) => atk(p.x)).sort((a, b) => b - a);
      if (!att.length || opp.length < 2) continue;
      const secondLast = opp[1];
      const deepest = Math.max(...att.map((p) => atk(p.x)));
      presTot += 1; presSide[side].tot += 1;
      if (deepest > 55 && deepest > secondLast) { presCnt += 1; presSide[side].cnt += 1; }
    }
  }
  const goals = r.scoreHome + r.scoreAway;
  xgBySeed.push(xgSum);
  for (const [k, v] of Object.entries({
    goals, shots, shotGoals, shotSaved, shotBlocked, shotOff,
    saves: cnt("save"), blocks: cnt("block"),
    corners: cnt("corner"), cornerShots, cornerOnTarget, cornerGoals,
    passes, failed, toGkPass, toGkFail, gkPass, gkFail,
    fouls: cnt("foul"), yellow: cnt("yellow_card"),
    secondYellow: cnt("second_yellow"), red: cnt("red_card"),
    offsideEvents: cnt("offside"), presTot, presCnt,
    gk8s: cnt("gk_8s_corner"),
  })) bump(k, v);
  console.log(
    `seed ${seed}: ${r.scoreHome}-${r.scoreAway} goals=${goals} shots=${shots} ` +
    `(shotGoals=${shotGoals} saved=${shotSaved} blocked=${shotBlocked} off=${shotOff}) ` +
    `xG=${xgSum.toFixed(2)} savesEv=${cnt("save")} blocksEv=${cnt("block")} ` +
    `pass=${passes} fail=${failed} toGK=${toGkPass}/${toGkFail} gkDist=${gkPass}/${gkFail} ` +
    `foul=${cnt("foul")} Y=${cnt("yellow_card")} 2Y=${cnt("second_yellow")} R=${cnt("red_card")} ` +
    `offEv=${cnt("offside")} pres=${presCnt}/${presTot} ` +
    `corner=${cnt("corner")} cornerShots=${cornerShots} cornerGoals=${cornerGoals}`,
  );
}
const n = seeds.length;
const avg = (k: string) => (tot[k] / n).toFixed(2);
console.log(`=== TOTAL ${n} seeds ===`);
console.log(`goals=${tot.goals} (${avg("goals")}/match) shots=${tot.shots} (${avg("shots")}) ` +
  `shotGoals=${tot.shotGoals} saved=${tot.shotSaved} blocked=${tot.shotBlocked} off=${tot.shotOff}`);
console.log(`saveRate onTarget (saved/(saved+all goals))=${(tot.shotSaved / Math.max(1, tot.shotSaved + tot.goals) * 100).toFixed(1)}% ` +
  `(${tot.shotSaved}/${tot.shotSaved + tot.goals}); blockShare=${(tot.shotBlocked / Math.max(1, tot.shots) * 100).toFixed(1)}%`);
console.log(`xG total=${xgBySeed.reduce((a, b) => a + b, 0).toFixed(2)} (${(xgBySeed.reduce((a, b) => a + b, 0) / n).toFixed(2)}/match)`);
console.log(`pass=${tot.passes} fail=${tot.failed} success=${((tot.passes / Math.max(1, tot.passes + tot.failed)) * 100).toFixed(1)}% mix=${JSON.stringify(mix)}`);
console.log(`toGK pass=${tot.toGkPass} fail=${tot.toGkFail} failRate=${(tot.toGkFail / Math.max(1, tot.toGkPass + tot.toGkFail) * 100).toFixed(1)}% mix=${JSON.stringify(mixToGk)} phaseFail=${JSON.stringify(phaseToGkFail)}`);
console.log(`gkDist pass=${tot.gkPass} fail=${tot.gkFail} failRate=${(tot.gkFail / Math.max(1, tot.gkPass + tot.gkFail) * 100).toFixed(1)}% mix=${JSON.stringify(mixGkDist)}`);
console.log(`passFail by phase=${JSON.stringify(phaseFail)}`);
console.log(`fouls=${tot.fouls} (${avg("fouls")}) yellow_card=${tot.yellow} second_yellow=${tot.secondYellow} red_card=${tot.red}`);
console.log(`CARD COUNTING: (a) yellow_card only=${tot.yellow} (${avg("yellow")}/match); ` +
  `(b) yellow-shown events Y+2Y=${tot.yellow + tot.secondYellow} (${((tot.yellow + tot.secondYellow) / n).toFixed(2)}/match); ` +
  `(c) sent off = red_card=${tot.red} (${avg("red")}/match); fouls-per-card(b)=${(tot.fouls / Math.max(1, tot.yellow + tot.secondYellow)).toFixed(1)}; ` +
  `expected cards at 0.28/foul=${(tot.fouls * 0.28).toFixed(1)} total`);
console.log(`offside events=${tot.offsideEvents} (${avg("offsideEvents")}/match); snapshot presence correct-frame=${tot.presCnt}/${tot.presTot} = ${(tot.presCnt / Math.max(1, tot.presTot) * 100).toFixed(1)}%`);
console.log(`corners=${tot.corners} cornerShots=${tot.cornerShots} cornerOnTarget=${tot.cornerOnTarget} cornerGoals=${tot.cornerGoals} gk8s=${tot.gk8s}`);
