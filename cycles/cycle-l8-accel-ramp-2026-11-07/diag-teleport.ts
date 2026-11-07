// DIAG tạm (L8 giai đoạn 1): tìm tick đầu tiên có |v| > 12 m/s ở bất kỳ
// cầu thủ nào, in vị trí/vx/vy + event gần nhất. Không sửa engine.
import { Sim } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';
const fixture = loadFixture('/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json');
const sim: any = new Sim(fixture.home, fixture.away, { seed: 42, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });
sim.kickoff(0, 'home');
sim.refreshTeamRoles(0);
let hits = 0;
let prevPos = new Map(sim.players.map((p: any) => [p.input.name, [p.x, p.y]]));
for (let tick = 1; tick <= 162000 && hits < 8; tick++) {
  sim.step(tick);
  for (const p of sim.players) {
    const sp = Math.hypot(p.vx, p.vy);
    const [px, py] = prevPos.get(p.input.name);
    const disp = Math.hypot(p.x - px, p.y - py) * 30;
    if (sp > 12 || disp > 12) {
      hits++;
      console.log(`HIT tick=${tick} ${p.input.name} ${p.input.position} side=${p.side} vx=${p.vx.toFixed(1)} vy=${p.vy.toFixed(1)} speed=${sp.toFixed(1)} dispSpeed=${disp.toFixed(1)} pos=(${p.x.toFixed(1)},${p.y.toFixed(1)}) prev=(${px.toFixed(1)},${py.toFixed(1)}) effort=${p.effort} runKind=${p.runKind} flight=${sim.flight ? sim.flight.kind : 'none'}`);
      const evs = sim.events.filter((e: any) => e.tick >= tick - 5 && e.tick <= tick);
      for (const e of evs) console.log(`  ev@${e.tick} ${e.type} ${e.team ?? ''} ${e.detail ?? ''}`);
    }
    prevPos.set(p.input.name, [p.x, p.y]);
  }
}
console.log(`done hits=${hits}`);
