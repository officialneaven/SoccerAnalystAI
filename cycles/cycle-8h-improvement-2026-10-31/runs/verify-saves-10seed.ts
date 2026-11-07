// VERIFY ONLY to measure-calib-10seed.ts (cycle-8h hour 3).
// Never modifies src/ or test/. Same 10 seeds, sequential.
// Counts save events by detail prefix and penalty/header shot
// outcomes, to close the savesEv (71) vs gkDist-saved (66) gap
// with direct counts instead of arithmetic inference.
import { Sim } from "../../../engine/src/sim.ts";
import { loadFixture } from "../../../engine/src/fixtures.ts";

const fixture = loadFixture(
  new URL("../../../engine/fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
const saveKind: Record<string, number> = {};
let penShots = 0, penGoals = 0, penSaves = 0, penOff = 0;
let hdrShots = 0, hdrGoals = 0, hdrSaves = 0, hdrOff = 0;
let openOn = 0, openOff = 0, blocked = 0;
for (const seed of [42, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
  const r = new Sim(fixture.home, fixture.away, {
    seed,
    matchDurationSeconds: 5400,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  }).run();
  const goalKeys = new Set(
    r.events.filter((e) => e.type === "goal").map((e) => `${e.tick}|${e.team}|${e.player}`),
  );
  for (const e of r.events) {
    if (e.type === "save") {
      const d = e.detail ?? "";
      const k = d.startsWith("parried header") ? "header"
        : d.startsWith("parried penalty") ? "penalty"
        : d.startsWith("deflected to corner") ? "deflected"
        : d.startsWith("parried behind") ? "parriedBehind"
        : d.startsWith("parried") ? "parried"
        : d.startsWith("caught") ? "caught" : "other";
      saveKind[k] = (saveKind[k] ?? 0) + 1;
    }
    if (e.type !== "shot") continue;
    const d = e.detail ?? "";
    const isGoal = goalKeys.has(`${e.tick}|${e.team}|${e.player}`);
    if (d.includes("blocked by")) { blocked += 1; continue; }
    if (d.startsWith("header from corner")) {
      hdrShots += 1;
      if (isGoal) hdrGoals += 1;
      else if (d.includes("onTarget=true")) hdrSaves += 1;
      else hdrOff += 1;
      continue;
    }
    if (d.startsWith("penalty")) {
      penShots += 1;
      if (isGoal) penGoals += 1;
      else if (d.includes("onTarget=true")) penSaves += 1;
      else penOff += 1;
      continue;
    }
    if (d.includes("gkDist=")) openOn += 1; else openOff += 1;
  }
}
console.log(`saveKind=${JSON.stringify(saveKind)} total=${Object.values(saveKind).reduce((a, b) => a + b, 0)}`);
console.log(`penalty shots=${penShots} goals=${penGoals} onTargetSaved=${penSaves} off=${penOff}`);
console.log(`header shots=${hdrShots} goals=${hdrGoals} onTargetSaved=${hdrSaves} off=${hdrOff}`);
console.log(`open shots: onTarget(gkDist)=${openOn} off=${openOff} blocked=${blocked}`);
console.log(`CHECK total shots=${penShots + hdrShots + openOn + openOff + blocked}`);
console.log(`CHECK onTarget total=${openOn + hdrShots - hdrOff + penShots - penOff} (open gkDist + header onTarget + penalty onTarget)`);
