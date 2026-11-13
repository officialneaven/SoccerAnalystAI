// A/B + B-21 measurement for cycle-line-hold-2026-11-13 (T2).
// Usage:
//   node measure-line-hold-ab.ts <repoRoot> <outJson> [gPull=0] [mode=ab|b21] [seeds...]
// - repoRoot: checkout whose engine/ to import (baseline worktree or branch).
// - mode ab: fixed seeds [42,1..9] (default), 1 full match each (5400 s, 30 tps).
// - mode b21: gains [0, 0.05, 0.1, 0.25, 0.5, 1.0] x seeds [42,1,2],
//   D9 residual |e| per gain (B-21 experiment — evidence only, NO gain is
//   chosen here; the choice is Danny/QC's).
// Writes per-seed rows + summary to outJson; prints one line per match.
// No tuning, no thresholds: bands are computed from the baseline run itself.
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { writeFileSync } from "node:fs";

const repoRoot = process.argv[2];
const outJson = process.argv[3];
const gPull = Number(process.argv[4] ?? 0);
const mode = process.argv[5] ?? "ab";
const seedArg = process.argv.slice(6).map(Number).filter((n) => Number.isFinite(n));
const DEFAULT_SEEDS = [42, 1, 2, 3, 4, 5, 6, 7, 8, 9];

const { Sim } = await import(pathToFileURL(join(repoRoot, "engine/src/sim.ts")).href);
const { loadFixture } = await import(pathToFileURL(join(repoRoot, "engine/src/fixtures.ts")).href);

const fixture = loadFixture(join(repoRoot, "engine/fixtures-mu-vs-arsenal.json"));

function countEvents(r, type) {
  return r.events.filter((e) => e.type === type).length;
}

function d9FromSamples(samples) {
  // samples: [{tick, team, line, state, lenNow, lenPhaseStart, blank}]
  // D9(a): mean |e| over non-blank samples. D9(b): share of consecutive
  // 6-tick pairs (same team+line) where |e| increased. D9(c): blank count.
  const byKey = new Map();
  let sumAbs = 0;
  let n = 0;
  let blank = 0;
  for (const s of samples ?? []) {
    if (s.blank) { blank += 1; continue; }
    const e = Math.abs(s.lenNow - s.lenPhaseStart);
    sumAbs += e;
    n += 1;
    const k = `${s.team}:${s.line}`;
    if (!byKey.has(k)) byKey.set(k, []);
    byKey.get(k).push([s.tick, e]);
  }
  let inc = 0;
  let pairs = 0;
  for (const arr of byKey.values()) {
    arr.sort((a, b) => a[0] - b[0]);
    for (let i = 1; i < arr.length; i++) {
      if (arr[i][0] - arr[i - 1][0] !== 6) continue;
      pairs += 1;
      if (arr[i][1] > arr[i - 1][1]) inc += 1;
    }
  }
  return {
    meanAbsE: n ? +(sumAbs / n).toFixed(3) : null,
    samples: n,
    blankSamples: blank,
    incPairs: inc,
    totalPairs: pairs,
    pctIncreased: pairs ? +(100 * inc / pairs).toFixed(1) : null,
  };
}

function runOne(seed, gain) {
  const t0 = Date.now();
  const sim = new Sim(fixture.home, fixture.away, {
    seed,
    matchDurationSeconds: 5400,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
    ...(gain !== 0 ? { lineHoldGPull: gain } : {}),
  });
  const r = sim.run();
  const secs = +((Date.now() - t0) / 1000).toFixed(1);
  const row = {
    seed,
    gPull: gain,
    score: `${r.scoreHome}-${r.scoreAway}`,
    goals: countEvents(r, "goal"),
    shots: countEvents(r, "shot"),
    offsides: countEvents(r, "offside"),
    fouls: countEvents(r, "foul"),
    passes: countEvents(r, "pass"),
    passFailed: countEvents(r, "pass_failed"),
    corners: countEvents(r, "corner"),
    saves: countEvents(r, "save"),
    runSeconds: secs,
  };
  if (r.lineHold) {
    const lh = r.lineHold;
    row.lineHold = {
      transitions: lh.transitions.length,
      breaks: lh.transitions.filter((t) => t.to === "NGẮT-đứt").length,
      p4bWarnings: lh.phaseWarnings.length,
      samples: lh.samples.length,
      summaries: lh.summaries.length,
      predictions: lh.predictions.length,
      summaryByPhase: lh.summaryByPhase,
    };
    row.d9 = d9FromSamples(lh.samples);
  }
  if (r.runLog) {
    const byReason = {};
    let open = 0;
    let cap = 0;
    for (const e of r.runLog) {
      byReason[e.endReason] = (byReason[e.endReason] ?? 0) + 1;
      if (e.endReason === "open") open += 1;
      if (e.endReason === "cap") cap += 1;
    }
    row.runLog = { entries: r.runLog.length, openAtEnd: open, capCloses: cap, byReason };
  }
  console.log(JSON.stringify(row));
  return row;
}

const rows = [];
if (mode === "b21") {
  const gains = [0, 0.05, 0.1, 0.25, 0.5, 1.0];
  const seeds = seedArg.length ? seedArg : [42, 1, 2];
  for (const gain of gains) {
    for (const seed of seeds) rows.push(runOne(seed, gain));
  }
} else {
  const seeds = seedArg.length ? seedArg : DEFAULT_SEEDS;
  for (const seed of seeds) rows.push(runOne(seed, gPull));
}

const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
const summary = {};
for (const k of ["goals", "shots", "offsides", "fouls", "passes", "passFailed", "corners", "saves"]) {
  const vals = rows.map((r) => r[k]);
  summary[k] = { mean: +mean(vals).toFixed(2), min: Math.min(...vals), max: Math.max(...vals) };
}
if (mode === "b21") {
  summary.d9ByGain = {};
  for (const gain of [0, 0.05, 0.1, 0.25, 0.5, 1.0]) {
    const sub = rows.filter((r) => r.gPull === gain && r.d9);
    if (sub.length) {
      summary.d9ByGain[String(gain)] = {
        meanAbsE: +mean(sub.map((r) => r.d9.meanAbsE)).toFixed(3),
        pctIncreased: +mean(sub.map((r) => r.d9.pctIncreased)).toFixed(1),
        samples: sub.reduce((a, r) => a + r.d9.samples, 0),
        blankSamples: sub.reduce((a, r) => a + r.d9.blankSamples, 0),
      };
    }
  }
}
const out = { mode, gPull, repoRoot, seeds: rows.map((r) => r.seed), rows, summary };
writeFileSync(outJson, JSON.stringify(out, null, 2));
console.log(`WROTE ${outJson}`);
