// DIAG G-L8-4 (scratch, read-only vs real v10 engine): sample decel 4.5 -> 2.5
// episodes and decompose them by EFFORT at arm / at fire.
// Question: is the 2.17 s p50 a ramp (TAU_DEC) effect or a decision-layer
// effect (player keeps jogging at 3-4.5 m/s until effort switches to walk)?
// Pure-ramp prediction (draft §9.1): from 4.5 toward walk vWant ~2.0 with
// TAU_DEC = 0.25 s: t = -0.25*ln((2.5-2.0)/(4.5-2.0)) = 0.41 s.
// If episodes with armEffort jog/sprint last >> 0.41 s AND end only after
// effort switches to walk, the metric measures decision-layer cruising,
// not the ramp.
// Method mirrors measure-l8-ab.ts (displacement speed, snap > 0.35 m
// clears the arm), plus per-tick effort tracking (p.effort after step()).
import { Sim } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';
import fs from 'node:fs';

const OUT = '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l8-accel-ramp-2026-11-07/scratch-diag-v10/diag-dec45-v10.json';
const fixture = loadFixture('/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json');
const TPS = 30;
const TOTAL = 5400 * TPS;
const SNAP_M = 0.35;

function pct(s: number[], q: number): number {
  if (!s.length) return NaN;
  const a = [...s].sort((x, y) => x - y);
  return a[Math.min(a.length - 1, Math.floor(q * a.length))];
}
function summ(xs: number[]): any {
  if (!xs.length) return { n: 0 };
  const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
  return { n: xs.length, mean: +mean.toFixed(3), p50: +pct(xs, 0.5).toFixed(3), p90: +pct(xs, 0.9).toFixed(3), p99: +pct(xs, 0.99).toFixed(3), max: +Math.max(...xs).toFixed(3) };
}

type Ep = {
  dur: number; armEffort: string; fireEffort: string; changed: boolean;
  armToWalk: number | null; walkToFire: number | null;
  meanSpeed: number; fracCruise35_45: number; armSpeed: number;
};

const allEp: Ep[] = [];
const perSeed: any[] = [];

for (const seed of [42, 1, 2]) {
  const sim: any = new Sim(fixture.home, fixture.away, { seed, matchDurationSeconds: 5400, ticksPerSecond: TPS, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });
  sim.kickoff(0, 'home');
  sim.refreshTeamRoles(0);
  const st = sim.players.map((p: any) => ({
    prevX: p.x, prevY: p.y, prevSpeed: 0,
    arm: -1, armEffort: '', armSpeed: 0, firstWalk: -1, speeds: [] as number[],
  }));
  const eps: Ep[] = [];
  for (let tick = 1; tick <= TOTAL; tick++) {
    if (tick === 81000) for (const p of sim.players) p.energy = Math.min(100, p.energy + 12);
    sim.step(tick);
    for (let i = 0; i < sim.players.length; i++) {
      const p = sim.players[i]; const s = st[i];
      const dx = p.x - s.prevX, dy = p.y - s.prevY;
      const disp = Math.hypot(dx, dy);
      const speed = disp * TPS;
      if (disp > SNAP_M) {
        s.arm = -1; s.firstWalk = -1; s.speeds = [];
        s.prevX = p.x; s.prevY = p.y; s.prevSpeed = 0;
        continue;
      }
      if (speed >= 4.5) {
        if (s.arm < 0) { s.armEffort = p.effort; s.armSpeed = speed; s.firstWalk = -1; s.speeds = []; }
        s.arm = tick; // LAST tick >= 4.5
        s.speeds = []; // reset cruise window at each re-arm
        if (p.effort === 'walk' && s.firstWalk < 0) s.firstWalk = tick;
      } else {
        if (s.arm >= 0) {
          s.speeds.push(speed);
          if (p.effort === 'walk' && s.firstWalk < 0) s.firstWalk = tick;
          if (speed <= 2.5) {
            const dur = (tick - s.arm) / TPS;
            const cruise = s.speeds.filter((v) => v > 3.5 && v < 4.5).length;
            eps.push({
              dur, armEffort: s.armEffort, fireEffort: p.effort,
              changed: p.effort !== s.armEffort,
              armToWalk: s.firstWalk >= 0 ? (s.firstWalk - s.arm) / TPS : null,
              walkToFire: s.firstWalk >= 0 ? (tick - s.firstWalk) / TPS : null,
              meanSpeed: +(s.speeds.reduce((a, b) => a + b, 0) / Math.max(s.speeds.length, 1)).toFixed(3),
              fracCruise35_45: +(cruise / Math.max(s.speeds.length, 1)).toFixed(3),
              armSpeed: +s.armSpeed.toFixed(2),
            });
            s.arm = -1; s.firstWalk = -1; s.speeds = [];
          }
        }
      }
      s.prevX = p.x; s.prevY = p.y; s.prevSpeed = speed;
    }
  }
  allEp.push(...eps);
  const byArm: Record<string, number[]> = {};
  for (const e of eps) (byArm[e.armEffort] ??= []).push(e.dur);
  const jogSprint = eps.filter((e) => e.armEffort !== 'walk');
  const withWalk = jogSprint.filter((e) => e.armToWalk !== null);
  perSeed.push({
    seed, n: eps.length, dur: summ(eps.map((e) => e.dur)),
    byArmEffort: Object.fromEntries(Object.entries(byArm).map(([k, v]) => [k, { ...summ(v), share: +(v.length / eps.length).toFixed(3) }])),
    fracChanged: +(eps.filter((e) => e.changed).length / Math.max(eps.length, 1)).toFixed(3),
    armJogSprint: {
      n: jogSprint.length,
      fracReachedWalkBeforeFire: +(withWalk.length / Math.max(jogSprint.length, 1)).toFixed(3),
      armToWalk_s: summ(withWalk.map((e) => e.armToWalk as number)),
      walkToFire_s: summ(withWalk.map((e) => e.walkToFire as number)),
      dur: summ(jogSprint.map((e) => e.dur)),
      meanSpeedInEp: +(jogSprint.reduce((a, e) => a + e.meanSpeed, 0) / Math.max(jogSprint.length, 1)).toFixed(3),
      fracCruise35_45_mean: +(jogSprint.reduce((a, e) => a + e.fracCruise35_45, 0) / Math.max(jogSprint.length, 1)).toFixed(3),
    },
  });
  console.log(`seed ${seed} done: n=${eps.length} p50=${summ(eps.map((e) => e.dur)).p50}`);
}

const byArmA: Record<string, number[]> = {};
for (const e of allEp) (byArmA[e.armEffort] ??= []).push(e.dur);
const js = allEp.filter((e) => e.armEffort !== 'walk');
const ww = js.filter((e) => e.armToWalk !== null);
const out = {
  meta: { engine: 'v10 real (read-only)', seeds: [42, 1, 2], pureRampPrediction_s: 0.41, note: 'arm = LAST tick speed >= 4.5 (draft §9.1); fire = first tick <= 2.5' },
  perSeed,
  aggregate: {
    n: allEp.length, dur: summ(allEp.map((e) => e.dur)),
    byArmEffort: Object.fromEntries(Object.entries(byArmA).map(([k, v]) => [k, { ...summ(v), share: +(v.length / allEp.length).toFixed(3) }])),
    fracChanged: +(allEp.filter((e) => e.changed).length / Math.max(allEp.length, 1)).toFixed(3),
    armJogSprint: {
      n: js.length,
      fracReachedWalkBeforeFire: +(ww.length / Math.max(js.length, 1)).toFixed(3),
      armToWalk_s: summ(ww.map((e) => e.armToWalk as number)),
      walkToFire_s: summ(ww.map((e) => e.walkToFire as number)),
      dur: summ(js.map((e) => e.dur)),
      meanSpeedInEp: +(js.reduce((a, e) => a + e.meanSpeed, 0) / Math.max(js.length, 1)).toFixed(3),
      fracCruise35_45_mean: +(js.reduce((a, e) => a + e.fracCruise35_45, 0) / Math.max(js.length, 1)).toFixed(3),
    },
    armWalk: { n: allEp.filter((e) => e.armEffort === 'walk').length, dur: summ(allEp.filter((e) => e.armEffort === 'walk').map((e) => e.dur)) },
  },
};
console.log(JSON.stringify(out.aggregate, null, 2));
fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
