// Pillar 3 — timeline export (Stage M, 2026-10-31).
//
// MatchResult -> demo timeline JSON in timeline-v1 format, the
// contract viewer-3d/demo-timeline.html already reads. The demo
// is NOT rebuilt here (viewer/demo is owned elsewhere) and this
// exporter never invents motion: it only READS engine output.
//
// Format (timeline-v1): { meta, players, events, frames, stats }.
//   meta: version, kind ENGINE_OUTPUT (never SAMPLE_ONLY),
//     source "engine", pitch_m, coord note, tick_hz 10,
//     duration_s (window), teams, window, gauge_v3 thresholds
//     (file 67: full 75-100, normal 50-75, tired 25-50,
//     exhausted 0-25 — the export carries raw energy; the demo
//     maps it to V3 segments when it switches off DEMO_LEVELS).
//   players: [{ id, team }] — GK unnumbered (MU_GK), all other
//     positions numbered in fixture order (MU_DC1, MU_DC2), so
//     two DCs never collide as MU_DC. Team codes are parameters
//     (default MU/ARS for this fixture), never hardcoded MU/BOU.
//   frames: fps per second (default 10; the classic demo seeks
//     with round(t*10)). Player/ball positions interpolate
//     LINEARLY between the 1/sec snapshots; ball flight arcs
//     become chords between 1-sec samples — a documented v1
//     limitation, not hidden. Coordinates: demoX = simX - 55,
//     demoZ = simY - 34. heading_deg = atan2(vy, vx) in degrees,
//     0 = +x. speed_m_s from interpolated displacement x fps.
//     Per-player extras the demo ignores today but the contract
//     needs: energy (real, for the V3 gauge), state, role.
//   anim per frame: pass -> Soccer Pass.fbx, carry (the sim's
//     dribble) -> Dribble.fbx, tackle -> Soccer Tackle.fbx, for
//     [t, t+0.9) after the event (sample windows are ~0.9 s).
//     Everything else is locomotion by speed (RUN/WALK/Idle) —
//     NEVER a claimed clip that does not exist: no GK dive clip,
//     no head-scan, no side/back-receive, no hands-on-hips idle.
//     GK dive frames use locomotion + state.
//   pose v1 (design-pose-model-DRAFT.md v2): every frame player
//     also carries facing_deg (body direction), head_deg (= facing
//     in v1), pose (flattened enum §2.2.1) and pose_t (clip
//     progress, null when no clip). Pose windows are the FULL clip
//     duration; slide vs standing tackle splits by tackler speed
//     (>= 5.0 m/s PROVISIONAL — the sim emits one tackle event
//     with no slide flag); shot -> sk.strike_forward_jog.anim and
//     throw_in -> sk.throw_in.anim (embedded clips, PROVISIONAL);
//     pass_failed -> pass clip (F-N5). See meta.pose for the rules.
//     Ball-foot desync is NOT hidden: the export carries the
//     real ball position, so the demo's >1.5 m check can flag it.
//   events: demo shape { t, player, action, anim, note } —
//     carry maps to "dribble" (demo ACTION_CLIPS), other engine
//     types keep their names; anim is the clip or "BLANK" when
//     no clip is confirmed (Penalty Kick is BANNED for general
//     shots, so shot anim = BLANK); note carries expectation +
//     outcome (file 54) when the event has them.
//   stats: the full Stage L report (pillar-2 stats by phase),
//     for the whole match, not just the window — the demo
//     ignores it today; a future demo version reads it.
// Windows: a full 90-minute export at 10 fps is 54,000 frames
//   and is NOT recommended — export sequences/windows (the test
//   uses 10 s). startSec/endSec are seconds of match time.

import type { MatchResult, Snapshot, TeamSide } from "./types.ts";
import { buildStatsReport, type StatsReport } from "./stats-pipeline.ts";

export interface TimelinePlayer { id: string; team: string }
export interface TimelineEvent {
  t: number; player: string | null; action: string; anim: string; note: string;
}
export interface TimelineFramePlayer {
  id: string; team: string; x: number; z: number;
  speed_m_s: number; heading_deg: number; anim: string;
  energy: number; state: string | null; role: string | null;
  // Pose v1 (design-pose-model-DRAFT.md v2, §2.2): additive fields,
  // the authority for phase/acceptance. `facing_deg` = body direction
  // (NOT movement — that stays `heading_deg`); `head_deg` v1 =
  // `facing_deg` (independent gaze is a later round, B6); `pose` is
  // the flattened pose enum (§2.2.1); `pose_t` = progress 0..1 inside
  // the current action clip, null for locomotion / procedural poses.
  facing_deg: number; head_deg: number; pose: string; pose_t: number | null;
}
export interface TimelineFrame {
  t: number; phase: string | null;
  ball: { x: number; y: number; z: number };
  players: TimelineFramePlayer[];
}
export interface TimelineExport {
  meta: Record<string, unknown>;
  players: TimelinePlayer[];
  events: TimelineEvent[];
  frames: TimelineFrame[];
  stats: StatsReport;
}

const CLIP: Record<string, string> = {
  pass: "Soccer Pass.fbx",
  dribble: "Dribble.fbx",
  tackle: "Soccer Tackle.fbx",
  // Pose v1 (design-pose-model-DRAFT.md v2): throw-in and shot have no
  // FBX clip in the pack — their viewer clips are EMBEDDED in
  // player.glb (sk.throw_in.anim / sk.strike_forward_jog.anim).
  // The pose-aware viewer maps them via the `pose` field; the `anim`
  // value here is the embedded clip name (draft §3.3), NOT an FBX
  // file — the canonical FBX preload must not fetch it as FBX
  // (the deploy viewer replaces preload entirely, P14).
  throw_in: "sk.throw_in.anim",
  shot: "sk.strike_forward_jog.anim",
};

// Pose v1 — clip durations in seconds, MEASURED (draft §0.2/§0.3:
// embed durations from player.glb; Dribble/Soccer Tackle from the
// FBX2glTF converts). The pose window for an action is
// [eventT, eventT + dur) — the FULL clip, not the 0.9 s anim-label
// window: the viewer keeps the clip playing to completion (§1.3).
export const POSE_CLIP_DUR_S: Record<string, number> = {
  pass: 1.6,
  dribble: 3.46,
  tackle: 1.75,
  slide: 1.75,
  header: 2.37,
  throw_in: 2.77,
  shot: 1.3,
};

// Pose v1 — the `pose` enum (draft §1.1/§2.2.1). `ground`/`air` have
// no independent trigger in v1 (ground only inside the slide clip,
// air only inside the header clip) and are never emitted standalone.
export const POSE_VALUES = [
  "idle", "walk", "jog", "sprint",
  "pass", "dribble", "tackle", "slide", "header", "throw_in", "shot",
  "receive", "set", "shuffle", "ground", "air",
] as const;

// Pose v1 — PROVISIONAL constants (draft §6; sources in the draft).
// Slide/standing tackle split: the sim emits ONE "tackle" event with
// no slide flag, so the exporter splits by tackler speed around the
// event — a slide is a lunge at speed, a standing tackle is planted.
// Threshold 5.0 m/s (PROVISIONAL): on the live seed-8 timeline this
// gives 18 slide / 51 standing of 69 tackles (median tackler speed
// 3.92 m/s). Re-derive from video before trusting it as a law.
export const SLIDE_SPEED_M_S = 5.0;
// GK "near ball" for set/shuffle (draft §1.2, no threshold given):
// 20 m, PROVISIONAL.
export const GK_NEAR_BALL_M = 20;
// Sprint band (draft §1.2, PROVISIONAL — not yet measured from tracking).
export const SPRINT_M_S = 6.0;
// Pass flight speed for receive-arrival estimate (pass.ts PASS_SPEED_M_S).
const PASS_SPEED_M_S = 20;

function loco(speed: number): string {
  if (speed >= 2) return "RUN IN PLACE.fbx";
  if (speed >= 0.5) return "WALK IN PLACE.fbx";
  return "Idle.fbx";
}

// ---- Pose v1 computation (design-pose-model-DRAFT.md v2, §1.5/§2.2) ----
//
// Pure per-frame pose: facing + flattened pose + clip progress, from
// frame data the exporter already has. The backfill script for the
// live timeline (cycles/cycle-pose-model-2026-11-07/backfill-pose-l5c.ts)
// imports computePoseFrame so exporter and backfill share ONE
// implementation — never two copies of the same rules.

export interface PosePlayerInput {
  id: string; team: string; x: number; z: number;
  speed: number; heading: number; energy: number;
  state: string | null; role: string | null;
  position: string; // fixture position: GK/DC/DL/DR/DM/MC/AMC/AML/AMR/STC
  isGK: boolean;
}

export interface PoseActionInput {
  playerId: string;
  pose: string; // action pose: pass/dribble/tackle/slide/header/throw_in/shot
  eventT: number;
  dur: number; // pose window length: clip duration (POSE_CLIP_DUR_S), standing tackle 0.9
  clip: string | null; // clip name for the `anim` field; null = no clip (standing tackle -> locomotion)
  targetX?: number; // lead point, demo coords (pass facing rule §1.5.5)
  targetY?: number;
}

export interface PoseReceiveInput {
  playerId: string;
  t0: number; // receive window start
  t1: number; // receive window end
}

export interface PoseFrameInput {
  t: number;
  ball: { x: number; y: number; z: number };
  carrierId: string | null;
  homeCode: string;
  players: PosePlayerInput[];
  actions: PoseActionInput[]; // action windows covering t (at most one per player; latest event wins)
  receives: PoseReceiveInput[]; // receive windows covering t
  lastFacing: Map<string, number>; // MUTATED: kept facing per player id
}

export interface PosePlayerOutput {
  facing_deg: number;
  head_deg: number;
  pose: string;
  pose_t: number | null;
}

const DEFENDER_POSITIONS = new Set(["GK", "DR", "DC", "DL"]);

function poseFacing(
  p: PosePlayerInput,
  ball: { x: number; y: number },
  carrierId: string | null,
  homeCode: string,
  action: PoseActionInput | undefined,
  t: number,
  lastFacing: Map<string, number>,
): number {
  const toBall = (Math.atan2(ball.z - p.z, ball.x - p.x) * 180) / Math.PI;
  const gkNear = p.isGK && Math.hypot(p.x - ball.x, p.z - ball.z) < GK_NEAR_BALL_M;
  if (gkNear) return Math.round(toBall * 100) / 100; // rule 2: GK near ball faces the ball
  // Rule 5: at pass time, face the receiver (lead point) — only in the
  // first 0.5 s of the pass window; later the passer has moved on.
  if (action && action.pose === "pass" && action.targetX !== undefined &&
      action.targetY !== undefined && t - action.eventT < 0.5) {
    return Math.round((Math.atan2(action.targetY - p.z, action.targetX - p.x) * 180) / Math.PI * 100) / 100;
  }
  if (p.speed > 0.5) return Math.round(p.heading * 100) / 100; // rule 1: moving faces travel
  if (carrierId !== null && p.id === carrierId) return p.team === homeCode ? 0 : 180; // rule 3
  if (DEFENDER_POSITIONS.has(p.position)) return Math.round(toBall * 100) / 100; // rule 4a
  return lastFacing.get(p.id) ?? Math.round(p.heading * 100) / 100; // rule 4b: keep last facing
}

function locoBand(speed: number, energy: number): string {
  let band = speed < 0.5 ? "idle" : speed < 2 ? "walk" : speed < SPRINT_M_S ? "jog" : "sprint";
  // Draft §1.7 (PROVISIONAL): energy < 25 drops the band one step.
  if (energy < 25) {
    band = band === "sprint" ? "jog" : band === "jog" ? "walk" : "idle";
  }
  return band;
}

export function computePoseFrame(input: PoseFrameInput): Map<string, PosePlayerOutput> {
  const out = new Map<string, PosePlayerOutput>();
  const actionsByPlayer = new Map<string, PoseActionInput>();
  for (const a of input.actions) {
    const prev = actionsByPlayer.get(a.playerId);
    if (!prev || a.eventT > prev.eventT) actionsByPlayer.set(a.playerId, a);
  }
  for (const p of input.players) {
    const action = actionsByPlayer.get(p.id);
    const facing = poseFacing(p, input.ball, input.carrierId, input.homeCode, action, input.t, input.lastFacing);
    input.lastFacing.set(p.id, facing);
    let pose: string;
    let pose_t: number | null = null;
    if (action) {
      pose = action.pose;
      // pose_t only for real clips (standing tackle is procedural -> null).
      if (action.clip) {
        pose_t = Math.round(Math.min(1, Math.max(0, (input.t - action.eventT) / action.dur)) * 100) / 100;
      }
    } else if (p.isGK && Math.hypot(p.x - input.ball.x, p.z - input.ball.z) < GK_NEAR_BALL_M) {
      pose = p.speed < 0.5 ? "set" : "shuffle";
    } else if (input.receives.some((r) => r.playerId === p.id && input.t >= r.t0 && input.t <= r.t1)) {
      pose = "receive";
    } else {
      pose = locoBand(p.speed, p.energy);
    }
    out.set(p.id, { facing_deg: facing, head_deg: facing, pose, pose_t });
  }
  return out;
}

export function exportTimeline(
  r: MatchResult,
  opts: { startSec: number; endSec: number; homeCode?: string; awayCode?: string; fps?: number },
): TimelineExport {
  // fps: frames per second (default 10, preserves all existing
  // behavior). fps=1 exports one frame per snapshot-second: a full
  // 90-min match is 5,401 frames (~20 MB) instead of 54,000
  // (~200 MB). A viewer reading fps=1 frames MUST interpolate
  // linearly between adjacent frames at runtime — the same math
  // this exporter used offline for 10 fps frames.
  const homeCode = opts.homeCode ?? "MU";
  const awayCode = opts.awayCode ?? "ARS";
  const codeOf = (side: TeamSide) => (side === "home" ? homeCode : awayCode);

  // Player ids from the first snapshot (fixture order).
  const first = r.snapshots[0];
  const counters = new Map<string, number>();
  const idOf = new Map<string, string>();
  const players: TimelinePlayer[] = [];
  for (const p of first.players) {
    const code = codeOf(p.side);
    let id: string;
    if (p.position === "GK") {
      id = `${code}_GK`;
    } else {
      const key = `${code}_${p.position}`;
      const n = (counters.get(key) ?? 0) + 1;
      counters.set(key, n);
      id = `${code}_${p.position}${n}`;
    }
    idOf.set(`${p.side}:${p.name}`, id);
    players.push({ id, team: code });
  }

  const events: TimelineEvent[] = [];
  for (const e of r.events) {
    const t = e.tSec ?? 0;
    if (t < opts.startSec || t > opts.endSec) continue;
    let action = e.type;
    if (action === "carry") action = "dribble";
    // F-N5 (draft §1.3): a failed pass kicks like a pass — its event
    // clip is the pass clip, not BLANK.
    const clip = CLIP[action] ?? (action === "pass_failed" ? CLIP.pass : undefined);
    const noteParts: string[] = [];
    if (e.detail) noteParts.push(e.detail);
    if (e.expectation !== undefined) noteParts.push(`expectation=${e.expectation.toFixed(2)}`);
    if (e.outcomeFlag) noteParts.push(`outcome=${e.outcomeFlag}`);
    events.push({
      t: Math.round(t * 10) / 10,
      player: e.player ? (idOf.get(`${e.team}:${e.player}`) ?? e.player) : null,
      action,
      anim: clip ?? "BLANK",
      note: noteParts.join(" "),
    });
  }
  events.sort((a, b) => a.t - b.t);

  // Frames by linear interpolation between snapshots.
  const snaps = [...r.snapshots].sort((a, b) => a.tick - b.tick);
  const snapSec = (s: Snapshot) => s.tick / 30;
  const bracket = (ft: number): [Snapshot, Snapshot, number] => {
    if (ft <= snapSec(snaps[0])) return [snaps[0], snaps[0], 0];
    for (let i = 0; i < snaps.length - 1; i++) {
      const a = snaps[i], b = snaps[i + 1];
      if (ft >= snapSec(a) && ft <= snapSec(b)) {
        const span = snapSec(b) - snapSec(a);
        return [a, b, span > 0 ? (ft - snapSec(a)) / span : 0];
      }
    }
    const last = snaps[snaps.length - 1];
    return [last, last, 0];
  };
  // ---- Pose v1: action windows + receive windows (from engine events) ----
  // Snapshot lookup by whole second (snapshots are 1/sec).
  const snapBySec = new Map<number, Snapshot>();
  for (const s of snaps) snapBySec.set(Math.round(s.tick / 30), s);
  const posAt = (name: string, tSec: number): { x: number; y: number } | null => {
    const t0 = Math.floor(tSec), t1 = Math.ceil(tSec);
    const s0 = snapBySec.get(t0);
    const s1 = snapBySec.get(t1) ?? s0;
    if (!s0) return null;
    const p0 = s0.players.find((x) => x.name === name);
    const p1 = (s1 ?? s0).players.find((x) => x.name === name);
    if (!p0 || !p1) return null;
    const fr = t1 === t0 ? 0 : (tSec - t0) / (t1 - t0);
    return { x: p0.x + (p1.x - p0.x) * fr, y: p0.y + (p1.y - p0.y) * fr };
  };
  // Tackler speed around the event second, from snapshot displacement
  // over the 1-second interval containing the event (floor -> floor+1).
  // (Using floor/ceil breaks when tSec is exactly an integer second:
  // floor == ceil gives span 0 and speed 0.)
  const speedAround = (name: string, tSec: number): number => {
    const a = posAt(name, Math.floor(tSec));
    const b = posAt(name, Math.floor(tSec) + 1);
    if (!a || !b) return 0;
    return Math.hypot(b.x - a.x, b.y - a.y); // 1-second span
  };
  const poseActions: PoseActionInput[] = [];
  const poseReceives: PoseReceiveInput[] = [];
  for (const e of r.events) {
    const t = e.tSec ?? 0;
    if (t < opts.startSec || t > opts.endSec) continue;
    if (!e.player || !e.team) continue;
    const pid = idOf.get(`${e.team}:${e.player}`);
    if (!pid) continue;
    if (e.type === "pass" || e.type === "pass_failed") {
      const tgt = e.leadX !== undefined && e.leadY !== undefined
        ? { x: e.leadX - 55, y: e.leadY - 34 } : undefined;
      poseActions.push({ playerId: pid, pose: "pass", eventT: t, dur: POSE_CLIP_DUR_S.pass, clip: CLIP.pass, targetX: tgt?.x, targetY: tgt?.y });
      // Receive window: the teammate nearest the lead point at event
      // time receives when the ball gets there (flight at 20 m/s).
      if (e.leadX !== undefined && e.leadY !== undefined) {
        const passer = posAt(e.player, t);
        const atT = snapBySec.get(Math.round(t)) ?? snaps[0];
        let best: { name: string; d: number } | null = null;
        for (const p of atT.players) {
          if (p.side !== e.team || p.name === e.player) continue;
          const d = Math.hypot(p.x - e.leadX, p.y - e.leadY);
          if (!best || d < best.d) best = { name: p.name, d };
        }
        // No receiver within 10 m of the lead point (e.g. ball goes
        // out) -> no receive window; the pass just fails.
        if (best && best.d <= 10 && passer) {
          const flight = Math.hypot(e.leadX - passer.x, e.leadY - passer.y) / PASS_SPEED_M_S;
          const arr = t + flight;
          const rid = idOf.get(`${e.team}:${best.name}`);
          if (rid) poseReceives.push({ playerId: rid, t0: arr - 0.3, t1: arr + 0.7 });
        }
      }
    } else if (e.type === "carry") {
      poseActions.push({ playerId: pid, pose: "dribble", eventT: t, dur: POSE_CLIP_DUR_S.dribble, clip: CLIP.dribble });
    } else if (e.type === "tackle") {
      // Slide vs standing tackle by tackler speed (SLIDE_SPEED_M_S).
      // The sim emits ONE tackle event with no slide flag.
      const spd = speedAround(e.player, t);
      if (spd >= SLIDE_SPEED_M_S) {
        poseActions.push({ playerId: pid, pose: "slide", eventT: t, dur: POSE_CLIP_DUR_S.slide, clip: CLIP.tackle });
      } else {
        poseActions.push({ playerId: pid, pose: "tackle", eventT: t, dur: 0.9, clip: null });
      }
    } else if (e.type === "shot") {
      poseActions.push({ playerId: pid, pose: "shot", eventT: t, dur: POSE_CLIP_DUR_S.shot, clip: CLIP.shot });
    } else if (e.type === "throw_in") {
      poseActions.push({ playerId: pid, pose: "throw_in", eventT: t, dur: POSE_CLIP_DUR_S.throw_in, clip: CLIP.throw_in });
    }
    // No header events exist in the sim (headers resolve inside
    // corner/shot contests) — pose "header" never fires in v1; the
    // map stays for a future header event type. Save events: no pose
    // change (B7 — GK dive deferred outright).
  }
  const poseActionsByPlayer = new Map<string, PoseActionInput[]>();
  for (const a of poseActions) {
    const arr = poseActionsByPlayer.get(a.playerId) ?? [];
    arr.push(a);
    poseActionsByPlayer.set(a.playerId, arr);
  }
  const poseReceivesByPlayer = new Map<string, PoseReceiveInput[]>();
  for (const rw of poseReceives) {
    const arr = poseReceivesByPlayer.get(rw.playerId) ?? [];
    arr.push(rw);
    poseReceivesByPlayer.set(rw.playerId, arr);
  }

  // NOTE: the per-frame players array below is also named `fps`
  // (pre-existing); the rate variable is fpsRate to avoid a
  // shadowing TDZ crash (fixed 2026-11-02 after a failed export).
  const fpsRate = opts.fps ?? 10;
  const frames: TimelineFrame[] = [];
  const lastHeading = new Map<string, number>();
  const lastFacing = new Map<string, number>();
  let prevFrame: TimelineFrame | null = null;
  const nFrames = Math.round((opts.endSec - opts.startSec) * fpsRate) + 1;
  for (let i = 0; i < nFrames; i++) {
    const ft = Math.round((opts.startSec + i / fpsRate) * fpsRate) / fpsRate;
    const [s0, s1, f] = bracket(ft);
    const lerp = (a: number, b: number) => a + (b - a) * f;
    const ball = {
      x: lerp(s0.ballX, s1.ballX) - 55,
      y: lerp(s0.ballH ?? 0.11, s1.ballH ?? 0.11),
      z: lerp(s0.ballY, s1.ballY) - 34,
    };
    const fps: TimelineFramePlayer[] = [];
    // Pose v1 inputs for this frame (base fields first, pose second).
    const poseInputs: PosePlayerInput[] = [];
    const base: { id: string; team: string; x: number; z: number; speed: number; heading: number; energy: number; state: string | null; role: string | null; action: PoseActionInput | undefined }[] = [];
    for (const p0 of s0.players) {
      const p1 = s1.players.find((x) => x.name === p0.name) ?? p0;
      const x = lerp(p0.x, p1.x) - 55;
      const z = lerp(p0.y, p1.y) - 34;
      const id = idOf.get(`${p0.side}:${p0.name}`) ?? p0.name;
      let speed = 0;
      let heading = lastHeading.get(id) ?? 0;
      if (prevFrame) {
        const prev = prevFrame.players.find((x) => x.id === id);
        if (prev) {
          const dx = x - prev.x, dz = z - prev.z;
          speed = Math.hypot(dx, dz) * fpsRate;
          if (speed > 0.05) {
            heading = (Math.atan2(dz, dx) * 180) / Math.PI;
            lastHeading.set(id, heading);
          }
        }
      }
      // Pose action covering this frame (latest event wins); the
      // `anim` label keeps the old 0.9 s window, the pose window is
      // the full clip duration (draft §1.3/§2.2.1).
      const action = (poseActionsByPlayer.get(id) ?? []).find((a) =>
        a.eventT <= ft && ft < a.eventT + a.dur);
      poseInputs.push({
        id, team: codeOf(p0.side), x, z,
        speed: Math.round(speed * 100) / 100,
        heading: Math.round(heading * 100) / 100,
        energy: Math.round(lerp(p0.energy ?? 100, p1.energy ?? 100)),
        state: p0.state ?? null, role: p0.role ?? null,
        position: p0.position, isGK: p0.position === "GK",
      });
      base.push({
        id, team: codeOf(p0.side), x, z, speed, heading,
        energy: Math.round(lerp(p0.energy ?? 100, p1.energy ?? 100)),
        state: p0.state ?? null, role: p0.role ?? null, action,
      });
    }
    // Carrier for facing rule 3: snapshot carrier (earlier snapshot
    // wins), mapped through idOf via the possessing side.
    const carrierName = s0.carrier ?? s1.carrier ?? null;
    const carrierId = carrierName
      ? (idOf.get(`${s0.possession}:${carrierName}`) ?? null) : null;
    const frameActions: PoseActionInput[] = [];
    const frameReceives: PoseReceiveInput[] = [];
    for (const p of poseInputs) {
      const a = (poseActionsByPlayer.get(p.id) ?? []).find((x) =>
        x.eventT <= ft && ft < x.eventT + x.dur);
      if (a) frameActions.push(a);
      for (const rw of poseReceivesByPlayer.get(p.id) ?? []) {
        if (ft >= rw.t0 && ft <= rw.t1) frameReceives.push(rw);
      }
    }
    const poseOut = computePoseFrame({
      t: ft, ball, carrierId, homeCode,
      players: poseInputs, actions: frameActions, receives: frameReceives,
      lastFacing,
    });
    for (const b of base) {
      const po = poseOut.get(b.id)!;
      const anim = b.action && b.action.clip && ft <= b.action.eventT + 0.9
        ? b.action.clip : loco(b.speed);
      fps.push({
        id: b.id,
        team: b.team,
        x: Math.round(b.x * 100) / 100,
        z: Math.round(b.z * 100) / 100,
        speed_m_s: Math.round(b.speed * 100) / 100,
        heading_deg: Math.round(b.heading * 100) / 100,
        anim,
        energy: b.energy,
        state: b.state,
        role: b.role,
        facing_deg: po.facing_deg,
        head_deg: po.head_deg,
        pose: po.pose,
        pose_t: po.pose_t,
      });
    }
    const frame: TimelineFrame = {
      t: ft,
      phase: s0.phase ?? null,
      ball: {
        x: Math.round(ball.x * 100) / 100,
        y: Math.round(ball.y * 100) / 100,
        z: Math.round(ball.z * 100) / 100,
      },
      players: fps,
    };
    frames.push(frame);
    prevFrame = frame;
  }

  return {
    meta: {
      version: "timeline-v1",
      kind: "ENGINE_OUTPUT",
      source: "engine",
      pitch_m: { length: 110, width: 68.95 },
      coord_note: "viewer-3d sim metres: x=length -55..55, z=width -34.5..34.5, y=0 ground; sim pitch 110x68 mapped by demoX=simX-55, demoZ=simY-34",
      tick_hz: fpsRate,
      duration_s: Math.round((opts.endSec - opts.startSec) * 10) / 10,
      teams: { home: homeCode, away: awayCode },
      window: { startSec: opts.startSec, endSec: opts.endSec },
      gauge_v3: { full: [75, 100], normal: [50, 75], tired: [25, 50], exhausted: [0, 25] },
      notes: "Flight arcs are chords between 1-sec snapshots (v1 limitation). Pose v1: slide clip claimed for slide tackles only (standing tackles use locomotion + procedural lean); no GK-dive/head-scan clip is claimed (B7 deferred); unmapped actions use locomotion or BLANK.",
      // Pose v1 (design-pose-model-DRAFT.md v2): per-frame pose fields
      // + the heuristics behind them, so no consumer mistakes an
      // estimate for a measurement.
      pose: {
        version: "pose-v1",
        fields: "facing_deg (body direction, deg, 0=+x), head_deg (= facing_deg in v1, B6), pose (flattened enum §2.2.1), pose_t (0..1 progress in the action clip, null otherwise)",
        facing_rules: "§1.5: GK near ball (<20 m PROVISIONAL) faces ball; pass faces lead point in the first 0.5 s; moving faces travel; standing carrier faces opponent goal; standing defender/GK faces ball; standing MF/FW keeps last facing",
        slide_rule: "sim emits one tackle event with no slide flag — slide iff tackler speed around the event >= 5.0 m/s (PROVISIONAL); standing tackle = locomotion + procedural lean, never the slide clip",
        receive_rule: "receiver = teammate nearest the pass lead point; window [arrival-0.3, arrival+0.7] s, arrival = event + dist/20",
        sprint_threshold_m_s: SPRINT_M_S,
        gk_near_ball_m: GK_NEAR_BALL_M,
        slide_speed_m_s: SLIDE_SPEED_M_S,
        open: "no header events exist in the sim (pose header never fires); GK dive deferred outright (B7); head_deg is not independent gaze (B6); sprint 6.0 m/s and GK-near 20 m are PROVISIONAL",
      },
    },
    players,
    events,
    frames,
    stats: buildStatsReport(r),
  };
}
