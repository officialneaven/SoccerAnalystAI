// DIAG G-L8-4b (scratch, read-only vs real v10 engine): per-record residual of
// measured arrival speed @1 m vs the 1-D model of sim-g-l8-4b-v4.py.
// Question: is the systematic -0.1..-0.3 m/s vs the draft table a MIX effect
// (short approaches inside a bucket, moving targets, effort switches) or a
// SYSTEMATIC bind (vAllow / curved path / per-player caps stronger than 1-D)?
// Method: run Sim.run() 3 seeds, take sim.arrivalRecords as-is, and for each
// record compute the 1-D prediction simulate(approachDist, effort,
// episodeStartVCurr) with the draft-table constants (VTOP 8.07, TAU_ACC 1.35,
// TAU_DEC 0.25, ABRAKE 4.0, VWANT walk 2.0 / jog 4.5 / sprint 8.07).
// Residual = measured - predicted. Aggregated by the same cells as the
// IMPLEMENT-L8-v10 §7.1 joint table (effort x bucket x startState) and by
// episodeKind. Caveats: per-player pace/acc vary around the table constants
// (vTop 7.25-8.9, tau_acc 1.18-1.54) so a single record carries ~+/-0.1 noise;
// a SYSTEMATIC shift shows as a same-sign residual mean across cells/kinds.
// Records with approachDist < 1.0 get no 1-D prediction (hook can only fire
// there after moving away and back inside one episode) — counted separately.
import { Sim } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';
import fs from 'node:fs';

const OUT = '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l8-accel-ramp-2026-11-07/scratch-diag-v10/diag-4b-residual-v10.json';
const fixture = loadFixture('/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json');

const VTOP = 8.07, TAU_ACC = 1.35, TAU_DEC = 0.25, ABRAKE = 4.0, DT = 1 / 30;
const VWANT: Record<string, number> = { walk: 2.0, jog: 4.5, sprint: 8.07 };

// Port of sim-g-l8-4b-v4.py simulate(), doc A. Returns recorded vCurr or null.
function simulate(approach: number, effort: string, v0: number): number | null {
  const vWant = VWANT[effort];
  let vCurr = v0;
  let dist = approach;
  let prevDist = dist;
  for (let i = 0; i < 20000; i++) {
    const distStart = dist;
    const vAllow = distStart > 0 ? Math.sqrt(2 * ABRAKE * distStart) : 0;
    const vWantEff = Math.min(vWant, vAllow);
    if (vWantEff > vCurr) {
      vCurr += (VTOP - vCurr) * (1 - Math.exp(-DT / TAU_ACC));
      if (effort === 'sprint' && Math.abs(vCurr - VTOP) < 0.05 * VTOP) vCurr = VTOP;
      vCurr = Math.min(vCurr, vWantEff);
    } else if (vWantEff < vCurr) {
      vCurr += (vWantEff - vCurr) * (1 - Math.exp(-DT / TAU_DEC));
    }
    if (prevDist >= 1.0 && distStart < 1.0) return vCurr;
    const disp = Math.min(vCurr * DT, distStart);
    dist = distStart - disp;
    if (disp > 0) vCurr = disp / DT;
    prevDist = distStart;
    if (dist <= 1e-12) return null;
  }
  return null;
}

function bucket(d: number): string {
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
function summ(xs: number[]): any {
  if (!xs.length) return { n: 0 };
  const s = [...xs].sort((a, b) => a - b);
  const mean = s.reduce((a, b) => a + b, 0) / s.length;
  return { n: s.length, mean: +mean.toFixed(3), median: +s[Math.floor(s.length / 2)].toFixed(3), p10: +s[Math.floor(0.1 * s.length)].toFixed(3), p90: +s[Math.floor(0.9 * s.length)].toFixed(3) };
}

type Row = { vCurr: number; effort: string; approachDist: number; episodeKind: string; episodeStartVCurr: number };
const rows: Row[] = [];
for (const seed of [42, 1, 2]) {
  const sim: any = new Sim(fixture.home, fixture.away, { seed, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });
  sim.run();
  const recs = sim.arrivalRecords as Row[];
  console.log(`seed ${seed}: arrivalRecords n=${recs.length}`);
  rows.push(...recs);
}

// Reference 1-D table values (draft §9.1/§9.3, from sim-g-l8-4b-v4.py at grid 2/3/5/10/20 m):
// standing: jog 2m 2.87, 3m 3.23, 5m 3.56, 10m 3.61, 20m 3.57; sprint 2m ~2.9?, 3m ~3.2?, 5m 3.56, 10m 3.86, 20m 4.00; walk 2.00.
// running: jog 5-20m 3.59-3.64; sprint 5-20m 3.88-4.10. (Used only as narrative reference; residuals below use per-record simulation.)
const res: Array<Row & { pred: number; resid: number }> = [];
let noPred = 0;
for (const r of rows) {
  const pred = simulate(r.approachDist, r.effort, r.episodeStartVCurr);
  if (pred === null) { noPred++; continue; }
  res.push({ ...r, pred: +pred.toFixed(3), resid: +(r.vCurr - pred).toFixed(3) });
}

function agg(keyFn: (r: (typeof res)[number]) => string): any {
  const m = new Map<string, { resid: number[]; meas: number[]; pred: number[]; appr: number[] }>();
  for (const r of res) {
    const k = keyFn(r);
    if (!m.has(k)) m.set(k, { resid: [], meas: [], pred: [], appr: [] });
    const e = m.get(k)!;
    e.resid.push(r.resid); e.meas.push(r.vCurr); e.pred.push(r.pred); e.appr.push(r.approachDist);
  }
  return Object.fromEntries([...m.entries()].map(([k, e]) => [k, {
    n: e.resid.length,
    residMean: +(e.resid.reduce((a, b) => a + b, 0) / e.resid.length).toFixed(3),
    residMedian: +[...e.resid].sort((a, b) => a - b)[Math.floor(e.resid.length / 2)].toFixed(3),
    measMedian: +[...e.meas].sort((a, b) => a - b)[Math.floor(e.meas.length / 2)].toFixed(3),
    predMedian: +[...e.pred].sort((a, b) => a - b)[Math.floor(e.pred.length / 2)].toFixed(3),
    approachMean: +(e.appr.reduce((a, b) => a + b, 0) / e.appr.length).toFixed(2),
    fracResidNeg: +(e.resid.filter((x) => x < -0.05).length / e.resid.length).toFixed(3),
  }]));
}

const out = {
  meta: { engine: 'v10 real (read-only)', seeds: [42, 1, 2], model: 'sim-g-l8-4b-v4.py doc A, table constants (VTOP 8.07, TAU_ACC 1.35, TAU_DEC 0.25, ABRAKE 4.0)', note: 'residual = measured - 1D prediction; per-player pace/acc variation adds ~+/-0.1 noise per record' },
  totals: { records: rows.length, withPrediction: res.length, noPredictionApproachLt1: noPred },
  overall: { resid: summ(res.map((r) => r.resid)), measMedian: summ(res.map((r) => r.vCurr)).median, predMedian: summ(res.map((r) => r.pred)).median },
  byCellEffortBucketStart: agg((r) => `${r.effort} | ${bucket(r.approachDist)} | ${startState(r.episodeStartVCurr)}`),
  byEpisodeKind: agg((r) => r.episodeKind),
  byEffort: agg((r) => r.effort),
  byBucket: agg((r) => bucket(r.approachDist)),
  byStart: agg((r) => startState(r.episodeStartVCurr)),
  byKindEffort: agg((r) => `${r.episodeKind} | ${r.effort}`),
};
console.log(JSON.stringify({ totals: out.totals, overall: out.overall, byEpisodeKind: out.byEpisodeKind, byEffort: out.byEffort }, null, 2));
fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
