// DIAG step 5 stall: track the stuck taker tick by tick.
// Usage: node probe-step5-taker.ts <engineRoot> <seed>
import { pathToFileURL } from 'node:url';
const engineRoot = process.argv[2];
const seed = Number(process.argv[3] || 1);
const { Sim } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
const f = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
const sim: any = new Sim(f.home, f.away, { seed, matchDurationSeconds: 1800, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });
sim.kickoff(0, 'home');
const name = 'Leny Yoro';
for (let tick = 1; tick <= 5400; tick++) {
  sim.step(tick);
  if (tick >= 4590 && tick <= 4890 && tick % 30 === 0) {
    const p = sim.players.find((q: any) => q.input.name === name);
    const d = Math.hypot(p.x - sim.ballX, p.y - sim.ballY);
    console.log(`tick ${tick}: Yoro=(${p.x.toFixed(2)},${p.y.toFixed(2)}) vCurr=${p.vCurr?.toFixed(2)} effort=${p.effort} injured=${p.injured} distToBall=${d.toFixed(2)} intent=${p.offBallIntent ? p.offBallIntent.kind : '-'} defState=${p.defState} runKind=${p.runKind} pending=${!!sim.restartPending}`);
  }
}
