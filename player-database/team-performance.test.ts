import test from "node:test";
import assert from "node:assert/strict";
import { loadTeams } from "./teams-load.ts";
import { actualRanks, rankA1, rankA2, fitA2, evalRanks, rankOf } from "./team-performance.ts";

const rows = loadTeams().map((t: any) => ({
  team: t.team, pts: t.pts, g: t.g, ga: t.ga, xg: t.xg, xga: t.xga, xpts: t.xpts,
  sh: t.sh, shFaced: t.shFaced, sot: t.sot, sotFaced: t.sotFaced,
}));

test("actualRanks matches the verified MW8 table", () => {
  const r = actualRanks(rows);
  assert.equal(r.get("Man City"), 1);
  assert.equal(r.get("Arsenal"), 2);
  assert.equal(r.get("Brighton"), 3);
  assert.equal(r.get("Liverpool"), 4);
  assert.equal(r.get("Chelsea"), 5);
  assert.equal(r.get("MU"), 16);
  assert.equal(r.get("Sunderland"), 20);
  assert.equal(r.size, 20);
});

test("A1 uses no results: permuting pts leaves A1 unchanged", () => {
  const a1 = rankA1(rows);
  const shuffled = rows.map((t, i) => ({ ...t, pts: rows[(i + 7) % rows.length].pts, g: rows[(i + 7) % rows.length].g, ga: rows[(i + 7) % rows.length].ga }));
  const a1b = rankA1(shuffled);
  for (const t of rows) assert.equal(a1.get(t.team), a1b.get(t.team));
});

test("fitA2 respects the results cap and sums to 1", () => {
  const actual = actualRanks(rows);
  const fit = fitA2(rows, actual);
  assert.ok(fit.weights.wPts + fit.weights.wGD <= 0.5);
  const sum = fit.weights.wPts + fit.weights.wGD + fit.weights.wXPts + fit.weights.wXGD;
  assert.ok(Math.abs(sum - 1) < 1e-9);
  // Headline numbers for MW8 (locked to the fixed snapshot).
  assert.equal(fit.weights.wPts, 0.5);
  assert.equal(fit.weights.wXPts, 0.5);
  assert.equal(fit.weights.wGD, 0);
  assert.equal(fit.weights.wXGD, 0);
});

test("headline MAE: A1 worse than A2 on MW8", () => {
  const actual = actualRanks(rows);
  const e1 = evalRanks(rankA1(rows), actual);
  const e2 = evalRanks(rankA2(rows, fitA2(rows, actual).weights), actual);
  assert.ok(Math.abs(e1.mae - 4.80) < 0.01);
  // NB2 (QC file 60): 2.90 theo số học chính xác (làm tròn điểm
  // trước khi xếp hạng); 2.85 cũ là artefact float IEEE.
  assert.ok(Math.abs(e2.mae - 2.90) < 0.01);
  assert.ok(e2.mae < e1.mae);
  assert.ok(e2.spearman > e1.spearman);
});

test("rankOf averages ties", () => {
  const r = rankOf(new Map([["A", 10], ["B", 10], ["C", 5]]));
  assert.equal(r.get("A"), 1.5);
  assert.equal(r.get("B"), 1.5);
  assert.equal(r.get("C"), 3);
});
