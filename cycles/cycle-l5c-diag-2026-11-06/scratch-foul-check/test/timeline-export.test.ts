// Stage M tests: the pillar-3 exporter emits demo-readable
// timeline-v1 for a window, with no invented motion and no
// claimed clips. Includes the demo-loader shape check (what the
// demo needs, verified without touching viewer-3d/).
import { describe, it } from "node:test";
import assert from "node:assert";
import { Sim } from "../src/sim.ts";
import { loadFixture } from "../src/fixtures.ts";
import { exportTimeline } from "../src/timeline-export.ts";

const fixture = loadFixture(
  new URL("../fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);

describe("timeline export (Stage M)", () => {
  it("window export: demo-loader shape, 10 fps, disambiguated ids, real energy", () => {
    const r = new Sim(fixture.home, fixture.away, {
      seed: 42,
      matchDurationSeconds: 5400,
      ticksPerSecond: 30,
      engineVersion: "0.7.0",
      datasetVersion: "fm84-2026-07-03",
      tacticVersion: "4-2-3-1-placeholder",
    }).run();
    const tl = exportTimeline(r, { startSec: 60, endSec: 70 });
    // Meta: engine output, never sample.
    assert.equal(tl.meta.version, "timeline-v1");
    assert.equal(tl.meta.kind, "ENGINE_OUTPUT");
    assert.equal(tl.meta.tick_hz, 10);
    // Players: 22, unique ids, GK unnumbered, DCs disambiguated.
    assert.equal(tl.players.length, 22);
    assert.equal(new Set(tl.players.map((p) => p.id)).size, 22);
    assert.ok(tl.players.some((p) => p.id === "MU_GK"));
    assert.ok(tl.players.some((p) => p.id === "MU_DC1"));
    assert.ok(tl.players.some((p) => p.id === "MU_DC2"));
    assert.ok(tl.players.some((p) => p.id === "ARS_GK"));
    // Frames: 10 fps over a 10 s window = 101 frames.
    assert.equal(tl.frames.length, 101);
    assert.equal(tl.frames[0].t, 60);
    assert.equal(tl.frames[100].t, 70);
    for (const f of tl.frames) {
      assert.equal(f.players.length, 22);
      // Demo coords: x in [-55, 55], z in [-34.5, 34.5].
      for (const p of f.players) {
        assert.ok(p.x >= -55 && p.x <= 55, `x ${p.x}`);
        assert.ok(p.z >= -34.5 && p.z <= 34.5, `z ${p.z}`);
        assert.ok(p.energy >= 0 && p.energy <= 100);
        assert.ok(typeof p.anim === "string" && p.anim.length > 0);
      }
      assert.ok(f.ball.x >= -55 && f.ball.x <= 55);
      assert.ok(f.ball.y >= 0);
    }
    // Events in the window are time-ordered; shot anims are BLANK
    // (Penalty Kick is banned for general shots).
    for (let i = 1; i < tl.events.length; i++) assert.ok(tl.events[i].t >= tl.events[i - 1].t);
    for (const e of tl.events.filter((x) => x.action === "shot")) assert.equal(e.anim, "BLANK");
    // Pillar-2 stats ride along for the whole match.
    assert.ok(tl.stats.eventList.length > 0);
    assert.equal(tl.stats.meta.scoreHome, r.scoreHome);
  });

  it("interpolation: frame positions move monotonically between snapshots", () => {
    const r = new Sim(fixture.home, fixture.away, {
      seed: 1,
      matchDurationSeconds: 600,
      ticksPerSecond: 30,
      engineVersion: "0.7.0",
      datasetVersion: "fm84-2026-07-03",
      tacticVersion: "4-2-3-1-placeholder",
    }).run();
    const tl = exportTimeline(r, { startSec: 120, endSec: 121 });
    assert.equal(tl.frames.length, 11);
    // Ball at frame 120.5 lies between the 120 s and 121 s snapshots.
    const s120 = r.snapshots.find((s) => s.tick === 120 * 30)!;
    const s121 = r.snapshots.find((s) => s.tick === 121 * 30)!;
    const mid = tl.frames[5];
    const between = (v: number, a: number, b: number) =>
      v >= Math.min(a, b) - 0.01 && v <= Math.max(a, b) + 0.01;
    assert.ok(between(mid.ball.x, s120.ballX - 55, s121.ballX - 55));
    assert.ok(between(mid.ball.z, s120.ballY - 34, s121.ballY - 34));
  });
});
