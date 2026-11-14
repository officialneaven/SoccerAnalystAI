// P1 A/B probe — P1 tree (HEAD after goal-kick floor recal >4, incl. step 7
// + QC fixes + orbit fix) vs baseline v10 (main 94697f0), seeds 42/1/2,
// 5400 s. Two passes per tree/seed:
//   (1) plain Sim.run() -> headline counts + stand% (vong10 method: 1 s
//       snapshots, 1 s bands) + recvDisp (snapshot join, measure-headline.ts
//       method) + goal-kick count.
//   (2) tick-by-tick stepping (mirrors Sim.run() exactly, incl. the
//       half-time rest at tick 81000) -> mean lead of successful receives,
//       longest restartPending window, pending/restriction/dead ticks,
//       ball-in-play share, watchdog counters (null on v10 — no watchdog
//       there). Headline reproduction vs pass (1) must match digit-for-digit.
// NOTE: baseline v10 has NO orbit fix, so stall windows may appear there
// (maxWindow/dead time read with that caveat, not as a P1 regression).
// Goal-kick gate uses the NEW floor >4/4x1800s (recal 2026-11-13, Danny (a); >5 chosen 2026-11-12 FAILED on post-orbit tree, measured 5).
// Usage: node probe-p1-ab.ts <baselineEngineRoot> <fixEngineRoot> <outJson>
import { pathToFileURL } from "node:url";
import { writeFileSync } from "node:fs";

const [baselineRoot, fixRoot, outJson] = process.argv.slice(2);
if (!baselineRoot || !fixRoot) throw new Error("usage: node probe-p1-ab.ts <baselineEngineRoot> <fixEngineRoot> [outJson]");
const SEEDS = [42, 1, 2];
const SECONDS = 5400;
const TOTAL = SECONDS * 30;
const CFG = { matchDurationSeconds: SECONDS, ticksPerSecond: 30, engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03", tacticVersion: "4-2-3-1-placeholder" };

const TARGET_RE = /to (.+?)(?: p=| intercepted by| receiver didn't reach| first touch lost| ball out of play|$)/;
function dist(a: { x: number; y: number }, b: { x: number; y: number }) { return Math.hypot(a.x - b.x, a.y - b.y); }
function stats(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b);
  const mean = s.length ? s.reduce((a, b) => a + b, 0) / s.length : 0;
  return { n: s.length, mean: +mean.toFixed(2), median: s.length ? +s[Math.floor(s.length / 2)].toFixed(2) : 0 };
}

function headline(events: any[]) {
  const cnt: Record<string, number> = {};
  for (const e of events) cnt[e.type] = (cnt[e.type] || 0) + 1;
  const goals = cnt["goal"] || 0, saves = cnt["save"] || 0;
  const passes = cnt["pass"] || 0, passFail = cnt["pass_failed"] || 0;
  return {
    goals, shots: cnt["shot"] || 0, passes, passFail,
    passPct: passes + passFail ? +(passes / (passes + passFail)).toFixed(3) : null,
    offsides: cnt["offside"] || 0, throwIn: cnt["throw_in"] || 0,
    goalKicks: cnt["goal_kick"] || 0, corners: cnt["corner"] || 0,
    lockedSave: saves + goals ? +(saves / (saves + goals)).toFixed(3) : null,
    saves,
    notReached: events.filter((e: any) => e.type === "pass_failed" && (e.detail ?? "").includes("receiver didn't reach landing")).length,
  };
}

async function measure(engineRoot: string, label: string) {
  const { Sim } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
  const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
  const fixture = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
  const perSeed: any[] = [];
  for (const seed of SEEDS) {
    // Pass (1): plain run — headline + stand% + recvDisp.
    const r: any = new Sim(fixture.home, fixture.away, { seed, ...CFG }).run();
    const head = headline(r.events);
    const snaps = [...r.snapshots].sort((a: any, b: any) => a.tick - b.tick);
    let stand = 0, moveSamples = 0;
    for (let i = 1; i < snaps.length; i++) {
      const a = snaps[i - 1], b = snaps[i];
      if (b.tick - a.tick !== 30) continue;
      const mb = new Map(b.players.map((p: any) => [p.name, p]));
      for (const pa of a.players) {
        const pb = mb.get(pa.name);
        if (pb) { if (dist(pa, pb) < 0.5) stand++; moveSamples++; }
      }
    }
    const standPct = moveSamples ? +(stand / moveSamples).toFixed(3) : null;
    const recvDisps: number[] = [];
    let recvStatic = 0;
    for (const e of r.events) {
      if (e.type !== "pass") continue;
      const m = (e.detail || "").match(TARGET_RE);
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
      const rd = dist(recvK, recvR);
      recvDisps.push(+rd.toFixed(1));
      if (rd < 1) recvStatic++;
    }
    const recvDisp = stats(recvDisps);
    const fracRecvStatic = recvDisps.length ? +(recvStatic / recvDisps.length).toFixed(3) : null;

    // Pass (2): tick stepping — mean lead + restartPending/dead time.
    const sim: any = new Sim(fixture.home, fixture.away, { seed, ...CFG });
    sim.kickoff(0, "home");
    sim.refreshTeamRoles(0);
    let active: any = null;
    const succLead: number[] = [];
    let pendingTicks = 0, restrictionTicks = 0;
    let cur: any = null;
    const windows: number[] = [];
    for (let tick = 1; tick <= TOTAL; tick++) {
      if (tick === 81000) {
        for (const p of sim.players) p.energy = Math.min(100, p.energy + 12);
      }
      const prevEvents = sim.events.length;
      sim.step(tick);
      const rp = sim.restartPending;
      if (rp) pendingTicks++;
      if (sim.restartRestriction) restrictionTicks++;
      if (rp && !cur) cur = { startTick: tick };
      else if (!rp && cur) { windows.push(tick - cur.startTick); cur = null; }
      const fl = sim.flight;
      const newEvents = sim.events.slice(prevEvents);
      if (active && (!fl || fl.startTick !== active.startTick)) {
        const ok = newEvents.some((e: any) => e.type === "pass" && (e.detail ?? "").includes(`to ${active.targetName}`));
        if (ok) succLead.push(active.leadDist);
        active = null;
      }
      if (fl && fl.kind === "pass" && fl.targetPlayer && (!active || active.startTick !== fl.startTick)) {
        const tp = fl.targetPlayer;
        active = {
          targetName: tp.input.name, startTick: fl.startTick,
          leadDist: Math.hypot(fl.targetX - tp.x, fl.targetY - tp.y),
        };
      }
    }
    if (cur) windows.push(TOTAL - cur.startTick + 1);
    const headStep = headline(sim.events);
    const repro = ["goals", "shots", "passes", "passFail", "passPct", "offsides", "throwIn", "goalKicks", "corners", "lockedSave", "notReached"]
      .every((k) => (head as any)[k] === (headStep as any)[k]);
    const meanLead = succLead.length ? +(succLead.reduce((a, b) => a + b, 0) / succLead.length).toFixed(2) : null;
    const row = {
      seed, ...head, standPct, moveSamples,
      recvDisp, fracRecvStatic,
      meanLead, meanLeadN: succLead.length,
      maxWindow: windows.length ? Math.max(...windows) : 0, windows: windows.length,
      pendingTicks, restrictionTicks,
      deadTicks: pendingTicks + restrictionTicks,
      ballInPlayShare: +((TOTAL - pendingTicks - restrictionTicks) / TOTAL).toFixed(4),
      watchdogWalkInterventions: sim.watchdogWalkInterventions ?? null,
      watchdogSnapInterventions: sim.watchdogSnapInterventions ?? null,
      reproductionDigitForDigit: repro,
    };
    perSeed.push(row);
    console.log(`${label} seed=${seed} goals=${head.goals} shots=${head.shots} pass%=${head.passPct} stand%=${standPct} off=${head.offsides} ti=${head.throwIn} save=${head.lockedSave} lead=${meanLead} (n=${succLead.length}) NR=${head.notReached} recvDispMed=${recvDisp.median} recvStatic=${fracRecvStatic} gk=${head.goalKicks} maxWin=${row.maxWindow} dead=${row.deadTicks} bip=${row.ballInPlayShare} walk=${row.watchdogWalkInterventions} snap=${row.watchdogSnapInterventions} repro=${repro}`);
  }
  return { label, engineRoot, perSeed };
}

const baseline = await measure(baselineRoot, "BASELINE-v10-94697f0");
const fix = await measure(fixRoot, "FIX-p1-recal-gk4");
const out = { baseline, fix, seeds: SEEDS, seconds: SECONDS, goalKickFloor: ">4 per 4x1800s (recal 2026-11-13, Danny (a))" };
writeFileSync(outJson || "probe-p1-ab.json", JSON.stringify(out, null, 2));
console.log("PROBE-P1-AB done");
