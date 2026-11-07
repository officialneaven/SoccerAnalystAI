// v0.7 engine metrics sample: per-player M-metrics from one 90-min match.
import { Sim } from "./src/sim.ts";
import { loadFixture } from "./src/fixtures.ts";
const fixture = loadFixture(new URL(process.argv[2] ?? "./fixtures-mu-3421-vs-arsenal.json", import.meta.url).pathname);
const seed = Number(process.argv[3] ?? 100);
const r = new Sim(fixture.home, fixture.away, { seed, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03", tacticVersion: "foundation-v0.7" }).run();
console.log(`=== ${r.manifest.homeClub} ${r.scoreHome}-${r.scoreAway} ${r.manifest.awayClub} seed ${seed} ===`);
const tot = (m: any) => m.distSprint + m.distJog + m.distWalk;
for (const m of (r.playerMetrics ?? [])) {
  const foulTot = m.foulCounter + m.foulDangerous + m.foulBuildup + m.foulOther;
  console.log(`${m.side === "home" ? "MU " : "ARS"} ${m.name} (${m.position}): dist ${(tot(m)/1000).toFixed(2)}km (sprint ${(m.distSprint/1000).toFixed(2)} jog ${(m.distJog/1000).toFixed(2)} walk ${(m.distWalk/1000).toFixed(2)}) H1 ${(m.distH1/1000).toFixed(2)} H2 ${(m.distH2/1000).toFixed(2)} | press ${(m.pressDist/1000).toFixed(2)}km (high ${(m.pressDistHigh/1000).toFixed(2)} mid ${(m.pressDistMid/1000).toFixed(2)} low ${(m.pressDistLow/1000).toFixed(2)}, ${m.pressEpisodes} ep) | sprintSteal ${(m.sprintToStealDist/1000).toFixed(2)}km/${m.sprintToStealCount} | tackle ${m.tacklesWon}/${m.tacklesAttempted} | foul ${foulTot} (counter ${m.foulCounter} dang ${m.foulDangerous} buildup ${m.foulBuildup} other ${m.foulOther}; thirds L${m.foulThirdLow}/M${m.foulThirdMid}/H${m.foulThirdHigh}) | pass T${m.passThrough} OT${m.passOneTouch} S${m.passShort} L${m.passLong} C${m.passCross} N${m.passNormal} | energy ${m.energyEnd}${m.injured ? " INJ" : ""}`);
}
const sum = (f: (m: any) => number, side: string) => (r.playerMetrics ?? []).filter((m: any) => m.side === side).reduce((s: number, m: any) => s + f(m), 0);
console.log("\nPRESSING EFFECTIVENESS (episodes = pressEpisodes, eff = episodes ending in recovery, byp = opponent passes completed while pressing):");
for (const side of ["home", "away"]) {
  const ep = sum((m: any) => m.pressEpisodes, side), eff = sum((m: any) => m.pressEffective, side), byp = sum((m: any) => m.pressBypassed, side);
  const coord = sum((m: any) => m.pressCoordinatedEpisodes, side), solo = sum((m: any) => m.pressSoloEpisodes, side);
  console.log(`TEAM ${side}: episodes ${ep} (coordinated ${coord}, solo ${solo}) | effective ${eff} (${(eff / Math.max(ep, 1) * 100).toFixed(1)}% of episodes) | bypassed ${byp} | eff/(eff+byp) ${(eff / Math.max(eff + byp, 1) * 100).toFixed(1)}%`);
}
console.log("\nINDIVIDUAL ERRORS (unforced = pass fail / first-touch lost under low pressure; outOfShape = % of match ticks >20m from anchor while not pressing):");
for (const side of ["home", "away"]) {
  const ms = (r.playerMetrics ?? []).filter((m: any) => m.side === side);
  const uf = ms.reduce((s: number, m: any) => s + m.unforcedErrors, 0);
  const oos = ms.reduce((s: number, m: any) => s + m.outOfShapeTicks, 0) / Math.max(ms.length, 1) / 162000 * 100;
  console.log(`TEAM ${side}: unforced errors ${uf}, avg out-of-shape ${oos.toFixed(1)}% of match`);
}
for (const m of (r.playerMetrics ?? [])) {
  console.log(`  ${m.side === "home" ? "MU " : "ARS"} ${m.name} (${m.position}): unforced ${m.unforcedErrors}, outOfShape ${(m.outOfShapeTicks / 162000 * 100).toFixed(1)}%`);
}
console.log("Per-player pressing effectiveness (episodes/effective/bypassed/coordinated/solo):");
for (const m of (r.playerMetrics ?? [])) {
  if (m.pressEpisodes > 0) console.log(`  ${m.side === "home" ? "MU " : "ARS"} ${m.name} (${m.position}): ${m.pressEpisodes}/${m.pressEffective}/${m.pressBypassed}/${m.pressCoordinatedEpisodes}/${m.pressSoloEpisodes}`);
}
for (const side of ["home", "away"]) {
  console.log(`TEAM ${side}: dist ${(sum((m: any) => tot(m), side)/1000).toFixed(1)}km press ${(sum((m: any) => m.pressDist, side)/1000).toFixed(1)}km (H ${(sum((m: any) => m.pressDistHigh, side)/1000).toFixed(1)} M ${(sum((m: any) => m.pressDistMid, side)/1000).toFixed(1)} L ${(sum((m: any) => m.pressDistLow, side)/1000).toFixed(1)}) foulCounter ${sum((m: any) => m.foulCounter, side)} foulDangerous ${sum((m: any) => m.foulDangerous, side)} foulBuildup ${sum((m: any) => m.foulBuildup, side)} foulOther ${sum((m: any) => m.foulOther, side)}`);
}
