// DIAG-L5b — diagnosis of the L5b A/B failure (measurement only, never the live engine).
// Runs scratch-l5b-diag (L5b instrumented) and scratch-pre-diag (PRE instrumented) on seeds 42,1,2.
// Step 1: reproduce live numbers digit-for-digit (L5b vs measure-l5b-ab.json; PRE vs DIAG-L4B table).
// Step 2: Q1–Q5 decomposition with MECHANISM-level answers (named mechanism + causal chain,
//          competing explanations separated by measurement). Writes diag-l5b-raw.json; stdout is diag-l5b.log.
// Ba's requirement (2026-11-06): every question must end with a MECHANISM, not a description.
import { Sim as SimL5b } from './scratch-l5b-diag/src/sim.ts';
import { Sim as SimPRE } from './scratch-pre-diag/src/sim.ts';
import { jogSpeedMS, sprintSpeedMS } from './scratch-l5b-diag/src/pass.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';
import fs from 'node:fs';

const CYCLE = '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l5c-diag-2026-11-06/';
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
function posFamily(pos: string) {
  if (pos === 'GK') return 'GK';
  if (/^(DC|DL|DR|WBL|WBR|DMC)/.test(pos)) return 'DF';
  if (/^(MC|ML|MR|AMC|AML|AMR)/.test(pos)) return 'MF';
  if (/^ST/.test(pos)) return 'FW';
  return 'OTHER:' + pos;
}
function nearTouch(y: number, m = 4) { return Math.min(y, 68 - y) < m; }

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
  // Stand / recvStatic by the TARGET_RE method, identical to measure-l5b-ab.ts (reproduction only).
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
  // Q1 join: diagFlights (exact kick/resolve ticks) x snapshots.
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
      recvX: fl.recvX, recvY: fl.recvY, leadX: fl.leadX, leadY: fl.leadY,
    });
  }
  // Goal <-> shot join (Q1): each goal event -> nearest diagShots record by same shooter, tick <= goalTick, within 150 ticks.
  const goalJoins: any[] = [];
  for (const g of r.events.filter((e: any) => e.type === 'goal')) {
    const cands = diag.shots.filter((sh: any) => sh.shooter === g.player && sh.tick <= g.tick && g.tick - sh.tick <= 150);
    const sh = cands.length ? cands[cands.length - 1] : null;
    const det = g.detail ?? '';
    goalJoins.push({
      seed, tick: g.tick, scorer: g.player, side: g.team,
      detail: det,
      kind: sh ? sh.shotKind : (det === 'penalty' ? 'penalty' : det.includes('header from corner') ? 'corner-header' : det.includes('free kick') ? 'free-kick' : 'unmatched'),
      distToGoal: sh ? +sh.distToGoal.toFixed(1) : null,
      role: sh ? sh.role : null,
      receiptThrough: sh ? sh.receiptThrough : null,
      ticksSinceThrough: sh ? sh.ticksSinceThrough : null,
      ticksSinceReceipt: sh ? sh.ticksSinceReceipt : null,
      matchedShot: !!sh,
    });
  }
  // Shot events: on-target flag parsed from detail (Q1 conversion discriminator).
  const shotEvents = r.events.filter((e: any) => e.type === 'shot').map((e: any) => {
    const m = (e.detail ?? '').match(/onTarget=(true|false)/);
    const qm = (e.detail ?? '').match(/q=([\d.]+)/);
    return { seed, tick: e.tick, shooter: e.player, detail: e.detail ?? '', onTarget: m ? m[1] === 'true' : null, q: qm ? +qm[1] : null };
  });
  // Sideline exposure (Q2): snapshots — carrier/ball within 4m of a touchline.
  let snapN = 0, carrierNear = 0, ballNear = 0;
  for (const s of snaps) {
    snapN++;
    const car = s.players.find((p: any) => p.name === s.carrier);
    if (car && nearTouch(car.y)) carrierNear++;
    if (nearTouch(s.ballY)) ballNear++;
  }
  // Throw-in causality (Q2): event immediately preceding each throw_in.
  const throwInCauses: any[] = [];
  const evs = r.events;
  for (let i = 0; i < evs.length; i++) {
    if (evs[i].type !== 'throw_in') continue;
    const prev = evs[i - 1];
    const prev2 = evs[i - 2];
    let cause = 'unknown';
    if (prev?.type === 'clearance') cause = 'clearance';
    else if (prev?.type === 'pass_failed' && (prev.detail ?? '').includes('ball out of play')) cause = 'failed-pass-out';
    else if (prev?.type === 'pass_failed') cause = 'failed-pass-other:' + (prev.detail ?? '').slice(0, 40);
    else cause = 'prev:' + (prev?.type ?? 'none');
    throwInCauses.push({ seed, tick: evs[i].tick, cause, prevType: prev?.type ?? null, prevDetail: (prev?.detail ?? '').slice(0, 60), prev2Type: prev2?.type ?? null });
  }
  // Downsample the per-tick second-last series to 1/s.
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
    moveBand, moveSamples, passRows, flightRows, goalJoins, shotEvents, throwInCauses,
    sideline: { snapN, carrierNear, ballNear },
    diag: { slHome30, slAway30, clearEvals: diag.clearEvals, offFlags: diag.offFlags, crossings: diag.crossings, shots: diag.shots, decides: diag.decides, standRows: diag.standRows },
  };
}

console.log('=== DIAG-L5b run (scratch instrumented builds, seeds 42,1,2) ===');
const l5b: any[] = [], pre: any[] = [];
for (const seed of SEEDS) {
  console.log(`-- L5b seed ${seed} ...`);
  l5b.push(runOne(SimL5b, seed));
  console.log(`-- PRE seed ${seed} ...`);
  pre.push(runOne(SimPRE, seed));
}

// ---------- REPRODUCTION (must be digit-for-digit before any decomposition is trusted) ----------
const ab = JSON.parse(fs.readFileSync('/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l5b-units-2026-11-06/measure-l5b-ab.json', 'utf8'));
let reproOk = true;
const L5B_KEYS = ['goals', 'shots', 'passes', 'passFail', 'passPct', 'offsides', 'throwIn', 'notReached', 'clearance', 'clearP12', 'through', 'toGK', 'ownSucc', 'oobLead', 'reachDiscountCount', 'wallTargetClampCount', 'wallBackstopCount', 'lockedSave', 'saves'];
for (let i = 0; i < 3; i++) {
  for (const k of L5B_KEYS) {
    if (l5b[i][k] !== ab.perSeed[i][k]) { console.log(`L5b REPRO MISMATCH seed ${l5b[i].seed} ${k}: diag=${l5b[i][k]} live=${ab.perSeed[i][k]}`); reproOk = false; }
  }
}
const l5bAllPasses = l5b.flatMap((s) => s.passRows);
const l5bFracStatic = +(l5bAllPasses.filter((p) => p.recvDisp < 1).length / Math.max(l5bAllPasses.length, 1)).toFixed(3);
const l5bRecvDisp = stats(l5bAllPasses.map((p) => p.recvDisp));
const l5bStand = +((l5b.reduce((a, s) => a + s.moveBand.stand, 0)) / Math.max(l5b.reduce((a, s) => a + s.moveSamples, 0), 1)).toFixed(3);
console.log(`L5b aggregates: fracRecvStatic=${l5bFracStatic} (live ${ab.fracRecvStatic}), recvDisp median=${l5bRecvDisp.median} mean=${l5bRecvDisp.mean} (live ${ab.recvDisp.median}/${ab.recvDisp.mean}), stand=${l5bStand} (live ${ab.moveBandPct.stand})`);
if (l5bFracStatic !== ab.fracRecvStatic || l5bRecvDisp.median !== ab.recvDisp.median || l5bStand !== ab.moveBandPct.stand) { console.log('L5b REPRO MISMATCH on aggregates'); reproOk = false; }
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
console.log(`PRE aggregates (fresh, same snapshot method): stand=${preStand}, fracRecvStatic=${preFracStatic}, recvDisp median=${preRecvDisp.median} mean=${preRecvDisp.mean}, n=${preAllPasses.length}`);
console.log(`REPRODUCTION: ${reproOk ? 'PASS — all per-seed headline metrics digit-for-digit (L5b vs measure-l5b-ab.json; PRE vs DIAG-L4B table)' : 'FAIL — see mismatches above; decomposition below is NOT trusted'}`);

// ================= Q1 — goals 4.33 vs PRE 2.4: more shots, or easier shots? =================
console.log('\n=== Q1 — goals: volume mechanism vs easiness mechanism ===');
function q1(runs: any[], label: string) {
  const shots = runs.flatMap((s) => s.diag.shots.map((sh: any) => ({ ...sh, seed: s.seed })));
  const goals = runs.flatMap((s) => s.goalJoins);
  const shotEvs = runs.flatMap((s) => s.shotEvents);
  console.log(`-- ${label}: ${shots.length} shot launches (events say ${runs.reduce((a, s) => a + s.shots, 0)} 'shot' events), ${goals.length} goals (events say ${runs.reduce((a, s) => a + s.goals, 0)})`);
  const byKind: Record<string, number> = {};
  for (const sh of shots) byKind[sh.shotKind] = (byKind[sh.shotKind] || 0) + 1;
  console.log(`   shots by kind: ${JSON.stringify(byKind)}`);
  const gByKind: Record<string, number> = {};
  for (const g of goals) gByKind[g.kind] = (gByKind[g.kind] || 0) + 1;
  console.log(`   goals by kind: ${JSON.stringify(gByKind)} (unmatched=${goals.filter((g: any) => !g.matchedShot).length})`);
  console.log(`   conversion by kind (goals/shots): ` + Object.keys(byKind).map((k) => `${k}=${gByKind[k] || 0}/${byKind[k]} (${((gByKind[k] || 0) / byKind[k]).toFixed(2)})`).join(', '));
  const distB = (d: number | null) => d == null ? 'n/a' : d < 16 ? '<16m' : d < 30 ? '16-30m' : '>30m';
  const sByD: Record<string, number> = {}, gByD: Record<string, number> = {};
  for (const sh of shots) sByD[distB(sh.distToGoal)] = (sByD[distB(sh.distToGoal)] || 0) + 1;
  for (const g of goals) gByD[distB(g.distToGoal)] = (gByD[distB(g.distToGoal)] || 0) + 1;
  console.log(`   shots by distance: ${JSON.stringify(sByD)}; goals by distance: ${JSON.stringify(gByD)}; conversion: ` + Object.keys(sByD).map((k) => `${k}=${gByD[k] || 0}/${sByD[k]} (${((gByD[k] || 0) / sByD[k]).toFixed(2)})`).join(', '));
  const onT = shotEvs.filter((e: any) => e.onTarget != null);
  console.log(`   shot events with onTarget parsed: ${onT.length}/${shotEvs.length}; on-target rate=${(onT.filter((e: any) => e.onTarget).length / Math.max(onT.length, 1)).toFixed(3)}`);
  const gThr = goals.filter((g: any) => g.receiptThrough === true && g.ticksSinceThrough != null && g.ticksSinceThrough <= 90);
  const gPass = goals.filter((g: any) => g.receiptThrough === false && g.ticksSinceReceipt != null && g.ticksSinceReceipt <= 90);
  const gOther = goals.filter((g: any) => !(g.receiptThrough === true && g.ticksSinceThrough != null && g.ticksSinceThrough <= 90) && !(g.receiptThrough === false && g.ticksSinceReceipt != null && g.ticksSinceReceipt <= 90));
  console.log(`   goals receipt context: after through-ball (<=90 ticks)=${gThr.length} | after other pass (<=90 ticks)=${gPass.length} | other (dribble/carry/loose/restart/old receipt/unmatched)=${gOther.length}`);
  const thr = shots.filter((sh) => sh.receiptThrough === true);
  const thr90 = thr.filter((sh) => sh.ticksSinceThrough != null && sh.ticksSinceThrough <= 90);
  const pass90 = shots.filter((sh) => sh.receiptThrough === false && sh.ticksSinceReceipt <= 90);
  const other = shots.filter((sh) => !(sh.receiptThrough === true && sh.ticksSinceThrough != null && sh.ticksSinceThrough <= 90) && !(sh.receiptThrough === false && sh.ticksSinceReceipt <= 90));
  console.log(`   shots receipt context: after through-ball (<=90 ticks)=${thr90.length} | after other pass (<=90 ticks)=${pass90.length} | other=${other.length}`);
  const decides = runs.flatMap((s) => s.diag.decides.map((d: any) => ({ ...d, seed: s.seed })));
  const inBox = decides.filter((d) => d.canShoot);
  const inLong = decides.filter((d) => !d.canShoot && d.canLongShoot);
  const inNone = decides.filter((d) => !d.canShoot && !d.canLongShoot);
  console.log(`   decide exposure: in box-shot range=${inBox.length} (launched=${inBox.filter((d) => d.shotLaunched).length}, ${(100 * inBox.filter((d) => d.shotLaunched).length / Math.max(inBox.length, 1)).toFixed(1)}%) | long-shot range only=${inLong.length} (launched=${inLong.filter((d) => d.shotLaunched).length}) | out of range=${inNone.length} (launched=${inNone.filter((d) => d.shotLaunched).length}) | total decides=${decides.length}`);
  // GK saveProb on the shot events that carry it (GK-contest path): goals vs saves vs all.
  const saveProbOf = (e: any) => { const m = (e.detail ?? '').match(/saveProb=([\d.]+)/); return m ? +m[1] : null; };
  console.log(`   saves/goals per seed: ${runs.map((s) => `${s.saves}/${s.goals}`).join(', ')} (pooled lockedSave=${(runs.reduce((a, s) => a + s.saves, 0) / Math.max(runs.reduce((a, s) => a + s.saves + s.goals, 0), 1)).toFixed(3)})`);
  const byRole: Record<string, number> = {};
  for (const sh of shots) byRole[sh.role] = (byRole[sh.role] || 0) + 1;
  console.log(`   shots by shooter role: ${JSON.stringify(byRole)}`);
  console.log(`   passes completed/match=${(runs.reduce((a, s) => a + s.passes, 0) / runs.length).toFixed(1)}, through/match=${(runs.reduce((a, s) => a + s.through, 0) / runs.length).toFixed(1)}`);
}
q1(l5b, 'L5b');
q1(pre, 'PRE');

// ================= Q2 — throw-in 46/match, clearance ~45: which mechanism? =================
console.log('\n=== Q2 — throw-in / clearance: shaky-pass mechanism vs sideline mechanism vs turnover-volume mechanism ===');
const RESTART = new Set(['throw_in', 'goal kick', 'corner', 'free_kick', 'indirect free kick', 'kickoff', 'dropped ball', 'penalty']);
const TURNOVER = new Set(['tackle won', 'intercepted', 'failed pass', "receiver didn't reach landing", 'first touch lost', 'loose ball won', 'corner cleared', 'save caught']);
function srcOf(reason: string) { return RESTART.has(reason) ? 'restart' : TURNOVER.has(reason) ? 'turnover' : 'other'; }
function q2(runs: any[], label: string) {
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
  // Sideline exposure: snapshots (carrier/ball within 4m of touchline) + flights (receiver/lead y).
  const sl = runs.reduce((a, s) => ({ snapN: a.snapN + s.sideline.snapN, carrierNear: a.carrierNear + s.sideline.carrierNear, ballNear: a.ballNear + s.sideline.ballNear }), { snapN: 0, carrierNear: 0, ballNear: 0 });
  console.log(`   sideline (snapshots 1/s): carrier within 4m of touchline=${sl.carrierNear}/${sl.snapN} (${(100 * sl.carrierNear / Math.max(sl.snapN, 1)).toFixed(1)}%) | ball within 4m=${sl.ballNear}/${sl.snapN} (${(100 * sl.ballNear / Math.max(sl.snapN, 1)).toFixed(1)}%)`);
  const fl = runs.flatMap((s) => s.flightRows);
  const recvNear = fl.filter((r) => nearTouch(r.recvY)).length;
  const leadNear = fl.filter((r) => nearTouch(r.leadY)).length;
  console.log(`   flights (n=${fl.length}): receiver at kick within 4m of touchline=${recvNear} (${(100 * recvNear / Math.max(fl.length, 1)).toFixed(1)}%) | lead point within 4m=${leadNear} (${(100 * leadNear / Math.max(fl.length, 1)).toFixed(1)}%) | mean |leadY-34|=${stats(fl.map((r) => Math.abs(r.leadY - 34))).mean}m vs mean |recvY-34|=${stats(fl.map((r) => Math.abs(r.recvY - 34))).mean}m`);
  const succ = fl.filter((r) => r.outcome === 'SUCCESS');
  console.log(`   SUCCESS flights: lead within 4m of touchline=${succ.filter((r) => nearTouch(r.leadY)).length}/${succ.length} (${(100 * succ.filter((r) => nearTouch(r.leadY)).length / Math.max(succ.length, 1)).toFixed(1)}%)`);
  // Throw-in causality: what was the event immediately before each throw_in?
  const causes = runs.flatMap((s) => s.throwInCauses);
  const causeTally: Record<string, number> = {};
  for (const c of causes) causeTally[c.cause] = (causeTally[c.cause] || 0) + 1;
  console.log(`   throw-in events=${causes.length} (per seed ${runs.map((s) => s.throwIn).join('/')}); immediately-preceding event: ${JSON.stringify(causeTally)}`);
  console.log(`   clearance events/match=${(runs.reduce((a, s) => a + s.clearance, 0) / runs.length).toFixed(1)} (clearP12/match=${(runs.reduce((a, s) => a + s.clearP12, 0) / runs.length).toFixed(1)})`);
}
q2(l5b, 'L5b');
q2(pre, 'PRE');
console.log('   (L5-broken reference, from measure-l5-ab.json: clearance 19.3/match (16/22/20), throw-in 19.3/match; L4: clearance 60.7/match)');

// ================= Q3 — offsides 15/16/17 on correct leads =================
console.log('\n=== Q3 — offside flags (v2 classifier; identity dFlag = runnerMove - lineDrop - dIssue) ===');
function q3(runs: any[], label: string) {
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
  const classes: Record<string, any[]> = {};
  let maxIdDev = 0;
  for (const fl of flags) {
    const lr = fl.liveRun;
    const lastCross = fl.lastCrossing;
    const flightCross = lastCross && lastCross.duringFlight && (fl.tick - lastCross.tick) <= 120;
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
  console.log(`   wall counters/match: targetClamps=${(runs.reduce((a, s) => a + (s.wallTargetClampCount ?? 0), 0) / runs.length).toFixed(0)} backstops=${(runs.reduce((a, s) => a + (s.wallBackstopCount ?? 0), 0) / runs.length).toFixed(0)} (per seed target=${runs.map((s) => s.wallTargetClampCount ?? 'n/a').join('/')} backstop=${runs.map((s) => s.wallBackstopCount ?? 'n/a').join('/')})`);
}
q3(l5b, 'L5b');
q3(pre, 'PRE');
console.log('   (L5 reference, from DIAG-L5.md Q2: 65 flags — RETREAT_SLOW 30, JOINT_NEITHER 22, LINE_DROP 12, JOINT_BOTH 1, FLIGHT_CROSS 0, ALREADY_BEYOND 0; crossings 37,359; wall ~205k clamps + ~4.7k backstops/match)');

// ================= Q4 — stand 44.4%: who stands, when? =================
console.log('\n=== Q4 — stand by role / phase / possession / runState (1s snapshot pairs) ===');
function q4(runs: any[], label: string) {
  const rows = runs.flatMap((s) => s.diag.standRows.map((r: any) => ({ ...r, seed: s.seed })));
  // Consecutive snapshot pairs (tick diff 30) per player.
  const byPlayer = new Map<string, any[]>();
  for (const r of rows) {
    const k = `${r.seed}|${r.name}`;
    if (!byPlayer.has(k)) byPlayer.set(k, []);
    byPlayer.get(k)!.push(r);
  }
  const samples: any[] = [];
  for (const arr of byPlayer.values()) {
    arr.sort((a, b) => a.tick - b.tick);
    for (let i = 1; i < arr.length; i++) {
      if (arr[i].tick - arr[i - 1].tick !== 30) continue;
      const d = Math.hypot(arr[i].x - arr[i - 1].x, arr[i].y - arr[i - 1].y);
      const start = arr[i - 1];
      samples.push({
        seed: start.seed, name: start.name, pos: start.pos, family: posFamily(start.pos),
        role: start.role, phase: start.phase, side: start.side,
        inPoss: start.possession === start.side,
        runKind: start.runKind, runSpeed: start.runSpeed,
        runState: start.runKind ? (start.runSpeed === 'sprint' ? 'sprint-run' : 'jog-run') : 'no-run',
        effort: start.effort, pressing: start.pressing,
        disp: +d.toFixed(2), band: band(d),
      });
    }
  }
  const n = samples.length;
  const stand = samples.filter((s) => s.band === 'stand');
  console.log(`-- ${label}: ${n} player-seconds, stand=${stand.length} (${(100 * stand.length / n).toFixed(1)}%)`);
  const agg = (key: (s: any) => string) => {
    const m = new Map<string, { n: number; stand: number }>();
    for (const s of samples) {
      const k = key(s);
      const e = m.get(k) ?? { n: 0, stand: 0 };
      e.n++; if (s.band === 'stand') e.stand++;
      m.set(k, e);
    }
    return [...m.entries()].sort((a, b) => b[1].n - a[1].n).map(([k, e]) => `${k}: ${e.stand}/${e.n} = ${(100 * e.stand / e.n).toFixed(1)}% stand`).join(' | ');
  };
  console.log(`   by position family: ${agg((s) => s.family)}`);
  console.log(`   by position: ${agg((s) => s.pos)}`);
  console.log(`   by teamRole: ${agg((s) => s.role ?? 'null')}`);
  console.log(`   by phase: ${agg((s) => s.phase ?? 'null')}`);
  console.log(`   by possession: ${agg((s) => (s.inPoss ? 'in-possession' : 'out-of-possession'))}`);
  console.log(`   by runState: ${agg((s) => s.runState)}`);
  console.log(`   by runKind: ${agg((s) => s.runKind ?? 'no-run')}`);
  console.log(`   by effort: ${agg((s) => s.effort ?? 'null')}`);
  console.log(`   by pressing: ${agg((s) => (s.pressing ? 'pressing' : 'not-pressing'))}`);
  console.log(`   role x runState: ${agg((s) => `${s.role ?? 'null'}:${s.runState}`)}`);
  console.log(`   family x possession: ${agg((s) => `${s.family}:${s.inPoss ? 'in' : 'out'}`)}`);
  console.log(`   phase x possession: ${agg((s) => `${s.phase ?? 'null'}:${s.inPoss ? 'in' : 'out'}`)}`);
  console.log(`   stand share of all stand samples: by family ${stand.length ? Object.entries(stand.reduce((m: Record<string, number>, s: any) => { m[s.family] = (m[s.family] || 0) + 1; return m; }, {})).map(([k, v]) => `${k}=${v} (${(100 * v / stand.length).toFixed(1)}%)`).join(' ') : 'n/a'}`);
  const mfFwStand = stand.filter((s) => s.family === 'MF' || s.family === 'FW');
  console.log(`   MF+FW stand: ${mfFwStand.length} (${(100 * mfFwStand.length / Math.max(stand.length, 1)).toFixed(1)}% of stand); of those, no-run=${mfFwStand.filter((s) => s.runState === 'no-run').length} (${(100 * mfFwStand.filter((s) => s.runState === 'no-run').length / Math.max(mfFwStand.length, 1)).toFixed(1)}%)`);
  const noRunStand = stand.filter((s) => s.runState === 'no-run');
  console.log(`   no-run stand: ${noRunStand.length} (${(100 * noRunStand.length / Math.max(stand.length, 1)).toFixed(1)}% of stand); phases of no-run stand: ${JSON.stringify(noRunStand.reduce((m: Record<string, number>, s: any) => { m[s.phase] = (m[s.phase] || 0) + 1; return m; }, {}))}`);
}
q4(l5b, 'L5b');
q4(pre, 'PRE');

// ================= Q5 — verify the correct side + overshoot check =================
console.log('\n=== Q5 — verify the correct side: recvDisp overshoot? through-ball origin? ===');
function q5(runs: any[], label: string) {
  const fl = runs.flatMap((s) => s.flightRows);
  console.log(`-- ${label}: flights=${fl.length}`);
  for (const rs of ['no-live-run', 'jog-run', 'sprint-run']) {
    const g = fl.filter((r) => r.runState === rs);
    const succ = g.filter((r) => r.outcome === 'SUCCESS');
    console.log(`   ${rs}: n=${g.length} lead mean=${stats(g.map((r) => r.leadDist)).mean}m median=${stats(g.map((r) => r.leadDist)).median}m | recvDisp (exact, SUCCESS only) mean=${stats(succ.map((r) => r.exactDisp)).mean}m median=${stats(succ.map((r) => r.exactDisp)).median}m n=${succ.length} | success rate=${(succ.length / Math.max(g.length, 1)).toFixed(3)}`);
  }
  const succ = fl.filter((r) => r.outcome === 'SUCCESS');
  console.log(`   all SUCCESS: lead mean=${stats(succ.map((r) => r.leadDist)).mean}m median=${stats(succ.map((r) => r.leadDist)).median}m | exactDisp mean=${stats(succ.map((r) => r.exactDisp)).mean}m median=${stats(succ.map((r) => r.exactDisp)).median}m`);
  console.log(`   recvDisp distribution (SUCCESS, exact): <1m=${succ.filter((r) => r.exactDisp < 1).length} 1-3m=${succ.filter((r) => r.exactDisp >= 1 && r.exactDisp < 3).length} 3-5m=${succ.filter((r) => r.exactDisp >= 3 && r.exactDisp < 5).length} 5-10m=${succ.filter((r) => r.exactDisp >= 5 && r.exactDisp < 10).length} >10m=${succ.filter((r) => r.exactDisp >= 10).length} (real baseline: mean ~4.0m, median 2.3m, from video-compare)`);
  // vNeed with TRUE m/s helpers (L5b): what speed did the receiver actually need?
  let needJog = 0, needSprint = 0, needMore = 0, total = 0;
  for (const r of fl) {
    const d = Math.hypot(r.leadX - r.recvX, r.leadY - r.recvY);
    const t = r.flightTicks / 30;
    if (t <= 0) continue;
    const vNeed = d / t;
    const vJog = jogSpeedMS(r.recvPace, r.recvEnergy);
    const vSprint = sprintSpeedMS(r.recvPace, r.recvEnergy);
    total++;
    if (vNeed > vJog) needJog++;
    if (vNeed > vSprint) needMore++;
    if (vNeed > vJog && vNeed <= vSprint) needSprint++;
  }
  console.log(`   vNeed (true m/s): flights=${total} need >jog=${needJog} (${(100 * needJog / Math.max(total, 1)).toFixed(1)}%) of which sprint-sufficient=${needSprint} | need >sprint=${needMore} (${(100 * needMore / Math.max(total, 1)).toFixed(1)}%)`);
  const nr = runs.reduce((a, s) => a + s.notReached, 0);
  console.log(`   NOT_REACHED=${nr}; reachDiscountCount=${runs.reduce((a, s) => a + (s.reachDiscountCount ?? 0), 0)} (rule (c) firings — 0 means the discount never fired)`);
  // Through-ball: attempts (flights with effType 'through') vs completions (playerMetrics passThrough).
  const thrFlights = fl.filter((r) => r.effType === 'through');
  const thrSucc = thrFlights.filter((r) => r.outcome === 'SUCCESS');
  console.log(`   through-ball flights: attempts=${thrFlights.length} (${(thrFlights.length / runs.length).toFixed(1)}/match) SUCCESS=${thrSucc.length} (${(thrSucc.length / Math.max(thrFlights.length, 1)).toFixed(3)} rate) | completions (playerMetrics passThrough)=${(runs.reduce((a, s) => a + s.through, 0) / runs.length).toFixed(1)}/match`);
  console.log(`   through-ball by runState: ${['no-live-run', 'jog-run', 'sprint-run'].map((rs) => { const g = thrFlights.filter((r) => r.runState === rs); return `${rs}=${g.length} (succ ${g.filter((r) => r.outcome === 'SUCCESS').length})`; }).join(' | ')}`);
  const flByOutcome: Record<string, number> = {};
  for (const r of fl) flByOutcome[r.outcome] = (flByOutcome[r.outcome] || 0) + 1;
  console.log(`   flight outcomes: ${JSON.stringify(flByOutcome)}`);
}
q5(l5b, 'L5b');
q5(pre, 'PRE');
console.log('   (real baseline: recvDisp mean ~4.0m, median 2.3m, real static receivers 17.1% — from cycle-8h-video-compare-2026-11-02)');

// ---------- raw dump ----------
const raw = { l5b, pre, reproOk, generatedAt: new Date().toISOString(), note: 'L5b = scratch-l5b-diag (instrumented, true m/s helpers); PRE = scratch-pre-diag (instrumented pre-L4 engine, same instrumentation).' };
fs.writeFileSync(CYCLE + 'diag-l5b-raw.json', JSON.stringify(raw));
console.log('\nRaw written: ' + CYCLE + 'diag-l5b-raw.json (' + (fs.statSync(CYCLE + 'diag-l5b-raw.json').size / 1048576).toFixed(2) + ' MB)');
