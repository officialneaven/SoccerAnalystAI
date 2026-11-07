// Chuoi chi mang (file 47): phan ra nhan qua thay vi mo ta.
// Tan cong: tao co hoi (xG) -> thuc thi sut (xGoT) -> dut diem (G).
//   execution = xGoT - xG (sut co dua bong tot hon co hoi goc khong?)
//   finishing = G - xGoT (ban co vuot ky vong cua sut trung dich khong?)
// Thu: luong (sut phai doi/90) -> chat luong (xGA/sut phai doi) ->
//   thu mon (xGA - GA = ban thu mon cuu vuot ky vong).
// May man: Diem - xPts (OddAlerts).
// Chay: node decisive.ts
import { loadTeams } from "./teams-load.ts";
// QC file 59 B1: không đọc file riêng nữa — dùng loader chung
// (safe key + assert cân bằng), key thiếu thì throw chứ không in NaN.
const teams = loadTeams();
const f = (x: number, d = 3) => x.toFixed(d);
console.log("## Tan cong: xG -> xGoT -> G (don vi: ban, 8 vong)");
console.log("| Doi | xG | xGoT | G | Thuc thi xGoT-xG | Ti le xGoT/xG | Dut diem G-xGoT | G/xGoT | xGoT/SoT | Phu thuoc pen xG-npxG |");
console.log("|---|---|---|---|---|---|---|---|---|---|");
for (const t of teams) {
  console.log(`| ${t.team} | ${t.xg} | ${t.xgot} | ${t.g} | ${f(t.xgot - t.xg, 2)} | ${f(t.xgot / t.xg)} | ${f(t.g - t.xgot, 2)} | ${f(t.g / t.xgot)} | ${f(t.xgot / t.sot)} | ${f(t.xg - t.npxg, 2)} |`);
}
console.log("\n## Thu: luong -> chat luong -> thu mon");
console.log("| Doi | Bi sut/90 | xGA/sut phai doi | Thu mon cuu xGA-GA | GA-xGA |");
console.log("|---|---|---|---|---|");
for (const t of teams) {
  console.log(`| ${t.team} | ${f(t.shFaced / 8, 2)} | ${f(t.xga / t.shFaced)} | ${f(t.xga - t.ga, 2)} | ${f(t.ga - t.xga, 2)} |`);
}
console.log("\n## May man: Diem - xPts (OddAlerts, duong = hon ky vong, am = thieu may man)");
console.log("| Doi | Diem | xPts | Chenh |");
console.log("|---|---|---|---|");
for (const t of [...teams].sort((a: any, b: any) => (b.pts - b.xpts) - (a.pts - a.xpts))) {
  console.log(`| ${t.team} | ${t.pts} | ${t.xpts} | ${f(t.pts - t.xpts, 2)} |`);
}
const by = (k: (t: any) => number) => [...teams].sort((a: any, b: any) => k(b) - k(a));
console.log("\nXEP HANG: thuc thi tot nhat:", by((t) => t.xgot - t.xg).slice(0, 3).map((t) => `${t.team} ${f(t.xgot - t.xg, 2)}`).join(", "));
console.log("XEP HANG: thuc thi te nhat:", by((t) => t.xgot - t.xg).slice(-3).reverse().map((t) => `${t.team} ${f(t.xgot - t.xg, 2)}`).join(", "));
console.log("XEP HANG: dut diem tot nhat (G-xGoT):", by((t) => t.g - t.xgot).slice(0, 3).map((t) => `${t.team} ${f(t.g - t.xgot, 2)}`).join(", "));
console.log("XEP HANG: dut diem te nhat (G-xGoT):", by((t) => t.g - t.xgot).slice(-3).reverse().map((t) => `${t.team} ${f(t.g - t.xgot, 2)}`).join(", "));
console.log("XEP HANG: chat luong sut phai doi cao nhat (xGA/sut, te nhat):", by((t) => t.xga / t.shFaced).slice(0, 3).map((t) => `${t.team} ${f(t.xga / t.shFaced)}`).join(", "));
console.log("XEP HANG: thu mon cuu nhieu nhat (xGA-GA):", by((t) => t.xga - t.ga).slice(0, 3).map((t) => `${t.team} ${f(t.xga - t.ga, 2)}`).join(", "));
