# Checkpoint Chiến thuật — giờ 4, 2026-11-01 ~03:24–03:50 (+07)

- Lệnh: cycle 8h cải thiện 2026-10-31 23:15 → 2026-11-01 07:15, cron `soccer-8h-tactical-hourly`.
- Trụ: KIẾN THỨC BÓNG ĐÁ + phân rã video → học tăng cường. Không sửa engine, không chạy lại engine để sửa số, không làm UI, không sửa file 87.
- Nối tiếp giờ 3: giờ 3 để mở (1) phát bóng → BUILD-UP với dấu hiệu bóng chết rõ, (2) ném biên → BUILD-UP, (3) ứng viên set-piece sheet-03 nhãn `t=1800` (seek ~1823), (4) sheet-05…08 chưa xem. Giờ 4 làm (3) và (4): xem sheet-05…08 rồi kiểm chứng dày ứng viên set-piece.

## Đã làm trong giờ 4

- Xem sheet-05…08 của quét MU–Bournemouth giờ 3: chủ yếu bóng sống, cutaway (HLV, ghế dự bị, khán đài) và các cụm cầu thủ ở vòng cấm chưa xác định loại restart. Không rút kết luận restart nào từ tile quét — đúng bài học giờ 1 (tile chỉ khoanh vùng).
- Kiểm chứng dày ứng viên set-piece giờ 3 bằng mẫu 5 giây seek 1785–1915 (`scan-hour4/sp-001…026.jpg`, `sheet-sp.jpg`) rồi mẫu 1 giây seek 1808–1902 (`scan-hour4/spd-001…095.jpg`, `sheet-spd.jpg`), đối chiếu bằng đồng hồ trận trong frame (không dùng nhãn seek/file):
  - Seek 1810 → trận 25:37 (`sp-006.jpg`): cận cảnh cầu thủ MU áo đỏ + BOU 37 gần cầu môn MU, thủ môn áo đen đứng sau.
  - Seek 1815 → trận 25:42 (`sp-007.jpg`): góc rộng cầu môn MU (bên trái frame), cụm cầu thủ hai đội trong vòng cấm, thủ môn áo đen giơ tay tổ chức — dáng dấp set-piece, chưa đủ gọi tên loại.
  - Seek 1820 → trận 25:47 (`sp-008.jpg`): cận cảnh vòng cấm MU, thủ môn áo đen giơ cả hai tay, cầu thủ hai đội kèm nhau trong vòng cấm.
  - Seek 1827 → trận 25:52 (`spd-020.jpg`): góc rộng — thấy RÕ cờ góc góc trên phải frame và cầu thủ BOU áo trắng đứng ở cung phạt góc, cụm cầu thủ trong vòng cấm MU. Đây là dấu hiệu quyết định: **phạt góc cho Bournemouth**, không phải ném biên, không phải phát bóng, không phải đá phạt trực tiếp.
  - Seek 1829 → trận 25:54 (`spd-022.jpg`): bóng đang bay vào vòng cấm MU, cầu thủ hai đội nhảy tranh chấp.
  - Seek 1830 → trận 25:55 (`spd-023.jpg`): bóng đã bật ra mép vòng cấm, cầu thủ hai đội lao ra tranh bóng hai.
  - Seek 1832 → trận 25:57 (`spd-025.jpg`): bóng đã ra giữa sân phía MU, cầu thủ trắng đuổi theo, đội đỏ goal-side.
  - Seek 1834 → trận 25:59 (`spd-027.jpg`) và seek 1837 → trận 26:02 (`spd-030.jpg`): bóng sống ở giữa sân, đội trắng (BOU) giữ dáng triển khai, đội đỏ (MU) goal-side. Cú chạm bóng hai chính xác (ai chạm đầu tiên sau khi bóng bật ra) KHÔNG ghim được từ mẫu 1 giây — chỉ ghi được là bóng ra giữa sân và thế trận chuyển sang triển khai giữa sân, không suy thêm người thắng bóng hai.
- Phát hiện phương pháp (bổ sung cho lệch nhãn giờ 3): đồng hồ trận là chuẩn duy nhất. File MU–Bournemouth có độ lệch seek − đồng hồ trận ≈ +275–276 giây ổn định (seek 1827 ↔ trận 25:52 = 1552 giây; giờ 3: seek 2093 ↔ trận 30:17 = 1817 giây). Mọi kết luận giờ này đều ghi bằng đồng hồ trận, không ghi bằng seek.
- Kết quả ứng viên giờ 3: ĐÃ GIẢI QUYẾT — là phạt góc BOU ở trận 25:52–25:55, tỉ số 0-0. Không còn là "ứng viên set-piece chưa xác định".

## Verdict theo file 56 (CÓ/THIẾU/SAI/GIẢI_QUYẾT)

- **CÓ (xác nhận thêm, chưa established):**
  - Luật 1 file 87 (hai đội không cùng phase state): thêm cặp mới theo loại state — trong lúc chờ phạt góc (trận 25:52): (BOU SET-PIECE ATTACK, MU SET-PIECE DEFENCE); sau khi bóng ra giữa sân (25:57–26:02): (BOU triển khai giữa sân, MU goal-side). Không cặp nào trùng state. Lưu ý: vẫn cùng trận MU–Bournemouth nên KHÔNG tăng số nguồn độc lập cho luật 1 — vẫn là 2 nguồn (City–Liverpool + MU–Bournemouth), vẫn dưới N=3, vẫn PROVISIONAL.
  - Catalog phase/state học từ trận thật: ghi thêm cặp state SET-PIECE ATTACK / SET-PIECE DEFENCE từ trận thật (trước đây catalog chỉ có BUILD-UP / PROGRESSION / goal-side / tấn công cầu môn trong các cửa sổ đã xem). Đây là state đã có tên trong khung chung, không phải UNNAMED.
- **THIẾU (vẫn mở, không bịa):**
  - Ném biên → BUILD-UP: VẪN CHƯA QUAN SÁT ĐƯỢC (giờ này không làm ném biên; ứng viên giờ 3 hóa ra là phạt góc).
  - Thủ môn phát bóng → BUILD-UP: VẪN CHƯA QUAN SÁT ĐƯỢC (giờ này không làm phát bóng).
  - Trigger switch sau restart: vẫn BLANK.
- **SAI:** không phát hiện mâu thuẫn mới. Nhưng ghi một PHÂN BIỆT PHẠM VI quan trọng cho file 87 (không phải verdict SAI, vì file 87 vốn chỉ nêu ném biên + phát bóng): phạt góc ở 1/3 cuối KHÔNG đi qua BUILD-UP — từ set-piece, bóng đi thẳng vào tranh chấp vòng cấm rồi ra giữa sân. Nếu ai đó khái quát luật 2 thành "mọi restart → BUILD-UP" thì pha này là phản ví dụ trực tiếp. Luật 2 đúng phạm vi hiện tại chỉ nêu ném biên và phát bóng (đều bắt đầu từ sân nhà / khu vực cầu môn đội restart); phạt góc nằm ngoài phạm vi đó. Chờ một pha ném biên xác định mới bàn câu hỏi vùng sân của giờ 2.
- **GIẢI_QUYẾT:** ứng viên set-piece giờ 3 (sheet-03 nhãn `t=1800`) → phạt góc BOU trận 25:52–25:55. Đây là GIẢI_QUYẾT ở mức xác định loại restart, không phải xác nhận luật 2.
- **State UNNAMED:** trong các pha đã xem giờ này KHÔNG gặp state chưa có tên — các state thấy được đều khớp khung đã có (set-piece attack/defence, triển khai giữa sân, goal-side). Ghi rõ: chỉ là "chưa gặp" trong cửa sổ này, không phải "không tồn tại".
- **Ranh giới trung thực:** phạt góc KHÔNG dùng để xác nhận luật 2 (ném biên/phát bóng). Cặp phase set-piece chỉ ủng hộ luật 1, không nâng file 87 lên established.

## Còn mở (chuyển sang giờ 5)

- Ném biên → BUILD-UP và phát bóng → BUILD-UP từ trận thật (ưu tiên số 1, vẫn mở; giờ này chỉ loại được một ứng viên giả cho ném biên/phát bóng).
- Câu hỏi vùng sân cho luật 2 (giờ 2) + phân biệt phạm vi restart (giờ 4: phạt góc không qua BUILD-UP) — chờ một pha ném biên xác định đủ vị trí + người ném mới bàn chung.
- Trigger switch sau restart: BLANK.
- LAP-10X + audit theo vòng + QC độc lập cho file 87 trước khi dùng để khóa bất kỳ thứ gì.
- Trạng thái cycle: ☐ Not done (chưa đủ vòng/bằng chứng cho bất kỳ deliverable mới nào trong 8h này).

## Bằng chứng

- Mẫu 5 giây: `cycles/cycle-8h-improvement-2026-10-31/scan-hour4/sp-001.jpg` … `sp-026.jpg`, `sheet-sp.jpg`.
- Mẫu 1 giây: `cycles/cycle-8h-improvement-2026-10-31/scan-hour4/spd-001.jpg` … `spd-095.jpg`, `sheet-spd.jpg` (seek 1808–1902).
- Đặc biệt: `spd-020.jpg` (trận 25:52, cờ góc + cầu thủ BOU ở cung phạt góc), `spd-022.jpg` (25:54, bóng bay vào vòng cấm), `spd-023.jpg` (25:55, bóng bật ra mép cấm), `spd-025.jpg` (25:57, bóng ra giữa sân), `spd-030.jpg` (26:02, triển khai giữa sân).
- Sheet-05…08 giờ 3 đã xem hết trong giờ này (không còn sheet quét MU–Bournemouth chưa xem).
- Không ping ba qua đêm (checkpoint thường chỉ ghi file, theo CYCLE.md).
