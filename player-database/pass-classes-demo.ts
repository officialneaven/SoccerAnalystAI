// Demo file 61: bẫy số lượng chuyền. Chạy: node pass-classes-demo.ts
// Số liệu MINH HOẠ, không phải số thật của cầu thủ nào — chỉ
// để chứng minh accuracy và tổng số chuyền xếp ngược với
// effectiveShare khi chưa phân loại ngữ cảnh.
import { classifyPass, passMetrics, type PassInput } from "./pass-classes.ts";

const mk = (cls: { zone: "own" | "mid" | "final"; ownHalf: boolean | null; underPressure: boolean; progressive: boolean; lineBroken: boolean; success: boolean; keypass?: boolean; isCross?: boolean; intoBox?: boolean; ticksSinceRegain?: number }, n: number): PassInput[] =>
  Array.from({ length: n }, () => ({ ...cls }));

// Cầu thủ A: chuyền nhiều, accuracy cao, nhưng phần lớn là
// circulation + escape (giữ bóng/sống sót ở sân nhà).
const A: PassInput[] = [
  ...mk({ zone: "own", ownHalf: true, underPressure: false, progressive: false, lineBroken: false, success: true }, 45),
  ...mk({ zone: "own", ownHalf: true, underPressure: true, progressive: false, lineBroken: false, success: true }, 20),
  ...mk({ zone: "mid", ownHalf: null, underPressure: false, progressive: false, lineBroken: false, success: true }, 12),
  ...mk({ zone: "own", ownHalf: true, underPressure: false, progressive: true, lineBroken: false, success: true }, 8),
  ...mk({ zone: "mid", ownHalf: null, underPressure: false, progressive: true, lineBroken: false, success: true }, 7),
  ...mk({ zone: "own", ownHalf: true, underPressure: false, progressive: false, lineBroken: false, success: false }, 8),
];
// Cầu thủ B: chuyền ít hơn, accuracy thấp hơn, nhưng phần lớn
// là build-up + progression + final-third.
const B: PassInput[] = [
  ...mk({ zone: "own", ownHalf: true, underPressure: false, progressive: true, lineBroken: true, success: true }, 15),
  ...mk({ zone: "mid", ownHalf: null, underPressure: true, progressive: true, lineBroken: true, success: true }, 12),
  ...mk({ zone: "final", ownHalf: false, underPressure: false, progressive: false, lineBroken: false, success: true, keypass: true }, 6),
  ...mk({ zone: "final", ownHalf: false, underPressure: false, progressive: false, lineBroken: false, success: true, isCross: true }, 6),
  ...mk({ zone: "own", ownHalf: true, underPressure: true, progressive: false, lineBroken: false, success: true }, 6),
  ...mk({ zone: "mid", ownHalf: null, underPressure: false, progressive: false, lineBroken: false, success: true }, 6),
  ...mk({ zone: "own", ownHalf: true, underPressure: false, progressive: true, lineBroken: false, success: false }, 9),
];

for (const [name, list] of [["A", A], ["B", B]] as const) {
  const m = passMetrics(list.map(classifyPass));
  console.log(`Cau thu ${name}: tong ${m.total} chuyen, accuracy ${(m.accuracy * 100).toFixed(1)}%, effectiveShare ${(m.effectiveShare * 100).toFixed(1)}%, sterileShare ${(m.sterileShare * 100).toFixed(1)}%`);
  for (const [c, v] of Object.entries(m.perClass)) {
    console.log(`  ${c}: ${v.successes}/${v.attempts} (${v.successRate == null ? "BLANK" : (v.successRate * 100).toFixed(0) + "%"}), share ${(v.share * 100).toFixed(0)}%`);
  }
}
console.log("\nKet luan minh hoa: A accuracy cao hon B nhung effectiveShare thap hon — xep theo tong so/accuracy thi A hon, xep theo hieu qua that thi B hon.");

// Minh hoa transition (ba bo sung): cau thu C, 10 tran, 850 phut.
// Chuoi mau: giang bong o san nha -> chuyen tien trien pha line
// trong 5 giay -> mo phan cong. Chuyen nay la TRANSITION,
// khong phai escape (du bi pressing) cung khong phai build-up.
const C: PassInput[] = [
  ...mk({ zone: "own", ownHalf: true, underPressure: true, progressive: true, lineBroken: true, success: true, ticksSinceRegain: 60 }, 17),
  ...mk({ zone: "own", ownHalf: true, underPressure: true, progressive: true, lineBroken: true, success: false, ticksSinceRegain: 90 }, 7),
  ...mk({ zone: "mid", ownHalf: null, underPressure: false, progressive: true, lineBroken: false, success: true, ticksSinceRegain: 120 }, 5),
  ...mk({ zone: "own", ownHalf: true, underPressure: true, progressive: false, lineBroken: false, success: true, ticksSinceRegain: 45 }, 10),
  ...mk({ zone: "own", ownHalf: true, underPressure: false, progressive: false, lineBroken: false, success: true }, 40),
];
const mC = passMetrics(C.map(classifyPass), { matches: 10, minutes: 850 });
console.log(`\nCau thu C (transition demo, 10 tran, 850 phut): tong chuyen ${mC.total}`);
console.log(`  Transition: ${mC.transition.successes}/${mC.transition.attempts} thanh cong (${mC.transition.successRate == null ? "BLANK" : (mC.transition.successRate * 100).toFixed(0) + "%"})`);
console.log(`  Transition/tran: ${mC.transition.perMatch!.attempts.toFixed(1)} chuyen, ${mC.transition.perMatch!.successes.toFixed(1)} thanh cong`);
console.log(`  Transition/90: ${mC.transition.per90!.attempts.toFixed(2)} chuyen, ${mC.transition.per90!.successes.toFixed(2)} thanh cong`);
console.log(`  perClass escape: ${mC.perClass["escape"].successes}/${mC.perClass["escape"].attempts} (10 chuyen trong cua so nhung khong tien trien van la escape — khong mo phan cong).`);
