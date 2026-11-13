# Vòng 5 — Mean-lead + NOT_REACHED (cơ chế, không tuning số)

Dán NGUYÊN VĂN tin nhắn dưới đây vào đoạn chat (tiếp tục mạch vòng 1–4). Trả lời bằng tiếng Việt, chi tiết, gắn với số đo tao đưa, đừng chung chung.

---

Vòng 5: lead (điểm đến của bóng so với receiver) + NOT_REACHED (receiver không tới được điểm đến). Đây là cổng trượt mà chẩn đoán của tao DỪNG ở "chưa xác lập nguyên nhân" — tao cần cơ chế, không cần chỉnh số.

- Mean lead (chuyền thành công) 6,31m vs cổng ≤6,15m. Phân rã: sprint-run lead ĐÚNG dự báo (10,64→9,75m, damping hai pha làm đúng việc); nhưng jog-run lead TĂNG 4,32→5,11m (+0,79m) và share jog tăng 49,9%→58,7% — reselection (chọn lại target khi flight đổi) ăn hết hiệu ứng damping. Dự báo ban đầu chỉ lường reselection +0,13m, thực tế +0,31–0,39m. Nguyên nhân tăng jog-mean CHƯA xác lập: có thể do §2 ép passer chọn target lateral/xa hơn → pass dài hơn → lead dài hơn; hoặc do extra time ở jog phase. Chưa đo breakdown theo độ dài đường chuyền.
- NOT_REACHED (receiver không tới điểm đến của bóng): 0 → 7,3 → 10,0/trận qua các bước §1/§2/§3, đúng biên cổng ≤10. Breakdown theo runSpeed CHƯA đo.
- Bối cảnh: lead damping hai pha của tao là hàm theo flight; nhưng trong trận live, tập flight ĐỔI (target khác, mix khác) nên dự báo tính trên flight cũ không áp được. Receiver displacement median ~5,2m (thật ~2,3m): người nhận engine chạy quá xa.
- Tốc độ: engine hiện 3 nấc rời rạc walk/jog/sprint, tốc độ đạt ngay trong 1 tick, không có ramp tăng tốc (L8 accel ramp đang implement: tăng tốc theo FM acceleration, tách khỏi tốc độ tối đa).

CÂU HỎI:
1. Lead của một đường chuyền nên được tính từ cái gì — vị trí receiver LÚC KICK + vận tốc hiện tại của họ, hay vị trí DỰ ĐOÁN khi bóng tới + khả năng tăng tốc của họ? Jog-run lead tăng trong khi sprint-run lead giảm, theo mày, nói lên điều gì về hàm lead: có phải hàm lead đang "đoán" receiver chạy nhanh hơn thực tế ở pha jog (vì không có ramp tăng tốc, model tưởng receiver đạt tốc độ jog ngay lập tức)?
2. Reselection: khi nào thì "chọn lại target giữa flight" là đúng (bóng đổi hướng vì bị chặn? receiver đổi ý?), và khi nào là lỗi (passer chọn target mới chỉ vì target cũ không còn đẹp)? Có nên CẤM reselection sau một thời điểm nhất định trong flight (commit point), hay reselection phải đi kèm điều kiện (vd: chỉ khi target mới tốt hơn hẳn + còn đủ thời gian bay)?
3. NOT_REACHED: receiver không tới điểm đến — lỗi ở phía nào: (a) lead tính quá xa so với khả năng chạy tới của receiver trong thời gian bóng bay; (b) receiver bắt đầu chạy quá muộn (không dự đoán trước); (c) receiver chọn tốc độ sai (jog trong khi cần sprint)? Với mỗi khả năng, đo bằng chỉ số nào để phân biệt (vd: khoảng cách còn thiếu lúc bóng tới đất, thời điểm receiver bắt đầu chạy so với lúc kick, runSpeed đã chọn)? Và cơ chế sửa cho từng khả năng là gì — KHÔNG phải chỉnh số lead, mà là đổi cơ chế tính/chọn?
4. Pass dài vs pass ngắn: nếu breakdown theo độ dài đường chuyền cho thấy pass dài là nguồn chính của lead tăng + NOT_REACHED, thì cơ chế nào khiến passer CHỌN pass dài — có phải vì không có option ngắn tốt (đồng đội không chạy chỗ mở lane), hay vì utility của pass dài đang được tính quá cao? Trả lời theo hướng cơ chế, không phải "giảm trọng số pass dài".
