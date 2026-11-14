// Slice 2 restart tests: goal kicks and throw-ins as real actions
// (not possession flips), plus the throw-in delivery laws (no direct
// shot, no dribble, no offside on the delivery). Structural
// properties of the event stream — no rate assertions, so no flaky
// thresholds. Scans seeds/windows rather than pinning one seed, per
// the fragility lesson (a rare event must not be pinned to a short
// window).
import test from "node:test";
import assert from "node:assert/strict";
import { Sim } from "../src/sim.ts";
import { loadFixture } from "../src/fixtures.ts";
import type { MatchConfig, MatchEvent } from "../src/types.ts";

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

const GK_NAMES = new Set(
  [...fixture.home.players, ...fixture.away.players]
    .filter((p) => p.position === "GK")
    .map((p) => p.name),
);

function nextBy(events: MatchEvent[], fromTick: number, player: string | null, types: string[], withinTicks: number) {
  return events.find(
    (e) =>
      e.tick > fromTick &&
      e.tick <= fromTick + withinTicks &&
      e.player === player &&
      types.includes(e.type),
  );
}

test("goal kicks lead to a GK distribution (or an 8s corner), never a stall", () => {
  // Goal kicks got rarer after AMEND-D §2 (shots 34.7 → 22.0/match, so
  // fewer shots go behind for a goal kick): measured 2026-11-07 on
  // 4 seeds x 1800s — L5b+§1: 8/15/10/8 = 41; L5b+§1+§2: 0/10/6/10 = 26.
  // Pinning one seed + one window (seed 42, 0 goal kicks in 1800s)
  // is the same fragile class as the foul test before it, so scan
  // 4 seeds like the throw-in test below and assert a total floor
  // instead of per-seed > 0.
  // RECAL 2026-11-12 (quyết (a) của Danny, 21:12): sàn cũ >12 hiệu
  // chuẩn từ đo 26 trên engine L5b+§1+§2 (pre-P1, true positions —
  // không có perception, không có defect F3, theo QC correction C-01);
  // cây step-7 (có defect) đo 27 trên cùng cửa sổ. Engine đã fix đo
  // 7 trên cửa sổ test (cây pre-orbit cf8a346), mean 7,1/trận trên
  // 10 seed × 5400 s, ~9,5 quy từ rate 5400 s — nhưng cây post-orbit
  // (HEAD 7945e00) đo 5: fix orbit làm mất 2 goal-kick (7 → 5).
  // Sàn >5 (chốt 21:12) FAIL trên cây post-orbit vì assert nghiêm
  // ngặt `> 5` (got 5). Sàn mới >4 (ba chốt 13/11 08:44): đo được 5,
  // còn 1 kick headroom, vẫn bắt được sụt thảm về ~0–2.
  // The mechanism check per goal kick is UNCHANGED: the taking GK
  // must distribute (pass/pass_failed) within 600 ticks or an 8s
  // corner must fire.
  let total = 0;
  const checked: { events: MatchEvent[]; g: MatchEvent }[] = [];
  for (const seed of [42, 1, 2, 3]) {
    const r = run(seed, 1800);
    const gks = r.events.filter((e) => e.type === "goal_kick");
    total += gks.length;
    for (const g of gks) checked.push({ events: r.events, g });
  }
  assert.ok(total > 4, `expected > 4 goal kicks across 4x1800s, got ${total}`);
  for (const { events, g } of checked) {
    // Boundary guard (L5, 2026-11-06): the distribution check needs
    // a full 600-tick observation window. A goal kick inside the
    // last 600 ticks of the match has a truncated window — the
    // GK's distribution may fall past the match end, which says
    // nothing about the distribution mechanism. (Verified artifact:
    // seed 42, goal kick at tick 53913 by Senne Lammens was
    // followed by a pass_failed at tick 54110, +197 ticks, in a
    // 2000 s scratch run — the 1800 s test only observes 87 ticks
    // after it. Same truncated-window class as the L4 throw-in
    // guard below.)
    if (g.tick > 1800 * 30 - 600) continue;
    // The goal_kick event's player is the taking GK (slice 2).
    assert.ok(g.player && GK_NAMES.has(g.player), `goal_kick player should be a GK, got ${g.player}`);
    const dist = nextBy(events, g.tick, g.player, ["pass", "pass_failed"], 600);
    const eight = events.find(
      (e) => e.type === "gk_8s_corner" && e.tick > g.tick && e.tick <= g.tick + 600,
    );
    assert.ok(
      dist || eight,
      `goal_kick at tick ${g.tick} by ${g.player} led to neither a GK pass nor an 8s corner within 600 ticks`,
    );
  }
});

test("throw-ins occur (the unclamped lead makes the dead path live)", () => {
  // Throw-ins are rarer than goal kicks; scan 30-min windows over
  // 4 seeds instead of pinning one match.
  let found = 0;
  for (const seed of [42, 1, 2, 3]) {
    const r = run(seed, 1800);
    found += r.events.filter((e) => e.type === "throw_in").length;
  }
  assert.ok(found > 0, "expected at least one throw_in across 4x30min windows");
});

test("offside becomes an indirect free kick (not a possession flip)", () => {
  // Every offside in 90-min matches is followed, at the same
  // tick, by a free_kick event whose detail starts "indirect",
  // to the defending side (Law 11/13, slice 2 item 6a).
  let checked = 0;
  for (const seed of [42, 1, 2, 3]) {
    const r = run(seed, 5400);
    for (const o of r.events.filter((e) => e.type === "offside")) {
      const defSide = o.team === "home" ? "away" : "home";
      const fk = r.events.find(
        (e) =>
          e.type === "free_kick" &&
          e.tick === o.tick &&
          e.team === defSide &&
          (e.detail ?? "").startsWith("indirect"),
      );
      assert.ok(fk, `offside at tick ${o.tick} has no indirect free_kick at the same tick`);
      checked += 1;
    }
  }
  assert.ok(checked > 0, "expected at least one offside to check");
});

test("injury stops play for a dropped ball (unless a restart is already in progress)", () => {
  // Conditional: injuries are rare (energy < 25, ~0.2-0.3/match),
  // so this passes vacuously when no injury occurs in the scan —
  // documented gap (the dropped-ball path is then covered by the
  // 5-seed restarts measurement, not by this test). When an
  // injury does occur outside a restart window, a dropped_ball
  // must fire at the same tick (Law 8).
  //
  // FIX-STEP7 F4 (QC-R-04): the old check used a 300-tick
  // event window as a PROXY for the engine's restart state — and
  // the proxy broke: seed 42, injury tick 135000, throw_in at
  // 134693 (307 ticks before, 7 outside the window), but
  // restartRestriction=throw_in was still ACTIVE at end of tick
  // 134999, so the handler correctly skipped per Law 8. The test
  // now mirrors the engine's own condition (sim.ts:2768 — skip
  // when restartPending || restartRestriction): a restart is OPEN
  // at the injury tick if a restart event precedes it with NO
  // delivery (pass/pass_failed/shot) strictly before the injury
  // tick. A delivery AT the injury tick does NOT close the
  // restart for that injury — the restriction clears at the END
  // of the tick, after the injury is processed. (Test uses
  // events, engine uses state — the delivery event is the
  // observable mark of the restriction clearing.)
  let injuries = 0;
  let checked = 0;
  for (const seed of [42, 1, 2, 3, 7, 5, 6, 8]) {
    const r = run(seed, 5400);
    for (const inj of r.events.filter((e) => e.type === "injury")) {
      injuries += 1;
      const restartOpen = r.events.some(
        (e) =>
          ["goal_kick", "throw_in", "corner", "free_kick", "penalty"].includes(e.type) &&
          e.tick < inj.tick &&
          !r.events.some(
            (d) =>
              ["pass", "pass_failed", "shot"].includes(d.type) &&
              d.tick > e.tick &&
              d.tick < inj.tick,
          ),
      );
      if (restartOpen) continue;
      const db = r.events.find((e) => e.type === "dropped_ball" && e.tick === inj.tick);
      assert.ok(db, `injury at tick ${inj.tick} has no dropped_ball at the same tick`);
      checked += 1;
    }
  }
  // No assert on injuries > 0: see the comment above.
  void injuries;
  void checked;
});

test("throw-in delivery is a pass (never a shot or a dribble) and never offside", () => {
  // For each throw-in in 30-min windows, the taker's next action
  // must be the delivery pass — Laws 15/13 (no direct shot, no
  // dribble before a pass) and the Law 11 throw-in exemption.
  let checked = 0;
  for (const seed of [42, 1, 2, 3]) {
    const r = run(seed, 1800);
    for (const t of r.events.filter((e) => e.type === "throw_in")) {
      // Boundary guard (L4, 2026-11-04): the delivery check needs
      // a full 600-tick observation window. A throw-in inside the
      // last 600 ticks of the match has a truncated window — the
      // taker's next action may fall past the match end, which
      // says nothing about the delivery mechanism. (Exposed by
      // L4 trajectory divergence: seed 1, tick 53985, 15 ticks
      // before the 54000-tick end; the only such case in 4 seeds.)
      if (t.tick > 1800 * 30 - 600) continue;
      const taker = t.player;
      assert.ok(taker, "throw_in event should name the taker");
      const next = r.events.find(
        (e) =>
          e.tick > t.tick &&
          e.tick <= t.tick + 600 &&
          e.player === taker &&
          ["pass", "pass_failed", "shot", "carry"].includes(e.type),
      );
      assert.ok(next, `throw_in at tick ${t.tick} by ${taker} led to no action within 600 ticks`);
      assert.ok(
        next.type === "pass" || next.type === "pass_failed",
        `throw-in taker ${taker} first action was ${next.type}, expected a pass delivery`,
      );
      const offside = r.events.find(
        (e) => e.type === "offside" && e.tick === next.tick && e.player === taker,
      );
      assert.ok(!offside, `throw-in delivery by ${taker} was whistled offside (exemption broken)`);
      checked += 1;
    }
  }
  assert.ok(checked > 0, "expected at least one throw_in to check");
});
