// restart-takers.ts module tests — pure geometry, no sim needed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { nearestCandidateIndex } from "../src/restart-takers.ts";

test("nearest candidate wins; ties go to the first candidate", () => {
  const cands = [
    { x: 10, y: 10 },
    { x: 20, y: 10 },
    { x: 12, y: 10 },
  ];
  assert.equal(nearestCandidateIndex(cands, 11, 10), 0);
  assert.equal(nearestCandidateIndex(cands, 19, 10), 1);
  assert.equal(nearestCandidateIndex(cands, 11, 10), 0);
  // Exact tie between index 0 (10,10) and index 2 (12,10) at x=11:
  // strict < keeps the first.
  assert.equal(nearestCandidateIndex([{ x: 10, y: 10 }, { x: 12, y: 10 }], 11, 10), 0);
});

test("empty input returns -1 (callers check length first)", () => {
  assert.equal(nearestCandidateIndex([], 50, 34), -1);
});
