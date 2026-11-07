// DIAGNOSTIC ONLY — follow-up to diag-engine.ts, never modifies src/ or test/.
// Answers the 4 open verification items:
//  (a) snapshot offside-position presence in the CORRECT attacking-side frame
//      (sim.ts attackFrame: c.side home -> p.x, away -> 110 - p.x, applied
//      to ALL players for a given attacking side — NOT each player's own frame).
//  (b) snapshot energy at TRUE halftime/fulltime ticks (HT = 2700s = tick
//      81000, FT = 5400s = tick 162000 at 30 ticks/s). diag-engine.ts used
//      ticks 2700/5400 (= 90s/180s) and mislabelled them HT/FT.
//  (c) full snapshot defState distribution (not just Holding Line share).
//  (d) 1s-window top speed: parity method (excludes kickoff/goal/penalty/
//      free_kick intervals) vs FULL exclusion (also throw_in/corner/
//      goal_kick/gk_8s_corner/second_ball/dropped_ball placements).
import { Sim } from "./src/sim.ts";
import { loadFixture } from "./src/fixtures.ts";

const fixture = loadFixture(
  new URL("./fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
const PITCH = 110;
const seeds = [42, 1, 2, 3, 4];
const cfg = (seed: number) => ({
  seed, matchDurationSeconds: 5400, ticksPerSecond: 30,
  engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03",
  tacticVersion: "4-2-3-1-placeholder",
});

const PARITY_EXCL = new Set(["kickoff", "goal", "penalty", "free_kick"]);
const FULL_EXCL = new Set([...PARITY_EXCL, "throw_in", "corner", "goal_kick",
  "gk_8s_corner", "second_ball", "dropped_ball"]);

let snapCount = 0, firstTick = -1, lastTick = -1, spacingBad = 0;
const stateDist: Record<string, number> = {};
let stateTotal = 0, stateUndef = 0;
// (a) correct-frame offside-position presence
let presTotal = 0, presCount = 0;
const presBySide: Record<string, { tot: number; cnt: number }> = { home: { tot: 0, cnt: 0 }, away: { tot: 0, cnt: 0 } };
const marginPos: number[] = [];
// (b) energies
const e90: number[] = [], e180: number[] = [], eHT: number[] = [], eFT: number[] = [];
const metricsEnd: number[] = [];
// (d) speeds
let topParity = 0, topFull = 0, telParity = 0, telFull = 0;
let intParity = 0, intFull = 0, intTotal = 0;
const topFullList: Array<{ d: number; seed: number; t0: number }> = [];
const topParityList: Array<{ d: number; seed: number; t0: number }> = [];

for (const seed of seeds) {
  const r = new Sim(fixture.home, fixture.away, cfg(seed)).run();
  const snaps = r.snapshots;
  const ev = r.events;
  const atTick = (t: number) => snaps.reduce((best, s) => (Math.abs(s.tick - t) < Math.abs(best.tick - t) ? s : best), snaps[0]);
  const snapEnergy = (t: number) => {
    const s = atTick(t);
    return { tick: s.tick, mean: s.players.reduce((a, p) => a + (p.energy ?? NaN), 0) / s.players.length };
  };
  const s90 = snapEnergy(2700), s180 = snapEnergy(5400), sHT = snapEnergy(81000), sFT = snapEnergy(162000);
  e90.push(s90.mean); e180.push(s180.mean); eHT.push(sHT.mean); eFT.push(sFT.mean);
  console.log(`seed ${seed}: snapshots=${snaps.length} firstTick=${snaps[0].tick} lastTick=${snaps[snaps.length - 1].tick} ` +
    `energy@90s(t${s90.tick})=${s90.mean.toFixed(1)} @180s(t${s180.tick})=${s180.mean.toFixed(1)} ` +
    `@HT(t${sHT.tick})=${sHT.mean.toFixed(1)} @FT(t${sFT.tick})=${sFT.mean.toFixed(1)}`);
  for (const p of r.playerMetrics ?? []) metricsEnd.push(p.energyEnd);
  if (firstTick < 0) firstTick = snaps[0].tick;
  lastTick = snaps[snaps.length - 1].tick;
  for (let i = 1; i < snaps.length; i++) if (snaps[i].tick - snaps[i - 1].tick !== 30) spacingBad += 1;
  snapCount += snaps.length;

  for (const s of snaps) {
    for (const p of s.players) {
      stateTotal += 1;
      if (p.state === undefined) stateUndef += 1;
      else stateDist[p.state] = (stateDist[p.state] ?? 0) + 1;
    }
    // (a) correct attacking frame per side
    for (const side of ["home", "away"] as const) {
      const atkCoord = (x: number) => (side === "home" ? x : PITCH - x);
      const att = s.players.filter((p) => p.side === side);
      const opp = s.players.filter((p) => p.side !== side).map((p) => atkCoord(p.x)).sort((a, b) => b - a);
      if (!att.length || opp.length < 2) continue;
      const secondLast = opp[1];
      const deepest = Math.max(...att.map((p) => atkCoord(p.x)));
      presTotal += 1;
      presBySide[side].tot += 1;
      if (deepest > 55 && deepest > secondLast) {
        presCount += 1;
        presBySide[side].cnt += 1;
        marginPos.push(deepest - secondLast);
      }
    }
  }

  // (d) 1s-window speeds
  const ticksByType = (types: Set<string>) => new Set(ev.filter((e) => types.has(e.type)).map((e) => e.tick));
  const parityTicks = ticksByType(PARITY_EXCL);
  const fullTicks = ticksByType(FULL_EXCL);
  const hasIn = (set: Set<number>, t0: number, t1: number) => {
    for (const t of set) if (t > t0 && t <= t1) return true;
    return false;
  };
  for (let i = 1; i < snaps.length; i++) {
    const t0 = snaps[i - 1].tick, t1 = snaps[i].tick;
    const prev = new Map(snaps[i - 1].players.map((p) => [p.name + "|" + p.side, p]));
    intTotal += 1;
    const exclP = hasIn(parityTicks, t0, t1);
    const exclF = hasIn(fullTicks, t0, t1);
    if (!exclP) intParity += 1;
    if (!exclF) intFull += 1;
    for (const p of snaps[i].players) {
      const q = prev.get(p.name + "|" + p.side);
      if (!q) continue;
      const d = Math.hypot(p.x - q.x, p.y - q.y);
      if (!exclP) {
        if (d > 12) telParity += 1; else if (d > topParity) { topParity = d; topParityList.push({ d, seed, t0 }); }
      }
      if (!exclF) {
        if (d > 12) telFull += 1; else if (d > topFull) { topFull = d; topFullList.push({ d, seed, t0 }); }
      }
    }
  }
}

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const pct = (a: number, b: number) => (100 * a / Math.max(1, b)).toFixed(1) + "%";
console.log(`\n(a) CORRECT-FRAME offside-position presence: ${presCount}/${presTotal} = ${pct(presCount, presTotal)}`);
console.log(`    home attacking: ${presBySide.home.cnt}/${presBySide.home.tot} = ${pct(presBySide.home.cnt, presBySide.home.tot)}`);
console.log(`    away attacking: ${presBySide.away.cnt}/${presBySide.away.tot} = ${pct(presBySide.away.cnt, presBySide.away.tot)}`);
marginPos.sort((a, b) => a - b);
console.log(`    positive margin (deepest-secondLast) n=${marginPos.length} median=${marginPos.length ? marginPos[Math.floor(marginPos.length / 2)].toFixed(1) : "n/a"}m max=${marginPos.length ? marginPos[marginPos.length - 1].toFixed(1) : "n/a"}m`);
console.log(`\n(b) snapshot energies (mean over 22 players, 5-seed mean): @90s=${mean(e90).toFixed(1)} @180s=${mean(e180).toFixed(1)} @HT(81000)=${mean(eHT).toFixed(1)} @FT(162000)=${mean(eFT).toFixed(1)}`);
console.log(`    playerMetrics energyEnd mean=${mean(metricsEnd).toFixed(1)} (FT snapshot mean should match this if snapshot energy is live)`);
console.log(`    snapshot count total=${snapCount} firstTick=${firstTick} lastTick=${lastTick} non-30-tick spacings=${spacingBad}`);
console.log(`\n(c) snapshot state distribution (total player-snapshots=${stateTotal}, undefined=${stateUndef} ${pct(stateUndef, stateTotal)}):`);
for (const [k, v] of Object.entries(stateDist).sort((a, b) => b[1] - a[1])) console.log(`    ${k}: ${v} (${pct(v, stateTotal)})`);
console.log(`\n(d) 1s-window speed: intervals total=${intTotal} parity-kept=${intParity} full-kept=${intFull}`);
console.log(`    parity method: top=${topParity.toFixed(2)} m/s teleports(>12m)=${telParity}`);
console.log(`    FULL exclusion: top=${topFull.toFixed(2)} m/s teleports(>12m)=${telFull}`);
topFullList.sort((a, b) => b.d - a.d);
console.log(`    top-10 FULL-exclusion displacements: ${topFullList.slice(0, 10).map((o) => `${o.d.toFixed(2)}m(seed${o.seed},t${o.t0})`).join(", ")}`);
