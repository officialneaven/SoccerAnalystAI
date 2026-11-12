// Scratch diagnosis: toGK (passes back to the GK) per seed, 5400 s,
// on a given tree. Distinguishes "GK recycle structurally dead"
// (toGK = 0 everywhere) from "trajectory noise" (toGK > 0 but no
// own-third success). Usage: node scratch-orbit-togk.ts <engineRoot>
import { pathToFileURL } from "node:url";
const engineRoot = process.argv[2];
const { Sim } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
const f = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
const gkNames = [...f.home.players, ...f.away.players]
  .filter((p: any) => p.position === "GK").map((p: any) => p.name);
const isToGK = (e: any) =>
  (e.type === "pass" || e.type === "pass_failed") &&
  gkNames.some((n: string) => (e.detail ?? "").includes(`to ${n}`));
for (const seed of [42, 1, 2]) {
  const r: any = new Sim(f.home, f.away, {
    seed, matchDurationSeconds: 5400, ticksPerSecond: 30,
    engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03", tacticVersion: "4-2-3-1-placeholder",
  }).run();
  const toGK = r.events.filter(isToGK);
  const byThird: Record<string, number> = {};
  const succOwn = r.events.filter((e: any) => e.type === "pass" && isToGK(e) && e.third === "own").length;
  for (const e of toGK) byThird[e.third ?? "?"] = (byThird[e.third ?? "?"] || 0) + 1;
  const fromFinal = toGK.filter((e: any) => e.third === "final").length;
  console.log(`seed ${seed}: toGK total=${toGK.length} byThird=${JSON.stringify(byThird)} succOwn=${succOwn} fromFinal=${fromFinal} passes=${r.events.filter((e: any) => e.type === "pass").length} shots=${r.events.filter((e: any) => e.type === "shot").length} goals=${r.scoreHome}-${r.scoreAway}`);
}
console.log("TOGK done");
