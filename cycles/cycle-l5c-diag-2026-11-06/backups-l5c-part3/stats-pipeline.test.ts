// Stage L tests: the pillar-2 pipeline reads a real match result
// and produces consistent layer/phase/flag/class/event-list output.
// No invented data: BLANK fields are asserted BLANK, not zero.
import { describe, it } from "node:test";
import assert from "node:assert";
import { Sim } from "../src/sim.ts";
import { loadFixture } from "../src/fixtures.ts";
import { buildStatsReport, classifyPass } from "../src/stats-pipeline.ts";
import type { MatchEvent, MatchResult } from "../src/types.ts";

const fixture = loadFixture(
  new URL("../fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);

function runMatch(seed: number, seconds: number): MatchResult {
  return new Sim(fixture.home, fixture.away, {
    seed,
    matchDurationSeconds: seconds,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  }).run();
}

describe("stats pipeline (Stage L)", () => {
  it("classifier: exactly one class per pass, transition wins", () => {
    const base = { type: "pass", team: "home", x: 50, y: 34 } as MatchEvent;
    assert.equal(classifyPass({ ...base, phase: "attacking_transition", breaksPress: true }), "transition");
    assert.equal(classifyPass({ ...base, phase: "organised_attack", breaksPress: true }), "escape");
    assert.equal(classifyPass({ ...base, phase: "build_up", progressive: true }), "build-up");
    assert.equal(classifyPass({ ...base, phase: "progression", progressive: false }), "circulation");
    assert.equal(classifyPass({ ...base, phase: "progression", progressive: true, third: "mid" }), "progression");
    assert.equal(classifyPass({ ...base, phase: "organised_attack", progressive: true, third: "final" }), "final-third");
  });

  it("real match: totals match event counts, phase buckets sum to totals, no bare flags", () => {
    const r = runMatch(42, 5400);
    const rep = buildStatsReport(r);
    assert.equal(rep.l0.bareFlags, 0);
    assert.equal(rep.meta.events, r.events.length);
    for (const side of ["home", "away"] as const) {
      const t = rep.teams[side];
      const sumPhase = (f: (s: typeof t.totals) => number) =>
        Object.values(t.byPhase).reduce((a, s) => a + f(s!), 0);
      assert.equal(sumPhase((s) => s.passes), t.totals.passes);
      assert.equal(sumPhase((s) => s.shots), t.totals.shots);
      assert.equal(sumPhase((s) => s.goals), t.totals.goals);
      assert.equal(sumPhase((s) => s.tackles), t.totals.tackles);
      // Pass classes sum to successful passes only (failed carry no class).
      const classSum = Object.values(t.passClasses).reduce((a, b) => a + b, 0);
      assert.equal(classSum, t.totals.passSuccess);
      // L2 check-sum: goals - xG, and GK link per team.
      assert.equal(t.l2.gMinusXg, t.l2.goals - t.l2.xG);
      assert.equal(t.l2.gkLink, t.l2.xGA - t.l2.goalsConceded);
      // BLANKs are null, never zero-filled.
      assert.equal(t.l2.execution, null);
      assert.equal(t.l2.finishing, null);
      assert.equal(t.l2.luck, null);
    }
    // Scores agree with goal events.
    assert.equal(rep.teams.home.l2.goals, r.scoreHome);
    assert.equal(rep.teams.away.l2.goals, r.scoreAway);
    // Every event-list line carries the required fields.
    for (const line of rep.eventList) {
      assert.ok(line.id && line.match_clock && line.team && line.player !== undefined);
      assert.ok(line.action && line.x !== undefined && line.z !== undefined);
      assert.ok(line.delta_tier2 !== undefined && line.link_frame !== undefined);
      assert.ok(line.anim === null || typeof line.anim === "string");
    }
    // Shot lines carry xG + delta; keypass lines carry a pass class.
    const shotLines = rep.eventList.filter((l) => l.action === "shot");
    assert.ok(shotLines.length > 0);
    for (const l of shotLines) assert.ok(l.expectation !== null);
  });

  it("synthetic: flag calibration gap is success minus mean expectation", () => {
    const ev = (type: string, flag: "success" | "failed", exp: number): MatchEvent => ({
      type: type as never, team: "home", player: "P", x: 50, y: 34, tick: 0,
      tSec: 0, phase: "progression", source: "engine", expectation: exp, outcomeFlag: flag,
    } as MatchEvent);
    const r = {
      manifest: {}, events: [ev("shot", "success", 0.2), ev("shot", "failed", 0.4)],
      snapshots: [], scoreHome: 1, scoreAway: 0, totalTicks: 162000,
    } as unknown as MatchResult;
    const rep = buildStatsReport(r);
    const f = rep.teams.home.flags.shot;
    assert.equal(f.n, 2);
    assert.equal(f.successRate, 0.5);
    assert.ok(Math.abs(f.meanExpectation - 0.3) < 1e-9);
    assert.ok(Math.abs(f.gap - 0.2) < 1e-9);
  });
});
