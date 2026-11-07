// Vong 07 diagnosis (NOT an engine change): classify how every GK catch
// resolves within 300 ticks, on the exact test seeds [1,7,42,2,3] @1800s
// plus full 10 seeds @5400s. Question from vong 06: why could a GK
// "hold >300 ticks" under a diverged trajectory when decide() runs
// every 90 ticks and a GK never takes the dribble-only roll?
import { Sim } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';
import fs from 'node:fs';

const fixture = loadFixture('/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json');
function run(seed: number, seconds: number) {
  return new Sim(fixture.home, fixture.away, { seed, matchDurationSeconds: seconds, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' }).run();
}
function classify(r: any, seed: number, seconds: number) {
  const out: any[] = [];
  const catches = r.events.filter((e: any) => e.type === 'possession_change' && e.detail === 'GK caught save');
  for (const c of catches) {
    if (c.tick >= r.totalTicks - 300) { out.push({ seed, seconds, tick: c.tick, gk: c.player, resolution: 'excluded-near-end' }); continue; }
    const win = r.events.filter((e: any) => e.tick > c.tick && e.tick <= c.tick + 300);
    const pass = win.find((e: any) => e.player === c.player && (e.type === 'pass' || e.type === 'pass_failed'));
    const tackled = win.find((e: any) => e.type === 'tackle' && (e.detail ?? '').includes(`vs ${c.player}`));
    const offside = win.find((e: any) => e.type === 'offside' && e.player !== c.player);
    const corner8 = win.find((e: any) => e.type === 'gk_8s_corner');
    const possChange = win.find((e: any) => e.type === 'possession_change');
    let resolution = 'UNRESOLVED>300';
    if (pass) resolution = `pass@${pass.tick - c.tick}`;
    else if (tackled) resolution = `tackled@${tackled.tick - c.tick}`;
    else if (offside) resolution = `offside-flag@${offside.tick - c.tick} (target ${offside.player}, indirect FK to opponents: GK no longer carrier but test counts it unresolved)`;
    else if (corner8) resolution = `gk_8s_corner@${corner8.tick - c.tick}`;
    else if (possChange) resolution = `possession_change@${possChange.tick - c.tick}: ${possChange.detail}`;
    out.push({ seed, seconds, tick: c.tick, gk: c.player, resolution });
  }
  return out;
}
const rows: any[] = [];
for (const seed of [1, 7, 42, 2, 3]) rows.push(...classify(run(seed, 1800), seed, 1800));
for (const seed of [42, 1, 2, 3, 4, 5, 6, 7, 8, 9]) rows.push(...classify(run(seed, 5400), seed, 5400));
const summary: Record<string, number> = {};
for (const r of rows) {
  const k = r.resolution.startsWith('pass@') ? 'pass' : r.resolution.startsWith('tackled@') ? 'tackled' : r.resolution.startsWith('offside-flag') ? 'offside-flag' : r.resolution.startsWith('gk_8s_corner') ? 'gk_8s_corner' : r.resolution.startsWith('possession_change') ? 'other-possession-change' : r.resolution;
  summary[k] = (summary[k] ?? 0) + 1;
}
console.log(JSON.stringify({ rows, summary }, null, 2));
fs.writeFileSync('/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-8h-video-compare-2026-11-02/vong07-gk-diag.json', JSON.stringify({ rows, summary }, null, 2));
