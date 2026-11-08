// L8 baseline v2b — BỔ SUNG cho v2 (cùng phương pháp displacement +
// snap-exclusion, seeds 42/1/2, 5400 s, half-time rest như run()).
// V2 đo decel tới < 0.5 (full stop) — số này lẫn "đuôi đi bộ" (jog ->
// walk 2 m/s rồi mới dừng) nên cần thêm:
//   - decel-to-walk: thời gian từ tick cuối >= 4.5 (>= 7.0) tới tick
//     đầu < 2.0 m/s (phanh về tốc độ đi bộ) — so trực tiếp với GSR.
//   - accel: tỉ lệ episode t_to_jog <= 0.1 s / <= 0.5 s / <= 1 s
//     (chữ ký "đạt tốc độ ngay") + t_to_sprint tương tự.
//   - turn theo band tốc độ (2-4.5 / 4.5-7 / > 7 m/s): p50/p90/p99 +
//     tỉ lệ > 90 deg/s — xem xoay tức thì có phải chỉ ở tốc độ thấp.
//   - snap: số snap / cầu thủ / trận theo vị trí (GK/DF/MF/FW) +
//     tương quan với wallBackstop/retreatBackstop counters.
//   - speed histogram KHÔNG snap theo effort (bin 0.5 m/s) — thang
//     tốc độ thật của engine sau khi loại snap.
// Chạy: node measure-l8-baseline-v2b.ts
// Output: measure-l8-ab-v2b.json
import { Sim } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';
import fs from 'node:fs';

const OUT = '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l8-accel-ramp-2026-11-07/measure-l8-ab-v2b.json';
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
function wrapDeg(d: number): number { while (d > 180) d -= 360; while (d < -180) d += 360; return d; }

const A = {
  decWalkJog: [] as number[], decWalkSprint: [] as number[],
  tjog: [] as number[], tsprint: [] as number[],
  turnLow: [] as number[], turnMid: [] as number[], turnHigh: [] as number[],
  snapByPos: {} as Record<string, number[]>,
  speedHist: {} as Record<string, number[]>,
};
let snapTicks = 0, totalTicks = 0, headSnaps = 0;
const perSeed: any[] = [];

for (const seed of [42, 1, 2]) {
  const sim: any = new Sim(fixture.home, fixture.away, { seed, matchDurationSeconds: 5400, ticksPerSecond: TPS, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });
  sim.kickoff(0, 'home');
  sim.refreshTeamRoles(0);
  const st = sim.players.map((p: any) => ({
    name: p.input.name, pos: p.input.position, side: p.side,
    prevX: p.x, prevY: p.y, prevSpeed: 0, prevHeading: 0, hasHeading: false, prevHeadingCurr: null,
    accOpen: false, accStart: 0, accTjog: -1, accTsprint: -1, accPeak: 0,
    decWJ: -1, decWS: -1, snaps: 0,
  }));
  const S = { decWalkJog: [] as number[], decWalkSprint: [] as number[], tjog: [] as number[], tsprint: [] as number[], turnLow: [] as number[], turnMid: [] as number[], turnHigh: [] as number[] };
  let seedHeadSnaps = 0;
  for (let tick = 1; tick <= TOTAL; tick++) {
    if (tick === 81000) for (const p of sim.players) p.energy = Math.min(100, p.energy + 12);
    // (v10 re-scope §4.7.6) snapshot headingCurr pre-step — see
    // measure-l8-ab-v2.ts for the full note (log has no player id).
    for (let i = 0; i < sim.players.length; i++) st[i].prevHeadingCurr = sim.players[i].headingCurr;
    sim.step(tick);
    for (let i = 0; i < sim.players.length; i++) {
      const p = sim.players[i]; const s = st[i];
      const dx = p.x - s.prevX, dy = p.y - s.prevY;
      const disp = Math.hypot(dx, dy);
      const speed = disp * TPS;
      totalTicks++;
      if (disp > SNAP_M) {
        snapTicks++; s.snaps++;
        s.accOpen = false; s.decWJ = -1; s.decWS = -1; s.hasHeading = false;
        s.prevX = p.x; s.prevY = p.y; s.prevSpeed = 0;
        continue;
      }
      // speed hist by effort (bin 0.5 m/s, 0..12)
      const hkey = p.effort;
      if (!A.speedHist[hkey]) A.speedHist[hkey] = new Array(25).fill(0);
      A.speedHist[hkey][Math.min(24, Math.floor(speed * 2))]++;
      // (v10 re-scope §4.7.6) heading-snap tick for this player:
      // exclude the turn-by-band sample (a cut, not a turn). No-op
      // snaps below the cap stay in the population (turn ~0).
      let headSnap = false;
      {
        const hc0 = s.prevHeadingCurr, hc1 = p.headingCurr;
        if (hc0 !== null && hc1 !== null) {
          let dh = hc1 - hc0;
          while (dh > Math.PI) dh -= 2 * Math.PI;
          while (dh < -Math.PI) dh += 2 * Math.PI;
          const capRad = (300 / (1 + p.vCurr / 2)) * Math.PI / 180 / TPS;
          if (Math.abs(dh) > capRad + 1e-9) headSnap = true;
        }
      }
      if (headSnap) { seedHeadSnaps++; headSnaps++; s.hasHeading = false; }
      // turn by speed band (speed now and prev, both > 2)
      if (speed > 0.5) {
        const h = Math.atan2(dy, dx) * 180 / Math.PI;
        if (!headSnap && s.hasHeading && s.prevSpeed > 2 && speed > 2) {
          const dps = Math.abs(wrapDeg(h - s.prevHeading)) * TPS;
          const band = speed < 4.5 ? 'turnLow' : speed < 7 ? 'turnMid' : 'turnHigh';
          (S as any)[band].push(dps); (A as any)[band].push(dps);
        }
        if (!headSnap) { s.prevHeading = h; s.hasHeading = true; }
      }
      // accel episode (same def as v2, record t only)
      if (speed < 0.5) {
        if (s.accOpen && s.accPeak >= 4.5) {
          if (s.accTjog >= 0) { const t = (s.accTjog - s.accStart) / TPS; S.tjog.push(t); A.tjog.push(t); }
          if (s.accTsprint >= 0) { const t = (s.accTsprint - s.accStart) / TPS; S.tsprint.push(t); A.tsprint.push(t); }
        }
        s.accOpen = false; s.accStart = tick; s.accPeak = 0; s.accTjog = -1; s.accTsprint = -1;
      } else {
        if (!s.accOpen) { s.accOpen = true; s.accPeak = speed; if (speed >= 4.5) s.accTjog = tick; if (speed >= 7.0) s.accTsprint = tick; }
        else {
          if (speed > s.accPeak) s.accPeak = speed;
          if (s.accTjog < 0 && speed >= 4.5) s.accTjog = tick;
          if (s.accTsprint < 0 && speed >= 7.0) s.accTsprint = tick;
          if (tick - s.accStart > 15 * TPS) { s.accOpen = false; s.accPeak = 0; s.accTjog = -1; s.accTsprint = -1; }
        }
      }
      // decel-to-walk: last tick >= threshold -> first tick < 2.0
      if (speed >= 4.5) s.decWJ = tick;
      if (speed >= 7.0) s.decWS = tick;
      if (speed < 2.0) {
        if (s.decWJ >= 0) { const d = (tick - s.decWJ) / TPS; S.decWalkJog.push(d); A.decWalkJog.push(d); s.decWJ = -1; }
        if (s.decWS >= 0) { const d = (tick - s.decWS) / TPS; S.decWalkSprint.push(d); A.decWalkSprint.push(d); s.decWS = -1; }
      }
      s.prevX = p.x; s.prevY = p.y; s.prevSpeed = speed;
    }
  }
  const frac = (xs: number[], t: number) => xs.length ? +(xs.filter((v) => v <= t).length / xs.length).toFixed(3) : null;
  const snapsByPos: Record<string, number> = {};
  for (const s of st) {
    const g = s.pos === 'GK' ? 'GK' : ['DC', 'DL', 'DR', 'WBL', 'WBR'].includes(s.pos) ? 'DF' : ['MC', 'DM', 'AMC'].includes(s.pos) ? 'MF' : 'FW';
    snapsByPos[g] = (snapsByPos[g] || 0) + s.snaps;
    if (!A.snapByPos[g]) A.snapByPos[g] = [];
    A.snapByPos[g].push(s.snaps);
  }
  const slog: Array<{ tick: number; kind: string }> = (sim as any).snapTicks ?? [];
  const slogPivot = slog.filter((s: any) => s.kind === "pivot").length;
  const slogRun = slog.filter((s: any) => s.kind === "run").length;
  const slogDistinct = new Set(slog.map((s: any) => s.tick)).size;
  perSeed.push({
    seed, snapTicks: st.reduce((a: number, s: any) => a + s.snaps, 0), snapsByPos,
    headSnapPlayerTicks: seedHeadSnaps,
    snapLog: {
      total: slog.length, pivot: slogPivot, run: slogRun, distinctTicks: slogDistinct,
      pivotPerPlayerTick: +(slogPivot / (22 * TOTAL)).toFixed(4),
      distinctTickShare: +(slogDistinct / TOTAL).toFixed(3),
    },
    wallBackstopCount: (sim as any).wallBackstopCount, retreatBackstopCount: (sim as any).retreatBackstopCount,
    decelToWalk_fromJog_s: summ(S.decWalkJog), decelToWalk_fromSprint_s: summ(S.decWalkSprint),
    accelFrac: { tJog_le0_1s: frac(S.tjog, 0.1), tJog_le0_5s: frac(S.tjog, 0.5), tJog_le1s: frac(S.tjog, 1), tSprint_le0_1s: frac(S.tsprint, 0.1), tSprint_le1s: frac(S.tsprint, 1) },
    turnByBand: { low2_4_5: summ(S.turnLow), mid4_5_7: summ(S.turnMid), high7plus: summ(S.turnHigh) },
  });
  console.log(`seed ${seed} v2b done: decWalkJog p50=${summ(S.decWalkJog).p50} decWalkSprint p50=${summ(S.decWalkSprint).p50} tJog<=0.1s frac=${frac(S.tjog, 0.1)}`);
}

const fracAll = (xs: number[], t: number) => xs.length ? +(xs.filter((v) => v <= t).length / xs.length).toFixed(3) : null;
const out = {
  meta: { date: '2026-11-07', cycle: 'cycle-l8-accel-ramp-2026-11-07', phase: 'GIAI ĐOẠN 1 baseline v2b (bổ sung v2)', fixture: 'MU–Arsenal 4-2-3-1, 5400s, seeds 42/1/2', ticksPerSecond: 30, method: 'same displacement + snap-exclusion as v2; decel-to-walk = last tick >= threshold to first tick < 2.0 m/s; (v10 re-scope §4.7.6) turn-by-band populations ALSO exclude per-player heading-snap ticks (|ΔheadingCurr| > turn cap); sim.snapTicks log totals reported per seed', rescopeNote: 'Un-rescoped run saved as measure-l8-ab-v2b-unrescoped.json (turn-by-band p99 low/mid/high 151.8/97.5/74.1) for before/after comparison.' },
  perSeed,
  aggregate: {
    totalPlayerTicks: totalTicks, snapTicks, snapFrac: +(snapTicks / totalTicks).toFixed(5),
    headSnapPlayerTicks: headSnaps, headSnapFrac: +(headSnaps / totalTicks).toFixed(5),
    snapLogPerMatch: {
      total: +(perSeed.reduce((a: number, s: any) => a + s.snapLog.total, 0) / perSeed.length).toFixed(1),
      pivot: +(perSeed.reduce((a: number, s: any) => a + s.snapLog.pivot, 0) / perSeed.length).toFixed(1),
      run: +(perSeed.reduce((a: number, s: any) => a + s.snapLog.run, 0) / perSeed.length).toFixed(1),
      distinctTicks: +(perSeed.reduce((a: number, s: any) => a + s.snapLog.distinctTicks, 0) / perSeed.length).toFixed(1),
    },
    decelToWalk_fromJog_s: summ(A.decWalkJog),
    decelToWalk_fromSprint_s: summ(A.decWalkSprint),
    accelFrac: { tJog_le0_1s: fracAll(A.tjog, 0.1), tJog_le0_5s: fracAll(A.tjog, 0.5), tJog_le1s: fracAll(A.tjog, 1), tSprint_le0_1s: fracAll(A.tsprint, 0.1), tSprint_le0_5s: fracAll(A.tsprint, 0.5), tSprint_le1s: fracAll(A.tsprint, 1) },
    turnByBand: { low2_4_5: summ(A.turnLow), mid4_5_7: summ(A.turnMid), high7plus: summ(A.turnHigh) },
    snapPerPlayerPerMatch_byPos: Object.fromEntries(Object.entries(A.snapByPos).map(([k, v]) => [k, summ(v)])),
    speedHistByEffort_bins0_5ms: A.speedHist,
  },
};
fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
console.log(JSON.stringify(out.aggregate, null, 2));
