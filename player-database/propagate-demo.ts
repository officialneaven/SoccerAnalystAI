// Demo ma tran lan toa voi so THAT: Man City 2026/27, 8 vong.
// Base stats = gia tri loadbalancer tu file 43 (mean cua cac nguon).
// Chay: node propagate-demo.ts
import { advancedFrom, show, FANOUT, type TeamBase } from "./propagate.ts";
import { balance, type MetricTable } from "./loadbalancer.ts";

const S = "2026/27", SCOPE = "PL 2026/27, 8 vong", D = "2026-10-30";
const meanOf = (id: string, vals: { source: string; model?: string; value: number }[]) => {
  const m: MetricTable = { id, name: id, unit: "", kind: "model",
    sources: vals.map((v) => ({ ...v, season: S, scope: SCOPE, date: D })) };
  const b = balance(m);
  if (b.mean === null) throw new Error(id);
  return b.mean;
};

// Loadbalancer City: xG 3 nguon, xGA 2 nguon, GA 2 nguon (lech 9 vs 8),
// goals/shots/SoT dong thuan giua cac nguon.
const city: TeamBase = {
  goals: meanOf("goals", [{ source: "Standings", value: 20 }, { source: "FBref", value: 20 }]),
  shots: meanOf("shots", [{ source: "FBref", value: 117 }, { source: "TheSportsGuru", value: 117 }]),
  sot: meanOf("sot", [{ source: "FBref", value: 44 }, { source: "TheSportsGuru", value: 44 }]),
  xg: meanOf("xg", [
    { source: "Understat", model: "Understat xG", value: 16.05 },
    { source: "Opta", model: "Opta xG", value: 16.7 },
    { source: "football-data", model: "football-data xG", value: 16.99 },
  ]),
  ga: meanOf("ga", [{ source: "Standings", value: 9 }, { source: "FBref-vs", value: 8 }]),
  xga: meanOf("xga", [
    { source: "Understat", model: "Understat xGA", value: 8.84 },
    { source: "football-data", model: "football-data xGA", value: 10.44 },
  ]),
  bigCreated: 30, bigConceded: 21, games: 8,
};
console.log("BASE LOADBALANCER City:", JSON.stringify(city));
show("BASE  City advanced", advancedFrom(city));

// LAN TOA: doi 1 nguon duy nhat — Opta xG 16.7 -> 17.7 (+1.0).
const city2: TeamBase = { ...city, xg: meanOf("xg2", [
  { source: "Understat", model: "Understat xG", value: 16.05 },
  { source: "Opta", model: "Opta xG", value: 17.7 },
  { source: "football-data", model: "football-data xG", value: 16.99 },
]) };
console.log("SAU LAN TOA: Opta xG 16.7->17.7, balanced xG", city.xg.toFixed(2), "->", city2.xg.toFixed(2));
show("PATCH City advanced", advancedFrom(city2));
console.log("Khong doi: G/Sh, SoT%, G/SoT, GA-xGA, bigDiff, Sh/90, G/90.");

console.log("\nMA TRAN FAN-OUT (base -> advanced):");
for (const [k, v] of Object.entries(FANOUT)) console.log(`  ${k} -> ${v.join(", ")}`);
