// Probe: replicate sim.test.ts "contract events carry tags" on a given checkout.
import { join } from "node:path";
import { pathToFileURL } from "node:url";
const repoRoot = process.argv[2];
const { Sim } = await import(pathToFileURL(join(repoRoot, "engine/src/sim.ts")).href);
const { loadFixture } = await import(pathToFileURL(join(repoRoot, "engine/src/fixtures.ts")).href);
const fixture = loadFixture(join(repoRoot, "engine/fixtures-mu-vs-arsenal.json"));
function config(seed) {
  return { seed, matchDurationSeconds: 600, ticksPerSecond: 30, engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03", tacticVersion: "4-2-3-1-placeholder" };
}
for (const seed of [42, 1, 2, 3]) {
  const r = new Sim(fixture.home, fixture.away, config(seed)).run();
  const passes = r.events.filter((e) => e.type === "pass");
  const shots = r.events.filter((e) => e.type === "shot");
  const sb = r.events.filter((e) => e.type === "second_ball");
  console.log(`seed ${seed}: shots=${shots.length} passes=${passes.length} sb=${sb.length}`);
  if (!shots.length) continue;
  const badPass = passes.find((e) => e.distance === undefined || e.progressive === undefined || e.underPressure === undefined || e.breaksPress === undefined || !(["own", "mid", "final"].includes(e.third)) || e.lineBroken === undefined || e.intoBox === undefined || e.isCross === undefined);
  console.log("  badPass:", badPass ? JSON.stringify(badPass) : "none");
  const badShot = shots.find((e) => e.nearestDef === undefined || e.distance === undefined || (e).xgot !== undefined);
  console.log("  badShot:", badShot ? JSON.stringify(badShot) : "none");
  const progEvents = passes.filter((e) => e.progressive).length;
  const lbEvents = passes.filter((e) => e.lineBroken).length;
  const progCounters = (r.playerMetrics ?? []).reduce((s, p) => s + p.progPass, 0);
  const lbCounters = (r.playerMetrics ?? []).reduce((s, p) => s + p.lineBreakPass, 0);
  console.log(`  progEvents=${progEvents} progCounters=${progCounters} lbEvents=${lbEvents} lbCounters=${lbCounters}`);
  const parried = r.events.filter((e) => e.type === "save" && (((e.detail ?? "").startsWith("parried saveProb")) || ((e.detail ?? "").startsWith("parried header"))));
  const blockedInPlay = r.events.filter((e) => e.type === "block" && !r.events.some((c) => c.type === "corner" && c.tick === e.tick));
  console.log(`  sb=${sb.length} parried=${parried.length} blockedInPlay=${blockedInPlay.length} sbTriggers=${JSON.stringify(sb.map((e) => e.secondBallTrigger))}`);
  break;
}
