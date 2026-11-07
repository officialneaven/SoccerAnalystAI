# Goal2Goat — UI tham khảo (ghi chú từ thread soccergaming.com)

Nguồn: thread "Goal2Goat — Free browser football management game" (Football Manager
Forum, soccergaming.com), 1 bài duy nhất của tiopops, đăng 01/09/2026.
Đọc ngày 31/10/2026, chế độ chỉ đọc. LƯU Ý: bài viết KHÔNG có link chơi game —
chỉ có 5 ảnh chụp màn hình đính kèm. Vì vậy đây là tham khảo giao diện qua ảnh
và mô tả, chưa chơi trực tiếp được từ thread này.

## Game là gì (ngắn gọn)
- Game quản lý bóng đá miễn phí trên trình duyệt, đang phát triển.
- Chế độ chính "Liga Manager": một mùa giải đủ 38 vòng, CLB thật hoặc tự tạo,
  đội hình do game sinh ra.
- Quản lý ban kỹ thuật: y tế, bảo trì/an ninh, tổng giám đốc, giám đốc thể thao,
  HLV thể lực — mỗi người có "mission cards" theo xúc xắc + cây kỹ năng.
- Luật thực tế: tích lũy thẻ vàng thì treo giò, phải xoay tua; chấn thương có
  thời gian hồi phục thật, y tế rút ngắn được.
- Quản lý sân + CĐV: an ninh, hài lòng, khán giả đều quan trọng.
- Hệ roguelike theo tuần: mỗi tuần chọn 1 nhánh (training, rest, scouting,
  friendlies, media, tactics), hệ quả thật (thể lực, tinh thần, nguy cơ chấn
  thương) + thưởng theo tầng mở khóa dần.
- Miễn phí, không paywall; đăng ký chỉ để giữ tiến trình lâu dài.
- Ngôn ngữ: Tây Ban Nha, Anh, Bồ Đào Nha, Pháp, Đức, Ý.
- Chế độ phụ "Copa Leyendas": đội hình trong mơ từ huyền thoại các ĐTQG.

## Các màn hình giao diện (theo 5 ảnh chụp, ví dụ Valencia CF)
1. Quản lý đội hình (squad management)
   - Danh sách STARTING XI kèm chỉ số theo cột: POR, DEF, ATT, PAC, SHO, PAS;
     danh sách dự bị; nút PLAY màu vàng + MANAGER MODE.
   - Sơ đồ chiến thuật trên mặt sân: nút tròn cầu thủ kèm chỉ số (56, 57, 65,
     97, 60, 65, 35, 72, 51, 58, 42...).
   - Menu chọn đội hình: 4-3-3, 4-4-2, 4-2-3-1, 3-5-2, 4-5-1 + thanh trượt
     Offensive – Standard – Defensive; "TEAM PROFILE 65".
2. Panel đối thủ tiếp theo + điều kiện sân
   - "NEXT OPPONENT" (ví dụ Real Oviedo, rating 59).
   - "THEIR PITCH CONDITION": attack, defense, pace, physical, passing,
     technique dạng thanh chỉ số.
   - Lịch thi đấu dạng lưới tháng (ví dụ OCTUBRE 2027).
3. Panel ban kỹ thuật (staff)
   - Thẻ General Manager, Sporting Director, Medical Staff, Fitness Coach,
     Maintenance & Security — mỗi thẻ có ảnh chân dung + mô tả nhiệm vụ
     (ví dụ y tế: "Prevents, diagnoses and treats player injuries").
4. Màn hình xem trận trực tiếp ("live match visor")
   - Tỉ số 2 đội kèm logo (Valencia CF 0–0 Real Oviedo), điều kiện thời tiết
     ("Extreme heat"), nút "GIRO TÁCTICO 5".
   - Sơ đồ sân với chấm tròn cầu thủ 2 đội kèm tên; dòng bình luận trực tiếp;
     nút "SPEED 1X" và "END AND SHOW RESULTS".
   - Có chế độ mô phỏng nhanh nếu ít thời gian; hiệu ứng thời tiết + momentum.
5. Họp báo trước trận ("PRESS CONFERENCE – BEFORE THE MATCH")
   - Ảnh HLV ngồi bàn họp báo có logo GOAL2GOAT; câu hỏi báo chí + 3 lựa chọn
     trả lời gắn tính cách: Ambitious / Cautious / Realistic.
   - Phía sau là thanh trạng thái đội: Physical form, Injury risk, Morale, Fans.
6. Fixtures + cây nhánh roguelike theo tuần
   - Thanh trạng thái đội + sơ đồ cây nhánh (node map) thể hiện lựa chọn tuần.
   - Thanh điều hướng trên cùng: SUPPORT G2G / ACCOUNT, DASHBOARD,
     TICKETS 2/2, ROSTER.

## Điểm đáng mượn cho UI của mình
- Sơ đồ sân với nút tròn cầu thủ + chỉ số ngay trên sân (giống hướng viewer
  của mình nhưng thêm chỉ số vào node).
- Panel đối thủ tiếp theo + thanh chỉ số điều kiện sân (đọc nhanh sức mạnh
  đối thủ trước trận).
- Thanh trạng thái đội luôn hiện (thể lực, nguy cơ chấn thương, tinh thần, CĐV)
  — khớp với gauge năng lượng 4 trạng thái mình đang làm.
- Màn hình xem trận: tỉ số + thời tiết + bình luận trực tiếp + nút tốc độ +
  nút kết thúc xem kết quả (đúng các control demo timeline đang cần).
- Họp báo với lựa chọn trả lời gắn tính cách (ý tưởng cho phần tương tác
  quản lý về sau, chưa phải việc hiện tại).

## Giới hạn
- Chưa có link chơi game trong thread; muốn chơi thử phải tìm link ngoài thread
  này (chưa tìm).
- Ảnh giao diện toàn tiếng Tây Ban Nha; tên nút/label dịch lại khi mượn.
