# Tactics pass 3 — C2: Player cards chiến thuật (cửa sổ W5 3000–3005)

- **Trạng thái:** ☐ Not done — chưa LAP-10X, chưa audit theo vòng, chưa QC độc lập, không ghi green_bug_free.
- **Phạm vi:** CHỈ góc chiến thuật của C2. KHÔNG sửa engine/UI, KHÔNG làm thay phần thông số của chat Hệ thống.
- **Nguồn:** video như `tactics-pass3-C2.md` (5628s, 640×360, KHÔNG scorebug, KHÔNG đồng hồ); thời gian video danh nghĩa, dung sai seek ±1–3s. Tỉ số chung cuộc: UNKNOWN. Phút trận: UNKNOWN.
- **Định danh:** đỏ = Liverpool, xanh da trời = Man City (theo cặp đấu của file video). Mọi số áo trong cửa sổ này đều **số áo không đọc được** (lưng áo không phân giải chắc ở bất kỳ crop nào của pass3-C2) — không đoán tên, không gán số áo. Các mã R-FG / C-FG / R-MID / C-MID giữ nguyên từ `pass3-C2-players.md` để đối chiếu hai bên, chỉ bổ sung góc chiến thuật.
- **Luật ghi mỗi card:** role + vị trí + hành động nhìn thấy; lý do quan sát được + bước tiếp theo nó chuẩn bị + lối chơi nó phục vụ (luật ba 2026-11-03); phần nào không đủ căn cứ ghi BLANK. Game-state UNKNOWN ghi rõ, cấm suy động cơ từ tỉ số giả định.

## Card 1 — R-FG: Cầu thủ đỏ, làn tiền cảnh (người chạy song song rồi vượt lên)

- **Role + vị trí nhìn thấy:** cầu thủ chạy chỗ ở làn tiền cảnh (làn gần camera nhất), chạy phải màn hình. Vai trò tuyến cụ thể (hậu vệ / tiền vệ / tiền đạo, biên hay trung lộ) = BLANK — shot wide 360p không phân giải được tuyến của anh ta, và không được suy tuyến từ làn tiền cảnh.
- **Số áo:** số áo không đọc được. **Tên:** BLANK.
- **Điều thấy:** 3003.0 ở phía trước-trái so với C-FG; 3004.0 chạy song song sát bên C-FG; 3004.5 tăng tốc vượt lên phía trước-phải; 3005.0 sprint ở hẳn phía trước-phải, bỏ xa C-FG; 3005.5–3007.5 (phần nới) tiếp tục sprint phải màn hình một mình ở làn tiền cảnh, tới mép phải khung hình. Không có bóng ở chân trong bất kỳ frame nào.
- **Góc chiến thuật:** đây là **off-ball run về phía trước** — chạy tới không gian trống phía trước, không phải chase (không có carrier trong làn), không phải pressing (không có mục tiêu tranh chấp), không phải thắng 1v1 (không có bóng, không có duel).
- **Lý do quan sát được:** làn trước mặt trống, khối bóng trôi cùng hướng phải màn hình — chạy trước tới vị trí mới.
- **Bước tiếp theo nó chuẩn bị:** có mặt ở khu vực phải màn hình trước/trong khi bóng tới đó. Hành động cụ thể sau 3007.5 (nhận bóng / tiếp tục chạy / dừng lại): BLANK.
- **Lối chơi nó phục vụ:** BLANK — một pha sprint đơn lẻ không đủ để gán lối chơi đội; không suy thành phản công, overlap hay xâm nhập khi bóng chưa tới chân anh ta và chưa có bằng chứng chuyển trạng thái.
- **Điều KHÔNG được ghi cho card này:** không ghi "đuổi theo City", không ghi "bỏ lại hậu vệ City" (không có duel), không ghi "chạy phản công".

## Card 2 — C-FG: Cầu thủ xanh da trời, làn tiền cảnh (người chạy cùng rồi tụt lại)

- **Role + vị trí nhìn thấy:** cầu thủ chạy cùng làn tiền cảnh, ban đầu chạy cùng hướng với R-FG. Vai trò tuyến cụ thể = BLANK (lý do như Card 1).
- **Số áo:** số áo không đọc được. **Tên:** BLANK.
- **Điều thấy:** 3003.0–3003.5 ở phía sau-phải so với R-FG; 3004.0 chạy song song sát bên R-FG; 3004.5 tụt lại phía sau-trái khi R-FG tăng tốc; 3005.0 ở hẳn phía sau-trái, khoảng cách với R-FG đã giãn rõ; sau 3005.5 không còn chạy sát R-FG. Không có bóng ở chân trong bất kỳ frame nào.
- **Góc chiến thuật:** trong làn này, anh ta **không duy trì cự ly bám sát** sau 3004.0. Đây là mô tả chuyển động — không phải kết luận phòng ngự.
- **Lý do quan sát được:** tốc độ tương đối thấp hơn R-FG sau 3004.0 (số km/h: BLANK). Ý đồ đằng sau tốc độ đó — "không muốn đuổi" vs "không đuổi kịp" vs "giữ vị trí / tiết kiệm sức" — đều BLANK, không suy ý đồ từ tốc độ tương đối.
- **Bước tiếp theo nó chuẩn bị:** BLANK (không quan sát được trong cửa sổ chính ngoài việc tụt lại).
- **Lối chơi nó phục vụ:** BLANK. Đặc biệt: không ghi anh ta là "người bị vượt mặt" (không có duel), không ghi City "phòng ngự lỏng" từ một cặp chạy đơn lẻ, không ghi anh ta là presser hay cover cho bất kỳ pha pressing nào (không có pressing episode trong cửa sổ).
- **Điểm chiến thuật đáng giữ:** sự vắng mặt của phản ứng áp sát khi R-FG tăng tốc — dữ kiện cộng dồn cho câu hỏi "phản ứng sau chuyển trạng thái trong trận này có phải lúc nào cũng là press ngay không", chưa phải kết luận về lối chơi City.

## Card 3 — R-MID: Cầu thủ đỏ, giữa sân (người tiếp cận bóng rời)

- **Role + vị trí nhìn thấy:** cầu thủ giữa sân, gần bóng nhất ở cuối cửa sổ chính. Vai trò tuyến cụ thể = BLANK.
- **Số áo:** số áo không đọc được. **Tên:** BLANK.
- **Điều thấy:** 3004.0 ở bên phải bóng rời, cách bóng; 3004.5 ở gần bóng hơn nhưng bóng vẫn không ở chân; 3005.0 sải bước ngay bên phải bóng rời, tư thế tiếp cận bóng. Không có cầu thủ nào đuổi sau lưng anh ta thu hẹp khoảng cách trong các frame này.
- **Góc chiến thuật:** **tiếp cận bóng rời (loose-ball approach)** — hành động thu hồi / xử lý bóng rời, chưa phải chuyền, chưa phải carry, chưa phải tranh chấp (không có đối thủ tranh bóng đó trong frame). **Carrier hay không: KHÔNG được xác nhận là carrier** — bóng chưa phân giải chắc ở chân anh ta.
- **Lý do quan sát được:** bóng rời nằm ngay trước hướng di chuyển — tiếp cận để xử lý bóng.
- **Bước tiếp theo nó chuẩn bị:** chạm đầu tiên / khống chế / chuyền — BLANK (chưa xảy ra trong cửa sổ chính; không suy outcome).
- **Lối chơi nó phục vụ:** BLANK.
- **Cảnh báo gộp làn:** card này là cầu thủ đỏ KHÁC với R-FG (làn khác nhau, hành động khác nhau). Không được gộp hai card thành một câu chuyện "đỏ đuổi bóng rồi sprint lên" — không có bằng chứng nối hai hành động thành một pha phối hợp.

## Card 4 — C-MID: Cầu thủ xanh da trời, giữa sân (gần bóng rời)

- **Role + vị trí nhìn thấy:** cầu thủ giữa sân đứng gần bóng rời ở 3004.0–3005.0. Vai trò tuyến cụ thể = BLANK.
- **Số áo:** số áo không đọc được. **Tên:** BLANK.
- **Điều thấy:** 3004.0 đứng ở giữa vùng crop bóng, cách bóng; 3004.5–3005.0 vẫn ở quanh vùng bóng nhưng không có bóng ở chân, không đuổi theo R-MID từ phía sau.
- **Góc chiến thuật:** hiện diện quanh bóng rời nhưng **không áp sát thu hẹp** về phía R-MID, không tạo thành cặp tranh chấp với R-MID trong frame đã đọc. Không ghi anh ta là presser, cover hay người kèm của R-MID — không có bằng chứng vai trò kèm người.
- **Lý do quan sát được:** BLANK — không đủ frame phân giải để ghi lý do cho cầu thủ này ngoài việc anh ta ở quanh bóng.
- **Bước tiếp theo nó chuẩn bị:** BLANK.
- **Lối chơi nó phục vụ:** BLANK.

## Card 5 — REF: Trọng tài (áo đen, giữa sân)

- **Role nhìn thấy:** trọng tài, di chuyển nhẹ quanh vòng tròn giữa sân trong 3000–3005.
- **Số áo:** không áp dụng. **Tên:** BLANK.
- **Góc chiến thuật:** không áp dụng — không phải cầu thủ, không tham gia cặp tiền cảnh, không phải carrier/chaser. Ghi card này chỉ để tránh nhầm trọng tài thành cầu thủ trong các frame đông người quanh vòng tròn giữa sân.

## Card 6 — Các cầu thủ còn lại trong khung hình (cả hai đội)

- **Role + vị trí nhìn thấy:** các cầu thủ đứng/chạy nhẹ quanh vòng tròn giữa sân và phía phải màn hình, giữ vị trí đội hình, toàn khối trôi phải màn hình.
- **Số áo:** số áo không đọc được. **Tên:** BLANK.
- **Điều thấy:** không có cặp carrier–chaser nào khác xác định được trong 3000–3005; không có pha tranh chấp, tắc bóng, sút hay pressing episode nào trong cửa sổ chính.
- **Góc chiến thuật:** khối này **không cho thấy một hàng pressing dâng lên, cũng không cho thấy một khối lùi sâu co cụm** (vòng cấm ngoài frame trong cửa sổ chính nên không xác định được goal-side hay độ sâu block). Đọc ở mức mô tả hình ảnh: khối giữa sân trôi phải màn hình. Phase state, shape có tên (low/compact/containment/block) và lối chơi đội suy từ khối này = BLANK cho từng người và cho cả khối.
- **Lý do / bước tiếp theo / lối chơi:** BLANK cho từng người (không phân giải cá nhân ở 360p).
