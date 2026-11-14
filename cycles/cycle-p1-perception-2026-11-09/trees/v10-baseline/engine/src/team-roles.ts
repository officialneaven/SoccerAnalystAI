// Team-level role assignment (Stage F, League-Soccer two-tier
// spirit, reimplemented — no repo code). PURE: no I/O, no RNG.
//
// The team controller assigns ONE structural role per player, per
// phase (file 55); per-player execution (the step loop) then
// executes within that role. Assignment (intent) and execution
// (defState in snapshots) can differ — a Press-role player beyond
// press radius executes Holding Line instead — and that gap is
// itself a meaningful stat (role adherence, pillar 2), not a bug.
//
// Inputs, Law 2: formation (fixture, REAL), phase (file 55, from
// the sim's own phaseAt), instructions (Sakura PROVISIONAL —
// lineHeight/pressIntensity/tempo/width are placeholders until
// Danny approves real instructions). Position proficiency is
// BLANK (not in the fixture — see stat-provenance.ts), so
// assignment is position-only; form grades are all null in the DB
// build, so no form-based role changes. Club strength (file 22)
// does NOT assign roles — it scales execution (relativeStrength
// in sim.ts), not structure.
import type { PhaseLabel } from "./types.ts";

export type TeamRole =
  | "Goalkeeper"
  | "BuildUp" // in possession: build from the back
  | "Progress" // in possession: carry the ball forward
  | "Attack" // in possession: final-third threat
  | "Press" // out of possession: close the carrier
  | "HoldLine" // out of possession: hold the defensive line
  | "Cover" // out of possession: cover a pressing teammate
  | "Guard" // out of possession: guard a zone (DM)
  | "Mark"; // out of possession: track a man

// Attacking phases (possession side) vs defensive phases, per the
// sim's phaseAt vocabulary. A side's phase already encodes
// possession, so no separate hasPossession flag is needed.
const ATTACKING_PHASES: PhaseLabel[] = [
  "build_up",
  "progression",
  "organised_attack",
  "attacking_transition",
];

function roleInPossession(position: string, phase: PhaseLabel): TeamRole {
  if (position === "GK") return "Goalkeeper";
  const back = ["DC", "DL", "DR"].includes(position);
  const mid = ["DM", "MC", "WBL", "WBR"].includes(position);
  const front = ["AMC", "AML", "AMR", "STC"].includes(position);
  if (!back && !mid && !front) return "Progress"; // unknown position: safe fallback
  switch (phase) {
    case "build_up":
      // Back + DM build, midfield progresses, front attacks.
      if (back || position === "DM") return "BuildUp";
      if (mid) return "Progress";
      return "Attack";
    case "progression":
      if (back) return "BuildUp";
      if (mid) return "Progress";
      return "Attack";
    case "organised_attack":
      // Back recycles, DM/MC progress, wingbacks + front attack.
      if (back) return "BuildUp";
      if (position === "DM" || position === "MC") return "Progress";
      return "Attack";
    case "attacking_transition":
      // Counter: back line pushes up late, everyone else attacks.
      if (back) return "Progress";
      return "Attack";
    default:
      return "Progress";
  }
}

function roleOutOfPossession(
  position: string,
  phase: PhaseLabel,
  pressIntensity: number,
): TeamRole {
  if (position === "GK") return "Goalkeeper";
  const back = ["DC", "DL", "DR"].includes(position);
  const front = ["AMC", "AML", "AMR", "STC"].includes(position);
  if (!back && !["DM", "MC", "WBL", "WBR"].includes(position) && !front) {
    return "Mark"; // unknown position: safe fallback
  }
  if (phase === "defensive_transition") {
    // Counter-press: back holds, DM guards, everyone else presses.
    if (back) return "HoldLine";
    if (position === "DM") return "Guard";
    return "Press";
  }
  // Organised defence: back holds, DM guards, forwards press
  // from the front; midfield presses only under a high-press
  // instruction (>= 0.7, provisional threshold), else marks.
  if (back) return "HoldLine";
  if (position === "DM") return "Guard";
  if (front) return "Press";
  return pressIntensity >= 0.7 ? "Press" : "Mark";
}

/**
 * Assign one structural role per player, in input order.
 * `positions` must be the sim's NORMALIZED positions
 * (resolvePosition at load); unrecognized positions fall back to
 * Progress (attacking) / Mark (defensive) rather than crashing.
 * `phase` is the SIDE's own phase (possession side → attacking
 * phase, other side → defensive phase, per phaseAt).
 */
export function assignRoles(
  positions: string[],
  phase: PhaseLabel,
  pressIntensity: number,
): TeamRole[] {
  const attacking = ATTACKING_PHASES.includes(phase);
  return positions.map((pos) =>
    attacking
      ? roleInPossession(pos, phase)
      : roleOutOfPossession(pos, phase, pressIntensity),
  );
}
