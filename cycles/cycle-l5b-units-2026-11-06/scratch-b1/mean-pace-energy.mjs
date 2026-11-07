import fs from "node:fs";
const raw = JSON.parse(fs.readFileSync("/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l5-velocity-2026-11-06/diag-l5-raw.json", "utf8"));
const rows = raw.l5.flatMap((s) => s.flightRows);
function jog(pace, energy) { return (0.073 + (pace / 20) * 0.102) * (0.55 + (0.45 * energy) / 100); }
for (const rs of ["sprint-run", "jog-run", "no-live-run"]) {
  const g = rows.filter((r) => r.runState === rs);
  const mp = g.reduce((a, r) => a + r.recvPace, 0) / g.length;
  const me = g.reduce((a, r) => a + r.recvEnergy, 0) / g.length;
  const meanExecDirect = g.reduce((a, r) => a + jog(r.recvPace, r.recvEnergy) * 30 * (rs === "sprint-run" ? 1.8 : 1), 0) / g.length;
  const execFromMeans = (rs === "sprint-run" ? jog(mp, me) * 30 * 1.8 : jog(mp, me) * 30);
  console.log(`${rs}: n=${g.length} meanPace=${mp.toFixed(2)} meanEnergy=${me.toFixed(2)} meanExecDirect=${meanExecDirect.toFixed(3)} execFromMeans=${execFromMeans.toFixed(3)}`);
}
