// Pillar 2 / file 66 event-contract tests (2026-10-31 round).
// Every event must carry time + phase + source; every outcome flag
// must travel with a numeric expectation (file 54: no bare flags).
import test from "node:test";
import assert from "node:assert/strict";
import { Sim } from "../src/sim.ts";
import { loadFixture } from "../src/fixtures.ts";
import type { MatchConfig, PhaseLabel } from "../src/types.ts";
import { gkSaveProb, gkCatchProb, gkReachM, isOneOnOne } from "../src/gk.ts";
import {
  FIXTURE_REAL_ATTRS,
  FIXTURE_BLANK_ATTRS,
  attrProvenance,
  attrOrNull,
} from "../src/stat-provenance.ts";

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

const PHASES: PhaseLabel[] = [
  "build_up", "progression", "organised_attack",
  "attacking_transition", "defensive_transition", "organised_defence",
];

test("every event carries tSec + phase + source=engine", () => {
  const r = new Sim(fixture.home, fixture.away, config(42, 600)).run();
  assert.ok(r.events.length > 100);
  for (const e of r.events) {
    assert.equal(e.source, "engine", `${e.type} @${e.tick} lacks source`);
    assert.equal(e.tSec, e.tick / 30, `${e.type} @${e.tick} tSec mismatch`);
    assert.ok(e.phase && PHASES.includes(e.phase), `${e.type} @${e.tick} bad phase ${e.phase}`);
  }
});

test("no bare flags: outcomeFlag only with numeric expectation", () => {
  const r = new Sim(fixture.home, fixture.away, config(42, 900)).run();
  let flagged = 0;
  for (const e of r.events) {
    if (e.outcomeFlag !== undefined) {
      flagged += 1;
      assert.equal(typeof e.expectation, "number", `${e.type} @${e.tick} has flag without expectation`);
      assert.ok(e.expectation! >= 0 && e.expectation! <= 1, `${e.type} expectation out of range`);
    }
  }
  assert.ok(flagged > 50, `expected many flagged events, got ${flagged}`);
  // Passes: success carries the kick expectation, failures too.
  const passes = r.events.filter((e) => e.type === "pass");
  const failed = r.events.filter((e) => e.type === "pass_failed");
  assert.ok(passes.length > 0 && failed.length > 0);
  for (const e of [...passes, ...failed]) {
    assert.equal(typeof e.expectation, "number");
    assert.equal(e.outcomeFlag, e.type === "pass" ? "success" : "failed");
  }
  // Intercepted failures name the interceptor.
  const intercepted = failed.filter((e) => (e.detail ?? "").includes("intercepted by"));
  assert.ok(intercepted.length > 0);
  for (const e of intercepted) assert.ok(e.interceptedBy);
});

test("tackle wins AND losses both emit with expectation + flag", () => {
  const r = new Sim(fixture.home, fixture.away, config(42, 900)).run();
  const tackles = r.events.filter((e) => e.type === "tackle");
  assert.ok(tackles.length > 0, "expected at least one tackle in 900s");
  const won = tackles.filter((e) => e.outcomeFlag === "success");
  const lost = tackles.filter((e) => e.outcomeFlag === "failed");
  assert.ok(won.length > 0, "expected a won tackle");
  assert.ok(lost.length > 0, "expected a lost (non-foul) tackle event");
  for (const e of tackles) assert.equal(typeof e.expectation, "number");
});

test("press + carry events fire (file 66 minimum actions)", () => {
  const r = new Sim(fixture.home, fixture.away, config(42, 600)).run();
  const press = r.events.filter((e) => e.type === "press");
  const carry = r.events.filter((e) => e.type === "carry");
  assert.ok(press.length > 0, "expected close-press events");
  assert.ok(carry.length > 0, "expected carry events");
  for (const e of press) {
    assert.ok(e.third === "own" || e.third === "mid" || e.third === "final");
    assert.equal(e.outcomeFlag, undefined, "press carries no flag (situation marker)");
  }
});

test("snapshots carry phase + GK state", () => {
  const r = new Sim(fixture.home, fixture.away, config(42, 300)).run();
  assert.ok(r.snapshots.length > 5);
  for (const s of r.snapshots) {
    assert.ok(s.phase && PHASES.includes(s.phase));
    const gks = s.players.filter((p) => p.position === "GK");
    assert.equal(gks.length, 2);
    for (const g of gks) assert.ok(g.state, "GK snapshot lacks state");
  }
});

test("provenance: fixture 29 REAL / 23 BLANK, GK inputs real", () => {
  assert.equal(FIXTURE_REAL_ATTRS.length, 29);
  assert.equal(FIXTURE_BLANK_ATTRS.length, 23);
  assert.equal(attrProvenance("handling"), "REAL");
  assert.equal(attrProvenance("aggression"), "BLANK");
  assert.equal(attrProvenance("rushing_out"), "BLANK");
  const lam = fixture.home.players.find((p) => p.name === "Senne Lammens")!;
  assert.equal(attrOrNull(lam.attributes, "handling"), 13);
  assert.equal(attrOrNull(lam.attributes, "aggression"), null);
});

test("gk pure module: better GK saves more; reach sane; 1v1 rule", () => {
  const good = { handling: 16, reflexes: 19, aerial_reach: 13, positioning: 13, one_on_ones: 15 };
  const poor = { handling: 10, reflexes: 10, aerial_reach: 10, positioning: 10, one_on_ones: 10 };
  const a = gkSaveProb(good, 4, false);
  const b = gkSaveProb(poor, 4, false);
  assert.ok(a.saveProb > b.saveProb, `good GK ${a.saveProb} should beat poor ${b.saveProb}`);
  assert.ok(a.reachM > 1 && a.reachM < 5);
  assert.ok(gkSaveProb(good, 0, false).saveProb > gkSaveProb(good, 7, false).saveProb);
  assert.ok(gkCatchProb(16) > gkCatchProb(10));
  // 1v1 swaps reflexes for one_on_ones in reach: 18 1v1 > 10 reflexes.
  assert.ok(gkReachM({ reflexes: 10, aerial_reach: 10, positioning: 10, one_on_ones: 18 }, true) >
    gkReachM({ reflexes: 10, aerial_reach: 10, positioning: 10, one_on_ones: 18 }, false));
  assert.equal(isOneOnOne(6, 12), true);
  assert.equal(isOneOnOne(3, 12), false);
  assert.equal(isOneOnOne(6, 20), false);
});
