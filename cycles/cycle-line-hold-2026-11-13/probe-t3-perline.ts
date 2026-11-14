// T3 targeted probe — single seed, dump line-hold trace for per-line analysis.
// Usage: node probe-t3-perline.ts [repoRoot] [outJson] [seed=8]
// Runs ONE full match (5400 s, 30 tps, g_pull=0 default) and writes:
// - transitions: full array (tick, team, line, from, to, triAreas)
// - sampleAgg: samples aggregated by team|phase|line|state (n, len mean/min/max, blank)
//   (raw samples ~1.3M are NOT dumped — too big; aggregation is lossless for D5/D1-per-line)
// - summaries: full 1 Hz per-team summaries (tick, team, phase, counts, meanAbsE, blankLines)
// - phaseWarnings: full array; switches: per-team phase-switch ticks from summaries.
// Does NOT re-run suite or A/B. One seed only, because ab-linehold.json already
// has the 10-seed aggregates; this probe exists only to get the PER-LINE detail
// the A/B script did not save (P4 per-line, D5 time-in-state, D6/D7/D8 timing).
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { writeFileSync } from "node:fs";

const repoRoot = process.argv[2] ?? "/home/hatch/workspace/SoccerAnalystAI";
const outJson = process.argv[3] ?? join(repoRoot, "cycles/cycle-line-hold-2026-11-13/t3-probe-seed8.json");
const seed = Number(process.argv[4] ?? 8);

const { Sim } = await import(pathToFileURL(join(repoRoot, "engine/src/sim.ts")).href);
const { loadFixture } = await import(pathToFileURL(join(repoRoot, "engine/src/fixtures.ts")).href);
const fixture = loadFixture(join(repoRoot, "engine/fixtures-mu-vs-arsenal.json"));

const t0 = Date.now();
const sim = new Sim(fixture.home, fixture.away, {
  seed,
  matchDurationSeconds: 5400,
  ticksPerSecond: 30,
  engineVersion: "0.7.0",
  datasetVersion: "fm84-2026-07-03",
  tacticVersion: "4-2-3-1-placeholder",
});
const r = sim.run();
const secs = +((Date.now() - t0) / 1000).toFixed(1);
const lh = r.lineHold;

const byTeam = { home: [], away: [] };
for (const s of lh.summaries) byTeam[s.team].push(s);
for (const t of ["home", "away"]) byTeam[t].sort((a, b) => a.tick - b.tick);
function phaseAt(team, tick) {
  const arr = byTeam[team];
  let ph = arr.length ? arr[0].phase : null;
  for (const s of arr) {
    if (s.tick <= tick) ph = s.phase;
    else break;
  }
  return ph;
}

const sampleAgg = {};
for (const s of lh.samples) {
  const ph = phaseAt(s.team, s.tick);
  const k = [s.team, ph, s.line, s.state].join("|");
  const a = sampleAgg[k] ?? (sampleAgg[k] = { n: 0, lenSum: 0, lenMin: 1e9, lenMax: -1e9, blank: 0 });
  a.n += 1;
  a.lenSum += s.lenNow;
  if (s.lenNow < a.lenMin) a.lenMin = s.lenNow;
  if (s.lenNow > a.lenMax) a.lenMax = s.lenNow;
  if (s.blank) a.blank += 1;
}
for (const k of Object.keys(sampleAgg)) {
  const a = sampleAgg[k];
  a.lenMean = +(a.lenSum / a.n).toFixed(2);
  delete a.lenSum;
  if (a.lenMin === 1e9) a.lenMin = null;
  if (a.lenMax === -1e9) a.lenMax = null;
}

const switches = {};
for (const t of ["home", "away"]) {
  const arr = byTeam[t];
  const sw = [];
  for (let i = 1; i < arr.length; i++) {
    if (arr[i].phase !== arr[i - 1].phase) {
      sw.push({ tick: arr[i].tick, from: arr[i - 1].phase, to: arr[i].phase });
    }
  }
  switches[t] = sw;
}

const out = {
  seed,
  runSeconds: secs,
  score: `${r.scoreHome}-${r.scoreAway}`,
  transitions: lh.transitions,
  sampleAgg,
  summaries: lh.summaries,
  phaseWarnings: lh.phaseWarnings,
  switches,
  predictions: lh.predictions.length,
};
writeFileSync(outJson, JSON.stringify(out));
console.log(
  `WROTE ${outJson} transitions=${lh.transitions.length} samples=${lh.samples.length} summaries=${lh.summaries.length} warnings=${lh.phaseWarnings.length} runSeconds=${secs}`,
);
