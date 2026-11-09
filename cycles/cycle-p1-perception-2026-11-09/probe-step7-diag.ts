// P1 step-7 STOP diagnosis probe (hard gate: 4 new suite fails).
// Part A — GK recycle: count pass/pass_failed events to a GK by third
// (seeds 42,1,2, 90 min each) + targeted scoring: DM carrier in own
// third, GK track BLANK vs fresh — GK score + rank in scorePassTargets.
// Part B — pass_failed leadX: list every pass_failed event whose
// intended lead is out of pitch, with seed/tick/detail/lead.
// Part C — injury: for seeds 42,1,2,3,7,5,6,8 step tick by tick; on
// each injury record restartPending state + restart events in the
// preceding 300 ticks + whether dropped_ball fired at the same tick.
// Usage: node probe-step7-diag.ts <engineRoot>  (from the cycle dir)
import { pathToFileURL } from "node:url";
const engineRoot = process.argv[2];
const { Sim } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
const fixture = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
const gkNames = [...fixture.home.players, ...fixture.away.players]
  .filter((p: any) => p.position === "GK")
  .map((p: any) => p.name);
const isToGK = (e: any) =>
  (e.type === "pass" || e.type === "pass_failed") &&
  gkNames.some((n: string) => (e.detail ?? "").includes(`to ${n}`));
function config(seed: number, seconds = 5400): any {
  return {
    seed,
    matchDurationSeconds: seconds,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  };
}

// ---- Part A: toGK counts per seed ----
for (const seed of [42, 1, 2]) {
  const r: any = new Sim(fixture.home, fixture.away, config(seed)).run();
  const toGK = r.events.filter(isToGK);
  const byThird = (type: string) =>
    ["own", "mid", "final"].map(
      (t) => `${t}:${toGK.filter((e: any) => e.type === type && e.third === t).length}`,
    ).join(" ");
  console.log(
    `A seed=${seed} toGK pass [${byThird("pass")}] pass_failed [${byThird("pass_failed")}] total=${toGK.length}`,
  );
}

// ---- Part A2: targeted GK scoring (BLANK vs fresh track) ----
{
  const sim: any = new Sim(fixture.home, fixture.away, config(42));
  sim.kickoff(0, "home");
  sim.refreshTeamRoles(0);
  const carrier = sim.players.find((p: any) => p.side === "home" && p.input.position === "DM");
  const gk = sim.players.find((p: any) => p.side === "home" && p.input.position === "GK");
  sim.carrier = carrier;
  sim.possession = "home";
  // Put the carrier in the own third with the ball, GK at its anchor.
  carrier.x = 30; carrier.y = 34;
  const gkIdx = sim.players.indexOf(gk);
  const rankOf = (scored: any[], m: any) => {
    const s = [...scored].sort((a, b) => b.score - a.score);
    return { rank: s.findIndex((x) => x.m === m) + 1, score: scored.find((x) => x.m === m)?.score };
  };
  // BLANK GK track (never seen — the usual state: GK 40+ m behind carrier).
  carrier.perception.mates.set(gkIdx, { lastX: gk.x, lastY: gk.y, vx: 0, vy: 0, lastSeenTick: -100000, visibility: "MEMORY" });
  let res = sim.scorePassTargets(carrier, 0, true);
  let g = rankOf(res.scored, gk);
  console.log(`A2 GK track BLANK: score=${g.score?.toFixed(3)} rank=${g.rank}/${res.scored.length} target=${res.target?.input?.position}`);
  // Fresh GK track (just scanned, at true position).
  carrier.perception.mates.set(gkIdx, { lastX: gk.x, lastY: gk.y, vx: 0, vy: 0, lastSeenTick: 0, visibility: "DIRECT" });
  res = sim.scorePassTargets(carrier, 0, true);
  g = rankOf(res.scored, gk);
  console.log(`A2 GK track FRESH: score=${g.score?.toFixed(3)} rank=${g.rank}/${res.scored.length} target=${res.target?.input?.position}`);
}

// ---- Part B: out-of-pitch intended leads on pass_failed ----
for (const seed of [42, 1, 2]) {
  const r: any = new Sim(fixture.home, fixture.away, config(seed)).run();
  const bad = r.events.filter(
    (e: any) =>
      e.type === "pass_failed" &&
      (e.leadX < 0 || e.leadX > 110 || e.leadY < 0 || e.leadY > 68),
  );
  const nFailed = r.events.filter((e: any) => e.type === "pass_failed").length;
  console.log(`B seed=${seed} pass_failed=${nFailed} out-of-pitch leads=${bad.length}`);
  for (const e of bad) {
    console.log(`B   seed=${seed} tick=${e.tick} leadX=${e.leadX} leadY=${e.leadY} detail=${e.detail}`);
  }
}

// ---- Part C: injury vs restartPending ----
const RESTART_TYPES = ["goal_kick", "throw_in", "corner", "free_kick", "penalty"];
for (const seed of [42, 1, 2, 3, 7, 5, 6, 8]) {
  const sim: any = new Sim(fixture.home, fixture.away, config(seed));
  const TICKS = 5400 * 30;
  // Mirror run() exactly (kickoff + roles + snapshot + HT energy bump)
  // so the trajectory matches the test's.
  sim.kickoff(0, "home");
  sim.refreshTeamRoles(0);
  sim.snapshot(0);
  let seenEvents = 0;
  for (let tick = 1; tick <= TICKS; tick++) {
    if (tick === 81000) {
      for (const p of sim.players) p.energy = Math.min(100, p.energy + 12);
    }
    sim.step(tick);
    const evs = sim.events ?? [];
    for (let i = seenEvents; i < evs.length; i++) {
      const e = evs[i];
      if (e.type === "injury") {
        const recentRestart = evs.some(
          (x: any) =>
            RESTART_TYPES.includes(x.type) && x.tick < e.tick && x.tick >= e.tick - 300,
        );
        const db = evs.some((x: any) => x.type === "dropped_ball" && x.tick === e.tick);
        console.log(
          `C seed=${seed} injury tick=${e.tick} restartPending=${sim.restartPending?.type ?? "-"} recentRestart300=${recentRestart} dropped_ball=${db}`,
        );
      }
    }
    seenEvents = evs.length;
  }
}
console.log("PROBE-STEP7-DIAG done");
