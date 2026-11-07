// Vong 01 (phia that): timeline SoccerTrack 117093, 155 frame 10fps.
// - Ti le di chuyen tu speed_m_s co san moi frame.
// - 2 duong chuyen: nguoi nhan = actor cua BAS tiep theo (gia dinh
//   provisional, giong T1: OUT actor = last toucher). Kick frame =
//   round(t*10), recv frame = round(t_next*10).
import fs from 'node:fs';
const j = JSON.parse(fs.readFileSync('/home/hatch/workspace/SoccerAnalystAI/viewer-3d/timelines/soccertrack-117093-real-cross-header-shot.json', 'utf8'));
const F = j.frames;
const band = (v) => (v < 0.5 ? 'stand' : v < 2 ? 'low' : v < 5 ? 'mid' : 'high');
const moveBand = { stand: 0, low: 0, mid: 0, high: 0 };
let n = 0, ballNull = 0;
for (const f of F) {
  if (!f.ball) ballNull++;
  for (const p of f.players) { moveBand[band(p.speed_m_s ?? 0)]++; n++; }
}
const moveBandPct = Object.fromEntries(Object.entries(moveBand).map(([k, v]) => [k, +(v / n).toFixed(3)]));
// Pass sequences: [kickT, recvT, passerId, recvId]
const seqs = [
  { kickT: 6.24, recvT: 7.32, passer: 'LEFT_36', recv: 'LEFT_7' },
  { kickT: 10.12, recvT: 11.96, passer: 'LEFT_7', recv: 'LEFT_27' },
];
const out = { frames: F.length, ballNull, moveBandPct, moveSamples: n, passes: [] };
for (const s of seqs) {
  const fk = F[Math.round(s.kickT * 10)], fr = F[Math.round(s.recvT * 10)];
  const pk = fk.players.find((p) => p.id === s.passer);
  const rk = fk.players.find((p) => p.id === s.recv);
  const rr = fr.players.find((p) => p.id === s.recv);
  const d = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const opps = fr.players.filter((p) => p.team !== rr.team);
  out.passes.push({
    ...s,
    kickDist: +d(pk, rk).toFixed(1),
    recvDisp: +d(rk, rr).toFixed(1),
    flight: +(s.recvT - s.kickT).toFixed(2),
    recvSpeed: +(d(rk, rr) / (s.recvT - s.kickT)).toFixed(2),
    nearOpp: +Math.min(...opps.map((p) => d(rr, p))).toFixed(1),
    recvSpeedAtRecv: rr.speed_m_s,
  });
}
console.log(JSON.stringify(out, null, 2));
fs.writeFileSync('/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-8h-video-compare-2026-11-02/vong01-real.json', JSON.stringify(out, null, 2));
