// Demo phase-conditional voi so THAT: FBref 2026/27, 8 vong.
// Bang "vs" = doi phuong da voi doi do: shotsFaced + goalsConceded.
// Chay: node phase-conditional-demo.ts
import { concededPerShot, goalsPerShot, shrunkRate, verdict, type PhaseSample } from "./phase-conditional.ts";

const teams: PhaseSample[] = [
  { team: "Arsenal", shotsFaced: 86, goalsConceded: 5, shotsTaken: 107, goalsScored: 13 },
  { team: "Man City", shotsFaced: 88, goalsConceded: 8, shotsTaken: 117, goalsScored: 20 },
  { team: "MU", shotsFaced: 87, goalsConceded: 12, shotsTaken: 155, goalsScored: 10 },
  { team: "Newcastle", shotsFaced: 139, goalsConceded: 12, shotsTaken: 96, goalsScored: 12 },
  { team: "Crystal Palace", shotsFaced: 135, goalsConceded: 18, shotsTaken: 88, goalsScored: 8 },
  { team: "Coventry", shotsFaced: 134, goalsConceded: 15, shotsTaken: 85, goalsScored: 6 },
];
// Cross-check: tong ban thang = tong ban thung = 212 (20 doi, file 41).
const totalG = teams.reduce((a, t) => a + t.goalsConceded, 0);
const totalSh = teams.reduce((a, t) => a + t.shotsFaced, 0);
console.log(`6 doi mau: ${totalG} ban thung / ${totalSh} sut phai doi.`);
// Prior giai day du (20 doi, FBref vs-table): 212 ban / 2182 sut = 0.097.
const PRIOR = 212 / 2182;
console.log(`Prior giai (20 doi): ${PRIOR.toFixed(3)} ban thung / sut phai doi.`);
console.log("PHONG NGU — chi co nghia khi bi sut nhieu (exposure = shots faced):");
for (const t of teams) {
  const raw = concededPerShot(t);
  const shr = shrunkRate(raw, t.shotsFaced, PRIOR, 50);
  console.log(`  ${t.team}: faced ${t.shotsFaced} sut, raw ${raw.toFixed(3)}, shrunk(50) ${shr.toFixed(3)} — ${verdict(t.shotsFaced, 80)}`);
}
console.log("TAN CONG — chi co nghia khi sut nhieu (exposure = shots taken):");
for (const t of teams) {
  const raw = goalsPerShot(t);
  const shr = shrunkRate(raw, t.shotsTaken, PRIOR, 50);
  console.log(`  ${t.team}: taken ${t.shotsTaken} sut, raw ${raw.toFixed(3)}, shrunk(50) ${shr.toFixed(3)} — ${verdict(t.shotsTaken, 80)}`);
}
console.log("AO NHU GAME: doi gia dinh chi bi sut 20 lan, thung 0 ban:");
const fake = shrunkRate(0, 20, PRIOR, 50);
console.log(`  raw 0.000 (nhin nhu thu hoan hao) -> shrunk ${fake.toFixed(3)} (keo ve prior, khong con hoan hao) — ${verdict(20, 80)}`);
console.log("KET LUAN DOC: Newcastle bi sut 139 lan (exposure cao nhat) nen so thu cua ho la THAT nhat; Arsenal chi bi sut 86 lan, so thu dep mot phan vi it bi thu thach.");
