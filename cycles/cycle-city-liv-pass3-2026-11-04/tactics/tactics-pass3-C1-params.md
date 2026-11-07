☐ Not done — góc chiến thuật của hạng mục pass 3 C1 (params), chưa LAP-10X, chưa audit theo vòng, chưa QC độc lập, không ghi green_bug_free.

# Tactics pass 3 — C1: Params — mapping quan sát chiến thuật → hệ file

- Phạm vi: CHỈ chiến thuật. Bảng này ánh xạ quan sát chiến thuật của C1 sang hệ file / tầng tư duy để chat Hệ thống và ba đối chiếu — KHÔNG sửa engine, KHÔNG sửa UI, KHÔNG thay đổi định nghĩa file nào. Mọi đề xuất sửa file chỉ ghi ở dạng "đề xuất chờ ba duyệt", không tự sửa.
- Nguồn: `pass3-C1/pass3-C1-params.md` (hệ thống) + `tactics-pass3-C1.md` / `tactics-pass3-C1-players.md` / `tactics-pass3-C1-events.md` (chiến thuật, cùng thư mục).

## 1. Bảng mapping quan sát chiến thuật → hệ file

| Quan sát chiến thuật (C1) | Mapping | Giá trị / trạng thái |
|---|---|---|
| Shot-frame bàn 2, bàn 3 | File 66 (event contract: event đủ trường thời gian/phase/đội/cầu thủ/hành động/x/z/kỳ vọng/kết quả/nguồn); luật vòng 03 S1 (shot-frame là tiên quyết) | BLANK cả hai bàn — event sút không đủ trường nên không emit event sút; mọi số phụ thuộc shot-frame (L15, presser, cover) đều BLANK theo |
| Presser trực tiếp tại thời điểm sút | File 34 (pressing: chỉ presser gần nhất được đếm 1 cho một hành động; không đếm mọi presser) + L15 (sút dưới ≤1 presser trực tiếp) | BLANK cả hai bàn. Chiến thuật lưu ý: "hậu vệ kèm goal-side" ở các frame trước sút KHÔNG phải presser trực tiếp tại thời điểm sút — hai khái niệm khác nhau, không thay thế nhau |
| (a) Goal-side cover count | File 34 + bài học pass 2 (P2-1): tách (a) số goal-side khỏi (b) số ở làn sút | BLANK tại thời điểm sút cả hai bàn; mô tả định tính "nhiều áo đỏ goal-side ở frame live cuối" không được dùng làm (a) |
| (b) Lane/cover count | File 34 (cover shadow: 2+ presser phối hợp cắt đường chuyền) + L15 | BLANK tại thời điểm sút cả hai bàn; (a) cao không suy ra (b) > 0 — đây là ranh giới chiến thuật quan trọng nhất của C1: đông người sau bóng ≠ bịt được làn sút |
| Mẫu wide-to-central cả hai bàn | File 55 (formation là hàm của phase; Shape(phase)) + file 61 (vùng final → FINAL-THIRD) | Mô tả lãnh thổ/shape quan sát được: City tấn công biên → trước cầu môn; Liverpool phòng thủ cầu môn goal-side. Phase state chính thức từng đội = BLANK (không đủ shape cả đội trong frame rộng 360p); không suy state bằng phủ định |
| Đường đưa bóng cuối bàn 2 (biên phải → trước cầu môn) | File 61 (một chuyền đúng một class chính; vùng final → FINAL-THIRD; subtype keypass/cross/into-box/general) | Ứng viên: FINAL-THIRD (into-box-ứng-viên / cross-ứng-viên). Class chốt: BLANK |
| Đường đưa bóng cuối bàn 3 — đợt biên trái → cầu môn | File 61 (như trên) | Ứng viên: FINAL-THIRD (into-box / cross-ứng-viên). Class chốt: BLANK |
| Đường đưa bóng cuối bàn 3 — cú chạm cuối | File 61 + T1 phase-adjusted (chuyền ngang final-third dưới áp lực không advancing → class phase-adjusted = escape; base file 61 giữ final-third) | BLANK cả base lẫn phase-adjusted — vì đường cuối không quan sát được nên không áp T1 vào đây. T1 là quyết định đã chốt về phân loại theo phase, nhưng không có dữ liệu để áp cho cú chạm cuối bàn 3 |
| CROSS là pass hay action riêng | File 61 (cross = subtype của FINAL-THIRD) vs quyết định mở của ba (CLOSING-pass2 §5 #9) | MỞ — chiến thuật trình bày hai phía (xem file chính §3), không chọn. Câu hỏi phụ chờ ba: cross có cần quỹ đạo bay phân giải được mới tag CROSS không, hay hình học là đủ? Và nếu tách, có đếm ngược các "cross-ứng-viên" đã ghi không? |
| Scorer bàn 3 (#42) | File 66 (event scorer cần frame-proven ở mức tiếp xúc sút) + luật ăn mừng (card ăn mừng ≠ bằng chứng sút) | HIGH-theo-ăn-mừng, CHƯA frame-proven — không nâng cấp dù có thêm góc ăn mừng f23 (số "42" trên quần) |
| Scorer bàn 2 (tóc vàng buộc đuôi ngựa, "9" theo P2-5) | File 66 (như trên) | HIGH-theo-ăn-mừng, CHƯA frame-proven |
| GK bàn 2 (đứng/set tới 2806.6) và bàn 3 (đứng giơ tay tới 3153.2) | Catalog dive P2-5 §4.3 (D3/D4 = chưa quan sát) + file 67 energy (tư thế không cho vận tốc) | Dive: chưa quan sát cả hai bàn; không ghi "GK không đổ người"; thời lượng dive: BLANK (không có dive để đo). Chiến thuật không kết luận lỗi GK từ tư thế set |
| Chấm trắng trong lưới hg3 f11 | File 62 (doctrine thống kê rác: thông số có nghĩa khi qua đủ 7 test; thiếu = BLANK, không phải 0/proxy) | BLANK — chấm 2–3px không qua test phân giải + test dừng trận (play tiếp tục tới 3153.2) → không ghi ball-in-net. Đề xuất chờ ba duyệt (không tự sửa file 62): ghi thêm test dừng trận vào doctrine bên cạnh test phân giải |
| "0 cover ở frame bóng bay" (vòng 04) | File 62 + luật vòng 03 S1 | Chưa được xác nhận ở 5fps → không đưa vào L15; giữ ở trạng thái tranh chấp, chờ ba quyết (CLOSING-pass2 §5 #2). Chiến thuật giữ BLANK cho tới khi ba quyết, không tự sửa ngược phía nào |
| Tranh chấp rìa vòng cấm bàn 3 (f14–f17) | L4 micro (pha 1v1) + file 54 (cờ chỉ khi có expectation) | Outcome tranh chấp: BLANK; không có event 1v1 nào phân giải chắc outcome nên L4 = BLANK cho pha này; flag 54 = BLANK (không có expectation) |
| Tốc độ / quãng đường / pressing intensity | File 67 (energy gauge), file 34 (pressing effectiveness cần khoảng cách + thời gian) | BLANK toàn bộ (tư thế qua frame không cho tốc độ đo được; không có tracking từng frame). Chiến thuật không ghi "pressing mạnh/yếu" từ cảm giác frame |
| Phase / shape / switch | File 55 + file 87 (luật phase: hai đội không bao giờ cùng một phase state; switch phải ghi lý do + bằng chứng; §7 lý do chuyển phase) | Switch trong C1: không có switch nào quan sát được trong hg2/hg3 (cả hai cửa sổ đều là một mạch final-third → bàn thắng, không đổi mạch giữa chừng) → lý do switch = BLANK là đúng, không phải thiếu sót. Ví dụ tỉ số 4-0/3-0 phút 80 của file 87 §7 KHÔNG áp vào trận này (tỉ số/phút UNKNOWN) |
| Tỉ số / phút trận / quân số ngoài frame | File 62 (thiếu = BLANK) + luật phase 87 §7 | UNKNOWN toàn bộ — cấm suy động cơ từ tỉ số giả định |
| L0–L7 | L0 (tracking thô) → L7 (đánh giá hệ thống): xem §2 | Chỉ đạt L0 mô tả định tính và L1 event outcome (bàn thắng qua ăn mừng); L2–L7 = BLANK hoặc không áp dụng (xem §2). Chiến thuật không verdict hệ thống từ C1 |

## 2. Mapping L0–L7 chi tiết (góc chiến thuật)

| Tầng | Nội dung | Trạng thái ở C1 (chiến thuật) |
|---|---|---|
| L0 | Vị trí từng frame / tracking thô | Mô tả định tính từ frame rộng (biên phải/trái, trước cầu môn, trong cầu môn) — không có tọa độ x/z đo được → L0 số học = BLANK |
| L1 | Event (sút, chuyền, tranh chấp, bàn) | Bàn thắng (outcome) = có (qua ăn mừng); sút = BLANK; chuyền cuối = ứng viên class, không chốt; tranh chấp bàn 3 = BLANK outcome |
| L2 | Phase-conditional (theo phase) | BLANK (phase state từng đội chưa xác định đủ) — chiến thuật nhấn mạnh: không có L2 thì không được so sánh "hiệu quả tấn công biên theo phase" cho hai bàn này |
| L3 | Pressing / cover (file 34) | BLANK tại thời điểm sút (không shot-frame). Hành vi goal-side kèm biên ở các frame trước sút thuộc về mô tả, không phải L3 tại thời điểm sút |
| L4 | Micro (1v1, bóng hai, ngăn chặn từ xa, phán đoán, đường cong mệt, tag áp lực) | BLANK (không có event 1v1 nào phân giải chắc outcome — kể cả tranh chấp vòng cung bàn 3) |
| L5 | Liberation / gánh (file 53) | BLANK (không đo được đồng đội được giải thoát khỏi nhiệm vụ mặc định — ví dụ carrier biên có giải thoát được cầu thủ trung tâm khỏi kèm không là BLANK, vì đường nối = BLANK) |
| L6 | Position × Role percentile (file 52) | BLANK (không có số liệu vị trí/role đủ để xếp percentile; role ở đây chỉ là role quan sát, không phải role suy từ số; position ≠ role — vị trí trước cầu môn không suy thành role dứt điểm đã chứng minh) |
| L7 | Đánh giá hệ thống (file 57: PROCESS vs OUTCOME, tách kì vọng) | Không áp dụng — C1 chỉ phân xử bằng chứng, không verdict hệ thống; OUTCOME (bàn thắng) có, PROCESS (sút dưới áp lực nào) = BLANK. Chiến thuật không kết luận "hệ thống phòng thủ Liverpool tệ" từ 2 outcome bàn thắng mà thiếu PROCESS |

## 3. Sáu tầng tư duy — khung tổng hợp (chi tiết từng card ở file players)

| Hành động | Perception | Game-state | Style | Intent | Action | Consequence / bước tiếp theo chuẩn bị |
|---|---|---|---|---|---|---|
| City biên phải giữ bóng (bàn 2) | Bóng ở chân, hậu vệ đỏ goal-side | City final-third; tỉ số/phút UNKNOWN | Tấn công biên tới sát biên ngang | Đưa bóng vào trước cầu môn | Giữ + tiến dọc biên phải | Cầu thủ trung tâm xuất hiện trước cầu môn; đường nối = BLANK |
| City trung tâm trước cầu môn (bàn 2) | Cầu môn sau lưng, GK set, hậu vệ quanh đó | City trong vòng cấm; tỉ số/phút UNKNOWN | Chạy chỗ trung tâm đón bóng biên | Nhận bóng + dứt điểm (ứng viên) | Tư thế thấp/di chuyển f17–f24 | Bàn thắng (ăn mừng f25); người dứt điểm = BLANK |
| GK Liverpool set (bàn 2) | Bóng từ biên vào trung tâm | Liverpool phòng thủ cầu môn; tỉ số/phút UNKNOWN | GK set, dịch ngang nhỏ | Bảo vệ cầu môn (mức vai trò) | Đứng/set tới 2806.6 | Bàn thắng; dive (nếu có) = chưa quan sát |
| Hậu vệ Liverpool kèm biên phải (bàn 2) | Carrier City ở biên phải, cầu môn sau lưng | Liverpool phòng thủ biên phải; tỉ số/phút UNKNOWN | Kèm goal-side, không lao vào cướp sớm | Chặn đường vào trung tâm / ép ra biên | Di chuyển theo carrier, giữ goal-side | Bóng vẫn vào được trung tâm vòng cấm; tắc/chặn = 0 đo được |
| City biên trái giữ bóng (bàn 3) | Bóng ở chân, cầu môn trái-trên | City final-third; tỉ số/phút UNKNOWN | Tấn công biên trái vào cầu môn | Đưa bóng vào trước cầu môn | Giữ + tiến vào vòng cấm | Play tới cầu môn f10–f12; đường nối = BLANK |
| Tranh chấp vòng cung (bàn 3) | Bóng giữa cặp City–Liverpool | City final-third rìa vòng cấm; tỉ số/phút UNKNOWN | Tranh chấp 1v1 rìa vòng cấm | City: giữ/đưa vào; Liverpool: ngăn/giành (mức vai trò) | Áp sát f14–f17 | Play trong vòng cấm tới f22; outcome tranh chấp = BLANK |
| Cầu thủ City mép vòng cấm (bàn 3, f17) | Cầu môn trái, GK giơ tay, hậu vệ gần sau lưng | City mép vòng cấm; tỉ số/phút UNKNOWN | Nhận bóng mép vòng cấm đối mặt cầu môn | Dứt điểm (ứng viên) | Tư thế đối mặt cầu môn f17 | Bàn thắng (ăn mừng f23); shooter = BLANK |
| GK Liverpool đứng giơ tay (bàn 3) | Bóng trong vòng cấm, tranh chấp trung tâm | Liverpool phòng thủ cầu môn; tỉ số/phút UNKNOWN | GK set + giơ tay (tư thế) | Bảo vệ cầu môn (mức vai trò) | Đứng giơ tay f18–f22 | Bàn thắng; dive (nếu có) = chưa quan sát |
| Ăn mừng (cả hai bàn) | Bàn thắng đã xảy ra | Sau bàn thắng; tỉ số/phút UNKNOWN | — (không phải lối chơi) | Ăn mừng (không suy ngược thành sút) | Chạy ăn mừng (bàn 2: tóc vàng; bàn 3: #42) | Không suy ra scorer proven; HIGH-theo-ăn-mừng giữ nguyên |

- Nguyên tắc xuyên suốt 6 tầng: tầng game-state luôn ghi UNKNOWN cho tỉ số/phút trận; tầng style chỉ đọc từ shape/quỹ đạo trong frame, không gán triết lý HLV; tầng intent ở mức vai trò khi không thấy bóng bay (không ghi "đón sút" khi chưa phân biệt được sút/căng ngang/chuyền xuyên).

## 4. Những gì góc chiến thuật C1 làm rõ thêm cho các hạng mục khác (không quyết thay)

1. **Cho quyết L15 của ba:** L15 bàn 2 và bàn 3 đều BLANK sau 5fps — nếu ba muốn L15 cho 4 bàn thì hiện chỉ có bàn 1 và bàn 4 là có số (theo hệ thống); bàn 2 + bàn 3 là lỗ hổng có cấu trúc (cả hai đều bị cắt cảnh ăn mừng nuốt mất 0.2s quyết định), không phải do đọc ẩu. Cần replay hoặc nguồn khác mới lấp được, không phải đọc lại cùng clip.
2. **Cho quyết CROSS của ba:** bằng chứng hình học ở cả hai bàn đều ủng hộ cross-ứng-viên (biên → trước cầu môn), nhưng quỹ đạo bóng không phân giải được ở cả hai bàn — vì vậy quyết CROSS không thể dựa trên "đã thấy đường tạt rõ" mà phải dựa trên định nghĩa (cross có cần quỹ đạo bay phân giải được không, hay hình học + vị trí là đủ). Chiến thuật đặt câu hỏi này cho ba, không tự trả lời.
3. **Cho file 62 / doctrine (đề xuất chờ duyệt, không tự sửa):** chấm lưới hg3 f11 là ca kiểm chứng cho quy tắc "chấm nhỏ trong lưới không tự động thành ball-in-net" — cần thêm test dừng trận (play có dừng không) bên cạnh test phân giải.
4. **Cho catalog GK (P2-5 §4.3):** D3 (bàn 2) và D4 (bàn 3) giữ nguyên "chưa quan sát" sau khi đọc lại 5fps + crop cầu môn — không thêm dive nào, không bớt dive nào.
5. **Cho ngưỡng possession (hệ thống vs chiến thuật, chưa phân xử):** C1 là một trường hợp nữa cho thấy ngưỡng quyết định được nhãn hay không — nhưng ở C1 cả hai phía đều đồng ý presser tại thời điểm sút = BLANK; phần tranh nhau chỉ là "0 cover ở frame bóng bay". File chiến thuật này không phân xử lại ngưỡng, chỉ ghi ranh giới tranh chấp chính xác để ba phân xử.
