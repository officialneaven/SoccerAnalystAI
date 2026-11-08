import { test } from "node:test";
import assert from "node:assert/strict";
import {
  simulateShot,
  launchState,
  freekickLaunch,
  G,
} from "../src/ball-physics.ts";

// 1. No spin: first landing near the vacuum projectile range
//    (drag pulls it slightly short, so allow 8% under).
test("no-spin range matches projectile formula within drag tolerance", () => {
  const v = 25;
  const el = 30;
  const expected = (v * v * Math.sin((2 * el * Math.PI) / 180)) / G; // 55.2 m
  const r = simulateShot(launchState(v, el, 0));
  assert.ok(r.firstLanding, "ball must land");
  const got = r.firstLanding!.x;
  assert.ok(got < expected && got > expected * 0.9, `range ${got} vs vacuum ${expected}`);
});

// 2. Apex height near v^2 sin^2 / 2g launched from ball height (drag lowers it slightly).
test("apex height near projectile formula", () => {
  const v = 25;
  const el = 30;
  const expected = 0.11 + (v * v * Math.sin((el * Math.PI) / 180) ** 2) / (2 * G);
  const r = simulateShot(launchState(v, el, 0));
  assert.ok(r.apexY < expected && r.apexY > expected * 0.9, `apex ${r.apexY} vs ${expected}`);
});

// 3. Standard curled free kick: 25 m, 25 m/s, max spin -> bends 2-4 m.
test("curled free kick bends 2-4 m at 25 m", () => {
  const { speed, elevationDeg, spin } = freekickLaunch(25, 1, 0);
  const r = simulateShot(launchState(speed, elevationDeg, spin), { targetX: 25 });
  assert.ok(r.atTarget, "ball must reach 25 m");
  const bend = Math.abs(r.atTarget!.z);
  assert.ok(bend >= 2 && bend <= 4, `bend ${bend} m, want 2-4`);
});

// 4. Spin sign flips the bend direction.
test("opposite spin bends the opposite way", () => {
  const a = simulateShot(launchState(25, 12, 60), { targetX: 25 });
  const b = simulateShot(launchState(25, 12, -60), { targetX: 25 });
  assert.ok(a.atTarget && b.atTarget);
  assert.ok(a.atTarget!.z > 0 && b.atTarget!.z < 0);
  assert.ok(Math.abs(Math.abs(a.atTarget!.z) - Math.abs(b.atTarget!.z)) < 0.5);
});

// 5. Bounce loses energy: dropped ball bounces lower each time.
test("bounce decays", () => {
  const r = simulateShot(
    { x: 0, y: 5, z: 0, vx: 0, vy: 0, vz: 0, spin: 0 },
    { maxTime: 4 },
  );
  // Apex after first bounce must be below the 5 m drop height.
  let maxAfterBounce = 0;
  let bounced = false;
  for (const p of r.points) {
    if (p.y <= 0.12) bounced = true;
    else if (bounced && p.y > maxAfterBounce) maxAfterBounce = p.y;
  }
  assert.ok(bounced, "ball must hit the ground");
  assert.ok(maxAfterBounce > 0.5 && maxAfterBounce < 3.2, `rebound apex ${maxAfterBounce}`);
});

// 6. Freekick mapping: power clamps, speed = power, spin sign follows hitX.
test("freekick mapping clamps and signs", () => {
  const hi = freekickLaunch(30, -1, -1);
  assert.equal(hi.speed, 30);
  assert.ok(hi.spin < 0);
  assert.ok(hi.elevationDeg > 12, "hitting under the ball lifts it");
  const zero = freekickLaunch(0, 0, 0);
  assert.equal(zero.speed, 0);
  const over = freekickLaunch(99, 5, 5);
  assert.equal(over.speed, 30);
  assert.equal(over.spin, 60);
});
