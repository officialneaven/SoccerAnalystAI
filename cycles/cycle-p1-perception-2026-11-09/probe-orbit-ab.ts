// ORBIT A/B probe — post-fix tree vs cf8a346 baseline tree, seeds 42/1/2,
// 5400 s, tick-by-tick stepping (mirrors Sim.run() exactly, incl. the
// half-time rest at tick 81000; snapshots skipped — pure reads).
// Metrics (definitions per DESIGN-P1 §5 / diag-l4b.ts abMetrics +
// measure-lead-seeds.ts): passPct, offsides, throwIn, lockedSave
// (saves/(saves+goals)), NOT_REACHED ("receiver didn't reach
// landing"), mean lead of successful receives, goal kicks, longest
// restartPending window, dead time (pending + restriction ticks) and
// ball-in-play share, watchdog counters. Headline reproduction vs a
// plain Sim.run() on the same tree/seed must match digit-for-digit.
// Usage: node probe-orbit-ab.ts <baselineRoot> <fixRoot> <outJson>
import { pathToFileURL } from "node:url";
import { writeFileSync } from "node:fs";

const [baselineRoot, fixRoot, outJson] = process.argv.slice(2);
if (!baselineRoot || !fixRoot) throw new Error("usage: node probe-orbit-ab.ts <baselineRoot> <fixRoot> [outJson]");
const SEEDS = [42, 1, 2];
const SECONDS = 5400;
const TOTAL = SECONDS * 30;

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
    const sim: any = new Sim(fixture.home, fixture.away, {
      seed, matchDurationSeconds: SECONDS, ticksPerSecond: 30,
      engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03", tacticVersion: "4-2-3-1-placeholder",
    });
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
    const head = headline(sim.events);
    // Reproduction check vs plain Sim.run() (same tree, same seed).
    const r: any = new Sim(fixture.home, fixture.away, {
      seed, matchDurationSeconds: SECONDS, ticksPerSecond: 30,
      engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03", tacticVersion: "4-2-3-1-placeholder",
    }).run();
    const headRun = headline(r.events);
    const repro = ["goals", "shots", "passes", "passFail", "passPct", "offsides", "throwIn", "goalKicks", "corners", "lockedSave", "notReached"]
      .every((k) => (head as any)[k] === (headRun as any)[k]);
    const meanLead = succLead.length ? +(succLead.reduce((a, b) => a + b, 0) / succLead.length).toFixed(2) : null;
    const row = {
      seed, ...head, meanLead, meanLeadN: succLead.length,
      maxWindow: windows.length ? Math.max(...windows) : 0, windows: windows.length,
      pendingTicks, restrictionTicks,
      deadTicks: pendingTicks + restrictionTicks,
      ballInPlayShare: +((TOTAL - pendingTicks - restrictionTicks) / TOTAL).toFixed(4),
      watchdogWalkInterventions: sim.watchdogWalkInterventions ?? null,
      watchdogSnapInterventions: sim.watchdogSnapInterventions ?? null,
      reproductionDigitForDigit: repro,
    };
    perSeed.push(row);
    console.log(`${label} seed=${seed} pass%=${head.passPct} off=${head.offsides} ti=${head.throwIn} save=${head.lockedSave} lead=${meanLead} (n=${succLead.length}) NR=${head.notReached} gk=${head.goalKicks} shots=${head.shots} goals=${head.goals} maxWin=${row.maxWindow} dead=${row.deadTicks} bip=${row.ballInPlayShare} walk=${row.watchdogWalkInterventions} snap=${row.watchdogSnapInterventions} repro=${repro}`);
  }
  return { label, engineRoot, perSeed };
}

const baseline = await measure(baselineRoot, "BASELINE-cf8a346");
const fix = await measure(fixRoot, "FIX-orbit");
const out = { baseline, fix };
writeFileSync(outJson || "probe-orbit-ab.json", JSON.stringify(out, null, 2));
console.log("PROBE-ORBIT-AB done");
