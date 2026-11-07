// D4 behavior-neutral check: 10 seeds, headline numbers + event-type
// histogram. Must match saved D2 measurements EXACTLY:
// goals 46, pass 7837/10526 (74.5%), fail 2689, fouls 186,
// corners 30, offsides 38, notReached 352.
import { Sim } from "../../engine/src/sim.ts";
import { loadFixture } from "../../engine/src/fixtures.ts";

const fixture = loadFixture(
  new URL("../../engine/fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
let goals = 0, pass = 0, fail = 0, foul = 0, corner = 0, offside = 0, notReached = 0;
const hist = new Map<string, number>();
for (const seed of [42, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
  const r = new Sim(fixture.home, fixture.away, {
    seed, matchDurationSeconds: 5400, ticksPerSecond: 30,
    engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  }).run();
  goals += r.scoreHome + r.scoreAway;
  for (const e of r.events) {
    hist.set(e.type, (hist.get(e.type) ?? 0) + 1);
    if (e.type === "pass") pass += 1;
    if (e.type === "pass_failed") {
      fail += 1;
      if ((e.detail ?? "").includes("didn't reach")) notReached += 1;
    }
    if (e.type === "foul") foul += 1;
    if (e.type === "corner") corner += 1;
    if (e.type === "offside") offside += 1;
  }
}
console.log(`goals=${goals} pass=${pass} fail=${fail} passRate=${(pass / (pass + fail) * 100).toFixed(1)}% foul=${foul} corner=${corner} offside=${offside} notReached=${notReached}`);
console.log("histogram:", JSON.stringify(Object.fromEntries([...hist.entries()].sort())));
