// corner.ts module tests — pure, no sim needed.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CORNER_CONTEST_RADIUS_M,
  pickCornerZone,
  cornerContestScore,
  cornerGridOffset,
} from "../src/corner.ts";

test("corner zones: uniform thirds, both attack directions, both arcs", () => {
  // Home attacks the 110 goal (inward -1); away attacks 0 (inward +1).
  assert.deepEqual(pickCornerZone(0, "home", 0), { x: 104, y: 34 });
  assert.deepEqual(pickCornerZone(1 / 3, "home", 0), { x: 99, y: 34 });
  assert.deepEqual(pickCornerZone(0.99, "home", 0), { x: 104, y: 40 }); // low arc -> far post high y
  assert.deepEqual(pickCornerZone(0.99, "home", 68), { x: 104, y: 28 }); // high arc -> far post low y
  assert.deepEqual(pickCornerZone(0, "away", 0), { x: 6, y: 34 });
  assert.deepEqual(pickCornerZone(1 / 3, "away", 68), { x: 11, y: 34 });
  assert.deepEqual(pickCornerZone(0.99, "away", 68), { x: 6, y: 28 });
  // Boundary: just below 1/3 is 6-yard, at/above 1/3 is spot.
  assert.deepEqual(pickCornerZone(0.333, "home", 0), { x: 104, y: 34 });
  assert.deepEqual(pickCornerZone(0.334, "home", 0), { x: 99, y: 34 });
});

test("contest scores: exact values, missing attributes fall back to 10", () => {
  // Outfield: (12 + 14)/40 = 0.65, + rng 0.5 x 0.3 = 0.80.
  assert.equal(cornerContestScore({ heading: 12, jumping_reach: 14 }, false, 0.5), 0.8);
  // GK: (16 + 15)/40 = 0.775, + rng 0 x 0.3 = 0.775.
  assert.equal(cornerContestScore({ aerial_reach: 16, handling: 15 }, true, 0), 0.775);
  // Missing attributes -> 10s: outfield (10+10)/40 = 0.5; GK same.
  assert.equal(cornerContestScore({}, false, 0), 0.5);
  assert.equal(cornerContestScore({}, true, 1), 0.8);
});

test("grid offsets: 3x3 slots, all inside the contest radius", () => {
  const seen = new Set<string>();
  for (let i = 0; i < 9; i++) {
    const o = cornerGridOffset(i);
    const d = Math.hypot(o.dx, o.dy);
    assert.ok(d <= CORNER_CONTEST_RADIUS_M, `slot ${i} offset ${d} exceeds contest radius`);
    seen.add(`${o.dx},${o.dy}`);
  }
  assert.equal(seen.size, 9); // all 9 slots distinct
  assert.deepEqual(cornerGridOffset(0), { dx: -1.5, dy: -1.5 });
  assert.deepEqual(cornerGridOffset(4), { dx: 0, dy: 0 });
  assert.deepEqual(cornerGridOffset(8), { dx: 1.5, dy: 1.5 });
});
