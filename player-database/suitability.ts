// Suitability module — Sakura v1, 2026-10-30.
// Position suitability, tactic suitability, and form.
// Form: placeholder ONLY. Danny will supply the form-peak formula
// later; until then formValue() uses static grades S=5, A=4, B=3,
// C=2, D=1, with C (3) as neutral when no grade is known.
import { resolvePosition } from "../engine/src/safe-key.ts";

export type FormGrade = "S" | "A" | "B" | "C" | "D";

/** Static form values, per Danny 2026-10-30. Replace the body of
 *  this function when the form-peak formula arrives; callers use
 *  formValue() so only this file changes. */
export function formValue(grade: FormGrade | null | undefined): number {
  switch (grade) {
    case "S": return 5;
    case "A": return 4;
    case "B": return 3;
    case "C": return 2;
    case "D": return 1;
    default: return 3; // no grade yet -> neutral B-equivalent
  }
}

/** Form multiplier around neutral: grade B (3) -> x1.00, S -> x1.67,
 *  D -> x0.33. Placeholder until the form-peak formula arrives. */
export function applyForm(baseScore: number, grade: FormGrade | null | undefined): number {
  return baseScore * (formValue(grade) / 3);
}

export type PositionKey =
  | "GK" | "SW" | "DL" | "DC" | "DR" | "DM" | "ML" | "MC" | "MR"
  | "AML" | "AMC" | "AMR" | "STC" | "WBL" | "WBR";

// Key attributes per role, weights sum to 1. Sakura v1 weights, not FM.
export const ROLE_ATTRIBUTES: Record<PositionKey, [string, number][]> = {
  GK: [["handling", 0.25], ["reflexes", 0.25], ["positioning", 0.2], ["aerial_reach", 0.15], ["command_of_area", 0.15]],
  SW: [["positioning", 0.25], ["anticipation", 0.2], ["passing", 0.2], ["pace", 0.15], ["tackling", 0.2]],
  DL: [["pace", 0.2], ["tackling", 0.2], ["positioning", 0.15], ["stamina", 0.15], ["crossing", 0.15], ["marking", 0.15]],
  DC: [["marking", 0.2], ["tackling", 0.2], ["heading", 0.15], ["jumping_reach", 0.15], ["strength", 0.15], ["positioning", 0.15]],
  DR: [["pace", 0.2], ["tackling", 0.2], ["positioning", 0.15], ["stamina", 0.15], ["crossing", 0.15], ["marking", 0.15]],
  DM: [["tackling", 0.2], ["positioning", 0.2], ["anticipation", 0.15], ["passing", 0.15], ["strength", 0.15], ["teamwork", 0.15]],
  ML: [["pace", 0.2], ["crossing", 0.2], ["dribbling", 0.15], ["stamina", 0.15], ["passing", 0.15], ["work_rate", 0.15]],
  MC: [["passing", 0.25], ["vision", 0.2], ["decisions", 0.15], ["teamwork", 0.15], ["stamina", 0.1], ["technique", 0.15]],
  MR: [["pace", 0.2], ["crossing", 0.2], ["dribbling", 0.15], ["stamina", 0.15], ["passing", 0.15], ["work_rate", 0.15]],
  AML: [["pace", 0.2], ["dribbling", 0.25], ["finishing", 0.15], ["off_the_ball", 0.15], ["crossing", 0.1], ["technique", 0.15]],
  AMC: [["vision", 0.25], ["passing", 0.2], ["technique", 0.15], ["decisions", 0.15], ["dribbling", 0.15], ["off_the_ball", 0.1]],
  AMR: [["pace", 0.2], ["dribbling", 0.25], ["finishing", 0.15], ["off_the_ball", 0.15], ["crossing", 0.1], ["technique", 0.15]],
  STC: [["finishing", 0.25], ["composure", 0.15], ["off_the_ball", 0.2], ["heading", 0.1], ["strength", 0.15], ["pace", 0.15]],
  WBL: [["pace", 0.2], ["stamina", 0.2], ["crossing", 0.2], ["tackling", 0.15], ["work_rate", 0.15], ["dribbling", 0.1]],
  WBR: [["pace", 0.2], ["stamina", 0.2], ["crossing", 0.2], ["tackling", 0.15], ["work_rate", 0.15], ["dribbling", 0.1]],
};

export interface SuitabilityPlayer {
  attributes: Record<string, number>;
  position_proficiency: Record<string, number>; // 1-20, 20 = natural
}

/** Position suitability 0-100: 60% FM position proficiency (x5) +
 *  40% weighted key attributes (x5). A proficiency of 1 (cannot
 *  play) caps the score low even if attributes look good. */
export function positionSuitability(p: SuitabilityPlayer, pos: PositionKey): number {
  // Safe key: position lạ ("ST", "CDM", "cam") resolve về code
  // chuẩn trước khi tra bảng; code không resolve được thì trả
  // NaN = BLANK (không bịa điểm cho vị trí không biết).
  const resolved = resolvePosition(pos);
  const attrs = (ROLE_ATTRIBUTES as Record<string, [string, number][]>)[resolved];
  if (!attrs) return NaN;
  const prof = (p.position_proficiency[resolved.toLowerCase()] ?? 1) * 5;
  const attrScore = attrs.reduce((s, [a, w]) => s + ((p.attributes[a] ?? 10) * 5) * w, 0);
  return Math.round((0.6 * prof + 0.4 * attrScore) * 10) / 10;
}

export function bestPositions(p: SuitabilityPlayer): { position: PositionKey; score: number }[] {
  const all = (Object.keys(ROLE_ATTRIBUTES) as PositionKey[])
    .map((pos) => ({ position: pos, score: positionSuitability(p, pos) }))
    .sort((a, b) => b.score - a.score);
  return all;
}

export type TacticStyle = "possession" | "direct" | "counter" | "balanced";
export interface TacticProfile {
  style: TacticStyle;
  pressIntensity: number; // 0-1
  lineHeight: number; // 0-1
  tempo: number; // 0-1, low = patient build-up
  width: number; // 0-1
}

// Attribute groups per tactic dimension, weights sum to 1 per group.
const TACTIC_GROUPS: Record<string, [string, number][]> = {
  press: [["stamina", 0.3], ["work_rate", 0.3], ["pace", 0.2], ["aggression", 0.1], ["teamwork", 0.1]],
  highLine: [["pace", 0.3], ["anticipation", 0.25], ["positioning", 0.25], ["decisions", 0.2]],
  possession: [["passing", 0.25], ["vision", 0.2], ["technique", 0.2], ["composure", 0.15], ["first_touch", 0.1], ["decisions", 0.1]],
  direct: [["pace", 0.2], ["long_shots", 0.15], ["crossing", 0.15], ["heading", 0.15], ["strength", 0.15], ["off_the_ball", 0.2]],
  counter: [["pace", 0.3], ["acceleration", 0.2], ["dribbling", 0.2], ["off_the_ball", 0.15], ["decisions", 0.15]],
  width: [["crossing", 0.3], ["pace", 0.25], ["stamina", 0.25], ["dribbling", 0.2]],
};

function groupScore(p: SuitabilityPlayer, group: string): number {
  // Safe key: group lạ không crash — trả 0 (nhóm không tồn tại
  // thì không đóng góp điểm). Các caller nội bộ chỉ dùng group
  // cố định nên guard này thực tế không cháy.
  return (TACTIC_GROUPS[group] ?? []).reduce((s, [a, w]) => s + ((p.attributes[a] ?? 10) * 5) * w, 0);
}

/** Tactic suitability 0-100 for a tactic profile. The style picks
 *  the base group; press/line/tempo/width intensities blend their
 *  groups in. Low tempo (patient) weights possession, high tempo
 *  weights counter. Sakura v1 weights, not FM. */
export function tacticSuitability(p: SuitabilityPlayer, t: TacticProfile): number {
  const baseGroup = t.style === "possession" ? "possession" : t.style === "direct" ? "direct" : t.style === "counter" ? "counter" : "possession";
  let score = groupScore(p, baseGroup) * 0.5;
  score += groupScore(p, "press") * 0.15 * t.pressIntensity;
  score += groupScore(p, "highLine") * 0.15 * t.lineHeight;
  score += groupScore(p, "possession") * 0.1 * (1 - t.tempo);
  score += groupScore(p, "counter") * 0.1 * t.tempo;
  score += groupScore(p, "width") * 0.1 * t.width;
  // Normalise: the weights above sum to 0.5 + 0.15 + 0.15 + 0.1 + 0.1 + 0.1 = 1.1 max when all intensities are 1.
  // Divide by the actual weight sum so neutral profiles stay on a 0-100 scale.
  const weightSum = 0.5 + 0.15 * t.pressIntensity + 0.15 * t.lineHeight + 0.1 * (1 - t.tempo) + 0.1 * t.tempo + 0.1 * t.width;
  return Math.round((score / weightSum) * 10) / 10;
}
