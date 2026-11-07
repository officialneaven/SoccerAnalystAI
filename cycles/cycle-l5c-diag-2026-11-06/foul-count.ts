// Foul count per seed: L5b (scratch-foul-check) vs §1 (live engine).
// Run: node foul-count.ts <scratch|live>
import { Sim } from '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l5c-diag-2026-11-06/scratch-foul-check/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';
const f = loadFixture('/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json');
for (const seed of [42, 1, 2]) {
  const sim = new Sim(f.home, f.away, { seed, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });
  const r = sim.run();
  const cnt: Record<string, number> = {};
  for (const e of r.events) cnt[e.type] = (cnt[e.type] || 0) + 1;
  console.log(`seed ${seed}: fouls=${cnt['foul'] || 0} tackles=${(r.playerMetrics.reduce((a: number, p: any) => a + p.tacklesAttempted, 0))} goals=${cnt['goal'] || 0} shots=${cnt['shot'] || 0} passes=${cnt['pass'] || 0} passFail=${cnt['pass_failed'] || 0}`);
}
