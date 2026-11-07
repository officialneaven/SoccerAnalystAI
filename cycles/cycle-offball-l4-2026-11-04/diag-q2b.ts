// Q2 follow-up: full predecessor distribution for ALL throw-ins + clearance
// totals + clearances taken near the touchline (kick y <= 5 or >= 63).
// Same scratch builds, same config as diag-all.ts.
import { Sim as SimL4 } from '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-offball-l4-2026-11-04/scratch-l4-instr/src/sim.ts';
import { Sim as SimPre } from '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-offball-l4-2026-11-04/scratch-pre/src/sim.ts';
import { Sim as SimP2 } from '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-offball-l4-2026-11-04/scratch-p2only/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';

const f = loadFixture('/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json');
const nearTl = (y: number) => y <= 5 || y >= 63;

for (const [build, Sim] of [['L4-instr', SimL4], ['PRE', SimPre], ['P2-only', SimP2]] as Array<[string, any]>) {
  for (const seed of [42, 1, 2]) {
    const r = new Sim(f.home, f.away, { seed, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' }).run();
    const evs = r.events;
    const clearances = evs.filter((e: any) => e.type === 'clearance');
    const clearTl = clearances.filter((e: any) => nearTl(e.y)).length;
    const tiIdx = evs.map((e: any, i: number) => (e.type === 'throw_in' ? i : -1)).filter((i: number) => i >= 0);
    const predDist: Record<string, number> = {};
    const predDetail: Record<string, number> = {};
    for (const i of tiIdx) {
      const p = i > 0 ? evs[i - 1] : null;
      const k = p ? p.type : 'NONE';
      predDist[k] = (predDist[k] || 0) + 1;
      if (p && p.type === 'clearance') predDetail['clearance'] = (predDetail['clearance'] || 0) + 1;
    }
    console.log(JSON.stringify({ build, seed, throwIn: tiIdx.length, clearances: clearances.length, clearTl, predDist, exitRate: clearances.length ? +(tiIdx.length / clearances.length).toFixed(3) : null }));
  }
}
