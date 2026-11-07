# CYCLE.md — cycle-carrier-100-2026-11-07

- **Cycle ID:** cycle-carrier-100-2026-11-07
- **Ngày:** 2026-11-07
- **Trạng thái:** ☐ Not done (danh sách draft v1; chưa qua LAP-10X, chưa qua QC độc lập, chưa được ba duyệt)
- **Lệnh gốc:** ba hỏi 2026-11-07 11:55 — "1 cầu thủ carrier di chuyển thì các cầu thủ tham gia phải di chuyển xung quanh như thế nào" — để đưa cho engine làm việc. Ba lệnh 11:59: "Từ ý lớn này băm ra 100 đầu mục cần bổ sung."
- **Phạm vi:** CHỈ chuyển động quanh carrier (support / decoy / third-man / width / depth / rest-defence / timing + phía phòng ngự quanh carrier đối phương, theo spec §4–§5). KHÔNG lan sang dứt điểm, thủ môn, set piece chi tiết, pose/animation.
- **Không sửa code:** chỉ viết danh sách. Engine/viewer không động vào.

## Nguồn doctrine (đã đọc, theo thứ tự ưu tiên)

| # | Nguồn | Vai trò trong danh sách |
|---|---|---|
| 1 | `modern-football/off-ball-movement-around-carrier-spec.md` (747 dòng, §0–§8 + Nguồn, 2026-11-07) | **Nguồn doctrine chính.** Mọi item đều trích section của spec trước tiên. Spec này là PROVISIONAL (single-source) — xem §8 của spec. |
| 2 | `tactical-store/schema.md` + `template.json` (13 nhóm A–M, 118 chiều) | Dimension tham chiếu cho từng item (F/G/J/D/I/H/K/L). |
| 3 | `modern-football/86-*.md` (file 86 pattern index) | Pattern code (A1–A6, B1–B5, C1–C7, D1–D5, LB-1–5, PR-1–4, GP-1–2, TR-1, W-1, LD-1, CA-1) + lỗ hổng 1–6. |
| 4 | `cycles/cycle-press-gsr-2026-11-07/DIAG-PRESS-GSR.md` | Số đo pressing thật (GSR) cho phía phòng ngự. |
| 5 | `analysis/movement-mu-bou.md` | 3 hướng độc lập, OP-1–OP-5, G1–G3, L2-1–L2-8 (trạng thái chuyển động còn thiếu). |
| 6 | `engine/src/offball.ts`, `engine/src/sim.ts`, `cycles/FC27-MECHANISMS-QUEUE.md` | Engine mapping: M1/M2/M3, gate, L6–L10. |

## Ma trận REQ → TASK → evidence

| REQ | TASK | Evidence |
|---|---|---|
| R1 — Đúng 100 đầu mục, đánh số C-001…C-100, đếm được | Viết `CARRIER-100.md`, mỗi item đủ 7 trường | `grep -c "^### C-"` = 100; script check số thứ tự 001–100 không thiếu/không trùng |
| R2 — Ma trận phân rã ghi rõ trục + phép nhân = 100 | Mục "Ma trận phân rã" đầu `CARRIER-100.md` | 41 + 14 + 14 + 31 = 100 (xem dưới) |
| R3 — Nguồn doctrine chính là spec chiến thuật (§0–§8) | Mỗi item ghi tham chiếu section spec trước tiên trong trường Nguồn | Toàn bộ 100 item có trích spec |
| R4 — Tuân §7 BLANK: không bịa mét / m/s / ngưỡng trigger / số người tối thiểu (trừ D5 = 3 CB) | Item nào cần số đó ghi BLANK + ghi rõ cần đo gì | Không có số mét/m/s/ngưỡng nào tự bịa trong file (kiểm bằng mắt + grep) |
| R5 — §3 T4/T5/T6 = 0 ca: hành vi nào yêu cầu engine sinh ra thì ghi GIẢ ĐỊNH | Không có item nào yêu cầu engine sinh T4/T5/T6 làm hành vi mặc định; chỉ V11 đếm + ghi nhãn | C-099 (V11) |
| R6 — §8: 5 câu hỏi chuyển ba KHÔNG tự quyết; ghi thành quyết định mở gắn vào item bị ảnh hưởng | Gắn Q1–Q5 vào trường Nguồn của các item liên quan + mục "Quyết định mở" cuối file | Q1: C-056, C-058, C-059, C-060, C-063, C-067, C-093; Q2: C-081, C-099; Q3: C-052, C-065; Q4: C-082–C-088; Q5: C-007, C-008, C-013, C-021, C-022, C-029, C-030, C-041, C-048, C-049, C-098 |
| R7 — §5 (target mỗi tick, 13 mode, 6 ràng buộc, ưu tiên 7 tầng) + §6 (V1–V12) làm khung cho trường thành công + engine mapping | Block D (C-070–C-100) = 31 item theo đúng cấu trúc §5–§6 | C-070–C-075 target, C-076–C-081 constraints, C-082–C-088 priority, C-089–C-100 validation |
| R8 — Không độn số, không filler; ô ma trận nào không có nội dung thật thì thiết kế lại | Ma trận dùng mode × phase theo đúng §5.2 "Khi nào dùng" của spec; set piece (§2.7) và duty layer không đưa vào ma trận (ghi rõ lý do ở cuối file) | Ma trận ở `CARRIER-100.md` |

## Ma trận phân rã (tóm tắt — chi tiết ở CARRIER-100.md)

- **Block A — Mode tấn công quanh carrier của mình (BU/PR/OA/AT):** SUPPORT 4×2=8, RUN_IN_BEHIND 3×2=6, THIRD_MAN 4×2=8, HOLD_WIDTH 4×2=8, PIN 1×2=2, LATE_RUN 1×2=2, RECYCLE 2×2=4, DECOY 3×1=3 → **41**
- **Block B — Rest defence + cover:** REST_DEFENCE 5×2=10 (BU/PR/OA/AT/DT), COVER 2×2=4 (DT/OD) → **14**
- **Block C — Mode phòng ngự quanh carrier đối phương (DT/OD):** JOCKEY 2×2=4, BACK_PRESSURE 2×2=4, CONTAIN 2×2=4, TRACK_BACK 1×2=2 → **14**
- **Block D — Dạng tính toán + nghiệm thu (spec §5–§6):** target inputs 6, constraints 6, priority layers 7, validation V1–V12 → **31**
- **Tổng: 41 + 14 + 14 + 31 = 100**

## Trạng thái / cổng

- ☐ Danh sách v1 viết xong (CARRIER-100.md).
- ☐ QC độc lập (chưa làm — cần subagent QC riêng kiểm: đếm đủ 100, mỗi item đủ 7 trường, không số bịa theo §7, không item nào yêu cầu T4/T5/T6 mặc định, Q1–Q5 gắn đúng item).
- ☐ Ba duyệt 5 câu hỏi §8 (Q1–Q5) — quyết định mở, không tự quyết trong draft này.
- ☐ Đối chiếu v2 với spec chiến thuật sau khi spec qua LAP-10X / QC (spec hiện PROVISIONAL).
