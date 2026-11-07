# Checkpoint CHỐT Chiến thuật — cycle 8h, 2026-11-01 07:15 (+07)

- Lệnh: cycle cải thiện 8h 2026-10-31 23:15 → 2026-11-01 07:15, job chốt `soccer-8h-tactical-final`.
- Trụ: KIẾN THỨC BÓNG ĐÁ + phân rã video → học tăng cường. Không sửa engine, không làm UI.
- Đây là checkpoint chốt, ghi mới, KHÔNG ghi đè các checkpoint giờ 0–7. Sau 07:15 không làm thêm việc cải thiện mới.

## Tổng hợp 8 giờ: đã làm gì

- Giờ 0 (23:15–23:30, 2026-10-31): đọc CYCLE.md; viết file 87-phase-state-law.md (luật phase state, PROVISIONAL); tạo cron giờ `soccer-8h-tactical-hourly` và cron chốt `soccer-8h-tactical-final`.
- Giờ 1 (~00:24–00:45): quét toàn trận City–Liverpool (5628 giây, 125 frame cách 45 giây, 7 contact sheet, `scan-hour1/`); loại 4 ứng viên ném biên giả (đều là bóng sống); phân rã 2 cửa sổ giao bóng sau bàn thắng (sau bàn 2 và sau bàn 4) → restart → BUILD-UP.
- Giờ 2 (~01:24–01:31): theo dấu restart sau OP-3 MU–Bournemouth (bóng ra ngoài video t≈5262–5264) bằng mẫu dày 1–2 giây và 2fps + crop biên; kết luận restart và đội restart vẫn UNDETERMINED (người ném + động tác ném không nằm trong frame, camera cận cảnh/cắt cảnh che mất).
- Giờ 3 (~02:24–03:20): quét toàn trận MU–Bournemouth (6468 giây, 144 frame, 8 sheet, `scan-hour3/`, đã xem sheet-01…04 trong giờ 3, sheet-05…08 xem nốt giờ 4); cửa sổ thủ môn cầm bóng ở chân trong vòng cấm trận 30:17 nhưng loại restart UNDETERMINED (không có dấu hiệu bóng chết, chuỗi trước đó là bóng sống) → "thủ môn cầm bóng" ≠ "phát bóng". Phát hiện lệch nhãn sheet giờ 3 ~+23 giây.
- Giờ 4 (~03:24–03:50): xem nốt sheet-05…08 giờ 3; kiểm chứng dày ứng viên set-piece sheet-03 → GIẢI QUYẾT ở mức xác định loại restart: phạt góc Bournemouth trận 25:52–25:55, tỉ số 0-0. Ghi phân biệt phạm vi: phạt góc ở 1/3 cuối KHÔNG đi qua BUILD-UP — phản ví dụ trực tiếp nếu ai khái quát luật 2 thành "mọi restart → BUILD-UP".
- Giờ 5 (~04:24–04:55): cửa sổ "giao bóng" MU–Bournemouth trận 74:24–74:38 từ tile sheet-07; switch BUILD-UP → PROGRESSION khoanh trong (74:29, 74:30] nhờ mẫu 1 giây liên tục. (Nhãn "giao bóng" này sau đó bị giờ 7 bác — xem dưới.)
- Giờ 6 (~05:24–05:31): cửa sổ giao bóng sau bàn 2 MU–Bournemouth (dossier §G2-B) bằng mẫu 1 giây seek 2860–3009; switch BUILD-UP → PROGRESSION khoanh trong (43:53, 43:56] theo đồng hồ trận. Phát sinh điểm audit: khoảng ~4 phút giữa bàn 3 (dossier: trận 70:24) và "giao bóng" giờ 5 (74:24) chưa giải thích.
- Giờ 7 (~06:24–06:50): kiểm chứng điểm audit giờ 6 bằng quét bảng tỉ số mỗi 30 giây video seek 4775–5015 (`scan-hour7/`): tỉ số 0-2 ở trận 70:23, đã 0-3 ở 70:53 và không đổi tới 74:23 → KHÔNG có bàn thắng nào ngay trước 74:24; frame 74:23–74:24 không phải đội hình giao bóng (không cầu thủ ở chấm, không bóng ở chấm, hai đội ở cả hai phía vạch giữa). Nhãn "giao bóng" của giờ 5 bị BÁC; sự kiện trước cửa sổ giờ 5 = BLANK.

## File đã đổi (trụ Chiến thuật, trong 8h này)

- `SoccerAnalystAI/modern-football/87-phase-state-law.md` — file duy nhất mang nội dung luật mới, tạo giờ 0, KHÔNG sửa trong giờ 1–7 (các giờ sau chỉ đối chiếu, không sửa file 87). Trạng thái: PROVISIONAL.
- `SoccerAnalystAI/cycles/cycle-8h-improvement-2026-10-31/runs/tactical-hour0-2026-10-31.md` … `tactical-hour7-2026-11-01.md` — 8 checkpoint giờ, ghi mới từng giờ.
- `SoccerAnalystAI/cycles/cycle-8h-improvement-2026-10-31/scan-hour1/` (47 file) … `scan-hour7/` (9 file) — tổng 1105 file frame/sheet bằng chứng (47+118+488+123+162+158+9).
- Không sửa engine, không sửa file 55, không sửa UI, không sửa dossier trận thật.

## Pattern / state: established hay PROVISIONAL

- PROVISIONAL, chưa established — toàn bộ, không có ngoại lệ:
  - Luật 1 file 87 (hai đội không bao giờ cùng một phase state): thêm nhiều cặp quan sát mới trong 8h (giao bóng City–Liverpool, OP-3 MU–Bournemouth, thủ môn cầm bóng, phạt góc, 2 cửa sổ BUILD-UP → PROGRESSION), không cặp nào trùng state — nhưng chỉ từ 2 nguồn độc lập (City–Liverpool + MU–Bournemouth), dưới N=3 theo file 56, chưa LAP-10X, chưa QC độc lập.
  - Luật 2 file 87 (ném biên / phát bóng → BUILD-UP trước): vẫn PROVISIONAL, chưa có bằng chứng trực tiếp nào (xem "việc còn mở").
  - Nguyên tắc chung restart → BUILD-UP trước: 3 trường hợp giao bóng sau bàn thắng (giờ 1 ×2 + giờ 6 ×1). Số đếm ĐÃ SỬA theo giờ 7: trường hợp giờ 5 bị rút khỏi nhóm restart (nhãn giao bóng bị bác); các checkpoint giờ 5–6 dùng số cũ (4 trường hợp) là số cũ, không dùng nữa.
  - Ứng viên trigger switch "bóng vào nửa sân đối phương": 3 trường hợp quan sát BUILD-UP → PROGRESSION trong bóng sống (giờ 1 khoảng rộng do cutaway; giờ 5 (74:29, 74:30]; giờ 6 (43:53, 43:56]) — nhưng 0 trường hợp switch NGAY SAU RESTART có mẫu liên tục. Vẫn chỉ là ỨNG VIÊN, chưa phải luật.
  - Cặp state mới ghi từ trận thật: SET-PIECE ATTACK / SET-PIECE DEFENCE (phạt góc BOU trận 25:52) — state đã có tên trong khung chung, không phải UNNAMED.
  - State UNNAMED: trong tất cả các pha đã xem 8h qua, KHÔNG gặp state chưa có tên — ghi rõ đây chỉ là "chưa gặp", không phải "không tồn tại".
- Verdict file 56 trong 8h: CÓ (nhiều cặp luật 1, nguyên tắc restart → BUILD-UP ở giao bóng, chuyển pha trong bóng sống); THIẾU (ném biên, phát bóng, trigger luật, sự kiện trước cửa sổ giờ 5); SAI (1: nhãn "giao bóng" giờ 5 bị bác ở giờ 7); GIẢI_QUYẾT (1 ở mức xác định loại restart: ứng viên set-piece giờ 3 = phạt góc BOU 25:52; 1 ở mức audit: điểm audit giờ 6 đã giải quyết xong ở giờ 7).

## Việc còn mở (chuyển sang sau 07:15, không làm thêm trong lần chốt này)

1. Ném biên → BUILD-UP từ trận thật: vẫn chưa quan sát được pha nào đủ tiêu chí (tay cầm bóng + động tác ném trong frame rộng liên tục). Ưu tiên số 1 suốt 8h, vẫn mở.
2. Thủ môn phát bóng → BUILD-UP từ trận thật: vẫn chưa quan sát được pha phát bóng xác định (chỉ có thủ môn cầm bóng từ bóng sống, loại restart UNDETERMINED).
3. Trigger switch sau restart ở mức luật: BLANK — cần một trường hợp switch NGAY SAU RESTART có mẫu 1 giây liên tục (hiện chưa có trường hợp nào đủ tiêu chí).
4. Câu hỏi vùng sân cho luật 2 (giờ 2: restart ở 1/3 cuối có còn là BUILD-UP không) + phân biệt phạm vi restart (giờ 4: phạt góc không qua BUILD-UP) — chờ một pha ném biên xác định đủ vị trí + người ném mới bàn.
5. Sự kiện đứng trước cửa sổ giờ 5 (trận 74:21–74:23): BLANK.
6. LAP-10X + audit theo vòng + QC độc lập cho file 87 trước khi dùng để khóa bất kỳ thứ gì.
7. Nguồn độc lập thứ ba cho luật 1 (cần trận thứ ba ngoài City–Liverpool và MU–Bournemouth) để đạt N=3 theo file 56.

## Trạng thái chốt

- ☐ Not done. Deliverable duy nhất của trụ (file 87) chưa đủ LAP-10X + audit theo vòng + QC độc lập, chưa đủ N=3 — KHÔNG ghi green_bug_free, KHÔNG ghi established.
- Không làm thêm việc cải thiện mới sau 07:15 theo CYCLE.md.

## Lưu ý về cron giờ (cần ba / chat chủ xử lý)

- Kiểm tra lúc 07:11 ngày 2026-11-01: cron `soccer-8h-tactical-hourly` vẫn enabled, lần chạy cuối 06:31:54 thành công, lần chạy kế tiếp đã lên lịch 07:24:34 — tức sẽ còn chạy thêm sau 07:15 nếu không tắt.
- Lần chốt này KHÔNG tắt cron đó (cron giờ là schedule khác với job chốt này; worker chốt không được tự sửa schedule khác). Cần ba hoặc chat chủ tắt `soccer-8h-tactical-hourly` (đặt enabled false) để đợt 8h thực sự dừng.
