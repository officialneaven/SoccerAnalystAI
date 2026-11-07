// L5 A/B: AMEND-B (velocity consistency + line wall) on seeds 42,1,2.
// Headline + §5.3 hard gates + §7 calibration, adapted from
// vong10-engine-final.ts (stand/recv method) and measure-l4-ab.ts
// (toGK/recycle/oobLead). PRE baselines (pre-L4 engine):
//   offsides 7/4/5, throw-in 12/4/5, pass% 0.756/0.793/0.777,
//   NOT_REACHED 0/1/0, clearance 14/4/5, stand 45.0%, recvStatic 59.4%,
//   recvDisp median 0, goals 2.4/match, shots 25.6, save 68.8%.
// L4 (falsified) baselines:
//   offsides 39/41/34, throw-in 73/60/49, pass% 0.681/0.681/0.710,
//   NOT_REACHED 103/90/79, clearance 74/63/49.
// The NOT_REACHED-by-runSpeed breakdown is NOT measured here —
// it needs scratch instrumentation (see measure-l5b-breakdown.ts +
// scratch-l5b-instr/); this script reports the total only.
import { Sim } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';
import fs from 'node:fs';

const OUT = '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l5b-units-2026-11-06/measure-l5b-ab.json';
const f = loadFixture('/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json');
const gkNames = [...f.home.players, ...f.away.players].filter((p: any) => p.position === 'GK').map((p: any) => p.name);
const isToGK = (e: any) => (e.type === 'pass' || e.type === 'pass_failed') && gkNames.some((n: string) => (e.detail ?? '').includes(`to ${n}`));
const TARGET_RE = /to (.+?)(?: p=| intercepted by| receiver didn't reach| first touch lost| ball out of play|$)/;
function dist(a: { x: number; y: number }, b: { x: number; y: number }) { return Math.hypot(a.x - b.x, a.y - b.y); }
function band(v: number) { return v < 0.5 ? 'stand' : v < 2 ? 'low' : v < 5 ? 'mid' : 'high'; }
function stats(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b);
  const mean = s.length ? s.reduce((a, b) => a + b, 0) / s.length : 0;
  return { n: s.length, mean: +mean.toFixed(2), median: s.length ? s[Math.floor(s.length / 2)] : 0 };
}

const seeds = process.argv[2] ? process.argv[2].split(',').map(Number) : [42, 1, 2];
const perSeed: any[] = [];
const passes: any[] = [];
const moveBand: Record<string, number> = { stand: 0, low: 0, mid: 0, high: 0 };
let moveSamples = 0;

for (const seed of seeds) {
  const sim = new Sim(f.home, f.away, { seed, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });
  const r = sim.run();
  const cnt: Record<string, number> = {};
  for (const e of r.events) cnt[e.type] = (cnt[e.type] || 0) + 1;
  const toGK = r.events.filter(isToGK);
  const ownSucc = r.events.filter((e: any) => e.type === 'pass' && isToGK(e) && e.third === 'own').length;
  const fromFinal = toGK.filter((e: any) => e.third === 'final').length;
  const oobLead = r.events.filter((e: any) => e.type === 'pass_failed' && (e.leadX! < 0 || e.leadX! > 110 || e.leadY! < 0 || e.leadY! > 68));
  const notReached = r.events.filter((e: any) => e.type === 'pass_failed' && (e.detail ?? '').includes("receiver didn't reach landing"));
  const clearEv = r.events.filter((e: any) => e.type === 'clearance');
  const clearP12 = clearEv.filter((e: any) => (e.detail ?? '').startsWith('under pressure')).length;
  const clearCorner = clearEv.filter((e: any) => (e.detail ?? '') === 'corner cleared').length;
  const through = r.playerMetrics.reduce((a: number, p: any) => a + p.passThrough, 0);
  const energyEnd = r.playerMetrics.reduce((a: number, p: any) => a + p.energyEnd, 0) / r.playerMetrics.length;
  const sprintTicks = r.playerMetrics.reduce((a: number, p: any) => a + p.sprintTicks, 0);
  const jogTicks = r.playerMetrics.reduce((a: number, p: any) => a + p.jogTicks, 0);
  const walkTicks = r.playerMetrics.reduce((a: number, p: any) => a + p.walkTicks, 0);
  const goals = cnt['goal'] || 0, saves = cnt['save'] || 0;
  perSeed.push({
    seed,
    goals, shots: cnt['shot'] || 0, passes: cnt['pass'] || 0, passFail: cnt['pass_failed'] || 0,
    passPct: cnt['pass'] + cnt['pass_failed'] ? +((cnt['pass'] || 0) / ((cnt['pass'] || 0) + (cnt['pass_failed'] || 0))).toFixed(3) : null,
    offsides: cnt['offside'] || 0, throwIn: cnt['throw_in'] || 0, corners: cnt['corner'] || 0,
    pens: cnt['penalty'] || 0, fouls: cnt['foul'] || 0, yellows: cnt['yellow_card'] || 0, reds: cnt['red_card'] || 0,
    saves, lockedSave: saves + goals ? +(saves / (saves + goals)).toFixed(3) : null,
    toGK: toGK.length, ownSucc, fromFinal, oobLead: oobLead.length,
    notReached: notReached.length,
    clearance: clearEv.length, clearP12, clearCorner,
    through,
    reachDiscountCount: (sim as any).reachDiscountCount,
    wallTargetClampCount: (sim as any).wallTargetClampCount,
    wallBackstopCount: (sim as any).wallBackstopCount,
    energyEndMean: +energyEnd.toFixed(1),
    sprintTickShare: +((sprintTicks / Math.max(sprintTicks + jogTicks + walkTicks, 1))).toFixed(3),
  });
  // Stand / recv movement (vong10 method: 1 s snapshots, 1 s bands).
  const snaps = [...r.snapshots].sort((a, b) => a.tick - b.tick);
  for (let i = 1; i < snaps.length; i++) {
    const a = snaps[i - 1], b = snaps[i];
    if (b.tick - a.tick !== 30) continue;
    const mb = new Map(b.players.map((p: any) => [p.name, p]));
    for (const pa of a.players) { const pb = mb.get(pa.name); if (pb) { moveBand[band(dist(pa, pb) / 1)]++; moveSamples++; } }
  }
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
    const opps = sr.players.filter((p: any) => p.side !== recvR.side);
    passes.push({ seed, recvDisp: +dist(recvK, recvR).toFixed(1), nearOpp: +Math.min(...opps.map((p: any) => dist(recvR, p))).toFixed(1) });
  }
}

const tot = (k: string) => perSeed.reduce((a, s) => a + s[k], 0);
const n = perSeed.length;
const out = {
  perSeed,
  perMatch: {
    goals: tot('goals') / n, shots: tot('shots') / n,
    passPct: +((tot('passes')) / (tot('passes') + tot('passFail'))).toFixed(3),
    offsides: tot('offsides') / n, throwIn: tot('throwIn') / n,
    notReached: tot('notReached') / n, clearance: tot('clearance') / n,
    clearP12: tot('clearP12') / n, clearCorner: tot('clearCorner') / n,
    through: tot('through') / n, toGK: tot('toGK') / n, ownSucc: tot('ownSucc') / n,
    fromFinal: tot('fromFinal') / n, oobLead: tot('oobLead') / n,
    lockedSave: +((tot('saves')) / (tot('saves') + tot('goals'))).toFixed(3),
    fouls: tot('fouls') / n, yellows: tot('yellows') / n, reds: tot('reds') / n,
    corners: tot('corners') / n, pens: tot('pens') / n,
    reachDiscountCount: tot('reachDiscountCount') / n,
    wallTargetClampCount: tot('wallTargetClampCount') / n,
    wallBackstopCount: tot('wallBackstopCount') / n,
    energyEndMean: +(perSeed.reduce((a, s) => a + s.energyEndMean, 0) / n).toFixed(1),
    sprintTickShare: +(perSeed.reduce((a, s) => a + s.sprintTickShare, 0) / n).toFixed(3),
  },
  recvDisp: stats(passes.map((p) => p.recvDisp)),
  fracRecvStatic: +(passes.filter((p) => p.recvDisp < 1).length / Math.max(passes.length, 1)).toFixed(3),
  fracRecvTight: +(passes.filter((p) => p.nearOpp < 3).length / Math.max(passes.length, 1)).toFixed(3),
  moveBandPct: Object.fromEntries(Object.entries(moveBand).map(([k, v]) => [k, +(v / Math.max(moveSamples, 1)).toFixed(3)])),
  moveSamples,
};
console.log(JSON.stringify(out, null, 2));
fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
