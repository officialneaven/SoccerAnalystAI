// Vong 05 (phia that): timeline GSR window 11500..12000 (half 1, ~7:40-8:00),
// 201 frame 10fps. Same method as vong01-real-passrecv.mjs:
// - move bands from speed_m_s per frame (stand <0.5 / low 0.5-2 / mid 2-5 / high >5)
// - receiver = actor of next BAS event, same team, different player (provisional, as vong 01)
// - kick/recv frames = nearest 10fps timeline frame to BAS GSR frame.
// - PASS label only (HIGH PASS excluded, as in vong 01-04 method).
import fs from 'node:fs';
const j = JSON.parse(fs.readFileSync('vong05-timeline.json', 'utf8'));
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
  { kickGSR: 11511, recvGSR: 11536, passer: 'LEFT_18', recv: 'LEFT_7' },
  { kickGSR: 11536, recvGSR: 11552, passer: 'LEFT_7', recv: 'LEFT_18' },
  { kickGSR: 11552, recvGSR: 11578, passer: 'LEFT_18', recv: 'LEFT_12' },
  { kickGSR: 11696, recvGSR: 11750, passer: 'LEFT_12', recv: 'LEFT_16' },
  { kickGSR: 11903, recvGSR: 11984, passer: 'LEFT_21', recv: 'LEFT_36' },
  // EXCLUDED: 11798 HIGH PASS LEFT_16 -> next BAS 11853 DRIVE LEFT_21: HIGH PASS is not counted by the vong 01-04 PASS-only method, listed here not measured.
];
const out = { window: [11500, 12000], frames: F.length, ballNull, moveBandPct, moveSamples: n, passes: [], excluded: ['11798 HIGH PASS LEFT_16 -> 11853 DRIVE LEFT_21 excluded: method counts PASS label only (vong 01-04 convention)'] };
const idx = (gsr) => Math.round((gsr - 11500) / 2.5);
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
fs.writeFileSync('vong05-real.json', JSON.stringify(out, null, 2));
