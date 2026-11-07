# Events — vòng 1, video t=3576–3720

- ☐ Not done — vòng 1 chỉ, chưa qua LAP-10X, chưa qua QC độc lập.
- Quy tắc: 1 dòng / event. Class theo file 61 chỉ áp cho ĐƯỜNG CHUYỀN (một chuyền đúng một class). Carry, sút, bàn, restart, tranh chấp KHÔNG phải chuyền → class = BLANK (không phải chuyền), ghi rõ lý do, không ép vào class chuyền.
- Flag theo file 54 chỉ gắn khi có kỳ vọng (expectation) kèm theo. Video không cho kỳ vọng, không cho xG/xGoT, không cho mẫu số → flag = BLANK, ghi rõ lý do. Cấm cờ trần.
- Thời gian là video t, dung sai frame ±3s. Số áo không đọc được → ghi role, không đoán tên.
- Frame tham chiếu: `tactics/frames-vong01/fNNNN.jpg` (f0001 ≈ t3576) và `videos/learning-city-liv/goal-pin-*.jpg`, `goal-window-*.jpg`. Frame ăn mừng/cutaway/replay không tính là event live (ghi riêng ở cuối, không đánh số event live).

| # | Video t | Event | Đội / role | Class file 61 | Flag file 54 | Kết quả / bằng chứng |
|---|---|---|---|---|---|---|
| E01 | 3576–3580 | Carry, giữa sân phía trái đi lên | City, carrier (số áo không đọc được) | BLANK — không phải chuyền | BLANK — không có kỳ vọng ghi kèm | Carrier tiến bóng về phía cầu môn Liverpool; chaser đỏ đuổi sau, không thắng bóng. f0001–f0005 |
| E02 | 3580–3584 | Carry chéo vào trong, vào vòng cấm phía trái | City, carrier | BLANK — không phải chuyền | BLANK — không có kỳ vọng ghi kèm | Carrier cắt vào trong thay vì đi biên tạt; vào vòng cấm; presser đỏ vẫn sau-bên. f0005–f0009 |
| E03 | 3584–3585 | Tiếp cận một phía ở mép vòng cấm (pressing action) | Liverpool, chaser/presser (số áo không đọc được) | BLANK — không phải chuyền | BLANK — không có kỳ vọng ghi kèm; không ghi "press thành công/thất bại" vì không có kỳ vọng | Presser áp sát từ bên phải carrier, không goal-side, không tắc bóng, không kẹp 2 người. f0009–f0010 |
| E04 | 3585–3586 | Sút, phía trái vòng cấm | City, carrier/shooter (số áo không đọc được ở frame sút live) | BLANK — không phải chuyền | BLANK — không có xG/xGoT; cờ "hack xGoal" (xGoT > xG) cũng BLANK vì không có xG/xGoT | Sút về phía cầu môn bên trái frame; thủ môn áo vàng set, dive không quan sát được ở 1fps. f0010–f0011 |
| E05 | 3587 | Bàn thắng | City | BLANK — không phải chuyền | BLANK — không có kỳ vọng ghi kèm; không ghi cờ "vượt kỳ vọng" vì không có kỳ vọng | Bóng trong cầu môn theo dossier goal-pin-t3587 + f0012. Scorer HIGH là Haaland (celebration focus #9), KHÔNG frame-proven ở frame sút live |
| E06 | 3588–3625 | Ăn mừng — KHÔNG PHẢI event live | City, #9 ở trung tâm + #20/#11/#33/#45/#16 (chỉ thấy ở ăn mừng) | BLANK | BLANK | Loại khỏi dữ liệu live. Chỉ dùng để hỗ trợ scorer HIGH, không dùng suy state/shape/pressing |
| E07 | ~3630 | Kickoff sau bàn thua (restart) | Liverpool (đội giao bóng lại, theo việc bóng lăn lại giữa sân) | BLANK — restart, không phải chuyền trong file 61 | BLANK — không có kỳ vọng ghi kèm | Bóng lăn lại giữa sân; hai đội dàn đều. Frame dossier goal-window-t3630. Theo luật restart, state sau đó là Liverpool BUILD-UP |
| E08 | ~3641–3675 | Replay + ăn mừng cận cảnh + graphic FA Cup — KHÔNG PHẢI event live | Broadcast | BLANK | BLANK | Loại khỏi dữ liệu live. Replay góc sau cầu môn cho thấy #9 sút + thủ môn bay người — hỗ trợ scorer HIGH, không dùng làm frame live, không dùng đo timing dive |
| E09 | 3676–3695 | Possession nhóm, khu giữa sân, di chuyển về phía cầu môn City | Liverpool, carrier nhóm (số áo không đọc được) | BLANK cho từng đường chuyền — từng đường chuyền không đọc được chắc chắn ở 360p (người nhận, áp lực, ngữ cảnh 10s đều không đo được); không ép class | BLANK — không có kỳ vọng ghi kèm | Liverpool cầm bóng, City goal-side, không presser City trong 5m nhìn thấy được. Không có pha vào vòng cấm City nào quan sát được. sheet-101-120, f0105, f0115 |
| E10 | 3696–3710 | Khán đài — KHÔNG PHẢI event live | CĐV | BLANK | BLANK | Loại khỏi dữ liệu live. Live trong khoảng này = UNKNOWN. f0130, f0136 |
| E11 | 3715–3720 | Possession, khu giữa sân, shape dàn rộng | Liverpool, carrier nhóm (số áo không đọc được) | BLANK cho từng đường chuyền — lý do như E09 | BLANK — không có kỳ vọng ghi kèm | Liverpool vẫn cầm bóng ở 3720; City goal-side. Frame dossier goal-window-t3720 + f0145. Outcome của đợt này = UNKNOWN (đoạn cắt ở 3720, không phải kết thúc pha) |

## Những event KHÔNG có trong đoạn (ghi để khỏi tưởng là đã kiểm tra hết)

- Đường chuyền đưa bóng tới carrier City trước t=3576: BLANK — đoạn bắt đầu giữa chừng, không có frame trước 3576 trong vòng này.
- Tắc bóng / interception thành công của Liverpool trong pha bàn: KHÔNG QUAN SÁT ĐƯỢC — chaser không tắc bóng trong frame; không có pha cắt bóng nào khác nhìn thấy rõ.
- Block sút: KHÔNG QUAN SÁT ĐƯỢC — không có hậu vệ nào bước ra chặn trong frame sút.
- GK save / GK dive timing: KHÔNG QUAN SÁT ĐƯỢC ở 1fps (xem E04).
- Set-piece, ném biên, phát bóng của thủ môn trong đoạn: KHÔNG QUAN SÁT ĐƯỢC — không có frame nào cho thấy các restart này trong 3576–3720, ngoại trừ kickoff E07. Không ghi là không tồn tại.
- Chuyền cuối / tạt / căng ngang trong pha bàn: KHÔNG CÓ — pha bàn kết thúc bằng sút sau carry, không phải bằng chuyền cuối trong frame.
- Pressing trigger moment: BLANK — không có frame nào bắt đúng thời điểm kích hoạt pressing của đội nào trong đoạn.

## Ghi chú class/flag cho chat Hệ thống (không làm thay việc mapping thông số)

- Nếu chat Hệ thống muốn mapping event sang thông số, các event E01–E05 là dữ liệu đầu vào duy nhất đo được trong pha bàn; E09/E11 chỉ ở mức possession nhóm, không đủ chi tiết để mapping từng chuyền.
- Class file 61 cho E09/E11 được giữ BLANK một cách có chủ đích: gán class progression hay build-up cho từng đường chuyền mà không đọc được người nhận và áp lực sẽ vi phạm doctrine file 62 (thiếu ngữ cảnh, thiếu mẫu số).
- Flag file 54 cho E05 (bàn thắng) được giữ BLANK một cách có chủ đích: bàn thắng là outcome, không phải flag; flag chỉ có nghĩa khi có expectation để so sánh, và video không cho expectation.
