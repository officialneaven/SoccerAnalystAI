// DIAG step 5 seed 7: what does the match look like with 0 shots?
// Usage: node probe-step5-seed7.ts <engineRoot>
import { pathToFileURL } from 'node:url';
const engineRoot = process.argv[2];
const { Sim } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
const f = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
const cfg = (seed: number, dur: number) => ({ seed, matchDurationSeconds: dur, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });
for (const seed of [7, 42, 1, 2]) {
  const r: any = new Sim(f.home, f.away, cfg(seed, 1800)).run();
  const cnt: Record<string, number> = {};
  for (const e of r.events) cnt[e.type] = (cnt[e.type] || 0) + 1;
  const snaps = r.snapshots;
  const thirds = { def: 0, mid: 0, att: 0 };
  for (const s of snaps) { const x = s.ballX; if (x < 36.7) thirds.def++; else if (x < 73.3) thirds.mid++; else thirds.att++; }
  const n = snaps.length || 1;
  console.log(`seed ${seed}: score ${r.scoreHome}-${r.scoreAway} events=${JSON.stringify(cnt)} ballThirds def=${(thirds.def / n).toFixed(2)} mid=${(thirds.mid / n).toFixed(2)} att=${(thirds.att / n).toFixed(2)}`);
}
