// Stage I: effort-mix measurement for fatigue recalibration.
// End-of-match energy is ~98 (target: average ~55, high-effort
// ~30) because walk regen (+0.0006/tick) nearly cancels jog drain
// (-0.0005/tick). This script reports the TICK shares by effort
// (new Stage I counters — drain is per tick, so distance shares
// alone cannot solve for drain rates) plus distance shares and
// end energy, so the recalibration solves from data, not guesses.
import { Sim } from "./src/sim.ts";
import { loadFixture } from "./src/fixtures.ts";

const fixture = loadFixture(
  new URL("./fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
let totS = 0, totJ = 0, totW = 0, totDS = 0, totDJ = 0, totDW = 0;
let totE = 0, n = 0;
const gkE: number[] = [];
for (const seed of [42, 1, 2]) {
  const r = new Sim(fixture.home, fixture.away, {
    seed,
    matchDurationSeconds: 5400,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  }).run();
  for (const m of r.playerMetrics ?? []) {
    totS += m.sprintTicks; totJ += m.jogTicks; totW += m.walkTicks;
    totDS += m.distSprint; totDJ += m.distJog; totDW += m.distWalk;
    const snap = r.snapshots[r.snapshots.length - 1];
    const p = snap.players.find((x) => x.name === m.name);
    if (p?.energy !== undefined) {
      totE += p.energy; n += 1;
      if (m.position === "GK") gkE.push(p.energy);
    }
  }
  // Per-seed high-effort check: the hardest-working outfielder.
  const out = (r.playerMetrics ?? []).filter((m) => m.position !== "GK");
  out.sort((a, b) => (b.sprintTicks + b.jogTicks) - (a.sprintTicks + a.jogTicks));
  const top = out[0];
  const snap = r.snapshots[r.snapshots.length - 1];
  const topE = snap.players.find((x) => x.name === top.name)?.energy;
  console.log(`seed ${seed}: top-effort ${top.name} (${top.position}) sprintTicks=${top.sprintTicks} jogTicks=${top.jogTicks} energyFT=${topE}`);
}
const tot = totS + totJ + totW;
console.log(`tick shares: sprint ${(100 * totS / tot).toFixed(1)}% jog ${(100 * totJ / tot).toFixed(1)}% walk ${(100 * totW / tot).toFixed(1)}%`);
const totD = totDS + totDJ + totDW;
console.log(`dist shares: sprint ${(100 * totDS / totD).toFixed(1)}% jog ${(100 * totDJ / totD).toFixed(1)}% walk ${(100 * totDW / totD).toFixed(1)}%`);
console.log(`avg energy at FT: ${(totE / n).toFixed(1)} (GKs: ${gkE.map((e) => e.toFixed(0)).join(", ")})`);
