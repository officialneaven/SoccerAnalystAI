import { Sim } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';
const f = loadFixture('/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json');
const r = new Sim(f.home, f.away, { seed: 1, matchDurationSeconds: 1800, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' }).run();
for (const e of r.events.filter((e) => e.tick >= 26192 && e.tick <= 26600)) {
  console.log(`${e.type}@${e.tick} ${e.player ?? ''} ${(e.detail ?? '').slice(0, 80)}`);
}
