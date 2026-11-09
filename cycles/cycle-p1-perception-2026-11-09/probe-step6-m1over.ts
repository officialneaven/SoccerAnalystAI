// P1-REC step 6 diagnostic #3: log every observation of a store member
// with a live M1 run more than 1.9 m from its store entry, with full
// state — to find why the (B) cut did not fire.
// Usage: node probe-step6-m1over.ts <engineRoot>
import { pathToFileURL } from "node:url";
const engineRoot = process.argv[2];
const { Sim } = await import(pathToFileURL(`${engineRoot}/src/sim.ts`).href);
const { loadFixture } = await import(pathToFileURL(`${engineRoot}/src/fixtures.ts`).href);
const fixture = loadFixture(`${engineRoot}/fixtures-mu-vs-arsenal.json`);
const sim: any = new Sim(fixture.home, fixture.away, {
  seed: 42, matchDurationSeconds: 180, ticksPerSecond: 30,
  engineVersion: "0.7.0", datasetVersion: "fm84-2026-07-03",
  tacticVersion: "4-2-3-1-placeholder",
});
sim.kickoff(0, "home");
const entry = new Map<any, { x: number; y: number; tick: number }>();
const prevPos = new Map<any, { x: number; y: number }>();
let prevCarrier: any = null;
let prevPoss: string | null = null;
for (let tick = 1; tick <= 5400; tick++) {
  sim.step(tick);
  if (sim.carrier !== prevCarrier || sim.possession !== prevPoss) {
    entry.clear();
    prevCarrier = sim.carrier;
    prevPoss = sim.possession;
  }
  const ant = sim.anticipation;
  const ctxFresh =
    sim.anticipationContext !== null &&
    sim.anticipationContext.possession === sim.possession &&
    sim.anticipationContext.carrier === sim.carrier;
  const regimeOk =
    ctxFresh && !sim.restartPending && !sim.restartRestriction && !sim.looseBall;
  if (!regimeOk) entry.clear();
  const inStore = new Set(ant ? ant.players : []);
  for (const p of sim.players) {
    const pp = prevPos.get(p);
    if (pp && Math.hypot(p.x - pp.x, p.y - pp.y) > 1) entry.delete(p);
    prevPos.set(p, { x: p.x, y: p.y });
    if (sim.flight && sim.flight.targetPlayer === p) {
      entry.delete(p);
      continue;
    }
    if (!regimeOk) continue;
    const wasIn = entry.has(p);
    if (inStore.has(p)) {
      if (!wasIn) {
        entry.set(p, { x: p.x, y: p.y, tick });
      } else {
        const e = entry.get(p)!;
        const d = Math.hypot(p.x - e.x, p.y - e.y);
        if (p.runKind === "m1" && d > 1.9) {
          console.log(
            `t=${tick} ${p.input.name} ${p.input.position}/${p.side} d=${d.toFixed(2)} ` +
            `entryTick=${e.tick} runStart=(${p.runStartX.toFixed(1)},${p.runStartY.toFixed(1)}) runCap=${p.runCapM} ` +
            `m2Entry=(${p.m2EntryX?.toFixed(1)},${p.m2EntryY?.toFixed(1)}) m2Carrier=${p.m2EntryCarrier?.input.name ?? "-"} ` +
            `runCarrier=${p.runCarrier?.input.name ?? "-"} runPoss=${p.runPossSide} ` +
            `carrier=${sim.carrier?.input.name ?? "-"} poss=${sim.possession} ` +
            `antCtxCarrier=${sim.anticipationContext?.carrier?.input.name ?? "-"} ` +
            `intent=${p.offBallIntent?.kind ?? "-"} vCurr=${p.vCurr.toFixed(1)}`,
          );
        }
      }
    } else if (wasIn) {
      entry.delete(p);
    }
  }
}
console.log("done");
