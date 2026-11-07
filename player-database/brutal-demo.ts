// Demo thuật toán Ác Quỷ (file 64). Chạy: node brutal-demo.ts
import { loadTeams } from "./teams-load.ts";
import { brutal, spearman } from "./brutal.ts";

const rows = loadTeams().map((t: any) => ({
  team: t.team, pts: t.pts, g: t.g, ga: t.ga, xg: t.xg, xga: t.xga, xgot: t.xgot, xpts: t.xpts,
  sh: t.sh, shFaced: t.shFaced, sot: t.sot, sotFaced: t.sotFaced, bigC: t.bigC, bigA: t.bigA,
}));
const out = brutal(rows);
const byTeam = new Map(out.map((o) => [o.team, o]));

// Kiểm đẳng thức exact cho cả 20 đội (sai số phải = 0).
let maxErr = 0;
for (const o of out) {
  maxErr = Math.max(maxErr, Math.abs((o.exec + o.finish) - o.attackGap), Math.abs(o.attackGap - o.defenceGap - o.gdGap));
}
console.log(`KIEM DANG THUC (20 doi): sai so lon nhat = ${maxErr.toFixed(10)} (phai = 0)`);

console.log("\nBANG AC QUY (20 doi): hang that | xPts hang | chenh diem | exec | finish | last-line | GD gap | bigDiff (context)");
console.log("| Doi | That | xPts | ChenhDiem | Exec | Finish | LastLine | GDgap | BigDiff |");
for (const o of [...out].sort((a, b) => a.actualRank - b.actualRank)) {
  console.log(`| ${o.team} | ${o.actualRank} | ${o.xPtsRank} | ${o.pointsGap >= 0 ? "+" : ""}${o.pointsGap.toFixed(2)} | ${o.exec >= 0 ? "+" : ""}${o.exec.toFixed(2)} | ${o.finish >= 0 ? "+" : ""}${o.finish.toFixed(2)} | ${o.defenceGap >= 0 ? "+" : ""}${o.defenceGap.toFixed(2)} | ${o.gdGap >= 0 ? "+" : ""}${o.gdGap.toFixed(2)} | ${o.bigDiff ?? "—"} |`);
}

// Audit sai số: residual điểm trung bình + tương quan GD gap vs chênh điểm.
const meanAbsPointsGap = out.reduce((s, o) => s + Math.abs(o.pointsGap), 0) / out.length;
const rho = spearman(out.map((o) => o.gdGap), out.map((o) => o.pointsGap));
console.log(`\nAUDIT SAI SO: mean |chenh diem| = ${meanAbsPointsGap.toFixed(2)} diem; Spearman(GD gap, chenh diem) = ${rho.toFixed(3)} (cao = phan ra ban thang giai thich tot phan diem).`);

const mu = byTeam.get("MU")!;
const muRow = rows.find((t) => t.team === "MU")!;
const leagueGaPerSot = rows.reduce((s, t) => s + t.ga, 0) / rows.reduce((s, t) => s + t.sotFaced, 0);
console.log(`\nMU — VERDICT: ${mu.verdict}`);
console.log(`MU — rates: sut ${mu.sh90.toFixed(2)}/90 (nhieu nhat giai), SoT% ${(mu.sotPct * 100).toFixed(1)}%, xG/sut ${mu.xgPerShot.toFixed(3)}; bi sut ${mu.shFaced90.toFixed(2)}/90, SoT% phai doi ${(mu.sotFacedPct * 100).toFixed(1)}%, xGA/sut phai doi ${mu.xgaPerShotFaced.toFixed(3)}, GA/SoT ${mu.gaPerSot.toFixed(3)} (giai ${leagueGaPerSot.toFixed(3)}); big chances tao ${muRow.bigC} / bi ${muRow.bigA} (bigDiff ${mu.bigDiff}, context — khong cong vao dang thuc).`);
console.log("MU — CAN BO SUNG:");
for (const n of mu.needs) console.log(`  - ${n}`);
console.log("MU — KHONG CAN (khau dang on, mua them la phi):");
for (const f of mu.fine) console.log(`  - ${f}`);
console.log("\nGHI CHU RIENG MU (file 38, khong co league-wide nen khong nam trong thuat toan): dan xep khi dan truoc — sut doi nha sup 19.7 -> 3.0/90 khi dan; dan truoc trong ca 4 tran hoa, chi thang 1. Day la khau game management, khong phai thieu nguoi tao co hoi. CANH BAO MAU NHO (file 38): mau 7 tran con nho, so lieu khi dan co the bien dong manh.");
