// ATOMIC CORE — Sakura v1, 2026-10-30.
// One canonical micro-level calculation layer for EVERYTHING.
// Rule (governance, not just code): no metric, no sim formula, no
// suitability score may have its own private formula. Every number
// in the system must be either:
//   (a) an ATOMIC FACTOR — a function of micro inputs, or
//   (b) an AGGREGATION of atomic actions (count / sum / mean over
//       actions), or
//   (c) a PRODUCT of atomic factors (current ability).
// If a new metric cannot be expressed this way, it is not added
// until its atomic decomposition is written. This is what makes
// all parameters dynamic and mutually consistent: change one
// attribute, one form grade, one fatigue value, and every metric
// that depends on it moves through the same functions.
//
// Atomic levels, smallest to largest:
//   L0 micro inputs: attribute (1-20), distance (m), angle, speed,
//      pressure (nearest opponent distance + count), zone, phase,
//      minute, score state, energy, form grade, sharpness.
//   L1 atomic factors: fatigue, form, sharpness, suitability,
//      pressure, distance, angle, zone value, opponent strength.
//   L2 atomic actions: pass, control, dribble, shot, tackle, duel,
//      press, run, foul — each returns a probability / quality.
//   L3 current ability: per-role ability NOW, as a product of L1.
//   L4 metrics: M01-M100, suitability, advanced stats — all are
//      aggregations of L2 actions or products of L1 factors.
//   L5 impact: MBAPPE-style plus-minus, packing, PV/xT — all are
//      aggregations of L2 actions weighted by L1 zone value.
//
// All weights below are Sakura v1, versioned here. Change them
// here only; never copy a different weight into a metric file.

export type FormGrade = "S" | "A" | "B" | "C" | "D";
export type Zone = "ownThird" | "midThird" | "finalThird";
export type Phase = "buildup" | "progression" | "finalThird" | "transition" | "setPiece";

export interface MicroContext {
  minute: number; // 0-90
  zone: Zone;
  phase: Phase;
  scoreDiff: number; // own goals minus opponent goals
  isHome: boolean;
  opponentStrength: number; // 0-100, e.g. club strength
}

export interface ActorState {
  attributes: Record<string, number>; // 1-20
  energy: number; // 0-100
  injured: boolean;
  formGrade: FormGrade | null; // null = unknown -> neutral
  condition: number; // 0-100 (FM raw_condition, placeholder scale)
  matchSharpness: number; // 0-100
  positionSuitability: number; // 0-100, from suitability.ts
  tacticSuitability: number; // 0-100, from suitability.ts
}

// ---------- L1 atomic factors (each 0-1 unless noted) ----------

/** Fatigue: v0.7 curve. Injured halves again. */
export function fatigueFactor(a: ActorState): number {
  const base = 0.55 + 0.45 * (a.energy / 100);
  return a.injured ? base * 0.5 : base;
}

/** Form: static grades per Danny 2026-10-30 (S=5,A=4,B=3,C=2,D=1),
 *  normalised so that B (3) = 1.00. Unknown grade maps to B, so
 *  "unknown form" is neutral (x1.00), never a penalty. The raw
 *  S=5..D=1 scale lives in suitability.ts formValue(); this
 *  factor is the same scale divided by 3. */
export function formFactor(a: ActorState): number {
  const v = { S: 5, A: 4, B: 3, C: 2, D: 1 }[a.formGrade ?? "B"] ?? 3;
  return v / 3;
}

/** Sharpness: condition + match sharpness, 0.85-1.00.
 *  FM raw values are 0-10000, not 0-100: if the average exceeds
 *  100 it is divided by 100 first. Values already on a 0-100 scale
 *  pass through unchanged. */
export function sharpnessFactor(a: ActorState): number {
  let avg = (a.condition + a.matchSharpness) / 2;
  if (avg > 100) avg = avg / 100;
  return 0.85 + 0.15 * (avg / 100);
}

/** Suitability: 0.5 + 0.5 × (position/100) × (tactic/100).
 *  Range 0.50-1.00, monotonic: perfect suitability = 1.00, worst
 *  suitability = 0.50 (halves ability, never zeroes it). */
export function suitabilityFactor(a: ActorState): number {
  return 0.5 + 0.5 * (a.positionSuitability / 100) * (a.tacticSuitability / 100);
}

/** Pressure: nearest opponent distance d (m) + count of pressers.
 *  0 pressure at >=10 m, full pressure at 0 m. */
export function pressureFactor(nearestDistM: number, presserCount: number): number {
  const d = Math.max(0, 1 - nearestDistM / 10);
  return Math.min(1, d * (1 + 0.2 * Math.max(0, presserCount - 1)));
}

/** Distance decay for passes/shots: 1 at 0 m, ~0.5 at 40 m. */
export function distanceFactor(distM: number): number {
  return 1 / (1 + distM / 40);
}

/** Zone value (Sakura v1, for PV/xT/packing weights): how much a
 *  position is worth in scoring probability. Own third 0.04,
 *  mid third 0.10, final third 0.25. These are Sakura's own
 *  versioned values, not Opta's, not WIRIS's. */
export function zoneValue(zone: Zone): number {
  return zone === "ownThird" ? 0.04 : zone === "midThird" ? 0.10 : 0.25;
}

/** Opponent adjustment: stronger opponent shrinks ability. */
export function opponentFactor(ownStrength: number, oppStrength: number): number {
  return 1 + (ownStrength - oppStrength) / 200;
}

/** Score-state: trailing teams press more, leading teams sit.
 *  Returns a multiplier on pressing/attacking intent, 0.9-1.1. */
export function scoreStateFactor(scoreDiff: number): number {
  return scoreDiff < 0 ? 1.1 : scoreDiff > 0 ? 0.9 : 1.0;
}

// ---------- L2 atomic actions ----------

export interface ActionInput {
  actor: ActorState;
  ctx: MicroContext;
  distM: number;
  nearestOppDistM: number;
  presserCount: number;
  receiver?: ActorState;
  targetZone?: Zone;
}

function attr(a: ActorState, name: string): number {
  return (a.attributes[name] ?? 10) / 20;
}

/** Atomic pass: probability the pass reaches the receiver AND is
 *  controlled. One function, used by the sim AND by metric
 *  definitions (M72 pass accuracy is the mean of this over
 *  attempted passes, not a separate formula). */
export function evalPass(inp: ActionInput): { passProb: number; controlProb: number; successProb: number } {
  const a = inp.actor;
  const skill = 0.55 * attr(a, "passing") + 0.25 * attr(a, "vision") + 0.2 * attr(a, "decisions");
  const passProb =
    (0.55 +
      skill * 0.45 -
      pressureFactor(inp.nearestOppDistM, inp.presserCount) * 0.15 -
      (1 - distanceFactor(inp.distM)) * 0.2) *
    fatigueFactor(a) *
    formFactor(a) *
    sharpnessFactor(a);
  let controlProb = 0.95;
  if (inp.receiver) {
    controlProb =
      0.85 +
      ((attr(inp.receiver, "first_touch") + attr(inp.receiver, "technique")) / 2) * 0.15 -
      pressureFactor(inp.nearestOppDistM, inp.presserCount) * 0.1;
  }
  return {
    passProb: clamp01(passProb),
    controlProb: clamp01(controlProb),
    successProb: clamp01(passProb * controlProb),
  };
}

/** Atomic shot: probability of scoring, from micro inputs. */
export function evalShot(inp: ActionInput): number {
  const a = inp.actor;
  const skill = 0.5 * attr(a, "finishing") + 0.2 * attr(a, "composure") + 0.15 * attr(a, "off_the_ball") + 0.15 * attr(a, "long_shots");
  const q =
    (0.05 + skill * 0.35) *
    distanceFactor(inp.distM) *
    (1 - pressureFactor(inp.nearestOppDistM, inp.presserCount) * 0.3) *
    fatigueFactor(a) *
    formFactor(a);
  return clamp01(q);
}

/** Atomic tackle: probability the defender wins the ball. */
export function evalTackle(def: ActorState, carrier: ActorState, nearestDistM: number): number {
  const skill = 0.6 * attr(def, "tackling") + 0.4 * attr(def, "work_rate");
  const resist = 0.5 * attr(carrier, "decisions") + 0.5 * attr(carrier, "dribbling");
  return clamp01(skill * (1.2 - resist) * fatigueFactor(def) * formFactor(def));
}

/** Atomic duel (aerial): probability of winning a header. */
export function evalAerial(a: ActorState, opp: ActorState): number {
  const mine = 0.4 * attr(a, "heading") + 0.3 * attr(a, "jumping_reach") + 0.3 * attr(a, "strength");
  const theirs = 0.4 * attr(opp, "heading") + 0.3 * attr(opp, "jumping_reach") + 0.3 * attr(opp, "strength");
  return clamp01(0.5 + (mine - theirs) * 0.8);
}

/** Atomic press value: how much pressure a presser applies per
 *  second, from stamina/work_rate/pace and fatigue. */
export function evalPress(a: ActorState): number {
  return (
    (0.4 * attr(a, "stamina") + 0.3 * attr(a, "work_rate") + 0.3 * attr(a, "pace")) *
    fatigueFactor(a) *
    formFactor(a)
  );
}

/** Atomic packing: defenders bypassed by a pass/carry, weighted
 *  by zone value of the target zone. defendersBypassed is counted
 *  from positions at action time (engine has them; tracking has
 *  them; FM does not). */
export function evalPacking(defendersBypassed: number, fromZone: Zone, toZone: Zone): number {
  return defendersBypassed * (0.5 + zoneValue(toZone) * 4) * (zoneValue(toZone) / Math.max(zoneValue(fromZone), 0.04));
}

/** Atomic possession value added: P(Goal|after) - P(Goal|before),
 *  using Sakura zone values. */
export function evalPossessionValueAdded(fromZone: Zone, toZone: Zone): number {
  return zoneValue(toZone) - zoneValue(fromZone);
}

// ---------- L3 current ability ----------

export interface CurrentAbility {
  overall: number; // 0-100
  passing: number;
  shooting: number;
  defending: number;
  physical: number;
  factors: { fatigue: number; form: number; sharpness: number; suitability: number; opponent: number; scoreState: number };
}

/** Current ability NOW — not CA, not a season average. The same
 *  product of atomic factors, evaluated at a given minute, zone,
 *  phase and score state. This is the number that "reflects the
 *  player's current ability most accurately" at micro level. */
export function currentAbility(
  a: ActorState,
  ctx: MicroContext,
  ownStrength: number,
): CurrentAbility {
  const f = {
    fatigue: fatigueFactor(a),
    form: formFactor(a),
    sharpness: sharpnessFactor(a),
    suitability: suitabilityFactor(a),
    opponent: opponentFactor(ownStrength, ctx.opponentStrength),
    scoreState: scoreStateFactor(ctx.scoreDiff),
  };
  const dyn = f.fatigue * f.form * f.sharpness * f.suitability * f.opponent;
  const role = (names: string[], weights: number[]) =>
    names.reduce((s, n, i) => s + attr(a, n) * weights[i], 0) * 100 * dyn;
  const passing = role(["passing", "vision", "technique", "decisions"], [0.35, 0.3, 0.2, 0.15]);
  const shooting = role(["finishing", "composure", "off_the_ball", "long_shots"], [0.4, 0.25, 0.2, 0.15]);
  const defending = role(["tackling", "marking", "positioning", "anticipation"], [0.3, 0.25, 0.25, 0.2]);
  const physical = role(["pace", "stamina", "strength", "acceleration"], [0.3, 0.3, 0.2, 0.2]);
  return {
    overall: (passing + shooting + defending + physical) / 4,
    passing, shooting, defending, physical, factors: f,
  };
}

function clamp01(x: number): number {
  return Math.max(0, Math.min(1, x));
}
