// GÁNH = GIẢI THOÁT (liberation), KHÔNG phải kiêm nhiệm.
// Kiêm nhiệm (versatility) = cầu thủ đó ĐÁ ĐƯỢC bao nhiêu vị
// trí (FM proficiency). Gánh = trong một tình huống, cầu thủ đó
// GIẢI THOÁT được cho bao nhiêu đồng đội khỏi nhiệm vụ mặc định
// của họ, để người được giải thoát đi lấp chỗ khác hoặc xử lý
// kiểu khác — tăng khả năng (+capability) hoặc giảm nguy cơ
// (−risk). Gánh đo bằng đồng đội được giải thoát, không đo bằng
// vị trí cầu thủ đó tự đá.
// Mô hình: L(X, tình huống) = danh sách FreedDuty. Capacity =
// tổng trọng số. HÀM liberationCapacity HIỆN TẠI LÀ TẦNG CẤU
// TRÚC: mỗi freedom có trọng số = 1, chưa tính giá trị xG/xGA.
// Bản có trọng số theo event (xG thêm vào cho capability, xGA
// ngăn được cho risk) CHƯA implement — quy tắc phân bổ giá trị
// giải thoát vẫn là gap mở, xem file 53.
export type Effect = "capability" | "risk";
export interface FreedDuty { teammate: string; freedDuty: string; newDuty: string; effect: Effect; }
export function liberationCapacity(duties: FreedDuty[]): { count: number; capability: number; risk: number } {
  return { count: duties.length, capability: duties.filter((d) => d.effect === "capability").length, risk: duties.filter((d) => d.effect === "risk").length };
}
// Marginal liberation: hai cầu thủ không thể cùng giải thoát một
// nhiệm vụ CỦA CÙNG MỘT ĐỒNG ĐỘI — key là teammate + duty.
// Hai đồng đội khác nhau được giải thoát khỏi cùng loại nhiệm vụ
// là hai freedom khác nhau, không trừ trùng.
export function marginalLiberation(players: { name: string; duties: FreedDuty[] }[]): { name: string; marginal: FreedDuty[] }[] {
  const claimed = new Set<string>();
  return players.map((p) => {
    const marginal = p.duties.filter((d) => { const k = d.teammate + "|" + d.freedDuty; if (claimed.has(k)) return false; claimed.add(k); return true; });
    return { name: p.name, marginal };
  });
}
// Ví dụ cấu trúc Rodri — ĐÂY LÀ SỐ ĐẾM TỪ LOGIC ĐỘI HÌNH (một
// pivot giữ một mình thì bao nhiêu nhiệm vụ mặc định đổi chủ),
// KHÔNG phải số đo từ dữ liệu trận đấu thật. Đo thật cần
// tracking/sim theo spec ở file 53.
export const RODRI_CANONICAL: Record<string, FreedDuty[]> = {
  buildup: [
    { teammate: "CB trái", freedDuty: "kéo bóng lên từ sân nhà", newDuty: "dạt biên làm option chuyền rộng", effect: "capability" },
    { teammate: "CB phải", freedDuty: "kéo bóng lên từ sân nhà", newDuty: "dạt biên làm option chuyền rộng", effect: "capability" },
    { teammate: "Hậu vệ trái", freedDuty: "lùi về nhận bóng ngắn", newDuty: "dâng cao làm width / overload", effect: "capability" },
    { teammate: "Hậu vệ phải", freedDuty: "lùi về nhận bóng ngắn", newDuty: "dâng cao làm width / overload", effect: "capability" },
    { teammate: "Tiền vệ số 8", freedDuty: "lùi về hỗ trợ thoát pressing", newDuty: "đứng cao giữa lines nhận bóng tấn công", effect: "capability" },
  ],
  defensiveTransition: [
    { teammate: "CB trái", freedDuty: "bước lên chặn phản công", newDuty: "giữ line, lùi về bọc lót", effect: "risk" },
    { teammate: "CB phải", freedDuty: "bước lên chặn phản công", newDuty: "giữ line, lùi về bọc lót", effect: "risk" },
    { teammate: "Thủ môn", freedDuty: "lao ra quét sau lưng hàng thủ", newDuty: "đứng line khung thành", effect: "risk" },
  ],
  establishedDefence: [
    { teammate: "Tiền vệ số 8", freedDuty: "lùi về bịt trung lộ", newDuty: "pressing cao / bẫy biên", effect: "capability" },
    { teammate: "Tiền đạo cánh", freedDuty: "lùi về hỗ trợ phòng ngự biên", newDuty: "đứng cao chờ phản công", effect: "capability" },
  ],
};
