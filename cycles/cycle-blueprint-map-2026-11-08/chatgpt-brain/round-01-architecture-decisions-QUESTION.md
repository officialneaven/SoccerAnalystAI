# Vòng 1 — 4 quyết định kiến trúc + interaction conflict resolution

Dán NGUYÊN VĂN tin nhắn dưới đây vào đoạn chat ChatGPT "Viết giả lập bóng đá 2D" (hoặc chat mới sau khi đã dán ngữ cảnh dự phòng). Trả lời bằng tiếng Việt.

---

Tiếp tục đào sâu. Tao đưa số đo thật của engine hiện tại, mày chốt giúp 2 việc.

ENGINE HIỆN TẠI (TypeScript, vòng lặp 30Hz, decide mỗi 90 tick = 3s, snapshot 1/s; trận MU 4-2-3-1 vs Arsenal 4-2-3-1; A/B 3 seed, 5400s/trận): 12 cổng đạt / 5 trượt.
- Việt vị 14,33/trận vs cổng ≤4,5. Phân loại cờ: RETREAT_SLOW 19 + LINE_DROP 18 (37/43 cờ). Chẩn đoán đo được: cờ nổ ở LÚC KICK, khi receiver đã đứng ngoài vạch ~10m và đang chạy lùi về; kẹp flight/backstop không sửa được vì lỗi ở phía người chuyền — passer vẫn chọn receiver đang ngoài vạch. Hướng sửa đã xếp hàng: passer-side filter (L6).
- Ném biên 59/trận vs cổng [4,12]. Nguyên nhân đo được: cơ chế §3 đẩy trung vệ lên +4,46m khi build-up → mất bóng là hở → phá bóng ra biên nhiều (clearance 37,7→53,7).
- Cứu thua 63,3% vs band [63,8%, 73,8%] — trượt sát biên 0,5pp, nghi hiệu ứng mix (số sút giảm thì sút còn lại chất lượng cao hơn), chưa kết luận là lỗi cơ chế.
- Lead trung bình 6,31m vs cổng ≤6,15m. Sprint-run đúng dự báo (10,64→9,75m) nhưng jog-run TĂNG 4,32→5,11m do reselection (chọn lại target khi flight đổi) — nguyên nhân tăng jog-mean chưa xác lập, cần phân rã theo độ dài đường chuyền.
- Đứng yên 28,8% (thật 7,5%, trước đây 44,4% — đã cải nhưng vẫn xa). NOT_REACHED 10,0/trận đúng biên cổng ≤10.
- Đo từ video thật (SoccerTrack GSR, 10 phút hiệp 1): pressing thật là pre-positioning — presser ĐÃ đứng trong 5m ngay lúc receiver nhận bóng (122/141 episode mở trong 0,5s sau receipt); pressDist share thật 14,8% vs engine 38%; contain spell 105 vs episode 141 (engine không có tư thế contain); 41% episode thật có vận tốc đóng ÂM (jockey/lùi theo carrier, không lao vào).
- Hàng đợi: L8 accel ramp đang implement; L6 offside passer-side filter; L7 pressing gate; L9 Inspire (đồng đội phản ứng theo playstyle của carrier); L10 game-state machine 2 lớp.

CÂU HỎI 1 — 4 quyết định kiến trúc cần chốt trước khi code trong blueprint của mày: với engine và số đo trên, mày chốt từng quyết định thế nào, chọn phương án nào và VÌ SAO (gắn với cổng trượt cụ thể nào)? Quyết định nào nếu chốt sai sẽ phá cổng nào trong A/B trên?

CÂU HỎI 2 — Interaction conflict resolution: khi 2 cầu thủ cùng muốn 1 thứ (2 đồng đội cùng chạy vào 1 lane / 2 người cùng lao tới 1 bóng lỏng / passer và receiver 'tranh' quyền quyết định điểm đến), ai thắng và theo cơ chế nào — deterministic theo luật cứng, hay utility score, hay priority queue? Cho ví dụ cụ thể áp vào 2 ca đo được của tao: (a) receiver ngoài vạch lúc kick — ai phải 'thắng' trong xung đột giữa 'passer muốn chuyền' vs 'receiver phải né việt vị'? (b) 2 đồng đội cùng chạy vào 1 lane — cơ chế nào khiến 1 người nhường mà không đứng chôn chân? Trả lời chi tiết, đừng chung chung.
