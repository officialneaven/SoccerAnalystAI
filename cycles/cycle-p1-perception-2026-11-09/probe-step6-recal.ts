// P1 step-6 recalibration probe (direction (a)): measure what T6/T7/T8
// can still observe under P1-REC, before choosing recalibrated asserts.
// - T6/T7: M1-leg displacement BEFORE store entry (m2Entry stamp) vs
//   net over the 90-tick window; store-entry tick; first-M1 tick/dir.
// - T8: ballY / clamp(ballY,30,38) / GK x,y / gkSweepTicks over 240 ticks
//   on the step-6 tree (pass target changed Rashford -> Amad at tick 90).
// Usage: node probe-step6-recal.ts <engineRoot>  (from the cycle dir)
import { pathToFileURL } from "node:url";
const engineRoot = process.argv[2];
const { Sim } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
const fixture = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
function config(seed: number, seconds = 5400): any {
  return {
    seed,
    matchDurationSeconds: seconds,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  };
}
const attackX = (side: string, x: number) => (side === "home" ? x : 110 - x);
const secondLast = (sim: any, side: string): number => {
  const opps = sim.players
    .filter((o: any) => o.side !== side)
    .map((o: any) => attackX(side, o.x))
    .sort((a: number, b: number) => b - a);
  return opps.length >= 2 ? opps[1] : 0;
};

function t6Setup(seed: number, lastPossTick: number, cbDx: number) {
  const sim: any = new Sim(fixture.home, fixture.away, config(seed));
  sim.kickoff(0, "home");
  sim.refreshTeamRoles(0);
  const cb = sim.players.find((p: any) => p.side === "home" && p.input.position === "DC");
  const carrier = sim.players.find((p: any) => p.side === "home" && p.input.position === "DM");
  const ax = cb.x;
  const ay = cb.y;
  carrier.x = ax + 20;
  carrier.y = ay;
  cb.x = ax + cbDx;
  cb.y = ay;
  sim.carrier = carrier;
  sim.possession = "home";
  sim.ballX = carrier.x;
  sim.ballY = carrier.y;
  sim.lastPossessionTick = lastPossTick;
  sim.decide(0);
  const ant = sim.anticipation;
  const cbInStore = ant ? ant.players.includes(cb) : false;
  if (!sim.carrier) {
    sim.flight = null;
    sim.carrier = carrier;
    sim.possession = "home";
    sim.ballX = carrier.x;
    sim.ballY = carrier.y;
  }
  return { sim, cb, carrier, ax, ay, cbInStore };
}

// ---- Part A: T6 (BuildUp, lastPossTick=-1000, cbDx=0) ----
for (const seed of [1, 2, 42]) {
  const { sim, cb, carrier, cbInStore } = t6Setup(seed, -1000, 0);
  const x0 = cb.x;
  let entryTick: number | null = null;
  let firstM1Tick: number | null = null;
  let firstM1Dir = 0;
  const trace: string[] = [];
  for (let tick = 1; tick <= 90; tick++) {
    sim.step(tick);
    if (tick === 1) {
      // role read like the test (via tick 1)
    }
    const inStore = sim.anticipation ? sim.anticipation.players.includes(cb) : false;
    if (inStore && entryTick === null) entryTick = tick;
    if (cb.runKind === "m1" && firstM1Tick === null) {
      firstM1Tick = tick;
      firstM1Dir = cb.runDirX;
    }
    if (tick <= 8 || tick % 30 === 0) {
      trace.push(`t${tick}:x=${cb.x.toFixed(2)},rk=${cb.runKind},inStore=${inStore},m2e=${cb.m2EntryX === null ? "null" : cb.m2EntryX.toFixed(2)}`);
    }
    if (sim.carrier !== carrier) break;
  }
  const legNet = entryTick === null ? cb.x - x0 : (cb.m2EntryX === null ? NaN : cb.m2EntryX - x0);
  console.log(`T6 seed ${seed}: inStore@0=${cbInStore} role@1=${cb.teamRole} entryTick=${entryTick} firstM1Tick=${firstM1Tick} dir=${firstM1Dir.toFixed(2)} legNet=${Number.isNaN(legNet) ? "NaN" : legNet.toFixed(2)} net90=${(cb.x - x0).toFixed(2)}`);
  console.log(`  ${trace.join(" | ")}`);
}

// ---- Part B: T7 (Progress, lastPossTick=0, CB at secondLast-2) ----
for (const seed of [1, 2, 42]) {
  const { sim, cb, carrier, ay, cbInStore } = t6Setup(seed, 0, 0);
  if (cbInStore) {
    console.log(`T7 seed ${seed}: inStore@0=true (skip, like the test)`);
    continue;
  }
  const sl0 = secondLast(sim, "home");
  cb.x = sl0 - 2;
  cb.y = ay;
  carrier.x = cb.x - 20;
  carrier.y = ay;
  sim.ballX = carrier.x;
  sim.ballY = carrier.y;
  const x0 = cb.x;
  let entryTick: number | null = null;
  let firstM1Tick: number | null = null;
  let maxOver = -Infinity;
  const trace: string[] = [];
  for (let tick = 1; tick <= 90; tick++) {
    sim.step(tick);
    const inStore = sim.anticipation ? sim.anticipation.players.includes(cb) : false;
    if (inStore && entryTick === null) entryTick = tick;
    if (cb.runKind === "m1" && firstM1Tick === null) firstM1Tick = tick;
    const over = attackX("home", cb.x) - secondLast(sim, "home");
    if (over > maxOver) maxOver = over;
    if (tick <= 8 || tick % 30 === 0) {
      trace.push(`t${tick}:x=${cb.x.toFixed(2)},rk=${cb.runKind},inStore=${inStore},m2e=${cb.m2EntryX === null ? "null" : cb.m2EntryX.toFixed(2)}`);
    }
    if (sim.carrier !== carrier) break;
  }
  const legAdv = entryTick === null ? cb.x - x0 : (cb.m2EntryX === null ? NaN : cb.m2EntryX - x0);
  console.log(`T7 seed ${seed}: role@1=${cb.teamRole} entryTick=${entryTick} firstM1Tick=${firstM1Tick} legAdv=${Number.isNaN(legAdv) ? "NaN" : legAdv.toFixed(2)} adv90=${(cb.x - x0).toFixed(2)} maxOver=${maxOver.toFixed(2)}`);
  console.log(`  ${trace.join(" | ")}`);
}

// ---- Part C: T8 (GK sweep, seed 42, 240 ticks) ----
{
  const sim: any = new Sim(fixture.home, fixture.away, config(42));
  sim.kickoff(0, "home");
  sim.refreshTeamRoles(0);
  const gk = sim.players.find((p: any) => p.side === "home" && p.input.position === "GK");
  const carrier = sim.players.find((p: any) => p.side === "home" && p.input.position === "DM");
  carrier.x = 60;
  carrier.y = 20;
  sim.carrier = carrier;
  sim.possession = "home";
  sim.ballX = 60;
  sim.ballY = 20;
  let prevCarrier: any = carrier;
  for (let tick = 1; tick <= 240; tick++) {
    sim.step(tick);
    if (tick % 10 === 0 || (sim.carrier !== prevCarrier && tick > 1)) {
      const ty = Math.min(38, Math.max(30, sim.ballY));
      console.log(`T8 t${tick}: ball=(${sim.ballX.toFixed(1)},${sim.ballY.toFixed(1)}) ty=${ty.toFixed(1)} gk=(${gk.x.toFixed(2)},${gk.y.toFixed(2)}) sweep=${sim.gkSweepTicks ?? 0} carrier=${sim.carrier ? sim.carrier.input.name : "null"}`);
    }
    prevCarrier = sim.carrier;
  }
}
