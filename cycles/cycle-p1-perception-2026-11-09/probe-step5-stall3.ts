// DIAG step 5 stall: find the LONGEST-lived restartPending window.
// Usage: node probe-step5-stall3.ts <engineRoot> <seed>
import { pathToFileURL } from 'node:url';
const engineRoot = process.argv[2];
const seed = Number(process.argv[3] || 1);
const { Sim } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
const f = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
const sim: any = new Sim(f.home, f.away, { seed, matchDurationSeconds: 1800, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });
sim.kickoff(0, 'home');
let cur: any = null;
const windows: any[] = [];
for (let tick = 1; tick <= 1800 * 30; tick++) {
  sim.step(tick);
  const rp = sim.restartPending;
  if (rp && !cur) {
    const keys = Object.keys(rp);
    cur = { startTick: tick, ball: [+(sim.ballX.toFixed(1)), +(sim.ballY.toFixed(1))], keys, taker: rp.taker?.name ?? null, takerPos: rp.taker ? [+rp.taker.x.toFixed(1), +rp.taker.y.toFixed(1)] : null, type: rp.type ?? rp.restartType ?? null, team: rp.team ?? rp.side ?? null };
  } else if (!rp && cur) {
    cur.endTick = tick - 1; cur.durTicks = cur.endTick - cur.startTick + 1;
    windows.push(cur); cur = null;
  }
}
if (cur) { cur.endTick = 1800 * 30; cur.durTicks = cur.endTick - cur.startTick + 1; windows.push(cur); }
windows.sort((a, b) => b.durTicks - a.durTicks);
console.log(`seed ${seed}: ${windows.length} restartPending windows; longest:`);
for (const w of windows.slice(0, 5)) console.log(JSON.stringify(w));
// events just before the longest window starts
const top = windows[0];
if (top) {
  const evs = (sim as any).events?.filter((e: any) => e.tick >= top.startTick - 120 && e.tick <= top.startTick + 5) ?? [];
  console.log('events before longest window:', JSON.stringify(evs));
}
