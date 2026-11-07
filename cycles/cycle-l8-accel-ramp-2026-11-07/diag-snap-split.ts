// DIAG tạm (L8 giai đoạn 1): phân tách snap tick (disp > 0.35 m/tick)
// thành (a) backstop snap — |vx| ≈ tốc độ displacement (vx được tính
// lại từ preX sau clamp, sim.ts ~1579); và (b) restart-placement
// teleport — |vx| ≈ 0 sau step (kickoff / penalty / wall đặt lại vị
// trí rồi reset vx=0). Chạy 1 seed (42) đủ để lấy tỉ lệ.
// Không sửa engine.
import { Sim } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';
const fixture = loadFixture('/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json');
const sim: any = new Sim(fixture.home, fixture.away, { seed: 42, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });
sim.kickoff(0, 'home');
sim.refreshTeamRoles(0);
let a = 0, b = 0, other = 0;
const aMag: number[] = []; const bMag: number[] = [];
let prev = new Map(sim.players.map((p: any) => [p.input.name, [p.x, p.y]]));
const evByTick = new Map<number, string[]>();
for (let tick = 1; tick <= 162000; tick++) {
  if (tick === 81000) for (const p of sim.players) p.energy = Math.min(100, p.energy + 12);
  const evBefore = sim.events.length;
  sim.step(tick);
  const newEvs = sim.events.slice(evBefore).map((e: any) => e.type);
  for (const p of sim.players) {
    const [px, py] = prev.get(p.input.name);
    const disp = Math.hypot(p.x - px, p.y - py) * 30;
    if (disp > 0.35 * 30) {
      const v = Math.hypot(p.vx, p.vy);
      if (v < 0.5) { b++; bMag.push(disp); }
      else if (Math.abs(v - disp) < 1.0) { a++; aMag.push(disp); }
      else { other++; if (other <= 5) console.log(`OTHER tick=${tick} ${p.input.name} disp=${disp.toFixed(1)} |v|=${v.toFixed(1)} evs=${newEvs.join(',')}`); }
    }
    prev.set(p.input.name, [p.x, p.y]);
  }
  if (newEvs.length) evByTick.set(tick, newEvs);
}
const s = (xs: number[]) => { const q = [...xs].sort((x, y) => x - y); return q.length ? `n=${q.length} p50=${q[Math.floor(q.length / 2)].toFixed(1)} max=${q[q.length - 1].toFixed(1)}` : 'n=0'; };
console.log(`seed42 snap split: (a) backstop-like |v|~=disp: ${s(aMag)}; (b) placement-like |v|~0: ${s(bMag)}; other=${other}`);
console.log(`counters: wallBackstop=${sim.wallBackstopCount} retreatBackstop=${sim.retreatBackstopCount}`);
const kicks = sim.events.filter((e: any) => e.type === 'kickoff').length;
const pens = sim.events.filter((e: any) => e.type === 'penalty').length;
console.log(`events: kickoff=${kicks} penalty=${pens}`);
