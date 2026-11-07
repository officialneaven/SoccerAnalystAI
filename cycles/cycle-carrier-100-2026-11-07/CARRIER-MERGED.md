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

| T-item | Lớp | C-item tương ứng | Ghi chú đối chiếu |
|---|---|---|---|
| T-01 | CHỒNG LẤP | C-002 | Tam giác quanh GK trùng C-002; hành vi GK hút pressing (carrier) không có C-item. |
| T-02 | CHỈ CÓ Ở T | — | Quyết định phát ngắn/dài của GK — không có C-item (GK distribution thuộc d3-gk, đang hoãn). |
| T-03 | KHỚP | C-001 | Số 6 lùi thành CB4 khi pressing 3 người — trùng hoàn toàn. |
| T-04 | CHỒNG LẤP | C-001 | CB dạt biên là nửa còn lại của A2; C-001 chỉ có nửa số 6 lùi. |
| T-05 | CHỒNG LẤP | C-023 | FB dâng cao giữ width build-up (phía bóng) vs C-023 giữ width biên yếu — cùng mode HOLD_WIDTH, khác phía. |
| T-06 | CHỒNG LẤP | C-026 | Bó vào trong (C6) ở build-up; C-026 là cùng cơ chế ở progression. T-06 tự ghi "áp tương tự". |
| T-07 | CHỈ CÓ Ở T | — | Luân chuyển bóng giữa 3 CB — không có C-item. Gần nhất C-002 (tam giác) nhưng khác vai trò/phase. |
| T-08 | CHỒNG LẤP | C-045 | CB bước lên chỉ có ở T; C-045 là nửa luân chuyển giữ RD khi CB bước lên. |
| T-09 | CHỒNG LẤP | C-002 | Tiền vệ lùi sâu là 1 đỉnh của tam giác C-002. |
| T-10 | KHỚP | C-002 | Tam giác chuyền chống pressing cao — trùng hoàn toàn (V3). |
| T-11 | KHỚP | C-015, C-016, C-080 | Third man vượt tuyến qua trung gian ở build-up — trùng hoàn toàn (V9). |
| T-12 | CHỒNG LẤP | C-015, C-016, C-080 | Vai trò trung gian 1 chạm chỉ có ở T; C-015 đo kết quả cặp (V9), C-080 là luật không chắn lane. |
| T-13 | KHỚP | C-023 | Giữ width biên yếu chờ đảo cánh ở build-up (A6) — trùng hoàn toàn. |
| T-14 | CHỒNG LẤP | C-018 | Người đảo cánh (switcher) chỉ có ở T; C-018 là người nhận ở biên yếu. |
| T-15 | KHỚP | C-042, C-043, C-078 | Rest defence 3-2-5 build-up — trùng hoàn toàn, cả hai đều BLANK số người. |
| T-16 | CHỈ CÓ Ở T | — | Lệch hàng tiền vệ F2 — pattern §2 không có mode §5.2 (nằm trong danh sách 11 pattern dòng 1044 CARRIER-100). |
| T-17 | CHỒNG LẤP | C-003 | Chạm đầu tiên hướng vào trong là hành vi carrier, chỉ có ở T; C-003 là nửa support giữa sân. |
| T-18 | KHỚP | C-003, C-074, C-077 | Support giữa sân vào lane trong khi carrier bị áp sát ở biên (C1) — trùng hoàn toàn. |
| T-19 | CHỒNG LẤP | C-009, C-010, C-076 | Nửa "khi nào chạy" (sau eye contact); C-009 gộp cả chạy chéo (T-20), C-010 là điều kiện lane mở. Xem E-1. |
| T-20 | CHỒNG LẤP | C-009, C-076 | Nửa "chạy hướng nào" (chéo tránh việt vị); C-009 gộp cả eye contact (T-19). |
| T-21 | KHỚP | C-026 | Hậu vệ biên bó vào hành lang trong (C6) ở progression — trùng hoàn toàn. |
| T-22 | CHỒNG LẤP | C-025 | FB dâng giữ width khi bóng ra biên phía mình; C-025 là winger giữ width ở progression — cùng mode, khác cầu thủ. |
| T-23 | CHỒNG LẤP | C-031 | Pin số 6 đối phương (B2) ở progression; mode PIN chỉ có ở C cho final-third (B3/B4) — cùng mode, khác phase/pattern. |
| T-24 | CHỈ CÓ Ở T | — | Tranh bóng hai sau bóng dài (B2) — pattern §2 không có mode §5.2 (B2 trong danh sách 11 pattern). |
| T-25 | CHỒNG LẤP | C-033 | Tiền đạo lùi giữ bóng là nửa đầu của B5; C-033 là nửa late runner. |
| T-26 | KHỚP | C-033, C-034, C-077 | Late runner vào khoảng trống sau tiền đạo lùi (B5) — trùng hoàn toàn. Xem E-2 (C-034 timing). |
| T-27 | CHỒNG LẤP | C-002, C-070, C-080 | Tam giác chuyền ở progression; C-002 là cùng khái niệm V3 ở build-up — T mở rộng sang progression. |
| T-28 | CHỒNG LẤP | C-015 | Third man A5 áp sang progression; C-015 là bản build-up — T tự ghi là suy luận theo §1.2. |
| T-29 | KHỚP | C-025 | Giữ width biên xa ở progression để giãn đối phương — trùng hoàn toàn. |
| T-30 | KHỚP | C-044, C-078 | Rest defence 3-2-5 ở progression — trùng hoàn toàn, cả hai đều BLANK số người. |
| T-31 | CHỒNG LẤP | C-011, C-076, C-077 | Chiếm cột gần là 1 trong 3 zone của C-011 (4–5 người vào box). |
| T-32 | CHỒNG LẤP | C-006, C-020, C-079 | Chờ trả ngược ở rìa box; C chia zone này theo role (C-006 support gần, C-020 third man). |
| T-33 | CHỒNG LẤP | C-011, C-012, C-076 | Chiếm cột xa là 1 zone của C-011; ưu tiên cột xa + điểm mù là C-012. |
| T-34 | CHỒNG LẤP | C-011, C-037 | Người căng ngang là hành vi carrier, chỉ có ở T; C-011 là nửa các runner vào box. |
| T-35 | KHỚP | C-031 | Tiền đạo ghim CB2 (B3, pin) — trùng hoàn toàn (V8). |
| T-36 | CHỒNG LẤP | C-031, C-076 | Runner vào khoảng trống sau CB2 chỉ có ở T; C-031 chỉ có nửa pin. |
| T-37 | KHỚP | C-032 | False 9 lùi kéo CB ra (B4) — trùng phần task chính của C-032. |
| T-38 | CHỒNG LẤP | C-032 | Winger chạy vào khoảng trống do false 9 mở; C-032 gộp cả drop (T-37) lẫn run này. |
| T-39 | CHỒNG LẤP | C-005 | Quyết định 1v1 theo 3 đầu vào là hành vi carrier, chỉ có ở T; C-005 là nửa option lay-off. |
| T-40 | KHỚP | C-012 | Đứng điểm mù hậu vệ, ưu tiên cột xa (C4) — trùng hoàn toàn. |
| T-41 | CHỒNG LẤP | C-006, C-020, C-079 | Dự phòng khu vực 11 m; C-020 là third man ở 11 m khi trả ngược, C-006 là support ở zone trả ngược. |
| T-42 | CHỈ CÓ Ở T | — | DM đổi role thành người tạt cuối cùng (C5) — pattern §2 không có mode §5.2 (C5 trong danh sách 11 pattern). |
| T-43 | CHỒNG LẤP | C-028 | LB bám biên là nửa của C-028 (LB-1); C-028 gộp cả hai số 10 bó trong (T-44). |
| T-44 | CHỒNG LẤP | C-028, C-077 | Hai số 10 bó trong là nửa còn lại của C-028 (LB-1). |
| T-45 | KHỚP | C-039, C-040 | Chồng biên làm mồi nhử mở khe trong (LB-2) — trùng phần task chính của C-040. |
| T-46 | CHỒNG LẤP | C-040 | Số 10 nhận bóng ở khe trong; C-040 gộp cả decoy (T-45) lẫn receiver này. |
| T-47 | CHỒNG LẤP | C-017 | Chuyền tịnh tiến vào số 10/số 9 là hành vi chuyền (carrier), chỉ có ở T; C-017 là nửa lấp lane sau chuyền. |
| T-48 | KHỚP | C-017, C-077 | Xoay vị trí lấp lane bị bỏ trống sau chuyền tịnh tiến (LB-3) — trùng hoàn toàn. |
| T-49 | KHỚP | C-024 | Phá vỡ quy tắc vị trí, giữ compact thay vì width tối đa (F1) — trùng hoàn toàn, cả hai ghi là nguyên tắc. |
| T-50 | CHỈ CÓ Ở T | — | LB-4 — BLANK hoàn toàn, không có cơ chế; C-list ghi rõ KHÔNG có item riêng cho LB-4. |
| T-51 | CHỒNG LẤP | C-007 | Carrier đoạt bóng tấn công trực diện là hành vi carrier, chỉ có ở T; C-007 là nửa option chuyền tiến. |
| T-52 | CHỒNG LẤP | C-013, C-014, C-076 | Runner in behind trong transition; C-013 gộp cả late MF (T-53), C-014 là hình học song song + cong vào. |
| T-53 | CHỒNG LẤP | C-013 | Tiền vệ băng lên muộn là nửa còn lại của C-013 (TR-1 "tiền vệ băng lên tạo khác biệt"). |
| T-54 | CHỒNG LẤP | C-007, C-080 | Support gần tạo tam giác quanh carrier mới; C-007 là option chuyền tiến đầu tiên (không phải tam giác). |
| T-55 | KHỚP | C-029 | Giữ width biên xa trong phản công làm outlet — trùng hoàn toàn. |
| T-56 | CHỈ CÓ Ở T | — | Săn bóng hai sau bóng dài của CB đối phương (GP-2) — pattern §2 không có mode §5.2 (GP-2 trong danh sách 11 pattern). |
| T-57 | CHỒNG LẤP | C-048, C-049, C-078 | Rest defence trong transition (BLANK); C-048 giữ RD, C-049 tuyến RD không dâng. |
| T-58 | CHỒNG LẤP | C-098 | Cửa sổ transition 5 s hay 10 s (BLANK) — chính là câu hỏi mà phép đo V10 (C-098) cần đáp án. Q5 MỞ. |
| T-59 | CHỈ CÓ Ở T | — | Ai chạy đầu tiên + hướng nào sau đoạt bóng, theo khu vực (BLANK, measurement item) — không có C-item. |
| T-60 | CHỈ CÓ Ở T | — | Phản công từ khối chặt chẽ sau khi mời đối thủ dâng lên (CA-1, mức mô tả) — pattern §2 không có mode §5.2. |
| T-61 | CHỒNG LẤP | C-081 | Đọc trigger GP-1 chỉ có ở T; C-081 là luật "không press-out khi chưa có trigger". |
| T-62 | CHỒNG LẤP | C-056, C-060 | Tiền đạo theo DM đối phương (presser đầu tiên); C tách theo mode (C-056 jockey / C-060 back-pressure). |
| T-63 | CHỒNG LẤP | C-056, C-060 | Cánh theo FB đối phương; C không có presser biên riêng — mode trong C là position-generic. |
| T-64 | CHỈ CÓ Ở T | — | Tiền vệ trung tâm bị kích hoạt ập vào (GP-1) — không có C-item; T tự ghi "chưa có mode riêng cho ập vào theo kích hoạt". |
| T-65 | CHỈ CÓ Ở T | — | Số người + cự ly counter-press (BLANK, measurement item) — không có C-item. |
| T-66 | CHỒNG LẤP | C-069, C-081 | Quyết định press hay lùi (BLANK); C-081 là luật phía press, C-069 là trigger phía lùi (PR-4). |
| T-67 | KHỚP | C-069 | Lùi về kèm khu vực 4-4-2 khi bị vượt tuyến pressing (PR-4) — trùng hoàn toàn. |
| T-68 | KHỚP | C-052, C-081 | Kẹp 2 người ở biên: người thứ hai cắt hướng thoát (OP-3) — trùng hoàn toàn. |
| T-69 | KHỚP | C-068 | Tracking back chạy chậm về giữ shape (L2-5) — trùng hoàn toàn. |
| T-70 | KHỚP | C-050, C-051, C-078 | Rest defence 2-3-5 sau mất bóng (2 CB + 3 TV) — trùng phần task chính của C-050 (C-051 là nửa ghi số). |
| T-71 | CHỒNG LẤP | C-052, C-053, C-064, C-065, C-081 | Gộp cover + containment trong 1 item; C tách thành C-052 (cover), C-064 (contain), C-065 (đo spell). |
| T-72 | CHỒNG LẤP | C-098 | Cửa sổ đo counter-press 5 s hay 10 s (BLANK) — cùng câu hỏi Q5 như T-58, phía defensive transition. |
| T-73 | CHỒNG LẤP | C-058, C-066 | Khối giữa 4-4-1-1 kèm người giữ shape; C chỉ có các phần (C-058 jockey, C-066 contain). |
| T-74 | CHỒNG LẤP | C-052, C-054 | Người thứ hai cắt hướng thoát + bọc lót (D1); C-054 là nửa cover ở OD, C-052 là nửa cắt hướng thoát ở DT. |
| T-75 | CHỈ CÓ Ở T | — | Bẫy biên ép carrier ra biên (D2) — pattern §2 không có mode §5.2 (D2 trong danh sách 11 pattern). |
| T-76 | CHỒNG LẤP | C-066, C-069 | Giữ cố định 4-4-2 (D3, đề xuất video); C chỉ có các phần (C-066 contain, C-069 về 4-4-2). |
| T-77 | CHỈ CÓ Ở T | — | Pressing kèm người ở pha phát bóng lên — không có mode §5.2 riêng (T tự ghi gần CONTAIN nhất nhưng không gán). |
| T-78 | KHỚP | C-046 | Rest defence 3 CB khi tấn công vòng cấm (D5) — trùng hoàn toàn, số 3 CB duy nhất có trong dossier. |
| T-79 | CHỈ CÓ Ở T | — | Trigger pressing theo biên: FB phía bóng nhảy lên (PR-1) — pattern §2 không có mode §5.2 (PR-1 trong danh sách 11 pattern). |
| T-80 | CHỈ CÓ Ở T | — | Pressing cao kèm người từ phát bóng lên (PR-2) — pattern §2 không có mode §5.2 (PR-2 trong danh sách 11 pattern). |
| T-81 | CHỈ CÓ Ở T | — | Tiền đạo chạy cong ép bóng ra biên/phất dài (PR-3) — pattern §2 không có mode §5.2 (PR-3 trong danh sách 11 pattern). |
| T-82 | KHỚP | C-069 | Lùi về kèm khu vực 4-4-2 khi bị vượt tuyến pressing (PR-4) — trùng hoàn toàn. Chú ý: T-67 và T-82 cùng map tới C-069 (2:1). |
| T-83 | CHỈ CÓ Ở T | — | Low block nhân đôi/nhân ba ở half-space (LD-1) — pattern §2 không có mode §5.2 (LD-1 trong danh sách 11 pattern). |
| T-84 | CHỈ CÓ Ở T | — | Low block: tiền đạo dịch chậm kèm bóng pivot đối phương (LD-1) — pattern §2 không có mode §5.2. |
| T-85 | KHỚP | C-047, C-078 | TRÁNH rest defence mỏng — 1 pivot + khoảng trống trả ngược (W-1, cảnh báo) — trùng hoàn toàn. |
| T-86 | CHỈ CÓ Ở T | — | CB đổi role thành LB tình huống khi đối thủ đổi hướng (C7) — pattern §2 không có mode §5.2 (C7 trong danh sách 11 pattern). |
| T-87 | CHỒNG LẤP | C-057, C-058, C-059 | Jockey ở organised defence; C tách thành 3 item (C-057 giảm tốc, C-058 jockey trong khối, C-059 chờ lộ bóng). |
| T-88 | CHỒNG LẤP | C-060, C-061, C-062, C-063 | Back-pressure pursuit (T2); C tách thành 4 item (C-060 DT, C-062 OD, C-061 hồi phục, C-063 trigger tắc BLANK). |
| T-89 | CHỈ CÓ Ở T | — | Approach thăm dò rồi lùi về goal-side (T1) — KHÔNG có mode §5.2; T ghi rõ approach KHÔNG phải jockey (bước thăm dò rồi RETREAT). Map sang JOCKEY sẽ mâu thuẫn T-89 — xem mục cảnh báo. |
| T-90 | CHỒNG LẤP | C-066, C-067 | Giữ shape goal-side, khép từ goal-side (T3/CONTAIN); C-066 là contain deep block, C-067 là luật presence ≠ press. |
| T-91 | CHỈ CÓ Ở T | — | Cặp chạy qua cùng một khoảng trống ở đá phạt (E1) — set pieces nằm ngoài phạm vi C-list (CARRIER-100 "Ngoài phạm vi"). |
| T-92 | CHỈ CÓ Ở T | — | Người đưa bóng ở bài đá phạt/phạt góc (E2) — quyết định chọn bài trước trận + hành vi carrier; ngoài phạm vi C-list. |
| T-93 | CHỈ CÓ Ở T | C-079 | Người đánh đầu/dứt điểm ở bài đá phạt/phạt góc (E2) — ngoài phạm vi C-list. |
| T-94 | CHỈ CÓ Ở T | — | Trinh sát bóng chết theo từng trận (E3) — công việc trước trận, không phải chuyển động trong trận; ngoài phạm vi C-list. |
| T-95 | CHỒNG LẤP | C-046, C-078 | Rest defence ở bóng chết tấn công; C-046 là D5 open-play — T-95 ghi rõ CHƯA xác nhận D5 (3 CB) có áp cho bóng chết không (BLANK). |
| T-96 | CHỈ CÓ Ở T | — | Phòng ngự phạt góc (BLANK) — ngoài phạm vi C-list; lỗ hổng 4 vẫn mở. |
| T-97 | CHỈ CÓ Ở T | — | Hàng rào phòng ngự đá phạt trực tiếp (mức mô tả hành vi) — ngoài phạm vi C-list. |
| T-98 | CHỈ CÓ Ở T | — | Thủ môn ở bóng chết (GK shuffle + dive) — ngoài phạm vi C-list; GK dive đã hoãn theo quyết định B7. |
| T-99 | CHỈ CÓ Ở T | — | Ném biên tấn công (BLANK) — ngoài phạm vi C-list. |
| T-100 | CHỈ CÓ Ở T | — | Phạt đền (BLANK) — ngoài phạm vi C-list. |

## 4. Danh sách merged item theo lớp

ID gốc được giữ nguyên. Một merged item = một nhóm T-item + C-item nói cùng một việc. Merged item KHÔNG có ID mới.

### 4a. KHỚP — 24 T-item / 23 C-item (C-069 khớp 2:1 với T-67 và T-82)

| # | T-item | C-item | Nội dung chung (ngắn gọn) |
|---|---|---|---|
| 1 | T-03 | C-001 | Số 6 lùi thành CB4 khi pressing 3 người |
| 2 | T-10 | C-002 | Tam giác chuyền chống pressing cao (V3) |
| 3 | T-11 | C-015 | Third man vượt tuyến qua trung gian ở build-up (V9) |
| 4 | T-13 | C-023 | Giữ width biên yếu chờ đảo cánh ở build-up (A6) |
| 5 | T-15 | C-042 | Rest defence 3-2-5 build-up — cả hai đều BLANK số người |
| 6 | T-18 | C-003 | Support giữa sân vào lane trong khi carrier bị áp sát ở biên (C1) |
| 7 | T-21 | C-026 | Hậu vệ biên bó vào hành lang trong (C6) ở progression |
| 8 | T-26 | C-033 | Late runner vào khoảng trống sau tiền đạo lùi (B5) |
| 9 | T-29 | C-025 | Giữ width biên xa ở progression để giãn đối phương |
| 10 | T-30 | C-044 | Rest defence 3-2-5 ở progression — cả hai đều BLANK số người |
| 11 | T-35 | C-031 | Tiền đạo ghim CB2 (B3, pin) (V8) |
| 12 | T-37 | C-032 | False 9 lùi kéo CB ra (B4) — phần task chính của C-032 |
| 13 | T-40 | C-012 | Đứng điểm mù hậu vệ, ưu tiên cột xa (C4) |
| 14 | T-45 | C-040 | Chồng biên làm mồi nhử mở khe trong (LB-2) — phần task chính của C-040 |
| 15 | T-48 | C-017 | Xoay vị trí lấp lane bị bỏ trống sau chuyền tịnh tiến (LB-3) |
| 16 | T-49 | C-024 | Phá vỡ quy tắc vị trí, giữ compact thay vì width tối đa (F1) |
| 17 | T-55 | C-029 | Giữ width biên xa trong phản công làm outlet |
| 18 | T-67 | C-069 | Lùi về kèm khu vực 4-4-2 khi bị vượt tuyến pressing (PR-4) |
| 19 | T-68 | C-052 | Kẹp 2 người ở biên: người thứ hai cắt hướng thoát (OP-3) |
| 20 | T-69 | C-068 | Tracking back chạy chậm về giữ shape (L2-5) |
| 21 | T-70 | C-050 | Rest defence 2-3-5 sau mất bóng — phần task chính của C-050 |
| 22 | T-78 | C-046 | Rest defence 3 CB khi tấn công vòng cấm (D5) |
| 23 | T-82 | C-069 | Lùi về kèm khu vực 4-4-2 (PR-4) — cùng C-069 với T-67 |
| 24 | T-85 | C-047 | TRÁNH rest defence mỏng — 1 pivot + khoảng trống trả ngược (W-1, cảnh báo) |

### 4b. CHỒNG LẤP MỘT PHẦN — 47 T-item / 43 C-item

Phần trùng và phần chỉ một bên có ghi trong cột "Ghi chú đối chiếu" của bảng §3. Dưới đây là các **nhóm gộp có hệ thống** (mẫu lệch lặp lại, không phải từng cặp lẻ):

**C gộp nhiều T-item thành 1 item:**

| C-item | Gộp các T-item | Phần chỉ T có | Phần chỉ C có |
|---|---|---|---|
| C-009 | T-19 + T-20 | — | Điều kiện lane mở tách riêng thành C-010 |
| C-011 | T-31 + T-33 (+ một phần T-32) | Người căng ngang (T-34) không nằm trong C-011 | Quy tắc 4–5 người vào box, 3 zone |
| C-013 | T-52 + T-53 | — | Hình học chạy song song + cong vào tách riêng thành C-014 |
| C-028 | T-43 + T-44 | — | Gộp LB bám biên + 2 số 10 bó trong thành 1 mode |
| C-032 | T-37 + T-38 | — | Gộp drop (T-37) + run (T-38) thành 1 mode |
| C-040 | T-45 + T-46 | — | Gộp decoy (T-45) + receiver (T-46) thành 1 mode |
| C-002 | T-10 (+ T-09, T-27 là các đỉnh/trường hợp khác của tam giác) | GK hút pressing (T-01), tam giác ở progression (T-27) | Tam giác định nghĩa ở build-up, đo bằng V3 |

**T gộp nhiều C-item thành 1 item:**

| T-item | Gộp các C-item | Phần chỉ C có |
|---|---|---|
| T-71 | C-052 + C-064 + C-065 (+ C-053) | C-065 đo containment spell (hậu vệ goal-side 5–15 m từ carrier ≥1 s, không bao giờ vào <5 m) |
| T-87 | C-057 + C-058 + C-059 | C-057 giảm tốc trước khi jockey; C-059 chờ lộ bóng |
| T-88 | C-060 + C-061 + C-062 + C-063 | C-061 hồi phục sau thất bại; C-063 trigger tắc BLANK |
| T-90 | C-066 + C-067 | C-067 luật presence ≠ press |
| T-73 | C-058 + C-066 | C-058/C-066 chỉ là các phần của khối 4-4-1-1 |
| T-76 | C-066 + C-069 | Không có C-item nào cho "giữ cố định 4-4-2" (D3 — pattern chưa có mode) |

**Các cặp chồng lấp còn lại (một nửa hành vi chỉ ở một bên):**

| T-item | C-item | Phần trùng | Phần chỉ T có | Phần chỉ C có |
|---|---|---|---|---|
| T-01 | C-002 | Tam giác quanh GK | GK hút pressing (carrier) | — |
| T-04 | C-001 | A2: số 6 lùi | CB dạt biên | — |
| T-05 | C-023 | Giữ width build-up | FB dâng cao phía bóng | Width biên yếu |
| T-06 | C-026 | Bó vào trong (C6) | Build-up | Progression |
| T-08 | C-045 | RD khi CB bước lên | CB bước lên | Luân chuyển giữ RD |
| T-12 | C-015, C-080 | Third man qua trung gian | Vai trò trung gian 1 chạm | Luật không chắn lane |
| T-14 | C-018 | Đảo cánh | Người đảo cánh (switcher) | Người nhận ở biên yếu |
| T-17 | C-003 | Support giữa sân | Chạm đầu tiên hướng vào trong (carrier) | — |
| T-22 | C-025 | Giữ width progression | FB dâng giữ width | Winger giữ width |
| T-23 | C-031 | Mode PIN | Progression (B2) | Final third (B3/B4) |
| T-25 | C-033 | B5: tiền đạo lùi + late runner | Tiền đạo lùi giữ bóng | Late runner |
| T-28 | C-015 | Third man A5 | Áp sang progression (suy luận) | Build-up |
| T-32 | C-006, C-020 | Chờ trả ngược ở rìa box | — | Chia zone theo role |
| T-33 | C-011, C-012 | Chiếm cột xa | — | Ưu tiên cột xa + điểm mù |
| T-34 | C-011, C-037 | Vào box / recycle | Người căng ngang (carrier) | Luật recycle khi không căng được |
| T-36 | C-031 | Khoảng trống sau CB2 | Runner vào khoảng trống | Pin CB2 |
| T-38 | C-032 | Khoảng trống do false 9 mở | Winger chạy vào | Drop của false 9 |
| T-39 | C-005 | 1v1 ở biên | Quyết định 1v1 theo 3 đầu vào (carrier) | Option lay-off |
| T-41 | C-020, C-006 | Dự phòng 11 m | — | Third man ở 11 m khi trả ngược |
| T-43 | C-028 | LB-1 | LB bám biên | 2 số 10 bó trong |
| T-44 | C-028 | LB-1 | 2 số 10 bó trong | LB bám biên |
| T-46 | C-040 | LB-2 | Số 10 nhận bóng ở khe trong | Decoy chồng biên |
| T-47 | C-017 | Sau chuyền tịnh tiến | Chuyền tịnh tiến (carrier) | Lấp lane |
| T-51 | C-007 | Phản công sau đoạt bóng | Carrier tấn công trực diện | Option chuyền tiến |
| T-52 | C-013, C-014, C-076 | Runner in behind | — | Hình học song song + cong vào |
| T-53 | C-013 | TR-1 | Tiền vệ băng lên muộn | Runner in behind |
| T-54 | C-007 | Support quanh carrier mới | Tam giác quanh carrier mới | Option chuyền tiến đầu tiên |
| T-57 | C-048, C-049, C-078 | RD trong transition | — | Giữ RD / tuyến RD không dâng |
| T-58 | C-098 | Cửa sổ transition | Câu hỏi 5 s hay 10 s | Phép đo V10 cần đáp án (Q5) |
| T-61 | C-081 | Trigger press-out | Đọc trigger GP-1 | Luật không press khi chưa có trigger |
| T-62 | C-056, C-060 | Presser đầu tiên | Tiền đạo theo DM | Tách theo mode (jockey / back-pressure) |
| T-63 | C-056, C-060 | Presser biên | Cánh theo FB | Mode position-generic |
| T-66 | C-081, C-069 | Quyết định press hay lùi (BLANK) | — | Luật phía press (C-081) / trigger phía lùi (C-069) |
| T-72 | C-098 | Cửa sổ đo counter-press | Câu hỏi 5 s hay 10 s | Phép đo V10 cần đáp án (Q5) |
| T-74 | C-054, C-052 | Cắt hướng thoát + bọc lót | — | C-054 (OD) / C-052 (DT) tách theo phase |
| T-95 | C-046, C-078 | Rest defence | Bóng chết tấn công | D5 open-play — CHƯA xác nhận có áp cho bóng chết không (BLANK) |

### 4c. CHỈ CÓ Ở T — 29 T-item (tactics có, engine chưa có item tương ứng)

**Nhóm 1 — Pattern §2 chưa có mode §5.2 (11 pattern, CARRIER-100.md dòng 1044 — KHÔNG được gán mode):**

| Pattern §2 | T-item | Nội dung |
|---|---|---|
| B2 (tiền đạo ngồi lên số 6, §2.2) | T-24 | Tranh bóng hai sau bóng dài. (T-23 cùng B2 nhưng đã map một phần với C-031.) |
| C5 (DM thành người tạt, §2.3) | T-42 | DM đổi role thành người tạt cuối cùng |
| F2 (lệch hàng tiền vệ, §2.3) | T-16 | Tiền vệ thứ ba "tự do" trong lệch hàng |
| D2 (bẫy biên, §2.6) | T-75 | Bẫy biên ép carrier ra biên |
| D3 (giữ 4-4-2, §2.6) | — | T-76 (giữ cố định 4-4-2) đã map một phần với C-066/C-069; bản thân pattern D3 vẫn chưa có mode |
| D4 (pressing kèm người ở phát bóng lên, §2.6) | T-77 | Pressing kèm người ở pha phát bóng lên |
| PR-2 (pressing cao kèm người, §2.6) | T-80 | Pressing cao kèm người từ phát bóng lên |
| PR-3 (chạy cong ép biên, §2.6) | T-81 | Tiền đạo chạy cong ép bóng ra biên/phất dài |
| LD-1 (low block half-space, §2.6) | T-83, T-84 | Nhân đôi/nhân ba ở half-space; tiền đạo dịch chậm kèm pivot |
| C7 (CB thành LB tình huống, §2.6) | T-86 | CB đổi role thành LB tình huống khi đối thủ đổi hướng |
| GP-2 (săn bóng hai, §2.4) | T-56 | Săn bóng hai sau bóng dài của CB đối phương |
| (T1 — không nằm trong 11 pattern trên nhưng cũng chưa có mode) | T-89 | Approach thăm dò rồi lùi về goal-side. ⚠️ **Cảnh báo:** T-89 ghi rõ approach KHÔNG phải jockey (bước thăm dò rồi RETREAT). Map sang mode JOCKEY sẽ mâu thuẫn T-89 — không gán. |

**Nhóm 2 — Hành vi carrier / quyết định (engine chỉ có nửa support):**

| T-item | Nội dung | Vì sao không có C-item |
|---|---|---|
| T-02 | Quyết định phát ngắn/dài của GK | GK distribution thuộc module d3-gk (đang hoãn); T-02 là quyết định chiến thuật, không phải module engine |
| T-07 | Luân chuyển bóng giữa 3 CB | Không có C-item về circulation của CB |
| T-59 | Ai chạy đầu tiên + hướng nào sau đoạt bóng, theo khu vực (BLANK, measurement item) | Không có C-item |
| T-64 | Tiền vệ trung tâm bị kích hoạt ập vào (GP-1) | T tự ghi "chưa có mode riêng cho ập vào theo kích hoạt" |
| T-65 | Số người + cự ly counter-press (BLANK, measurement item) | Không có C-item |

**Nhóm 3 — BLANK hoàn toàn (không có cơ chế, không có C-item):**

| T-item | Nội dung |
|---|---|
| T-50 | LB-4 — BLANK hoàn toàn; C-list ghi rõ KHÔNG có item riêng cho LB-4 |

**Nhóm 4 — Set pieces (C-list tuyên bố nằm ngoài phạm vi):**

| T-item | Nội dung |
|---|---|
| T-91 | Cặp chạy qua cùng một khoảng trống ở đá phạt (E1) |
| T-92 | Người đưa bóng ở bài đá phạt/phạt góc (E2) |
| T-93 | Người đánh đầu/dứt điểm ở bài đá phạt/phạt góc (E2) |
| T-94 | Trinh sát bóng chết theo từng trận (E3) — công việc trước trận |
| T-96 | Phòng ngự phạt góc (BLANK) — lỗ hổng 4 vẫn mở |
| T-97 | Hàng rào phòng ngự đá phạt trực tiếp |
| T-98 | Thủ môn ở bóng chết (GK shuffle + dive) — GK dive đã hoãn theo quyết định B7 |
| T-99 | Ném biên tấn công (BLANK) |
| T-100 | Phạt đền (BLANK) |

### 4d. CHỈ CÓ Ở C — 34 C-item (engine có, tactics không có item tương ứng)

**Nhóm 1 — Quy tắc timing / vai trò tách ra từ hành vi (T chỉ có hành vi gộp):**

| C-item | Nội dung | T-item gần nhất |
|---|---|---|
| C-004 | Support gần: timing — có mặt trong lane đúng lúc carrier nhận bóng, không đến sau | Không có T-item riêng cho timing support ở progression; gần nhất T-17 (support giữa sân, build-up) / T-27 (tam giác progression) — cả hai đều không có quy tắc timing này |
| C-008 | Đợt hai tới trễ làm outlet khi đợt một bị chặn | Không có T-item (chỉ có T-53 late MF ở transition, khác phase) |
| C-019 | Third man từ tuyến dưới vào box muộn, sau khi tiền đạo/cánh chiếm CB | Không có T-item |
| C-027 | Winger biên yếu giữ width ở final third để tạt sau đảo cánh | Gần nhất T-29 (progression) / T-13 (build-up) — khác phase |
| C-030 | Thời điểm cắt vào trong ở phản công (chỉ cắt khi carrier đã commit hậu vệ) | Gần nhất T-55 (giữ width) — T-55 không có quy tắc timing này |
| C-035 | Tiền vệ lùi nhận recycle ở progression khi không có lane tiến | Gần nhất T-14 / T-34 (option recycle) — T không có hành vi recycle run |
| C-038 | Recycle: timing — recycle run bắt đầu khi carrier quay lại tìm đường chuyền về, không phải khi đợt tấn công còn sống | Không có T-item |
| C-041 | Decoy: runner phản công kéo CB đang lùi về ra khỏi lane chính | Không có T-item (T-45 là decoy chồng biên ở final third — khác hành vi) |
| C-055 | Cover: luân chuyển — khi A đi bọc lót thì có người lấp vị trí của A | Không có T-item |

**Nhóm 2 — Game-state / score+time (T không có item nào về tỉ số + thời gian):**

| C-item | Nội dung | Ghi chú |
|---|---|---|
| C-036 | Recycle: khi đang dẫn đủ bàn và cuối trận thì recycle thay vì ép tiến | Game-state — không có T-item |
| C-075 | Target phụ thuộc tỉ số + thời gian còn lại — CHỈ khi đủ điều kiện file 87 §7 nhóm 5 (input 8) | Game-state — không có T-item |

**Nhóm 3 — Block D tính toán (C-070–C-075, per-tick target):**

| C-item | Nội dung | Trạng thái map |
|---|---|---|
| C-070 | Target tính lại mỗi tick theo vị trí carrier + bóng (input 1+2 gộp) | Map một phần với T-27 (tam giác ở progression — một trường hợp của target này) |
| C-071 | Target phụ thuộc phase của đội mình — mỗi đội đọc state của chính mình (input 3) | Không có T-item |
| C-072 | Target phụ thuộc role của cầu thủ trong phase đó (input 4) | Không có T-item |
| C-073 | Target phụ thuộc shape của đội trong phase đó (input 5) | Không có T-item |
| C-074 | Target phụ thuộc đối phương gần nhất + đồng đội gần nhất (input 6+7 gộp) | Map một phần với T-18 (support giữa sân — một trường hợp của target này) |
| C-075 | Target phụ thuộc tỉ số + thời gian còn lại — CHỈ khi đủ điều kiện file 87 §7 nhóm 5 (input 8) | Không có T-item (xem nhóm 2) |

**Nhóm 4 — Thứ tự ưu tiên §5.4 (C-082–C-088, Q4 — ĐỀ XUẤT CHƯA ĐO):**

| C-item | Tầng ưu tiên | T-item liên quan |
|---|---|---|
| C-082 | Tầng 1: Rest defence tối thiểu thắng mọi nhu cầu khác | Không có T-item cho thứ tự ưu tiên; chỉ có mảnh rải rác (T-05, T-22, T-26, T-53) |
| C-083 | Tầng 2: Không việt vị thắng mọi run | — |
| C-084 | Tầng 3: Bọc lót cho presser đồng đội thắng chạy lên | — |
| C-085 | Tầng 4: Tạo option chuyền cho carrier thắng chạy chiều sâu/pin/late run | — |
| C-086 | Tầng 5: Chạy chiều sâu/pin/late run thắng giữ width | — |
| C-087 | Tầng 6: Giữ width thắng recycle | — |
| C-088 | Tầng 7: Recycle (thấp nhất — chỉ khi đợt tấn công bế tắc) | — |

**Nhóm 5 — Validation V1–V12 (C-089–C-100; T chỉ trích dẫn V làm success criteria, không có item nào LÀ validation):**

| C-item | Tiêu chí | T-item trích dẫn V này làm success criteria |
|---|---|---|
| C-089 | V1 | 22 T-item (xem §7) |
| C-090 | V2 | 13 T-item |
| C-091 | V3 | 11 T-item |
| C-092 | V4 | 11 T-item |
| C-093 | V5 | 5 T-item |
| C-094 | V6 | 6 T-item |
| C-095 | V7 | 2 T-item (T-19, T-20) |
| C-096 | V8 | 5 T-item |
| C-097 | V9 | 4 T-item |
| C-098 | V10 | 8 T-item — **ngoại lệ:** T-58 và T-72 map một phần với C-098 (câu hỏi cửa sổ 5 s/10 s) |
| C-099 | V11 | 5 T-item |
| C-100 | V12 | 16 T-item |

**Nhóm 6 — Các C-item còn lại:**

| C-item | Nội dung | T-item gần nhất |
|---|---|---|
| C-021 | Đường chuyền thứ hai của phản công tới người thứ ba từ tuyến dưới | Không có T-item (T-28 là third man ở progression) |
| C-022 | Third man timing trong phản công (commit-triggered) | Không có T-item |

### 4e. MÂU THUẪN — 3 mục (ghi rõ câu nào vs câu nào, KHÔNG tự chọn phe — ba quyết)

**E-1 — Run-start: eye contact hay lane mở?**

- **T-19 (tactics):** "Runner bắt đầu chạy SAU khi giao tiếp bằng mắt với carrier" — thời điểm chạy được định nghĩa bằng eye contact.
- **C-010 (engine):** "Runner chỉ bắt đầu chạy khi lane mở" — thời điểm chạy được định nghĩa bằng trạng thái lane.
- **Vấn đề:** hai điều kiện có thể không trùng nhau trong cùng một tick (eye contact đã có nhưng lane chưa mở, hoặc ngược lại). Spec không nói AND hay OR. Cần ba quyết: AND (cả hai) / OR (một trong hai) / thứ tự ưu tiên.

**E-2 — Late-run start: striker đã nhận bóng hay striker giữ bóng chắc?**

- **T-26 (tactics):** late runner bắt đầu chạy khi "tiền đạo đã nhận bóng" (striker received).
- **C-034 (engine):** late runner chỉ bắt đầu khi "striker giữ bóng chắc" (striker held firm) — C-034 ghi rõ điều kiện là striker giữ được bóng, không chỉ chạm bóng.
- **Vấn đề:** hai start tick khác nhau — nhận bóng xong chưa chắc đã giữ chắc (có thể bị tranh chấp ngay). Cần ba quyết: dùng mốc nào làm start tick.

**E-3 — Third-man start timing: C khẳng định điều T ghi là BLANK**

- **T-11 (tactics):** thời điểm third man bắt đầu chạy được ghi là **BLANK** — "trước hay sau khi trung gian nhận bóng — spec §7.1 BLANK — cần đo".
- **C-016 (engine):** khẳng định "Third man bắt đầu chạy đúng lúc trung gian nhận bóng (để presser kịp commit vào trung gian trước), không chạy trước khi trung gian có bóng".
- **Vấn đề:** C-016 đưa ra một luật cụ thể cho đúng chỗ T-11 ghi là chưa đo. Luật này là **lựa chọn thiết kế PROVISIONAL của engine, không phải số đo** — không được đọc như "đã đo được". Cần ba quyết: giữ luật C-016 như giả định PROVISIONAL / đo lại / đổi luật.

**Ghi chú ranh giới (không phải mâu thuẫn, nhưng dễ đọc nhầm thành KHỚP):**

- **T-95 vs C-046:** T-95 ghi rõ CHƯA xác nhận rest defence 3 CB (D5) có áp cho bóng chết không — không map T-95↔C-046 thành KHỚP. Đây là CHỒNG LẤP (C-046 là D5 open-play, T-95 là câu hỏi mở về bóng chết).
- **C-079 (§5.3.4, shot lane):** trong C-list được gắn nhãn **SUY LUẬN** (không có trong spec), nhưng T-32 và T-41 trích dẫn nó như một ràng buộc bình thường. Khi đọc T-32/T-41 phải nhớ C-079 là suy luận, không phải luật đã đo.
- **T4/T5/T6 (spec §1.3):** nếu engine sinh ra T4/T5/T6 thì ghi nhãn **GIẢ ĐỊNH** — chưa có case dương nào trong dossier (T-68 ghi T5 = 0, ASSUMED; xem Q2).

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
