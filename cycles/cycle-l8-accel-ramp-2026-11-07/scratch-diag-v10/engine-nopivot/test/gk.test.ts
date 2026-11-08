// GK subsystem tests (Stage B, shot v2). Structural properties of
// the event stream — no rate assertions, so no flaky thresholds.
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

// Short windows do not always contain a save (save per shot is
// ~0.3-0.4 and 1800 s holds ~10 shots), so scan seeds for a match
// with the needed event instead of pinning one seed that may go
// save-less after a mechanism change. If NO seed has saves, the
// test fails correctly — that would mean saves broke entirely.
function firstMatchWith(pred: (r: ReturnType<typeof run>) => boolean) {
  for (const seed of [1, 7, 42, 2, 3]) {
    const r = run(seed, 1800);
    if (pred(r)) return r;
  }
  throw new Error("no seed produced the needed event");
}

test("GK save events match GK save counters; every save has expectation + flag", () => {
  const r = firstMatchWith((m) => m.events.some((e) => e.type === "save"));
  const saves = r.events.filter((e) => e.type === "save");
  assert.ok(saves.length > 0, "expected saves in 1800s");
  for (const e of saves) {
    assert.equal(typeof e.expectation, "number");
    assert.equal(e.outcomeFlag, "success");
  }
  for (const m of r.playerMetrics ?? []) {
    if (m.position !== "GK") continue;
    const evSaves = saves.filter((e) => e.player === m.name).length;
    assert.equal(m.saves, evSaves, `GK ${m.name} counter ${m.saves} vs events ${evSaves}`);
    assert.equal(m.saves, m.savesCaught + m.savesParried + saves.filter((e) => e.player === m.name && (e.detail ?? "").includes("deflected")).length);
  }
});

test("every goal pairs with a shot or penalty at the same tick", () => {
  // Do NOT pin seed 42/1800s: a 30-min window is goalless often
  // enough (goals/match ~2) that any trace change flips it — Stage
  // D exposed exactly that fragility. Scan 60-min windows (a
  // goalless hour is rare) instead of the shared 1800s helper.
  let r: ReturnType<typeof run> | null = null;
  for (const seed of [42, 1, 2, 3, 7]) {
    const m = run(seed, 3600);
    if (m.events.some((e) => e.type === "goal")) { r = m; break; }
  }
  assert.ok(r, "no seed produced a goal in 60 min");
  const goals = r.events.filter((e) => e.type === "goal");
  assert.ok(goals.length > 0);
  for (const g of goals) {
    const paired = r.events.some((e) =>
      e.tick === g.tick && e.player === g.player &&
      (e.type === "shot" || e.type === "penalty"));
    assert.ok(paired, `goal by ${g.player} @${g.tick} has no shot/penalty pair`);
  }
});

test("a GK that catches distributes (or is tackled) within 300 ticks", () => {
  const r = firstMatchWith((m) => m.events.some((e) =>
    e.type === "possession_change" && e.detail === "GK caught save" &&
    e.tick < m.totalTicks - 300));
  const catches = r.events.filter((e) =>
    e.type === "possession_change" && e.detail === "GK caught save" &&
    e.tick < r.totalTicks - 300);
  assert.ok(catches.length > 0, "expected a GK catch with time remaining");
  for (const c of catches) {
    const gk = c.player!;
    const resolved = r.events.some((e) =>
      e.tick > c.tick && e.tick <= c.tick + 300 && e.player === gk &&
      (e.type === "pass" || e.type === "pass_failed"));
    const tackled = r.events.some((e) =>
      e.tick > c.tick && e.tick <= c.tick + 300 && e.type === "tackle" &&
      (e.detail ?? "").includes(`vs ${gk}`));
    assert.ok(resolved || tackled, `GK ${gk} held the ball >300 ticks after a catch @${c.tick}`);
  }
});

test("off-target shots exist and never produce a save event", () => {
  const r = run(7, 1800);
  const offTarget = r.events.filter((e) => e.type === "shot" && (e.detail ?? "").includes("onTarget=false"));
  assert.ok(offTarget.length > 0, "expected off-target shots in 1800s");
  for (const s of offTarget) {
    assert.equal(s.outcomeFlag, "failed");
    const saveSameTick = r.events.some((e) => e.type === "save" && e.tick === s.tick);
    assert.equal(saveSameTick, false, "off-target shot must not reach the GK");
  }
});
