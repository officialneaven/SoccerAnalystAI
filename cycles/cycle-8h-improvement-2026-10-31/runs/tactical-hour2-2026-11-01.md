# Checkpoint Chiến thuật — giờ 2, 2026-11-01 ~01:24–01:31 (+07)

- Lệnh: cycle 8h cải thiện 2026-10-31 23:15 → 2026-11-01 07:15, cron `soccer-8h-tactical-hourly`.
- Trụ: KIẾN THỨC BÓNG ĐÁ + phân rã video → học tăng cường. Không sửa engine, không chạy lại engine để sửa số, không làm UI, không sửa file 87.
- Nối tiếp giờ 1: giờ 1 để mở ưu tiên số 1 là ném biên → BUILD-UP và phát bóng → BUILD-UP từ trận thật, và gợi ý thử hướng khác thay vì quét tile mù — bắt đầu từ pha bóng ra ngoài đã biết OP-3 MU–Bournemouth. Giờ 2 làm đúng hướng đó.

## Đã làm trong giờ 2

- Theo dấu restart sau OP-3 (MU–Bournemouth, `videos/Manchester_United_vs_AFC_Bournemouth.mp4`, bóng ra ngoài ở video t≈5262–5264, phút trận ~78:30–78:33, tỉ số 0-3) bằng mẫu dày thay vì tile mù:
  - Mẫu 2 giây t=5260–5370 (55 frame, `scan-hour2/op3-f0001.jpg` … `op3-f0055.jpg`, gộp `sheet-01/02/03.jpg`).
  - Mẫu 1 giây t=5263–5292 (`op3d-001.jpg` … `op3d-030.jpg`).
  - Mẫu 2fps t=5262–5275 (`op3h-001.jpg` … `op3h-026.jpg`) + crop phóng to vùng biên trái ở 5268.5/5269.5/5270.5/5271.5 (`op3h-014/016/018/020-crop.jpg`).
- Chuỗi quan sát được (ghi đúng mức frame cho thấy, không suy thêm):
  - t=5264 (trận 78:33, `op3d-002.jpg`): BOU 5 đứng sát cột cờ góc, MU 19 đứng cạnh; bóng KHÔNG thấy trong frame — bóng đã ra ngoài, chưa thấy người cầm bóng chuẩn bị restart.
  - t=5266–5268 (trận 78:35–78:37, `op3d-004/006.jpg`): cầu thủ BOU đi dọc biên về phía giữa sân, tay không thấy cầm bóng rõ — dáng đi của cầu thủ tái vị trí phòng ngự, KHÔNG phải dáng người ném biên đứng tại chỗ cầm bóng. Không kết luận anh này là người ném.
  - t=5268.5–5271.5 (trận 78:37–78:40, crop `op3h-014/016/018/020-crop.jpg`): bóng nhỏ màu trắng bay trên không từ phía biên trái vào trong sân, một cầu thủ trắng + cầu thủ đỏ chạy vào sân theo hướng bóng. Bóng bay thì có thật, nhưng người ném (tay cầm bóng, động tác ném) KHÔNG nằm trong bất kỳ frame nào đã trích — camera lúc đó đang ở cận cảnh BOU rồi mới cắt về rộng.
  - t=5270–5272 (trận 78:39–78:41, `op3d-008/010.jpg`): bóng sống ở 1/3 sân Bournemouth (cầu môn + thủ môn áo vàng ở góc trên phải frame), đội trắng dàn goal-side, đội đỏ rải ở phía trên — đợt bóng đã vào cuộc, không còn là khoảnh khắc restart.
  - t=5274–5286: cutaway liên tiếp (HLV, ghế dự bị, `sheet-01` hàng 2–3) làm đứt chuỗi live — không dùng để kết luận phase trong khoảng này.
  - t=5292 (trận 79:01, `op3-f0017.jpg`) và t=5328 (trận 79:37, `op3-f0035.jpg`): bóng đã sang giữa sân, đội trắng (Bournemouth) cầm bóng triển khai đi lên, cầu thủ đỏ (MU) dàn goal-side giữa bóng và cầu môn — cặp phase (BOU PROGRESSION/BUILD-UP ở giữa sân, MU phòng ngự tổ chức dạng goal-side). Nhãn MU ở đây chỉ là dạng đội hình quan sát được, không đếm đủ người để gọi COMPACT BLOCK chặt.
- Kết quả cho OP-3: loại restart và đội restart VẪN UNDETERMINED — giống hệt kết luận UNKNOWN của dossier (`analysis/decomp-1v1-mu-bou.md` §OP-3). Mẫu dày lần này thu hẹp được cửa sổ (bóng vào cuộc trong khoảng (5264, 5270], bóng bay thấy ở 5268.5–5271.5) nhưng KHÔNG lật được UNKNOWN thành xác định, vì khoảnh khắc tay cầm bóng + động tác ném nằm trong khoảng camera cận cảnh/cắt cảnh. Ghi rõ để giờ sau không tưởng là đã giải quyết xong OP-3.

## Verdict theo file 56 (CÓ/THIẾU/SAI/GIẢI_QUYẾT)

- **CÓ (xác nhận thêm, chưa established):**
  - Luật 1 file 87 (hai đội không cùng phase state): thêm cặp từ trận THỨ HAI (MU–Bournemouth, không phải City–Liverpool) — (BOU triển khai giữa sân, MU goal-side) ở t=5292 và t=5328; không cặp nào trùng state. Nguồn độc lập cho luật 1 nay là 2 (City–Liverpool + MU–Bournemouth), vẫn dưới N=3 nên vẫn PROVISIONAL, chưa LAP-10X, chưa QC độc lập.
- **THIẾU (vẫn mở, không bịa):**
  - Ném biên → BUILD-UP: VẪN CHƯA QUAN SÁT ĐƯỢC trọn vẹn — OP-3 là ứng viên gần nhất nhưng người ném + động tác ném không có trong frame; không được dùng OP-3 để xác nhận luật 2.
  - Thủ môn phát bóng → BUILD-UP: CHƯA QUAN SÁT ĐƯỢC trong giờ này (cửa sổ 5260–5370 không thấy pha phát bóng nào ở mức tile/frame đã xem).
  - Trigger switch sau restart: vẫn BLANK.
- **SAI:** không phát hiện mâu thuẫn mới. Nhưng ghi một CÂU HỎI MỞ (không phải verdict SAI, vì thrower/type chưa chứng minh được): nếu restart xảy ra sâu ở 1/3 cuối sân đối phương (ví dụ ném biên ngay góc sân Bournemouth như OP-3), thì "BUILD-UP trước" hiểu theo nghĩa nào — đội restart có còn ở BUILD-UP khi bóng đã ở sát vòng cấm đối phương không, hay luật 2 cần thêm điều kiện theo vùng sân? Câu này chỉ được bàn khi có một pha ném biên xác định được cả vị trí lẫn người ném; hiện tại = BLANK, không sửa file 87.
- **GIẢI_QUYẾT:** không có.
- **State UNNAMED:** trong các pha đã xem giờ này KHÔNG gặp state chưa có tên — các state thấy được đều khớp khung đã có (triển khai giữa sân, goal-side) hoặc đã nằm trong catalog ứng viên. Ghi rõ: đây chỉ là "chưa gặp" trong cửa sổ này, không phải "không tồn tại".
- **Ranh giới trung thực:** cặp phase MU–Bournemouth ở t=5292/5328 ủng hộ luật 1, nhưng KHÔNG ủng hộ luật 2 (ném biên/phát bóng), vì bản thân restart OP-3 chưa xác định được. Không dùng cặp này để nâng file 87 lên established.

## Bài học phương pháp (ghi để giờ sau khỏi lặp)

- Mẫu dày 1–2 giây vẫn thua camera broadcast: khoảnh khắc restart có thể rơi đúng vào lúc broadcast đang cận cảnh cầu thủ hoặc cutaway HLV/ghế dự bị (như 5264–5268 và 5274–5286 ở đây). Muốn bắt động tác ném/phát bóng thì phải tìm cửa sổ mà camera rộng quay LIÊN TỤC qua thời điểm bóng vào cuộc — tiêu chí chọn cửa sổ cho giờ sau, không chỉ chọn pha bóng ra ngoài đã biết.
- Bóng bay trên không ở frame rộng KHÔNG đủ để kết luận ném biên: bóng bay cũng có thể là phá bóng, chuyền bổng, hoặc bóng sau ném đã rời tay từ trước khi cắt về rộng. Chỉ frame thấy tay cầm bóng + động tác ném mới tính là quan sát ném biên.
- Giờ sau nên thử: (a) quét các pha bóng chết khác trong MU–Bournemouth bằng cách tìm thủ môn cầm bóng ở vòng cấm (dấu hiệu phát bóng rõ hơn ném biên), hoặc (b) quay lại City–Liverpool tìm ném biên ở những đoạn camera rộng dài (tránh đoạn nhiều cutaway sau bàn thắng).

## Còn mở (chuyển sang giờ 3)

- Ném biên → BUILD-UP và phát bóng → BUILD-UP từ trận thật (ưu tiên số 1, vẫn mở).
- Câu hỏi vùng sân cho luật 2 (restart ở 1/3 cuối có còn là BUILD-UP không) — chờ một pha ném biên xác định đủ vị trí + người ném mới bàn.
- Trigger switch sau restart: BLANK.
- LAP-10X + audit theo vòng + QC độc lập cho file 87 trước khi dùng để khóa bất kỳ thứ gì.
- Trạng thái cycle: ☐ Not done (chưa đủ vòng/bằng chứng cho bất kỳ deliverable mới nào trong 8h này).

## Bằng chứng

- Mẫu 2 giây: `cycles/cycle-8h-improvement-2026-10-31/scan-hour2/op3-f0001.jpg` … `op3-f0055.jpg`, `sheet-01.jpg`, `sheet-02.jpg`, `sheet-03.jpg`.
- Mẫu 1 giây quanh restart: `scan-hour2/op3d-001.jpg` … `op3d-030.jpg` (đặc biệt `op3d-002.jpg` t=5264, `op3d-004.jpg` t=5266, `op3d-006.jpg` t=5268, `op3d-008.jpg` t=5270, `op3d-010.jpg` t=5272).
- Mẫu 2fps + crop biên trái: `scan-hour2/op3h-001.jpg` … `op3h-026.jpg`, `op3h-014-crop.jpg`, `op3h-016-crop.jpg`, `op3h-018-crop.jpg`, `op3h-020-crop.jpg`.
- Cặp phase sau restart: `scan-hour2/op3-f0017.jpg` (t=5292, trận 79:01), `scan-hour2/op3-f0035.jpg` (t=5328, trận 79:37).
- Dossier đối chiếu: `analysis/decomp-1v1-mu-bou.md` §OP-3 (restart UNKNOWN, không đổi sau giờ này).
- Không ping ba qua đêm (checkpoint thường chỉ ghi file, theo CYCLE.md).
