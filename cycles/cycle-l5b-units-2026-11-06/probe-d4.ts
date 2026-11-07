import { Sim } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';
const f = loadFixture('/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json');
const r = new Sim(f.home, f.away, { seed: 42, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' }).run();
const bad = r.events.filter((e: any) => e.type === 'pass_failed' && ((e.leadX ?? 0) < 0 || (e.leadX ?? 0) > 110 || (e.leadY ?? 0) < 0 || (e.leadY ?? 0) > 68));
console.log('out-of-pitch pass_failed count:', bad.length);
for (const e of bad) console.log(JSON.stringify({ tick: e.tick, player: e.player, detail: e.detail, leadX: e.leadX, leadY: e.leadY }));
console.log('total pass_failed:', r.events.filter((e: any) => e.type === 'pass_failed').length);
