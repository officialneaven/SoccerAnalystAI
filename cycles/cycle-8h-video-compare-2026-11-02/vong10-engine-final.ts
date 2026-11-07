// Vong 10: do engine SAU cai thien (trang thai vong-08) tren 10 seeds,
// cung thuoc do vong-01 + headline tran dau. Khong sua engine.
import { Sim } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';
import fs from 'node:fs';

const FIX = '/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json';
const f = loadFixture(FIX);
const TARGET_RE = /to (.+?)(?: p=| intercepted by| receiver didn't reach| first touch lost| ball out of play|$)/;
function dist(a: { x: number; y: number }, b: { x: number; y: number }) { return Math.hypot(a.x - b.x, a.y - b.y); }
function band(v: number) { return v < 0.5 ? 'stand' : v < 2 ? 'low' : v < 5 ? 'mid' : 'high'; }
function stats(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b);
  const mean = s.length ? s.reduce((a, b) => a + b, 0) / s.length : 0;
  return { n: s.length, mean: +mean.toFixed(2), median: s.length ? s[Math.floor(s.length / 2)] : 0 };
}

const passes: any[] = [];
const moveBand: Record<string, number> = { stand: 0, low: 0, mid: 0, high: 0 };
let moveSamples = 0;
const phaseCount: Record<string, number> = {};
const perSeed: any[] = [];

for (const seed of [42, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
  const r = new Sim(f.home, f.away, { seed, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' }).run();
  const snaps = [...r.snapshots].sort((a, b) => a.tick - b.tick);
  const cnt: Record<string, number> = {};
  for (const e of r.events) cnt[e.type] = (cnt[e.type] || 0) + 1;
  const goals = cnt['goal'] || 0, saves = cnt['save'] || 0;
  perSeed.push({ seed, goals, shots: cnt['shot'] || 0, passes: cnt['pass'] || 0, passFail: cnt['pass_failed'] || 0, fouls: cnt['foul'] || 0, yellows: cnt['yellow_card'] || 0, reds: cnt['red_card'] || 0, offsides: cnt['offside'] || 0, corners: cnt['corner'] || 0, pens: cnt['penalty'] || 0, saves, lockedSaveRate: saves + goals ? +(saves / (saves + goals)).toFixed(3) : null, passPct: cnt['pass'] + cnt['pass_failed'] ? +((cnt['pass'] || 0) / ((cnt['pass'] || 0) + (cnt['pass_failed'] || 0))).toFixed(3) : null });
  for (let i = 1; i < snaps.length; i++) {
    const a = snaps[i - 1], b = snaps[i];
    if (b.tick - a.tick !== 30) continue;
    const mb = new Map(b.players.map((p: any) => [p.name, p]));
    for (const pa of a.players) { const pb = mb.get(pa.name); if (pb) { moveBand[band(dist(pa, pb) / 1)]++; moveSamples++; } }
  }
  for (const s of snaps) if (s.phase) phaseCount[s.phase] = (phaseCount[s.phase] || 0) + 1;
  for (const e of r.events) {
    if (e.type !== 'pass') continue;
    const m = (e.detail || '').match(TARGET_RE);
    const target = m ? m[1] : null;
    const d = e.distance ?? null;
    if (!target || d === null) continue;
    const kickTick = e.tick - (d / 20) * 30;
    let sk: any = null, sr: any = null;
    for (const s of snaps) { if (s.tick <= kickTick) sk = s; if (s.tick <= e.tick) sr = s; }
    if (!sk || !sr) continue;
    const recvK = sk.players.find((p: any) => p.name === target);
    const recvR = sr.players.find((p: any) => p.name === target);
    if (!recvK || !recvR) continue;
    const flight = Math.max((sr.tick - sk.tick) / 30, 0.1);
    const opps = sr.players.filter((p: any) => p.side !== recvR.side);
    passes.push({ recvDisp: +dist(recvK, recvR).toFixed(1), nearOpp: +Math.min(...opps.map((p: any) => dist(recvR, p))).toFixed(1) });
  }
}

const tot = (k: string) => perSeed.reduce((a, s) => a + s[k], 0);
const out = {
  perSeed,
  totals: { goals: tot('goals'), shots: tot('shots'), passes: tot('passes'), passFail: tot('passFail'), fouls: tot('fouls'), yellows: tot('yellows'), reds: tot('reds'), offsides: tot('offsides'), corners: tot('corners'), pens: tot('pens'), saves: tot('saves') },
  perMatch: { goals: tot('goals') / 10, shots: tot('shots') / 10, passPct: +((tot('passes')) / (tot('passes') + tot('passFail'))).toFixed(3), fouls: tot('fouls') / 10, yellows: tot('yellows') / 10, reds: tot('reds') / 10, offsides: tot('offsides') / 10, corners: tot('corners') / 10, pens: tot('pens') / 10, lockedSaveRate: +((tot('saves')) / (tot('saves') + tot('goals'))).toFixed(3) },
  recvDisp: stats(passes.map((p) => p.recvDisp)),
  nearOpp: stats(passes.map((p) => p.nearOpp)),
  fracRecvStatic: +(passes.filter((p) => p.recvDisp < 1).length / passes.length).toFixed(3),
  fracRecvTight: +(passes.filter((p) => p.nearOpp < 3).length / passes.length).toFixed(3),
  moveBandPct: Object.fromEntries(Object.entries(moveBand).map(([k, v]) => [k, +(v / moveSamples).toFixed(3)])),
  moveSamples, phaseCount,
};
console.log(JSON.stringify(out, null, 2));
fs.writeFileSync('/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-8h-video-compare-2026-11-02/vong10-engine.json', JSON.stringify(out, null, 2));
