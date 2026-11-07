// Diagnostic for the GK-distribution test failure after the vong-02
// receiver-jog change: replicate the test's seed scan, print every
// GK catch and what follows it within 300 ticks.
import { Sim } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';

const f = loadFixture('/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json');
for (const seed of [1, 7, 42, 2, 3]) {
  const r = new Sim(f.home, f.away, { seed, matchDurationSeconds: 1800, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' }).run();
  const catches = r.events.filter((e) => e.type === 'possession_change' && e.detail === 'GK caught save' && e.tick < r.totalTicks - 300);
  if (!catches.length) { console.log(`seed ${seed}: no qualifying catch`); continue; }
  console.log(`seed ${seed}: ${catches.length} catches, totalTicks ${r.totalTicks}`);
  for (const c of catches) {
    const gk = c.player!;
    const after = r.events.filter((e) => e.tick > c.tick && e.tick <= c.tick + 300 && (e.player === gk || (e.type === 'tackle' && (e.detail ?? '').includes(`vs ${gk}`))));
    const resolved = after.some((e) => (e.type === 'pass' || e.type === 'pass_failed') && e.player === gk);
    const tackled = after.some((e) => e.type === 'tackle');
    console.log(`  catch @${c.tick} ${gk} resolved=${resolved} tackled=${tackled} nextEvents:`, after.slice(0, 6).map((e) => `${e.type}@${e.tick}:${e.player ?? ''}:${(e.detail ?? '').slice(0, 60)}`).join(' | '));
  }
  break;
}
