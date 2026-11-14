# Segment 06 — t=60:00–72:00 (giây video 3600–4320) — pressing deep study

- **PROVISIONAL** — ☐ Not done — chưa qua LAP-10X, chưa qua audit theo vòng, chưa qua QC độc lập, không ghi `green_bug_free`.
- Nguồn video duy nhất: `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, KHÔNG scorebug, KHÔNG đồng hồ). Mọi timestamp là GIÂY VIDEO, dạng t=MM:SS, KHÔNG đổi ra phút trận. Tỉ số chung cuộc UNKNOWN; vị trí half-time UNKNOWN.
- Đoạn của file này: t=60:00–72:00 (giây video 3600–4320). File duy nhất của worker đoạn 06 (theo WORKER-BRIEF.md).
- **Bàn 4 (t≈3586) KHÔNG nằm trong đoạn này** — chỉ phần ăn mừng/replay của bàn 4 tràn vào đầu đoạn (t=3600–3623). Mọi bàn ghi trong file này đều là quan sát MỚI trong đoạn 3600–4320, ghi ở §5 + §8 để ba quyết, KHÔNG tự sửa ground truth.

## 0. Kiểm tra frame + phương pháp

- **Frame 1fps: đủ 720/720, 0 thiếu, KHÔNG trích bù.** Kiểm tra bằng máy trên `segments/frames-06/`: `f0001.jpg`–`f0720.jpg` (fNNNN = giây video 3599+NNNN, tức giây 3600–4319 — bao phủ toàn bộ [3600, 4320); giây 4320 là biên đoạn, không phải frame thiếu).
- **Frame 5fps (trích thêm theo brief §3): 600 file**, đều trong `segments/frames-06/`:
  - `x5_g3653_001–150.jpg` — t=3638–3668 (quanh bàn City ứng viên t≈3651, xem §5.1).
  - `x5_g4110_001–150.jpg` — t=4095–4125 (quanh phạt đền Liverpool t≈4105, xem §5.2).
  - `x5_g4283_001–150.jpg` — t=4268–4298 (quanh bàn City ứng viên t≈4282, xem §5.3).
  - `x5_foul3960_001–150.jpg` — t=3960–3990 (quanh pha phạm lỗi + đá phạt Liverpool, xem §6.1).
- Cách đọc: 24 contact sheet 1fps (30 frame/sheet) quét toàn đoạn → zoom full-res từng cửa sổ ứng viên → 5fps kiểm chứng 4 tình huống lớn. Đếm live/cutaway theo khối frame (xem §11): **~476 frame live** (rộng + cận live), **~244 frame cutaway/replay/graphic** (ăn mừng, replay, cận cảnh HLV/CĐV/cầu thủ, bảng thay người). Mọi số đếm trong file đều là ĐẾM THẬT từ frame, ghi rõ frame/timestamp; thiếu = BLANK, không ghi 0.
- Luật áp dụng: WORKER-BRIEF.md + catalog P2-4 (T1–T6, N1–N3) + P2-3 (RD 2 số) + file 87 §7 (mỗi đội đọc state từ dữ liệu chính mình; 2 đội không bao giờ cùng phase state; restart → BUILD-UP trước rồi mới switch). Tên cầu thủ: CHỈ ghi khi chữ/số đọc được trên áo trong frame (ghi rõ frame nguồn); còn lại ghi role + "số áo không đọc được", KHÔNG đoán tên từ trí nhớ. Tên đã xác định ở đoạn khác (seg-02, P2-4) được trích dẫn kèm nguồn, không đọc lại thì ghi rõ.
- **Giữ nguyên phán quyết đã giao:** possession ở t=3720 là BLANK; switch nằm trong cut 3695–3711.8 nên lý do chuyển phase cũng BLANK (xem §4, lát 3712–3720). Không mâu thuẫn, không tự lật.

## 1. Tóm tắt — kết luận ghi trước

1. **HAI BÀN THẮNG MỚI CỦA CITY ĐÃ QUAN SÁT ĐƯỢC trong đoạn — đều là ứng viên mâu thuẫn với ground truth "4 bàn City", chờ ba quyết (xem §8 M-1, M-2):** (a) City ghi bàn ở **t≈3651–3652**, scorer **Haaland #9 HIGH-by-celebration** (ăn mừng rõ, frame tiếp xúc sút chưa tách được — CHƯA frame-proven); (b) City ghi bàn ở **t≈4282**, scorer **BLANK** (chỉ thấy cả nhóm ôm nhau, không có cầu thủ nào ăn mừng riêng lẻ rõ ràng). Cả hai đều có chuỗi live liên tục (tấn công → sút/bóng vào lưới → ăn mừng → live rộng trở lại ở đội hình giao bóng lại), KHÔNG phải replay của bàn 4.
2. **Phạt đền Liverpool t≈4105–4106: ĐÁ HỎNG (không vào lưới).** Salah #11 đá, bóng đi ngoài cột dọc (x5_g4110_079 t=4110.6 góc replay + f0507 t=4106 góc live: GK xanh lá đổ đúng hướng nhưng bóng ngoài khung thành). Không phải cứu thua (bóng không trúng khung thành). Pha phạm lỗi dẫn tới phạt đền ở t≈4096–4097 (1 cầu thủ City nằm sân trong vòng cấm, f0498 + crop xác nhận áo xanh nhạt); người bị phạm + người phạm lỗi = CHƯA XÁC NHẬN.
3. **Catalog episode pressing: 6 episode (5 đạt chuẩn + 1 ứng viên T5).** T1 ×2, T2 ×1, T3 ×2, T5 ứng viên ×1, T4 = 0, T6 = 0. Không có ca T4 đủ chuẩn, không có press-out/swarm nào trong ~476 frame live.
4. **Cả hai đội đều phòng ngự chủ yếu bằng GIỮ SHAPE, không phải LAO LÊN PRESS** — khớp P2-4 §1 và seg-02 §1: press-jump = 0 trong toàn đoạn; mọi episode đều là hành vi giữ cự ly (bám sau lưng, approach thăm dò, khép từ goal-side, xoạc 1v1, kẹp 2 người 1 pha duy nhất ở mức ứng viên).
5. **Rest defence tại thời điểm sút của cả hai bàn mới đều = BLANK** (camera cận cảnh/bó sát quanh cầu môn, giống hệt mẫu P2-3 ở 4 bàn City và bàn Liverpool đoạn 02). RD chỉ đo được ở mức ước tại lát cắt rộng cuối trước mỗi bàn (xem §3).
6. **Nguyên nhân trigger = BLANK cho mọi episode** (không cửa sổ nào cho thấy khoảnh khắc khởi phát; bóng không phân giải chắc ở đa số frame rộng). Không viết "vì X nên press" ở bất cứ đâu.

## 2. Catalog episode pressing

Ký hiệu: khoảng cách chỉ ghi định tính (sát người / jockey / giữ khoảng); mét = BLANK toàn bộ (không hiệu chuẩn được qua mốc sân ở 360p); tốc độ đóng m/s = BLANK toàn bộ (cận cảnh không có mốc sân, camera lia theo bóng).

| Mã | t (video) | Đội pressing | Mã T | Trigger | Số người pressing (frame đếm) | Khoảng cách định tính | Kết quả | Sau 5–8s không đoạt được bóng thì làm gì (ghi rõ giây) |
|---|---|---|---|---|---|---|---|---|
| EP-01 | ≈61:48.0–61:49.0 (x5_g3653_051–056; 1fps f0049–f0050) | Liverpool | T2 | BLANK | 1 — #2 (số đọc được trên lưng áo x5_051; tên BLANK) | Sát sau lưng/bên carrier (~1 thân người) qua 5 frame 5fps liên tiếp | **Bị vượt qua** — carrier City #33 (số đọc được, tên BLANK) thoát khỏi #2, căng ngang vào vòng cấm; Haaland #9 ghi bàn t≈61:51–61:52; dispossession = 0 | Không áp dụng (đã thủng lưới) — ăn mừng + live rộng trở lại ở đội hình giao bóng lại từ ~61:63 (x5_g3653 s_06) |
| EP-02 | 62:27–62:30 (f0148–f0151) | Liverpool | T1 | BLANK | 1 (đỏ, số áo không đọc được; đếm ở f0149) | Jockey sát người (~1 thân người) từ phía trước-trái, giữ cự ly qua 4 frame rộng liên tiếp | Carrier City giữ bóng, bóng đi tiếp về phía phải (f0151 bóng lỏng gần mép vòng cấm); không tắc bóng, không đoạt bóng | t≈62:35–62:38: bóng về giữa sân (sheet 6, f0155+), Liverpool giữ shape, không đuổi tiếp |
| EP-03 | 62:48–62:50 (f0169–f0171) | Liverpool | T1 | BLANK | 1 — #22 (số đọc được ở f0171; f0169–f0170 cùng người theo chuỗi liên tục + tóc vàng) | Jockey sát người (~1 thân người) ở biên/phía trước carrier qua 3 frame cận liên tiếp | Carrier City giữ bóng, đưa bóng vào vòng cấm (f0172); không tắc bóng, không đoạt bóng | t≈62:56–62:58: live rộng giữa sân (sheet 6), không thấy #22 đuổi tiếp |
| EP-04 | 63:00–63:01 (f0181–f0182) | Liverpool | **T5 — ỨNG VIÊN MÂU THUẪN (mức yếu, xem §8 M-3)** | BLANK | **2** — #8 (số đọc được, tên theo seg-02 là Szoboszlai) từ sau lưng + #7 (WIRTZ; số + tên đọc được trên lưng áo f0182) từ phía trước; cùng lúc trong 2 frame cận liên tiếp | Cả hai đều sát người (~1–1,5 thân người), hai phía đối nhau (trước + sau) | Carrier giữ bóng hay mất bóng = CHƯA XÁC NHẬN (bóng đang tranh chấp giữa carrier City và #7 ở f0181, rồi ra biên ở f0182; không thấy tắc bóng hay cướp bóng rõ); bóng vẫn thuộc City ở f0183–f0184 (live rộng) | t≈63:08–63:09: bóng về giữa sân (sheet 7), City vẫn giữ bóng, không reset về shape vì vẫn cầm bóng |
| EP-05 | 63:34–63:35 (f0215–f0216) | Liverpool | T3 | BLANK | 1 (đỏ, số áo không đọc được trong chuỗi xoạc — f0215–f0216 quay mặt về camera; #6 đã tiếp cận #10 ở f0213, 1 frame trước, nhưng không xác nhận được có phải cùng người không) | Sát người rồi xoạc (cả hai nằm sân f0216) | Cả hai ngã sau pha xoạc; bóng lỏng; ai lấy bóng sau đó = BLANK (không có frame nào cho thấy đội nào kiểm soát bóng ngay sau pha này) | t≈63:42–63:43: live rộng giữa sân (f0221–f0222), trận đấu tiếp tục, không thấy đuổi tiếp |
| EP-06 | 64:11–64:14 (f0252–f0254; hậu quả f0255–f0260) | Liverpool | T3 | BLANK | 1 — #5 (Konaté — số 5 đọc được trên quần f0260; tên theo seg-02) | Sát người từ phía trước rồi xoạc (carrier ngã f0255–f0256; cả hai nằm sân ở f0259–f0260 với #9 nằm, #5 đứng trên) | Carrier City ngã, bóng lỏng; trận đấu dừng (trọng tài đi tới, f0256); sau đó City thay người #11 → #26 (t≈64:25, xem §6.2) | Không áp dụng dạng "reset về shape" — trận đấu dừng hẳn rồi thay người; live rộng trở lại từ t≈65:12 (f0313) |

Ghi chú catalog:
- EP-01: T2 ở P2-4 định nghĩa trên **frame cận** (chuỗi f2398–f2402 cận live). EP-01 quan sát được trên **frame cận 5fps** (x5_051–056, 5 frame liên tiếp, #2 sát sau lưng #33) — khớp đúng chuẩn T2 của P2-4 (≥3 frame cận liên tiếp). Carrier #33 thoát ra rồi căng ngang; bóng tới chân Haaland #9 ở ~3650–3651 (x5_061: #9 trong vòng cấm, GK vàng đổ người; bóng không phân giải được trong 061–069, chỉ thấy lại ở x5_071 t=3652.0 gần cột dọc/lưới).
- EP-02: presser tiếp cận từ phía trước-trái (không phải từ goal-side), phần còn lại của Liverpool giữ shape trong vòng cấm (f0149: ~4 đỏ + GK goal-side) — xếp T1, không phải T3. Số áo presser không đọc được (f0151 gợi ý số 2 nhưng không đủ chắc để ghi).
- EP-03: quan sát trên frame cận (f0169–f0171), giống EP-01 ở chỗ dùng cận cảnh — ghi rõ để ba/reviewer quyết có giữ mã T1 không (P2-4 định nghĩa T1 trên frame rộng; seg-02 EP-06 đã có tiền lệ ghi T2 trên frame rộng để ba quyết — ở đây là chiều ngược lại).
- EP-04: chỉ là ứng viên T5 ở mức YẾU vì carrier/bóng không xác định chắc (bóng đang tranh chấp, không rõ ai cầm bóng ở f0181). Khác với EP-07 của seg-02 (carrier #11 xác định được). Xem §8 M-3.
- EP-05: bóng lỏng ở f0215 (cả hai cùng đuổi bóng lỏng, không phải một người đuổi carrier) — KHÔNG phải T4 (thiếu điều kiện (a) carrier xác định được, vòng 08 S1). Xếp T3 vì presser khép vào từ phía trước rồi xoạc trong 2 frame.
- EP-06: carrier ở frame rộng (f0252–f0254) ghi "số áo không đọc được"; ngay sau pha này #9 Haaland nằm sân ở cùng vị trí (f0259–f0260) — ghi nhận chuỗi liên tục, không gán chắc carrier = #9 từ frame rộng. Pha tắc bóng diễn ra ở vòng tròn giữa sân, không phải final-third.
- T4 (transition chase): **0 episode đủ chuẩn** trong toàn đoạn. T6 (press-out/swarm): **0 episode** — xem §9.
- Không có episode pressing nào của City ở giữa sân trong đoạn này (mọi episode City = 0; cả 6 episode đều của Liverpool). City chỉ phòng ngự bằng goal-side shape + T3 ở các lát cắt rộng (không đủ ngưỡng ghi episode).

## 3. Rest defence — bảng 2 số RD-(a)/(b)

Định nghĩa theo P2-3: RD-(a) = số người goal-side visible (giữa bóng và cầu môn mình); RD-(b) = số người trong lane sút/bọc lót. Khi đội tấn công, RD-(b) ghi "không áp dụng" cho đội tấn công; cột đối chiếu ghi số goal-side của phía phòng ngự. Mọi số dưới đây đều là **số ước (bóng không phân giải chắc ở frame rộng)** trừ khi ghi khác; ngoài frame = UNKNOWN. Set-piece (phạt đền, phạt góc, đá phạt) ghi riêng, không trộn với RD open-play.

| Lát cắt (video t) | Hướng tấn công | Đội đếm RD | City visible | RD-(a) goal-side | RD-(b) lane sút/bọc lót | Đối chiếu: phía phòng ngự goal-side |
|---|---|---|---|---|---|---|
| f0044, t=60:43 (live rộng sau cầu môn Liverpool, bóng ở chân carrier City) | City → cầu môn Liverpool (dưới-trái, GK vàng trong cầu môn) | Liverpool | ~7 | không áp dụng (City tấn công) | không áp dụng | ~3 + GK (ước) / lane ~1 (ước, #2 sát sau carrier) |
| f0046, t=60:45 (live rộng, lát cắt rộng cuối trước bàn 1) | City → cầu môn Liverpool | Liverpool | ~8 | không áp dụng | không áp dụng | ~3 + GK (ước) / lane ~1 (ước) |
| f0149, t=62:28 (live rộng, bóng ở arc) | City → cầu môn Liverpool (phải-trên, GK xanh lá trong cầu môn) | Liverpool | ~6 | không áp dụng | không áp dụng | ~4 + GK (ước) / lane ~2 (ước) |
| f0172, t=62:51 (live rộng, bóng ở biên phải ngoài vòng cấm) | City → cầu môn Liverpool (trái-trên, GK xanh lá trong cầu môn) | Liverpool | ~5 | không áp dụng | không áp dụng | ~5 + GK (ước) / lane ~2 (ước) |
| f0183, t=63:02 (live rộng, bóng gần vòng cấm) | City → cầu môn Liverpool (phải-trên) | Liverpool | ~6 | không áp dụng | không áp dụng | ~4 + GK (ước) / lane ~1–2 (ước) |
| f0432, t=67:11 (live rộng, bóng trong vòng cấm City sau đá phạt) | Liverpool → cầu môn City (phải-trên, GK xanh lá trong cầu môn) | City | ~5 | ~5 + GK (ước) | ~2 (ước) | ~4 advanced |
| x5_g4283_066, t=71:21.0 (live rộng, lát cắt rộng cuối trước bàn 3) | City → cầu môn Liverpool (phải-trên, GK vàng trong cầu môn) | Liverpool | ~7 | không áp dụng | không áp dụng | ~4 + GK (ước) / lane ~2 (ước) |
| f0699, t=71:38 (live rộng, setup phạt góc Liverpool) | Liverpool → cầu môn City (phải-trên, GK xanh lá trong cầu môn) | City | ~6 | **set-piece: ~6 + GK trong vòng cấm** (đếm ở f0699) | không áp dụng (phạt góc — cả đội đã goal-side theo luật) | ~6–7 advanced (ước) |
| **Bàn City 1, thời điểm sút t≈61:51–61:52** | City → cầu môn Liverpool | Liverpool | — | **BLANK** (camera cận cảnh cầu môn, không đọc được chiều sâu — x5_061–069) | **BLANK** | — |
| **Phạt đền Liverpool, thời điểm đá t≈68:25–68:26** | Liverpool → cầu môn City | City | — | **không áp dụng (set-piece)** — setup f0505: GK xanh lá + ~5 xanh ở rìa vòng cấm; Salah + ~4 đỏ ở rìa vòng cấm | không áp dụng | — |
| **Bàn City 3, thời điểm sút t≈71:41–71:42** | City → cầu môn Liverpool | Liverpool | — | **BLANK** (không có frame rộng nào trong 1s trước bàn cho thấy cả chiều sâu vòng cấm — x5_066–071 chỉ thấy cụm cầu thủ trong vòng cấm, bóng không phân giải chắc) | **BLANK** | — |

Đọc bảng đúng cách: không lát cắt nào đo CHẶT được RD (bóng đều không phân giải chắc ở frame rộng). Số "ước" chỉ dùng để đọc shape (goal-side có người, lane có người), không dùng làm số chốt. Phạt đền và phạt góc không trộn vào RD open-play.

## 4. Nhãn phase theo lát cắt (file 87 §7)

Ký hiệu: (state_City, state_Liverpool). "Lý do chuyển" chỉ ghi khi có switch quan sát được; nhóm tỉ số + thời gian luôn BLANK (tỉ số thật và phút trận đều UNKNOWN). Cutaway/replay/graphic loại khỏi live state.

| Lát cắt (video t) | Cặp state | Lý do chuyển / ghi chú |
|---|---|---|
| 60:00–60:23 | — (ăn mừng + replay bàn 4) | Không gán state live — bàn 4 ở t≈3586, ngoài đoạn |
| 60:24–60:37 | CHƯA PHÂN LOẠI ĐƯỢC (bóng không phân giải chắc ở frame rộng; chỉ ghi lãnh thổ: giữa sân) | Không ghi switch — live rộng giữa sân sau khi trận đấu trở lại |
| 60:38–60:50 | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Đổi vùng (bóng vào 1/3 cuối Liverpool); EP-01 (T2) trong lát này; **BÀN City t≈61:51–61:52** (xem §5.1) |
| 60:51–61:02 | — (bàn thắng + ăn mừng) | Không gán state live |
| 61:03–61:34 | (Liverpool BUILD-UP, City MID-BLOCK CONTAINMENT) | Restart sau bàn (Liverpool giao bóng lại — theo luật trận đấu; live rộng trở lại ở giữa sân từ ~61:03) — BUILD-UP trước rồi mới switch; không switch quan sát được trong lát |
| 61:35–61:51 | — (cutaway khán đài) | Không gán state live — cut 3695–3711.8 |
| 61:52–62:00 | CHƯA PHÂN LOẠI ĐƯỢC | **Giữ nguyên phán quyết đã giao: possession ở t=3720 (f0121) là BLANK; switch nằm trong cut 3695–3711.8 nên lý do chuyển phase cũng BLANK.** Live rộng trở lại từ ~61:52 (f0113+); f0121 cho thấy dàn đều giữa sân, không xác định được đội cầm bóng |
| 62:00–62:17 | CHƯA PHÂN LOẠI ĐƯỢC ở mức chuyền (chỉ ghi lãnh thổ: bóng ở giữa sân) | Không ghi switch — bóng giữa sân (f0121, f0131); possession = BLANK |
| 62:18–62:30 | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Đổi vùng (bóng vào 1/3 cuối Liverpool, f0141–f0151); EP-02 (T1) trong lát này |
| 62:31–62:47 | (City PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Bóng về giữa sân (sheet 6) |
| 62:48–62:52 | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Đổi vùng; EP-03 (T1) trong lát này (f0169–f0172) |
| 62:53–62:59 | (City PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Bóng về giữa sân |
| 63:00–63:02 | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Đổi vùng; EP-04 (T5 ứng viên) trong lát này (f0181–f0184) |
| 63:03–63:17 | (City PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Bóng về giữa sân |
| 63:18–63:22 | (City BUILD-UP, Liverpool MID-BLOCK CONTAINMENT) | Ném biên City #10 (f0199–f0203) → BUILD-UP trước rồi mới switch (Luật 2); #7 Liverpool không áp sát người ném |
| 63:23–63:30 | (City PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Không switch — bóng giữa sân (f0211) |
| 63:31–63:36 | Như trên + T3 (EP-05) | T3 là hành vi trong state, không phải switch; dừng trận ngắn sau pha xoạc (cả hai nằm sân f0216) |
| 63:37–64:10 | (City PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Không switch — bóng giữa sân (f0221, f0231, f0241, f0251) |
| 64:11–64:23 | Như trên + T3 (EP-06, #5 tắc carrier City) | T3 là hành vi trong state, không phải switch; dừng trận sau pha tắc (f0256–f0262) |
| 64:24–65:11 | — (thay người City #11 → #26 + cận cảnh cầu thủ) | Không gán state live |
| 65:12–65:29 | (City PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Không switch — bóng giữa sân (f0313, f0323) |
| 65:30–65:34 | — (cutaway khán đài) | Không gán state live |
| 65:35–65:59 | (City PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) → FINAL-THIRD PRESENCE cuối lát ~65:50–65:59 | Đổi vùng cuối lát (sheet 12; chưa đọc full-res từng frame) |
| 66:00–66:09 | (Liverpool FINAL-THIRD PRESENCE, City GOAL-SIDE SHAPE) | Đổi vùng + đổi quyền (City tấn công cầu môn Liverpool ~65:50–65:59 → Liverpool tấn công cầu môn City 66:00–66:09); điểm đổi quyền chính xác = BLANK (không có frame nào cho thấy pha cướp bóng) |
| 66:10–66:24 | — (dừng trận: trọng tài chỉ tay, replay, cận cảnh) | Không gán state live |
| 66:25–67:04 | — (set-piece Liverpool: đá phạt trực tiếp — wall setup 66:25–66:29, chờ đá 66:30–67:04 với cận cảnh Salah + GK) | Không gán state open-play |
| 67:05–67:11 | (Liverpool FINAL-THIRD PRESENCE, City GOAL-SIDE SHAPE) | Đá phạt đã đá, bóng vào vòng cấm City (f0432); peak 4030 rơi vào lát này nhưng KHÔNG có frame sút nào — giữ phán quyết "peak 4030 không phải cú sút đã chứng minh" |
| 67:12–68:15 | Bóng giữa sân, hai đội dàn đều (f0452, f0472); City cầm bóng ở đầu lát (f0452), Liverpool cầm bóng ở cuối lát (f0472, f0496) — điểm đổi quyền = BLANK; không ép một nhãn duy nhất cho cả lát | Không ghi switch chắc — chỉ ghi lãnh thổ + đổi quyền BLANK |
| 68:16–68:21 | (Liverpool FINAL-THIRD PRESENCE, City GOAL-SIDE SHAPE) | Đổi vùng (Liverpool tấn công vòng cấm City, f0496–f0498; 1 cầu thủ City nằm sân trong vòng cấm f0498) |
| 68:22–68:23 | — (cận cảnh Salah, chờ đá phạt đền) | Không gán state live |
| 68:24–68:29 | — (set-piece: phạt đền Liverpool — setup + cú đá) | Không gán state open-play; **phạt đền ĐÁ HỎNG t≈68:25–68:26** (xem §5.2) |
| 68:30–68:59 | — (replay phạt đền + cận cảnh HLV/GK) | Không gán state live |
| 69:00–69:04 | — (tình huống cố định ỨNG VIÊN ở vòng cấm Liverpool + cận cảnh trọng tài; loại đá chưa phân xử) | Không gán state open-play chắc |
| 69:05–69:56 | (City PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Không switch — bóng giữa sân (f0551, f0571; sheet 19–20) |
| 69:57–71:10 | — (dừng trận: Bernardo #20 tranh luận với Salah #11; thay người Liverpool #22 EKITIKE vào; không gán state live; thẻ = không thấy trong frame đã đọc) | Không gán state live |
| 71:11–71:27 | (City PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Không switch — bóng giữa sân (f0661) |
| 71:28–71:41 | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Đổi vùng (g4283 s_01–s_03); **BÀN City t≈71:42** (xem §5.3) |
| 71:42–71:48 | — (ăn mừng bàn City) | Không gán state live |
| 71:49–71:57 | (Liverpool BUILD-UP, City MID-BLOCK CONTAINMENT) | Restart sau bàn (Liverpool giao bóng lại) → BUILD-UP trước rồi mới switch; bóng giữa sân (g4283 s_05–s_06) |
| 71:58–72:03 | — (phạt góc Liverpool #8 — set-piece) | Không gán state open-play |
| 72:04–72:19 | (City PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Bóng về giữa sân sau phạt góc (f0715); possession sau góc = BLANK (không có frame nào cho thấy ai phá bóng ra) |

## 5. Các bàn thắng + phạt đền trong đoạn

### 5.1 Bàn City t≈61:51–61:52 — ỨNG VIÊN MÂU THUẪN với ground truth "4 bàn City" (xem §8 M-1)

- **Bàn thắng quan sát được trong đoạn 3600–4320, KHÔNG phải bàn 4 (t≈3586).** Chuỗi 5fps (x5_g3653, t=3638–3668): City tấn công cầu môn Liverpool; t=3648.0–3649.0 carrier #33 bị #2 bám sau lưng (EP-01, T2); t≈3649.4 #33 thoát ra, căng bóng về phía cầu môn, GK vàng lao ra (x5_058); t=3650.0 Haaland #9 trong vòng cấm, GK vàng đổ người (x5_061); bóng không phân giải được trong x5_061–069; t=3652.0 bóng ở gần cột dọc/lưới (x5_071); t≈3653.2 CĐV ăn mừng (x5 s_04); t≈3654–3662 Haaland #9 ăn mừng (giơ tay, chỉ tay — x5 s_05–s_06); graphic FA Cup t≈3662–3663; live rộng trở lại ở đội hình giao bóng lại từ ~3663 (x5 s_06 rows 3–5).
- Scorer: **Haaland #9 — HIGH-by-celebration** (ăn mừng rõ ở x5 s_05–s_06; số 9 đọc được trên lưng áo ở x5_061 và trong chuỗi ăn mừng). **CHƯA frame-proven** (frame tiếp xúc sút không tách được rõ ở 5fps; chỉ thấy bóng gần lưới ở t=3652.0). Áp đúng chuẩn "HIGH-by-celebration (KHÔNG frame-proven)" mà brief dùng cho 4 bàn City.
- Vì sao đây KHÔNG phải replay của bàn 4: (a) live rộng 3624–3647 cho thấy open play đang diễn ra sau khi trận đấu trở lại (không có điểm dừng nào để chèn replay dài); (b) sau ăn mừng, live rộng trở lại ở đội hình giao bóng lại (~3663) — nếu 3651 chỉ là replay thì bóng phải tiếp tục pha tấn công ở 3638–3647, không phải giao bóng lại; (c) pha bóng dẫn tới bàn (duel #33 vs #2 ở biên) là pha mới, không khớp với chuỗi bàn 4 đã xem ở đầu đoạn (ăn mừng/replay 3600–3623).
- Rest defence Liverpool tại thời điểm sút: **BLANK** (xem §3). Lát cắt rộng cuối trước bàn: f0044/f0046 (t=60:43–60:45) RD-(a) ~3 + GK (ước), RD-(b) ~1 (ước).
- Pressing trước bàn: chỉ có EP-01 (T2, thất bại — #2 bị vượt qua). Không có press-out, không có kẹp 2 người, không có back-pressure nào khác trước bàn. Sau bàn: Liverpool giao bóng lại → BUILD-UP (f0163+).

### 5.2 Phạt đền Liverpool t≈68:25–68:26 — ĐÁ HỎNG (không vào lưới)

- **Phạt đền cho Liverpool, người đá Salah #11 — bóng đi ngoài cột dọc, KHÔNG phải bàn thắng, KHÔNG phải cứu thua.**
- Chuỗi: pha phạm lỗi trong vòng cấm City t≈4096–4097 (1 cầu thủ City nằm sân trong vòng cấm, f0498; crop phóng to xác nhận áo xanh nhạt; cầu thủ Liverpool bị phạm + cầu thủ City phạm lỗi = CHƯA XÁC NHẬN — không gán Salah là người bị phạm chỉ vì anh đá phạt đền, không gán người nằm sân là người phạm lỗi chỉ vì anh nằm sân; khả năng handball cũng không loại trừ được, không khẳng định). Setup phạt đền f0505 (t=4104, góc sau cầu môn: bóng ở chấm, Salah #11 tiến tới, GK xanh lá trong cầu môn, cầu thủ hai đội ở rìa vòng cấm). Cú đá: f0507 (t=4106) Salah đã sút xong, GK xanh lá đổ người về bên trái (hướng bóng đi); x5_g4110_079 (t=4110.6, góc replay): bóng ở NGOÀI cột dọc (bên phải khung thành theo góc máy), GK vẫn đang đổ người — bóng không trúng khung thành. Không có ăn mừng Liverpool nào sau đó (chỉ có replay nhiều góc 4110–4124, cận cảnh HLV Slot + GK xanh lá đi bộ 4125–4139).
- GK City trong khung thành lúc đá phạt đền: áo xanh lá, số áo không đọc được ở f0505/f0507; theo x5_g4283_074 (đọc được TRAFFORD #1 ở cùng thủ môn này) thì GK City là Trafford #1 — xem §8 M-4 về mâu thuẫn tên với seg-02.
- Rest defence: không áp dụng (set-piece — đội hình xếp sẵn, xem §3). Pressing trước phạt đền: không có episode pressing nào trong lát 68:16–68:21 (chỉ có pha phạm lỗi; pha tắc bóng dẫn tới lỗi không phân giải được ở frame live — replay của pha này không có trong đoạn này, chỉ có live rộng f0496–f0498 cho thấy hậu quả).
- Sau phạt đền hỏng: trận đấu tiếp tục (live rộng từ ~69:05 sau khối replay/cận cảnh; không có bàn nào theo sau ngay).

### 5.3 Bàn City t≈71:41–71:42 — ỨNG VIÊN MÂU THUẪN với ground truth "4 bàn City" (xem §8 M-2)

- **Bàn thắng quan sát được trong đoạn 3600–4320.** Chuỗi 5fps (x5_g4283, t=4268–4298): City tấn công cầu môn Liverpool; t=4278–4282.0 cầu thủ City trong vòng cấm Liverpool, GK vàng trong cầu môn (x5_066–071, bóng không phân giải chắc); t=4282.6 cận cảnh GK xanh lá TRAFFORD #1 ôm các đồng đội City ở sát biển quảng cáo sau cầu môn Liverpool (x5_074); t=4283.0–4287.8 cả nhóm City ôm nhau ăn mừng (#45, #14, #16, #27, #21 đọc được số — x5 s_04); live rộng trở lại từ ~4289 (x5 s_05 rows 2–5).
- Scorer: **BLANK** (không có frame tiếp xúc sút; không có cầu thủ nào ăn mừng riêng lẻ rõ ràng để gán HIGH-by-celebration — chỉ thấy cả nhóm ôm nhau; #45 ở giữa vòng ôm nhưng không đủ căn cứ để gán là người ghi bàn).
- Vì sao đây là bàn thắng thật, không phải ăn mừng cho một tình huống khác: chuỗi live liên tục (tấn công → cận cảnh ăn mừng ngay tại cầu môn Liverpool → live rộng trở lại), GK City chạy lên tận cầu môn đối phương để ăn mừng cùng đồng đội (chỉ xảy ra khi đội mình ghi bàn ở cuối sân đó), và sau đó Liverpool giao bóng lại (71:49–71:57).
- Rest defence Liverpool tại thời điểm sút: **BLANK** (xem §3). Lát cắt rộng cuối trước bàn: x5_g4283_066 (t=71:21.0) RD-(a) ~4 + GK (ước), RD-(b) ~2 (ước).
- Pressing trước bàn: không có episode pressing nào phân giải được trong lát 71:28–71:41 ở frame rộng (chỉ có goal-side shape + cụm cầu thủ trong vòng cấm). Sau bàn: Liverpool giao bóng lại → BUILD-UP.

## 6. Các tình huống đáng chú ý khác (không phải episode pressing)

1. **Đá phạt trực tiếp Liverpool t≈66:29–67:11.** Trọng tài chỉ tay t≈3969–3972 (x5_foul3960_046 + f0371–f0372: chỉ tay ngang, hướng về phía cầu môn/vị trí đá phạt); replay (3978–3983, loại khỏi live state) cho thấy cầu thủ đỏ #10 rê qua cầu thủ xanh rồi ngã ở gần vòng cấm — pha tắc bóng chỉ thấy trong replay, KHÔNG dùng để ghi episode pressing. Wall setup 3985–3989 (cầu thủ xếp hàng ở rìa vòng cấm). Chờ đá 3990–4024 (cận cảnh Salah + GK xanh lá một mình trong cầu môn). Đá xong ~4025–4028, bóng vào vòng cấm City (f0432 t=67:11, Liverpool FINAL-THIRD PRESENCE); không ghi bàn; bóng về giữa sân sau đó. Người đá phạt = CHƯA XÁC NHẬN từ frame (Salah là người chờ đá theo cận cảnh, nhưng không có frame nào cho thấy anh chạm bóng ở cú đá — không gán).
2. **Thay người City t≈64:25 (f0266–f0270).** Bảng: số đỏ "11" (ra) / số xanh "26" (vào); cầu thủ #26 (áo xanh nhạt, số 26 đọc được trên quần) đi vào sân; cầu thủ #11 ra sân vỗ tay (f0275, tên BLANK). Diễn ra ngay sau pha tắc bóng EP-06 (Haaland #9 nằm sân) — có liên quan về mặt thời gian nhưng không khẳng định #11 ra sân vì chấn thương hay vì lý do chiến thuật (không có căn cứ frame).
3. **Thay người Liverpool t≈70:25–70:35 (f0626–f0636).** #22 EKITIKE (tên + số đọc được trên lưng áo f0633) đi vào sân; cầu thủ tóc tết (đỏ) và #18 (quần số 18 đọc được) ở biên; người ra = BLANK (bảng số không đọc được trong frame đã xem).
4. **Dừng trận t≈69:57–71:10 (f0598–f0642).** Bernardo #20 (đội trưởng City, băng tay + tên/số đọc được ở f0608) tranh luận/giơ tay với Salah #11 (f0610); Mac Allister #10 (tên + số đọc được ở f0615) nói chuyện với đồng đội tóc tết; HLV Liverpool (Slot) cận cảnh (f0651); **thẻ = không thấy trong frame đã đọc** (không có frame nào cho thấy trọng tài giơ thẻ); nguyên nhân dừng = UNKNOWN (không có frame nào cho thấy pha phạm lỗi ngay trước đó).
5. **Phạt góc Liverpool t≈71:58–72:03 (f0699–f0705).** Người đá: #8 (số 8 đọc được trên quần f0703; tên theo seg-02 là Szoboszlai); bóng đặt ở cột cờ góc (f0701, f0703, f0705); cầu thủ hai đội xếp hàng trong vòng cấm (f0699). Quả đá + kết quả = CHƯA XÁC NHẬN (không có frame nào cho thấy bóng rời cột cờ hay đi vào vòng cấm; live rộng từ 72:04 cho thấy bóng về giữa sân, không ghi bàn).
6. **Tình huống cố định ỨNG VIÊN ở vòng cấm Liverpool t≈69:00–69:04 (f0541–f0545).** Cầu thủ hai đội xếp hàng trong vòng cấm Liverpool, GK vàng trong cầu môn; bóng ở gần mép trên vòng cấm (f0543, không phân giải chắc); sau đó cận cảnh trọng tài (f0545). Loại đá (phạt góc / đá phạt / phạt đền) = CHƯA PHÂN XỬ — không có frame nào cho thấy bóng ở cột cờ, chấm phạt đền hay điểm đá phạt; không nối chắc với phạt đền hỏng ở 68:25.
7. **Ném biên City t≈63:18–63:22 (f0199–f0203).** #10 (Cherki — số 10 đọc được trên quần; tên theo seg-02) ném biên ở biên phải; #7 Wirtz (Liverpool) ở gần nhưng KHÔNG áp sát người ném (đi ngang qua rồi đi xa dần, f0200–f0201) — ca âm tính cho press-on-throw-in (xem §9).
8. **Gesture:** không có gesture nào dùng làm trigger (N1). Bernardo #20 giơ tay/chỉ tay f0598–f0604, Salah #11 giơ tay f0642 — tất cả đều là tranh luận trong lúc dừng trận (t≈69:57–71:10), không đi kèm press nào sau đó. Không có gesture Liverpool nào khác phân giải rõ trong đoạn.
9. **Màn hình/bảng trong sân:** bảng điện tử nền ở f0612 hiện "026" (vật thể trong sân, KHÔNG phải dữ liệu trận đấu, không dùng làm tỉ số hay phút trận). Bảng quảng cáo "betway SCORES" / "Emirates" không phải dữ liệu trận đấu.

## 7. BLANK / không đếm được — danh sách chốt

1. Nguyên nhân trigger của mọi episode (EP-01–EP-06) = BLANK.
2. Khoảng cách presser–carrier bằng mét = BLANK toàn đoạn (kể cả EP-01: "sát sau lưng ~1 thân người" chỉ là mức định tính).
3. Tốc độ đóng (m/s) = BLANK toàn đoạn — 5fps không đo được vì cận cảnh không có mốc sân và camera lia theo bóng; không thử đo bằng ước lượng pixel.
4. RD-(a)/RD-(b) tại thời điểm sút của cả hai bàn mới = BLANK (camera cận cảnh/bó sát). Mọi RD khác trong §3 đều là số ước (bóng không phân giải chắc).
5. Từng đường chuyền trong đoạn: class file 61 = BLANK (bóng không phân giải chắc ở frame rộng; không ép class; CROSS vẫn chờ quyết).
6. Flag file 54 cho mọi sự kiện = BLANK (video không cho expectation/xG/xGoT/denominator nào).
7. Tỉ số thật tại mỗi thời điểm, phút trận, vị trí giờ nghỉ = UNKNOWN. Lý do chuyển phase nhóm tỉ số + thời gian = BLANK cho mọi switch.
8. Tên cầu thủ: chỉ ghi tên đọc được trên áo trong đoạn này (Salah #11, Wirtz #7, Ekitike #22, Mac Allister #10, Bernardo #20, Rodrigo #16, Trafford #1, Semenyo #42) hoặc đã xác định ở seg-02/P2-4 (Konaté #5, Szoboszlai #8, Cherki #10, Haaland #9) — ghi rõ nguồn ở từng chỗ dùng. Mọi role khác ghi role + "số áo không đọc được".
9. Người bị phạm + người phạm lỗi ở pha phạt đền t≈4096–4097 = CHƯA XÁC NHẬN; người đá quả đá phạt trực tiếp t≈4025–4028 = CHƯA XÁC NHẬN; người ra trong thay người Liverpool t≈4225–4235 = BLANK; loại đá ở tình huống cố định t≈4140–4143 = CHƯA PHÂN XỬ; quả đá + kết quả phạt góc Liverpool t≈4298–4303 = CHƯA XÁC NHẬN; nguyên nhân dừng trận t≈4197–4214 + thẻ (nếu có) = UNKNOWN.
10. Scorer bàn City t≈4282 = BLANK; scorer bàn City t≈3651: HIGH-by-celebration (#9 Haaland), CHƯA frame-proven.
11. 2 ca ứng viên dưới ngưỡng (không ghi thành episode): (a) #6 Liverpool tiếp cận #10 City ở f0213 (t=63:32, chỉ 1 frame, giữ khoảng ~2 thân người — không đủ ngưỡng ≥2 frame của T1); (b) pha bóng lỏng + xoạc ở EP-05 không đủ chuẩn T4 (thiếu carrier xác định được, xem §2).
12. Khoảng giữa các khối live (các khối cutaway/replay) = chưa quan sát — không nối các lát cắt thành một pha bóng hay một chuỗi nguyên nhân (đặc biệt không nối replay pha phạm lỗi 3978–3983 với frame live 3968–3969 ngoài việc ghi "replay cho thấy", và không nối pha tắc bóng EP-06 với thay người #11 → #26 thành quan hệ nhân quả).
13. Tốc độ chạy / sprint / walking share = BLANK (frame tĩnh 1fps/5fps không đo tốc độ — theo vòng 08 S2).
14. GK dive/save: không gọi dive/save thành fact ở mức 1fps/5fps cho bất cứ tình huống nào (chỉ ghi tư thế: đứng → đổ người/nằm → đứng). Riêng phạt đền t≈4105: ghi "GK đổ đúng hướng nhưng bóng ngoài khung thành" (không gọi là cứu thua).
15. Peak 4030: giữ nguyên phán quyết "KHÔNG phải cú sút đã chứng minh" — peak rơi vào lát Liverpool final-third sau đá phạt (f0432), không có frame sút nào trong đoạn.

## 8. Ứng viên mâu thuẫn (chờ quyết — KHÔNG tự lật phán quyết cũ)

### M-1 — Bàn City t≈3651–3652 (Haaland #9) — ỨNG VIÊN MÂU THUẪN với ground truth "4 bàn đều của City ở t≈2286, 2806, 3155, 3586"
- Bằng chứng: 1fps f0049–f0050 (duel #33 vs #2) + 5fps x5_g3653_051–081 (duel → căng ngang → #9 trong vòng cấm + GK vàng đổ người → bóng gần lưới t=3652.0 → CĐV ăn mừng → Haaland #9 ăn mừng) + live rộng trở lại ở đội hình giao bóng lại từ ~3663 (x5 s_06 rows 3–5).
- Vì sao chỉ là ứng viên, không tự ghi thành bàn đã xác nhận: (a) frame tiếp xúc sút không tách được rõ (bóng biến mất trong x5_061–069, chỉ thấy lại gần lưới ở x5_071); (b) ground truth 4 bàn đã chốt từ trước, chỉ ba mới sửa được; (c) scorer chỉ ở mức HIGH-by-celebration, CHƯA frame-proven (đúng chuẩn brief dùng cho 4 bàn kia).
- **Đề nghị ba quyết: (i) công nhận đây là bàn thứ 5 của City (t≈3651, scorer Haaland #9 HIGH-by-celebration), hay (ii) giữ ground truth 4 bàn và xếp chuỗi 3648–3663 thành replay kéo dài của bàn 4, hay (iii) cần thêm clip liên tục để phân xử.**
- Lưu ý cho người quyết: nếu chọn (ii) thì phải giải thích được vì sao live rộng trở lại ở đội hình giao bóng lại sau ăn mừng (~3663) thay vì tiếp tục pha tấn công ở 3638–3647 (xem §5.1 điểm (b)).

### M-2 — Bàn City t≈4282 (scorer BLANK) — ỨNG VIÊN MÂU THUẪN với ground truth "4 bàn City"
- Bằng chứng: 5fps x5_g4283_066–074 (tấn công vào vòng cấm Liverpool → cận cảnh GK Trafford #1 ôm đồng đội ăn mừng ở sát biển quảng cáo sau cầu môn Liverpool t=4282.6) + x5 s_04 (cả nhóm City ôm nhau ăn mừng 4283.0–4287.8) + live rộng trở lại từ ~4289 + Liverpool giao bóng lại 71:49–71:57.
- Vì sao chỉ là ứng viên: (a) không có frame nào cho thấy bóng trong lưới hay tiếp xúc sút (bóng không phân giải chắc trong x5_066–071); (b) scorer = BLANK (không có cầu thủ nào ăn mừng riêng lẻ); (c) ground truth 4 bàn đã chốt, chỉ ba mới sửa được.
- **Đề nghị ba quyết: (i) công nhận đây là bàn City (t≈4282, scorer BLANK — cần thêm nguồn để xác định người ghi bàn), hay (ii) giữ ground truth 4 bàn và xếp chuỗi 4268–4292 thành một tình huống khác (cần nêu rõ tình huống đó là gì), hay (iii) cần thêm clip liên tục để phân xử.**

### M-3 — T5: 2 đỏ cùng kẹp 1 carrier (EP-04, t≈63:00–63:01) — ỨNG VIÊN MÂU THUẪN (mức yếu) với P2-4 §2.2 ("T5 = 0 case trong toàn bộ pass 1 + P2-4")
- Bằng chứng: 1fps f0181–f0182 (cận live: #8 sau lưng + #7 Wirtz trước mặt, cùng trong ~1–1,5 thân người của 1 cầu thủ City trong 2 frame liên tiếp).
- Vì sao chỉ là ứng viên ở mức YẾU, không tự ghi thành ca T5 đã xác nhận: (a) carrier/bóng không xác định chắc — bóng đang tranh chấp giữa cầu thủ City và #7 ở f0181, rồi ra biên ở f0182 (không rõ ai cầm bóng); (b) ngưỡng 5m của file 34 KHÔNG đo được ở 360p (chỉ có mức định tính "sát người"); (c) tính "coordinated" (phối hợp có chủ đích) là intent = BLANK; (d) P2-4 đã chốt T5 = 0 case, chỉ ba mới lật được.
- Bối cảnh thêm: seg-02 đã có 1 ứng viên T5 (EP-07, t≈19:19, carrier #11 xác định được) — EP-04 ở đây là ứng viên T5 thứ hai trong cycle, nhưng yếu hơn EP-07 của seg-02 vì thiếu carrier xác định được.
- **Đề nghị ba quyết: (i) công nhận EP-04 là ca T5 (dù carrier chưa xác định chắc), hay (ii) hạ EP-04 thành "chưa xếp" (duel tranh chấp 2v1, không đủ chuẩn T5), hay (iii) cần thêm clip liên tục để phân xử. Đồng thời quyết chung cho cả EP-07 của seg-02.**

### M-4 — GK xanh lá ở cầu môn City: TRAFFORD #1 (đọc được trong đoạn này) vs seg-02 ghi "Mamardashvili #25"
- Bằng chứng đoạn này: x5_g4283_074 (t=4282.6, full-res): lưng áo GK xanh lá đọc được "TRAFFORD" + số 1, rõ ràng. GK xanh lá trong khung thành City ở f0505/f0507 (phạt đền) là cùng người theo chuỗi trận đấu (không có thay thủ môn nào trong đoạn).
- Bằng chứng seg-02: §4 ghi "cận cảnh GK Mamardashvili #25" (t≈14:01–14:09) cho GK xanh lá.
- Vì sao chỉ là câu hỏi, không phải mâu thuẫn trực tiếp đã xác nhận: hai bên đọc ở hai thời điểm khác nhau; có thể một bên đọc nhầm tên/số, hoặc tên được đọc ở một frame khác (ghế dự bị/cận cảnh khác) mà bên kia không thấy. Không tự lật seg-02.
- **Đề nghị ba/reviewer kiểm tra lại frame cận cảnh GK ở seg-02 (t≈14:01–14:09) và frame x5_g4283_074 ở đây, rồi chốt GK City là Trafford #1 hay Mamardashvili #25.**

### Không có mâu thuẫn nào khác
- Không có bằng chứng ngược cho 3 phán quyết pass 3/4 (carrier W4 #22; W5 chạy song song rồi tách; gesture t≈5110 là của City) — các mốc đó nằm ngoài đoạn 3600–4320.
- Không có bằng chứng ngược cho "peak 1380/2180/4030 không phải cú sút đã chứng minh" — peak 4030 rơi vào lát Liverpool final-third sau đá phạt (f0432), không có frame sút nào; giữ nguyên phán quyết.
- Không có ca T4 đủ chuẩn và không có ca T6 nào — hai mục này KHỚP với P2-4 (không mâu thuẫn).
- **Giữ nguyên phán quyết đã giao:** possession ở t=3720 là BLANK; switch nằm trong cut 3695–3711.8 nên lý do chuyển phase cũng BLANK — không có bằng chứng ngược trong đoạn (cut 3695–3711 là khán đài, live trở lại từ ~3712).

## 9. Cửa sổ âm tính — bằng chứng cho T6 (press-out = 0) trong đoạn

| Cửa sổ | Video t | Đội không press-out | Bối cảnh |
|---|---|---|---|
| S1 | 62:00–62:17 | Liverpool (đỏ) | City triển khai giữa sân; cụm đỏ goal-side, dịch theo bóng thành khối; chỉ có approach thăm dò ở lát sau (EP-02 ở 62:27) |
| S2 | 63:37–64:10 | Cả hai đội | Dàn đều giữa sân sau pha xoạc EP-05; không cụm nén goal-side nào, không ai rời khối |
| S3 | 65:12–65:59 | Cả hai đội | Dàn đều quanh vòng tròn giữa sân sau thay người (f0313, f0323, f0343), không pressing có tổ chức |
| S4 | 67:12–68:15 | Cả hai đội | Dàn đều giữa sân sau đá phạt (f0452, f0472); chỉ có shape giữ, không ai lao lên |
| S5 | 69:05–69:56 | Cả hai đội | Giữa sân sau phạt đền hỏng (f0551, f0571); không swarm |
| S6 | 71:11–71:27 | Cả hai đội | Giữa sân sau dừng trận + thay người Liverpool (f0661); không press-out |
| S7 | 72:04–72:19 | Cả hai đội | Giữa sân sau phạt góc Liverpool (f0715); không ai rời khối đuổi bóng |

Tổng: press-jump count = 0 trong ~476 frame live của đoạn. Đây là "0 trong đoạn đã xem", không phải "0 trong cả trận".

## 10. Câu hỏi mới nảy sinh (chuyển ba, KHÔNG tự quyết)

1. **M-1 (bàn City t≈3651):** công nhận là bàn thứ 5 của City (scorer Haaland #9 HIGH-by-celebration), hay giữ ground truth 4 bàn, hay cần clip liên tục để phân xử? (xem §8 M-1.)
2. **M-2 (bàn City t≈4282):** công nhận là bàn City (scorer BLANK), hay giữ ground truth 4 bàn, hay cần clip liên tục để phân xử? Nếu công nhận cả M-1 + M-2 thì tỉ số trong video đã biết ít nhất là City 6 bàn (4 bàn cũ + 2 bàn mới) + 1 bàn Liverpool ở đoạn 02 — có cập nhật ground truth tổng không? (xem §8 M-2.)
3. **M-3 (T5):** công nhận EP-04 là ca T5, hay hạ thành "chưa xếp", hay cần clip liên tục? Và quyết chung cho cả EP-07 của seg-02? (xem §8 M-3.)
4. **M-4 (GK City):** Trafford #1 hay Mamardashvili #25? (xem §8 M-4.)
5. **EP-03 (T1) và EP-01 (T2):** cả hai đều quan sát trên frame cận (không phải frame rộng như định nghĩa gốc P2-4 cho T1, và ngược lại EP-06 của seg-02 quan sát T2 trên frame rộng) — có giữ mã T cho episode quan sát trên loại frame khác với định nghĩa gốc không, hay hạ thành ứng viên?
6. **Ngưỡng 5m của file 34:** EP-04 cho thấy 2 người cùng kẹp ở mức định tính "sát người" nhưng không đo được mét — có giữ ngưỡng 5m như định nghĩa lý thuyết (chờ nguồn đo tốt hơn) hay đổi sang ngưỡng định tính (số frame + số người + hướng) như P2-4 đề xuất? (Kế thừa P2-4 Q3.)
7. **Phạt đền hỏng t≈4105:** có mở clip liên tục để phân xử pha phạm lỗi ở t≈4096–4097 (ai phạm lỗi, ai bị phạm, có phải handball không) không, hay giữ nguyên CHƯA XÁC NHẬN?
8. **Tình huống cố định t≈4140–4143:** có phân xử loại đá (phạt góc / đá phạt / khác) từ nguồn khác không, hay giữ CHƯA PHÂN XỬ?
9. **Thay người Liverpool t≈4225–4235:** người ra là ai (bảng số không đọc được trong frame đã xem) — có chấp nhận suy từ cầu thủ tóc tết ở biên không, hay giữ BLANK?

## 11. Đếm file và phạm vi ghi

- File duy nhất của worker đoạn 06: file này (`segments/seg-06.md`). Không viết file nào khác ngoài seg-06.md + frame (1fps đã có sẵn 720 file + 5fps trích thêm 600 file trong `segments/frames-06/`).
- Frame 1fps: f0001–f0720 (720 file, giây video 3600–4319). Frame 5fps: `x5_g3653_*` (150), `x5_g4110_*` (150), `x5_g4283_*` (150), `x5_foul3960_*` (150).
- Phân loại frame 1fps theo khối (đếm từ 24 contact sheet + zoom full-res; ranh giới ±1 frame ở vài chỗ): live ~476 frame (rộng + cận live, kể cả setup phạt đền 4104–4109 và wall setup 3985–3989), cutaway/replay/graphic ~244 frame. Các khối: 3600–3623 ăn mừng/replay bàn 4 (24); 3624–3694 live (71); 3695–3711 khán đài (17); 3712–3863 live (152); 3864–3911 thay người + cận cảnh (48); 3912–3929 live (18); 3930–3934 khán đài (5); 3935–3969 live (35); 3970–3984 dừng trận/replay/cận cảnh (15); 3985–3989 wall setup live (5); 3990–4024 cận cảnh Salah/GK (35); 4025–4101 live (77); 4102–4103 cận cảnh Salah (2); 4104–4109 setup + đá phạt đền live (6); 4110–4139 replay + cận cảnh (30); 4140–4143 cụm vòng cấm live (4); 4144 cận cảnh trọng tài (1); 4145–4196 live (52); 4197–4250 dừng trận/thay người/cận cảnh (54); 4251–4281 live (31); 4282–4288 ăn mừng bàn City (7); 4289–4297 live (9); 4298–4303 cận cảnh phạt góc (6); 4304–4319 live (16). Tổng: 476 + 244 = 720. ✓
- Không sửa file nào khác (không sửa WORKER-BRIEF.md, không sửa dossier, không sửa file P2-3/P2-4, không sửa seg-02).
