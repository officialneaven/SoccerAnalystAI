// L5c mean-lead + exactDisp measurement (§5.1, exact-tick join).
// Mean lead of SUCCESSful receives, measured by stepping the LIVE
// engine tick by tick (same observation pattern as the §4.3 test):
// leadDist = dist(receiver at kick, flight target = lead point),
// exactDisp = receiver displacement kick tick -> resolve tick.
// Also reports the NOT_REACHED-independent flight stats and a
// headline reproduction check vs measure-l8-ab-headline-nopivot.json (same Sim, same
// seeds — must match digit-for-digit; a mismatch means the stepping
// diverged and the lead numbers are NOT trusted).
import { Sim } from '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l8-accel-ramp-2026-11-07/scratch-diag-v10/engine-nopivot/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l8-accel-ramp-2026-11-07/scratch-diag-v10/engine-nopivot/src/fixtures.ts';
import fs from 'node:fs';

const CYCLE = '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l8-accel-ramp-2026-11-07/scratch-diag-v10/';
const LIVE = JSON.parse(fs.readFileSync(CYCLE + 'measure-l8-ab-headline-nopivot.json', 'utf8'));
const liveBySeed = new Map(LIVE.perSeed.map((s: any) => [s.seed, s]));
const f = loadFixture('/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l8-accel-ramp-2026-11-07/scratch-diag-v10/engine-nopivot/fixtures-mu-vs-arsenal.json');

function stats(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b);
  const mean = s.length ? s.reduce((a, b) => a + b, 0) / s.length : 0;
  return { n: s.length, mean: +mean.toFixed(2), median: s.length ? s[Math.floor(s.length / 2)] : 0 };
}

const out: any = { perSeed: [], reproduction: [] };
for (const seed of [42, 1, 2]) {
  const sim: any = new Sim(f.home, f.away, { seed, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });
  sim.kickoff(0, 'home');
  sim.refreshTeamRoles(0);
  type Tracked = { target: any; targetName: string; startTick: number; kickX: number; kickY: number; leadDist: number; sprintRun: boolean; jogRun: boolean; liveRun: boolean };
  let active: Tracked | null = null;
  const succLead: number[] = [];
  const succLeadByState: Record<string, number[]> = { 'sprint-run': [], 'jog-run': [], 'no-live-run': [] };
  const succDisp: number[] = [];
  const succDispSprint: number[] = [];
  for (let tick = 1; tick <= 162000; tick++) {
    // Mirror Sim.run(): half-time rest at tick 81000 (+12 energy).
    // Omitting this diverged every seed's 2nd half (lead script v1:
    // reproduction False on 3/3 seeds) — the lead numbers were NOT
    // trusted. Fixed 2026-11-06; reproduction must be digit-for-digit.
    if (tick === 81000) {
      for (const p of sim.players) p.energy = Math.min(100, p.energy + 12);
    }
    const prevEvents = sim.events.length;
    sim.step(tick);
    const fl = sim.flight;
    const newEvents = sim.events.slice(prevEvents);
    if (active && (!fl || fl.startTick !== active.startTick)) {
      const ok = newEvents.some((e: any) => e.type === 'pass' && (e.detail ?? '').includes(`to ${active!.targetName}`));
      const flightTicks = tick - active.startTick;
      if (ok) {
        succLead.push(active.leadDist);
        succLeadByState[active.sprintRun ? 'sprint-run' : active.liveRun ? 'jog-run' : 'no-live-run'].push(active.leadDist);
        const d = Math.hypot(active.target.x - active.kickX, active.target.y - active.kickY);
        succDisp.push(d);
        if (active.sprintRun && flightTicks >= 30) succDispSprint.push(d);
      }
      active = null;
    }
    if (fl && fl.kind === 'pass' && fl.targetPlayer && (!active || active.startTick !== fl.startTick)) {
      const tp = fl.targetPlayer;
      const liveRun = tp.runKind !== null && tp.runPossSide === sim.possession && tp.runCarrier === fl.passer;
      active = {
        target: tp,
        targetName: tp.input.name,
        startTick: fl.startTick,
        kickX: tp.x,
        kickY: tp.y,
        leadDist: Math.hypot(fl.targetX - tp.x, fl.targetY - tp.y),
        sprintRun: liveRun && tp.runSpeed === 'sprint',
        jogRun: liveRun && tp.runSpeed !== 'sprint',
        liveRun,
      };
    }
  }
  // Headline reproduction vs measure-l8-ab-headline-nopivot.json (events of the same run).
  const cnt: Record<string, number> = {};
  for (const e of sim.events) cnt[e.type] = (cnt[e.type] || 0) + 1;
  const goals = cnt['goal'] || 0, saves = cnt['save'] || 0;
  const head = {
    goals, shots: cnt['shot'] || 0, passes: cnt['pass'] || 0, passFail: cnt['pass_failed'] || 0,
    offsides: cnt['offside'] || 0, throwIn: cnt['throw_in'] || 0,
    notReached: sim.events.filter((e: any) => e.type === 'pass_failed' && (e.detail ?? '').includes("receiver didn't reach landing")).length,
    clearance: cnt['clearance'] || 0,
    passPct: +((cnt['pass'] || 0) / ((cnt['pass'] || 0) + (cnt['pass_failed'] || 0))).toFixed(3),
    lockedSave: saves + goals ? +(saves / (saves + goals)).toFixed(3) : null,
  };
  const live = liveBySeed.get(seed);
  const repro = ['goals', 'shots', 'passes', 'passFail', 'offsides', 'throwIn', 'notReached', 'clearance', 'passPct', 'lockedSave']
    .every((k) => (head as any)[k] === live[k]);
  out.reproduction.push({ seed, digitForDigit: repro, head, live: { goals: live.goals, shots: live.shots, passes: live.passes, passFail: live.passFail, offsides: live.offsides, throwIn: live.throwIn, notReached: live.notReached, clearance: live.clearance, passPct: live.passPct, lockedSave: live.lockedSave } });
  const sprintStatic = succDispSprint.filter((d) => d < 1).length;
  out.perSeed.push({
    seed,
    meanLeadSuccess: stats(succLead),
    meanLeadByState: {
      'sprint-run': stats(succLeadByState['sprint-run']),
      'jog-run': stats(succLeadByState['jog-run']),
      'no-live-run': stats(succLeadByState['no-live-run']),
    },
    exactDispSuccess: stats(succDisp),
    sprintRunLong: {
      n: succDispSprint.length,
      mean: stats(succDispSprint).mean,
      staticN: sprintStatic,
      staticFrac: succDispSprint.length ? +(sprintStatic / succDispSprint.length).toFixed(3) : null,
    },
  });
}
// Pooled mean lead across seeds (recomputed from per-seed sums — means are rounded, so keep 2dp).
out.pooledMeanLead = +(
  out.perSeed.reduce((a: number, s: any) => a + s.meanLeadSuccess.mean * s.meanLeadSuccess.n, 0) /
  out.perSeed.reduce((a: number, s: any) => a + s.meanLeadSuccess.n, 0)
).toFixed(2);
console.log(JSON.stringify(out, null, 2));
fs.writeFileSync(CYCLE + 'measure-l8-ab-lead-nopivot.json', JSON.stringify(out, null, 2));
