// Demo file 65: hình thái triển khai trên trận sim MU vs Arsenal
// 90 phút, fixture 4-2-3-1, seed 42 và 100 (cùng seed với probe
// trước đó để đối chiếu: số shape/segment phải khớp probe).
import { Sim } from "../engine/src/sim.ts";
import { loadFixture } from "../engine/src/fixtures.ts";
import { sequencesFromSimEvents, shapeMetrics } from "./deployment-shape.ts";

const fixture = loadFixture(new URL("../engine/fixtures-mu-vs-arsenal.json", import.meta.url).pathname);
const pct = (v: number | null) => (v == null ? "BLANK" : (v * 100).toFixed(1) + "%");

for (const seed of [42, 100]) {
  const r = new Sim(fixture.home, fixture.away, {
    seed, matchDurationSeconds: 5400, ticksPerSecond: 30,
    engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03", tacticVersion: "4-2-3-1-placeholder",
  }).run();
  const seqs = sequencesFromSimEvents(r.events);
  const ms = shapeMetrics(seqs);
  console.log(`\n== seed ${seed} | ti so ${r.scoreHome}-${r.scoreAway} | tong chuyen ${r.events.filter((e) => e.type === "pass").length}`);
  for (const m of ms) {
    console.log(`-- ${m.team === "home" ? "MU (home)" : "Arsenal (away)"}: ${m.sequences} chuoi vao 1/3 cuoi`);
    console.log(`   shape: doc ${m.shapeCounts.doc} (${pct(m.shapeShares.doc)}), zigzag ${m.shapeCounts.zigzag} (${pct(m.shapeShares.zigzag)}), ngang ${m.shapeCounts.ngang} (${pct(m.shapeShares.ngang)}), honhop ${m.shapeCounts.honhop}`);
    console.log(`   doan (${m.segments}): doc ${m.segmentCounts.doc}, cheo ${m.segmentCounts.cheo}, ngang ${m.segmentCounts.ngang}, nguoc ${m.segmentCounts.nguoc}, khac ${m.segmentCounts.khac}`);
    console.log(`   forwardShare ${m.forwardShare?.toFixed(3) ?? "BLANK"}, lateralShare ${m.lateralShare?.toFixed(3) ?? "BLANK"}, avgSwitches ${m.avgSwitches?.toFixed(2) ?? "BLANK"}, bigLateral ${m.bigLateralPasses} (${pct(m.bigLateralShare)})`);
    for (const th of ["own", "mid", "final"] as const) {
      const t = m.perThird[th];
      console.log(`   1/3 ${th}: ${t.segments} doan {doc ${t.segmentCounts.doc}, cheo ${t.segmentCounts.cheo}, ngang ${t.segmentCounts.ngang}, nguoc ${t.segmentCounts.nguoc}, khac ${t.segmentCounts.khac}}`);
    }
    console.log(`   preEntry: ${m.preEntry.segments} doan {doc ${m.preEntry.segmentCounts.doc}, cheo ${m.preEntry.segmentCounts.cheo}, ngang ${m.preEntry.segmentCounts.ngang}, nguoc ${m.preEntry.segmentCounts.nguoc}, khac ${m.preEntry.segmentCounts.khac}}`);
    console.log(`   postEntry: ${m.postEntry.segments} doan {doc ${m.postEntry.segmentCounts.doc}, cheo ${m.postEntry.segmentCounts.cheo}, ngang ${m.postEntry.segmentCounts.ngang}, nguoc ${m.postEntry.segmentCounts.nguoc}, khac ${m.postEntry.segmentCounts.khac}}`);
  }
}
