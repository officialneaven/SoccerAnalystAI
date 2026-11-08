// DIAG step 5 stall: snapshot all players at the stuck tick.
// Usage: node probe-step5-stall4.ts <engineRoot> <seed> <tick>
import { pathToFileURL } from 'node:url';
const engineRoot = process.argv[2];
const seed = Number(process.argv[3] || 1);
const atTick = Number(process.argv[4] || 4700);
const { Sim } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
const f = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
const sim: any = new Sim(f.home, f.away, { seed, matchDurationSeconds: 1800, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });
sim.kickoff(0, 'home');
for (let tick = 1; tick <= atTick; tick++) sim.step(tick);
const rp = sim.restartPending;
console.log(`tick ${atTick}: ball=(${sim.ballX.toFixed(1)},${sim.ballY.toFixed(1)}) carrier=${sim.carrier?.input?.name ?? 'null'} pending=${rp ? `${rp.kind} side=${rp.side} taker=${rp.taker?.input?.name} spot=(${rp.x.toFixed(1)},${rp.y.toFixed(1)})` : 'null'}`);
for (const p of sim.players) {
  const d = Math.hypot(p.x - sim.ballX, p.y - sim.ballY);
  console.log(`${p.input.name} [${p.side} ${p.input.position}] pos=(${p.x.toFixed(1)},${p.y.toFixed(1)}) dBall=${d.toFixed(1)} vCurr=${p.vCurr?.toFixed(1)} effort=${p.effort} run=${p.runKind} intent=${p.offBallIntent?.kind ?? '-'} def=${p.defState ?? '-'} ep=${p.episodeKind}`);
}
