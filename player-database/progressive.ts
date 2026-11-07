// Composite: chuyền tịnh tiến dưới áp lực pressing (file 50).
// Cấu trúc: 1 kỹ năng lõi (chuyền tịnh tiến dưới pressing) mở ra
// 5 đầu đo: thoát pressing, nhãn quan tấn công, nhãn quan phòng
// thủ, chuyền ngắn/trung/dài, keypass. Đo thật cần event log
// (mỗi đường chuyền kèm: cự ly, có tịnh tiến không, có dưới áp
// lực không, có phá pressing không, ở 1/3 sân nào, có keypass
// không). FM tổng hợp chỉ cho proxy — phần dưới áp lực = BLANK.
import { pickField } from "../engine/src/safe-key.ts";

export interface PassEvent { dist: number; progressive: boolean; underPressure: boolean; completed: boolean; breaksPress: boolean; third: "own" | "mid" | "final"; isKey: boolean; }

// Adapter sim event → PassEvent (contract file 51/58). Field key
// của sim và của contract khác nhau ở 2 chỗ: distance→dist,
// keypass→isKey; chuyền thành công của sim không có trường
// completed (ngầm true), chuyền hỏng thành completed=false.
// Event thiếu trường bắt buộc thì trả null = không convert được
// (không bịa dist, không đoán third) — caller đếm số dropped.
export function fromSimPassEvent(ev: Record<string, any>): PassEvent | null {
  const dist = pickField<number>(ev, ["dist", "distance"]);
  const third = pickField<string>(ev, ["third"]);
  const progressive = pickField<boolean>(ev, ["progressive"]);
  const underPressure = pickField<boolean>(ev, ["underPressure"]);
  const breaksPress = pickField<boolean>(ev, ["breaksPress"]);
  if (dist === undefined || third === undefined || progressive === undefined || underPressure === undefined || breaksPress === undefined) return null;
  if (third !== "own" && third !== "mid" && third !== "final") return null;
  return {
    dist,
    progressive,
    underPressure,
    completed: pickField<boolean>(ev, ["completed"]) ?? (ev.type === "pass"),
    breaksPress,
    third,
    isKey: pickField<boolean>(ev, ["isKey", "keypass"]) ?? false,
  };
}

export function fromSimPassEvents(evs: Record<string, any>[]): { events: PassEvent[]; dropped: number } {
  const events: PassEvent[] = [];
  let dropped = 0;
  for (const ev of evs) {
    if (ev.type !== "pass" && ev.type !== "pass_failed") continue;
    const p = fromSimPassEvent(ev);
    if (p) events.push(p);
    else dropped++;
  }
  return { events, dropped };
}
export interface CompositeResult {
  progUnderPressureRate: number | null;   // tịnh tiến thành công dưới pressing / tịnh tiến thử dưới pressing
  pressureDelta: number | null;           // completion tịnh tiến tự do − dưới pressing (dương = pressing làm hỏng chuyền)
  pressEscapeRate: number | null;         // lần phá pressing / lần bị pressing
  visionAttack: number | null;            // keypass + tịnh tiến vào 1/3 cuối, per 90 (cần minutes)
  visionDefence: number | null;           // line-break + tịnh tiến từ 1/3 sân nhà, per 90
  bandCompletion: { short: number | null; medium: number | null; long: number | null };
}
export function compositeFromEvents(events: PassEvent[], minutes: number): CompositeResult {
  const rate = (xs: PassEvent[]) => xs.length ? xs.filter((e) => e.completed).length / xs.length : null;
  const prog = events.filter((e) => e.progressive);
  const progPress = prog.filter((e) => e.underPressure);
  const progFree = prog.filter((e) => !e.underPressure);
  const pressed = events.filter((e) => e.underPressure);
  const per90 = (n: number) => minutes > 0 ? (n / minutes) * 90 : null;
  const band = (lo: number, hi: number) => rate(events.filter((e) => e.dist >= lo && e.dist < hi));
  const pu = rate(progPress), pf = rate(progFree);
  return {
    progUnderPressureRate: pu,
    pressureDelta: pu !== null && pf !== null ? pf - pu : null,
    pressEscapeRate: pressed.length ? pressed.filter((e) => e.breaksPress).length / pressed.length : null,
    visionAttack: per90(events.filter((e) => e.isKey || (e.progressive && e.third === "final")).length),
    visionDefence: per90(events.filter((e) => e.progressive && e.third === "own").length),
    bandCompletion: { short: band(0, 15), medium: band(15, 25), long: band(25, Infinity) },
  };
}
// Proxy từ FM tổng hợp: KHÔNG có dưới-áp-lực, không có cự ly,
// không có 1/3 sân — các ô đó trả BLANK, không suy ra từ proxy.
export function fmProxy(stats: { passes_attempted: number; passes_completed: number; progressive_passes: number; key_passes: number; possession_lost: number; minutes: number }) {
  const m = stats.minutes / 90;
  return {
    progPer90: stats.progressive_passes / m,
    keyPer90: stats.key_passes / m,
    progPlusKeyPer90: (stats.progressive_passes + stats.key_passes) / m,
    passAcc: stats.passes_completed / stats.passes_attempted,
    progShare: stats.progressive_passes / stats.passes_attempted,
    possLostPer90: stats.possession_lost / m,
    underPressure: null as number | null, // BLANK: FM không ghi chuyền dưới pressing
    bandCompletion: { short: null, medium: null, long: null }, // BLANK: FM không chia cự ly chuyền
    visionSplit: null as number | null, // BLANK: FM không chia tịnh tiến theo 1/3 sân
  };
}
