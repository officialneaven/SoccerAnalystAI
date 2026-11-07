☐ Not done — góc chiến thuật của hạng mục pass 3 C1 (players), chưa LAP-10X, chưa audit theo vòng, chưa QC độc lập, không ghi green_bug_free.

# Tactics pass 3 — C1: Players (góc chiến thuật)

- Phạm vi: CHỈ chiến thuật, đọc lại card hệ thống C1 (`pass3-C1-players.md`, C1-P01 → C1-P12). KHÔNG sửa engine, KHÔNG sửa UI, KHÔNG làm thay phần thông số.
- Quy tắc: số áo chỉ ghi khi đọc chắc; không đọc được thì ghi role + "số áo không đọc được", KHÔNG đoán tên. Ăn mừng không suy ngược thành sút. Tỉ số/phút trận = UNKNOWN ở mọi card; cấm suy động cơ từ tỉ số giả định.
- Màu áo: City = xanh nhạt, Liverpool = đỏ, GK Liverpool = vàng. Đội tấn công ở cả hai bàn là City (hướng vào cầu môn Liverpool: bàn 2 cầu môn phải-trên, bàn 3 cầu môn trái-trên).
- Mỗi card ghi đủ: lý do/tư duy + bước tiếp theo nó chuẩn bị + lối chơi nó phục vụ (theo khung 6 tầng perception → game-state → style → intent → action → consequence của hệ thống, rút gọn về góc chiến thuật).
- Không có cầu thủ nào trong file này là carrier W4 #22, gesture W7 hay chase W5 — ba điểm đã phân xử đó thuộc C4/C3/C2, không làm lại ở đây.

## BÀN 2 (hg2, 2802.0–2807.8)

### T-P01 — Cầu thủ City biên phải: wide carrier (số áo không đọc được)

- Thấy ở: hg2 f01–f16, biên phải → sát biên ngang vòng cấm phải, hậu vệ đỏ kèm goal-side.
- Perception: bóng ở chân (chấm nhỏ), đối thủ đỏ đứng giữa anh ta và cầu môn, đồng đội ở trung tâm.
- Game-state: City tấn công final-third; tỉ số UNKNOWN; phút trận UNKNOWN.
- Style (chiến thuật): tấn công biên kiểu kéo bóng tới sát biên ngang thay vì tạt sớm từ xa — đọc từ quỹ đạo di chuyển dọc biên phải trong 2802.0–2805.0. Kéo tới biên ngang làm hẹp góc kèm của hậu vệ và mở vùng trước cầu môn, nhưng cũng tự đưa mình vào góc hẹp — đường ra sau đó bắt buộc phải là bóng vào trong, không còn đường lùi an toàn.
- Intent: đưa bóng vào trước cầu môn cho đồng đội trung tâm. Đường vào cụ thể = BLANK (quỹ đạo bóng không phân giải từng frame).
- Action: giữ bóng dọc biên, tiến tới biên ngang vòng cấm, đối mặt hậu vệ kèm goal-side.
- Consequence / bước tiếp theo chuẩn bị: cầu thủ City trung tâm xuất hiện trước cầu môn ở f17–f20; chuỗi nối giữa carrier biên phải và cầu thủ trung tâm (đường chuyền nào, chạm ai) = BLANK.
- Lối chơi phục vụ: tấn công biên → đưa bóng vào khu vực cầu môn (wide-to-central).

### T-P02 — Cầu thủ City trung tâm trước cầu môn: central receiver, ứng viên tư thế (số áo không đọc được)

- Thấy ở: hg2 f17–f24, khu vực trước cầu môn, gần 6-yard, tư thế thấp/di chuyển, rồi di chuyển ra khỏi khu vực cầu môn ở f21–f24.
- Perception: cầu môn ngay sau lưng/phía phải, GK vàng set trong cầu môn, hậu vệ đỏ quanh đó.
- Game-state: City final-third, trong vòng cấm; tỉ số UNKNOWN; phút trận UNKNOWN.
- Style (chiến thuật): chạy chỗ vào trung tâm vòng cấm đón bóng từ biên — đọc từ việc xuất hiện ở trước cầu môn ngay sau khi carrier biên phải tới biên ngang. Đây là chạy chỗ đón bóng biên, không phải chạy chỗ kéo hậu vệ hay làm tường.
- Intent (mức vai trò): nhận bóng từ biên và dứt điểm — intent cụ thể (sút/đệm/chạm một chạm) = BLANK vì không thấy tiếp xúc sút.
- Action: di chuyển vào trước cầu môn, tư thế thấp (f17–f20).
- Consequence / bước tiếp theo chuẩn bị: bàn thắng được xác nhận bằng ăn mừng ở f25; nhưng người dứt điểm thật = BLANK. KHÔNG gán card này thành scorer chỉ vì anh ta ở trước cầu môn — vị trí đẹp không phải bằng chứng sút.
- Lối chơi phục vụ: đón bóng từ biên trong vòng cấm (central receiver).

### T-P03 — GK Liverpool áo vàng, bàn 2 (số áo không đọc được trong hg2)

- Thấy ở: hg2 f01–f24, trong cầu môn phải-trên; crop f13 (tư thế set thấp), f16/f21–f24 (đứng/set).
- Lưu ý: số "25" đọc được ở P2-5 là ở cửa sổ hg1 (bàn 1), KHÔNG chuyển sang hg2 — trong hg2 số áo GK không đọc được, ghi BLANK tại đây.
- Perception: bóng ở biên phải rồi vào trung tâm vòng cấm; đồng đội đỏ kèm goal-side.
- Game-state: Liverpool phòng thủ cầu môn; tỉ số UNKNOWN; phút trận UNKNOWN.
- Style (chiến thuật): GK giữ vị trí set trong cầu môn, dịch chuyển ngang nhỏ theo bóng — đọc từ f21–f24. Không có bước lao ra cắt căng ngang nào phân giải được, không có dive ngang nào ở frame rộng.
- Intent (mức vai trò): bảo vệ cầu môn trước đe dọa từ biên/trung tâm — intent cụ thể (đón sút/cắt căng ngang) = BLANK vì không thấy bóng bay.
- Action: đứng/set suốt tới 2806.6, không đổ người ngang, không nằm ở frame rộng nào.
- Consequence / bước tiếp theo chuẩn bị: bàn thắng (ăn mừng đối phương từ f25); dive (nếu có) nằm trong khoảng cắt cảnh 2806.6–2806.8 = chưa quan sát. KHÔNG ghi "GK không đổ người".
- Lối chơi phục vụ: phòng thủ cầu môn (GK set).

### T-P04 — Hậu vệ Liverpool kèm carrier biên phải (áo đỏ, số áo không đọc được)

- Thấy ở: hg2 f01–f16 (kèm carrier biên phải, đứng goal-side), rồi ở khu vực vòng cấm f17–f24.
- Perception: carrier City ở biên phải, cầu môn sau lưng mình.
- Game-state: Liverpool phòng thủ biên phải; tỉ số UNKNOWN.
- Style (chiến thuật): kèm goal-side, không lao vào cướp bóng sớm — đọc từ việc giữ vị trí giữa carrier và cầu môn. Đây là kèm kiểu "chặn đường vào trong, chấp nhận cho đối thủ giữ bóng ở biên", khác với presser lao vào tắc bóng.
- Intent: chặn đường vào trung tâm / ép carrier ra biên — intent cụ thể = BLANK (không thấy tắc bóng hay chặn đường chuyền nào phân giải chắc).
- Action: di chuyển theo carrier dọc biên, giữ goal-side.
- Consequence / bước tiếp theo chuẩn bị: bóng vẫn vào được trung tâm vòng cấm (f17+); tắc bóng thắng / chặn sút / kẹp 2 người = 0 đo được trong hg2 (0 đo được ≠ 0 xảy ra — chỉ là không phân giải được).
- Lối chơi phục vụ: phòng thủ biên goal-side.

### T-P05 — Cầu thủ City tóc vàng buộc đuôi ngựa: card ăn mừng bàn 2 (HIGH-theo-ăn-mừng, CHƯA frame-proven)

- Thấy ở: hg2 f25–f30 (cận cảnh ăn mừng; mặt trước ở f28, không đọc được số áo ở frame này). Theo P2-5, lưng áo "9" đọc được ở các frame ăn mừng sau đó trong cửa sổ 2fps g2.
- Trạng thái: scorer ở mức HIGH-theo-ăn-mừng, CHƯA frame-proven — card ăn mừng, không phải card sút.
- Không ghi cho hành động sút: perception / style / intent của cú sút đều BLANK; chỉ ghi hành động ăn mừng (chạy ăn mừng sau khi bàn thắng được xác nhận, đồng đội tham gia sau đó).
- Consequence: không suy ngược từ ăn mừng thành "người này đã sút" — cần frame tiếp xúc sút mới nâng cấp.
- Lối chơi phục vụ: không ghi (ăn mừng không phải lối chơi).

### T-P06 — Các cầu thủ Liverpool áo đỏ còn lại trong vòng cấm bàn 2 (role: goal-side cover, số áo không đọc được)

- Thấy ở: hg2 f01–f24, nhiều áo đỏ ở phía goal-side của bóng trong vòng cấm.
- Chỉ ghi ở mức định tính: có nhiều hậu vệ đỏ ở phía goal-side trong các frame live cuối — KHÔNG đếm thành (a) goal-side cover count tại thời điểm sút vì không có shot-frame và không xác định được làn sút. Đây là điểm áp dụng bài học pass 2: đông goal-side không đồng nghĩa có người ở làn sút.
- Từng cá nhân: số áo không đọc được, hành động riêng (tắc/chặn) = BLANK, tắc bóng thắng / chặn sút = 0 đo được trong hg2.

## BÀN 3 (hg3, 3149.0–3154.8)

### T-P07 — Cầu thủ City biên trái: wide carrier (số áo không đọc được)

- Thấy ở: hg3 f01–f10, biên trái → khu vực cầu môn trái.
- Perception: bóng ở chân, cầu môn Liverpool ở phía trái-trên, GK vàng trong cầu môn.
- Game-state: City tấn công final-third; tỉ số UNKNOWN; phút trận UNKNOWN.
- Style (chiến thuật): tấn công biên trái, đưa bóng vào khu vực cầu môn — đọc từ quỹ đạo 3149.0–3150.8. So với carrier biên phải bàn 2 (kéo tới sát biên ngang), carrier bàn 3 vào tới khu vực cầu môn sớm hơn (f10 đã ở cầu môn) — nhưng hai bàn đều chung mẫu wide-to-central, khác nhau ở điểm vào, không đủ để kết luận City "đổi cánh có chủ đích" hay chỉ là hai pha độc lập.
- Intent: đưa bóng vào trước cầu môn (đường vào cụ thể = BLANK vì quỹ đạo bóng không phân giải).
- Action: giữ bóng dọc biên trái, tiến vào khu vực vòng cấm.
- Consequence / bước tiếp theo chuẩn bị: play vào tới cầu môn ở f10–f12 (GK thấp người, chấm lưới chưa phân giải), rồi tranh chấp trung tâm f14–f17; chuỗi nối chính xác (đường chuyền nào) = BLANK.
- Lối chơi phục vụ: tấn công biên → đưa bóng vào khu vực cầu môn (wide-to-central).

### T-P08 — Cặp tranh chấp trung tâm vòng cung: cầu thủ City + hậu vệ Liverpool (số áo không đọc được)

- Thấy ở: hg3 f14–f17, khu vực vòng cung/trước vòng cấm, một cặp City–Liverpool áp sát nhau.
- Perception: bóng ở giữa cặp tranh chấp (chấm nhỏ, không phân giải chắc ai kiểm soát), cầu môn ở phía trái.
- Game-state: City final-third, bóng trong/ngoài mép vòng cấm; tỉ số UNKNOWN.
- Style (chiến thuật): tranh chấp 1v1 ở rìa vòng cấm — đọc từ vị trí áp sát của cặp này qua nhiều frame. Đây là điểm nghẽn chiến thuật của bàn 3: bóng từ biên vào không đi thẳng tới chân dứt điểm mà dừng lại ở một pha 1v1 rìa vòng cấm, rồi mới vào trong.
- Intent: phía City — giữ bóng / đưa bóng vào vòng cấm; phía Liverpool — ngăn đường vào / giành bóng. Intent cụ thể và người thắng tranh chấp = BLANK (không thấy tắc bóng thắng hay bóng đổi chủ rõ).
- Action: áp sát, di chuyển quanh bóng ở f14–f17.
- Consequence / bước tiếp theo chuẩn bị: play vẫn trong vòng cấm tới f22 rồi bàn thắng (ăn mừng f23); nhưng outcome của chính tranh chấp này (chuyền/sút/phạm lỗi/carry tiếp) = BLANK. Vì vậy không kết luận "City thắng 1v1 rồi ghi bàn" — chỉ kết luận "có một pha 1v1 rìa vòng cấm trước bàn thắng".
- Lối chơi phục vụ: tranh chấp rìa vòng cấm (1v1 for entry).

### T-P09 — Cầu thủ City ở mép vòng cấm: ứng viên tư thế sút bàn 3 (số áo không đọc được)

- Thấy ở: hg3 f17 (mép dưới vòng cấm, đối mặt cầu môn), hậu vệ đỏ gần sau lưng.
- Trạng thái: ứng viên tư thế sút duy nhất của bàn 3, KHÔNG phải shooter đã chứng minh.
- Perception: cầu môn phía trái, GK vàng đứng giơ tay, hậu vệ đỏ gần.
- Game-state: City final-third, mép vòng cấm; tỉ số UNKNOWN.
- Style (chiến thuật): nhận bóng ở mép vòng cấm đối mặt cầu môn — đọc từ tư thế ở f17. Đây là vị trí dứt điểm thứ hai của bàn 3, khác với mẫu "đệm bóng trước cầu môn" của bàn 2 — nhưng vì không thấy tiếp xúc sút, không kết luận bàn 3 là "sút từ mép vòng cấm".
- Intent (mức vai trò): dứt điểm — intent cụ thể = BLANK vì không thấy tiếp xúc sút.
- Action: tư thế đối mặt cầu môn ở f17; các frame sau (f18–f22) không còn thấy rõ cùng một cầu thủ này trong tư thế sút.
- Consequence / bước tiếp theo chuẩn bị: bàn thắng (ăn mừng f23); nhưng không được gán card này thành scorer — scorer vẫn chỉ là HIGH-theo-ăn-mừng (T-P10).
- Lối chơi phục vụ: dứt điểm từ mép vòng cấm (ứng viên, chưa chứng minh).

### T-P10 — GK Liverpool áo vàng, bàn 3 (số áo không đọc được trong hg3)

- Thấy ở: hg3 f01–f22; crop f10 (tư thế thấp/lunge), f18/f20/f21/f22 (đứng trong cầu môn, giơ một tay).
- Perception: bóng từ biên trái vào, rồi tranh chấp trung tâm, rồi play trong vòng cấm.
- Game-state: Liverpool phòng thủ cầu môn; tỉ số UNKNOWN.
- Style (chiến thuật): GK giữ cầu môn, đứng + giơ tay (tư thế — không phân biệt được ở 360p là ra hiệu, giữ thăng bằng hay phản ứng với bóng, ghi ở mức tư thế), không đổ người ngang trong bất kỳ frame rộng nào.
- Intent (mức vai trò): bảo vệ cầu môn — intent cụ thể (đón sút/cắt căng ngang) = BLANK.
- Action: thấp người ở f10 (chưa đủ chuẩn dive), đứng giơ tay f18–f22, không nằm.
- Consequence / bước tiếp theo chuẩn bị: bàn thắng (ăn mừng đối phương từ f23); dive (nếu có) nằm trong khoảng cắt cảnh 3153.2–3153.4 = chưa quan sát.
- Lối chơi phục vụ: phòng thủ cầu môn (GK set).

### T-P11 — Cầu thủ City ăn mừng bàn 3: #42 trên quần (HIGH-theo-ăn-mừng, CHƯA frame-proven)

- Thấy ở: hg3 f23–f30 (cận cảnh ăn mừng); f23 thấy rõ số "42" trên quần; vòng 04 đọc tên dạng "SEMENYO" ở 360p (chưa xác nhận chính thức).
- Trạng thái: scorer giữ nguyên HIGH-theo-ăn-mừng, KHÔNG nâng thành proven — thêm góc ăn mừng không phải thêm bằng chứng sút.
- Hành động ghi được: chạy ăn mừng sau bàn thắng, đồng đội tham gia sau đó.
- Không ghi: hành động sút, vị trí sút, chân sút — tất cả = BLANK.
- Lối chơi phục vụ: không ghi (ăn mừng không phải lối chơi).

### T-P12 — Các cầu thủ Liverpool áo đỏ còn lại trong vòng cấm bàn 3 (role: goal-side cover, số áo không đọc được)

- Thấy ở: hg3 f01–f22, nhiều áo đỏ ở phía goal-side và quanh vòng cấm (trong đó một hậu vệ giơ tay ở f21–f22 — lý do giơ tay = BLANK: có thể phản ứng việt vị / kêu gọi / phản ứng với bàn thắng sắp tới, không suy).
- Chỉ ghi ở mức định tính; KHÔNG đếm thành (a)/(b) tại thời điểm sút vì không có shot-frame.
- Từng cá nhân: số áo không đọc được (một số áo đỏ ở f18–f22 có dạng số 1 chữ số nhưng không đọc chắc → ghi BLANK, không đoán), tắc bóng thắng / chặn sút = 0 đo được trong hg3.

## Đọc chéo hai bàn — mẫu cầu thủ, không phải kết luận hệ thống

- Cả hai bàn đều có cùng bộ ba vai trò: wide carrier → central receiver / ứng viên dứt điểm → GK set + hậu vệ goal-side. Bộ ba này lặp lại ở hai biên khác nhau (phải ở bàn 2, trái ở bàn 3) — đủ để ghi là "mẫu tấn công biên lặp lại trong mẫu 2 bàn", không đủ để ghi là "chiến thuật chủ đạo của City trong trận" (mẫu chỉ 2 bàn, không có baseline các pha tấn công không thành bàn để đối chiếu).
- Không có cầu thủ nào ở cả hai bàn được xác định là cùng một người (số áo live đều không đọc được; hai card ăn mừng là hai người khác nhau theo mô tả: tóc vàng buộc đuôi ngựa ở bàn 2, #42 ở bàn 3) — vì vậy không kết luận "cùng một cầu thủ ghi cả hai bàn" hay "cùng một carrier kiến tạo cả hai bàn".
