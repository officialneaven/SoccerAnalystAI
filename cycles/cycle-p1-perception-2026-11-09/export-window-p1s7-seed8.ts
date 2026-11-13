// 60s window export for tactical-lab viewer v8.9 — P1 step 7, seed 8.
// Reproduces the v3 production method EXACTLY (soccertrack-data/engine-window-v3.json):
//   full 90-min sim -> first goal +/- 30s (exact, unrounded) -> exportTimeline()
//   -> wrap { timeline: <raw exportTimeline output>, summary: {...} }.
// Does NOT post-process into viewer display shape (no display ids, no
// segment-relative t) — that is run-sim-export.ts's job; v3 is the raw
// exporter output + summary. Does NOT modify src/ or test/.
// Usage: node export-window-p1s7-seed8.ts  (from this cycle dir)
// Output: ~/workspace/SoccerAnalystAI/soccertrack-data/engine-window-p1s7-seed8.json
import { pathToFileURL } from "node:url";
import fs from "node:fs";

const engineRoot = new URL("../../engine", import.meta.url).pathname;
const { Sim } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
const { exportTimeline } = await import(pathToFileURL(`${engineRoot}/src/timeline-export.ts`).href);

const fixture = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
const config = {
  seed: 8,
  matchDurationSeconds: 5400,
  ticksPerSecond: 30,
  engineVersion: "0.7.0",
  datasetVersion: "fm84-2026-07-03",
  tacticVersion: "4-2-3-1-placeholder",
};
const r = new Sim(fixture.home, fixture.away, config).run();
console.log(`score ${r.scoreHome}-${r.scoreAway}`);

const goals = r.events
  .filter((e: any) => e.type === "goal")
  .sort((a: any, b: any) => (a.tSec ?? 0) - (b.tSec ?? 0));
console.log("goals:", goals.map((g: any) => `${g.tSec}s team=${g.team} scorer=${g.player} detail=${g.detail ?? ""}`).join(" | ") || "none");

// Cross-check against the deploy coordinator's full-match timeline
// (viewer-3d/timelines/mu-ars-full-seed8-l5c.json, engine P1 step 7, commit 0ec19fd):
// score 3-1; Saka 150.63333333333333, Rashford 2215, Fernandes 2673.1, Sesko 3310.4.
// Determinism: same seed + same tree must reproduce exactly. Mismatch -> STOP.
// Expected times come from the coordinator's post-processed file, where
// event t is rounded to 0.1s — compare with 0.05s tolerance, keep raw tSec as truth.
const expectedGoals: Array<[number, string]> = [
  [150.6, "Bukayo Saka"],
  [2215, "Marcus Rashford"],
  [2673.1, "Bruno Fernandes"],
  [3310.4, "Benjamin Šeško"],
];
if (r.scoreHome !== 3 || r.scoreAway !== 1) throw new Error(`score mismatch: got ${r.scoreHome}-${r.scoreAway}, expected 3-1`);
if (goals.length !== expectedGoals.length) throw new Error(`goal count mismatch: got ${goals.length}, expected ${expectedGoals.length}`);
for (let i = 0; i < expectedGoals.length; i++) {
  const [t, scorer] = expectedGoals[i];
  // Expected times come from the coordinator's post-processed file, where
  // event t is rounded to 0.1s — compare rounded, keep raw tSec as truth.
  if (Math.abs((goals[i].tSec as number) - t) > 0.05 || goals[i].player !== scorer) {
    throw new Error(`goal ${i} mismatch: got ${goals[i].tSec}s ${goals[i].player}, expected ~${t}s ${scorer}`);
  }
}
console.log("cross-check vs deploy timeline: MATCH (3-1, 4 goals, same times/scorers)");

// Window: 30s before -> 30s after the FIRST goal (v3 method, exact, unrounded).
const goalT = goals[0].tSec as number;
const startSec = goalT - 30;
const endSec = goalT + 30;
console.log(`window: ${startSec}-${endSec}s (first goal at ${goalT}s, ${goals[0].team} ${goals[0].player})`);

const exp = exportTimeline(r, { startSec, endSec, homeCode: "MU", awayCode: "ARS" });
console.log(`exported frames: ${exp.frames.length}, events in window: ${exp.events.length}`);

// Summary: same shape as v3's summary.
const typeCounts: Record<string, number> = {};
for (const e of r.events) typeCounts[e.type] = (typeCounts[e.type] ?? 0) + 1;
const summary = {
  seed: 8,
  scoreHome: r.scoreHome,
  scoreAway: r.scoreAway,
  goal_t: goalT,
  window: { startSec, endSec },
  event_counts_full: typeCounts,
  window_events: exp.events,
  stats: exp.stats,
  fixture_source: "FM84 July 26 27 Season Update.fm, FM26 build 26.3.2, database 26.2.0, in-game 2026-07-03; highest CA per natural first position",
};

const out = { timeline: exp, summary };
const outPath = new URL("../../soccertrack-data/engine-window-p1s7-seed8.json", import.meta.url).pathname;
fs.writeFileSync(outPath, JSON.stringify(out));
console.log(`wrote ${outPath} (${fs.statSync(outPath).size} bytes)`);
console.log(`frames: ${exp.frames.length} (t ${exp.frames[0].t}..${exp.frames[exp.frames.length - 1].t}), players: ${exp.players.length}, events: ${exp.events.length}`);
console.log(`goal events in window: ${exp.events.filter((e: any) => e.action === "goal").map((e: any) => `${e.t}s ${e.player} (${e.note})`).join(" | ")}`);
