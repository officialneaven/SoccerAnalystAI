import { Sim } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';
const f = loadFixture('/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json');
const sim: any = new Sim(f.home, f.away, { seed: 42, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });
sim.kickoff(0, 'home');
sim.refreshTeamRoles(0);
const TOTAL = 5400 * 30;
let deadSince = -1;
for (let tick = 1; tick <= TOTAL; tick++) {
  if (tick === 81000) for (const p of sim.players) p.energy = Math.min(100, p.energy + 12);
  sim.step(tick);
  const dead = sim.carrier === null && sim.flight === null;
  if (dead && deadSince < 0) deadSince = tick;
  if (dead && tick - deadSince === 300) {
    console.log(`STALL CONFIRMED tick=${deadSince} (${(deadSince/30).toFixed(1)}s), still dead at tick ${tick}`);
    console.log('ball:', sim.ballX, sim.ballY, 'possession:', sim.possession);
    console.log('restartPending:', JSON.stringify(sim.restartPending, (k, v) => typeof v === 'object' && v !== null && v.input ? `player:${v.input.name}` : v));
    console.log('restartRestriction:', JSON.stringify(sim.restartRestriction, (k, v) => typeof v === 'object' && v !== null && v.input ? `player:${v.input.name}` : v));
    console.log('looseBall:', sim.looseBall, 'flight:', sim.flight);
    console.log('last 12 events:');
    for (const e of sim.events.slice(-12)) console.log(' ', e.tick, e.type, e.detail ?? '');
    const gks = sim.players.filter((p: any) => p.input.position === 'GK');
    for (const g of gks) console.log(`GK ${g.input.name} side=${g.side} pos=(${g.x.toFixed(1)},${g.y.toFixed(1)}) vCurr=${g.vCurr.toFixed(2)} effort=${g.effort} gkState=${g.gkState} heading=${g.headingCurr}`);
    // any NaN positions?
    const bad = sim.players.filter((p: any) => !isFinite(p.x) || !isFinite(p.y) || !isFinite(p.vCurr));
    console.log('non-finite players:', bad.map((p: any) => p.input.name));
    // nearest players to ball
    const near = [...sim.players].sort((a: any, b: any) => Math.hypot(a.x - sim.ballX, a.y - sim.ballY) - Math.hypot(b.x - sim.ballX, b.y - sim.ballY)).slice(0, 4);
    for (const p of near) console.log(`near ${p.input.name} (${p.side} ${p.input.position}) d=${Math.hypot(p.x - sim.ballX, p.y - sim.ballY).toFixed(2)} pos=(${p.x.toFixed(1)},${p.y.toFixed(1)}) vCurr=${p.vCurr.toFixed(2)} effort=${p.effort} teamRole=${p.teamRole}`);
    break;
  }
  if (!dead) deadSince = -1;
}
