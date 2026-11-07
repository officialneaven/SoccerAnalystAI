# Checkpoint Chiến thuật — giờ 7 (giờ cuối trước chốt 07:15), 2026-11-01 ~06:24–06:50 (+07)

- Lệnh: cycle 8h cải thiện 2026-10-31 23:15 → 2026-11-01 07:15, cron `soccer-8h-tactical-hourly`.
- Trụ: KIẾN THỨC BÓNG ĐÁ + phân rã video → học tăng cường. Không sửa engine, không chạy lại engine để sửa số, không làm UI, không sửa file 87.
- Nối tiếp giờ 6: giờ 6 để mở một điểm audit — cửa sổ giờ 5 ghi "đội hình giao bóng" ở trận 74:24, nhưng dossier ghi bàn 3 (tạo tỉ số 0-3) ở trận 70:24, khoảng cách ~4 phút chưa được giải thích; giờ 6 đề xuất kiểm chứng bằng cách crop đọc bảng tỉ số mỗi 30 giây video trong khoảng 4775–5015. Giờ 7 làm đúng kiểm chứng đó, và nó BÁC nhãn "giao bóng" của giờ 5 (xem dưới).

## Đã làm trong giờ 7

- Trích 9 frame quét bảng tỉ số, mỗi 30 giây video, seek 4775 → 5015 (`scan-hour7/sb-4775.jpg`, `sb-4805.jpg`, `sb-4835.jpg`, `sb-4865.jpg`, `sb-4895.jpg`, `sb-4925.jpg`, `sb-4955.jpg`, `sb-4985.jpg`, `sb-5015.jpg`), video `videos/Manchester_United_vs_AFC_Bournemouth.mp4` (1280×720).
- Đọc bảng tỉ số (góc trên-trái) + đồng hồ trận trong từng frame đã đọc:
  - Seek 4775 (trận 70:23, `sb-4775.jpg`): MUN 0-2 BOU — bàn 3 CHƯA lên bảng ở giây này (khớp dossier: bàn 3 ở quanh 70:22–70:24, bảng cập nhật trễ vài giây; không bác dossier).
  - Seek 4805 (trận 70:53, `sb-4805.jpg`): MUN 0-3 BOU — bàn 3 đã lên bảng. Vậy bàn 3 nằm trong khoảng (70:23, 70:53] theo đồng hồ trận.
  - Seek 4835 (trận 71:23, `sb-4835.jpg`): MUN 0-3 BOU, bóng sống rộng.
  - Seek 4985 (trận 73:53, `sb-4985.jpg`): MUN 0-3 BOU, bóng sống rộng.
  - Seek 5015 (trận 74:23, `sb-5015.jpg`): MUN 0-3 BOU, bóng sống quanh giữa sân.
  - Các frame giữa (4865, 4895, 4925, 4955) đã trích nhưng không cần đọc để kết luận: tỉ số chỉ tăng một chiều, nên chuỗi mẫu 0-3 tại 70:53 → 71:23 → 73:53 → 74:23 đã đủ loại trừ mọi bàn thắng khác trong (70:53, 74:23].
- Đối chiếu lại frame giờ 5 trước 5015:
  - `ko5-093.jpg` (trận 74:21): cutaway HLV (áo khoác xám + mũ) — camera KHÔNG live.
  - `ko5-095.jpg` (trận 74:23) và `ko5-096.jpg` (trận 74:24): live rộng trở lại, cầu thủ hai đội RẢI quanh giữa sân, trọng tài gần vạch giữa — KHÔNG có 2 cầu thủ đứng ở chấm giữa sân, KHÔNG thấy bóng đặt ở chấm, hai đội ở CẢ HAI phía vạch giữa (trái có cả đỏ lẫn trắng, phải có cả đỏ lẫn trắng). Đây là bóng sống quanh giữa sân sau một cutaway, không phải đội hình giao bóng.
- Kết luận kiểm chứng: KHÔNG có bàn thắng nào ngay trước 74:24, và frame 74:23–74:24 không phải đội hình giao bóng. Nhãn "giao bóng" của cửa sổ giờ 5 bị BÁC. Sự kiện đứng trước cửa sổ giờ 5 là BLANK (có thể chỉ là cutaway giữa lúc bóng đang sống, hoặc một pha dừng không xác định được loại từ các frame này — không suy thêm).

## Verdict theo file 56 (CÓ/THIẾU/SAI/GIẢI_QUYẾT)

- **SAI (sửa nhãn, không sửa quan sát pha bóng):**
  - Nhãn "giao bóng" của cửa sổ giờ 5: SAI. Bằng chứng: bảng tỉ số 0-3 không đổi từ 70:53 tới 74:23 (loại trừ bàn thắng ngay trước 74:24); frame 74:23–74:24 không có dấu hiệu đội hình giao bóng (không cầu thủ ở chấm, không bóng ở chấm, hai đội không về hai nửa sân).
  - Hệ quả đếm lại (quan trọng, ghi rõ để giờ chốt không dùng số cũ):
    - Nguyên tắc chung "restart → BUILD-UP trước": từ 4 trường hợp (giờ 1 ×2 City–Liverpool + giờ 5 + giờ 6) XUỐNG CÒN 3 (giờ 1 ×2 + giờ 6). Trường hợp giờ 5 bị rút khỏi nhóm restart.
    - Ứng viên trigger "bóng vào nửa sân đối phương": vẫn 3 trường hợp quan sát, nhưng tư cách đổi — chỉ còn giờ 1 là cửa sổ sau bàn thắng (khoảng switch rộng do cutaway); giờ 5 và giờ 6 đều là chuyển BUILD-UP → PROGRESSION trong bóng sống (giờ 5: khoảng (74:29, 74:30]; giờ 6: khoảng (43:53, 43:56]), không phải switch ngay sau restart. Ứng viên trigger vẫn chỉ là ỨNG VIÊN, chưa phải luật; và từ giờ phải ghi rõ: trigger này mới chỉ được quan sát trong bóng sống, chưa từng được quan sát ngay sau một restart có mẫu liên tục.
- **CÓ (quan sát giờ 5 vẫn đứng, chỉ đổi tư cách):**
  - Chuyển pha MU BUILD-UP (trận 74:28–74:29, bóng ở nửa sân mình / giữa sân) → PROGRESSION (trận 74:30, bóng sang nửa sân BOU) vẫn đứng trên chính các frame giờ 5, bất kể restart trước đó là gì — đúng như giờ 6 đã ghi ranh giới. Chỉ là nó không còn là bằng chứng cho "restart → BUILD-UP".
  - Luật 1 file 87 (hai đội không cùng phase state): cặp giờ 5 (MU BUILD-UP/PROGRESSION, BOU goal-side) vẫn đứng như một cặp quan sát trong bóng sống; số nguồn độc lập vẫn 2 (City–Liverpool + MU–Bournemouth), vẫn PROVISIONAL, không tăng.
- **GIẢI_QUYẾT (mức audit, không phải mức luật):**
  - Điểm audit giờ 6 (khoảng ~4 phút giữa bàn 3 và "giao bóng" 74:24) đã được GIẢI QUYẾT: khoảng đó không phải là "giao bóng muộn sau bàn 3" mà là nhãn sai — không có giao bóng nào ở 74:24. Dossier bàn 3 (video 4773–4775, trận 70:22–70:24) KHÔNG bị bác: bảng lật 0-2 → 0-3 trong (70:23, 70:53] khớp với bàn 3 quanh đó.
- **THIẾU (vẫn mở sau 7 giờ, chuyển sang chốt 07:15):**
  - Ném biên → BUILD-UP: VẪN CHƯA QUAN SÁT ĐƯỢC (giờ này không làm ném biên; 7 giờ qua chưa bắt được pha nào đủ tiêu chí).
  - Thủ môn phát bóng → BUILD-UP: VẪN CHƯA QUAN SÁT ĐƯỢC.
  - Sự kiện đứng trước cửa sổ giờ 5 (74:21–74:23): BLANK — cutaway HLV rồi live rộng trở lại, không xác định được loại dừng bóng từ các frame này.
  - Trigger switch chính xác ở mức luật: vẫn BLANK — chỉ có ứng viên, và nay ứng viên mất đi tư cách "sau restart" ở 2/3 trường hợp.
  - State UNNAMED: trong các pha đã xem giờ này KHÔNG gặp state chưa có tên — chỉ là "chưa gặp" trong cửa sổ này, không phải "không tồn tại".

## Còn mở (chuyển sang checkpoint chốt 07:15 — không làm thêm việc cải thiện mới sau 07:15)

- Ném biên → BUILD-UP và phát bóng → BUILD-UP từ trận thật (ưu tiên số 1, vẫn mở sau 7 giờ).
- Trigger switch sau restart: cần một trường hợp switch NGAY SAU RESTART có mẫu liên tục (hiện chưa có trường hợp nào đủ tiêu chí này — giờ 1 bị cutaway cắt, giờ 5/6 không phải restart).
- Câu hỏi vùng sân cho luật 2 (giờ 2) + phân biệt phạm vi restart (giờ 4: phạt góc không qua BUILD-UP) — chờ một pha ném biên xác định.
- LAP-10X + audit theo vòng + QC độc lập cho file 87 trước khi dùng để khóa bất kỳ thứ gì.
- Trạng thái cycle: ☐ Not done (chưa đủ vòng/bằng chứng cho bất kỳ deliverable mới nào trong 8h này).
- Lưu ý cho giờ chốt: các checkpoint giờ 5 (và phần "trường hợp thứ ba/thứ tư" trong giờ 6) dùng số đếm cũ — giờ chốt phải dùng số đếm đã sửa ở đây (restart → BUILD-UP: 3 trường hợp, không phải 4; trigger sau restart: 0 trường hợp mẫu liên tục).

## Bằng chứng

- Quét bảng tỉ số: `cycles/cycle-8h-improvement-2026-10-31/scan-hour7/sb-4775.jpg` (70:23, 0-2), `sb-4805.jpg` (70:53, 0-3), `sb-4835.jpg` (71:23, 0-3), `sb-4985.jpg` (73:53, 0-3), `sb-5015.jpg` (74:23, 0-3); các frame giữa đã trích: `sb-4865.jpg`, `sb-4895.jpg`, `sb-4925.jpg`, `sb-4955.jpg` (chưa đọc, không cần cho kết luận nhờ tính đơn điệu của tỉ số).
- Frame giờ 5 đối chiếu lại: `scan-hour5/ko5-093.jpg` (74:21, cutaway HLV), `ko5-095.jpg` (74:23, bóng sống quanh giữa sân), `ko5-096.jpg` (74:24, không phải đội hình giao bóng), `ko5-100.jpg` (74:28, MU cầm bóng giữa sân).
- Đối chiếu lệch giờ hiệp 2: seek − đồng hồ trận = 551 giây (khớp giờ 2, giờ 5).
- Không ping ba qua đêm (checkpoint thường chỉ ghi file, theo CYCLE.md). Đây là checkpoint Chiến thuật cuối trong khung 8h trước chốt 07:15.
