# Segment 05 — t=48:00–60:00 (giây video 2880–3600) — pressing + rest defence

- PROVISIONAL — ☐ Not done (chưa qua LAP-10X, chưa qua audit theo vòng, chưa qua QC độc lập, không ghi green_bug_free).
- Nguồn video duy nhất: `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, 25fps, KHÔNG scorebug ở live feed, KHÔNG đồng hồ trận đấu). Mọi timestamp là GIÂY VIDEO, ghi dạng t=MM:SS, KHÔNG BAO GIỜ đổi ra phút trận. Tỉ số chung cuộc UNKNOWN; vị trí half-time UNKNOWN.
- Frames: `segments/frames-05/` — 721 frame 1fps, tên file = GIÂY VIDEO tuyệt đối (f2880.jpg = giây 2880 … f3600.jpg = giây 3600; f3600 đã trích bù vì đợt trước thiếu, không trích lại frame đã có) + 155 frame 5fps quanh bàn 3 (`g3-5fps/`, t=3140.0–3170.8; thư mục đã có sẵn nhưng RỖNG nên trích bù toàn bộ, không phải tái dùng) + 150 frame 5fps quanh bàn 4 (`g4-5fps/`, t=3571.0–3600.8; thư mục đã có sẵn nhưng RỖNG nên trích bù toàn bộ). Tổng 1026 frame.
- Ground truth giữ nguyên: 4 bàn đều của City ở t≈2286, 2806, 3155, 3586 (video order). Scorer bàn 1, 2, 4 = Haaland ở mức HIGH-by-celebration (KHÔNG frame-proven). Bàn 3 scorer HIGH-by-celebration #42 SEMENYO (KHÔNG frame-proven). Bàn 2 và bàn 3 KHÔNG có shot frame ở cửa sổ live (lỗ dữ liệu, chỉ 0,2s giữa frame live cuối và frame ăn mừng đầu) — không suy cơ chế từ frame không có. GHI CHÚ ĐO LẠI (§3.1): ở 5fps, bàn 3 kẹp giữa g0067 (3153.2, live cuối) và g0068 (3153.4, ăn mừng đầu) — tức ~3153.3, chênh ~1,7s so với t≈3155 trong brief giao việc; 1fps cũng kẹp giữa f3153 (live cuối) và f3154 (ăn mừng đầu). File này ghi thời điểm bàn 3 theo frame đo được (~52:33), không tự sửa ground truth t≈3155.
- Luật chung (theo WORKER-BRIEF + P2-4): chỉ ghi điều thấy trong frame; cutaway (HLV, CĐV, cận cảnh mặt, replay, ăn mừng) và số liệu trên board quảng cáo KHÔNG phải dữ liệu trận đấu — loại khỏi state live. Số áo chỉ ghi khi đọc chắc, không đọc được thì ghi role + "số áo không đọc được", KHÔNG đoán tên (chữ trên lưng áo đọc được thì ghi nhận dạng chữ, không gán tên cầu thủ). Khoảng cách mét = BLANK (không hiệu chuẩn được ở 360p/1fps); tốc độ đóng = BLANK. Mọi số đếm là ĐẾM THẬT từ frame, ghi rõ frame/timestamp. Thiếu = BLANK, không ghi 0.
- Hướng tấn công trong file này ghi theo CẦU MÔN bị tấn công, nhận dạng bằng màu áo thủ môn (GK vàng #25 = cầu môn Liverpool; GK xanh lá #1 TRAFFORD = cầu môn City). KHÔNG ghi "trái/phải sân" làm địa lý sân — cùng một cầu môn xuất hiện ở cả phía trái lẫn phía phải frame ở các góc máy khác nhau trong đoạn (vd cầu môn Liverpool lúc ở phía trái frame f2916, lúc ở phía phải frame f3285), nên "trái/phải" chỉ ghi trong ngoặc làm vị trí trong frame, không phải hướng sân.

## 0. Tóm tắt

- 4 episode trong catalog (E1–E4): T3 = 2 (E3 ngay trước bàn 3, E4 ngay trước bàn 4), T1 = 1 (E2), T2 = 0 đã xác nhận nhưng có 1 ỨNG VIÊN (E1, cùng câu hỏi ngưỡng như seg-04 E4), T5 = 0 đã xác nhận nhưng có 1 ỨNG VIÊN yếu (f3115–f3116, xem §6.2). T4 đủ chuẩn = 0 (W5 giữ nguyên nhãn "chạy song song rồi tách ra", kiểm chứng lại khớp — xem §6.6). T6 (press-out/swarm) = 0.
- Rest defence trước bàn 3: tại frame live cuối g0067 (3153.2) Liverpool goal-side ≈ 2 + GK (ƯỚC, tin cậy thấp — bóng không phân giải chắc); RD-(b) ≈ 2 (ƯỚC, tin cậy thấp); tại thời điểm sút = BLANK (không có shot frame ngay cả ở 5fps). Trước bàn 4: tại g0075 (3585.8, ngay trước sút) Liverpool goal-side ≈ 4 + GK; RD-(b) ≈ 1 (ƯỚC, tin cậy thấp); bàn 4 CÓ shot frame (g0074–g0075 + GK vàng đổ người f3586).
- 4 ứng viên/bằng chứng mới chờ quyết (§6): T2-ứng viên E1 (ngưỡng frame rộng, như seg-04 E4), T5-ứng viên yếu f3115–f3116 (ngưỡng 1–2 frame, như seg-04 E7), replay bàn 3 t=53:20–53:39 (cơ chế GK vàng làm rơi bóng → bóng lỏng → #42 đá bồi, chạm cuối vẫn BLANK), replay t=56:51–56:53 (bóng bổng qua đầu GK vàng vào lưới — ứng viên replay bàn 2 lần thứ hai, khớp profile bàn 2, không khớp bàn 3 hay bàn 1).
- Không có ứng viên T4/T5/T6 nào đủ chuẩn mới ngoài 2 ứng viên yếu trên; không có bằng chứng ngược phán quyết W5.

## 1. Catalog episode pressing

Ký hiệu: "episode" = chuỗi frame liên tiếp đủ ngưỡng đếm (P2-4 §2). "Ứng viên" = chưa đủ ngưỡng, không ghi thành episode đã xác nhận. Trigger = BLANK cho mọi episode (không frame nào cho thấy tín hiệu khởi phát; không viết "vì X nên press").

| Mã | t (video) | Đội pressing | Mã T | Trigger | Số người pressing + frame đếm | Khoảng cách định tính | Kết quả | Sau 5–8s không đoạt được bóng |
|---|---|---|---|---|---|---|---|---|
| E1 | 48:36–48:38 (f2916–f2918) | Liverpool (đỏ) | T2-ỨNG VIÊN (mạnh như seg-04 E4 — chờ quyết ngưỡng, xem §6.1) | BLANK | 1 người: 1 đỏ bám sau/bên carrier City qua 3 frame rộng liên tiếp (f2916: đỏ ~1 thân người sau/bên phải carrier; f2917: ~1,5 thân người sau lưng; f2918: ~1 thân người sau/bên). Không có frame cận nào trong chuỗi. Presser thứ hai = 0 | Sát sau/bên (~1–1,5 thân người) | Dispossession = 0 (carrier giữ bóng qua f2918); không tắc bóng nào phân giải rõ | 48:44–48:47 (f2925–f2928): live rộng giữa sân, hai đội dàn đều, presser đã tụt lại (gap ~2 thân người từ f2919), không thấy tiếp tục đuổi |
| E2 | 49:20–49:23 approach + duel 49:23–49:30 (f2960–f2970) | Liverpool (đỏ) | T1 | BLANK | 1 người: 1 đỏ tiếp cận carrier City ở biên phải (khu vực phòng ngự của City, cầu môn City ở cuối sân phải trong frame, GK xanh lá trong cầu môn) từ phía trong sân, theo một hướng duy nhất: f2960 ~3–4 thân người → f2962 ~2 thân người → f2963 tiếp xúc. Các đỏ còn lại giữ shape (rải giữa sân, không ai kẹp vào). Sau tiếp xúc là duel 1v1 ở biên tới f2970 | Approach: ~2–4 thân người, thu hẹp dần; duel: sát người, giằng co | Bóng lỏng ở f2963 (bóng rời khỏi cặp đấu, lăn vào trong sân, cách cặp ~2–3 thân người); duel giằng co tiếp tới f2970; không có pha đoạt bóng sạch nào phân giải rõ | 49:28–49:31: vẫn trong duel biên (f2966–f2970 cặp đấu còn giằng co); sau đó là cận cảnh + replay duel (f2972–f2988), không thấy tiếp tục đuổi; live trở lại f2989+ là giữa sân dàn đều, không press |
| E3 | 52:32.6–52:33.2 (5fps g0064–g0067) | Liverpool (đỏ) | T3 (ngay trước bàn 3) | BLANK | 1 người: 1 đỏ goal-side sát carrier City ở mép vòng cấm (g0064: ~1 thân người; g0067: ~1 thân người, phía goal-side). Cụm đỏ vẫn nén goal-side (xem §2). Bóng KHÔNG phân giải chắc ở 5fps (vị trí bóng suy từ carrier). Bối cảnh: từ g0050 (52:29.8) carrier xanh đã di chuyển dọc mép trên vòng cấm với 1 đỏ goal-side ~1–2 thân người theo kèm, nhưng có phải cùng 1 cặp đỏ–xanh suốt chuỗi = BLANK (camera lia, không đọc được số áo) nên episode chỉ ghi hẹp g0064–g0067 | Sát người, goal-side (~1 thân người) | Carrier giữ bóng tới frame live cuối g0067 (3153.2); bàn 3 theo sau ở ~52:33.4 (ăn mừng từ g0068) — nhưng cơ chế sút = BLANK (không frame nào cho thấy tiếp xúc sút ngay cả ở 5fps; xem §3.1). Không ghi "khép vào thất bại" thành nguyên nhân bàn thắng | 52:38–52:41: ăn mừng — không có live state |
| E4 | 59:44.8–59:45.8 (f3585 + 5fps g0070–g0075) | Liverpool (đỏ) | T3 (ngay trước bàn 4) | BLANK | 1 người: 1 đỏ goal-side sát shooter City ở mép phải vòng cấm (~1 thân người qua 4 frame 5fps g0070–g0075 + f3585; cụm đỏ vẫn nén goal-side). Bối cảnh: ở g0068–g0070 (59:44.4–59:44.8) có 1 đỏ khác goal-side sát 1 carrier xanh khác ở mép trái vòng cấm (~1 thân người, chỉ 0,4s) — ghi là mảnh ở §4, không gộp vào episode này (khác carrier, khác presser; bóng chuyển từ trái sang phải hộp giữa f3584 và f3585, class đường chuyển = BLANK) | Sát người, goal-side (~1 thân người) | Shooter sút (shot frame g0074–g0075: tư thế sút + GK vàng đổ người ở f3586), bàn 4 theo sau. Không ghi "khép vào thất bại" thành nguyên nhân bàn thắng | 59:51–59:54: ăn mừng — không có live state |

Ghi chú E2 (ranh giới T1 vs duel): phần approach (f2960–f2962, 3 frame rộng, một hướng, phần còn lại giữ shape) đủ chữ T1 theo P2-4 §2; phần sau tiếp xúc là duel 1v1 ở biên (kiểu seg-04 E2/E7 "chưa xếp" nếu xét riêng). File này ghi cả chuỗi là 1 episode T1 vì approach quan sát được trước tiếp xúc, và ghi rõ điểm chuyển ở f2963 — không tách duel thành episode riêng.

## 2. Bảng snapshot rest defence RD-(a)/(b)

Định nghĩa theo P2-3: RD-(a) = số người goal-side thấy được; RD-(b) = số người trong lane sút/bọc lót (chỉ có ý nghĩa khi đối phương đe dọa sút vào cầu môn bị tấn công; khi City tấn công thì ghi số goal-side của Liverpool — số của PHÍA PHÒNG NGỰ). Ngoài frame = UNKNOWN. Số "visible" chỉ là số đếm được trong frame, KHÔNG phải số cầu thủ trên sân. Cầu môn nhận dạng bằng màu áo GK (vàng = Liverpool, xanh lá = City).

| Lát cắt (video t) | Hướng tấn công | City visible | RD-(a) phía phòng ngự goal-side | RD-(b) làn sút/bọc lót | Ghi chú |
|---|---|---|---|---|---|
| f2890 (48:10) — live trở lại sau bàn 2 | City → cầu môn Liverpool (GK vàng, ở phía phải frame) | ~6 | không áp dụng (City tấn công) — đối chiếu: Liverpool goal-side ~6 + GK | không áp dụng | Presence, chưa có shot-threat |
| f2960 (49:20) — E2 bắt đầu | Liverpool → cầu môn City (GK xanh lá, ở phía phải frame) | ~5 | ~1 + GK (ƯỚC, tin cậy thấp: chỉ 1 xanh phân giải rõ giữa bóng và cầu môn) | BLANK (không có sút nào chứng minh được) | Ball ở biên phải khu vực phòng ngự City |
| f3000 (50:00) — W5 | Bóng lỏng giữa sân, không carrier rõ | ~5 | không áp dụng (không đội nào đe dọa cầu môn) | không áp dụng | Xem §6.6 |
| g0067 5fps (52:33.2) — frame live cuối trước bàn 3 | City → cầu môn Liverpool (GK vàng, ở phía trái frame) | ~4 trong/ven vòng cấm | Liverpool ≈ 2 + GK (ƯỚC, tin cậy thấp: bóng không phân giải chắc, vị trí bóng suy từ carrier giả định ở mép phải vòng cấm) | ≈ 2 (ƯỚC, tin cậy thấp, cùng lý do) | Tại thời điểm sút = BLANK (không có shot frame) |
| f3285 (54:45) — presence | City → cầu môn Liverpool (GK vàng, ở phía phải frame) | ~5–6 ven vòng cấm | Liverpool ~5–6 + GK | không áp dụng (bóng BLANK, chưa có shot-threat) | Presence, không episode press |
| f3356 (55:56) — presence | City → cầu môn Liverpool (GK vàng, ở phía trái frame) | ~4 ven vòng cấm | Liverpool ~5 + GK | không áp dụng (bóng BLANK, chưa có shot-threat) | Presence, không episode press |
| f3472 (57:52) — Liverpool vào 1/3 cuối | Liverpool → cầu môn City (GK xanh lá, ở phía phải frame) | ~5 | ~5 + GK (xanh goal-side thấy được) | BLANK (bóng lỏng gần chấm phạt đền, chưa có shot-threat chứng minh được) | Cú sút Liverpool sau đó chỉ thấy ở replay f3488–f3499 (xem §3.3) |
| g0075 5fps (59:45.8) — ngay trước sút bàn 4 | City → cầu môn Liverpool (GK vàng, ở phía trái frame) | ~5 ven vòng cấm | Liverpool ≈ 4 + GK (đỏ ở (340,140) sát shooter + 3 đỏ ở (230,175)/(245,215)/(255,215) giữa bóng và cầu môn) | ≈ 1 (ƯỚC, tin cậy thấp: chỉ presser sát shooter nằm trong lane sút suy từ vị trí shooter) | Bàn 4 CÓ shot frame (g0074–g0075 + GK đổ người f3586) |

Đọc bảng đúng cách: RD-(a) của phía phòng ngự tại thời điểm sút của bàn 3 = BLANK (không có shot frame); của bàn 4 ≈ 4 + GK tại g0075 (ngay trước sút). RD-(b) cả hai bàn đều chỉ ở mức ƯỚC tin cậy thấp (bóng không phân giải chắc ở bàn 3; lane sút suy từ vị trí shooter ở bàn 4).

## 3. Hai bàn thắng trong đoạn

### 3.1 Bàn 3 (t≈52:33 đo từ frame; brief giao việc ghi t≈3155) — KHÔNG có shot frame (live + 5fps)

- 52:00–52:19: cận cảnh cầu thủ xanh #42 (f3120), cận mặt (f3121–f3122), rồi dugout dài (f3123–f3139, HLV City) — cutaway, loại khỏi live state.
- 52:20–52:22: dugout tiếp (f3140–f3141). Live trở lại từ g0013 5fps (3142.4) / f3142 1fps: City ở final-third, tấn công cầu môn Liverpool (GK vàng).
- 52:29.8–52:33.2 (5fps g0050–g0067): City di chuyển dọc mép trên vòng cấm Liverpool; 1 đỏ goal-side theo kèm carrier xanh ~1–2 thân người (xem E3 + bối cảnh §1). g0061 (52:32.0)–g0067 (52:33.2): carrier xanh ở mép phải vòng cấm, đỏ goal-side sát ~1 thân người, GK vàng trên vạch cầu môn.
- 52:33.2 → 52:33.4: g0067 (live cuối, cầu thủ còn đang đá) → g0068 (cận cảnh ăn mừng #42, quần đọc được "42"). Giữa hai frame 5fps kề nhau (0,2s) KHÔNG có frame nào cho thấy tiếp xúc sút hay bóng bay — cơ chế bàn thắng = BLANK ở cửa sổ live, khớp phán quyết trước (lỗ dữ liệu 0,2s ở 1fps; ở 5fps lỗ vẫn còn ~0,2s không frame sút). 1fps cũng kẹp giữa f3153 (live cuối) và f3154 (ăn mừng đầu).
- Ghi chú thời điểm: brief giao việc ghi bàn 3 ở t≈3155; frame đo được kẹp bàn ở ~3153.2–3153.4. Chênh ~1,7s — file này ghi theo frame đo được và giữ nguyên ground truth t≈3155 ở đầu file (xem như xấp xỉ), không tự sửa ground truth. Scorer vẫn HIGH-by-celebration #42 (KHÔNG frame-proven ở mức chạm cuối — xem §6.3: replay cho thấy bóng có thể tự lăn vào lưới sau khi GK làm rơi).
- Pressing trước bàn 3: E3 (T3, 52:32.6–52:33.2) + không có swarm nào. Rest defence trước bàn 3: xem §2 (g0067).
- Replay bàn 3 ở t=53:20–53:39 (f3200–f3219): nhiều góc — xem §6.3 (bằng chứng mới chờ quyết).

### 3.2 Bàn 4 (t≈59:46, video 3586) — CÓ shot frame ở 5fps + 1fps

- 59:37–59:38 (f3577 + 5fps g0034–g0037): tắc bóng trượt của đỏ ở giữa sân trái, bóng lỏng, City giữ bóng và triển khai tiếp (xem §4). Không phải episode pressing — là duel tắc bóng.
- 59:40–59:44 (live rộng f3580–f3584 + 5fps g0061–g0067): City vào final-third, tấn công cầu môn Liverpool (GK vàng). g0068–g0070 (59:44.4–59:44.8): 1 đỏ goal-side sát 1 carrier xanh ở mép trái vòng cấm (~1 thân người, 0,4s — mảnh §4).
- 59:44.8–59:45.8 (f3585 + 5fps g0070–g0075): bóng chuyển sang mép phải vòng cấm (class đường chuyển = BLANK); 1 đỏ goal-side sát shooter xanh ~1 thân người (E4). g0074 (59:45.6)–g0075 (59:45.8): shooter ở tư thế sút, đỏ sát bên — đây là shot frame (tiếp xúc sút không phân giải chắc ở 360p, nhưng tư thế sút + diễn biến sau là đủ để ghi là shot frame, khác bàn 2/bàn 3 hoàn toàn không có frame sút).
- 59:46.0 (f3586, 1fps): GK vàng đổ người sang phải trong cầu môn (bóng ở gần vạch cầu môn, không phân giải chắc đã qua vạch chưa). 59:47.0 (g0081 5fps): cầu thủ hai đội giơ tay (phản ứng sau bàn); 59:49 (f3589): cận cảnh ăn mừng Haaland. Scorer = Haaland HIGH-by-celebration (KHÔNG frame-proven ở mức người sút — số áo shooter không đọc được ở g0074–g0075).
- Pressing trước bàn 4: E4 (T3, 59:44.8–59:45.8) + không có swarm nào. Rest defence trước bàn 4: xem §2 (g0075: ≈ 4 + GK; RD-(b) ≈ 1 ước).
- Sau bàn 4, đoạn kết thúc giữa lúc ăn mừng (f3600 = cận cảnh nhóm ăn mừng Haaland).

### 3.3 Cú sút của Liverpool + GK xanh đổ người — chỉ thấy ở replay t=58:08–58:15 (f3488–f3499)

- Live trước đó: 57:40–57:56 (f3460–f3475) Liverpool vào final-third phải (cầu môn City, GK xanh lá), City goal-side shape (f3472: ~5 xanh + GK); 57:56–57:59 cận cảnh cầu thủ đỏ (f3476–f3479). Thời điểm sút live không có frame rộng — bóng lỏng/không phân giải chắc ở f3472, RD-(b) tại thời điểm sút = BLANK.
- Replay f3488–f3499: cầu thủ đỏ (số trên quần đọc được "11" ở f3489 — không gán tên) sút; f3492 (58:12): GK xanh lá đổ người hết cỡ, bóng ở ngay găng tay; f3494 (58:14): góc sau cầu môn, GK xanh đã đứng dậy, không thấy bóng trong lưới; không có ăn mừng Liverpool sau đó → KHÔNG phải bàn thắng. Cứu thua hay bóng đi chệch = BLANK (không phân giải được bóng sau găng tay ở f3492). Ghi nhận: đây là cú sút trúng đích (hoặc suýt trúng đích) duy nhất của Liverpool được chứng minh trong đoạn — bằng replay, không phải live.
- Hệ quả: không có episode pressing nào gắn với pha này (live không thấy presser khép vào shooter trước cú sút; bóng lỏng ở f3472).

## 4. Các mảnh duel / hành vi không đủ chuẩn episode (ghi để khỏi bỏ sót)

| t (video) | Mô tả | Vì sao không thành episode |
|---|---|---|
| 50:08–50:11 (f3008–f3011) | Liverpool tấn công cầu môn City (GK xanh lá, phía phải frame): 1 cầu thủ xanh nằm sân trong vòng cấm ở f3010–f3011 (tay dang), 1 đỏ đứng gần, 1 đỏ khác giơ tay khiếu nại (f3011); bóng ở gần biên phải (~545,230). Sau đó là cận cảnh đỏ khiếu nại + trọng tài nói chuyện với Jones 17 (f3012–f3015), HLV Slot (f3016–f3019), replay pha va chạm (f3022–f3025: xanh nhận bóng rồi trượt ngã, đỏ ở gần) | Không phải pressing (không có presser thu hẹp khoảng cách lên carrier) — là tình huống cầu thủ ngã + khiếu nại trong vòng cấm. Có phạm lỗi/phạt đền hay không = BLANK (không thấy trọng tài chỉ tay vào chấm, không thấy thẻ trong các frame này). Pha gốc của replay f3022–f3025 là chính pha này (f3008–f3011) |
| 51:55–51:56 (f3115–f3116) | 2 đỏ gần carrier xanh ở giữa sân/final-third trái: f3115 đỏ A ~1,5 thân người + đỏ B ~2,5 thân người; f3116 đỏ A ~1,5 + đỏ B ~2 thân người; f3117 carrier thoát sang trái, 1 đỏ đuổi sau ~3 thân người, không thu hẹp | Không hội tụ thành kẹp (không đỏ nào vào <1 thân người; carrier thoát) — ghi là T5-ỨNG VIÊN yếu ở §6.2, không phải episode |
| 55:20–55:23 (f3320–f3322) | Cận cảnh: cầu thủ xanh #10 cầm bóng, 2 đỏ #4 (lưng áo "VIRGIL 4") + #6 chạy sau lưng ~3–4 thân người; f3320 bóng lỏng, xanh chạy qua bóng | Là REPLAY chèn giữa live rộng (f3319 giữa sân → f3324 final-third trái, không nối được pha) — pha gốc = BLANK, không catalog thành episode live. Ghi nhận: nếu là live thì đây là ứng viên T2 (2 người bám sau lưng, không sát); nhưng vì là replay chưa xác định được pha gốc nên không dùng |
| 55:24–55:31 (f3324–f3330) | Cận cảnh #42 (f3327) + xanh #10 quỳ gối rồi đứng dậy (f3328–f3330) | Replay/ăn mừng lại của bàn 3 (không phải live mới) — loại khỏi live state |
| 54:34 (f3274, 1 frame) | 1 cầu thủ xanh giơ 2 tay (tư thế khiếu nại) ở ven vòng cấm Liverpool; bóng ở gần biên phải (~440,265) | Chỉ 1 frame; khiếu nại cái gì = BLANK; không phải pressing |
| 56:38 (f3398, 1 frame) | Camera giữ khung vòng cấm Liverpool TRỐNG (GK vàng trong cầu môn, không cầu thủ nào trong frame ngoài 1 steward ở mép dưới) | Không có cầu thủ/bóng để đếm — không gán state (nhiều khả năng là lúc dừng trận chờ phát bóng, nhưng loại dừng = BLANK) |
| 56:46–56:53 (f3406–f3413) | Khối replay: f3406–f3407 cụm cầu thủ trong vòng cấm cầu môn City (GK xanh lá) — pha gốc BLANK; f3408–f3410 góc rộng; f3411–f3413 góc sau cầu môn Liverpool: GK vàng #25 nhảy lên bắt bóng bổng (f3412), bóng trong lưới (f3413) | Replay, loại khỏi live state. Phần f3411–f3413 xem §6.4 (ứng viên replay bàn 2 lần thứ hai). Phần f3406–f3407 không gán vào bàn nào |
| 59:37–59:38 (f3577 + 5fps g0034–g0037) | Đỏ trượt tắc bóng ở giữa sân trái, cả đỏ lẫn xanh đều ngã, bóng lỏng (~165,270), 1 xanh khác ở gần bóng (~200,255) nhận bóng tiếp tục triển khai | Duel tắc bóng 1v1, không phải approach press (không có chuỗi tiếp cận trước đó) — ghi là mảnh, không phải episode. Kết quả: City giữ bóng, bàn 4 theo sau 8s nhưng KHÔNG ghi quan hệ nhân quả |
| 59:44.4–59:44.8 (5fps g0068–g0070) | 1 đỏ goal-side sát 1 carrier xanh ở mép trái vòng cấm (~1 thân người), chỉ 0,4s (2–3 frame 5fps) rồi bóng chuyển sang phải hộp | Quá ngắn để thành episode riêng; ghi là mảnh trong bối cảnh E4 (§1) |
| 53:20–53:39 (f3200–f3219) | REPLAY bàn 3 nhiều góc (xem §6.3) | Replay, loại khỏi live state — chỉ dùng làm bằng chứng mới chờ quyết |
| 49:32–49:48 (f2972–f2988) | Cận cảnh + replay duel biên E2 (trọng tài biên ở tiền cảnh f2972; đỏ vs xanh #45 giằng co f2981–f2988) | Cutaway/replay của E2, không phải live mới — không đếm RD, không gán state mới |
| 52:00–52:22 (f3120–f3141) | Cận cảnh #42, cận mặt, dugout Guardiola dài (~17s) | Cutaway, loại khỏi live state |

## 5. Bảng nhãn phase theo lát cắt (file 87 §7)

Ký hiệu: (state_City, state_Liverpool). Mỗi đội đọc state từ dữ liệu chính mình; hai đội không bao giờ cùng phase state. Restart (ném biên, giao bóng) → BUILD-UP trước rồi mới switch. Tỉ số + thời gian = BLANK cho mọi switch (tỉ số thật và phút trận đều UNKNOWN; ví dụ 4-0 hiệp hai / 3-0 phút 80 không phải ngưỡng cứng, không gán vào trận này).

| Lát cắt (video t) | Cặp state | Lý do chuyển (file 87 §7) | Bằng chứng frame |
|---|---|---|---|
| 48:00–48:05 | — (ăn mừng bàn 2 + cận cảnh Haaland) | Không áp dụng | f2880–f2885 |
| 48:06 | — (graphic Emirates FA Cup) | Không áp dụng | f2886 |
| 48:07–48:19 | CHƯA PHÂN LOẠI ĐƯỢC ở mức chuyền (chỉ ghi lãnh thổ: City FINAL-THIRD PRESENCE, cầu môn Liverpool GK vàng; cú giao bóng sau bàn 2 không quan sát được vì ăn mừng + graphic che — restart sau bàn: Liverpool giao bóng → Liverpool BUILD-UP khi bóng lăn, nhưng thời điểm bóng lăn = BLANK) | Không ghi switch — bóng không phân giải chắc ở frame rộng | f2887–f2899 (live rộng; f2890 xem §2) |
| 48:20–48:35 | — (cận cảnh Haaland f2900–f2903) + CHƯA PHÂN LOẠI ĐƯỢC (live rộng giữa sân f2904–f2915) | Không ghi switch | f2900–f2915 |
| 48:36–48:38 | (City BACK-PRESSURE CARRY, Liverpool BACK-PRESSURE DEFENDING) | Switch vào cặp 1v1: lý do = BLANK (chuỗi rộng bắt đầu khi presser đã ở sau/bên carrier; carrier nhận bóng từ đâu = BLANK) — E1 T2-ứng viên | f2916–f2918 |
| 48:39–49:19 | CHƯA PHÂN LOẠI ĐƯỢC (live rộng giữa sân → final-third phải; f2919 presser tụt lại; f2956–f2959 final-third phải, GK xanh lá trong cầu môn = Liverpool tấn công, xem §2 f2960) | Không ghi switch | f2919–f2959 |
| 49:20–49:30 | (Liverpool FINAL-THIRD PRESENCE — mức lãnh thổ, City GOAL-SIDE SHAPE + T1 E2) | Không phải switch state đội — E2 là hành vi trong shape/duel. Lý do tiếp cận = BLANK | f2960–f2970 |
| 49:31–49:48 | — (cận cảnh + replay duel biên) | Không áp dụng — cutaway/replay loại khỏi live state | f2971–f2988 |
| 49:49–49:59 | CHƯA PHÂN LOẠI ĐƯỢC (live rộng giữa sân, hai đội dàn đều) | Không ghi switch | f2989–f2999 |
| 50:00–50:05 | — (bóng lỏng giữa sân, W5: chạy song song rồi tách ra — KHÔNG phải T4 transition chase; giữ phán quyết cũ, xem §6.6) | Không áp dụng — không có carrier rõ | f3000–f3005 |
| 50:06–50:07 | CHƯA PHÂN LOẠI ĐƯỢC (live rộng giữa sân) | Không ghi switch | f3006–f3007 |
| 50:08–50:11 | (Liverpool FINAL-THIRD PRESENCE — mức lãnh thổ, City GOAL-SIDE SHAPE) + mảnh cầu thủ xanh ngã trong vòng cấm + khiếu nại | Không ghi switch — chỉ ghi lãnh thổ + mảnh (xem §4) | f3008–f3011 |
| 50:12–50:19 | — (cận cảnh khiếu nại + trọng tài, HLV Slot) | Không áp dụng | f3012–f3019 |
| 50:20–50:31 | — (replay pha ngã f3022–f3025 + dugout f3026–f3029 + graphic f3030) + CHƯA PHÂN LOẠI ĐƯỢC (live rộng giữa sân f3031) | Không áp dụng cho replay/cutaway; không ghi switch cho live | f3020–f3031 |
| 50:32–51:54 | CHƯA PHÂN LOẠI ĐƯỢC (live rộng giữa sân → final-third; spot-check f3070/f3072/f3114: không swarm, không press-out) | Không ghi switch | f3032–f3114 |
| 51:55–51:57 | (City FINAL-THIRD PRESENCE — mức lãnh thổ, Liverpool GOAL-SIDE SHAPE + T5-ứng viên yếu f3115–f3116) | Không phải switch state đội — mảnh 2-đỏ-gần-carrier là hành vi trong shape. Lý do = BLANK | f3115–f3117 |
| 51:58–52:19 | — (cận cảnh #42 f3120, cận mặt f3121–f3122, dugout dài f3123–f3139) | Không áp dụng | f3120–f3139 |
| 52:20–52:33 | — (dugout f3140–f3141) + (City FINAL-THIRD PRESENCE — mức lãnh thổ, Liverpool GOAL-SIDE SHAPE + T3 E3 ở 52:32.6–52:33.2) | T3 là hành vi trong shape, không phải switch. Lý do khép vào = BLANK | f3142–f3153 + 5fps g0013–g0067 |
| 52:33.4–52:59 | — (ăn mừng bàn 3 + CĐV) | Không áp dụng — ăn mừng loại khỏi live state | f3154–f3179 |
| 53:00–53:19 | — (graphic f3180 + setup restart góc sau cầu môn f3181–f3183 + live rộng giữa sân f3184–f3191 + final-third f3192–f3195 + cận cảnh/replay f3196–f3199) | Restart sau bàn 3: Liverpool giao bóng → Liverpool BUILD-UP khi bóng lăn (cú giao bóng không quan sát được); live: CHƯA PHÂN LOẠI ĐƯỢC, không ghi switch | f3180–f3199 |
| 53:20–53:39 | — (REPLAY bàn 3) | Không áp dụng — replay loại khỏi live state (bằng chứng mới xem §6.3) | f3200–f3219 |
| 53:40–53:59 | — (cận cảnh Van Dijk f3220 + graphic f3221) + CHƯA PHÂN LOẠI ĐƯỢC (live rộng f3222–f3239) | Không ghi switch | f3220–f3239 |
| 54:00–54:19 | CHƯA PHÂN LOẠI ĐƯỢC (live rộng f3240–f3244) + — (dugout/CĐV f3245–f3259) | Không ghi switch | f3240–f3259 |
| 54:20–54:59 | CHƯA PHÂN LOẠI ĐƯỢC (live rộng giữa sân → final-third phải; lãnh thổ: City FINAL-THIRD PRESENCE ở f3274–f3285; mảnh khiếu nại f3274) | Không ghi switch | f3260–f3299 |
| 55:00–55:19 | CHƯA PHÂN LOẠI ĐƯỢC (live rộng final-third → giữa sân; spot-check f3313: không swarm) | Không ghi switch | f3300–f3319 |
| 55:20–55:31 | — (replay f3320–f3330) + CHƯA PHÂN LOẠI ĐƯỢC (live rộng f3331–f3339) | Không áp dụng cho replay; không ghi switch cho live | f3320–f3339 |
| 55:32–55:59 | CHƯA PHÂN LOẠI ĐƯỢC (live rộng giữa sân → final-third trái; lãnh thổ: City FINAL-THIRD PRESENCE ở f3356) | Không ghi switch | f3340–f3359 |
| 56:00–56:19 | — (final-third trái f3360–f3361 + cận cảnh f3362–f3368 + dugout f3369–f3375) + CHƯA PHÂN LOẠI ĐƯỢC (live rộng f3376–f3379) | Không ghi switch | f3360–f3379 |
| 56:20–56:39 | CHƯA PHÂN LOẠI ĐƯỢC (live rộng giữa sân → final-third; spot-check f3398: camera giữ khung vòng cấm trống, không gán state) | Không ghi switch | f3380–f3399 |
| 56:40–56:45 | — (cận cảnh GK vàng f3401–f3402 + #42 f3403–f3404 + graphic f3405) | Không áp dụng | f3400–f3405 |
| 56:46–56:53 | — (REPLAY f3406–f3413) | Không áp dụng — replay loại khỏi live state (bằng chứng mới xem §6.4–6.5) | f3406–f3413 |
| 56:54–56:59 | — (graphic chuyển f3414–f3415) + CHƯA PHÂN LOẠI ĐƯỢC (live rộng giữa sân f3416–f3419) | Không ghi switch | f3414–f3419 |
| 57:00–57:19 | — (cận cảnh GK xanh TRAFFORD #1 f3420–f3426) + CHƯA PHÂN LOẠI ĐƯỢC (live rộng f3427–f3439) | Không ghi switch | f3420–f3439 |
| 57:20–57:39 | CHƯA PHÂN LOẠI ĐƯỢC (live rộng giữa sân) | Không ghi switch | f3440–f3459 |
| 57:40–57:56 | (Liverpool FINAL-THIRD PRESENCE — mức lãnh thổ, City GOAL-SIDE SHAPE) | Không ghi switch — chỉ ghi lãnh thổ (bóng lỏng/không phân giải chắc ở f3472, không episode press đủ chuẩn) | f3460–f3475 |
| 57:56–58:19 | — (cận cảnh đỏ f3476–f3480 + live rộng final-third f3481–f3487 + REPLAY cú sút Liverpool f3488–f3499) | Không áp dụng cho cutaway/replay; live: CHƯA PHÂN LOẠI ĐƯỢC | f3476–f3499 |
| 58:20–58:59 | — (cận cảnh đỏ f3500–f3506) + CHƯA PHÂN LOẠI ĐƯỢC (live rộng giữa sân f3507–f3539) | Không ghi switch | f3500–f3539 |
| 59:00–59:39 | CHƯA PHÂN LOẠI ĐƯỢC (live rộng giữa sân; mảnh tắc bóng trượt f3577 không đổi state đội) | Không ghi switch | f3540–f3579 |
| 59:40–59:46 | (City FINAL-THIRD PRESENCE — mức lãnh thổ, Liverpool GOAL-SIDE SHAPE + T3 E4 ở 59:44.8–59:45.8) | T3 là hành vi trong shape, không phải switch. Lý do khép vào = BLANK | f3580–f3588 + 5fps g0061–g0080 |
| 59:47–60:00 | — (ăn mừng bàn 4) | Không áp dụng — ăn mừng loại khỏi live state | f3589–f3600 |

## 6. Ứng viên mâu thuẫn (chờ quyết — KHÔNG tự lật phán quyết cũ)

### 6.1 T2-ỨNG VIÊN — E1 (t=48:36–48:38, f2916–f2918) — cùng câu hỏi ngưỡng như seg-04 E4
- Nội dung: 1 đỏ bám sau/bên carrier City ~1–1,5 thân người qua 3 frame rộng liên tiếp (f2916–f2918), dispossession = 0, presser tụt lại ở f2919. Không có frame cận nào trong chuỗi.
- Mâu thuẫn với: ngưỡng P2-4 cho T2 là "≥3 frame CẬN liên tiếp" — E1 chỉ có frame rộng (giống hệt trường hợp seg-04 E4: 3 rộng + 2 cận).
- Câu hỏi cho ba (giống seg-04 §6.5): ngưỡng T2 có chấp nhận frame rộng không (nếu có, E1 đủ chuẩn: 3 frame rộng bám sau/bên, dispossession = 0), hay bắt buộc ≥3 frame cận liên tiếp (nếu vậy, E1 vẫn chỉ là ứng viên)? File này giữ E1 ở mức ỨNG VIÊN, không ghi T2 đã xác nhận vào tổng kết chính thức. Nếu ba chốt ngưỡng rộng thì T2 trong đoạn này đổi từ 0 → 1 (E1) và tổng kết toàn hạng mục phải cộng thêm ca này cùng seg-04 E4.

### 6.2 T5-ỨNG VIÊN YẾU — f3115–f3116 (t=51:55–51:56, 2 frame)
- Nội dung: tại f3115, đỏ A ~1,5 thân người + đỏ B ~2,5 thân người gần carrier xanh; tại f3116, đỏ A ~1,5 + đỏ B ~2 thân người — đủ chữ "2 người cùng gần một carrier trong 2 frame liên tiếp", nhưng không đỏ nào khép vào <1 thân người, không có hội tụ; f3117 carrier thoát sang trái, 1 đỏ đuổi sau ~3 thân người, không thu hẹp.
- Mâu thuẫn với: P2-4 §2.2 (T5 = 0 case trong toàn bộ pass 1 + P2-4; "mọi lần đếm clamp đều = 0") — nhưng ở mức yếu hơn seg-04 E5 (E5 có 3 frame hội tụ ~0,5–1 thân người; ca này chỉ 2 frame, không hội tụ).
- Câu hỏi cho ba (giống seg-04 §6.2): ngưỡng T5 là bao nhiêu frame + bao nhiêu thân người (nếu ngưỡng là "2 người cùng gần carrier trong 1–2 frame" thì ca này + seg-04 E7 đều đủ; nếu ngưỡng cần hội tụ <1 thân người như E5 thì ca này không đủ)? File này KHÔNG tự chốt ngưỡng — chỉ liệt kê để ba quyết một lần cùng seg-04 E5/E7.

### 6.3 REPLAY BÀN 3 t=53:20–53:39 (f3200–f3219) — bằng chứng mới cho cơ chế bàn 3
- Nội dung: replay nhiều góc của bàn 3 — f3201: #42 dẫn bóng; f3203: GK vàng #25 giơ tay bắt bóng bổng, bóng ở ngay găng tay, #42 ở ngay sau lưng GK; f3205: bóng lỏng lăn trên mặt đất về phía cầu môn, #42 chạy ngay sau bóng; f3206: bóng trong lưới (phía trái cầu môn), chân #42 ở ngay vạch cầu môn. Cơ chế đọc được: GK không giữ được bóng bổng → bóng lỏng → bóng vào lưới với #42 bám ngay sau.
- Mâu thuẫn với: phán quyết "bàn 3 KHÔNG có shot frame — lỗ dữ liệu, không suy cơ chế" (brief giao việc + P2-3). Phán quyết đó chỉ xét cửa sổ live (1fps + 5fps quanh bàn, 3140–3170), chưa xét replay ở 3200–3219 (nằm trong đoạn này).
- Câu hỏi cho ba (giống seg-04 §6.3 cho bàn 2): replay t=3200–3219 có tính là bằng chứng cơ chế cho bàn 3 không? Lưu ý: ngay cả khi tính, CHẠM CUỐI vẫn BLANK — bóng ở f3205 đang lăn về cầu môn khi #42 còn cách ~1 thân người phía sau; không phân giải được #42 có chạm bóng trước khi bóng qua vạch hay bóng tự lăn vào lưới sau khi GK làm rơi. Scorer vẫn HIGH-by-celebration #42 (KHÔNG frame-proven ở mức chạm cuối). File này KHÔNG tự lật phán quyết "không có shot frame" (live vẫn không có frame sút), chỉ ghi replay là bằng chứng mới chờ quyết.
- Hệ quả nếu ba chấp nhận replay: bàn 3 có thêm mô tả "GK vàng #25 không giữ được bóng bổng (f3203) → bóng lỏng lăn về cầu môn (f3205) → bóng trong lưới (f3206)"; cơ chế sút (ai sút/căng bóng bổng ban đầu) vẫn BLANK (pha bóng bổng đến từ đâu không thấy trong replay này).

### 6.4 REPLAY t=56:51–56:53 (f3411–f3413) — ứng viên replay bàn 2 lần thứ hai
- Nội dung: góc sau cầu môn Liverpool — f3411: GK vàng #25 đứng trong cầu môn, cầu thủ ở xa; f3412: GK #25 nhảy lên bắt bóng bổng (bóng ở cao trên khung thành); f3413: bóng trong lưới (phía phải cầu môn), GK #25 đứng nhìn. Đây là 1 bàn thắng bằng bóng bổng qua đầu GK vàng vào lưới.
- Khớp/không khớp: KHÔNG khớp bàn 3 (bàn 3 theo replay §6.3 là bóng lỏng lăn thấp, f3205–f3206) và KHÔNG khớp bàn 1 (phạt đền, seg-04 §3.1). KHỚP profile bàn 2 theo seg-04 §3.2 + §6.3 (bóng bổng vào vòng cấm + tranh chấp trên không + bóng trong lưới, GK vàng #25). Bàn 4 chưa xảy ra ở thời điểm replay này (56:51 < 59:46) nên không thể là bàn 4.
- Câu hỏi cho ba: replay này có phải là lần phát lại thứ hai của bàn 2 không (củng cố câu hỏi seg-04 §6.3: replay có tính là "shot frame"/bằng chứng cơ chế cho bàn 2 không)? File này KHÔNG tự gán replay này vào bàn 2 — chỉ ghi là ỨNG VIÊN khớp profile, chờ quyết. Nếu ba chấp nhận, bàn 2 có thêm bằng chứng cơ chế "bóng bổng qua đầu GK vào lưới (f3412–f3413)".
- Ghi chú: khối replay f3406–f3413 còn chứa f3406–f3407 (cụm cầu thủ trong vòng cấm cầu môn City, GK xanh lá — pha gốc BLANK, xem §4) và f3408–f3410 (góc rộng, bóng ở giữa sân) — các frame này không gán vào bàn nào; chỉ f3411–f3413 là phần khớp profile bàn 2.

### 6.5 Không có mâu thuẫn khác
- Không tìm thấy ứng viên T4 đủ chuẩn (W5 giữ nguyên nhãn, xem §6.6). Không tìm thấy T1 nào ngoài E2, không tìm thấy T6 (press-out/swarm) nào trong đoạn — press-jump = 0 ở mọi frame rộng đã kiểm tra.
- 3 điểm đã phân xử ở P2-4 §7 (gesture t≈5110 là của City; W5 là chạy song song rồi phân kỳ, không phải chase; carrier W4 là #22, presser không gán Khusanov) — không có frame nào trong đoạn này thuộc các mốc đó, không phát sinh bằng chứng ngược.
- Thời điểm bàn 3 đo từ frame (~3153.3) chênh ~1,7s so với t≈3155 trong brief giao việc — ghi nhận ở §3.1 như ghi chú đo lường, KHÔNG ghi thành mâu thuẫn (t≈3155 là xấp xỉ; 1fps và 5fps đều kẹp bàn ở 3153.2–3153.4).

### 6.6 W5 GIỮ NGUYÊN — kiểm chứng lại t=50:00–50:05 (f3000–f3005)
- Nội dung kiểm chứng: f3000: bóng lỏng gần vòng tròn giữa sân, không carrier rõ. f3002: 1 cặp đỏ–xanh chạy song song ở phía trên (gần vạch giữa sân), bóng không phân giải chắc gần chân ai. f3004: 2 cặp chạy song song (1 cặp ở giữa-phải, 1 cặp đỏ đuổi sau lưng xanh ở phía dưới frame) — đỏ sau lưng xanh nhưng khoảng cách không thu hẹp qua f3004→f3005; f3005: cặp dưới tách ra (xanh tiếp tục sang trái, đỏ chững lại/hướng xuống dưới), cặp giữa-phải vẫn song song, không khép vào.
- Kết luận: KHÔNG đủ điều kiện (a) carrier xác định + (c) thu hẹp khoảng cách của T4 (vòng 08 S1). Giữ nguyên nhãn P2-4: "chạy song song rồi tách ra", KHÔNG phải transition chase. Không có bằng chứng ngược.

## 7. BLANK / không đếm được — danh sách chốt

1. Nguyên nhân trigger của mọi episode (E1–E4) = BLANK (không thấy tín hiệu khởi phát).
2. Khoảng cách presser–carrier bằng mét = BLANK toàn đoạn (không hiệu chuẩn được ở 360p/1fps; chỉ ghi định tính theo thân người).
3. Tốc độ đóng (m/s), tốc độ chạy/sprint = BLANK (1fps không đo tốc độ; 5fps quanh bàn chỉ dùng để catalog, không đo tốc độ).
4. T1 = 1 episode (E2); T2 đã xác nhận = 0 (chỉ có ứng viên E1, §6.1); T3 = 2 (E3, E4); T4 đủ chuẩn = 0; T5 đã xác nhận = 0 (chỉ có ứng viên yếu f3115–f3116, §6.2); T6 (press-out/swarm) = 0; press-jump = 0 ở mọi frame rộng đã kiểm tra.
5. RD-(a) của phía phòng ngự tại thời điểm sút: bàn 3 = BLANK (không có shot frame); bàn 4 ≈ 4 + GK tại g0075 (ngay trước sút). RD-(b) cả hai bàn đều chỉ ở mức ƯỚC tin cậy thấp (bàn 3: ≈ 2; bàn 4: ≈ 1). RD-(b) của City tại cú sút Liverpool (replay f3488–f3499) = BLANK (không có frame rộng tại thời điểm sút).
6. Rest-defence arrival time = BLANK (không có episode hậu vệ chạy về vùng sút).
7. Cơ chế bàn 3 = BLANK ở cửa sổ live (không frame sút ở 1fps lẫn 5fps); chạm cuối trong replay 3200–3219 cũng BLANK (xem §6.3). Cơ chế bàn 4: shot frame có (g0074–g0075 + GK đổ người f3586) nhưng tiếp xúc sút + người sút ở mức frame-proven = BLANK (số áo shooter không đọc được; scorer vẫn HIGH-by-celebration).
8. Thời điểm bàn 3 theo frame = ~3153.2–3153.4 (chênh ~1,7s so với t≈3155 trong brief — xem §3.1); thời điểm bàn 4 theo frame = ~3585.6–3586.8 (khớp t≈3586).
9. Từng đường chuyền trong đoạn: class file 61 = BLANK (bóng không phân giải chắc ở frame rộng; đường chuyển trái→phải hộp trước bàn 4 chờ quyết CROSS/chuyền ngang của ba).
10. Flag file 54 cho mọi sự kiện = BLANK (video không cho expectation, xG, xGoT hay denominator nào).
11. Tỉ số thật tại mỗi thời điểm, phút trận, vị trí giờ nghỉ = UNKNOWN. Lý do chuyển phase nhóm tỉ số + thời gian = BLANK cho mọi switch. Không có khoảng nghỉ giữa hiệp nào trong đoạn (trận đấu liên tục từ ăn mừng bàn 2 tới ăn mừng bàn 4).
12. Tên cầu thủ: KHÔNG gán tên nào mới (chỉ ghi số áo đọc được + chữ lưng áo như "VIRGIL 4", "KHUSANOV 45", "JONES 17", "SEMENYO 42", "HAALAND 9", "TRAFFORD 1" ở dạng ghi nhận dạng chữ; scorer các bàn vẫn HIGH-by-celebration, chưa frame-proven). Số "11" trên quần cầu thủ đỏ ở f3489 chỉ ghi là số đọc được, không gán tên.
13. Có phạm lỗi/phạt đền/thẻ trong các tình huống f3008–f3011 (xanh ngã trong vòng cấm + khiếu nại) và f3274 (xanh giơ tay khiếu nại) = UNKNOWN (không thấy trọng tài chỉ tay vào chấm hay thẻ nào trong các frame đã đọc; không ghi "không có thẻ/phạt đền").
14. Cú giao bóng sau bàn 2 (48:0x) và sau bàn 3 (53:0x): thời điểm bóng lăn = BLANK (ăn mừng + graphic/cutaway che khuất); chỉ ghi restart theo luật phase (đội thua giao bóng → BUILD-UP khi bóng lăn) ở mức kỳ vọng, không quan sát được.
15. Khoảng giữa các cửa sổ live (cutaway/replay xen kẽ) = chưa quan sát. Không nối các lát cắt thành một pha bóng hay một chuỗi nguyên nhân (đặc biệt không nối replay 53:20 với live 52:33, không nối replay 56:46 với live 56:40, không nối replay 58:08 với live 57:40).
16. Pha gốc của các replay f3320–f3322 (#10 carry, 2 đỏ bám sau), f3406–f3407 (cụm trong vòng cấm cầu môn City), f3488–f3499 (cú sút Liverpool — pha gốc live ở 57:40–57:56 nhưng thời điểm sút không có frame rộng) = BLANK (chưa xác định được là pha nào, trừ §6.4 ghi f3411–f3413 là ứng viên bàn 2).
17. GK dive/save ở replay f3492 (58:12) = CHƯA XÁC NHẬN đầy đủ (chỉ ghi tư thế đổ người + bóng ở ngay găng tay; cứu thua hay bóng đi chệch = BLANK; chỉ chắc là KHÔNG phải bàn thắng vì không có ăn mừng và bóng không thấy trong lưới ở f3494).
18. Hướng tấn công "trái/phải" = chỉ là vị trí cầu môn TRONG FRAME ở góc máy đó, không phải địa lý sân (cùng một cầu môn xuất hiện ở cả hai phía frame qua các góc máy khác nhau) — hướng tấn công trong file này xác định bằng màu áo GK, không bằng trái/phải.

## 8. Đếm file và phạm vi ghi

- File duy nhất viết trong hạng mục này: `segments/seg-05.md` (file này). Frames: 721 frame 1fps (f2880–f3600, tên file = giây video tuyệt đối; trong đó f3600 trích bù) + 155 frame 5fps bàn 3 + 150 frame 5fps bàn 4, tất cả trong `segments/frames-05/` (+ 2 thư mục con `g3-5fps/`, `g4-5fps/`).
- Không sửa file nào khác. Không tách frame cho đoạn khác. Các phán quyết đã có được tái dùng nguyên trạng; mọi điểm mới đều ghi ở mức ỨNG VIÊN chờ quyết (§6), không tự lật.
- Số frame live rộng đã kiểm tra ở mức sheet: 721 frame 1fps (toàn đoạn, qua 37 sheet) + kiểm tra full-res ~70 frame chốt (W5, 2 bàn ở 5fps + 1fps, 2 replay bàn, replay cú sút Liverpool, các chuỗi duel/final-third, snapshot RD, spot-check giữa sân).
