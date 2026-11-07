// PHÂN LOẠI CHUYỀN THEO NGỮ CẢNH (file 61).
// Luật nền: chuyền nhiều ≠ hiệu quả. Một đường chuyền chỉ
// có nghĩa khi biết nó ở vùng nào, có bị pressing không, và
// nó làm bóng tiến triển hay chỉ giữ bóng sống sót.
// Ví dụ của ba (luật gốc): chuyền sát sân nhà khi đang bị
// pressing = THOÁT PRESSING, không bao giờ tính vào build-up.
//
// Đầu vào mỗi đường chuyền (event log, không phải tổng hợp):
// - zone: vùng của người chuyền (own/mid/final, theo attackX
//   trên sân 110m: own < 36.7, mid < 73.3, final còn lại).
// - ownHalf: attackX < 55. Sim hiện chưa emit attackX nên
//   adapter sim dùng proxy third==="own" (xem cuối file);
//   ownHalf null = chưa biết nửa sân (vùng mid vắt qua giữa).
// - underPressure: đối thủ gần nhất <= 3m lúc chuyền (chuẩn
//   file 50/58 cho pass tag; KHÔNG dùng counter breaksPress
//   10m của sim — đó là tín hiệu khác, lỏng hơn).
// - advancing: progressive (tiến >= 10m, chuẩn file 50) HOẶC
//   lineBroken (file 54). intoNextThird là field tương lai
//   của contract 3D, chưa có thì advancing chỉ dùng 2 cái này.
// - success: chuyền tới chân đồng đội hay không.
//
// Cây phân loại (một chuyền = đúng một class chính):
// 0. TRANSITION (ngoại lệ của ba, đứng trên mọi class khác):
//    chuyền trong cửa sổ chuyển trạng thái (vừa giành lại
//    bóng) VÀ advancing (progressive hoặc lineBroken) — tức
//    chuyền MỞ RA đợt phản công, không phải chuyền sống sót
//    hay build-up. Chuyền trong cửa sổ nhưng KHÔNG advancing
//    thì vẫn rơi về escape/circulation như cũ (nó chưa mở
//    ra cái gì). Cửa sổ Sakura v1 = 150 tick @30Hz = 5 giây
//    kể từ lúc giành bóng (PROVISIONAL, chưa validate).
//    ticksSinceRegain do caller cung cấp, chỉ set khi
//    possession đổi chủ bằng giành bóng open-play
//    (tackle/interception/clearance/GK parry) — kickoff/
//    throw-in/corner/phạt không mở cửa sổ transition.
// 1. underPressure && ownHalf && !advancing -> ESCAPE
//    (sống sót, không tiến triển — KHÔNG tính build-up).
// 2. zone final -> FINAL-THIRD (subtype: intoBox/cross/
//    keypass/cutback/general — subtype chỉ ghi nhận, class
//    vẫn là final-third).
// 3. advancing && zone own -> BUILD-UP.
// 4. advancing (vùng mid) -> PROGRESSION.
// 5. còn lại -> CIRCULATION (giữ bóng, không áp lực, không
//    tiến triển — tính cho retention, không tính hiệu quả
//    build-up hay progression).
// Flag đi kèm (không phải class): escapedPress =
// underPressure && advancing — chuyền vừa thoát pressing
// vừa tiến triển thì CREDIT thuộc transition/build-up/
// progression, flag chỉ ghi nhận nó đã thoát pressing
// (phân biệt với class ESCAPE là sống sót thuần — xem hiệu
// đính file 50 trong file 61).

export type Zone = "own" | "mid" | "final";
export type PassClass = "escape" | "build-up" | "circulation" | "progression" | "final-third" | "transition";

// Cửa sổ chuyển trạng thái, Sakura v1, PROVISIONAL.
export const TRANSITION_WINDOW_TICKS = 150;

export interface PassInput {
  zone: Zone;
  ownHalf: boolean | null; // null = chưa biết (sim chưa emit attackX)
  underPressure: boolean;
  progressive: boolean;
  lineBroken: boolean;
  intoBox?: boolean;
  isCross?: boolean;
  keypass?: boolean;
  success: boolean;
  ticksSinceRegain?: number | null; // null/undefined = không trong cửa sổ
}

export interface ClassifiedPass extends PassInput {
  cls: PassClass;
  advancing: boolean;
  inTransitionWindow: boolean;
  escapedPress: boolean;
  subtype: string;
}

export function classifyPass(p: PassInput): ClassifiedPass {
  const advancing = p.progressive || p.lineBroken;
  const escapedPress = p.underPressure && advancing;
  // NB1 (QC file 61): guard >= 0 — thời gian từ lúc giành bóng
  // không thể âm; giá trị âm là dữ liệu lỗi, không phải trong cửa sổ.
  const inTransitionWindow = p.ticksSinceRegain != null && p.ticksSinceRegain >= 0 && p.ticksSinceRegain <= TRANSITION_WINDOW_TICKS;
  let cls: PassClass;
  if (inTransitionWindow && advancing) cls = "transition";
  else if (p.underPressure && p.ownHalf === true && !advancing) cls = "escape";
  else if (p.zone === "final") cls = "final-third";
  else if (advancing && p.zone === "own") cls = "build-up";
  else if (advancing) cls = "progression";
  else cls = "circulation";
  // Subtype ghi nhận cho mọi class (vd transition + keypass =
  // đường mở phản công đồng thời là keypass).
  let subtype = "general";
  if (p.keypass) subtype = "keypass";
  else if (p.isCross) subtype = "cross";
  else if (p.intoBox) subtype = "into-box";
  return { ...p, cls, advancing, inTransitionWindow, escapedPress, subtype };
}

// Metrics ý nghĩa thực sự, suy ra từ class (không từ tổng số):
// - successRate theo class (mẫu số = attempts của class đó,
//   gồm cả chuyền hỏng — chuyền hỏng vẫn mang class ngữ cảnh).
// - share: tỉ trọng class trong tổng số chuyền.
// - effectiveShare = (build-up + progression + final-third
//   thành công) / tổng attempts — tỉ lệ chuyền thực sự làm
//   bóng tiến triển. Đây là số thay cho "chuyền nhiều".
// - sterileShare = (circulation + escape thành công) / tổng
//   attempts — tỉ lệ chuyền chỉ giữ bóng/sống sót.
// - buildUpEffectiveness / escapeRate / progressionRate:
//   successRate riêng từng class — hiệu quả phải đo trong
//   class của nó, không đo chung bằng accuracy tổng.
// - transition (ba yêu cầu): tổng số chuyền chuyển trạng thái
//   (attempts) + số thành công (successes), báo cả 3 dạng:
//   tổng cộng, trung bình/trận, per90. per90 = số × 90 / phút
//   thi đấu. matches/minutes không truyền thì 2 dạng sau là
//   null (BLANK), không tự đoán số trận/phút.
// - Lưu ý: transition successes CŨNG nằm trong effectiveShare
//   (transition là dạng tiến triển mạnh nhất), không cộng
//   riêng thành share thứ hai để khỏi double-count.
export interface PassMetrics {
  total: number;
  accuracy: number;
  effectiveShare: number;
  sterileShare: number;
  perClass: Record<PassClass, { attempts: number; successes: number; successRate: number | null; share: number }>;
  transition: {
    attempts: number;
    successes: number;
    successRate: number | null;
    perMatch: { attempts: number; successes: number } | null;
    per90: { attempts: number; successes: number } | null;
  };
}

const CLASSES: PassClass[] = ["escape", "build-up", "circulation", "progression", "final-third", "transition"];

export function passMetrics(passes: ClassifiedPass[], opts?: { matches?: number; minutes?: number }): PassMetrics {
  const total = passes.length;
  const perClass = {} as PassMetrics["perClass"];
  for (const c of CLASSES) {
    const list = passes.filter((p) => p.cls === c);
    const successes = list.filter((p) => p.success).length;
    perClass[c] = {
      attempts: list.length,
      successes,
      successRate: list.length ? successes / list.length : null,
      share: total ? list.length / total : 0,
    };
  }
  const eff = ["build-up", "progression", "final-third", "transition"].reduce((s, c) => s + perClass[c as PassClass].successes, 0);
  const sterile = perClass["circulation"].successes + perClass["escape"].successes;
  const succ = passes.filter((p) => p.success).length;
  const tr = perClass["transition"];
  return {
    total,
    accuracy: total ? succ / total : 0,
    effectiveShare: total ? eff / total : 0,
    sterileShare: total ? sterile / total : 0,
    perClass,
    transition: {
      attempts: tr.attempts,
      successes: tr.successes,
      successRate: tr.successRate,
      perMatch: opts?.matches ? { attempts: tr.attempts / opts.matches, successes: tr.successes / opts.matches } : null,
      per90: opts?.minutes ? { attempts: (tr.attempts * 90) / opts.minutes, successes: (tr.successes * 90) / opts.minutes } : null,
    },
  };
}

// Adapter từ sim tag (file 58/59): sim có distance/progressive/
// underPressure/third/lineBroken/intoBox/isCross/keypass nhưng
// KHÔNG có attackX nên ownHalf chỉ suy được khi third==="own"
// (own third nằm trọn trong nửa sân nhà); third mid thì null
// (vắt qua giữa sân) — chuyền pressing không tiến triển ở
// mid sẽ rơi vào circulation kèm flag underPressure, KHÔNG
// được ghi là escape. Đây là gap của contract sim, xem file 61.
export function fromSimPassTag(ev: any): ClassifiedPass | null {
  if (ev == null || typeof ev !== "object") return null;
  if (ev.type !== "pass" && ev.type !== "pass_failed") return null;
  const zone = ev.third;
  if (zone !== "own" && zone !== "mid" && zone !== "final") return null;
  return classifyPass({
    zone,
    ownHalf: zone === "own" ? true : null,
    underPressure: ev.underPressure === true,
    progressive: ev.progressive === true,
    lineBroken: ev.lineBroken === true,
    intoBox: ev.intoBox === true,
    isCross: ev.isCross === true,
    keypass: ev.keypass === true,
    success: ev.type === "pass",
    // Sim hiện chưa emit ticksSinceRegain (gap contract, file 61)
    // nên adapter này chưa bao giờ cho ra class transition từ
    // event sim thật — chỉ khi event đã mang field này.
    ticksSinceRegain: typeof ev.ticksSinceRegain === "number" ? ev.ticksSinceRegain : null,
  });
}
