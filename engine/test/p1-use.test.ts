// P1-USE (DESIGN-P1 §6) — perception in the pass decision.
// Scoring reads the carrier's PERCEIVED receiver position/velocity
// (perceivedMate) and perceived openness (nearestOpponentAtPerceived),
// never the true state. BLANK receiver track → role prior
// (adjusted anchor) + −0.15 score penalty. §8 diagnostics: FAR (a)
// at the kick, FAR (b) at micro-decide issuance, plus
// perceivedScoreCount / blankFallbackCount / scanCountTotal.
import test from "node:test";
import assert from "node:assert/strict";
import { Sim } from "../src/sim.ts";
import { loadFixture } from "../src/fixtures.ts";
import type { MatchConfig } from "../src/types.ts";

const fixture = loadFixture(
  new URL("../fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);

function config(seed: number, seconds = 180): MatchConfig {
  return {
    seed,
    matchDurationSeconds: seconds,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  };
}

const dist = (ax: number, ay: number, bx: number, by: number) =>
  Math.hypot(ax - bx, ay - by);

// DM carrier, home possession — the same setup shape as the T6/T7
// recalibration probes (probe-step6-recal.ts).
function useSetup(seed = 42): any {
  const sim: any = new Sim(fixture.home, fixture.away, config(seed));
  sim.kickoff(0, "home");
  sim.refreshTeamRoles(0);
  const carrier = sim.players.find(
    (p: any) => p.side === "home" && p.input.position === "DM",
  );
  sim.carrier = carrier;
  sim.possession = "home";
  return { sim, carrier };
}

test("P1-USE (i): perceivedMate returns the stale estimate, and the role prior when BLANK", () => {
  const { sim, carrier } = useSetup();
  const mate = sim.players.find(
    (p: any) => p.side === "home" && p.input.position === "MC",
  );
  const idx = sim.players.indexOf(mate);
  const tick = 90;
  // Stale but alive track: seen 1 s ago, moving +2 m/s in x.
  // Confidence at 1 s (half-life 2–3 s) is ~0.7–0.8 > 0.15: not BLANK.
  // FIX-STEP7 F3: the estimate is now the DECAYED integral, not the
  // linear `last + v*dt` — H=3 (far mate): effDt 0.8929 s, decay
  // 0.7937 → x = 60 + 2×0.8929 = 61.786, vx = 2×0.7937 = 1.587.
  carrier.perception.mates.set(idx, {
    lastX: 60,
    lastY: 20,
    vx: 2,
    vy: 0,
    lastSeenTick: tick - 30,
    visibility: "DIRECT",
  });
  const stale = sim.perceivedMate(carrier, mate, tick);
  assert.equal(stale.blank, false);
  assert.ok(Math.abs(stale.x - 61.7858) < 0.01, `stale est x ${stale.x} != 61.7858`);
  assert.ok(Math.abs(stale.y - 20) < 0.01, `stale est y ${stale.y} != 20`);
  assert.ok(Math.abs(stale.vx - 1.5874) < 0.01, `stale est vx ${stale.vx} != 1.5874`);
  // BLANK track: seen 100 s ago → confidence ~0 → role prior, v = 0.
  carrier.perception.mates.set(idx, {
    lastX: 60,
    lastY: 20,
    vx: 2,
    vy: 0,
    lastSeenTick: tick - 3000,
    visibility: "MEMORY",
  });
  const blank = sim.perceivedMate(carrier, mate, tick);
  assert.equal(blank.blank, true);
  assert.equal(blank.vx, 0);
  assert.equal(blank.vy, 0);
  const [ax, ay] = sim.adjustedAnchor(mate);
  assert.ok(
    dist(blank.x, blank.y, ax, ay) < 0.01,
    `BLANK fallback (${blank.x},${blank.y}) != anchor (${ax},${ay})`,
  );
});

test("P1-USE (ii): scorePassTargets with all mate tracks BLANK falls back to role priors", () => {
  const { sim, carrier } = useSetup();
  const tick = 0;
  for (const m of sim.players) {
    if (m.side !== carrier.side || m === carrier) continue;
    const idx = sim.players.indexOf(m);
    carrier.perception.mates.set(idx, {
      lastX: m.x,
      lastY: m.y,
      vx: 0,
      vy: 0,
      lastSeenTick: tick - 100000,
      visibility: "MEMORY",
    });
  }
  const before = sim.blankFallbackCount;
  const { target, targetEst } = sim.scorePassTargets(carrier, tick, true);
  assert.ok(target, "a target must still be chosen from role priors");
  // 10 outfield mates, all BLANK → 10 fallbacks counted.
  assert.equal(sim.blankFallbackCount - before, 10);
  assert.equal(sim.perceivedScoreCount, 1);
  assert.ok(targetEst, "targetEst must be set for the chosen target");
  const [ax, ay] = sim.adjustedAnchor(target);
  assert.ok(
    dist(targetEst.x, targetEst.y, ax, ay) < 0.01,
    `targetEst (${targetEst.x},${targetEst.y}) != anchor (${ax},${ay})`,
  );
});

test("P1-USE (iii): 180 s match wires the §6 counters end to end", () => {
  const sim: any = new Sim(fixture.home, fixture.away, config(42));
  sim.run();
  assert.ok(sim.perceivedScoreCount > 0, "scoring must run through perception");
  assert.ok(sim.falseAwarePassDen > 0, "passes must be kicked");
  assert.equal(
    sim.perceivedErrorAtKickCount,
    sim.falseAwarePassDen,
    "every kicked pass carries a targetEst",
  );
  assert.ok(sim.falseAwarePassNum <= sim.falseAwarePassDen);
  assert.ok(sim.falseAwareIntentDen > 0, "intents must be issued");
  assert.ok(sim.falseAwareIntentNum <= sim.falseAwareIntentDen);
  assert.ok(sim.scanCountTotal > 0, "scans must run");
  assert.ok(sim.perceivedErrorAtKick >= 0, "mean |est − true| is non-negative");
});
