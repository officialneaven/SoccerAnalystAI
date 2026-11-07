// Count goal_kick / shot / ball-out events per seed — §2 GK-check diagnostic.
// Usage: node count-gk.ts <path-to-sim.ts> <label>
// Compares the live §2 build vs the pre-§2 scratch build (L5b+§1).
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';

async function main() {
  const simPath = process.argv[2];
  const label = process.argv[3] ?? 'build';
  const { Sim } = await import(simPath);
  const f = loadFixture('/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json');
  for (const seconds of [1800, 5400]) {
    for (const seed of [42, 1, 2]) {
      const sim = new Sim(f.home, f.away, { seed, matchDurationSeconds: seconds, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });
      const r = sim.run();
      const cnt: Record<string, number> = {};
      for (const e of r.events) cnt[e.type] = (cnt[e.type] || 0) + 1;
      console.log(`${label} seed=${seed} ${seconds}s goal_kick=${cnt['goal_kick'] || 0} shot=${cnt['shot'] || 0} goal=${cnt['goal'] || 0} offside=${cnt['offside'] || 0} throw_in=${cnt['throw_in'] || 0} corner=${cnt['corner'] || 0}`);
    }
  }
}

main();
