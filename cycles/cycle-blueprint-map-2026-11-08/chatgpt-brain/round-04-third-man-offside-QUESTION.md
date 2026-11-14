# Vòng 4 — Third-man run timing + offside passer-side filter (gắn L6)

Dán NGUYÊN VĂN tin nhắn dưới đây vào đoạn chat (tiếp tục mạch vòng 1–3). Trả lời bằng tiếng Việt, chi tiết, gắn với số đo tao đưa, đừng chung chung.

---

Vòng 4: third-man run + việt vị phía người chuyền. Engine tao đang kẹt ở đúng chỗ này, và tài liệu nội bộ của tao còn MÂU THUẪN chưa giải được:

- Việt vị 14,33/trận vs cổng ≤4,5. Cờ RETREAT_SLOW 19 + LINE_DROP 18: receiver đã ngoài vạch ~10m LÚC KICK và đang chạy lùi về, nhưng passer vẫn chọn họ làm target. Kẹp flight/backstop vô dụng vì lỗi ở phía người chuyền. Hướng sửa đã xếp hàng (L6): passer-side filter — passer không chọn receiver đang ngoài vạch, + việt vị deterministic (bỏ RNG 25% hiện tại, thổi 100% khi đủ điều kiện).
- Mâu thuẫn E-3 trong tài liệu của tao: một nguồn khẳng định "third-man bắt đầu chạy khi bóng tới chân người thứ hai" như một luật chắc chắn, nguồn còn lại ghi timing này là BLANK (chưa đo được). Mâu thuẫn E-1: chạy bắt đầu sau "eye contact" với người chuyền, hay khi "lane mở"? Mâu thuẫn E-2: late runner bắt đầu khi tiền đạo "đã nhận bóng" hay khi tiền đạo "giữ bóng chắc" (held firm)?
- Câu hỏi mở Q5: cửa sổ transition đo counter-press là 5s (file 61) hay 10s? Chưa có đáp án.
- Bối cảnh khác: đồng đội chạy chỗ nhưng chỉ 2/30 lượt chạy kết thúc thoáng (open); 13/30 chạy lên nhưng bị bám theo; 4/30 chạy theo bóng làm chật carrier. Engine không có model giữ bề rộng/cự ly/cover cho đội cầm bóng; `laneClear` chỉ dùng làm cổng cho/không cho sprint, không dùng để CHỌN vị trí hỗ trợ.

CÂU HỎI:
1. Third-man run: người thứ ba bắt đầu chạy KHI NÀO — tín hiệu khởi phát là gì (eye contact với người chuyền? lane mở? tư thế người thứ hai? bóng rời chân người đầu tiên?), và chạy ĐI ĐÂU (khoảng trống nào, tính từ cái gì)? Phân biệt third-man run với một pha chạy chỗ thông thường — có dấu hiệu nào đo được để nhận ra "đây là third-man" chứ không phải chạy tự do?
2. Mày giải quyết 3 mâu thuẫn trên của tao thế nào — E-1 (eye contact vs lane mở: AND hay OR?), E-2 (nhận bóng vs giữ chắc: mốc nào mới kích hoạt late run?), E-3 (timing third-man là luật hay BLANK — nếu là luật thì bằng chứng đo được là gì, nếu BLANK thì đo bằng cách nào mới xác lập được)?
3. Passer-side filter: trước khi chuyền, passer phải kiểm tra những điều kiện nào về receiver (onside lúc kick? còn bao nhiêu mét/tick nữa thì onside? hướng chạy của receiver — đang lùi về hay đang lao lên?)? Và khi MỌI receiver đều ngoài vạch hoặc không đạt, passer làm gì — chuyền ngược/chuyền ngang giữ bóng, hay vẫn chuyền và chấp nhận việt vị? Cho pseudocode hoặc cây quyết định cụ thể.
4. Cửa sổ transition 5s hay 10s: theo mày, counter-press / chuyển trạng thái sau mất bóng nên đo trong cửa sổ bao lâu, và điều gì trong dữ liệu thật sẽ phân biệt được 5s với 10s (tức là đo cái gì để chọn)?
