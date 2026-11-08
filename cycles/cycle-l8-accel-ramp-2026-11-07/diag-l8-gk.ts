import { Sim } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';
const f = loadFixture('/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json');
const sim: any = new Sim(f.home, f.away, { seed: 42, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });
sim.kickoff(0, 'home');
sim.refreshTeamRoles(0);
const gk = sim.players.find((p: any) => p.input.name === 'Senne Lammens');
const TOTAL = 5400 * 30;
for (let tick = 1; tick <= TOTAL; tick++) {
  if (tick === 81000) for (const p of sim.players) p.energy = Math.min(100, p.energy + 12);
  sim.step(tick);
  if (tick >= 9354 && tick <= 9470) {
    const d = Math.hypot(gk.x - sim.ballX, gk.y - sim.ballY);
    if (tick % 5 === 0 || tick === 9354) console.log(`t=${tick} gk=(${gk.x.toFixed(2)},${gk.y.toFixed(2)}) h=${gk.headingCurr === null ? 'null' : gk.headingCurr.toFixed(2)} vCurr=${gk.vCurr.toFixed(2)} vx=${gk.vx.toFixed(2)} vy=${gk.vy.toFixed(2)} effort=${gk.effort} dBall=${d.toFixed(2)} ball=(${sim.ballX.toFixed(1)},${sim.ballY.toFixed(1)})`);
  }
  if (tick > 9470) break;
}
