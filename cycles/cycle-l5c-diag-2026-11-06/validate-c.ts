// Validate the B1 carrier reconstruction: run the REAL computeLeadPoint
// (live engine pass.ts) on reconstructed (C, R, dir, exec) and compare
// with the recorded leadDist. If |computed - recorded| < 0.15 m for all
// cases, the reconstruction + geometry handling are correct.
import { computeLeadPoint } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/pass.ts';
import fs from 'node:fs';
const cases = JSON.parse(fs.readFileSync('/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l5c-diag-2026-11-06/validate-cases.json', 'utf8'));
let worst = 0, nOk = 0;
for (const c of cases) {
  const [dx, dy] = c.dir;
  const res = computeLeadPoint(c.C[0], c.C[1], c.R[0], c.R[1], dx * c.exec, dy * c.exec, { execSpeedMS: c.exec });
  const got = Math.hypot(res.x - c.R[0], res.y - c.R[1]);
  const err = got - c.L;
  if (Math.abs(err) < 0.15) nOk++;
  worst = Math.max(worst, Math.abs(err));
  console.log(`${c.receiver} seed=${c.seed} recorded=${c.L.toFixed(2)} recomputed=${got.toFixed(2)} err=${err >= 0 ? '+' : ''}${err.toFixed(3)}m`);
}
console.log(`OK ${nOk}/${cases.length} within 0.15m; worst |err|=${worst.toFixed(3)}m`);
