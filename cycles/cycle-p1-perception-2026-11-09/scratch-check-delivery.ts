import { pathToFileURL } from "node:url";
const engineRoot = process.argv[2];
const { Sim } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
const fixture = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
const r: any = new Sim(fixture.home, fixture.away, { seed: 42, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03", tacticVersion: "4-2-3-1-placeholder" }).run();
const evs = r.events;
const RT = ["goal_kick", "throw_in", "corner", "free_kick", "penalty"];
const seen: Record<string, number> = {};
for (let i = 0; i < evs.length; i++) {
  const e = evs[i];
  if (RT.includes(e.type) && (seen[e.type] ?? 0) < 2) {
    seen[e.type] = (seen[e.type] ?? 0) + 1;
    const next = evs.slice(i + 1, i + 4).map((x: any) => `${x.type}@${x.tick}`).join(", ");
    console.log(`${e.type}@${e.tick} -> next: ${next}`);
  }
}
