// Offside frame fix + Holding Line (Stage D). Structural properties
// of the event/snapshot stream — no rate assertions, so no flaky
// thresholds. The offside rate itself is measured by the baseline
// script, not asserted here.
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

function firstMatchWith(pred: (r: ReturnType<typeof run>) => boolean) {
  // 90-min windows: offsides run ~2-3/match, so a full match scan
  // finds one with near-certainty; 1800s windows proved too
  // sparse after the Stage D frame fix (0 offsides in 5x30 min).
  for (const seed of [42, 1, 2, 3, 7]) {
    const r = run(seed, 5400);
    if (pred(r)) return r;
  }
  throw new Error("no seed produced the needed event");
}

test("offside line values are in the attacker frame (not the defender's own frame)", () => {
  // Pre-fix bug: secondLast was measured in each defender's OWN
  // side frame (110-x for away defenders ~20-25), while the target
  // was measured in the attacker frame (~95) — so the margin test
  // was trivially true. Post-fix, the detail line must read an
  // attacker-frame line position (deep in the attacked half,
  // roughly 60-110), never a defender-frame number (~20).
  const r = firstMatchWith((m) => m.events.some((e) => e.type === "offside"));
  const offs = r.events.filter((e) => e.type === "offside");
  assert.ok(offs.length > 0, "expected offsides in 90 min");
  for (const e of offs) {
    const m = (e.detail ?? "").match(/beyond line (\d+)m/);
    assert.ok(m, `offside detail lacks line value: ${e.detail}`);
    const line = Number(m[1]);
    assert.ok(line >= 60 && line <= 110, `line ${line}m is not attacker-frame (expected 60-110)`);
  }
});

test("back-line defenders show Holding Line state in snapshots", () => {
  const r = run(42, 1800);
  const holding = r.snapshots.some((s) =>
    s.players.some((p) =>
      ["DC", "DL", "DR"].includes(p.position ?? "") && p.state === "Holding Line",
    ),
  );
  assert.ok(holding, "expected at least one back-line snapshot in Holding Line");
});

test("defenders show Pressing or Marking states when engaged", () => {
  const r = run(42, 1800);
  const engaged = r.snapshots.some((s) =>
    s.players.some((p) => p.state === "Pressing" || p.state === "Marking"),
  );
  assert.ok(engaged, "expected at least one defender snapshot Pressing/Marking");
});
