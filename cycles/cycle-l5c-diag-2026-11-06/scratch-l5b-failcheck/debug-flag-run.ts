import { Sim } from "./src/sim.ts";
import { loadFixture } from "./src/fixtures.ts";
const f = loadFixture("/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json");
const sim: any = new Sim(f.home, f.away, { seed: 42, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03", tacticVersion: "4-2-3-1-placeholder" });
sim.kickoff(0, "home");
sim.refreshTeamRoles(0);
let prevEvents = 0;
for (let tick = 1; tick <= 162000; tick++) {
  if (tick === 81000) for (const p of sim.players) p.energy = Math.min(100, p.energy + 12);
  // snapshot Amad pre-step
  const amadPre = sim.players.find((p: any) => p.input.name === "Amad");
  const preKind = amadPre.runKind, preBranch = amadPre.runBranch, preCarrier = amadPre.runCarrier?.input?.name ?? null, prePoss = amadPre.runPossSide;
  sim.step(tick);
  const newEvents = sim.events.slice(prevEvents);
  prevEvents = sim.events.length;
  for (const e of newEvents) {
    if (e.type !== "offside") continue;
    const recv = sim.players.find((p: any) => p.input.name === e.player);
    console.log(`FLAG tick=${tick} recv=${e.player} role=${recv.input.position} runKind pre=${preKind} post=${recv.runKind} branch pre=${preBranch} post=${recv.runBranch} carrier pre=${preCarrier} post=${recv.runCarrier?.input?.name ?? null} poss pre=${prePoss} post=${recv.runPossSide} simPoss=${sim.possession} simCarrier=${sim.carrier?.input?.name}`);
    if (tick > 40000) process.exit(0);
  }
}
