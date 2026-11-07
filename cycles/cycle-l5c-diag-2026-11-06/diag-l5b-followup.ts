// DIAG-L5b follow-up analysis on the raw dump (no sim re-run).
// (a) Q1: saveProb/gkDist from shot-event details + receiver space (nearOpp) at receive.
// (b) Q3: re-run the v2 classifier on raw offFlags; for RETREAT_SLOW flags join flights and
//     test whether the pass lead itself was beyond the line at the flag tick.
// (c) Q4 (corrected): runState is STALE for out-of-possession players (currentRun() is only
//     called for the carrier's team, so runKind is never cleared for defenders) — recompute
//     runState only for in-possession samples. Plus: distance-to-line of stand samples,
//     computed from standRows grouped by tick (all 22 players present).
import fs from 'node:fs';
const raw = JSON.parse(fs.readFileSync('/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l5c-diag-2026-11-06/diag-l5b-raw.json', 'utf8'));
function stats(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b);
  const mean = s.length ? s.reduce((a, b) => a + b, 0) / s.length : 0;
  return { n: s.length, mean: +mean.toFixed(2), median: s.length ? s[Math.floor(s.length / 2)] : 0 };
}
const fixture = JSON.parse(fs.readFileSync('/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json', 'utf8'));
const sideOf = new Map<string, string>();
for (const p of fixture.home.players) sideOf.set(p.name, 'home');
for (const p of fixture.away.players) sideOf.set(p.name, 'away');

console.log('=== (a) Q1 — saveProb / gkDist / receiver space ===');
for (const [label, runs] of [['L5b', raw.l5b], ['PRE', raw.pre]] as const) {
  const evs = runs.flatMap((s: any) => s.shotEvents);
  const sp = (d: string) => { const m = d.match(/saveProb=([\d.]+)/); return m ? +m[1] : null; };
  const gd = (d: string) => { const m = d.match(/gkDist=([\d.]+)/); return m ? +m[1] : null; };
  const withSp = evs.filter((e: any) => sp(e.detail) != null);
  console.log(`-- ${label}: shot events with saveProb=${withSp.length}/${evs.length}; mean saveProb=${stats(withSp.map((e: any) => sp(e.detail)!)).mean} (median ${stats(withSp.map((e: any) => sp(e.detail)!)).median})`);
  console.log(`   mean gkDist=${stats(withSp.map((e: any) => gd(e.detail)!).filter((v: any) => v != null)).mean}m`);
  // goals vs saves: join shot events to goalJoins by shooter+tick proximity (goal tick - shot tick <= 150, same shooter).
  const goals = runs.flatMap((s: any) => s.goalJoins);
  const goalShots = new Set<string>();
  for (const g of goals) {
    const c = evs.filter((e: any) => e.shooter === g.scorer && e.tick <= g.tick && g.tick - e.tick <= 150);
    if (c.length) goalShots.add(`${c[c.length - 1].seed}:${c[c.length - 1].tick}:${c[c.length - 1].shooter}`);
  }
  const gSp = withSp.filter((e: any) => goalShots.has(`${e.seed}:${e.tick}:${e.shooter}`)).map((e: any) => sp(e.detail)!);
  const oSp = withSp.filter((e: any) => !goalShots.has(`${e.seed}:${e.tick}:${e.shooter}`)).map((e: any) => sp(e.detail)!);
  console.log(`   saveProb of goal-shots: n=${gSp.length} mean=${stats(gSp).mean} | of non-goal shots: n=${oSp.length} mean=${stats(oSp).mean}`);
  const fl = runs.flatMap((s: any) => s.flightRows);
  const succ = fl.filter((r: any) => r.outcome === 'SUCCESS' && r.nearOpp != null);
  console.log(`   receiver space (nearest opponent at resolve, SUCCESS flights): mean nearOpp=${stats(succ.map((r: any) => r.nearOpp)).mean}m median=${stats(succ.map((r: any) => r.nearOpp)).median}m; share with nearOpp<3m=${(succ.filter((r: any) => r.nearOpp < 3).length / Math.max(succ.length, 1)).toFixed(3)} (n=${succ.length})`);
  const thr = succ.filter((r: any) => r.effType === 'through');
  console.log(`   through-ball SUCCESS receivers: mean nearOpp=${stats(thr.filter((r: any) => r.nearOpp != null).map((r: any) => r.nearOpp)).mean}m`);
}

console.log('\n=== (b) Q3 — RETREAT_SLOW: was the lead itself beyond the line? ===');
function classify(fl: any) {
  const lr = fl.liveRun;
  const lastCross = fl.lastCrossing;
  const flightCross = lastCross && lastCross.duringFlight && (fl.tick - lastCross.tick) <= 120;
  let crossRun: any = null;
  if (lastCross) {
    const cands = [...((fl.prevRuns as any[]) ?? []), ...(lr ? [lr] : [])];
    for (const r of cands) { if (r.issueTick <= lastCross.tick && (r.endTick == null || r.endTick >= lastCross.tick)) crossRun = r; }
    if (!crossRun) { const before = cands.filter((r: any) => r.issueTick <= lastCross.tick); if (before.length) crossRun = before[before.length - 1]; }
  }
  if (lr && typeof lr.branch === 'string' && lr.branch.startsWith('retreat')) return 'RETREAT_SLOW';
  if (flightCross) return 'FLIGHT_CROSS';
  if (crossRun && crossRun.dIssue < 0) return 'ALREADY_BEYOND';
  if (crossRun) {
    const lineDrop = fl.secondLast - crossRun.slIssue;
    const runnerMove = fl.attackX - crossRun.attackXIssue;
    if (lineDrop < -0.5 && runnerMove <= 0.5) return 'LINE_DROP';
    if (runnerMove > 0.5 && lineDrop >= -0.5) return 'RUNNER';
    if (runnerMove > 0.5 && lineDrop < -0.5) return 'JOINT_BOTH';
    return 'JOINT_NEITHER';
  }
  return 'NO_LIVE_RUN';
}
for (const [label, runs] of [['L5b', raw.l5b], ['PRE', raw.pre]] as const) {
  const flags = runs.flatMap((s: any) => s.diag.offFlags.map((f: any) => ({ ...f, seed: s.seed })));
  const byClass: Record<string, any[]> = {};
  for (const f of flags) { const c = classify(f); (byClass[c] ??= []).push(f); }
  console.log(`-- ${label}: classes ${Object.entries(byClass).map(([k, v]) => `${k}=${v.length}`).join(' ')}`);
  const rs = byClass['RETREAT_SLOW'] ?? [];
  const flights = runs.flatMap((s: any) => s.flightRows);
  let leadBeyond = 0, leadOnside = 0, noFlight = 0;
  const dIssues: number[] = [];
  for (const f of rs) {
    dIssues.push(f.liveRun.dIssue);
    const side = sideOf.get(f.receiver) ?? 'home';
    const cands = flights.filter((fl: any) => fl.receiver === f.receiver && fl.resolveTick <= f.tick && f.tick - fl.resolveTick <= 60);
    if (!cands.length) { noFlight++; continue; }
    const fl = cands[cands.length - 1];
    const leadAttack = side === 'home' ? fl.leadX : 110 - fl.leadX;
    if (leadAttack > f.secondLast) leadBeyond++; else leadOnside++;
  }
  console.log(`   RETREAT_SLOW n=${rs.length}: lead beyond line at flag tick=${leadBeyond}, lead onside=${leadOnside}, no flight joined=${noFlight}; dIssue median=${stats(dIssues).median} mean=${stats(dIssues).mean}`);
  const jn = byClass['JOINT_NEITHER'] ?? [];
  const jnD = jn.filter((f: any) => f.liveRun).map((f: any) => f.liveRun.dIssue);
  console.log(`   JOINT_NEITHER n=${jn.length}: dIssue median=${stats(jnD).median} mean=${stats(jnD).mean} (one step is 0.14-0.39m — dIssue below one step means the first step crosses)`);
  const runner = byClass['RUNNER'] ?? [];
  console.log(`   RUNNER n=${runner.length}`);
}

console.log('\n=== (c) Q4 corrected — runState only valid in possession; distance-to-line of stand ===');
for (const [label, runs] of [['L5b', raw.l5b], ['PRE', raw.pre]] as const) {
  const rows = runs.flatMap((s: any) => s.diag.standRows.map((r: any) => ({ ...r, seed: s.seed })));
  // Line per (seed,tick) from the 22 rows: home line = 2nd largest x among away; away line = 2nd smallest x among home.
  const byTick = new Map<string, any[]>();
  for (const r of rows) { const k = `${r.seed}|${r.tick}`; if (!byTick.has(k)) byTick.set(k, []); byTick.get(k)!.push(r); }
  const lineAt = new Map<string, { home: number; away: number }>();
  for (const [k, arr] of byTick) {
    const awayX = arr.filter((r) => r.side === 'away').map((r) => r.x).sort((a, b) => b - a);
    const homeX = arr.filter((r) => r.side === 'home').map((r) => r.x).sort((a, b) => a - b);
    lineAt.set(k, { home: awayX.length >= 2 ? awayX[1] : 110, away: homeX.length >= 2 ? homeX[1] : 0 });
  }
  const byPlayer = new Map<string, any[]>();
  for (const r of rows) { const k = `${r.seed}|${r.name}`; if (!byPlayer.has(k)) byPlayer.set(k, []); byPlayer.get(k)!.push(r); }
  const samples: any[] = [];
  for (const arr of byPlayer.values()) {
    arr.sort((a, b) => a.tick - b.tick);
    for (let i = 1; i < arr.length; i++) {
      if (arr[i].tick - arr[i - 1].tick !== 30) continue;
      const s0 = arr[i - 1];
      const d = Math.hypot(arr[i].x - s0.x, arr[i].y - s0.y);
      const line = lineAt.get(`${s0.seed}|${s0.tick}`);
      const atk = s0.side === 'home' ? s0.x : 110 - s0.x;
      const lineAtk = line ? (s0.side === 'home' ? line.home : 110 - line.away) : null;
      const dLine = lineAtk != null ? +(atk - lineAtk).toFixed(2) : null;
      samples.push({
        seed: s0.seed, name: s0.name, side: s0.side, pos: s0.pos, role: s0.role, phase: s0.phase,
        inPoss: s0.possession === s0.side,
        runState: s0.possession === s0.side && s0.runKind ? (s0.runSpeed === 'sprint' ? 'sprint-run' : 'jog-run') : 'no-live-run',
        effort: s0.effort, disp: +d.toFixed(2), stand: d < 0.5, dLine,
      });
    }
  }
  const n = samples.length, st = samples.filter((s) => s.stand);
  console.log(`-- ${label}: ${n} samples, stand=${st.length} (${(100 * st.length / n).toFixed(1)}%)`);
  const agg = (key: (s: any) => string) => {
    const m = new Map<string, { n: number; stand: number }>();
    for (const s of samples) { const k = key(s); const e = m.get(k) ?? { n: 0, stand: 0 }; e.n++; if (s.stand) e.stand++; m.set(k, e); }
    return [...m.entries()].sort((a, b) => b[1].n - a[1].n).map(([k, e]) => `${k}: ${e.stand}/${e.n}=${(100 * e.stand / e.n).toFixed(1)}%`).join(' | ');
  };
  console.log(`   in-possession only, by runState: ${agg((s) => (s.inPoss ? s.runState : 'OUT-OF-POSS'))}`);
  console.log(`   in-possession, by role: ${agg((s) => (s.inPoss ? (s.role ?? 'null') : 'OUT'))}`);
  console.log(`   out-of-possession, by role: ${agg((s) => (!s.inPoss ? (s.role ?? 'null') : 'IN'))}`);
  // Distance-to-line: stand vs moving, for attackers (Attack/Progress roles, in possession).
  const att = samples.filter((s) => s.inPoss && (s.role === 'Attack' || s.role === 'Progress') && s.dLine != null);
  const attStand = att.filter((s) => s.stand);
  const attMove = att.filter((s) => !s.stand);
  console.log(`   Attack/Progress in-possession: dLine median stand=${stats(attStand.map((s) => s.dLine)).median}m (mean ${stats(attStand.map((s) => s.dLine)).mean}) vs moving=${stats(attMove.map((s) => s.dLine)).median}m (mean ${stats(attMove.map((s) => s.dLine)).mean})`);
  console.log(`   Attack/Progress stand samples with |dLine|<=0.5m (at the line): ${attStand.filter((s) => Math.abs(s.dLine) <= 0.5).length}/${attStand.length} (${(100 * attStand.filter((s) => Math.abs(s.dLine) <= 0.5).length / Math.max(attStand.length, 1)).toFixed(1)}%) vs moving: ${attMove.filter((s) => Math.abs(s.dLine) <= 0.5).length}/${attMove.length} (${(100 * attMove.filter((s) => Math.abs(s.dLine) <= 0.5).length / Math.max(attMove.length, 1)).toFixed(1)}%)`);
  const df = samples.filter((s) => ['DC', 'DL', 'DR', 'WBL', 'WBR'].includes(s.pos));
  console.log(`   back-line (DC/DL/DR/WBL/WBR) stand=${(100 * df.filter((s) => s.stand).length / Math.max(df.length, 1)).toFixed(1)}% (n=${df.length}); in-possession=${(100 * df.filter((s) => s.inPoss && s.stand).length / Math.max(df.filter((s) => s.inPoss).length, 1)).toFixed(1)}% out=${(100 * df.filter((s) => !s.inPoss && s.stand).length / Math.max(df.filter((s) => !s.inPoss).length, 1)).toFixed(1)}%`);
}
