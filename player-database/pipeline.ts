// Pipeline thong nhat (cycle-pipeline-2026-10-30):
// teams-2026-27.json -> loadbalancer (da xong o tang nhap lieu,
// moi field kem nguon) -> metrics -> advanced (file 44) ->
// phase-conditional (file 45, shrinkage ve prior giai, weight 50).
// Chay: node pipeline.ts
import { loadTeams } from "./teams-load.ts";

// Safe key + cân bằng tổng qua loader dùng chung (QC file 59
// B1). Assert tuyệt đối theo snapshot 8 vòng vẫn ở đây.
const teams = loadTeams();
const sum = (k: string) => teams.reduce((a: number, t: any) => a + t[k], 0);
const totG = sum("g"), totGA = sum("ga"), totSh = sum("sh"), totShF = sum("shFaced");
console.log(`KIEM TRA TONG: G=${totG} GA=${totGA} Sh=${totSh} ShFaced=${totShF}`);
if (totG !== totGA || totSh !== totShF) throw new Error("Tong khong can bang — du lieu nhap sai, dung pipeline.");
if (totG !== 222 || totSh !== 2182) throw new Error("Tong lech khoi gia tri da doi chieu (222/2182) — kiem tra lai nguon.");
const PRIOR = totG / totSh; // 0.1017, dung chung 2 chieu vi tong bang nhau
console.log(`Prior giai: ${PRIOR.toFixed(4)} ban/sut. Shrinkage weight 50, nguong TESTED: exposure >= 80.`);
const shr = (rate: number, exp: number) => (rate * exp + PRIOR * 50) / (exp + 50);
const f = (x: number, d = 3) => x.toFixed(d);

console.log("\n## Bang advanced — PL 2026/27, 8 vong (G/GA chinh thuc, Sh/SoT FBref, xG/xGA Understat-model)");
console.log("| Doi | Diem | G/Sh | SoT% | G/SoT | xG/Sh | G-xG | GA-xGA | xGDiff | Sh/90 | G/90 | xG/90 | OGdiff |");
console.log("|---|---|---|---|---|---|---|---|---|---|---|---|---|");
for (const t of teams) {
  console.log(`| ${t.team} | ${t.pts ?? "—"} | ${f(t.g / t.sh)} | ${f((t.sot / t.sh) * 100, 1)} | ${f(t.g / t.sot)} | ${f(t.xg / t.sh)} | ${f(t.g - t.xg, 2)} | ${f(t.ga - t.xga, 2)} | ${f(t.xg - t.xga, 2)} | ${f(t.sh / 8, 2)} | ${f(t.g / 8, 2)} | ${f(t.xg / 8, 2)} | ${t.g - t.g_fb} |`);
}
console.log("\n## Bang phase-conditional — phong ngu (GA/ShFaced) va tan cong (G/Sh), kem shrinkage");
console.log("| Doi | Bi sut | Thu/sut raw | Thu/sut shrunk | Sut ra | Ban/sut raw | Ban/sut shrunk | Trang thai | Big tao/thung |");
console.log("|---|---|---|---|---|---|---|---|---|");
for (const t of teams) {
  const def = t.ga / t.shFaced, att = t.g / t.sh;
  const status = t.shFaced >= 80 && t.sh >= 80 ? "TESTED" : "UNTESTED";
  console.log(`| ${t.team} | ${t.shFaced} | ${f(def)} | ${f(shr(def, t.shFaced))} | ${t.sh} | ${f(att)} | ${f(shr(att, t.sh))} | ${status} | ${t.bigC ?? "—"}/${t.bigA ?? "—"} |`);
}
console.log("\nGhi chu: big tao/thung chi co mot phan tu MrFixitsTips, thieu thi de trong (khong fill 0). xPts OddAlerts la cot tham chieu, khong dua vao advanced (xPts TACTIX khac OddAlerts: MU 10.4 vs 12.28 — khac phuong phap, khong tron).");
