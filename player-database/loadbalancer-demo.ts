// Demo loadbalancer voi so THAT (file 41 + file 37) va vi du cua ba.
// Chay: node loadbalancer-demo.ts
import { renderTable, type MetricTable } from "./loadbalancer.ts";

const S = "2026/27";
const SCOPE8 = "PL 2026/27, 8 vong";
const D = "2026-10-30";

const metrics: MetricTable[] = [
  {
    id: "T-XG-CITY", name: "Man City xG", unit: "ban ky vong", kind: "model",
    sources: [
      { source: "Understat", model: "Understat xG", value: 16.05, season: S, scope: SCOPE8, date: D },
      { source: "Opta", model: "Opta xG", value: 16.7, season: S, scope: SCOPE8, date: D },
      { source: "football-data", model: "football-data xG", value: 16.99, season: S, scope: SCOPE8, date: D },
    ],
  },
  {
    id: "T-XG-BRIGHTON", name: "Brighton xG", unit: "ban ky vong", kind: "model",
    sources: [
      { source: "Understat", model: "Understat xG", value: 16.06, season: S, scope: SCOPE8, date: D },
      { source: "Opta", model: "Opta xG", value: 16.2, season: S, scope: SCOPE8, date: D },
    ],
  },
  {
    id: "T-GOALS-MU", name: "MU ban thang", unit: "ban", kind: "count",
    sources: [
      { source: "Bang xep hang", value: 10, season: S, scope: SCOPE8, date: D },
      { source: "FBref", value: 9, season: S, scope: SCOPE8, date: D },
    ],
  },
  {
    id: "T-SHOTS-MU", name: "MU so sut", unit: "sut", kind: "count",
    sources: [
      { source: "FBref", value: 155, season: S, scope: SCOPE8, date: D },
      { source: "TheSportsGuru", value: 155, season: S, scope: SCOPE8, date: D },
    ],
  },
  {
    id: "T-POINTS-ARSENAL", name: "Arsenal diem", unit: "diem", kind: "count",
    sources: [
      { source: "Renderfoot", value: 21, season: S, scope: SCOPE8, date: D },
      { source: "NBC Sports", value: 21, season: S, scope: SCOPE8, date: D },
      { source: "Vavel", value: 21, season: S, scope: SCOPE8, date: D },
    ],
  },
  {
    id: "EX-USER", name: "Vi du cua ba: mot metrics 4 nguon", unit: "diem", kind: "rating",
    sources: [
      { source: "Nguon A", value: 64, season: S, scope: SCOPE8, date: D },
      { source: "Nguon B", value: 65, season: S, scope: SCOPE8, date: D },
      { source: "Nguon C", value: 67, season: S, scope: SCOPE8, date: D },
      { source: "Nguon D", value: 70, season: S, scope: SCOPE8, date: D },
    ],
  },
  {
    id: "T-XG-MU", name: "MU xG (chi 1 nguon dung pham vi)", unit: "ban ky vong", kind: "model",
    sources: [
      { source: "Understat", model: "Understat xG", value: 13.23, season: S, scope: SCOPE8, date: D },
    ],
  },
];

for (const m of metrics) {
  console.log(renderTable(m));
  console.log("");
}
console.log("GHI CHU: MU xG 12.53 cua rg.org la sau 7 vong, KHONG average chung voi 13.23 sau 8 vong — khac pham vi thi ghi rieng, khong tron.");
