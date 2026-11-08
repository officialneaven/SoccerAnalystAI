// L8 baseline v2 (GIAI ĐOẠN 1 — CHỈ ĐO, không sửa code engine).
// V1 (measure-l8-baseline.ts) đo từ p.vx/p.vy và bị NHIỄM SNAP:
//   peakInstant median 40-43 m/s (seed 42/1), dv max 576 m/s.
// Chẩn đoán diag-teleport.ts (seed 42): cầu thủ bị snap vài mét trong
// 1 tick ngay sau các pass — cơ chế wall/retreat backstop (AMEND-D,
// sim.ts ~1574-1582: p.x = clampedX về vạch việt vị; counter A/B:
// wallBackstop ~2500-3000/trận, retreatBackstop ~130-170/trận).
// Thêm nữa: carrier được movePlayer 2 lần/tick (loop ~1557 bỏ qua
// carrier, rồi ~1704 move carrier riêng) nên vx chỉ phản ánh lần
// move sau; và có ít nhất 1 tick quan sát được vx != displacement
// (Havertz t=11442: |v|=7.7 vs disp 14.1 m/s — nguyên nhân CHƯA rõ,
// ghi là câu hỏi mở; baseline v2 dùng displacement, không dùng vx).
// V2 đo từ DISPLACEMENT (vị trí trước/sau mỗi step):
//   - snap tick = displacement > 0.35 m/tick (cap vật lý: sprint tối
//     đa ~9.45 m/s ở pace 20 -> 0.315 m/tick; 0.35 có biên). Snap được
//     ĐẾM RIÊNG và LOẠI khỏi mọi thống kê accel/decel/turn/dv.
//   - speed = displacement * 30. Heading = hướng displacement khi
//     speed > 0.5. Mọi định nghĩa episode/turn giữ như v1.
//   - sustained 1 s: displacement mỗi 30 tick; giây nào chứa snap thì
//     loại (đếm riêng).
//   - peak: max per-tick KHÔNG snap / cầu thủ; max thô (có snap) báo
//     riêng để thấy mức nhiễm.
// Chạy: node measure-l8-baseline-v2.ts  (seeds 42/1/2, 5400 s)
// Output: measure-l8-ab-v2.json
import { Sim } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';
import fs from 'node:fs';

const OUT = '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l8-accel-ramp-2026-11-07/measure-l8-ab-v2.json';
const fixture = loadFixture('/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json');
const TPS = 30;
const TOTAL = 5400 * TPS;
const SNAP_M = 0.35; // m/tick — above the physical per-tick cap (~0.315)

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

const seeds = [42, 1, 2];
const perSeed: any[] = [];
const A = {
  tjog: [] as number[], tsprint: [] as number[], apeak: [] as number[], adur: [] as number[],
  decS: [] as number[], decJ: [] as number[], turn: [] as number[], turn05: [] as number[],
  dv: [] as number[], dvSwitch: [] as number[], sust1s: [] as number[],
  snapMag: [] as number[], peakClean: [] as number[], peakRaw: [] as number[],
};
let totalPlayerTicks = 0, snapTicks = 0, effortSwitches = 0, headSnaps = 0;
let turnN = 0, turnGt90 = 0, turnGt180 = 0, turnGt360 = 0;
let dvGt05 = 0, dvGt1 = 0, dvGt2 = 0, dvGt4 = 0;
let secWithSnap = 0, secTotal = 0;
let sprintTicksN = 0, sprintTicksD = 0;

for (const seed of seeds) {
  const sim: any = new Sim(fixture.home, fixture.away, { seed, matchDurationSeconds: 5400, ticksPerSecond: TPS, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });
  sim.kickoff(0, 'home');
  sim.refreshTeamRoles(0);
  const st = sim.players.map((p: any) => ({
    name: p.input.name, pos: p.input.position,
    prevX: p.x, prevY: p.y, prevSpeed: 0, prevHeading: 0, hasHeading: false, prevEffort: p.effort, prevHeadingCurr: null,
    accOpen: false, accStart: 0, accPeak: 0, accTjog: -1, accTsprint: -1,
    decStartSprint: -1, decStartJog: -1,
    headHist: [] as number[], speedHist15: [] as number[],
    peakClean: 0, peakRaw: 0, lastSecX: p.x, lastSecY: p.y, secSnap: false,
  }));
  const S = { tjog: [] as number[], tsprint: [] as number[], apeak: [] as number[], adur: [] as number[], decS: [] as number[], decJ: [] as number[], turn: [] as number[], turn05: [] as number[], dv: [] as number[], dvSwitch: [] as number[], snapMag: [] as number[] };
  let seedSwitches = 0, seedSnaps = 0, seedHeadSnaps = 0;
  const recordAccel = (s: any, endTick: number) => {
    if (!s.accOpen || s.accPeak < 4.5) return;
    const dur = (endTick - s.accStart) / TPS;
    S.adur.push(dur); A.adur.push(dur);
    S.apeak.push(s.accPeak); A.apeak.push(s.accPeak);
    if (s.accTjog >= 0) { const t = (s.accTjog - s.accStart) / TPS; S.tjog.push(t); A.tjog.push(t); }
    if (s.accTsprint >= 0) { const t = (s.accTsprint - s.accStart) / TPS; S.tsprint.push(t); A.tsprint.push(t); }
  };
  for (let tick = 1; tick <= TOTAL; tick++) {
    // Half-time rest — mirror Sim.run() exactly (IMPLEMENT-L5c BƯỚC 5
    // ghi chú: script stepping tay quên bước này làm hiệp 2 lệch mọi
    // seed; energy +12 ở tick 81000, cap 100).
    if (tick === 81000) for (const p of sim.players) p.energy = Math.min(100, p.energy + 12);
    // (v10 re-scope §4.7.6) snapshot headingCurr pre-step: a heading
    // snap (pivot §4.7 / run-boundary §4.8.1) is detected per player
    // as |ΔheadingCurr| beyond the turn cap — the sim.snapTicks log
    // carries (tick, kind) but no player id, so the log alone cannot
    // map a snap to its (player, tick) turn sample; log totals are
    // reported separately below for cross-check (see IMPLEMENT-L8-v10.md).
    for (let i = 0; i < sim.players.length; i++) st[i].prevHeadingCurr = sim.players[i].headingCurr;
    sim.step(tick);
    for (let i = 0; i < sim.players.length; i++) {
      const p = sim.players[i]; const s = st[i];
      const dx = p.x - s.prevX, dy = p.y - s.prevY;
      const disp = Math.hypot(dx, dy);
      const speedRaw = disp * TPS;
      const isSnap = disp > SNAP_M;
      totalPlayerTicks++;
      if (speedRaw > s.peakRaw) s.peakRaw = speedRaw;
      if (isSnap) {
        snapTicks++; seedSnaps++;
        S.snapMag.push(speedRaw); A.snapMag.push(speedRaw);
        s.secSnap = true;
        // snap breaks every episode / heading history; do NOT record
        s.accOpen = false; s.accPeak = 0; s.accTjog = -1; s.accTsprint = -1;
        s.decStartSprint = -1; s.decStartJog = -1;
        s.headHist.length = 0; s.speedHist15.length = 0; s.hasHeading = false;
        s.prevX = p.x; s.prevY = p.y; s.prevSpeed = 0; s.prevEffort = p.effort;
        continue;
      }
      const speed = speedRaw;
      const dv = speed - s.prevSpeed;
      const adv = Math.abs(dv);
      S.dv.push(adv); A.dv.push(adv);
      if (adv > 0.5) dvGt05++; if (adv > 1) dvGt1++; if (adv > 2) dvGt2++; if (adv > 4) dvGt4++;
      if (p.effort !== s.prevEffort) { seedSwitches++; effortSwitches++; S.dvSwitch.push(adv); A.dvSwitch.push(adv); }
      // (v10 re-scope §4.7.6) heading-snap tick for this player:
      // exclude the turn sample and clear the 0.5 s window history so
      // no window spans the snap (same treatment as a displacement
      // snap above). No-op snaps (|Δheading| ≈ 0, heading already
      // straight) are below the cap and stay in the population —
      // they cannot contaminate turn stats (their displacement
      // turn is ~0). Only G-L8-5/6 populations are re-scoped;
      // accel/decel/dv stats are displacement-based and untouched.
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
      if (headSnap) { seedHeadSnaps++; headSnaps++; s.headHist.length = 0; s.speedHist15.length = 0; s.hasHeading = false; }
      if (speed > 0.5) {
        const h = Math.atan2(dy, dx) * 180 / Math.PI;
        if (!headSnap && s.hasHeading && s.prevSpeed > 2 && speed > 2) {
          const d = Math.abs(wrapDeg(h - s.prevHeading));
          const dps = d * TPS;
          S.turn.push(dps); A.turn.push(dps); turnN++;
          if (dps > 90) turnGt90++; if (dps > 180) turnGt180++; if (dps > 360) turnGt360++;
        }
        if (!headSnap) {
          s.prevHeading = h; s.hasHeading = true;
          s.headHist.push(h); s.speedHist15.push(speed);
          if (s.headHist.length > 15) { s.headHist.shift(); s.speedHist15.shift(); }
          if (s.headHist.length === 15 && s.speedHist15.every((v: number) => v > 2)) {
            const d05 = Math.abs(wrapDeg(h - s.headHist[0])) / 0.5;
            S.turn05.push(d05); A.turn05.push(d05);
          }
        }
      } else { s.headHist.length = 0; s.speedHist15.length = 0; }
      if (speed < 0.5) {
        recordAccel(s, tick);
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
      if (speed >= 7.0) s.decStartSprint = tick;
      if (speed >= 4.5) s.decStartJog = tick;
      if (speed < 0.5) {
        if (s.decStartSprint >= 0) { const d = (tick - s.decStartSprint) / TPS; S.decS.push(d); A.decS.push(d); s.decStartSprint = -1; }
        if (s.decStartJog >= 0) { const d = (tick - s.decStartJog) / TPS; S.decJ.push(d); A.decJ.push(d); s.decStartJog = -1; }
      }
      if (speed > s.peakClean) s.peakClean = speed;
      if (tick % TPS === 0) {
        secTotal++;
        if (!s.secSnap) { const d1 = Math.hypot(p.x - s.lastSecX, p.y - s.lastSecY); A.sust1s.push(d1); }
        else secWithSnap++;
        s.lastSecX = p.x; s.lastSecY = p.y; s.secSnap = false;
      }
      s.prevX = p.x; s.prevY = p.y; s.prevSpeed = speed; s.prevEffort = p.effort;
    }
  }
  for (const s of st) { A.peakClean.push(s.peakClean); A.peakRaw.push(s.peakRaw); recordAccel(s, TOTAL); }
  let sT = 0, jT = 0, wT = 0;
  for (const p of sim.players) { sT += p.sprintTicks; jT += p.jogTicks; wT += p.walkTicks; }
  sprintTicksN += sT; sprintTicksD += (sT + jT + wT);
  // (v10) sim.snapTicks log totals for cross-check vs the per-player
  // heading-snap detection above (the log has no player id, so the
  // two counts differ by construction: the log counts every pivot
  // push incl. no-op anchor ticks, the detector counts only
  // above-cap heading changes — see IMPLEMENT-L8-v10.md §6).
  const slog: Array<{ tick: number; kind: string }> = (sim as any).snapTicks ?? [];
  const slogPivot = slog.filter((s: any) => s.kind === "pivot").length;
  const slogRun = slog.filter((s: any) => s.kind === "run").length;
  const slogDistinct = new Set(slog.map((s: any) => s.tick)).size;
  perSeed.push({
    seed, snapTicks: seedSnaps,
    headSnapPlayerTicks: seedHeadSnaps,
    snapLog: {
      total: slog.length, pivot: slogPivot, run: slogRun, distinctTicks: slogDistinct,
      pivotPerPlayerTick: +(slogPivot / (22 * TOTAL)).toFixed(4),
      distinctTickShare: +(slogDistinct / TOTAL).toFixed(3),
    },
    wallBackstopCount: (sim as any).wallBackstopCount ?? null,
    retreatBackstopCount: (sim as any).retreatBackstopCount ?? null,
    wallTargetClampCount: (sim as any).wallTargetClampCount ?? null,
    retreatFlightClampCount: (sim as any).retreatFlightClampCount ?? null,
    effortSwitches: seedSwitches,
    dvPerTick: summ(S.dv), dvAtSwitch: summ(S.dvSwitch),
    turnTickDegPerSec: summ(S.turn), turn05DegPerSec: summ(S.turn05),
    accelEpisodes: { tToJog_s: summ(S.tjog), tToSprint_s: summ(S.tsprint), peak_m_s: summ(S.apeak), duration_s: summ(S.adur) },
    decelSprint_s: summ(S.decS), decelJog_s: summ(S.decJ),
    snapMagnitude_m_s: summ(S.snapMag),
    peakClean_m_s: { max: +Math.max(...st.map((s: any) => s.peakClean)).toFixed(2), median: +pct(st.map((s: any) => s.peakClean).sort((a: number, b: number) => a - b), 0.5).toFixed(2) },
    peakRaw_m_s: { max: +Math.max(...st.map((s: any) => s.peakRaw)).toFixed(2), median: +pct(st.map((s: any) => s.peakRaw).sort((a: number, b: number) => a - b), 0.5).toFixed(2) },
    sprintTickShare: +((sT / Math.max(sT + jT + wT, 1))).toFixed(3),
  });
  console.log(`seed ${seed} done: snaps=${seedSnaps} wallBackstop=${(sim as any).wallBackstopCount} retreatBackstop=${(sim as any).retreatBackstopCount} tJog p50=${summ(S.tjog).p50} tSprint p50=${summ(S.tsprint).p50} turn p99=${summ(S.turn).p99} decelJog p50=${summ(S.decJ).p50}`);
}

const out = {
  meta: {
    date: '2026-11-07', cycle: 'cycle-l8-accel-ramp-2026-11-07', phase: 'GIAI ĐOẠN 1 baseline v2',
    fixture: 'MU–Arsenal 4-2-3-1, 5400s, seeds 42/1/2', ticksPerSecond: 30,
    simMd5: { sim: 'd91d11b6b410e4e96d8c7f3628b3dd67', offball: '20d90a4bd13684d5a411aa0c7a9dd1ef', pass: 'cdc8186cb1447c8ecf10c2709905f153', throwin: '3bf96fbb125b01a047ccf7a1117da685' },
    method: 'speed from per-tick DISPLACEMENT (positions before/after step); snap tick = disp > 0.35 m/tick, counted separately and excluded from all other stats; heading from displacement direction when speed>0.5; turn counted only when speed>2 both ticks; (v10 re-scope §4.7.6) G-L8-5/6 turn populations ALSO exclude per-player heading-snap ticks (|ΔheadingCurr| > turn cap, pivot §4.7 / run-boundary §4.8.1) with 0.5 s window history cleared; sim.snapTicks log totals reported per seed for cross-check',
    rescopeNote: 'Un-rescoped run saved as measure-l8-ab-v2-unrescoped.json (turn p99 149.6, turn05 p99 357.2) for before/after comparison.',
    supersedes: 'measure-l8-baseline.json (v1, vx-based, snap-polluted: peakInstant median 40-43 m/s, dv max 576 m/s — DO NOT USE for peak/dv/turn)',
  },
  perSeed,
  aggregate: {
    totalPlayerTicks, snapTicks, snapFrac: +(snapTicks / totalPlayerTicks).toFixed(5),
    headSnapPlayerTicks: headSnaps, headSnapFrac: +(headSnaps / totalPlayerTicks).toFixed(5),
    snapLogPerMatch: {
      total: +(perSeed.reduce((a: number, s: any) => a + s.snapLog.total, 0) / perSeed.length).toFixed(1),
      pivot: +(perSeed.reduce((a: number, s: any) => a + s.snapLog.pivot, 0) / perSeed.length).toFixed(1),
      run: +(perSeed.reduce((a: number, s: any) => a + s.snapLog.run, 0) / perSeed.length).toFixed(1),
      distinctTicks: +(perSeed.reduce((a: number, s: any) => a + s.snapLog.distinctTicks, 0) / perSeed.length).toFixed(1),
    },
    effortSwitches, effortSwitchesPerPlayerPerMatch: +(effortSwitches / (22 * 3)).toFixed(1),
    dvPerTick_m_s: summ(A.dv),
    dvAtEffortSwitch_m_s: summ(A.dvSwitch),
    dvGt: { fracGt0_5: +(dvGt05 / totalPlayerTicks).toFixed(4), fracGt1: +(dvGt1 / totalPlayerTicks).toFixed(4), fracGt2: +(dvGt2 / totalPlayerTicks).toFixed(4), fracGt4: +(dvGt4 / totalPlayerTicks).toFixed(4) },
    turnTick_degPerSec: summ(A.turn),
    turn05s_degPerSec: summ(A.turn05),
    turnFrac: { countedTicks: turnN, fracGt90: +(turnGt90 / Math.max(turnN, 1)).toFixed(4), fracGt180: +(turnGt180 / Math.max(turnN, 1)).toFixed(4), fracGt360: +(turnGt360 / Math.max(turnN, 1)).toFixed(4) },
    accelEpisodes: { tToJog_s: summ(A.tjog), tToSprint_s: summ(A.tsprint), peak_m_s: summ(A.apeak), duration_s: summ(A.adur) },
    decelSprint_s: summ(A.decS),
    decelJog_s: summ(A.decJ),
    snapMagnitude_m_s: summ(A.snapMag),
    sustained1s_m_s: summ(A.sust1s),
    sustained1sExcludedSeconds: secWithSnap, sustained1sTotalSeconds: secTotal,
    peakClean_m_s: summ(A.peakClean),
    peakRaw_m_s: summ(A.peakRaw),
    sprintTickShare: +(sprintTicksN / Math.max(sprintTicksD, 1)).toFixed(3),
  },
};
fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
console.log(JSON.stringify(out.aggregate, null, 2));
