// P1 M1 — flank sanity test (DESIGN-P1 §1).
// The ANCHORS table had DR/DL swapped vs the AML/AMR convention
// (y<34 = left flank for a side attacking +x) and anchorFor only
// mirrored x for the away side, so Mazraoui/Shaw (MU) + Saka/Tzolis
// (ARS) played the wrong flank 100% of the time (DIAG §4 M1).
// Three layers:
//  (i)   unit anchorFor: 14 positions x 2 sides — 0 wrong (hard gate).
//  (ii)  adjustedAnchor at runtime: 0 wrong (hard gate) — this is
//        what M1 actually fixes (custom fixture anchors + mirror-y).
//  (iii) runtime positions in SETTLE windows only (3 s after kickoff
//        and 3 s after each restart, sampled 1/s): 0 wrong-flank
//        frames for wide roles (|anchor y - 34| >= 20). Open-play
//        crossing (winger cutting inside, defender following a mark
//        across) is legal movement and is NOT asserted here —
//        asserting every frame would be flaky by construction.
import test from "node:test";
import assert from "node:assert/strict";
import { Sim, anchorFor, anchorForPlayer } from "../src/sim.ts";
import { loadFixture } from "../src/fixtures.ts";
import type { MatchConfig } from "../src/types.ts";

const fixture = loadFixture(
  new URL("../fixtures-mu-vs-arsenal.json", import.meta.url).pathname,
);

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

// Flank of a position, in the side's own attacking frame:
// R = right flank, L = left flank, C = central (y == 34).
const FLANK: Record<string, "R" | "L" | "C"> = {
  GK: "C", DR: "R", DC: "C", DL: "L", DM: "C", MC: "C", AMC: "C",
  AML: "L", AMR: "R", STC: "C", WBL: "L", WBR: "R", MR: "R", ML: "L",
};
const POSITIONS = Object.keys(FLANK);

// Expected sign of (y - 34) for a flank, given the side's attacking
// direction: home attacks +x (R = y > 34), away attacks -x, so the
// away right flank is y < 34 (mirrored).
function expectedSign(pos: string, side: string): number {
  const f = FLANK[pos];
  if (f === "C") return 0;
  const homeSign = f === "R" ? 1 : -1;
  return side === "home" ? homeSign : -homeSign;
}

test("P1 M1 (i): anchorFor puts every position on the right flank, both sides", () => {
  const wrong: string[] = [];
  for (const pos of POSITIONS) {
    for (const side of ["home", "away"] as const) {
      const [, y] = anchorFor(pos, side);
      const got = Math.sign(y - 34);
      const want = expectedSign(pos, side);
      if (got !== want) wrong.push(`${pos}/${side}: y=${y} (want sign ${want})`);
    }
  }
  assert.equal(wrong.length, 0, `wrong-flank anchors: ${wrong.join("; ")}`);
});

test("P1 M1 (ii): adjustedAnchor keeps every player on the right flank (fixture anchors + mirror-y)", () => {
  const sim: any = new Sim(fixture.home, fixture.away, config(42));
  sim.kickoff(0, "home");
  // Reference is the player's OWN anchor (anchorForPlayer, incl.
  // custom fixture anchors): adjustedAnchor only adds lineHeight /
  // width shifts (<= 6 m), which must never flip the flank. Note
  // the two DCs per side carry custom anchors y=26 / y=42 — they
  // are left/right centre-backs, not y=34 centrals, so the check
  // is sign-preservation vs the custom anchor, not vs the table.
  // (M1 (f): mirror-y swaps the away DC pair's left/right identity
  // — same role, different wing — which this sign check accepts.)
  const wrong: string[] = [];
  for (const p of sim.players) {
    const [, ay] = sim.adjustedAnchor(p);
    const [, anchorY] = anchorForPlayer(p.input, p.side);
    const got = Math.sign(ay - 34);
    const want = Math.sign(anchorY - 34);
    if (got !== want) {
      wrong.push(`${p.input.name} ${p.input.position}/${p.side}: adjustedAnchor y=${ay} vs anchor y=${anchorY}`);
    }
  }
  assert.equal(wrong.length, 0, `wrong-flank adjusted anchors: ${wrong.join("; ")}`);
});

test("P1 M1 (iii): 0 wrong-flank frames in settle windows (180 s, seed 42)", () => {
  const sim: any = new Sim(fixture.home, fixture.away, config(42));
  sim.kickoff(0, "home");
  sim.refreshTeamRoles(0);
  // Settle windows: [0, 90] after kickoff, and 90 ticks after each
  // restart delivery (restart state non-null -> null) or kickoff
  // event (goal -> kickoff resets everyone to anchors).
  const windows: Array<[number, number]> = [[0, 90]];
  let prevRestart = false;
  let prevKickoffs = 0;
  let checkedFrames = 0;
  const wrong: string[] = [];
  for (let tick = 1; tick <= 5400; tick++) {
    sim.step(tick);
    const curRestart = !!(sim.restartPending || sim.restartRestriction);
    if (prevRestart && !curRestart) windows.push([tick, tick + 90]);
    prevRestart = curRestart;
    const kickoffs = sim.events.filter((e: any) => e.type === "kickoff").length;
    if (kickoffs > prevKickoffs) {
      const last = sim.events.filter((e: any) => e.type === "kickoff").at(-1);
      windows.push([last.tick, last.tick + 90]);
    }
    prevKickoffs = kickoffs;
    if (tick % 30 !== 0) continue;
    const inWindow = windows.some(([a, b]) => tick >= a && tick <= b);
    if (!inWindow) continue;
    for (const p of sim.players) {
      const [, ay] = sim.adjustedAnchor(p);
      if (Math.abs(ay - 34) < 20) continue; // wide roles only
      const want = expectedSign(p.input.position, p.side);
      const got = Math.sign(p.y - 34);
      checkedFrames += 1;
      if (got !== want) {
        wrong.push(`tick ${tick}: ${p.input.name} ${p.input.position}/${p.side} y=${p.y.toFixed(1)} (anchor y=${ay.toFixed(1)})`);
      }
    }
  }
  assert.ok(checkedFrames > 0, "no settle-window frames were sampled");
  assert.equal(wrong.length, 0, `${wrong.length}/${checkedFrames} wrong-flank frames in settle windows: ${wrong.slice(0, 5).join("; ")}`);
});
