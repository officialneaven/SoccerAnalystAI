// Vong 09 (phia that): timeline GSR window 13500..14000 (half 1, ~9:00-9:20),
// 201 frame 10fps. Same method as vong01-08:
// - move bands from speed_m_s per frame (stand <0.5 / low 0.5-2 / mid 2-5 / high >5)
// - receiver = actor of next BAS event, same team, different player (provisional, as vong 01)
//   (seqs derived programmatically from timeline events, not hard-coded)
// - kick/recv frames = nearest 10fps timeline frame to BAS GSR frame.
// - PASS label only (HIGH PASS/CROSS excluded, as in vong 01-08 method).
import fs from 'node:fs';
const j = JSON.parse(fs.readFileSync('vong09-timeline.json', 'utf8'));
const F = j.frames;
const band = (v) => (v < 0.5 ? 'stand' : v < 2 ? 'low' : v < 5 ? 'mid' : 'high');
const moveBand = { stand: 0, low: 0, mid: 0, high: 0 };
let n = 0, ballNull = 0;
for (const f of F) {
  if (!f.ball) ballNull++;
  for (const p of f.players) { moveBand[band(p.speed_m_s ?? 0)]++; n++; }
}
const moveBandPct = Object.fromEntries(Object.entries(moveBand).map(([k, v]) => [k, +(v / n).toFixed(3)]));
// Derive pass sequences from timeline events: PASS -> next event, same team, different player.
const evs = j.events;
const seqs = [];
const excluded = [];
for (let i = 0; i < evs.length; i++) {
  const e = evs[i];
  if (e.action === 'high pass' || e.action === 'cross') { excluded.push({ ...e, reason: 'HIGH PASS/CROSS excluded per method' }); continue; }
  if (e.action !== 'pass') continue;
  const nxt = evs.slice(i + 1).find((x) => x.player && x.player !== e.player && x.player.split('_')[0] === e.player.split('_')[0]);
  if (!nxt) { excluded.push({ ...e, reason: 'no next same-team different-player BAS event in window' }); continue; }
  seqs.push({ kickGSR: e.bas_frame, recvGSR: nxt.bas_frame, passer: e.player, recv: nxt.player, recvAction: nxt.action });
}

const out = { window: [13500, 14000], frames: F.length, ballNull, moveBandPct, moveSamples: n, passes: [], excluded, seqs };
const idx = (gsr) => Math.round((gsr - 13500) / 2.5);
for (const s of seqs) {
  const fk = F[idx(s.kickGSR)], fr = F[idx(s.recvGSR)];
  const pk = fk.players.find((p) => p.id === s.passer);
  const rk = fk.players.find((p) => p.id === s.recv);
  const rr = fr.players.find((p) => p.id === s.recv);
  if (!pk || !rk || !rr) { out.passes.push({ ...s, error: 'BLANK: player missing at kick/recv frame' }); continue; }
  const d = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const opps = fr.players.filter((p) => p.team !== rr.team);
  out.passes.push({
    ...s, kickFrameIdx: idx(s.kickGSR), recvFrameIdx: idx(s.recvGSR),
    kickDist: +d(pk, rk).toFixed(1),
    recvDisp: +d(rk, rr).toFixed(1),
    flight: +((s.recvGSR - s.kickGSR) / 25).toFixed(2),
    recvSpeed: +(d(rk, rr) / ((s.recvGSR - s.kickGSR) / 25)).toFixed(2),
    nearOpp: +Math.min(...opps.map((p) => d(rr, p))).toFixed(1),
    recvSpeedAtRecv: rr.speed_m_s,
  });
}
console.log(JSON.stringify(out, null, 2));
fs.writeFileSync('vong09-real.json', JSON.stringify(out, null, 2));
