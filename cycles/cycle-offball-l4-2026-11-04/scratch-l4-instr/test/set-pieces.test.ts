// Set pieces as a separate mode (Stage G): direct free kicks that
// shoot, and kickoff as a contest. Throw-ins / goal kicks as real
// EVENTS are sibling slice 1 (basic-rules.test.ts) — not re-tested
// here. Structural properties, no rate assertions.
import test from "node:test";
import assert from "node:assert/strict";
import { Sim } from "../src/sim.ts";
import { loadFixture } from "../src/fixtures.ts";
import type { MatchConfig } from "../src/types.ts";

const fixture = loadFixture(
  new URL("../fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);

function run(seed: number, seconds: number) {
  const config: MatchConfig = {
    seed,
    matchDurationSeconds: seconds,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  };
  return new Sim(fixture.home, fixture.away, config).run();
}

function firstMatchWith(pred: (r: ReturnType<typeof run>) => boolean, seconds: number) {
  for (const seed of [42, 1, 2, 3, 7]) {
    const r = run(seed, seconds);
    if (pred(r)) return r;
  }
  throw new Error("no seed produced the needed event");
}

test("direct free kicks shoot: FK shots carry xG + flag like other shots", () => {
  const isFkShot = (e: { type: string; detail?: string }) =>
    e.type === "shot" && (e.detail ?? "").startsWith("free kick from");
  const r = firstMatchWith((m) => m.events.some(isFkShot), 5400);
  const fks = r.events.filter(isFkShot);
  assert.ok(fks.length > 0, "expected FK shots in 90 min");
  for (const s of fks) {
    assert.equal(typeof s.expectation, "number");
    assert.ok(s.outcomeFlag === "success" || s.outcomeFlag === "failed");
  }
  // An off-target FK goes for a goal kick at the same tick (when
  // one occurs in this match — not asserted when none does).
  const offFk = fks.find((s) => (s.detail ?? "").includes("onTarget=false"));
  if (offFk) {
    const gk = r.events.some((e) =>
      e.type === "goal_kick" && e.tick === offFk.tick &&
      (e.detail ?? "").includes("after free kick off target"));
    assert.ok(gk, "off-target FK has no goal_kick at the same tick");
  }
});

test("kickoff is a contest: ball at centre, no carrier, window resolves without a second ball", () => {
  const r = run(42, 1800);
  const s0 = r.snapshots[0];
  assert.equal(s0.ballX, 55);
  assert.equal(s0.ballY, 34);
  assert.equal(s0.carrier, null);
  // No STC teleported to the attacking formation at kickoff.
  for (const p of s0.players) {
    if (p.position === "STC") {
      assert.ok(p.side === "home" ? p.x <= 57 : p.x >= 53,
        `STC at kickoff x=${p.x} (expected midfield, not attacking formation)`);
    }
  }
  // The first kickoff window resolves via take_ball promptly.
  const ko = r.events.find((e) => e.type === "kickoff");
  assert.ok(ko, "expected a kickoff event");
  const won = r.events.find((e) =>
    e.type === "take_ball" && e.tick > ko.tick && e.tick <= ko.tick + 300);
  assert.ok(won, "kickoff window did not resolve within 300 ticks");
  // A kickoff is a restart, not a second ball.
  const sb = r.events.some((e) =>
    e.type === "second_ball" && e.tick === won.tick);
  assert.equal(sb, false, "kickoff produced a second ball");
});
