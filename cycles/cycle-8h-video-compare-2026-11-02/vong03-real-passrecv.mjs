// Vong 03 (phia that): timeline GSR window 7500..8000 (half 1, ~5:00-5:20),
// 201 frame 10fps. Same method as vong01-real-passrecv.mjs:
// - move bands from speed_m_s per frame (stand <0.5 / low 0.5-2 / mid 2-5 / high >5)
// - receiver = actor of next BAS event, same team, different player (provisional, as vong 01)
// - kick/recv frames = nearest 10fps timeline frame to BAS GSR frame.
import fs from 'node:fs';
const j = JSON.parse(fs.readFileSync('vong03-timeline.json', 'utf8'));
const F = j.frames;
const band = (v) => (v < 0.5 ? 'stand' : v < 2 ? 'low' : v < 5 ? 'mid' : 'high');
const moveBand = { stand: 0, low: 0, mid: 0, high: 0 };
let n = 0, ballNull = 0;
for (const f of F) {
  if (!f.ball) ballNull++;
  for (const p of f.players) { moveBand[band(p.speed_m_s ?? 0)]++; n++; }
}
const moveBandPct = Object.fromEntries(Object.entries(moveBand).map(([k, v]) => [k, +(v / n).toFixed(3)]));
// Pass sequences from BAS half-1 events in window: [kickGSR, recvGSR, passerTid, recvTid]
const seqs = [
  { kickGSR: 7560, recvGSR: 7599, passer: 'LEFT_16', recv: 'LEFT_15' },
  { kickGSR: 7621, recvGSR: 7649, passer: 'LEFT_15', recv: 'LEFT_49' },
  { kickGSR: 7677, recvGSR: 7731, passer: 'LEFT_49', recv: 'LEFT_12' },
  { kickGSR: 7872, recvGSR: 7905, passer: 'LEFT_15', recv: 'LEFT_7' },
  { kickGSR: 7941, recvGSR: 7958, passer: 'LEFT_7', recv: 'LEFT_18' },
  // EXCLUDED: 7837 PASS RIGHT_23 -> next BAS in window is 7872 PASS LEFT_15 (other team), no same-team next actor in window, receiver undetermined by method.
  // EXCLUDED: 7967 PASS LEFT_18 -> next BAS 8013 DRIVE is outside window 7500..8000, receiver position at recv time unavailable in this timeline.
];
const out = { window: [7500, 8000], frames: F.length, ballNull, moveBandPct, moveSamples: n, passes: [], excluded: ['7837 PASS RIGHT_23 -> next BAS in window 7872 PASS is other team (LEFT), no same-team next actor, receiver undetermined by method', '7967 PASS LEFT_18 -> next BAS 8013 DRIVE outside window 7500..8000, receiver position at recv time unavailable'] };
const idx = (gsr) => Math.round((gsr - 7500) / 2.5);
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
fs.writeFileSync('vong03-real.json', JSON.stringify(out, null, 2));
