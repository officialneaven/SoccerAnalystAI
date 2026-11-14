import { readFileSync } from "node:fs";
import { Sim } from "./src/sim.ts";
import { loadFixture } from "./src/fixtures.ts";
const fixture = loadFixture(new URL(process.argv[2] ?? "./fixtures-mu-3421-vs-arsenal.json", import.meta.url).pathname);
const seed = Number(process.argv[3] ?? 100);
const r = new Sim(fixture.home, fixture.away, { seed, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03", tacticVersion: "foundation-v0.7" }).run();
console.log(`Score ${r.scoreHome}-${r.scoreAway} (seed ${seed})`);
for (const t of (r as any).tactical ?? []) {
  console.log(`TEAM ${t.side}: sequences ${t.sequences}, finalThirdEntries ${t.finalThirdEntries}, avgBuildUpSec ${t.avgBuildUpSec}, avgSequenceSec ${t.avgSequenceSec}`);
  console.log(`  progPass ${t.progPass}, lineBreak ${t.lineBreakPass}, keyPass ${t.keyPass}, pressEscape ${t.pressEscape}, finalThirdPass ${t.finalThirdPass}, intoBox ${t.intoBoxPass}, cutback ${t.cutbackPass}, widePass ${t.widePass}, wideTackle ${t.wideTackle}, carryProg ${t.carryProg}m/${t.carryProgCount}`);
  console.log(`  buildUp->entry rate ${(t.finalThirdEntries / Math.max(t.sequences, 1) * 100).toFixed(0)}%, prog/sequence ${(t.progPass / Math.max(t.sequences, 1)).toFixed(2)}, keyPass/entry ${(t.keyPass / Math.max(t.finalThirdEntries, 1)).toFixed(2)}, pressEscapeRate ${(t.pressEscape / Math.max(t.pressEscape + t.pressTurnover, 1) * 100).toFixed(0)}% (esc ${t.pressEscape} / turn ${t.pressTurnover})`);
}
console.log("WIDE PLAYERS (WBL/WBR/ML/MR/AML/AMR):");
for (const m of (r as any).playerMetrics ?? []) {
  if (!["WBL", "WBR", "ML", "MR", "AML", "AMR"].includes(m.position)) continue;
  console.log(`  ${m.side === "home" ? "MU " : "ARS"} ${m.name} (${m.position}): widePass ${m.widePass}, cross ${m.passCross}, cutback ${m.cutbackPass}, prog ${m.progPass}, lineBreak ${m.lineBreakPass}, key ${m.keyPass}, wideTackle ${m.wideTackle}/${m.tacklesAttempted}, carry ${m.carryProg}m/${m.carryProgCount}, pressEscape ${m.pressEscape}`);
}
console.log("TOP PROGRESSIVE / KEY / ESCAPE:");
const ms = (r as any).playerMetrics ?? [];
for (const key of ["progPass", "keyPass", "pressEscape", "lineBreakPass"]) {
  const top = [...ms].sort((a: any, b: any) => b[key] - a[key]).slice(0, 3);
  console.log(`  ${key}: ${top.map((m: any) => `${m.name} ${m[key]}`).join(", ")}`);
}
