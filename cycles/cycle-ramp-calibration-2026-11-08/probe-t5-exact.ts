// Exact replica of the amend-D T5 scan (same code as the test), but prints
// every beyondAtKick entry with its seed instead of asserting. Used to
// locate the exact failing flight (e.g. Šeško 4.94 m on noturncap).
import { Sim } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';

const fixture = loadFixture('/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json');
const attackX = (side: string, x: number) => (side === 'home' ? x : 110 - x);
const secondLast = (sim: any, side: string): number => {
  const opps = sim.players
    .filter((o: any) => o.side !== side)
    .map((o: any) => attackX(side, o.x))
    .sort((a: number, b: number) => b - a);
  return opps.length >= 2 ? opps[1] : 0;
};
function config(seed: number) {
  return { seed, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' };
}

type Flight = {
  startTick: number; target: any; runKind: string | null; runDirAtk: number;
  kickOvershoot: number; maxPostKickOvershoot: number; snapOffsets: number[];
};

for (const seed of [42, 1, 2]) {
  const sim: any = new Sim(fixture.home, fixture.away, config(seed));
  sim.kickoff(0, 'home');
  sim.refreshTeamRoles(0);
  let active: Flight | null = null;
  const retreatFlights: Flight[] = [];
  const m2Retreat: Flight[] = [];
  const beyondAtKick: Flight[] = [];
  let goalwardCross = 0;
  for (let tick = 1; tick <= 162000; tick++) {
    sim.step(tick);
    const f = sim.flight;
    if (active && (!f || f.startTick !== active.startTick)) active = null;
    if (f && f.kind === 'pass' && f.targetPlayer && (!active || active.startTick !== f.startTick)) {
      const tp = f.targetPlayer;
      const atkDir = tp.side === 'home' ? 1 : -1;
      const runDirAtk = tp.runDirX * atkDir;
      const sl = secondLast(sim, tp.side);
      const kickOver = attackX(tp.side, tp.x) - sl;
      const isRetreat =
        tp.runKind !== null && runDirAtk < 0 &&
        tp.runPossSide === sim.possession && tp.runCarrier === f.passer;
      const rec: Flight = {
        startTick: f.startTick, target: tp, runKind: tp.runKind, runDirAtk,
        kickOvershoot: kickOver, maxPostKickOvershoot: -Infinity, snapOffsets: [],
      };
      active = rec;
      if (isRetreat) {
        retreatFlights.push(rec);
        if (tp.runKind === 'm2') m2Retreat.push(rec);
        if (kickOver > 0) beyondAtKick.push(rec);
      }
    }
    if (active && tick > active.startTick) {
      const tp = active.target;
      const over = attackX(tp.side, tp.x) - secondLast(sim, tp.side);
      if (over > active.maxPostKickOvershoot) active.maxPostKickOvershoot = over;
      if (active.kickOvershoot > 0 && over <= 0.35) active.snapOffsets.push(tick - active.startTick);
      if (active.runKind !== null && active.runDirAtk > 0 && over > 0.5) goalwardCross += 1;
    }
  }
  console.log(`seed ${seed}: retreat=${retreatFlights.length} m2retreat=${m2Retreat.length} beyond=${beyondAtKick.length} goalwardCross=${goalwardCross}`);
  for (const b of beyondAtKick) {
    const fail = b.snapOffsets.length === 0 || b.snapOffsets[0] > 2;
    console.log(`  ${fail ? 'FAIL' : 'ok  '} ${b.target.input.name} (${b.runKind}, dirAtk=${b.runDirAtk.toFixed(2)}) kickOver=${b.kickOvershoot.toFixed(2)} maxPostKick=${b.maxPostKickOvershoot === -Infinity ? 'no-obs' : b.maxPostKickOvershoot.toFixed(2)} snapOffsets=[${b.snapOffsets.slice(0, 3).join(',')}${b.snapOffsets.length > 3 ? ',...' : ''}]`);
  }
  const overFail = retreatFlights.filter((r) => r.maxPostKickOvershoot > 0.35);
  console.log(`  (i)-violations (maxPostKick>0.35): ${overFail.length}`);
  for (const r of overFail.slice(0, 5)) {
    console.log(`    ${r.target.input.name} (${r.runKind}) kickOver=${r.kickOvershoot.toFixed(2)} maxPostKick=${r.maxPostKickOvershoot.toFixed(2)}`);
  }
}
