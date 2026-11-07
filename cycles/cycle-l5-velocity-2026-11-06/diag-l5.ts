// DIAG-L5 — diagnosis of the L5 A/B failure (measurement only, never the live engine).
// Runs scratch-l5d (L5 instrumented) and scratch-pred (PRE instrumented) on seeds 42,1,2.
// Step 1: reproduce live numbers digit-for-digit (L5 vs measure-l5-ab.json; PRE vs DIAG-L4B table).
// Step 2: Q1–Q5 decomposition from the diag arrays. Writes diag-l5-raw.json; stdout is diag-l5.log.
import { Sim as SimL5 } from './scratch-l5d/src/sim.ts';
import { Sim as SimPRE } from './scratch-pred/src/sim.ts';
import { jogSpeedMS, sprintSpeedMS } from './scratch-l5d/src/pass.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';
import fs from 'node:fs';

const CYCLE = '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l5-velocity-2026-11-06/';
const f = loadFixture('/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json');
const SEEDS = [42, 1, 2];
const TARGET_RE = /to (.+?)(?: p=| intercepted by| receiver didn't reach| first touch lost| ball out of play|$)/;
function dist(a: { x: number; y: number }, b: { x: number; y: number }) { return Math.hypot(a.x - b.x, a.y - b.y); }
function band(v: number) { return v < 0.5 ? 'stand' : v < 2 ? 'low' : v < 5 ? 'mid' : 'high'; }
function stats(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b);
  const mean = s.length ? s.reduce((a, b) => a + b, 0) / s.length : 0;
  return { n: s.length, mean: +mean.toFixed(2), median: s.length ? s[Math.floor(s.length / 2)] : 0 };
}
function leadBucket(d: number) { return d < 1 ? '<1m' : d < 3 ? '1-3m' : d < 5 ? '3-5m' : d < 10 ? '5-10m' : '>10m'; }
function runStateOf(fl: any) { return fl.liveRun ? (fl.runSpeed === 'sprint' ? 'sprint-run' : 'jog-run') : 'no-live-run'; }

// ---------- run one seed on one scratch build ----------
function runOne(SimClass: any, seed: number) {
  const sim = new SimClass(f.home, f.away, { seed, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });
  const r = sim.run();
  const cnt: Record<string, number> = {};
  for (const e of r.events) cnt[e.type] = (cnt[e.type] || 0) + 1;
  const goals = cnt['goal'] || 0, saves = cnt['save'] || 0;
  const gkNames = [...f.home.players, ...f.away.players].filter((p: any) => p.position === 'GK').map((p: any) => p.name);
  const isToGK = (e: any) => (e.type === 'pass' || e.type === 'pass_failed') && gkNames.some((n: string) => (e.detail ?? '').includes(`to ${n}`));
  const toGK = r.events.filter(isToGK);
  const ownSucc = r.events.filter((e: any) => e.type === 'pass' && isToGK(e) && e.third === 'own').length;
  const oobLead = r.events.filter((e: any) => e.type === 'pass_failed' && (e.leadX! < 0 || e.leadX! > 110 || e.leadY! < 0 || e.leadY! > 68));
  const notReached = r.events.filter((e: any) => e.type === 'pass_failed' && (e.detail ?? '').includes("receiver didn't reach landing"));
  const clearEv = r.events.filter((e: any) => e.type === 'clearance');
  const clearP12 = clearEv.filter((e: any) => (e.detail ?? '').startsWith('under pressure')).length;
  const clearCorner = clearEv.filter((e: any) => (e.detail ?? '') === 'corner cleared').length;
  const through = r.playerMetrics.reduce((a: number, p: any) => a + p.passThrough, 0);
  // Stand / recvStatic by the TARGET_RE method, identical to measure-l5-ab.ts (reproduction only).
  const snaps = [...r.snapshots].sort((a, b) => a.tick - b.tick);
  const moveBand: Record<string, number> = { stand: 0, low: 0, mid: 0, high: 0 };
  let moveSamples = 0;
  for (let i = 1; i < snaps.length; i++) {
    const a = snaps[i - 1], b = snaps[i];
    if (b.tick - a.tick !== 30) continue;
    const mb = new Map(b.players.map((p: any) => [p.name, p]));
    for (const pa of a.players) { const pb = mb.get(pa.name); if (pb) { moveBand[band(dist(pa, pb) / 1)]++; moveSamples++; } }
  }
  const passRows: any[] = [];
  for (const e of r.events) {
    if (e.type !== 'pass') continue;
    const m = (e.detail || '').match(TARGET_RE);
    const target = m ? m[1] : null;
    const d = e.distance ?? null;
    if (!target || d === null) continue;
    const kickTick = e.tick - (d / 20) * 30;
    let sk: any = null, sr: any = null;
    for (const s of snaps) { if (s.tick <= kickTick) sk = s; if (s.tick <= e.tick) sr = s; }
    if (!sk || !sr) continue;
    const recvK = sk.players.find((p: any) => p.name === target);
    const recvR = sr.players.find((p: any) => p.name === target);
    if (!recvK || !recvR) continue;
    const opps = sr.players.filter((p: any) => p.side !== recvR.side);
    passRows.push({ seed, recvDisp: +dist(recvK, recvR).toFixed(1), nearOpp: +Math.min(...opps.map((p: any) => dist(recvR, p))).toFixed(1) });
  }
  // Q1 join: diagFlights (exact kick/resolve ticks) x snapshots — done here while snapshots are in memory.
  const diag = (r as any).diag;
  const snapTicks = snaps.map((s: any) => s.tick);
  const snapAt = (t: number) => {
    let lo = 0, hi = snapTicks.length - 1, ans = -1;
    while (lo <= hi) { const mid = (lo + hi) >> 1; if (snapTicks[mid] <= t) { ans = mid; lo = mid + 1; } else hi = mid - 1; }
    return ans < 0 ? null : snaps[ans];
  };
  const flightRows: any[] = [];
  for (const fl of diag.flights) {
    const sk = snapAt(fl.kickTick), sr = snapAt(fl.resolveTick);
    let recvDispSnap: number | null = null, nearOpp: number | null = null;
    if (sk && sr) {
      const rk = sk.players.find((p: any) => p.name === fl.receiver);
      const rr = sr.players.find((p: any) => p.name === fl.receiver);
      if (rk && rr) {
        recvDispSnap = +dist(rk, rr).toFixed(2);
        const opps = sr.players.filter((p: any) => p.side !== rr.side);
        nearOpp = +Math.min(...opps.map((p: any) => dist(rr, p))).toFixed(2);
      }
    }
    const exactDisp = (fl.recvX != null && fl.recvX1 != null)
      ? +Math.hypot(fl.recvX1 - fl.recvX, fl.recvY1 - fl.recvY).toFixed(2) : null;
    flightRows.push({
      seed, outcome: fl.outcome, receiver: fl.receiver, recvPos: fl.recvPos, recvRole: fl.recvRole,
      runKind: fl.runKind, runSpeed: fl.runSpeed, liveRun: fl.liveRun, branch: fl.branch,
      runState: runStateOf(fl), leadDist: +fl.leadDist.toFixed(2), leadBucket: leadBucket(fl.leadDist),
      wallClampedAtKick: fl.wallClampedAtKick, flightTicks: fl.flightTicks,
      sprintTicks: fl.sprintTicks, jogTicks: fl.jogTicks, walkTicks: fl.walkTicks,
      recvDispSnap, nearOpp, exactDisp, effType: fl.effType,
      recvPace: fl.recvPace, recvEnergy: fl.recvEnergy,
      kickTick: fl.kickTick, resolveTick: fl.resolveTick,
    });
  }
  // Downsample the per-tick second-last series to 1/s (decide ticks are multiples of 90, hence included).
  const slHome30 = diag.slHome.filter((_: number, i: number) => i % 30 === 0);
  const slAway30 = diag.slAway.filter((_: number, i: number) => i % 30 === 0);
  return {
    seed, goals, shots: cnt['shot'] || 0, passes: cnt['pass'] || 0, passFail: cnt['pass_failed'] || 0,
    passPct: cnt['pass'] + cnt['pass_failed'] ? +((cnt['pass'] || 0) / ((cnt['pass'] || 0) + (cnt['pass_failed'] || 0))).toFixed(3) : null,
    offsides: cnt['offside'] || 0, throwIn: cnt['throw_in'] || 0, corners: cnt['corner'] || 0,
    pens: cnt['penalty'] || 0, fouls: cnt['foul'] || 0, yellows: cnt['yellow_card'] || 0, reds: cnt['red_card'] || 0,
    saves, lockedSave: saves + goals ? +(saves / (saves + goals)).toFixed(3) : null,
    toGK: toGK.length, ownSucc, oobLead: oobLead.length, notReached: notReached.length,
    clearance: clearEv.length, clearP12, clearCorner, through,
    reachDiscountCount: (sim as any).reachDiscountCount ?? null,
    wallTargetClampCount: (sim as any).wallTargetClampCount ?? null,
    wallBackstopCount: (sim as any).wallBackstopCount ?? null,
    moveBand, moveSamples, passRows, flightRows,
    diag: { slHome30, slAway30, clearEvals: diag.clearEvals, offFlags: diag.offFlags, crossings: diag.crossings, shots: diag.shots, decides: diag.decides },
  };
}

console.log('=== DIAG-L5 run (scratch instrumented builds, seeds 42,1,2) ===');
const l5: any[] = [], pre: any[] = [];
for (const seed of SEEDS) {
  console.log(`-- L5 seed ${seed} ...`);
  l5.push(runOne(SimL5, seed));
  console.log(`-- PRE seed ${seed} ...`);
  pre.push(runOne(SimPRE, seed));
}

// ---------- REPRODUCTION (must be digit-for-digit before any decomposition is trusted) ----------
const ab = JSON.parse(fs.readFileSync(CYCLE + 'measure-l5-ab.json', 'utf8'));
let reproOk = true;
const L5_KEYS = ['goals', 'shots', 'passes', 'passFail', 'passPct', 'offsides', 'throwIn', 'notReached', 'clearance', 'clearP12', 'through', 'toGK', 'ownSucc', 'oobLead', 'reachDiscountCount', 'wallTargetClampCount', 'wallBackstopCount', 'lockedSave', 'saves'];
for (let i = 0; i < 3; i++) {
  for (const k of L5_KEYS) {
    if (l5[i][k] !== ab.perSeed[i][k]) { console.log(`L5 REPRO MISMATCH seed ${l5[i].seed} ${k}: diag=${l5[i][k]} live=${ab.perSeed[i][k]}`); reproOk = false; }
  }
}
const l5AllPasses = l5.flatMap((s) => s.passRows);
const l5FracStatic = +(l5AllPasses.filter((p) => p.recvDisp < 1).length / Math.max(l5AllPasses.length, 1)).toFixed(3);
const l5RecvDisp = stats(l5AllPasses.map((p) => p.recvDisp));
const l5Stand = +((l5.reduce((a, s) => a + s.moveBand.stand, 0)) / Math.max(l5.reduce((a, s) => a + s.moveSamples, 0), 1)).toFixed(3);
console.log(`L5 aggregates: fracRecvStatic=${l5FracStatic} (live ${ab.fracRecvStatic}), recvDisp median=${l5RecvDisp.median} mean=${l5RecvDisp.mean} (live ${ab.recvDisp.median}/${ab.recvDisp.mean}), stand=${l5Stand} (live ${ab.moveBandPct.stand})`);
if (l5FracStatic !== ab.fracRecvStatic || l5RecvDisp.median !== ab.recvDisp.median || l5Stand !== ab.moveBandPct.stand) { console.log('L5 REPRO MISMATCH on aggregates'); reproOk = false; }
const PRE_TABLE: Record<number, any> = {
  42: { offsides: 7, throwIn: 12, passPct: 0.756, passes: 830, passFail: 268, goals: 0, shots: 19, notReached: 0, clearance: 14 },
  1: { offsides: 4, throwIn: 4, passPct: 0.793, passes: 867, passFail: 226, goals: 2, shots: 27, notReached: 1, clearance: 4 },
  2: { offsides: 5, throwIn: 5, passPct: 0.777, passes: 814, passFail: 234, goals: 2, shots: 24, notReached: 0, clearance: 5 },
};
for (const s of pre) {
  for (const [k, v] of Object.entries(PRE_TABLE[s.seed])) {
    if ((s as any)[k] !== v) { console.log(`PRE REPRO MISMATCH seed ${s.seed} ${k}: diag=${(s as any)[k]} published=${v}`); reproOk = false; }
  }
}
const preAllPasses = pre.flatMap((s) => s.passRows);
const preFracStatic = +(preAllPasses.filter((p) => p.recvDisp < 1).length / Math.max(preAllPasses.length, 1)).toFixed(3);
const preRecvDisp = stats(preAllPasses.map((p) => p.recvDisp));
const preStand = +((pre.reduce((a, s) => a + s.moveBand.stand, 0)) / Math.max(pre.reduce((a, s) => a + s.moveSamples, 0), 1)).toFixed(3);
console.log(`PRE aggregates (fresh, same snapshot method; published 10-seed means were 45.0%/59.4%/median 0): stand=${preStand}, fracRecvStatic=${preFracStatic}, recvDisp median=${preRecvDisp.median} mean=${preRecvDisp.mean}, n=${preAllPasses.length}`);
console.log(`REPRODUCTION: ${reproOk ? 'PASS — all per-seed headline metrics digit-for-digit (L5 vs measure-l5-ab.json; PRE vs DIAG-L4B table)' : 'FAIL — see mismatches above; decomposition below is NOT trusted'}`);

// ================= Q1 — recvStatic worse under L5 =================
console.log('\n=== Q1 — receiver static in flight (SUCCESS flights only; snapshot method, exact ticks) ===');
function q1(rows: any[], label: string) {
  const succ = rows.filter((r) => r.outcome === 'SUCCESS');
  console.log(`-- ${label}: ${succ.length} successful receives`);
  for (const rs of ['sprint-run', 'jog-run', 'no-live-run']) {
    const g = succ.filter((r) => r.runState === rs);
    if (!g.length) { console.log(`   ${rs}: n=0`); continue; }
    const snapStatic = g.filter((r) => r.recvDispSnap != null && r.recvDispSnap < 1).length;
    const exactStatic = g.filter((r) => r.exactDisp != null && r.exactDisp < 1).length;
    const snapN = g.filter((r) => r.recvDispSnap != null).length;
    console.log(`   ${rs}: n=${g.length} (${(100 * g.length / succ.length).toFixed(1)}%) snapStatic=${snapStatic}/${snapN} (${(100 * snapStatic / Math.max(snapN, 1)).toFixed(1)}%) exactStatic=${exactStatic}/${g.length} (${(100 * exactStatic / g.length).toFixed(1)}%) meanRecvDispSnap=${stats(g.filter((r) => r.recvDispSnap != null).map((r) => r.recvDispSnap)).mean} meanExactDisp=${stats(g.map((r) => r.exactDisp)).mean} meanLead=${stats(g.map((r) => r.leadDist)).mean}`);
  }
  console.log(`   by role:`);
  for (const role of ['Attack', 'Progress', 'BuildUp', 'M2']) {
    const g = succ.filter((r) => r.recvRole === role);
    if (!g.length) continue;
    const ss = g.filter((r) => r.recvDispSnap != null && r.recvDispSnap < 1).length;
    const sn = g.filter((r) => r.recvDispSnap != null).length;
    console.log(`     ${role}: n=${g.length} snapStatic=${ss}/${sn} (${(100 * ss / Math.max(sn, 1)).toFixed(1)}%) meanLead=${stats(g.map((r) => r.leadDist)).mean} meanExactDisp=${stats(g.map((r) => r.exactDisp)).mean}`);
  }
  console.log(`   by lead bucket:`);
  for (const b of ['<1m', '1-3m', '3-5m', '5-10m', '>10m']) {
    const g = succ.filter((r) => r.leadBucket === b);
    if (!g.length) continue;
    const ss = g.filter((r) => r.recvDispSnap != null && r.recvDispSnap < 1).length;
    const sn = g.filter((r) => r.recvDispSnap != null).length;
    console.log(`     ${b}: n=${g.length} snapStatic=${ss}/${sn} (${(100 * ss / Math.max(sn, 1)).toFixed(1)}%) meanExactDisp=${stats(g.map((r) => r.exactDisp)).mean}`);
  }
  const clamped = succ.filter((r) => r.wallClampedAtKick);
  const unclamped = succ.filter((r) => !r.wallClampedAtKick);
  for (const [nm, g] of [['wall-clamped-at-kick', clamped], ['not-clamped', unclamped]] as const) {
    if (!g.length) { console.log(`   ${nm}: n=0`); continue; }
    const ss = g.filter((r) => r.recvDispSnap != null && r.recvDispSnap < 1).length;
    const sn = g.filter((r) => r.recvDispSnap != null).length;
    console.log(`   ${nm}: n=${g.length} snapStatic=${ss}/${sn} (${(100 * ss / Math.max(sn, 1)).toFixed(1)}%) meanLead=${stats(g.map((r) => r.leadDist)).mean}`);
  }
  // Kick-time run-state distribution over ALL flights (not just SUCCESS).
  const all = rows;
  console.log(`   kick-time run-state (ALL flights n=${all.length}): ` + ['sprint-run', 'jog-run', 'no-live-run'].map((rs) => `${rs}=${all.filter((r) => r.runState === rs).length}`).join(', '));
  console.log(`   kick-time runKind (ALL flights): ` + [...new Set(all.map((r) => String(r.runKind)))].map((k) => `${k}=${all.filter((r) => String(r.runKind) === k).length}`).join(', '));
}
q1(l5.flatMap((s) => s.flightRows), 'L5');
q1(pre.flatMap((s) => s.flightRows), 'PRE');

// ================= Q2 — offsides despite the wall =================
console.log('\n=== Q2 — offside flags (v2 classifier; identity dFlag = runnerMove - lineDrop - dIssue) ===');
function q2(runs: any[], label: string) {
  const flags = runs.flatMap((s) => s.diag.offFlags.map((fl: any) => ({ ...fl, seed: s.seed })));
  console.log(`-- ${label}: ${flags.length} flags`);
  const byRole: Record<string, number> = {};
  for (const fl of flags) byRole[fl.role] = (byRole[fl.role] || 0) + 1;
  console.log(`   by role: ${JSON.stringify(byRole)}`);
  const byBranch: Record<string, number> = {};
  for (const fl of flags) {
    const b = fl.liveRun?.branch ?? (fl.prevRuns.length ? fl.prevRuns[fl.prevRuns.length - 1].branch + '(prev)' : 'none');
    byBranch[b] = (byBranch[b] || 0) + 1;
  }
  console.log(`   by run branch: ${JSON.stringify(byBranch)}`);
  // Classifier.
  const classes: Record<string, any[]> = {};
  let maxIdDev = 0;
  for (const fl of flags) {
    const lr = fl.liveRun;
    const lastCross = fl.lastCrossing;
    const flightCross = lastCross && lastCross.duringFlight && (fl.tick - lastCross.tick) <= 120;
    // Crossing-run: the run live when the receiver crossed the line (from
    // prevRuns + liveRun), NOT the run live at flag time (often a retreat
    // run issued AFTER the crossing). Identity (exact algebra):
    //   dFlag = runnerMove - lineDrop - dIssue
    // where dIssue = slIssue - attackXIssue, runnerMove = attackXFlag - attackXIssue,
    // lineDrop = slFlag - slIssue (NEGATIVE = line retreated toward own goal).
    let crossRun: any = null;
    if (lastCross) {
      const cands = [...((fl.prevRuns as any[]) ?? []), ...(lr ? [lr] : [])];
      for (const r of cands) {
        if (r.issueTick <= lastCross.tick && (r.endTick == null || r.endTick >= lastCross.tick)) crossRun = r;
      }
      if (!crossRun) {
        const before = cands.filter((r: any) => r.issueTick <= lastCross.tick);
        if (before.length) crossRun = before[before.length - 1];
      }
    }
    let cls: string;
    if (lr && typeof lr.branch === 'string' && lr.branch.startsWith('retreat')) cls = 'RETREAT_SLOW';
    else if (flightCross) cls = 'FLIGHT_CROSS';
    else if (crossRun && crossRun.dIssue < 0) cls = 'ALREADY_BEYOND';
    else if (crossRun) {
      const lineDrop = fl.secondLast - crossRun.slIssue;
      const runnerMove = fl.attackX - crossRun.attackXIssue;
      const dFlag = fl.attackX - fl.secondLast;
      const dev = Math.abs(dFlag - (runnerMove - lineDrop - crossRun.dIssue));
      if (dev > maxIdDev) maxIdDev = dev;
      if (lineDrop < -0.5 && runnerMove <= 0.5) cls = 'LINE_DROP';
      else if (runnerMove > 0.5 && lineDrop >= -0.5) cls = 'RUNNER';
      else if (runnerMove > 0.5 && lineDrop < -0.5) cls = 'JOINT_BOTH';
      else cls = 'JOINT_NEITHER';
      (fl as any)._lineDrop = +lineDrop.toFixed(2);
      (fl as any)._runnerMove = +runnerMove.toFixed(2);
      (fl as any)._dFlag = +dFlag.toFixed(2);
    } else cls = 'NO_LIVE_RUN';
    (classes[cls] ??= []).push(fl);
  }
  console.log(`   identity max deviation (flags with liveRun): ${maxIdDev.toFixed(3)}m (must be ~0; >0.05m means the decomposition is unreliable)`);
  for (const [cls, g] of Object.entries(classes)) {
    const roles: Record<string, number> = {};
    for (const fl of g) roles[fl.role] = (roles[fl.role] || 0) + 1;
    const withRun = g.filter((fl) => fl.liveRun).length;
    const clampedAtIssue = g.filter((fl) => fl.liveRun?.clampedAtIssue).length;
    const backstopSince = g.filter((fl) => fl.liveRun && fl.backstopTick != null && fl.backstopTick >= fl.liveRun.issueTick).length;
    const flightAtFlag = g.filter((fl) => fl.lastCrossing?.duringFlight).length;
    console.log(`   ${cls}: n=${g.length} roles=${JSON.stringify(roles)} withLiveRun=${withRun} clampedAtIssue=${clampedAtIssue} backstopSinceIssue=${backstopSince} lastCrossingDuringFlight=${flightAtFlag}`);
    if (cls === 'RUNNER' || cls === 'JOINT_BOTH' || cls === 'ALREADY_BEYOND' || cls === 'LINE_DROP') {
      const dIssues = g.filter((fl) => fl.liveRun).map((fl) => fl.liveRun.dIssue);
      const lineDrops = g.filter((fl) => fl._lineDrop != null).map((fl) => fl._lineDrop);
      const runnerMoves = g.filter((fl) => fl._runnerMove != null).map((fl) => fl._runnerMove);
      console.log(`       dIssue median=${stats(dIssues).median} mean=${stats(dIssues).mean} | lineDrop median=${lineDrops.length ? stats(lineDrops).median : 'n/a'} | runnerMove median=${runnerMoves.length ? stats(runnerMoves).median : 'n/a'}`);
    }
  }
  const noRun = classes['NO_LIVE_RUN'] ?? [];
  for (const fl of noRun) {
    console.log(`   NO_LIVE_RUN detail: seed ${fl.seed} tick ${fl.tick} ${fl.receiver} ${fl.role} lastCrossing=${fl.lastCrossing ? `tick ${fl.lastCrossing.tick} (dt=${fl.tick - fl.lastCrossing.tick}, duringFlight=${fl.lastCrossing.duringFlight}, margin=${fl.lastCrossing.margin})` : 'none'}`);
  }
  const crossings = runs.flatMap((s) => s.diag.crossings.map((c: any) => ({ ...c, seed: s.seed })));
  const crossFlight = crossings.filter((c: any) => c.duringFlight).length;
  console.log(`   crossings total=${crossings.length} (duringFlight=${crossFlight}); flags=${flags.length}`);
}
q2(l5, 'L5');
q2(pre, 'PRE');

// ================= Q3 — shots =================
console.log('\n=== Q3 — shots by source ===');
function q3(runs: any[], label: string) {
  const shots = runs.flatMap((s) => s.diag.shots.map((sh: any) => ({ ...sh, seed: s.seed })));
  console.log(`-- ${label}: ${shots.length} shot launches (events say ${runs.reduce((a, s) => a + s.shots, 0)} 'shot' events)`);
  const byKind: Record<string, number> = {};
  for (const sh of shots) byKind[sh.shotKind] = (byKind[sh.shotKind] || 0) + 1;
  console.log(`   by kind: ${JSON.stringify(byKind)}`);
  const byRole: Record<string, number> = {};
  for (const sh of shots) byRole[sh.role] = (byRole[sh.role] || 0) + 1;
  console.log(`   by shooter role: ${JSON.stringify(byRole)}`);
  const thr = shots.filter((sh) => sh.receiptThrough === true);
  const thr90 = thr.filter((sh) => sh.ticksSinceThrough != null && sh.ticksSinceThrough <= 90);
  const pass90 = shots.filter((sh) => sh.receiptThrough === false && sh.ticksSinceReceipt <= 90);
  const other = shots.filter((sh) => !(sh.receiptThrough === true && sh.ticksSinceThrough != null && sh.ticksSinceThrough <= 90) && !(sh.receiptThrough === false && sh.ticksSinceReceipt <= 90));
  console.log(`   receipt context: after through-ball (<=90 ticks)=${thr90.length} | after other pass (<=90 ticks)=${pass90.length} | other (dribble/carry/loose/restart/old receipt)=${other.length}`);
  const distB: Record<string, number> = {};
  for (const sh of shots) distB[sh.distToGoal < 16 ? '<16m' : sh.distToGoal < 30 ? '16-30m' : '>30m'] = (distB[sh.distToGoal < 16 ? '<16m' : sh.distToGoal < 30 ? '16-30m' : '>30m'] || 0) + 1;
  console.log(`   by distance to goal: ${JSON.stringify(distB)}`);
  const decides = runs.flatMap((s) => s.diag.decides.map((d: any) => ({ ...d, seed: s.seed })));
  const inBox = decides.filter((d) => d.canShoot);
  const inLong = decides.filter((d) => !d.canShoot && d.canLongShoot);
  const inNone = decides.filter((d) => !d.canShoot && !d.canLongShoot);
  console.log(`   decide exposure: in box-shot range=${inBox.length} (launched=${inBox.filter((d) => d.shotLaunched).length}, ${(100 * inBox.filter((d) => d.shotLaunched).length / Math.max(inBox.length, 1)).toFixed(1)}%) | long-shot range only=${inLong.length} (launched=${inLong.filter((d) => d.shotLaunched).length}) | out of range=${inNone.length} (launched=${inNone.filter((d) => d.shotLaunched).length}) | total decides=${decides.length}`);
  console.log(`   passes completed/match=${(runs.reduce((a, s) => a + s.passes, 0) / runs.length).toFixed(1)}, pass% pooled=${(runs.reduce((a, s) => a + s.passes, 0) / Math.max(runs.reduce((a, s) => a + s.passes + s.passFail, 0), 1)).toFixed(3)}, through/match=${(runs.reduce((a, s) => a + s.through, 0) / runs.length).toFixed(1)}`);
}
q3(l5, 'L5');
q3(pre, 'PRE');

// ================= Q4 — shouldClear by possession source =================
console.log('\n=== Q4 — shouldClear decomposition (L4B joint method) + by possession source ===');
const RESTART = new Set(['throw_in', 'goal kick', 'corner', 'free_kick', 'indirect free kick', 'kickoff', 'dropped ball', 'penalty']);
const TURNOVER = new Set(['tackle won', 'intercepted', 'failed pass', "receiver didn't reach landing", 'first touch lost', 'loose ball won', 'corner cleared', 'save caught']);
function srcOf(reason: string) { return RESTART.has(reason) ? 'restart' : TURNOVER.has(reason) ? 'turnover' : 'other'; }
function q4(runs: any[], label: string) {
  const evals = runs.flatMap((s) => s.diag.clearEvals.map((e: any) => ({ ...e, seed: s.seed })));
  const trues = evals.filter((e) => e.result);
  const clearEv = runs.reduce((a, s) => a + s.clearance, 0);
  console.log(`-- ${label}: evals=${evals.length} TRUE=${trues.length} (clearance events=${clearEv}; TRUE-vs-events ${trues.length === clearEv ? 'MATCH' : 'MISMATCH — investigate'})`);
  const c1 = evals.filter((e) => e.cBackLine && e.cOwnThird);
  const c2 = c1.filter((e) => e.cNotRestart);
  const c3 = c2.filter((e) => e.cHasNear);
  const c4 = c3.filter((e) => e.cPressed);
  const c5 = c4.filter((e) => e.cShaky);
  const p = (a: number, b: number) => b ? (a / b).toFixed(3) : 'n/a';
  console.log(`   joint: P(defender∧ownThird)=${p(c1.length, evals.length)} (${c1.length}/${evals.length}) | P(notTaker|prev)=${p(c2.length, c1.length)} | P(hasNear|prev)=${p(c3.length, c2.length)} | P(pressed|prev)=${p(c4.length, c3.length)} | P(shaky|prev)=${p(c5.length, c4.length)} | P(TRUE|all5)=${p(trues.length, c5.length)}`);
  const shaky = evals.filter((e) => e.cShaky);
  console.log(`   shaky (passProb<0.80) overall: ${shaky.length}/${evals.length} (${p(shaky.length, evals.length)}); mean passDist of shaky=${stats(shaky.map((e) => e.passDist)).mean}m vs non-shaky=${stats(evals.filter((e) => !e.cShaky).map((e) => e.passDist)).mean}m; mean targetPressure shaky=${stats(shaky.map((e) => e.targetPressure)).mean} vs non-shaky=${stats(evals.filter((e) => !e.cShaky).map((e) => e.targetPressure)).mean}`);
  for (const src of ['restart', 'turnover', 'other']) {
    const g = evals.filter((e) => srcOf(e.possGainReason) === src);
    const t = g.filter((e) => e.result);
    console.log(`   source ${src}: evals=${g.length} TRUE=${t.length} (${p(t.length, g.length)})`);
  }
  const byReason: Record<string, number> = {};
  for (const e of trues) byReason[e.possGainReason] = (byReason[e.possGainReason] || 0) + 1;
  console.log(`   TRUE by possession-gain reason: ${JSON.stringify(byReason)}`);
  console.log(`   throw-in events/match=${(runs.reduce((a, s) => a + s.throwIn, 0) / runs.length).toFixed(1)} (per seed ${runs.map((s) => s.throwIn).join('/')})`);
}
q4(l5, 'L5');
q4(pre, 'PRE');
console.log('   (L4 reference, from DIAG-L4: clearance 74/63/49, shouldClear 182 vs PRE 21 over 3 seeds)');

// ================= Q5 — verify the passing numbers =================
console.log('\n=== Q5 — verify NOT_REACHED=0, rule (c) never firing, save small-n ===');
function q5(runs: any[], label: string) {
  const rows = runs.flatMap((s) => s.flightRows);
  const outcomes: Record<string, number> = {};
  for (const r of rows) outcomes[r.outcome] = (outcomes[r.outcome] || 0) + 1;
  console.log(`-- ${label}: flight outcomes (n=${rows.length}): ${JSON.stringify(outcomes)}; event-stream NOT_REACHED=${runs.reduce((a, s) => a + s.notReached, 0)}`);
  // vNeed vs execution speeds (exact helpers from pass.ts, matching movePlayer).
  let vNeedGtJog = 0, vNeedGtSprint = 0, vNeedGtJogSucc = 0, vNeedGtJogSprintRun = 0;
  const byRunState: Record<string, { n: number; sprintShare: number[]; vNeedGtJog: number }> = {};
  for (const r of rows) {
    if (r.flightTicks <= 0) continue;
    const tFlight = r.flightTicks / 30;
    const vNeed = (r.leadDist - 3.0) / tFlight;
    // NOTE: jogSpeedMS/sprintSpeedMS return m/TICK (movePlayer per-tick
    // displacement), not m/s — x30 converts to true m/s. (This is the same
    // units error that collapses the L5 leads; see DIAG-L5.md Q1.)
    const vJog = jogSpeedMS(r.recvPace, r.recvEnergy, false) * 30;
    const vSprint = sprintSpeedMS(r.recvPace, r.recvEnergy, false) * 30;
    const gtJog = vNeed > vJog, gtSprint = vNeed > vSprint;
    if (gtJog) vNeedGtJog++;
    if (gtSprint) vNeedGtSprint++;
    if (gtJog && r.outcome === 'SUCCESS') vNeedGtJogSucc++;
    if (gtJog && r.outcome === 'SUCCESS' && r.runState === 'sprint-run') vNeedGtJogSprintRun++;
    const bs = (byRunState[r.runState] ??= { n: 0, sprintShare: [], vNeedGtJog: 0 });
    bs.n++;
    bs.sprintShare.push(r.sprintTicks / Math.max(r.flightTicks, 1));
    if (gtJog) bs.vNeedGtJog++;
  }
  console.log(`   vNeed > vJog: ${vNeedGtJog} flights (of these, SUCCESS=${vNeedGtJogSucc}, of which sprint-run=${vNeedGtJogSprintRun}); vNeed > vSprint: ${vNeedGtSprint} flights`);
  for (const [rs, b] of Object.entries(byRunState)) {
    console.log(`   ${rs}: n=${b.n} mean sprint-tick share in flight=${stats(b.sprintShare).mean} vNeed>vJog=${b.vNeedGtJog}`);
  }
  console.log(`   reachDiscountCount=${runs.reduce((a, s) => a + (s.reachDiscountCount ?? 0), 0)} (per seed ${runs.map((s) => s.reachDiscountCount ?? 'n/a').join('/')})`);
  const saves = runs.reduce((a, s) => a + s.saves, 0), goals = runs.reduce((a, s) => a + s.goals, 0);
  console.log(`   saves/goals per seed: ${runs.map((s) => `${s.saves}/${s.goals}`).join(', ')} (pooled ${saves}/${goals}, lockedSave=${(saves / Math.max(saves + goals, 1)).toFixed(3)} — SMALL-n: only ${saves + goals} on-target events in 3 matches)`);
}
q5(l5, 'L5');
q5(pre, 'PRE');

// ---------- raw dump ----------
const raw = {
  meta: { build: 'diag-l5', seeds: SEEDS, reproOk, generated: new Date().toISOString() },
  l5: l5.map((s) => ({ ...s, diag: { ...s.diag } })),
  pre: pre.map((s) => ({ ...s, diag: { ...s.diag } })),
};
fs.writeFileSync(CYCLE + 'diag-l5-raw.json', JSON.stringify(raw));
console.log(`\nraw written: ${CYCLE}diag-l5-raw.json (${(fs.statSync(CYCLE + 'diag-l5-raw.json').size / 1048576).toFixed(2)} MB)`);
console.log('DONE diag-l5');
