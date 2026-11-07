// Demo 2 thuật toán team performance (file 60). Chạy: node team-performance-demo.ts
import { loadTeams } from "./teams-load.ts";
import { actualRanks, rankA1, rankA2, fitA2, evalRanks, rankOf, pctOf } from "./team-performance.ts";

const rows = loadTeams().map((t: any) => ({
  team: t.team, pts: t.pts, g: t.g, ga: t.ga, xg: t.xg, xga: t.xga, xpts: t.xpts,
  sh: t.sh, shFaced: t.shFaced, sot: t.sot, sotFaced: t.sotFaced, xgot: t.xgot, npxg: t.npxg,
}));
const actual = actualRanks(rows);
const a1 = rankA1(rows);
const fit = fitA2(rows, actual);
const a2 = rankA2(rows, fit.weights);
const e1 = evalRanks(a1, actual);
const e2 = evalRanks(a2, actual);
// Baseline: teamIndex cũ (file 51) = mean percentile (pts, xPts, GD).
// Kết quả chiếm 2/3 (pts + GD) nên nó sát bảng hơn cả A2 bị chặn.
const ptsPop = rows.map((t) => t.pts);
const gdPop = rows.map((t) => t.g - t.ga);
const xptsPop = rows.map((t) => t.xpts);
const idxScores = new Map(rows.map((t) => [t.team,
  (pctOf(t.pts, ptsPop) + pctOf(t.xpts, xptsPop) + pctOf(t.g - t.ga, gdPop)) / 3]));
const idx = rankOf(idxScores);
const eIdx = evalRanks(idx, actual);

console.log("BANG THAT (tu pts/GD/GF) vs A1 (xPts) vs A2 (hon hop fit):");
console.log("| Doi | That | A1 | Leech A1 | A2 | Leech A2 |");
console.log("|---|---|---|---|---|---|");
for (const t of rows.slice().sort((a, b) => actual.get(a.team)! - actual.get(b.team)!)) {
  const a = actual.get(t.team)!, x1 = a1.get(t.team)!, x2 = a2.get(t.team)!;
  console.log(`| ${t.team} | ${a} | ${x1} | ${x1 - a >= 0 ? "+" : ""}${x1 - a} | ${x2} | ${x2 - a >= 0 ? "+" : ""}${x2 - a} |`);
}
console.log(`\nA1: MAE ${e1.mae.toFixed(2)} hang, Spearman ${e1.spearman.toFixed(3)}, lech lon nhat ${e1.maxErr} (${e1.errors[0].team} ${e1.errors[0].err >= 0 ? "+" : ""}${e1.errors[0].err})`);
console.log(`A2: trong so pts ${fit.weights.wPts} / GD ${fit.weights.wGD} / xPts ${fit.weights.wXPts} / xGD ${fit.weights.wXGD} (chan ket qua <= 0.5)`);
console.log(`A2: MAE ${e2.mae.toFixed(2)} hang, Spearman ${e2.spearman.toFixed(3)}, lech lon nhat ${e2.maxErr} (${e2.errors[0].team} ${e2.errors[0].err >= 0 ? "+" : ""}${e2.errors[0].err})`);
console.log(`Baseline teamIndex (file 51): MAE ${eIdx.mae.toFixed(2)} hang, Spearman ${eIdx.spearman.toFixed(3)}, lech lon nhat ${eIdx.maxErr}`);
console.log("\nTop lech A1: " + e1.errors.slice(0, 5).map((x) => `${x.team} ${x.err >= 0 ? "+" : ""}${x.err}`).join(", "));
console.log("Top lech A2: " + e2.errors.slice(0, 5).map((x) => `${x.team} ${x.err >= 0 ? "+" : ""}${x.err}`).join(", "));
