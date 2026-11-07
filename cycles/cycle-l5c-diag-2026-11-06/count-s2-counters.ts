import { Sim } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';
const f = loadFixture('/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json');
for (const seed of [42, 1, 2]) {
  const sim: any = new Sim(f.home, f.away, { seed, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });
  const r = sim.run();
  const cnt: Record<string, number> = {};
  for (const e of r.events) cnt[e.type] = (cnt[e.type] || 0) + 1;
  console.log(`seed=${seed} marginLateral=${sim.marginLateralCount} retreatFlightClamp=${sim.retreatFlightClampCount} retreatBackstop=${sim.retreatBackstopCount} wallTargetClamp=${sim.wallTargetClampCount} wallBackstop=${sim.wallBackstopCount} offside=${cnt['offside'] || 0} shot=${cnt['shot'] || 0} goal=${cnt['goal'] || 0} goal_kick=${cnt['goal_kick'] || 0}`);
}
