# P2-2 — Params mapping (pass 2, City–Liverpool)

- Mỗi dòng: quan sát → khung/file đối chiếu → mức bằng chứng (live-wide / live-tight / replay / sheet / dossier) → cách đo + ghi chú. BLANK = chưa đo được, không phải 0.
- Không có thông số nào trong file này thành luật — tất cả § bổ sung đều là đề xuất/câu hỏi, chờ ba quyết.

## 1. Mapping quan sát → khung hiện có

| # | Quan sát (nguồn) | Khung / file | Mức bằng chứng | Cách đo / ghi chú |
|---|---|---|---|---|
| P1 | Kickoff sau bàn 1/2/3 không bắt được frame rộng nào (A: 2320–2352 phủ bởi replay/ăn mừng/cutaway; B: tới 2835; C: 3153–3180) | Luật phase: restart → BUILD-UP trước (cycle 8h) | Live-wide (absence qua 3 cửa sổ 90s) | Luật vẫn đứng nhưng điều kiện tiên quyết (restart quan sát được) không thỏa → BUILD-UP sau kickoff ở 3 cửa sổ này = BLANK, không suy ngược từ open play sau đó |
| P2 | Liverpool tiến lãnh thổ giữa sân → final-third trên-phải trong ~9s quan sát đầu live (B: 2836→2845) | File 55 Shape(phase): PROGRESSION (mức lãnh thổ); file 61: class chuyền BLANK | Live-wide (territorial) | Đo bằng vùng bóng + cụm đội qua các frame rộng, KHÔNG đo bằng chuyền (bóng không phân giải chắc) → ghi rõ "tiến lãnh thổ", không ghi "build-up N chuyền" |
| P3 | City ở nửa sân Liverpool ngay frame live đầu sau bàn 3 (C: 3181–3184) + City cầm bóng ở duel cận (C: 3195) | File 55: FINAL-THIRD PRESENCE (City, mức lãnh thổ) + CARRY (tight) | Live-wide + live-tight | Presence: vùng bóng + cụm đội; carry: bóng visible ở chân + 1 presser trong frame cận |
| P4 | Duel Liverpool #22 giữ bóng dưới back-pressure City (A: ~2400, 1 frame) | File 34 pressing (back-pressure) + L4 (back-pressure không tự thắng bóng, cycle 8h) | Live-tight, 1 frame | Chỉ ghi carry 1 frame; survival BLANK (không nối thành chuỗi); KHÔNG nối với carrier W4 "2x"; KHÔNG gán flag (không baseline) |
| P5 | Duel City cầm bóng, 1 presser Liverpool từ trái (C: 3195, 1 frame) | File 34 pressing (single-side) + hướng L15 (0 kẹp đo được) | Live-tight, 1 frame | Chỉ ghi single-side trong frame; ngoài frame = UNKNOWN; không gán flag |
| P6 | Không thấy pressing swarm của City trong bất kỳ frame rộng live nào (3 cửa sổ) | File 34 pressing (solo/coordinated) + containment (W1/W8) | Live-wide (absence ở mức frame) | Chỉ ghi "không thấy trong frame đã đọc" — không ghi "City không press" thành luật; đếm press-jump = BLANK (không đủ phân giải để đếm) |
| P7 | Gesture giơ tay: đỏ f3230 (C), xanh nhạt f2385 (A) | Quy tắc vòng 05: gesture không tính là trigger | Live-wide | Ghi ở mức behaviour; không chuyển thành số, không suy nội dung (appeal/tín hiệu đều UNKNOWN) |
| P8 | Gói replay bàn 2 (B: 2860–2871) và bàn 3 (C: 3200–3218) sau khoảng live | Quy tắc vòng 02: nhãn REPLAY bắt buộc trong event log | Live-sequence (cấu trúc gói) | Replay = chiếu lại, không tính event live; không đếm trùng bàn/sút; xem § bổ sung S1 (quy tắc replay trễ) |
| P9 | Bóng trong lưới ở góc cận cầu môn trong gói replay bàn 3 (C: f3206) | L15 (cycle 8h) + tranh chấp CLOSING §4.2 | Replay-tight | KHÔNG thay đổi trạng thái L15 bàn 3: tiếp xúc sút + presser tại thời điểm sút vẫn BLANK; hệ thống "một phần" vs chiến thuật "THIẾU" vẫn giữ nguyên, cần clip 3151–3154 |
| P10 | Scorer bàn 3 (#42) xuất hiện lại trong gói replay (C: f3205, f3216–f3218) | Scorer HIGH-theo-ăn-mừng (CLOSING §4.1) | Replay | Củng cố mức HIGH-theo-ăn-mừng, KHÔNG nâng thành frame-proven (replay ≠ frame sút live; tiếp xúc sút vẫn thiếu) |
| P11 | Liverpool có mặt tấn công ở cầu môn City (C: f3270, 1 frame, đỏ #2) | File 55: PRESENCE (mức lãnh thổ, 1 frame) | Live-wide, 1 frame | Chỉ ghi lãnh thổ; possession BLANK; không gán phase từ 1 frame |
| P12 | Shape cả đội (width/depth/compactness, file 55) | File 55 Shape(phase) | — | BLANK toàn bộ: frame rộng 360p không phân giải đủ đội hình để đo width/depth/compactness; không ép tên shape (low/mid/compact block) cho bất kỳ lát cắt nào |
| P13 | GK live (save/dive/parry) | GK subsystem (file 67 + GK save prob) | — | BLANK toàn bộ ở live: không có pha cứu thua/sút nào ở live trong 3 cửa sổ; mọi quan sát GK (GK #25 đứng f2325, GK vàng nằm f2865, GK vàng đứng f3208/f3210) đều thuộc gói replay |
| P14 | Energy / fatigue-visible | File 67 energy gauge | — | BLANK toàn bộ: dáng thẳng trong frame tĩnh ≠ tốc độ đo được (quy tắc vòng 08 giữ nguyên); không có clip liên tục để đo displacement |
| P15 | Pass classes (file 61) + CROSS | File 61 (6 class; pressEscape là FLAG) | — | BLANK toàn bộ: 0 đường chuyền phân loại được (bóng không phân giải chắc ở frame rộng; frame cận chỉ có carry). CROSS vẫn chờ quyết của ba |
| P16 | Flags (file 54) | File 54 (flag = outcome ≥ expectation) | — | 0 flag được gán: không có quan sát nào đủ expectation + outcome đo được |
| P17 | L0–L7 | Matrix layers (file 49) | — | Không tính được tầng nào từ dữ liệu 1fps/360p này (thiếu event đủ trường theo contract file 66: thời gian chính xác, x/z, kỳ vọng, kết quả) → tất cả BLANK, không ép số |

## 2. § bổ sung — đề xuất / câu hỏi (chưa thành luật)

### S1. Quy tắc replay trễ (ứng viên, cho các lần mổ sau) — nguồn: 3 gói replay trong P2-2

- Đo: replay bàn 1 lên sóng ~35s sau bàn (2286→2321); bàn 2 ~54s sau bàn (2806→2860); bàn 3 ~45s sau bàn (3155→3200). Cả ba đều lên sóng SAU một khoảng live (bàn 2: live 2836–2859 rồi mới replay; bàn 3: live 3181–3199 rồi mới replay).
- Đề xuất: (a) khi mổ cửa sổ sau bàn thắng, kỳ vọng replay chiếm 10–20s trong khoảng 35–60s sau bàn và có thể che mất kickoff + vài giây đầu live; (b) bắt buộc gắn nhãn REPLAY cho mọi frame trong gói (đã có quy tắc vòng 02, nay có thêm 2 ca xác nhận cấu trúc "live → replay → live lại"); (c) không dùng frame replay để đo L15/GK-dive live (replay cho góc khác, không cho thời điểm sút live).
- Chưa quyết: có đưa S1 thành quy tắc chung của khung đo hay chỉ là ghi chú kinh nghiệm — chờ ba.

### S2. Chuẩn bằng chứng cho graphic trong replay (câu hỏi, chờ ba/dossier) — nguồn: f2320–f2322

- Quan sát: dissolve f2320 đọc một phần "MANCHESTER CITY 0 … 38:00 … 0"; replay f2321–f2322 đọc rõ scorebug "MANCHESTER CITY 0 / 38:01 / 0" → "38:02".
- Câu hỏi: graphic trong replay có được chấp nhận làm bằng chứng phụ cho mốc bàn 1 (~38:00) và tỉ số tại thời điểm đó (0–0) hay không? File này KHÔNG chấp nhận (giữ video-time-only + phút trận UNKNOWN) vì: graphic trong replay ≠ scorebug live; không phân biệt được graphic tại thời điểm bàn thắng vs graphic chạy lại; dossier/cycle 8h đã chốt "không scorebug live" trên cơ sở xem toàn trận.
- Nếu ba chấp nhận: cập nhật dossier/CYCLE từ "phút trận UNKNOWN" thành "bàn 1 ~38:00 (nguồn: graphic replay, mức phụ)" — và phải ghi rõ mức phụ này ở mọi chỗ dùng mốc đó. Nếu ba không chấp nhận: giữ UNKNOWN, graphic này chỉ còn giá trị "đã thấy graphic, không dùng".

### S3. Thang bằng chứng "tiến lãnh thổ" vs "progression đã xác minh" (đề xuất ghi nhãn) — nguồn: P2, P3, P11

- Vấn đề: ở 360p/1fps, frame rộng thường không phân giải được bóng nên "đội A tiến lên" chỉ đo được bằng cụm đội + vùng bóng, yếu hơn progression xác minh bằng chuyền/bóng.
- Đề xuất: mọi claim progression từ frame rộng mà bóng không phân giải chắc phải gắn nhãn "mức lãnh thổ" (territorial) và không được dùng làm đầu vào cho đếm chuyền, tốc độ build-up hay class file 61. Chỉ frame cận có bóng visible mới được ghi possession/duel. File P2-2 này đã áp dụng nhãn đó xuyên suốt.

### S4. Câu hỏi về Liverpool sau bàn 3: mất bóng ngay sau kickoff hay City pressing lấy lại? — nguồn: C 3181–3195

- Quan sát: frame live đầu sau bàn 3 đã thấy City ở nửa sân Liverpool; duel cận 3195 cho thấy City cầm bóng. Không có frame nào cho thấy Liverpool cầm bóng sau kickoff bàn 3.
- Cần để trả lời: clip liên tục 3180–3200 (kickoff → 20 giây đầu). Nếu clip cho thấy Liverpool mất bóng trong 3–5 giây đầu → khác hẳn mẫu build-up sau bàn 4 (90s, dossier). Nếu clip cho thấy City pressing cướp bóng ở giữa sân → đó là dữ liệu cho P2-3 (rest defence/pressing sau bàn thắng). Hiện tại cả hai đều BLANK — không chọn một bên.

### S5. Số áo GK Liverpool #25 (replay) — ghi nhận, không thành khóa nối

- Nguồn: replay f2325 (cửa sổ A): lưng áo GK vàng đọc được "25".
- Xử lý: ghi số 25 cho role GK Liverpool với nguồn duy nhất là frame replay; số áo GK ở frame live rộng = BLANK (không đọc được). Không dùng "25" làm khóa nối sang moment khác (ví dụ: không dùng để xác định GK ở pha bóng khác nếu số áo không đọc được ở pha đó).
