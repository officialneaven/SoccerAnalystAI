
## 5. Năm câu hỏi §8 — nguyên văn từ spec (KHÔNG tự trả lời, chờ ba quyết)

Trích nguyên văn spec §8 (dòng 715–731), gắn tới đúng item T/C liên quan. Các tag Q trong C-list đã kiểm chứng lại từ file (xem §0).

### Q1 — Có mở clip liên tục để tìm nguyên nhân trigger pressing (T1–T6) không?

> **Nguyên văn:** "1. Có mở clip liên tục để tìm nguyên nhân trigger pressing (T1–T6) không? (P2-4 §10 Q1 — 1fps/360p đủ đếm hành vi, không đủ thấy tín hiệu khởi phát.)"

- **C-item mang tag Q1 (8 item):** C-056, C-058, C-059, C-060, C-063, C-067, C-093, C-081 (C-081 mang tag "Q1/Q2 MỞ" — xem lệch tag/footer ở §0).
- **T-item liên quan:** T-61 (trigger GP-1 — BLANK), T-64 (tín hiệu kích hoạt — BLANK), T-66 (quyết định press hay lùi — BLANK), T-71 (trigger — BLANK), T-88 (trigger tắc — BLANK), T-89 (trigger — BLANK), T-90 (trigger — BLANK). Tất cả các trigger pressing trong T-list đều đang BLANK.
- **Bối cảnh:** 1fps/360p đủ đếm hành vi, không đủ thấy tín hiệu khởi phát — cần clip liên tục mới thấy được trigger.

### Q2 — T5 / T6 có đưa vào engine dưới dạng hành vi giả định không, hay chờ ca dương từ trận khác?

> **Nguyên văn:** "2. T5 / T6 có đưa vào engine dưới dạng hành vi giả định không, hay chờ ca dương từ trận khác? (P2-4 §10 Q2.)"

- **C-item mang tag Q2:** C-081, C-099.
- **T-item liên quan:** T-68 (T5 = 0, ASSUMED — "T5 được ASSUME có 0 ca; chưa thấy trong dossier"), T-61, T-71, T-90 (đều trích V11 làm success criteria).
- **Luật honesty áp dụng:** nếu đưa T5/T6 vào engine thì ghi nhãn **GIẢ ĐỊNH** — chưa có ca dương nào trong dossier.

### Q3 — Ngưỡng 5 m của file 34 có giữ không, hay đổi sang ngưỡng định tính (số frame + số người + hướng)?

> **Nguyên văn:** "3. Ngưỡng 5 m của file 34 có giữ không, hay đổi sang ngưỡng định tính (số frame + số người + hướng)? (P2-4 §10 Q3.)"

- **C-item mang tag Q3:** C-052, C-065.
- **T-item liên quan:** T-68 (ngưỡng 5 m của file 34 — "không đo được ở 360p/1fps"), T-65 (số người + cự ly counter-press — BLANK).
- **Bối cảnh:** ngưỡng 5 m không đo được ở 360p/1fps — cần quyết giữ ngưỡng số hay chuyển sang định tính.

### Q4 — Thứ tự ưu tiên §5.4 có chốt như đề xuất không, hay cần đo từ trận thật trước?

> **Nguyên văn:** "4. Thứ tự ưu tiên §5.4 có chốt như đề xuất không, hay cần đo từ trận thật trước?"

- **C-item mang tag Q4:** C-082, C-083, C-084, C-085, C-086, C-087, C-088 (7 tầng — xem §4d nhóm 4).
- **T-item liên quan:** không có T-item nào cho thứ tự ưu tiên. Chỉ có mảnh ưu tiên rải rác: T-05 ("RD ưu tiên hơn width"), T-22 ("RD ưu tiên hơn width"), T-26 ("cover ưu tiên hơn late run"), T-53 ("cover ưu tiên hơn late run").

### Q5 — Cửa sổ transition dùng 5 giây (file 61) hay 10 giây (lỗ hổng 5) khi đo V10?

> **Nguyên văn:** "5. Cửa sổ transition dùng 5 giây (file 61) hay 10 giây (lỗ hổng 5) khi đo V10?"

- **C-item mang tag Q5 (11 item):** C-007, C-008, C-013, C-021, C-022, C-029, C-030, C-041, C-048, C-049, C-098.
- **T-item liên quan:** T-58 (cửa sổ transition — BLANK), T-72 (cửa sổ đo counter-press — BLANK), và toàn bộ T-item transition dùng cửa sổ này làm điều kiện (T-51–T-57, T-61–T-66).
- **Bối cảnh:** file 61 quy định cửa sổ transition 150 tick = 5 giây (PROVISIONAL); lỗ hổng 5 đề xuất 10 giây. Hai giá trị cho hai tập transition khác nhau — cần ba chốt một giá trị để đo V10.

## 6. Tham chiếu chéo V1–V12 (T trích dẫn V làm success criteria; C đo V làm validation)

| Tiêu chí | C-item đo | Số T-item trích dẫn | T-item |
|---|---|---|---|
| V1 | C-089 | 22 | (xem file T-list — đếm bằng script) |
| V2 | C-090 | 13 | (xem file T-list) |
| V3 | C-091 | 11 | T-10, T-27 và 9 item khác |
| V4 | C-092 | 11 | (xem file T-list) |
| V5 | C-093 | 5 | (xem file T-list) |
| V6 | C-094 | 6 | (xem file T-list) |
| V7 | C-095 | 2 | T-19, T-20 |
| V8 | C-096 | 5 | T-35 và 4 item khác |
| V9 | C-097 | 4 | T-11, T-12, T-28 và 1 item khác |
| V10 | C-098 | 8 | T-58, T-72 và 6 item khác |
| V11 | C-099 | 5 | T-61, T-68, T-71, T-72, T-90 |
| V12 | C-100 | 16 | (xem file T-list) |

Lưu ý: V7 chỉ 2 item và V9 chỉ 4 item — hai tiêu chí mỏng nhất trong T-list. Danh sách T-item đầy đủ theo từng V có trong file T-list gốc (mỗi item ghi rõ Success criteria); bảng này chỉ tóm tắt số đếm đã kiểm chứng bằng script.

## 7. Những gì file này KHÔNG làm (để khỏi đọc nhầm)

- **Không nâng PROVISIONAL/BLANK thành chốt.** Mọi item giữ nguyên trạng thái gốc: T-list 87 PROVISIONAL + 13 BLANK; C-list 72 PROVISIONAL + 61 BLANK-parameter.
- **Không gán mode §5.2 cho 11 pattern §2 chưa có mode** (B2, C5, F2, D2, D3, D4, PR-2, PR-3, LD-1, C7, GP-2 — CARRIER-100.md dòng 1044). Cũng không gán mode JOCKEY cho T-89 (approach thăm dò rồi lùi — mâu thuẫn với JOCKEY).
- **Không trả lời 5 câu hỏi §8** — §5 trên chỉ trích nguyên văn + gắn item liên quan.
- **Không quyết 3 mâu thuẫn E-1/E-2/E-3** — ghi rõ câu nào vs câu nào, ba quyết.
- **Không sửa T-list, C-list, spec hay file QC.** Lệch tag Q1/footer của C-081 chỉ được ghi nhận ở §0, chưa sửa trong file gốc.
- **Không đánh số mới.** Merged item dùng ID gốc T-xx / C-xxx. Hai T-item có thể cùng map tới một C-item (T-67 + T-82 → C-069) và ngược lại — đó là dữ liệu thật, không phải lỗi đếm.
- **Không tuyên bố Done / green_bug_free.** File này là đối chiếu + gộp để ba duyệt, chưa qua LAP-10X, chưa qua QC độc lập.

---

*File gộp: `cycles/cycle-carrier-100-2026-11-07/CARRIER-MERGED.md` — tạo 2026-11-07 từ T-list (100 item) + C-list v1.1 (100 item) + spec §0–§8. Bảng mapping §3 sinh bằng script từ `work/mapping.json` (100 hàng, đếm đã kiểm chứng).*
