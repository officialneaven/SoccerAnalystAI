// P1-SUB — unit tests for engine/src/perception.ts (pure, no Sim).
// DESIGN-P1 §9: decay, estimated position, BLANK threshold, FOV
// cone, scan intervals + deterministic stagger, BLANK fallback.
import test from "node:test";
import assert from "node:assert/strict";
import {
  angleDiffDeg,
  applyBlankPenalty,
  BLANK_CONFIDENCE,
  classifyVisibility,
  confidenceAt,
  estimatedPosition,
  facingAngleRad,
  halfLifeSeconds,
  isBlank,
  newPlayerPerception,
  scanIntervalSeconds,
  scanPeriodTicks,
  scanStaggerTicks,
  type PerceivedTrack,
} from "../src/perception.ts";

const TICK = 30; // ticks per second

function track(over: Partial<PerceivedTrack> = {}): PerceivedTrack {
  return {
    lastX: 50,
    lastY: 34,
    vx: 0,
    vy: 0,
    lastSeenTick: 0,
    visibility: "DIRECT",
    ...over,
  };
}

// Time (seconds) at which C drops below the BLANK threshold, from
// C0 at t=0: t = halfLife * log2(C0 / 0.15).
function blankTimeS(halfLifeS: number, c0: number): number {
  return halfLifeS * (Math.log2(c0 / BLANK_CONFIDENCE));
}

test("perception: confidence decays C(t) = C0 * 2^(-t/halfLife)", () => {
  const d = track({ visibility: "DIRECT" });
  const p = track({ visibility: "PERIPHERAL" });
  // At t = 0: C = C0.
  assert.equal(confidenceAt(d, 0, 0.7), 1.0);
  assert.equal(confidenceAt(p, 0, 0.7), 0.5);
  // At t = halfLife: C = C0 / 2.
  assert.ok(Math.abs(confidenceAt(d, 21, 0.7) - 0.5) < 1e-9, `DIRECT at 1 half-life: ${confidenceAt(d, 21, 0.7)}`);
  assert.ok(Math.abs(confidenceAt(p, 21, 0.7) - 0.25) < 1e-9, `PERIPHERAL at 1 half-life: ${confidenceAt(p, 21, 0.7)}`);
  // At t = 2 half-lives: C = C0 / 4.
  assert.ok(Math.abs(confidenceAt(d, 42, 0.7) - 0.25) < 1e-9);
  // MEMORY (never seen): confidence 0 always.
  const m = track({ visibility: "MEMORY" });
  assert.equal(confidenceAt(m, 0, 0.7), 0);
  assert.equal(confidenceAt(m, 900, 0.7), 0);
});

test("perception: half-life table (round-02 §2.4)", () => {
  assert.equal(halfLifeSeconds("ball", true, true), 0.4); // flying
  assert.equal(halfLifeSeconds("ball", true, false), 0.7); // on the ground
  assert.equal(halfLifeSeconds("ball", false, false), 0.7);
  assert.equal(halfLifeSeconds("opp", true, false), 1.2);
  assert.equal(halfLifeSeconds("mate", true, false), 2.0);
  assert.equal(halfLifeSeconds("opp", false, false), 2.0);
  assert.equal(halfLifeSeconds("mate", false, false), 3.0);
  assert.equal(halfLifeSeconds("oppGk", true, false), 1.5);
  assert.equal(halfLifeSeconds("oppGk", false, false), 1.5);
});

test("perception: estimatedPosition advances by DECAYED velocity + clamps to pitch (FIX-STEP7 F3)", () => {
  // F3 replaced the R1 linear extrapolation `last + v*dt` (a stale
  // fast track ran the estimate off the pitch: last (95,34), vx=8,
  // stale 5 s → (135,34), 17 out-of-pitch leads). The estimate now
  // integrates an exponentially decaying velocity — v(t) =
  // v0·2^(−dt/H), effDt = (H/ln2)·(1 − 2^(−dt/H)) — with H the
  // track's own confidence half-life, and clamps into [0,110]x[0,68].
  const t = track({ lastX: 50, lastY: 34, vx: 4, vy: -2, lastSeenTick: 0 });
  const e0 = estimatedPosition(t, 0, 3);
  assert.deepEqual(e0, { x: 50, y: 34, vx: 4, vy: -2 });
  // @1 s, H=3: decay 0.7937, effDt 0.8929 s (not 1 s) → (53.57, 32.21).
  const e1 = estimatedPosition(t, 30, 3);
  assert.ok(Math.abs(e1.x - 53.5716) < 1e-3 && Math.abs(e1.y - 32.2142) < 1e-3, `est @1s: ${JSON.stringify(e1)}`);
  assert.ok(Math.abs(e1.vx - 3.1748) < 1e-3 && Math.abs(e1.vy + 1.5874) < 1e-3, `vel @1s: ${JSON.stringify(e1)}`);
  // @0.5 s, H=3: effDt 0.4722 s → (51.89, 33.06).
  const eHalf = estimatedPosition(t, 15, 3);
  assert.ok(Math.abs(eHalf.x - 51.8888) < 1e-3 && Math.abs(eHalf.y - 33.0556) < 1e-3);
  // Clamp: a fast track heading out is stopped at the touchline.
  const edge = track({ lastX: 108, lastY: 34, vx: 8, vy: 0, lastSeenTick: 0 });
  const eEdge = estimatedPosition(edge, 30, 3);
  assert.equal(eEdge.x, 110);
  assert.ok(Math.abs(eEdge.vx - 6.3496) < 1e-3);
  // The F3 targeted case: stale 5 s, vx=8, last (95,34) → linear
  // (135,34); decayed + clamped → x=110, vx≈2.52.
  const stale = track({ lastX: 95, lastY: 34, vx: 8, vy: 0, lastSeenTick: 0 });
  const eStale = estimatedPosition(stale, 150, 3);
  assert.equal(eStale.x, 110);
  assert.ok(Math.abs(eStale.vx - 2.5198) < 1e-3, `stale vel: ${JSON.stringify(eStale)}`);
});

test("perception: BLANK at C < 0.15 (incl. the noted far-mate drift)", () => {
  // Ball flying: blank at 0.4 * log2(1/0.15) = 1.09 s (round-02: 1.2 s).
  assert.ok(Math.abs(blankTimeS(0.4, 1.0) - 1.09) < 0.01, `flying ball blank: ${blankTimeS(0.4, 1.0).toFixed(2)} s`);
  // Ball on the ground: 1.92 s (round-02: 2.0 s).
  assert.ok(Math.abs(blankTimeS(0.7, 1.0) - 1.92) < 0.01);
  // Near opp: 3.28 s (round-02: 3.5 s).
  assert.ok(Math.abs(blankTimeS(1.2, 1.0) - 3.28) < 0.01);
  // Far mate: 8.21 s — RECORDED deviation from round-02's 7.0 s
  // (~17%): the design keeps the threshold rule instead of the
  // round-02 BLANK-times table, and the deviation is noted, not hidden.
  assert.ok(Math.abs(blankTimeS(3.0, 1.0) - 8.21) < 0.01, `far mate blank: ${blankTimeS(3.0, 1.0).toFixed(2)} s`);
  // isBlank agrees with the threshold at the boundary.
  const d = track({ visibility: "DIRECT", lastSeenTick: 0 });
  const blankTick = Math.ceil(blankTimeS(0.7, 1.0) * TICK);
  assert.equal(isBlank(d, blankTick - 1, 0.7), false);
  assert.equal(isBlank(d, blankTick + 1, 0.7), true);
  // PERIPHERAL starts at C0 = 0.5, so it blanks sooner.
  const p = track({ visibility: "PERIPHERAL", lastSeenTick: 0 });
  assert.ok(blankTimeS(0.7, 0.5) < blankTimeS(0.7, 1.0));
  assert.equal(isBlank(p, Math.ceil(blankTimeS(0.7, 0.5) * TICK) + 1, 0.7), true);
});

test("perception: FOV cone — DIRECT ±60°/40 m, PERIPHERAL ±100°/15 m", () => {
  // Inside the functional cone, in range: DIRECT.
  assert.equal(classifyVisibility(0, 10), "DIRECT");
  assert.equal(classifyVisibility(59, 40), "DIRECT");
  // In cone but beyond 40 m: only PERIPHERAL (presence + rough position).
  assert.equal(classifyVisibility(30, 41), "PERIPHERAL");
  assert.equal(classifyVisibility(0, 100), "PERIPHERAL");
  // Outside ±60° but inside ±100°: PERIPHERAL.
  assert.equal(classifyVisibility(61, 10), "PERIPHERAL");
  assert.equal(classifyVisibility(99, 30), "PERIPHERAL");
  // Within 15 m any direction: PERIPHERAL (behind the player).
  assert.equal(classifyVisibility(170, 14), "PERIPHERAL");
  assert.equal(classifyVisibility(180, 15), "PERIPHERAL");
  // Outside both: MEMORY (no update).
  assert.equal(classifyVisibility(101, 16), "MEMORY");
  assert.equal(classifyVisibility(180, 16), "MEMORY");
  // Angle difference wraps.
  assert.equal(angleDiffDeg(350, 10), 20);
  assert.equal(angleDiffDeg(10, 350), 20);
  assert.equal(angleDiffDeg(0, 180), 180);
  assert.equal(angleDiffDeg(90, 270), 180);
});

test("perception: facing = heading when moving, else direction to the ball", () => {
  // Moving with a heading: facing is the heading.
  assert.equal(facingAngleRad(50, 34, 0.5, true, 80, 34), 0.5);
  // Not moved recently: facing is toward the ball.
  const toBall = facingAngleRad(50, 34, 0.5, false, 80, 34);
  assert.ok(Math.abs(toBall - 0) < 1e-9, `facing to ball: ${toBall}`);
  // Null heading (before the first tick after a reset): toward the ball.
  const nullHeading = facingAngleRad(50, 34, null, true, 50, 60);
  assert.ok(Math.abs(nullHeading - Math.PI / 2) < 1e-9);
});

test("perception: scan interval by position + deterministic stagger", () => {
  assert.equal(scanIntervalSeconds("DM"), 1.7);
  assert.equal(scanIntervalSeconds("MC"), 1.7);
  assert.equal(scanIntervalSeconds("AMC"), 1.7);
  assert.equal(scanIntervalSeconds("DC"), 2.0);
  assert.equal(scanIntervalSeconds("DL"), 2.25);
  assert.equal(scanIntervalSeconds("DR"), 2.25);
  assert.equal(scanIntervalSeconds("WBL"), 2.25);
  assert.equal(scanIntervalSeconds("WBR"), 2.25);
  assert.equal(scanIntervalSeconds("ML"), 2.6);
  assert.equal(scanIntervalSeconds("MR"), 2.6);
  assert.equal(scanIntervalSeconds("AML"), 2.6);
  assert.equal(scanIntervalSeconds("AMR"), 2.6);
  assert.equal(scanIntervalSeconds("STC"), 2.85);
  assert.equal(scanIntervalSeconds("GK"), 1.75);
  assert.equal(scanIntervalSeconds("GK", true), 1.0);
  assert.equal(scanIntervalSeconds("GK", false), 2.5);
  // Stagger: (playerIndex % 5) * 3 ticks, deterministic.
  assert.equal(scanStaggerTicks(0), 0);
  assert.equal(scanStaggerTicks(1), 3);
  assert.equal(scanStaggerTicks(4), 12);
  assert.equal(scanStaggerTicks(5), 0);
  assert.equal(scanStaggerTicks(21), 3);
  // Same index -> same period (same schedule every match).
  assert.equal(scanPeriodTicks("MC", 7), scanPeriodTicks("MC", 7));
  assert.equal(
    scanPeriodTicks("MC", 7),
    Math.round(1.7 * 30) + 6,
  );
  // Different indices stagger apart.
  assert.notEqual(scanPeriodTicks("MC", 7), scanPeriodTicks("MC", 8));
});

test("perception: BLANK fallback — role prior + score penalty -0.15", () => {
  // The penalty is a fixed -0.15 on the pass score when the receiver
  // track is BLANK (passer is less confident when they cannot
  // locate the receiver). The role prior itself is the receiver's
  // expected anchor position — checked in the sim hook (P1-USE),
  // not here: this module only owns the penalty constant.
  assert.equal(applyBlankPenalty(0.5), 0.35);
  assert.equal(applyBlankPenalty(0.0), -0.15);
  assert.equal(applyBlankPenalty(-0.1), -0.25);
});

test("perception: fresh state starts MEMORY with spread first scans", () => {
  const p0 = newPlayerPerception(0, 50, 34);
  assert.equal(p0.ball.visibility, "MEMORY");
  assert.equal(p0.ball.lastSeenTick, -100000);
  assert.equal(p0.nextScanTick, 0);
  assert.equal(p0.scanCount, 0);
  assert.equal(p0.mates.size, 0);
  assert.equal(p0.opps.size, 0);
  const p7 = newPlayerPerception(7, 50, 34);
  assert.equal(p7.nextScanTick, 6); // (7 % 5) * 3
  const p21 = newPlayerPerception(21, 50, 34);
  assert.equal(p21.nextScanTick, 3); // (21 % 5) * 3
});
