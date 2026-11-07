# Chỉ số sai lầm cá nhân — hệ thống tốt, cá nhân vẫn xử lý sai

Ngày: 2026-10-30. Theo yêu cầu ba: thêm chỉ số sai lầm cá
nhân. Ý chính phải tách được: hệ thống và khối đội hình tốt,
nhưng cá nhân theo logic thực tế vẫn xử lý sai tình huống.
Nếu không tách, mọi lỗi đều đổ cho "hệ thống" hoặc mọi lỗi đều
đổ cho "cá nhân" — cả hai đều sai.

## Định nghĩa: khi nào là lỗi cá nhân, khi nào là lỗi hệ thống

Một atomic action thất bại được phân loại bằng ngữ cảnh lúc
đó, không bằng kết quả:
- LỖI CÁ NHÂN khi đồng thời: (1) khối đội hình còn nguyên
  (cover có mặt, đồng đội ở đúng vị trí, không bị overload),
  (2) áp lực thấp hoặc vừa (đối thủ gần nhất >8 m, hoặc
  targetPressure <0.3), (3) energy >70 (không phải do mệt),
  (4) form không phải D. Cầu thủ có đủ thời gian, đủ không
  gian, đủ thể lực, hệ thống đứng sau lưng — mà vẫn xử lý sai
  thì đó là lỗi cá nhân.
- LỖI HỆ THỐNG khi: khối đội hình vỡ (không có cover, cự ly
  đội hình giãn, rest defence vắng), hoặc bị overload (đối
  phương hơn người ở khu vực bóng), hoặc pressing rời rạc
  (file 34). Lỗi lúc này thuộc về cấu trúc, dù người thực hiện
  cuối cùng là một cá nhân.
- LỖI DO MỆT / PHONG ĐỘ khi: energy <50 hoặc form D, và cùng
  một cầu thủ đó khi sung sức thì không mắc lỗi tương tự.
  Đây là lỗi có nguyên nhân động (atomic factor), không phải
  lỗi kỹ năng tĩnh.
- LỖI CHIẾN THUẬT (khác lỗi cá nhân): phạm lỗi ngăn phản công
  / ngăn nguy hiểm / ngăn build-up (M60–M62) là phạm lỗi CÓ CHỦ
  Ý, đúng thời điểm — không tính là sai lầm cá nhân, dù trên
  bảng thống kê nó vẫn là 1 lần phạm lỗi. Ngược lại, phạm lỗi
  "khác" (M foulOther, không ngăn được gì) mới là sai lầm.

## 8 loại sai lầm cá nhân (E-metrics, mở rộng từ M01–M100)

- E1. Lỗi dẫn tới bàn thua: FM mistakes_leading_to_goal /90
  (M70). Hiếm, nhưng nặng nhất.
- E2. Mất bóng không bị áp lực (unforced possession loss):
  engine đếm pass_failed / first-touch lost khi áp lực thấp
  (xem mẫu dưới). FM proxy: possession_lost/90 khi passAcc cao
  (mất bóng dù chuyền chính xác cao = mất bóng ở khâu khác:
  rê bóng, khống chế, chọn vị trí).
- E3. Chuyền hỏng không bị áp lực: pass_failed khi đối thủ gần
  nhất >8 m. Engine đếm trực tiếp.
- E4. Khống chế hỏng không bị áp lực: first-touch lost khi
  targetPressure <0.3. Engine đếm trực tiếp.
- E5. Lệch vị trí (out of shape): % thời gian cầu thủ cách
  anchor >20 m trong khi không pressing, không giữ bóng, không
  chồng biên. Engine đếm theo tick.
- E6. Tackle sai thời điểm: lao vào khi đối phương không nguy
  hiểm, bị vượt qua, để lại khoảng trống sau lưng. Engine:
  tackle_attempted mà không thắng + đối phương chuyền thành
  công ngay sau đó (chưa tách riêng hoàn toàn — gap).
- E7. Phạm lỗi vô ích: foulOther (không ngăn phản công, không
  ngăn nguy hiểm, không ngăn build-up). Engine đếm trực tiếp.
- E8. Quyết định sai: sút từ xG thấp trong khi có đường chuyền
  tốt hơn, hoặc rê bóng khi bị vây. Chưa đo được trong sim hiện
  tại vì sim chưa so sánh "phương án tốt nhất" với phương án đã
  chọn — gap mở, cần atomic decision comparison (so evalPass
  tốt nhất vs evalShot đã chọn).

## Chỉ số tổng hợp: Individual Error Index (IEI, proxy FM)

IEI = possession_lost/90 + fouls/90 × 5 + (100 − passAcc%) × 0.5
+ mistakes/90 × 50. Trọng số là Sakura v1, chỉ để xếp hạng
tương đối trong FM, không phải số đo thật ngoài đời. Cầu thủ
tấn công tự nhiên có IEI cao hơn hậu vệ vì mất bóng nhiều hơn
— so sánh IEI phải cùng vị trí, không so tiền đạo với trung vệ.

## Kiểm chứng FM84 — và kết quả trái với nhận định "MU cực kì
## nhiều lỗi cá nhân" (phải nói thẳng)

Mùa 2025, giải quốc nội, theo CLB thực tế (không phải CLB hiện
tại), 20 CLB PL:
- MU: mistakes_leading_to_goal = 0 bàn trong 34,617 phút
  (0.000/90). Toàn PL chỉ có 18 lần mistakes_leading_to_goal
  cả mùa trong dữ liệu này — trường này của FM quá hiếm để kết
  luận bất kỳ đội nào "nhiều lỗi dẫn tới bàn thua".
- MU possession_lost = 10.8/90, THẤP HƠN trung bình PL 11.9/90,
  thấp hơn Liverpool 12.8, Arsenal 11.7, Man City 10.9 (xấp xỉ),
  Wolves 13.9, West Ham 13.7. Xếp thứ 19/20 về mất bóng (ít mất
  bóng thứ 2, chỉ sau Aston Villa 9.0).
- MU passAcc = 91.3%, cao hơn trung bình PL (~90.8%).
- MU fouls = 0.82/90, cao hơn trung bình một chút (Chelsea 0.90
  cao nhất trong nhóm lớn), nhưng không phải cực đoan.
- Kết luận từ FM84: dữ liệu game KHÔNG ủng hộ nhận định "MU cực
  kì nhiều lỗi cá nhân" ở mùa 2025. Nếu ba thấy MU ngoài đời
  thật nhiều lỗi cá nhân, thì lỗi đó nằm ở lớp mà FM không ghi:
  quyết định sai dưới áp lực thấp, chọn vị trí sai, xử lý sai
  trong tình huống cụ thể — đúng loại E2/E3/E4/E5/E8 mà FM không
  có trường riêng. Vì vậy không thể dùng FM để chứng minh hay
  bác bỏ nhận định ngoài đời thật của ba; phải dùng event +
  tracking data thật, hoặc đo bằng engine (mẫu dưới).

MU hiện tại, IEI proxy cao nhất (≥900 phút, chỉ để tham khảo,
so cùng vị trí mới có nghĩa):
- Dorgu 32.3 (mất bóng 18.0/90, phạm lỗi 1.61/90, passAcc 87.6%).
- Cunha 27.5 (15.0/90, 1.49/90, 90.1%).
- Šeško 27.1 (16.4/90, 0.96/90, 88.2%).
- Shaw 25.2 (phạm lỗi 1.97/90 cao nhất nhóm).
- Thấp nhất: Yoro 7.0 (mất bóng 2.6/90, passAcc 94.6%), de Ligt
  7.4 (1.7/90, 94.2%), Mainoo 10.0 (5.3/90, 93.0%).
- Lưu ý: Dorgu/Cunha/Šeško/Amad/Mbeumo/Dalot có IEI cao chủ yếu
  vì là cầu thủ tấn công/biên, mất bóng nhiều là bản chất vị
  trí — không được đọc IEI này thành "họ là cầu thủ lỗi nhiều
  nhất" nếu không so cùng vị trí.

## Mẫu engine (trận seed 100, MU vs Arsenal)

- Unforced errors (E3+E4): MU 5, Arsenal 10. Tức trong trận sim
  này, Arsenal mắc lỗi không bị áp lực NHIỀU HƠN MU, ngược với
  nhận định ngoài đời — vì sim không có áp lực tâm lý, không có
  quyết định sai kiểu người thật, và Tzolis một mình 7 lần
  (outlier của sim, cần soi lại).
- Out-of-shape trung bình: MU 1.7% thời gian, Arsenal 2.0%.
  Cao nhất: Timber 4.1%, Calafiori 3.9%, Lammens 3.6% (GK lệch
  anchor khi dâng lên quét — đây là hành vi có chủ ý, không
  phải lỗi vị trí, và công thức out-of-shape hiện tại chưa loại
  GK quét — gap cần sửa).
- Kết luận từ sim: sim hiện tại KHÔNG tái tạo được "MU nhiều
  lỗi cá nhân" vì sim không có mô hình quyết định sai của con
  người (concentration, pressure tâm lý, decision error rate
  riêng từng cầu thủ). Muốn sim phản ánh được điều ba nói, cần
  thêm vào atomic: decision error rate = f(concentration,
  composure, pressure tâm lý, phút thi đấu, tỉ số) — và đó là
  bước tiếp theo, không phải số hiện tại đã đủ.
