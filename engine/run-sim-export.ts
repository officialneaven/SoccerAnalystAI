// Sim-to-viewer export (scratch tool, NOT engine core):
// runs one full 90-min MU vs Arsenal sim (seed 42), exports a ~60s
// window around the first goal (else the opening 60s) to a
// viewer-3d timeline JSON, then post-processes it into the exact
// shape demo-timeline.js reads (segment-relative t starting at 0,
// display ids, jersey/role/position fields, tracking-threshold anims).
// Does NOT modify src/ or test/. Does NOT write to any stats DB.
import { Sim } from "./src/sim.ts";
import { loadFixture } from "./src/fixtures.ts";
import { exportTimeline } from "./src/timeline-export.ts";
import type { MatchConfig } from "./src/types.ts";
import fs from "node:fs";

const fixture = loadFixture(
  new URL("./fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
const config: MatchConfig = {
  seed: 42,
  matchDurationSeconds: 5400,
  ticksPerSecond: 30,
  engineVersion: "0.7.0",
  datasetVersion: "fm84-2026-07-03",
  tacticVersion: "4-2-3-1-placeholder",
};
const r = new Sim(fixture.home, fixture.away, config).run();
console.log(`score ${r.scoreHome}-${r.scoreAway}`);

const goals = r.events
  .filter((e) => e.type === "goal")
  .sort((a, b) => (a.tSec ?? 0) - (b.tSec ?? 0));
console.log("goals:", goals.map((g) => `${g.tSec}s team=${g.team} scorer=${g.player} detail=${g.detail ?? ""}`).join(" | ") || "none");
const typeCounts = new Map<string, number>();
for (const e of r.events) typeCounts.set(e.type, (typeCounts.get(e.type) ?? 0) + 1);
console.log("event types (full match):", [...typeCounts.entries()].map(([k, v]) => `${k}=${v}`).join(" "));
const snaps = r.snapshots;
const withH = snaps.filter((s) => s.ballH !== undefined).length;
console.log(`snapshots: ${snaps.length}, with ballH: ${withH}, first ballH: ${snaps[0]?.ballH}`);
console.log("snapshot player keys:", Object.keys(snaps[0].players[0]).join(","));
console.log("snapshot phases:", [...new Set(snaps.map((s) => s.phase))].join(", "));

// Window: 30s before -> 30s after the FIRST goal; else opening 60s.
let startSec: number;
let endSec: number;
let windowBasis: string;
if (goals.length) {
  const gt = goals[0].tSec ?? 0;
  startSec = Math.max(0, Math.round((gt - 30) * 10) / 10);
  endSec = startSec + 60;
  if (endSec > 5400) { endSec = 5400; startSec = 5340; }
  windowBasis = `first goal at ${gt}s (${goals[0].team} ${goals[0].player})`;
} else {
  startSec = 0;
  endSec = 60;
  windowBasis = "no goals in this run, opening 60s";
}
console.log(`window: ${startSec}-${endSec}s (${windowBasis})`);

const exp = exportTimeline(r, { startSec, endSec, homeCode: "MU", awayCode: "ARS" });
console.log(`exported frames: ${exp.frames.length}, events in window: ${exp.events.length}`);
const winTypes = new Map<string, number>();
for (const e of exp.events) winTypes.set(e.action, (winTypes.get(e.action) ?? 0) + 1);
console.log("event types (window):", [...winTypes.entries()].map(([k, v]) => `${k}=${v}`).join(" "));

// ---- Post-processing into viewer shape ----
// 1. Display ids: exporter ids (MU_GK, MU_DC1, ...) -> MU_<num>_<Surname>.
//    Numbers are DISPLAY numbering by line in fixture order
//    (GK=1, DF=2-5, MF=6-7, FW/AM=8-11), NOT real shirt numbers
//    (the fixture carries no jersey numbers).
const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const surnameOf = (name: string) => {
  const parts = name.trim().split(/\s+/);
  const rest = parts.length > 1 ? parts.slice(1).join("") : parts[0];
  return fold(rest);
};
const lineOf = (pos: string) => pos === "GK" ? "GK" : ["DR", "DC", "DL"].includes(pos) ? "DF" : ["DM", "MC"].includes(pos) ? "MF" : "FW";
interface FixturePlayer { name: string; position: string }
const displayByTeam: Record<string, { num: number; surname: string; name: string; position: string }[]> = {};
for (const [side, code] of [["home", "MU"], ["away", "ARS"]] as const) {
  // Display numbering restarts per team (GK=1, DF=2-5, MF=6-7, FW=8-11).
  const nextNum: Record<string, number> = { GK: 1, DF: 2, MF: 6, FW: 8 };
  const list: { num: number; surname: string; name: string; position: string }[] = [];
  const counters: Record<string, number> = {};
  for (const p of (fixture as unknown as Record<string, { players: FixturePlayer[] }>)[side].players) {
    const n = (counters[p.position] ?? 0) + 1;
    counters[p.position] = n;
    const line = lineOf(p.position);
    const num = line === "GK" ? 1 : nextNum[line]++;
    list.push({ num, surname: surnameOf(p.name), name: p.name, position: p.position });
  }
  displayByTeam[code] = list;
}
// Map exporter id -> display record, walking exported players in order
// and matching the n-th player of each position to the n-th fixture
// player of that position (same order the exporter counted in).
const idMap = new Map<string, { displayId: string; team: string; jersey: string; role: string; position: string; name: string }>();
for (const code of ["MU", "ARS"]) {
  const seen: Record<string, number> = {};
  for (const p of exp.players.filter((x) => x.team === code)) {
    const m = p.id.match(new RegExp(`^${code}_(.+?)(\\d*)$`));
    const rawPos = m ? m[1] : "";
    const pos = rawPos === "GK" ? "GK" : rawPos;
    const n = (seen[pos] ?? 0) + 1;
    seen[pos] = n;
    const rec = displayByTeam[code].filter((d) => d.position === pos)[n - 1];
    if (!rec) throw new Error(`no fixture player for ${p.id}`);
    const displayId = `${code}_${rec.num}_${rec.surname}`;
    idMap.set(p.id, { displayId, team: code, jersey: String(rec.num), role: pos === "GK" ? "goalkeeper" : "player", position: pos, name: rec.name });
  }
}
console.log("id map:");
for (const [k, v] of idMap) console.log(`  ${k} -> ${v.displayId} (pos ${v.position}, jersey ${v.jersey}, ${v.name})`);

// 2. Shift t to segment-relative, remap ids, recompute locomotion anims
//    with tracking thresholds (<0.5 Idle, 0.5-2.0 WALK, >2.0 RUN);
//    event clips (Pass/Dribble/Tackle) are kept as the exporter set them.
const ACTION_CLIPS = new Set(["Soccer Pass.fbx", "Dribble.fbx", "Soccer Tackle.fbx"]);
const loco = (speed: number) => speed < 0.5 ? "Idle.fbx" : speed <= 2.0 ? "WALK IN PLACE.fbx" : "RUN IN PLACE.fbx";
const shift = (t: number) => Math.round((t - startSec) * 10) / 10;
const frames = exp.frames.map((f) => {
  if (!f.ball) throw new Error("sim frame without ball — must never happen");
  return {
    t: shift(f.t),
    phase: f.phase,
    ball: f.ball,
    players: f.players.map((p) => {
      const m = idMap.get(p.id);
      if (!m) throw new Error(`unmapped frame player ${p.id}`);
      return {
        id: m.displayId, team: m.team, x: p.x, z: p.z,
        speed_m_s: p.speed_m_s, heading_deg: p.heading_deg,
        anim: ACTION_CLIPS.has(p.anim) ? p.anim : loco(p.speed_m_s),
        energy: p.energy, state: p.state, role: p.role,
      };
    }),
  };
});
const events = exp.events.map((e) => ({
  t: shift(e.t),
  player: e.player ? (idMap.get(e.player)?.displayId ?? e.player) : null,
  action: e.action,
  anim: e.anim,
  note: e.note,
}));
const players = [...idMap.values()].map((m, i) => ({
  id: m.displayId, team: m.team, jersey: m.jersey, role: m.role,
  position: m.position, name: m.name, track_id: i + 1,
}));
const fmtClock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const mm = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const scorerDisplay = (() => {
  if (!goals[0] || !goals[0].player) return null;
  const code = goals[0].team === "home" ? "MU" : "ARS";
  const rec = displayByTeam[code].find((d) => d.name === goals[0].player);
  return rec ? `${code}_${rec.num}_${rec.surname}` : null;
})();
const firstGoal = goals[0] ? {
  tSec: goals[0].tSec, matchMinute: goals[0].tSec !== undefined ? mm(goals[0].tSec) : null,
  team: goals[0].team, scorer: goals[0].player, scorerDisplayId: scorerDisplay,
} : null;

const out = {
  meta: {
    version: "timeline-v1",
    kind: "SIMULATED_NOT_REAL_DATA",
    title: `MU vs Arsenal — Mô phỏng (engine 0.7.0, seed 42) — phút ${mm(startSec)}–${mm(endSec)}`,
    source: `engine sim: fixtures-mu-vs-arsenal.json (FM84 2026-07-03), seed 42, run 2026-10-31, window ${startSec}-${endSec}s`,
    simulation_note: "MÔ PHỎNG — KHÔNG PHẢI TRẬN THẬT: trận đấu do engine 0.7.0 mô phỏng từ fixture FM84 (seed 42). Vị trí đội hình, số áo hiển thị và anim suy bằng logic, xem meta.fabrication. KHÔNG đưa output này vào CSDL số liệu thật.",
    pitch_m: { length: 110, width: 68.95 },
    coord_note: "viewer-3d sim metres: x=length -55..55, z=width -34.5..34.5, y=sim ball height; sim pitch 110x68 mapped by demoX=simX-55, demoZ=simY-34",
    tick_hz: 10,
    duration_s: Math.round((endSec - startSec) * 10) / 10,
    teams: { home: "MU", away: "ARS" },
    window: { startSec, endSec, matchMinutes: `${mm(startSec)}-${mm(endSec)}`, basis: windowBasis },
    firstGoal,
    finalScore: `${r.scoreHome}-${r.scoreAway}`,
    ball_y: withH === snaps.length ? "sim ballH (real sim ball height, per snapshot)" : `sim ballH where present, exporter fallback 0.11 (snapshots with ballH: ${withH}/${snaps.length})`,
    fabrication: {
      positions: "fixture positions GK/DR/DC/DL/DM/MC/AMC/AML/AMR/STC from fixtures-mu-vs-arsenal.json, shown as squad position headers; these are formation slots, NOT measured real-match positions",
      numbers: "DISPLAY numbering 1-11 assigned by line in fixture order (GK=1, DF=2-5, MF=6-7, FW/AM=8-11) because the fixture carries no jersey numbers; NOT real shirt numbers",
      ids: "display ids TEAM_<num>_<Surname> (surname = name minus first token, ASCII-folded); full real names kept in the name field",
      anim: "locomotion recomputed from frame speed with tracking thresholds (<0.5 Idle, 0.5-2.0 WALK IN PLACE, >2.0 RUN IN PLACE); event clips (Soccer Pass/Dribble/Tackle) kept from the exporter for [event, event+0.9s)",
      coords: "ball flight arcs are chords between 1-sec snapshots (exporter v1 limitation); player motion linearly interpolated between 1-sec snapshots",
      track_id: "sequential display order only (1-22); NOT a SoccerTrack track id. player_id omitted: the sim has no tracking identity",
      energy: "per-frame energy is real sim energy (exporter), but the demo squad strip shows DEMO_LEVELS cycling, not frame energy (pre-existing demo behavior)",
    },
    gauge_v3: { full: [75, 100], normal: [50, 75], tired: [25, 50], exhausted: [0, 25] },
  },
  players,
  events,
  frames,
  stats: exp.stats,
};

const outName = `mu-ars-sim-seed42-${startSec}-${endSec}.json`;
const outPath = new URL(`../viewer-3d/timelines/${outName}`, import.meta.url).pathname;
fs.writeFileSync(outPath, JSON.stringify(out));
console.log(`wrote ${outPath} (${fs.statSync(outPath).size} bytes)`);
console.log(`frames: ${frames.length}, players: ${players.length}, events: ${events.length}`);
console.log(`ball null frames: ${frames.filter((f) => !f.ball).length}`);
console.log(`frame t range: ${frames[0].t}..${frames[frames.length - 1].t}, duration_s: ${out.meta.duration_s}`);
