# Checkpoint Chiến thuật — giờ 1, 2026-11-01 ~00:24–00:45 (+07)

- Lệnh: cycle 8h cải thiện 2026-10-31 23:15 → 2026-11-01 07:15, cron `soccer-8h-tactical-hourly`.
- Trụ: KIẾN THỨC BÓNG ĐÁ + phân rã video → học tăng cường. Không sửa engine, không chạy lại engine để sửa số, không làm UI.
- Nối tiếp giờ 0: giờ 0 đã viết file 87 (luật phase state, PROVISIONAL) và để mở: ít nhất một cặp phase state, một ném biên, một phát bóng từ trận thật. Giờ 1 làm đúng phần mở đó.
- Kiểm tra lại từ giờ 0: cron chốt `soccer-8h-tactical-final` đã xác minh bằng `cron.status`: runonce 2026-11-01 07:15 Asia/Ho_Chi_Minh, enabled, chưa chạy. Mục này của giờ 0 coi như đóng.

## Đã làm trong giờ 1

- Quét toàn bộ trận City–Liverpool (file `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4`, 5628 giây) bằng frame cách 45 giây: 125 frame, gộp thành 7 contact sheet ở `cycles/cycle-8h-improvement-2026-10-31/scan-hour1/sheet-01.jpg` … `sheet-07.jpg`, để tìm ném biên / thủ môn phát bóng.
- Kiểm chứng dày (frame rời 640×360, từng giây–vài giây) 4 ứng viên touchline từ contact sheet — cả 4 đều BỊ LOẠI, đều là bóng sống, không phải restart:
  - A, t≈3780 (`candA-t3770/t3780/t3790.jpg`): City cầm bóng sát biên, Liverpool 22 áp sát; sau đó City tấn công cầu môn Liverpool — bóng sống.
  - B, t≈1350 (`candB-t1350/t1365/t1380.jpg`): cầu thủ Liverpool ở gần biên nhưng bóng đang chơi ở giữa sân; sau đó là đợt tấn công City đã ghi ở peak 1380.
  - C, t≈2700 (`candC-t2700/t2710/t2725/t2740/t2760/t2800.jpg`): tranh chấp nhảy đánh đầu sát góc sân, rồi bóng tiếp tục chơi; cận cảnh Liverpool 22 ở t=2725 chỉ là cutaway của broadcast trong lúc bóng sống.
  - D, t≈1980 (`candD-t1980/t2010.jpg`): City triển khai gần cầu môn Liverpool, rồi cận cảnh tranh chấp — bóng sống.
- Phân rã cửa sổ giao bóng sau bàn thắng thứ 4 của City (video t≈3586), frame `ko4-t3620/t3640/t3670/t3700/t3720/t3750.jpg`:
  - t=3620: vẫn ăn mừng (Haaland, Khusanov 45). t=3640: góc quay lại pha trong vòng cấm — nghi là replay của broadcast, không dùng làm live state.
  - t=3670 (live trở lại): Liverpool cầm bóng ở sân nhà, dàn rộng → cặp (Liverpool BUILD-UP, City: cầu thủ goal-side, không thấy presser thứ hai — state City ghi UNDETERMINED từ 1 frame, không ép thành CONTAINMENT).
  - t=3700: cutaway khán đài — làm đứt chuỗi quan sát, thời điểm switch chính xác nằm trong khoảng mù này hoặc sau đó.
  - t=3720: Liverpool mang bóng lên biên phải, đã qua giữa sân → Liverpool PROGRESSION; City goal-side (dạng block, không đếm được đủ người nên không ghi COMPACT BLOCK chặt).
  - t=3750: Liverpool tấn công cầu môn City (thủ môn áo xanh lá trong cầu môn) — đợt lên bóng đã tới 1/3 cuối.
  - Kết luận cửa sổ này: restart (giao bóng) → BUILD-UP trước là ĐÚNG ở mức quan sát (Liverpool không nhảy thẳng sang tấn công); switch BUILD-UP → PROGRESSION xảy ra trong khoảng (3670, 3720], trigger chính xác = BLANK (không suy trigger từ một pha duy nhất, theo file 87 §6).
- Đối chiếu thêm một trường hợp giao bóng thứ hai, cùng trận (không phải nguồn độc lập): sau bàn thứ 2 của City (t≈2806), frame cũ `videos/learning-city-liv/peaks/peak-t2830.jpg` vẫn ăn mừng, `peak-t2840.jpg` đã thấy Liverpool cầm bóng ở sân nhà, City dàn ngang giữa sân → cùng mẫu restart → BUILD-UP. Hai trường hợp trong một trận chỉ tính là MỘT nguồn độc lập theo file 56.

## Verdict theo file 56 (CÓ/THIẾU/SAI/GIẢI_QUYẾT)

- **CÓ (xác nhận lại, chưa established):**
  - Luật 1 file 87 (hai đội không cùng phase state): thêm 2 cặp mới từ cửa sổ giao bóng sau bàn 4 — (BUILD-UP, goal-side không-press) ở t=3670 và (PROGRESSION, goal-side block) ở t=3720; không cặp nào trùng state. Cộng với các cặp W1–W8 của dossier City–Liverpool, luật 1 vẫn đứng, nhưng vẫn PROVISIONAL (chưa đủ N=3 nguồn độc lập, chưa LAP-10X, chưa QC độc lập).
  - Nguyên tắc restart → BUILD-UP trước: đúng ở cả hai lần giao bóng sau bàn thắng trong trận này (t≈2840 sau bàn 2; t≈3670 sau bàn 4).
- **THIẾU (vẫn mở, không bịa):**
  - Ném biên → BUILD-UP: CHƯA QUAN SÁT ĐƯỢC trong giờ này (4 ứng viên đều loại). Dossier vòng 1 cũng ghi chưa quan sát — trạng thái không đổi.
  - Thủ môn phát bóng → BUILD-UP: CHƯA QUAN SÁT ĐƯỢC trong giờ này.
  - Trigger switch chính xác sau restart: BLANK (chỉ khoanh được khoảng (3670, 3720] ở một trường hợp; ứng viên "bóng qua tuyến pressing đầu tiên / vào giữa sân" chỉ là ứng viên, không phải luật).
  - State City ở t=3670: UNDETERMINED từ 1 frame (không đủ bằng chứng để gọi CONTAINMENT hay PRESS).
- **SAI:** không phát hiện mâu thuẫn mới trong giờ này.
- **GIẢI_QUYẾT:** không có.
- **State UNNAMED:** trong các pha đã xem giờ này KHÔNG gặp state chưa có tên — các state thấy được đều khớp khung đã có (BUILD-UP, PROGRESSION, goal-side block) hoặc đã có trong catalog ứng viên của dossier. Ghi rõ để không tưởng là đã quét hết: đây chỉ là "chưa gặp", không phải "không tồn tại".
- **Ranh giới trung thực:** giao bóng KHÔNG phải ném biên hay phát bóng, nên hai trường hợp trên chỉ ỦNG HỘ nguyên tắc chung restart → BUILD-UP, KHÔNG xác nhận luật 2 file 87 (vốn nêu riêng ném biên và phát bóng). File 87 vẫn giữ PROVISIONAL, không ghi established, không ghi green_bug_free.

## Bài học phương pháp (ghi để giờ sau khỏi lặp)

- Contact sheet 45 giây sinh nhiều ứng viên touchline giả: broadcast hay quay cận cầu thủ ở sát biên trong lúc bóng sống, nhìn ở tile 320×180 rất giống người chuẩn bị ném biên. Tile quét chỉ dùng để khoanh vùng, bắt buộc kiểm chứng dày mới kết luận restart.
- Cutaway khán đài/replay sau bàn thắng làm đứt chuỗi live: muốn bắt đúng khoảnh khắc giao bóng và switch phải lấy mẫu dày 1–2 giây trong khoảng từ hết ăn mừng tới 60 giây sau, không dùng frame cách 10 giây trở lên.
- Giờ sau nên thử hướng khác cho ném biên/phát bóng thay vì quét tile mù: tìm quanh các pha bóng ra ngoài đã biết (ví dụ OP-3 MU–Bournemouth, bóng ra ngoài ở phút ~78:31 nhưng restart chưa xác định) hoặc quét các pha tấn công bị cắt ngang rồi bóng chết — thay vì quét toàn trận lần nữa.

## Còn mở (chuyển sang giờ 2)

- Ném biên → BUILD-UP và phát bóng → BUILD-UP từ trận thật (ưu tiên số 1).
- Trigger switch sau restart: cần thêm trường hợp có mẫu dày liên tục mới bàn được.
- LAP-10X + audit theo vòng + QC độc lập cho file 87 trước khi dùng để khóa bất kỳ thứ gì.
- Trạng thái cycle: ☐ Not done (chưa đủ vòng/bằng chứng cho bất kỳ deliverable mới nào trong 8h này).

## Bằng chứng

- Contact sheet quét: `cycles/cycle-8h-improvement-2026-10-31/scan-hour1/sheet-01.jpg` … `sheet-07.jpg` (125 frame, cách 45 giây, trận City–Liverpool).
- Frame kiểm chứng ứng viên loại: `scan-hour1/candA-*.jpg`, `candB-*.jpg`, `candC-*.jpg`, `candD-*.jpg`.
- Frame cửa sổ giao bóng sau bàn 4: `scan-hour1/ko4-t3620.jpg`, `ko4-t3640.jpg`, `ko4-t3670.jpg`, `ko4-t3700.jpg`, `ko4-t3720.jpg`, `ko4-t3750.jpg`.
- Frame giao bóng sau bàn 2 (đã có từ vòng 1): `videos/learning-city-liv/peaks/peak-t2830.jpg`, `peak-t2840.jpg`.
- Không ping ba qua đêm (checkpoint thường chỉ ghi file, theo CYCLE.md).
