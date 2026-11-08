// Probe: calibrated "carrier never dribbles backward" logic.
// Usage: node probe-dribble-recal.ts <engineRoot> <seedsCsv> <durationSeconds>
// engineRoot: e.g. /home/hatch/workspace/SoccerAnalystAI/engine
// Reports, per seed: checked pairs (post-skip, no pass event between),
// flagged segments (mid-spell backward moves that survive the skip),
// worst flagged drop, and skipped-window backward segments (reception-turn).
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';

const engineRoot = process.argv[2];
const seeds = process.argv[3].split(',').map(Number);
const dur = Number(process.argv[4] || 5400);
const outPath = process.argv[5];
const { Sim, PITCH_LENGTH } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
const f = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);

const result: any = {};
for (const seed of seeds) {
  const r = new Sim(f.home, f.away, { seed, matchDurationSeconds: dur, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' }).run();
  const passTicks = new Set(r.events.filter((e: any) => e.type === 'pass' || e.type === 'pass_failed' || e.type === 'possession_change').map((e: any) => e.tick));
  const attackX = (s: any, name: string) => { const p = s.players.find((q: any) => q.name === name); return p ? (p.side === 'home' ? p.x : PITCH_LENGTH - p.x) : null; };
  let spellStart = -1, checked = 0, skippedPairs = 0;
  const flagged: any[] = []; const skippedSegs: any[] = [];
  let curSeg: any = null; // current backward run inside skipped window
  const flushSeg = () => { if (curSeg) { skippedSegs.push(curSeg); curSeg = null; } };
  for (let i = 1; i < r.snapshots.length; i++) {
    const prev = r.snapshots[i - 1], cur = r.snapshots[i];
    if (!prev.carrier || prev.carrier !== cur.carrier) { spellStart = i; flushSeg(); continue; }
    if (spellStart < 0) spellStart = i - 1;
    let changed = false;
    for (const t of passTicks) { if (t > prev.tick && t <= cur.tick) { changed = true; break; } }
    if (changed) { flushSeg(); continue; }
    const aPrev = attackX(prev, prev.carrier), aCur = attackX(cur, cur.carrier);
    if (aPrev === null || aCur === null) continue;
    const d = aCur - aPrev;
    if (i - spellStart <= 3) {
      skippedPairs++;
      if (d < -1e-9) {
        if (!curSeg) curSeg = { carrier: prev.carrier, tickStart: prev.tick, tickEnd: cur.tick, drop: 0 };
        curSeg.tickEnd = cur.tick; curSeg.drop += d;
      } else flushSeg();
      continue;
    }
    flushSeg();
    checked++;
    if (d < -1e-9) flagged.push({ carrier: prev.carrier, tickPrev: prev.tick, tickCur: cur.tick, drop: +d.toFixed(3), spellAgePairs: i - spellStart });
  }
  flushSeg();
  result[seed] = { durationSeconds: dur, snapshots: r.snapshots.length, checkedPairs: checked, skippedPairs, flaggedSegments: flagged.length, worstFlaggedDrop: flagged.length ? Math.min(...flagged.map((x: any) => x.drop)) : null, flagged, skippedWindowSegments: skippedSegs.length, worstSkippedDrop: skippedSegs.length ? Math.min(...skippedSegs.map((x: any) => x.drop)) : null, skippedSegs };
}
console.log(JSON.stringify(result, null, 2));
if (outPath) fs.writeFileSync(outPath, JSON.stringify(result, null, 2));
