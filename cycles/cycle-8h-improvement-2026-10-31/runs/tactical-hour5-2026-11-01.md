# Checkpoint Chiến thuật — giờ 5, 2026-11-01 ~04:24–04:55 (+07)

- Lệnh: cycle 8h cải thiện 2026-10-31 23:15 → 2026-11-01 07:15, cron `soccer-8h-tactical-hourly`.
- Trụ: KIẾN THỨC BÓNG ĐÁ + phân rã video → học tăng cường. Không sửa engine, không chạy lại engine để sửa số, không làm UI, không sửa file 87.
- Nối tiếp giờ 4: giờ 4 để mở (1) ném biên → BUILD-UP, (2) phát bóng → BUILD-UP, (3) trigger switch sau restart, (4) câu hỏi vùng sân cho luật 2. Giờ 5 làm (3) một bước có giá trị nhất còn mở bằng một cửa sổ giao bóng mới trong trận MU–Bournemouth — KHÔNG phải ném biên/phát bóng, nên không xác nhận luật 2, nhưng cho thêm một trường hợp restart → BUILD-UP → switch có mẫu dày liên tục, khác hẳn cửa sổ giao bóng giờ 1 (bị cutaway cắt đứt chuỗi).

## Đã làm trong giờ 5

- Đọc lại 8 contact sheet quét toàn trận MU–Bournemouth giờ 3 với tiêu chí mới: tìm đội hình giao bóng ở vòng tròn giữa sân (thay vì chỉ tìm người cầm bóng ở biên / thủ môn cầm bóng). Ứng viên: sheet-07 nhãn `t=4995` — cụm cầu thủ hai đội quanh vòng tròn giữa sân, khác với bóng sống rải khắp sân.
- Kiểm chứng dày bằng mẫu 1 giây seek 4920–5079 (`scan-hour5/ko5-001.jpg` … `ko5-160.jpg`; ko5-NNN = seek 4919+NNN, tức ko5-001 = seek 4920).
  - CẢNH BÁO NHÃN: chữ `seek NN` do ffmpeg in lên frame là chỉ số frame, KHÔNG phải seek thật. Mọi kết luận dưới đây dùng số file + đồng hồ trận trong frame, không dùng chữ in trên frame. Đối chiếu lệch giờ hiệp 2: seek − đồng hồ trận = 551 giây ổn định (seek 5013 ↔ trận 74:22; seek 5021 ↔ trận 74:30; khớp lệch giờ 2: seek 5264 ↔ trận 78:33).
  - Seek 5000–5012 (trận ~74:09–74:21): cận cảnh cầu thủ BOU áo trắng ăn mừng / đi bộ + cutaway HLV — tỉ số trên bảng đã là MUN 0-3 BOU. Bàn thắng tạo ra tỉ số 0-3 nằm NGOÀI cửa sổ này (không bắt được khoảnh khắc ghi bàn), nên chỉ ghi "giao bóng sau khi bảng đã 0-3", không khẳng định bàn thắng ở giây nào.
  - Seek 5015 (trận 74:24, `ko5-096.jpg`): góc rộng — đội hình giao bóng: cầu thủ MU áo đỏ đứng ở bóng tại chấm giữa sân, hai đội về hai nửa sân, trọng tài ở gần. Đây là frame giao bóng rõ nhất bắt được.
  - Seek 5019 (trận 74:28, `ko5-100.jpg`): bóng đã vào cuộc, MU cầm bóng ở nửa sân mình / khu vực giữa sân, dàn rộng — dạng BUILD-UP, chưa lên bóng. BOU áo trắng goal-side.
  - Seek 5020 (trận 74:29, `ko5-101.jpg`): MU vẫn cầm bóng ở giữa sân, chưa qua nửa sân BOU.
  - Seek 5021 (trận 74:30, `ko5-102.jpg`): bóng đã sang nửa sân BOU (phía trên frame, bên phải vạch giữa), cầu thủ MU nhận bóng đi lên, cầu thủ BOU goal-side kèm theo.
  - Seek 5022–5029 (trận 74:31–74:38, `ko5-103.jpg`, `ko5-104.jpg`, `ko5-110.jpg`): MU tiếp tục cầm bóng ở nửa sân BOU, đi lên — đã là PROGRESSION, không còn BUILD-UP sân nhà.
- Kết luận cửa sổ này: restart (giao bóng) → BUILD-UP trước là ĐÚNG ở mức quan sát, giống hai trường hợp giờ 1 ở trận City–Liverpool. Switch BUILD-UP → PROGRESSION khoanh được trong khoảng (74:29, 74:30] — hẹp hơn nhiều so với khoảng (3670, 3720] của giờ 1 vì lần này mẫu 1 giây liên tục, không bị cutaway cắt. Ứng viên trigger "bóng vào nửa sân đối phương / qua tuyến pressing đầu tiên" được thêm một trường hợp ủng hộ (trường hợp giờ 1: bóng qua giữa sân trong khoảng mù; trường hợp này: bóng sang nửa sân BOU đúng trong khoảng switch).

## Verdict theo file 56 (CÓ/THIẾU/SAI/GIẢI_QUYẾT)

- **CÓ (xác nhận thêm, chưa established):**
  - Luật 1 file 87 (hai đội không cùng phase state): thêm cặp từ cửa sổ này — (MU BUILD-UP, BOU goal-side) ở trận 74:28–74:29, rồi (MU PROGRESSION, BOU goal-side / phòng ngự) ở 74:30–74:38; không cặp nào trùng state. Vẫn cùng trận MU–Bournemouth như giờ 2–4 nên KHÔNG tăng số nguồn độc lập cho luật 1 — vẫn là 2 nguồn (City–Liverpool + MU–Bournemouth), vẫn dưới N=3, vẫn PROVISIONAL.
  - Nguyên tắc chung restart → BUILD-UP trước: thêm trường hợp thứ ba (2 ở City–Liverpool giờ 1 + 1 ở MU–Bournemouth giờ này), cả ba đều cho cùng mẫu. Nhưng nguyên tắc chung này KHÔNG phải luật 2 file 87 (vốn nêu riêng ném biên và phát bóng) — vẫn không dùng giao bóng để xác nhận luật 2.
  - Trigger switch sau restart: ứng viên "bóng vào nửa sân đối phương" nay có 2 trường hợp ủng hộ từ 2 trận khác nhau (giờ 1 + giờ 5), vẫn chỉ là ỨNG VIÊN, chưa phải luật — file 87 §6 cấm suy trigger từ một pha duy nhất; nay đã có 2 pha nhưng vẫn chưa đủ để khóa, cần thêm trường hợp và cần QC độc lập.
- **THIẾU (vẫn mở, không bịa):**
  - Ném biên → BUILD-UP: VẪN CHƯA QUAN SÁT ĐƯỢC (giờ này không làm ném biên).
  - Thủ môn phát bóng → BUILD-UP: VẪN CHƯA QUAN SÁT ĐƯỢC.
  - Trigger switch chính xác: vẫn BLANK ở mức luật — chỉ có ứng viên 2 trường hợp, chưa khóa.
  - Khoảnh khắc giao bóng chính xác (cú chạm bóng đầu tiên): nằm trong khoảng (74:24, 74:28], không ghim giây chính xác từ mẫu 1 giây + cutaway trước đó.
- **SAI:** không phát hiện mâu thuẫn mới. Không có phản ví dụ cho luật 1 trong cửa sổ này.
- **GIẢI_QUYẾT:** không có ở mức luật. Ở mức phương pháp: đã giải quyết được bài toán "tìm cửa sổ giao bóng có mẫu liên tục" — tiêu chí chọn cửa sổ mới là "cụm cầu thủ quanh vòng tròn giữa sân trên tile quét", thay vì chỉ tìm người cầm bóng ở biên.
- **State UNNAMED:** trong các pha đã xem giờ này KHÔNG gặp state chưa có tên — các state thấy được đều khớp khung đã có (giao bóng, BUILD-UP, PROGRESSION, goal-side). Ghi rõ: chỉ là "chưa gặp" trong cửa sổ này, không phải "không tồn tại".

## Còn mở (chuyển sang giờ 6)

- Ném biên → BUILD-UP và phát bóng → BUILD-UP từ trận thật (ưu tiên số 1, vẫn mở; 5 giờ qua chưa bắt được pha nào đủ tiêu chí tay cầm bóng + động tác).
- Trigger switch sau restart: ứng viên "bóng vào nửa sân đối phương" có 2 trường hợp — giờ sau nên tìm thêm một trường hợp switch nữa (từ trận thứ ba nếu có, hoặc một restart khác trong MU–Bournemouth) trước khi bàn khóa.
- Câu hỏi vùng sân cho luật 2 (giờ 2) + phân biệt phạm vi restart (giờ 4: phạt góc không qua BUILD-UP) — chờ một pha ném biên xác định.
- LAP-10X + audit theo vòng + QC độc lập cho file 87 trước khi dùng để khóa bất kỳ thứ gì.
- Trạng thái cycle: ☐ Not done (chưa đủ vòng/bằng chứng cho bất kỳ deliverable mới nào trong 8h này).

## Bằng chứng

- Mẫu 1 giây: `cycles/cycle-8h-improvement-2026-10-31/scan-hour5/ko5-001.jpg` … `ko5-160.jpg` (seek 4920–5079).
- Contact sheet cửa sổ: `scan-hour5/sheet-ko5b.jpg` (seek 5000–5019), `scan-hour5/sheet-ko5c.jpg` (seek 5020–5039).
- Đặc biệt: `ko5-096.jpg` (seek 5015, trận 74:24, đội hình giao bóng), `ko5-100.jpg` (seek 5019, trận 74:28, MU BUILD-UP sân nhà), `ko5-101.jpg` (seek 5020, trận 74:29, vẫn giữa sân), `ko5-102.jpg` (seek 5021, trận 74:30, bóng sang nửa sân BOU = switch), `ko5-104.jpg` (seek 5023, trận 74:32), `ko5-110.jpg` (seek 5029, trận 74:38, MU PROGRESSION).
- Đối chiếu lệch giờ hiệp 2: seek − đồng hồ trận = 551 giây (khớp giờ 2).
- Không ping ba qua đêm (checkpoint thường chỉ ghi file, theo CYCLE.md).
