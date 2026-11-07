# Checkpoint Chiến thuật — giờ 3, 2026-11-01 ~02:24–03:20 (+07)

- Lệnh: cycle 8h cải thiện 2026-10-31 23:15 → 2026-11-01 07:15, cron `soccer-8h-tactical-hourly`.
- Trụ: KIẾN THỨC BÓNG ĐÁ + phân rã video → học tăng cường. Không sửa engine, không chạy lại engine để sửa số, không làm UI, không sửa file 87.
- Nối tiếp giờ 2: giờ 2 để mở ưu tiên số 1 là ném biên → BUILD-UP và phát bóng → BUILD-UP từ trận thật, gợi ý thử tìm thủ môn cầm bóng ở vòng cấm. Giờ 3 làm đúng hướng (a) đó, trên trận MU–Bournemouth.

## Đã làm trong giờ 3

- Quét toàn trận MU–Bournemouth (`videos/Manchester_United_vs_AFC_Bournemouth.mp4`, 6468 giây) bằng frame cách 45 giây: 144 frame, gộp thành 8 contact sheet ở `cycles/cycle-8h-improvement-2026-10-31/scan-hour3/sheet-01.jpg` … `sheet-08.jpg`. Đã xem kỹ sheet-01…04; sheet-05…08 đã trích nhưng CHƯA xem — giờ sau không được tưởng là đã quét hết trận.
- Từ sheet-03, khoanh được ứng viên thủ môn cầm bóng, kiểm chứng dày bằng frame rời 640×360 (cửa sổ seek 2055–2165, `gk2-001.jpg` … `gk2-110.jpg`):
  - Seek ~2079 (trận 30:04, `gk2-025.jpg`): bóng sống ở giữa sân, đội trắng (Bournemouth) dàn rộng.
  - Seek ~2087 (trận 30:12, `gk2-033.jpg`): bóng đã về 1/3 sân Bournemouth, thủ môn áo vàng trong vòng cấm, đội đỏ (MU) áp lên.
  - Trận 30:17: thủ môn Bournemouth áo vàng CẦM BÓNG Ở CHÂN trong vòng cấm mình, hai cầu thủ MU áo đỏ đứng gần nhưng KHÔNG áp sát tranh bóng — bằng chứng kép: cận cảnh `f-0047.jpg` (thủ môn + bóng ở chân + 2 đỏ đứng gần) và rộng `gk2-039.jpg` (thủ môn trong cầu môn phải, đội hình hai bên).
  - Seek ~2109 (trận 30:34, `gk2-055.jpg`): Bournemouth đã chơi bóng lên phía biên phải, cầu thủ trắng cầm bóng gần biên, đội đỏ goal-side — đợt triển khai từ thủ môn đã ra khỏi vòng cấm.
  - Seek ~2124 (trận 30:49, `gk2-070.jpg`): Bournemouth vẫn cầm bóng ở nửa sân mình, MU dàn goal-side / áp cao trong nửa sân Bournemouth.
  - Seek ~2144 (trận 31:09, `gk2-090.jpg`): thế trận đã đảo — MU tấn công cầu môn Bournemouth (thủ môn vàng trong cầu môn phải, cầu thủ trắng ngã gần vòng cấm). Thời điểm mất bóng / đảo phase nằm trong khoảng (30:49, 31:09], KHÔNG ghim chính xác hơn từ mẫu 1 giây này.
- Kết luận cửa sổ này: chuỗi "thủ môn cầm bóng trong vòng cấm → đội chơi bóng lên → triển khai" là CÓ THẬT ở mức quan sát. Nhưng LOẠI RESTART KHÔNG CHỨNG MINH ĐƯỢC: không frame nào cho thấy bóng chết trước đó (không thấy bóng đặt ở khu vực cầu môn, không thấy đội hình reset kiểu phát bóng, không thấy tín hiệu trọng tài). Chuỗi trước đó (30:04 → 30:12) là bóng sống đi dần về sân Bournemouth, nên khả năng cao là thủ môn nhận bóng từ bóng sống (chuyền về / thu bóng sau đợt tấn công) chứ không phải phát bóng — nhưng "khả năng cao" KHÔNG phải bằng chứng, nên ghi là UNDETERMINED, không dùng cửa sổ này để xác nhận luật 2 về phát bóng.

## Verdict theo file 56 (CÓ/THIẾU/SAI/GIẢI_QUYẾT)

- **CÓ (xác nhận thêm, chưa established):**
  - Luật 1 file 87 (hai đội không cùng phase state): thêm cặp từ cửa sổ này — (Bournemouth BUILD-UP từ thủ môn, MU goal-side / không press thủ môn) ở trận 30:17–30:49, rồi cặp đảo ngược (MU tấn công, Bournemouth phòng ngự sâu) ở 31:09; không cặp nào trùng state. Lưu ý: vẫn cùng trận MU–Bournemouth như giờ 2 nên KHÔNG tăng số nguồn độc lập cho luật 1 — vẫn là 2 nguồn (City–Liverpool + MU–Bournemouth), vẫn dưới N=3, vẫn PROVISIONAL.
  - Nguyên tắc chung "bóng bắt đầu từ thủ môn trong vòng cấm → BUILD-UP trước, không nhảy thẳng sang tấn công": đúng ở mức quan sát trong cửa sổ này (30:17 thủ môn cầm bóng → 30:34–30:49 triển khai ở sân mình, chưa tấn công ngay).
- **THIẾU (vẫn mở, không bịa):**
  - Thủ môn phát bóng → BUILD-UP: VẪN CHƯA QUAN SÁT ĐƯỢC — cửa sổ giờ 3 là thủ môn cầm bóng nhưng loại restart UNDETERMINED, nên KHÔNG tính là trường hợp phát bóng. Đây là điểm khác biệt bắt buộc phải giữ: "thủ môn cầm bóng" ≠ "phát bóng".
  - Ném biên → BUILD-UP: CHƯA QUAN SÁT ĐƯỢC (giờ này không làm ném biên).
  - Trigger switch sau restart: vẫn BLANK. Khoảng đảo phase (30:49, 31:09] ở đây là đảo do mất bóng, không phải switch BUILD-UP → PROGRESSION trong cùng một đợt cầm bóng, nên không dùng để bàn trigger switch.
- **SAI:** không phát hiện mâu thuẫn mới.
- **GIẢI_QUYẾT:** không có.
- **State UNNAMED:** trong các pha đã xem giờ này KHÔNG gặp state chưa có tên — các state thấy được đều khớp khung đã có (thủ môn cầm bóng / BUILD-UP từ thủ môn, triển khai, goal-side, tấn công cầu môn). Ghi rõ: đây chỉ là "chưa gặp" trong cửa sổ này, không phải "không tồn tại".

## Phát hiện phương pháp — lệch nhãn quét (ghi để giờ sau khỏi sai)

- Nhãn `t=` trên contact sheet giờ 3 (trích bằng `fps=1/45`) LỆCH khoảng +23 giây so với thời gian seek trực tiếp: frame sheet ghi `t=2070` thực chất ở seek ~2093, đối chiếu bằng đồng hồ trận đều là 30:17. Nguyên nhân chính xác chưa xác định (có thể do timestamp bắt đầu của file), nhưng hậu quả thì rõ: **mọi nhãn sheet giờ 3 đều sớm hơn thực tế ~23 giây**.
- Quy tắc từ nay: nhãn sheet chỉ dùng để khoanh vùng; mọi kết luận phải đối chiếu bằng đồng hồ trận trong frame + thời gian seek kiểm chứng. Các checkpoint giờ 1–2 không bị ảnh hưởng theo cách này (giờ 2 đã đối chiếu trực tiếp với dossier OP-3 t=5262–5264; giờ 1 dùng cửa sổ giao bóng đã biết trước).
- Ứng viên set-piece ở sheet-03 (nhãn `t=1800`, cụm cầu thủ gần cầu môn) CHƯA kiểm chứng — chuyển sang giờ sau với nhãn đã hiệu chỉnh (seek ~1823), chưa kết luận là phạt góc / đá phạt / phạt đền.

## Còn mở (chuyển sang giờ 4)

- Phát bóng → BUILD-UP từ trận thật: vẫn là ưu tiên số 1, nhưng từ giờ phải tìm cửa sổ có DẤU HIỆU BÓNG CHẾT rõ (bóng đặt, đội hình reset, trọng tài) chứ không chỉ "thủ môn cầm bóng".
- Ném biên → BUILD-UP từ trận thật (ưu tiên số 1, song song).
- Ứng viên set-piece sheet-03 nhãn `t=1800` (seek ~1823): kiểm chứng xem là loại restart gì.
- Sheet-05…08 của quét MU–Bournemouth: chưa xem, còn nguyên cho giờ sau.
- Câu hỏi vùng sân cho luật 2 (giờ 2): vẫn BLANK, chờ một pha ném biên xác định đủ vị trí + người ném.
- Trigger switch sau restart: BLANK.
- LAP-10X + audit theo vòng + QC độc lập cho file 87 trước khi dùng để khóa bất kỳ thứ gì.
- Trạng thái cycle: ☐ Not done (chưa đủ vòng/bằng chứng cho bất kỳ deliverable mới nào trong 8h này).

## Bằng chứng

- Quét toàn trận: `cycles/cycle-8h-improvement-2026-10-31/scan-hour3/f-0001.jpg` … `f-0144.jpg`, `sheet-01.jpg` … `sheet-08.jpg` (đã xem sheet-01…04).
- Cửa sổ thủ môn: `scan-hour3/gk2-001.jpg` … `gk2-110.jpg` (seek 2055–2165); đặc biệt `gk2-025.jpg` (30:04), `gk2-033.jpg` (30:12), `gk2-039.jpg` (30:18), `gk2-055.jpg` (30:34), `gk2-070.jpg` (30:49), `gk2-090.jpg` (31:09), và cận cảnh thủ môn `f-0047.jpg` (trận 30:17).
- Đối chiếu lệch nhãn: `scan-hour3/chk-2070.jpg` (seek 2070 → trận 29:54) vs `f-0047.jpg` / `probe-2093.jpg` (trận 30:17).
- Không ping ba qua đêm (checkpoint thường chỉ ghi file, theo CYCLE.md).
