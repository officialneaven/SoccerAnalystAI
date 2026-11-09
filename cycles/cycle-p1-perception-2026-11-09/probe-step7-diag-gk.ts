// P1 step-7 STOP diagnosis, Part A only (re-run — the first run's head
// scrolled off): toGK counts per seed + targeted GK scoring BLANK vs FRESH.
// Usage: node probe-step7-diag-gk.ts <engineRoot>  (from the cycle dir)
import { pathToFileURL } from "node:url";
const engineRoot = process.argv[2];
const { Sim } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
const fixture = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
const gkNames = [...fixture.home.players, ...fixture.away.players]
  .filter((p: any) => p.position === "GK")
  .map((p: any) => p.name);
const isToGK = (e: any) =>
  (e.type === "pass" || e.type === "pass_failed") &&
  gkNames.some((n: string) => (e.detail ?? "").includes(`to ${n}`));
function config(seed: number, seconds = 5400): any {
  return {
    seed,
    matchDurationSeconds: seconds,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  };
}
for (const seed of [42, 1, 2]) {
  const r: any = new Sim(fixture.home, fixture.away, config(seed)).run();
  const toGK = r.events.filter(isToGK);
  const byThird = (type: string) =>
    ["own", "mid", "final"].map(
      (t) => `${t}:${toGK.filter((e: any) => e.type === type && e.third === t).length}`,
    ).join(" ");
  console.log(
    `A seed=${seed} toGK pass [${byThird("pass")}] pass_failed [${byThird("pass_failed")}] total=${toGK.length}`,
  );
}
{
  const sim: any = new Sim(fixture.home, fixture.away, config(42));
  sim.kickoff(0, "home");
  sim.refreshTeamRoles(0);
  const carrier = sim.players.find((p: any) => p.side === "home" && p.input.position === "DM");
  const gk = sim.players.find((p: any) => p.side === "home" && p.input.position === "GK");
  sim.carrier = carrier;
  sim.possession = "home";
  carrier.x = 30; carrier.y = 34;
  const gkIdx = sim.players.indexOf(gk);
  const rankOf = (scored: any[], m: any) => {
    const s = [...scored].sort((a, b) => b.score - a.score);
    return { rank: s.findIndex((x) => x.m === m) + 1, score: scored.find((x) => x.m === m)?.score, top: s[0]?.m.input.position, topScore: s[0]?.score };
  };
  carrier.perception.mates.set(gkIdx, { lastX: gk.x, lastY: gk.y, vx: 0, vy: 0, lastSeenTick: -100000, visibility: "MEMORY" });
  let res = sim.scorePassTargets(carrier, 0, true);
  let g = rankOf(res.scored, gk);
  console.log(`A2 GK track BLANK: score=${g.score?.toFixed(3)} rank=${g.rank}/${res.scored.length} top=${g.top}(${g.topScore?.toFixed(3)}) target=${res.target?.input?.position}`);
  carrier.perception.mates.set(gkIdx, { lastX: gk.x, lastY: gk.y, vx: 0, vy: 0, lastSeenTick: 0, visibility: "DIRECT" });
  res = sim.scorePassTargets(carrier, 0, true);
  g = rankOf(res.scored, gk);
  console.log(`A2 GK track FRESH: score=${g.score?.toFixed(3)} rank=${g.rank}/${res.scored.length} top=${g.top}(${g.topScore?.toFixed(3)}) target=${res.target?.input?.position}`);
}
console.log("PROBE-STEP7-DIAG-GK done");
