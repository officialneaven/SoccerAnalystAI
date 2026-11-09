// P1-REC step 6 probe: measure pre-kick displacement from store entry
// + how often store members are on a live M1 run (the B9 bound check).
// NOTE (QC-R-03): runs only on the step-6 tree — on the step-5 tree it
// yields entries=0 (anticipationContext is null there).
// Usage: node probe-step6-rec.ts <engineRoot>  (from the cycle dir)
import { pathToFileURL } from "node:url";
const engineRoot = process.argv[2];
const { Sim } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
const fixture = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
function config(seed: number, seconds = 180): MatchConfig {
  return {
    seed,
    matchDurationSeconds: seconds,
    ticksPerSecond: 30,
    engineVersion: "0.7.0",
    datasetVersion: "fm84-2026-07-03",
    tacticVersion: "4-2-3-1-placeholder",
  };
}

for (const seed of [42, 1, 2]) {
  const sim: any = new Sim(fixture.home, fixture.away, config(seed));
  sim.kickoff(0, "home");
  // per-player entry tracking
  const entry = new Map<any, { x: number; y: number; tick: number }>();
  const prevPos = new Map<any, { x: number; y: number }>();
  // The cap is per CONTEXT (possession, carrier) by design (§5.0):
  // a context change resets m2Entry, so the measurement baseline
  // resets with it. Without this, one receiver accumulates a fresh
  // 1.5 m per carrier change while staying in the store, and the
  // max reads as multi-context accumulation, not a cap breach.
  let prevCarrier: any = null;
  let prevPoss: string | null = null;
  let maxDisp = 0;
  let maxDispWho = "";
  let maxDispTick = 0;
  const disps: number[] = [];
  let m1InStoreTicks = 0;
  let storeMemberTicks = 0;
  let entries = 0;
  let flightSkipped = 0;
  for (let tick = 1; tick <= 5400; tick++) {
    sim.step(tick);
    // Context change resets every entry baseline (see note above).
    if (sim.carrier !== prevCarrier || sim.possession !== prevPoss) {
      entry.clear();
      prevCarrier = sim.carrier;
      prevPoss = sim.possession;
    }
    const ant = sim.anticipation;
    // Measure ONLY in the anticipation regime: the store must be
    // fresh for the current context (a stale store after a
    // possession change still lists the old side's players), and
    // restart / loose-ball windows are their own regimes — the
    // restart branch retreats defenders 9.15 m from the dead ball
    // and the loose-ball branch chases, both bypassing currentRun,
    // so neither is anticipation displacement.
    const ctxFresh =
      sim.anticipationContext === undefined ||
      (sim.anticipationContext !== null &&
        sim.anticipationContext.possession === sim.possession &&
        sim.anticipationContext.carrier === sim.carrier);
    const regimeOk =
      ctxFresh &&
      !sim.restartPending &&
      !sim.restartRestriction &&
      !sim.looseBall;
    if (!regimeOk) {
      entry.clear();
    }
    const inStore = new Set(ant ? ant.players : []);
    for (const p of sim.players) {
      // Teleport detector: a >1 m jump in one tick is a placement
      // (kickoff / goal reset / wall setup), not a run — the entry
      // point is meaningless after it, so reset the entry. Without
      // this, a goal-reset teleport reads as a ~25 m "displacement".
      const pp = prevPos.get(p);
      if (pp && Math.hypot(p.x - pp.x, p.y - pp.y) > 1) entry.delete(p);
      prevPos.set(p, { x: p.x, y: p.y });
      // A flight targeting this player ends the pre-kick window: the
      // displacement during flight is the "flight part" of the B9
      // bound, not pre-kick movement. Reset the entry so post-flight
      // positions do not inflate the pre-kick max.
      if (sim.flight && sim.flight.targetPlayer === p) {
        entry.delete(p);
        flightSkipped++;
        continue;
      }
      // Outside the anticipation regime, record nothing (entries
      // were cleared above; a fresh entry starts when the regime
      // resumes with a fresh store).
      if (!regimeOk) continue;
      const wasIn = entry.has(p);
      if (inStore.has(p)) {
        storeMemberTicks++;
        if (!wasIn) {
          entry.set(p, { x: p.x, y: p.y, tick });
          entries++;
        } else {
          const e = entry.get(p)!;
          const d = Math.hypot(p.x - e.x, p.y - e.y);
          disps.push(d);
          if (d > maxDisp) {
            maxDisp = d;
            maxDispWho = `${p.input.name} ${p.input.position}/${p.side}`;
            maxDispTick = tick;
          }
        }
        if (p.runKind === "m1") m1InStoreTicks++;
      } else if (wasIn) {
        entry.delete(p);
      }
    }
  }
  disps.sort((a, b) => a - b);
  const pct = (q: number) => disps.length ? disps[Math.min(disps.length - 1, Math.floor(q * disps.length))].toFixed(2) : "n/a";
  console.log(
    `seed ${seed}: entries=${entries} maxDisp=${maxDisp.toFixed(2)}m (${maxDispWho} tick ${maxDispTick}) ` +
    `p50=${pct(0.5)} p95=${pct(0.95)} p99=${pct(0.99)} ` +
    `m1InStoreTicks=${m1InStoreTicks}/${storeMemberTicks} storeMemberTicks=${storeMemberTicks}`,
  );
}
console.log("counters:", "anticipationHoldTicks, m2BlockHolds not instrumented (see code)");
