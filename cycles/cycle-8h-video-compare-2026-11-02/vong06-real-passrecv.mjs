// Vong 06 (phia that): timeline GSR window 12000..12500 (half 1, ~8:00-8:20),
// 201 frame 10fps. Same method as vong01-real-passrecv.mjs:
// - move bands from speed_m_s per frame (stand <0.5 / low 0.5-2 / mid 2-5 / high >5)
// - receiver = actor of next BAS event, same team, different player (provisional, as vong 01)
// - kick/recv frames = nearest 10fps timeline frame to BAS GSR frame.
// - PASS label only (HIGH PASS/CROSS excluded, as in vong 01-05 method).
import fs from 'node:fs';
const j = JSON.parse(fs.readFileSync('vong06-timeline.json', 'utf8'));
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
  { kickGSR: 12037, recvGSR: 12106, passer: 'RIGHT_29', recv: 'RIGHT_40' },
  { kickGSR: 12136, recvGSR: 12166, passer: 'LEFT_27', recv: 'LEFT_7' },
  { kickGSR: 12180, recvGSR: 12302, passer: 'LEFT_7', recv: 'LEFT_27' },
  { kickGSR: 12368, recvGSR: 12404, passer: 'LEFT_49', recv: 'LEFT_27' },
  { kickGSR: 12444, recvGSR: 12467, passer: 'LEFT_27', recv: 'LEFT_7' },
  // EXCLUDED (listed, not measured): 12019 CROSS LEFT_36 (not PASS); 12106 PASS RIGHT_40 -> next BAS 12136 is LEFT_27 (different team: turnover/interception, receiver not identified by vong 01 method); 12467 PASS LEFT_7 -> no next BAS event inside window (receiver undetermined).
];
const out = { window: [12000, 12500], frames: F.length, ballNull, moveBandPct, moveSamples: n, passes: [], excluded: ['12019 CROSS LEFT_36 excluded: PASS label only', '12106 PASS RIGHT_40 excluded: next BAS actor is opposite team (turnover), receiver not identified by method', '12467 PASS LEFT_7 excluded: no next BAS event inside window'] };
const idx = (gsr) => Math.round((gsr - 12000) / 2.5);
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
fs.writeFileSync('vong06-real.json', JSON.stringify(out, null, 2));
