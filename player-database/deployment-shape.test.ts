import test from "node:test";
import assert from "node:assert/strict";
import {
  classifySegment, classifySequence, sequencesFromSimEvents, shapeMetrics,
  type SequenceInput,
} from "./deployment-shape.ts";

const P = (attackX: number, y: number, team = "home") => ({ team, attackX, y });
const S = (pts: { attackX: number; y: number }[], team = "home"): SequenceInput =>
  ({ team, passes: pts.map((p) => P(p.attackX, p.y, team)) });

test("segment priority: doc, ngang, cheo, nguoc, khac", () => {
  assert.equal(classifySegment(10, 4), "doc"); // |lat| <= 0.5*fwd
  assert.equal(classifySegment(10, 12), "cheo");
  assert.equal(classifySegment(0, 12), "ngang");
  assert.equal(classifySegment(3, 12), "ngang"); // ngang outranks cheo by order (fwd < 5)
  assert.equal(classifySegment(-10, 0), "nguoc");
  assert.equal(classifySegment(2, 2), "khac");
});

test("straight vertical sequence -> doc", () => {
  const c = classifySequence(S([
    { attackX: 10, y: 34 }, { attackX: 30, y: 34 }, { attackX: 50, y: 35 },
    { attackX: 70, y: 34 }, { attackX: 85, y: 34 },
  ]));
  assert.ok(c && c.shape === "doc" && c.segments === 4);
  assert.equal(c.segmentCounts.doc, 4);
});

test("alternating channels while advancing -> zigzag", () => {
  const c = classifySequence(S([
    { attackX: 10, y: 10 }, { attackX: 30, y: 58 }, { attackX: 50, y: 10 },
    { attackX: 70, y: 58 }, { attackX: 85, y: 10 },
  ]));
  assert.ok(c && c.shape === "zigzag" && c.switches === 4 && c.reversals === 3);
});

test("zigzag outranks ngang even when lateral share > 0.55", () => {
  const c = classifySequence(S([
    { attackX: 10, y: 10 }, { attackX: 30, y: 58 }, { attackX: 50, y: 10 },
    { attackX: 70, y: 58 }, { attackX: 85, y: 10 },
  ]));
  assert.ok(c && c.lateralShare > 0.55 && c.shape === "zigzag");
});

test("sideways only -> ngang", () => {
  const c = classifySequence(S([
    { attackX: 80, y: 10 }, { attackX: 81, y: 30 }, { attackX: 80, y: 50 },
    { attackX: 81, y: 60 }, { attackX: 80, y: 40 },
  ]));
  assert.ok(c && c.shape === "ngang");
});

test("short or non-entering sequence -> null (BLANK)", () => {
  assert.equal(classifySequence(S([
    { attackX: 10, y: 34 }, { attackX: 30, y: 34 }, { attackX: 50, y: 34 },
  ])), null); // < 4 passes
  assert.equal(classifySequence(S([
    { attackX: 10, y: 34 }, { attackX: 20, y: 34 }, { attackX: 30, y: 34 },
    { attackX: 40, y: 34 }, { attackX: 50, y: 34 },
  ])), null); // never reaches final third
});

test("sequencesFromSimEvents splits on team change and possession_change, mirrors away", () => {
  const evs = [
    { type: "pass", team: "home", x: 20, y: 10 },
    { type: "pass", team: "home", x: 40, y: 30 },
    { type: "pass", team: "away", x: 90, y: 20 }, // away attackX = 20
    { type: "pass", team: "away", x: 70, y: 40 }, // away attackX = 40
    { type: "possession_change", team: "home" },
    { type: "pass", team: "home", x: 30, y: 34 },
  ];
  const seqs = sequencesFromSimEvents(evs);
  assert.equal(seqs.length, 3);
  assert.equal(seqs[1].passes[0].attackX, 20);
  assert.equal(seqs[1].passes[1].attackX, 40);
});

test("metrics: shape counts and segment counts sum exactly", () => {
  const seqs: SequenceInput[] = [
    S([{ attackX: 10, y: 34 }, { attackX: 30, y: 34 }, { attackX: 50, y: 35 }, { attackX: 70, y: 34 }, { attackX: 85, y: 34 }]),
    S([{ attackX: 10, y: 10 }, { attackX: 30, y: 58 }, { attackX: 50, y: 10 }, { attackX: 70, y: 58 }, { attackX: 85, y: 10 }]),
  ];
  const m = shapeMetrics(seqs)[0];
  assert.equal(m.sequences, 2);
  assert.equal(m.shapeCounts.doc + m.shapeCounts.zigzag + m.shapeCounts.ngang + m.shapeCounts.honhop, 2);
  const segSum = Object.values(m.segmentCounts).reduce((a, b) => a + b, 0);
  assert.equal(segSum, m.segments);
  assert.equal(m.segments, 8);
  assert.equal(m.preEntry.segments + m.postEntry.segments, 8);
  const thirdSum = (Object.values(m.perThird) as any[]).reduce((s, t) => s + t.segments, 0);
  assert.equal(thirdSum, 8);
});
