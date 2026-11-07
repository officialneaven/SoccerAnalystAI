// DATA ENGINE THỐNG NHẤT — một đầu vào, chạy full tầng L0→L7.
// Không I/O trong engine: mọi input là plain data, output là plain
// data. Luật bất biến:
//  - Thiếu = BLANK và lan xuống tầng dưới, không fill 0 (file 43).
//  - Percentile luôn cùng một quần thể cho base và perf (QC B1).
//  - Tổng đội phải cân bằng trước khi tính (file 46), nếu không
//    validateTeamTotals trả lỗi và engine không chạy tầng team.
//  - Công thức điểm rơi W/λ/threshold là provisional (file 49).
import { percentile, formTrajectory, type MicroCell } from "./matrix-layers.ts";
import { pickField } from "../engine/src/safe-key.ts";
import { compositeFromEvents, type PassEvent, type CompositeResult } from "./progressive.ts";

// ---------- Dùng chung ----------
export const mean = (xs: number[]) => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
// Shrinkage Bayes (file 45): rate thô kéo về prior giải theo exposure.
export const shrink = (rate: number, exposure: number, prior: number, weight = 50) =>
  (rate * exposure + prior * weight) / (exposure + weight);
const blank = (note: string): MicroCell => ({ value: null, status: "blank", exposure: null, note });
const pct = (x: number, pop: number[]) => percentile(x, pop);

// ---------- Team ----------
export interface TeamInput { team: string; matches: number; g: number; ga: number; sh: number; shFaced: number; sot: number; sotFaced: number; xg: number; xga: number; xgot: number; npxg: number; pts: number; xpts: number; strengthRank?: number; actualRank?: number; }
export function validateTeamTotals(teams: TeamInput[]): string[] {
  const sum = (k: keyof TeamInput) => teams.reduce((a, t) => a + (t[k] as number), 0);
  const errs: string[] = [];
  if (sum("g") !== sum("ga")) errs.push(`G ${sum("g")} != GA ${sum("ga")}`);
  if (sum("sh") !== sum("shFaced")) errs.push(`Sh ${sum("sh")} != ShFaced ${sum("shFaced")}`);
  return errs;
}
export function teamLayers(t: TeamInput, league: TeamInput[]) {
  const l1 = { goalsPerShot: t.g / t.sh, concededPerShotFaced: t.ga / t.shFaced, sotPct: t.sot / t.sh, sotPctFaced: t.sotFaced / t.shFaced };
  const l2 = { exec: t.xgot - t.xg, finish: t.g - t.xgot, gMinusXg: t.g - t.xg, gkSaved: t.xga - t.ga, xgDiff: t.xg - t.xga, luck: t.pts - t.xpts, penaltyDependence: t.xg - t.npxg };
  const l3 = { shotsPer90: t.sh / t.matches, shotsFacedPer90: t.shFaced / t.matches, xgaPerShotFaced: t.xga / t.shFaced, gaPerSotFaced: t.ga / t.sotFaced };
  const l4: Record<string, MicroCell> = {
    distantPrevention: blank("Cần event: sút >18m phải đối mặt; proxy duy nhất là xGA/sút + SoT% phải đối mặt."),
    secondBall: blank("Cần event: tranh chấp bóng hai."),
    fitness: blank("Cần tracking/sim: quãng đường + sprint cả đội."),
    judgment: blank("Cần event: quyết định dưới áp lực."),
  };
  const ptsPct = pct(t.pts, league.map((x) => x.pts));
  const xPtsPct = pct(t.xpts, league.map((x) => x.xpts));
  const gdPct = pct(t.g - t.ga, league.map((x) => x.g - x.ga));
  const l5 = { ptsPct, xPtsPct, gdPct, teamIndex: mean([ptsPct, xPtsPct, gdPct])! };
  const l6 = {
    luck: t.pts - t.xpts,
    rankDelta: t.strengthRank !== undefined && t.actualRank !== undefined ? t.strengthRank - t.actualRank : null, // âm = tệ hơn kỳ vọng base (3→16 = −13, khớp file 49)
    rankDeltaNote: t.strengthRank === undefined ? "BLANK: thiếu strengthRank" : "rank strength-implied − rank thực (âm = tệ hơn kỳ vọng base)",
  };
  return { team: t.team, l1, l2, l3, l4, l5, l6, l7: null as ReturnType<typeof formTrajectory> | null, l7Note: "BLANK: cần chuỗi từng trận mới tính slope + điểm rơi." };
}

// ---------- Player ----------
export interface PlayerInput {
  name: string; ca?: number; attributes: Record<string, number>; minutes: number;
  stats: { passes_attempted: number; passes_completed: number; progressive_passes: number; key_passes: number; possession_lost: number };
  advanced: { pass_accuracy_pct: number; key_passes_per_90: number; distance_km_per_90: number; progressive_actions_per_90: number; goal_contribution_per_90: number };
}
const PAIRS: { base: string; perf: string; quality: "matched" | "mismatched" }[] = [
  { base: "vision", perf: "key_passes_per_90", quality: "matched" },
  { base: "stamina", perf: "distance_km_per_90", quality: "matched" },
  { base: "off_the_ball", perf: "goal_contribution_per_90", quality: "matched" },
  { base: "decisions", perf: "judgment_proxy", quality: "matched" },
  { base: "passing", perf: "pass_accuracy_pct", quality: "mismatched" },
  { base: "technique", perf: "progressive_actions_per_90", quality: "mismatched" },
];
export function playerLayers(p: PlayerInput, pool: PlayerInput[], formSeries?: number[]) {
  // Lọc số hữu hạn: advanced có ô null, possession_lost = 0 cho tỉ lệ
  // vô cực — cả hai đều không được lọt vào quần thể percentile.
  const finite = (xs: number[]) => xs.filter((v) => typeof v === "number" && Number.isFinite(v));
  const basePool = (k: string) => finite(pool.map((x) => x.attributes[k]));
  const perfPool = (k: string) => k === "judgment_proxy"
    ? finite(pool.map((x) => (x.stats.key_passes + x.stats.progressive_passes) / x.stats.possession_lost))
    : finite(pool.map((x) => (x.advanced as Record<string, number>)[k]));
  const perfVal = (k: string) => k === "judgment_proxy"
    ? (p.stats.key_passes + p.stats.progressive_passes) / p.stats.possession_lost
    : (p.advanced as Record<string, number>)[k];
  const l6 = PAIRS.map(({ base, perf, quality }) => {
    const b = pct(p.attributes[base], basePool(base));
    const f = pct(perfVal(perf), perfPool(perf));
    // QC NB2: cờ cũ usableForForm nói quá — cặp matched mới chỉ
    // "khớp construct", chưa đủ điều kiện kết luận form. Cổng form
    // thật (formReady) chỉ mở ở L6 v2 khi có percentile theo nhóm vị trí.
    return { base, perf, quality, basePct: b, perfPct: f, delta: f - b, constructMatched: quality === "matched", formReady: false };
  });
  const l4: Record<string, MicroCell> = {
    fitness: { value: p.advanced.distance_km_per_90, status: "proxy", exposure: p.minutes, note: "distance/90 + base stamina; đường cong mệt phút 75+ cần event/sim: BLANK" },
    judgment: { value: perfVal("judgment_proxy"), status: "proxy", exposure: p.minutes, note: "(key+progressive)/mất bóng; quyết định dưới áp lực cần event: BLANK" },
    secondBall: blank("FM không có số lần tranh chấp bóng hai; đo trong sim/event."),
    distantPrevention: blank("Cần event: sút xa phải đối mặt; cầu thủ tấn công thì chiều này đo ở phía thủ."),
  };
  const l7 = formSeries && formSeries.length >= 2 ? formTrajectory(formSeries) : null;
  return {
    name: p.name,
    l0: { ...(p.ca !== undefined ? { ca: p.ca } : {}), attributes: p.attributes },
    l1: { minutes: p.minutes },
    l4, l6,
    l7, l7Note: l7 ? "Tính từ chuỗi performance index; W/λ/threshold provisional." : "BLANK: cần ≥2 điểm chuỗi mới tính trajectory + điểm rơi.",
  };
}

// ---------- Event (dùng cho sim / 3D match engine sau) ----------
export interface ShotEvent { dist: number; xg: number; scored: boolean; onTarget: boolean | null; nearestDef: number; }

// Adapter sim shot event → ShotEvent. scored phải truyền từ
// ngoài vào (có goal cùng tick + cùng đội hay không) vì sim
// ghi goal thành event riêng. onTarget từ sim là BLANK (null):
// sim gộp "saved/missed" thành một đường đổi quyền kiểm soát,
// không phân biệt sút trúng đích hay không — không được suy
// onTarget từ saved/missed. Event thiếu dist/xg/nearestDef thì
// trả null, không convert.
export function fromSimShotEvent(ev: Record<string, any>, scored: boolean): ShotEvent | null {
  const dist = pickField<number>(ev, ["dist", "distance"]);
  const xg = pickField<number>(ev, ["xg"]);
  const nearestDef = pickField<number>(ev, ["nearestDef"]);
  if (dist === undefined || xg === undefined || nearestDef === undefined) return null;
  return { dist, xg, scored, onTarget: pickField<boolean>(ev, ["onTarget"]) ?? null, nearestDef };
}
export interface SecondBallEvent { won: boolean; }
export function eventLayers(passEvents: PassEvent[], shots: ShotEvent[], secondBalls: SecondBallEvent[], minutes: number) {
  const composite: CompositeResult = compositeFromEvents(passEvents, minutes);
  const distant = shots.filter((s) => s.dist > 18);
  const distantXg = distant.reduce((a, s) => a + s.xg, 0);
  const distantGoals = distant.filter((s) => s.scored).length;
  const coverGapShots = shots.filter((s) => s.onTarget && s.nearestDef > 3).length;
  const onTarget = shots.filter((s) => s.onTarget).length;
  return {
    composite,
    secondBallRate: secondBalls.length ? secondBalls.filter((b) => b.won).length / secondBalls.length : null,
    distant: { count: distant.length, xg: distantXg, goals: distantGoals, prevented: distantXg - distantGoals },
    cover: { gapShare: onTarget ? coverGapShots / onTarget : null, avgNearestDef: shots.length ? mean(shots.map((s) => s.nearestDef)) : null },
  };
}

// ---------- Một đầu vào duy nhất ----------
export type EngineInput =
  | { kind: "team"; teams: TeamInput[] }
  | { kind: "player"; player: PlayerInput; pool: PlayerInput[]; formSeries?: number[] }
  | { kind: "event"; passEvents: PassEvent[]; shots: ShotEvent[]; secondBalls: SecondBallEvent[]; minutes: number };
export function runEngine(input: EngineInput) {
  if (input.kind === "team") {
    const errs = validateTeamTotals(input.teams);
    if (errs.length) return { ok: false as const, errors: errs };
    return { ok: true as const, teams: input.teams.map((t) => teamLayers(t, input.teams)) };
  }
  if (input.kind === "player") return { ok: true as const, player: playerLayers(input.player, input.pool, input.formSeries) };
  if (input.kind === "event") return { ok: true as const, event: eventLayers(input.passEvents, input.shots, input.secondBalls, input.minutes) };
  // Safe key: kind lạ KHÔNG được rơi lặng vào nhánh event như
  // trước (gõ sai kind sẽ tính toán sai mà không báo). Trả lỗi to.
  return { ok: false as const, errors: [`unknown kind: ${(input as { kind: unknown }).kind}`] };
}
