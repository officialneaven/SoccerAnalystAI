# Checkpoint Chiến thuật — giờ 6, 2026-11-01 ~05:24–05:31 (+07)

- Lệnh: cycle 8h cải thiện 2026-10-31 23:15 → 2026-11-01 07:15, cron `soccer-8h-tactical-hourly`.
- Trụ: KIẾN THỨC BÓNG ĐÁ + phân rã video → học tăng cường. Không sửa engine, không chạy lại engine để sửa số, không làm UI, không sửa file 87.
- Nối tiếp giờ 5: giờ 5 để mở (1) ném biên → BUILD-UP, (2) phát bóng → BUILD-UP, (3) thêm một trường hợp switch sau restart trước khi bàn khóa trigger. Giờ 6 làm (3) bằng một cửa sổ giao bóng KHÁC, có neo thời gian từ dossier thay vì quét mù: giao bóng sau bàn 2 của MU–Bournemouth (bàn 2: video ~2800–2802, trận 42:03–42:06 theo `analysis/decomp-1v1-mu-bou.md` §G2-B).

## Đã làm trong giờ 6

- Trích mẫu 1 giây seek 2860–3009 (`scan-hour6/ko2-001.jpg` … `ko2-150.jpg`; ko2-NNN = seek 2859+NNN), gộp thành 8 contact sheet `sheet-ko2-0.jpg` … `sheet-ko2-7.jpg` (mỗi sheet 20 frame).
- Đối chiếu lệch giờ hiệp 1: seek − đồng hồ trận = 276 giây ổn định (seek 2882 ↔ trận 43:27; seek 2900 ↔ 43:45; seek 2911 ↔ 43:56; khớp dossier: hiệp 1 phút trận = video − 276 giây). Mọi kết luận dưới đây dùng đồng hồ trận trong frame, không dùng nhãn file.
- Chuỗi quan sát được (chỉ ghi đúng mức frame cho thấy):
  - Seek 2860–2881: replay bàn thắng, cận cảnh ăn mừng, logo Premier League — camera KHÔNG quay live rộng. Khoảnh khắc giao bóng chính xác do đó = BLANK (nằm trong khoảng camera không live, không ghim giây).
  - Seek 2882 (trận 43:27, `ko2-023.jpg`): live rộng trở lại, bóng đã vào cuộc. Không dùng frame này để ghim giao bóng hay BUILD-UP (góc chéo, khó xác định phía của vạch giữa sân).
  - Seek 2900 (trận 43:45, `ko2-041.jpg`), seek 2905 (43:50, `ko2-046.jpg`), seek 2908 (43:53, `ko2-049.jpg`): vạch giữa sân rõ dạng dọc — MU áo đỏ cầm bóng ở PHÍA SÂN NHÀ của vạch giữa, BOU áo trắng goal-side (đứng giữa bóng và cầu môn mình, không press thủ môn / không áp sát quyết liệt). Đây là BUILD-UP quan sát được, không phải tấn công ngay.
  - Seek 2911 (trận 43:56, `ko2-052.jpg`): cầu thủ MU áo đỏ cầm bóng ở PHÍA SÂN BOU của vạch giữa (vạch giữa nay ở mép trái frame, toàn bộ pha bóng bên phải vạch), cầu thủ BOU goal-side kèm theo. Đây là frame đầu tiên KHÔNG MƠ HỒ cho thấy bóng đã sang nửa sân đối phương trong cùng một đợt cầm bóng của MU.
  - Seek 2915 (trận 44:00, `ko2-056.jpg`): MU áo đỏ tiếp tục cầm bóng ở nửa sân BOU, BOU goal-side — xác nhận PROGRESSION, không phải một chạm bóng lạc sang rồi mất ngay.
  - Seek 2920 (trận 44:05, `ko2-061.jpg`): tranh chấp tay đôi ở nửa sân BOU (đỏ–trắng sát nhau quanh bóng). Không suy thêm ai thắng tranh chấp từ 1 frame.
- Kết luận cửa sổ này: switch BUILD-UP → PROGRESSION khoanh được trong khoảng (43:53, 43:56] theo đồng hồ trận — hẹp 3 giây, từ mẫu 1 giây liên tục, không bị cutaway cắt (khác giờ 1: khoảng 50 giây do cutaway). Ứng viên trigger "bóng vào nửa sân đối phương" được thêm trường hợp ủng hộ THỨ BA (giờ 1 City–Liverpool + giờ 5 MU–Bournemouth + giờ này MU–Bournemouth).

## Verdict theo file 56 (CÓ/THIẾU/SAI/GIẢI_QUYẾT)

- **CÓ (xác nhận thêm, chưa established):**
  - Luật 1 file 87 (hai đội không cùng phase state): thêm cặp từ cửa sổ này — (MU BUILD-UP, BOU goal-side) ở trận 43:45–43:53, rồi (MU PROGRESSION, BOU goal-side / phòng ngự) ở 43:56–44:00; không cặp nào trùng state. Vẫn cùng 2 trận đã có nên KHÔNG tăng số nguồn độc lập cho luật 1 — vẫn là 2 nguồn (City–Liverpool + MU–Bournemouth), vẫn dưới N=3, vẫn PROVISIONAL.
  - Nguyên tắc chung restart → BUILD-UP trước: thêm trường hợp thứ tư (2 giao bóng City–Liverpool giờ 1 + 1 cửa sổ giờ 5 + 1 cửa sổ giờ này), cả bốn đều cho cùng mẫu. Nhưng giao bóng KHÔNG phải ném biên hay phát bóng — vẫn không dùng để xác nhận luật 2 file 87.
  - Trigger switch sau restart: ứng viên "bóng vào nửa sân đối phương" nay có 3 trường hợp ủng hộ, trong đó 2 trường hợp có khoảng switch hẹp nhờ mẫu 1 giây liên tục (giờ 5: (74:29, 74:30]; giờ này: (43:53, 43:56]). Vẫn chỉ là ỨNG VIÊN, chưa phải luật — chưa có QC độc lập, chưa bàn điều kiện kèm theo (ví dụ: bóng sang nửa sân nhưng mất ngay thì có tính là switch không — cửa sổ này không gặp trường hợp đó, ghi BLANK).
- **THIẾU (vẫn mở, không bịa):**
  - Ném biên → BUILD-UP: VẪN CHƯA QUAN SÁT ĐƯỢC (giờ này không làm ném biên; 6 giờ qua chưa bắt được pha nào đủ tiêu chí tay cầm bóng + động tác).
  - Thủ môn phát bóng → BUILD-UP: VẪN CHƯA QUAN SÁT ĐƯỢC.
  - Khoảnh khắc giao bóng chính xác sau bàn 2: BLANK (camera ăn mừng/logo che mất).
  - Trigger switch chính xác ở mức luật: vẫn BLANK — chỉ có ứng viên 3 trường hợp, chưa khóa.
- **SAI:** không phát hiện mâu thuẫn mới cho luật 1 hay nguyên tắc restart → BUILD-UP trong cửa sổ này.
- **GIẢI_QUYẾT:** không có ở mức luật. Ở mức phương pháp: đã chứng minh được cách neo cửa sổ từ thời gian bàn thắng trong dossier (thay vì quét mù) cho ra cửa sổ giao bóng có mẫu liên tục — tái dùng được cho giao bóng sau bàn 1 (video ~2535) ở giờ sau nếu cần thêm trường hợp.
- **State UNNAMED:** trong các pha đã xem giờ này KHÔNG gặp state chưa có tên — các state thấy được đều khớp khung đã có (BUILD-UP, PROGRESSION, goal-side). Ghi rõ: chỉ là "chưa gặp" trong cửa sổ này, không phải "không tồn tại".

## Điểm audit mở phát sinh trong giờ 6 (không phải kết luận, cần giờ sau kiểm chứng)

- Cửa sổ giờ 5 ghi "đội hình giao bóng" ở trận 74:24, nhưng dossier ghi bàn 3 (tạo tỉ số 0-3) ở trận 70:24 — khoảng cách ~4 phút chưa được giải thích trong checkpoint giờ 5. Kiểm tra lại 2 frame giờ 5 trong giờ này: `ko5-081.jpg` (trận 74:09) chỉ thấy cầu thủ BOU đi bộ trên sân, `ko5-091.jpg` (74:19) là cutaway HLV + lưng áo Martinez — KHÔNG thấy ăn mừng bàn thắng rõ ràng. Vì vậy nhãn "giao bóng" của cửa sổ giờ 5 cần được xác minh loại restart đứng trước nó (giao bóng sau bàn? thay người? bóng chết khác?), trước khi dùng cửa sổ đó như một trường hợp giao bóng chuẩn.
- Ghi rõ ranh giới: nghi vấn này KHÔNG lật quan sát switch của giờ 5 (MU BUILD-UP 74:28–74:29 → PROGRESSION 74:30 vẫn đứng trên frame của chính nó, bất kể restart trước đó là loại gì). Nó chỉ đặt dấu hỏi lên NHÃN LOẠI RESTART của cửa sổ giờ 5, không đặt dấu hỏi lên cặp phase hay khoảng switch.
- Cách kiểm chứng đề xuất cho giờ sau: crop đọc bảng tỉ số mỗi 30 giây video trong khoảng 4775–5015 (từ bàn 3 theo dossier tới cửa sổ giờ 5) để xem có bước chuyển tỉ số nào khác không, và xem frame giờ 5 trước 5015 để xác định sự kiện đứng trước đội hình ở chấm giữa sân.

## Còn mở (chuyển sang giờ 7 / chốt 07:15)

- Ném biên → BUILD-UP và phát bóng → BUILD-UP từ trận thật (ưu tiên số 1, vẫn mở sau 6 giờ).
- Xác minh nhãn restart của cửa sổ giờ 5 (điểm audit trên).
- Trigger switch sau restart: ứng viên "bóng vào nửa sân đối phương" đã có 3 trường hợp — giờ sau có thể bàn điều kiện khóa (cần QC độc lập + trường hợp từ trận thứ ba cho luật 1, hoặc ghi rõ ứng viên vẫn chưa đủ để khóa).
- Câu hỏi vùng sân cho luật 2 (giờ 2) + phân biệt phạm vi restart (giờ 4: phạt góc không qua BUILD-UP) — chờ một pha ném biên xác định.
- LAP-10X + audit theo vòng + QC độc lập cho file 87 trước khi dùng để khóa bất kỳ thứ gì.
- Trạng thái cycle: ☐ Not done (chưa đủ vòng/bằng chứng cho bất kỳ deliverable mới nào trong 8h này).

## Bằng chứng

- Mẫu 1 giây: `cycles/cycle-8h-improvement-2026-10-31/scan-hour6/ko2-001.jpg` … `ko2-150.jpg` (seek 2860–3009).
- Contact sheet: `scan-hour6/sheet-ko2-0.jpg` … `sheet-ko2-7.jpg`.
- Đặc biệt: `ko2-041.jpg` (seek 2900, trận 43:45, MU BUILD-UP sân nhà), `ko2-046.jpg` (2905, 43:50), `ko2-049.jpg` (2908, 43:53, frame BUILD-UP cuối), `ko2-052.jpg` (2911, 43:56, frame PROGRESSION đầu không mơ hồ), `ko2-056.jpg` (2915, 44:00, MU tiếp tục cầm bóng nửa sân BOU), `ko2-061.jpg` (2920, 44:05, tranh chấp ở nửa sân BOU).
- Đối chiếu lệch giờ hiệp 1: seek − đồng hồ trận = 276 giây (khớp dossier).
- Điểm audit giờ 5: `scan-hour5/ko5-081.jpg` (trận 74:09, cầu thủ BOU đi bộ), `scan-hour5/ko5-091.jpg` (74:19, cutaway HLV + Martinez); dossier bàn 3: `analysis/decomp-1v1-mu-bou.md` §G3-A (video 4773–4775, trận 70:22–70:24).
- Không ping ba qua đêm (checkpoint thường chỉ ghi file, theo CYCLE.md).
