// POSITION × ROLE — hai khái niệm khác nhau, hai trục độc lập.
// Position = ĐỨNG Ở ĐÂU trên sân (slot trong đội hình: DM, MC,
// AMC...; FM: natural_positions + proficiency). Role = LÀM GÌ
// (nhiệm vụ hành vi: Anchor, BWM, DLP, BBM, Regista...; FM có
// sẵn hệ role này). Cùng một position có thể mang nhiều role
// khác nhau, và cùng một role có thể đá ở nhiều position khác
// nhau. Ví dụ của ba: position CDM nhưng role box-to-box.
// Hệ quả cho engine: expected profile = position base + role
// boost. Delta của cầu thủ so với position base tách thành:
// (a) phần role boost — kỳ vọng sẵn theo role, không phải phong
// độ; (b) phần residual — cầu thủ đá hơn/kém kỳ vọng của chính
// role đó. Chỉ (b) mới được dùng để kết luận giỏi lên/kém đi.
// Role ở đây là SUY RA từ số (attributes + metrics + traits),
// KHÔNG phải chỉ thị của HLV — HLV mới là ground truth, và khi
// có chỉ thị thật thì chỉ thị thay thế suy luận này.
export interface PositionBase { position: string; n: number; metricMean: Record<string, number>; attrMean: Record<string, number>; }
export const CDM_BASE: PositionBase = {
  position: "DM", n: 107,
  metricMean: { tackles_per_90: 0.95, interceptions_per_90: 2.12, defensive_actions_per_90: 4.01, pressures_per_90: 4.94, pressing_success_pct: 25.54, progressive_passes_per_90: 4.85, pass_accuracy_pct: 91.31, key_passes_per_90: 0.93, distance_km_per_90: 9.71, aerial_win_pct: 50.75, fouls_per_90: 0.63, possession_net_per_90: 2.73, sprints_per_90: 10.3, shots_per_90: 0.7 },
  attrMean: { tackling: 13.3, positioning: 13.3, anticipation: 13.7, decisions: 13.6, passing: 14.0, vision: 13.3, stamina: 14.7, strength: 12.7, pace: 12.9, aggression: 13.4, bravery: 13.6, teamwork: 15.0, work_rate: 15.2, first_touch: 13.7, technique: 13.8, composure: 13.9, marking: 11.9 },
};
export interface RoleDef { role: string; fmRole: string; description: string; boosts: string[]; evidence: "measured" | "definition"; }
export const ROLES: RoleDef[] = [
  { role: "BWM", fmRole: "Ball Winning Midfielder", description: "Tiền vệ đánh chặn: thắng duel, pressing thành công, tranh chấp tay đôi, kèm người; chở bóng trung tâm là phụ.", boosts: ["tackling", "strength", "pressing_success_pct", "aerial_win_pct", "aggression"], evidence: "measured" },
  { role: "DLP", fmRole: "Deep Lying Playmaker", description: "Tiền vệ kiến thiết lùi sâu: nhận bóng từ tuyến dưới, chuyền tịnh tiến chính xác, điều tiết nhịp độ, ít phạm lỗi.", boosts: ["passing", "first_touch", "technique", "composure", "pass_accuracy_pct", "progressive_passes_per_90"], evidence: "measured" },
  { role: "BBM", fmRole: "Box to Box Midfielder", description: "Tiền vệ box-to-box: chạy hai đầu sân, lên box muộn dứt điểm, tranh chấp cả hai 1/3 sân. ĐÁ Ở POSITION DM VẪN LÀ BBM — position khác role.", boosts: ["stamina", "distance_km_per_90", "sprints_per_90", "shots_per_90", "defensive_actions_per_90", "progressive_passes_per_90"], evidence: "definition" },
  { role: "Anchor", fmRole: "Anchor Man", description: "Mỏ neo: đứng trước hàng thủ, đọc tình huống, cắt bóng, kỷ luật vị trí, ít dâng cao.", boosts: ["positioning", "anticipation", "interceptions_per_90", "marking"], evidence: "definition" },
];
import { resolveRole } from "../engine/src/safe-key.ts";

// Safe key: tìm role bằng code ("BWM"), tên đầy đủ FM
// ("Ball Winning Midfielder") hay khác case/khoảng trắng đều
// về cùng một RoleDef; không khớp thì undefined (không đoán).
export function findRole(input: string) {
  const known = [...ROLES.map((r) => r.role), ...ROLES.map((r) => r.fmRole)];
  const resolved = resolveRole(input, known);
  if (!resolved) return undefined;
  return ROLES.find((r) => r.role === resolved || r.fmRole === resolved);
}

// Delta % của một metric so với position base.
export function vsBase(value: number, base: number): number { return ((value - base) / base) * 100; }
// Suy role từ số — BẢN SAI ĐÃ BỎ (hàm cũ KHÔNG còn trong code,
// chỉ còn ghi chú bài học này, không có code cũ để đối chiếu):
// chấm điểm role bằng trung bình delta % của các metric boost.
// Nó sai theo hai cách, cả hai đều tái tạo được: (1) CDM_BASE
// ban đầu thiếu sprints và shots nên boost không có base bị loại
// lặng lẽ — BBM của Mainoo chỉ tính trên 4/6 boost và đạt 25.4,
// vượt DLP 18.2 tính đủ 6 boost; (2) ngay cả khi base đầy đủ,
// trộn thang đo vẫn lật Baleba thành BBM (~26) trên BWM 23.7,
// vì rate metric nhảy % lớn lấn attribute. Bài học: không trộn
// thang đo, không loại lặng lẽ, mẫu số phải bằng nhau.
// Suy role ĐÚNG: chấm bằng percentile TRONG POOL POSITION
// (không thang đo nào lấn thang nào, vì percentile không đơn vị).
// Trả về vector affinity đủ 4 role + role đầu. Vẫn provisional:
// role thật do HLV chỉ thị, không do số này quyết.
export function inferRoleByPercentile(values: Record<string, number>, pool: Record<string, number[]>) {
  const pctOf = (x: number, pop: number[]) => pop.length ? (pop.filter((v) => v < x).length / pop.length) * 100 : NaN;
  const scored = ROLES.map((r) => {
    const ps = r.boosts.map((b) => (values[b] !== undefined && pool[b] ? pctOf(values[b], pool[b]) : null)).filter((v): v is number => v !== null && !isNaN(v));
    return { role: r.role, fmRole: r.fmRole, score: ps.length ? ps.reduce((a, b) => a + b, 0) / ps.length : null, nMetrics: ps.length };
  }).sort((a, b) => (b.score ?? -Infinity) - (a.score ?? -Infinity));
  return { ranked: scored, top: scored[0], note: "Suy luận từ percentile trong pool position, provisional. Chỉ thị HLV (nếu có) thay thế kết quả này." };
}
