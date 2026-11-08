// L8 A/B profile script — NEW metrics only (G-L8-4, G-L8-4b, D-GK, D-CAR).
// The v2/v2b/headline/lead numbers come from the faithful copies
// measure-l8-ab-v2.ts, measure-l8-ab-v2b.ts, measure-l8-ab-headline.ts,
// measure-l8-ab-lead.ts (same engine, same seeds — trajectories identical).
//
// G-L8-4 (t 4.5 -> 2.5 mid-flight): armed on the LAST tick speed is
// >= 4.5 m/s (draft §9.1: "tick cuối >= 4,5"), fires on the first
// later tick <= 2.5 m/s; time in s. (v10 fix: the script as built
// armed on the FIRST tick >= 4.5, which measures fast-episode
// duration, not the decel transition — see IMPLEMENT-L8-v10.md §6;
// the first-arm run is saved as measure-l8-ab-firstarm.json.)
// Watch: same from sprint 7.0 -> 2.5.
// G-L8-4b (arrival speed @1 m): read from sim.arrivalRecords (the
// §4.2 hook records vCurr after ramp, before displacement, on the
// first tick start-of-tick dist drops below 1.0 m in an unchanged
// episode). Reported as median + breakdown by effort x approach
// bucket x episode-start state, with the sprint-running <=3 m tail
// ratio (PROPOSED <10% separable).
// D-GK: per shot flight, GK displacement from kick to resolution,
// split by outcome (save/goal) and displacement bucket.
// D-CAR: carrier receipt displacement 1 s after receipt, split by
// receipt state (standing/jogging/running); carryProg sum.
// Snap ticks counted (cross-check vs v2) — G-L8-9: <= 203/match avg.
//
// Run: node measure-l8-ab.ts  (seeds 42/1/2, 5400 s)
// Output: measure-l8-ab.json
import { Sim } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';
import fs from 'node:fs';

const OUT = '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l8-accel-ramp-2026-11-07/measure-l8-ab.json';
const fixture = loadFixture('/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json');
const TPS = 30;
const TOTAL = 5400 * TPS;
const SNAP_M = 0.35;

function pct(sorted: number[], q: number): number {
  if (!sorted.length) return NaN;
  return sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];
}
function summ(xs: number[]): any {
  if (!xs.length) return { n: 0 };
  const s = [...xs].sort((a, b) => a - b);
  const mean = s.reduce((a, b) => a + b, 0) / s.length;
  return { n: s.length, mean: +mean.toFixed(3), p50: +pct(s, 0.5).toFixed(3), p90: +pct(s, 0.9).toFixed(3), p99: +pct(s, 0.99).toFixed(3), max: +s[s.length - 1].toFixed(3) };
}
function bucketApproach(d: number): string {
  if (d <= 3) return '[0,3]';
  if (d <= 5) return '(3,5]';
  if (d <= 10) return '(5,10]';
  if (d <= 20) return '(10,20]';
  return '(20,inf)';
}
function startState(v: number): string {
  if (v < 0.5) return 'standing';
  if (v < 4.5) return 'jogging';
  return 'running';
}

const seeds = [42, 1, 2];
const perSeed: any[] = [];
const A = { dec45: [] as number[], dec7to25: [] as number[] };
const allArrival: any[] = [];
let totalSnapTicks = 0;

for (const seed of seeds) {
  const sim: any = new Sim(fixture.home, fixture.away, { seed, matchDurationSeconds: 5400, ticksPerSecond: TPS, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });
  sim.kickoff(0, 'home');
  sim.refreshTeamRoles(0);
  const st = sim.players.map((p: any) => ({
    prevX: p.x, prevY: p.y, prevSpeed: 0,
    dec45Arm: -1, dec7Arm: -1,
  }));
  const S = { dec45: [] as number[], dec7to25: [] as number[] };
  let seedSnaps = 0;
  // D-GK state
  let prevFlight: any = null;
  let shotStart: any = null;
  const gkShots: any[] = [];
  // D-CAR state
  let prevCarrier: any = null;
  const pendingReceipts: any[] = [];
  const carDisp: { standing: number[]; jogging: number[]; running: number[] } = { standing: [], jogging: [], running: [] };

  for (let tick = 1; tick <= TOTAL; tick++) {
    if (tick === 81000) for (const p of sim.players) p.energy = Math.min(100, p.energy + 12);
    sim.step(tick);
    // --- D-GK: shot flight transitions ---
    const fl = sim.flight;
    if (fl !== prevFlight) {
      if (shotStart) {
        // previous shot flight ended: resolve outcome from events
        const evs = sim.events.slice(shotStart.evLen);
        const outcome = evs.some((e: any) => e.type === 'save') ? 'save'
          : evs.some((e: any) => e.type === 'goal') ? 'goal' : 'other';
        const gk = shotStart.gk;
        const disp = Math.hypot(gk.x - shotStart.x0, gk.y - shotStart.y0);
        gkShots.push({ disp: +disp.toFixed(2), outcome, flightTicks: tick - shotStart.tick });
        shotStart = null;
      }
      if (fl && fl.kind === 'shot') {
        const gk = sim.players.find((p: any) => p.input.position === 'GK' && p.side === (fl.targetX < 55 ? 'home' : 'away'));
        if (gk) shotStart = { gk, x0: gk.x, y0: gk.y, tick, evLen: sim.events.length };
      }
      prevFlight = fl;
    }
    // --- D-CAR: carrier receipt + 1 s displacement ---
    const carrier = sim.carrier;
    if (carrier && carrier !== prevCarrier) {
      const i = sim.players.indexOf(carrier);
      pendingReceipts.push({ player: carrier, x: carrier.x, y: carrier.y, tick, speedPrev: st[i].prevSpeed });
    }
    prevCarrier = carrier;
    for (let r = pendingReceipts.length - 1; r >= 0; r--) {
      const rec = pendingReceipts[r];
      if (tick >= rec.tick + 30) {
        const d = Math.hypot(rec.player.x - rec.x, rec.player.y - rec.y);
        carDisp[startState(rec.speedPrev) as keyof typeof carDisp].push(d);
        pendingReceipts.splice(r, 1);
      }
    }
    // --- per-player displacement speed + G-L8-4 arming ---
    for (let i = 0; i < sim.players.length; i++) {
      const p = sim.players[i]; const s = st[i];
      const dx = p.x - s.prevX, dy = p.y - s.prevY;
      const disp = Math.hypot(dx, dy);
      const speed = disp * TPS;
      const isSnap = disp > SNAP_M;
      if (isSnap) {
        seedSnaps++;
        s.dec45Arm = -1; s.dec7Arm = -1;
        s.prevX = p.x; s.prevY = p.y; s.prevSpeed = 0;
        continue;
      }
      if (speed >= 4.5) s.dec45Arm = tick; // LAST tick >= 4.5 (draft §9.1), not first
      if (speed >= 7.0) s.dec7Arm = tick; // LAST tick >= 7.0
      if (speed <= 2.5) {
        if (s.dec45Arm >= 0) { const d = (tick - s.dec45Arm) / TPS; S.dec45.push(d); A.dec45.push(d); s.dec45Arm = -1; }
        if (s.dec7Arm >= 0) { const d = (tick - s.dec7Arm) / TPS; S.dec7to25.push(d); A.dec7to25.push(d); s.dec7Arm = -1; }
      }
      s.prevX = p.x; s.prevY = p.y; s.prevSpeed = speed;
    }
  }
  totalSnapTicks += seedSnaps;
  // --- G-L8-4b from arrivalRecords ---
  const recs = sim.arrivalRecords as Array<{ vCurr: number; effort: string; approachDist: number; episodeKind: string; episodeStartVCurr: number }>;
  for (const r of recs) allArrival.push({ ...r, seed });
  const byEffort: Record<string, number[]> = {};
  const byBucket: Record<string, number[]> = {};
  const byStart: Record<string, number[]> = {};
  for (const r of recs) {
    (byEffort[r.effort] ??= []).push(r.vCurr);
    (byBucket[bucketApproach(r.approachDist)] ??= []).push(r.vCurr);
    (byStart[startState(r.episodeStartVCurr)] ??= []).push(r.vCurr);
  }
  const tail = recs.filter((r) => r.effort === 'sprint' && startState(r.episodeStartVCurr) === 'running' && r.approachDist <= 3);
  const sprintRunning = recs.filter((r) => r.effort === 'sprint' && startState(r.episodeStartVCurr) === 'running');
  const gkByBucket: Record<string, { n: number; saves: number; goals: number }> = {};
  for (const g of gkShots) {
    const b = g.disp < 2 ? '<2m' : g.disp < 5 ? '2-5m' : g.disp < 10 ? '5-10m' : '>10m';
    const e = (gkByBucket[b] ??= { n: 0, saves: 0, goals: 0 });
    e.n++;
    if (g.outcome === 'save') e.saves++;
    if (g.outcome === 'goal') e.goals++;
  }
  const carryProg = sim.players.reduce((a: number, p: any) => a + (p.carryProg ?? 0), 0);
  perSeed.push({
    seed, snapTicks: seedSnaps,
    dec45to25_s: summ(S.dec45),
    dec7to25_s: summ(S.dec7to25),
    arrival4b: {
      n: recs.length,
      vCurr_m_s: summ(recs.map((r) => r.vCurr)),
      byEffort: Object.fromEntries(Object.entries(byEffort).map(([k, v]) => [k, summ(v)])),
      byApproachBucket: Object.fromEntries(Object.entries(byBucket).map(([k, v]) => [k, summ(v)])),
      byStartState: Object.fromEntries(Object.entries(byStart).map(([k, v]) => [k, summ(v)])),
      nTailSprintRunningLe3m: tail.length,
      nSprintRunning: sprintRunning.length,
      tailRatioVsTotal: +(tail.length / Math.max(recs.length, 1)).toFixed(3),
      tailRatioVsSprintRunning: +(tail.length / Math.max(sprintRunning.length, 1)).toFixed(3),
    },
    dGk: {
      nShots: gkShots.length,
      byDispBucket: Object.fromEntries(Object.entries(gkByBucket).map(([k, v]) => [k, { ...v, savePct: v.saves + v.goals ? +(v.saves / (v.saves + v.goals)).toFixed(3) : null }])),
      savePctOverall: (() => { const sv = gkShots.filter((g) => g.outcome === 'save').length; const gl = gkShots.filter((g) => g.outcome === 'goal').length; return sv + gl ? +(sv / (sv + gl)).toFixed(3) : null; })(),
    },
    dCar: {
      carryProgTotal: carryProg,
      disp1sAfterReceipt_m: {
        standing: summ(carDisp.standing),
        jogging: summ(carDisp.jogging),
        running: summ(carDisp.running),
      },
    },
  });
  console.log(`seed ${seed} done: snaps=${seedSnaps} dec45 p50=${summ(S.dec45).p50} arrival4b n=${recs.length} median=${summ(recs.map((r) => r.vCurr)).p50} tail=${tail.length}/${recs.length}`);
}

const byEffortA: Record<string, number[]> = {};
const byBucketA: Record<string, number[]> = {};
const byStartA: Record<string, number[]> = {};
for (const r of allArrival) {
  (byEffortA[r.effort] ??= []).push(r.vCurr);
  (byBucketA[bucketApproach(r.approachDist)] ??= []).push(r.vCurr);
  (byStartA[startState(r.episodeStartVCurr)] ??= []).push(r.vCurr);
}
const tailA = allArrival.filter((r) => r.effort === 'sprint' && startState(r.episodeStartVCurr) === 'running' && r.approachDist <= 3);
const sprintRunningA = allArrival.filter((r) => r.effort === 'sprint' && startState(r.episodeStartVCurr) === 'running');

const out = {
  meta: {
    date: '2026-11-07', cycle: 'cycle-l8-accel-ramp-2026-11-07', phase: 'L8 A/B (3 seed) — new metrics',
    fixture: 'MU–Arsenal 4-2-3-1, 5400s, seeds 42/1/2', ticksPerSecond: 30,
    simMd5: { sim: 'd91d11b6b410e4e96d8c7f3628b3dd67', pass: 'cdc8186cb1447c8ecf10c2709905f153' },
    method: 'speed from per-tick DISPLACEMENT (same as baseline v2); snap tick = disp > 0.35 m/tick excluded from decel stats; G-L8-4b read from sim.arrivalRecords (hook §4.2, vCurr after ramp before displacement)',
  },
  perSeed,
  aggregate: {
    snapTicksPerMatch: +(totalSnapTicks / 3).toFixed(1),
    dec45to25_s: summ(A.dec45),
    dec7to25_s: summ(A.dec7to25),
    arrival4b: {
      n: allArrival.length,
      vCurr_m_s: summ(allArrival.map((r) => r.vCurr)),
      byEffort: Object.fromEntries(Object.entries(byEffortA).map(([k, v]) => [k, summ(v)])),
      byApproachBucket: Object.fromEntries(Object.entries(byBucketA).map(([k, v]) => [k, summ(v)])),
      byStartState: Object.fromEntries(Object.entries(byStartA).map(([k, v]) => [k, summ(v)])),
      nTailSprintRunningLe3m: tailA.length,
      nSprintRunning: sprintRunningA.length,
      tailRatioVsTotal: +(tailA.length / Math.max(allArrival.length, 1)).toFixed(3),
      tailRatioVsSprintRunning: +(tailA.length / Math.max(sprintRunningA.length, 1)).toFixed(3),
    },
  },
};
console.log(JSON.stringify(out.aggregate, null, 2));
fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
