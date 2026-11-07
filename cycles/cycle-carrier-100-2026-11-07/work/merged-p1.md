# CARRIER-MERGED — Gộp T-list (tactics) và C-list (engine) về off-ball movement quanh carrier

**Trạng thái: ☐ Not done — PROVISIONAL, chưa LAP-10X, chưa QC độc lập, chưa ba duyệt.**

| Mục | Nội dung |
|---|---|
| Ngày gộp | 2026-11-07 |
| Nguồn T | `modern-football/offball-100/` — INDEX.md + 7 file phase + `blank-numbers.md` + `thin-evidence.md` (giao 2026-11-07 ~12:13) |
| Nguồn C | `cycles/cycle-carrier-100-2026-11-07/CARRIER-100.md` v1.1 (1.044 dòng, md5 `df78636b…`, re-QC vòng 2 PASS 9/9 ngày 2026-11-07) |
| Spec gốc | `modern-football/off-ball-movement-around-carrier-spec.md` (§0–§8, 747 dòng) |
| QC C-list | `cycles/cycle-carrier-100-2026-11-07/qc-carrier-100-2.md` (PASS) |
| Mục đích | MỘT merged list duy nhất để ba duyệt — giữ nguyên ID gốc T-xx / C-xxx, KHÔNG đánh số mới |
| Phạm vi | Chỉ đối chiếu + gộp. Không sửa T-list, C-list, spec hay file QC. Không trả lời 5 câu hỏi §8. Không tuyên bố Done / green_bug_free. |

## 0. Số đếm đã kiểm chứng bằng script (không đếm tay)

| Nguồn | Số đếm | Chi tiết |
|---|---|---|
| T-list | **100 T-id duy nhất** (T-01..T-100) | 87 PROVISIONAL + 13 BLANK. BLANK: T-15, T-30, T-50, T-57, T-58, T-59, T-65, T-66, T-70, T-72, T-96, T-99, T-100 |
| C-list | **100 C-id duy nhất** (C-001..C-100) | Block A 41 (C-001–C-041) + Block B 14 (C-042–C-055) + Block C 14 (C-056–C-069) + Block D 31 (C-070–C-100); 72 PROVISIONAL, 61 BLANK-parameter |
| V-citations trong T-list | V1: 22 · V2: 13 · V3: 11 · V4: 11 · V5: 5 · V6: 6 · V7: 2 (T-19, T-20) · V8: 5 · V9: 4 · V10: 8 · V11: 5 · V12: 16 | V7 chỉ 2 item, V9 chỉ 4 item — mỏng nhất |
| Q-tags trong C-list (đã kiểm chứng lại từ file, không tin mù) | Q1: 8 item (C-056, C-058, C-059, C-060, C-063, C-067, C-093 **+ C-081**) · Q2: C-081, C-099 · Q3: C-052, C-065 · Q4: C-082–C-088 (7) · Q5: 11 item (C-007, C-008, C-013, C-021, C-022, C-029, C-030, C-041, C-048, C-049, C-098) | ⚠️ **Lệch nhỏ đã phát hiện:** C-081 mang tag "Q1/Q2 MỞ" ở trường Conditions (dòng 829) nhưng bảng footer của CARRIER-100.md liệt kê Q1 chỉ 7 item (thiếu C-081) và Q2 chỉ C-081, C-099. Đây là lỗi ghi tag/footer, không phải mâu thuẫn nội dung — ghi lại để ba/QC sửa footer, không tự sửa C-list. |

## 1. Kết quả đối chiếu — tổng quan

| Lớp | T-item | C-item distinct | Ý nghĩa |
|---|---|---|---|
| (a) KHỚP | **24** | **23** (C-069 khớp với cả T-67 và T-82 — 2:1) | T và C nói cùng một việc, không mâu thuẫn |
| (b) CHỒNG LẤP MỘT PHẦN | **47** | **43** | Có phần trùng + phần chỉ một bên có (ghi rõ trong bảng §2 và mục §4) |
| (c) CHỈ CÓ Ở T | **29** | — | Tactics có, engine chưa có item tương ứng |
| (d) CHỈ CÓ Ở C | — | **34** | Engine có, tactics không có item tương ứng |
| (e) MÂU THUẪN | **3** (E-1, E-2, E-3) | — | Ghi rõ câu nào vs câu nào, KHÔNG tự chọn phe — ba quyết |
| **Tổng** | **100** | **100** | 24 + 47 + 29 = 100 (T) · 23 + 43 + 34 = 100 (C) |

## 2. Vì sao hai list lệch nhau có hệ thống (không phải lỗi ngẫu nhiên)

Hai list cắt cùng một nội dung theo hai trục khác nhau:

- **T-list cắt theo PHASE + SITUATION** (build-up / progression / final third / transition / defensive transition / organised defence / set pieces) — mỗi item là một hành vi của một cầu thủ trong một tình huống.
- **C-list cắt theo MODE (§5.2, 13 modes) × PHASE** — mỗi item là một mode hoặc một ràng buộc/tham số của engine, và một mode có thể bao nhiều tình huống.

Hệ quả — 3 mẫu lệch lặp lại:

1. **C gộp nhiều T-item thành 1 mode/item:** C-009 gộp T-19 + T-20 (eye contact + chạy chéo); C-011 gộp T-31 + T-33 (2 zone) + một phần T-32; C-013 gộp T-52 + T-53; C-028 gộp T-43 + T-44; C-032 gộp T-37 + T-38; C-040 gộp T-45 + T-46.
2. **T gộp nhiều C-item thành 1 hành vi:** T-71 gộp C-052 + C-064 (+ C-053, C-065); T-87 gộp C-057 + C-058 + C-059; T-88 gộp C-060 + C-061 + C-062 + C-063; T-90 gộp C-066 + C-067.
3. **C có 2 tầng mà T không có:** (i) ràng buộc cắt ngang C-076–C-081 (§5.3) mà T chỉ trích dẫn rải rác; (ii) Block D tính toán C-070–C-100 (per-tick target, ưu tiên §5.4, validation V1–V12) mà T không có item tương ứng — T chỉ trích dẫn V1–V12 làm success criteria.

## 3. Bảng mapping đầy đủ T↔C (100 hàng)

Cơ sở map: cùng phase + cùng mode/role/task. Lớp: **KHỚP** = cùng một việc, không mâu thuẫn · **CHỒNG LẤP** = có phần trùng + phần chỉ một bên có (ghi rõ) · **CHỈ CÓ Ở T** = không có C-item tương ứng.

