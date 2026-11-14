# Vòng 3 — Pressing triggers + contain (gắn L7)

Dán NGUYÊN VĂN tin nhắn dưới đây vào đoạn chat (tiếp tục mạch vòng 1–2). Trả lời bằng tiếng Việt, chi tiết, gắn với số đo tao đưa, đừng chung chung.

---

Vòng 3: pressing. Tao đã đo pressing thật từ tracking SoccerTrack (trận đại học/amateur, 10 phút hiệp 1, 22 cầu thủ đủ, 141 episode) và so với engine. Kết quả đảo ngược kỳ vọng cũ của tao:

- Tần suất KHÔNG phải gap: press events 10m/phút thật 16,0 vs engine 17,8 (~bằng); episode/hậu vệ/trận thật 180,9 vs engine 143,3 (thật NHIỀU hơn 26%).
- Gap lớn nhất là CƠ CHẾ: pressDist share (quãng đường hậu vệ di chuyển trong 25m quanh carrier) thật 14,8% vs engine 38% — hậu vệ engine bị hút về bóng, hậu vệ thật giữ vị trí ngoài bán kính phần lớn thời gian.
- Press thật là PRE-POSITIONING: 122/141 episode (87%) mở trong 0,5s sau khi carrier được xác lập — presser ĐÃ đứng trong 5m ngay lúc receiver nhận bóng, áp lực có ngay tại receipt, không xây dựng dần trong 2–3s. Carrier lúc mở episode đang chạy (median 3,36 m/s), chỉ 6/141 đứng yên.
- Contain là tư thế riêng, gần nhiều bằng press: 105 containment spell (goal-side, band 5–15m, ≥1s, không bao giờ vào <5m) vs 141 episode; contain phối hợp cả đội (75% coordinated vs episode chỉ 40%). Engine KHÔNG có tư thế contain — hậu vệ hoặc đang press, hoặc đứng neo.
- Jockey: 41% episode thật có vận tốc đóng ÂM (median 0,16 m/s) — hậu vệ lùi theo carrier thay vì lao vào; chỉ 59,6% episode là "committed" (vận tốc đóng ≥1 m/s hoặc vào <1,5m). Engine: presser sprint khi gần carrier — luôn đóng vào, không có jockey.
- Outcome: ép chuyền 30%, regain 42% (một nửa regain là nhặt bóng lỏng, không có tắc bóng/chặn bóng nào được ghi nhận), beaten 20%. Solo press (60%) → ép chuyền + tự giành; coordinated press → ĐỒNG ĐỘI nhặt bóng. Trigger KHÔNG chọn lọc theo zone (đều 3 thirds), KHÔNG chủ yếu nhắm carrier cô lập (chỉ 17%), cover sau lưng presser chỉ 57%.
- Bóng lỏng thật sự rất nhiều: 39% possession kết thúc bằng bóng lỏng không có event nào — engine thì mọi đổi quyền đều qua event (pass/tackle/shot).

CÂU HỎI:
1. Nếu trigger KHÔNG phải zone, KHÔNG phải carrier cô lập, KHÔNG phải có cover — vậy trigger pressing thật là gì? "Presser đã đứng sẵn tại receipt" có nghĩa là pressing được QUYẾT ĐỊNH TRƯỚC khi bóng tới (từ vị trí + đọc tình huống), chứ không phải phản ứng sau khi nhận bóng? Mày thiết kế trigger gate như thế nào từ các biến: vị trí presser lúc bóng bay tới, hướng mặt, tốc độ carrier, số hậu vệ quanh bóng?
2. Làm sao phân biệt pressing thật với "đứng gần" trong engine — tức là định nghĩa đo được nào tách được episode press (có ý đồ) khỏi việc 2 cầu thủ tình cờ ở gần nhau? Ngưỡng 5m của file 34 có nên giữ, hay đổi sang ngưỡng định tính (số frame + số người + hướng di chuyển)?
3. Contain nên là một STATE riêng trong state machine của hậu vệ (goal-side, giữ khoảng 5–15m, không lao vào) hay chỉ là "press với vận tốc đóng ≈ 0"? Khi nào một hậu vệ chuyển từ contain sang press, và khi nào từ press lùi về contain (jockey)? Cho điều kiện chuyển state cụ thể.
4. Bóng lỏng: engine tao thiếu hoàn toàn khái niệm "bóng lỏng rồi đội pressing nhặt" (mọi đổi quyền qua event). Mày đề xuất cơ chế nào để bóng có trạng thái "loose" sau chạm lỗi/tranh chấp, và ai được quyền nhặt — có cần tranh chấp 50/50 không, hay người gần nhất + hướng mặt tốt nhất thắng?
