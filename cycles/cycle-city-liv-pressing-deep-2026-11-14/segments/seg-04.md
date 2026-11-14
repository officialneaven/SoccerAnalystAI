# Segment 04 — t=36:00–48:00 (giây video 2160–2880) — pressing + rest defence

- PROVISIONAL — ☐ Not done (chưa qua LAP-10X, chưa qua audit theo vòng, chưa qua QC độc lập, không ghi green_bug_free).
- Nguồn video duy nhất: `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, 25fps, KHÔNG scorebug ở live feed, KHÔNG đồng hồ trận đấu). Mọi timestamp là GIÂY VIDEO, ghi dạng t=MM:SS, KHÔNG BAO GIỜ đổi ra phút trận. Tỉ số chung cuộc UNKNOWN; vị trí half-time UNKNOWN.
- Frames: `segments/frames-04/` — 721 frame 1fps (f0001 = t=2160 … f0721 = t=2880; 11 frame cuối f0711–f0721 = giây 2870–2880 đã trích bù vì đợt trước thiếu, không trích lại frame đã có) + 150 frame 5fps quanh bàn 1 (`g1-5fps/`, t=2271–2301) + 150 frame 5fps quanh bàn 2 (`g2-5fps/`, t=2791–2821). Tổng 1021 frame.
- Ground truth giữ nguyên: 4 bàn đều của City ở t≈2286, 2806, 3155, 3586. Scorer bàn 1, 2, 4 = Haaland ở mức HIGH-by-celebration (KHÔNG frame-proven). Bàn 2 KHÔNG có shot frame trong cửa sổ live (lỗ dữ liệu) — xem thêm §6 về replay t=2860–2869.
- Luật chung (theo WORKER-BRIEF + P2-4): chỉ ghi điều thấy trong frame; cutaway (HLV, CĐV, cận cảnh mặt, replay, ăn mừng) và số liệu trên board quảng cáo KHÔNG phải dữ liệu trận đấu — loại khỏi state live. Số áo chỉ ghi khi đọc chắc, không đọc được thì ghi role + "số áo không đọc được", KHÔNG đoán tên (chữ trên lưng áo đọc được thì ghi nhận dạng chữ, không gán tên cầu thủ). Khoảng cách mét = BLANK (không hiệu chuẩn được ở 360p/1fps); tốc độ đóng = BLANK. Mọi số đếm là ĐẾM THẬT từ frame, ghi rõ frame/timestamp. Thiếu = BLANK, không ghi 0.

## 0. Tóm tắt

- 8 episode trong catalog (E1–E9, trừ E6 là mảnh không đủ chuẩn — xem §4): T3 = 3 (E1, E8, E9), T2 = 1 đã xác nhận (E3, khớp P2-4) + 1 ứng viên (E4), T5 = 0 đã xác nhận nhưng có 2 ỨNG VIÊN (E5 mạnh, E7 yếu 1 frame), duel 1v1 "chưa xếp" = 2 (E2, E7). T1 = 0, T4 = 0, T6 = 0 (press-out/swarm = 0 trong toàn đoạn; press-jump = 0 ở mọi frame rộng đã kiểm tra).
- Rest defence trước bàn 1 = BLANK (tình huống phạt đền, final-third crop); trước bàn 2 = BLANK tại thời điểm sút (final-third crop), chỉ có 1 số ước giữa sân f2795 (RD-(a) ~3, tin cậy thấp, kế thừa P2-3).
- 4 ứng viên mâu thuẫn chờ quyết (§6): T5 lần đầu xuất hiện (E5 + E7), T2-ứng viên E4 (câu hỏi ngưỡng frame rộng vs frame cận), replay bàn 2 t=2860–2869 (bóng trong lưới ở f0706/f0710 — bằng chứng mới ngoài cửa sổ live P2-3), setup phạt đền bàn 1 ở 5fps (bằng chứng mới cho loại bóng chết vẫn chờ phân xử).

## 1. Catalog episode pressing

Ký hiệu: "episode" = chuỗi frame liên tiếp đủ ngưỡng đếm (P2-4 §2). "Ứng viên" = chưa đủ ngưỡng, không ghi thành episode đã xác nhận. Trigger = BLANK cho mọi episode (không frame nào cho thấy tín hiệu khởi phát; không viết "vì X nên press").

| Mã | t (video) | Đội pressing | Mã T | Trigger | Số người pressing + frame đếm | Khoảng cách định tính | Kết quả | Sau 5–8s không đoạt được bóng |
|---|---|---|---|---|---|---|---|---|
| E1 | 36:16–36:19 (f0017–f0020) | Liverpool (đỏ) | T3 | BLANK | 1 người (f0017–f0020, 4 frame rộng liên tiếp: 1 đỏ khép từ goal-side vào carrier xanh ở cuối sân phải; cụm đỏ vẫn nén goal-side) | Sát người (~1 thân người, goal-side) | Carrier giữ bóng qua f0020; không tắc bóng nào phân giải rõ | 36:24–36:27 (f0025–f0028): dừng trận — trọng tài nói chuyện với cầu thủ (cutaway từ f0026); không thấy tiếp tục đuổi. Lưu ý: f0021 (36:20) có 1 cầu thủ City nằm sân ở giữa frame — có phải cùng carrier = BLANK |
| E2 | 36:50–36:55 (f0051–f0056) | Liverpool (đỏ) | chưa xếp (duel 1v1) | BLANK | 1 người chính: Liverpool #4 (lưng áo đọc được "VIRGIL 4") tắc bóng carrier City #33 (f0051–f0055). #5 đỏ ở gần ở f0051 (1 frame, ~2 thân người) rồi rời khỏi duel; #11 đỏ đứng ngoài ~2m suốt f0053–f0055, không khép vào | Sát người, tắc bóng trực diện/từ sau lưng | Carrier ngã (f0055), bóng lỏng (f0056: #6 đỏ + #9 xanh cùng lao vào bóng lỏng). Có phạm lỗi hay không = BLANK (không thấy thẻ, không thấy trọng tài ra hiệu trong các frame này) | 37:00–37:03 (f0061–f0064): cutaway (HLV, graphic FA Cup) — không có live state; sau đó là setup bóng chết 37:07+. Không thấy tiếp tục đuổi |
| E3 | 39:58–40:02 (f0239–f0243) | City (xanh nhạt) | T2 (đã xác nhận ở P2-4, kiểm chứng lại khớp) | BLANK | 1 người: presser City (số áo không đọc được) bám sau lưng/bên carrier Liverpool #22 qua 5 frame cận liên tiếp (f0239–f0243); presser thứ hai = 0 | Sát sau lưng/bên (~1 thân người) | Dispossession = 0 (carrier giữ bóng qua cả chuỗi; f0243 bóng ở mép dưới frame — carrier vừa chơi bóng đi, hướng/đích = BLANK). Kết cục cuối = UNKNOWN (cắt cảnh sau f0243) | 40:07–40:10 (f0248–f0251): cutaway (lưng áo "KHUSANOV 45" f0244, cận mặt f0245–f0248) — không có live state. Không gán Khusanov làm presser (theo phán quyết pass 3) |
| E4 | 41:27–41:36 (f0328–f0337) | Liverpool (đỏ) | T2-ỨNG VIÊN (mạnh — chờ quyết ngưỡng, xem §6) | BLANK | 1 người: 1 đỏ bám sau lưng carrier xanh qua 3 frame rộng f0328–f0330, rồi chuỗi cận f0333–f0337 carrier City #42: đỏ jockey trước mặt (f0333–f0334), bám sau lưng (f0335–f0336, chỉ 2 frame), lại ra trước mặt (f0337). Có phải cùng 1 presser ở cả hai đoạn (rộng + cận) = BLANK (không đọc được số áo ở đoạn rộng) | Sát sau lưng/bên (~0,5–1 thân người) | Dispossession = 0 (#42 giữ bóng qua f0337); không tắc bóng nào phân giải rõ | 41:41–41:44 (f0342–f0345): live rộng, hai đội dàn đều, không thấy tiếp tục đuổi; presser đã về shape |
| E5 | 41:48–41:51 (f0349–f0352) | Liverpool (đỏ) | T5-ỨNG VIÊN (mạnh — chờ quyết, xem §6) | BLANK | 2 người cùng kẹp 1 carrier: Liverpool #2 (lưng áo đọc được "GOMEZ 2") + #8 (lưng áo đọc được "SZOBOSZLAI 8"). f0349: #8 cách ~2–3 thân người, 1 đỏ đã ở trước mặt carrier; f0350: #2 trước mặt + #8 khép từ bên; f0351: cả hai cùng ~0,5–1 thân người, hai phía của carrier; f0352: carrier vượt qua sang trái, bóng vẫn ở chân | Sát người, kẹp hai phía | Kẹp THẤT BẠI — carrier giữ bóng, không bị đoạt; không tắc bóng nào phân giải rõ | 41:56–41:59 (f0357–f0360): live rộng, cả hai đỏ đã lùi về goal-side shape (f0353–f0355), không tiếp tục đuổi |
| E7 | 43:58–44:03 (f0479–f0484) | Liverpool (đỏ) | chưa xếp (duel 1v1) + T5-ỨNG VIÊN yếu tại f0479 (1 frame, xem §6) | BLANK | 1 người chính: Liverpool #4 (lưng áo "VIRGIL 4") tắc bóng carrier City #33 (f0480–f0482). Tại f0479 (1 frame duy nhất): #5 đỏ ở trước mặt carrier (~2 thân người) + #4 sau lưng (~1 thân người) — đủ chữ "2 người cùng áp sát trong cùng frame" nhưng #5 không khép vào mà rời khỏi duel ngay frame sau; #11 đỏ đứng ngoài, không khép vào (f0482). #6 đỏ chỉ tới khi carrier đã ngã (f0483) | Sát người, tắc bóng | Carrier ngã (f0483), bóng lỏng (f0483–f0484: #6 đỏ + #9 xanh cùng tới bóng lỏng). Có phạm lỗi hay không = BLANK | 44:08–44:11 (f0489–f0492): cutaway + replay (f0488, t=44:07: replay 1 cú sút của City, GK vàng đổ người — pha gốc = BLANK, chưa xác định được là pha nào); không thấy tiếp tục đuổi |
| E8 | 45:52–45:55 (f0593–f0596) | Liverpool (đỏ) | T3 | BLANK | 1 người: 1 đỏ khép từ goal-side vào carrier City ở biên phải/vùng cấm (f0593: đỏ sau lưng ~0,5 thân người; f0594: đỏ trước mặt goal-side ~1 thân người; f0595: đỏ lùi ra ~2 thân người; f0596: đỏ lại goal-side ~1 thân người). Bóng phân giải được ở chân carrier (chấm trắng f0593–f0594). Cụm đỏ vẫn nén goal-side | Sát người / jockey (~1 thân người, goal-side) | Carrier giữ bóng qua f0596; không tắc bóng nào phân giải rõ | 46:00–46:03 (f0601–f0604): live rộng giữa sân, hai đội dàn đều, không thấy tiếp tục đuổi |
| E9 | 46:43–46:45 (5fps g0061–g0071, t=2803.0–2805.0) | Liverpool (đỏ) | T3 (ngay trước bàn 2) | BLANK | 1 người: 1 đỏ goal-side sát (~1 thân người) carrier City ở biên phải (g0061, t=2803.0), rồi sát cầu thủ xanh ở chấm phạt đền (g0068–g0071, t=2804.4–2805.0). Bóng KHÔNG phân giải chắc ở 5fps. Có phải cùng 1 cặp đỏ–xanh ở cả hai vị trí = BLANK (bóng di chuyển biên → chấm, khả năng là đường chuyền/căng ngang — class = BLANK) | Sát người, goal-side | Bàn 2 theo sau ở t≈2805.6 (GK vàng đổ người, g0074) — nhưng cơ chế sút = BLANK (không frame nào cho thấy tiếp xúc sút; xem §3.2 + §6). Không ghi "khép vào thất bại" thành nguyên nhân bàn thắng | 46:50–46:53: ăn mừng — không có live state |

Ghi chú E5 (quan trọng): đây là lần đầu trong toàn bộ pass 1 + P2-4 + đoạn này xuất hiện 2 presser cùng kẹp 1 carrier đủ 2–3 frame liên tiếp (f0350–f0351). Theo P2-4, T5 = 0 case trong toàn bộ pass 1 + P2-4. E5 được ghi là ỨNG VIÊN MÂU THUẪN chờ ba quyết, KHÔNG tự lật phán quyết cũ (xem §6).

## 2. Bảng snapshot rest defence RD-(a)/(b)

Định nghĩa theo P2-3: RD-(a) = số người goal-side thấy được; RD-(b) = số người trong lane sút/bọc lót (chỉ có ý nghĩa khi đối phương đe dọa sút vào cầu môn City; khi City tấn công thì ghi "không áp dụng" và cột đối chiếu ghi số goal-side của Liverpool — số của PHÍA PHÒNG NGỰ, không phải rest defence của City). Ngoài frame = UNKNOWN. Số "visible" chỉ là số đếm được trong frame, KHÔNG phải số cầu thủ trên sân.

| Lát cắt (video t) | Hướng tấn công | City visible | RD-(a) City goal-side | RD-(b) City làn sút/bọc lót | Đối chiếu: Liverpool goal-side visible |
|---|---|---|---|---|---|
| f0015 (36:14) | City → cầu môn Liverpool (phải, GK vàng) | ~6 | BLANK (City tấn công, final-third crop) | không áp dụng | ~7 + GK |
| f0021 (36:20) | City → cầu môn Liverpool (phải, GK vàng); 1 cầu thủ City nằm sân ở giữa frame (nguyên nhân UNKNOWN) | ~7 | BLANK (City tấn công) | không áp dụng | ~6–7 + GK |
| f0121 (38:00) — setup phạt đền bàn 1 | City → cầu môn Liverpool (phải, GK vàng); bóng trên chấm, cầu thủ ngoài vòng cấm/vòng cung | 5–6 | BLANK (tình huống phạt đền, final-third crop — không phải rest defence open-play) | không áp dụng | ~8 + GK |
| g0051 5fps (38:01) — setup phạt đền bàn 1 | như trên | 5–6 | BLANK (lý do như trên) | không áp dụng | ~8 + GK |
| f0329 (41:28) | City → cầu môn Liverpool (phải, GK vàng) | ~6 | BLANK (City tấn công) | không áp dụng | ~7 + GK |
| f0393 (42:32) | City → cầu môn Liverpool (phải, GK vàng ở mép phải frame) | ~6–7 | ~2 (ƯỚC, tin cậy thấp: cụm duel phải-giữa, bóng suy từ vị trí carrier, cầu môn ở mép frame) | BLANK (không có sút nào chứng minh được) | ~6 |
| f0595 (45:54) | City → cầu môn Liverpool (phải, GK vàng) | ~5 | BLANK (City tấn công) | không áp dụng | ~5 + GK |
| f0636 (46:35) — giữa sân trước bàn 2 | City → phải (hướng cầu môn ở f0643/f0646) | 5 | ~3 (ƯỚC, tin cậy thấp: cụm duel phải-giữa, bóng không phân giải chắc — kế thừa P2-3, khớp trong dung sai đếm 2–3) | không áp dụng (chưa có shot-threat) | ~6 |
| f0643 (46:42) — trước bàn 2 | City → cầu môn Liverpool (phải, GK vàng) | 5–6 | BLANK (City tấn công, final-third crop) | không áp dụng | ~6 + GK |
| f0646 (46:45) — trước bàn 2, frame rộng cuối trước ăn mừng | City → cầu môn Liverpool (phải, GK vàng) | 3–4 | BLANK (City tấn công, final-third crop) | không áp dụng | 6–7 + GK |
| f0691 (47:30) | Liverpool → cầu môn City (trái, ngoài frame) | ~5 | BLANK (cầu môn ngoài frame, bóng BLANK) | BLANK (không có sút nào chứng minh được) | ~6 advanced |
| f0696–f0698 (47:35–47:37) | Liverpool → cầu môn City (cầu môn ở mép/ngoài frame) | ~5 | BLANK (cầu môn ở mép/ngoài frame, bóng không phân giải chắc) | BLANK | ~6 |

Đọc bảng đúng cách: RD-(a) của City tại thời điểm sút của cả 2 bàn = BLANK toàn bộ (final-third crop + bàn 1 là phạt đền). Đây là kết quả đo lường đúng quy tắc, không phải thiếu sót — khớp P2-3 (RD-(a) tại thời điểm sút BLANK cả 4 bàn).

## 3. Hai bàn thắng trong đoạn

### 3.1 Bàn 1 (t≈38:06, video 2286) — phạt đền, CÓ shot frame ở 5fps

- 36:47–38:00: dừng trận dài + setup bóng chết. f0057–f0060 (37:16–37:19) góc sau cầu môn (GK vàng trong cầu môn, cầu thủ rải quanh vòng cấm) — góc này không đọc được chiều sâu, không đếm RD; là replay hay live tiếp diễn = BLANK. 37:20–37:26 cutaway (HLV, graphic FA Cup). 37:27–37:59 setup bóng chết: cầu thủ đứng chờ quanh vòng cấm, trọng tài, GK vàng; từ ~37:35 cầu thủ City #9 ôm bóng đứng cạnh trọng tài (f0116–f0123).
- 38:00–38:04 (live rộng 1fps f0121–f0125 + 5fps g0051–g0070): setup phạt đền — bóng trên chấm, cầu thủ hai đội ngoài vòng cấm/vòng cung, GK vàng trên vạch cầu môn. 5fps: chạy đà ở ~38:03 (g0061), sút ở ~38:03.4–38:03.6 (g0064: GK vàng đã đổ người), bóng vào lưới (g0067, 38:04.2: GK nằm trong cầu môn, cầu thủ chạy về phía cầu môn). Ăn mừng từ t≈38:05 (f0126+), scorer #9 HIGH-by-celebration (KHÔNG frame-proven ở mức người sút — tiếp xúc sút không phân giải chắc ở 360p, chỉ thấy chạy đà + GK đổ người + bóng trong lưới ở frame sau).
- Pressing trước bàn 1: KHÔNG CÓ episode nào trong 15s trước bàn (2271–2286 toàn là cận cảnh chờ đá + setup phạt đền). Rest defence trước bàn 1: BLANK (xem §2).
- Ghi chú quan trọng: P2-3 giữ loại bóng chết bàn 1 là POST-DEAD-BALL-UNKNOWN (chưa phân xử). Quan sát 5fps ở đây (bóng trên chấm + không có hàng rào + GK trên vạch + chạy đà) là bằng chứng mới cho thấy đây là setup phạt đền — ghi nhận là ỨNG VIÊN MÂU THUẪN chờ ba/P2-5 quyết, KHÔNG tự lật phán quyết (xem §6.4).
- Replay bàn 1 ở t=38:40–38:51 (f0161–f0172): nhiều góc (sau cầu môn, góc rộng). Lưu ý quan sát: frame replay 38:40–38:42 (f0161–f0163) có scorebug ở phía trên ("MANCHESTER CITY 0 … 0", đồng hồ đọc được "38:00" ở f0161) — đây là graphic của REPLAY, live feed không có scorebug. Không dùng để đổi ra phút trận (theo brief, mọi timestamp vẫn là giây video).

### 3.2 Bàn 2 (t≈46:46, video 2806) — KHÔNG có shot frame (live + 5fps)

- 46:16–46:29: cận cảnh ném biên Liverpool #6 (lưng áo đọc được "KERKEZ 6", f0617–f0630). Restart của Liverpool → theo luật phase, Liverpool BUILD-UP trước. City rest shape lúc ném biên không đếm được (camera cận).
- 46:30–46:40: live rộng giữa sân, hai đội dàn đều, không thấy pressing swarm của City. f0636 (46:35): RD-(a) ~3 ước tin cậy thấp (xem §2).
- 46:41–46:45: live rộng final-third, City tấn công cầu môn Liverpool (f0643, f0646 như §2). 5fps g0056–g0071: bóng từ biên phải vào chấm phạt đền; 1 đỏ goal-side sát carrier (E9).
- 46:45.6 (g0074): GK vàng đổ người trong cầu môn; 46:46.0 (g0076): GK nằm trong cầu môn, bóng không thấy (đã trong lưới, không phân giải được). Ăn mừng từ t≈46:46.8 ở 5fps (g0079+) / t=46:46 ở 1fps (f0647+). Giữa frame live cuối có bóng ở chân cầu thủ (46:45.0, g0071) và frame GK đổ người (46:45.6, g0074) KHÔNG có frame nào cho thấy tiếp xúc sút — cơ chế bàn thắng = BLANK, khớp phán quyết trước (lỗ dữ liệu 0,2s ở 1fps; ở 5fps lỗ vẫn còn ~0,6s không frame sút).
- Pressing trước bàn 2: E9 (T3, 46:43–46:45) + không có swarm nào. Rest defence trước bàn 2: BLANK tại thời điểm sút (xem §2).
- Replay bàn 2 ở t=47:40–47:49 (f0701–f0710): nhiều góc, bóng bổng vào vòng cấm, tranh chấp trên không (cầu thủ xanh tóc vàng + đỏ), bóng trong lưới ở f0706 (47:45) và f0710 (47:49), GK vàng #25 đổ người. Đây là bằng chứng mới ngoài cửa sổ live P2-3 (2776–2810) — xem §6.3. Chạm cuối cùng (đánh đầu của ai / chạm đỏ đổi hướng) = BLANK (không phân giải được trong replay).

## 4. Các mảnh duel / hành vi không đủ chuẩn episode (ghi để khỏi bỏ sót)

| t (video) | Mô tả | Vì sao không thành episode |
|---|---|---|
| 42:56 (f0417, 1 frame) | Liverpool #2 (lưng áo "GOMEZ 2") giằng co với City #11 ngoài bóng (bóng cách ~3m ở mép trái frame); #8 (lưng áo "SZOBOSZLAI 8") đi về phía bóng | Chỉ 1 frame cận xen giữa các frame rộng (f0416/f0418 live rộng, không thấy chuỗi); không phải press lên carrier (bóng không ở chân #11) |
| 45:17–45:19 (f0558–f0560) | Bóng lỏng giữa sân: cầu thủ City + Liverpool #22 chạy song song rồi cùng chậm lại, bóng nằm giữa hai người ở f0560 | Không có carrier (bóng lỏng), không ai thu hẹp khoảng cách lên carrier → KHÔNG phải T4 transition chase (thiếu điều kiện (a) + (c) của vòng 08 S1). Giống mẫu W5 đã phân xử (chạy song song rồi phân kỳ), không phải chase |
| 47:35 (f0696, 1 frame) | 1 xanh bám sau lưng carrier đỏ ở biên trái (Liverpool tấn công cầu môn City) | Chỉ 1 frame; frame sau (f0697) bóng đã đổi chủ sang xanh ở biên — không đủ chuỗi để ghi episode |
| 47:38 (f0699, 1 frame) | Góc sau cầu môn: GK xanh lá đổ người trong cầu môn, bóng ở gần vạch cầu môn | Ứng viên sút/cứu CHƯA CHỨNG MINH (tiếp xúc sút không phân giải, bóng chỉ là chấm trắng gần vạch; không có ăn mừng sau đó → không phải bàn thắng). Xử lý như P2-3 f4028: ghi tư thế, không gọi là dive/save thành fact |
| 44:07 (f0488, 1 frame) | Replay 1 cú sút của City (GK vàng đổ người, các đỏ #2/#8/#38 trong frame) | Là replay xen giữa các cutaway; pha gốc = BLANK (chưa xác định được là pha nào) — không dùng làm episode |
| 37:16–37:19 (f0057–f0060) | Góc sau cầu môn: GK vàng trong cầu môn, cầu thủ rải quanh vòng cấm | Góc không đọc được chiều sâu; replay hay live = BLANK — không đếm RD, không gán state |

## 5. Bảng nhãn phase theo lát cắt (file 87 §7)

Ký hiệu: (state_City, state_Liverpool). Mỗi đội đọc state từ dữ liệu chính mình; hai đội không bao giờ cùng phase state. Restart (ném biên, giao bóng) → BUILD-UP trước rồi mới switch. Tỉ số + thời gian = BLANK cho mọi switch (tỉ số thật và phút trận đều UNKNOWN; ví dụ 4-0 hiệp hai / 3-0 phút 80 không phải ngưỡng cứng, không gán vào trận này).

| Lát cắt (video t) | Cặp state | Lý do chuyển (file 87 §7) | Bằng chứng frame |
|---|---|---|---|
| 36:00–36:09 | — (cutaway: dugout, HLV, CĐV) | Không áp dụng | f0001–f0010 |
| 36:10–36:24 | (City FINAL-THIRD PRESENCE — mức lãnh thổ, Liverpool GOAL-SIDE SHAPE + T3 ở 36:16–36:19) | Không có switch trong lát cắt; T3 là hành vi trong shape, không phải switch state đội. Lý do khép vào = BLANK | f0011–f0025 (live rộng; f0021 có 1 cầu thủ City nằm sân, nguyên nhân UNKNOWN) |
| 36:25–36:43 | — (dừng trận + cutaway: trọng tài nói chuyện, cận mặt cầu thủ, HLV) | Không áp dụng | f0026–f0044 |
| 36:44–36:55 | CHƯA PHÂN LOẠI ĐƯỢC ở mức chuyền (chỉ ghi lãnh thổ: giữa sân → biên, duel 1v1 E2) | Không ghi switch — bóng không phân giải chắc ở frame rộng | f0045–f0056 |
| 36:56–37:06 | — (góc sau cầu môn f0057–f0060 + cutaway f0061–f0067) | Không áp dụng | f0057–f0067 |
| 37:07–38:04 | — (tình huống bóng chết: setup quanh vòng cấm; từ 38:00 là setup phạt đền, không gán state open-play) | Không áp dụng — bóng chết không phải state open-play theo file 87; loại bóng chết cụ thể vẫn chờ phân xử (xem §6.4) | f0068–f0125 + 5fps g0001–g0070 |
| 38:05–38:38 | — (ăn mừng bàn 1 + setup giao bóng f0159–f0160 + REPLAY bàn 1 f0161–f0172) | Không áp dụng — ăn mừng/replay loại khỏi live state. Restart sau bàn: Liverpool giao bóng → Liverpool BUILD-UP khi bóng lăn (cú giao bóng không quan sát được trong đoạn này vì replay xen vào) | f0126–f0179 |
| 38:39–39:54 | — (ăn mừng + cutaway HLV/cầu thủ) | Không áp dụng | f0180–f0195 |
| 39:55–39:57 | CHƯA PHÂN LOẠI ĐƯỢC (live rộng giữa sân, hai đội dàn đều) | Không ghi switch | f0236–f0238 |
| 39:58–40:02 | (City BACK-PRESSURE DEFENDING, Liverpool BACK-PRESSURE CARRY) | Switch vào cặp 1v1: lý do = BLANK (chuỗi cận bắt đầu khi presser đã ở sau lưng; carrier nhận bóng từ đâu = BLANK) — khớp P2-4 §3.4 | f0239–f0243 (chuỗi cận) |
| 40:03–40:08 | — (cutaway lưng áo "KHUSANOV 45" + cận mặt) | Không áp dụng | f0244–f0249 |
| 40:09–41:26 | CHƯA PHÂN LOẠI ĐƯỢC (live rộng giữa sân, hai đội dàn đều; spot-check f0281 40:40, f0393 42:32: không swarm, không press-out) | Không ghi switch | f0250–f0327 |
| 41:27–41:36 | (City FINAL-THIRD PRESENCE — mức lãnh thổ, Liverpool GOAL-SIDE SHAPE + back-pressure/duel E4) | Không phải switch state đội — E4 là hành vi trong shape/duel. Lý do = BLANK | f0328–f0337 |
| 41:37–41:51 | (City FINAL-THIRD PRESENCE — mức lãnh thổ, Liverpool GOAL-SIDE SHAPE + T5-ứng viên E5 ở 41:48–41:51) | Không phải switch state đội — E5 là hành vi trong shape. Lý do kẹp = BLANK | f0338–f0352 |
| 41:52–43:57 | CHƯA PHÂN LOẠI ĐƯỢC ở mức chuyền (lãnh thổ: giữa sân → final-third phải; mảnh duel f0417 42:56 không đổi state đội) | Không ghi switch | f0353–f0478 (f0478 là graphic FA Cup, loại ra) |
| 43:58–44:03 | — (duel 1v1 E7 ở mức hành vi, không gán state đội) | Không áp dụng | f0479–f0484 |
| 44:04–44:22 | — (cutaway + replay chưa xác định f0488 + cận mặt/HLV) | Không áp dụng | f0485–f0503 |
| 44:23–45:16 | CHƯA PHÂN LOẠI ĐƯỢC (live rộng giữa sân, dàn đều) | Không ghi switch | f0504–f0557 |
| 45:17–45:19 | — (bóng lỏng, không carrier — không gán state) | Không áp dụng | f0558–f0560 |
| 45:20–45:31 | — (cận cảnh Liverpool #22 phá bóng ở góc + cận mặt) | Không áp dụng | f0561–f0572 |
| 45:32–45:51 | CHƯA PHÂN LOẠI ĐƯỢC (live rộng; 45:52–45:55 chuyển sang lát dưới) | Không ghi switch | f0573–f0592 |
| 45:52–45:55 | (City FINAL-THIRD PRESENCE — mức lãnh thổ, Liverpool GOAL-SIDE SHAPE + T3 E8) | T3 là hành vi trong shape, không phải switch. Lý do khép vào = BLANK | f0593–f0596 |
| 45:56–46:15 | CHƯA PHÂN LOẠI ĐƯỢC (live rộng giữa sân → final-third) | Không ghi switch | f0597–f0616 |
| 46:16–46:29 | (Liverpool BUILD-UP, City — không đếm được shape lúc ném biên) | Restart: ném biên Liverpool #6 → Liverpool BUILD-UP trước rồi mới switch (luật phase file 87) | f0617–f0630 (cận cảnh ném biên) |
| 46:30–46:40 | CHƯA PHÂN LOẠI ĐƯỢC (live rộng giữa sân, hai đội dàn đều) | Không ghi switch | f0631–f0641 |
| 46:41–46:45 | (City FINAL-THIRD PRESENCE — mức lãnh thổ, Liverpool GOAL-SIDE SHAPE + T3 E9) | T3 là hành vi trong shape, không phải switch. Lý do khép vào = BLANK | f0642–f0646 + 5fps g0051–g0071 |
| 46:46–47:15 | — (ăn mừng bàn 2) | Không áp dụng | f0647–f0676 |
| 47:16–47:19 | — (setup giao bóng sau bàn 2) | Restart: Liverpool giao bóng → Liverpool BUILD-UP khi bóng lăn | f0677–f0680 |
| 47:20–47:39 | (Liverpool FINAL-THIRD PRESENCE — mức lãnh thổ, City GOAL-SIDE SHAPE — mức lãnh thổ, cầu môn City ở mép/ngoài frame nhiều frame) | Không ghi switch — chỉ ghi lãnh thổ (bóng không phân giải chắc, cầu môn ngoài frame) | f0681–f0700 (f0699 góc sau cầu môn: GK xanh đổ người, sút/cứu chưa chứng minh) |
| 47:40–47:49 | — (REPLAY bàn 2) | Không áp dụng — replay loại khỏi live state | f0701–f0710 |
| 47:50–47:57 | — (cutaway dugout/HLV) | Không áp dụng | f0711–f0718 |
| 47:58–48:00 | CHƯA PHÂN LOẠI ĐƯỢC (live rộng trở lại, 3 frame cuối đoạn) | Không ghi switch | f0719–f0721 |

## 6. Ứng viên mâu thuẫn (chờ quyết — KHÔNG tự lật phán quyết cũ)

### 6.1 T5-ỨNG VIÊN MẠNH — E5 (t=41:48–41:51, f0349–f0352)
- Nội dung: 2 presser Liverpool (#2 + #8) cùng kẹp 1 carrier City qua 3 frame liên tiếp (f0350–f0352), cả hai cùng ~0,5–1 thân người ở hai phía; carrier giữ bóng, kẹp thất bại.
- Mâu thuẫn với: P2-4 §2.2 (T5 = 0 case trong toàn bộ pass 1 + P2-4; "mọi lần đếm clamp đều = 0").
- Câu hỏi cho ba: E5 có tính là ca T5 đầu tiên không (ngưỡng "2 hậu vệ cùng áp sát một carrier trong cùng frame/frame kề" — E5 đủ 3 frame), hay T5 cần thêm điều kiện (ví dụ: kẹp phải đoạt được bóng / phải giữ ≥N frame / phải đo được 5m)? Nếu E5 được tính, catalog T5 đổi từ 0 → 1 (và E7-yếu có thể là ca thứ 2, xem 6.2).
- Không tự quyết: file này giữ E5 ở mức ỨNG VIÊN, không ghi T5 đã xác nhận vào bảng tổng kết chính thức.

### 6.2 T5-ỨNG VIÊN YẾU — E7 tại f0479 (t=43:58, 1 frame)
- Nội dung: tại f0479, #5 đỏ ở trước mặt carrier City #33 (~2 thân người) + #4 đỏ sau lưng (~1 thân người) — đủ chữ "2 người cùng áp sát trong cùng frame", nhưng #5 không khép vào mà rời khỏi duel ngay frame sau; pha đoạt bóng sau đó là tắc bóng solo của #4 (f0480–f0482); #6 chỉ tới khi carrier đã ngã.
- Mâu thuẫn với: cùng phán quyết T5 = 0 như 6.1 — nhưng ở mức yếu hơn E5 (chỉ 1 frame, không có hội tụ).
- Câu hỏi cho ba: 1 frame "cùng áp sát" có đủ tính là T5 không, hay cần ≥2 frame liên tiếp như E5? Nếu ngưỡng là 1 frame thì E7 cũng là ca T5; nếu ngưỡng là ≥2 frame thì chỉ E5 đủ.
- Ghi chú thêm: cùng mẫu "1 frame 2 người gần carrier rồi solo tackle" xuất hiện ở E2/f0051 (t=36:50: #5 + #4 gần carrier #21, 1 frame, rồi bóng chuyển sang #33 và chỉ #4 tiếp tục). Nếu ba chốt ngưỡng 1 frame thì E2/f0051 cũng là ứng viên T5 thứ ba. File này KHÔNG tự chốt ngưỡng — liệt kê cả ba để ba quyết một lần.

### 6.3 REPLAY BÀN 2 t=47:40–47:49 (f0701–f0710) — bằng chứng mới ngoài cửa sổ live
- Nội dung: replay nhiều góc của bàn 2 — bóng bổng vào vòng cấm, tranh chấp trên không (cầu thủ xanh tóc vàng + 1 đỏ), bóng trong lưới ở f0706 (47:45) và f0710 (47:49), GK vàng #25 đổ người. Bàn 2 là bàn City duy nhất trong khoảng 46:46–47:40 (bàn tiếp theo ở t≈3155, ngoài đoạn), nên replay này chỉ có thể là của bàn 2.
- Mâu thuẫn với: phán quyết "bàn 2 KHÔNG có shot frame — lỗ dữ liệu, không suy cơ chế" (P2-3 §3.2 + brief giao việc). Phán quyết đó chỉ xét cửa sổ live 2776–2810, chưa xét replay ở 2860–2869 (nằm trong đoạn này).
- Câu hỏi cho ba: replay t=2860–2869 có tính là "shot frame" cho bàn 2 không? Lưu ý: ngay cả khi tính, cơ chế vẫn CHƯA ĐỦ để kết luận chạm cuối (đánh đầu của cầu thủ xanh / chạm đỏ đổi hướng đều không phân giải được — chỉ biết bóng tới bằng đường bổng, có tranh chấp trên không, rồi bóng trong lưới). File này KHÔNG tự lật phán quyết "không có shot frame", chỉ ghi replay là bằng chứng mới chờ quyết.
- Hệ quả nếu ba chấp nhận replay: bàn 2 có thêm mô tả "bóng bổng vào vòng cấm + tranh chấp trên không + bóng trong lưới (f0706/f0710)"; scorer vẫn HIGH-by-celebration (KHÔNG frame-proven ở mức người chạm cuối).

### 6.4 SETUP PHẠT ĐỀN BÀN 1 ở 5fps — bằng chứng mới cho loại bóng chết
- Nội dung: 5fps quanh bàn 1 (g0051–g0070) cho thấy: bóng trên chấm phạt đền, cầu thủ hai đội ngoài vòng cấm/vòng cung (không có hàng rào), GK vàng trên vạch cầu môn, cầu thủ City chạy đà và sút ở ~38:03.4–38:03.6, GK đổ người, bóng vào lưới.
- Mâu thuẫn với: P2-3 giữ loại bóng chết bàn 1 là POST-DEAD-BALL-UNKNOWN (chưa phân xử, chờ ba quyết có đếm vào tỉ lệ set-piece không).
- Câu hỏi cho ba/P2-5: với bằng chứng 5fps này, bàn 1 có được phân xử là "bàn từ phạt đền" không (và có đếm vào tỉ lệ set-piece không)? File này KHÔNG tự đổi nhãn — giữ POST-DEAD-BALL-UNKNOWN cho tới khi có quyết.
- Ghi chú: đây là bằng chứng từ 5fps do brief giao việc yêu cầu trích quanh bàn — không phải frame live 1fps mới; P2-3 chỉ xét 1fps nên chưa thấy.

### 6.5 T2-ỨNG VIÊN — E4 (t=41:27–41:36) — câu hỏi ngưỡng frame rộng vs frame cận
- Nội dung: back-pressure 3 frame rộng liên tiếp (f0328–f0330, đỏ sát sau lưng carrier xanh) + 2 frame cận (f0335–f0336, đỏ bám sau lưng #42). Ngưỡng P2-4 cho T2 là "≥3 frame CẬN liên tiếp" — phần cận chỉ có 2 frame, phần rộng có 3 frame nhưng là frame rộng.
- Câu hỏi cho ba: ngưỡng T2 có chấp nhận frame rộng không (nếu có, E4 đủ chuẩn: 3 rộng + 2 cận, tổng 5 frame bám sau lưng, dispossession = 0), hay bắt buộc ≥3 frame cận liên tiếp (nếu vậy, E4 vẫn chỉ là ứng viên)? Có phải hai đoạn (rộng + cận) là cùng một pha bóng không cũng cần ba quyết (số áo ở đoạn rộng không đọc được).
- Không mâu thuẫn với ca T2 đã xác nhận (E3 = P2-4, khớp hoàn toàn) — E4 chỉ là ứng viên mới.

### 6.6 Không có mâu thuẫn khác
- Không tìm thấy ứng viên T4 đủ chuẩn (mẫu chạy song song 45:17–45:19 thiếu carrier + thu hẹp khoảng cách; ứng viên f3004–f3005 của P2-4 không nằm trong đoạn này). Không tìm thấy T1 (approach một phía rồi lùi) hay T6 (press-out/swarm) nào trong đoạn.
- 3 điểm đã phân xử ở P2-4 §7 (gesture t≈5110 là của City; W5 là chạy song song rồi phân kỳ, không phải chase; carrier W4 là #22, presser không gán Khusanov) — không có frame nào trong đoạn này thuộc các mốc đó, không phát sinh bằng chứng ngược. Riêng W5: mẫu 45:17–45:19 trong đoạn này KHỚP với phân xử W5 (chạy song song, không phải chase), không ngược.

## 7. BLANK / không đếm được — danh sách chốt

1. Nguyên nhân trigger của mọi episode (E1–E9) = BLANK (không thấy tín hiệu khởi phát).
2. Khoảng cách presser–carrier bằng mét = BLANK toàn đoạn (không hiệu chuẩn được ở 360p/1fps; chỉ ghi định tính theo thân người).
3. Tốc độ đóng (m/s), tốc độ chạy/sprint = BLANK (1fps không đo tốc độ; 5fps quanh bàn chỉ dùng để catalog, không đo tốc độ).
4. T1 = 0 episode; T4 đủ chuẩn = 0; T6 (press-out/swarm) = 0; T5 đã xác nhận = 0 (chỉ có ứng viên §6.1–6.2).
5. RD-(a) của City tại thời điểm sút của cả 2 bàn = BLANK (bàn 1: phạt đền + final-third crop; bàn 2: final-third crop). RD-(b) của City tại thời điểm sút = không áp dụng (City tấn công); không có cú sút nào của Liverpool được chứng minh trong đoạn nên RD-(b) phòng ngự cũng BLANK.
6. Rest-defence arrival time = BLANK (không có episode hậu vệ chạy về vùng sút).
7. Cơ chế bàn 2 = BLANK ở cửa sổ live (không frame sút); chạm cuối trong replay 2860–2869 cũng BLANK (xem §6.3).
8. Loại bóng chết bàn 1 = POST-DEAD-BALL-UNKNOWN (chờ ba/P2-5; bằng chứng 5fps xem §6.4).
9. Từng đường chuyền trong đoạn: class file 61 = BLANK (bóng không phân giải chắc ở frame rộng; đường cuối vào vòng cấm bàn 2 chờ quyết CROSS của ba).
10. Flag file 54 cho mọi sự kiện = BLANK (video không cho expectation, xG, xGoT hay denominator nào).
11. Tỉ số thật tại mỗi thời điểm, phút trận, vị trí giờ nghỉ = UNKNOWN. Lý do chuyển phase nhóm tỉ số + thời gian = BLANK cho mọi switch.
12. Tên cầu thủ: KHÔNG gán tên nào mới (chỉ ghi số áo đọc được + chữ lưng áo như "VIRGIL 4", "GOMEZ 2", "SZOBOSZLAI 8", "KERKEZ 6", "M. SALAH 11", "KHUSANOV 45" ở dạng ghi nhận dạng chữ; scorer các bàn vẫn HIGH-by-celebration, chưa frame-proven).
13. Người nhận thẻ (nếu có) trong các tình huống dừng trận 36:25–36:43, 44:04+ = UNKNOWN (không thấy thẻ nào trong các frame đã đọc; không ghi "không có thẻ").
14. Nguyên nhân cầu thủ City nằm sân f0021 (36:20) và f0050 (36:49) = UNKNOWN (không thấy pha phạm lỗi rõ trong frame; có phải cùng một cầu thủ = BLANK).
15. Khoảng giữa các cửa sổ live (cutaway/replay xen kẽ) = chưa quan sát. Không nối các lát cắt thành một pha bóng hay một chuỗi nguyên nhân (đặc biệt không nối replay 38:40 với live 38:00, không nối replay 47:40 với live 46:41).
16. GK dive/save ở f0699 (47:38) = CHƯA XÁC NHẬN (chỉ ghi tư thế đổ người; xem §4).
17. Replay f0488 (44:07) là của pha nào = BLANK.

## 8. Đếm file và phạm vi ghi

- File duy nhất viết trong hạng mục này: `segments/seg-04.md` (file này). Frames: 721 frame 1fps (f0001–f0721, trong đó 11 frame f0711–f0721 trích bù) + 150 frame 5fps bàn 1 + 150 frame 5fps bàn 2, tất cả trong `segments/frames-04/` (+ 2 thư mục con `g1-5fps/`, `g2-5fps/`).
- Không sửa file nào khác. Không tách frame cho đoạn khác. Các phán quyết đã có được tái dùng nguyên trạng; mọi điểm mới đều ghi ở mức ỨNG VIÊN chờ quyết (§6), không tự lật.
- Số frame live rộng đã kiểm tra ở mức sheet: 721 frame 1fps (toàn đoạn, qua 37 sheet) + kiểm tra full-res ~70 frame chốt (các chuỗi duel, 2 bàn ở 5fps, snapshot RD, spot-check giữa sân).
