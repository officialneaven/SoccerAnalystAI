// 8h-run verification only: pass vs pass_failed counts by phase (1 seed).
// Does NOT modify src/ or test/. Run: node check-pass-phase.ts
import { Sim } from "/home/hatch/workspace/SoccerAnalystAI/engine/src/sim.ts";
import { loadFixture } from "/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts";

const fixture = loadFixture("/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json");
const r = new Sim(fixture.home, fixture.away, {
  seed: 42, matchDurationSeconds: 5400, ticksPerSecond: 30,
  engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03",
  tacticVersion: "4-2-3-1-placeholder",
}).run();
const byPhase: Record<string, { pass: number; failed: number }> = {};
for (const e of r.events as any[]) {
  if (e.type !== "pass" && e.type !== "pass_failed") continue;
  const p = e.phase ?? "BLANK";
  byPhase[p] ??= { pass: 0, failed: 0 };
  if (e.type === "pass") byPhase[p].pass += 1; else byPhase[p].failed += 1;
}
for (const [p, c] of Object.entries(byPhase).sort()) {
  const tot = c.pass + c.failed;
  console.log(`${p}: pass=${c.pass} failed=${c.failed} success=${(100 * c.pass / Math.max(1, tot)).toFixed(1)}%`);
}
