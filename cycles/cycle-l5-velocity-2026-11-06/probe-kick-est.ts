// DIAG-L5 probe: is the TARGET_RE kickTick estimate biased under L5?
// For seed 42 (L5 scratch build), join each successful pass event with its
// diagFlight (exact kickTick) and compare the TARGET_RE recvDisp (estimated
// kick) against the exact-tick recvDisp. Also reports the estimate error.
import { Sim as SimL5 } from './scratch-l5d/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';

const f = loadFixture('/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json');
const TARGET_RE = /to (.+?)(?: p=| intercepted by| receiver didn't reach| first touch lost| ball out of play|$)/;
function dist(a: { x: number; y: number }, b: { x: number; y: number }) { return Math.hypot(a.x - b.x, a.y - b.y); }

const sim = new SimL5(f.home, f.away, { seed: 42, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });
const r = sim.run();
const diag = (r as any).diag;
const snaps = [...r.snapshots].sort((a, b) => a.tick - b.tick);
const snapAt = (t: number) => {
  let s: any = null;
  for (const x of snaps) { if (x.tick <= t) s = x; else break; }
  return s;
};
const flightByKey = new Map<string, any>();
for (const fl of diag.flights) {
  if (fl.outcome === 'SUCCESS') flightByKey.set(`${fl.receiver}|${fl.resolveTick}`, fl);
}
let n = 0, errSum = 0, estStatic = 0, exactStatic = 0;
let dispEstSum = 0, dispExactSum = 0;
const errBuckets: Record<string, number> = {};
for (const e of r.events) {
  if (e.type !== 'pass') continue;
  const m = (e.detail || '').match(TARGET_RE);
  const target = m ? m[1] : null;
  const d = e.distance ?? null;
  if (!target || d === null) continue;
  const fl = flightByKey.get(`${target}|${e.tick}`);
  if (!fl) continue;
  const estKick = e.tick - (d / 20) * 30;
  const err = estKick - fl.kickTick; // >0: estimate lands AFTER the true kick
  errSum += err;
  const b = err < -30 ? '<-30' : err < -10 ? '-30..-10' : err <= 10 ? '-10..10' : err <= 30 ? '10..30' : '>30';
  errBuckets[b] = (errBuckets[b] || 0) + 1;
  const skE = snapAt(estKick), skT = snapAt(fl.kickTick), sr = snapAt(e.tick);
  if (!skE || !skT || !sr) continue;
  const rkE = skE.players.find((p: any) => p.name === target);
  const rkT = skT.players.find((p: any) => p.name === target);
  const rr = sr.players.find((p: any) => p.name === target);
  if (!rkE || !rkT || !rr) continue;
  const dEst = dist(rkE, rr), dExact = dist(rkT, rr);
  dispEstSum += dEst; dispExactSum += dExact;
  if (dEst < 1) estStatic++;
  if (dExact < 1) exactStatic++;
  n++;
}
console.log(`joined n=${n}`);
console.log(`mean estKick - trueKick = ${(errSum / n).toFixed(1)} ticks (${(errSum / n / 30).toFixed(2)}s); negative = estimate lands BEFORE the true kick (window includes pre-kick movement)`);
console.log(`error buckets (ticks): ${JSON.stringify(errBuckets)}`);
console.log(`mean recvDisp TARGET_RE(est kick) = ${(dispEstSum / n).toFixed(2)}m, static(<1m) = ${estStatic}/${n} (${(100 * estStatic / n).toFixed(1)}%)`);
console.log(`mean recvDisp exact-tick = ${(dispExactSum / n).toFixed(2)}m, static(<1m) = ${exactStatic}/${n} (${(100 * exactStatic / n).toFixed(1)}%)`);
