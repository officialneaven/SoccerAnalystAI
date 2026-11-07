// L4 A/B: post-L4 (line-gated Attack + boundary-aware lead) on seeds 42,1,2.
// Extends the L3 measure-ab.ts with throw-in counts (guard [4, 12]).
// Pre-implement baselines (from L3 CYCLE.md + QC-1 N2):
//   toGK 1/1/2, ownSucc 1/1/2, oobLead 56/65/59,
//   pass% 0.756/0.793/0.777, offsides 7/4/5, throw-in 12/4/5.
import { Sim } from '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-offball-l4-2026-11-04/pre-check/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-offball-l4-2026-11-04/pre-check/src/fixtures.ts';

const f = loadFixture('/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-offball-l4-2026-11-04/pre-check/fixtures-mu-vs-arsenal.json');
const gkNames = [...f.home.players, ...f.away.players].filter((p: any) => p.position === 'GK').map((p: any) => p.name);
const isToGK = (e: any) => (e.type === 'pass' || e.type === 'pass_failed') && gkNames.some((n: string) => (e.detail ?? '').includes(`to ${n}`));

for (const seed of [42, 1, 2]) {
  const r = new Sim(f.home, f.away, { seed, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' }).run();
  const cnt: Record<string, number> = {};
  for (const e of r.events) cnt[e.type] = (cnt[e.type] || 0) + 1;
  const toGK = r.events.filter(isToGK);
  const ownSucc = r.events.filter((e: any) => e.type === 'pass' && isToGK(e) && e.third === 'own').length;
  const fromFinal = toGK.filter((e: any) => e.third === 'final').length;
  const oobLead = r.events.filter((e: any) => e.type === 'pass_failed' && (e.leadX! < 0 || e.leadX! > 110 || e.leadY! < 0 || e.leadY! > 68));
  const goals = cnt['goal'] || 0, saves = cnt['save'] || 0;
  console.log(JSON.stringify({ seed, toGK: toGK.length, ownSucc, fromFinal, oobLead: oobLead.length, throwIn: cnt['throw_in'] || 0, goals, shots: cnt['shot'] || 0, passes: cnt['pass'] || 0, passFail: cnt['pass_failed'] || 0, passPct: +((cnt['pass'] || 0) / ((cnt['pass'] || 0) + (cnt['pass_failed'] || 0))).toFixed(3), offsides: cnt['offside'] || 0, lockedSave: saves + goals ? +(saves / (saves + goals)).toFixed(3) : null }));
}
