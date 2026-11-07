import { resolvePhase } from "../engine/src/safe-key.ts";
// FORMATION BIẾN ĐỔI THEO PHASE — luật của bóng đá thực tế.
// Formation KHÔNG phải thuộc tính của đội. Formation là hàm
// của phase: Shape(phase). Đội hình danh nghĩa (4-2-3-1) chỉ là
// nhãn trên đội hình xuất phát / shape lúc phòng ngự nghỉ.
// Mỗi phase, từng cầu thủ đổi line — và đó chính là lý do
// liberation (file 53) phải đo theo tình huống, và position
// (file 52) phải ghi theo phase.
// Mapping dưới đây là MẪU CHUẨN (canonical) cho 4-2-3-1, không
// phải dữ liệu đo của một đội cụ thể nào. Đội cụ thể có mapping
// riêng (ví dụ MU thời Carrick: có bóng → 3-2-5, mất bóng →
// 4-4-2 compact — file 37).
export type Phase = "buildup" | "progression" | "establishedAttack" | "defensiveTransition" | "establishedDefence";
// Lưu ý: all-out attack KHÔNG có trong Phase của map 4-2-3-1,
// vì video chỉ xác minh được shape tổng thể 3-1-3-3 và 4 cái
// tên (Rodri, Walker, Gundo, Haaland), không đủ 10 slot để
// map từng cầu thủ — nên nó nằm ở hằng CITY_ALLOUT_3133 riêng,
// không ép vào map slot.
export type Line = "GK" | "DEF" | "HOLD" | "MID" | "ATT";
export type Slot = "LB" | "LCB" | "RCB" | "RB" | "DM1" | "DM2" | "LW" | "AM" | "RW" | "ST";
// Mapping: slot danh nghĩa -> line trong phase đó.
export const SHAPES_4231: Record<Phase, { shape: string; map: Record<Slot, Line> }> = {
  buildup: { shape: "3-2-5", map: { LB: "ATT", LCB: "DEF", RCB: "DEF", RB: "MID", DM1: "DEF", DM2: "MID", LW: "ATT", AM: "ATT", RW: "ATT", ST: "ATT" } },
  progression: { shape: "3-2-5", map: { LB: "ATT", LCB: "DEF", RCB: "DEF", RB: "MID", DM1: "DEF", DM2: "MID", LW: "ATT", AM: "ATT", RW: "ATT", ST: "ATT" } },
  establishedAttack: { shape: "2-2-6", map: { LB: "ATT", LCB: "DEF", RCB: "DEF", RB: "ATT", DM1: "MID", DM2: "MID", LW: "ATT", AM: "ATT", RW: "ATT", ST: "ATT" } },
  defensiveTransition: { shape: "2-3-5", map: { LB: "ATT", LCB: "DEF", RCB: "DEF", RB: "MID", DM1: "MID", DM2: "MID", LW: "ATT", AM: "ATT", RW: "ATT", ST: "ATT" } },
  establishedDefence: { shape: "4-4-2", map: { LB: "DEF", LCB: "DEF", RCB: "DEF", RB: "DEF", DM1: "MID", DM2: "MID", LW: "MID", AM: "ATT", RW: "MID", ST: "ATT" } },
};
// Kiểm chứng: mỗi shape phải đủ 10 cầu thủ ngoài + đúng số
// DEF/MID/ATT của chuỗi shape.
export function validateShape(phase: Phase): { ok: boolean; counts: Record<Line, number> } {
  const map = SHAPES_4231[phase].map;
  const counts: Record<Line, number> = { GK: 1, DEF: 0, HOLD: 0, MID: 0, ATT: 0 };
  for (const line of Object.values(map)) counts[line]++;
  const [d, m, a] = SHAPES_4231[phase].shape.split("-").map(Number);
  return { ok: counts.DEF === d && counts.MID === m && counts.ATT === a && counts.DEF + counts.MID + counts.ATT === 10, counts };
}
export function lineOf(slot: Slot, phase: Phase): Line { return SHAPES_4231[phase].map[slot]; }
// Safe key cho phase runtime (nhập tay/video): "build-up",
// "BuildUp", "established attack" đều resolve về phase chuẩn;
// không khớp thì undefined — caller quyết terminal (BLANK),
// không bịa line.
export function resolveShapePhase(input: string): Phase | undefined {
  return resolvePhase(input, Object.keys(SHAPES_4231)) as Phase | undefined;
}
export function lineOfPhase(slot: Slot, phaseInput: string): Line | undefined {
  const phase = resolveShapePhase(phaseInput);
  return phase ? SHAPES_4231[phase].map[slot] : undefined;
}
// BẰNG CHỨNG THẬT — Pep all-out attack (video "Pep's Manchester
// City ALL-OUT ATTACK Tactics", @SpreadSheet Soccer; hai ảnh ba
// gửi 2026-10-30). Nhãn nguồn theo file 56: SINGLE-SOURCE (một
// video duy nhất), chưa phải luật established. Chỉ ghi những
// gì đọc được từ caption ảnh,
// không suy thêm đội đối thủ hay tỉ số: (1) "In attack, even
// Rodri pushed high leaving just Walker in midfield" — pivot
// dâng cao, chỉ còn Walker một mình ở tuyến giữa; (2)
// "Forming a 3-1-3-3 with Gundo under Haaland" — shape tấn
// công tổng lực là 3-1-3-3, Gündoğan đá dưới Haaland. Rest
// defence chỉ còn 4 người (3 DEF + 1 HOLD) — đó là giá risk
// của all-out attack. Hàng 6 phía trên (MID 3 + ATT 3) chính là
// class phân rã 3-3 của file 55.
export const CITY_ALLOUT_3133 = {
  shape: "3-1-3-3",
  strata: [
    { line: "DEF" as Line, n: 3, note: "3 hậu vệ" },
    { line: "HOLD" as Line, n: 1, note: "Walker một mình ở tuyến giữa" },
    { line: "MID" as Line, n: 3, note: "gồm cả Rodri dâng cao" },
    { line: "ATT" as Line, n: 3, note: "Haaland cao nhất, Gundo đá dưới Haaland" },
  ],
  frontSixDecomp: "3-3" as const,
};
export function validateAllOut(): { ok: boolean; total: number } {
  const total = CITY_ALLOUT_3133.strata.reduce((s, x) => s + x.n, 0);
  return { ok: total === 10, total };
}
