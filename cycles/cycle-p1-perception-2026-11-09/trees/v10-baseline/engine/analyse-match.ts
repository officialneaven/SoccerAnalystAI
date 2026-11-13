// Deep analysis of ONE simulated match, from the event log only
// (spec rule: analytics never re-implement sim behaviour).
// Usage: node analyse-match.ts [fixtureFile] [seed]
// Default: MU 3-4-2-1 vs Arsenal, seed 100, 90 min.
import { Sim } from "./src/sim.ts";
import { analyse } from "./src/analytics.ts";
import { loadFixture } from "./src/fixtures.ts";

const fixtureFile = process.argv[2] ?? "./fixtures-mu-3421-vs-arsenal.json";
const seed = Number(process.argv[3] ?? 100);
const fixture = loadFixture(
  new URL(fixtureFile, import.meta.url).pathname,
);
const r = new Sim(fixture.home, fixture.away, {
  seed,
  matchDurationSeconds: 5400,
  ticksPerSecond: 30,
  engineVersion: "0.7.0",
  datasetVersion: "fm84-2026-07-03",
  tacticVersion: fixtureFile.includes("3421") ? "3-4-2-1-variant" : "4-2-3-1-baseline",
}).run();
const a = analyse(r);
const clock = (tick: number) => {
  const s = Math.floor(tick / 30);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};
console.log(`=== ${r.manifest.homeClub} ${r.scoreHome}-${r.scoreAway} ${r.manifest.awayClub} | seed ${seed} | 90 phút | ${r.events.length} events ===`);
console.log(`MU: sút ${a.home.shots} xG ${a.home.xgSum.toFixed(2)} chuyền ${a.home.passes}/${a.home.passes + a.home.passesFailed} (${Math.round(a.home.passCompletion! * 100)}%) | ARS: sút ${a.away.shots} xG ${a.away.xgSum.toFixed(2)} chuyền ${a.away.passes}/${a.away.passes + a.away.passesFailed} (${Math.round(a.away.passCompletion! * 100)}%)`);

// Per-player stats from events
type PS = { team: string; pos: string; pass: number; fail: number; shots: number; goals: number; tackles: number };
const ps = new Map<string, PS>();
const posOf = new Map<string, string>();
for (const side of ["home", "away"] as const) {
  for (const p of (side === "home" ? fixture.home : fixture.away).players) posOf.set(p.name, p.position);
}
for (const e of r.events) {
  if (!e.player) continue;
  const s = ps.get(e.player) ?? { team: e.team ?? "", pos: posOf.get(e.player) ?? "?", pass: 0, fail: 0, shots: 0, goals: 0, tackles: 0 };
  if (e.type === "pass") s.pass++;
  if (e.type === "pass_failed") s.fail++;
  if (e.type === "shot") s.shots++;
  if (e.type === "goal") s.goals++;
  if (e.type === "tackle") s.tackles++;
  ps.set(e.player, s);
}
console.log("\n--- Per-player (chỉ cầu thủ có event) ---");
for (const [name, s] of [...ps.entries()].sort((a, b) => (b[1].pass + b[1].fail + b[1].shots) - (a[1].pass + a[1].fail + a[1].shots))) {
  console.log(`${s.team === "home" ? "MU " : "ARS"} ${name} (${s.pos}): chuyền ${s.pass}/${s.pass + s.fail} sút ${s.shots} bàn ${s.goals} tackle ${s.tackles}`);
}

// Possession sequences: split on kickoff / possession_change / goal
type Seq = { team: string; start: number; end: number; passes: number; shots: number; goals: number; endReason: string };
const seqs: Seq[] = [];
let cur: Seq | null = null;
for (const e of r.events) {
  if (e.type === "kickoff" || e.type === "possession_change") {
    if (cur) { cur.end = e.tick; cur.endReason = e.type === "kickoff" ? "bàn thắng trước đó" : "đổi quyền"; seqs.push(cur); }
    cur = { team: e.team ?? "", start: e.tick, end: e.tick, passes: 0, shots: 0, goals: 0, endReason: "hết trận" };
  }
  if (!cur) continue;
  if (e.type === "pass") cur.passes++;
  if (e.type === "shot") cur.shots++;
  if (e.type === "goal") cur.goals++;
  if (e.type === "full_time") { cur.end = e.tick; seqs.push(cur); cur = null; }
}
const muSeqs = seqs.filter((s) => s.team === "home");
const arsSeqs = seqs.filter((s) => s.team === "away");
const avgDur = (arr: Seq[]) => arr.length ? (arr.reduce((s, x) => s + (x.end - x.start), 0) / arr.length / 30).toFixed(1) : "0";
const avgPass = (arr: Seq[]) => arr.length ? (arr.reduce((s, x) => s + x.passes, 0) / arr.length).toFixed(1) : "0";
console.log(`\n--- Chuỗi kiểm soát bóng: MU ${muSeqs.length} đợt, TB ${avgDur(muSeqs)}s, ${avgPass(muSeqs)} chuyền/đợt, ${muSeqs.filter((s) => s.shots > 0).length} đợt có sút, ${muSeqs.filter((s) => s.goals > 0).length} đợt có bàn`);
console.log(`--- Chuỗi kiểm soát bóng: ARS ${arsSeqs.length} đợt, TB ${avgDur(arsSeqs)}s, ${avgPass(arsSeqs)} chuyền/đợt, ${arsSeqs.filter((s) => s.shots > 0).length} đợt có sút, ${arsSeqs.filter((s) => s.goals > 0).length} đợt có bàn`);
const longest = [...seqs].sort((a, b) => (b.end - b.start) - (a.end - a.start)).slice(0, 3);
for (const s of longest) console.log(`  Đợt dài nhất: ${s.team === "home" ? "MU" : "ARS"} ${clock(s.start)}-${clock(s.end)} (${((s.end - s.start) / 30).toFixed(0)}s, ${s.passes} chuyền, ${s.shots} sút, ${s.goals} bàn)`);

// Goal chains: 6 events before each goal
console.log("\n--- Chain dẫn tới bàn thắng (6 event trước bàn) ---");
r.events.forEach((e, i) => {
  if (e.type !== "goal") return;
  console.log(`BÀN ${clock(e.tick)} ${e.team === "home" ? "MU" : "ARS"} ${e.player}:`);
  for (const prev of r.events.slice(Math.max(0, i - 6), i)) {
    console.log(`  ${clock(prev.tick)} ${prev.type} ${prev.team === "home" ? "MU" : "ARS"} ${prev.player ?? ""} ${prev.detail ?? ""}`);
  }
});

// Shots by 15-min block
console.log("\n--- Sút theo từng 15 phút (MU/ARS) ---");
for (let b = 0; b < 6; b++) {
  const lo = b * 27000, hi = (b + 1) * 27000;
  const mh = r.events.filter((e) => e.type === "shot" && e.team === "home" && e.tick >= lo && e.tick < hi).length;
  const ma = r.events.filter((e) => e.type === "shot" && e.team === "away" && e.tick >= lo && e.tick < hi).length;
  const gh = r.events.filter((e) => e.type === "goal" && e.team === "home" && e.tick >= lo && e.tick < hi).length;
  const ga = r.events.filter((e) => e.type === "goal" && e.team === "away" && e.tick >= lo && e.tick < hi).length;
  console.log(`  ${b * 15}-${(b + 1) * 15}': sút ${mh}/${ma}, bàn ${gh}/${ga}`);
}
