// Calibrate T5 (retreat in flight) on the CURRENT (fixed) build.
// Scan full matches; for every pass flight record the receiver's
// run state at kick and the max overshoot (attackX - secondLast)
// during the flight. Run from ~/workspace/SoccerAnalystAI:
//   node cycles/cycle-l5c-diag-2026-11-06/calib-t5.ts [srcDir]
// srcDir defaults to engine/src (live fixed code).
import { Sim } from "../../engine/src/sim.ts";
import { loadFixture } from "../../engine/src/fixtures.ts";
import type { MatchConfig } from "../../engine/src/types.ts";

const fixture = loadFixture(
  new URL("../../engine/fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
const attackX = (side: string, x: number) => (side === "home" ? x : 110 - x);
const secondLast = (sim: any, side: string): number => {
  const opps = sim.players
    .filter((o: any) => o.side !== side)
    .map((o: any) => attackX(side, o.x))
    .sort((a: number, b: number) => b - a);
  return opps.length >= 2 ? opps[1] : 0;
};

type Flight = {
  startTick: number;
  target: any;
  targetName: string;
  runKind: string | null;
  runBranch: string | null;
  runDirAtk: number;
  kickOvershoot: number;
  maxPostKickOvershoot: number;
  beyondAtKick: boolean;
  snapOffsets: number[];
};
let retreatFlights: Flight[] = [];
let m2Retreat: Flight[] = [];
let beyondAtKick: Flight[] = [];
let goalwardCross: { seed: number; tick: number; over: number }[] = [];

for (const seed of [42, 1, 2]) {
  const config: MatchConfig = {
    seed,
    matchDurationSeconds: 5400,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  };
  const sim: any = new Sim(fixture.home, fixture.away, config);
  sim.kickoff(0, "home");
  sim.refreshTeamRoles(0);
  let active: Flight | null = null;
  for (let tick = 1; tick <= 162000; tick++) {
    sim.step(tick);
    const f = sim.flight;
    // Flight ended or replaced: close the tracked one.
    if (active && (!f || f.startTick !== active.startTick)) active = null;
    // New pass flight started this tick.
    if (f && f.kind === "pass" && f.targetPlayer && (!active || active.startTick !== f.startTick)) {
      const tp = f.targetPlayer;
      const atkDir = tp.side === "home" ? 1 : -1;
      const runDirAtk = tp.runDirX * atkDir;
      const sl = secondLast(sim, tp.side);
      const kickOver = attackX(tp.side, tp.x) - sl;
      const isRetreat = tp.runKind !== null && runDirAtk < 0 && tp.runPossSide === sim.possession && tp.runCarrier === f.passer;
      const rec: Flight = {
        startTick: f.startTick,
        target: tp,
        targetName: tp.input.name,
        runKind: tp.runKind,
        runBranch: tp.runBranch ?? null,
        runDirAtk,
        kickOvershoot: kickOver,
        maxPostKickOvershoot: -Infinity,
        beyondAtKick: kickOver > 0,
        snapOffsets: [],
      };
      active = rec;
      if (isRetreat) {
        retreatFlights.push(rec);
        if (tp.runKind === "m2") m2Retreat.push(rec);
        if (kickOver > 0) beyondAtKick.push(rec);
      }
    }
    // During the tracked flight: update overshoot (post-kick ticks
    // only — kickOver itself is the backstop's input, not a clamp
    // failure; the backstop snaps to the START-of-tick line, and
    // the line drops ~0.11/tick, so post-snap overshoot vs the
    // END-of-tick line sits at ~0.11, not 0).
    if (active && tick > active.startTick) {
      const tp = active.target;
      const sl = secondLast(sim, tp.side);
      const over = attackX(tp.side, tp.x) - sl;
      if (over > active.maxPostKickOvershoot) active.maxPostKickOvershoot = over;
      if (active.beyondAtKick && over <= 0.35) active.snapOffsets.push(tick - active.startTick);
      // Goalward receiver crossing the line (through-ball survival).
      if (active.runKind !== null && active.runDirAtk > 0 && over > 0.5) {
        if (!goalwardCross.some((g) => g.tick === active.startTick)) {
          goalwardCross.push({ seed, tick: active.startTick, over });
        }
      }
    }
  }
}

console.log(`retreat flights (m1+m2): ${retreatFlights.length}`);
console.log(`  m2-retreat: ${m2Retreat.length}`);
console.log(`  beyond line at kick: ${beyondAtKick.length}`);
const overs = retreatFlights.map((r) => r.maxPostKickOvershoot).sort((a, b) => b - a);
console.log(`  max POST-KICK overshoot (top 10): ${overs.slice(0, 10).map((o) => o.toFixed(2)).join(", ")}`);
console.log(`  post-kick overshoot > 0.35m: ${overs.filter((o) => o > 0.35).length}, > 0.5m: ${overs.filter((o) => o > 0.5).length}, > 1m: ${overs.filter((o) => o > 1).length}`);
const neverSnap = beyondAtKick.filter((b) => b.snapOffsets.length === 0);
console.log(`  beyond-at-kick never snapped (≤0.35 within flight): ${neverSnap.length}`);
for (const b of beyondAtKick.slice(0, 5)) {
  console.log(`  beyond-at-kick ${b.targetName} (${b.runKind}, branch=${b.runBranch}): kickOver=${b.kickOvershoot.toFixed(2)} maxPostKick=${b.maxPostKickOvershoot.toFixed(2)} firstSnapOffset=${b.snapOffsets[0] ?? "never"}`);
}
const m2overs = m2Retreat.map((r) => r.maxPostKickOvershoot).sort((a, b) => b - a);
console.log(`  m2-retreat max post-kick overshoot (top 5): ${m2overs.slice(0, 5).map((o) => o.toFixed(2)).join(", ")}; m2 > 0.35m: ${m2overs.filter((o) => o > 0.35).length}/${m2Retreat.length}`);
console.log(`goalward receivers crossing line >0.5m (through-ball survives): ${goalwardCross.length}`);
