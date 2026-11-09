// Off-ball runs (cycle-offball-implement 2026-11-03, design M1–M4).
// Pure helpers for the run-vector system: a run is a DIRECTION, not a
// point. The movement target is re-issued ahead of the player every
// tick (see runTarget), so a runner never arrives-and-stops at a
// static point — the mechanism that produced engine stand 45.0% vs
// real 7.5% (cycle-video-compare) and receiver-static 59.4% vs real
// 17.1%. All constants below are PROVISIONAL per the design doc §6
// (sources cited there); none is a measured real-football law.
//
// This module owns ONLY run geometry. Role assignment stays in
// team-roles.ts, movement execution in sim.ts, pass scoring in
// pass.ts. Nothing here reads sim state.

export const RUN_CAP_M1_M = 10; // M1 run distance cap (design §6 PROVISIONAL)
export const RUN_CAP_M2_M = 3; // M2 pre-pass run cap, inside the 2–5m band (design §6 PROVISIONAL, choice documented in CYCLE.md)
export const M2_ANTICIPATION_CAP_M = 1.5; // P1-REC (DESIGN-P1 §5): cumulative NET displacement cap for M2 anticipation runs, measured from the store-entry point (m2Entry). PROVISIONAL (round-02 §4.3 "mức dịch chuyển nhỏ").
export const RUN_HORIZON_M = 10; // movement target = position + dir × horizon, re-issued every tick
export const LANE_RAY_M = 5; // lane-clear ray length (design: 5m corridor PROVISIONAL)
export const LANE_HALF_WIDTH_M = 2.5; // lane-clear half width (design PROVISIONAL)
export const EDGE_REFLECT_M = 2; // reflect a run direction component within 2m of a pitch edge
export const M2_PRESS_DIST_M = 2; // M2 exclusion: pressed closer than this with no lane (design PROVISIONAL)
export const M1_SPRINT_PACE = 14; // M1 sprint gate (design §6 PROVISIONAL)
export const M2_TOP_K = 3; // anticipation store size (design §6 PROVISIONAL)
export const M_GATE_M = 0.55; // AMEND-D §2.2 safety margin for issuing goalward runs (PROVISIONAL — max step 0.39 m, DIAG-L4B, + lineDrop median −0.15 m, DIAG-L5b Q3 = 0.54 m, rounded UP; QC-1 N1)

export type RunRole = "Attack" | "Progress" | "BuildUp";

/** Unit attack direction for a side: home attacks +x, away attacks −x. */
export function attackDir(side: "home" | "away"): number {
  return side === "home" ? 1 : -1;
}

/** Attack-frame coordinate (same convention as sim decide()). */
export function attackCoord(side: "home" | "away", x: number, pitchLength: number): number {
  return side === "home" ? x : pitchLength - x;
}

/**
 * Vong-08 shift as a pure function (kept verbatim): target + 25% of the
 * carrier-target vector, capped at 6 m from the anchor. Under the M3
 * mapping this feeds BuildUp run direction + fallback drift only —
 * Attack/Progress run directions never use it.
 */
export function shiftedReference(
  ax: number,
  ay: number,
  tx: number,
  ty: number,
  carrierX: number,
  carrierY: number,
): [number, number] {
  const sx = tx + 0.25 * (carrierX - tx);
  const sy = ty + 0.25 * (carrierY - ty);
  const sd = Math.hypot(sx - ax, sy - ay);
  if (sd > 6) {
    return [ax + ((sx - ax) * 6) / sd, ay + ((sy - ay) * 6) / sd];
  }
  return [sx, sy];
}

function norm(dx: number, dy: number): [number, number] {
  const len = Math.hypot(dx, dy);
  if (len < 1e-9) return [0, 0];
  return [dx / len, dy / len];
}

/**
 * M1 run direction by assigned team role.
 * - Attack: straight toward the opponent goal (goal direction).
 * - Progress: upfield + diagonal to the nearest touchline.
 * - BuildUp: along the carrier→shifted-reference axis (support angle
 *   that moves with the carrier via the M3 shift); if that axis is
 *   degenerate (<1 m) or the player is already within 5 m of the
 *   carrier, drift laterally to the nearest touchline instead so the
 *   run never crowds the carrier (design: keep ≥5 m).
 * Roles outside Attack/Progress/BuildUp return [0, 0] (no run).
 */
export function m1Direction(
  role: string | null,
  side: "home" | "away",
  px: number,
  py: number,
  carrierX: number,
  carrierY: number,
  shiftedRefX: number,
  shiftedRefY: number,
  pitchWidth: number,
): [number, number] {
  const dir = attackDir(side);
  const flank = py < pitchWidth / 2 ? -1 : 1;
  if (role === "Attack") return [dir, 0];
  if (role === "Progress") return norm(dir, flank);
  if (role === "BuildUp") {
    const vx = shiftedRefX - carrierX;
    const vy = shiftedRefY - carrierY;
    const distToCarrier = Math.hypot(px - carrierX, py - carrierY);
    if (Math.hypot(vx, vy) < 1 || distToCarrier < 5) return [0, flank];
    return norm(vx, vy);
  }
  return [0, 0];
}

/**
 * AMEND-D §3.3(a): BuildUp run direction for DC/DL/DR ONLY.
 * Unlike m1Direction's BuildUp (axis carrier→shiftedRef, which
 * points BACK toward the own goal when the carrier stands ahead of
 * the CB — the QC-1 B2 no-op), this one is computed from the PLAYER's
 * position: direction = norm(shiftedRef − playerPos), so a CB at its
 * anchor runs UP toward its support point (anchor + 25% toward the
 * carrier, cap 6 m). Degenerate rules identical to BuildUp: |v| < 1 m
 * or within 5 m of the carrier → lateral [0, flank].
 * Sign proof for the standard scenario (CB at anchor, carrier 20 m
 * ahead on the same axis): shiftedRef − playerPos = k×(carrier −
 * anchor), k ∈ (0, 0.25] → attack-component > 0. When the CB is
 * already AHEAD of its support point the direction is negative —
 * that is the correct recovery leg (back to shape), not an error.
 */
export function m1BuildUpDirectionBackLine(
  playerPos: [number, number],
  shiftedRef: [number, number],
  carrierPos: [number, number],
  flank: number,
): [number, number] {
  const vx = shiftedRef[0] - playerPos[0];
  const vy = shiftedRef[1] - playerPos[1];
  const distToCarrier = Math.hypot(playerPos[0] - carrierPos[0], playerPos[1] - carrierPos[1]);
  if (Math.hypot(vx, vy) < 1 || distToCarrier < 5) return [0, flank];
  return norm(vx, vy);
}

/**
 * M2 pre-pass run direction: away from the nearest defender + toward
 * goal-side space. Returns [0, 0] when there is no meaningful
 * direction (defender on top of the player).
 */
export function m2Direction(
  side: "home" | "away",
  px: number,
  py: number,
  nearestOppX: number | null,
  nearestOppY: number | null,
): [number, number] {
  const dir = attackDir(side);
  if (nearestOppX === null || nearestOppY === null) return [dir, 0];
  const awayX = px - nearestOppX;
  const awayY = py - nearestOppY;
  // Blend: mostly away from the defender, partly goal-side.
  return norm(awayX + dir * 0.5, awayY);
}

/**
 * Second-last defender in the attacking side's frame, mirroring the
 * decide() offside computation: the given players are ALREADY the
 * opponents of `side` (callers filter first); their attack coords,
 * sorted descending, second element (0 when fewer than two).
 */
export function secondLastAttackX(
  opponents: { x: number }[],
  side: "home" | "away",
  pitchLength: number,
): number {
  const frames = opponents
    .map((o) => attackCoord(side, o.x, pitchLength))
    .sort((a, b) => b - a);
  return frames[1] ?? 0;
}

export type AttackGateBranch = "goalward" | "lateral" | "retreat";

export interface AttackGate {
  dirX: number;
  dirY: number;
  /** Distance cap for this run (m). */
  capM: number;
  branch: AttackGateBranch;
  /** True when this lateral came from the AMEND-D safety margin
   * (0 ≤ d < M_GATE_M) rather than from standing exactly at the line. */
  marginLateral: boolean;
}

/**
 * AMEND-D §2.3(b): run branch from the REFLECTED run direction.
 * attackComp = dirX × attackDir(side): > 0 goalward, < 0 retreat,
 * = 0 lateral. Pure — the Sim derives runBranch in issue() from the
 * direction it actually stored (after reflectAtEdge), so the branch
 * matches real movement, including corner reflections.
 */
export function runBranchFromDir(
  dirX: number,
  dirY: number,
  attackDirValue: number,
): "goalward" | "lateral" | "retreat" {
  const attackComp = dirX * attackDirValue;
  if (attackComp > 0) return "goalward";
  if (attackComp < 0) return "retreat";
  return "lateral";
}

/**
 * L4 amendment A §1.2 + AMEND-D §2.2: M1 Attack line gate, decided at
 * ISSUE (not re-gated mid-run — continuation keeps the issued
 * direction until its cap or a possession/carrier change, see sim
 * currentRun).
 * d = secondLast − attackX of the runner's current position:
 * - d ≥ M_GATE_M (0.55 m): goalward, capped AT the line —
 *   cap = min(10, d). A runner 2 m from the line runs goalward
 *   exactly 2 m, never forced lateral from afar (the QC-1 dead-zone
 *   bug). The margin exists because a runner issued at d = 0.08 m
 *   crosses the line with one step (0.14–0.39 m, DIAG-L4B) while the
 *   line itself can drop ~0.15 m — the gate must not issue goalward
 *   inside one step + one line drop of the line.
 * - 0 ≤ d < M_GATE_M: lateral [0, flank], jog — the "hold the line"
 *   behaviour, extended by the margin; goalward resumes at the next
 *   issue once the line advances (d ≥ M_GATE_M again).
 *   marginLateral = true marks this branch (counter attribution).
 * - d < 0 (beyond the line, e.g. led there by a legal flight or a
 *   dropping line after a turnover): retreat [-dir, 0], jog,
 *   cap = min(10, −d) — back to the line, then lateral. Running
 *   lateral forever beyond the line would leave every later pass
 *   to this runner an offside situation.
 * Lateral cap is the plain M1 cap (10 m); only goalward/retreat
 * caps are line-distance-capped. Exact d = 0 is rare with
 * continuous positions; a goalward/retreat cap lands the runner
 * exactly on the line when the line is static, so the lateral
 * branch fires at the next issue in the steady state.
 */
export function attackRunGate(
  side: "home" | "away",
  px: number,
  py: number,
  secondLast: number,
  pitchLength: number,
  pitchWidth: number,
): AttackGate {
  const dir = attackDir(side);
  const attackX = attackCoord(side, px, pitchLength);
  const d = secondLast - attackX;
  const flank = py < pitchWidth / 2 ? -1 : 1;
  if (d >= M_GATE_M) return { dirX: dir, dirY: 0, capM: Math.min(RUN_CAP_M1_M, d), branch: "goalward", marginLateral: false };
  if (d >= 0) return { dirX: 0, dirY: flank, capM: RUN_CAP_M1_M, branch: "lateral", marginLateral: true };
  return { dirX: -dir, dirY: 0, capM: Math.min(RUN_CAP_M1_M, -d), branch: "retreat", marginLateral: false };
}

/**
 * Lane check (design PROVISIONAL corridor): true when no opponent
 * sits within LANE_RAY_M ahead along the direction and within
 * LANE_HALF_WIDTH_M perpendicular of it.
 */
export function laneClear(
  opponents: { x: number; y: number }[],
  px: number,
  py: number,
  dirX: number,
  dirY: number,
): boolean {
  for (const o of opponents) {
    const rx = o.x - px;
    const ry = o.y - py;
    const t = rx * dirX + ry * dirY; // projection along the run ray
    if (t <= 0 || t >= LANE_RAY_M) continue;
    const perp = Math.abs(rx * -dirY + ry * dirX);
    if (perp < LANE_HALF_WIDTH_M) return false;
  }
  return true;
}

/**
 * Edge reflection: flip a direction component that points out of the
 * pitch while the player is within EDGE_REFLECT_M of that edge, so a
 * run target never coincides with the player's position (which would
 * read as standing still).
 */
export function reflectAtEdge(
  px: number,
  py: number,
  dirX: number,
  dirY: number,
  pitchLength: number,
  pitchWidth: number,
): [number, number] {
  let dx = dirX;
  let dy = dirY;
  if ((px + dx * EDGE_REFLECT_M < 0 || px + dx * EDGE_REFLECT_M > pitchLength) && dx !== 0) dx = -dx;
  if ((py + dy * EDGE_REFLECT_M < 0 || py + dy * EDGE_REFLECT_M > pitchWidth) && dy !== 0) dy = -dy;
  return [dx, dy];
}

/** Movement target for a run: position + direction × horizon, clamped to the pitch. */
export function runTarget(
  px: number,
  py: number,
  dirX: number,
  dirY: number,
  pitchLength: number,
  pitchWidth: number,
): [number, number] {
  const tx = Math.min(Math.max(px + dirX * RUN_HORIZON_M, 0), pitchLength);
  const ty = Math.min(Math.max(py + dirY * RUN_HORIZON_M, 0), pitchWidth);
  return [tx, ty];
}

/**
 * AMEND-B §2.1(i): wall target clamp (pure). The attack coordinate of a
 * run target must not cross the second-last line: home tx is capped
 * at secondLast, away tx is floored at pitchLength − secondLast.
 * Returns the input unchanged when the target is already onside.
 * Only the attack coordinate moves — the lateral coordinate is
 * untouched, so a diagonal run slides along the line.
 */
export function wallClampTargetX(
  side: "home" | "away",
  tx: number,
  secondLast: number,
  pitchLength: number,
): number {
  const attack = attackCoord(side, tx, pitchLength);
  if (attack <= secondLast) return tx;
  return side === "home" ? secondLast : pitchLength - secondLast;
}

/**
 * AMEND-B §2.1(ii): wall position backstop (pure). After movement, a
 * runner whose attack coordinate is still beyond the line is put
 * back exactly on it (lateral coordinate untouched). Returns the
 * input unchanged when already onside. The CALLER must enforce the
 * exemptions (flight firing, retreat direction, higher overrides) —
 * this helper only does the clamp itself.
 */
export function wallBackstopX(
  side: "home" | "away",
  x: number,
  secondLast: number,
  pitchLength: number,
): number {
  const attack = attackCoord(side, x, pitchLength);
  if (attack <= secondLast) return x;
  return side === "home" ? secondLast : pitchLength - secondLast;
}
