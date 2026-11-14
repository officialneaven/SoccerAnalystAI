# Segment 08 — t=84:00–93:48 (giây video 5040–5628) — pressing + rest defence

- PROVISIONAL — ☐ Not done (chưa qua LAP-10X, chưa qua audit theo vòng, chưa qua QC độc lập, không ghi green_bug_free).
- Nguồn video duy nhất: `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, 25fps, KHÔNG scorebug ở live feed, KHÔNG đồng hồ trận đấu). Mọi timestamp là GIÂY VIDEO, ghi dạng t=MM:SS, KHÔNG BAO GIỜ đổi ra phút trận. Tỉ số chung cuộc UNKNOWN; vị trí half-time UNKNOWN. Video kết thúc ở t=93:48 (giây 5628) — chỉ ghi video kết thúc ở đó, không đoán "hết trận" hay hiệp nào (không có đồng hồ).
- Frames: `segments/frames-08/` — 589 frame 1fps (f0001 = t=5040 … f0589 = t=5628). Lưu ý trích bù: tin giao việc nói "còn thiếu ~132 giây cuối đoạn" — kiểm tra thực tế thì 588 frame đã có (f0001–f0588) là LIÊN TỤC, không có lỗ nào giữa đoạn; chỉ thiếu đúng 1 giây cuối (5628). Đã trích bù duy nhất f0589 bằng ffmpeg (`-ss 5627 -frames:v 1`), không trích lại frame đã có. Không trích 5fps (đoạn không có bàn thắng).
- Ground truth giữ nguyên: 4 bàn đều của City ở t≈2286, 2806, 3155, 3586 (không bàn nào trong đoạn này). Scorer các bàn vẫn HIGH-by-celebration (KHÔNG frame-proven).
- Luật chung (theo WORKER-BRIEF + P2-4): chỉ ghi điều thấy trong frame; cutaway (HLV, CĐV, cận cảnh mặt, replay, ăn mừng, ghế dự bị, khu vực kỹ thuật) và số liệu trên board quảng cáo KHÔNG phải dữ liệu trận đấu — loại khỏi state live. Số áo chỉ ghi khi đọc chắc, không đọc được thì ghi role + "số áo không đọc được", KHÔNG đoán tên (chữ trên lưng áo đọc được thì ghi nhận dạng chữ, không gán tên cầu thủ). Khoảng cách mét = BLANK (không hiệu chuẩn được ở 360p/1fps); tốc độ đóng = BLANK. Mọi số đếm là ĐẾM THẬT từ frame, ghi rõ frame/timestamp. Thiếu = BLANK, không ghi 0.

## 0. Tóm tắt

- 4 episode trong catalog (E1–E4, đều là duel 1v1 ở mức hành vi): T2 = 1 đã xác nhận (E3, ca T2 thứ hai trong toàn bộ cycle sau P2-4 f2398–f2402) + 2 ứng viên (E1 yếu, E4 mạnh — xem §6); T5 = 0 đã xác nhận nhưng có 2 ỨNG VIÊN yếu (E1: 2 lần 1 frame; E2: 2 frame liên tiếp); duel 1v1 "chưa xếp" = 3 (E1, E2, E4 — E4 đồng thời là T2-ứng viên). T1 = 0, T3 = 0, T4 = 0, T6 = 0 (press-out/swarm = 0 trong toàn đoạn; press-jump = 0 ở mọi frame rộng đã kiểm tra).
- Rest defence: không có bàn thắng trong đoạn nên không có RD trước bàn. RD-(a) City khi Liverpool tấn công: ~5–7 + GK ở các snapshot (neg5395: ~6–7 + GK; f0485: ~5 + GK; f0545: ~5–6 + GK). RD-(b) = BLANK toàn đoạn (không có cú sút nào được chứng minh).
- Cửa sổ W7 (t≈85:00–85:10) kiểm chứng lại KHỚP P2-4 §3.6/§7.1: dàn đều giữa sân, không press có tổ chức; cử chỉ t≈85:10 (f0071) là của City (áo xanh nhạt, giơ hai tay ở mép dưới-trái frame) — giữ nguyên phán quyết, nhãn cửa sổ W7 vẫn chờ ba quyết, KHÔNG tự quyết.
- Cửa sổ neg5395 (t≈89:55–90:05) kiểm chứng lại KHỚP P2-4 §3.7: City deep compact block giữ nguyên 11 frame, press-out = 0, tắc bóng phân giải chắc = 0; bổ sung: f0364 (t=90:03) là góc máy rộng hơn của cùng một pha (không phải cắt cảnh), block vẫn goal-side.
- Quan sát mới trong đoạn: thẻ vàng t≈90:13–90:15 (trọng tài giơ thẻ, f0374–f0376); cầu thủ chiếu cận ngay sau đó là Liverpool #5 (lưng áo đọc được "KONATE 5") — người nhận thẻ = ỨNG VIÊN, không khẳng định (xem §6.3). Màn hình sân ở f0268–f0269 đọc được đồng hồ "84:58" và tỉ số "4–0" — ghi nhận dạng chữ trong frame, KHÔNG dùng để đổi ra phút trận, tỉ số chung cuộc vẫn UNKNOWN (xem §6.4).
- Frame live: 480 frame rộng + 20 frame cận live (4 chuỗi duel) + 89 frame cutaway = 589 frame.

## 1. Catalog episode pressing

Ký hiệu: "episode" = chuỗi frame liên tiếp đủ ngưỡng đếm (P2-4 §2). "Ứng viên" = chưa đủ ngưỡng, không ghi thành episode đã xác nhận. Trigger = BLANK cho mọi episode (không frame nào cho thấy tín hiệu khởi phát; không viết "vì X nên press").

| Mã | t (video) | Đội pressing | Mã T | Trigger | Số người pressing + frame đếm | Khoảng cách định tính | Kết quả | Sau 5–8s không đoạt được bóng |
|---|---|---|---|---|---|---|---|---|
| E1 | 84:51–84:57 (f0052–f0058) | Liverpool (đỏ) | chưa xếp (duel 1v1) + T2-ỨNG VIÊN (yếu) + T5-ỨNG VIÊN yếu (f0056, f0058) | BLANK | 1 người chính: 1 đỏ bám sau lưng/bên carrier City (số áo không đọc được) qua f0052–f0055 (2 rộng + 2 cận); f0056: đỏ #14 jockey trước mặt goal-side (~1 thân người) + 1 đỏ sau lưng-trái (~1,5 thân người); f0057: cận mờ, 2 đỏ tranh bóng với carrier (không phân giải chắc ai có bóng); f0058: 2 đỏ kẹp 2 phía carrier (trái + phải, mỗi phía ~1 thân người) — chỉ 1 frame | Sát người / jockey (~0,5–1,5 thân người) | Carrier giữ bóng qua f0058 (bóng ở chân carrier ở f0058); dispossession = 0; không tắc bóng nào phân giải rõ. Kết cục cuối = UNKNOWN (cắt sang live rộng f0059) | 85:02–85:05 (f0063–f0066): live rộng giữa sân (cửa sổ W7), hai đội dàn đều, không thấy tiếp tục đuổi; presser đã về shape |
| E2 | 87:36–87:41 (f0217–f0222) | City (xanh nhạt) | chưa xếp (duel 1v1, jockey trước mặt) + T5-ỨNG VIÊN yếu (f0220–f0221, 2 frame) | BLANK | 1 người chính: 1 xanh jockey trước mặt carrier Liverpool (số áo không đọc được) qua 6 frame cận liên tiếp f0217–f0222 (~1–2 thân người). Carrier: Liverpool #10 (f0217–f0219) rồi #30 (f0220–f0222) — bóng chuyển từ #10 sang #30 giữa f0219–f0220, loại đường chuyền = BLANK. Tại f0220–f0221: 1 xanh thứ hai ở sau lưng-bên carrier (~1,5 thân người), không khép hẳn vào | Jockey trước mặt (~1–2 thân người) | Carrier giữ bóng qua cả chuỗi; #30 vượt qua presser ở f0222 (bóng vẫn ở chân #30); dispossession = 0; không tắc bóng nào phân giải rõ | 87:46–87:49 (f0227–f0230): live rộng giữa sân, hai đội dàn đều, không thấy tiếp tục đuổi |
| E3 | 88:23–88:26 (f0264–f0267) | City (xanh nhạt) | T2 (đã xác nhận — ca T2 thứ hai trong toàn bộ cycle) | BLANK | 1 người: presser City (số áo không đọc được) bám sau lưng/bên carrier Liverpool (số áo không đọc được) qua 3 frame cận liên tiếp f0264–f0266 (f0264: sau lưng-bên, bóng lỏng giữa hai người; f0265: vai kề vai, chạm nhau; f0266: sau lưng-bên, sát người), rồi ra trước mặt ở f0267 (~1 thân người). Presser thứ hai = 0 | Sát sau lưng/bên (~0,5–1 thân người, có tiếp xúc vai ở f0265) | Dispossession = 0 (carrier giữ bóng qua f0267); không tắc bóng nào phân giải rõ. Kết cục cuối = UNKNOWN (cắt sang cận cảnh phản ứng f0268) | 88:31–88:34 (f0272–f0275): live rộng giữa sân, hai đội dàn đều, không thấy tiếp tục đuổi |
| E4 | 89:47–89:51 (f0348–f0352) | City (xanh nhạt) | T2-ỨNG VIÊN (mạnh — chờ quyết ngưỡng, xem §6) | BLANK | 1 người: 1 xanh bám sau lưng/bên carrier Liverpool #73 qua 3 frame cận f0349–f0351 (f0349: sau lưng-phải ~1,5 thân người; f0350: sát sau lưng ~0,5 thân người; f0351: sau lưng-phải ~1 thân người). f0348: #73 một mình với bóng ở biên, chưa có presser sát. f0352: bóng đã đi khỏi chân #73 (đường chuyền = BLANK) | Sát sau lưng/bên (~0,5–1,5 thân người) | Dispossession = 0 (#73 giữ bóng qua f0351); không tắc bóng nào phân giải rõ | 89:56–89:59 (f0357–f0360): live rộng final-third, City đã về deep compact block (neg5395), không thấy tiếp tục đuổi |

Ghi chú E3 (quan trọng): E3 đủ ngưỡng P2-4 §2.1 cho T2 ("presser sát sau lưng/bên carrier trong ≥3 frame cận liên tiếp") — 3 frame cận f0264–f0266 đều ở cự ly sát (≤1 thân người, có tiếp xúc vai ở f0265), dispossession = 0, presser thứ hai = 0. Đây là ca T2 đã xác nhận thứ hai trong toàn bộ cycle (sau P2-4 f2398–f2402, carrier #22). Không mâu thuẫn với phán quyết cũ — T2 đã có ca, E3 là ca mới. Ngưỡng "sát" được áp dụng ở đây là ≤1 thân người ở cả 3 frame; E4 không đạt mức này ở f0349 (~1,5 thân người) nên giữ ở mức ứng viên (xem §6.1).

Ghi chú E1/E2 (T5-ứng viên): cả hai đều chỉ là "2 người cùng gần carrier" trong 1–2 frame, không có hội tụ kẹp bền và không đoạt được bóng. Theo cách xử lý của seg-04 (E5/E7), các ca này ghi ở mức ỨNG VIÊN chờ ba quyết ngưỡng (xem §6.2), KHÔNG tự lật phán quyết T5 = 0 ca đã xác nhận.

## 2. Bảng snapshot rest defence RD-(a)/(b)

Định nghĩa theo P2-3: RD-(a) = số người goal-side thấy được; RD-(b) = số người trong lane sút/bọc lót (chỉ có ý nghĩa khi đối phương đe dọa sút vào cầu môn City; khi City tấn công thì ghi "không áp dụng" và cột đối chiếu ghi số goal-side của Liverpool — số của PHÍA PHÒNG NGỰ, không phải rest defence của City). Ngoài frame = UNKNOWN. Số "visible" chỉ là số đếm được trong frame, KHÔNG phải số cầu thủ trên sân. Số "~N" là ước đếm thật từ frame (tin cậy trung bình ở frame rộng 360p).

| Lát cắt (video t) | Hướng tấn công | City visible | RD-(a) City goal-side | RD-(b) City làn sút/bọc lót | Đối chiếu: Liverpool goal-side visible |
|---|---|---|---|---|---|
| f0025 (84:24) | City → cầu môn Liverpool (phải-trên, GK vàng) | ~7 | BLANK (City tấn công, final-third crop) | không áp dụng | ~5 + GK |
| f0195 (87:14) | City → cầu môn Liverpool (phải-trên, GK vàng) | ~6 | BLANK (City tấn công) | không áp dụng | ~4 + GK |
| f0243 (88:02) | City → cầu môn Liverpool (phải-trên, GK vàng) | ~6–7 | BLANK (City tấn công) | không áp dụng | ~5 + GK |
| f0325 (89:24) | City → cầu môn Liverpool (phải-trên, GK vàng) | ~6 | BLANK (City tấn công) | không áp dụng | ~4–5 + GK |
| f0356 (89:55) — neg5395 | Liverpool → cầu môn City (phải-trên, GK xanh lá) | ~6–7 | ~6–7 + GK (deep compact block sát vòng cấm/arc) | BLANK (không có sút nào chứng minh được) | ~5 advanced |
| f0360 (89:59) — neg5395 | Liverpool → cầu môn City (phải-trên, GK xanh lá) | ~6 | ~6 + GK (block vẫn nén goal-side) | BLANK (không có sút nào chứng minh được) | ~5 advanced |
| f0485 (92:04) | Liverpool → cầu môn City (phải-trên, GK xanh lá) | ~6 | ~5 + GK | BLANK (không có sút nào chứng minh được) | ~5 advanced |
| f0545 (93:04) | Liverpool → cầu môn City (phải-trên, GK xanh lá) | ~6–7 | ~5–6 + GK | BLANK (không có sút nào chứng minh được) | ~5 advanced |
| f0565 (93:24) | City → cầu môn Liverpool (phải-trên, GK vàng) | ~6 | BLANK (City tấn công) | không áp dụng | ~5 + GK |

Đọc bảng đúng cách: không có bàn thắng nào trong đoạn nên không có RD trước bàn. RD-(b) = BLANK toàn đoạn vì không có cú sút nào được chứng minh (không frame nào cho thấy tiếp xúc sút). Đây là kết quả đo lường đúng quy tắc, không phải thiếu sót.

## 3. Không có bàn thắng trong đoạn — các sự kiện đáng chú ý khác

### 3.1 Thẻ vàng t≈90:13–90:15 (f0374–f0376) + cận cảnh Liverpool #5 sau đó
- f0374–f0376 (90:13–90:15): cận cảnh trọng tài áo đen (huy hiệu FIFA) giơ thẻ vàng — f0374 cầm thẻ thấp tay phải, f0375 giơ thẻ ra trước, f0376 giơ tay cao cầm thẻ. Thẻ vàng = đã xác nhận (màu vàng phân giải rõ).
- f0377–f0388 (90:16–90:27): cận cảnh cầu thủ Liverpool #5 (lưng áo đọc được "KONATE 5", tay áo có chữ "Expedia") đi bộ trên sân — 12 frame cận liên tiếp cùng một cầu thủ.
- Người nhận thẻ = BLANK ở mức fact (không frame nào cho thấy trọng tài giơ thẻ TRƯỚC MẶT cầu thủ này); ứng viên mạnh là Liverpool #5 theo thứ tự hình ảnh (thẻ → cận cảnh #5 ngay sau) — xem §6.3, KHÔNG tự khẳng định.
- Pha phạm lỗi dẫn tới thẻ = BLANK (không thấy pha phạm lỗi rõ trong các frame live trước đó; các frame f0361–f0373 là live rộng final-third/giữa sân, không phân giải được pha phạm lỗi). Có phải thẻ này liên quan tới pha Liverpool tấn công ở neg5395 hay pha City phản công sau đó = BLANK (không nối các lát cắt thành một chuỗi nguyên nhân).

### 3.2 Màn hình sân ở f0268–f0269 (t=88:27–88:28) — quan sát chữ trong frame
- f0268: cận cảnh cầu thủ City #26 (số 26 đọc được trên quần), tay gần mặt; phía sau là màn hình sân đọc được đồng hồ "84:58", crest City "4", crest Liverpool "0".
- f0269: cùng cầu thủ City (số áo không đọc được ở frame này), màn hình sân đọc được đồng hồ "84:58", "4" – "0".
- Ghi nhận dạng chữ trong frame (theo tiền lệ seg-04 §3.1 về scorebug trong replay): KHÔNG dùng đồng hồ này để đổi ra phút trận (mọi timestamp vẫn là giây video); tỉ số chung cuộc vẫn UNKNOWN theo ground truth. Ý nghĩa: tại thời điểm video t≈88:27–88:28, màn hình sân hiển thị 4–0 — khớp với ground truth "4 bàn đều của City, chưa quan sát được bàn Liverpool". Xem §6.4.

### 3.3 GK City cầm bóng t=92:09–92:10 (f0490–f0491)
- f0490–f0491: cận cảnh GK City (áo xanh lá/viền hồng) ôm bóng bằng hai tay gần đường biên dọc; cầu thủ City đứng cạnh (f0491: giơ tay chỉ hướng).
- Trước đó f0481–f0489: live rộng, Liverpool tấn công cầu môn City (phải-trên, GK xanh lá trong cầu môn). GK có bóng sau pha tấn công đó.
- Cơ chế GK có bóng = BLANK (không frame nào cho thấy tiếp xúc sút hay đường chuyền về; có thể là bắt bóng sau sút/căng ngang, hoặc nhận bóng từ đồng đội — không phân giải được). Không ghi là dive/save thành fact (theo cách xử lý P2-3 f4028 / seg-04 f0699).

## 4. Các mảnh duel / hành vi không đủ chuẩn episode (ghi để khỏi bỏ sót)

| t (video) | Mô tả | Vì sao không thành episode |
|---|---|---|
| 85:30–85:33 (f0091–f0094, 4 frame rộng) | Giữa sân, hai đội dàn đều hai phía vạch giữa sân; 1 đỏ + 1 xanh đứng khom người ở giữa sân, vị trí gần như không đổi qua 4 frame; bóng không phân giải chắc | Không có carrier, không có cặp đuổi — có vẻ là bóng chết/dừng trận, không phải press hay chase. Không phải T4 (thiếu carrier + thu hẹp khoảng cách) |
| 93:24 (f0565, 1 frame) | City tấn công cầu môn Liverpool: 1 đỏ + 1 xanh đứng sát nhau ở giữa frame, bóng không phân giải chắc | Chỉ 1 frame; không đủ chuỗi để ghi episode hay T3 |
| 85:43–85:47 (f0104–f0107) | Cận cảnh cầu thủ City, lưng áo đọc được "BERNARDO 20", đi bộ | Cutaway, loại khỏi live state |
| 85:47–85:55, 90:28–90:57, 92:25–92:30 (f0108–f0115, f0389–f0417, f0506–f0511) | Ghế dự bị / dugout: cầu thủ áo xanh nhạt tóc vàng dài ngồi ghế dự bị (quần số 9 đọc được ở f0587–f0589); HLV áo khoác tối màu ở dugout | Cutaway, loại khỏi live state; không gán tên cầu thủ (chỉ ghi số áo đọc được trên quần ở f0587–f0589) |
| 91:15–91:20 (f0436–f0441) | Cận mặt cầu thủ City (không bóng trong frame) | Cutaway, loại khỏi live state |
| 93:29–93:31 (f0570–f0572) | Frame live rộng cuối cùng của đoạn: cầu thủ hai đội đứng yên quanh vòng cấm Liverpool, 1 cầu thủ City khom người gần vòng cung, trọng tài đứng gần; vị trí gần như không đổi qua 3 frame; bóng không phân giải chắc | Không ghi là bóng chết hay kết thúc trận — có phải dừng trận / bóng chết / kết thúc = BLANK (không thấy còi, không thấy ăn mừng, không thấy cầu thủ rời sân trong các frame này) |
| 93:32–93:48 (f0573–f0589) | Không còn frame live rộng nào: cận cảnh khu vực kỹ thuật/đường biên (HLV, nhân viên, cầu thủ đi bộ — trong đó có cầu thủ áo xanh nhạt quần số 9) | Cutaway, loại khỏi live state; video kết thúc ở t=93:48 trong lúc các cảnh này đang diễn ra — không đoán "hết trận" |

## 5. Bảng nhãn phase theo lát cắt (file 87 §7)

Ký hiệu: (state_City, state_Liverpool). Mỗi đội đọc state từ dữ liệu chính mình; hai đội không bao giờ cùng phase state. Restart (ném biên, giao bóng, phát bóng) → BUILD-UP trước rồi mới switch. Tỉ số + thời gian = BLANK cho mọi switch (tỉ số thật và phút trận đều UNKNOWN; ví dụ 4-0 hiệp hai / 3-0 phút 80 không phải ngưỡng cứng, không gán vào trận này).

| Lát cắt (video t) | Cặp state | Lý do chuyển (file 87 §7) | Bằng chứng frame |
|---|---|---|---|
| 84:00–84:09 (f0001–f0010) | (City FINAL-THIRD PRESENCE — mức lãnh thổ, Liverpool GOAL-SIDE SHAPE) | Không có switch trong lát cắt | Live rộng, bóng ở final-third phải, cụm đỏ goal-side |
| 84:10–84:39 (f0011–f0040) | CHƯA PHÂN LOẠI ĐƯỢC ở mức chuyền (chỉ ghi lãnh thổ: final-third phải → giữa sân) | Không ghi switch — bóng không phân giải chắc ở frame rộng | f0011–f0040 (live rộng) |
| 84:40–84:50 (f0041–f0051) | CHƯA PHÂN LOẠI ĐƯỢC ở mức chuyền (lãnh thổ: giữa sân → final-third phải) | Không ghi switch | f0041–f0051 (live rộng) |
| 84:51–84:57 (f0052–f0058) | (City FINAL-THIRD PRESENCE — mức lãnh thổ, Liverpool GOAL-SIDE SHAPE + duel E1) | Không phải switch state đội — E1 là hành vi trong shape/duel. Lý do = BLANK | f0052–f0058 (2 rộng + 5 cận; xem §1 E1) |
| 84:58–84:59 (f0059–f0060) | CHƯA PHÂN LOẠI ĐƯỢC (live rộng final-third trở lại) | Không ghi switch | f0059–f0060 |
| 85:00–85:19 (f0061–f0080) — cửa sổ W7 | CHƯA PHÂN LOẠI ĐƯỢC (bóng không phân giải chắc, không cầu môn hoàn chỉnh trong frame) | Không ghi switch — giữ kỷ luật vòng 06/P2-4, không ép POSSESSION RECYCLE (nhãn cửa sổ W7 vẫn chờ ba). Gesture f0071 (t=85:10) là behaviour, không phải switch, không phải trigger (N1): cầu thủ áo xanh nhạt (City) giơ hai tay ở mép dưới-trái frame, nội dung gesture = UNKNOWN | f0061–f0080 + kiểm tra full-res f0061/f0066/f0071/f0076: dàn đều hai phía vạch giữa sân, không cụm nén goal-side nào, không pressing có tổ chức nào phân giải rõ |
| 85:20–85:42 (f0081–f0103) | CHƯA PHÂN LOẠI ĐƯỢC (live rộng giữa sân, hai đội dàn đều; f0091–f0094 có vẻ dừng trận, xem §4) | Không ghi switch | f0081–f0103 |
| 85:43–85:55 (f0104–f0115) | — (cutaway: cận "BERNARDO 20" + ghế dự bị) | Không áp dụng | f0104–f0115 |
| 85:56–86:19 (f0116–f0140) | (Liverpool FINAL-THIRD PRESENCE — mức lãnh thổ, City GOAL-SIDE SHAPE) ở f0121–f0130; còn lại CHƯA PHÂN LOẠI ĐƯỢC (giữa sân) | Không ghi switch — chỉ ghi lãnh thổ | f0116–f0140 (live rộng; f0121–f0130 Liverpool tấn công cầu môn City trái-trên, GK vàng trong cầu môn) |
| 86:20–86:59 (f0141–f0180) | CHƯA PHÂN LOẠI ĐƯỢC ở mức chuyền (lãnh thổ: giữa sân → final-third hai đầu; f0161–f0170 City tấn công cầu môn Liverpool phải-trên; cuối lát Liverpool tấn công cầu môn City) | Không ghi switch | f0141–f0180 (live rộng) |
| 87:00–87:19 (f0181–f0200) | CHƯA PHÂN LOẠI ĐƯỢC ở mức chuyền (lãnh thổ: giữa sân → final-third phải) | Không ghi switch | f0181–f0200 (live rộng) |
| 87:20–87:35 (f0201–f0216) | (City FINAL-THIRD PRESENCE — mức lãnh thổ, Liverpool GOAL-SIDE SHAPE) | Không có switch trong lát cắt | f0201–f0216 (live rộng final-third phải-trên) |
| 87:36–87:41 (f0217–f0222) | (City BACK-PRESSURE/JOCKEY DEFENDING, Liverpool BACK-PRESSURE CARRY) — duel E2 ở mức hành vi | Switch vào cặp 1v1 này: lý do = BLANK (chuỗi cận bắt đầu khi defender đã ở trước mặt carrier; carrier nhận bóng từ đâu = BLANK) | f0217–f0222 (chuỗi cận; xem §1 E2) |
| 87:42–88:19 (f0223–f0260) | CHƯA PHÂN LOẠI ĐƯỢC ở mức chuyền (lãnh thổ: giữa sân → final-third phải, rồi Liverpool tấn công cầu môn City cuối lát) | Không ghi switch | f0223–f0260 (live rộng) |
| 88:20–88:22 (f0261–f0263) | CHƯA PHÂN LOẠI ĐƯỢC (live rộng: Liverpool tấn công cầu môn City, bóng ở arc; f0263 góc rộng giữa sân) | Không ghi switch — chưa thấy chuỗi cận bắt đầu | f0261–f0263 |
| 88:23–88:26 (f0264–f0267) | (City BACK-PRESSURE DEFENDING, Liverpool BACK-PRESSURE CARRY) | Switch vào cặp 1v1 này: lý do = BLANK (chuỗi cận bắt đầu khi presser đã ở sau lưng/bên carrier; carrier nhận bóng từ đâu = BLANK) | f0264–f0267 (chuỗi cận; xem §1 E3) |
| 88:27–88:39 (f0268–f0280) | — (cận cảnh phản ứng + màn hình sân f0268–f0269; live rộng giữa sân f0270–f0280) | Không áp dụng cho f0268–f0269 (cutaway); f0270–f0280 không ghi switch | f0268–f0280 |
| 88:40–89:39 (f0281–f0340) | CHƯA PHÂN LOẠI ĐƯỢC ở mức chuyền (lãnh thổ: giữa sân → final-third hai đầu; f0321–f0328 City tấn công cầu môn Liverpool phải-trên) | Không ghi switch | f0281–f0340 (live rộng) |
| 89:40–89:46 (f0341–f0347) | CHƯA PHÂN LOẠI ĐƯỢC (live rộng: Liverpool tấn công cầu môn City) | Không ghi switch | f0341–f0347 |
| 89:47–89:51 (f0348–f0352) | (City BACK-PRESSURE DEFENDING, Liverpool BACK-PRESSURE CARRY) — duel E4 ở mức hành vi | Switch vào cặp 1v1 này: lý do = BLANK (chuỗi cận bắt đầu khi presser đã ở sau lưng carrier; carrier nhận bóng từ đâu = BLANK) | f0348–f0352 (chuỗi cận; xem §1 E4) |
| 89:52–89:54 (f0353–f0355) | CHƯA PHÂN LOẠI ĐƯỢC (live rộng giữa sân → final-third) | Không ghi switch | f0353–f0355 |
| 89:55–90:05 (f0356–f0366) — cửa sổ neg5395 | (City DEEP COMPACT BLOCK, Liverpool FINAL-THIRD PRESENCE — mức lãnh thổ) | Không có switch — block sâu hơn block ở w2-900 (sát vòng cấm thay vì mép arc), không lần nào cả cụm rời block; f0364 là góc máy rộng hơn của cùng một pha (bóng về mép giữa sân, cụm xanh vẫn goal-side), không phải cắt cảnh | f0356–f0366 + kiểm tra full-res f0356/f0360/f0364/f0370 và f0357/f0361–f0363/f0365: cụm xanh goal-side sát vòng cấm/arc suốt 11 frame, tắc bóng phân giải chắc = 0, press-out = 0 |
| 90:06–90:12 (f0367–f0373) | CHƯA PHÂN LOẠI ĐƯỢC (live rộng giữa sân, hai đội dàn đều) | Không ghi switch | f0367–f0373 |
| 90:13–90:27 (f0374–f0388) | — (dừng trận: trọng tài giơ thẻ vàng + cận cảnh Liverpool #5) | Không áp dụng — không có live state; pha phạm lỗi = BLANK (xem §3.1) | f0374–f0388 |
| 90:28–90:57 (f0389–f0417) | — (cutaway: ghế dự bị / dugout) | Không áp dụng | f0389–f0417 |
| 90:58–91:14 (f0418–f0435) | CHƯA PHÂN LOẠI ĐƯỢC (live rộng giữa sân, hai đội dàn đều) | Không ghi switch | f0418–f0435 |
| 91:15–91:20 (f0436–f0441) | — (cutaway: cận mặt cầu thủ City) | Không áp dụng | f0436–f0441 |
| 91:21–92:08 (f0442–f0489) | CHƯA PHÂN LOẠI ĐƯỢC ở mức chuyền (lãnh thổ: City tấn công cầu môn Liverpool phải-trên ở f0442–f0450; Liverpool tấn công cầu môn City ở f0451–f0460 và f0481–f0489) | Không ghi switch | f0442–f0489 (live rộng) |
| 92:09–92:10 (f0490–f0491) | — (cận cảnh GK City cầm bóng — không gán state open-play) | Không áp dụng — cơ chế GK có bóng = BLANK (xem §3.3) | f0490–f0491 |
| 92:11–92:24 (f0492–f0505) | CHƯA PHÂN LOẠI ĐƯỢC (live rộng giữa sân) | Không ghi switch | f0492–f0505 |
| 92:25–92:30 (f0506–f0511) | — (cutaway: dugout) | Không áp dụng | f0506–f0511 |
| 92:31–93:03 (f0512–f0544) | CHƯA PHÂN LOẠI ĐƯỢC ở mức chuyền (lãnh thổ: giữa sân → final-third hai đầu; cuối lát Liverpool tấn công cầu môn City) | Không ghi switch | f0512–f0544 (live rộng) |
| 93:04–93:19 (f0545–f0560) | (Liverpool FINAL-THIRD PRESENCE — mức lãnh thổ, City GOAL-SIDE SHAPE) ở f0545–f0550; còn lại CHƯA PHÂN LOẠI ĐƯỢC (giữa sân) | Không ghi switch — chỉ ghi lãnh thổ | f0545–f0560 (live rộng) |
| 93:20–93:28 (f0561–f0568) | (City FINAL-THIRD PRESENCE — mức lãnh thổ, Liverpool GOAL-SIDE SHAPE) | Không có switch trong lát cắt | f0561–f0568 (live rộng final-third phải-trên) |
| 93:29–93:31 (f0569–f0572) | — (live rộng cuối: đội hình đứng yên quanh vòng cấm Liverpool — có phải bóng chết hay kết thúc = BLANK, xem §4) | Không áp dụng | f0569–f0572 |
| 93:32–93:48 (f0573–f0589) | — (cutaway: khu vực kỹ thuật / đường biên, không còn live rộng) | Không áp dụng — video kết thúc ở t=93:48 trong lúc các cảnh này đang diễn ra | f0573–f0589 |

## 6. Ứng viên mâu thuẫn / quan sát mới (chờ quyết — KHÔNG tự lật phán quyết cũ)

### 6.1 T2-ỨNG VIÊN MẠNH — E4 (t=89:47–89:51, f0349–f0351) — câu hỏi ngưỡng "sát"
- Nội dung: defender City bám sau lưng/bên carrier Liverpool #73 qua 3 frame cận, nhưng f0349 còn ~1,5 thân người (chưa "sát"), chỉ f0350 (~0,5) và f0351 (~1) đạt cự ly sát. Ngưỡng P2-4 cho T2 là "≥3 frame CẬN liên tiếp" với presser "sát sau lưng/bên" — E4 đủ 3 frame cận nhưng chỉ 2/3 frame đạt cự ly sát.
- Đối chiếu với E3 (đã xác nhận trong file này): E3 đạt cự ly sát (≤1 thân người) ở cả 3 frame f0264–f0266. Khác biệt giữa E3 và E4 chỉ là cự ly ở frame đầu tiên của chuỗi.
- Câu hỏi cho ba: ngưỡng T2 có yêu cầu "sát" ở TẤT CẢ các frame trong chuỗi không (nếu có, E4 vẫn chỉ là ứng viên), hay chỉ cần ≥2 frame sát trong chuỗi ≥3 frame (nếu vậy, E4 đủ chuẩn thành ca T2 thứ ba)? File này giữ E4 ở mức ỨNG VIÊN, không tự chốt.
- Liên quan: cùng câu hỏi ngưỡng này đã có ở seg-04 §6.5 (E4 của đoạn 04: 3 frame rộng + 2 frame cận) — ba có thể quyết một lần cho cả hai ca.

### 6.2 T5-ỨNG VIÊN YẾU — E1 (f0056, f0058) và E2 (f0220–f0221) — câu hỏi ngưỡng frame
- Nội dung: E1 có 2 lần "2 đỏ cùng gần 1 carrier" nhưng mỗi lần chỉ 1 frame (f0056: #14 trước mặt + 1 đỏ sau lưng-trái; f0058: 2 đỏ kẹp 2 phía), không liên tiếp nhau. E2 có 2 frame liên tiếp (f0220–f0221) với 2 xanh cùng gần carrier #30, nhưng xanh thứ hai chỉ ở ~1,5 thân người phía sau-bên, không khép hẳn vào.
- Mâu thuẫn với: P2-4 §2.2 (T5 = 0 case trong toàn bộ pass 1 + P2-4; "mọi lần đếm clamp đều = 0") — ở mức ứng viên, chưa phải ca đã xác nhận.
- Câu hỏi cho ba: ngưỡng T5 là gì — cần ≥2 frame liên tiếp (thì chỉ E2 đủ chữ, E1 không), hay cần ≥3 frame như E5 của seg-04 (thì cả E1 lẫn E2 đều không đủ)? Và "cùng áp sát" có yêu cầu cả hai presser đều ≤1 thân người không (xanh thứ hai ở E2 chỉ ~1,5 thân người)? Nếu ba chốt ngưỡng 1 frame thì E1 cũng là ứng viên; nếu ngưỡng là ≥3 frame thì chỉ E5 (seg-04) đủ. File này KHÔNG tự chốt ngưỡng — liệt kê cả hai để ba quyết một lần cùng seg-04 §6.1–6.2.

### 6.3 Thẻ vàng t≈90:13–90:15 — người nhận thẻ là ứng viên, chưa phải fact
- Nội dung: trọng tài giơ thẻ vàng ở f0374–f0376; ngay sau đó f0377–f0388 (12 frame) là cận cảnh Liverpool #5 (lưng áo "KONATE 5").
- Câu hỏi cho ba: có chấp nhận "người nhận thẻ là Liverpool #5" từ thứ tự hình ảnh (thẻ → cận cảnh #5) không, hay giữ ở mức BLANK cho tới khi có nguồn khác (biên bản trận đấu)? File này giữ người nhận thẻ = BLANK ở mức fact, #5 chỉ là ỨNG VIÊN mạnh.
- Không mâu thuẫn với phán quyết cũ nào (chưa có phán quyết nào về thẻ trong đoạn này).

### 6.4 Màn hình sân f0268–f0269 đọc được "84:58" và "4–0" — quan sát, không phải mâu thuẫn
- Nội dung: màn hình sân trong nền frame f0268–f0269 (t=88:27–88:28) đọc được đồng hồ "84:58" và tỉ số "4–0" (crest City trên, crest Liverpool dưới).
- Không mâu thuẫn với ground truth: 4 bàn đều của City (t≈2286, 2806, 3155, 3586) và "chưa quan sát được bàn Liverpool" — màn hình 4–0 tại thời điểm này khớp với cả hai. Tỉ số chung cuộc vẫn UNKNOWN (Liverpool vẫn có thể ghi bàn sau thời điểm này — không suy ngược).
- Đồng hồ "84:58" so với giây video 5307–5308 (= 88:27–88:28) cho thấy video chứa ~3,5 phút nội dung ngoài đồng hồ trận đấu (mở đầu/phần đệm) — đây chỉ là quan sát chênh lệch, KHÔNG dùng để đổi bất kỳ timestamp nào ra phút trận. Mọi timestamp trong file này vẫn là giây video.
- Không có câu hỏi cần ba quyết ở đây, chỉ ghi lại để các đoạn khác đối chiếu (nếu màn hình sân xuất hiện ở đoạn khác, so sánh đồng hồ để kiểm tra độ lệch có ổn định không).

### 6.5 Không có mâu thuẫn khác
- Không tìm thấy ứng viên T1 (approach một phía rồi lùi), T3 (khép từ goal-side) hay T4 đủ chuẩn nào trong đoạn. Mẫu chạy song song ở f0091–f0094 (xem §4) KHỚP với phân xử W5 (chạy song song rồi phân kỳ, không phải chase), không ngược.
- 3 điểm đã phân xử ở P2-4 §7 (gesture t≈5110 là của City; W5 là chạy song song rồi phân kỳ, không phải chase; carrier W4 là #22, presser không gán Khusanov) — trong đoạn này chỉ có điểm gesture là thuộc mốc (W7, t≈85:10): kiểm chứng lại ở mức full-res f0071 KHỚP (cử chỉ của cầu thủ áo xanh nhạt, City). Không phát sinh bằng chứng ngược. Nhãn cửa sổ W7 vẫn chờ ba quyết, không tự quyết.
- Cửa sổ neg5395 kiểm chứng lại KHỚP P2-4 §3.7 (xem §5, lát 89:55–90:05).

## 7. BLANK / không đếm được — danh sách chốt

1. Nguyên nhân trigger của mọi episode (E1–E4) = BLANK (không thấy tín hiệu khởi phát).
2. Khoảng cách presser–carrier bằng mét = BLANK toàn đoạn (không hiệu chuẩn được ở 360p/1fps; chỉ ghi định tính theo thân người).
3. Tốc độ đóng (m/s), tốc độ chạy/sprint = BLANK (1fps không đo tốc độ).
4. T1 = 0 episode; T3 = 0 episode; T4 đủ chuẩn = 0; T6 (press-out/swarm) = 0; T5 đã xác nhận = 0 (chỉ có ứng viên §6.2).
5. Không có bàn thắng trong đoạn → không có rest defence trước bàn. RD-(b) = BLANK toàn đoạn (không có cú sút nào được chứng minh).
6. Rest-defence arrival time = BLANK (không có episode hậu vệ chạy về vùng sút).
7. Người nhận thẻ vàng t≈90:13 = BLANK ở mức fact (ứng viên mạnh: Liverpool #5, xem §6.3). Pha phạm lỗi dẫn tới thẻ = BLANK.
8. Cơ chế GK City có bóng ở f0490 = BLANK (không ghi dive/save thành fact).
9. Kết cục cuối của E1 và E3 = UNKNOWN (cắt cảnh sau chuỗi cận). Cơ chế kết thúc pha bóng của E3 (sau f0267) = BLANK.
10. Từng đường chuyền trong đoạn: class file 61 = BLANK (bóng không phân giải chắc ở frame rộng; đường bóng #10 → #30 ở E2 chờ quyết).
11. Flag file 54 cho mọi sự kiện = BLANK (video không cho expectation, xG, xGoT hay denominator nào).
12. Tỉ số thật tại mỗi thời điểm, phút trận, vị trí giờ nghỉ = UNKNOWN. Lý do chuyển phase nhóm tỉ số + thời gian = BLANK cho mọi switch. Màn hình sân f0268–f0269 chỉ là quan sát chữ trong frame, không dùng để đổi timestamp (xem §6.4).
13. Tên cầu thủ: KHÔNG gán tên nào mới (chỉ ghi số áo đọc được + chữ lưng áo như "BERNARDO 20", "KONATE 5"; cầu thủ ghế dự bị chỉ ghi số 9 trên quần ở f0587–f0589, không gán tên).
14. Có phải f0570–f0572 là bóng chết hay kết thúc trận = BLANK (không thấy còi, không thấy cầu thủ rời sân trong các frame đó). Từ f0573 trở đi không còn live rộng — video kết thúc ở t=93:48 trong lúc các cảnh khu vực kỹ thuật/đường biên đang diễn ra.
15. Khoảng giữa các lát cắt live (cutaway xen kẽ) = chưa quan sát. Không nối các lát cắt thành một pha bóng hay một chuỗi nguyên nhân (đặc biệt không nối thẻ vàng f0374 với bất kỳ pha bóng cụ thể nào trước đó, không nối cận cảnh GK f0490 với một cú sút cụ thể nào).
16. GK dive/save = không đo trong hạng mục này (GK ở các snapshot RD chỉ ghi vị trí trong cầu môn, không ghi dive/save).
17. Carrier của E3 có phải cùng cầu thủ với carrier ở f0261–f0263 (live rộng trước chuỗi cận) = BLANK (số áo không đọc được ở cả hai đoạn; camera cắt từ rộng sang cận giữa chừng).

## 8. Đếm file và phạm vi ghi

- File duy nhất viết trong hạng mục này: `segments/seg-08.md` (file này). Frames: 589 frame 1fps trong `segments/frames-08/` (f0001–f0589; trong đó chỉ f0589 là trích bù — xem đầu file). Không trích 5fps (đoạn không có bàn thắng).
- Không sửa file nào khác. Không tách frame cho đoạn khác. Các phán quyết đã có được tái dùng nguyên trạng; mọi điểm mới đều ghi ở mức ỨNG VIÊN chờ quyết (§6), không tự lật.
- Số frame đã kiểm tra: 589 frame 1fps toàn đoạn (qua 30 sheet 20 frame + kiểm tra full-res ~50 frame chốt: 4 chuỗi duel cận, cửa sổ W7, cửa sổ neg5395 + chuyển pha f0364, thẻ vàng + lưng áo #5, màn hình sân f0268–f0269, GK f0490–f0491, frame live cuối f0570–f0573, 9 snapshot RD). Trong đó: 480 frame live rộng, 20 frame cận live (4 chuỗi duel), 89 frame cutaway.
