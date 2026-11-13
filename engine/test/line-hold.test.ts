// Line-hold v1 (DESIGN-LINE-HOLD-4231.md §6.4 items 1–2 + §6.1 contract).
// Graph in code == §1.2 (21 permanent + 2 phase + 2 mirror); every line
// in >=1 GEOMETRIC triangle at rest anchors, 0 exceptions except the
// documented LDM—RDM defect (managed, never reported as "0 defect");
// lineState() evaluates NGẮT-đứt live from perceived triangle areas.
import test from "node:test";
import assert from "node:assert/strict";
import { Sim } from "../src/sim.ts";
import { loadFixture } from "../src/fixtures.ts";
import { exportTimeline } from "../src/timeline-export.ts";
import type { MatchConfig } from "../src/types.ts";
import {
  LINE_GRAPH_4231,
  LINE_BY_KEY,
  REST_DEFENCE_BOX,
  REST_LENGTH,
  REST_POS,
  SLOT_ANCHOR,
  appendRunEntry,
  ballArrivalPoint,
  bearingBetween,
  bearingDiff,
  closeRunEntry,
  createLinePrediction,
  d9LiteralFromSamples,
  defPhaseClock,
  isSetPieceFrozen,
  lineKeyBetween,
  linePull,
  lineState,
  mirrorToHome,
  phaseClock,
  phaseDeformationOffset,
  resolveBallPredictionOnPossessionLoss,
  resolvePhasePrediction,
  resolveRunPrediction,
  slotForPlayer,
  triangleArea,
  LineTraceRecorder,
} from "../src/line-hold.ts";

const fixture = loadFixture(
  new URL("../fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);

function config(seed: number, seconds = 180, extra: Partial<MatchConfig> = {}): MatchConfig {
  return {
    seed,
    matchDurationSeconds: seconds,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
    ...extra,
  };
}

// ---------------------------------------------------------------- §6.4 item 1: graph listing
test("line-hold graph: 21 permanent + 2 phase + 2 mirror = 25 lines, exactly §1.2", () => {
  const perm = LINE_GRAPH_4231.filter((l) => l.kind === "permanent");
  const phase = LINE_GRAPH_4231.filter((l) => l.kind === "phase");
  const mirror = LINE_GRAPH_4231.filter((l) => l.kind === "mirror");
  assert.equal(LINE_GRAPH_4231.length, 25);
  assert.equal(perm.length, 21);
  assert.equal(phase.length, 2);
  assert.equal(mirror.length, 2);
  assert.deepEqual(
    perm.map((l) => l.key),
    ["GK—LCB", "GK—RCB", "LB—LCB", "LCB—RCB", "RCB—RB", "LB—LDM", "LCB—LDM",
     "RCB—RDM", "RB—RDM", "LDM—RDM", "LDM—CAM", "RDM—CAM", "LB—LW", "RB—RW",
     "LDM—LW", "RDM—RW", "CAM—LW", "CAM—ST", "CAM—RW", "LW—ST", "ST—RW"],
  );
  assert.deepEqual(phase.map((l) => l.key), ["GK—LDM", "LDM—RCB"]);
  assert.deepEqual(mirror.map((l) => l.key), ["GK—RDM", "RDM—LCB"]);
  // No duplicate keys; every key resolves in LINE_BY_KEY.
  assert.equal(new Set(LINE_GRAPH_4231.map((l) => l.key)).size, 25);
  for (const l of LINE_GRAPH_4231) assert.equal(LINE_BY_KEY.get(l.key), l);
  // Degrees (§1.2, over the 21 PERMANENT lines): CAM 5, LDM 5, RDM 5, GK 2.
  // (Over all 25 lines LDM/RDM are 7 and GK is 4 — the phase/mirror
  // lines add GK—LDM/LDM—RCB and GK—RDM/RDM—LCB.)
  const degree = (slot: string) =>
    perm.filter((l) => l.a === slot || l.b === slot).length;
  assert.equal(degree("CAM"), 5);
  assert.equal(degree("LDM"), 5);
  assert.equal(degree("RDM"), 5);
  assert.equal(degree("GK"), 2);
  // Every triangle edge is itself a graph line (neighbour-common law).
  for (const l of LINE_GRAPH_4231) {
    for (const c of l.triangles) {
      assert.notEqual(lineKeyBetween(l.a, c), null, `${l.key} triangle ${c}: edge ${l.a}—${c} missing`);
      assert.notEqual(lineKeyBetween(l.b, c), null, `${l.key} triangle ${c}: edge ${l.b}—${c} missing`);
    }
  }
});

// ---------------------------------------------------------------- §6.4 item 2: static geometric triangles
test("line-hold triangles: every line in >=1 geometric triangle at rest anchors, except the documented LDM—RDM defect", () => {
  const areaOf = (a: string, b: string, c: string): number =>
    triangleArea(
      { x: SLOT_ANCHOR[a as keyof typeof SLOT_ANCHOR][0], y: SLOT_ANCHOR[a as keyof typeof SLOT_ANCHOR][1] },
      { x: SLOT_ANCHOR[b as keyof typeof SLOT_ANCHOR][0], y: SLOT_ANCHOR[b as keyof typeof SLOT_ANCHOR][1] },
      { x: SLOT_ANCHOR[c as keyof typeof SLOT_ANCHOR][0], y: SLOT_ANCHOR[c as keyof typeof SLOT_ANCHOR][1] },
    );
  // The 10 unique triangles of §1.3, with the machine-verified areas.
  const expected: Array<[string, string, string, number]> = [
    ["GK", "LCB", "RCB", 152],
    ["LB", "LCB", "LDM", 116],
    ["RCB", "RDM", "RB", 228],
    ["CAM", "LW", "ST", 165],
    ["LDM", "RDM", "CAM", 0], // THE defect — degenerate at rest
    ["LDM", "LW", "LB", 467],
    ["RDM", "RW", "RB", 453],
    ["RDM", "CAM", "RW", 143],
    ["CAM", "ST", "RW", 165],
    ["LDM", "CAM", "LW", 297],
  ];
  for (const [a, b, c, area] of expected) {
    assert.equal(areaOf(a, b, c), area, `triangle ${a}—${b}—${c}`);
  }
  const defects: string[] = [];
  for (const l of LINE_GRAPH_4231) {
    const open = l.triangles.filter((c) => areaOf(l.a, l.b, c) > 0);
    if (open.length === 0) defects.push(l.key);
  }
  // Exactly ONE defect, and it is the documented one — never "0 defect".
  assert.deepEqual(defects, ["LDM—RDM"]);
});

// ---------------------------------------------------------------- §6.4 item 2 (dynamic, N-01)
test("lineState(): a line at rest length whose only triangle is degenerate live is NGẮT-đứt, never GIỮ", () => {
  // LDM—RDM at rest length (14 m), only triangle LDM—RDM—CAM degenerate
  // at the live perceived positions (area 0), other edge active.
  const broken = lineState("LDM—RDM", 14, 14, "organised_defence", 0, [0], [true]);
  assert.equal(broken, "NGẮT-đứt");
  // Same line, same length, triangle open (area 50) → GIỮ.
  assert.equal(lineState("LDM—RDM", 14, 14, "organised_defence", 0, [50], [true]), "GIỮ");
  // Length rules still hold when a triangle is open.
  assert.equal(lineState("LDM—RDM", 16, 14, "organised_defence", 0, [50], [true]), "CĂNG");
  assert.equal(lineState("LDM—RDM", 12, 14, "organised_defence", 0, [50], [true]), "CHÙNG");
  // Geometric override beats length: longer than phase start (would be
  // CĂNG) but no active triangle → NGẮT-đứt (priority §4.3).
  assert.equal(lineState("LDM—RDM", 16, 14, "organised_defence", 0, [0], [true]), "NGẮT-đứt");
  // A triangle is inactive when its other edge is at N (previous cycle).
  assert.equal(lineState("LDM—RDM", 14, 14, "organised_defence", 0, [50], [false]), "NGẮT-đứt");
});

test("lineState(): phase / mirror / N-rest cells follow the §3.8 matrix", () => {
  // Phase lines activate only in build_up; exempt from the geometric law
  // (R3-05) — degenerate triangles do NOT turn KÍCH HOẠT into NGẮT-đứt.
  assert.equal(lineState("GK—LDM", 20, 20, "build_up", 0, [0], [true]), "KÍCH HOẠT");
  assert.equal(lineState("LDM—RCB", 20, 20, "build_up", 0, [0, 0], [true, true]), "KÍCH HOẠT");
  assert.equal(lineState("GK—LDM", 20, 20, "progression", 0, [0], [true]), "NGẮT-phase");
  assert.equal(lineState("LDM—RCB", 20, 20, "organised_defence", 0, [0, 0], [true, true]), "NGẮT-phase");
  // Mirror lines are always NGẮT-phase in v1 (Q-01 undecided).
  assert.equal(lineState("GK—RDM", 20, 20, "build_up", 0, [0], [true]), "NGẮT-phase");
  assert.equal(lineState("RDM—LCB", 20, 20, "build_up", 0, [0, 0], [true, true]), "NGẮT-phase");
  // N-rest: LDM—CAM / RDM—CAM in organised_defence (CAM is 2nd striker).
  assert.equal(lineState("LDM—CAM", 20, 20, "organised_defence", 0, [50, 50], [true, true]), "NGẮT-rest");
  assert.equal(lineState("RDM—CAM", 20, 20, "organised_defence", 0, [50, 50], [true, true]), "NGẮT-rest");
  assert.equal(lineState("LDM—CAM", 20, 20, "progression", 0, [50, 50], [true, true]), "GIỮ");
});

test("triangleArea / clocks: shoelace + 0–300 / 0–240 clamps", () => {
  assert.equal(triangleArea({ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 0, y: 3 }), 6);
  assert.equal(triangleArea({ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 2 }), 0);
  assert.equal(phaseClock(100, 0), 100);
  assert.equal(phaseClock(500, 0), 300);
  assert.equal(phaseClock(50, 100), 0);
  assert.equal(defPhaseClock(500, 0), 240);
  assert.equal(defPhaseClock(100, 0), 100);
});

test("linePull: g_pull = 0 contributes 0; formula pulls toward GIỮ otherwise", () => {
  const căng = { state: "CĂNG" as const, lenNow: 16, lenPhaseStart: 14, blank: false, ux: 1, uy: 0 };
  const chùng = { state: "CHÙNG" as const, lenNow: 12, lenPhaseStart: 14, blank: false, ux: 1, uy: 0 };
  const giữ = { state: "GIỮ" as const, lenNow: 14, lenPhaseStart: 14, blank: false, ux: 1, uy: 0 };
  assert.deepEqual(linePull([căng, chùng], 0), [0, 0]);
  // FIX ROUND 7 (F-01/F-03): the formula is RESTORING per the §6.2 prose
  // (c = +sign(e)·g·|e|·û). CĂNG e=+2 → c = +1 × 1 m TOWARD the other
  // end (+x here since û=+x); CHÙNG e=−2 → c = −1 × 1 m AWAY from the
  // other end. The v1 test asserted the opposite vectors ([-1,0] /
  // [+1,0]) with a comment that contradicted its own vector — the
  // comment was itself the bug signal (audit vong-07 F-03).
  // g=0.5, CĂNG e=+2 → c = +1 × 1 m toward the other end (+x here since û=+x).
  assert.deepEqual(linePull([căng], 0.5), [1, 0]);
  // CHÙNG e=−2 → c = −1 × 1 m away from the other end.
  assert.deepEqual(linePull([chùng], 0.5), [-1, 0]);
  // GIỮ and BLANK lines never pull, even with a gain.
  assert.deepEqual(linePull([giữ], 0.5), [0, 0]);
  assert.deepEqual(linePull([{ ...căng, blank: true }], 0.5), [0, 0]);
});

test("BLANK discipline: REST_LENGTH + REST_POS are all null; offset is [0,0]", () => {
  for (const l of LINE_GRAPH_4231) {
    for (const p of ["build_up", "progression", "organised_attack", "attacking_transition", "defensive_transition", "organised_defence"]) {
      assert.equal(REST_LENGTH[l.key][p as keyof typeof REST_LENGTH[string]], null, `${l.key} ${p}`);
    }
  }
  for (const s of Object.keys(SLOT_ANCHOR) as Array<keyof typeof SLOT_ANCHOR>) {
    for (const p of ["build_up", "progression", "organised_attack", "attacking_transition", "defensive_transition", "organised_defence"]) {
      assert.equal(REST_POS[s][p as keyof typeof REST_POS[typeof s]], null, `${s} ${p}`);
      assert.deepEqual(phaseDeformationOffset(s, p as never), [0, 0]);
    }
  }
});

test("slotForPlayer: 4-2-3-1 mapping incl. DC split by anchor", () => {
  assert.equal(slotForPlayer("GK", [5, 34]), "GK");
  assert.equal(slotForPlayer("DL", [25, 10]), "LB");
  assert.equal(slotForPlayer("DR", [25, 58]), "RB");
  assert.equal(slotForPlayer("DM", [38, 34]), "LDM");
  assert.equal(slotForPlayer("MC", [52, 34]), "RDM");
  assert.equal(slotForPlayer("AML", [65, 12]), "LW");
  assert.equal(slotForPlayer("AMC", [65, 34]), "CAM");
  assert.equal(slotForPlayer("AMR", [65, 56]), "RW");
  assert.equal(slotForPlayer("STC", [80, 34]), "ST");
  assert.equal(slotForPlayer("DC", [24, 26]), "LCB");
  assert.equal(slotForPlayer("DC", [24, 42]), "RCB");
  assert.equal(slotForPlayer("DC", null), null);
  assert.equal(slotForPlayer("WBL", [40, 8]), null);
});

// ---------------------------------------------------------------- predictions (§6.1 matching, pure)
test("prediction matching: bearing convention + phase/ball/run resolution", () => {
  // Bearing: 0° = +x, CCW toward +y, home frame; away mirrored like anchorFor.
  assert.equal(bearingBetween(0, 0, 1, 0), 0);
  assert.equal(bearingBetween(0, 0, 0, 1), 90);
  assert.equal(bearingBetween(0, 0, -1, 0), 180);
  assert.equal(bearingBetween(0, 0, 0, -1), 270);
  assert.deepEqual(mirrorToHome(100, 60, "away"), [10, 8]);
  assert.deepEqual(mirrorToHome(100, 60, "home"), [100, 60]);
  assert.equal(bearingDiff(10, 350), 20);
  assert.equal(bearingDiff(0, 180), 180);
  // kind "phase": first tick phaseAt returns the label resolves it;
  // correct stays null (horizon B-15 BLANK).
  const p1 = createLinePrediction("Bruno", "home", "phase", 100, "phase:organised_defence", null);
  assert.equal(resolvePhasePrediction(p1, 130, "progression"), false);
  assert.equal(resolvePhasePrediction(p1, 140, "organised_defence"), true);
  assert.equal(p1.eventTick, 140);
  assert.equal(p1.leadTicks, 40);
  assert.equal(p1.correct, null);
  // kind "ball": possession loss before the kick → false immediately.
  const p2 = createLinePrediction("Mainoo", "home", "ball", 100, "ball:72.5,12.0", { x: 72.5, y: 12 });
  resolveBallPredictionOnPossessionLoss(p2, 120);
  assert.equal(p2.correct, false);
  assert.equal(p2.eventTick, null);
  assert.equal(p2.leadTicks, null);
  // kind "run": net displacement over the whole run; unfinished at full
  // time → correct null + note; zero net displacement is not an event.
  const p3 = createLinePrediction("Rashford", "home", "run", 100, "run:LW:45.0", null);
  const entry = {
    playerName: "Rashford", playerSide: "home" as const, runKind: "m1" as const,
    startTick: 110, startX: 60, startY: 12, endTick: 130, endX: 70, endY: 22, endReason: "cap" as const,
  };
  assert.equal(resolveRunPrediction(p3, entry), "matched");
  assert.equal(p3.eventTick, 110);
  assert.equal(p3.leadTicks, 10);
  assert.equal(p3.correct, null); // bearing tolerance B-16 BLANK
  // Already-resolved: a second call is an explicit no-op, NOT a fresh
  // match (fix round 7, F-07 — the old "matched" return was misleading).
  assert.equal(resolveRunPrediction(p3, entry), "already-resolved");
  const p4 = createLinePrediction("Rashford", "home", "run", 100, "run:LW:45.0", null);
  const openEntry = { ...entry, endTick: null, endX: null, endY: null, endReason: null };
  assert.equal(resolveRunPrediction(p4, openEntry), "unfinished");
  assert.equal(p4.correct, null);
  assert.equal(p4.note, "run chưa kết thúc");
  const p5 = createLinePrediction("Rashford", "home", "run", 100, "run:LW:45.0", null);
  const zeroEntry = { ...entry, endX: 60, endY: 12 };
  assert.equal(resolveRunPrediction(p5, zeroEntry), "no-direction");
  // Ball-arrival point (R5-01): GK catch is (a) at the GK position;
  // receiver is (a); nobody is (b) at the flight-end point.
  assert.deepEqual(
    ballArrivalPoint({ receiver: null, gkCatch: { x: 5, y: 30 }, ballAtFlightEnd: { x: 8, y: 30 } }),
    { x: 5, y: 30, rule: "a" },
  );
  assert.deepEqual(
    ballArrivalPoint({ receiver: { x: 70, y: 20 }, gkCatch: null, ballAtFlightEnd: { x: 71, y: 21 } }),
    { x: 70, y: 20, rule: "a" },
  );
  assert.deepEqual(
    ballArrivalPoint({ receiver: null, gkCatch: null, ballAtFlightEnd: { x: 110, y: 30 } }),
    { x: 110, y: 30, rule: "b" },
  );
});

test("runLog helpers: append, close, double-close is a no-op", () => {
  const log: never[] = [];
  const e = appendRunEntry(log as never[], "Test", "home", "m1", 10, 50, 34);
  assert.equal(e.endTick, null);
  assert.equal(closeRunEntry(log as never[], "Test", "home", 40, 60, 34, "cap"), true);
  assert.equal(e.endTick, 40);
  assert.equal(e.endReason, "cap");
  assert.equal(closeRunEntry(log as never[], "Test", "home", 50, 61, 34, "cap"), false);
  assert.equal(closeRunEntry(log as never[], "Other", "home", 50, 61, 34, "cap"), false);
  assert.equal(closeRunEntry(log as never[], "Test", "away", 50, 61, 34, "cap"), false);
});

// ---------------------------------------------------------------- Sim integration
test("lineHoldTick runs every 6 ticks: run() exports lineHold + runLog; exporter unchanged", () => {
  const sim: any = new Sim(fixture.home, fixture.away, config(42, 60));
  const r = sim.run();
  // New fields exist; old fields untouched in shape.
  assert.ok(Array.isArray(r.lineHold.transitions));
  assert.ok(Array.isArray(r.lineHold.samples));
  assert.ok(Array.isArray(r.lineHold.summaries));
  assert.ok(Array.isArray(r.lineHold.phaseWarnings));
  assert.ok(Array.isArray(r.lineHold.predictions));
  assert.equal(r.lineHold.predictions.length, 0); // v1: no generation rule
  assert.ok(Array.isArray(r.runLog));
  assert.ok(r.events.length > 0 && r.snapshots.length > 0);
  assert.ok(r.playerMetrics.length === 22 && r.tactical.length === 2);
  // Exported fields must serialise: runLog/predictions hold PLAIN
  // identities (name+side), never a live Player object (circular via
  // runCarrier — JSON.stringify used to throw). Regression for the
  // circular-entry bug found by the trace-size probe (LAP-10X vòng 6).
  assert.doesNotThrow(() => JSON.stringify(r.lineHold));
  assert.doesNotThrow(() => JSON.stringify(r.runLog));
  for (const e of r.runLog) assert.equal(typeof e.player, "undefined");
  // Samples carry the triAreas the state was computed from.
  for (const s of r.lineHold.samples) {
    const def = LINE_BY_KEY.get(s.line)!;
    assert.equal(s.triAreas.length, def.triangles.length, s.line);
    assert.ok(s.lenNow >= 0 && s.lenPhaseStart > 0);
  }
  // Transitions only between known states, on known lines.
  const states = new Set(["GIỮ", "CĂNG", "CHÙNG", "KÍCH HOẠT", "NGẮT-đứt", "NGẮT-phase", "NGẮT-rest"]);
  for (const t of r.lineHold.transitions) {
    assert.ok(LINE_BY_KEY.has(t.line));
    assert.ok(states.has(t.from) && states.has(t.to));
    assert.notEqual(t.from, t.to);
  }
  // timeline-export.ts runs unchanged on the new result shape.
  const tl = exportTimeline(r, { startSec: 0, endSec: 60, fps: 1 });
  assert.ok(tl.frames.length > 0);
});

test("runLog invariant: every entry closed or 'open'; max 1 open per player; no overlaps", () => {
  const sim: any = new Sim(fixture.home, fixture.away, config(42, 180));
  const r = sim.run();
  assert.ok(r.runLog.length > 0, "a 180 s match issues runs");
  const byPlayer = new Map<string, typeof r.runLog>();
  for (const e of r.runLog) {
    assert.ok(["m1", "m2"].includes(e.runKind));
    assert.ok(e.endReason !== null, "run() closes open entries as 'open'");
    if (e.endTick !== null) {
      assert.ok(e.endTick >= e.startTick);
      assert.ok(e.endX !== null && e.endY !== null);
    }
    const k = `${e.playerSide}:${e.playerName}`;
    if (!byPlayer.has(k)) byPlayer.set(k, []);
    byPlayer.get(k)!.push(e);
  }
  // No overlapping entries per player (max 1 open at a time).
  for (const [k, entries] of byPlayer) {
    const sorted = [...entries].sort((a, b) => a.startTick - b.startTick);
    for (let i = 1; i < sorted.length; i++) {
      const prev = sorted[i - 1];
      assert.ok(
        prev.endTick !== null && prev.endTick <= sorted[i].startTick,
        `${k}: overlapping runs at tick ${sorted[i].startTick}`,
      );
    }
  }
  // Cap closes exist (the commonest run ending) and no entry is left
  // with a null reason.
  assert.ok(r.runLog.some((e: any) => e.endReason === "cap"));
});

test("v1 behaviour: pull is [0,0] everywhere, so intentTarget with lineCtx == without", () => {
  const sim: any = new Sim(fixture.home, fixture.away, config(42, 60));
  sim.run();
  for (const p of sim.players) {
    const view = sim.lineHold.byPlayer.get(p);
    assert.ok(view, "every player has a view after a run");
    assert.deepEqual(view.pull, [0, 0]);
    assert.equal(view.prediction, null);
    for (const kind of ["SUPPORT", "RECOVER", "HOLD_SHAPE"]) {
      const a = sim.intentTarget(p, kind, 1800);
      const b = sim.intentTarget(p, kind, 1800, view);
      assert.deepEqual(b, a, `${p.input.name} ${kind}`);
    }
  }
  // byLine covers all 25 lines x 2 teams after a run.
  assert.equal(sim.lineHold.byLine.size, 50);
  // Clocks are tracked per team (§3.6).
  assert.ok(sim.lineHold.clocks.home.attack >= 0 && sim.lineHold.clocks.home.attack <= 300);
  assert.ok(sim.lineHold.clocks.home.def >= 0 && sim.lineHold.clocks.home.def <= 240);
});

test("LineTraceRecorder: ±10 s 5 Hz window around switches + 1 Hz summaries", () => {
  const rec = new LineTraceRecorder();
  const mk = (tick: number, phase: string): { team: "home"; phase: never; samples: LineSample[] } => ({
    team: "home",
    phase: phase as never,
    samples: [{
      tick, team: "home", line: "GK—LCB", state: "GIỮ", lenNow: 20, lenPhaseStart: 20, blank: false, triAreas: [100],
    }],
  });
  // 200 cycles in build_up (ticks 6..1200), then a switch to progression.
  for (let t = 6; t <= 1200; t += 6) rec.noteCycle(t, [mk(t, "build_up")]);
  rec.noteCycle(1206, [mk(1206, "progression")]);
  for (let t = 1212; t <= 1500; t += 6) rec.noteCycle(t, [mk(t, "progression")]);
  // Pre-switch 10 s (ring: last 51 cycles) flushed + post-switch window
  // committed: samples cover the switch densely, but the quiet middle
  // (outside every ±10 s window) is NOT sampled at 5 Hz.
  const ticks = rec.samples.map((s) => s.tick);
  assert.ok(ticks.includes(6), "opening window sampled");
  assert.ok(ticks.includes(1200) && ticks.includes(1206), "switch tick sampled at 5 Hz");
  assert.ok(ticks.includes(906), "10 s before the switch sampled");
  assert.ok(!ticks.includes(600), "quiet middle outside any window is not sampled");
  // 1 Hz summaries exist (every 30 ticks).
  assert.ok(rec.summaries.length > 0);
  assert.ok(rec.summaries.every((s) => s.tick % 30 === 0));
});

// ---------------------------------------------------------------- fix round 7 (audit vong-07 F-04/F-08/F-09/F-13)
test("d9LiteralFromSamples: literal D9 — only pulled lines, next cycle", () => {
  const mk = (tick: number, line: string, state: never, lenNow: number, lenPhaseStart: number, blank = false, frozen = false) => ({
    tick, team: "home" as const, line, state, lenNow, lenPhaseStart, blank, triAreas: [] as number[], frozen,
  });
  const samples = [
    // Pulled pair, |e| shrinks 4 → 3.
    mk(6, "GK—LCB", "CĂNG", 18, 14), mk(12, "GK—LCB", "CĂNG", 17, 14),
    // Pulled pair, |e| grows 2 → 5.
    mk(6, "GK—RCB", "CĂNG", 16, 14), mk(12, "GK—RCB", "CHÙNG", 9, 14),
    // First sample GIỮ → no pull in that cycle → NOT a D9 pair.
    mk(6, "LB—LCB", "GIỮ", 14, 14), mk(12, "LB—LCB", "CĂNG", 18, 14),
    // CHÙNG first counts as pulled; |e| grows 4 → 6.
    mk(6, "LCB—RCB", "CHÙNG", 10, 14), mk(12, "LCB—RCB", "CĂNG", 20, 14),
    // Frozen second sample → excluded (not a live measurement).
    mk(6, "RCB—RB", "CĂNG", 18, 14), mk(12, "RCB—RB", "CĂNG", 18, 14, false, true),
    // Reference changed (phase switch) → excluded.
    mk(6, "LB—LDM", "CĂNG", 18, 14), mk(12, "LB—LDM", "CĂNG", 19, 15),
    // Gap ≠ 6 ticks → excluded.
    mk(6, "LCB—LDM", "CĂNG", 18, 14), mk(18, "LCB—LDM", "CĂNG", 20, 14),
    // BLANK sample → D9(c) bucket, never a pair.
    mk(6, "LDM—RDM", "GIỮ", 20, 14, true),
  ];
  const d9 = d9LiteralFromSamples(samples as never[], 0.5);
  assert.equal(d9.pairs, 3);
  assert.equal(d9.pulledSamples, 3);
  assert.equal(d9.meanAbsEAfterPull, 4.667); // (3 + 5 + 6) / 3
  assert.equal(d9.pctIncreased, 66.7); // 2 of 3 grew
  assert.equal(d9.blankSamples, 1);
  assert.equal(d9.note, null);
  // g = 0: no pull was applied, so D9 is vacuous — nulls, not a drift
  // number dressed as D9 (the old proxy reported 68.7% here).
  const d9zero = d9LiteralFromSamples(samples as never[], 0);
  assert.equal(d9zero.meanAbsEAfterPull, null);
  assert.equal(d9zero.pctIncreased, null);
  assert.equal(d9zero.pairs, 0);
  assert.equal(d9zero.blankSamples, 1);
  assert.ok(d9zero.note && d9zero.note.includes("vacuous"));
});

test("isSetPieceFrozen: any live restartPending freezes; null does not", () => {
  assert.equal(isSetPieceFrozen(null), false);
  assert.equal(isSetPieceFrozen("corner"), true);
  assert.equal(isSetPieceFrozen("indirect_fk"), true);
  assert.equal(isSetPieceFrozen("throw_in"), true);
  assert.equal(isSetPieceFrozen("goal_kick"), true);
  assert.equal(isSetPieceFrozen("dropped_ball"), true);
});

test("LineTraceRecorder: rest-defence warnings export alongside phase warnings", () => {
  const rec = new LineTraceRecorder();
  rec.recordRestDefenceWarning({ tick: 600, team: "home", line: "LCB—RCB", phase: "progression", from: "CĂNG", to: "NGẮT-đứt" });
  const out = rec.export();
  assert.equal(out.restDefenceWarnings.length, 1);
  assert.equal(out.restDefenceWarnings[0].line, "LCB—RCB");
  assert.ok(REST_DEFENCE_BOX.has(out.restDefenceWarnings[0].line));
});

test("Sim level (fix round 7): blank → GIỮ-by-prior; frozen flag + no frozen transitions; rest-defence warnings shape", () => {
  const sim: any = new Sim(fixture.home, fixture.away, config(42, 300));
  const r = sim.run();
  assert.ok(Array.isArray(r.lineHold.restDefenceWarnings));
  // F-13: a line with a BLANK endpoint resolves to GIỮ regardless of
  // length/geometry, pull = 0 — asserted on the Sim's own trace.
  // Scope: LIVE evaluation only. A FROZEN sample carries the frozen
  // pre-set-piece state (which may be CĂNG/CHÙNG) even when the current
  // perception is blank — the freeze rule (§3.9) outranks the blank
  // rule during the dead ball, because the state is held, not
  // re-evaluated. (Caught by this test's first run: a frozen blank
  // sample read CĂNG — correct behaviour, wrong assertion.)
  let blankCount = 0;
  let frozenBlankCount = 0;
  for (const s of r.lineHold.samples) {
    assert.equal(typeof s.frozen, "boolean", "every sample carries the freeze flag (F-09)");
    if (s.blank && !s.frozen) {
      blankCount += 1;
      assert.equal(s.state, "GIỮ", `live blank sample ${s.team}:${s.line}@${s.tick} must be GIỮ-by-prior`);
    }
    if (s.blank && s.frozen) frozenBlankCount += 1;
  }
  assert.ok(blankCount > 0, "a 300 s match must contain live blank samples");
  assert.ok(frozenBlankCount >= 0, "frozen-blank samples are counted, not asserted");
  // F-09: frozen cycles record NO transitions (the state is held, not
  // re-evaluated) and frozen samples exist in a 300 s match (restarts
  // happen; the dead-ball window is real).
  const transitionKeys = new Set(r.lineHold.transitions.map((t: any) => `${t.team}:${t.line}:${t.tick}`));
  let frozenCount = 0;
  for (const s of r.lineHold.samples) {
    if (s.frozen) {
      frozenCount += 1;
      assert.ok(!transitionKeys.has(`${s.team}:${s.line}:${s.tick}`), `frozen sample ${s.team}:${s.line}@${s.tick} must not transition`);
    }
  }
  assert.ok(frozenCount > 0, "a 300 s match must contain frozen samples");
  // F-08: rest-defence warnings, if any, are box lines breaking to NGẮT-đứt.
  for (const w of r.lineHold.restDefenceWarnings) {
    assert.ok(REST_DEFENCE_BOX.has(w.line), `warning line ${w.line} must be a box line`);
    assert.equal(w.to, "NGẮT-đứt");
  }
});
