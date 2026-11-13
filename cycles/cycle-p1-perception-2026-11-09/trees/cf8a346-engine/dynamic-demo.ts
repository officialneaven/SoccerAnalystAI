// Dynamic base-stats demo: change ONE base number, the whole derived
// set follows. Player level via atomic.ts (file 33); team level via the
// 2026/27 funnel base (file 41). No derived value is stored as base.
import { readFileSync } from "node:fs";
import { currentAbility, evalPass, evalShot, type ActorState, type MicroContext } from "./src/atomic.ts";

const players = JSON.parse(readFileSync(new URL("./data/pl-players.json", import.meta.url).pathname, "utf8")).players;
const bruno = players.find((p: any) => p.name === "Bruno Fernandes");
if (!bruno) throw new Error("Bruno Fernandes not in pl-players.json");

const base: ActorState = {
  attributes: bruno.attributes, energy: 100, injured: false, formGrade: "B",
  condition: 90, matchSharpness: 90, positionSuitability: 92, tacticSuitability: 81.1,
};
const ctx: MicroContext = { minute: 0, zone: "final", phase: "attack", scoreDiff: 0, isHome: true, opponentStrength: 92 };
const show = (label: string, a: ActorState) => {
  const ca = currentAbility(a, ctx, 85.8);
  const pass = evalPass({ actor: a, ctx, distM: 15, nearestOppDistM: 8, presserCount: 1 });
  const shot = evalShot({ actor: a, ctx, distM: 20, nearestOppDistM: 8, presserCount: 1 });
  console.log(`${label}: overall ${ca.overall.toFixed(1)} (pass ${ca.passing.toFixed(1)} / shoot ${ca.shooting.toFixed(1)} / def ${ca.defending.toFixed(1)} / phys ${ca.physical.toFixed(1)}) | pass15m ${pass.successProb.toFixed(3)} | shot20m ${shot.toFixed(3)} | factors fatigue ${ca.factors.fatigue.toFixed(2)} form ${ca.factors.form.toFixed(2)} suit ${ca.factors.suitability.toFixed(2)}`);
};
show("BASE  Bruno E100 form B", base);
show("PATCH-A energy 100->73 (phut 80)", { ...base, energy: 73 });
show("PATCH-B finishing 15->17 (+2)", { ...base, attributes: { ...base.attributes, finishing: 17 } });
show("PATCH-C form B->D", { ...base, formGrade: "D" });

// Team funnel: base = MU 2026/27 after 8 rounds (file 41, FBref + Understat).
const funnel = (label: string, t: any) => {
  console.log(`${label}: G/Sh ${(t.goals / t.shots).toFixed(3)} | SoT% ${(t.sot / t.shots * 100).toFixed(1)} | xG/shot ${(t.xg / t.shots).toFixed(3)} | G-xG ${(t.goals - t.xg).toFixed(2)} | GA-xGA ${(t.ga - t.xga).toFixed(2)} | bigDiff ${t.bigCreated - t.bigConceded} | (diem KHONG suy ra tu day — can match-level)`);
};
const mu = { goals: 10, shots: 155, sot: 40, xg: 13.23, ga: 13, xga: 9.57, bigCreated: 18, bigConceded: 25 };
funnel("BASE  MU 2026/27 8 vong", mu);
funnel("PATCH-D goals 10->13 (3 sut thanh ban)", { ...mu, goals: 13 });
funnel("PATCH-E xG 13.23->21.5 (chat luong sut = Arsenal)", { ...mu, xg: 21.5 });
