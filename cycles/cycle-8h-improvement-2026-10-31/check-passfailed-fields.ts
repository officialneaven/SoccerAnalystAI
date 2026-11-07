// 8h-run verification only: inspect pass_failed event structure (1 seed).
// Does NOT modify src/ or test/. Run: node check-passfailed-fields.ts
import { Sim } from "/home/hatch/workspace/SoccerAnalystAI/engine/src/sim.ts";
import { loadFixture } from "/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts";

const fixture = loadFixture("/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json");
const r = new Sim(fixture.home, fixture.away, {
  seed: 42, matchDurationSeconds: 5400, ticksPerSecond: 30,
  engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03",
  tacticVersion: "4-2-3-1-placeholder",
}).run();
const failed: any[] = r.events.filter((e: any) => e.type === "pass_failed");
const ok: any[] = r.events.filter((e: any) => e.type === "pass");
console.log("pass_failed count:", failed.length, "pass count:", ok.length);
console.log("pass_failed keys:", failed.length ? Object.keys(failed[0]).join(",") : "none");
console.log("pass_failed sample:", failed.length ? JSON.stringify(failed[0]).slice(0, 600) : "none");
console.log("pass keys:", ok.length ? Object.keys(ok[0]).join(",") : "none");
console.log("pass sample:", ok.length ? JSON.stringify(ok[0]).slice(0, 600) : "none");
for (const f of ["underPressure", "third", "distance", "destination", "pressure", "zone", "direction"]) {
  const n = failed.filter((e: any) => (f in e) || JSON.stringify(e).includes(f)).length;
  console.log(`field '${f}' in pass_failed: ${n}/${failed.length}`);
}
