// diag-l4b.ts — 3 phép đo mới sau chẩn đoán L4 (chỉ đo, không sửa engine live).
// Reads scratch builds ONLY (cycle-diag-l4b-2026-11-05/scratch-l4b + scratch-preb).
// Config giống hệt measure-l4-ab: fixture MU–Arsenal, 5400s, 30 ticks/s, seeds 42/1/2.
// Phương pháp bắt buộc: bản instrumented phải tái tạo đúng số L4/PRE từng chữ số
// trước khi tin số đo mới.
import { Sim as SimL4b } from '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-diag-l4b-2026-11-05/scratch-l4b/src/sim.ts';
import { Sim as SimPreb } from '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-diag-l4b-2026-11-05/scratch-preb/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';
import { writeFileSync } from 'node:fs';

const f = loadFixture('/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json');
const SEEDS = [42, 1, 2];
const CFG: any = { matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' };
const gkNames = [...f.home.players, ...f.away.players].filter((p: any) => p.position === 'GK').map((p: any) => p.name);
const isToGK = (e: any) => (e.type === 'pass' || e.type === 'pass_failed') && gkNames.some((n: string) => (e.detail ?? '').includes(`to ${n}`));

function failMode(e: any): string {
  const d: string = e.detail ?? '';
  if (d.includes('ball out of play')) return 'OOB';
  if (e.interceptedBy) return 'INTERCEPTED';
  if (d.includes("didn't reach")) return 'NOT_REACHED';
  if (d.includes('first touch lost')) return 'CONTROL_LOST';
  if (d.includes('err=')) return 'KICK_FAILED';
  return 'OTHER';
}

function abMetrics(r: any) {
  const evs = r.events;
  const cnt: Record<string, number> = {};
  for (const e of evs) cnt[e.type] = (cnt[e.type] || 0) + 1;
  const toGK = evs.filter(isToGK);
  const ownSucc = evs.filter((e: any) => e.type === 'pass' && isToGK(e) && e.third === 'own').length;
  const fromFinal = toGK.filter((e: any) => e.third === 'final').length;
  const oobLead = evs.filter((e: any) => e.type === 'pass_failed' && (e.leadX! < 0 || e.leadX! > 110 || e.leadY! < 0 || e.leadY! > 68));
  const goals = cnt['goal'] || 0, saves = cnt['save'] || 0;
  const fm: Record<string, number> = {};
  for (const e of evs.filter((x: any) => x.type === 'pass_failed')) { const k = failMode(e); fm[k] = (fm[k] || 0) + 1; }
  return {
    toGK: toGK.length, ownSucc, fromFinal, oobLead: oobLead.length,
    throwIn: cnt['throw_in'] || 0, clearance: cnt['clearance'] || 0,
    goals, shots: cnt['shot'] || 0, passes: cnt['pass'] || 0, passFail: cnt['pass_failed'] || 0,
    passPct: +((cnt['pass'] || 0) / ((cnt['pass'] || 0) + (cnt['pass_failed'] || 0))).toFixed(3),
    offsides: cnt['offside'] || 0, lockedSave: saves + goals ? +(saves / (saves + goals)).toFixed(3) : null,
    fm,
  };
}

// ---------- M1: Attack-flag classification ----------
const slAt = (series: number[], tick: number) => series[Math.max(0, Math.min(series.length - 1, tick - 1))];

function classifyAttackFlag(flag: any, slHome: number[], slAway: number[]) {
  const dir = flag.side === 'home' ? 1 : -1;
  const sl = flag.side === 'home' ? slHome : slAway;
  const R = flag.liveRun ?? (flag.prevRuns.length ? flag.prevRuns[flag.prevRuns.length - 1] : null);
  const epStart = flag.episode?.startTick ?? (R ? R.issueTick : flag.tick);
  const allRuns = [...flag.prevRuns, ...(flag.liveRun ? [flag.liveRun] : [])];
  const retreatAfterEp = allRuns.some((r: any) => r.branch === 'retreat' && r.issueTick >= epStart && r.issueTick <= flag.tick);
  const base: any = { tick: flag.tick, receiver: flag.receiver, pos: flag.pos, role: flag.role, runKind: flag.runKind, dFlag: +flag.d.toFixed(2), retreatAfterEp, hasEpisode: !!flag.episode, epStart };
  if (!R) return { cls: 'OTHER_NORUN', ...base, notes: ['no live/last run record'] };
  base.run = { branch: R.branch, kind: R.kind, issueTick: R.issueTick, capM: R.capM, dIssue: +R.dIssue.toFixed(2), reflectFlipX: R.reflectFlipX, gateDirX: R.gateDirX, endTick: R.endTick, endReason: R.endReason, minSL: +R.minSL.toFixed(2), minSLTick: R.minSLTick };
  // (b) between-issues: no live run at flag, line dropped after the last run ended.
  if (!flag.liveRun && R.endTick !== null && R.endTick < flag.tick) {
    let minAfter = Infinity;
    for (let t = R.endTick; t <= flag.tick; t++) { const v = slAt(sl, t); if (v < minAfter) minAfter = v; }
    const dropAfter = slAt(sl, R.endTick) - minAfter;
    if (dropAfter > 0.05) return { cls: 'B_BETWEEN_ISSUES', ...base, lineDrop: +dropAfter.toFixed(2), notes: [`no live run at flag; line dropped ${dropAfter.toFixed(2)}m after run ended at ${R.endTick}`] };
  }
  let minSL = Infinity;
  for (let t = R.issueTick; t <= flag.tick; t++) { const v = slAt(sl, t); if (v < minSL) minSL = v; }
  const lineDrop = R.slIssue - minSL;
  base.lineDrop = +lineDrop.toFixed(2);
  base.minSLSeries = +minSL.toFixed(2);
  base.minSLRecord = +R.minSL.toFixed(2);
  // ---- v2 (2026-11-05): margin decomposition at the FLAG tick.
  // dFlag = attackX_flag - secondLast_flag
  //       = (attackXIssue + runnerMove) - (slIssue - lineDropToFlag)
  //       = runnerMove + lineDropToFlag - dIssue   (identity; check it)
  // i.e. margin = -dFlag: the flag fires exactly when margin > 0.
  // (An earlier draft wrote checkErr = margin - dFlag; the correct
  // check is margin + dFlag ≈ 0. Verified offline from the raw dump:
  // 0/69 flags exceed 0.05, max |err| = 0.0.)
  // lineDropToFlag uses flag.secondLast (END of the flag tick, from
  // decide), NOT the series min — the series is sampled at tick START
  // and misses up to ~0.3m of intra-tick line movement (the cause of
  // the 2 v1-UNKNOWN cases and the 5 no-episode flags).
  const runnerMove = flag.attackX - R.attackXIssue;
  const lineDropToFlag = R.slIssue - flag.secondLast;
  const marginCheck = runnerMove + lineDropToFlag - R.dIssue;
  const ticksToFlag = flag.tick - R.issueTick;
  base.margin = {
    runnerMove: +runnerMove.toFixed(2), lineDropToFlag: +lineDropToFlag.toFixed(2),
    dIssue: +R.dIssue.toFixed(2), dFlag: +flag.d.toFixed(2),
    check: +marginCheck.toFixed(2), checkErr: +(marginCheck + flag.d).toFixed(2),
    ticksToFlag, flagSecondLast: +flag.secondLast.toFixed(2),
  };
  // (d) reflect: gate was retreat (pointing own-goal), flipped to goalward at issue.
  if (R.reflectFlipX && R.gateDirX * dir < 0) {
    return { cls: 'D_REFLECT', ...base, notes: [`gate retreat (dirX ${R.gateDirX}) flipped goalward at issue ${R.issueTick}`] };
  }
  if (R.branch === 'retreat') {
    const needed = R.attackXIssue - R.slIssue; // how far beyond the line at issue
    const covered = R.attackXIssue - flag.attackX; // how far back toward own goal by flag
    base.retreat = { needed: +needed.toFixed(2), covered: +covered.toFixed(2) };
    if (covered < needed) return { cls: 'C1_RETREAT_TOO_SLOW', ...base, notes: [`needed ${needed.toFixed(2)}m back, covered ${covered.toFixed(2)}m (strict, no tolerance)`] };
    if (lineDropToFlag > 0.05) return { cls: 'C2_RETREAT_LINE_DROPPED_AGAIN', ...base, notes: [`line dropped ${lineDropToFlag.toFixed(2)}m during retreat (flag-tick value)`] };
    return { cls: 'UNKNOWN', ...base, notes: ['retreat covered the gap, no line drop to flag, but flag still fired'] };
  }
  if (R.branch === 'goalward') {
    const lineAlone = lineDropToFlag > R.dIssue;
    const runnerAlone = runnerMove > R.dIssue;
    if (lineAlone && runnerAlone) return { cls: 'JOINT_BOTH_SUFFICIENT', ...base, notes: [`line drop ${lineDropToFlag.toFixed(2)}m AND runner move ${runnerMove.toFixed(2)}m each alone exceed dIssue ${R.dIssue.toFixed(2)}m`] };
    if (lineAlone) return { cls: 'A_CONTINUATION', ...base, notes: [`line dropped ${lineDropToFlag.toFixed(2)}m during goalward run issued onside (d=${R.dIssue.toFixed(2)}m); runner moved only ${runnerMove.toFixed(2)}m`] };
    if (runnerAlone) {
      if (ticksToFlag <= 2) return { cls: 'E1_CAP_OVERSHOOT', ...base, notes: [`runner crossed ${runnerMove.toFixed(2)}m > dIssue ${R.dIssue.toFixed(2)}m within ${ticksToFlag} tick(s) of issue — one-step cap overshoot`] };
      return { cls: 'E1_RUNNER_CROSSED', ...base, notes: [`runner crossed ${runnerMove.toFixed(2)}m > dIssue ${R.dIssue.toFixed(2)}m over ${ticksToFlag} ticks with no line drop — run carried them across`] };
    }
    return { cls: 'JOINT_NEITHER_ALONE', ...base, notes: [`neither line drop (${lineDropToFlag.toFixed(2)}m) nor runner move (${runnerMove.toFixed(2)}m) alone exceeds dIssue ${R.dIssue.toFixed(2)}m; sum does`] };
  }
  if (R.branch === 'lateral') {
    if (lineDropToFlag > 0.05) return { cls: 'B_LATERAL_LEFT_BEHIND', ...base, notes: [`line dropped ${lineDropToFlag.toFixed(2)}m during lateral run at line`] };
    return { cls: 'E_OTHER', ...base, notes: ['lateral, no line drop to flag'] };
  }
  if (R.branch === 'm2') return { cls: 'E_OTHER_M2', ...base, notes: ['Attack flag on m2 run'] };
  return { cls: 'UNKNOWN', ...base, notes: [`branch=${R.branch}`] };
}

// ---------- M2: shouldClear inputs ----------
const CONJ = ['cBackLine', 'cOwnThird', 'cNotRestart', 'cHasNear', 'cPressed', 'cShaky'];
function mean(a: number[]) { return a.length ? a.reduce((x, y) => x + y, 0) / a.length : null; }
function median(a: number[]) { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; }

function analyzeClear(evals: any[]) {
  const n = evals.length;
  const nTrue = evals.filter((e: any) => e.result).length;
  const passRate: Record<string, number> = {};
  const failCount: Record<string, number> = {};
  const singleBlocker: Record<string, number> = {};
  for (const c of CONJ) { passRate[c] = n ? +(evals.filter((e: any) => e[c]).length / n).toFixed(3) : 0; }
  for (const e of evals) {
    const failed = CONJ.filter((c) => !e[c]);
    for (const c of failed) failCount[c] = (failCount[c] || 0) + 1;
    if (failed.length === 1) singleBlocker[failed[0]] = (singleBlocker[failed[0]] || 0) + 1;
  }
  const pps = evals.map((e: any) => e.passProb);
  const nearNonNull = evals.filter((e: any) => e.nearDist !== null);
  const byPos: Record<string, { n: number; nTrue: number }> = {};
  for (const e of evals) {
    byPos[e.pos] = byPos[e.pos] ?? { n: 0, nTrue: 0 };
    byPos[e.pos].n += 1;
    if (e.result) byPos[e.pos].nTrue += 1;
  }
  const shaky = evals.filter((e: any) => e.cShaky);
  const notShaky = evals.filter((e: any) => !e.cShaky);
  // Joint factorization: P(clear) = P(C1∧C2) x P(C3|C1∧C2) x P(C5|C1∧C2∧C3) x P(C6|...∧C5).
  // C4 (hasNear) is always true and drops out. `factored` must equal nTrue/n
  // exactly (telescoping product) — a consistency check on the chain.
  const n12 = evals.filter((e: any) => e.cBackLine && e.cOwnThird).length;
  const n123 = evals.filter((e: any) => e.cBackLine && e.cOwnThird && e.cNotRestart).length;
  const n1235 = evals.filter((e: any) => e.cBackLine && e.cOwnThird && e.cNotRestart && e.cPressed).length;
  const joint = {
    p12: n ? +(n12 / n).toFixed(3) : 0, n12,
    pNotRestartGiven12: n12 ? +(n123 / n12).toFixed(3) : null, n123,
    pPressedGiven123: n123 ? +(n1235 / n123).toFixed(3) : null, n1235,
    pShakyGiven1235: n1235 ? +(nTrue / n1235).toFixed(3) : null,
    factored: n ? +((n12 / n) * (n12 ? n123 / n12 : 0) * (n123 ? n1235 / n123 : 0) * (n1235 ? nTrue / n1235 : 0)).toFixed(4) : 0,
    clearRate: n ? +(nTrue / n).toFixed(4) : 0,
  };
  return {
    n, nTrue, passRate, failCount, singleBlocker, joint,
    passProb: {
      mean: +(mean(pps) ?? 0).toFixed(3), median: +(median(pps) ?? 0).toFixed(3),
      shareShaky: +(pps.filter((p: number) => p < 0.80).length / n).toFixed(3),
      shareAtFloor: +(pps.filter((p: number) => p <= 0.7001).length / n).toFixed(3),
    },
    nearDist: {
      shareNull: +(evals.filter((e: any) => e.nearDist === null).length / n).toFixed(3),
      sharePressedOfNonNull: nearNonNull.length ? +(nearNonNull.filter((e: any) => e.nearDist < 4).length / nearNonNull.length).toFixed(3) : null,
      medianNonNull: median(nearNonNull.map((e: any) => e.nearDist)),
    },
    aFrom: { shareOwnThird: +(evals.filter((e: any) => e.aFrom < 37).length / n).toFixed(3), mean: +(mean(evals.map((e: any) => e.aFrom)) ?? 0).toFixed(1) },
    byPos,
    shakyDrivers: {
      passDistMean: { shaky: +(mean(shaky.map((e: any) => e.passDist)) ?? 0).toFixed(1), notShaky: +(mean(notShaky.map((e: any) => e.passDist)) ?? 0).toFixed(1) },
      targetPressureMean: { shaky: +(mean(shaky.map((e: any) => e.targetPressure)) ?? 0).toFixed(3), notShaky: +(mean(notShaky.map((e: any) => e.targetPressure)) ?? 0).toFixed(3) },
      energyMean: { shaky: +(mean(shaky.map((e: any) => e.energy)) ?? 0).toFixed(3), notShaky: +(mean(notShaky.map((e: any) => e.energy)) ?? 0).toFixed(3) },
    },
  };
}

// ---------- M3: NOT_REACHED ----------
// FIX (2026-11-05): movePlayer speed is displacement PER TICK; m/s = per-tick x 30.
// The first M3 pass compared vNeed (m/s) against vJog (m/tick) — a 30x unit
// error that made nearly everything look UNREACHABLE_EVEN_SPRINT.
function jogSpeed(pace: number, energy: number, injured: boolean) {
  const ef = (0.55 + 0.45 * energy / 100) * (injured ? 0.5 : 1);
  return (0.073 + (pace / 20) * 0.102) * ef * 30; // jog effortMult 1.0, x30 ticks/s -> m/s
}

function analyzeFlights(flights: any[]) {
  const totTicks = flights.reduce((a: number, f: any) => a + (f.ticks || 0), 0);
  const offLead = flights.reduce((a: number, f: any) => a + (f.offLeadTicks || 0), 0);
  const overrides: Record<string, number> = {};
  for (const f of flights) for (const [k, v] of Object.entries(f.overrides ?? {})) overrides[k] = (overrides[k] ?? 0) + (v as number);
  const runIssued = flights.reduce((a: number, f: any) => a + (f.runIssuedDuringFlight || 0), 0);
  const withOffLead = flights.filter((f: any) => (f.offLeadTicks || 0) > 0).length;
  const gkFlights = flights.filter((f: any) => f.targetPos === 'GK');
  const gkOffLead = gkFlights.reduce((a: number, f: any) => a + (f.offLeadTicks || 0), 0);
  const outfield = flights.filter((f: any) => f.targetPos !== 'GK');
  const outOffLead = outfield.reduce((a: number, f: any) => a + (f.offLeadTicks || 0), 0);
  const outTicks = outfield.reduce((a: number, f: any) => a + (f.ticks || 0), 0);
  return {
    nFlights: flights.length, totTicks, offLead, offLeadShare: totTicks ? +(offLead / totTicks).toFixed(4) : 0,
    overrides, runIssuedDuringFlight: runIssued, withOffLead,
    gk: { n: gkFlights.length, offLeadTicks: gkOffLead },
    outfield: { n: outfield.length, ticks: outTicks, offLeadTicks: outOffLead, share: outTicks ? +(outOffLead / outTicks).toFixed(4) : 0 },
  };
}

function classifyNotReached(nr: any) {
  const tFlight = (nr.flightTicks || (nr.resolveTick - nr.kickTick)) / 30;
  const vKick = Math.hypot(nr.recvKickVx ?? 0, nr.recvKickVy ?? 0);
  const vJog = jogSpeed(nr.recvPace, nr.recvEnergy, nr.recvInjured);
  const vSprint = 1.8 * vJog;
  const reqDist = Math.hypot(nr.recvKickX - nr.ballX, nr.recvKickY - nr.ballY) - 3;
  const vNeed = reqDist / Math.max(tFlight, 1e-9);
  const path = (nr.recvPath1 ?? 0) - (nr.recvPath0 ?? 0);
  const avgSpeed = path / Math.max(tFlight, 1e-9);
  const dispX = (nr.recvX ?? nr.recvKickX) - nr.recvKickX;
  const dispY = (nr.recvY ?? nr.recvKickY) - nr.recvKickY;
  const dispLen = Math.hypot(dispX, dispY);
  const toBallLen = Math.hypot(nr.ballX - nr.recvKickX, nr.ballY - nr.recvKickY) || 1;
  const along = dispLen > 0 ? (dispX * (nr.ballX - nr.recvKickX) + dispY * (nr.ballY - nr.recvKickY)) / (dispLen * toBallLen) : 0;
  const offLeadShare = nr.ticks > 0 ? nr.offLeadTicks / nr.ticks : 0;
  // Ball flight time to the lead: passDist is carrier-to-lead (sim.ts:2115),
  // ball speed 20 m/s -> travelTime = passDist/20. An arrival resolve
  // should take ~travelTime; tFlightRatio << 1 means the flight resolved
  // early (settle/timeout), not at the lead.
  const travelTime = (nr.passDist ?? 0) / 20;
  const tFlightRatio = travelTime > 0 ? tFlight / travelTime : null;
  const rec: any = {
    tick: nr.kickTick, receiver: nr.target, pos: nr.targetPos, role: nr.targetRole, runKind: nr.targetRunKind,
    dist0: +nr.dist0.toFixed(1), tFlight: +tFlight.toFixed(2), vKick: +vKick.toFixed(2), vJog: +vJog.toFixed(2),
    vNeed: +vNeed.toFixed(2), reqDist: +reqDist.toFixed(1), path: +path.toFixed(1), avgSpeed: +avgSpeed.toFixed(2),
    recvDist: nr.recvDist !== null ? +nr.recvDist.toFixed(1) : null, along: +along.toFixed(2),
    offLeadShare: +offLeadShare.toFixed(2), effort: nr.effort, lead: [nr.leadX, nr.leadY],
    passDist: nr.passDist ?? null, travelTime: +travelTime.toFixed(2),
    tFlightRatio: tFlightRatio !== null ? +tFlightRatio.toFixed(2) : null,
  };
  let cls: string;
  let why = '';
  if (vNeed > vSprint) { cls = 'UNREACHABLE_EVEN_SPRINT'; why = `need ${vNeed.toFixed(2)} m/s > sprint ${vSprint.toFixed(2)}`; }
  else if (vNeed > vJog) { cls = 'UNREACHABLE_AT_JOG'; why = `need ${vNeed.toFixed(2)} m/s > jog ${vJog.toFixed(2)} (sprint ${vSprint.toFixed(2)} would reach)`; }
  else if (offLeadShare > 0.25) { cls = 'DIVERTED'; why = `target != lead for ${Math.round(offLeadShare * 100)}% of flight ticks`; }
  else if (along < 0.5) { cls = 'WRONG_DIRECTION'; why = `displacement along-to-ball ${along.toFixed(2)} < 0.5`; }
  else if (path < reqDist * 0.9) { cls = 'TOO_SLOW'; why = `path ${path.toFixed(1)}m < 90% of required ${reqDist.toFixed(1)}m despite reachable at jog`; }
  else { cls = 'UNKNOWN'; why = 'reachable, on-target, fast enough — yet not within 3m'; }
  return { cls, why, ...rec };
}

// ---------- run ----------
const EXPECT_L4: any = { 42: { offsides: 39, throwIn: 73, passPct: 0.681, passes: 631, passFail: 295, goals: 5, shots: 22 }, 1: { offsides: 41, throwIn: 60, passPct: 0.681, passes: 655, passFail: 307, goals: 2, shots: 21 }, 2: { offsides: 34, throwIn: 49, passPct: 0.710, passes: 645, passFail: 264, goals: 3, shots: 39 } };
const EXPECT_PRE: any = { 42: { offsides: 7, throwIn: 12, passPct: 0.756, passes: 830, passFail: 268, goals: 0, shots: 19 }, 1: { offsides: 4, throwIn: 4, passPct: 0.793, passes: 867, passFail: 226, goals: 2, shots: 27 }, 2: { offsides: 5, throwIn: 5, passPct: 0.777, passes: 814, passFail: 234, goals: 2, shots: 24 } };

const out: any = { verify: {}, m1: {}, m2: {}, m3: {} };
const store: Record<string, any> = {};

for (const [build, Sim] of [['L4b', SimL4b], ['PREb', SimPreb]] as Array<[string, any]>) {
  for (const seed of SEEDS) {
    const r = new Sim(f.home, f.away, { seed, ...CFG }).run();
    const ab = abMetrics(r);
    const exp = (build === 'L4b' ? EXPECT_L4 : EXPECT_PRE)[seed];
    const ok = ab.offsides === exp.offsides && ab.throwIn === exp.throwIn && ab.passPct === exp.passPct && ab.passes === exp.passes && ab.passFail === exp.passFail && ab.goals === exp.goals && ab.shots === exp.shots;
    out.verify[`${build}-seed${seed}`] = { ok, ab, expected: exp };
    store[`${build}-${seed}`] = { r, ab };
    console.log(JSON.stringify({ verify: build, seed, ok, ab }));
  }
}

// M1 — Attack flags (L4b only)
{
  const perSeed: Record<string, any> = {};
  const tot: Record<string, number> = {};
  const examples: Record<string, any[]> = {};
  let roleTot: Record<string, number> = {};
  let crossTot: Record<string, number> = {};
  let noEpisode = 0;
  let marginErrGt005 = 0, marginErrGt005Live = 0, marginErrGt005NoLive = 0;
  for (const seed of SEEDS) {
    const { r } = store[`L4b-${seed}`];
    const d = (r as any).diag;
    const counts: Record<string, number> = {};
    const roles: Record<string, number> = {};
    const cross: Record<string, number> = {};
    for (const fl of d.offFlags) {
      roles[fl.role] = (roles[fl.role] || 0) + 1;
      cross[`${fl.role}/${fl.runKind}`] = (cross[`${fl.role}/${fl.runKind}`] || 0) + 1;
      roleTot[fl.role] = (roleTot[fl.role] || 0) + 1;
      crossTot[`${fl.role}/${fl.runKind}`] = (crossTot[`${fl.role}/${fl.runKind}`] || 0) + 1;
      if (!fl.episode) noEpisode++;
      if (fl.role !== 'Attack') continue;
      const c = classifyAttackFlag(fl, d.slHome, d.slAway);
      if (c.margin && Math.abs(c.margin.checkErr) > 0.05) {
        marginErrGt005++;
        if (fl.liveRun) marginErrGt005Live++; else marginErrGt005NoLive++;
      }
      counts[c.cls] = (counts[c.cls] || 0) + 1;
      tot[c.cls] = (tot[c.cls] || 0) + 1;
      if (!examples[c.cls]) examples[c.cls] = [];
      if (examples[c.cls].length < 3) examples[c.cls].push(c);
    }
    perSeed[seed] = { counts, roles, cross, nFlags: d.offFlags.length, nEpisodes: d.offEpisodes.length };
  }
  out.m1 = { perSeed, total: tot, examples, roleTot, crossTot, noEpisode, totalAttack: Object.values(tot).reduce((a: number, b: number) => a + b, 0), marginCheck: { errGt005: marginErrGt005, errGt005Live: marginErrGt005Live, errGt005NoLive: marginErrGt005NoLive } };
  console.log(JSON.stringify({ m1: out.m1 }));
}

// M2 — shouldClear inputs (both builds)
{
  const perBuild: Record<string, any> = {};
  for (const build of ['L4b', 'PREb']) {
    const perSeed: Record<string, any> = {};
    for (const seed of SEEDS) {
      const { r } = store[`${build}-${seed}`];
      perSeed[seed] = analyzeClear((r as any).diag.clearEvals);
    }
    const all = SEEDS.flatMap((s) => (store[`${build}-${s}`].r as any).diag.clearEvals);
    // Reconciliation: clearance EVENTS (abMetrics) include the "corner
    // cleared" emit (sim.ts resolveCornerFlight), which is NOT a
    // shouldClear decision. cornerClears = events - shouldClear-true.
    const clearanceEvents = SEEDS.reduce((a, s) => a + store[`${build}-${s}`].ab.clearance, 0);
    const shouldClearTrue = all.filter((e: any) => e.result).length;
    perBuild[build] = { perSeed, pooled: analyzeClear(all), clearanceEvents, shouldClearTrue, cornerClears: clearanceEvents - shouldClearTrue };
  }
  out.m2 = perBuild;
  console.log(JSON.stringify({ m2: out.m2 }));
}

// M3 — NOT_REACHED (L4b only)
{
  const perSeed: Record<string, any> = {};
  const totCls: Record<string, number> = {};
  const examples: Record<string, any[]> = {};
  let totFlights: any = { nFlights: 0, totTicks: 0, offLead: 0, runIssuedDuringFlight: 0 };
  for (const seed of SEEDS) {
    const { r } = store[`L4b-${seed}`];
    const flights = (r as any).diag.flights;
    const fa = analyzeFlights(flights);
    totFlights.nFlights += fa.nFlights; totFlights.totTicks += fa.totTicks; totFlights.offLead += fa.offLead; totFlights.runIssuedDuringFlight += fa.runIssuedDuringFlight;
    const nrs = flights.filter((x: any) => x.outcome === 'NOT_REACHED');
    const clsCounts: Record<string, number> = {};
    const vKickGtJog = nrs.filter((x: any) => Math.hypot(x.recvKickVx ?? 0, x.recvKickVy ?? 0) > jogSpeed(x.recvPace, x.recvEnergy, x.recvInjured)).length;
    for (const nr of nrs) {
      const c = classifyNotReached(nr);
      clsCounts[c.cls] = (clsCounts[c.cls] || 0) + 1;
      totCls[c.cls] = (totCls[c.cls] || 0) + 1;
      if (!examples[c.cls]) examples[c.cls] = [];
      if (examples[c.cls].length < 3) examples[c.cls].push(c);
    }
    // control group: SUCCESS flights, same vNeed/vJog stats
    const succ = flights.filter((x: any) => x.outcome === 'SUCCESS');
    const succNeedGtJog = succ.filter((x: any) => {
      const tF = (x.flightTicks || (x.resolveTick - x.kickTick)) / 30;
      const req = Math.hypot(x.recvKickX - x.ballX, x.recvKickY - x.ballY) - 3;
      return req / Math.max(tF, 1e-9) > jogSpeed(x.recvPace, x.recvEnergy, x.recvInjured);
    }).length;
    // flight-time consistency: does the ball resolve at ~travelTime?
    const ratios = nrs.map((x: any) => { const tt = (x.passDist ?? 0) / 20; const tf = (x.flightTicks || (x.resolveTick - x.kickTick)) / 30; return tt > 0 ? tf / tt : null; }).filter((v: any) => v !== null) as number[];
    const sortedRatios = [...ratios].sort((a, b) => a - b);
    const flightTime = { n: ratios.length, medianRatio: ratios.length ? +sortedRatios[Math.floor(ratios.length / 2)].toFixed(2) : null, earlyResolveLt08: ratios.filter((v) => v < 0.8).length, lateResolveGt12: ratios.filter((v) => v > 1.2).length };
    perSeed[seed] = { flightAudit: fa, notReached: nrs.length, clsCounts, vKickGtJog, examples, control: { nSuccess: succ.length, succNeedGtJog }, flightTime };
  }
  out.m3 = { perSeed, totalCls: totCls, examples, totFlights, totFlightsShare: totFlights.totTicks ? +(totFlights.offLead / totFlights.totTicks).toFixed(4) : 0 };
  console.log(JSON.stringify({ m3: out.m3 }));
}

// Raw data dump for auditability / offline re-classification (the v1 script
// printed only aggregates; the v2 re-analysis needed the raw records).
{
  const raw: any = {};
  for (const build of ['L4b', 'PREb']) for (const seed of SEEDS) {
    const d = (store[`${build}-${seed}`].r as any).diag;
    raw[`${build}-${seed}`] = { offFlags: d.offFlags ?? null, clearEvals: d.clearEvals, flights: d.flights ?? null };
  }
  const rawJson = JSON.stringify(raw);
  writeFileSync('/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-diag-l4b-2026-11-05/diag-l4b-raw.json', rawJson);
  console.log(JSON.stringify({ RAW_DUMP: true, bytes: rawJson.length }));
}

console.log(JSON.stringify({ DONE: true }));
