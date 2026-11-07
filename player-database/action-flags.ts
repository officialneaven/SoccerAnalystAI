// CỜ SUCCESS / FAILED CHO TỪNG ACTION — chấm theo KÌ VỌNG.
// Luật: không có cờ trần. Mỗi cờ đi kèm expectation của nó và
// outcome đo được; cờ = outcome đạt expectation trở lên. Cờ mà
// không ghi expectation là cờ không kiểm chứng được, cấm dùng.
// Các action ví dụ của ba (Rodri): chuyền xuyên tuyến tạo
// keypass, sút xa, hack xGoal, tạt sớm (early cross). Hack xGoal
// không phải một loại action riêng — nó là cờ dẫn xuất trên
// mỗi cú sút: xGoT vượt xG, tức chất lượng dứt điểm đánh bại
// mô hình. Cầu thủ "đạt kì vọng ở mọi action" = ma trận cờ của
// anh ta success ở mọi loại, không chỉ một loại.
export type ActionKind = "lineBreakPass" | "longShot" | "earlyCross";
export interface ActionFlag {
  kind: ActionKind; success: boolean; expectation: string; outcome: string; detail: Record<string, boolean>;
}
// Chuyền xuyên tuyến TẠO KEYPASS: action như ba mô tả gồm cả
// hai phần — xuyên được tuyến VÀ tạo keypass. Cờ chính = cả
// hai; hai cờ thành phần vẫn giữ riêng để không giấu thông tin
// (xuyên được tuyến nhưng không thành keypass vẫn thấy được).
export function flagLineBreakPass(lineBroken: boolean, keypass: boolean): ActionFlag {
  return { kind: "lineBreakPass", success: lineBroken && keypass, expectation: "xuyên tuyến + tạo keypass", outcome: `lineBroken=${lineBroken}, keypass=${keypass}`, detail: { lineBroken, keypass } };
}
// Sút xa (≥25m, theo chuẩn long của file 50): kì vọng = xG của
// cú sút. Cờ chính = chất lượng sút đạt mô hình (xGoT ≥ xG).
// Ghi bàn là cờ outcome riêng — một cú sút xa bị cản vẫn có
// thể đạt kì vọng về chất lượng, và một bàn thắng từ xG 0.03
// vẫn success vì xGoT của nó vượt mô hình. Ngưỡng được ENFORCE
// trong hàm: cự ly < 25m trả null = BLANK, không được gắn nhãn
// longShot cho cú sút gần.
export function flagLongShot(xg: number, xgot: number, scored: boolean, distanceM: number): ActionFlag | null {
  if (distanceM < 25) return null;
  return { kind: "longShot", success: xgot >= xg, expectation: `xG=${xg}`, outcome: `xGoT=${xgot}, scored=${scored}, distance=${distanceM}m`, detail: { qualityMet: xgot >= xg, scored, hackXg: xgot > xg } };
}
// Tạt sớm: tạt trước khi hàng thủ kịp set shape. Kì vọng = tới
// được đồng đội trong box. Keypass là cờ thành phần riêng.
export function flagEarlyCross(completedToBox: boolean, keypass: boolean): ActionFlag {
  return { kind: "earlyCross", success: completedToBox, expectation: "tới đồng đội trong box", outcome: `completedToBox=${completedToBox}, keypass=${keypass}`, detail: { completedToBox, keypass } };
}
// Tổng hợp theo loại: success rate so với baseline của giải
// cho cùng loại action (baseline là PROVISIONAL cho tới khi có
// dữ liệu giải — không được trình bày như baseline thật).
// Excess > 0 = cầu thủ này đạt kì vọng nhiều hơn mặt bằng chung
// ở loại action đó; "hack xGoal" ở tầng tổng hợp = excess của
// cờ hackXg trên các cú sút.
export interface KindSummary { kind: ActionKind; n: number; successRate: number; baseline: number; excess: number; }
export function summarize(flags: ActionFlag[], baselines: Partial<Record<ActionKind, number>>): KindSummary[] {
  const kinds = [...new Set(flags.map((f) => f.kind))];
  return kinds.map((kind) => {
    const rows = flags.filter((f) => f.kind === kind);
    const rate = rows.filter((f) => f.success).length / rows.length;
    const base = baselines[kind] ?? 0;
    return { kind, n: rows.length, successRate: +rate.toFixed(3), baseline: base, excess: +(rate - base).toFixed(3) };
  });
}
