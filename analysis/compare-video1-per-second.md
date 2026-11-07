# So sánh liên tục 1 tiếng — Video 1, tính theo giây

Video: Geografifa, passing fix, file `videos/ref/4OIrB8ofntg-...mp4`, dài 481 giây (8:01).
Nguồn transcript: `videos/ref/transcripts/4OIrB8ofntg.txt` (ASR local, đoạn ~5 giây, không phải từng giây một — nên bảng dưới đối chiếu theo khoảng giây của từng đoạn nói, không bịa ra từng giây).
Khung 1 tiếng: 3 video tổng 481 + 523 + 495 = 1499 giây, lặp lại 3600 / 1499 = 2,4 vòng trong 1 tiếng. Đây là vòng 1, video 1. Video 2 + 3 do agent phụ làm song song, file riêng.

Quy ước verdict:
- ĐÚNG: engine hiện tại đã làm, có bằng chứng code hoặc số đo.
- MỘT PHẦN: làm được một nửa, còn thiếu một nửa.
- CHƯA ĐÚNG: làm khác, số đo lệch mục tiêu.
- CHƯA CÓ: engine không có tính năng đó.
- CHƯA ĐO: chưa có số đo để kết luận.
- KHÔNG ÁP DỤNG: phương pháp của tác giả (ML huấn luyện) không áp dụng cho engine xác suất + vật lý của mình, chỉ so đầu ra.

## Bảng đối chiếu theo giây

| Giây video | Claim logic (lời con tóm tắt, không paste transcript) | Engine mình hiện tại | Verdict |
|---|---|---|---|
| 0-17 | Làm game từ gần như 0 kinh nghiệm, mục tiêu Steam vài tháng tới, mất gần 1 tuần sửa 1 lỗi lớn | Không phải logic engine, chỉ là bối cảnh. Engine mình làm từ sim 30 Hz có sẵn, không phải từ 0 trong tuần này. | KHÔNG ÁP DỤNG |
| 17-38 | Chuyền khó: ngoài đời não tính góc + vận tốc chân ngay lập tức | Engine mới có ball flight: chuyền tốc độ 20 m/s, sút 25 m/s, lead point, bóng bay rồi mới giải quyết lúc đến, không dịch chuyển tức thời nữa (study §3). | ĐÚNG HƯỚNG, CHƯA ĐO đầy đủ |
| 38-60 | Đá bóng tốt là nền cho rê, đỡ, chuyền, sút; không đá được thì không làm được gì khác | Engine có kick/pass decision + control roll lúc đến, nhưng không có module kick riêng tách khỏi pass/shoot. | MỘT PHẦN |
| 60-90 | Hệ animation ML mới: tìm bóng theo vị trí hiện tại, huấn luyện gần 1 tỉ phiên trong vài tuần | Engine không huấn luyện ML, không có 1 tỉ phiên. Tương đương bằng xác suất + thuộc tính + vật lý, không phải bằng phương pháp. | KHÔNG ÁP DỤNG (phương pháp), CHƯA ĐO (đầu ra so sánh ở dòng dưới) |
| 90-107 | Các chỉ số khác vẫn tốt: hiếm ngã khi chạy, hiếm mất bóng khi rê, đỡ được chuyền dễ | Engine không có mô hình ngã, không có animation ngã. Ở tầng logic, rê là decision + carry, đỡ là control roll, không đo được "hiếm ngã" vì không có ngã. | CHƯA CÓ (tầng animation), CHƯA ĐO (tầng logic) |
| 107-178 | Lỗi gốc: pool animation lấy trung bình thành một clip → toe poke, reward hacking, chuyền đúng chỉ 45-55%, phụ thuộc vị trí đối phương + nhiễu bán ngẫu nhiên | Engine KHÔNG lấy trung bình clip: mỗi event đúng một clip FBX rời rạc, pass scorer mới là tiến tương đối + thoáng tại lead + roleBonus − chuyền ngang (study §3). Pass accuracy mới 74,5% sau ball flight, không phải 45-55%, nhưng cũng chưa đạt mục tiêu 80-85%. | ĐÃ TRÁNH LỖI GỐC, CHƯA ĐẠT MỤC TIÊU |
| 178-248 | Sửa: mocap-first, cho xem trước cách dùng animation, tái hiện mocap ~99,9%, nhất quán chuyền/sút/GK | Clip của mình vốn là mocap Mixamo, phát lại là đúng clip, không phải học xấp xỉ nên không có lỗi trung bình hóa. Nhưng mình không sinh động tác mới, không có GK dive thật (clip GK dive thiếu, xem atlas). | MỘT PHẦN |
| 248-273 | 6 module: dribble, control, kick, move, GK x2 | Sim.ts chưa tách thành 6 module độc lập có interface riêng. Có đủ chức năng rải rác trong sim, nhưng sửa một chỗ có thể phá chỗ khác — đúng kiểu "prototype nối nhau" mà video 2 cảnh báo. | CHƯA CÓ (tách module) |
| 273-308 | Module movement: jog/walk nhiều tốc độ, tay chân tự nhiên, không cần tinh chỉnh reward phức tạp | Engine có effort sprint/jog/walk, tốc độ theo pace + stamina + fatigue, nhưng animation movement chưa blend theo tốc độ, viewer chưa đọc timeline nên chưa thấy được. | MỘT PHẦN |
| 308-356 | Lỗi rê lùi bằng gót vì reward như đi tiến; sửa bằng thưởng nhiều khi đối mặt bóng / đi tới | Engine: carrier luôn rê về phía khung thành đối phương + giữa sân, nên không rê lùi theo code path. Nhưng "kéo về giữa sân" là artefact tương tự: rê không giữ kênh, wide/cutback từng = 0 ở trận mẫu cũ. | ĐÚNG HƯỚNG, CÒN ARTEFACT |
| 356-390 | Kick module chỉ 10 triệu bước đã hơn mô hình cũ 2 tỉ bước; sửa chỉ đá được phía trước thành 360 độ | Engine không có facing, nên chuyền/sút không bị khóa phía trước. Pass.ts mới có turnPenalty (chi phí xoay người) theo study §3, nhưng chưa đo tỉ lệ chuyền lùi / chuyền sau lưng thực tế. | MỘT PHẦN, CHƯA ĐO |
| 390-481 | Mục tiêu tuần sau: trận đầy đủ, chuyền đúng tốt, tỉ số thực tế | Sau nâng cấp (study §3, 5 seed 90 phút): bàn 3,00/trận (mục tiêu 2,5-3,0, ĐẠT), sút 32 (mục tiêu 22-28, CÒN CAO), chuyền 74,5% (mục tiêu 80-85%, CHƯA ĐẠT), việt vị 6,6 (mục tiêu 2-3, CHƯA ĐẠT), vàng 4,00 (mục tiêu 3-4, ĐẠT). | MỘT PHẦN: 2/5 chỉ số đạt, 3/5 chưa đạt |

## Kết luận vòng 1, video 1

- Đã đúng logic thật ở: không lấy trung bình animation, không dịch chuyển bóng tức thời nữa (ball flight), không khóa kick phía trước, không rê lùi theo code.
- Chưa đúng logic thật ở: chuyền 74,5% chưa tới 80-85%, sút còn nhiều (32 vs 22-28), việt vị còn nhiều (6,6 vs 2-3).
- Chưa có ở: tách 6 module, GK subsystem riêng, sinh động tác mới (procedural), mô hình ngã.
- Không thể kết luận từ video này alone: video là devlog nói về quá trình sửa, không phải trận đấu thật để đo xG, pass accuracy theo phase, hay so từng giây với một trận thật. So sánh theo giây ở đây là so claim logic theo timestamp nói, không phải so từng khung hình trận đấu.

## Cách chạy liên tục 1 tiếng

- Vòng 1 (đang làm): đối chiếu claim theo timestamp, ghi verdict + bằng chứng.
- Vòng 2 (sau khi sửa engine): chạy lại cùng bảng, xem verdict nào đổi từ CHƯA ĐẠT thành ĐẠT, không đổi bảng gốc.
- Vòng 3 (cuối giờ): tổng hợp 3 video, chỉ giữ lại gap còn mở, không lặp lại gap đã đóng.
- Mỗi vòng không xem lại video từ đầu bằng mắt trong 1 tiếng liên tục — xem lại transcript + frame mẫu + chạy lại số đo engine, vì đó mới là phần kiểm chứng được. Xem video lặp đi lặp lại mà không chạy số đo thì không đổi được verdict nào.
