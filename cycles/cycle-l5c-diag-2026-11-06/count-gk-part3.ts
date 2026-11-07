// Measure goal_kick totals on seeds [42,1,2,3] x 1800s — threshold calibration
// for the goal-kick test fix (L5c part 3, step 1). Usage:
//   node count-gk-part3.ts <path-to-sim.ts> <label>
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';

async function main() {
  const simPath = process.argv[2];
  const label = process.argv[3] ?? 'build';
  const { Sim } = await import(simPath);
  const f = loadFixture('/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json');
  let total = 0;
  for (const seed of [42, 1, 2, 3]) {
    const sim = new Sim(f.home, f.away, { seed, matchDurationSeconds: 1800, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });
    const r = sim.run();
    const gk = r.events.filter((e: any) => e.type === 'goal_kick').length;
    total += gk;
    console.log(`${label} seed=${seed} 1800s goal_kick=${gk}`);
  }
  console.log(`${label} TOTAL 4 seeds x 1800s goal_kick=${total}`);
}

main();
