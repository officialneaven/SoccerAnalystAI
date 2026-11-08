// D4 (2026-11-01): pass_failed + foul carry file-66 situational fields.
// Observability only: these fields describe what was attempted / the
// foul mechanism inputs — they must not change any match numbers.
import test from "node:test";
import assert from "node:assert/strict";
import { Sim } from "../src/sim.ts";
import { loadFixture } from "../src/fixtures.ts";
import type { MatchConfig } from "../src/types.ts";

const fixture = loadFixture(
  new URL("../fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);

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

test("pass_failed carries kick-time tags + lead on every failure", () => {
  // Recalibration (P1, 2026-11-09): sample across 3 seeds (42, 1, 2),
  // following the foul test's precedent in this same file. This test's
  // purpose is to verify pass_failed events carry the kick-time tags,
  // NOT to assert a failed-pass rate on one seed. A single-seed count
  // threshold is fragile — on M1, seed 42 dropped to 91 failed passes
  // while the 3-seed mean ROSE (154.7 -> 180.0) and mean pass% was
  // unchanged (78.3% -> 78.2%), so the single-seed assert measured
  // seed noise, not a mechanism regression. Assert on the 3-seed
  // total instead (baseline total 464 failed; threshold > 300 keeps
  // the original intent "many failed passes", ~35% below baseline).
  // The field asserts below are unchanged.
  const failed: any[] = [];
  const ok: any[] = [];
  const okPerSeed: number[] = [];
  for (const seed of [42, 1, 2]) {
    const r = new Sim(fixture.home, fixture.away, config(seed, 5400)).run();
    failed.push(...r.events.filter((e) => e.type === "pass_failed"));
    const okSeed = r.events.filter((e) => e.type === "pass");
    okPerSeed.push(okSeed.length);
    ok.push(...okSeed);
  }
  assert.ok(failed.length > 300, `expected many failed passes across 3 seeds, got ${failed.length}`);
  for (const e of failed) {
    assert.equal(typeof e.distance, "number", `pass_failed @${e.tick} lacks distance`);
    assert.ok(
      e.third === "own" || e.third === "mid" || e.third === "final",
      `pass_failed @${e.tick} bad third ${e.third}`,
    );
    assert.equal(typeof e.underPressure, "boolean", `pass_failed @${e.tick} lacks underPressure`);
    assert.equal(typeof e.progressive, "boolean", `pass_failed @${e.tick} lacks progressive`);
    assert.equal(typeof e.leadX, "number", `pass_failed @${e.tick} lacks leadX`);
    assert.equal(typeof e.leadY, "number", `pass_failed @${e.tick} lacks leadY`);
    assert.ok(e.leadX! >= 0 && e.leadX! <= 110, `pass_failed @${e.tick} leadX out of pitch`);
    assert.ok(e.leadY! >= 0 && e.leadY! <= 68, `pass_failed @${e.tick} leadY out of pitch`);
    assert.equal(e.outcomeFlag, "failed");
  }
  // Successful passes keep the same tag set (no regression on success path).
  // Per-seed assert unchanged from the original single-seed form.
  for (const n of okPerSeed) assert.ok(n > 100);
  for (const e of ok.slice(0, 50)) {
    assert.equal(typeof e.distance, "number");
    assert.ok(e.third === "own" || e.third === "mid" || e.third === "final");
  }
});

test("foul carries intent mechanism fields", () => {
  // Sample across 3 seeds (42, 1, 2): this test's purpose is to verify foul
  // events carry the intent mechanism fields, NOT to assert a foul rate on
  // one seed. A single-seed count threshold is fragile — on L5b, seed 1 had
  // only 2 fouls while seed 42 had 8; §1 (DAMP-LEAD) shuffled match flow
  // and exposed this by dropping seed 42 to 3 fouls while the 3-seed mean
  // was unchanged (5.33 -> 5.0/match). Assert on the 3-seed total instead
  // (mean > 4/match); the field asserts below are unchanged.
  const fouls = [];
  for (const seed of [42, 1, 2]) {
    const r = new Sim(fixture.home, fixture.away, config(seed, 5400)).run();
    fouls.push(...r.events.filter((e) => e.type === "foul"));
  }
  assert.ok(fouls.length > 12, `expected fouls across 3 seeds, got ${fouls.length}`);
  for (const e of fouls) {
    assert.ok(
      e.foulThird === "low" || e.foulThird === "mid" || e.foulThird === "high",
      `foul @${e.tick} bad foulThird ${e.foulThird}`,
    );
    assert.ok(
      ["counter-stop", "dangerous-stop", "buildup-stop", "other"].includes(e.intent ?? ""),
      `foul @${e.tick} bad intent ${e.intent}`,
    );
    assert.equal(typeof e.ticksSincePossession, "number");
    assert.ok(e.ticksSincePossession! >= 0);
    assert.equal(typeof e.chainPassCount, "number");
    assert.ok(e.chainPassCount! >= 0);
    assert.equal(typeof e.distToFoulerGoal, "number");
    assert.ok(e.distToFoulerGoal! >= 0);
    // Detail string and field must agree on intent.
    assert.ok((e.detail ?? "").includes(`intent=${e.intent}`));
  }
});

test("D4 fields stay BLANK on unrelated events", () => {
  const r = new Sim(fixture.home, fixture.away, config(42, 900)).run();
  for (const e of r.events) {
    if (e.type !== "pass" && e.type !== "pass_failed") {
      assert.equal(e.leadX, undefined, `${e.type} @${e.tick} should not carry leadX`);
    }
    if (e.type !== "foul") {
      assert.equal(e.foulThird, undefined, `${e.type} @${e.tick} should not carry foulThird`);
      assert.equal(e.chainPassCount, undefined, `${e.type} @${e.tick} should not carry chainPassCount`);
    }
  }
});
