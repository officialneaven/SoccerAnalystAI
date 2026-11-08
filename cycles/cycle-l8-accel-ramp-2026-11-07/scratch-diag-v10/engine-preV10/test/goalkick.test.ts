// goalkick.ts module tests — pure, no sim needed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { goalKickSpot } from "../src/goalkick.ts";

test("goal-kick spot: 5.5 m out from the defended goal, y clamped to 27-41", () => {
  assert.deepEqual(goalKickSpot("home", 34), { x: 5.5, y: 34 });
  assert.deepEqual(goalKickSpot("away", 34), { x: 104.5, y: 34 });
  assert.deepEqual(goalKickSpot("home", 0), { x: 5.5, y: 27 });
  assert.deepEqual(goalKickSpot("home", 68), { x: 5.5, y: 41 });
  assert.deepEqual(goalKickSpot("away", 20), { x: 104.5, y: 27 });
  assert.deepEqual(goalKickSpot("away", 50), { x: 104.5, y: 41 });
});
