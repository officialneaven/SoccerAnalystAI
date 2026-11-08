// DIAG G-L8-4b, per-player (scratch, engine-diag copy of v10 + debug-only
// record fields pace/acc/distAtRecord/energy — behaviour unchanged).
// Same per-record residual as diag-4b-residual-v10.ts, but the 1-D model now
// uses THIS player's own caps: baseSpeed from pace x energyFactor at record
// time (fatigueFactor = 0.55 + 0.45*energy/100), vWant per effort,
// vTop = baseSpeed*1.8*30, TAU_ACC = 2.2 - 0.06*acc.
// Decomposition: residual(table constants) vs residual(per-player) — the
// difference is the fixture/energy miscalibration of the draft table; the
// REMAINDER is curved-path / effort-switch / displacement-cap effects.
import { Sim } from '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l8-accel-ramp-2026-11-07/scratch-diag-v10/engine-diag/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l8-accel-ramp-2026-11-07/scratch-diag-v10/engine-diag/src/fixtures.ts';
import fs from 'node:fs';

const OUT = '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l8-accel-ramp-2026-11-07/scratch-diag-v10/diag-4b-perplayer-v10.json';
const fixture = loadFixture('/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l8-accel-ramp-2026-11-07/scratch-diag-v10/engine-diag/fixtures-mu-vs-arsenal.json');

const TAU_DEC = 0.25, ABRAKE = 4.0, DT = 1 / 30;
const VWANT_TAB: Record<string, number> = { walk: 2.0, jog: 4.5, sprint: 8.07 };

function simulate(approach: number, effort: string, v0: number, vWant: number, vTop: number, tauAcc: number): number | null {
  let vCurr = v0;
  let dist = approach;
  let prevDist = dist;
  for (let i = 0; i < 20000; i++) {
    const distStart = dist;
    const vAllow = distStart > 0 ? Math.sqrt(2 * ABRAKE * distStart) : 0;
    const vWantEff = Math.min(vWant, vAllow);
    if (vWantEff > vCurr) {
      vCurr += (vTop - vCurr) * (1 - Math.exp(-DT / tauAcc));
      if (effort === 'sprint' && Math.abs(vCurr - vTop) < 0.05 * vTop) vCurr = vTop;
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
  return { n: s.length, mean: +mean.toFixed(3), median: +s[Math.floor(s.length / 2)].toFixed(3) };
}

type Row = { vCurr: number; effort: string; approachDist: number; episodeKind: string; episodeStartVCurr: number; pace: number; acc: number; distAtRecord: number; energy: number };
const rows: Row[] = [];
for (const seed of [42, 1, 2]) {
  const sim: any = new Sim(fixture.home, fixture.away, { seed, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });
  sim.run();
  const recs = sim.arrivalRecords as Row[];
  console.log(`seed ${seed}: arrivalRecords n=${recs.length} (diag copy)`);
  rows.push(...recs);
}

const res: Array<Row & { predTab: number; predPP: number; residTab: number; residPP: number; ef: number }> = [];
let noPred = 0;
for (const r of rows) {
  const ef = 0.55 + 0.45 * (r.energy / 100);
  const bs = (0.073 + (r.pace / 20) * 0.102) * ef;
  const mult = r.effort === 'walk' ? 0.45 : r.effort === 'jog' ? 1 : 1.8;
  const vWantPP = bs * mult * 30;
  const vTopPP = bs * 1.8 * 30;
  const tauAccPP = 2.2 - 0.06 * r.acc;
  const pTab = simulate(r.approachDist, r.effort, r.episodeStartVCurr, VWANT_TAB[r.effort], 8.07, 1.35);
  const pPP = simulate(r.approachDist, r.effort, r.episodeStartVCurr, vWantPP, vTopPP, tauAccPP);
  if (pTab === null || pPP === null) { noPred++; continue; }
  res.push({ ...r, predTab: +pTab.toFixed(3), predPP: +pPP.toFixed(3), residTab: +(r.vCurr - pTab).toFixed(3), residPP: +(r.vCurr - pPP).toFixed(3), ef: +ef.toFixed(3) });
}

function agg(keyFn: (r: (typeof res)[number]) => string): any {
  const m = new Map<string, { rt: number[]; rp: number[]; ef: number[] }>();
  for (const r of res) {
    const k = keyFn(r);
    if (!m.has(k)) m.set(k, { rt: [], rp: [], ef: [] });
    const e = m.get(k)!;
    e.rt.push(r.residTab); e.rp.push(r.residPP); e.ef.push(r.ef);
  }
  return Object.fromEntries([...m.entries()].map(([k, e]) => [k, {
    n: e.rt.length,
    residTabMean: +summ(e.rt).mean.toFixed(3), residTabMedian: +summ(e.rt).median.toFixed(3),
    residPPMean: +summ(e.rp).mean.toFixed(3), residPPMedian: +summ(e.rp).median.toFixed(3),
    energyFactorMean: +(e.ef.reduce((a, b) => a + b, 0) / e.ef.length).toFixed(3),
  }]));
}

const out = {
  meta: { engine: 'v10 + debug-only record fields (pace/acc/distAtRecord/energy); behaviour unchanged', seeds: [42, 1, 2], note: 'residTab uses draft-table constants (walk 2.0/jog 4.5/sprint 8.07, vTop 8.07, tau 1.35); residPP uses per-player caps incl. energyFactor at record time' },
  totals: { records: rows.length, withPrediction: res.length, noPrediction: noPred },
  overall: { residTab: summ(res.map((r) => r.residTab)), residPP: summ(res.map((r) => r.residPP)), energyFactorMean: +(res.reduce((a, r) => a + r.ef, 0) / res.length).toFixed(3), distAtRecord: summ(res.map((r) => r.distAtRecord)) },
  byEpisodeKind: agg((r) => r.episodeKind),
  byEffort: agg((r) => r.effort),
  byCellEffortBucketStart: agg((r) => `${r.effort} | ${bucket(r.approachDist)} | ${startState(r.episodeStartVCurr)}`),
  byKindEffort: agg((r) => `${r.episodeKind} | ${r.effort}`),
};
console.log(JSON.stringify({ totals: out.totals, overall: out.overall, byEpisodeKind: out.byEpisodeKind, byEffort: out.byEffort }, null, 2));
fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
