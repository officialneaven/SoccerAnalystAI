// Shot-drop diagnosis probe, part 5 (DIAG-SHOT-DROP): 10-seed shot distribution.
// Runs full matches via Sim.run() (5400 s) on both trees, seeds
// [42,1,2,3,7,5,6,8,13,21], classifies shots by source (box/long/fk/penalty)
// and reports per-seed shots + totals with and without seed 3 (seed 3 stalls
// on FIX — known turn-cap orbit defect, DIAG-STEP7-FIX §3.4).
// Question: does the shot drop persist across 10 seeds (systematic shift)
// or vanish (seed-2 noise)?
// Usage: node probe-step7-shotdrop5.ts <step7EngineRoot> <fixEngineRoot>  (from the cycle dir)
import { pathToFileURL } from "node:url";

const [step7Root, fixRoot] = process.argv.slice(2);
if (!step7Root || !fixRoot) throw new Error("usage: node probe-step7-shotdrop5.ts <step7Root> <fixRoot>");

const SEEDS = [42, 1, 2, 3, 7, 5, 6, 8, 13, 21];

function classify(e: any): string {
  const d = String(e.detail ?? "");
  if (d.startsWith("q=")) return "box";
  if (d.startsWith("long shot")) return "long";
  if (d.startsWith("free kick")) return "fk";
  if (d.startsWith("penalty")) return "penalty";
  return "other";
}

async function measure(engineRoot: string, label: string) {
  const { Sim } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
  const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
  const fixture = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
  const rows: any[] = [];
  for (const seed of SEEDS) {
    const r: any = new Sim(fixture.home, fixture.away, {
      seed, matchDurationSeconds: 5400, ticksPerSecond: 30,
      engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03", tacticVersion: "4-2-3-1-placeholder",
    }).run();
    const per: any = { seed, shots: 0, box: 0, long: 0, fk: 0, goals: 0, passes: 0 };
    for (const e of r.events) {
      if (e.type === "shot") {
        per.shots++;
        const c = classify(e);
        if (c === "box") per.box++;
        else if (c === "long") per.long++;
        else if (c === "fk") per.fk++;
      }
      if (e.type === "goal") per.goals++;
      if (e.type === "pass") per.passes++;
    }
    rows.push(per);
    console.log(`${label} seed=${seed} shots=${per.shots} (box ${per.box} / long ${per.long} / fk ${per.fk}) goals=${per.goals} passes=${per.passes}`);
  }
  const sum = (rs: any[], k: string) => rs.reduce((s, r) => s + r[k], 0);
  const mean = (rs: any[], k: string) => (sum(rs, k) / rs.length).toFixed(1);
  const noS3 = rows.filter((r) => r.seed !== 3);
  console.log(`${label} TOTAL(10 seeds) shots=${sum(rows, "shots")} mean=${mean(rows, "shots")} box=${sum(rows, "box")} long=${sum(rows, "long")} fk=${sum(rows, "fk")} goals=${sum(rows, "goals")} passes=${sum(rows, "passes")}`);
  console.log(`${label} TOTAL(excl seed 3) shots=${sum(noS3, "shots")} mean=${mean(noS3, "shots")} box=${sum(noS3, "box")} long=${sum(noS3, "long")} fk=${sum(noS3, "fk")} goals=${sum(noS3, "goals")} passes=${sum(noS3, "passes")}`);
}

await measure(step7Root, "STEP7");
await measure(fixRoot, "FIX");
console.log("PROBE-STEP7-SHOTDROP5 done");
