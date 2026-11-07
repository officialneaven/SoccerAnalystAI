// Goalkeeper subsystem — PURE functions (no I/O, no RNG, no sim
// state). The sim (sim.ts) owns movement, flight and rolls; this
// module owns the GK numbers so they are unit-testable in isolation.
//
// Source + licence: ideas/parameters reimplemented from study, NOT
// copied code. Checklist of GK states from open-football (Apache
// 2.0, repos/open-football, player_state_transitions.dot role x
// state machine: GK 16 states); the sim implements the subset
// marked IMPLEMENTED, the rest are documented gaps, never silently
// approximated:
//   IMPLEMENTED: Standing, Preparing for Save, Diving, Coming Out,
//     Holding Ball, Distributing, Take Ball (loose-ball win via the
//     Take Ball window), Catching vs Punching (as a catch/parry
//     OUTCOME choice, not a state — punching attr is BLANK, see
//     stat-provenance.ts).
//   NOT IMPLEMENTED (stated, not hidden): Returning to Goal (the
//     kickoff anchor reset is instant, so there is no return
//     journey to track — a "returning" label would be cosmetic);
//     Jumping (no high-ball distinction in 2D; Diving covers lateral
//     movement); Throwing as a distinct action (distribution is a
//     pass launch); Picking Up Ball as a distinct animation (the
//     Take Ball window covers the pickup).
// Ball-physics separation follows League-Soccer (Apache 2.0) and
// open-football: the GK is a subsystem of the engine, not a
// parameter inside the shot formula.
//
// Inputs are REAL fixture attrs only (handling, reflexes,
// positioning, aerial_reach, one_on_ones — all verified present in
// the fixture; see stat-provenance.ts). BLANK attrs (rushing_out,
// punching, kicking, throwing, communication, eccentricity,
// concentration) have documented BLANK modes in the sim, not values
// invented here.

export type GkState =
  | "Standing"
  | "Preparing for Save"
  | "Diving"
  | "Coming Out"
  | "Returning to Goal"
  | "Holding Ball"
  | "Distributing";

// Reach (m) a GK covers around their arrival position: reflexes get
// the GK off the mark, aerial_reach extends the dive, positioning
// puts them in the right place to start with. Range ~1.3 (all 1s)
// to ~3.9 (all 20s); Lammens (15/16/14) -> 3.26 m, Raya
// (19/13/13) -> 3.26 m. PROVISIONAL calibration (2026-10-31 round),
// tuned against the goals target after measurement, not measured
// from real GK data.
export function gkReachM(attrs: {
  reflexes: number;
  aerial_reach: number;
  positioning: number;
  one_on_ones: number;
}, comingOut: boolean): number {
  const reaction = comingOut ? attrs.one_on_ones : attrs.reflexes;
  return (
    1.2 +
    (reaction / 20) * 1.0 +
    (attrs.aerial_reach / 20) * 1.2 +
    (attrs.positioning / 20) * 0.5
  );
}

// Save probability for an ON-TARGET shot, resolved at ARRIVAL
// (shot v2): the GK's arrival position vs the shot target point.
// Inside reach the GK is strong (0.83 base, Stage B calibration
// round 4, 2026-10-31: GKs stand on the line, so base 0.92 gave
// 1.60, base 0.85 gave 1.80, base 0.83 gave 2.20 (5 seeds, Stage E
// blocks active). Round 3 tried 0.80 — and OVERSHOT on 10 seeds
// (mean 3.70, median 3.5, broadly high, not one outlier) — so
// 0.80 is reverted to 0.83. Lesson recorded: goal counts are
// chaotic across base changes (a -0.03 base step moved the same
// 5 seeds from 11 to 17 goals via trace divergence + shot volume,
// far more than the saveProb arithmetic predicts), so the base
// is judged on 10-seed means, never on 5-seed means, and no
// further base step is taken without a 10-seed verdict. Never
// reach + on-target + base together. Known split gap: on-target
// ~50% and save rate ~87% are both individually above real
// (~33% / ~70%) while their product lands near the target — a
// future round should calibrate the accuracy roll and the save
// roll jointly, not just the base.
export function gkSaveProb(
  attrs: {
    handling: number;
    reflexes: number;
    aerial_reach: number;
    positioning: number;
    one_on_ones: number;
  },
  gkDistToTargetM: number,
  comingOut: boolean,
): { reachM: number; saveProb: number } {
  const reachM = gkReachM(attrs, comingOut);
  const beyond = Math.max(0, gkDistToTargetM - reachM);
  // C2 (2026-11-01, joint calibration, vong-09) in two passes:
  // pass 1 base 0.83 -> 0.79 did NOT move realized contest save
  // rates (box 80.6% -> 81.0%, FK 64.7% -> 81.3% — composition
  // shift from the roll cut + small-n noise, not a base failure
  // of flow, but the projection anchored on the base delta was
  // wrong). Pass 2 (C2b): base 0.79 -> 0.69, anchored on MEASURED
  // realized 80.0% at 0.79 (not on the delta), targeting realized
  // ~70% — the real overall on-target save rate comparator
  // (~70-72%) — so goals return to 2.5-3.0/match at ~25 shots.
  // PROVISIONAL: verify by measurement; if realized lands far
  // from 70%, the shots/goals targets themselves need revisiting
  // (on-target 34% caps conversion), not another blind base cut.
  const saveProb = Math.max(
    0.05,
    Math.min(
      0.90,
      0.69 - beyond * 0.18 + (attrs.handling / 20 - 0.65) * 0.1,
    ),
  );
  return { reachM, saveProb };
}

// Catch vs parry on a saved shot, from handling only (punching is
// BLANK, so no punch branch exists). Lammens (13) -> 0.71 catch,
// Raya (16) -> 0.79 catch. PROVISIONAL.
export function gkCatchProb(handling: number): number {
  return 0.35 + (handling / 20) * 0.55;
}

// GK distribution (throw/kick-out modelled as a pass launch):
// passing is REAL in the fixture; kicking/throwing are BLANK so no
// separate kick/throw skill exists. Pressure at the GK lowers it.
export function gkDistributionProb(passing: number, pressure01: number): number {
  return Math.max(
    0.6,
    Math.min(0.95, 0.75 + (passing / 20) * 0.15 - pressure01 * 0.1),
  );
}

// 1v1 detection for Coming Out: shooter through with no defender
// within 5 m and close to goal. Uses one_on_ones + pace in the sim
// (rushing_out is BLANK, so no rushing_out term exists).
export function isOneOnOne(
  nearestDefDistM: number,
  distToGoalM: number,
): boolean {
  return nearestDefDistM > 5 && distToGoalM < 16;
}
