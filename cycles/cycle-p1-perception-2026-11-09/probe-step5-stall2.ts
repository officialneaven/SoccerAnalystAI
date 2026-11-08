// DIAG step 5 stall: identify the stuck restart (type, taker, taker pos).
// Usage: node probe-step5-stall2.ts <engineRoot> <seed>
import { pathToFileURL } from 'node:url';
const engineRoot = process.argv[2];
const seed = Number(process.argv[3] || 1);
const { Sim } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
const f = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
const sim: any = new Sim(f.home, f.away, { seed, matchDurationSeconds: 1800, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });
sim.kickoff(0, 'home');
let firstStuck: any = null;
for (let tick = 1; tick <= 1800 * 30; tick++) {
  sim.step(tick);
  const rp = sim.restartPending;
  if (rp && !firstStuck) {
    // record only if it persists: check again 300 ticks later
    firstStuck = { tick, type: rp.type, taker: rp.taker?.name, takerPos: rp.taker ? [rp.taker.x, rp.taker.y] : null, ball: [sim.ballX, sim.ballY] };
  }
  if (firstStuck && tick === firstStuck.tick + 300) {
    const t = firstStuck.taker ? sim.players.find((p: any) => p.name === firstStuck.taker) : null;
    console.log(`first restartPending @tick ${firstStuck.tick} (${(firstStuck.tick / 30).toFixed(0)}s): type=${firstStuck.type} taker=${firstStuck.taker} takerPos=${JSON.stringify(firstStuck.takerPos)} ball=${JSON.stringify(firstStuck.ball)}`);
    console.log(`  +300 ticks: stillPending=${!!sim.restartPending} takerNow=${t ? `(${t.x.toFixed(1)},${t.y.toFixed(1)}) injured=${t.injured} gkState=${t.gkState} defState=${t.defState}` : '-' } ball=(${sim.ballX.toFixed(1)},${sim.ballY.toFixed(1)})`);
    console.log('  events near stuck tick:', JSON.stringify((sim as any).events?.filter((e: any) => e.tick >= firstStuck.tick - 60 && e.tick <= firstStuck.tick + 5) ?? []));
    break;
  }
}
