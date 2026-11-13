// One 3-minute match report: MU XI vs Arsenal XI, engine v0.3.
// Prints scoreline, goal times, shot/pass/tackle counts, xG sums and
// a goal timeline. Run: node match3min.ts [seed]
import { Sim } from "./src/sim.ts";
import { analyse } from "./src/analytics.ts";
import { loadFixture } from "./src/fixtures.ts";

const seed = Number(process.argv[2] ?? 7);
const fixture = loadFixture(
  new URL("./fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
const cfg = {
  seed,
  matchDurationSeconds: 180,
  ticksPerSecond: 30,
  engineVersion: "0.7.0",
  datasetVersion: "fm84-2026-07-03",
  tacticVersion: "4-2-3-1-placeholder",
};
const r1 = new Sim(fixture.home, fixture.away, cfg).run();
const r2 = new Sim(fixture.home, fixture.away, cfg).run();
const deterministic =
  JSON.stringify(r1.events) === JSON.stringify(r2.events) &&
  JSON.stringify(r1.snapshots) === JSON.stringify(r2.snapshots);
const a = analyse(r1);
const sec = (tick: number) => {
  const s = Math.floor(tick / 30);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};
console.log(`TRẬN 3 PHÚT — seed ${seed} — ${r1.manifest.homeClub} ${r1.scoreHome} - ${r1.scoreAway} ${r1.manifest.awayClub}`);
console.log(`Ticks: ${r1.totalTicks} (180s x 30Hz) | Snapshots: ${r1.snapshots.length} | Events: ${r1.events.length} | Deterministic (chạy lại cùng seed): ${deterministic ? "CÓ" : "KHÔNG"}`);
console.log(`MU: sút ${a.home.shots}, xG ${a.home.xgSum.toFixed(2)}, chuyền ${a.home.passes}/${a.home.passes + a.home.passesFailed} (${a.home.passCompletion === null ? "-" : (a.home.passCompletion * 100).toFixed(0) + "%"})`);
console.log(`ARS: sút ${a.away.shots}, xG ${a.away.xgSum.toFixed(2)}, chuyền ${a.away.passes}/${a.away.passes + a.away.passesFailed} (${a.away.passCompletion === null ? "-" : (a.away.passCompletion * 100).toFixed(0) + "%"})`);
console.log(`Đổi quyền kiểm soát: ${a.home.possessionChanges + a.away.possessionChanges} | Tackle: ${r1.events.filter((e) => e.type === "tackle").length}`);
console.log("Timeline bàn thắng:");
for (const e of r1.events.filter((e) => e.type === "goal")) {
  console.log(`  ${sec(e.tick)} — ${e.team === "home" ? "MU" : "ARS"} ghi bàn: ${e.player}`);
}
const outOfPitch = r1.snapshots.flatMap((s) => s.players).filter((p) => p.x < 0 || p.x > 110 || p.y < 0 || p.y > 68);
console.log(`Cầu thủ ra ngoài sân trong snapshots: ${outOfPitch.length}`);
console.log("5 sự kiện cuối:");
for (const e of r1.events.slice(-5)) console.log(`  ${sec(e.tick)} ${e.type} ${e.team ?? ""} ${e.player ?? ""} ${e.detail ?? ""}`);
