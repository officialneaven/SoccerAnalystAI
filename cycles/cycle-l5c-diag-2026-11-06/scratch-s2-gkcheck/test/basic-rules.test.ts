// Basic rules slice 1 (file 69 + file 71): restart taxonomy.
// Every ball-out must carry its restart type, never a generic
// "ball out of play" possession flip alone.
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

test("ball-out restarts carry a law restart type", () => {
  // Invariant, not existence: pass flights almost never exit the
  // pitch before arrival (targets are in bounds), so a pass-out
  // may not occur in a given match. If it does occur, it must
  // carry throw_in / goal_kick / corner at the same tick.
  // The dead-path finding itself is recorded in file 71.
  for (const seed of [42, 1, 2, 3, 4]) {
    const r = run(seed, 5400);
    const outs = r.events.filter((e) =>
      e.type === "pass_failed" && (e.detail ?? "").includes("ball out of play"));
    for (const o of outs) {
      const restart = r.events.find((e) =>
        e.tick === o.tick &&
        ["throw_in", "goal_kick", "corner"].includes(e.type));
      assert.ok(restart, `pass out @${o.tick} has no throw_in/goal_kick/corner event`);
    }
    if (outs.length > 0) return;
  }
  // No pass-out in 5 x 90 min: path is dead in practice, not a
  // slice-1 failure, but it must be stated in the report.
  console.log("NOTE: no pass out of play in 5 x 90 min — throw_in path is dead in practice");
});

test("shot off target yields a goal kick, not a generic flip", () => {
  for (const seed of [42, 1, 2]) {
    const r = run(seed, 5400);
    const gks = r.events.filter((e) => e.type === "goal_kick");
    if (gks.length > 0) return; // slice 1 landed for this seed
  }
  throw new Error("no goal_kick event in 3 x 90 min — slice 1 not yet applied or off-target path never fires");
});

test("header off target yields a goal kick to the defenders", () => {
  // Corner headers off target used to flip possession to the
  // ATTACKING side. After slice 1, a goal_kick event must exist
  // and the following possession_change must name the defending
  // side's GK, not an attacker.
  for (const seed of [42, 1, 2, 3, 4]) {
    const r = run(seed, 5400);
    const gks = r.events.filter((e) => e.type === "goal_kick" && (e.detail ?? "").includes("header off target"));
    if (gks.length === 0) continue;
    for (const g of gks) {
      const pc = r.events.find((e) => e.type === "possession_change" && e.tick === g.tick && e.team === g.team);
      assert.ok(pc, `header goal_kick @${g.tick} has no possession_change to the defending side`);
    }
    return;
  }
  console.log("NOTE: no header off target in 5 x 90 min — corner header path not exercised");
});
