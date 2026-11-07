# Phân tích Geografifa 3 tiếng — làm match engine tối thiểu xịn tương đương

Lệnh ba: tải về, vọc và phân tích nội dung video lặp đi lặp lại 3 tiếng, làm tối thiểu được cái match engine xịn tương đương.
Trạng thái tải: THẤT BẠI, nói rõ ở cuối. Phân tích vẫn làm được từ transcript + mô tả + code engine hiện tại, không cần chờ file video.

## "Xịn tương đương" nghĩa là gì — phải đo được, không nói miệng

Tối thiểu tương đương KHÔNG có nghĩa là copy cách huấn luyện ML của tác giả (1-2 tỷ bước, GPU cloud, mocap pack) trong 3 tiếng — việc đó không làm được trên máy con, và cũng không cần làm giống phương pháp để ra kết quả giống.
Tương đương ở đây nghĩa là đầu ra đo được ngang nhau:

1. Pass accuracy: không ở mức hỏng 45-55% như bản lỗi của tác giả, mà ở tầm bóng đá thật (engine mình mẫu seed 100 đã 81-85%, cần giữ, không tụt).
2. Có đủ set piece + foul: phạt đền, đá phạt, phạt góc, thẻ — engine mình đã có, cần kiểm chứng lại, không phải làm mới hoàn toàn.
3. Module tách rời, không phải đống prototype nối nhau: move / dribble / control / kick / GK tách ra, sửa một module không phá module khác.
4. Animation không giật, không lấy trung bình clip thành một clip mờ: mỗi event map đúng một clip rời rạc, hoặc sinh chuyển động từ timeline, không average.
5. Kick 360 độ, không chỉ đá bóng phía trước; dribble không rê lùi vì reward sai hướng.

## Vòng 1 — Nguyên tắc trích từ 3 video (tóm tắt bằng lời con)

Video 1 — chuyền bóng hỏng:
- Lỗi gốc: pool animation lấy trung bình thành một animation → toe poke, không chính xác, không nhất quán.
- Sửa: mocap-first, cho xem trước cách dùng animation, rồi mới huấn luyện tiếp. Claim tái hiện mocap ~99,9%.
- Reward phải đúng hướng: thưởng nhiều khi đối mặt bóng / đi tới, không thưởng bằng nhau khi rê lùi bằng gót.

Video 2 — procedural AI:
- Sinh động tác ngay trong trận bằng AI, thay vì mocap có sẵn. Claim 1 tỷ bước, mục tiêu thêm 5 tỷ bước.
- Đây là hướng khác hẳn hệ mình (clip FBX có sẵn). Không thể trong 3 tiếng mà thay hệ clip bằng hệ procedural, và cũng không cần: tương đương ở đầu ra, không phải ở phương pháp.

Video 3 — match engine làm lại:
- Bản cũ: không set piece, không foul, animation giật, prototype nối nhau khó build tiếp → làm lại base sạch, giữ lại logic dùng được.
- Mục tiêu: chơi managerial career 55 mùa, nên engine phải ổn định lâu dài, không chỉ đá một trận đẹp.

## Vòng 2 — Đối chiếu engine hiện tại (đọc code sim.ts, không đoán)

Đã có, và đã hơn bản lỗi của tác giả:
- Pass: base 0.82, chọn mục tiêu trong top 3 tiến cao nhất, phân loại through/one-touch/short/long/cross, fatigue nhân vào. Mẫu: pass completion 81-85%.
- Foul: tackle hỏng 20% thành foul, phân ý đồ counter/dangerous/buildup/other, thẻ vàng ở foul thứ 5 (code ghi 5, mô tả cũ ghi 3 — cần chốt lại một số, không để hai số khác nhau).
- Set piece: penalty (taker = penalty_taking cao nhất, p = 0.55 + attr/20*0.3), corner 12% thay turnover, header từ corner, free kick sau foul.
- Suy hao: energy gauge file 67, fatigueFactor 0.55-1.00, chấn thương khi <25.
- Ball physics prototype: Magnus, nảy, chưa nối vào sim (file match-engine-sieu-xin.md).

Còn thiếu so với chuẩn tối thiểu trên:
- Module chưa tách: sim.ts là một file lớn, move/dribble/control/kick/GK chưa tách thành module độc lập có interface riêng.
- Kick 360 độ — ĐÃ KIỂM CHỨNG BẰNG CODE, không phải lỗi của mình: pass target scoring trong sim.ts là progress*0.55 + open*0.35 + roleBonus, không cấm chuyền lùi. Chuyền lùi vẫn thắng được khi đồng đội phía trước bị kèm chặt (open thấp) và đồng đội phía sau thoáng (open=1), chỉ là bị trừ điểm progress nên ít xảy ra hơn. Đây khác với lỗi của tác giả (ML chỉ đá được bóng phía trước), nên không cần sửa 360 độ, chỉ cần đo tỉ lệ chuyền lùi thực tế trong event log để chứng minh.
- Animation map chưa hoàn chỉnh: timeline-v1 đã có map event → FBX, nhưng viewer chưa đọc timeline, vẫn đội hình tĩnh + dropdown chung.
- Pass accuracy chưa đo theo phase / theo áp lực / theo khoảng cách một cách hệ thống để chứng minh không tụt khi pressing tăng.

## Ngưỡng "xịn tương đương" — đã chốt định nghĩa (vòng 2, 09:16)

- Pass accuracy tổng: giữ 81-85% như mẫu seed 100, không tụt xuống 45-55%.
- Pass accuracy dưới pressing và chuyền dài >35m: phải đo riêng, chưa có số — đây là lỗ hổng đo, không phải lỗ hổng đã chứng minh.
- Set piece: penalty + corner + free kick đều phải xuất hiện trong event log, không chỉ có code.
- Thẻ vàng: CHƯA CHỐT, mâu thuẫn nội bộ trong chính sim.ts — comment dòng 575 ghi "Third foul by the same player is a yellow", code dòng 599 ghi `if (count >= 5) emit yellow_card, 5th foul`. Không tự sửa, chờ ba chọn 3 hay 5, rồi sửa chỗ còn lại cho khớp.
- Module: move/dribble/control/kick/GK tách interface, sửa một module không phá module khác.
- Animation: mỗi event đúng một clip, không average, kick 360 độ, dribble không lùi.

## Đo thật vòng 2 — chạy measure-metrics seed 100, MU 4-1 Arsenal (09:17)

- Pressing effectiveness: MU 13.0% (73 hiệu quả / 490 bị vượt qua), Arsenal 18.5% (94 / 413). Tức pressing nhiều episode (1608 / 1499) nhưng hiệu quả thấp — đây là gap cần sửa nếu muốn "xịn", không phải chỉ đếm số lần pressing.
- Unforced errors: MU 9, Arsenal 10; tập trung ở Rashford 5 và Tzolis 7, phần lớn là first-touch lost dưới áp lực thấp.
- GK: Lammens energy 100 cuối trận (đúng 0.1 lần hao), nhưng quãng đường GK 8.10 km, trong đó sprint 3.73 km — sprint GK quá cao so với thật, là gap mới bắt được, khác với lỗi pressing GK đã sửa trước đó.
- Energy cuối trận: Rashford 32 (vùng nguy hiểm), Amad 50, Mainoo 65, còn Arsenal nhiều người 90+ — chênh lệch này cần đối chiếu với work_rate / pressing, không kết luận vội là lỗi.

## Vòng 3 — Việc tối thiểu phải làm để đạt tương đương (chưa làm, chờ ba chốt thứ tự)

1. Tách module trong sim thành interface move/dribble/control/kick/GK, ít nhất ở mức code, không cần tách file ngay nếu ba chưa muốn refactor lớn.
2. Test kick 360 độ + dribble không lùi: viết test đo, không sửa bằng cảm tính.
3. Nối timeline-v1 vào viewer: mỗi event đổi đúng clip của cầu thủ đó, không dropdown chung.
4. Đo pass accuracy theo 3 lát: tổng, dưới pressing, chuyền dài >35m — cả ba phải ở tầm thật, không chỉ tổng đẹp.
5. Chốt lại số thẻ vàng: code 5 foul vs mô tả 3 foul, chọn một số, sửa chỗ còn lại.

## Tải video — thất bại, nguyên nhân thật

- Đã cài yt-dlp 2026.10.26 vào ~/tools/yt-dlp, thử tải cả 3 video ở 480p + phụ đề tiếng Anh.
- Kết quả: cả 3 đều HTTP 429 Too Many Requests, rồi YouTube yêu cầu sign in để xác minh không phải bot. 0 file tải được, thư mục videos/geografifa trống.
- Con không vượt qua bot check bằng cách lách, không dùng cookie lậu. Nếu ba tải được 3 video trên máy ba (nơi YouTube không khóa) rồi gửi sang bằng cách khác, con sẽ phân tích tiếp từ file thật. Nếu không, phân tích vẫn chạy tiếp từ transcript video 1 + mô tả video 2 + mô tả video 3 đã có, không bị chặn.
