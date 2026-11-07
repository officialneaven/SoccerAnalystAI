// Demo position × role (file 52). Chạy: node roles-demo.ts
import { readFileSync } from "node:fs";
import { CDM_BASE, inferRoleByPercentile, vsBase, ROLES } from "./roles.ts";
import { findPlayer } from "../engine/src/safe-key.ts";
const full = JSON.parse(readFileSync(new URL("./pl-players-full.json", import.meta.url).pathname, "utf8"));
const players = full.players;
const st = (p: any) => (p.stats_2025_league || [])[0];
const poolPlayers = players.filter((p: any) => p.position_proficiency.dm >= 15 && (st(p) || {}).minutes >= 450 && p.advanced_2025_league);
const valOf = (p: any) => ({ ...p.advanced_2025_league, ...p.attributes });
const boostKeys = [...new Set(ROLES.flatMap((r) => r.boosts))];
const pool: Record<string, number[]> = {};
for (const k of boostKeys) pool[k] = poolPlayers.map((p: any) => valOf(p)[k]).filter((v: any) => typeof v === "number" && Number.isFinite(v));
const fmt = (d: number) => (d >= 0 ? "+" : "") + d.toFixed(1);
const show = (name: string) => {
  const hit = findPlayer(players, { name });
  if (!hit) { console.log(`\n== ${name} | KHÔNG TÌM THẤY (safe key không khớp)`); return; }
  const p = hit.player;
  const a = p.attributes, adv = p.advanced_2025_league;
  const metrics: Record<string, number> = { tackles_per_90: adv.tackles_per_90, interceptions_per_90: adv.interceptions_per_90, defensive_actions_per_90: adv.defensive_actions_per_90, pressures_per_90: adv.pressures_per_90, pressing_success_pct: adv.pressing_success_pct, progressive_passes_per_90: adv.progressive_passes_per_90, pass_accuracy_pct: adv.pass_accuracy_pct, key_passes_per_90: adv.key_passes_per_90, distance_km_per_90: adv.distance_km_per_90, sprints_per_90: adv.sprints_per_90, aerial_win_pct: adv.aerial_win_pct, fouls_per_90: adv.fouls_per_90, possession_net_per_90: adv.possession_net_per_90, shots_per_90: adv.shots_per_90 };
  console.log(`\n== ${name} | CA ${p.ca} | position proficiency dm ${p.position_proficiency.dm} mc ${p.position_proficiency.mc} | traits: ${p.traits}`);
  console.log("  Delta % vs CDM base (metric): " + ["tackles_per_90", "interceptions_per_90", "defensive_actions_per_90", "pressing_success_pct", "progressive_passes_per_90", "pass_accuracy_pct", "key_passes_per_90", "aerial_win_pct", "fouls_per_90", "possession_net_per_90"].map((k) => `${k}=${vsBase(metrics[k], (CDM_BASE.metricMean as any)[k]).toFixed(0)}%`).join(" "));
  console.log("  Delta attr vs CDM base: " + ["tackling", "strength", "pace", "passing", "first_touch", "technique", "composure", "positioning", "anticipation", "marking"].map((k) => `${k}=${fmt(a[k] - (CDM_BASE.attrMean as any)[k])}`).join(" "));
  const inf = inferRoleByPercentile({ ...metrics, ...a }, pool);
  console.log("  Affinity role (percentile trong pool CDM): " + inf.ranked.map((r) => `${r.role} ${r.score !== null ? r.score.toFixed(1) : "null"}`).join(" | ") + ` => TOP: ${inf.top.role} (${inf.top.fmRole})`);
};
for (const n of ["Carlos Baleba", "Kobbie Mainoo", "Manuel Ugarte"]) show(n);
console.log(`\nCDM BASE: n=${poolPlayers.length} (dm proficiency >=15, >=450 phút, FM 2025). Base này là của POSITION, chưa phải của role.`);
