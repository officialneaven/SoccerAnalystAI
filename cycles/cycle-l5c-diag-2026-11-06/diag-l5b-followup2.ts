// DIAG-L5b follow-up 2 (raw-only analysis).
// (1) Q3 RETREAT_SLOW: the offside flag is raised at KICK tick (sim.ts:2124) — join by kickTick,
//     and check the PREVIOUS flight's lead (did it pull the runner across the line?).
// (2) Q1: gkDist (GK distance to shot target at arrival) vs ticksSinceReceipt — is the GK
//     caught out of position by fast receipt-to-shot?
// (3) Q4: out-of-possession stand by distance-to-ball band — does faster ball movement push
//     defenders outside their press radius into static mark/hold?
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

console.log('=== (1) Q3 RETREAT_SLOW — flagged pass (kickTick join) + previous flight ===');
for (const [label, runs] of [['L5b', raw.l5b], ['PRE', raw.pre]] as const) {
  const flags = runs.flatMap((s: any) => s.diag.offFlags.map((f: any) => ({ ...f, seed: s.seed })));
  const flights = runs.flatMap((s: any) => s.flightRows);
  const rs = flags.filter((f: any) => classify(f) === 'RETREAT_SLOW');
  let flaggedLeadBeyond = 0, flaggedLeadOnside = 0, flaggedNoJoin = 0;
  let prevLeadBeyond = 0, prevLeadOnside = 0, prevNoJoin = 0;
  for (const f of rs) {
    const side = sideOf.get(f.receiver) ?? 'home';
    const atk = (x: number) => (side === 'home' ? x : 110 - x);
    // The flagged pass: flight whose kickTick is within 5 ticks of the flag tick (flag is raised at kick).
    const flagged = flights.filter((fl: any) => fl.receiver === f.receiver && Math.abs(fl.kickTick - f.tick) <= 5);
    if (!flagged.length) flaggedNoJoin++;
    else { const fl = flagged[flagged.length - 1]; if (atk(fl.leadX) > f.secondLast) flaggedLeadBeyond++; else flaggedLeadOnside++; }
    // The previous flight to the same receiver (resolved before the flag tick).
    const prev = flights.filter((fl: any) => fl.receiver === f.receiver && fl.resolveTick < f.tick).sort((a: any, b: any) => b.resolveTick - a.resolveTick);
    if (!prev.length) prevNoJoin++;
    else { const fl = prev[0]; if (atk(fl.leadX) > f.secondLast) prevLeadBeyond++; else prevLeadOnside++; }
  }
  console.log(`-- ${label}: RETREAT_SLOW n=${rs.length}; flagged pass lead beyond line=${flaggedLeadBeyond} onside=${flaggedLeadOnside} no-join=${flaggedNoJoin}; previous flight lead beyond=${prevLeadBeyond} onside=${prevLeadOnside} no-join=${prevNoJoin}`);
  const jn = flags.filter((f: any) => classify(f) === 'JOINT_NEITHER');
  const jnLine = jn.filter((f: any) => f.liveRun).map((f: any) => f.secondLast - f.liveRun.slIssue);
  const jnMove = jn.filter((f: any) => f.liveRun).map((f: any) => f.attackX - f.liveRun.attackXIssue);
  console.log(`   JOINT_NEITHER n=${jn.length}: lineDrop median=${stats(jnLine).median} (mean ${stats(jnLine).mean}) | runnerMove median=${stats(jnMove).median} (mean ${stats(jnMove).mean}) | dFlag median=${stats(jn.map((f: any) => f.attackX - f.secondLast)).median}`);
}

console.log('\n=== (2) Q1 — gkDist vs receipt-to-shot time ===');
for (const [label, runs] of [['L5b', raw.l5b], ['PRE', raw.pre]] as const) {
  const shots = runs.flatMap((s: any) => s.diag.shots.map((sh: any) => ({ ...sh, seed: s.seed })));
  const evs = runs.flatMap((s: any) => s.shotEvents);
  const gd = (d: string) => { const m = d.match(/gkDist=([\d.]+)/); return m ? +m[1] : null; };
  const joined: any[] = [];
  for (const e of evs) {
    const g = gd(e.detail);
    if (g == null) continue;
    const sh = shots.filter((s: any) => s.shooter === e.shooter && s.tick <= e.tick && e.tick - s.tick <= 5);
    if (sh.length) joined.push({ gkDist: g, ticksSinceReceipt: sh[sh.length - 1].ticksSinceReceipt, ticksSinceThrough: sh[sh.length - 1].ticksSinceThrough, shotKind: sh[sh.length - 1].shotKind });
  }
  console.log(`-- ${label}: joined=${joined.length}`);
  const fast = joined.filter((j) => j.ticksSinceReceipt != null && j.ticksSinceReceipt <= 90);
  const slow = joined.filter((j) => j.ticksSinceReceipt == null || j.ticksSinceReceipt > 90);
  console.log(`   gkDist when shot <=90 ticks after receipt (n=${fast.length}): mean=${stats(fast.map((j) => j.gkDist)).mean}m median=${stats(fast.map((j) => j.gkDist)).median} | when >90 ticks / no receipt (n=${slow.length}): mean=${stats(slow.map((j) => j.gkDist)).mean}m median=${stats(slow.map((j) => j.gkDist)).median}`);
  const thr = joined.filter((j) => j.ticksSinceThrough != null && j.ticksSinceThrough <= 90);
  console.log(`   gkDist when shot <=90 ticks after a through-ball receipt (n=${thr.length}): mean=${stats(thr.map((j) => j.gkDist)).mean}m`);
}

console.log('\n=== (3) Q4 — out-of-possession stand by distance-to-ball ===');
for (const [label, runs] of [['L5b', raw.l5b], ['PRE', raw.pre]] as const) {
  const rows = runs.flatMap((s: any) => s.diag.standRows.map((r: any) => ({ ...r, seed: s.seed })));
  const byPlayer = new Map<string, any[]>();
  for (const r of rows) { const k = `${r.seed}|${r.name}`; if (!byPlayer.has(k)) byPlayer.set(k, []); byPlayer.get(k)!.push(r); }
  const samples: any[] = [];
  for (const arr of byPlayer.values()) {
    arr.sort((a, b) => a.tick - b.tick);
    for (let i = 1; i < arr.length; i++) {
      if (arr[i].tick - arr[i - 1].tick !== 30) continue;
      const s0 = arr[i - 1];
      if (s0.possession === s0.side) continue; // out-of-possession only
      const d = Math.hypot(arr[i].x - s0.x, arr[i].y - s0.y);
      const dBall = Math.hypot(s0.x - s0.ballX, s0.y - s0.ballY);
      samples.push({ disp: d, stand: d < 0.5, dBall, role: s0.role });
    }
  }
  const band = (d: number) => (d < 5 ? '<5m' : d < 12 ? '5-12m' : d < 20 ? '12-20m' : d < 35 ? '20-35m' : '>35m');
  console.log(`-- ${label}: out-of-possession samples=${samples.length}`);
  for (const b of ['<5m', '5-12m', '12-20m', '20-35m', '>35m']) {
    const g = samples.filter((s) => band(s.dBall) === b);
    console.log(`   ball ${b}: n=${g.length} stand=${(100 * g.filter((s) => s.stand).length / Math.max(g.length, 1)).toFixed(1)}%`);
  }
  const press = samples.filter((s) => s.role === 'Press');
  console.log(`   Press role by ball distance: ` + ['<5m', '5-12m', '12-20m', '20-35m', '>35m'].map((b) => { const g = press.filter((s) => band(s.dBall) === b); return `${b}:${g.length ? (100 * g.filter((s) => s.stand).length / g.length).toFixed(0) + '%' : 'n/a'}(${g.length})`; }).join(' '));
}
