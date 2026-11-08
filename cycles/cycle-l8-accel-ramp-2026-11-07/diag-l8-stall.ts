import { Sim } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';
const f = loadFixture('/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json');
const sim: any = new Sim(f.home, f.away, { seed: 42, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });
sim.kickoff(0, 'home');
sim.refreshTeamRoles(0);
const TOTAL = 5400 * 30;
let lastEv = 0;
for (let tick = 1; tick <= TOTAL; tick++) {
  if (tick === 81000) for (const p of sim.players) p.energy = Math.min(100, p.energy + 12);
  sim.step(tick);
  if (tick % 9000 === 0) {
    const c = sim.carrier;
    const evs = sim.events.slice(lastEv); lastEv = sim.events.length;
    const ec: Record<string, number> = {};
    for (const e of evs) ec[e.type] = (ec[e.type] || 0) + 1;
    console.log(`t=${(tick/30).toFixed(0)}s ball=(${sim.ballX.toFixed(1)},${sim.ballY.toFixed(1)}) carrier=${c ? c.input.name : 'null'}@(${c ? c.x.toFixed(1) : '-'},${c ? c.y.toFixed(1) : '-'}) vCurr=${c ? c.vCurr.toFixed(2) : '-'} effort=${c ? c.effort : '-'} flight=${sim.flight ? sim.flight.kind : 'null'} ev10min=${JSON.stringify(ec)}`);
  }
}
