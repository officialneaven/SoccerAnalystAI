// Vong 05: engine hien tai (sau vong 04, KHONG doi them neu vong 05 quyet khong sua).
// Chay 10 seeds (42,1-9), so voi vong04-engine.json; them effort tick share
// tu playerMetrics (chan doan fallback anchor-walk cua vong 05).
// Snapshot 1s/lan; kick tick suy tu event tick - dist/20*30 (luong tu hoa 1s, ghi ro).
// Snapshot 1s/lan; kick tick suy tu event tick - dist/20*30 (luong tu hoa 1s, ghi ro).
import { Sim } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';
import fs from 'node:fs';

const FIX = '/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json';
const f = loadFixture(FIX);
const TARGET_RE = /to (.+?)(?: p=| intercepted by| receiver didn't reach| first touch lost| ball out of play|$)/;

function dist(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}
function band(v: number) {
  return v < 0.5 ? 'stand' : v < 2 ? 'low' : v < 5 ? 'mid' : 'high';
}

const passes: any[] = [];
const moveBand: Record<string, number> = { stand: 0, low: 0, mid: 0, high: 0 };
let moveSamples = 0;
const phaseCount: Record<string, number> = {};
let totalPass = 0, totalPassFail = 0;
let effSprint = 0, effJog = 0, effWalk = 0;

for (const seed of [42, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
  const r = new Sim(f.home, f.away, { seed, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' }).run();
  for (const pm of (r as any).playerMetrics) { effSprint += pm.sprintTicks; effJog += pm.jogTicks; effWalk += pm.walkTicks; }
  const snaps = [...r.events.length ? r.snapshots : []].sort((a, b) => a.tick - b.tick);
  // Movement fractions: consecutive snapshots exactly 30 ticks apart.
  for (let i = 1; i < snaps.length; i++) {
    const a = snaps[i - 1], b = snaps[i];
    if (b.tick - a.tick !== 30) continue;
    const mb = new Map(b.players.map((p: any) => [p.name, p]));
    for (const pa of a.players) {
      const pb = mb.get(pa.name);
      if (!pb) continue;
      moveBand[band(dist(pa, pb) / 1)]++;
      moveSamples++;
    }
  }
  for (const s of snaps) if (s.phase) phaseCount[s.phase] = (phaseCount[s.phase] || 0) + 1;
  // Pass-receive geometry.
  for (const e of r.events) {
    if (e.type === 'pass_failed') { totalPassFail++; continue; }
    if (e.type !== 'pass') continue;
    totalPass++;
    const m = (e.detail || '').match(TARGET_RE);
    const target = m ? m[1] : null;
    const d = e.distance ?? null;
    if (!target || d === null) continue;
    const kickTick = e.tick - (d / 20) * 30;
    let sk: any = null, sr: any = null;
    for (const s of snaps) { if (s.tick <= kickTick) sk = s; if (s.tick <= e.tick) sr = s; }
    if (!sk || !sr) continue;
    const passerK = sk.players.find((p: any) => p.name === e.player);
    const recvK = sk.players.find((p: any) => p.name === target);
    const recvR = sr.players.find((p: any) => p.name === target);
    if (!passerK || !recvK || !recvR) continue;
    const flight = Math.max((sr.tick - sk.tick) / 30, 0.1);
    const opps = sr.players.filter((p: any) => p.side !== recvR.side);
    const nearOpp = Math.min(...opps.map((p: any) => dist(recvR, p)));
    passes.push({
      seed, kickDist: +dist(passerK, recvK).toFixed(1), passDist: d,
      recvDisp: +dist(recvK, recvR).toFixed(1), recvSpeed: +(dist(recvK, recvR) / flight).toFixed(2),
      nearOpp: +nearOpp.toFixed(1), flight: +flight.toFixed(1),
    });
  }
}

function stats(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b);
  const mean = s.reduce((a, b) => a + b, 0) / s.length;
  return { n: s.length, mean: +mean.toFixed(2), median: s[Math.floor(s.length / 2)], p10: s[Math.floor(s.length * 0.1)], p90: s[Math.floor(s.length * 0.9)] };
}
const out = {
  seeds: [42, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  totalPass, totalPassFail,
  passesAnalyzed: passes.length,
  kickDist: stats(passes.map((p) => p.kickDist)),
  passDist: stats(passes.map((p) => p.passDist)),
  recvDisp: stats(passes.map((p) => p.recvDisp)),
  recvSpeed: stats(passes.map((p) => p.recvSpeed)),
  nearOpp: stats(passes.map((p) => p.nearOpp)),
  fracRecvStatic: +(passes.filter((p) => p.recvDisp < 1).length / passes.length).toFixed(3),
  fracRecvTight: +(passes.filter((p) => p.nearOpp < 3).length / passes.length).toFixed(3),
  moveBandPct: Object.fromEntries(Object.entries(moveBand).map(([k, v]) => [k, +(v / moveSamples).toFixed(3)])),
  moveSamples, phaseCount,
  effortTicks: { sprint: effSprint, jog: effJog, walk: effWalk },
  effortTickShare: { sprint: +(effSprint / (effSprint + effJog + effWalk)).toFixed(3), jog: +(effJog / (effSprint + effJog + effWalk)).toFixed(3), walk: +(effWalk / (effSprint + effJog + effWalk)).toFixed(3) },
};
console.log(JSON.stringify(out, null, 2));
fs.writeFileSync('/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-8h-video-compare-2026-11-02/vong07-engine.json', JSON.stringify(out, null, 2));
