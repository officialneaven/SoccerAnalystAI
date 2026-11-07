// Test data engine thống nhất. Chạy: node --test data-engine.test.ts
import { test } from "node:test";
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { runEngine, validateTeamTotals, teamLayers, type TeamInput, type PlayerInput } from "./data-engine.ts";
const t = (o: Partial<TeamInput>): TeamInput => ({ team: "X", matches: 8, g: 10, ga: 10, sh: 100, shFaced: 100, sot: 30, sotFaced: 30, xg: 10, xga: 10, xgot: 10, npxg: 10, pts: 10, xpts: 10, ...o });
test("validateTeamTotals: cân bằng thì không lỗi, lệch thì báo lỗi", () => {
  assert.deepEqual(validateTeamTotals([t({ team: "A" }), t({ team: "B" })]), []);
  assert.ok(validateTeamTotals([t({ team: "A", g: 11 }), t({ team: "B" })]).length > 0);
});
test("runEngine team lệch tổng thì ok:false, không tính", () => {
  const r = runEngine({ kind: "team", teams: [t({ team: "A", g: 11 }), t({ team: "B" })] });
  assert.equal(r.ok, false);
});
test("blank-propagation: micro chưa đo được là null, không phải 0", () => {
  const out = teamLayers(t({}), [t({}), t({ team: "B" })]);
  assert.equal(out.l4.distantPrevention.value, null);
  assert.equal(out.l4.secondBall.value, null);
  assert.equal(out.l7, null);
});
test("event: composite + bóng hai + sút xa + cover gap đúng số tay", () => {
  const r = runEngine({
    kind: "event", minutes: 90,
    passEvents: [
      { dist: 20, progressive: true, underPressure: true, completed: true, breaksPress: true, third: "mid", isKey: false },
      { dist: 30, progressive: true, underPressure: true, completed: false, breaksPress: false, third: "mid", isKey: false },
      { dist: 12, progressive: true, underPressure: false, completed: true, breaksPress: false, third: "final", isKey: true },
    ],
    shots: [
      { dist: 22, xg: 0.06, scored: false, onTarget: true, nearestDef: 4.5 },
      { dist: 9, xg: 0.35, scored: true, onTarget: true, nearestDef: 1.2 },
    ],
    secondBalls: [{ won: true }, { won: false }, { won: true }, { won: true }],
  });
  assert.equal(r.ok, true);
  if (!r.ok) return;
  assert.equal(r.event.composite.progUnderPressureRate, 0.5);
  assert.equal(r.event.composite.pressureDelta, 0.5);
  assert.equal(r.event.secondBallRate, 0.75);
  assert.equal(r.event.distant.prevented, 0.06);
  assert.equal(r.event.cover.gapShare, 0.5);
});
test("player Bruno: delta khớp file 49 (cùng quần thể ≥450 phút)", () => {
  const full = JSON.parse(readFileSync(new URL("./pl-players-full.json", import.meta.url).pathname, "utf8"));
  const toInput = (p: any): PlayerInput => ({ name: p.name, ca: p.ca, attributes: p.attributes, minutes: p.stats_2025_league[0].minutes, stats: p.stats_2025_league[0], advanced: p.advanced_2025_league });
  const pool = full.players.filter((p: any) => p.stats_2025_league?.[0]?.minutes >= 450 && p.advanced_2025_league).map(toInput);
  const bruno = full.players.find((x: any) => x.name === "Bruno Fernandes");
  const r = runEngine({ kind: "player", player: toInput(bruno), pool });
  assert.equal(r.ok, true);
  if (!r.ok) return;
  const d = Object.fromEntries(r.player.l6.map((x: any) => [x.base, x.delta]));
  assert.ok(Math.abs(d["vision"] - (-1.5)) < 0.05);
  assert.ok(Math.abs(d["decisions"] - 34.3) < 0.05);
  assert.ok(Math.abs(d["passing"] - (-41.7)) < 0.05);
  assert.equal(r.player.l6.find((x: any) => x.base === "passing")!.constructMatched, false);
  assert.equal(r.player.l6.every((x: any) => x.formReady === false), true);
});
