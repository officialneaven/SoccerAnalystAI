// B1 verification run (AMEND-C QC round 1, option (a)) — scratch only.
// Runs the UNIT-FIXED computeLeadPoint (scratch-b1/pass-fixed.ts = snapshot
// pass.ts + AMEND-C §1.3: jogSpeedMS × TICKS_PER_SECOND) on the three
// DIAG-L5 reference cases, recreated from diag-l5-raw.json group means.
// NOT a production sim: pure function calls on reconstructed geometry only.
// Geometry per group: carrier (20,34); receiver (20+d0, 34) with
// d0 = 20 * meanTFlight + 2 (arrival radius: the ball resolves 2 m short
// of the lead, so the carrier-to-receiver distance at kick is ~2 m more
// than 20 * tFlight; drag is second-order, inside the ±30% band).
// Direction is NOT in the raw JSON (flightRows carry no velocity vector),
// so all three directions are run and reported: away (+x, goalward — the
// design's primary M1 case), toward (-x), sideways (+y).
import { computeLeadPoint, jogSpeedMS, sprintSpeedMS } from "./pass-fixed.ts";
import fs from "node:fs";

const raw = JSON.parse(
  fs.readFileSync(
    "/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-l5-velocity-2026-11-06/diag-l5-raw.json",
    "utf8",
  ),
);

function jog(pace: number, energy: number): number {
  const ef = 0.55 + (0.45 * energy) / 100;
  return (0.073 + (pace / 20) * 0.102) * ef;
}

// --- sanity: fixed helpers + snapshot standing-receiver case ---
console.log("sanity jog(15,100) =", jogSpeedMS(15, 100, false).toFixed(4), "(expect 4.485)");
console.log("sanity sprint(15,100) =", sprintSpeedMS(15, 100, false).toFixed(4), "(expect 8.073)");
console.log("sanity jog(20,100) =", jogSpeedMS(20, 100, false).toFixed(4), "(expect 5.25)");
const snap = computeLeadPoint(20, 34, 50, 34, 8, 0, { execSpeedMS: 8.073 });
console.log(
  "sanity standing-receiver away (carrier 20,34 receiver 50,34 exec 8.073): lead x =",
  snap.x.toFixed(2),
  "leadDist =",
  (snap.x - 50).toFixed(2),
  "(snapshot test expects lead x ≈ 70.31, leadDist ≈ 20.31)",
);

const rows = raw.l5.flatMap((s: any) => s.flightRows);
for (const rs of ["sprint-run", "jog-run", "no-live-run"]) {
  const g = rows.filter((r: any) => r.runState === rs);
  const tFlight = g.reduce((a: number, r: any) => a + r.flightTicks / 30, 0) / g.length;
  let execSum = 0;
  for (const r of g) {
    const j = jog(r.recvPace, r.recvEnergy) * 30; // correct m/s
    execSum += rs === "sprint-run" ? j * 1.8 : j;
  }
  const exec = execSum / g.length;
  const d0 = 20 * tFlight + 2;
  const cx = 20, cy = 34, rx = 20 + d0, ry = 34;
  console.log(`\n${rs}: n=${g.length} meanExec=${exec.toFixed(3)} m/s  meanTFlight=${tFlight.toFixed(3)} s  d0=${d0.toFixed(2)} m`);
  console.log(`  linear exec*tFlight = ${(exec * tFlight).toFixed(2)} m (the OLD §4.2 expectation)`);
  for (const [nm, vx, vy] of [["away (+x)", 1, 0], ["toward (-x)", -1, 0], ["sideways (+y)", 0, 1]] as const) {
    const lead = computeLeadPoint(cx, cy, rx, ry, vx, vy, { execSpeedMS: exec });
    const leadDist = Math.hypot(lead.x - rx, lead.y - ry);
    console.log(`  ${nm}: lead=(${lead.x.toFixed(2)}, ${lead.y.toFixed(2)}) leadDist=${leadDist.toFixed(2)} m  t*=${lead.travelTime.toFixed(3)} s`);
  }
}
