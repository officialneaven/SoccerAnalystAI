import test from "node:test";
import assert from "node:assert/strict";
import { loadTeams } from "./teams-load.ts";
import { brutal, spearman } from "./brutal.ts";

const rows = loadTeams().map((t: any) => ({
  team: t.team, pts: t.pts, g: t.g, ga: t.ga, xg: t.xg, xga: t.xga, xgot: t.xgot, xpts: t.xpts,
  sh: t.sh, shFaced: t.shFaced, sot: t.sot, sotFaced: t.sotFaced, bigC: t.bigC, bigA: t.bigA,
}));
const out = brutal(rows);
const by = new Map(out.map((o) => [o.team, o]));

test("MU numbers locked (MW8)", () => {
  const mu = by.get("MU")!;
  assert.equal(mu.actualRank, 16);
  assert.equal(mu.xPtsRank, 7);
  assert.ok(Math.abs(mu.pointsGap - (-5.28)) < 0.01);
  assert.ok(Math.abs(mu.exec - (-3.22)) < 0.01);
  assert.ok(Math.abs(mu.finish - (-0.01)) < 0.01);
  assert.ok(Math.abs(mu.defenceGap - 3.43) < 0.01);
  assert.ok(Math.abs(mu.gdGap - (-6.66)) < 0.02);
  assert.equal(mu.execDamage, 3); // execution tệ thứ 3 giải
  assert.equal(mu.defenceDamage, 3); // last-line tệ thứ 3 giải (theo file 47: GK -3.43 tệ thứ 3)
  assert.ok(mu.needs.some((n) => n.includes("execution")));
  assert.ok(mu.needs.some((n) => n.includes("hàng thủ cuối")));
  assert.ok(mu.fine.some((f) => f.includes("finishing"))); // finishing -0.01 đúng kỳ vọng -> không cần
  assert.ok(mu.fine.some((f) => f.includes("tạo cơ hội"))); // xG hạng 8 -> không cần mua người tạo
});

test("identities exact for all 20 teams (zero arithmetic error)", () => {
  assert.equal(out.length, 20);
  for (const o of out) {
    assert.ok(Math.abs((o.exec + o.finish) - o.attackGap) < 1e-9);
    assert.ok(Math.abs(o.attackGap - o.defenceGap - o.gdGap) < 1e-9);
  }
});

test("Forest exec is the worst in the league", () => {
  const fo = by.get("Nottingham")!;
  assert.equal(fo.execDamage, 1);
  assert.ok(fo.exec < -5);
});

test("actual ranks match the verified MW8 table", () => {
  assert.equal(by.get("Man City")!.actualRank, 1);
  assert.equal(by.get("Arsenal")!.actualRank, 2);
  assert.equal(by.get("Brighton")!.actualRank, 3);
  assert.equal(by.get("Sunderland")!.actualRank, 20);
});

test("spearman sanity: gdGap correlates positively with pointsGap", () => {
  const rho = spearman(out.map((o) => o.gdGap), out.map((o) => o.pointsGap));
  assert.ok(rho > 0.5);
});
