// Scratch diagnosis: sim.test.ts:117 (shot nearestDef undefined) on the
// post-fix tree. Find the first seed with a shot in 600 s and list
// every shot event with its nearestDef + detail.
import { pathToFileURL } from "node:url";
const engineRoot = process.argv[2];
const { Sim } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
const f = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
for (const seed of [42, 1, 2, 3]) {
  const r: any = new Sim(f.home, f.away, {
    seed, matchDurationSeconds: 600, ticksPerSecond: 30,
    engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03", tacticVersion: "4-2-3-1-placeholder",
  }).run();
  const shots = r.events.filter((e: any) => e.type === "shot");
  console.log(`seed ${seed}: ${shots.length} shots`);
  if (shots.length) {
    for (const s of shots) {
      console.log(`  tick=${s.tick} player=${s.player} nearestDef=${s.nearestDef} distance=${s.distance} detail=${s.detail}`);
    }
    break;
  }
}
console.log("DIAG done");
