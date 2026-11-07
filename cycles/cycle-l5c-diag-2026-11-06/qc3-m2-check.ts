// QC-3 scratch v2: call decide(0) directly on the canonical T6 setup so
// the anticipation store reflects the scenario positions exactly.
// Q1: is the CB in the top-3 store? Q2 (forced): if in store, does M2
// chain within the 90-tick window and break T6(a)/(b)?
// Run from ~/workspace/SoccerAnalystAI:
//   node cycles/cycle-l5c-diag-2026-11-06/qc3-m2-check.ts
import { Sim } from "../../engine/src/sim.ts";
import { loadFixture } from "../../engine/src/fixtures.ts";
import type { MatchConfig } from "../../engine/src/types.ts";

const fixture = loadFixture(
  new URL("../../engine/fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);

function config(seed: number): MatchConfig {
  return {
    seed,
    matchDurationSeconds: 5400,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  };
}

function setup(seed: number, carrierPos: string) {
  const sim: any = new Sim(fixture.home, fixture.away, config(seed));
  sim.kickoff(0, "home");
  sim.refreshTeamRoles(0);
  const cb = sim.players.find(
    (p: any) => p.side === "home" && p.input.position === "DC",
  );
  const carrier = sim.players.find(
    (p: any) => p.side === "home" && p.input.position === carrierPos,
  );
  const ax = cb.x;
  const ay = cb.y;
  carrier.x = ax + 20;
  carrier.y = ay;
  cb.x = ax;
  cb.y = ay;
  sim.carrier = carrier;
  sim.possession = "home";
  return { sim, cb, carrier, ax, ay };
}

for (const seed of [42, 1, 2]) {
  for (const carrierPos of ["DM", "MC"]) {
    const { sim, cb, carrier } = setup(seed, carrierPos);
    sim.decide(0);
    const ant = sim.anticipation;
    const names = ant ? ant.players.map((p: any) => p.input.name) : [];
    const cbInStore = ant ? ant.players.includes(cb) : false;
    const flightLaunched = !!sim.flight;
    console.log(
      `seed ${seed} carrier=${carrier.input.name}(${carrierPos}): ` +
        `store=[${names.join(", ")}] CB-in-store=${cbInStore} ` +
        `flight-at-decide=${flightLaunched} carrier-after-decide=${sim.carrier ? sim.carrier.input.name : "NONE"}`,
    );
  }
}

// Q2 forced: put the CB in the store and trace 90 ticks.
{
  const { sim, cb, carrier } = setup(42, "DM");
  sim.decide(0);
  // Force the store to include the CB (keep the other two from decide).
  const others = (sim.anticipation?.players ?? []).filter((p: any) => p !== cb).slice(0, 2);
  sim.anticipation = { side: "home", players: [cb, ...others] };
  // Make sure the carrier still holds the ball for the window: if decide
  // launched a flight, clear it and restore the carrier (scratch only).
  if (!sim.carrier) {
    sim.flight = null;
    sim.carrier = carrier;
    sim.possession = "home";
  }
  const x0 = cb.x;
  let firstM1Tick: number | null = null;
  let firstM1Dir = 0;
  let m2Ticks = 0;
  let m1Ticks = 0;
  let carrierLostAt: number | null = null;
  for (let tick = 1; tick <= 90; tick++) {
    sim.step(tick);
    if (sim.carrier !== carrier) {
      carrierLostAt = tick;
      break;
    }
    if (cb.runKind === "m2") m2Ticks++;
    if (cb.runKind === "m1") {
      m1Ticks++;
      if (firstM1Tick === null) {
        firstM1Tick = tick;
        firstM1Dir = cb.runDirX;
      }
    }
  }
  const net = cb.x - x0;
  console.log(
    `FORCED CB-in-store trace: firstM1Tick=${firstM1Tick} firstM1DirX=${firstM1Dir.toFixed(2)} ` +
      `m2Ticks=${m2Ticks} m1Ticks=${m1Ticks} netAttackDisp=${net.toFixed(2)}m ` +
      `carrierLostAt=${carrierLostAt} T6a-pass=${firstM1Tick !== null && firstM1Tick <= 30 && firstM1Dir > 0} ` +
      `T6b-pass=${net > 0 && net <= 10.5}`,
  );
}
