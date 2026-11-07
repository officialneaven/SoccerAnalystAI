// §1 verification: real computeLeadPoint (two-phase) vs Python mirror values.
import { computeLeadPoint, jogSpeedMS, sprintSpeedMS } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/pass.ts';
function leadDist(lead: { x: number; y: number }, rx: number, ry: number) {
  return Math.hypot(lead.x - rx, lead.y - ry);
}
// AMEND-C §4.2 cases (carrier 20,34; receiver 20+d0,34; vel (1,0) away).
const cases = [
  { name: 'sprint-run', pace: 15.16, energy: 58.7, sprint: true, d0: 28.96, expect: 11.71 },
  { name: 'jog-run', pace: 14.45, energy: 61.16, sprint: false, d0: 26.02, expect: 5.77 },
  { name: 'no-live-run', pace: 14.6, energy: 71.12, sprint: false, d0: 68.84, expect: 16.38 },
];
for (const c of cases) {
  const jog = jogSpeedMS(c.pace, c.energy, false);
  const exec = c.sprint ? sprintSpeedMS(c.pace, c.energy, false) : jog;
  const lead = computeLeadPoint(20, 34, 20 + c.d0, 34, 1, 0, { execSpeedMS: exec, jogSpeedMS: jog });
  const d = leadDist(lead, 20 + c.d0, 34);
  console.log(`${c.name}: two-phase=${d.toFixed(2)}m expect~${c.expect}m diff=${(d - c.expect).toFixed(3)}m ${Math.abs(d - c.expect) < 0.05 ? 'OK' : 'MISMATCH'}`);
  // Without jog (legacy default): must equal the one-speed value.
  const lead1 = computeLeadPoint(20, 34, 20 + c.d0, 34, 1, 0, { execSpeedMS: exec });
  console.log(`   no-jog default: ${leadDist(lead1, 20 + c.d0, 34).toFixed(2)}m`);
}
// Canonical cases from compute-b1b.py (away/toward/lateral, pace 15 sprint).
const canon: Array<[string, number, number, number, number, number, number, number, number]> = [
  // name, Rx, Ry, Cx, Cy, dirX, dirY, exec, jog, expect
  ['away', 55, 34, 35, 34, 1, 0, 8.073, 4.485, 10.38],
  ['toward', 55, 34, 75, 34, 1, 0, 8.073, 4.485, 5.73],
  ['lateral', 55, 34, 35, 34, 0, 1, 8.073, 4.485, 8.45],
];
for (const [name, rx, ry, cx, cy, dx, dy, exec, jog, expect] of canon) {
  const lead = computeLeadPoint(cx, cy, rx, ry, 0, 0, { execSpeedMS: exec, jogSpeedMS: jog, runDirX: dx, runDirY: dy });
  const d = leadDist(lead, rx, ry);
  console.log(`canonical ${name}: two-phase=${d.toFixed(2)}m expect~${expect}m diff=${(d - expect).toFixed(3)}m ${Math.abs(d - expect) < 0.05 ? 'OK' : 'MISMATCH'}`);
}
