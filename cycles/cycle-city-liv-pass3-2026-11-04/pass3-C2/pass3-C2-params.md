# Pass 3 — C2: Params mapping (cửa sổ W5 3000–3005)

- Mọi mapping dưới đây chỉ nối **quan sát đã có** tới tầng/hệ thống tương ứng; chỗ nào chưa đo được thì ghi BLANK, không bịa số để lấp mapping. Số file (29–73) và tầng L0–L7 được nhắc theo tên hệ thống trong lệnh hạng mục; nội dung chi tiết từng file không được trích dẫn lại ở đây vì hạng mục này không mở lại toàn bộ file — chỉ ghi quan sát này sẽ "đi vào" đâu và còn thiếu gì để tính được.
- Tỉ số chung cuộc: UNKNOWN. Phút trận: UNKNOWN.

## 1. Bảng mapping quan sát → hệ thống

| Quan sát (frame, danh nghĩa) | Đi vào hệ thống | Giá trị / trạng thái |
|---|---|---|
| Bóng giữa sân 3000–3005, không carrier xác định (f_0007–f_0017; crop mid f_0015–f_0017) | Event contract / tầng dữ liệu vào (đầu vào L0: vị trí bóng + cầu thủ theo frame) | Vị trí bóng: "giữa sân, trôi phải màn hình" (định tính); tọa độ x/z số: BLANK (không có tracking số ở 360p). Carrier: BLANK. Không đưa bóng này vào DB thật dưới dạng "bóng ở biên phải" — dossier cũ sai điểm này. |
| Cặp tiền cảnh sát nhau 3004.0 rồi phân kỳ 3004.5–3005.0 (f_0015_fg → f_0016_fg → f_0017_fg) | L0–L1 (chuyển động tương đối) → L4 micro (chạy chỗ / tách người) nếu hệ thống có tầng đó | Chuyển động tương đối: phân kỳ (giãn ra), không phải thu hẹp. Khoảng cách tuyệt đối (mét): BLANK. Không tính thành "chase distance closed" ở bất kỳ tầng nào. |
| Không có cặp carrier–chaser nào đạt S1 | Flag 54 (cờ kỳ vọng) | **Không sinh flag nào.** Flag chỉ sinh khi có kỳ vọng kèm theo (outcome ≥ expectation); ở đây không có carrier nên không có expectation cho chaser, và không có outcome chase nào để đối chiếu. Mọi flag chase/pressing cho W5 đều BLANK, không phải 0. |
| Không quan sát được đường chuyền phân class nào trong cửa sổ | Class 61 (6 class chuyền; pressEscape là FLAG, không phải class) | Class: BLANK cho toàn cửa sổ. Không gán bóng trôi giữa sân thành build-up / progression / final-third — người chuyền, người nhận, và tính advancing đều không phân giải được. Không ghi pressEscape (cần pressing + sân nhà + không advancing — không đủ điều kiện quan sát). |
| Không có pressing episode (không carrier + không người áp sát thu hẹp) | Pressing 34 | Không tính pressing episode nào cho W5. Không ghi presser/cover cho cửa sổ này. |
| Đội hình hai đội trong shot wide (đứng/chạy nhẹ quanh vòng tròn, trôi phải màn hình) | Shape 55 (formation là hàm của phase; shape theo phase) | Shape: chỉ ghi định tính "khối cầu thủ quanh vòng tròn giữa sân, trôi phải màn hình". Phase state từng đội: BLANK — hạng mục này không gán phase, và theo luật phase không suy phase đội này từ đội kia. Không map 4-2-3-1 hay bất kỳ sơ đồ nào từ shot này. |
| Không có thủ môn tham gia diễn biến nào trong cửa sổ | GK (tầng thủ môn) | GK: BLANK / không liên quan. Không ghi hành động GK nào. |
| Sprint tiền cảnh của R-FG 3003–3007.5 | Energy (thể lực / cường độ chạy) | Định tính: sprint (tư thế sải dài, tăng tốc vượt lên). Số liệu: tốc độ (km/h), quãng đường (m), hao thể lực: BLANK — 360p không cho số tuyệt đối; không quy đổi ước lượng thị giác thành số năng lượng. |
| Tư thế giống chase ở f3004–f3005 theo P2-4 | Đối chiếu vòng 08 S1 (tiêu chí chase) | Đã phân xử xong: (a) KHÔNG ĐẠT, (b) KHÔNG ĐẠT theo nghĩa chase, (c) KHÔNG ĐẠT (phân kỳ). Kết quả đi vào hồ sơ W5 với nhãn mới: "chạy song song rồi phân kỳ", không phải chase. |
| Board quảng cáo "betway" trong mọi frame | (Loại khỏi dữ liệu) | Không phải dữ liệu trận đấu; không map vào bất kỳ tầng số liệu nào. |

## 2. Sáu tầng tư duy (perception → game-state → style → intent → action → consequence) — cho hành động chính: sprint tiền cảnh của R-FG

| Tầng | Nội dung (chỉ điều quan sát/suy luận có căn cứ frame; còn lại BLANK) |
|---|---|
| 1. Perception (nhận thức) | Làn trước mặt trống; khối bóng và cầu thủ đang trôi phải màn hình; cầu thủ xanh da trời ở sát bên lúc 3004.0 rồi tụt lại sau. |
| 2. Game-state (trạng thái trận đấu) | Tỉ số: UNKNOWN. Phút trận: UNKNOWN. Phase đội: BLANK (không gán). Do đó không suy động cơ từ game-state. |
| 3. Style (lối chơi) | BLANK — một pha sprint đơn lẻ không đủ để gán style đội hay style cá nhân. |
| 4. Intent (ý đồ quan sát được) | Chạy trước tới vị trí mới ở phải màn hình (đọc từ hướng chạy + làn trống). KHÔNG phải ý đồ "đuổi carrier" — không có carrier trong làn của anh ta, và anh ta vượt lên trước chứ không đuổi từ phía sau. |
| 5. Action (hành động) | Sprint phải màn hình 3003–3007.5, tăng tốc rõ ở 3004.5, bỏ xa cầu thủ xanh da trời ở 3005.0. Không bóng ở chân. |
| 6. Consequence (hậu quả) | Tạo khoảng tách (separation) với cầu thủ xanh da trời tiền cảnh; có mặt trước ở làn phải màn hình. Hậu quả với bóng (nhận bóng / tạo cơ hội): BLANK — bóng không tới chân anh ta trong cửa sổ. |

Sáu tầng cho hai hành động phụ (ngắn gọn, cùng luật BLANK):

- **C-FG tụt lại (3004.5–3005.0):** perception: R-FG tăng tốc vượt lên; game-state: UNKNOWN; style: BLANK; intent: BLANK (không phân biệt được "không muốn đuổi" với "không đuổi kịp" từ frame); action: chạy cùng hướng với tốc độ thấp hơn, tụt lại sau-trái; consequence: khoảng cách giãn ra, cặp tách ra.
- **R-MID tiếp cận bóng rời (3005.0):** perception: bóng rời ngay trước hướng di chuyển; game-state: UNKNOWN; style: BLANK; intent: tiếp cận để xử lý bóng; action: sải bước tới bóng; consequence: BLANK (outcome chưa xảy ra trong cửa sổ).

## 3. § bổ sung

- **Chống cherry-pick (ghi rõ để QC sau kiểm tra lại):** đoạn thu hẹp 3003.0→3004.0 của cặp tiền cảnh KHÔNG được trích riêng làm bằng chứng (c), vì (i) đối tượng không phải carrier, (ii) diễn biến ngay sau đó đảo chiều thành phân kỳ. Một episode chase cần thu hẹp bền vững hướng tới carrier — ở đây không có.
- **Giới hạn 360p (ghi rõ để không ai nâng cấp số liệu sau này):** mọi "khoảng cách" trong báo cáo này đều là ước lượng thị giác tương đối (sát nhau / giãn ra / vài thân người), không phải mét. Ai cần số mét phải có tracking số hoặc video độ phân giải cao hơn — không quy đổi từ 360p.
- **Không lan sang hạng mục khác:** báo cáo này không thay đổi nhãn W7, không chốt carrier W4, không quyết switch 3720, không quyết CROSS hay scorer. Các file pass 2 và CYCLE.md không bị sửa (lệnh hạng mục cấm sửa ngoài thư mục pass3-C2; việc cập nhật INDEX.md thuộc về parent, không làm ở đây).
- **File nguồn trong thư mục hạng mục:** `frames_2fps/` (22 frame), `frames_5fps/` (15 frame), `crops/` (10 crop), `tiles/` (2 sheet) + 4 file .md của hạng mục này.
