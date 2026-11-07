// Baseline measurement for the video-study parity job (Pass 3 "before").
// Runs 90-min matches on the MU vs Arsenal fixture across seeds and
// reports plan-target metrics: goals, shots, pass success, offsides,
// yellows, lateral/backward pass shares (zigzag proxy), and top speed
// (max 1-second snapshot displacement, i.e. average speed over a 1s
// window — NOT instantaneous peak speed; labelled as such).
// Scratch measurement tool, not part of the sim core.
import { Sim } from "./src/sim.ts";
import { loadFixture } from "./src/fixtures.ts";
import type { MatchConfig } from "./src/types.ts";

const fixture = loadFixture(
  new URL("./fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);

function config(seed: number): MatchConfig {
  return {
    seed,
    matchDurationSeconds: 5400,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  };
}

interface Agg {
  goals: number; shots: number; passes: number; passFailed: number;
  offsides: number; yellows: number; tackles: number; tacklesWon: number; corners: number; fouls: number;
  passDistSum: number; passDistN: number;
  lateralPasses: number; backwardPasses: number; fwdPasses: number;
  topSpeed1s: number; energyEndSum: number; energyEndN: number;
}

const seeds = [42, 1, 2, 3, 4];
const agg: Agg = {
  goals: 0, shots: 0, passes: 0, passFailed: 0, offsides: 0, yellows: 0,
  tackles: 0, tacklesWon: 0, corners: 0, fouls: 0, passDistSum: 0, passDistN: 0, lateralPasses: 0,
  backwardPasses: 0, fwdPasses: 0, topSpeed1s: 0, energyEndSum: 0, energyEndN: 0,
};

for (const seed of seeds) {
  const r = new Sim(fixture.home, fixture.away, config(seed)).run();
  const ev = r.events;
  const count = (t: string) => ev.filter((e) => e.type === t).length;
  agg.goals += r.scoreHome + r.scoreAway;
  agg.shots += count("shot");
  agg.passes += count("pass");
  agg.passFailed += count("pass_failed");
  agg.offsides += count("offside");
  agg.yellows += count("yellow_card");
  // v2: tackle events now include LOSSES (duel attempts), so report
  // attempts and wins separately — the old "tackles" number was wins.
  agg.tackles += count("tackle");
  agg.tacklesWon += ev.filter((e) => e.type === "tackle" && e.outcomeFlag === "success").length;
  agg.corners += count("corner");
  agg.fouls += count("foul");
  // Pass direction shares from consecutive successful-pass destinations
  // (pass event x,y = destination; first pass of a team sequence uses
  // the previous destination of that team, or kickoff centre).
  let lastHome: [number, number] | null = null;
  let lastAway: [number, number] | null = null;
  for (const e of ev) {
    if (e.type !== "pass") continue;
    const last = e.team === "home" ? lastHome : lastAway;
    if (last) {
      const dx = e.team === "home" ? e.x - last[0] : last[0] - e.x;
      const dy = Math.abs(e.y - last[1]);
      if (dy > Math.abs(dx)) agg.lateralPasses += 1;
      else if (dx < 0) agg.backwardPasses += 1;
      else agg.fwdPasses += 1;
    }
    if (e.team === "home") lastHome = [e.x, e.y]; else lastAway = [e.x, e.y];
    if (e.distance !== undefined) { agg.passDistSum += e.distance; agg.passDistN += 1; }
  }
  // Top 1s-window speed from snapshots, EXCLUDING intervals that contain
  // a kickoff or goal (kickoff resets all 22 players to anchors, which is
  // a teleport, not running) and ignoring any single-second jump > 12 m
  // (also a teleport artefact, counted separately, never reported as speed).
  // Slice 2 fix: penalty and free-kick placements ALSO teleport
  // players (penalty formation: 11 placed; FK: taker + 3-man wall
  // placed) — intervals containing a penalty/free_kick event tick
  // are excluded too, otherwise sub-12 m placement jumps (wall
  // players moving 5-10 m) masquerade as 11.97 m/s "speed".
  const resetTicks = new Set(
    ev.filter((e) => e.type === "kickoff" || e.type === "goal" || e.type === "penalty" || e.type === "free_kick").map((e) => e.tick),
  );
  const snaps = r.snapshots;
  let teleports = 0;
  for (let i = 1; i < snaps.length; i++) {
    const t0 = snaps[i - 1].tick;
    const t1 = snaps[i].tick;
    let hasReset = false;
    for (const rt of resetTicks) if (rt > t0 && rt <= t1) { hasReset = true; break; }
    if (hasReset) continue;
    const prev = new Map(snaps[i - 1].players.map((p) => [p.name + p.side, p]));
    for (const p of snaps[i].players) {
      const q = prev.get(p.name + p.side);
      if (!q) continue;
      const d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d > 12) { teleports += 1; continue; }
      if (d > agg.topSpeed1s) agg.topSpeed1s = d;
    }
  }
  (agg as unknown as { teleports: number }).teleports =
    ((agg as unknown as { teleports?: number }).teleports ?? 0) + teleports;
  for (const p of r.playerMetrics ?? []) {
    agg.energyEndSum += p.energyEnd; agg.energyEndN += 1;
  }
  console.log(
    `seed ${seed}: ${r.scoreHome}-${r.scoreAway} shots=${count("shot")} pass=${count("pass")}/${count("pass") + count("pass_failed")} off=${count("offside")} yel=${count("yellow_card")}`,
  );
}

const n = seeds.length;
const tot = agg.passes + agg.passFailed;
const dirTot = agg.lateralPasses + agg.backwardPasses + agg.fwdPasses;
console.log("=== BASELINE (per 90-min match, avg over " + n + " seeds) ===");
console.log(`goals/match: ${(agg.goals / n).toFixed(2)} (target 2.5-3.0)`);
console.log(`shots/match: ${(agg.shots / n).toFixed(1)} (target 22-28)`);
console.log(`pass success: ${(100 * agg.passes / Math.max(1, tot)).toFixed(1)}% (target 80-85%)`);
console.log(`offsides/match: ${(agg.offsides / n).toFixed(2)} (target 2-3)`);
console.log(`yellows/match: ${(agg.yellows / n).toFixed(2)} (target 3-4)`);
console.log(`tackles/match: ${(agg.tackles / n).toFixed(1)} attempted, ${(agg.tacklesWon / n).toFixed(1)} won (old metric was wins)`);
console.log(`corners/match: ${(agg.corners / n).toFixed(1)}`);
console.log(`avg pass distance: ${(agg.passDistSum / Math.max(1, agg.passDistN)).toFixed(1)} m`);
console.log(`lateral passes: ${(100 * agg.lateralPasses / Math.max(1, dirTot)).toFixed(1)}% | backward: ${(100 * agg.backwardPasses / Math.max(1, dirTot)).toFixed(1)}% | forward: ${(100 * agg.fwdPasses / Math.max(1, dirTot)).toFixed(1)}%`);
console.log(`top 1s-window speed (kickoff/teleport filtered): ${agg.topSpeed1s.toFixed(2)} m/s (plan target top speed 9-10 m/s, instantaneous)`);
console.log(`teleport jumps excluded: ${(agg as unknown as { teleports?: number }).teleports ?? 0}`);
console.log(`fouls/match: ${(agg.fouls / n).toFixed(1)}`);
console.log(`avg energy at FT: ${(agg.energyEndSum / Math.max(1, agg.energyEndN)).toFixed(1)}`);
