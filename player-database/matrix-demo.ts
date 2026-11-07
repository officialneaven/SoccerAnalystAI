// Demo matrix layers: Bruno Fernandes (FM 2025, dữ liệu thật) + MU team (2026/27, 8 vòng).
// Chạy: node matrix-demo.ts
import { readFileSync } from "node:fs";
import { percentile, formTrajectory, type MicroCell } from "./matrix-layers.ts";
import { findPlayer, findTeam } from "../engine/src/safe-key.ts";
const full = JSON.parse(readFileSync(new URL("./pl-players-full.json", import.meta.url).pathname, "utf8"));
const players = full.players;
const bruno = findPlayer(players, { name: "Bruno Fernandes" })?.player;
if (!bruno) throw new Error("Bruno Fernandes: safe key không khớp, demo dừng (không đoán cầu thủ).");
const s = bruno.stats_2025_league[0];
const adv = bruno.advanced_2025_league;
const mins = (p: any) => p.stats_2025_league?.[0]?.minutes ?? 0;
const pool = players.filter((p: any) => mins(p) >= 450 && p.advanced_2025_league);
// QC vòng 1 file 49 (B1): base percentile PHẢI tính trên cùng quần thể
// với perf percentile (≥450 phút, 401 cầu thủ) — trộn quần thể làm
// 2/6 câu đọc sai lệch. Không tính base trên toàn bộ 1462 cầu thủ nữa.
const attr = (k: string) => pool.map((p: any) => p.attributes[k]).filter((v: any) => typeof v === "number");
const advPool = (k: string) => pool.map((p: any) => p.advanced_2025_league[k]).filter((v: any) => typeof v === "number");
// Judgment proxy toàn giải: (key+progressive)/possession-lost, tính theo 90 phút.
const judgePool = pool.map((p: any) => {
  const st = p.stats_2025_league[0];
  return st.possession_lost > 0 ? (st.key_passes + st.progressive_passes) / st.possession_lost : NaN;
}).filter((v: number) => !isNaN(v));
const pairs: [string, number, string, number][] = [
  ["passing", bruno.attributes.passing, "pass_accuracy_pct", adv.pass_accuracy_pct],
  ["vision", bruno.attributes.vision, "key_passes_per_90", adv.key_passes_per_90],
  ["decisions", bruno.attributes.decisions, "judgment_proxy_ratio", (s.key_passes + s.progressive_passes) / s.possession_lost],
  ["stamina", bruno.attributes.stamina, "distance_km_per_90", adv.distance_km_per_90],
  ["technique", bruno.attributes.technique, "progressive_actions_per_90", adv.progressive_actions_per_90],
  ["off_the_ball", bruno.attributes.off_the_ball, "goal_contribution_per_90", adv.goal_contribution_per_90],
];
console.log("BRUNO — L0 base percentile vs L5 performance percentile, CÙNG quần thể ≥450 phút (401 cầu thủ) -> L6 delta");
for (const [bk, bv, pk, pv] of pairs) {
  const basePct = pk === "judgment_proxy_ratio" ? percentile(bv, attr("decisions")) : percentile(bv, attr(bk));
  const perfPct = pk === "judgment_proxy_ratio" ? percentile(pv, judgePool) : percentile(pv, advPool(pk));
  console.log(`${bk} ${bv} -> ${pk} ${pv} | base ${basePct.toFixed(1)} | perf ${perfPct.toFixed(1)} | DELTA ${(perfPct - basePct).toFixed(1)}`);
}
console.log("\nBRUNO — L4 micro (trạng thái đo):");
const micro: Record<string, MicroCell> = {
  fitness: { value: adv.distance_km_per_90, status: "proxy", exposure: s.minutes, note: "distance 12.68/90 + sprints 13.04/90, base stamina 20; đường cong mệt phút 75+ cần event/sim: BLANK" },
  judgment: { value: (s.key_passes + s.progressive_passes) / s.possession_lost, status: "proxy", exposure: s.minutes, note: "0.68 hành động sáng tạo / lần mất bóng; quyết định dưới áp lực cần event: BLANK" },
  secondBall: { value: null, status: "blank", exposure: null, note: "FM chỉ có possession_won 523, không có số lần tranh chấp bóng hai: BLANK" },
  distantPrevention: { value: null, status: "blank", exposure: null, note: "Bruno là cầu thủ tấn công; chiều này đo ở phía thủ. Sút xa của Bruno: 28/83 sút ngoài cấm (threat, không phải prevention)" },
};
for (const [k, c] of Object.entries(micro)) console.log(`${k}: ${c.status} value=${c.value} | ${c.note}`);
// L7: Bruno chỉ có 1 điểm mùa 2025 trong file này -> trajectory không tính được.
console.log("\nBRUNO — L7 form:", JSON.stringify(formTrajectory([adv.goal_contribution_per_90])));
// L7 demo trên chuỗi giả minh họa CÁCH tính (không phải số thật của cầu thủ nào):
console.log("L7 demo cách tính (chuỗi minh họa, KHÔNG phải số thật):", JSON.stringify(formTrajectory([50, 55, 62, 70, 66, 58])));
// MU team
const teams = JSON.parse(readFileSync(new URL("./teams-2026-27.json", import.meta.url).pathname, "utf8")).teams;
const mu = findTeam(teams, "MU");
if (!mu) throw new Error("MU: safe key đội không khớp, demo dừng.");
console.log("\nMU TEAM — L0 strength-implied rank 3 (file 22) vs L1/L2/L6 thực tế 8 vòng:");
console.log(`L1: G ${mu.g} GA ${mu.ga} Sh ${mu.sh} ShFaced ${mu.shFaced} | L2: G-xG ${(mu.g - mu.xg).toFixed(2)} GA-xGA ${(mu.ga - mu.xga).toFixed(2)} xGDiff ${(mu.xg - mu.xga).toFixed(2)}`);
console.log(`L3 challenge: ${mu.shFaced / 8}/90, SoT% ${(mu.sotFaced / mu.shFaced * 100).toFixed(1)}, xGA/shot ${(mu.xga / mu.shFaced).toFixed(3)}, GA/SoT ${(mu.ga / mu.sotFaced).toFixed(3)}`);
console.log(`L6 delta: rank thực 16 vs rank strength-implied 3 = -13 bậc; điểm 7 vs xPts ${mu.xpts} = luck ${(mu.pts - mu.xpts).toFixed(2)}`);
console.log("L4 micro MU: distantPrevention BLANK (cần event: sút >18m phải đối mặt), secondBall BLANK (cần event), fitness BLANK (cần tracking/sim), judgment BLANK (cần event)");
console.log("L7 form MU: BLANK — chỉ có tổng 8 vòng, không có chuỗi từng trận; cần per-match series mới tính được slope + điểm rơi");
