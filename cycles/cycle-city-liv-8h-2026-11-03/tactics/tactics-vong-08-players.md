# Card cầu thủ / role — chiến thuật vòng 8 (t=3000–3005 + t=5395–5405, W5 + W8)

Quy tắc: số áo không đọc được → ghi role + "số áo không đọc được", KHÔNG đoán tên. Chỉ ghi điều thấy trong frame. Không gộp các cầu thủ cùng màu áo thành một cầu thủ khi tính liên tục qua các frame không chứng minh được ở 360p/1fps. Frame cutaway: vòng này không có cutaway nào — cả 17 frame đều là góc rộng live.

## Đoạn A (3000–3005)

### P1 — Nhóm City ở giữa sân (áo xanh nhạt, số áo không đọc được)

- Vị trí: dàn xen kẽ với áo đỏ quanh vòng tròn giữa sân trong a_f0001–a_f0004; tới a_f0005–a_f0006 shape dịch theo camera lia sang phải, một cầu thủ xanh nhạt ở phía trước trong cặp ứng viên chase (xem P3).
- Hành động: không xác định được ai là carrier — bóng không phân giải chắc trong bất kỳ frame nào của đoạn A, nên không ghi cầu thủ City nào (nếu có) đang mang bóng.
- Di chuyển: vị trí shape dịch nhẹ theo camera lia; tốc độ chạy, quãng đường, số lần chạm bóng: BLANK.
- Vai trò chiến thuật: chưa phân loại được ở mức đội (xem tactics-vong-08.md §2) — nhóm này không được ghi là "đội tấn công" hay "đội phòng ngự" vì quyền kiểm soát bóng UNKNOWN.

### P2 — Nhóm Liverpool ở giữa sân (áo đỏ, số áo không đọc được)

- Vị trí: dàn xen kẽ với áo xanh nhạt quanh vòng tròn giữa sân trong a_f0001–a_f0004; tới a_f0005–a_f0006 một cầu thủ đỏ ở phía sau trong cặp ứng viên chase (xem P3).
- Hành động: ở a_f0002 có một cầu thủ đỏ ở góc dưới frame trong tư thế chạy (sải chân mở) — vai trò đuổi hay mang bóng = UNKNOWN vì bóng không phân giải chắc; ghi tách khỏi P3 (có phải cùng người với cầu thủ đỏ trong cặp a_f0005–a_f0006 hay không thì UNKNOWN, không gộp).
- Không ghi cầu thủ đỏ nào là "presser" hay "chaser" chính thức: chưa đủ tiêu chí episode (cần carrier + bóng + cự ly tranh chấp đều xác định được).
- Di chuyển: tốc độ chạy, quãng đường: BLANK (tư thế chạy trong frame tĩnh không bằng tốc độ đo được).

### P3 — Cặp ứng viên chase ở cuối đoạn A (đỏ + xanh nhạt, số áo không đọc được)

- Hành động: a_f0005 — cầu thủ xanh nhạt ở phía trước (hướng phải), cầu thủ đỏ sát ngay sau, cùng hướng phải; a_f0006 — cầu thủ xanh nhạt ở trước-phải, cầu thủ đỏ ở sau-phải trong tư thế sprint sải dài, cùng hướng phải với a_f0005.
- Ghi ở mức "ứng viên chase, chưa thành episode": geometry sau→trước + cùng hướng khớp nhau ở 2 frame liên tiếp, nhưng bóng không phân giải chắc, carrier UNKNOWN, nên không gán ai là người đuổi, ai là người bị đuổi một cách chắc chắn.
- Không gộp cặp này với P1/P2 thành các cá nhân đã xác nhận: tính liên tục cá nhân qua các frame rộng không chứng minh được ở 360p.
- Kết cục: UNKNOWN (đoạn kết ở a_f0006, không suy tiếp).

### P4 — Hình áo đen giữa sân đoạn A (khả năng là trọng tài, không xác nhận)

- Hành động: hình áo đen ở giữa sân trong a_f0001 (và các frame sau ở mức mờ hơn), di chuyển theo nhịp trận đấu. Ghi nhận để tránh nhầm thành cầu thủ hai đội khi đếm cụm; không có thẻ phạt, còi dừng trận hay restart nào quan sát được trong đoạn A.
- Không ghi tên, không ghi vai trò chắc chắn từ 1 frame.

## Đoạn B (5395–5405)

### P5 — Nhóm Liverpool tấn công final-third (áo đỏ, số áo không đọc được)

- Vị trí: liên tục ở khu vực trước vòng cấm City (giữa-dưới frame, quanh arc) trong b_f0001–b_f0011; tiến lên qua các frame nhưng không có cầu thủ đỏ nào đưa bóng vào trong vòng cấm một cách chắc chắn, không có sút.
- Hành động: bóng được thấy ở gần chân cầu thủ đỏ ở b_f0002, b_f0004, b_f0007, b_f0009 — nhưng người cầm bóng chính / từng đường chuyền = BLANK (bóng nhỏ, không phân giải chắc đường bóng cụ thể từng frame, và tính liên tục cá nhân không chứng minh được).
- Di chuyển: nhiều cầu thủ đứng dáng thẳng trong các frame rộng; tốc độ chạy, walking share, hands-on-hips: BLANK (frame tĩnh 1fps không đo chắc — xem tactics-vong-08.md §11).
- Vai trò chiến thuật: FINAL-THIRD PROBING ở mức đội (giữ bóng/chờ ở final-third, chưa xuyên line, chưa sút) — không ghi ai là "người kiến tạo" hay "người cầm bóng chính".

### P6 — Nhóm City block sâu (áo xanh nhạt, số áo không đọc được)

- Vị trí: dàn goal-side, cụm gần vòng cấm/arc suốt b_f0001–b_f0011; cầu môn ở góc phải-trên frame làm mốc phía sau lưng cụm.
- Hành động: giữ vị trí goal-side, nén gần vòng cấm; KHÔNG có lần nào cả cụm rời block để press lên cao trong 11 frame; không có pha tắc bóng nào phân giải chắc.
- Vai trò chiến thuật: DEEP COMPACT BLOCK — giữ vị trí goal-side, nén gần vòng cấm, không phải containment giữa sân (vòng 05) và sâu hơn block ở vòng 06 đoạn A.
- Khoảng cách trung bình tới cầu môn mình tính bằng mét: BLANK (360p/1fps không đo chắc ngưỡng mét).

### P7 — Cầu thủ City giơ tay ở b_f0011 (áo xanh nhạt, số áo không đọc được)

- Hành động: ở b_f0011, một cầu thủ xanh nhạt ở giữa frame có một tay dang ngang. Có thể là ra hiệu/pointing cho đồng đội, có thể là giữ thăng bằng khi di chuyển, có thể là phản ứng với tình huống — ở 360p/1fps không phân biệt được.
- Không ghi là trigger: không có hành vi press nào theo sau trong cửa sổ (đoạn kết ở b_f0011). Ghi vào pool cử chỉ cùng với ca giơ tay vòng 05 (f0007) và ca giang tay W7 (t≈5110, vòng 06).
- Không đoán tên, không ghi ý nghĩa cử chỉ chắc chắn.

### P8 — Hình áo xanh lá gần cầu môn phải-trên (đoạn B, chưa xác nhận là GK)

- Hành động: đứng gần cầu môn phía phải-trên trong b_f0001–b_f0011, vị trí phù hợp với thủ môn đội phòng ngự cầu môn đó, nhưng không đọc được số áo, không thấy tư thế set/dive rõ.
- Ghi ở mức "hình nghi GK, chưa xác nhận" (cùng mức với vòng 06/07) — không dùng làm dữ liệu GK, không ghi tên, không ghi đội chắc chắn từ màu áo xanh lá đơn lẻ.

### P9 — Hình áo đen giữa sân đoạn B (khả năng là trọng tài, không xác nhận)

- Hành động: hình áo đen ở khu vực giữa sân trong b_f0001–b_f0002, di chuyển theo nhịp trận đấu. Ghi nhận để tránh nhầm thành cầu thủ hai đội khi đếm cụm; không có thẻ phạt, còi dừng trận hay restart nào quan sát được trong đoạn B.

## P10 — Thủ môn hai đội (chưa quan sát / chưa xác nhận)

- Đoạn A: không GK nào lọt frame. Đoạn B: chỉ có P8 (hình nghi GK, chưa xác nhận). Mọi nhận xét về GK trong vòng này là BLANK, không ghi "GK đứng sai vị trí" hay "GK không tham gia".
