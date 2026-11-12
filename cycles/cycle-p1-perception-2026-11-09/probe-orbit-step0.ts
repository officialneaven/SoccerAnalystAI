// ORBIT step 0 — full restartPending window distribution on the
// PRE-FIX tree (cf8a346), seeds 42/1/2/7, 1800 s. Unlike
// probe-step5-stall3.ts (top-5 only), this dumps EVERY window, split
// by restart kind, plus dead-time ticks (pending + restriction) for
// the G-ORB-7 ball-in-play delta. DESIGN-ORBIT §5.1.
// Usage: node probe-orbit-step0.ts <engineRoot> <seed> <seconds> <outJson>
//   (from the cycle dir; outJson gets the full distribution)
import { pathToFileURL } from "node:url";
import { writeFileSync } from "node:fs";

const engineRoot = process.argv[2];
const seed = Number(process.argv[3] || 42);
const seconds = Number(process.argv[4] || 1800);
const outJson = process.argv[5] || `probe-orbit-step0-seed${seed}.json`;
const { Sim } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
const f = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
const sim: any = new Sim(f.home, f.away, {
  seed, matchDurationSeconds: seconds, ticksPerSecond: 30,
  engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03", tacticVersion: "4-2-3-1-placeholder",
});
sim.kickoff(0, "home");
const totalTicks = seconds * 30;
let cur: any = null;
const windows: any[] = [];
let pendingTicks = 0;
let restrictionTicks = 0;
for (let tick = 1; tick <= totalTicks; tick++) {
  sim.step(tick);
  const rp = sim.restartPending;
  if (rp) pendingTicks++;
  if (sim.restartRestriction) restrictionTicks++;
  if (rp && !cur) {
    cur = {
      startTick: tick, kind: rp.kind ?? null, side: rp.side ?? null,
      taker: rp.taker?.input?.name ?? null,
      takerPace: rp.taker?.input?.attributes?.pace ?? null,
      ball: [+sim.ballX.toFixed(1), +sim.ballY.toFixed(1)],
      takerPos: rp.taker ? [+rp.taker.x.toFixed(1), +rp.taker.y.toFixed(1)] : null,
      takerDist: rp.taker ? +Math.hypot(rp.taker.x - rp.x, rp.taker.y - rp.y).toFixed(2) : null,
    };
  } else if (!rp && cur) {
    cur.endTick = tick - 1;
    cur.durTicks = cur.endTick - cur.startTick + 1;
    windows.push(cur);
    cur = null;
  }
}
if (cur) { cur.endTick = totalTicks; cur.durTicks = cur.endTick - cur.startTick + 1; windows.push(cur); }

function stats(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b);
  const mean = s.length ? s.reduce((a, b) => a + b, 0) / s.length : 0;
  const q = (p: number) => (s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : 0);
  return { n: s.length, max: s.length ? s[s.length - 1] : 0, mean: +mean.toFixed(1), median: q(0.5), p90: q(0.9), p95: q(0.95), gt600: s.filter((v) => v > 600).length, gt900: s.filter((v) => v > 900).length, gt1500: s.filter((v) => v > 1500).length, gt1800: s.filter((v) => v > 1800).length };
}
const byKind: Record<string, any> = {};
for (const w of windows) {
  (byKind[w.kind] ??= []).push(w.durTicks);
}
const byKindStats: Record<string, any> = {};
for (const k of Object.keys(byKind)) byKindStats[k] = stats(byKind[k]);
const all = stats(windows.map((w) => w.durTicks));
const goalKicks = sim.events.filter((e: any) => e.type === "goal_kick").length;
const out = {
  engineRoot, seed, seconds, totalTicks,
  windows: [...windows].sort((a, b) => b.durTicks - a.durTicks),
  all, byKind: byKindStats,
  pendingTicks, restrictionTicks,
  deadTicks: pendingTicks + restrictionTicks,
  ballInPlayShare: +((totalTicks - pendingTicks - restrictionTicks) / totalTicks).toFixed(4),
  pendingShare: +(pendingTicks / totalTicks).toFixed(4),
  goalKicks,
  watchdogWalkInterventions: sim.watchdogWalkInterventions ?? null,
  watchdogSnapInterventions: sim.watchdogSnapInterventions ?? null,
};
writeFileSync(outJson, JSON.stringify(out, null, 2));
console.log(`seed ${seed} ${seconds}s: ${windows.length} windows, max=${all.max} mean=${all.mean} median=${all.median} p95=${all.p95} gt600=${all.gt600} gt900=${all.gt900} gt1500=${all.gt1500} gt1800=${all.gt1800}`);
console.log(`  byKind: ${JSON.stringify(byKindStats)}`);
console.log(`  pendingTicks=${pendingTicks} restrictionTicks=${restrictionTicks} ballInPlayShare=${out.ballInPlayShare} goalKicks=${goalKicks} watchdogWalk=${out.watchdogWalkInterventions} watchdogSnap=${out.watchdogSnapInterventions}`);
console.log(`  top5: ${JSON.stringify(out.windows.slice(0, 5))}`);
console.log(`PROBE-ORBIT-STEP0 done -> ${outJson}`);
