// PHÂN RÃ HÀNG 6 THÀNH 4 CLASS.
// Hàng 6 trong 2-2-6 mà để phẳng thì không nói được gì: 6 cầu
// thủ không phối hợp với nhau cùng lúc. Thực tế 6 luôn phân rã
// thành các cụm nhỏ, và chỉ có 4 class phân rã trong hệ này:
// "2-2-2" (ba cặp theo kênh), "3-3" (hai bộ ba), "4-2" (bốn
// trên + hai dưới), "2-4" (hai trên + bốn dưới). Gloss "số đầu
// = line trên, số sau = line dưới" chỉ áp cho các class hai
// cụm; riêng 2-2-2 phân theo kênh (trái/giữa/phải), không phân
// theo line trên/dưới. 6 phẳng không cụm nào là trạng thái
// chưa phân rã, không phải class.
// Nhóm 6 lấy từ 2-2-6: LB, RB, LW, AM, RW, ST.
export type DecompClass = "2-2-2" | "3-3" | "4-2" | "2-4";
export type Attacker = "LB" | "RB" | "LW" | "AM" | "RW" | "ST";
export const SIX: Attacker[] = ["LB", "RB", "LW", "AM", "RW", "ST"];
export const DECOMP: Record<DecompClass, Attacker[][]> = {
  // Ba cặp theo kênh: trái (LB+LW), giữa (AM+ST), phải (RB+RW).
  // Phối hợp trong cặp: chồng biên, một-hai, kéo người.
  "2-2-2": [["LB", "LW"], ["AM", "ST"], ["RB", "RW"]],
  // Hai bộ ba: bộ ba trên ghim hàng thủ (LW, ST, RW), bộ ba
  // dưới hỗ trợ từ sau (LB, AM, RB).
  "3-3": [["LW", "ST", "RW"], ["LB", "AM", "RB"]],
  // Bốn trên dứt điểm/kiến tạo (LW, AM, RW, ST), hai dưới giữ
  // width và bóng hai (LB, RB).
  "4-2": [["LW", "AM", "RW", "ST"], ["LB", "RB"]],
  // Hai trên là mũi nhọn trung lộ (ST, AM), bốn dưới bao quanh
  // hỗ trợ từ rộng và sau (LB, LW, RW, RB).
  "2-4": [["ST", "AM"], ["LB", "LW", "RW", "RB"]],
};
// Kiểm chứng: mỗi class phải là phân hoạch đúng của 6 — mỗi
// cầu thủ xuất hiện đúng một lần, kích thước cụm khớp class.
export function validateDecomp(cls: DecompClass): { ok: boolean; sizes: number[] } {
  const groups = DECOMP[cls];
  const flat = groups.flat();
  const sizes = groups.map((g) => g.length);
  const expected = cls.split("-").map(Number);
  return { ok: flat.length === 6 && new Set(flat).size === 6 && SIX.every((p) => flat.includes(p)) && JSON.stringify(sizes) === JSON.stringify(expected), sizes };
}
