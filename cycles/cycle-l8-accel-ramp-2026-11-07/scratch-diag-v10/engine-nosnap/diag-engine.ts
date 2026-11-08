// DIAGNOSTIC ONLY — scratch analysis, never modifies src/ or test/.
// Runs the MU vs Arsenal fixture (seeds 42,1,2,3,4, 90 min) once per
// seed and answers 6 diagnostic questions with numbers:
//  1. FK funnel (0/24): direct FKs -> in-range launches -> wall blocks
//     -> off-target -> on-target -> saved -> goals.
//  2. Pass failure mix by direction/pressure/distance/zone/mode.
//  3. Yellows gap: fouls x 0.28 vs yellow_card + second_yellow, and
//     foul concentration per player.
//  4. Goals gap: shot classification, xG sums, distance distribution.
//  5. Fatigue: energy distribution, H1 vs H2, sprint shares.
//  6. Offsides: events + snapshot line discipline + Holding Line state.
// Dumps the raw per-seed event stream to /tmp/diag-events.json so
// follow-up questions can be answered WITHOUT re-running the sims.
import { Sim } from "./src/sim.ts";
import { loadFixture } from "./src/fixtures.ts";
import { writeFileSync } from "node:fs";

const fixture = loadFixture(
  new URL("./fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
const PITCH = 110;
const seeds = [42, 1, 2, 3, 4];

function cfg(seed: number) {
  return {
    seed,
    matchDurationSeconds: 5400,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  };
}
const atk = (p: { x: number; side: string }, ) => (p.side === "home" ? p.x : PITCH - p.x);

interface SeedOut {
  seed: number; scoreHome: number; scoreAway: number;
  events: Array<Record<string, unknown>>;
  metrics: Array<Record<string, unknown>>;
  snapStats: Record<string, unknown>;
}
const out: SeedOut[] = [];

// ---------- aggregates ----------
const A = {
  fkDirect: 0, fkDirectInRange: 0, fkDirectOutRange: 0, fkDirectDist: [] as number[],
  fkIndirect: 0, fkWallBlocks: 0, fkShots: 0, fkShotsOnTarget: 0, fkShotsOffTarget: 0,
  fkGoals: 0, fkShooters: {} as Record<string, number>,
  fkShotDist: [] as number[], fkPOnTarget: [] as number[], fkSaveProb: [] as number[],
  shots: 0, shotGoals: 0, shotSaved: 0, shotBlocked: 0, shotOffTarget: 0,
  shotXgSum: 0, shotDist: [] as number[], shotOnTargetDist: [] as number[],
  goalsByDetail: {} as Record<string, number>,
  passes: 0, passFailed: 0,
  failMode: {} as Record<string, number>,
  passByPressure: {} as Record<string, { ok: number; fail: number }>,
  passByThird: {} as Record<string, { ok: number; fail: number }>,
  passByDist: {} as Record<string, { ok: number; fail: number }>,
  passByProg: {} as Record<string, { ok: number; fail: number }>,
  kickP: [] as number[],
  fouls: 0, foulIntent: {} as Record<string, number>, foulsByPlayer: {} as Record<string, number>,
  yellows: 0, secondYellows: 0, reds: 0, yellowP: [] as number[],
  offsides: 0, offsideLine: [] as number[],
  saves: 0, blocks: 0, corners: 0, pens: 0, penGoals: 0,
  energyEnd: [] as number[], energyEndOutfield: [] as number[], energyEndGk: [] as number[],
  distH1: 0, distH2: 0, sprintTicks: 0, jogTicks: 0, walkTicks: 0,
  peakInstant: 0, topSpeed1s: 0, teleports: 0,
  snapOffPos: 0, snapTotal: 0, snapHoldLine: 0, snapDefStates: 0,
  energyHT: [] as number[], energyFT: [] as number[],
  restarts: {} as Record<string, number>,
};
const perSeed: Array<Record<string, unknown>> = [];

for (const seed of seeds) {
  const r = new Sim(fixture.home, fixture.away, cfg(seed)).run();
  const ev = r.events;
  const cnt = (t: string) => ev.filter((e) => e.type === t).length;
  const goalKeys = new Set(
    ev.filter((e) => e.type === "goal").map((e) => `${e.tick}|${e.team}|${e.player}`),
  );
  const saveTicks = new Set(ev.filter((e) => e.type === "save").map((e) => e.tick));

  // ---- restarts ----
  for (const t of ["goal_kick", "throw_in", "corner", "penalty", "free_kick", "kickoff", "gk_8s_corner", "dropped_ball", "second_ball"]) {
    A.restarts[t] = (A.restarts[t] ?? 0) + cnt(t);
  }

  // ---- FK funnel ----
  for (const e of ev) {
    if (e.type !== "free_kick") continue;
    const d = e.detail ?? "";
    if (d.startsWith("indirect")) { A.fkIndirect += 1; continue; }
    A.fkDirect += 1;
    const m = d.match(/shooting range (\d+)m/);
    if (m) { A.fkDirectInRange += 1; A.fkDirectDist.push(parseFloat(m[1])); }
    else A.fkDirectOutRange += 1;
  }
  for (const e of ev) {
    if (e.type === "block" && (e.detail ?? "").startsWith("blocked free kick")) A.fkWallBlocks += 1;
  }
  for (const e of ev) {
    if (e.type !== "shot") continue;
    const d = e.detail ?? "";
    if (!d.startsWith("free kick from")) continue;
    A.fkShots += 1;
    const dm = d.match(/from ([\d.]+)m/);
    if (dm) A.fkShotDist.push(parseFloat(dm[1]));
    const pm = d.match(/pOnTarget=([\d.]+)/);
    if (pm) A.fkPOnTarget.push(parseFloat(pm[1]));
    const sm = d.match(/saveProb=([\d.]+)/);
    const isGoal = goalKeys.has(`${e.tick}|${e.team}|${e.player}`);
    if (d.includes("gkDist=")) {
      A.fkShotsOnTarget += 1;
      if (sm) A.fkSaveProb.push(parseFloat(sm[1]));
      if (isGoal) A.fkGoals += 1;
    } else {
      A.fkShotsOffTarget += 1;
    }
    if (e.player) A.fkShooters[e.player] = (A.fkShooters[e.player] ?? 0) + 1;
  }

  // ---- all shots ----
  for (const e of ev) {
    if (e.type !== "shot") continue;
    A.shots += 1;
    const d = e.detail ?? "";
    const isGoal = goalKeys.has(`${e.tick}|${e.team}|${e.player}`);
    if (d.includes("blocked by")) A.shotBlocked += 1;
    else if (d.includes("gkDist=")) {
      if (isGoal) A.shotGoals += 1; else A.shotSaved += 1;
      if (e.distance !== undefined) A.shotOnTargetDist.push(e.distance);
    } else A.shotOffTarget += 1;
    if (e.xg !== undefined) A.shotXgSum += e.xg;
    if (e.distance !== undefined) A.shotDist.push(e.distance);
  }
  for (const e of ev) {
    if (e.type === "goal") {
      const k = e.detail ?? "(no detail)";
      A.goalsByDetail[k] = (A.goalsByDetail[k] ?? 0) + 1;
    }
  }
  A.saves += cnt("save"); A.blocks += cnt("block"); A.corners += cnt("corner");
  A.pens += cnt("penalty");
  A.penGoals += ev.filter((e) => e.type === "goal" && e.detail === "penalty").length;

  // ---- passes ----
  let lastHome: [number, number] | null = null;
  let lastAway: [number, number] | null = null;
  const dirCount = { lateral: 0, backward: 0, forward: 0 };
  const dirFail = { lateral: 0, backward: 0, forward: 0 };
  const bump = (m: Record<string, { ok: number; fail: number }>, k: string, ok: boolean) => {
    m[k] = m[k] ?? { ok: 0, fail: 0 };
    if (ok) m[k].ok += 1; else m[k].fail += 1;
  };
  for (const e of ev) {
    if (e.type === "pass") {
      A.passes += 1;
      const m = (e.detail ?? "").match(/p=([\d.]+)/);
      if (m) A.kickP.push(parseFloat(m[1]));
      bump(A.passByPressure, e.underPressure === true ? "pressed" : e.underPressure === false ? "unpressed" : "unknown", true);
      bump(A.passByThird, e.third ?? "unknown", true);
      bump(A.passByProg, e.progressive === true ? "progressive" : "non-prog", true);
      const dd = e.distance ?? 0;
      bump(A.passByDist, dd < 10 ? "<10m" : dd < 20 ? "10-20m" : dd < 30 ? "20-30m" : "30m+", true);
      const last = e.team === "home" ? lastHome : lastAway;
      if (last) {
        const dx = e.team === "home" ? e.x - last[0] : last[0] - e.x;
        const dy = Math.abs(e.y - last[1]);
        if (dy > Math.abs(dx)) dirCount.lateral += 1;
        else if (dx < 0) dirCount.backward += 1;
        else dirCount.forward += 1;
      }
      if (e.team === "home") lastHome = [e.x, e.y]; else lastAway = [e.x, e.y];
    } else if (e.type === "pass_failed") {
      A.passFailed += 1;
      const d = e.detail ?? "";
      let mode = "other";
      if (d.includes("intercepted by")) mode = "intercepted";
      else if (d.includes("didn't reach landing")) mode = "notReached";
      else if (d.includes("first touch lost")) mode = "controlLost";
      else if (d.includes("out of play")) mode = "outOfPlay";
      else if (d.includes("err=")) mode = "kickFailed";
      A.failMode[mode] = (A.failMode[mode] ?? 0) + 1;
      bump(A.passByPressure, e.underPressure === true ? "pressed" : e.underPressure === false ? "unpressed" : "unknown", false);
      bump(A.passByThird, e.third ?? "unknown", false);
      bump(A.passByProg, e.progressive === true ? "progressive" : "non-prog", false);
      const dd = e.distance ?? 0;
      bump(A.passByDist, dd < 10 ? "<10m" : dd < 20 ? "10-20m" : dd < 30 ? "20-30m" : "30m+", false);
    }
  }
  (A as unknown as { dirOk: unknown }).dirOk = dirCount;

  // ---- cards / fouls ----
  for (const e of ev) {
    if (e.type === "foul") {
      A.fouls += 1;
      const im = (e.detail ?? "").match(/intent=([a-z-]+)/);
      const intent = im ? im[1] : "unknown";
      A.foulIntent[intent] = (A.foulIntent[intent] ?? 0) + 1;
      if (e.player) A.foulsByPlayer[e.player] = (A.foulsByPlayer[e.player] ?? 0) + 1;
    } else if (e.type === "yellow_card") {
      A.yellows += 1;
      const pm = (e.detail ?? "").match(/p=([\d.]+)/);
      if (pm) A.yellowP.push(parseFloat(pm[1]));
    } else if (e.type === "second_yellow") A.secondYellows += 1;
    else if (e.type === "red_card") A.reds += 1;
    else if (e.type === "offside") {
      A.offsides += 1;
      const lm = (e.detail ?? "").match(/beyond line ([\d.]+)m/);
      if (lm) A.offsideLine.push(parseFloat(lm[1]));
    }
  }

  // ---- fatigue / metrics ----
  for (const p of r.playerMetrics ?? []) {
    A.energyEnd.push(p.energyEnd);
    if (p.position === "GK") A.energyEndGk.push(p.energyEnd); else A.energyEndOutfield.push(p.energyEnd);
    A.distH1 += p.distH1; A.distH2 += p.distH2;
    A.sprintTicks += p.sprintTicks; A.jogTicks += p.jogTicks; A.walkTicks += p.walkTicks;
    if (p.peakSpeedInstant > A.peakInstant) A.peakInstant = p.peakSpeedInstant;
  }
  // snapshot aggregates: energy at HT/FT, offside-position presence, Holding Line share
  const snaps = r.snapshots;
  const atTick = (t: number) => snaps.reduce((best, s) => (Math.abs(s.tick - t) < Math.abs(best.tick - t) ? s : best), snaps[0]);
  const ht = atTick(2700); const ft = atTick(5400);
  if (ht) for (const p of ht.players) if (p.energy !== undefined) A.energyHT.push(p.energy);
  if (ft) for (const p of ft.players) if (p.energy !== undefined) A.energyFT.push(p.energy);
  for (const s of snaps) {
    A.snapTotal += 1;
    for (const p of s.players) {
      if (p.state === "Holding Line") A.snapHoldLine += 1;
      if (p.state) A.snapDefStates += 1;
    }
    // offside-position presence: deepest attacker beyond second-last opponent?
    for (const side of ["home", "away"] as const) {
      const att = s.players.filter((p) => p.side === side);
      const opp = s.players.filter((p) => p.side !== side);
      if (!att.length || opp.length < 2) continue;
      const oppAtk = opp.map((p) => atk(p)).sort((a, b) => b - a);
      const secondLast = oppAtk[1];
      const deepest = Math.max(...att.map((p) => atk(p)));
      if (deepest > secondLast && deepest > 55) A.snapOffPos += 1;
    }
  }
  // 1s speed (parity method, teleport filtered)
  const resetTicks = new Set(
    ev.filter((e) => e.type === "kickoff" || e.type === "goal" || e.type === "penalty" || e.type === "free_kick").map((e) => e.tick),
  );
  for (let i = 1; i < snaps.length; i++) {
    const t0 = snaps[i - 1].tick, t1 = snaps[i].tick;
    let hasReset = false;
    for (const rt of resetTicks) if (rt > t0 && rt <= t1) { hasReset = true; break; }
    if (hasReset) continue;
    const prev = new Map(snaps[i - 1].players.map((p) => [p.name + p.side, p]));
    for (const p of snaps[i].players) {
      const q = prev.get(p.name + p.side);
      if (!q) continue;
      const d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d > 12) { A.teleports += 1; continue; }
      if (d > A.topSpeed1s) A.topSpeed1s = d;
    }
  }

  perSeed.push({
    seed, score: `${r.scoreHome}-${r.scoreAway}`,
    goals: r.scoreHome + r.scoreAway,
    shots: cnt("shot"), passes: cnt("pass"), passFailed: cnt("pass_failed"),
    offsides: cnt("offside"), yellows: cnt("yellow_card"), secondYellows: cnt("second_yellow"),
    fouls: cnt("foul"), saves: cnt("save"), blocks: cnt("block"),
    fkDirect: ev.filter((e) => e.type === "free_kick" && !(e.detail ?? "").startsWith("indirect")).length,
    fkShots: ev.filter((e) => e.type === "shot" && (e.detail ?? "").startsWith("free kick from")).length,
    fkWallBlocks: ev.filter((e) => e.type === "block" && (e.detail ?? "").startsWith("blocked free kick")).length,
  });
  out.push({
    seed, scoreHome: r.scoreHome, scoreAway: r.scoreAway,
    events: ev.map((e) => ({ tick: e.tick, type: e.type, team: e.team, player: e.player, x: e.x, y: e.y, detail: e.detail, distance: e.distance, underPressure: e.underPressure, third: e.third, progressive: e.progressive, expectation: e.expectation, outcomeFlag: e.outcomeFlag, xg: e.xg, tSec: e.tSec, phase: e.phase })),
    metrics: (r.playerMetrics ?? []).map((p) => ({ name: p.name, position: p.position, side: p.side, energyEnd: p.energyEnd, distH1: p.distH1, distH2: p.distH2, sprintTicks: p.sprintTicks, jogTicks: p.jogTicks, walkTicks: p.walkTicks, peakSpeedInstant: p.peakSpeedInstant, saves: p.saves, tacklesAttempted: p.tacklesAttempted, tacklesWon: p.tacklesWon, foulCounter: p.foulCounter })),
    snapStats: {},
  });
  console.log(`seed ${seed} done: ${r.scoreHome}-${r.scoreAway} events=${ev.length}`);
}
writeFileSync("/tmp/diag-events.json", JSON.stringify(out));

const n = seeds.length;
const avg = (v: number) => (v / n).toFixed(2);
const pct = (a: number, b: number) => (b > 0 ? (100 * a / b).toFixed(1) + "%" : "n/a");
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
const med = (xs: number[]) => {
  if (!xs.length) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
};
const distBand = (xs: number[]) => {
  const b: Record<string, number> = { "<15m": 0, "15-20m": 0, "20-25m": 0, "25-30m": 0, "30m+": 0 };
  for (const x of xs) {
    if (x < 15) b["<15m"] += 1; else if (x < 20) b["15-20m"] += 1;
    else if (x < 25) b["20-25m"] += 1; else if (x < 30) b["25-30m"] += 1; else b["30m+"] += 1;
  }
  return b;
};

console.log("\n===== PER-SEED =====");
for (const s of perSeed) console.log(JSON.stringify(s));
console.log("\n===== 1. FK FUNNEL (5 seeds) =====");
console.log(`free_kick events: direct=${A.fkDirect} indirect=${A.fkIndirect}`);
console.log(`direct in shooting range (<=30m, launched): ${A.fkDirectInRange} | out of range (no shot): ${A.fkDirectOutRange}`);
console.log(`direct distance bands: ${JSON.stringify(distBand(A.fkDirectDist))}`);
console.log(`wall blocks (block events 'blocked free kick'): ${A.fkWallBlocks}`);
console.log(`FK shot events: ${A.fkShots} = on-target ${A.fkShotsOnTarget} + off-target ${A.fkShotsOffTarget}`);
console.log(`FK goals: ${A.fkGoals} | FK shot distances: ${JSON.stringify(distBand(A.fkShotDist))}`);
console.log(`FK mean pOnTarget (detail): ${mean(A.fkPOnTarget).toFixed(3)} | mean saveProb on FK arrivals: ${mean(A.fkSaveProb).toFixed(3)}`);
console.log(`FK shooters: ${JSON.stringify(A.fkShooters)}`);
console.log(`P(0/24) at p=0.05: ${Math.pow(0.95, 24).toFixed(3)} | p=0.08: ${Math.pow(0.92, 24).toFixed(3)} | p=0.10: ${Math.pow(0.90, 24).toFixed(3)}`);
console.log(`implied FK goal prob per launched flight: wall-pass ${(1 - A.fkWallBlocks / Math.max(1, A.fkDirectInRange)).toFixed(3)} x on-target ${(A.fkShotsOnTarget / Math.max(1, A.fkShots)).toFixed(3)} x not-saved ${(1 - mean(A.fkSaveProb)).toFixed(3)} = ${((1 - A.fkWallBlocks / Math.max(1, A.fkDirectInRange)) * (A.fkShotsOnTarget / Math.max(1, A.fkShots)) * (1 - mean(A.fkSaveProb))).toFixed(4)}`);
console.log("\n===== 2. PASS FAILURES =====");
console.log(`pass success: ${pct(A.passes, A.passes + A.passFailed)} (${A.passes}/${A.passes + A.passFailed})`);
console.log(`failure modes: ${JSON.stringify(A.failMode)}`);
for (const [k, v] of Object.entries(A.failMode)) console.log(`  ${k}: ${pct(v, A.passFailed)} of failures`);
console.log(`mean kick p (successful passes): ${mean(A.kickP).toFixed(3)}`);
for (const [label, m] of [["pressure", A.passByPressure], ["third", A.passByThird], ["distance", A.passByDist], ["progressive", A.passByProg]] as const) {
  console.log(` by ${label}:`);
  for (const [k, v] of Object.entries(m)) console.log(`   ${k}: success ${pct(v.ok, v.ok + v.fail)} (${v.ok}/${v.ok + v.fail})`);
}
console.log("\n===== 3. CARDS =====");
console.log(`fouls/match: ${avg(A.fouls)} | yellow_card/match: ${avg(A.yellows)} | second_yellow/match: ${avg(A.secondYellows)} | red/match: ${avg(A.reds)}`);
console.log(`total cards (yellow+second): ${(A.yellows + A.secondYellows) / n} per match | expected fouls x 0.28: ${(A.fouls * 0.28 / n).toFixed(2)}`);
console.log(`mean p on yellow details: ${mean(A.yellowP).toFixed(3)}`);
console.log(`foul intent: ${JSON.stringify(A.foulIntent)}`);
const topFoulers = Object.entries(A.foulsByPlayer).sort((a, b) => b[1] - a[1]).slice(0, 8);
console.log(`top foulers (5 seeds): ${JSON.stringify(topFoulers)} | distinct foulers: ${Object.keys(A.foulsByPlayer).length}`);
console.log("\n===== 4. GOALS / SHOTS =====");
console.log(`shots/match: ${avg(A.shots)} | goals/match: ${avg(A.shotGoals)} | conversion: ${pct(A.shotGoals, A.shots)}`);
console.log(`shot split: goals ${A.shotGoals} | saved ${A.shotSaved} | blocked ${A.shotBlocked} | off-target ${A.shotOffTarget} (sum check: ${A.shotGoals + A.shotSaved + A.shotBlocked + A.shotOffTarget} vs shots ${A.shots})`);
console.log(`on-target rate: ${pct(A.shotGoals + A.shotSaved, A.shots)} | save rate on on-target (excl blocked): ${pct(A.shotSaved, A.shotGoals + A.shotSaved)}`);
console.log(`total shot xG: ${A.shotXgSum.toFixed(2)} (${(A.shotXgSum / n).toFixed(2)}/match) | goals ${A.shotGoals} vs xG ${A.shotXgSum.toFixed(2)}`);
console.log(`goals by detail: ${JSON.stringify(A.goalsByDetail)}`);
console.log(`shot distance bands: ${JSON.stringify(distBand(A.shotDist))} | on-target distance mean: ${mean(A.shotOnTargetDist).toFixed(1)}m median ${med(A.shotOnTargetDist).toFixed(1)}m`);
console.log(`saves: ${avg(A.saves)}/match | blocks: ${avg(A.blocks)}/match | pens: ${A.pens} penGoals: ${A.penGoals}`);
console.log("\n===== 5. FATIGUE =====");
console.log(`energyEnd mean: ${mean(A.energyEnd).toFixed(1)} | outfield: ${mean(A.energyEndOutfield).toFixed(1)} | GK: ${mean(A.energyEndGk).toFixed(1)} | min: ${Math.min(...A.energyEnd).toFixed(1)} | players <25: ${A.energyEnd.filter((x) => x < 25).length} | <30: ${A.energyEnd.filter((x) => x < 30).length} | <40: ${A.energyEnd.filter((x) => x < 40).length} (of ${A.energyEnd.length})`);
console.log(`dist H1: ${(A.distH1 / n).toFixed(0)}m/match | H2: ${(A.distH2 / n).toFixed(0)}m/match | H2/H1: ${(A.distH2 / Math.max(1, A.distH1)).toFixed(3)}`);
const totTicks = A.sprintTicks + A.jogTicks + A.walkTicks;
console.log(`effort ticks: sprint ${pct(A.sprintTicks, totTicks)} jog ${pct(A.jogTicks, totTicks)} walk ${pct(A.walkTicks, totTicks)}`);
console.log(`snapshot mean energy HT: ${mean(A.energyHT).toFixed(1)} | FT: ${mean(A.energyFT).toFixed(1)}`);
console.log(`peak instant speed (metrics): ${A.peakInstant.toFixed(2)} m/s | top 1s-window: ${A.topSpeed1s.toFixed(2)} m/s | teleports: ${A.teleports}`);
console.log("\n===== 6. OFFSIDES =====");
console.log(`offsides/match: ${avg(A.offsides)} | implied situations at 25% catch: ${(A.offsides / 0.25 / n).toFixed(1)}/match`);
console.log(`offside line values (detail): mean ${mean(A.offsideLine).toFixed(1)}m | bands: ${JSON.stringify(distBand(A.offsideLine))}`);
console.log(`snapshot offside-position presence: ${A.snapOffPos} team-snapshots of ${A.snapTotal * 2} (${pct(A.snapOffPos, A.snapTotal * 2)})`);
console.log(`Holding Line state share of stated def states: ${A.snapHoldLine}/${A.snapDefStates} = ${pct(A.snapHoldLine, A.snapDefStates)}`);
console.log("\n===== RESTARTS /match =====");
for (const [k, v] of Object.entries(A.restarts)) console.log(` ${k}: ${avg(v)}`);
