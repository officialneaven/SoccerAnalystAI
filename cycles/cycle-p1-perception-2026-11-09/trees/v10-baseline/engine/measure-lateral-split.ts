// Stage J: split lateral passes into legitimate RECYCLE vs
// ZIGZAG — before any lateral-tax change. A lateral pass is
// RECYCLE if, later in the SAME possession sequence, the team
// produces a shot or a final-third entry (attack frame > 73 after
// being below); otherwise it is ZIGZAG (the sequence dies without
// progress after the lateral). Sequences are delimited by
// possession_change / kickoff events. Direction follows the
// parity-baseline method (destination-to-destination per team,
// attack frame; lateral if |dy| > |dx|). Only the tax decision
// may use this split — the script itself changes nothing.
import { Sim } from "./src/sim.ts";
import { loadFixture } from "./src/fixtures.ts";

const fixture = loadFixture(
  new URL("./fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);
let lateral = 0, recycle = 0, zigzag = 0;
for (const seed of [42, 1, 2]) {
  const r = new Sim(fixture.home, fixture.away, {
    seed,
    matchDurationSeconds: 5400,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  }).run();
  // Split events into sequences at possession boundaries.
  const seqs: typeof r.events[] = [];
  let cur: typeof r.events = [];
  for (const e of r.events) {
    if (e.type === "possession_change" || e.type === "kickoff") {
      if (cur.length) seqs.push(cur);
      cur = [];
      continue;
    }
    cur.push(e);
  }
  if (cur.length) seqs.push(cur);
  for (const seq of seqs) {
    const passes = seq.filter((e) => e.type === "pass");
    if (passes.length === 0) continue;
    // Direction per pass (destination-to-destination, attack frame).
    const dirs: string[] = [];
    let last: [number, number] | null = null;
    for (const p of passes) {
      if (last) {
        const dx = p.team === "home" ? p.x - last[0] : last[0] - p.x;
        const dy = Math.abs(p.y - last[1]);
        dirs.push(dy > Math.abs(dx) ? "lateral" : dx < 0 ? "backward" : "forward");
      } else {
        dirs.push("first");
      }
      last = [p.x, p.y];
    }
    // Sequence productivity AFTER each pass index: a later shot,
    // or a later pass destination in the final third (attack frame
    // > 73) when an earlier position was below it.
    const attackFrame = (e: { team: string | null; x: number }) =>
      e.team === "home" ? e.x : 110 - e.x;
    for (let i = 0; i < passes.length; i++) {
      if (dirs[i] !== "lateral") continue;
      lateral += 1;
      const later = seq.slice(seq.indexOf(passes[i]) + 1);
      const shotAfter = later.some((e) => e.type === "shot");
      const entryAfter = later.some((e) =>
        (e.type === "pass" || e.type === "carry") && attackFrame(e as never) > 73);
      if (shotAfter || entryAfter) recycle += 1;
      else zigzag += 1;
    }
  }
}
console.log(`lateral total: ${lateral}`);
console.log(`recycle: ${recycle} (${(100 * recycle / Math.max(1, lateral)).toFixed(1)}%)`);
console.log(`zigzag: ${zigzag} (${(100 * zigzag / Math.max(1, lateral)).toFixed(1)}%)`);
