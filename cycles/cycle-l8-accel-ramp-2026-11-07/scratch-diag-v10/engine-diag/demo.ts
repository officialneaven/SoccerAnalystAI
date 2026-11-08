// Smoke demo: MU XI vs Arsenal XI, 180 s, several seeds.
// One match proves nothing (file 08 rule); this prints a small
// distribution across seeds instead of a single scoreline.
// The AI here is still v0.2 placeholder, so scores are NOT tactical
// predictions — they only show the engine runs and is deterministic.
import { Sim } from "./src/sim.ts";
import { analyse } from "./src/analytics.ts";
import { loadFixture } from "./src/fixtures.ts";

const fixture = loadFixture(
  new URL("./fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
for (const seed of [42, 1, 2, 3, 4]) {
  const result = new Sim(fixture.home, fixture.away, {
    seed,
    matchDurationSeconds: 180,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  }).run();
  const a = analyse(result);
  console.log(
    `seed ${seed}: ${result.manifest.homeClub} ${result.scoreHome} - ${result.scoreAway} ${result.manifest.awayClub} | shots ${a.home.shots}/${a.away.shots} passes ${a.home.passes}/${a.away.passes} tackles+possChanges ${result.events.filter((e) => e.type === "tackle").length}`,
  );
}
