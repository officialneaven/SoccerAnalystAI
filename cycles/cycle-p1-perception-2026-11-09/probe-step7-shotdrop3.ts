// Shot-drop diagnosis probe, part 3 (DIAG-SHOT-DROP): shot composition by source.
// Runs full matches via Sim.run() (5400 s, seeds 42/1/2) on both trees and
// classifies every shot event by its detail prefix (the only 4 launch sites):
//  - box decide shot: detail starts "q="
//  - long decide shot: detail starts "long shot"
//  - direct free kick: detail starts "free kick"
//  - penalty: detail starts "penalty"
//  - other: anything else (listed verbatim)
// Also bands each class by the event's own shotDistance field.
// Usage: node probe-step7-shotdrop3.ts <step7EngineRoot> <fixEngineRoot>  (from the cycle dir)
import { pathToFileURL } from "node:url";

const [step7Root, fixRoot] = process.argv.slice(2);
if (!step7Root || !fixRoot) throw new Error("usage: node probe-step7-shotdrop3.ts <step7Root> <fixRoot>");

function classify(e: any): string {
  const d = String(e.detail ?? "");
  if (d.startsWith("q=")) return "box";
  if (d.startsWith("long shot")) return "long";
  if (d.startsWith("free kick")) return "fk";
  if (d.startsWith("penalty")) return "penalty";
  return `other:${d.slice(0, 60)}`;
}

async function measure(engineRoot: string, label: string) {
  const { Sim } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
  const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
  const fixture = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
  const tot: any = { shots: 0, box: 0, long: 0, fk: 0, penalty: 0, other: {} as Record<string, number>, boxDist: [] as number[] };
  for (const seed of [42, 1, 2]) {
    const r: any = new Sim(fixture.home, fixture.away, {
      seed, matchDurationSeconds: 5400, ticksPerSecond: 30,
      engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03", tacticVersion: "4-2-3-1-placeholder",
    }).run();
    const per: any = { shots: 0, box: 0, long: 0, fk: 0, penalty: 0, other: {} as Record<string, number>, boxDist: [] as number[] };
    for (const e of r.events) {
      if (e.type !== "shot") continue;
      per.shots++;
      const c = classify(e);
      if (c === "box") { per.box++; per.boxDist.push(e.shotDistance ?? -1); }
      else if (c === "long") per.long++;
      else if (c === "fk") per.fk++;
      else if (c === "penalty") per.penalty++;
      else per.other[c] = (per.other[c] ?? 0) + 1;
    }
    const mean = (a: number[]) => (a.length ? (a.reduce((s, v) => s + v, 0) / a.length).toFixed(1) : "-");
    console.log(`${label} seed=${seed} shots=${per.shots} box=${per.box} (meanDist ${mean(per.boxDist)}) long=${per.long} fk=${per.fk} penalty=${per.penalty} other=${JSON.stringify(per.other)}`);
    for (const k of ["shots", "box", "long", "fk", "penalty"] as const) tot[k] += per[k];
    tot.boxDist.push(...per.boxDist);
    for (const [k, v] of Object.entries(per.other)) tot.other[k] = (tot.other[k] ?? 0) + (v as number);
  }
  const mean = (a: number[]) => (a.length ? (a.reduce((s, v) => s + v, 0) / a.length).toFixed(1) : "-");
  console.log(`${label} TOTAL shots=${tot.shots} box=${tot.box} (meanDist ${mean(tot.boxDist)}) long=${tot.long} fk=${tot.fk} penalty=${tot.penalty} other=${JSON.stringify(tot.other)}`);
}

await measure(step7Root, "STEP7");
await measure(fixRoot, "FIX");
console.log("PROBE-STEP7-SHOTDROP3 done");
