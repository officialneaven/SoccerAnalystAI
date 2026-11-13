// Line-hold mechanism on the 4-2-3-1 fixture — v1 (T2, cycle-line-hold-2026-11-13).
// Implementation of DESIGN-LINE-HOLD-4231.md §6.1 (the design is the authority;
// this file carries no numbers the design does not give).
//
// Pure module: no I/O, no RNG. The Sim only passes plain values in
// (phase label, tick counts, perceived positions, blank flags) and reads
// plain values out (states, pulls, traces). It never touches Sim state.
//
// BLANK DISCIPLINE (§7, B-01..B-23): every unmeasured length / threshold /
// gain is `null` here, never an invented constant. Where the design states
// a v1 fallback, it is implemented exactly as written and marked FALLBACK
// below; where the design leaves the v1 rule underdetermined, the code does
// the least-invented thing and the gap is listed as an OPEN FINDING in
// IMPLEMENT-LINE-HOLD.md (never silently filled).
//
// OPEN v1 FALLBACKS (design-stated, implemented as written):
// - L0 (REST_LENGTH) + REST_POS are all `null` (B-01/B-19). Line state in
//   v1 is RELATIVE: length vs the line's own length at phase start
//   (lenPhaseStart). Caveat (§6.1 R9): the phase-start length is a biased
//   reference (a team can enter a phase with a line already stretched);
//   absolute lengths are recorded in the trace so L0 can be fitted later.
// - Geometric "open" threshold B-17 is BLANK: v1 uses area > 0, the exact
//   threshold of the static check (§1.3). Consequence: a near-collinear
//   triangle counts as open live; only exactly-degenerate triangles
//   (area 0) fail. Recorded as OPEN FINDING — do not read v1 live
//   NGẮT-đứt counts as the full geometric verdict.
// - Hysteresis N (B-03) is BLANK: v1 applies the candidate immediately
//   (effective N = 1 cycle of 6 ticks). The trace records every
//   transition, so T3 can measure flicker and fit N later.
// - Gain g_pull (B-21) is BLANK: v1 default is 0 (pull contributes 0).
//   The pull formula is implemented in full (`linePull`) so the B-21
//   experiment can pass candidate gains through `MatchConfig.lineHoldGPull`.
// - Phase lines activate ⟺ the team's phase is `build_up` (§3.8 matrix).
//   The "pivot lùi" (pivot dropped) condition has no operational rule in
//   the design, so v1 does NOT test it separately — OPEN FINDING.
// - Mirror lines are always NGẮT-phase in v1 (Q-01 undecided).
// - LinePrediction: types + pure matching helpers + resolution are
//   implemented, but NO prediction is auto-generated in v1 — the design
//   gives matching rules but no generation trigger (OPEN FINDING #1).
//   `lineHold.predictions` is therefore empty in v1; P2/P3 are
//   unmeasurable until generation is decided by Danny/QC.
// - Ball-arrival capture (flight→null / GK-catch points, R5-01) is a pure
//   helper here (`ballArrivalPoint`); the Sim-side wiring into flight
//   resolution is DEFERRED (no predictions exist to match in v1, and
//   touching flight paths for dead code is not justified) — OPEN FINDING.
import type { PhaseLabel, TeamSide } from "./types.ts";

// ---------------------------------------------------------------- §1 graph
export type Slot =
  | "GK" | "LB" | "LCB" | "RCB" | "RB"
  | "LDM" | "RDM" | "LW" | "CAM" | "RW" | "ST";
export type LineKind = "permanent" | "phase" | "mirror";
export type LineStateValue =
  | "GIỮ" | "CĂNG" | "CHÙNG" | "KÍCH HOẠT"
  | "NGẮT-đứt" | "NGẮT-phase" | "NGẮT-rest";
export type LineKey = string; // e.g. "GK—LCB" (em-dash, as in the design §1.2)

export const PHASES: PhaseLabel[] = [
  "build_up", "progression", "organised_attack",
  "attacking_transition", "defensive_transition", "organised_defence",
];

// §1.1 — anchors in the HOME frame, from fixtures-mu-vs-arsenal.json
// (fixture anchors, NOT the generic ANCHORS in sim.ts: DM [38,34] here
// vs [40,34] there; DC [24,26]/[24,42] vs [25,34] there).
export const SLOT_ANCHOR: Record<Slot, [number, number]> = {
  GK: [5, 34],
  LB: [25, 10], LCB: [24, 26], RCB: [24, 42], RB: [25, 58],
  LDM: [38, 34], RDM: [52, 34],
  LW: [65, 12], CAM: [65, 34], RW: [65, 56],
  ST: [80, 34],
};

// §1.1 — slot → engine position (LDM/RDM are DM/MC, §1.1).
export const SLOT_POSITION: Record<Slot, string> = {
  GK: "GK", LB: "DL", LCB: "DC", RCB: "DC", RB: "DR",
  LDM: "DM", RDM: "MC", LW: "AML", CAM: "AMC", RW: "AMR", ST: "STC",
};

export interface LineDef {
  key: LineKey;
  a: Slot;
  b: Slot;
  kind: LineKind;
  // Third vertices of the line's topological triangles, in the order
  // listed in §1.3 (permanent) / §1.4 (phase/mirror).
  triangles: Slot[];
}

// §1.2 + §1.4 — the single source of truth for the graph: 21 permanent
// + 2 phase + 2 mirror = 25 lines.
export const LINE_GRAPH_4231: LineDef[] = [
  { key: "GK—LCB", a: "GK", b: "LCB", kind: "permanent", triangles: ["RCB"] },
  { key: "GK—RCB", a: "GK", b: "RCB", kind: "permanent", triangles: ["LCB"] },
  { key: "LB—LCB", a: "LB", b: "LCB", kind: "permanent", triangles: ["LDM"] },
  { key: "LCB—RCB", a: "LCB", b: "RCB", kind: "permanent", triangles: ["GK"] },
  { key: "RCB—RB", a: "RCB", b: "RB", kind: "permanent", triangles: ["RDM"] },
  { key: "LB—LDM", a: "LB", b: "LDM", kind: "permanent", triangles: ["LCB", "LW"] },
  { key: "LCB—LDM", a: "LCB", b: "LDM", kind: "permanent", triangles: ["LB"] },
  { key: "RCB—RDM", a: "RCB", b: "RDM", kind: "permanent", triangles: ["RB"] },
  { key: "RB—RDM", a: "RB", b: "RDM", kind: "permanent", triangles: ["RCB", "RW"] },
  { key: "LDM—RDM", a: "LDM", b: "RDM", kind: "permanent", triangles: ["CAM"] },
  { key: "LDM—CAM", a: "LDM", b: "CAM", kind: "permanent", triangles: ["RDM", "LW"] },
  { key: "RDM—CAM", a: "RDM", b: "CAM", kind: "permanent", triangles: ["LDM", "RW"] },
  { key: "LB—LW", a: "LB", b: "LW", kind: "permanent", triangles: ["LDM"] },
  { key: "RB—RW", a: "RB", b: "RW", kind: "permanent", triangles: ["RDM"] },
  { key: "LDM—LW", a: "LDM", b: "LW", kind: "permanent", triangles: ["LB", "CAM"] },
  { key: "RDM—RW", a: "RDM", b: "RW", kind: "permanent", triangles: ["RB", "CAM"] },
  { key: "CAM—LW", a: "CAM", b: "LW", kind: "permanent", triangles: ["LDM", "ST"] },
  { key: "CAM—ST", a: "CAM", b: "ST", kind: "permanent", triangles: ["LW", "RW"] },
  { key: "CAM—RW", a: "CAM", b: "RW", kind: "permanent", triangles: ["RDM", "ST"] },
  { key: "LW—ST", a: "LW", b: "ST", kind: "permanent", triangles: ["CAM"] },
  { key: "ST—RW", a: "ST", b: "RW", kind: "permanent", triangles: ["CAM"] },
  { key: "GK—LDM", a: "GK", b: "LDM", kind: "phase", triangles: ["LCB"] },
  { key: "LDM—RCB", a: "LDM", b: "RCB", kind: "phase", triangles: ["LCB", "RDM"] },
  { key: "GK—RDM", a: "GK", b: "RDM", kind: "mirror", triangles: ["RCB"] },
  { key: "RDM—LCB", a: "RDM", b: "LCB", kind: "mirror", triangles: ["RCB", "LDM"] },
];

export const LINE_BY_KEY: Map<LineKey, LineDef> = new Map(
  LINE_GRAPH_4231.map((l) => [l.key, l]),
);

// Line key for a slot pair, either order — every triangle edge of the
// graph is itself a line (§1.3: a triangle exists via a common neighbour,
// so both of its other edges are graph lines). Null if no such line.
export function lineKeyBetween(a: Slot, b: Slot): LineKey | null {
  for (const l of LINE_GRAPH_4231) {
    if ((l.a === a && l.b === b) || (l.a === b && l.b === a)) return l.key;
  }
  return null;
}

// §3.8 — the only N-rest cells in v1: LDM—CAM / RDM—CAM in organised
// defence (CAM is the second striker there, §4.1).
export const N_REST_CELLS: ReadonlySet<string> = new Set([
  "LDM—CAM|organised_defence",
  "RDM—CAM|organised_defence",
]);

// §4.3 rest-defence lock — the box whose break is a system error, not
// normal deformation: a box line going NGẮT-đứt in an attacking phase
// must raise a warning (audit vong-07 F-08).
export const REST_DEFENCE_BOX: ReadonlySet<LineKey> = new Set([
  "LCB—RCB", "LCB—LDM", "RCB—RDM", "LDM—RDM",
]);
// "Phase tấn công" (§4.3) — the design names attacking phases without
// enumerating them; operationalised fix round 7 as the four labels whose
// team holds the initiative (build_up / progression / organised_attack /
// attacking_transition). Defensive phases (defensive_transition /
// organised_defence) are NOT attacking: a box break there is expected
// shape behaviour, not a lock violation. Flagged for QC challenge.
export const ATTACKING_PHASES: ReadonlySet<PhaseLabel> = new Set([
  "build_up", "progression", "organised_attack", "attacking_transition",
]);

// §3.9 / Q-05 — set-piece freeze: the Sim passes
// `restartPending?.kind ?? null`; any live restartPending means the ball
// is dead awaiting a restart kick, so line-state freezes at its
// pre-set-piece value (samples flagged `frozen`). The freeze window is
// the dead-ball window ONLY — once the kick is taken, open-play
// evaluation resumes (the delivery flight after a corner/free-kick is
// NOT frozen; whether it should be is an open question for T1, see
// fixReport_7). restartPending kinds cover the design's set pieces
// (corner, indirect_fk, throw_in — all throw-ins, the Sim does not mark
// attacking vs defensive) plus goal_kick / dropped_ball, which are the
// same dead-ball shape regime.
export function isSetPieceFrozen(restartPendingKind: string | null): boolean {
  return restartPendingKind !== null;
}

// ---------------------------------------------------------------- §6.1 BLANK tables
// L0 — rest length per line per phase (B-01): ALL BLANK in v1.
export const REST_LENGTH: Record<LineKey, Record<PhaseLabel, number | null>> =
  Object.fromEntries(
    LINE_GRAPH_4231.map((l) => [
      l.key,
      Object.fromEntries(PHASES.map((p) => [p, null])),
    ]),
  ) as Record<LineKey, Record<PhaseLabel, number | null>>;

// REST_POS — rest position per slot per phase, home frame (B-19):
// ALL BLANK in v1.
export const REST_POS: Record<Slot, Record<PhaseLabel, { x: number; y: number } | null>> =
  Object.fromEntries(
    (Object.keys(SLOT_ANCHOR) as Slot[]).map((s) => [
      s,
      Object.fromEntries(PHASES.map((p) => [p, null])),
    ]),
  ) as Record<Slot, Record<PhaseLabel, { x: number; y: number } | null>>;

// ---------------------------------------------------------------- geometry
export function triangleArea(
  a: { x: number; y: number },
  b: { x: number; y: number },
  c: { x: number; y: number },
): number {
  // Shoelace — the same formula as the §1.3 table.
  return Math.abs((b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y)) / 2;
}

// §3.6 — separate clocks; phaseAt (150-tick window) is NOT touched.
export function phaseClock(tick: number, lastPossessionTick: number): number {
  return Math.max(0, Math.min(300, tick - lastPossessionTick));
}
export function defPhaseClock(tick: number, lastPossessionTick: number): number {
  return Math.max(0, Math.min(240, tick - lastPossessionTick));
}

// §4.1 + §6.1 — pure line-state evaluation.
// FALLBACKS (see header): length vs phase-start length with EXACT
// comparison (no invented epsilon/band — B-02 BLANK); geometric "open"
// is area > 0 (B-17 BLANK, static §1.3 threshold); ticksInState is
// accepted for the contract but unused in v1 (B-03 BLANK → candidate
// applies immediately, no hysteresis yet).
// Priority (§4.3): NGẮT-đứt > KÍCH HOẠT > CĂNG > CHÙNG > GIỮ.
// Phase/mirror lines in KÍCH HOẠT are EXEMPT from the geometric law
// (R3-05); their triangle areas still go to the trace as P4b warnings.
export function lineState(
  lineKey: LineKey,
  lenNow: number,
  lenPhaseStart: number,
  phase: PhaseLabel,
  ticksInState: number,
  triAreas: number[],
  triOtherEdgesActive: boolean[],
): LineStateValue {
  void ticksInState; // B-03 BLANK — no hysteresis in v1; see header.
  const def = LINE_BY_KEY.get(lineKey);
  if (!def) throw new Error(`line-hold: unknown line ${lineKey}`);
  if (def.kind === "mirror") return "NGẮT-phase"; // Q-01 undecided — mirror off in v1.
  if (def.kind === "phase") {
    return phase === "build_up" ? "KÍCH HOẠT" : "NGẮT-phase";
  }
  // Permanent line.
  if (N_REST_CELLS.has(`${lineKey}|${phase}`)) return "NGẮT-rest";
  let lengthState: LineStateValue;
  if (lenNow > lenPhaseStart) lengthState = "CĂNG";
  else if (lenNow < lenPhaseStart) lengthState = "CHÙNG";
  else lengthState = "GIỮ";
  // Geometric law, live (§4.1, §4.4 step 3): a triangle counts as ACTIVE
  // when area > 0 (B-17 fallback) AND every other edge is active.
  // No active triangle → NGẮT-đứt, overriding the length state.
  let anyActive = false;
  for (let i = 0; i < def.triangles.length; i++) {
    const area = triAreas[i] ?? 0;
    const otherActive = triOtherEdgesActive[i] ?? true; // first cycle default (R4-05)
    if (area > 0 && otherActive) { anyActive = true; break; }
  }
  if (!anyActive) return "NGẮT-đứt";
  return lengthState;
}

// §6.2 — pull force. c_ℓ = +sign(e_ℓ) × g_pull × |e_ℓ| × û_ℓ, with
// e_ℓ = lenNow − lenPhaseStart (L0 BLANK → phase-start reference, §6.1).
// Restoring per the §6.2 prose: CĂNG (e>0) pulls p TOWARD the other end
// (+û), CHÙNG (e<0) pushes p AWAY (−û). FIX ROUND 7 (2026-11-13, Danny
// decision): the formula as written in v1 had the opposite sign
// (−sign) — anti-restoring in both directions — while the prose said
// restoring; the prose wins, the formula follows it. The prose is
// UNCHANGED; only this sign was wrong (audit vong-07 F-01).
// A BLANK endpoint contributes 0 for BOTH ends (R3-03); only CĂNG/CHÙNG
// lines pull. g_pull is B-21 — the v1 default is 0 (Sim config).
export interface PullEntry {
  state: LineStateValue;
  lenNow: number;
  lenPhaseStart: number;
  blank: boolean;
  ux: number; // unit vector from this player to the other end
  uy: number;
}
export function linePull(entries: PullEntry[], gPull: number): [number, number] {
  let dx = 0;
  let dy = 0;
  for (const e of entries) {
    if (e.blank) continue;
    if (e.state !== "CĂNG" && e.state !== "CHÙNG") continue;
    const d = e.lenNow - e.lenPhaseStart;
    const c = Math.sign(d) * gPull * Math.abs(d);
    dx += c * e.ux;
    dy += c * e.uy;
  }
  return [dx, dy];
}

// §1.1 — engine position (+ fixture home-frame anchor for the two DCs)
// → slot. Returns null for positions outside the 4-2-3-1 graph.
export function slotForPlayer(
  position: string,
  anchor: [number, number] | null | undefined,
): Slot | null {
  switch (position) {
    case "GK": return "GK";
    case "DL": return "LB";
    case "DR": return "RB";
    case "DM": return "LDM";
    case "MC": return "RDM";
    case "AML": return "LW";
    case "AMC": return "CAM";
    case "AMR": return "RW";
    case "STC": return "ST";
    case "DC": {
      if (!anchor) return null;
      return anchor[1] < 34 ? "LCB" : "RCB";
    }
    default: return null;
  }
}

// §6.2 adjustedAnchor — phase-deformation offset =
// REST_POS[slot][phase] − anchor[slot]. All null in v1 (B-19) → [0, 0].
export function phaseDeformationOffset(slot: Slot, phase: PhaseLabel): [number, number] {
  const rest = REST_POS[slot][phase];
  if (rest === null) return [0, 0];
  const [ax, ay] = SLOT_ANCHOR[slot];
  return [rest.x - ax, rest.y - ay];
}

// ---------------------------------------------------------------- run log (§6.1, R3-01c + R4-02)
export type RunEndReason =
  | "cap" | "possession" | "carrier" | "store-drop" | "m2-block"
  | "anticipation-entry" | "became-carrier" | "open";
export interface RunLogEntry {
  // Identity is (playerName, playerSide) — a PLAIN key, never the live
  // Player object: entries are exported in MatchResult and must
  // serialise (a Player reference is circular via runCarrier and
  // JSON.stringify throws). Names are unique per side in a match XI.
  playerName: string;
  playerSide: TeamSide;
  runKind: "m1" | "m2";
  startTick: number;
  startX: number;
  startY: number;
  endTick: number | null;
  endX: number | null;
  endY: number | null;
  endReason: RunEndReason | null;
}
export function appendRunEntry(
  log: RunLogEntry[],
  playerName: string,
  playerSide: TeamSide,
  runKind: "m1" | "m2",
  startTick: number,
  startX: number,
  startY: number,
): RunLogEntry {
  const entry: RunLogEntry = {
    playerName, playerSide, runKind,
    startTick, startX, startY,
    endTick: null, endX: null, endY: null, endReason: null,
  };
  log.push(entry);
  return entry;
}
// Close the player's ONE open entry; closing twice is a no-op.
// Returns true iff an open entry was closed.
export function closeRunEntry(
  log: RunLogEntry[],
  playerName: string,
  playerSide: TeamSide,
  tick: number,
  x: number,
  y: number,
  reason: RunEndReason,
): boolean {
  for (let i = log.length - 1; i >= 0; i--) {
    const e = log[i];
    if (e.playerName === playerName && e.playerSide === playerSide && e.endTick === null) {
      e.endTick = tick;
      e.endX = x;
      e.endY = y;
      e.endReason = reason;
      return true;
    }
  }
  return false;
}

// ---------------------------------------------------------------- predictions (§2A.2, §6.1)
export type PredictionKind = "phase" | "ball" | "run";
export interface LinePrediction {
  // Same plain-identity rule as RunLogEntry: no live Player object —
  // predictions are exported in MatchResult and must serialise.
  playerName: string;
  playerSide: TeamSide;
  kind: PredictionKind;
  predictedAtTick: number;
  predictedEvent: string;
  eventTick: number | null;
  correct: boolean | null;
  leadTicks: number | null;
  đónPosition: { x: number; y: number } | null;
  // Free-text resolution note ("mất bóng tick N", "run chưa kết thúc",
  // actual bearing, …). Not a verdict — verdicts live in `correct`.
  note: string | null;
}
export function createLinePrediction(
  playerName: string,
  playerSide: TeamSide,
  kind: PredictionKind,
  predictedAtTick: number,
  predictedEvent: string,
  đónPosition: { x: number; y: number } | null,
): LinePrediction {
  return {
    playerName, playerSide, kind, predictedAtTick, predictedEvent,
    eventTick: null, correct: null, leadTicks: null, đónPosition, note: null,
  };
}

// Bearing convention (R3-01b): HOME frame — away positions are mirrored
// like anchorFor ([110 − x, 68 − y]); 0° = +x (attack direction in the
// home frame); CCW toward +y; bearing = atan2(dy, dx) in [0, 360).
export function mirrorToHome(x: number, y: number, side: TeamSide): [number, number] {
  return side === "home" ? [x, y] : [110 - x, 68 - y];
}
export function bearingBetween(x1: number, y1: number, x2: number, y2: number): number {
  const deg = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return deg < 0 ? deg + 360 : deg;
}
export function bearingDiff(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

// kind "phase": the corresponding event is the first tick phaseAt returns
// that label. `correct` stays null — the horizon B-15 is BLANK, so "in
// time" cannot be judged in v1. Returns true iff the event matched.
export function resolvePhasePrediction(
  pred: LinePrediction,
  tick: number,
  phase: PhaseLabel,
): boolean {
  if (pred.kind !== "phase") return false;
  if (pred.predictedEvent !== `phase:${phase}`) return false;
  if (pred.eventTick !== null) return false; // already resolved
  pred.eventTick = tick;
  pred.leadTicks = tick - pred.predictedAtTick;
  // correct stays null (B-15 BLANK).
  return true;
}

// kind "ball": loss of possession before the kick decides the prediction
// FALSE immediately (correct: false, eventTick: null, leadTicks: null) —
// the next kick of someone else is NOT the corresponding event (§6.1).
export function resolveBallPredictionOnPossessionLoss(
  pred: LinePrediction,
  tick: number,
): void {
  if (pred.kind !== "ball") return;
  if (pred.eventTick !== null || pred.correct !== null) return;
  pred.correct = false;
  pred.eventTick = null;
  pred.leadTicks = null;
  pred.note = `mất bóng tick ${tick}`;
}

// kind "run": the actual direction is the NET displacement of the whole
// run (runStart → position at run end), mirrored to the home frame.
// A run ending after full time → correct: null, note "run chưa kết thúc".
// A run with zero net displacement has no direction to compare — it is
// NOT an event (matching waits for the next run of the same player).
// The net-displacement threshold is D_MIN of B-18 (BLANK): `net === 0`
// stays as the documented least-invention fallback — do NOT invent a
// number here; D_MIN is still BLANK (audit vong-07 F-07).
// `correct` stays null on a match — the bearing tolerance B-16 is BLANK.
// Returns "matched" | "unfinished" | "no-direction" | "not-a-run-entry" |
// "already-resolved" (a second call after resolution is a no-op, NOT a
// fresh match — the old "matched" return was misleading, F-07).
export function resolveRunPrediction(
  pred: LinePrediction,
  entry: RunLogEntry,
): "matched" | "unfinished" | "no-direction" | "not-a-run-entry" | "already-resolved" {
  if (pred.kind !== "run") return "not-a-run-entry";
  if (entry.playerName !== pred.playerName || entry.playerSide !== pred.playerSide) return "not-a-run-entry";
  if (pred.eventTick !== null) return "already-resolved"; // already resolved — no-op
  if (entry.endX === null || entry.endY === null) {
    pred.correct = null;
    pred.note = "run chưa kết thúc";
    return "unfinished";
  }
  const [sx, sy] = mirrorToHome(entry.startX, entry.startY, pred.playerSide);
  const [ex, ey] = mirrorToHome(entry.endX, entry.endY, pred.playerSide);
  const net = Math.hypot(ex - sx, ey - sy);
  if (net === 0) return "no-direction";
  pred.eventTick = entry.startTick;
  pred.leadTicks = entry.startTick - pred.predictedAtTick;
  pred.note = `hướng thực ${bearingBetween(sx, sy, ex, ey).toFixed(1)}°`;
  // correct stays null (B-16 BLANK).
  return "matched";
}

// Ball-arrival point, pure form of the (a)/(b) rule (R5-01):
// (a) a receiver takes the ball → the receiver's position at the receipt
// tick (a GK catch is (a): the GK's position at the catch tick, read
// after gkCatchSave / gk.receiptX/Y — NOT ballX/ballY at flight→null);
// (b) nobody takes it → the ball position at the moment flight→null,
// BEFORE the same-tick restart moves the ball.
// The Sim-side capture at the flight-resolution sites is DEFERRED in v1
// (no predictions exist to match); this helper is the rule, unit-tested.
export function ballArrivalPoint(opts: {
  receiver: { x: number; y: number } | null;
  gkCatch: { x: number; y: number } | null;
  ballAtFlightEnd: { x: number; y: number };
}): { x: number; y: number; rule: "a" | "b" } {
  if (opts.gkCatch) return { x: opts.gkCatch.x, y: opts.gkCatch.y, rule: "a" };
  if (opts.receiver) return { x: opts.receiver.x, y: opts.receiver.y, rule: "a" };
  return { x: opts.ballAtFlightEnd.x, y: opts.ballAtFlightEnd.y, rule: "b" };
}

// ---------------------------------------------------------------- per-player view + state
// Boundary note (audit vong-07 F-06 — `LineHoldInput` REMOVED fix round 7):
// DESIGN §6.1 F-07 named a `LineHoldInput` type as the data-plumbing
// boundary, but v1 never constructed it — `lineHoldTick` computes the
// phase/clocks/perceived/geom values inline and passes them piecemeal as
// plain values into the pure functions (lineState / linePull /
// triangleArea), and no Sim handle ever crosses the boundary. That
// piecemeal passing IS the boundary, documented in the module header and
// IMPLEMENT §2.3.1; a dead type that nothing constructs only misleads
// the next round into thinking it is used. Constructing it for real
// would mean building the per-line perceived/geom maps eagerly in the
// hot path (perf-sensitive, F-05) for zero behavioural gain. So the type
// is removed, not wired; if a later version needs a single boundary
// object, reintroduce it then and construct it at the boundary. The
// design note for this removal lives in DESIGN §6.1 (F-07 bullet).
export interface LineHoldViewLine {
  line: LineKey;
  state: LineStateValue;
  lenNow: number;
  lenRest: number | null; // L0 — null in v1 (B-01)
  lenPhaseStart: number;
  blank: boolean;
  ux: number; // unit vector from this player to the other end (perceived)
  uy: number;
}
export interface LineHoldPlayerView {
  lines: LineHoldViewLine[];
  pull: [number, number]; // Σ c_ℓ from linePull (§6.2); [0,0] when g_pull = 0
  prediction: LinePrediction | null; // null in v1 — no generation rule yet
}
export interface LineHoldEntry {
  state: LineStateValue;
  sinceTick: number;
  candidate: LineStateValue;
  candidateSinceTick: number;
}
export interface LineHoldState {
  byLine: Map<string, LineHoldEntry>; // key `${side}:${line}`
  byPlayer: Map<object, LineHoldPlayerView>;
  predictions: LinePrediction[];
  phaseStartLen: Map<string, number>; // key `${side}:${line}`
  lastPhase: Record<TeamSide, PhaseLabel | null>;
  // §3.6 — separate clocks per team (attack 0–300, defence 0–240).
  // phaseAt (150-tick window) is NOT touched; these clocks are the only
  // signal for transition seconds 6–8 (defence) / 5–10 (attack).
  clocks: Record<TeamSide, { attack: number; def: number }>;
}
export function createEmptyLineHoldState(): LineHoldState {
  return {
    byLine: new Map(),
    byPlayer: new Map(),
    predictions: [],
    phaseStartLen: new Map(),
    lastPhase: { home: null, away: null },
    clocks: {
      home: { attack: 0, def: 0 },
      away: { attack: 0, def: 0 },
    },
  };
}

// ---------------------------------------------------------------- trace recorder (§5.7, §6.1)
export interface LineTransition {
  tick: number;
  team: TeamSide;
  line: LineKey;
  from: LineStateValue;
  to: LineStateValue;
  triAreas: number[];
  otherEdgesActive: boolean[];
}
export interface LineSample {
  tick: number;
  team: TeamSide;
  line: LineKey;
  state: LineStateValue;
  lenNow: number;
  lenPhaseStart: number;
  blank: boolean;
  triAreas: number[];
  // §3.9 / Q-05 freeze flag (fix round 7): true while the ball is dead
  // awaiting a restart — the state is the frozen pre-set-piece state,
  // NOT a live measurement. D9 and any live-shape reading must exclude
  // frozen samples.
  frozen: boolean;
}
export interface LineSummary {
  tick: number;
  team: TeamSide;
  phase: PhaseLabel;
  counts: Partial<Record<LineStateValue, number>>;
  meanAbsE: number | null;
  blankLines: number;
}
export interface PhaseWarning {
  tick: number;
  team: TeamSide;
  line: LineKey;
  phase: PhaseLabel;
  areas: number[];
}
// §4.3 rest-defence lock warning (fix round 7, audit vong-07 F-08): a
// box line (§4.3: LCB—RCB, LCB—LDM, RCB—RDM, LDM—RDM) going NGẮT-đứt
// in an attacking phase. Counted into the metric, never stops the sim.
export interface RestDefenceWarning {
  tick: number;
  team: TeamSide;
  line: LineKey;
  phase: PhaseLabel;
  from: LineStateValue;
  to: LineStateValue; // always "NGẮT-đứt"
}
type RingSample = LineSample & { committed: boolean };

// Sampling policy (§5.7): 5 Hz (every lineHoldTick cycle) within ±10 s
// of a phase switch, per team; 1 Hz per-team state-count summary
// otherwise. The ring holds the last 51 cycles (~10.2 s) so a switch
// also captures the 10 s BEFORE it. Transitions are always recorded.
export class LineTraceRecorder {
  transitions: LineTransition[] = [];
  samples: LineSample[] = [];
  summaries: LineSummary[] = [];
  phaseWarnings: PhaseWarning[] = [];
  restDefenceWarnings: RestDefenceWarning[] = [];
  summaryByPhase: Record<string, { cycles: number; transitions: number; breaks: number; p4b: number }> = {};
  private ring: Array<{ tick: number; samples: RingSample[] }> = [];
  private lastPhase: Record<TeamSide, PhaseLabel | null> = { home: null, away: null };
  private lastSwitchTick: Record<TeamSide, number> = { home: 0, away: 0 };

  private phaseSummaryKey(team: TeamSide, phase: PhaseLabel): string {
    return `${team}:${phase}`;
  }
  private summaryCell(team: TeamSide, phase: PhaseLabel) {
    const k = this.phaseSummaryKey(team, phase);
    if (!this.summaryByPhase[k]) {
      this.summaryByPhase[k] = { cycles: 0, transitions: 0, breaks: 0, p4b: 0 };
    }
    return this.summaryByPhase[k];
  }

  recordTransition(t: LineTransition, phase: PhaseLabel): void {
    this.transitions.push(t);
    const cell = this.summaryCell(t.team, phase);
    cell.transitions += 1;
    if (t.to === "NGẮT-đứt") cell.breaks += 1;
  }

  recordPhaseWarning(w: PhaseWarning): void {
    this.phaseWarnings.push(w);
    this.summaryCell(w.team, w.phase).p4b += 1;
  }

  recordRestDefenceWarning(w: RestDefenceWarning): void {
    this.restDefenceWarnings.push(w);
  }

  // One lineHoldTick cycle, both teams. `cycle` is the per-team list of
  // { team, phase, samples } for this tick.
  noteCycle(
    tick: number,
    cycle: Array<{ team: TeamSide; phase: PhaseLabel; samples: LineSample[] }>,
  ): void {
    // (a) push the current cycle into the ring (uncommitted).
    const ringCycle: { tick: number; samples: RingSample[] } = {
      tick,
      samples: cycle.flatMap((c) => c.samples.map((s) => ({ ...s, committed: false }))),
    };
    this.ring.push(ringCycle);
    if (this.ring.length > 51) this.ring.shift();
    // (b) phase switches: flush the ring (pre-switch 10 s) for that team.
    for (const c of cycle) {
      if (this.lastPhase[c.team] !== c.phase) {
        if (this.lastPhase[c.team] !== null) {
          for (const rc of this.ring) {
            for (const s of rc.samples) {
              if (s.team === c.team && !s.committed) {
                s.committed = true;
                const { committed: _c, ...sample } = s;
                this.samples.push(sample);
              }
            }
          }
        }
        this.lastPhase[c.team] = c.phase;
        this.lastSwitchTick[c.team] = tick;
      }
      this.summaryCell(c.team, c.phase).cycles += 1;
    }
    // (c) post-switch 10 s window: commit this cycle's samples (5 Hz).
    for (const c of cycle) {
      if (tick - this.lastSwitchTick[c.team] <= 300) {
        for (const s of ringCycle.samples) {
          if (s.team === c.team && !s.committed) {
            s.committed = true;
            const { committed: _c, ...sample } = s;
            this.samples.push(sample);
          }
        }
      }
    }
    // (d) 1 Hz baseline: per-team state-count summary every 30 ticks.
    if (tick % 30 === 0) {
      for (const c of cycle) {
        const counts: Partial<Record<LineStateValue, number>> = {};
        let sumAbs = 0;
        let n = 0;
        let blankLines = 0;
        for (const s of c.samples) {
          counts[s.state] = (counts[s.state] ?? 0) + 1;
          if (s.blank) blankLines += 1;
          else { sumAbs += Math.abs(s.lenNow - s.lenPhaseStart); n += 1; }
        }
        this.summaries.push({
          tick, team: c.team, phase: c.phase, counts,
          meanAbsE: n ? +(sumAbs / n).toFixed(3) : null,
          blankLines,
        });
      }
    }
  }

  export(): {
    transitions: LineTransition[];
    samples: LineSample[];
    summaries: LineSummary[];
    phaseWarnings: PhaseWarning[];
    restDefenceWarnings: RestDefenceWarning[];
    summaryByPhase: Record<string, { cycles: number; transitions: number; breaks: number; p4b: number }>;
  } {
    return {
      transitions: this.transitions,
      samples: this.samples,
      summaries: this.summaries,
      phaseWarnings: this.phaseWarnings,
      restDefenceWarnings: this.restDefenceWarnings,
      summaryByPhase: this.summaryByPhase,
    };
  }
}

// ---------------------------------------------------------------- D9 literal (§5.7 — fix round 7, audit vong-07 F-04)
// D9 LITERALLY: for each line ℓ that RECEIVED pull in a lineHoldTick
// cycle, measure |e_ℓ| at the NEXT cycle (6 ticks later) and report:
// (a) mean |e| remaining after one pull cycle; (b) share of pulled
// lines whose |e| INCREASED after the pull (oscillation sign); (c) lines
// not pulled because of a BLANK endpoint — separate bucket.
// A line "received pull" in a cycle iff its recorded sample at that
// cycle is CĂNG or CHÙNG, non-blank, unfrozen, and gPull > 0 (pull is
// applied at each player's stagger turn from the latest state, ≤ 6 ticks
// old — the cycle's recorded state is the pull's basis). At g = 0 no
// line receives pull, so D9 is VACUOUS (nulls + note) — the old
// d9FromSamples in measure-line-hold-ab.ts reported 68.7% "increased
// after pull" at g = 0, which proves it measured drift, not D9; it is
// kept in the script as `d9proxy` for continuity, never labelled D9.
// Pairs are drawn only from the recorder's committed samples (±10 s
// windows around phase switches, §5.7) — `pairs` reports how many such
// pairs existed, so the coverage is visible. A pair is dropped when the
// reference changes between cycles (lenPhaseStart differs — phase
// switch) or either sample is blank/frozen.
export function d9LiteralFromSamples(
  samples: LineSample[] | undefined | null,
  gPull: number,
): {
  meanAbsEAfterPull: number | null;
  pctIncreased: number | null;
  pairs: number;
  pulledSamples: number;
  blankSamples: number;
  note: string | null;
} {
  let blankSamples = 0;
  for (const s of samples ?? []) if (s.blank) blankSamples += 1;
  if (!(gPull > 0)) {
    return {
      meanAbsEAfterPull: null, pctIncreased: null, pairs: 0,
      pulledSamples: 0, blankSamples,
      note: "g_pull = 0 — no pull applied; D9 vacuous (no line received pull)",
    };
  }
  const byKey = new Map<string, Array<{ tick: number; e: number; state: LineStateValue; lenPhaseStart: number }>>();
  for (const s of samples ?? []) {
    if (s.blank || s.frozen) continue;
    const k = `${s.team}:${s.line}`;
    if (!byKey.has(k)) byKey.set(k, []);
    byKey.get(k)!.push({
      tick: s.tick,
      e: Math.abs(s.lenNow - s.lenPhaseStart),
      state: s.state,
      lenPhaseStart: s.lenPhaseStart,
    });
  }
  let sumAfter = 0;
  let inc = 0;
  let pairs = 0;
  let pulledSamples = 0;
  for (const arr of byKey.values()) {
    arr.sort((a, b) => a.tick - b.tick);
    for (let i = 1; i < arr.length; i++) {
      if (arr[i].tick - arr[i - 1].tick !== 6) continue;
      if (arr[i].lenPhaseStart !== arr[i - 1].lenPhaseStart) continue; // reference changed
      if (arr[i - 1].state !== "CĂNG" && arr[i - 1].state !== "CHÙNG") continue; // no pull in that cycle
      pulledSamples += 1;
      pairs += 1;
      sumAfter += arr[i].e;
      if (arr[i].e > arr[i - 1].e) inc += 1;
    }
  }
  return {
    meanAbsEAfterPull: pairs ? +(sumAfter / pairs).toFixed(3) : null,
    pctIncreased: pairs ? +(100 * inc / pairs).toFixed(1) : null,
    pairs,
    pulledSamples,
    blankSamples,
    note: pairs ? null : "no pull-cycle pairs in committed samples",
  };
}
