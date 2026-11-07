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
//     NEVER a claimed clip that does not exist: no slide clip,
//     no GK dive clip, no head-scan, no side/back-receive, no
//     hands-on-hips idle. GK dive frames use locomotion + state.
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
};

function loco(speed: number): string {
  if (speed > 4) return "RUN IN PLACE.fbx";
  if (speed > 0.5) return "WALK IN PLACE.fbx";
  return "Idle.fbx";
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
    const clip = CLIP[action];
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
  // NOTE: the per-frame players array below is also named `fps`
  // (pre-existing); the rate variable is fpsRate to avoid a
  // shadowing TDZ crash (fixed 2026-11-02 after a failed export).
  const fpsRate = opts.fps ?? 10;
  const frames: TimelineFrame[] = [];
  const lastHeading = new Map<string, number>();
  let prevFrame: TimelineFrame | null = null;
  // Pre-index clip-window events by player (same order as events,
  // which is sorted by t): identical first-match results as the
  // old events.find scan, but a full-match export stays fast.
  const eventsByPlayer = new Map<string, typeof events>();
  for (const ev of events) {
    if (!ev.player) continue;
    const arr = eventsByPlayer.get(ev.player) ?? [];
    arr.push(ev);
    eventsByPlayer.set(ev.player, arr);
  }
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
      // Clip windows: a pass/dribble/tackle event shows its clip
      // for [event time, event time + 0.9 s).
      const active = (eventsByPlayer.get(id) ?? []).find((ev) =>
        ev.anim !== "BLANK" && ev.t <= ft && ft <= ev.t + 0.9);
      fps.push({
        id,
        team: codeOf(p0.side),
        x: Math.round(x * 100) / 100,
        z: Math.round(z * 100) / 100,
        speed_m_s: Math.round(speed * 100) / 100,
        heading_deg: Math.round(heading * 100) / 100,
        anim: active ? active.anim : loco(speed),
        energy: Math.round(lerp(p0.energy ?? 100, p1.energy ?? 100)),
        state: p0.state ?? null,
        role: p0.role ?? null,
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
      notes: "Flight arcs are chords between 1-sec snapshots (v1 limitation). No slide/GK-dive/head-scan/side-back-receive/hands-on-hips clip is claimed; unmapped actions use locomotion or BLANK.",
    },
    players,
    events,
    frames,
    stats: buildStatsReport(r),
  };
}
