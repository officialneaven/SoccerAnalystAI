// TEMP: run seed 1 with taker debug on, ticks 4590-4620 only.
import { pathToFileURL } from 'node:url';
(globalThis as any).__DBG_TAKER = true;
const { Sim } = await import(pathToFileURL('/home/hatch/workspace/SoccerAnalystAI/engine/src/sim.ts').href);
const { loadFixture } = await import(pathToFileURL('/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts').href);
const f = loadFixture('/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json');
const sim: any = new Sim(f.home, f.away, { seed: 1, matchDurationSeconds: 1800, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });
sim.kickoff(0, 'home');
for (let tick = 1; tick <= 4620; tick++) {
  (globalThis as any).__DBG_TAKER = tick >= 4590;
  sim.step(tick);
}
