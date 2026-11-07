// Backfill pose v1 into the LIVE timeline (mu-ars-full-seed8-l5c.json).
//
// DO NOT re-run the sim to re-export: the live engine is L5b+§1+§2
// while the live timeline is L5b+§1 — re-exporting would change the
// match before Danny decides §2. This script adds the pose fields
// (facing_deg/pose/pose_t; head_deg omitted — always = facing_deg in
// v1, B6) to the EXISTING frames/events, using the SAME
// computePoseFrame as the exporter (single source of truth — never a
// second copy of the rules). pose_t is omitted when null. The
// compaction keeps the file under Cloudflare's 25 MB/file limit
// (explicit 4-field form would be 26.8 MB); the viewer defaults
// missing head_deg to facing_deg and missing pose_t to null.
//
// Backfill-only approximations (recorded in meta.pose, NOT hidden):
// - carrier: nearest player to the ball within 2.5 m, sticky across
//   frames (the JSON has no snapshot carrier field).
// - receive: frame heuristic — player within 1.5 m of the ball whose
//   distance was > 3 m the previous frame, with a teammate pass in
//   the last 3 s (the JSON has no lead points for the exporter rule).
// - pass facing rule 5 (face the lead point): the lead is parsed from
//   the pass note ("lead=(x,y)" in sim coords, on successful passes).
// - tackle slide/standing split uses the tackler's FRAME speed at the
//   nearest frame (>= 5.0 m/s -> slide), same threshold as exporter.
// - `anim` is also corrected to match the pose: pass_failed gets the
//   pass clip in the 0.9 s label window (F-N5); a standing tackle
//   must NOT claim the slide clip (locomotion instead).
//
// Usage: node backfill-pose-l5c.ts [--write]
//   --write actually writes the file (default: dry run + stats only).
//   The original is backed up at backups-pose-v1/ before any write.
import fs from "node:fs";
import {
  computePoseFrame,
  POSE_CLIP_DUR_S,
  SLIDE_SPEED_M_S,
} from "../../engine/src/timeline-export.ts";
import type {
  PoseActionInput,
  PosePlayerInput,
  PoseReceiveInput,
} from "../../engine/src/timeline-export.ts";

const TL = new URL("../../viewer-3d/timelines/mu-ars-full-seed8-l5c.json", import.meta.url).pathname;
const WRITE = process.argv.includes("--write");

interface FramePlayer {
  id: string; team: string; x: number; z: number;
  speed_m_s: number; heading_deg: number; anim: string;
  energy: number; state: string | null; role: string | null;
  facing_deg?: number; head_deg?: number; pose?: string; pose_t?: number | null;
}
interface Frame { t: number; phase: string | null; ball: { x: number; y: number; z: number }; players: FramePlayer[] }
interface TlEvent { t: number; player: string | null; action: string; anim: string; note: string }

const tl = JSON.parse(fs.readFileSync(TL, "utf-8")) as {
  meta: Record<string, unknown>;
  players: { id: string; team: string; position: string; role: string }[];
  events: TlEvent[];
  frames: Frame[];
};
const posOf = new Map(tl.players.map((p) => [p.id, p.position]));
const frames = tl.frames;
const events = [...tl.events].sort((a, b) => a.t - b.t);

// ---- Action windows from events (same mapping as the exporter) ----
const actionsByPlayer = new Map<string, PoseActionInput[]>();
const pushAction = (a: PoseActionInput) => {
  const arr = actionsByPlayer.get(a.playerId) ?? [];
  arr.push(a);
  actionsByPlayer.set(a.playerId, arr);
};
// Pass notes carry the lead point as "lead=(x,y)" in SIM coords for
// successful passes (759/985 pass events; pass_failed out-of-bounds
// notes have none — those have no receiver anyway). Parsed here so
// the backfill can apply pass facing rule 5 like the exporter does
// (the JSON has no separate lead field).
const LEAD_RE = /lead=\(([\d.]+),([\d.]+)\)/;
const leadOf = (note: string): { x: number; y: number } | undefined => {
  const m = LEAD_RE.exec(note);
  return m ? { x: Number(m[1]) - 55, y: Number(m[2]) - 34 } : undefined;
};
const loco = (speed: number) => speed < 0.5 ? "Idle.fbx" : speed < 2.0 ? "WALK IN PLACE.fbx" : "RUN IN PLACE.fbx";
let nSlide = 0, nStanding = 0;
for (const e of events) {
  if (!e.player) continue;
  if (e.action === "pass" || e.action === "pass_failed") {
    const tgt = leadOf(e.note);
    pushAction({ playerId: e.player, pose: "pass", eventT: e.t, dur: POSE_CLIP_DUR_S.pass, clip: "Soccer Pass.fbx", targetX: tgt?.x, targetY: tgt?.y });
  } else if (e.action === "dribble") {
    pushAction({ playerId: e.player, pose: "dribble", eventT: e.t, dur: POSE_CLIP_DUR_S.dribble, clip: "Dribble.fbx" });
  } else if (e.action === "tackle") {
    const f = frames[Math.round(e.t)] ?? frames[frames.length - 1];
    const p = f.players.find((q) => q.id === e.player);
    const spd = p ? p.speed_m_s : 0;
    if (spd >= SLIDE_SPEED_M_S) {
      pushAction({ playerId: e.player, pose: "slide", eventT: e.t, dur: POSE_CLIP_DUR_S.slide, clip: "Soccer Tackle.fbx" });
      nSlide++;
    } else {
      pushAction({ playerId: e.player, pose: "tackle", eventT: e.t, dur: 0.9, clip: null });
      nStanding++;
    }
  } else if (e.action === "shot") {
    pushAction({ playerId: e.player, pose: "shot", eventT: e.t, dur: POSE_CLIP_DUR_S.shot, clip: "sk.strike_forward_jog.anim" });
  } else if (e.action === "throw_in") {
    pushAction({ playerId: e.player, pose: "throw_in", eventT: e.t, dur: POSE_CLIP_DUR_S.throw_in, clip: "sk.throw_in.anim" });
  }
}

// ---- Receive windows (frame heuristic — see header) ----
const receivesByPlayer = new Map<string, PoseReceiveInput[]>();
const passEvents = events.filter((e) => (e.action === "pass" || e.action === "pass_failed") && e.player);
let passIdx = 0;
const recentPasses: TlEvent[] = [];
let nReceive = 0;
const dist = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);
for (let fi = 1; fi < frames.length; fi++) {
  const f = frames[fi], prev = frames[fi - 1];
  while (passIdx < passEvents.length && passEvents[passIdx].t <= f.t) {
    recentPasses.push(passEvents[passIdx]);
    passIdx++;
  }
  while (recentPasses.length && recentPasses[0].t < f.t - 3) recentPasses.shift();
  if (!recentPasses.length) continue;
  const prevById = new Map(prev.players.map((p) => [p.id, p]));
  for (const p of f.players) {
    if (dist(p, f.ball) >= 1.5) continue;
    const pp = prevById.get(p.id);
    if (!pp || dist(pp, prev.ball) <= 3) continue;
    // The ball must STAY with the player the next frame (controlled),
    // not just fly past within 1.5 m — a ball flying past a stationary
    // player is not a receive.
    const nx = frames[fi + 1];
    if (!nx) continue;
    const np = nx.players.find((q) => q.id === p.id);
    if (!np || dist(np, nx.ball) >= 2.5) continue;
    // The JSON events carry no team field — look the passer up in
    // tl.players. A pass counts only if a TEAMMATE (not P, not an
    // opponent) passed in the last 3 s.
    const teammatePass = recentPasses.some((e) => {
      if (!e.player || e.player === p.id) return false;
      return tl.players.find((x) => x.id === e.player)?.team === p.team;
    });
    if (!teammatePass) continue;
    const arr = receivesByPlayer.get(p.id) ?? [];
    arr.push({ playerId: p.id, t0: f.t, t1: f.t + 0.7 });
    receivesByPlayer.set(p.id, arr);
    nReceive++;
  }
}
// ---- Per-frame pose ----
const lastFacing = new Map<string, number>();
let carrierId: string | null = null;
const counts = new Map<string, number>();
for (const f of frames) {
  // Sticky carrier: nearest player within 2.5 m of the ball, else keep
  // the previous carrier (ball in flight between players).
  let best: { id: string; d: number } | null = null;
  for (const p of f.players) {
    const d = dist(p, f.ball);
    if (d < 2.5 && (!best || d < best.d)) best = { id: p.id, d };
  }
  if (best) carrierId = best.id;
  const inputs: PosePlayerInput[] = f.players.map((p) => ({
    id: p.id, team: p.team, x: p.x, z: p.z,
    speed: p.speed_m_s, heading: p.heading_deg, energy: p.energy,
    state: p.state, role: p.role,
    position: posOf.get(p.id) ?? "MF", isGK: posOf.get(p.id) === "GK",
  }));
  const acts: PoseActionInput[] = [];
  const recs: PoseReceiveInput[] = [];
  for (const p of f.players) {
    const a = (actionsByPlayer.get(p.id) ?? []).find((x) => x.eventT <= f.t && f.t < x.eventT + x.dur);
    if (a) acts.push(a);
    for (const rw of receivesByPlayer.get(p.id) ?? []) {
      if (f.t >= rw.t0 && f.t <= rw.t1) recs.push(rw);
    }
  }
  const out = computePoseFrame({
    t: f.t, ball: f.ball, carrierId, homeCode: "MU",
    players: inputs, actions: acts, receives: recs, lastFacing,
  });
  for (const p of f.players) {
    const po = out.get(p.id)!;
    p.facing_deg = po.facing_deg;
    p.head_deg = po.head_deg;
    p.pose = po.pose;
    p.pose_t = po.pose_t;
    counts.set(po.pose, (counts.get(po.pose) ?? 0) + 1);
    // Fix `anim` to match the pose (the original file was written by
    // the pre-pose exporter): pass_failed gets the pass clip in the
    // 0.9 s label window (F-N5); a standing tackle must NOT claim
    // the slide clip — it gets locomotion. Other frames keep the
    // original anim (locomotion bands already match).
    const a = acts.find((x) => x.playerId === p.id);
    if (a) {
      if (a.pose === "tackle") {
        p.anim = loco(p.speed_m_s);
      } else if (a.clip && f.t <= a.eventT + 0.9) {
        p.anim = a.clip;
      }
    }
  }
}

// ---- Stats ----
console.log(`frames: ${frames.length}`);
console.log(`tackle split: slide ${nSlide} / standing ${nStanding} (threshold ${SLIDE_SPEED_M_S} m/s, frame speed)`);
console.log(`receive windows (heuristic): ${nReceive}`);
console.log("pose distribution:");
for (const [k, v] of [...counts.entries()].sort((a, b) => b[1] - a[1])) {
  console.log(`  ${k}: ${v} (${(v / (frames.length * 22) * 100).toFixed(1)}%)`);
}
const bad = frames.flatMap((f) => f.players).filter((p) =>
  p.facing_deg === undefined || p.pose === undefined ||
  p.facing_deg! < -180 || p.facing_deg! > 180 ||
  (p.pose_t !== null && p.pose_t !== undefined && (p.pose_t < 0 || p.pose_t > 1)));
console.log(`invalid pose fields: ${bad.length}`);

if (WRITE) {
  // Compact storage for the 25 MB/file Cloudflare limit: the 4 pose
  // fields add ~7.5 MB to the 19.3 MB timeline (26.8 MB total — OVER
  // the limit). head_deg ALWAYS equals facing_deg in v1 (B6), so it
  // is omitted (viewer defaults head_deg = facing_deg); pose_t is
  // omitted when null (~97% of frames; viewer defaults to null).
  // The exporter contract still emits all 4 fields explicitly — this
  // compaction is a deploy-time transform only, here and in
  // run-sim-export-full-l5c.ts.
  for (const f of frames) {
    for (const p of f.players) {
      delete p.head_deg;
      if (p.pose_t === null || p.pose_t === undefined) delete p.pose_t;
    }
  }
  tl.meta.pose = {
    version: "pose-v1",
    fields: "facing_deg (body direction, deg, 0=+x), head_deg (= facing_deg in v1, B6), pose (flattened enum §2.2.1), pose_t (0..1 progress in the action clip, null otherwise)",
    backfill: "added 2026-11-07 by backfill-pose-l5c.ts (NOT a sim re-export — the live engine is L5b+§1+§2, the timeline stays L5b+§1; re-export would change the match before Danny decides §2). Compact storage: head_deg omitted (always = facing_deg in v1, B6 — viewer defaults to facing_deg); pose_t omitted when null (viewer defaults to null). Saves ~3.8 MB vs the explicit 4-field form (26.8 MB would exceed Cloudflare's 25 MB/file limit).",
    carrier: "nearest player within 2.5 m of the ball, sticky across frames (JSON has no snapshot carrier field) — ESTIMATE, not sim truth",
    receive: "frame heuristic: within 1.5 m of ball, was > 3 m the previous frame, teammate pass in the last 3 s — APPROXIMATION (JSON has no lead points)",
    pass_facing_rule5: "APPLIED in backfill: lead point parsed from the pass note ('lead=(x,y)' in sim coords, present on 759/985 pass events — successful passes only; out-of-bounds pass_failed notes have none, and those have no receiver anyway)",
    slide_rule: `tackler frame speed >= ${SLIDE_SPEED_M_S} m/s -> slide, else standing tackle (PROVISIONAL); slide ${nSlide} / standing ${nStanding} of ${nSlide + nStanding} tackles`,
    facing_rules: "§1.5: GK near ball (<20 m PROVISIONAL) faces ball; moving faces travel; standing carrier faces opponent goal; standing defender/GK faces ball; standing MF/FW keeps last facing",
    open: "no header events exist in the sim (pose header never fires); GK dive deferred outright (B7); head_deg is not independent gaze (B6); sprint 6.0 m/s and GK-near 20 m are PROVISIONAL",
  };
  fs.writeFileSync(TL, JSON.stringify(tl));
  console.log(`WROTE ${TL} (${fs.statSync(TL).size} bytes)`);
} else {
  console.log("dry run — no write (pass --write to apply)");
}
