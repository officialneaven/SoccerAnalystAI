// P1 step-6 diagnosis: replicate amend-D T6/T7/T8 setups on the
// step-6 tree and log whether the CB enters the anticipation store
// mid-window (micro refresh) and what the carrier/ball do in T8.
// Usage: node probe-step6-t678.ts <engineRoot>
import { pathToFileURL } from "node:url";
const engineRoot = process.argv[2];
const { Sim } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
const fixture = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
function config(seed: number) {
  return {
    seed, matchDurationSeconds: 5400, ticksPerSecond: 30,
    engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  };
}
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

// ---- T6 (BuildUp) per seed ----
for (const seed of [1, 2, 42]) {
  const { sim, cb, carrier, cbInStore } = t6Setup(seed, -1000, 0);
  const x0 = cb.x;
  let firstM1Tick: number | null = null;
  let firstM1Dir = 0;
  let roleAtTick1: string | null = null;
  let carrierLostAt: number | null = null;
  let storeEntryTick: number | null = null;
  let firstBlockTick: number | null = null;
  for (let tick = 1; tick <= 90; tick++) {
    sim.step(tick);
    if (tick === 1) roleAtTick1 = cb.teamRole;
    if (sim.carrier !== carrier) {
      carrierLostAt = tick;
      break;
    }
    const inStore = sim.anticipation?.players.includes(cb) ?? false;
    if (inStore && storeEntryTick === null) storeEntryTick = tick;
    if (cb.runKind === "m1" && firstM1Tick === null) {
      firstM1Tick = tick;
      firstM1Dir = cb.runDirX;
    }
    if (firstBlockTick === null && cb.runKind === null && cb.offBallIntent?.kind === "HOLD") firstBlockTick = tick;
  }
  console.log(
    `T6 seed ${seed}: P1-start inStore=${cbInStore} role1=${roleAtTick1} carrierLostAt=${carrierLostAt} ` +
    `firstM1Tick=${firstM1Tick} dir=${firstM1Dir.toFixed(2)} storeEntryTick=${storeEntryTick} ` +
    `net=${(cb.x - x0).toFixed(2)} runKind@${90}=${cb.runKind} intent=${cb.offBallIntent?.kind ?? "-"}`,
  );
}

// ---- T7 (Progress) per seed ----
function secondLast(sim: any, side: string) {
  const xs = sim.players.filter((p: any) => p.side !== side).map((p: any) => p.x);
  xs.sort((a: number, b: number) => (side === "home" ? b - a : a - b));
  return xs[1];
}
function attackX(side: string, x: number) { return side === "home" ? x : 110 - x; }
for (const seed of [1, 2, 42]) {
  const { sim, cb, carrier, ay, cbInStore } = t6Setup(seed, 0, 0);
  if (cbInStore) { console.log(`T7 seed ${seed}: skipped at setup (cbInStore)`); continue; }
  const sl0 = secondLast(sim, "home");
  cb.x = sl0 - 2;
  cb.y = ay;
  carrier.x = cb.x - 20;
  carrier.y = ay;
  sim.ballX = carrier.x;
  sim.ballY = carrier.y;
  const x0 = cb.x;
  let roleAtTick1: string | null = null;
  let lostAt: number | null = null;
  let storeEntryTick: number | null = null;
  let maxOver = -Infinity;
  for (let tick = 1; tick <= 90; tick++) {
    sim.step(tick);
    if (tick === 1) roleAtTick1 = cb.teamRole;
    if (sim.carrier !== carrier) { lostAt = tick; break; }
    const inStore = sim.anticipation?.players.includes(cb) ?? false;
    if (inStore && storeEntryTick === null) storeEntryTick = tick;
    const over = attackX("home", cb.x) - secondLast(sim, "home");
    if (over > maxOver) maxOver = over;
  }
  console.log(
    `T7 seed ${seed}: role1=${roleAtTick1} lostAt=${lostAt} storeEntryTick=${storeEntryTick} ` +
    `advance=${(cb.x - x0).toFixed(2)} maxOver=${maxOver.toFixed(2)} runKind=${cb.runKind} intent=${cb.offBallIntent?.kind ?? "-"}`,
  );
}

// ---- T8 (GK sweep) ----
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
  for (let tick = 1; tick <= 150; tick++) {
    sim.step(tick);
    if (tick % 30 === 0 || (tick >= 88 && tick <= 92)) {
      console.log(
        `T8 t=${tick} carrier=${sim.carrier?.input.name ?? "-"} ball=(${sim.ballX.toFixed(1)},${sim.ballY.toFixed(1)}) ` +
        `flight=${sim.flight ? sim.flight.kind + "->" + sim.flight.targetPlayer?.input.name : "-"} ` +
        `gk=(${gk.x.toFixed(2)},${gk.y.toFixed(2)})`,
      );
    }
  }
  console.log(`T8 final: gk=(${gk.x.toFixed(2)},${gk.y.toFixed(2)}) gkSweepTicks=${sim.gkSweepTicks}`);
}
console.log("done");
