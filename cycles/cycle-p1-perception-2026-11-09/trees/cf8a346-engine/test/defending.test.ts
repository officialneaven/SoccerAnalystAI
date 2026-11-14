// Full defending set (Stage E): Jockeying / Covering / Guarding
// states, shot blocks, and the blocked-shot second-ball path.
// Structural properties — no rate assertions, so no flaky
// thresholds. Block and state existence are proven by the 90-min
// measurements; the suite pins the exact identities.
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

test("defender snapshots cover Jockeying, Covering and Guarding", () => {
  const states = (r: ReturnType<typeof run>, s: string) =>
    r.snapshots.some((snap) => snap.players.some((p) => p.state === s));
  const r = firstMatchWith(
    (m) => states(m, "Jockeying") && states(m, "Covering") && states(m, "Guarding"),
    1800,
  );
  for (const s of ["Jockeying", "Covering", "Guarding"]) {
    assert.ok(states(r, s), `expected snapshot state ${s}`);
  }
});

test("block events match block counters; every block pairs with its shot", () => {
  const r = firstMatchWith(
    (m) => m.events.some((e) => e.type === "block"),
    3600,
  );
  const blocks = r.events.filter((e) => e.type === "block");
  assert.ok(blocks.length > 0, "expected blocks in 60 min");
  for (const b of blocks) {
    // The blocked shot event is at the same tick, by the shooting
    // side (opposite to the blocker), with a "blocked by" detail.
    const shot = r.events.find((e) =>
      e.type === "shot" && e.tick === b.tick &&
      (e.detail ?? "").includes(`blocked by ${b.player}`));
    assert.ok(shot, `block by ${b.player} @${b.tick} has no blocked-shot pair`);
    assert.equal(shot.outcomeFlag, "failed");
  }
  for (const m of r.playerMetrics ?? []) {
    const evBlocks = blocks.filter((e) => e.player === m.name).length;
    assert.equal(m.blocks, evBlocks, `${m.name} blocks counter ${m.blocks} vs events ${evBlocks}`);
  }
});

test("blocked shots rebounding in play yield second balls; blocks to corner do not", () => {
  const r = firstMatchWith(
    (m) => m.events.some((e) => e.type === "block"),
    3600,
  );
  // Every in-play block (no same-tick corner) must yield exactly
  // one second ball with trigger "blocked shot" — the identity is
  // pinned in sim.test.ts; here we check the block side of it.
  const inPlay = r.events.filter((e) => e.type === "block" &&
    !r.events.some((c) => c.type === "corner" && c.tick === e.tick));
  const sbBlocked = r.events.filter((e) =>
    e.type === "second_ball" && e.secondBallTrigger === "blocked shot");
  assert.equal(sbBlocked.length, inPlay.length,
    `in-play blocks ${inPlay.length} vs blocked-shot second balls ${sbBlocked.length}`);
});
