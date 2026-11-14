# Segment 01 — City v Liverpool, FA Cup QF 2025-26 — t=00:00–12:00 (giây video 0–720)

- **PROVISIONAL — ☐ Not done.** Chưa qua LAP-10X, chưa qua audit theo vòng, chưa qua QC độc lập, không ghi `green_bug_free`.
- Video duy nhất: `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, 25fps, KHÔNG scorebug, KHÔNG đồng hồ trận). Mọi timestamp là **giây video**, ghi dạng t=MM:SS, KHÔNG đổi ra phút trận.
- Tỉ số chung cuộc UNKNOWN, phút trận UNKNOWN, vị trí half-time UNKNOWN. Đoạn này **không có bàn thắng** (4 bàn đã chốt đều ở t≈2286, 2806, 3155, 3586 — ngoài đoạn).
- Frames: `segments/frames-01/` — **721 file f0001.jpg–f0721.jpg** (fXXXX = giây XXXX−1). Đợt worker trước đã trích 720 file; **chỉ thiếu đúng 1 file f0721.jpg (giây 720)**, đã trích bù bằng `ffmpeg -ss 720 -i "<video>" -frames:v 1 f0721.jpg` (không trích lại frame nào đã có). Đã kiểm chứng đủ 721/721 sau khi bù.
- Phương pháp đọc: quét toàn bộ 721 frame qua 12 contact sheet (60 frame/sheet), sau đó đọc full-res từng frame chốt (duel, final-third, set-piece). Tốc độ đóng (m/s) và khoảng cách mét = BLANK toàn đoạn (không hiệu chuẩn được qua mốc sân ở 360p/1fps; xem §6).
- **Trích 5fps quanh episode KHÔNG thực hiện:** ở 1fps không có episode nào cho chuỗi đóng-tốc độ đo được (các duel đều là cận cảnh 2–4 frame, bóng không phân giải liên tục); tốc độ đóng ghi BLANK thay vì trích thêm frame không dùng được. Ghi rõ ở đây để không ai tưởng đã trích.
- Quy ước áo: City = xanh nhạt (GK xanh lá), Liverpool = đỏ (GK vàng #25 — số đọc được ở f0093/f0135/f0392). Số áo chỉ ghi khi đọc chắc ở frame cận; còn lại ghi role + "số áo không đọc được". Không gán tên cầu thủ từ trí nhớ.

## 0. Tổng quan đoạn — đọc trước

- Liverpool giao bóng (f0001: 2 cầu thủ đỏ ở chấm giữa sân, City dàn nửa trái). Sau kickoff, **City cầm bóng phần lớn đoạn** (build-up/progression giữa sân + nhiều lần vào final-third Liverpool), Liverpool chủ yếu giữ shape goal-side/mid-block, không lao lên press.
- **Không có episode pressing nào đủ chuẩn T1–T6 ở mức live.** 4 episode duel/jockey 1v1 đều "chưa xếp" (xem §1). Không có press-out/swarm (T6 = 0), không có kẹp 2 người live (T5 = 0 live), không có transition chase đủ chuẩn (T4 = 0).
- **1 ứng viên T5 duy nhất nằm trong REPLAY** (s214–s219, pha phạm lỗi ~s199–s205): 2 áo xanh kẹp 1 carrier đỏ, carrier ngã — ghi ở §5 là "ỨNG VIÊN MÂU THUẪN chờ quyết", KHÔNG lật phán quyết T5 = 0 của pass 1 + P2-4.
- Cutaway/graphic loại khỏi live state: ≈75 giây (s74–s77, s78, s89–s91, s110–s118, s183–s187, s197, s206–s213, s242–s246, s255–s257, s352–s354, s391–s393, s515–s520, s573–s584, s642–s645, s659–s661, s713–s717). Live ≈646 giây. Các frame cận duel/set-piece (s56–s59, s92–s93, s134–s135, s147–s148, s214–s219 replay, s227, s333–s335, s375–s385, s422) vẫn là dữ liệu live ở mức duel (trừ s214–s219 là replay — xem §5).
- Stat trên board quảng cáo KHÔNG phải dữ liệu trận đấu — không dùng.

## 1. Catalog episode pressing/duel (live)

Mã T theo P2-4 §2: T1 approach một phía rồi lùi, T2 bám sau lưng carrier, T3 khép từ goal-side, T4 transition chase, T5 kẹp 2+ người, T6 press-out/swarm. Không xếp được thì ghi "chưa xếp".

| # | t (video) | Đội pressing | Mã T | Trigger ứng viên quan sát được | Số người pressing + frame đếm | Khoảng cách định tính | Kết quả | Sau 5–8s không đoạt bóng thì làm gì |
|---|---|---|---|---|---|---|---|---|
| E1 | t=00:56–00:59 (s56–s59) | Liverpool (đỏ) | chưa xếp | BLANK — chuỗi cận bắt đầu khi bóng đã lỏng gần biên; không thấy tín hiệu khởi phát | 1 người (hậu vệ đỏ #2 — số đọc được ở f0059; f0058–f0059). Không có người đỏ thứ hai trong frame cận | Jockey trước mặt carrier, giữ khoảng ~1–2 thân người, không lao vào | Carrier City giữ bóng qua s59; bóng lỏng ở s56–s57 rồi về chân carrier City ở s58 | Không đuổi tiếp: s60 trở lại frame rộng giữa sân, không có press nào theo sau; bóng BLANK ở frame rộng s60–s63 |
| E2 | t=02:27–02:28 (s147–s148) | Liverpool (đỏ) | chưa xếp | BLANK — chuỗi cận bắt đầu khi carrier City đã có bóng sát biên; không thấy tín hiệu khởi phát | 1 người (hậu vệ đỏ #2 — số đọc được ở f0147–f0148, tắc bóng trực diện). Đỏ #38 đứng gần (f0147–f0148) nhưng KHÔNG tham gia kẹp (đứng xem, không áp sát) → clamp = 0 | Sát người, tắc bóng trực diện (body-check + chân vào bóng) | **Đoạt được bóng:** s148 bóng dưới chân đỏ #2, carrier City nằm sân; không thấy còi dừng trong s149–s151 | Liverpool chuyển sang tấn công: s156 (f0157) carrier đỏ đã ở biên trái ngoài vòng cấm City; không có hành vi đuổi bóng tiếp vì bóng đã đổi quyền |
| E3 | t=05:33–05:38 (s333–s338) | Liverpool (đỏ) | chưa xếp (gần T3 nhưng không đủ chuẩn — xem ghi chú) | BLANK — chuỗi cận bắt đầu khi carrier City đã mang bóng hướng về cầu môn Liverpool; không thấy tín hiệu khởi phát | 1 người (hậu vệ đỏ, số áo không đọc được, jockey trước mặt carrier qua f0334–f0336). Các đỏ khác ở xa, clamp = 0 | Jockey trước mặt, giữ khoảng, lùi dần theo carrier (không khép vào rõ qua 3 frame cận: khoảng cách gần như không đổi) | Carrier vào tới vòng cấm rồi **ngã ở s337** (f0337: áo xanh nằm sân trong vòng cấm, bóng không phân giải chắc); không thấy còi/phạt đền trong s336–s338; play tiếp tục ở frame rộng s339+ | Không áp dụng (pha bóng kết thúc bằng ngã trong vòng cấm, không phải press kéo dài 5–8s) |
| E4 | t=07:02 (s422) | Liverpool (đỏ) — 1v1 | chưa xếp | BLANK — chỉ 1 frame cận duy nhất, không thấy trước/sau | 1 người (hậu vệ đỏ, số áo không đọc được, khoác tay/body-duel với carrier xanh ở f0422). Bóng lỏng ở góc dưới-trái frame | Sát người (body contact) | BLANK — frame cận duy nhất, không phân giải ai giữ bóng sau đó; s423+ frame rộng, play tiếp tục, không dừng trận | BLANK |

Ghi chú E3 (gần T3): hậu vệ đỏ đứng phía goal-side và jockey trước mặt carrier — giống điểm xuất phát của T3 — nhưng qua f0334–f0336 hậu vệ **giữ khoảng, không khép vào rõ** (khoảng cách presser–carrier gần như không đổi), nên không đạt ngưỡng "khép gần carrier" của T3. Ghi "chưa xếp", không ép thành T3.

### Cửa sổ âm tính — bằng chứng cho T6 = 0 trong đoạn

| Cửa sổ (video t) | Đội không press-out | Bối cảnh (trigger đã "thử" mà không bật) |
|---|---|---|
| 00:03–00:55 | Liverpool (đỏ) | City BUILD-UP giữa sân; cụm đỏ goal-side, dịch theo bóng thành khối, không ai rời cụm |
| 01:19–02:13 | Liverpool (đỏ) | City triển khai giữa sân → final-third Liverpool (s120–s133); đỏ chỉ goal-side shape, không swarm |
| 02:57–03:17 | Liverpool (đỏ) | City progression → final-third (s174–s179); đỏ goal-side, không lao ra |
| 04:15–05:32 | Liverpool (đỏ) | City giữ bóng giữa sân dài; đỏ mid-block containment, không approach nào ở frame rộng |
| 06:34–09:32 | Liverpool (đỏ) | City progression + final-third nhiều lần (s423–s431, s462–s467, s480–s503); đỏ goal-side shape |
| 09:33–12:00 | Cả hai đội (ở mức swarm) | Giữa sân ↔ final-third hai đầu (s638, s665, s687, s718–s720); chỉ goal-side shape + jockey 1v1, không swarm |

Tổng: press-jump count = 0 trong toàn bộ frame rộng live của đoạn (~646 giây live). Đây là "0 trong đoạn đã xem", không phải "0 trong cả trận".

## 2. Snapshot rest defence RD-(a)/(b)

Định nghĩa theo P2-3 §0: RD-(a) = số người goal-side thấy được (giữa bóng và cầu môn của đội phòng ngự); RD-(b) = số người trong làn sút/bọc lót (chỉ có ý nghĩa khi đội kia đe dọa sút vào cầu môn đó). Khi City tấn công, RD-(a) của City = BLANK (final-third crop) và cột đối chiếu ghi số goal-side của Liverpool. Ngoài frame = UNKNOWN. GK ghi riêng ("+ GK").

| Lát cắt (video t) | Hướng tấn công | Đội phòng ngự đếm | RD-(a) goal-side | RD-(b) làn sút/bọc lót | Ghi chú / frame đếm |
|---|---|---|---|---|---|
| t=02:36 (s156, f0157) | Liverpool → cầu môn City (trái-trên, GK xanh lá) | City (xanh nhạt) | **~4 (+ GK)** | **~0** | Bóng dưới chân carrier đỏ ở biên trái ngoài vòng cấm; 4 xanh giữa bóng và cầu môn; làn sút dọc biên trái trống (không xanh nào trong làn trực tiếp) |
| t=02:55 (s175, f0176) | Liverpool → cầu môn City (trái-trên, GK xanh lá) | City (xanh nhạt) | **~3 (+ GK)** | **~2** | Bóng suy từ cụm quanh arc (chấm trắng ở arc, không phân giải chắc) — tin cậy thấp; 3 xanh goal-side, ~2 xanh quanh làn bóng→cầu môn |
| t=04:07 (s247, f0248) — ĐÁ PHẠT, set-piece | Liverpool đá phạt → cầu môn City (trái-trên, GK xanh lá) | City (xanh nhạt) | **~7 (+ GK)** — gồm tường 5 người + 2 xanh goal-side khác | **~5** (tường chắn đứng trong làn) | Bóng ở xa (~30m, mét BLANK); tường 5 áo xanh ở arc; 3 đỏ đứng ở tường + 2 đỏ ở bóng; đây là snapshot set-piece, không phải rest defence open-play |
| t=04:44 (s284, f0285) | City → cầu môn Liverpool (phải-trên, GK vàng) | Liverpool (đỏ) — đối chiếu | RD-(a) City: BLANK (City tấn công, final-third crop) | không áp dụng | Đối chiếu: Liverpool goal-side visible **~0–1** (+ GK vàng); City visible 4. Chỉ 1 đỏ (mép dưới-giữa frame) ở mức ngang bóng, các đỏ khác đều xa cầu môn hơn bóng; ngoài frame = UNKNOWN |
| t=06:28 (s388, f0389) — PHẠT GÓC, set-piece | City đá phạt góc → cầu môn Liverpool (GK vàng) | Liverpool (đỏ) — đối chiếu | Đối chiếu: Liverpool trong vòng cấm **~7 (+ GK)**; City trong vòng cấm ~4–5 (+ người đá góc ngoài frame) | không áp dụng (set-piece) | Chen chúc trong vòng cấm, một phần bị che — tin cậy thấp. Kết quả góc: GK vàng #25 bắt bóng (f0391–f0392), không sút |
| t=08:15 (s495, f0496) | Liverpool → cầu môn City (phải-trên, GK xanh lá) | City (xanh nhạt) | **~6–7 (+ GK)** | **~0–1** | Bóng dưới chân carrier đỏ ở biên trái (xa cầu môn, làn sút xiên dài); ~6–7 xanh giữa bóng và cầu môn, dàn rải quanh box/arc; làn trực tiếp gần như trống — tin cậy trung bình-thấp |
| t=10:38 (s638, f0639) | Liverpool → cầu môn City (trái-trên, GK xanh lá) | City (xanh nhạt) | **~4–5 (+ GK)** | **~1–2** | Bóng ở arc (chấm trắng sát chân đỏ giữa frame, tin cậy trung bình); 4–5 xanh goal-side (gồm 2 ở mép trái vòng cấm); 1 xanh sát bóng trong làn + 1 biên gần làn — tin cậy thấp |
| t=11:05 (s665, f0666) | Liverpool → cầu môn City (trái-trên, GK xanh lá) | City (xanh nhạt) | **BLANK** | **BLANK** | Bóng không phân giải chắc (2 chấm trắng ứng viên: dưới chân áo xanh trái và quanh cụm đỏ–xanh ở arc trái) → không đếm goal-side theo đúng quy tắc P2-3 |
| t=11:27 (s687, f0688) | City → cầu môn Liverpool (phải-trên, GK vàng) | Liverpool (đỏ) — đối chiếu | RD-(a) City: BLANK (City tấn công, final-third crop) | không áp dụng | Đối chiếu: Liverpool goal-side visible **~0** (+ GK vàng); City visible 5. Bóng ở giữa sân-trên (chấm trắng sát chân đỏ), carrier BLANK (đỏ và xanh đều sát bóng); không đỏ nào rõ ràng phía cầu môn so với bóng; ngoài frame = UNKNOWN |

**Rest defence trước bàn:** không áp dụng — đoạn 0–720 không có bàn thắng nào.

## 3. Nhãn phase theo lát cắt (file 87)

Ký hiệu cặp state: (state_City, state_Liverpool). Hai đội không bao giờ cùng state. Restart (kickoff, ném biên, GK phát bóng, phạt, phạt góc) → BUILD-UP trước rồi mới switch (file 87 luật 2). Lý do chuyển theo file 87 §7; lý do tỉ số + thời gian luôn BLANK (tỉ số/phút trận UNKNOWN). "CHƯA PHÂN LOẠI ĐƯỢC" = bóng không phân giải chắc ở frame rộng, chỉ ghi lãnh thổ.

| Lát cắt (video t) | Cặp state | Lý do chuyển (file 87 §7) | Bằng chứng frame |
|---|---|---|---|
| 00:00–00:02 | (City MID-BLOCK CONTAINMENT, Liverpool BUILD-UP) | Restart: kickoff — Liverpool giao bóng (f0001: 2 đỏ ở chấm giữa sân) | f0001 |
| 00:03–00:55 | (City BUILD-UP → PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Đổi quyền (City lấy bóng sau kickoff — thời điểm chính xác BLANK, chỉ quan sát ở mức lãnh thổ) | f0003–f0056 frame rộng giữa sân, đỏ goal-side |
| 00:56–00:59 | (City PROGRESSION — biên trái, Liverpool GOAL-SIDE SHAPE + JOCKEY 1v1) | Không phải switch state đội — E1 là duel trong progression | f0057–f0060 cận |
| 01:00–01:31 | (City BUILD-UP / PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Không có switch | f0061–f0091 frame rộng; s74–s77 cận Doku + s78 graphic loại khỏi live |
| 01:32–01:33 | (City MID-BLOCK, Liverpool BUILD-UP) | Restart: GK Liverpool #25 phát bóng (bóng dưới chân GK, f0093) → BUILD-UP trước | f0093–f0094 cận GK |
| 01:34–02:13 | CHƯA PHÂN LOẠI ĐƯỢC ở mức chuyền (chỉ ghi lãnh thổ: giữa sân → final-third Liverpool s120–s133) | Không ghi switch — bóng không phân giải chắc ở frame rộng; s132–s133 City ở final-third cầu môn Liverpool (GK vàng) nhưng không đếm RD ở lát này | f0095–f0134 frame rộng |
| 02:14–02:15 | (City MID-BLOCK, Liverpool BUILD-UP) | Restart: GK Liverpool #25 phát bóng lần 2 (f0135) → BUILD-UP trước | f0135–f0136 cận GK |
| 02:16–02:26 | CHƯA PHÂN LOẠI ĐƯỢC (lãnh thổ giữa sân) | Không ghi switch | f0137–f0147 frame rộng |
| 02:27–02:28 | (City PROGRESSION — bị cắt bởi tackle, Liverpool TACKLE-WIN 1v1) | Đổi quyền: tackle E2 của đỏ #2 (f0148 bóng dưới chân đỏ) | f0147–f0148 cận |
| 02:29–02:56 | (City GOAL-SIDE SHAPE, Liverpool FINAL-THIRD PRESENCE) | Đổi quyền (E2) + đổi vùng (bóng vào final-third City) | f0149–f0177 frame rộng; RD s156/s175 (§2) |
| 02:57–03:17 | (City PROGRESSION → FINAL-THIRD PRESENCE s174–s179, Liverpool GOAL-SIDE SHAPE) | Đổi quyền + đổi vùng (chi tiết BLANK ở frame rộng) | f0178–f0198 frame rộng |
| 03:18–04:14 | (City WALL / GOAL-SIDE SHAPE, Liverpool SET-PIECE — đá phạt) | Restart: phạt (trọng tài ra hiệu f0207 cận; tường City lập ở f0221+) → sau đá phạt là BUILD-UP của Liverpool (luật 2) | f0199–f0205 frame rộng (pha phạm lỗi ~s199–s205, xem §5); f0206–f0213 cận trọng tài/cầu thủ + graphic (loại); f0214–f0219 replay (loại khỏi live, xem §5); f0220–f0255 setup + đá phạt (f0248) |
| 04:15–05:32 | (City BUILD-UP / PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Không có switch (đổi quyền sau đá phạt ở mức lãnh thổ, thời điểm BLANK) | f0256–f0333 frame rộng; s255–s257 cận Konate loại khỏi live |
| 05:33–05:38 | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE + JOCKEY 1v1) | Đổi vùng (bóng vào final-third Liverpool); E3 là duel trong state này, không phải switch | f0334–f0339 (cận s333–s335, rộng s336–s338: carrier ngã trong vòng cấm s337) |
| 05:39–05:54 | (City PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Không có switch; s354 gesture đỏ giơ tay chỉ hướng — N1, không phải trigger, không phải switch | f0340–f0355 frame rộng; s352–s354 cận Kerkez + gesture (loại khỏi trigger) |
| 05:55–06:33 | (City SET-PIECE — phạt góc, Liverpool GOAL-SIDE SHAPE trong vòng cấm) → sau s391: (City MID-BLOCK, Liverpool BUILD-UP) | Restart: phạt góc (Bernardo #20 đá góc, s375–s385 cận; góc đá s386–s390) → GK Liverpool #25 bắt bóng (f0391–f0392) → Liverpool BUILD-UP (GK có bóng = restart) | f0356–f0394 (setup góc, đá góc, GK bắt bóng) |
| 06:34–07:01 | (City BUILD-UP / PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Không có switch | f0395–f0422 frame rộng |
| 07:02 | (City PROGRESSION, Liverpool GOAL-SIDE DUEL 1v1) | Không phải switch — E4 là duel cận trong progression | f0423 cận |
| 07:03–09:32 | (City PROGRESSION → FINAL-THIRD PRESENCE nhiều lần (s423–s431, s462–s467, s480–s503), Liverpool GOAL-SIDE SHAPE) | Đổi vùng nhiều lần (bóng ra/vào final-third); không có switch nào ghi được lý do riêng | f0424–f0573 frame rộng; s515–s520 cận Konate/Slot loại khỏi live; **s573–s584: dừng trận (quay khán đài + CĐV, nguyên nhân BLANK) — không ghi state live trong 12 giây này** |
| 09:33–10:37 | (City BUILD-UP / PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Không có switch | f0585–f0638 frame rộng |
| 10:38–11:05 | (City GOAL-SIDE SHAPE, Liverpool FINAL-THIRD PRESENCE) | Đổi vùng (bóng vào final-third City s638; s665 bóng BLANK nên không ghi switch mới) | f0639–f0666; RD s638 (§2), s665 BLANK |
| 11:06–12:00 | (City FINAL-THIRD PRESENCE (s687, s718–s720), Liverpool GOAL-SIDE SHAPE) | Đổi vùng (bóng sang final-third Liverpool) | f0667–f0721 frame rộng; s713–s717 cận cầu thủ loại khỏi live |

## 4. Tổng kết đếm

- **Episode live catalog được: 4** (E1, E2, E3, E4) — **tất cả "chưa xếp"**, đều là duel/jockey/tắc bóng 1v1 ở mức cận cảnh, không đủ ngưỡng T1–T6 ở mức frame rộng.
- **Mã T có case live: không có mã nào.** T1 = 0, T2 = 0, T3 = 0 (1 ca gần-T3 là E3, không đủ chuẩn khép vào), T4 = 0, T5 = 0 live, T6 = 0.
- Press-out/swarm (T6) = 0 trong ~646 giây live; clamp (2 người kẹp 1 carrier) = 0 trong mọi frame live (E2 có đỏ #38 đứng gần nhưng không tham gia → clamp = 0).
- Rest defence City đo được ở mức presence (Liverpool tấn công): RD-(a) ~3 đến ~6–7 (+GK), RD-(b) ~0 đến ~2 — tất cả ở thời điểm presence, không phải thời điểm sút (đoạn không có cú sút nào chứng minh được). Liverpool goal-side khi City tấn công: ~0–1 ở 2 lát cắt rộng (s284, s687) — ngoài frame = UNKNOWN, không suy thành "Liverpool không có ai ở nhà".
- Không có cú sút nào chứng minh được trong đoạn (không frame sút, không ăn mừng, không GK dive/save nào phân giải được).

## 5. Ứng viên mâu thuẫn (chờ quyết — KHÔNG tự lật phán quyết cũ)

### UV-1 — Ứng viên T5 trong REPLAY s214–s219 (pha phạm lỗi ~s199–s205)

- **Nội dung:** f0215–f0219 (cận): carrier Liverpool (đỏ, số áo không đọc được) mang bóng dọc biên; **2 áo xanh cùng áp sát** — City #20 (số đọc được, f0216–f0217) từ phía sau-trái + City #16 (số đọc được, f0217–f0218) từ phía trước-phải; đỏ #38 đứng ngoài, không tham gia. s218 carrier quỵ gối, bóng lỏng; s219 carrier nằm sân, #16 giơ tay (appeal), bóng lỏng bên phải. Sau đó: tường phạt lập ngay ở f0221 (chỉ ~2 giây sau s219) và đá phạt Liverpool setup tới s247 — **tường không thể lập xong trong 2 giây nếu lỗi vừa xảy ra ở s218**, nên s214–s219 gần như chắc chắn là **REPLAY** của pha phạm lỗi đã xảy ra trước đó (trọng tài ra hiệu ở f0207 cận; pha bóng gốc nhiều khả năng ở s199–s205, frame rộng f0200–f0201 có cặp đỏ–xanh tranh bóng ở biên phải — thời điểm chính xác BLANK).
- **Vì sao là ứng viên mâu thuẫn:** nếu tính sự kiện này, nó đủ ngưỡng T5 của P2-4 §2.2 ("2 hậu vệ cùng áp sát một carrier trong cùng frame/frame kề") — trong khi phán quyết đã chốt là **T5 = 0 ca trong toàn bộ pass 1 + P2-4**. Nhưng sự kiện này chỉ quan sát được qua **replay** (loại khỏi live state theo luật brief), và thời điểm sự kiện thật = BLANK. Vì vậy: **ghi là ỨNG VIÊN T5 chờ ba quyết** (có tính bằng chứng replay không, và nếu tính thì gán vào thời điểm nào), **KHÔNG tự lật phán quyết T5 = 0**, không ghi episode live ở t=03:34–03:39.
- Frame: f0214–f0219 (replay), f0206–f0207 (trọng tài ra hiệu, cận), f0220–f0221 (tường đã lập — bằng chứng thời gian cho kết luận replay).

### UV-2 — Không có mâu thuẫn nào khác

- Kiểm tra các phán quyết đã chốt: carrier W4 là #22 / presser KHÔNG gán Khusanov (t≈2395–2405, ngoài đoạn); W5 là "chạy song song rồi tách ra" (ngoài đoạn); cử chỉ t≈5110 là của City (ngoài đoạn); possession ở t=3720 là BLANK (ngoài đoạn); nhãn W7 vẫn chờ ba (không tự quyết); peak 1380/2180/4030 đều KHÔNG phải cú sút đã chứng minh (ngoài đoạn). **Không có frame nào trong đoạn 0–720 thuộc các mốc đã phân xử trên, nên không phát sinh bằng chứng ngược cho phán quyết nào trong số đó.**
- Gesture đỏ giơ tay chỉ hướng ở s354 (f0355): ghi nhận là gesture (N1 — gesture không phải trigger), không đi kèm press nào sau đó; không mâu thuẫn với N1.

## 6. BLANK / không đếm được — danh sách chốt

1. Nguyên nhân trigger của cả 4 episode (E1–E4) = BLANK (không cửa sổ nào cho thấy khoảnh khắc press bắt đầu đáp lại một tín hiệu nhận diện được).
2. Khoảng cách presser–carrier bằng mét = BLANK toàn đoạn (không hiệu chuẩn được qua mốc sân ở 360p/1fps; chỉ ghi định tính "sát người / jockey / giữ khoảng").
3. Tốc độ đóng (m/s) = BLANK toàn đoạn (không trích 5fps — xem đầu file; 1fps không đo tốc độ).
4. T5 live = 0; T6 = 0; T4 đủ chuẩn = 0; T1 = 0 ở frame rộng; T2 = 0; T3 đủ chuẩn = 0 (1 ca gần-T3: E3).
5. Possession từng đường chuyền = BLANK (bóng không phân giải chắc ở đa số frame rộng; chỉ ghi lãnh thổ + đổi quyền ở mức quan sát được).
6. RD-(a) của City tại thời điểm sút = không áp dụng (đoạn không có cú sút nào chứng minh được); RD-(a) tại s665 = BLANK (bóng không phân giải chắc).
7. Tỉ số thật tại mỗi thời điểm, phút trận, vị trí giờ nghỉ = UNKNOWN. Lý do chuyển phase nhóm tỉ số + thời gian = BLANK cho mọi switch.
8. Tên cầu thủ: KHÔNG gán tên nào mới (Doku #11 xuất hiện ở cận s75–s77 là cutaway phản ứng, KHÔNG nối vào carrier của E1; "KHUSANOV 45" không xuất hiện trong đoạn; Semenyo #42 xuất hiện ở cận s208–s209 là cutaway phản ứng, không nối vào episode nào).
9. Nguyên nhân dừng trận s573–s584 (12 giây quay khán đài/CĐV) = BLANK (không thấy phạm lỗi/thẻ/chấn thương trong frame nào).
10. Kết quả đá phạt Liverpool s247–s254 = BLANK ở mức chi tiết (không sút/cản phá nào phân giải được; play về giữa sân ở s258+).
11. Khoảng giữa các lát cắt cutaway = chưa quan sát (đặc biệt s74–s78, s110–s118, s206–s213, s573–s584) — không nối các lát cắt thành một pha bóng hay một chuỗi nguyên nhân.
12. Class file 61 cho từng đường chuyền = BLANK; flag file 54 = BLANK (video không cho expectation/xG/xGoT/denominator nào).
13. Shape số (3-2-5, 2-2-6, 4-4-2...) = UNKNOWN — chỉ ghi dàn đều / goal-side / mid-block ở mức mô tả visible.
14. Ai giao bóng sau các lần GK phát bóng (s92, s134) và sau đá phạt/góc = BLANK ở mức đường chuyền (chỉ biết đội phát bóng theo luật restart).
