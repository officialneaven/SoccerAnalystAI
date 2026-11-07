// 8h-run verification only: who fails in build_up phase? (1 seed)
// Distinguishes labelling bug vs GK-distribution passes labelled build_up.
// Does NOT modify src/ or test/. Run: node check-buildup-actors.ts
import { Sim } from "/home/hatch/workspace/SoccerAnalystAI/engine/src/sim.ts";
import { loadFixture } from "/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts";

const fixture = loadFixture("/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json");
const gks: string[] = [];
for (const side of [fixture.home, fixture.away]) {
  const gk = (side as any).players.find((p: any) => p.position === "GK");
  if (gk) gks.push(gk.name);
}
console.log("fixture GKs:", gks.join(" | "));
const gkTokens = new Set(gks.flatMap((n) => n.split(/\s+/)));
const isGk = (player: string) => gkTokens.has(player) || [...gkTokens].some((t) => player.includes(t));

const r = new Sim(fixture.home, fixture.away, {
  seed: 42, matchDurationSeconds: 5400, ticksPerSecond: 30,
  engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03",
  tacticVersion: "4-2-3-1-placeholder",
}).run();
const bu = (r.events as any[]).filter((e) => e.phase === "build_up" && (e.type === "pass" || e.type === "pass_failed"));
console.log(`build_up events: ${bu.length}`);
for (const e of bu) {
  console.log(`${e.type === "pass" ? "PASS " : "FAILED"} team=${e.team} player=${e.player} gk=${isGk(e.player)} x=${Number(e.x).toFixed(1)} detail=${(e.detail ?? "").slice(0, 90)}`);
}
const gkFailed = (r.events as any[]).filter((e) => e.type === "pass_failed" && isGk(e.player)).length;
const gkPass = (r.events as any[]).filter((e) => e.type === "pass" && isGk(e.player)).length;
console.log(`GK pass events all phases: pass=${gkPass} failed=${gkFailed} success=${(100 * gkPass / Math.max(1, gkPass + gkFailed)).toFixed(1)}%`);
