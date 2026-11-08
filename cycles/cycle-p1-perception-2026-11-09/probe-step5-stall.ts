// DIAG step 5 stall: sample match state every 30s + count ticks by ball state.
// Usage: node probe-step5-stall.ts <engineRoot> <seed>
import { pathToFileURL } from 'node:url';
const engineRoot = process.argv[2];
const seed = Number(process.argv[3] || 1);
const { Sim } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
const f = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
const sim: any = new Sim(f.home, f.away, { seed, matchDurationSeconds: 1800, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });
sim.kickoff(0, 'home');
const states: Record<string, number> = {};
for (let tick = 1; tick <= 1800 * 30; tick++) {
  sim.step(tick);
  const st = sim.restartPending ? `restartPending:${sim.restartPending.type ?? '?'}` : sim.restartRestriction ? `restriction:${sim.restartRestriction.type ?? '?'}` : sim.flight ? `flight:${sim.flight.kind}` : sim.looseBall ? 'looseBall' : sim.carrier ? `carrier:${sim.carrier.name}` : 'noCarrier?';
  states[st.split(':')[0]] = (states[st.split(':')[0]] || 0) + 1;
  if (tick % 900 === 0) {
    console.log(`t=${(tick / 30).toFixed(0)}s ball=(${sim.ballX.toFixed(1)},${sim.ballY.toFixed(1)}) carrier=${sim.carrier?.name ?? 'null'} poss=${sim.possession} flight=${sim.flight?.kind ?? '-'} loose=${!!sim.looseBall} restartPending=${sim.restartPending?.type ?? '-'} restriction=${sim.restartRestriction?.type ?? '-'}`);
  }
}
console.log('tick-state counts:', JSON.stringify(states));
console.log('events:', JSON.stringify(sim.events ?? sim.result?.events ?? []).slice(0, 200));
