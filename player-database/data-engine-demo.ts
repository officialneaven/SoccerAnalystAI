// Demo data engine thống nhất (file 51). Chạy: node data-engine-demo.ts
// Ghi output tóm tắt ra data-engine-output.json.
import { readFileSync, writeFileSync } from "node:fs";
import { runEngine, type TeamInput, type PlayerInput } from "./data-engine.ts";
import { findPlayer } from "../engine/src/safe-key.ts";
const teamsJson = JSON.parse(readFileSync(new URL("./teams-2026-27.json", import.meta.url).pathname, "utf8")).teams;
const teams: TeamInput[] = teamsJson.map((t: any) => ({
  team: t.team, matches: 8, g: t.g, ga: t.ga, sh: t.sh, shFaced: t.shFaced, sot: t.sot, sotFaced: t.sotFaced,
  xg: t.xg, xga: t.xga, xgot: t.xgot, npxg: t.npxg, pts: t.pts, xpts: t.xpts,
  ...(t.team === "MU" ? { strengthRank: 3, actualRank: 16 } : {}),
}));
const teamOut = runEngine({ kind: "team", teams });
if (!teamOut.ok) { console.log("TEAM ENGINE LỖI:", teamOut.errors); process.exit(1); }
console.log("TEAM — teamIndex (mean của pts%, xPts%, GD%) + luck + L6:");
for (const t of teamOut.teams) {
  console.log(`${t.team}: index ${t.l5.teamIndex!.toFixed(1)} | luck ${t.l6.luck.toFixed(2)} | exec ${t.l2.exec.toFixed(2)} finish ${t.l2.finish.toFixed(2)} GK ${t.l2.gkSaved.toFixed(2)} | challenge ${t.l3.shotsFacedPer90.toFixed(2)}/90 SoT% ${(t.l1.sotPctFaced * 100).toFixed(1)} xGA/shot ${t.l3.xgaPerShotFaced.toFixed(3)} GA/SoT ${t.l3.gaPerSotFaced.toFixed(3)}${t.team === "MU" ? ` | rankDelta ${t.l6.rankDelta}` : ""}`);
}
const full = JSON.parse(readFileSync(new URL("./pl-players-full.json", import.meta.url).pathname, "utf8"));
const players = full.players;
const toInput = (p: any): PlayerInput => ({
  name: p.name, ca: p.ca, attributes: p.attributes, minutes: p.stats_2025_league[0].minutes,
  stats: p.stats_2025_league[0], advanced: p.advanced_2025_league,
});
const pool = players.filter((p: any) => p.stats_2025_league?.[0]?.minutes >= 450 && p.advanced_2025_league).map(toInput);
console.log("\nPLAYER — L6 delta (chỉ cặp matched mới dùng cho form):");
for (const name of ["Bruno Fernandes", "Kobbie Mainoo", "Carlos Baleba"]) {
  // Safe key: uid chính, tên chuẩn hoá back; mơ hồ thì skip (không đoán).
  const hit = findPlayer(players, { name });
  if (!hit) { console.log(`${name}: KHÔNG TÌM THẤY (safe key không khớp)`); continue; }
  const p = hit.player;
  const out = runEngine({ kind: "player", player: toInput(p), pool });
  if (!out.ok) continue;
  const deltas = out.player.l6.map((d: any) => `${d.base}->${d.perf} ${d.delta.toFixed(1)}${d.quality === "mismatched" ? " (MISMATCHED, không dùng)" : ""}`).join(" | ");
  console.log(`${name}: ${deltas} | L7: ${out.player.l7Note}`);
}
const eventOut = runEngine({
  kind: "event", minutes: 90,
  passEvents: [
    { dist: 8, progressive: false, underPressure: true, completed: true, breaksPress: false, third: "own", isKey: false },
    { dist: 20, progressive: true, underPressure: true, completed: true, breaksPress: true, third: "mid", isKey: false },
    { dist: 30, progressive: true, underPressure: true, completed: false, breaksPress: false, third: "mid", isKey: false },
    { dist: 12, progressive: true, underPressure: false, completed: true, breaksPress: false, third: "final", isKey: true },
    { dist: 40, progressive: true, underPressure: false, completed: true, breaksPress: false, third: "own", isKey: false },
  ],
  shots: [
    { dist: 22, xg: 0.06, scored: false, onTarget: true, nearestDef: 4.5 },
    { dist: 9, xg: 0.35, scored: true, onTarget: true, nearestDef: 1.2 },
    { dist: 25, xg: 0.04, scored: false, onTarget: false, nearestDef: 5.0 },
  ],
  secondBalls: [{ won: true }, { won: false }, { won: true }, { won: true }],
});
console.log("\nEVENT (log minh họa, KHÔNG phải số thật):", JSON.stringify(eventOut, null, 1));
writeFileSync(new URL("./data-engine-output.json", import.meta.url).pathname, JSON.stringify({ teams: teamOut.teams, eventSample: eventOut }, null, 1));
console.log("\nĐã ghi data-engine-output.json");
