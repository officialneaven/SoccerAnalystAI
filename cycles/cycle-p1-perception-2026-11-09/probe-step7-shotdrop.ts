// Shot-drop diagnosis probe (DIAG-SHOT-DROP): step-7 tree vs FIX tree.
// Measures, per tree x seed (5400 s, seeds 42/1/2, tick-by-tick like run()):
//  - shot zones: shot count, mean distance to attacked goal, shots by band (<16 / 16-25 / >25 m)
//  - ball time in shooting zone (<16 m / <25 m from attacked goal centre), per possessing team
//  - passes issued from inside the zone (<25 m) — chances to shoot that became passes
//  - attack-end positions: pass_failed count + mean depth (distance from opponent goal line)
//  - shoot rate conditional on zone presence: shots per 1000 ball-ticks in zone <25 m
// Usage: node probe-step7-shotdrop.ts <step7EngineRoot> <fixEngineRoot>  (from the cycle dir)
import { pathToFileURL } from "node:url";

const [step7Root, fixRoot] = process.argv.slice(2);
if (!step7Root || !fixRoot) throw new Error("usage: node probe-step7-shotdrop.ts <step7Root> <fixRoot>");

const GOAL = { home: { x: 110, y: 34 }, away: { x: 0, y: 34 } };
const dist = (x1: number, y1: number, x2: number, y2: number) => Math.hypot(x1 - x2, y1 - y2);

async function measure(engineRoot: string, label: string) {
  const { Sim } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
  const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
  const fixture = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
  const totals: any = { shots: 0, goals: 0, shotDist: [] as number[], zone16: 0, zone25: 0, passFromZone25: 0, passFailed: 0, pfDepth: [] as number[], passes: 0 };
  for (const seed of [42, 1, 2]) {
    const sim: any = new Sim(fixture.home, fixture.away, {
      seed, matchDurationSeconds: 5400, ticksPerSecond: 30,
      engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03", tacticVersion: "4-2-3-1-placeholder",
    });
    sim.kickoff(0, "home");
    sim.refreshTeamRoles(0);
    sim.snapshot(0);
    const per: any = { shots: 0, goals: 0, shotDist: [] as number[], zone16: 0, zone25: 0, passFromZone25: 0, passFailed: 0, pfDepth: [] as number[], passes: 0 };
    let seen = 0;
    const TICKS = 5400 * 30;
    for (let tick = 1; tick <= TICKS; tick++) {
      if (tick === 81000) for (const p of sim.players) p.energy = Math.min(100, p.energy + 12);
      sim.step(tick);
      // Ball time in shooting zone, by possessing team (ball near the goal it attacks).
      const poss = sim.possession as "home" | "away" | null;
      if (poss) {
        const g = GOAL[poss];
        const d = dist(sim.ballX, sim.ballY, g.x, g.y);
        if (d < 16) per.zone16++;
        if (d < 25) per.zone25++;
      }
      const evs = sim.events ?? [];
      for (let i = seen; i < evs.length; i++) {
        const e = evs[i];
        const side = e.team as "home" | "away" | null;
        const g = side ? GOAL[side] : null;
        // Ball position at the event tick is the action location.
        const bx = sim.ballX, by = sim.ballY;
        if (e.type === "shot" && g && e.detail && !String(e.detail).includes("penalty")) {
          const d = dist(bx, by, g.x, g.y);
          per.shots++;
          per.shotDist.push(d);
        }
        if (e.type === "goal") per.goals++;
        if ((e.type === "pass" || e.type === "pass_failed") && g) {
          const d = dist(bx, by, g.x, g.y);
          if (e.type === "pass") {
            per.passes++;
            if (d < 25) per.passFromZone25++;
          } else {
            per.passFailed++;
            // Depth = distance from opponent goal LINE along x (0 = on the line).
            per.pfDepth.push(side === "home" ? 110 - bx : bx);
          }
        }
      }
      seen = evs.length;
    }
    const mean = (a: number[]) => (a.length ? (a.reduce((s, v) => s + v, 0) / a.length).toFixed(1) : "-");
    const band = (a: number[], lo: number, hi: number) => a.filter((v) => v >= lo && v < hi).length;
    console.log(`${label} seed=${seed} shots=${per.shots} goals=${per.goals} meanShotDist=${mean(per.shotDist)} bands<16/${band(per.shotDist, 0, 16)} 16-25/${band(per.shotDist, 16, 25)} >25/${band(per.shotDist, 25, 999)} zone16ticks=${per.zone16} zone25ticks=${per.zone25} passFromZone25=${per.passFromZone25} passes=${per.passes} passFailed=${per.passFailed} meanPfDepth=${mean(per.pfDepth)}`);
    for (const k of ["shots", "goals", "zone16", "zone25", "passFromZone25", "passFailed", "passes"] as const) totals[k] += per[k];
    totals.shotDist.push(...per.shotDist);
    totals.pfDepth.push(...per.pfDepth);
  }
  const mean = (a: number[]) => (a.length ? (a.reduce((s, v) => s + v, 0) / a.length).toFixed(1) : "-");
  const band = (a: number[], lo: number, hi: number) => a.filter((v) => v >= lo && v < hi).length;
  const decideInZone = totals.zone25 / 90; // decide every 90 ticks
  console.log(`${label} TOTAL shots=${totals.shots} goals=${totals.goals} meanShotDist=${mean(totals.shotDist)} bands<16/${band(totals.shotDist, 0, 16)} 16-25/${band(totals.shotDist, 16, 25)} >25/${band(totals.shotDist, 25, 999)} zone16ticks=${totals.zone16} zone25ticks=${totals.zone25} passFromZone25=${totals.passFromZone25} passes=${totals.passes} passFailed=${totals.passFailed} meanPfDepth=${mean(totals.pfDepth)} shotsPer1000Zone25ticks=${(totals.shots / Math.max(1, totals.zone25) * 1000).toFixed(2)} shotsPerDecideInZone=${(totals.shots / Math.max(1, decideInZone)).toFixed(3)}`);
}

await measure(step7Root, "STEP7");
await measure(fixRoot, "FIX");
console.log("PROBE-STEP7-SHOTDROP done");
