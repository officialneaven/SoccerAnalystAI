// D3 (2026-11-01): GK-target penalty + final-third GK ban.
// Ban is structural (GK excluded from mates when the carrier is in the
// final third), so final-third toGK attempts must be exactly zero.
// Short own-third recycle must survive (it is good football: 87% pre-D3).
import test from "node:test";
import assert from "node:assert/strict";
import { Sim } from "../src/sim.ts";
import { loadFixture } from "../src/fixtures.ts";
import { gkTargetPenalty, scorePassTarget } from "../src/pass.ts";
import type { MatchConfig } from "../src/types.ts";

const fixture = loadFixture(
  new URL("../fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
const gkNames = [...fixture.home.players, ...fixture.away.players]
  .filter((p) => p.position === "GK")
  .map((p) => p.name);
const isToGK = (e: any) =>
  (e.type === "pass" || e.type === "pass_failed") &&
  gkNames.some((n) => (e.detail ?? "").includes(`to ${n}`));

function config(seed: number, seconds: number): MatchConfig {
  return {
    seed,
    matchDurationSeconds: seconds,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  };
}

test("gkTargetPenalty anchors: 0 to 30m, linear to 0.4 at 60m, flat after", () => {
  assert.equal(gkTargetPenalty(0), 0);
  assert.equal(gkTargetPenalty(20), 0);
  assert.equal(gkTargetPenalty(30), 0);
  assert.equal(gkTargetPenalty(45), 0.2);
  assert.equal(gkTargetPenalty(60), 0.4);
  assert.equal(gkTargetPenalty(90), 0.4);
  assert.equal(gkTargetPenalty(110), 0.4);
});

test("scorePassTarget subtracts gkPenalty exactly", () => {
  const base = { relProg: 0, open: 0.5, roleBonus: 0, lateralShare: 0 };
  const noPen = scorePassTarget(base);
  const withPen = scorePassTarget({ ...base, gkPenalty: 0.4 });
  assert.ok(Math.abs(noPen - withPen - 0.4) < 1e-9);
  assert.equal(scorePassTarget({ ...base, gkPenalty: 0 }), noPen);
});

test("no toGK attempt from the final third (structural ban, seed 42)", () => {
  const r = new Sim(fixture.home, fixture.away, config(42, 5400)).run();
  const toGK = r.events.filter(isToGK);
  assert.ok(toGK.length > 0, "expected some toGK attempts to remain");
  const fromFinal = toGK.filter((e) => e.third === "final");
  assert.equal(fromFinal.length, 0, `final-third toGK must be zero, got ${fromFinal.length}`);
});

test("short own-third GK recycle survives (seeds 42,1,2)", () => {
  let ownSucc = 0;
  for (const seed of [42, 1, 2]) {
    const r = new Sim(fixture.home, fixture.away, config(seed, 5400)).run();
    ownSucc += r.events.filter(
      (e) => e.type === "pass" && isToGK(e) && e.third === "own",
    ).length;
  }
  assert.ok(ownSucc >= 1, `expected surviving own-third GK recycle, got ${ownSucc}`);
});
