# Segment 02 — t=12:00–24:00 (giây video 720–1440) — pressing deep study

- **PROVISIONAL** — ☐ Not done — chưa qua LAP-10X, chưa qua audit theo vòng, chưa qua QC độc lập, không ghi `green_bug_free`.
- Nguồn video duy nhất: `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, KHÔNG scorebug, KHÔNG đồng hồ). Mọi timestamp là GIÂY VIDEO, dạng t=MM:SS, KHÔNG đổi ra phút trận. Tỉ số chung cuộc UNKNOWN; vị trí half-time UNKNOWN.
- Đoạn của file này: t=12:00–24:00 (giây video 720–1440). File duy nhất của worker đoạn 02 (theo WORKER-BRIEF.md).

## 0. Kiểm tra frame + phương pháp

- **Frame 1fps: đủ 720/720, 0 thiếu, KHÔNG trích bù.** Kiểm tra bằng máy trên `segments/frames-02/`: `f0001.jpg`–`f0720.jpg` (fNNNN = giây video 719+NNNN, tức giây 720–1439 — bao phủ toàn bộ [720, 1440)). Tin giao việc ghi "671 file, thiếu ~49 giây cuối" là KHÔNG đúng với disk thực tế lúc kiểm tra (có thể đếm lúc worker trước chưa trích xong; daemon restart không làm mất frame nào).
- **Frame 5fps (trích thêm theo brief §3): 450 file**, đều trong `segments/frames-02/`:
  - `x5_goal845_001–150.jpg` — t=845–875 (quanh bàn Liverpool, xem §5).
  - `x5_t5_1149_001–100.jpg` — t=1149–1169 (quanh EP-07, T5).
  - `x5_w7_1174_001–100.jpg` — t=1174–1194 (quanh EP-08, duel #7).
  - `x5_haal_1029_001–100.jpg` — t=1029–1049 (quanh EP-05, tắc bóng #5).
- Cách đọc: 12 contact sheet 1fps (60 frame/sheet) quét toàn đoạn → zoom full-res từng cửa sổ ứng viên → 5fps kiểm chứng 4 episode rõ. Kiểm tra chéo bằng đo tỉ lệ cỏ (green-fraction) để phân biệt frame live rộng vs cận cảnh/cutaway/replay: **~92 frame là cận cảnh/cutaway/graphic/replay** (liệt kê khối ở §4), **~628 frame live** (chủ yếu wide). Mọi số đếm trong file đều là ĐẾM THẬT từ frame, ghi rõ frame/timestamp; thiếu = BLANK, không ghi 0.
- Luật áp dụng: WORKER-BRIEF.md + catalog P2-4 (T1–T6, N1–N3) + P2-3 (RD 2 số) + file 87 §7 (mỗi đội đọc state từ dữ liệu chính mình; 2 đội không bao giờ cùng phase state; restart → BUILD-UP trước rồi mới switch). Tên cầu thủ: CHỈ ghi khi chữ/số đọc được trên áo trong frame (ghi rõ frame nguồn); còn lại ghi role + "số áo không đọc được", KHÔNG đoán tên từ trí nhớ.

## 1. Tóm tắt — kết luận ghi trước

1. **BÀN THẮNG CỦA LIVERPOOL ĐÃ QUAN SÁT ĐƯỢC ở t≈14:20 (giây video ~860).** Bóng trong lưới ở f0141, ăn mừng của Salah #11 ở f0145–f0148, 5fps xác nhận chuỗi rê bóng → sút → bóng vào lưới t≈859.8–860.2 (xem §5). Đây là bàn thắng duy nhất quan sát được trong đoạn 720–1440. Trạng thái cũ "bàn Liverpool KHÔNG QUAN SÁT ĐƯỢC" đổi thành "đã quan sát được 1 bàn Liverpool ở t≈14:20" — ghi ở §8 để ba quyết (không phải mâu thuẫn trực tiếp với một phán quyết, mà là bằng chứng mới đổi trạng thái một mục UNKNOWN).
2. **Catalog episode pressing: 6 episode đạt chuẩn + 1 ứng viên T3 + 1 ứng viên T4 + 1 ứng viên T5 (mâu thuẫn chờ quyết).** T1 ×1, T2 ×1 (frame rộng — chờ quyết, xem EP-06), T3 ×4, T3 ứng viên ×1, T4 ứng viên ×1, **T5 ứng viên ×1 (2 đỏ cùng kẹp 1 carrier, xác nhận bằng 5fps — mâu thuẫn với P2-4 "T5 = 0 case")**, T6 = 0.
3. **Cả hai đội đều phòng ngự chủ yếu bằng GIỮ SHAPE, không phải LAO LÊN PRESS** — khớp P2-4 §1: không có press-out/swarm nào trong ~628 frame live (T6 = 0, press-jump = 0). Mọi episode đều là hành vi giữ cự ly (approach thăm dò, bám sau lưng, khép từ goal-side, kẹp 2 người trong 1 pha duy nhất).
4. **Rest defence tại thời điểm sút của bàn Liverpool = BLANK** (camera bó sát/behind-goal, giống hệt mẫu P2-3 ở 4 bàn City). RD chỉ đo được ở mức presence (bóng ở final-third): Liverpool goal-side ~4–5 + GK, City goal-side ~2–3 + GK (đều là số ước, bóng không phân giải chắc — xem §2).
5. **Nguyên nhân trigger = BLANK cho mọi episode** (không cửa sổ nào cho thấy khoảnh khắc khởi phát; bóng không phân giải chắc ở frame rộng). Không viết "vì X nên press" ở bất cứ đâu.

## 2. Catalog episode pressing

Ký hiệu: khoảng cách chỉ ghi định tính (sát người / jockey / giữ khoảng); mét = BLANK toàn bộ (không hiệu chuẩn được qua mốc sân ở 360p); tốc độ đóng m/s = BLANK toàn bộ (cận cảnh không có mốc sân, camera lia theo bóng).

| Mã | t (video) | Đội pressing | Mã T | Trigger | Số người pressing (frame đếm) | Khoảng cách định tính | Kết quả | Sau 5–8s không đoạt được bóng thì làm gì (ghi rõ giây) |
|---|---|---|---|---|---|---|---|---|
| EP-01 | 12:45–12:48 (f0046–f0048) | Liverpool | T1 | BLANK | 1 (đỏ, số áo không đọc được; đếm ở f0047) | Sát người (~1 thân người) ở f0047–f0048 | Carrier City chuyền bóng đi (bóng về giữa sân f0049–f0050); không tắc bóng, không đoạt bóng | t≈12:53–12:56: presser lùi về shape giữa sân, không đuổi theo bóng (f0053–f0056 dàn đều) |
| EP-02 | 13:56–13:58 (f0117–f0119) | City | T3 | BLANK | 1 (hậu vệ xanh, số áo không đọc được; đếm ở f0118) | Sát người + xoạc bóng (nằm sân f0118) | Không đoạt được bóng rõ — bóng vẫn trong vòng cấm (f0119–f0120); carrier đỏ giữ bóng | t≈14:03–14:06: dừng trận, cutaway f0122–f0130 (loại đá restart chưa phân xử) |
| EP-03 | ≈14:18.4–14:19.4 (x5 t=858.4–859.4; 1fps f0138–f0139) | City | T3 | BLANK | 1 (hậu vệ xanh, số áo không đọc được; đếm ở x5_068 t=858.4) | Sát người rồi xoạc (nằm sân x5_071 t≈859.0) | **Bị vượt qua** — carrier đỏ (#11 Salah) sút ghi bàn t≈14:20.0–14:20.2 (bóng trong lưới f0141; 5fps x5_077–x5_078) | Không áp dụng (đã thủng lưới) — ăn mừng + replay f0145–f0151, không còn live state |
| EP-04 | ≈16:03–16:04 (f0244–f0245) | Liverpool | T3 (ứng viên) | BLANK | 1 (đỏ, số áo không đọc được, nằm sân f0244) | Sát người + xoạc (định tính) | Bóng vẫn trong vòng cấm; GK vàng can thiệp (nằm sân f0246–f0247); City không ghi bàn; **sút = CHƯA XÁC NHẬN** (không frame nào cho thấy tiếp xúc sút) | t≈16:11–16:14: bóng về giữa sân (f0253–f0255), Liverpool giữ shape |
| EP-05 | ≈17:09.8–17:11 (f0310–f0312 live; 5fps x5_haal t=1029.8–1030.6; replay f0333–f0335) | Liverpool | T3 | BLANK | 1 — #5 (KONATÉ; số 5 đọc được ở replay f0333–f0334; tên đọc được trên lưng áo cutaway f0069) | Sát người + xoạc (cầu thủ xanh nằm sân gần arc f0310–f0311; 5fps t=1030.0) | Carrier City #10 (số 10 đọc được ở replay f0335; live không đọc được) ngã, bóng lỏng; City khiếu nại penalty (f0315–f0321 giơ tay); **quyết định trọng tài = UNKNOWN** (không thấy chỉ tay vào chấm phạt đền trong frame đã đọc) | t≈17:17–17:19: trận đấu dừng, City vẫn khiếu nại (f0319–f0321); sau đó khối cutaway/replay dài tới ~18:12 |
| EP-06 | 18:41–18:46 (f0402–f0406) | Liverpool | T2 | BLANK | 1 (đỏ, số áo không đọc được; đếm ở f0404) | Sát sau lưng/bên carrier (~1 thân người) qua 5 frame rộng liên tiếp; bóng phân giải được ở chân carrier f0402–f0404 | Carrier City giữ bóng qua cả chuỗi (dispossession = 0); không có tắc bóng nào | t≈18:51–18:54: carrier đưa bóng vào giữa sân, presser không đuổi tiếp (f0407–f0410 dàn đều) |
| EP-07 | ≈19:19.0–19:19.6 (f0440–f0442; 5fps x5_t5 t=1159.0–1159.6) | Liverpool | **T5 — ỨNG VIÊN MÂU THUẪN (xem §8)** | BLANK | **2** — #8 (SZOBOSZLAI; chữ đọc được trên lưng áo f0442) từ sau lưng + #2 (số đọc được, tên BLANK) từ phía goal-side/trước mặt; cùng kẹp carrier City #11 (số 11 đọc được ở f0443 / x5 t=1160.6) | Cả hai đều sát người (~1 thân người) cùng lúc, hai phía đối nhau (trước + sau) | #8 xoạc trượt (t≈1159.2–1159.6); carrier vượt qua cả hai, giữ bóng tới t≈1163.0 (5fps); #2 xoạc tiếp ở t≈1161.2 cũng trượt; dispossession = 0 | t≈19:27–19:30: City vẫn giữ bóng ở 1/3 cuối Liverpool (f0447–f0453 live rộng) — không reset về shape vì vẫn cầm bóng |
| EP-08 | ≈19:43.8–19:45.6 (f0465–f0467; 5fps x5_w7 t=1183.8–1185.6) | Liverpool | T3 | BLANK | 1 — #7 (WIRTZ; số + tên đọc được trên lưng áo f0474/f0477) | Sát người + xoạc từ phía goal-side (trượt, t≈1185.0–1185.6) | Carrier City (số áo không đọc chắc trong chuỗi cận — ghi BLANK dù ngoại hình giống carrier EP-07) vượt qua, giữ bóng; sau đó 1 đỏ khác tắc bóng từ sau ở t≈1187.2 (5fps), pha bóng kết thúc ở t≈1188.6 | t≈19:53–19:56: dừng trận, cận cảnh cầu thủ (f0475–f0477); loại đá restart chưa phân xử (City có phạt góc ở f0483+ nhưng không nối chắc) |
| EP-09 | 22:50–22:51 (f0651–f0652) | Liverpool | **T4 (ứng viên)** | BLANK | 1 (đỏ, số áo không đọc được, đuổi sau lưng carrier) | Jockey/chạy sau lưng carrier City #27 (số 27 đọc được ở lưng áo f0652) | UNKNOWN (chuỗi cận kết thúc; f0653 wide: bóng về giữa sân) | t≈22:58–22:59: live rộng giữa sân (f0659–f0660), không thấy đuổi tiếp |

Ghi chú catalog:
- EP-06: T2 ở P2-4 định nghĩa trên **frame cận** (chuỗi f2398–f2402 cận live). EP-06 quan sát được trên **frame rộng** (5 frame, f0402–f0406) với cùng hành vi bám sau lưng. Ghi rõ để ba/reviewer quyết có giữ mã T2 không — không tự nâng chuẩn.
- EP-04: mức ứng viên vì bóng không phân giải chắc ở f0244; replay f0278–f0286 corroborates pha xoạc + GK can thiệp nhưng replay loại khỏi live state, không dùng để nâng mức.
- EP-09: đủ điều kiện (a) carrier xác định được + (b) chaser cùng hướng qua 2 frame; thiếu (c) thu hẹp khoảng cách đo được (mét BLANK) — cùng trạng thái với ứng viên f3004–f3005 của P2-4. KHÔNG ghi thành episode T4 đã xác nhận.
- T6 (press-out/swarm): **0 episode** trong toàn đoạn — xem §4.
- Không có episode pressing nào của City ở giữa sân trong đoạn này (mọi episode City đều là T3 trong vòng cấm của mình).

## 3. Rest defence — bảng 2 số RD-(a)/(b)

Định nghĩa theo P2-3: RD-(a) = số người goal-side visible (giữa bóng và cầu môn mình); RD-(b) = số người trong lane sút/bọc lót. Khi đội tấn công, RD-(b) ghi "không áp dụng" cho đội tấn công; cột đối chiếu ghi số goal-side của phía phòng ngự. Mọi số dưới đây đều là **số ước (bóng không phân giải chắc ở frame rộng)** trừ khi ghi khác; ngoài frame = UNKNOWN.

| Lát cắt (video t) | Hướng tấn công | Đội đếm RD | City visible | RD-(a) goal-side | RD-(b) lane sút/bọc lót | Đối chiếu: phía phòng ngự goal-side |
|---|---|---|---|---|---|---|
| f0062, t=13:01 (live rộng, bóng ở arc) | City → cầu môn Liverpool (phải-trên, GK vàng) | Liverpool | ~6 | không áp dụng (City tấn công) | không áp dụng | ~5 + GK (ước) / lane ~2 (ước) |
| f0117, t=13:56 (live rộng, bóng ở arc) | Liverpool → cầu môn City (trái-trên, GK xanh lá) | City | ~5 | ~3 + GK (ước) | ~1 (ước) | ~4 advanced |
| f0118, t=13:57 (live rộng, bóng trong vòng cấm) | Liverpool → cầu môn City | City | ~5 | ~2 + GK (ước) | ~1 (ước, hậu vệ nằm sân trong lane) | ~3 advanced |
| f0131, t=14:10 (live rộng, bóng ở final-third) | Liverpool → cầu môn City (phải-trên) | City | ~8 | ~3 + GK (ước) | BLANK (bóng không phân giải chắc) | ~7 advanced |
| f0245, t=16:04 (live rộng, bóng trong vòng cấm) | City → cầu môn Liverpool (phải-trên, GK vàng) | Liverpool | ~6 | không áp dụng | không áp dụng | ~5 + GK (ước) / lane ~2 (ước) |
| f0275, t=16:34 (live rộng, bóng ở arc/vòng cấm) | City → cầu môn Liverpool (phải-trên, GK vàng) | Liverpool | ~5 | không áp dụng | không áp dụng | ~5 + GK (ước) / lane ~2 (ước) |
| f0310, t=17:09 (live rộng, bóng ở arc) | City → cầu môn Liverpool (phải-trên, GK vàng) | Liverpool | ~6 | không áp dụng | không áp dụng | ~4 + GK (ước) / lane ~1 (ước) |
| f0638, t=22:37 (live rộng, bóng ở arc) | City → cầu môn Liverpool (trái-trên, GK xanh lá trong cầu môn) | Liverpool | ~6 | không áp dụng | không áp dụng | ~4–5 + GK (ước) / lane ~1–2 (ước) |
| f0702, t=23:41 (live rộng, bóng ở vòng cấm) | City → cầu môn Liverpool (phải-trên, GK vàng) | Liverpool | ~5 | không áp dụng | không áp dụng | ~4 + GK (ước) / lane BLANK |
| **Bàn Liverpool, thời điểm sút t≈14:20.0** | Liverpool → cầu môn City | City | — | **BLANK** (camera bó sát/behind-goal, không đọc được chiều sâu) | **BLANK** | — |

Đọc bảng đúng cách: không lát cắt nào đo CHẶT được RD (bóng đều không phân giải chắc ở frame rộng). Số "ước" chỉ dùng để đọc shape (goal-side có người, lane có người), không dùng làm số chốt. Số goal-side của Liverpool ở cột đối chiếu là số của PHÍA PHÒNG NGỰ Liverpool, KHÔNG phải rest defence của City. Phạt góc City f0491–f0496 (góc sau cầu môn) không đếm RD (góc này không đọc được chiều sâu).

## 4. Nhãn phase theo lát cắt (file 87 §7)

Ký hiệu: (state_City, state_Liverpool). "Lý do chuyển" chỉ ghi khi có switch quan sát được; nhóm tỉ số + thời gian luôn BLANK (tỉ số thật và phút trận đều UNKNOWN). Cutaway/replay/graphic loại khỏi live state.

| Lát cắt (video t) | Cặp state | Lý do chuyển / ghi chú |
|---|---|---|
| 12:00–12:44 | (City BUILD-UP, Liverpool MID-BLOCK CONTAINMENT) | Không switch — bóng giữa sân, City triển khai, Liverpool giữ khối goal-side |
| 12:45–12:48 | Như trên + T1 (EP-01) | T1 là hành vi trong state, không phải switch |
| 12:59–13:07 | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Đổi vùng (bóng vào final-third) |
| 13:08–13:18 | — (dừng trận, cutaway Konaté #5 / Haaland) | Không gán state live |
| 13:29–13:50 | (City PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Không switch — bóng giữa sân → phải |
| 13:51–14:00 | (Liverpool FINAL-THIRD PRESENCE, City GOAL-SIDE SHAPE) | Đổi vùng + đổi quyền (bóng về phía cầu môn City); EP-02 (T3) trong state này |
| 14:01–14:09 | — (dừng trận, cutaway Salah / HLV / GK Mamardashvili #25) | Không gán state live |
| 14:10–14:20 | (Liverpool FINAL-THIRD PRESENCE, City GOAL-SIDE SHAPE) | Không switch — EP-03 (T3) rồi **BÀN Liverpool t≈14:20** |
| 14:21–14:30 | — (ăn mừng + replay bàn thắng) | Không gán state live |
| 14:31–15:23 | (City BUILD-UP, Liverpool MID-BLOCK CONTAINMENT) | Restart sau bàn (giao bóng lại) → BUILD-UP trước rồi mới switch |
| 15:24–15:26 | — (dừng trận, cận cảnh GK xanh lá) | Không gán state live |
| 15:27–15:59 | (City PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Không switch |
| 16:00–16:07 | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Đổi vùng; EP-04 (T3 ứng viên) trong state này; ứng viên cơ hội/sút chưa chứng minh (GK vàng nằm sân f0246–f0247) |
| 16:08–16:14 | (City PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Bóng về giữa sân |
| 16:15–16:29 | — (set-piece Liverpool: phạt góc ỨNG VIÊN — cận cảnh Salah #11 đặt bóng ở góc sân f0256; không có frame live rộng nào cho thấy quả đá) + khối cutaway/replay | Không gán state open-play |
| 16:30–16:36 | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Đổi vùng |
| 16:37–16:46 | — (replay pha tắc bóng f0244 + cận cảnh Cherki #10) | Replay loại khỏi live state |
| 16:47–17:08 | (City PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Không switch |
| 17:09–17:20 | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Đổi vùng; EP-05 (T3, #5 tắc #10) + khiếu nại penalty |
| 17:20–18:12 | — (cutaway/replay dài: khiếu nại, trọng tài, khán đài, bench) | Không gán state live |
| 18:13–18:29 | (City PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Không switch |
| 18:30–18:36 | — (dừng trận, cận cảnh trọng tài) | Không gán state live |
| 18:37–19:18 | (City PROGRESSION → FINAL-THIRD PRESENCE từ ~19:17, Liverpool MID-BLOCK CONTAINMENT → GOAL-SIDE SHAPE) | Đổi vùng; EP-06 (T2) trong state PROGRESSION |
| 19:19–19:23 | Như trên + T5 (EP-07) | T5 là hành vi trong state, không phải switch |
| 19:24–19:43 | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Không switch |
| 19:44–19:49 | Như trên + T3 (EP-08, #7) | T3 là hành vi trong state, không phải switch |
| 19:50–20:01 | — (dừng trận, cận cảnh Wirtz #7 / cầu thủ City) | Không gán state live |
| 20:02–20:09 | — (set-piece City: phạt góc — cận cảnh cầu thủ City đặt bóng f0483–f0487, cầu thủ trong vòng cấm f0489–f0490) | Không gán state open-play |
| 20:10–20:30 | (City PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Không switch |
| 20:31–20:44 | — (dừng trận, cận cảnh Bernardo #20 / Guehi #15) | Không gán state live |
| 20:45–21:39 | (City PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Không switch — quãng giữa sân dài nhất đoạn (55s) |
| 21:40–21:46 | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Đổi vùng |
| 21:47–22:03 | — (dừng trận, bench/HLV) | Không gán state live |
| 22:04–22:11 | (Liverpool BUILD-UP, City MID-BLOCK CONTAINMENT) | Restart ném biên Liverpool (đỏ #2 ôm bóng ở biên f0605–f0612) → BUILD-UP trước rồi mới switch |
| 22:12–22:20 | — (set-piece Liverpool ỨNG VIÊN: cận cảnh Van Dijk giơ tay f0615–f0616, cầu thủ trong vòng cấm f0618–f0621; loại đá chưa phân xử) | Không gán state open-play chắc |
| 22:21–22:46 | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Đổi vùng + đổi quyền |
| 22:47–22:53 | (City PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) + T4 ứng viên (EP-09) | T4 ứng viên là hành vi trong state, không phải switch |
| 22:54–23:07 | (City PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) → dừng trận (phạm lỗi; thẻ vàng f0670) | Dừng trận, xem §6 |
| 23:08–23:19 | — (thẻ vàng f0670 + replay pha phạm lỗi f0677–f0680 + cận cảnh) | Replay loại khỏi live state |
| 23:20–23:31 | — (dừng trận, cận cảnh cầu thủ đỏ) | Không gán state live |
| 23:32–23:59 | (City PROGRESSION → FINAL-THIRD PRESENCE từ ~23:40, Liverpool MID-BLOCK CONTAINMENT → GOAL-SIDE SHAPE) | Đổi vùng cuối đoạn |

## 5. Bàn thắng Liverpool t≈14:20 — chi tiết

- **Bàn thắng duy nhất quan sát được trong đoạn 720–1440.** Không phải bàn đầu tiên của trận (các bàn trước t=720 = UNKNOWN; tỉ số tại thời điểm này = UNKNOWN vì có thể đã có bàn trước đó).
- Chuỗi 5fps (x5_goal845, t=845–875): Liverpool tấn công cầu môn City; t=850–856 bóng từ giữa sân tiến về final-third, City lùi về goal-side, không ai lao ra press; t=858.4 carrier đỏ (#11 Salah) nhận bóng ở mép vòng cấm với 1 hậu vệ xanh sát bên (x5_068); t≈859.0 hậu vệ xanh xoạc bóng, trượt, nằm sân (x5_071 — EP-03); carrier vượt qua, sút; t≈859.8–860.0 bóng bay về phía cầu môn, GK xanh lá đổ người (x5_076–x5_077); t≈860.0–860.2 bóng trong lưới (x5_077–x5_078; 1fps f0141 t=14:20 bóng trong lưới, góc sau cầu môn).
- Scorer: **Salah #11 — HIGH-by-celebration** (ăn mừng f0145–f0148: hôn áo; số 11 + tên M. SALAH đọc được trên lưng áo ở f0123 và f0256 trong cùng đoạn). **CHƯA frame-proven** (frame tiếp xúc sút không tách được rõ ở 5fps; chỉ thấy bóng bay về cầu môn ở t≈859.8–860.0). Áp đúng chuẩn "HIGH-by-celebration (KHÔNG frame-proven)" mà brief dùng cho 4 bàn City.
- Rest defence City tại thời điểm sút: **BLANK** (xem §3). Lát cắt rộng cuối trước bàn: f0131 (t=14:10) RD-(a) ~3 + GK (ước), RD-(b) BLANK.
- Pressing trước bàn: chỉ có EP-03 (T3, thất bại). Không có press-out, không có kẹp 2 người, không có back-pressure nào trước bàn. Sau bàn: City giao bóng lại → BUILD-UP (f0152+).

## 6. Các tình huống đáng chú ý khác (không phải episode pressing)

1. **Thẻ vàng t=23:09 (f0670).** Trọng tài giơ thẻ vàng lên cao là fact. **Người nhận = UNKNOWN** — không gán cho Liverpool #38 (GRAVENBERCH, lưng áo đọc được ở f0669) chỉ vì frame f0669 kề trước f0670 (đúng luật P2-3 ở f1388/f1389). Replay f0677–f0680 cho thấy #38 đuổi sau lưng carrier xanh trước đó — chỉ là gợi ý, CHƯA XÁC NHẬN, không dùng để gán thẻ.
2. **Khiếu nại penalty của City t≈17:09–17:20 (EP-05).** #5 Konaté xoạc #10 Cherki trong/vùng rìa vòng cấm; City khiếu nại (Cherki #10 + Bernardo #20 giơ tay, f0315–f0321, f0342–f0344). Quyết định trọng tài = UNKNOWN (không thấy chỉ tay vào chấm phạt đền hay ra hiệu tiếp tục trong frame đã đọc; trận đấu tiếp tục ở f0374+ sau khối replay dài).
3. **Ứng viên cơ hội/sút chưa chứng minh — 2 ca:**
   - (a) t≈16:04–16:06 (f0245–f0247): City đưa bóng vào vòng cấm Liverpool, GK vàng nằm sân, bóng gần vạch cầu môn. Sút/cứu thua = CHƯA XÁC NHẬN (không frame nào cho thấy tiếp xúc sút hay bóng bay). Replay f0278–f0286 corroborates pha xoạc + GK can thiệp nhưng replay loại khỏi live state.
   - (b) t≈13:57–13:58 (f0118–f0119): Liverpool đưa bóng vào vòng cấm City, hậu vệ xanh xoạc nằm sân (EP-02), GK xanh lá nằm sân f0119, bóng trong vòng cấm. Sút/cứu thua = CHƯA XÁC NHẬN.
4. **Set-pieces (chỉ ghi loại đá khi có căn cứ live):** phạt góc City t≈20:02–20:09 (cận cảnh đặt bóng + cầu thủ trong vòng cấm); phạt góc Liverpool t≈16:15–16:20 (ỨNG VIÊN — chỉ có cận cảnh Salah đặt bóng ở góc sân f0256); set-piece Liverpool t≈22:12–22:20 (loại đá chưa phân xử — chỉ có cận cảnh Van Dijk + cầu thủ trong vòng cấm); ném biên Liverpool t≈22:04–22:11 (đỏ #2 ôm bóng ở biên).
5. **Gesture:** không có gesture nào dùng làm trigger (N1). Cherki #10 giơ tay f0260 và f0321, Bernardo #20 giơ tay f0342–f0344, City giơ tay tập thể f0315–f0321 — tất cả đều là khiếu nại sau tình huống (penalty appeal), không đi kèm press nào sau đó. Không có gesture Liverpool nào phân giải rõ trong đoạn.
6. **Màn hình sân vận động ở f0471** hiện số "19:48" (khớp gần đúng t video 19:50) — ghi nhận là vật thể trong sân, KHÔNG dùng làm đồng hồ trận đấu hay phút trận (brief: video KHÔNG có đồng hồ; không suy phút trận từ màn hình sân).

## 7. BLANK / không đếm được — danh sách chốt

1. Nguyên nhân trigger của mọi episode (EP-01–EP-09) = BLANK.
2. Khoảng cách presser–carrier bằng mét = BLANK toàn đoạn (kể cả EP-07: "sát người ~1 thân người" chỉ là mức định tính).
3. Tốc độ đóng (m/s) = BLANK toàn đoạn — 5fps không đo được vì cận cảnh không có mốc sân và camera lia theo bóng; không thử đo bằng ước lượng pixel.
4. RD-(a)/RD-(b) của City tại thời điểm sút bàn Liverpool = BLANK (camera bó sát/behind-goal). Mọi RD khác trong §3 đều là số ước (bóng không phân giải chắc).
5. Từng đường chuyền trong đoạn: class file 61 = BLANK (bóng không phân giải chắc ở frame rộng; không ép class; CROSS vẫn chờ quyết).
6. Flag file 54 cho mọi sự kiện = BLANK (video không cho expectation/xG/xGoT/denominator nào).
7. Tỉ số thật tại mỗi thời điểm, phút trận, vị trí giờ nghỉ = UNKNOWN. Lý do chuyển phase nhóm tỉ số + thời gian = BLANK cho mọi switch.
8. Tên cầu thủ: chỉ ghi tên đọc được trên áo (Szoboszlai #8, Wirtz #7, Konaté #5, Salah #11, Cherki #10, Haaland #9, Bernardo #20, Guehi #15, Mamardashvili #25, Gravenberch #38 — ghi rõ frame nguồn ở từng chỗ dùng). Mọi role khác ghi role + "số áo không đọc được".
9. Người nhận thẻ vàng f0670 = UNKNOWN; quyết định penalty EP-05 = UNKNOWN; loại đá set-piece 16:15 và 22:12 = chưa phân xử; loại đá restart sau dừng trận 19:50 và sau EP-02 = chưa phân xử.
10. Scorer bàn Liverpool: HIGH-by-celebration (#11 Salah), CHƯA frame-proven.
11. 2 ca ứng viên sút (§6.3) = CHƯA XÁC NHẬN (không ghi thành cú sút đã chứng minh).
12. Khoảng giữa các cửa sổ live (các khối cutaway/replay) = chưa quan sát — không nối các lát cắt thành một pha bóng hay một chuỗi nguyên nhân (đặc biệt không nối replay f0278–f0286 với frame live f0244 ngoài việc ghi "corroborates", và không nối f0651–f0652 với f0661–f0668).
13. Tốc độ chạy / sprint / walking share = BLANK (frame tĩnh 1fps/5fps không đo tốc độ — theo vòng 08 S2).
14. GK dive/save: không gọi dive/save thành fact ở mức 1fps/5fps cho bất cứ tình huống nào (chỉ ghi tư thế: đứng → nằm → đứng).

## 8. Ứng viên mâu thuẫn (chờ quyết — KHÔNG tự lật phán quyết cũ)

### M-1 — T5: 2 đỏ cùng kẹp 1 carrier (EP-07, t≈19:19.0–19:19.6) — ỨNG VIÊN MÂU THUẪN với P2-4 §2.2 ("T5 = 0 case trong toàn bộ pass 1 + P2-4")
- Bằng chứng: 1fps f0440–f0442 (close-up live: #8 sau lưng + #2 trước mặt, cùng sát carrier #11) + 5fps x5_t5_1149 t=1159.0–1159.6 (cả hai đỏ trong cùng frame, cách carrier ~1 thân người; #8 xoạc trượt t≈1159.2–1159.6). Sau đó #2 xoạc tiếp t≈1161.2 cũng trượt; carrier giữ bóng tới t≈1163.0.
- Vì sao chỉ là ứng viên, không tự ghi thành ca T5 đã xác nhận: (a) ngưỡng 5m của file 34 KHÔNG đo được ở 360p (chỉ có mức định tính "sát người"); (b) tính "coordinated" (phối hợp có chủ đích) là intent = BLANK — chỉ quan sát được 2 người cùng áp sát một carrier trong cùng frame, không chứng minh được họ phối hợp; (c) P2-4 đã chốt T5 = 0 case, chỉ ba mới lật được. **Đề nghị ba quyết: (i) công nhận đây là ca T5 đầu tiên, hay (ii) giữ T5 = 0 và xếp EP-07 thành 2 episode T3/T2 chồng nhau, hay (iii) cần thêm clip liên tục để phân xử.**
- Không có bằng chứng ngược nào khác cho T5 trong đoạn (mọi pha 2v1 khác đều là 1 người tắc + 1 người đứng xa, không cùng áp sát).

### M-2 — Bàn Liverpool t≈14:20 đã quan sát được — ĐỔI TRẠNG THÁI mục UNKNOWN, không phải mâu thuẫn trực tiếp
- Trạng thái cũ (brief + P2-3): "bàn Liverpool KHÔNG QUAN SÁT ĐƯỢC, không phải Liverpool không ghi bàn". Trạng thái mới: **đã quan sát được 1 bàn Liverpool ở t≈14:20** (bóng trong lưới f0141; ăn mừng Salah f0145–f0148; 5fps t≈859.8–860.2). Đề nghị ba quyết: cập nhật ground truth (thêm bàn Liverpool t≈860, scorer Salah #11 HIGH-by-celebration) hay giữ nguyên dạng "chưa frame-proven" cho mọi mục đích khác (tỉ số chung cuộc vẫn UNKNOWN).

### Không có mâu thuẫn nào khác
- Không có bằng chứng ngược cho 3 phán quyết pass 3/4 (carrier W4 #22; W5 chạy song song rồi tách; gesture t≈5110 là của City) — các mốc đó nằm ngoài đoạn 720–1440.
- Không có bằng chứng ngược cho "peak 1380/2180/4030 không phải cú sút đã chứng minh" — các peak đó nằm ngoài đoạn này.
- Không có ca T4 đủ chuẩn (EP-09 chỉ là ứng viên, thiếu điều kiện (c)) và không có ca T6 nào — hai mục này KHỚP với P2-4 (không mâu thuẫn).

## 9. Cửa sổ âm tính — bằng chứng cho T6 (press-out = 0) trong đoạn

| Cửa sổ | Video t | Đội không press-out | Bối cảnh |
|---|---|---|---|
| S1 | 12:00–12:59 | Liverpool (đỏ) | City BUILD-UP giữa sân; cụm đỏ goal-side, dịch theo bóng thành khối; chỉ có T1 thăm dò (EP-01) |
| S2 | 13:29–13:50 | Cả hai đội | Dàn đều giữa sân, bóng dịch ngang, không cụm nén goal-side nào, không ai rời khối |
| S3 | 15:40–15:49 | Cả hai đội | Dàn đều quanh vòng tròn giữa sân (f0221–f0230), không pressing có tổ chức |
| S4 | 18:40–18:49 | Cả hai đội | Dàn đều giữa sân; chỉ có T2 bám sau lưng (EP-06), không ai lao lên |
| S5 | 20:45–21:39 | Cả hai đội | Quãng giữa sân dài nhất đoạn (55s), hai đội dàn đều, không swarm |
| S6 | 23:32–23:59 | Cả hai đội | Giữa sân → final-third hai đầu (f0701–f0702 City ở arc); chỉ có goal-side shape, không press-out |

Tổng: press-jump count = 0 trong ~628 frame live của đoạn. Đây là "0 trong đoạn đã xem", không phải "0 trong cả trận".

## 10. Câu hỏi mới nảy sinh (chuyển ba, KHÔNG tự quyết)

1. **M-1 (T5):** công nhận EP-07 là ca T5 đầu tiên, hay xếp lại thành 2 episode chồng nhau, hay cần clip liên tục để phân xử? (xem §8 M-1.)
2. **M-2 (bàn Liverpool):** cập nhật ground truth thêm bàn Liverpool t≈860 (scorer Salah #11 HIGH-by-celebration) không? (xem §8 M-2.)
3. **EP-06 (T2):** giữ mã T2 cho episode bám sau lưng quan sát trên frame rộng (f0402–f0406), hay hạ thành ứng viên vì P2-4 định nghĩa T2 trên frame cận?
4. **Ngưỡng 5m của file 34:** EP-07 cho thấy 2 người cùng kẹp ở mức định tính "sát người" nhưng không đo được mét — có giữ ngưỡng 5m như định nghĩa lý thuyết (chờ nguồn đo tốt hơn) hay đổi sang ngưỡng định tính (số frame + số người + hướng) như P2-4 đề xuất? (Kế thừa P2-4 Q3.)
5. **2 ca ứng viên sút (§6.3, t≈13:57 và t≈16:04):** có mở clip liên tục để phân xử thành sút đã chứng minh / cứu thua / không phải sút không, hay giữ nguyên CHƯA XÁC NHẬN?
6. **Thẻ vàng f0670:** có chấp nhận gợi ý từ replay (f0677–f0680: #38 đuổi sau carrier xanh) để gán người nhận là #38 Gravenberch không, hay giữ UNKNOWN theo luật P2-3 (không gán từ frame kề/replay)?
7. **Penalty EP-05 (#5 tắc #10, t≈17:09):** có phân xử quyết định trọng tài (penalty hay không) từ nguồn khác không, hay giữ UNKNOWN trong file này?

## 11. Đếm file và phạm vi ghi

- File duy nhất của worker đoạn 02: file này (`segments/seg-02.md`). Không viết file nào khác ngoài seg-02.md + frame (1fps đã có sẵn 720 file + 5fps trích thêm 450 file trong `segments/frames-02/`).
- Frame 1fps: f0001–f0720 (720 file, giây video 720–1439). Frame 5fps: `x5_goal845_*` (150), `x5_t5_1149_*` (100), `x5_w7_1174_*` (100), `x5_haal_1029_*` (100).
- Không sửa file nào khác (không sửa WORKER-BRIEF.md, không sửa dossier, không sửa file P2-3/P2-4).
