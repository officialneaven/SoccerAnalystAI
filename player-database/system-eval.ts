// ĐÁNH GIÁ HỆ THỐNG CHIẾN THUẬT TỪ KÊNH YOUTUBE SO VỚI KẾT
// QUẢ THẬT — TÁCH CHẤT LƯỢNG CHIẾN THUẬT RA KHỎI SỨC MẠNH ĐỘI.
// Luật cốt lõi của ba: kết quả thô không chấm được chiến thuật,
// vì chiến thuật tốt mà đội chưa đủ mạnh để phát huy vẫn ra
// kết quả kém. Vì vậy verdict không so kết quả với số 0, mà so
// với KÌ VỌNG TỪ SỨC MẠNH (strength-implied expectation), và
// tách riêng PROCESS (hệ thống có tạo ra được quy trình nó
// hứa hẹn không) với OUTCOME (quy trình đó có thành điểm không).
// Inputs (đều phải có nguồn, thiếu = BLANK, không suy):
//   expectedRank: thứ hạng kì vọng từ sức mạnh (CA + xG + vị
//     trí mùa trước — file 22; hoặc xPts — file 46).
//   actualRank, actualPoints: kết quả thật.
//   creationRank: thứ hạng về tạo cơ hội (xG) — đo process.
//   executionGap (xGoT − xG, chỉ execution — KHÔNG phải tổng
//     G−xG; tổng = execution + finishing): đo chất lượng dứt
//     điểm. gkGap (xGA − GA): đo giữ lưới.
//   luckGap (Points − xPts): đo may rủi, chỉ để gắn cờ.
// Verdict:
//   ADDS_VALUE: kết quả tốt hơn kì vọng sức mạnh.
//   AT_EXPECTATION: đúng kì vọng.
//   GOOD_SYSTEM_WEAK_SQUAD: quy trình tốt hơn kết quả rõ rệt
//     (creation hơn actualRank từ 3 bậc trở lên) và execution
//     hoặc GK âm — tức hệ thống tạo ra được thứ nó hứa, đội
//     không đủ mạnh để chuyển hóa/giữ lưới. Đây là trường hợp
//     "chiến thuật tốt nhưng đội chưa đủ mạnh" của ba.
//   MISFIT: quy trình cũng kém như kết quả — hệ thống không
//     tạo ra được quy trình nó hứa (không hợp đội hoặc dở);
//     HOẶC creation tốt nhưng rơi rớt ngoài execution/GK
//     (luck, khối lượng bị dứt điểm, cố định) — trường hợp
//     này reasoning ghi rõ, không khẳng định creation kém.
//   INCONCLUSIVE: chỉ khi mẫu quá nhỏ. Luck chỉ gắn cờ khi
//     |luck| ≥ 5, không bao giờ đảo verdict.
export type SystemVerdict = "ADDS_VALUE" | "AT_EXPECTATION" | "GOOD_SYSTEM_WEAK_SQUAD" | "MISFIT" | "INCONCLUSIVE";
export interface SystemEvalInput {
  system: string; team: string; expectedRank: number; actualRank: number;
  creationRank: number; executionGap: number; gkGap: number; luckGap: number; matches: number;
}
export interface SystemEvalResult { verdict: SystemVerdict; luckFlag: boolean; reasoning: string; }
export function evaluateSystem(e: SystemEvalInput): SystemEvalResult {
  const luckFlag = Math.abs(e.luckGap) >= 5;
  if (e.matches < 5) return { verdict: "INCONCLUSIVE", luckFlag, reasoning: `mới ${e.matches} trận, mẫu quá nhỏ` };
  const rankGap = e.actualRank - e.expectedRank;
  if (rankGap < 0) return { verdict: "ADDS_VALUE", luckFlag, reasoning: `thực tế hạng ${e.actualRank} tốt hơn kì vọng sức mạnh hạng ${e.expectedRank}` };
  if (rankGap === 0) return { verdict: "AT_EXPECTATION", luckFlag, reasoning: `thực tế đúng kì vọng sức mạnh hạng ${e.expectedRank}` };
  const processBetter = e.actualRank - e.creationRank >= 3;
  if (processBetter && (e.executionGap < 0 || e.gkGap < 0)) {
    return { verdict: "GOOD_SYSTEM_WEAK_SQUAD", luckFlag, reasoning: `tạo cơ hội hạng ${e.creationRank} tốt hơn kết quả hạng ${e.actualRank} từ ${e.actualRank - e.creationRank} bậc, nhưng execution ${e.executionGap} và GK ${e.gkGap} âm — hệ thống tạo được quy trình, đội không đủ mạnh để chuyển hóa/giữ lưới` };
  }
  if (processBetter) {
    return { verdict: "MISFIT", luckFlag, reasoning: `tạo cơ hội hạng ${e.creationRank} tốt hơn kết quả hạng ${e.actualRank} từ ${e.actualRank - e.creationRank} bậc nhưng execution ${e.executionGap} và GK ${e.gkGap} đều không âm — phần rơi rớt nằm ngoài dứt điểm/giữ lưới (luck, khối lượng bị dứt điểm, cố định), cần soi thêm, không kết luận creation kém` };
  }
  return { verdict: "MISFIT", luckFlag, reasoning: `tạo cơ hội hạng ${e.creationRank} cũng kém như kết quả hạng ${e.actualRank} — hệ thống không tạo ra được quy trình nó hứa` };
}
