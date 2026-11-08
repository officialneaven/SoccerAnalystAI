// Atomic verification: current ability at minute 0 (fresh) vs
// minute 80 (fatigued), and form S vs D, for 3 MU players.
// Usage: node current-ability.ts
import { readFileSync } from "node:fs";
import { currentAbility, evalPass, evalShot, type ActorState, type MicroContext } from "./src/atomic.ts";

const db = JSON.parse(readFileSync(new URL("../player-database/pl-players-full.json", import.meta.url).pathname, "utf-8"));
const suit = new Map(JSON.parse(readFileSync(new URL("../player-database/pl-suitability.json", import.meta.url).pathname, "utf-8")).players.map((p: any) => [p.uid, p]));
const ctx: MicroContext = { minute: 0, zone: "midThird", phase: "progression", scoreDiff: 0, isHome: true, opponentStrength: 92 };
function actor(name: string, energy: number, form: any, injured = false): ActorState {
  const p = db.players.find((x: any) => x.name === name && x.club.name === "Manchester United");
  const s = suit.get(p.uid);
  return { attributes: p.attributes, energy, injured, formGrade: form, condition: p.condition || 80, matchSharpness: p.match_sharpness || 80, positionSuitability: s.best_score, tacticSuitability: s.tactics.possession };
}
for (const [name, energy80] of [["Bruno Fernandes", 73], ["Matheus Cunha", 40], ["Benjamin Šeško", 62]] as const) {
  const fresh = actor(name, 100, "B");
  const tired = actor(name, energy80, "B");
  const formS = actor(name, energy80, "S");
  const formD = actor(name, energy80, "D");
  const a0 = currentAbility(fresh, ctx, 92);
  const a80 = currentAbility(tired, ctx, 92);
  const aS = currentAbility(formS, ctx, 92);
  const aD = currentAbility(formD, ctx, 92);
  const passCtx = { actor: fresh, ctx, distM: 15, nearestOppDistM: 8, presserCount: 1 };
  const passTired = { actor: tired, ctx, distM: 15, nearestOppDistM: 8, presserCount: 1 };
  console.log(`\n${name}:`);
  console.log(`  fresh (E100, form B): overall ${a0.overall.toFixed(1)} pass ${a0.passing.toFixed(1)} shoot ${a0.shooting.toFixed(1)} def ${a0.defending.toFixed(1)} phys ${a0.physical.toFixed(1)}`);
  console.log(`  min80 (E${energy80}, form B): overall ${a80.overall.toFixed(1)} pass ${a80.passing.toFixed(1)} shoot ${a80.shooting.toFixed(1)} def ${a80.defending.toFixed(1)} phys ${a80.physical.toFixed(1)}  (drop ${((a0.overall - a80.overall) / a0.overall * 100).toFixed(1)}%)`);
  console.log(`  min80 form S: overall ${aS.overall.toFixed(1)} | form D: overall ${aD.overall.toFixed(1)} (form alone moves overall by ${((aS.overall - aD.overall)).toFixed(1)} points)`);
  console.log(`  atomic pass 15m, opp 8m: fresh success ${evalPass(passCtx).successProb.toFixed(3)} | tired ${evalPass(passTired).successProb.toFixed(3)}`);
  console.log(`  atomic shot 20m, opp 5m: fresh ${evalShot({ actor: fresh, ctx, distM: 20, nearestOppDistM: 5, presserCount: 1 }).toFixed(3)} | tired ${evalShot({ actor: tired, ctx, distM: 20, nearestOppDistM: 5, presserCount: 1 }).toFixed(3)}`);
  console.log(`  factors min80: fatigue ${a80.factors.fatigue.toFixed(2)} form ${a80.factors.form.toFixed(2)} sharpness ${a80.factors.sharpness.toFixed(2)} suitability ${a80.factors.suitability.toFixed(2)}`);
}
