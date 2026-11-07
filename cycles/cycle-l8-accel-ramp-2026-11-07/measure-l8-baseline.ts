// L8 baseline (GIAI ĐOẠN 1 — CHỈ ĐO, không sửa code engine).
// Profile tăng tốc / giảm tốc / tốc độ xoay HIỆN TẠI của engine, đo
// trực tiếp per-tick (30 Hz) trên sim, seeds 42/1/2, 5400 s, fixture
// MU–Arsenal 4-2-3-1 — cùng setup với A/B L5c để số so được.
// Nguồn tốc độ: p.vx/p.vy sau mỗi sim.step(tick) — chính là
// displacement/tick × 30 mà movePlayer ghi (sim.ts ~721-722).
// Heading: atan2(vy,vx) khi speed > 0.5 m/s, giữ heading cũ khi chậm hơn.
// Định nghĩa (ghi trước khi đo, ngưỡng PROVISIONAL — lấy theo thang
// tốc độ engine hiện tại: walk ~2.0, jog ~4.5, sprint ~8.1 m/s ở pace 15):
//   - accel episode: bắt đầu ở tick cuối cùng speed < 0.5, kết thúc ở
//     tick đầu tiên speed lại < 0.5 (hoặc timeout 15 s, bỏ episode).
//     Chỉ tính episode có peak >= 4.5 m/s. Ghi t_to_jog (lên >= 4.5),
//     t_to_sprint (lên >= 7.0), peak, thời lượng. Record TRƯỚC khi reset.
//   - decel episode: bắt đầu ở tick cuối cùng speed >= 7.0 (bản sprint)
//     hoặc >= 4.5 (bản jog) trước khi rơi; kết thúc ở tick đầu tiên
//     speed < 0.5. Ghi thời lượng.
//   - turn rate: |Δheading| deg/s giữa 2 tick liên tiếp khi speed > 2
//     ở cả 2 tick; cộng dồn cả turn 0.5 s (15 tick) khi speed > 2 suốt.
//   - effort switch: số lần effort đổi + |Δv| ngay tại tick đổi.
//   - speed histogram theo effort: bin 0.1 m/s, 0..12.
//   - 1 s sustained speed: displacement mỗi 30 tick (so được với
//     measure-speed.ts + timeline seed 8 1 fps).
// Chạy: node measure-l8-baseline.ts  (từ cycle dir; ~vài phút/3 seed)
// Output: measure-l8-baseline.json + .log (stdout).
import { Sim } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';
import fs from 'node:fs';

const OUT = '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l8-accel-ramp-2026-11-07/measure-l8-baseline.json';
const fixture = loadFixture('/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json');
const TPS = 30;
const TOTAL = 5400 * TPS;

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
const allAccelJog: number[] = []; const allAccelSprint: number[] = [];
const allAccelPeak: number[] = []; const allAccelDur: number[] = [];
const allDecelSprint: number[] = []; const allDecelJog: number[] = [];
const allTurnTick: number[] = []; const allTurn05: number[] = [];
const allDv: number[] = []; const allDvSwitch: number[] = [];
let effortSwitches = 0; let totalPlayerTicks = 0;
const speedHist: Record<string, number[]> = { walk: new Array(121).fill(0), jog: new Array(121).fill(0), sprint: new Array(121).fill(0) };
const dvHist: number[] = new Array(121).fill(0);
let ticksDvGt05 = 0, ticksDvGt1 = 0, ticksDvGt2 = 0, ticksDvGt4 = 0;
let ticksTurnGt90 = 0, ticksTurnGt180 = 0, ticksTurnGt360 = 0, ticksTurnCounted = 0;
const sustained1s: number[] = [];
const peakInstantPerPlayer: number[] = [];
let sprintTickShareNum = 0, sprintTickShareDen = 0;

for (const seed of seeds) {
  const sim: any = new Sim(fixture.home, fixture.away, { seed, matchDurationSeconds: 5400, ticksPerSecond: TPS, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });
  sim.kickoff(0, 'home');
  sim.refreshTeamRoles(0);
  const st = sim.players.map((p: any) => ({
    name: p.input.name, pos: p.input.position,
    prevSpeed: 0, prevHeading: 0, hasHeading: false, prevEffort: p.effort,
    accOpen: false, accStart: 0, accPeak: 0, accTjog: -1, accTsprint: -1,
    decStartSprint: -1, decStartJog: -1,
    headHist: [] as number[], speedHist15: [] as number[],
    peakInst: 0, lastSecX: p.x, lastSecY: p.y,
  }));
  const seedAccelJog: number[] = []; const seedAccelSprint: number[] = [];
  const seedAccelPeak: number[] = []; const seedAccelDur: number[] = [];
  const seedDecelSprint: number[] = []; const seedDecelJog: number[] = [];
  const seedTurnTick: number[] = []; const seedTurn05: number[] = [];
  const seedDv: number[] = []; const seedDvSwitch: number[] = [];
  let seedSwitches = 0;
  const recordAccel = (s: any, endTick: number) => {
    // record-before-reset: called while episode still open
    if (!s.accOpen || s.accPeak < 4.5) return;
    const dur = (endTick - s.accStart) / TPS;
    seedAccelDur.push(dur); allAccelDur.push(dur);
    seedAccelPeak.push(s.accPeak); allAccelPeak.push(s.accPeak);
    if (s.accTjog >= 0) { const t = (s.accTjog - s.accStart) / TPS; seedAccelJog.push(t); allAccelJog.push(t); }
    if (s.accTsprint >= 0) { const t = (s.accTsprint - s.accStart) / TPS; seedAccelSprint.push(t); allAccelSprint.push(t); }
  };
  for (let tick = 1; tick <= TOTAL; tick++) {
    sim.step(tick);
    const players = sim.players;
    for (let i = 0; i < players.length; i++) {
      const p = players[i]; const s = st[i];
      const speed = Math.hypot(p.vx, p.vy);
      const dv = speed - s.prevSpeed;
      totalPlayerTicks++;
      const b = Math.min(120, Math.floor(speed * 10));
      if (speedHist[p.effort]) speedHist[p.effort][b]++;
      const adv = Math.abs(dv);
      dvHist[Math.min(120, Math.floor(adv * 10))]++;
      if (adv > 0.5) ticksDvGt05++; if (adv > 1) ticksDvGt1++; if (adv > 2) ticksDvGt2++; if (adv > 4) ticksDvGt4++;
      seedDv.push(adv); allDv.push(adv);
      if (p.effort !== s.prevEffort) { seedSwitches++; effortSwitches++; seedDvSwitch.push(adv); allDvSwitch.push(adv); }
      if (speed > 0.5) {
        const h = Math.atan2(p.vy, p.vx) * 180 / Math.PI;
        if (s.hasHeading && s.prevSpeed > 2 && speed > 2) {
          const d = Math.abs(wrapDeg(h - s.prevHeading));
          const degPerSec = d * TPS;
          seedTurnTick.push(degPerSec); allTurnTick.push(degPerSec);
          ticksTurnCounted++;
          if (degPerSec > 90) ticksTurnGt90++;
          if (degPerSec > 180) ticksTurnGt180++;
          if (degPerSec > 360) ticksTurnGt360++;
        }
        s.prevHeading = h; s.hasHeading = true;
        s.headHist.push(h); s.speedHist15.push(speed);
        if (s.headHist.length > 15) { s.headHist.shift(); s.speedHist15.shift(); }
        if (s.headHist.length === 15 && s.speedHist15.every((v: number) => v > 2)) {
          const d05 = Math.abs(wrapDeg(h - s.headHist[0])) / 0.5;
          seedTurn05.push(d05); allTurn05.push(d05);
        }
      } else {
        s.headHist.length = 0; s.speedHist15.length = 0;
      }
      // --- accel episode (record BEFORE reset) ---
      if (speed < 0.5) {
        recordAccel(s, tick);
        s.accOpen = false; s.accStart = tick; s.accPeak = 0; s.accTjog = -1; s.accTsprint = -1;
      } else {
        if (!s.accOpen) { s.accOpen = true; s.accPeak = speed; if (speed >= 4.5) s.accTjog = tick; if (speed >= 7.0) s.accTsprint = tick; }
        else {
          if (speed > s.accPeak) s.accPeak = speed;
          if (s.accTjog < 0 && speed >= 4.5) s.accTjog = tick;
          if (s.accTsprint < 0 && speed >= 7.0) s.accTsprint = tick;
          if (tick - s.accStart > 15 * TPS) { s.accOpen = false; s.accPeak = 0; s.accTjog = -1; s.accTsprint = -1; } // timeout, abandon
        }
      }
      // --- decel episode ---
      if (speed >= 7.0) s.decStartSprint = tick;
      if (speed >= 4.5) s.decStartJog = tick;
      if (speed < 0.5) {
        if (s.decStartSprint >= 0) { const d = (tick - s.decStartSprint) / TPS; seedDecelSprint.push(d); allDecelSprint.push(d); s.decStartSprint = -1; }
        if (s.decStartJog >= 0) { const d = (tick - s.decStartJog) / TPS; seedDecelJog.push(d); allDecelJog.push(d); s.decStartJog = -1; }
      }
      if (speed > s.peakInst) s.peakInst = speed;
      if (tick % TPS === 0) {
        sustained1s.push(Math.hypot(p.x - s.lastSecX, p.y - s.lastSecY));
        s.lastSecX = p.x; s.lastSecY = p.y;
      }
      s.prevSpeed = speed; s.prevEffort = p.effort;
    }
  }
  for (const s of st) { peakInstantPerPlayer.push(s.peakInst); recordAccel(s, TOTAL); }
  let sT = 0, jT = 0, wT = 0;
  for (const p of sim.players) { sT += p.sprintTicks; jT += p.jogTicks; wT += p.walkTicks; }
  sprintTickShareNum += sT; sprintTickShareDen += (sT + jT + wT);
  perSeed.push({
    seed,
    effortSwitches: seedSwitches,
    dvPerTick: summ(seedDv), dvAtSwitch: summ(seedDvSwitch),
    turnTickDegPerSec: summ(seedTurnTick), turn05DegPerSec: summ(seedTurn05),
    accelEpisodes: { tToJog_s: summ(seedAccelJog), tToSprint_s: summ(seedAccelSprint), peak_m_s: summ(seedAccelPeak), duration_s: summ(seedAccelDur) },
    decelSprint_s: summ(seedDecelSprint), decelJog_s: summ(seedDecelJog),
    peakInstant: { max: +Math.max(...st.map((s: any) => s.peakInst)).toFixed(2), median: +pct(st.map((s: any) => s.peakInst).sort((a: number, b: number) => a - b), 0.5).toFixed(2) },
    sprintTickShare: +((sT / Math.max(sT + jT + wT, 1))).toFixed(3),
  });
  console.log(`seed ${seed} done: switches=${seedSwitches} accel n=${seedAccelJog.length} tJog p50=${summ(seedAccelJog).p50} tSprint p50=${summ(seedAccelSprint).p50} turnTick p50=${summ(seedTurnTick).p50} p99=${summ(seedTurnTick).p99} decelSprint mean=${summ(seedDecelSprint).mean}s`);
}

const out = {
  meta: {
    date: '2026-11-07', cycle: 'cycle-l8-accel-ramp-2026-11-07', phase: 'GIAI ĐOẠN 1 baseline',
    fixture: 'MU–Arsenal 4-2-3-1, 5400s, seeds 42/1/2', ticksPerSecond: 30,
    simMd5: { sim: 'cd3b734a059d6df78652caab9e54ecd4', offball: '20d90a4bd13684d5a411aa0c7a9dd1ef', pass: '0850f8c7a3eddc30e14cc9d4d2274e0a', throwin: '3bf96fbb125b01a047ccf7a1117da685' },
    method: 'per-tick vx/vy after sim.step; heading=atan2(vy,vx) when speed>0.5; turn counted only when speed>2 both ticks; accel episode start = last tick speed<0.5, record-before-reset',
  },
  perSeed,
  aggregate: {
    totalPlayerTicks,
    effortSwitches, effortSwitchesPerPlayerPerMatch: +(effortSwitches / (22 * 3)).toFixed(1),
    dvPerTick_m_s: summ(allDv),
    dvAtEffortSwitch_m_s: summ(allDvSwitch),
    dvGt: {
      fracGt0_5: +(ticksDvGt05 / totalPlayerTicks).toFixed(4),
      fracGt1: +(ticksDvGt1 / totalPlayerTicks).toFixed(4),
      fracGt2: +(ticksDvGt2 / totalPlayerTicks).toFixed(4),
      fracGt4: +(ticksDvGt4 / totalPlayerTicks).toFixed(4),
    },
    turnTick_degPerSec: summ(allTurnTick),
    turn05s_degPerSec: summ(allTurn05),
    turnFrac: {
      countedTicks: ticksTurnCounted,
      fracGt90: +(ticksTurnGt90 / Math.max(ticksTurnCounted, 1)).toFixed(4),
      fracGt180: +(ticksTurnGt180 / Math.max(ticksTurnCounted, 1)).toFixed(4),
      fracGt360: +(ticksTurnGt360 / Math.max(ticksTurnCounted, 1)).toFixed(4),
    },
    accelEpisodes: { tToJog_s: summ(allAccelJog), tToSprint_s: summ(allAccelSprint), peak_m_s: summ(allAccelPeak), duration_s: summ(allAccelDur) },
    decelSprint_s: summ(allDecelSprint),
    decelJog_s: summ(allDecelJog),
    sustained1s_m_s: summ(sustained1s),
    peakInstant_m_s: summ(peakInstantPerPlayer),
    sprintTickShare: +(sprintTickShareNum / Math.max(sprintTickShareDen, 1)).toFixed(3),
    speedHistByEffort_bins0_1ms: speedHist,
    dvHist_bins0_1msPerTick: dvHist,
  },
};
fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
console.log(JSON.stringify(out.aggregate, null, 2));
