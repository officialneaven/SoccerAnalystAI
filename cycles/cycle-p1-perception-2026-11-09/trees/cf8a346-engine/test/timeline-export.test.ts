// Stage M tests: the pillar-3 exporter emits demo-readable
// timeline-v1 for a window, with no invented motion and no
// claimed clips. Includes the demo-loader shape check (what the
// demo needs, verified without touching viewer-3d/).
import { describe, it } from "node:test";
import assert from "node:assert";
import { Sim } from "../src/sim.ts";
import { loadFixture } from "../src/fixtures.ts";
import {
  exportTimeline,
  computePoseFrame,
  POSE_VALUES,
  POSE_CLIP_DUR_S,
  SLIDE_SPEED_M_S,
  SPRINT_M_S,
  GK_NEAR_BALL_M,
} from "../src/timeline-export.ts";
import type { PoseFrameInput, PosePlayerInput } from "../src/timeline-export.ts";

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
    // Events in the window are time-ordered; shot anims are the
    // embedded strike clip (pose v1, draft §2.2, B5 PROVISIONAL —
    // Penalty Kick stays banned for general shots).
    for (let i = 1; i < tl.events.length; i++) assert.ok(tl.events[i].t >= tl.events[i - 1].t);
    for (const e of tl.events.filter((x) => x.action === "shot")) assert.equal(e.anim, "sk.strike_forward_jog.anim");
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

describe("pose v1 (design-pose-model-DRAFT.md v2)", () => {
  const mkPlayer = (over: Partial<PosePlayerInput> = {}): PosePlayerInput => ({
    id: "MU_DC1", team: "MU", x: 0, z: 0,
    speed: 0, heading: 0, energy: 100,
    state: null, role: "HoldLine", position: "DC", isGK: false,
    ...over,
  });
  const mkInput = (over: Partial<PoseFrameInput> = {}): PoseFrameInput => ({
    t: 100,
    ball: { x: 30, y: 0.11, z: 0 },
    carrierId: null,
    homeCode: "MU",
    players: [mkPlayer()],
    actions: [],
    receives: [],
    lastFacing: new Map(),
    ...over,
  });

  it("facing rules: moving faces travel, standing carrier faces opponent goal", () => {
    // Moving (speed 3, heading 45) -> facing 45, pose jog.
    let out = computePoseFrame(mkInput({ players: [mkPlayer({ speed: 3, heading: 45 })] }));
    assert.equal(out.get("MU_DC1")!.facing_deg, 45);
    assert.equal(out.get("MU_DC1")!.pose, "jog");
    assert.equal(out.get("MU_DC1")!.head_deg, 45);
    // Standing carrier, home -> faces +x (0 deg).
    out = computePoseFrame(mkInput({ carrierId: "MU_DC1" }));
    assert.equal(out.get("MU_DC1")!.facing_deg, 0);
    assert.equal(out.get("MU_DC1")!.pose, "idle");
    // Standing carrier, away -> faces -x (180 deg).
    out = computePoseFrame(mkInput({
      carrierId: "ARS_DC1",
      players: [mkPlayer({ id: "ARS_DC1", team: "ARS" })],
    }));
    assert.equal(out.get("ARS_DC1")!.facing_deg, 180);
  });

  it("facing rules: standing defender faces ball, standing MF keeps last facing", () => {
    // Standing DC, ball at (30, 0) from (0,0) -> facing 0 (toward ball).
    const out = computePoseFrame(mkInput());
    assert.equal(out.get("MU_DC1")!.facing_deg, 0);
    // Standing MF, lastFacing 123 -> keeps 123.
    const lf = new Map([["MU_MC1", 123]]);
    const out2 = computePoseFrame(mkInput({
      players: [mkPlayer({ id: "MU_MC1", position: "MC", role: "Progress" })],
      lastFacing: lf,
    }));
    assert.equal(out2.get("MU_MC1")!.facing_deg, 123);
  });

  it("facing rules: pass faces the lead point in the first 0.5 s only", () => {
    const pass = { playerId: "MU_DC1", pose: "pass", eventT: 100, dur: POSE_CLIP_DUR_S.pass, clip: "Soccer Pass.fbx", targetX: 10, targetY: 10 };
    // At event time: facing toward (10,10) from (0,0) = 45 deg.
    let out = computePoseFrame(mkInput({ players: [mkPlayer({ speed: 3, heading: 90 })], actions: [pass] }));
    assert.equal(out.get("MU_DC1")!.facing_deg, 45);
    assert.equal(out.get("MU_DC1")!.pose, "pass");
    assert.equal(out.get("MU_DC1")!.pose_t, 0);
    // 0.6 s later: rule 5 expired, moving faces travel (90).
    out = computePoseFrame(mkInput({ t: 100.6, players: [mkPlayer({ speed: 3, heading: 90 })], actions: [pass] }));
    assert.equal(out.get("MU_DC1")!.facing_deg, 90);
    assert.equal(out.get("MU_DC1")!.pose, "pass");
    assert.ok(Math.abs(out.get("MU_DC1")!.pose_t! - 0.375) < 0.011); // 0.6/1.6 (float: 0.37)
  });

  it("GK near ball: set when standing, shuffle when moving, facing the ball", () => {
    const gk = mkPlayer({ id: "MU_GK", position: "GK", isGK: true, x: -45, z: 0 });
    // Ball 10 m away -> near (GK_NEAR_BALL_M = 20).
    let out = computePoseFrame(mkInput({ ball: { x: -35, y: 0.11, z: 0 }, players: [gk] }));
    assert.equal(out.get("MU_GK")!.pose, "set");
    assert.equal(out.get("MU_GK")!.facing_deg, 0);
    // Moving GK near ball -> shuffle.
    out = computePoseFrame(mkInput({
      ball: { x: -35, y: 0.11, z: 0 },
      players: [mkPlayer({ id: "MU_GK", position: "GK", isGK: true, x: -45, z: 0, speed: 1.5, heading: 90 })],
    }));
    assert.equal(out.get("MU_GK")!.pose, "shuffle");
    // GK far from ball -> normal locomotion bands.
    out = computePoseFrame(mkInput({ players: [mkPlayer({ id: "MU_GK", position: "GK", isGK: true, x: -45, z: 0, speed: 3, heading: 45 })] }));
    assert.equal(out.get("MU_GK")!.pose, "jog");
  });

  it("action poses: slide has pose_t, standing tackle has pose_t null, receive works", () => {
    const slide = { playerId: "MU_DC1", pose: "slide", eventT: 100, dur: POSE_CLIP_DUR_S.slide, clip: "Soccer Tackle.fbx" };
    let out = computePoseFrame(mkInput({ t: 100.875, actions: [slide] }));
    assert.equal(out.get("MU_DC1")!.pose, "slide");
    assert.equal(out.get("MU_DC1")!.pose_t, 0.5); // 0.875/1.75
    const tackle = { playerId: "MU_DC1", pose: "tackle", eventT: 100, dur: 0.9, clip: null };
    out = computePoseFrame(mkInput({ t: 100.5, actions: [tackle] }));
    assert.equal(out.get("MU_DC1")!.pose, "tackle");
    assert.equal(out.get("MU_DC1")!.pose_t, null);
    out = computePoseFrame(mkInput({ receives: [{ playerId: "MU_DC1", t0: 99.7, t1: 100.7 }] }));
    assert.equal(out.get("MU_DC1")!.pose, "receive");
    assert.equal(out.get("MU_DC1")!.pose_t, null);
  });

  it("locomotion bands + energy demotion (draft §1.2/§1.7)", () => {
    const speeds: [number, string][] = [[0, "idle"], [0.5, "walk"], [1.9, "walk"], [2, "jog"], [5.9, "jog"], [6, "sprint"], [9, "sprint"]];
    for (const [s, want] of speeds) {
      const out = computePoseFrame(mkInput({ players: [mkPlayer({ speed: s })] }));
      assert.equal(out.get("MU_DC1")!.pose, want, `speed ${s}`);
    }
    // Energy < 25 drops one band: sprint -> jog, jog -> walk.
    let out = computePoseFrame(mkInput({ players: [mkPlayer({ speed: 7, energy: 20 })] }));
    assert.equal(out.get("MU_DC1")!.pose, "jog");
    out = computePoseFrame(mkInput({ players: [mkPlayer({ speed: 3, energy: 10 })] }));
    assert.equal(out.get("MU_DC1")!.pose, "walk");
    // Thresholds are the draft values.
    assert.equal(SPRINT_M_S, 6.0);
    assert.equal(GK_NEAR_BALL_M, 20);
    assert.equal(SLIDE_SPEED_M_S, 5.0);
  });

  it("export integration: pose fields valid on every frame player, no header/ground/air", () => {
    const r = new Sim(fixture.home, fixture.away, {
      seed: 1,
      matchDurationSeconds: 600,
      ticksPerSecond: 30,
      engineVersion: "0.7.0",
      datasetVersion: "fm84-2026-07-03",
      tacticVersion: "4-2-3-1-placeholder",
    }).run();
    const tl = exportTimeline(r, { startSec: 0, endSec: 60, fps: 10 });
    assert.equal(tl.frames.length, 601);
    assert.ok(tl.meta.pose, "meta.pose documents the pose rules");
    assert.equal((tl.meta.pose as Record<string, unknown>).slide_speed_m_s, 5.0);
    const counts = new Map<string, number>();
    for (const f of tl.frames) {
      for (const p of f.players) {
        assert.ok((POSE_VALUES as readonly string[]).includes(p.pose), `pose ${p.pose}`);
        assert.ok(p.facing_deg >= -180 && p.facing_deg <= 180, `facing ${p.facing_deg}`);
        assert.equal(p.head_deg, p.facing_deg);
        assert.ok(p.pose_t === null || (p.pose_t >= 0 && p.pose_t <= 1), `pose_t ${p.pose_t}`);
        counts.set(p.pose, (counts.get(p.pose) ?? 0) + 1);
      }
    }
    // Real actions happen in the first minute: passes at least.
    assert.ok((counts.get("pass") ?? 0) > 0, "some pass poses");
    // No header events exist in the sim; ground/air never fire standalone.
    assert.equal(counts.get("header") ?? 0, 0);
    assert.equal(counts.get("ground") ?? 0, 0);
    assert.equal(counts.get("air") ?? 0, 0);
  });
});
