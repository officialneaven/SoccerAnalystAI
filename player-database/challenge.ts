// Profile thu thach thu (file 48): bi thu thach KIeu GI, khong chi
// bi thu thach bao nhieu. Chay: node challenge.ts
// Du lieu: FBref shooting (vs-table) + OddAlerts xGA, 8 vong.
// Cot CrsPA/PPA phai doi mat (tat/cross vao 16m50) TON TAI o FBref
// passing vs-table nhung ban crawl text khong lay duoc gia tri
// (chi hien cot Ast) — de trong, khong bia so. Xem file 48.
import { loadTeams } from "./teams-load.ts";
// QC file 59 B1: không đọc file riêng nữa — dùng loader chung
// (safe key + assert cân bằng), key thiếu thì throw chứ không in NaN.
const data = { teams: loadTeams() };
const f = (x: number, d = 3) => x.toFixed(d);
console.log("| Doi | Bi sut/90 | SoT% phai doi | xGA/sut (gan/ngon) | GA/SoT phai doi |");
console.log("|---|---|---|---|---|");
for (const t of data.teams) {
  console.log(`| ${t.team} | ${f(t.shFaced / 8, 2)} | ${f((t.sotFaced / t.shFaced) * 100, 1)} | ${f(t.xga / t.shFaced)} | ${f(t.ga / t.sotFaced)} |`);
}
