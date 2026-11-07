# Pressing hiệu quả vs pressing không hiệu quả — hình thái

Ngày: 2026-10-30. Theo yêu cầu ba: phân biệt pressing hiệu quả
và pressing không hiệu quả, và hình thái của từng loại.

## Định nghĩa đo được (không định nghĩa bằng cảm giác)

Một episode pressing bắt đầu khi cầu thủ vào bán kính pressing
của người giữ bóng, kết thúc khi ra khỏi bán kính đó. Trong sim,
mỗi episode được phân loại bằng kết quả, không bằng ý định:
- HIỆU QUẢ (effective): episode kết thúc bằng việc đội pressing
  giành lại bóng, và người giành bóng chính là cầu thủ đang
  pressing đó (new carrier). Đếm 1 cho đúng người giành bóng,
  không đếm cho cả đội pressing (bản lỗi đầu đếm cho mọi người
  pressing nên 58–62% episode "hiệu quả" — sai).
- BỊ VƯỢT QUA (bypassed): đối phương chuyền thành công trong khi
  cầu thủ đang pressing, đếm 1 cho presser GẦN NHẤT (bản lỗi đầu
  đếm cho mọi presser nên một đường chuyền bị tính 11 lần vượt).
- Phối hợp (coordinated): lúc episode bắt đầu, có ít nhất 1
  presser khác trong 5 m quanh người giữ bóng. Đơn độc (solo):
  không có ai khác trong 5 m. Ngưỡng 5 m là cố tình chặt: bán
  kính pressing 15–35 m làm gần như episode nào cũng "phối hợp"
  nếu tính theo bán kính.
- Các chỉ số hiệu quả:
  - pressEffectiveness = effective / episodes.
  - bypassRate = bypassed / (effective + bypassed).
  - M30 hiệu quả pressing = recoveries / km pressing.

## Hình thái pressing HIỆU QUẢ

1. Counterpress ngay sau mất bóng (5 giây đầu): đội vừa mất bóng
   pressing ngay, gần bóng, đông người. Trong sim: foul ngăn phản
   công (M60) và pressing episode bắt đầu trong 150 tick sau
   possession_change thuộc loại này. Dấu hiệu: nhiều presser
   trong 5 m, bóng ở gần vị trí mất bóng, không cần chạy xa.
2. Pressing phối hợp cắt đường chuyền (cover shadow): 2+ presser
   cùng lúc, một áp sát người giữ bóng, một cắt đường chuyền về
   / ngang. Dấu hiệu đo: coordinated episode + đối phương không
   chuyền được (không tăng bypassed) + episode kết thúc bằng
   recovery hoặc đối phương phải phá bóng dài.
3. Bẫy biên (trap): dồn đối phương ra biên rồi khóa lại bằng 2–3
   người, không cho đường về giữa. Dấu hiệu: pressing ở 1/3 giữa
   hoặc cuối sân, bóng gần biên (y gần 0 hoặc 68 trong sim),
   episode kết thúc bằng recovery hoặc ném biên (trong sim hiện
   chưa có ném biên — ghi là gap).
4. Pressing tầm cao có cấu trúc: tiền đạo + tiền vệ cùng dâng,
   hàng thủ dâng theo giữ cự ly đội hình ngắn. Dấu hiệu: pressing
   distance tầm cao (M20) cao ĐỒNG THỜI với cự ly đội hình ngắn
   (chưa đo trong sim — gap).
5. Pressing tiết kiệm (hiệu quả trên mỗi km): ít km pressing
   nhưng nhiều recovery. Dấu hiệu: M30 cao, pressing distance
   thấp, effective/episodes cao.

## Hình thái pressing KHÔNG HIỆU QUẢ

1. Pressing đơn độc (solo press): 1 người đuổi bóng, không ai
   theo cùng, đối phương chuyền qua dễ dàng. Dấu hiệu: solo
   episode + bypassed tăng. Trong trận mẫu, solo chiếm đa số
   (MU 1104/1340 = 82%, Arsenal 848/1149 = 74%) — tức phần lớn
   pressing trong sim là dạng này, và đó là một phần lý do
   pressing của sim chưa hiệu quả.
2. Pressing rời rạc (disconnected): tuyến trên pressing, tuyến
   dưới không dâng theo, tạo khoảng trống giữa các tuyến cho
   đối phương chuyền xuyên qua. Dấu hiệu: pressing distance tầm
   cao cao nhưng recovery thấp, đối phương có nhiều progressive
   pass qua tuyến pressing.
3. Pressing thẳng (flat press): mọi người chạy thẳng vào người
   giữ bóng, không ai cắt đường chuyền, đối phương chỉ cần một
   đường chuyền là thoát cả nhóm. Dấu hiệu: coordinated episode
   nhưng bypassed vẫn cao (nhiều người pressing mà vẫn bị chuyền
   qua).
4. Pressing muộn (late press): tới nơi sau khi bóng đã đi, chỉ
   chạy theo bóng mà không bao giờ tới được. Dấu hiệu: episode
   dài, pressing distance lớn, effective = 0, bypassed tăng.
5. Pressing khi kiệt sức: tốc độ pressing giảm theo fatigue,
   không tới được bóng, dễ phạm lỗi. Dấu hiệu: pressing hiệp 2
   giảm hiệu quả (M29), foul tăng khi energy thấp, tackle success
   giảm.
6. Pressing không có bọc lót (no rest defence): dâng cao pressing
   mà không có người ở lại, bị phản công là thua luôn. Dấu hiệu:
   pressing tầm cao cao + bàn thua từ phản công cao (trong sim:
   bàn thua sau possession_change nhanh — chưa tách riêng, gap).

## Đo thực tế trận mẫu (seed 100, MU vs Arsenal, sau khi sửa
## cách đếm — xem lỗi dưới)

- MU: 1340 episodes (phối hợp 236, đơn độc 1104), effective 72
  (5.4% episodes), bypassed 539, eff/(eff+byp) 11.8%.
- Arsenal: 1149 episodes (phối hợp 301, đơn độc 848), effective
  87 (7.6% episodes), bypassed 373, eff/(eff+byp) 18.9%.
- Đọc: Arsenal pressing hiệu quả hơn MU trong trận này, khớp
  với việc Arsenal thắng 4–2 và kiểm soát bóng nhiều hơn. Cả hai
  đội đều pressing đơn độc là chính, phối hợp chỉ 18–26% — tức
  hình thái pressing chủ đạo trong sim hiện tại là đơn độc,
  một dạng không hiệu quả.
- Cá nhân đáng chú ý (chỉ dùng để soi sim, không kết luận thật):
  Šeško effective 15/57 episodes (26%, cao nhất MU) dù là tiền
  đạo; Martínez bypassed 211, cao bất thường so với de Ligt 25
  — có thể do vị trí anchor của Martínez thường xuyên là presser
  gần nhất trước các đợt tấn công của Arsenal, hoặc bias của sim;
  cần soi lại trước khi dùng số này để đánh giá cầu thủ thật.

## 2 lỗi đếm đã sửa (ghi rõ)

1. Effective đếm cho cả đội: bản đầu mọi presser của đội giành
   bóng đều được tính effective, nên 58–62% episode "hiệu quả".
   Đã sửa: chỉ new carrier đang pressing mới được tính.
2. Bypassed đếm cho mọi presser: một đường chuyền bị tính tới
   11 lần vượt (MU 4008 lần). Đã sửa: chỉ presser gần nhất.
3. Coordinated đếm theo bán kính: gần như episode nào cũng phối
   hợp (1249/1340). Đã sửa: chỉ tính phối hợp khi có presser
   khác trong 5 m lúc episode bắt đầu, phối hợp về 236/1340.

## Gap mở

- Sim chưa có: ném biên, cự ly đội hình (team compactness),
  cover shadow (góc cắt đường chuyền), bàn thua từ phản công
  tách riêng, pressing theo trigger (mất bóng, chuyền về, chạm
  bóng hỏng). Các hình thái bẫy biên và pressing có cấu trúc
  hiện chỉ định nghĩa được một phần bằng số sim có.
- FM không có episode pressing: pressing hiệu quả ngoài đời thật
  cần tracking + event đồng bộ (Opta Vision: pressure intensity
  cho 3 hậu vệ gần nhất) — FM chỉ có pressures_attempted/
  completed, không đủ để phân loại hình thái.
