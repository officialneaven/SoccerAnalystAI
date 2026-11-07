// L5 NOT_REACHED-by-runSpeed breakdown (HARD gate §5.3) — runs the
// SCRATCH instrumented copy (scratch-l5-instr/, read-only logging
// added to resolvePassFlight) and verifies it reproduces the live
// A/B numbers digit-for-digit before trusting the breakdown.
// Classification (at resolve = at kick — runs freeze in flight):
//   sprint-run: live run (runKind non-null, runCarrier == passer)
//               with runSpeed sprint — rule (a) gave them sprint.
//   jog-run:    live run with runSpeed jog — rule (a) gave them jog.
//   no-live-run: no run, or runCarrier != passer — rule (a) gave jog.
// If the residual concentrates in jog-run receivers, the
// sprint-by-vNeed lever (§1.1) becomes MANDATORY next round.
import { Sim } from '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l5-velocity-2026-11-06/scratch-l5-instr/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l5-velocity-2026-11-06/scratch-l5-instr/src/fixtures.ts';
import fs from 'node:fs';

const LIVE = JSON.parse(fs.readFileSync('/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l5-velocity-2026-11-06/measure-l5-ab.json', 'utf8'));
const liveBySeed = new Map(LIVE.perSeed.map((s: any) => [s.seed, s]));
const f = loadFixture('/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l5-velocity-2026-11-06/scratch-l5-instr/fixtures-mu-vs-arsenal.json');

const out: any = { perSeed: [], reproduction: [] };
for (const seed of [42, 1, 2]) {
  const sim: any = new Sim(f.home, f.away, { seed, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });
  const r = sim.run();
  const cnt: Record<string, number> = {};
  for (const e of r.events) cnt[e.type] = (cnt[e.type] || 0) + 1;
  const goals = cnt['goal'] || 0, saves = cnt['save'] || 0;
  const head = {
    goals, shots: cnt['shot'] || 0, passes: cnt['pass'] || 0, passFail: cnt['pass_failed'] || 0,
    offsides: cnt['offside'] || 0, throwIn: cnt['throw_in'] || 0,
    notReached: r.events.filter((e: any) => e.type === 'pass_failed' && (e.detail ?? '').includes("receiver didn't reach landing")).length,
    clearance: cnt['clearance'] || 0,
    passPct: +((cnt['pass'] || 0) / ((cnt['pass'] || 0) + (cnt['pass_failed'] || 0))).toFixed(3),
    lockedSave: saves + goals ? +(saves / (saves + goals)).toFixed(3) : null,
  };
  const live = liveBySeed.get(seed);
  const repro = ['goals', 'shots', 'passes', 'passFail', 'offsides', 'throwIn', 'notReached', 'clearance', 'passPct', 'lockedSave']
    .every((k) => (head as any)[k] === live[k]);
  out.reproduction.push({ seed, digitForDigit: repro, head, live: { goals: live.goals, shots: live.shots, passes: live.passes, passFail: live.passFail, offsides: live.offsides, throwIn: live.throwIn, notReached: live.notReached, clearance: live.clearance, passPct: live.passPct, lockedSave: live.lockedSave } });
  const recs = sim.diagNotReached as { tick: number; receiver: string; runKind: string | null; runSpeed: string; liveRun: boolean }[];
  const cls = { sprintRun: 0, jogRun: 0, noLiveRun: 0 };
  for (const d of recs) {
    if (d.liveRun && d.runSpeed === 'sprint') cls.sprintRun += 1;
    else if (d.liveRun) cls.jogRun += 1;
    else cls.noLiveRun += 1;
  }
  out.perSeed.push({ seed, total: recs.length, ...cls, records: recs });
}
out.totals = {
  total: out.perSeed.reduce((a: number, s: any) => a + s.total, 0),
  sprintRun: out.perSeed.reduce((a: number, s: any) => a + s.sprintRun, 0),
  jogRun: out.perSeed.reduce((a: number, s: any) => a + s.jogRun, 0),
  noLiveRun: out.perSeed.reduce((a: number, s: any) => a + s.noLiveRun, 0),
};
console.log(JSON.stringify(out, null, 2));
fs.writeFileSync('/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l5-velocity-2026-11-06/measure-l5-breakdown.json', JSON.stringify(out, null, 2));
