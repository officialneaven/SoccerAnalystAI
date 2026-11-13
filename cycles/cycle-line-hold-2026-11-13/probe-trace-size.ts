// Probe: serialised size of result.lineHold + runLog for a 600 s match.
import { join } from "node:path";
import { pathToFileURL } from "node:url";
const repoRoot = process.argv[2];
const { Sim } = await import(pathToFileURL(join(repoRoot, "engine/src/sim.ts")).href);
const { loadFixture } = await import(pathToFileURL(join(repoRoot, "engine/src/fixtures.ts")).href);
const fixture = loadFixture(join(repoRoot, "engine/fixtures-mu-vs-arsenal.json"));
const r = new Sim(fixture.home, fixture.away, { seed: 42, matchDurationSeconds: 600, ticksPerSecond: 30, engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03", tacticVersion: "4-2-3-1-placeholder" }).run();
const lh = JSON.stringify(r.lineHold);
const rl = JSON.stringify(r.runLog);
console.log("lineHold bytes (600s):", lh.length, "samples:", r.lineHold.samples.length, "transitions:", r.lineHold.transitions.length, "summaries:", r.lineHold.summaries.length);
console.log("runLog bytes (600s):", rl.length, "entries:", r.runLog.length);
console.log("projected lineHold bytes (5400s, x9):", lh.length * 9);
