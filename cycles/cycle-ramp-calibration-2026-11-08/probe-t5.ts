// T5 probe: replicate the amend-D T5 scan, but ALSO measure the receiver's
// overshoot on the tick the flight RESOLVES (T5 only measures while the
// flight is still active, so a 1-tick flight has zero observation ticks
// and the beyond-at-kick snap assertion fails vacuously even if the sim
// held the receiver). Also tracks retreatBackstopCount deltas per flight.
import { Sim } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/sim.ts';
import { loadFixture } from '/home/hatch/workspace/SoccerAnalystAI/engine/src/fixtures.ts';

const f = loadFixture('/home/hatch/workspace/SoccerAnalystAI/engine/fixtures-mu-vs-arsenal.json');
const attackX = (side: string, x: number) => (side === 'home' ? x : 110 - x);
const secondLast = (sim: any, side: string): number => {
  const opps = sim.players
    .filter((o: any) => o.side !== side)
    .map((o: any) => attackX(side, o.x))
    .sort((a: number, b: number) => b - a);
  return opps.length >= 2 ? opps[1] : 0;
};

type Rec = {
  startTick: number; target: any; runKind: string | null; runDirAtk: number;
  kickOvershoot: number; maxPostKickOvershoot: number; snapOffsets: number[];
  endTick: number | null; resolveOvershoot: number | null; backstopDelta: number;
};

for (const seed of [42, 1, 2]) {
  const sim: any = new Sim(f.home, f.away, { seed, matchDurationSeconds: 5400, ticksPerSecond: 30, engineVersion: '0.7.0', datasetVersion: 'fm84-2026-07-03', tacticVersion: '4-2-3-1-placeholder' });
  sim.kickoff(0, 'home');
  sim.refreshTeamRoles(0);
  let active: Rec | null = null;
  let activeBackstop0 = 0;
  const beyond: Rec[] = [];
  let retreatN = 0;
  let maxOverAll = -Infinity;
  for (let tick = 1; tick <= 162000; tick++) {
    sim.step(tick);
    const fl = sim.flight;
    if (active && (!fl || fl.startTick !== active.startTick)) {
      // Flight just resolved THIS tick: measure overshoot NOW (after step).
      const tp = active.target;
      active.endTick = tick;
      active.resolveOvershoot = +(attackX(tp.side, tp.x) - secondLast(sim, tp.side)).toFixed(2);
      active.backstopDelta = (sim.retreatBackstopCount ?? 0) - activeBackstop0;
      if (active.kickOvershoot > 0) beyond.push(active);
      active = null;
    }
    if (fl && fl.kind === 'pass' && fl.targetPlayer && (!active || active.startTick !== fl.startTick)) {
      const tp = fl.targetPlayer;
      const atkDir = tp.side === 'home' ? 1 : -1;
      const runDirAtk = tp.runDirX * atkDir;
      const sl = secondLast(sim, tp.side);
      const kickOver = attackX(tp.side, tp.x) - sl;
      const isRetreat =
        tp.runKind !== null && runDirAtk < 0 &&
        tp.runPossSide === sim.possession && tp.runCarrier === fl.passer;
      const rec: Rec = {
        startTick: fl.startTick, target: tp, runKind: tp.runKind, runDirAtk,
        kickOvershoot: +kickOver.toFixed(2), maxPostKickOvershoot: -Infinity,
        snapOffsets: [], endTick: null, resolveOvershoot: null, backstopDelta: 0,
      };
      active = rec;
      activeBackstop0 = sim.retreatBackstopCount ?? 0;
      if (isRetreat) {
        retreatN += 1;
        if (kickOver > 0) beyond.push; // placeholder no-op; real push happens at resolve
      }
    }
    if (active && tick > active.startTick) {
      const tp = active.target;
      const over = attackX(tp.side, tp.x) - secondLast(sim, tp.side);
      if (over > active.maxPostKickOvershoot) active.maxPostKickOvershoot = over;
      if (over > maxOverAll) maxOverAll = over;
      if (active.kickOvershoot > 0 && over <= 0.35) active.snapOffsets.push(tick - active.startTick);
    }
  }
  // Flush: a flight still active at the final tick (never resolved in-loop)
  // must still be reported, with its last observed overshoot.
  if (active) {
    const tp = active.target;
    active.endTick = 162001;
    active.resolveOvershoot = +(attackX(tp.side, tp.x) - secondLast(sim, tp.side)).toFixed(2);
    active.backstopDelta = (sim.retreatBackstopCount ?? 0) - activeBackstop0;
    if (active.kickOvershoot > 0) beyond.push(active);
  }
  console.log(`seed ${seed}: retreatFlights=${retreatN} beyondAtKick=${beyond.length} maxPostKickOver=${maxOverAll === -Infinity ? 'n/a' : maxOverAll.toFixed(2)}`);
  for (const b of beyond) {
    console.log(`  ${b.target.input.name} (${b.runKind}, dirAtk=${b.runDirAtk.toFixed(2)}) kickOver=${b.kickOvershoot} duration=${b.endTick! - b.startTick} resolveOver=${b.resolveOvershoot} maxPostKick=${b.maxPostKickOvershoot === -Infinity ? 'no-obs-tick' : b.maxPostKickOvershoot.toFixed(2)} snapOffsets=[${b.snapOffsets.join(',')}] backstopDelta=${b.backstopDelta}`);
  }
}
