# Segment 07 — City v Liverpool (FA Cup QF 2025-26), t=72:00–84:00 (giây video 4320–5040)

- PROVISIONAL — ☐ Not done (chưa qua LAP-10X, chưa qua QC độc lập, không ghi green_bug_free).
- Nguồn video duy nhất: `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, 25fps, KHÔNG scorebug, KHÔNG đồng hồ trận đấu). Mọi timestamp là GIÂY VIDEO, ghi dạng t=MM:SS, KHÔNG đổi ra phút trận.
- Phương pháp: đọc theo brief chung `cycles/cycle-city-liv-pressing-deep-2026-11-14/WORKER-BRIEF.md` + catalog P2-4 (T1–T6) + luật phase file 87 §7 + rest defence 2 số (P2-3). Đọc bằng sheet 10 frame (5×2, 320×180/frame) cho toàn đoạn, rồi đọc full-res 1fps để xác minh từng ứng viên episode; 2 cửa sổ 5fps cho E6 và E8 (xem §1.3).
- Tỉ số chung cuộc UNKNOWN, vị trí half-time UNKNOWN. Đoạn này KHÔNG có bàn thắng nào (4 bàn đã chốt đều ngoài đoạn: t≈2286, 2806, 3155, 3586).

## 1. Kiểm tra frame + đính chính tin giao việc

### 1.1 Frame 1fps
- Lúc nhận việc: `segments/frames-07/` có 720 file (f4320–f5039), thiếu đúng 1 giây: **f5040**.
- Đã trích bù: `ffmpeg -ss 5040 -i "<video>" -frames:v 1 f5040.jpg` — sau đó đủ 721 file (f4320–f5040), tên file = giây video tuyệt đối. Không trích lại đoạn.
- 5fps (theo brief §phương pháp bước 3, chỉ quanh 2 episode rõ nhất; các episode còn lại là frame rộng 1fps đã đủ đếm hành vi, và tốc độ đóng m/s vẫn BLANK vì không hiệu chuẩn được mét — xem §6):
  - `frames-07/fps5-e6-t5cand/` — 105 frame, 5fps, t=4458–4478 (quanh E6, ứng viên T5).
  - `frames-07/fps5-e8-t2/` — 85 frame, 5fps, t=4588–4604 (quanh E8, T2 đoạt bóng).
  - Kết quả 5fps: E6 — kẹp 2 người chỉ giữ ~0,4–0,6s (4468.4–4468.8), sau đó còn 1 sát (xem E6); E8 — bóng đổi chân trong khoảng 4593.8–4594.2 khi presser đã sát sau lưng, cơ chế (tắc bóng từ sau / chặn đường chuyền) vẫn không phân giải chắc ở 360p. Tốc độ đóng m/s = BLANK cả hai (không có mốc sân trong frame cận để hiệu chuẩn mét).

### 1.2 Đính chính 2 điểm trong tin giao việc
- **Peak t≈4030 KHÔNG nằm trong đoạn này** (4030 < 4320). Không kiểm chứng lại được peak 4030 từ đoạn 4320–5040; phán quyết cũ ("peak 4030 KHÔNG phải cú sút đã chứng minh") giữ nguyên, không chạm vào.
- **Scan4700 (t≈4700–4720) CÓ nằm trong đoạn** — đã kiểm chứng lại ở mức full-res (§4.2): T3 tại f4711–4713 giữ nguyên phán quyết P2-4, không có bằng chứng ngược.
- **Cử chỉ t≈5110 KHÔNG nằm trong đoạn này** (5110 > 5040). Không kiểm chứng, phán quyết cũ giữ nguyên.

## 2. Catalog episode pressing

Ký hiệu: "episode" = chuỗi frame liên tiếp đủ ngưỡng đếm P2-4 (§2.1/§2.2). "Ứng viên" = chưa đủ ngưỡng, ghi riêng, không nâng thành episode. Trigger = BLANK cho mọi episode (không cửa sổ nào cho thấy tín hiệu khởi phát — bóng 360p/1fps không phân giải chắc ở khoảnh khắc bắt đầu; KHÔNG viết "vì X nên press"). Khoảng cách mét = BLANK toàn bộ (không hiệu chuẩn được qua mốc sân); chỉ ghi định tính (sát người ~1 thân người / jockey ~2–3m / giữ khoảng). Số áo chỉ ghi khi đọc chắc ở frame cận; không đọc được thì ghi role + "số áo không đọc được", KHÔNG đoán tên.

| Mã | t (video) | Đội pressing | Mã T | Trigger | Số người pressing + frame đếm | Khoảng cách định tính | Kết quả | Sau 5–8s không đoạt được bóng thì làm gì |
|---|---|---|---|---|---|---|---|---|
| E1 | 4320–4321 (2 frame cận) | Liverpool | chưa xếp (ứng viên T2/T5, không đủ ngưỡng) | BLANK | 1 sát + 1 ở ~2–3m (đếm f4320–f4321): f4320 đỏ #22 sát carrier City (~1 thân người, phía trước-bên), đỏ thứ hai ~3m; f4321 đỏ #6 ~2–3m phía trước-trái, đỏ #73 ~2m sau lưng carrier | sát người (người gần nhất) / jockey (người thứ hai) | UNKNOWN — camera cắt sang wide f4322 ở vùng khác, không nối được | Không ghi được (cắt cảnh) |
| E2 | 4323–4325 | City | T3 | BLANK | 1 (đếm f4324): hậu vệ xanh sát cầu thủ đỏ ở chấm phạt đền, phía goal-side; cụm xanh vẫn nén | sát người (~1 thân người) | Không đoạt được bóng; bóng vẫn ở 1/3 cuối City tới f4329 | f4330–f4332 bóng về giữa sân — Liverpool probing kết thúc, City giữ shape, không đuổi tiếp |
| E3 | 4376–4378 | City | T3 | BLANK | 1 (đếm f4378): hậu vệ xanh khép gần cầu thủ đỏ ở mép arc, phía goal-side; cụm vẫn nén | sát người (~1–2m) | Không đoạt được bóng; Liverpool vẫn probing tới f4384 | f4385–f4389 bóng về giữa sân — City giữ shape |
| E4 | 4381–4383 | City | T2 (bản rộng — xem ghi chú) | BLANK | 1 (đếm f4382): presser xanh sát sau lưng carrier đỏ ở biên trái, giữ qua 3 frame rộng liên tiếp; presser thứ hai = 0 sát (người xanh thứ hai ở f4383 cách ~2–3m, chỉ jockey) | sát người (~1 thân người), bám sau lưng | Không đoạt được bóng trong cửa sổ | f4388–f4391 bóng về giữa sân — City giữ shape |
| E5 | 4456–4458 | City | ứng viên T2 (2 frame < ngưỡng 3) | BLANK | 1 (đếm f4457): presser xanh sát sau lưng carrier đỏ ở biên phải (~1–1,5m), giữ 2 frame rộng | sát người, bám sau lưng | Bóng sang chân cầu thủ City ở f4458 (cơ chế UNKNOWN — có thể đoạt bóng hoặc chuyền hỏng/chặn đường chuyền, không phân giải chắc) | f4463–f4466 City vẫn probing 1/3 cuối Liverpool (không reset — bóng đã đổi chủ) |
| E6 | 4468–4470 (3 frame cận) | City | **ỨNG VIÊN T5 — chờ quyết** (xem §5.1); kèm theo đủ T2 ở mức 1 presser | BLANK | 2 cùng áp sát trong f4468 (đếm f4468): City #27 (~1m phía trước carrier) + City #26 (~1m phía sau-trái, sát bóng); f4469–f4470 chỉ còn 1 sát (người còn lại lùi về ~2m). Carrier: Liverpool #18 (số 18 đọc được trên quần ở f4469; tên BLANK). 5fps xác nhận kẹp 2 người chỉ giữ ~0,4–0,6s (4468.4–4468.8) | sát người (cả hai ở f4468) | Không đoạt được bóng trong 3 frame cận; carrier vẫn giữ bóng qua f4470 | UNKNOWN — camera cắt sang wide f4471 ở vùng khác, không nối được |
| E7 | 4507–4508 | — | chưa xếp (duel/trượt ngã, carrier BLANK) | BLANK | Không đếm được presser: f4507 đỏ đứng, xanh ~2m; f4508 đỏ nằm sân trượt, xanh ~1m, bóng ở chân đỏ. Hai cách đọc (xanh press đỏ có bóng / đỏ trượt tắc bóng của xanh) đều khớp frame — không chọn một bên | 1 frame sát (f4508) | Đỏ vẫn giữ bóng ở f4509 (đứng dậy, xanh ~1,5m); bóng sau đó BLANK | f4515–f4516 City vẫn probing 1/3 cuối Liverpool |
| E8 | 4592–4594 | City | T2 (bản rộng — xem ghi chú) | BLANK | 1 (đếm f4593): presser xanh sát sau lưng carrier đỏ ở biên phải, giữ qua 3 frame rộng (f4592–f4594); 5fps xác nhận bám sát liên tục ~3s. Presser thứ hai = 0 sát | sát người (~1 thân người), bám sau lưng | **Đoạt được bóng** — bóng sang chân presser City ở f4594; cơ chế UNKNOWN (5fps chỉ thu hẹp cửa sổ đổi chân về 4593.8–4594.2, không phân giải được tắc bóng hay chặn chuyền) | Bóng đã đổi chủ — City tiếp tục probing 1/3 cuối Liverpool tới f4602, không reset |
| E9 | 4637–4638 | Liverpool | ứng viên T1 (2 frame) | BLANK | 1 (đếm f4637): đỏ tiếp cận carrier City ở giữa sân từ một phía, phần còn lại giữ shape; bóng ở chân xanh f4637, sang chân đỏ f4639 (cơ chế UNKNOWN) | sát người (~1m) ở f4637–f4638 | Bóng sang chân đỏ ở f4639 (không rõ tắc bóng hay chuyền) | f4644–f4646 bóng đã lại ở 1/3 cuối Liverpool, City tấn công — đổi chủ nhanh, cơ chế BLANK |
| E10 | 4645–4647 | City | ứng viên T1 (1 frame tiếp cận sát + trượt) | BLANK | 1 (đếm f4645): xanh tiếp cận hậu vệ đỏ có bóng gần vòng cấm Liverpool từ phía sân (không phải goal-side); f4646 đỏ trượt ngã (phá bóng/trượt chân — không phân giải chắc), f4647 đỏ vẫn giữ bóng, xanh ~2m sau lưng | sát người (~1m) ở f4645, jockey (~2m) ở f4647 | Không đoạt được bóng — đỏ giữ bóng qua pha trượt | f4652–f4653 tình huống bóng chết (đá phạt, đội đá BLANK — xem §3.4); không gán bóng chết này là hệ quả của pha trượt |
| E11 | 4711–4713 | Liverpool | T3 (giữ phán quyết P2-4 — xem §4.2) | BLANK | 1 (đếm f4713): hậu vệ đỏ khép gần carrier City ở vùng arc, phía goal-side, sát ~1 thân người; cụm đỏ vẫn nén goal-side. f4711 ~1,5m, f4712 ~2m — khép dần qua 3 frame | khép dần 2m → ~1m | Không đoạt được bóng trong cửa sổ; không sút nào phân giải chắc sau đó | Cắt cảnh cận GK f4715–f4716; f4718–f4721 bóng về giữa sân — Liverpool giữ shape |
| E12 | 4923–4925 | City | T1 (ứng viên ở mức jockey tĩnh — bóng BLANK) | BLANK | 1 (đếm f4924): hậu vệ xanh đối mặt carrier đỏ ở biên trái 1/3 cuối City, giữ ~1m qua 3 frame; phần còn lại giữ shape. Carrier suy từ lãnh thổ (Liverpool đang tấn công cầu môn City); bóng BLANK cả 3 frame | jockey tĩnh (~1 thân người), đối mặt | Không đoạt được bóng quan sát được | f4930–f4933 bóng về giữa sân — City giữ shape |
| E13 | 4951–4952 | Liverpool | T3 | BLANK | 1 (đếm f4952): hậu vệ đỏ khép gần carrier City ở mép vòng cấm, phía goal-side, sát ~0,5–1m; bóng phân giải được ở chân carrier (f4952); cụm đỏ vẫn nén | sát người (~0,5–1m) | Không đoạt được bóng trong cửa sổ | f4958–f4960 bóng về giữa sân — Liverpool giữ shape |
| E14 | 4963–4966 (4 frame cận) | City | chưa xếp (duel 1v1 + cover — xem §5.2) | BLANK | 1 sát tại mỗi frame, nhưng presser chính đổi người giữa chuỗi: f4963 #27 ~1,5m phía trước + #47 ~2m sau; f4964 #27 ~2m + #47 ~2,5m; f4965 #27 ~2–3m (đã bị vượt) + #47 ~2m; f4966 #47 ~1m phía trước + #27 ~3m. Không có frame nào 2 người cùng <1m. Carrier: Liverpool, số áo không đọc chắc (f4965 đọc được 17 trên quần; f4966 đọc mờ — ghi BLANK, không chốt 17); tên BLANK | sát người (người gần nhất) / jockey ~2–3m (người cover) | Không đoạt được bóng — carrier giữ bóng qua cả 4 frame | UNKNOWN — f4967 wide giữa sân, không nối được |

Ghi chú ngưỡng T2 "bản rộng": ngưỡng gốc P2-4 §2.1 viết cho chuỗi cận (≥3 frame cận). E4 và E8 đủ hành vi (1 presser bám sát sau lưng carrier qua ≥3 frame, dispossession = 0 trong chuỗi E4; E8 đoạt bóng ở frame cuối) nhưng chỉ có frame rộng, không có chuỗi cận. Ghi mã T2 kèm chú thích này, không sửa ngưỡng gốc.

## 3. Snapshot rest defence RD-(a)/(b)

Định nghĩa theo P2-3: RD-(a) = số người goal-side thấy được (giữa bóng và cầu môn mình); RD-(b) = số người trong lane sút/cover. Chỉ đếm khi bóng phân giải được hoặc suy được từ cụm duel rõ; bóng BLANK thì RD = BLANK (không suy từ shape tấn công). Số có "~" là ước (bóng suy từ cụm, không phân giải chắc). GK ghi riêng (+GK). Đoạn này KHÔNG có bàn thắng → không có RD "ngay trước bàn" (không áp dụng).

| Lát cắt (video t) | Hướng tấn công | Bối cảnh | RD-(a) | RD-(b) | Ghi chú đếm |
|---|---|---|---|---|---|
| f4324 (E2) | Liverpool → cầu môn City | Liverpool probing, City goal-side + T3 | ~2 | ~1 | Xanh ở chấm phạt đền (1) + GK vàng (1) là goal-side rõ; xanh ở biên phải không goal-side. Bóng suy từ cụm đỏ–xanh tại chấm phạt đền (BLANK) |
| f4377 (E3) | Liverpool → cầu môn City | Liverpool probing arc, City goal-side + T3 | ~2 (+GK) | ~1 | Xanh khép arc (1) + xanh phải (1) + GK trong cầu môn; xanh ở làn (1). Bóng BLANK |
| f4382 (E4) | Liverpool → cầu môn City | Carrier đỏ ở biên trái xa cầu môn | Không áp dụng | Không áp dụng | Bóng ở biên giữa sân, xa cầu môn — RD không có ý nghĩa |
| f4457 (E5) | Liverpool thoát pressing ở biên phải | Carrier đỏ ở biên phải 1/3 cuối Liverpool | Không áp dụng | Không áp dụng | Bóng xa cầu môn Liverpool |
| f4468 (E6) | Liverpool, cận cảnh biên | Duel cận, không thấy cầu môn | BLANK | BLANK | Cận cảnh, ngoài frame = UNKNOWN |
| f4593 (E8) | Liverpool thoát pressing ở biên phải | Carrier đỏ ở biên phải gần vòng cấm Liverpool | ~2 (+GK) | ~1 | Đỏ gần làn (1) + đỏ ở box (1) + GK xanh lá trong cầu môn. Bóng ở chân carrier đỏ (phân giải được) |
| f4646 (E10) | Liverpool, hậu vệ đỏ trượt gần vòng cấm mình | Đỏ trượt, xanh ~1m | ~2–3 (+GK) | ~1 | Đỏ trong box (2–3) + GK xanh lá; đỏ trượt nằm trong làn. Bóng ở chân đỏ trượt |
| f4713 (E11) | City → cầu môn Liverpool | City ở arc, Liverpool goal-side + T3 | ~3 (+GK) | ~2 | Đỏ kẹp carrier (1) + đỏ ở box (1) + đỏ gần cầu môn (1) + GK xanh lá; 2 đỏ trong/kề làn. Bóng suy từ cụm arc (BLANK) |
| f4924 (E12) | Liverpool → cầu môn City | Liverpool probing, City goal-side + T1 | ~3 (+GK) | ~1 | Xanh ở chấm phạt đền/arc (2) + xanh kẹp carrier (1) + GK vàng; 1 xanh trong làn. Bóng BLANK |
| f4952 (E13) | City → cầu môn Liverpool | City ở mép vòng cấm, Liverpool goal-side + T3 | ~3 (+GK) | ~1 | Đỏ kẹp carrier (1) + đỏ ở arc (1) + đỏ gần cầu môn (1) + GK xanh lá; đỏ kẹp nằm trong làn. Bóng ở chân carrier (phân giải được) |
| f4448, f4512, f5012 (presence, không episode) | City → cầu môn Liverpool | City ở final-third, chỉ presence | BLANK | BLANK | Bóng BLANK ở cả 3 lát cắt — presence ≠ press (N2), không đếm RD từ shape |

## 4. Nhãn phase theo lát cắt (file 87 §7)

Ký hiệu: (state_City, state_Liverpool). Hai đội không bao giờ cùng state. Lý do chuyển ghi theo file 87 §7 (restart / đổi quyền / đổi vùng / press không nổ / tỉ số + thời gian). **Cột tỉ số + thời gian luôn BLANK** — tỉ số thật và phút trận đều UNKNOWN; ví dụ 4-0 hiệp hai / 3-0 phút 80 KHÔNG phải ngưỡng cứng, KHÔNG gán vào trận này. Restart (ném biên / phát bóng / phạt / phạt góc) → đội restart BUILD-UP trước rồi mới switch (Luật 2).

| Lát cắt (video t) | Cặp state | Lý do chuyển (file 87 §7) | Bằng chứng frame |
|---|---|---|---|
| 4320–4321 | CHƯA PHÂN LOẠI ĐƯỢC (cận cảnh duel, không thấy toàn sân) | Không ghi switch — không đủ dữ liệu sân | f4320–f4321 cận live |
| 4322–4329 | (City GOAL-SIDE SHAPE + T3, Liverpool FINAL-THIRD PROBING) | Không thấy switch vào (Liverpool đã ở final-third từ frame live đầu tiên sau cận cảnh) | f4322–f4329 + E2 (f4323–f4325) |
| 4330–4375 | (City BUILD-UP / PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Switch ~4330: đổi vùng (bóng rời final-third về giữa sân) | f4330–f4375; T3 E3 (f4376–f4378) xuất hiện trong cùng state, không phải switch |
| 4376–4378 | T3 trong cùng state (không switch state đội) | Không áp dụng — T3 là hành vi trong shape, lý do khép vào = BLANK | f4376–f4378 |
| 4380–4384 | (City GOAL-SIDE SHAPE + T2, Liverpool FINAL-THIRD PROBING) | Switch ~4380: đổi vùng (bóng vào 1/3 cuối City) | f4380–f4384 + E4 (f4381–f4383) |
| 4385–4395 | (City BUILD-UP, Liverpool MID-BLOCK) | Switch ~4385: đổi vùng (bóng rời final-third về giữa sân) | f4385–f4395 |
| 4396–4443 | — (loại khỏi live state) | Không áp dụng — thay người City (#10 ra, #4 vào, bảng f4397) + replay bàn cũ (f4430–f4439, xem §7) + cận cảnh cầu thủ (f4440–f4443) | f4396–f4443 |
| 4444–4479 | (City FINAL-THIRD PROBING, Liverpool GOAL-SIDE SHAPE) | Bóng sống lại sau thay người; đội cầm bóng lúc vào cuộc = BLANK (11s cutaway che khuất). Ghi state từ frame rộng đầu tiên quan sát được (City đã ở 1/3 cuối Liverpool); switch chính xác = BLANK, ứng viên: đổi vùng | f4444–f4479 + E5 (f4456–f4458) + E6 (f4468–f4470) |
| 4480–4499 | (City PROGRESSION, Liverpool MID-BLOCK) | Switch ~4480: đổi vùng (bóng rời final-third về giữa sân) | f4480–f4499 |
| 4500–4539 | (City FINAL-THIRD PROBING ↔ PROGRESSION, Liverpool GOAL-SIDE SHAPE ↔ MID-BLOCK) | Không switch rõ — bóng qua lại giữa sân ↔ mép arc trong 40s, không state nào giữ >5s; ghi ở mức lãnh thổ, không ép một nhãn | f4500–f4539 + E7 (f4507–f4508) |
| 4540–4564 | — (loại khỏi live state, trừ restart) | Không áp dụng — cận cảnh Foden #47 (f4540–f4549), phạt góc Liverpool (f4550–f4553, taker #14 — xem §4.1), khán đài/ghế dự bị (f4554–f4564) | f4540–f4564 |
| 4565–4581 | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Hậu quả set-piece (sau phạt góc Liverpool); bóng về giữa sân từ f4574 — switch về sau: đổi vùng | f4565–f4581 (cụm trong box f4566–f4573 là set-piece, không phải press) |
| 4588–4602 | (City FINAL-THIRD PROBING, Liverpool GOAL-SIDE SHAPE) | Switch ~4588: đổi vùng (bóng vào 1/3 cuối Liverpool) | f4588–f4602 + E8 (f4592–f4594) |
| 4603–4615 | (City PROGRESSION, Liverpool MID-BLOCK) | Switch ~4603: đổi vùng (bóng rời final-third) | f4603–f4615 |
| 4616–4622 | — (loại 4616–4618 cận cảnh cầu thủ đỏ) / midfield f4619–f4622 | Không ghi switch | f4616–f4622 |
| 4628–4651 | (City FINAL-THIRD PROBING, Liverpool GOAL-SIDE SHAPE) | Switch ~4628: đổi vùng (bóng vào 1/3 cuối Liverpool) | f4628–f4651 + E9 (f4637–f4638) + E10 (f4645–f4647) + đá phạt f4650–f4653 (xem §4.1) |
| 4652–4677 | — (loại khỏi live state) | Không áp dụng — khán đài (f4652–f4661), cận cảnh O'Reilly #33 (f4662–f4669), dugout (f4670–f4677) | f4652–f4677 |
| 4680–4683 | (City FINAL-THIRD PROBING, Liverpool GOAL-SIDE SHAPE) | Switch ~4680: đổi vùng (bóng vào 1/3 cuối Liverpool) | f4680–f4683 |
| 4684–4699 | (City PROGRESSION, Liverpool MID-BLOCK) | Switch ~4684: đổi vùng (bóng rời final-third) | f4684–f4699 |
| 4700–4714 | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE + T3) | Switch ~4700: đổi vùng (bóng vào 1/3 cuối Liverpool) | f4700–f4714 + E11 (f4711–f4713) |
| 4715–4716 | — (loại khỏi live state) | Không áp dụng — cận GK áo xanh lá | f4715–f4716 |
| 4717–4739 | (City PROGRESSION, Liverpool MID-BLOCK) | Switch ~4717: đổi vùng (bóng về giữa sân); excursion 4727–4734 về 1/3 cuối Liverpool không đủ thành switch state giữ | f4717–f4739 |
| 4740–4771 | (City PROGRESSION, Liverpool MID-BLOCK) | Không có switch | f4740–f4771 (duel giữa sân + cầu thủ nằm sân f4757–f4761, xem §6) |
| 4772–4823 | — (loại khỏi live state) | Không áp dụng — Haaland rời sân vỗ tay (f4772–f4779, thay người; người vào BLANK), khán đài (f4780–f4789), đường biên (f4790–f4799), cận cảnh City #7 + ghế dự bị Liverpool, Salah #11 cầm áo (f4800–f4823; có thể chuẩn bị vào sân — chưa xác nhận, không thấy bảng thay người) | f4772–f4823 |
| 4824–4891 | (City PROGRESSION, Liverpool MID-BLOCK) | Không có switch (bóng ở giữa sân; excursion 4830–4834 về 1/3 cuối City không đủ thành switch giữ) | f4824–f4891 (cầu thủ City nằm sân f4831–f4833; cụm tranh chấp f4877–f4882, xem §6) |
| 4892–4909 | — (loại khỏi live state) | Không áp dụng — cận cảnh Van Dijk (f4892–f4894), dugout (f4895–f4909) | f4892–f4909 |
| 4910–4916 | (City PROGRESSION, Liverpool MID-BLOCK) | Không có switch | f4910–f4916 |
| 4917–4929 | (City GOAL-SIDE SHAPE + T1, Liverpool FINAL-THIRD PROBING) | Switch ~4917: đổi vùng (bóng vào 1/3 cuối City) | f4917–f4929 + E12 (f4923–f4925) |
| 4930–4944 | (City PROGRESSION, Liverpool MID-BLOCK) | Switch ~4930: đổi vùng (bóng rời final-third) | f4930–f4944 (cầu thủ City nằm sân f4936, xem §6) |
| 4945–4959 | (City FINAL-THIRD PROBING, Liverpool GOAL-SIDE SHAPE + T3) | Switch ~4945: đổi vùng (bóng vào 1/3 cuối Liverpool) | f4945–f4959 + E13 (f4951–f4952) |
| 4960–4962 | (City PROGRESSION, Liverpool MID-BLOCK) | Switch ~4960: đổi vùng | f4960–f4962 |
| 4963–4966 | CHƯA PHÂN LOẠI ĐƯỢC ở mức chuyền (cận cảnh duel, không thấy toàn sân) | Không ghi switch | f4963–f4966 cận live + E14 |
| 4967–4979 | (City PROGRESSION, Liverpool MID-BLOCK) | Không có switch | f4967–f4979 |
| 4980–4981 | (City PROGRESSION, Liverpool MID-BLOCK) | Không có switch | f4980–f4981 |
| 4982–5008 | — (loại khỏi live state) | Không áp dụng — góc rộng khán đài/sân (f4982–f5003; GK áo vàng đứng xa ở cuối sân đối diện f5000–f5003, nghi chuẩn bị phát bóng — chưa phân xử chắc), khán đài tối (f5004–f5008) | f4982–f5008 |
| 5009–5014 | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Bóng sống lại sau cutaway; đội cầm bóng lúc vào cuộc = BLANK; ghi state từ frame rộng đầu tiên quan sát được | f5009–f5014 |
| 5015–5040 | (City PROGRESSION, Liverpool MID-BLOCK) | Switch ~5015: đổi vùng (bóng rời final-third) | f5015–f5040 |

### 4.1 Restart trong đoạn (luật phase Luật 2)
| Restart | t | Đội | Ghi chú |
|---|---|---|---|
| Thay người City | ~4396–4399 | City | Bảng "10 4": #10 ra, #4 vào (cầu thủ #4 đứng cạnh bảng, f4397; tên BLANK). Đây là thay người trong lúc bóng chết, không phải restart phát bóng — không gán BUILD-UP từ đây. |
| Phạt góc Liverpool | ~4550–4553 | Liverpool | Taker Liverpool #14 (số 14 đọc được trên quần, f4551; tên BLANK), bóng đặt ở cung góc, trọng tài biên đứng cạnh. Theo Luật 2: Liverpool BUILD-UP trước sau khi bóng vào cuộc; switch tiếp theo BLANK (11s cutaway f4554–f4564 che khuất). |
| Đá phạt (đội đá BLANK) | f4650–f4653 | BLANK | Cầu thủ hai đội xếp hàng trong vòng cấm Liverpool, trọng tài giơ tay tổ chức (f4651). Chưa phân xử chắc đội nào đá (không thấy bóng/cầu thủ đá phạt); loại bóng chết cụ thể chưa phân xử — không gán BUILD-UP cho đội nào. |
| Haaland rời sân | ~4772–4779 | City | Haaland vỗ tay đi ra (f4772–f4779); người vào sân BLANK (không thấy bảng thay người trong đoạn). |
| Nghi phát bóng (goal-kick) | f5000–f5003 | BLANK | Góc rộng toàn sân, GK áo vàng đứng xa ở cuối sân đối diện; chưa phân xử chắc là phát bóng của đội nào — không gán state. |

### 4.2 Kiểm chứng lại scan4700 (t≈4700–4720) — giữ phán quyết P2-4
- Đã đọc full-res f4700–f4720 (trừ f4715–f4716 cận GK, loại ra). **T3 tại f4711–f4713 GIỮ NGUYÊN**: 1 hậu vệ đỏ khép dần từ ~2m (f4712) xuống ~1m (f4713) về phía carrier City ở vùng arc, phía goal-side, cụm đỏ vẫn nén — đủ ngưỡng T3 ở mức chuỗi 3 frame (đọc ở mức chuỗi, không chỉ 1 frame f4712; riêng f4712 chỉ ~2m, là jockey nếu đọc lẻ).
- Không có swarm/press-out nào trong 4700–4720 (press-jump = 0). Không sút nào phân giải chắc. Không bằng chứng ngược phán quyết P2-4 §3.9.
- f4715–f4716: cận GK áo xanh lá đeo găng tay trước lưới — cutaway, loại ra; không dùng để gán GK cho f4712 (giữ quy tắc P2-4).

## 5. Ứng viên mâu thuẫn (chờ quyết — KHÔNG tự lật phán quyết cũ)

### 5.1 E6 — ứng viên T5 đầu tiên trong toàn bộ pass 1 + P2-4 (f4468–f4470)
- **Nội dung ứng viên:** f4468 (cận live): City #27 (~1m phía trước carrier Liverpool #18) + City #26 (~1m phía sau-trái, sát bóng) cùng áp sát một carrier trong cùng frame — đủ ngưỡng định tính T5 ("2 hậu vệ cùng áp sát một carrier trong cùng frame"). 5fps xác nhận kẹp 2 người giữ ~0,4–0,6s (4468.4–4468.8); f4469–f4470 chỉ còn 1 sát (người còn lại lùi về ~2m).
- **Vì sao chỉ là ứng viên, chưa phải ca T5 đã chốt:** (a) kẹp 2 người chỉ giữ <1s rồi tan — chưa rõ là coordinated press có chủ ý hay 2 hậu vệ cùng lao vào một duel rồi một người lùi làm cover; (b) ngưỡng 5m của file 34 KHÔNG đo được ở 360p (khoảng cách chỉ định tính "~1m"); (c) kết cục UNKNOWN (cắt cảnh f4471, không nối được) — không biết carrier có thoát hay mất bóng sau pha kẹp; (d) phán quyết hiện hành (P2-4 §2.2) là T5 = 0 ca trong toàn bộ pass 1 + P2-4 — một frame cận duy nhất chưa đủ lật thành "T5 có ca" nếu không có quyết của ba.
- **Cần ba quyết:** có tính E6 là ca T5 đầu tiên (và sửa catalog P2-4), hay giữ T5 = 0 với lý do kẹp quá ngắn/không đủ bằng chứng phối hợp? File này KHÔNG tự quyết.

### 5.2 E14 — KHÔNG phải ứng viên T5 (ghi rõ để khỏi đọc nhầm)
- Ở mức sheet, f4963–f4966 trông như 2 City (#27 + #47) kẹp carrier đỏ. Ở mức full-res: không có frame nào cả hai cùng <1m (#27 ~1,5–3m khi #47 ~1–2m và ngược lại; presser chính đổi người giữa chuỗi). Đây là duel 1v1 + cover, không phải clamp. Không đưa vào §5.1.

### 5.3 Không có bằng chứng ngược nào khác
- Không tìm thấy ứng viên T4 (transition chase đủ 3 điều kiện vòng 08 S1) trong đoạn — các pha chạy cùng hướng đều thiếu carrier xác định hoặc thiếu thu hẹp khoảng cách đo được.
- Không tìm thấy ứng viên T6 (press-out/swarm) — press-jump = 0 trong toàn bộ ~491 frame rộng live.
- Gesture HLV Guardiola chỉ tay f4623–f4627 (cận cảnh, xem §7) là cử chỉ của HLV trên đường biên, không phải trigger của cầu thủ — không tính là trigger (N1), không phải bằng chứng ngược.
- Phán quyết cũ về peak 4030 / cử chỉ t≈5110 không nằm trong đoạn nên không kiểm chứng lại (xem §1.2).

## 6. BLANK / không đếm được — danh sách chốt

1. Nguyên nhân trigger của mọi episode (E1–E14) = BLANK — không cửa sổ nào cho thấy tín hiệu khởi phát.
2. Khoảng cách presser–carrier bằng mét = BLANK toàn đoạn (kể cả chuỗi cận E1/E6/E14: "sát người" chỉ là mức định tính ~1 thân người, không phải số mét; không có mốc sân trong frame cận để hiệu chuẩn).
3. Tốc độ đóng (m/s) = BLANK toàn đoạn (5fps quanh E6/E8 không đo được vì không hiệu chuẩn mét; xem §1.1).
4. Tỉ số thật tại mỗi thời điểm, phút trận, vị trí giờ nghỉ = UNKNOWN. Lý do chuyển phase nhóm tỉ số + thời gian = BLANK cho mọi switch.
5. Tên cầu thủ: KHÔNG gán tên nào mới trong file này. Số áo chỉ đọc chắc: đỏ #22 (f4320), đỏ #6 + #73 (f4321), City #27 + #26 (f4468), Liverpool #18 (quần, f4469), City #27 + #47 (f4963–f4966), Liverpool #14 (quần, f4551 — taker phạt góc), City #4 (f4397 — vào sân), City #10 (f4397 — ra sân), Foden #47 (f4540–f4549, cận cảnh), O'Reilly #33 (f4662–f4669, cận cảnh), Liverpool #4 (f4435, replay — không phải live), Salah #11 (f4820–f4823, ghế dự bị). Mọi role khác ghi role + "số áo không đọc được".
6. Carrier Liverpool ở E14: số áo không đọc chắc (f4965 đọc được 17 trên quần; f4966 đọc mờ — không chốt 17).
7. Cụm tranh chấp không xếp được thành episode (không xác định được carrier/presser, bóng BLANK): f4757–f4761 (giữa sân, 1 cầu thủ City nằm/khom sân, 1 đỏ đứng sát ~1m; nguyên nhân UNKNOWN); f4877–f4879 + f4881–f4882 (cụm 3–5 cầu thủ đỏ–xanh gần nhau ở giữa sân, bóng + carrier BLANK); f5012 (cụm 3–4 cầu thủ ở mép arc Liverpool, bóng + carrier BLANK).
8. Cầu thủ nằm sân (nguyên nhân UNKNOWN — phạm lỗi/chấn thương/va chạm đều không phân giải chắc; bóng BLANK; không ghi thành episode): City nằm sân trong vòng cấm City f4831–f4833 (1–2 đỏ đứng sát); City nằm sân giữa sân f4936 (2 đỏ đứng sát); City khom/nằm sân giữa sân f4757–f4760 (cùng cụm §6.7); đỏ trượt ngã f4508 + f4646 (đỏ vẫn giữ bóng sau đó — ghi ở E7/E10, không ghi là phạm lỗi).
9. RD-(a)/(b) = BLANK tại mọi lát cắt bóng BLANK (f4448, f4512, f5012) và mọi frame cận không thấy cầu môn (f4468, f4320–f4321); RD không áp dụng khi bóng ở biên xa cầu môn (f4382, f4457).
10. Đội cầm bóng lúc bóng sống lại sau cutaway dài = BLANK tại f4444 (sau thay người) và f5009 (sau cutaway khán đài); switch vào state sau đó ghi từ frame rộng đầu tiên quan sát được, trigger chính xác BLANK.
11. Loại bóng chết ở f4650–f4653 (đội đá BLANK) và nghi phát bóng f5000–f5003 (chưa phân xử chắc) = chưa phân xử — không gán BUILD-UP cho đội nào.
12. Người vào sân thay Haaland (~4773–f4779) = BLANK; Salah #11 có vào sân sau f4823 không = BLANK (chỉ thấy cầm áo trên ghế dự bị).
13. Tốc độ chạy / sprint / walking share = BLANK (frame tĩnh 1fps không đo tốc độ — theo vòng 08 S2).
14. Flag file 54 cho mọi sự kiện = BLANK (không có expectation/xG/xGoT/denominator từ video).
15. Khoảng giữa các cửa sổ live bị cutaway che (4396–4443, 4540–4564, 4652–4677, 4772–4823, 4892–4909, 4982–5008) = chưa quan sát. Không nối các lát cắt live thành một pha bóng hay một chuỗi nguyên nhân qua cutaway (đặc biệt không nối phạt góc Liverpool f4551 với pha City tấn công f4566+; không nối duel cận E1/E6/E14 với frame wide sau cắt cảnh).
16. GK dive/save = không đo trong đoạn này (GK chỉ ghi vị trí trong cầu môn: vàng = City, xanh lá = Liverpool).

## 7. Cutaway / replay / số liệu board — loại khỏi state live

Tổng 721 frame: live ~500 frame (491 rộng + 9 cận live: f4320–f4321, f4468–f4470, f4963–f4966); cutaway/replay ~221 frame. Danh mục cutaway (đã đọc ở mức sheet + spot-check full-res):

| Khoảng (video t) | Nội dung | Phân loại |
|---|---|---|
| 4340–4349 | Cận cảnh Haaland #9 đi bộ (mặt trung tính, không ăn mừng) | Cutaway — không phải ăn mừng, không phải bàn thắng (đoạn không có bàn) |
| 4396–4399 | Bảng thay người City "10 4" + cầu thủ #4 đứng cạnh | Thay người (live dead-ball) — xem §4.1 |
| 4400–4429 | Ghế dự bị, cầu thủ vỗ tay, cận cảnh cầu thủ, graphic Emirates FA Cup | Cutaway |
| 4430–4439 | Goalmouth replay: GK vàng + Liverpool #4 sau lưới, GK bay người (f4435) | **REPLAY của một bàn cũ** (nhiều góc quay cầu môn; không phải bàn mới — 4 bàn đã chốt đều ngoài đoạn) — loại ra, không ghi thành bàn thắng hay sự kiện live |
| 4440–4443 | Cận cảnh Foden chạy | Cutaway |
| 4540–4549 | Cận cảnh Foden #47 | Cutaway |
| 4550–4553 | Phạt góc Liverpool, taker #14 | Restart live — xem §4.1 (không phải cutaway) |
| 4554–4564 | Khán đài, ghế dự bị | Cutaway |
| 4582–4587 | Ghế dự bị Liverpool | Cutaway |
| 4612–4614, 4616–4618 | Cận cảnh cầu thủ đỏ | Cutaway |
| 4623–4627 | Cận cảnh HLV Guardiola chỉ tay | Cutaway — cử chỉ HLV, không phải trigger cầu thủ (N1) |
| 4652–4661 | Khán đài (CĐV vỗ tay) | Cutaway |
| 4662–4669 | Cận cảnh O'Reilly #33 | Cutaway |
| 4670–4677 | Dugout | Cutaway |
| 4715–4716 | Cận cảnh GK áo xanh lá đeo găng tay | Cutaway (giữ quy tắc P2-4: không gán GK cho f4712) |
| 4772–4779 | Cận cảnh Haaland vỗ tay đi ra | Thay người City — xem §4.1 |
| 4780–4789 | Khán đài | Cutaway |
| 4790–4799 | Đường biên, Haaland đi bộ cùng staff | Cutaway (thay người) |
| 4800–4823 | Cận cảnh City #7; ghế dự bị Liverpool, Salah #11 cầm áo | Cutaway |
| 4892–4894 | Cận cảnh Van Dijk | Cutaway |
| 4895–4909 | Dugout | Cutaway |
| 4982–5008 | Góc rộng khán đài/sân, khán đài tối | Cutaway (f5000–f5003 nghi phát bóng — xem §4.1) |
| Board quảng cáo (mọi frame) | Số liệu/chữ trên board (Midea, betway, Emirates…) | KHÔNG phải dữ liệu trận đấu — không dùng |

## 8. Tóm tắt đếm + cửa sổ âm tính

- **Tổng episode pressing catalog: 14** (E1–E14).
- **Mã T:** T1 = 1 (E12) + 2 ứng viên (E9, E10); T2 = 2 (E4, E8) + 1 ứng viên (E5) + E6 kèm theo T2; T3 = 4 (E2, E3, E11, E13); **T4 = 0; T5 = 0 đã chốt + 1 ứng viên chờ quyết (E6, §5.1); T6 = 0**; chưa xếp = 3 (E1, E7, E14).
- **Đội pressing:** City 9 episode (E2, E3, E4, E5, E6, E8, E10, E12, E14) + Liverpool 4 (E1, E9, E11, E13) + chưa xếp đội 1 (E7 — không xác định được ai press ai).
- **Đoạt được bóng:** 1 episode (E8, T2 — bóng sang chân presser ở f4594; cơ chế UNKNOWN) + 2 episode bóng sang chân đội pressing nhưng cơ chế UNKNOWN (E5, E9 — có thể là đoạt bóng hoặc chuyền hỏng). Còn lại: không đoạt được bóng trong cửa sổ (E2, E3, E4, E12, E13) hoặc kết cục UNKNOWN do cắt cảnh (E1, E6, E14).
- **Press-out / swarm (T6) = 0** trong ~491 frame rộng live — thêm một cửa sổ âm tính dài cho T6 (khớp mẫu P2-4: đội không cầm bóng chủ yếu giữ shape, không lao lên press cao).
- **Rest defence trước bàn:** không áp dụng — đoạn không có bàn thắng.
- **Ứng viên mâu thuẫn:** 1 — E6, ứng viên T5 (f4468), chờ ba quyết (xem §5.1). Không có ứng viên T4/T6 nào.
- **Đọc chiến thuật ngắn (mức quan sát, không nâng thành luật):** đoạn này khớp mẫu P2-4 — cả hai đội phòng ngự bằng giữ shape + khép goal-side (T3) và bám sau lưng (T2), không có press-out tập thể; City là đội pressing nhiều hơn trong đoạn (9 vs 4), chủ yếu ở 1/3 cuối Liverpool (E5, E6, E8, E10, E13 là Liverpool phòng ngự) và ở 1/3 cuối chính mình khi Liverpool probing (E2, E3, E4, E12); Liverpool chỉ có 1 T3 (E11) + 1 T3 (E13) ở phần sân nhà và 1 ứng viên T1 ở giữa sân (E9). Lần duy nhất đoạt được bóng quan sát được là T2 bám sau lưng ở biên (E8) — back-pressure thắng bóng bằng cách chờ carrier lộ bóng, khớp đọc chiến thuật P2-4 §5.2.
