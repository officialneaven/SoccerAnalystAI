# Impact Matrix — mọi thứ tác động tới mọi thứ, đo từ 0.00 tới 1.00

Tư duy analyst theo lệnh ba ngày 2026-10-29: không có thông số hay hành
động nào đứng một mình. Mỗi thông số, mỗi hành động đều tác động tới
nhiều sự kiện trên sân, và mỗi sự kiện đều chịu tác động từ nhiều thông
số và hành động khác nhau, trực tiếp và gián tiếp, theo thời gian.

File này là KHUNG, không phải bảng số đã đo. Mọi ô chưa có bằng chứng
đều ghi là UNKNOWN, không ghi 0.00. 0.00 chỉ dùng khi đã đo và thấy không
có tác động đáng kể — UNKNOWN và 0.00 là hai trạng thái khác nhau hoàn
toàn, nhầm lẫn hai trạng thái này là lỗi analyst nghiêm trọng nhất.

## 1. Định nghĩa impact

- Impact I là một số từ 0.00 tới 1.00, bước 0.01, tức 100 nấc
  (0.00, 0.01, ..., 0.99, 1.00).
- Ý nghĩa: mức độ một yếu tố làm thay đổi xác suất / chất lượng / thời
  gian của một sự kiện, trong một ngữ cảnh cụ thể.
  - 0.00: đã đo, không thay đổi đáng kể sự kiện đó trong ngữ cảnh đó.
  - 0.01–0.20: yếu, có tác động nhưng nhỏ, dễ bị nhiễu lấn át.
  - 0.21–0.40: vừa, thấy được trong dữ liệu tổng hợp.
  - 0.41–0.60: đáng kể, đủ để thay đổi quyết định chiến thuật.
  - 0.61–0.80: mạnh, thường là yếu tố chính trong chuỗi sự kiện đó.
  - 0.81–0.99: rất mạnh, gần như quyết định sự kiện trong ngữ cảnh đó.
  - 1.00: quyết định hoàn toàn trong ngữ cảnh đó (hiếm, phải có bằng chứng
    rất mạnh mới được ghi 1.00, không ghi 1.00 theo cảm giác).
- Impact KHÔNG phải là điểm cầu thủ, KHÔNG phải là rating, KHÔNG phải là
  xác suất tuyệt đối. Impact luôn gắn với một cặp (yếu tố -> sự kiện) và
  một ngữ cảnh. Cùng một yếu tố, khác ngữ cảnh, impact khác nhau.

## 2. Dạng của ma trận — siêu lớn nhưng thưa (sparse), không điền tay hết

Ma trận có 3 chiều chính, cộng thêm ngữ cảnh:
- Chiều A — Yếu tố gây tác động:
  (a) Thông số cầu thủ: kỹ thuật, tư duy, thể chất, thủ môn, và từng
      thuộc tính con sau khi parse .fmf xong.
  (b) Hành động: qua người, tạt bóng, sút xa, chuyền bổng xuyên tuyến,
      chuyền ngắn, carry, pressing, cover, mark, duel, và mọi hành động
      trong state machine (file 03).
  (c) Thông số đội / chiến thuật: formation, instruction, line height,
      block height, width, compactness, tempo, press intensity, trigger.
  (d) Trạng thái: fatigue, tỉ số, thời gian trận, số người trên sân.
- Chiều B — Sự kiện chịu tác động:
  bàn thắng, cú sút, cơ hội lớn, xG của đợt tấn công, line break, final
  third entry, giành lại bóng, mất bóng, turnover bị ép, sút bị chặn,
  phản công thành công, và mọi event trong event log.
- Chiều C — Ngữ cảnh:
  zone (third x kênh), phase (file 03), đối thủ, tỉ số, thời gian, và
  trạng thái trước đó của chuỗi sự kiện.

Vì vậy một ô đầy đủ có dạng:
  I(yếu tố, sự kiện | zone, phase, đối thủ, tỉ số, thời gian) = 0.00–1.00
  + bằng chứng (fixture / backtest / dữ liệu) + version + confidence.

Ma trận là siêu lớn nếu nhân hết các chiều, nhưng thực tế là ma trận
THƯA: chỉ điền ô nào có bằng chứng, ô còn lại để UNKNOWN. Không được
điền 0.00 cho ô chưa test để cho ma trận "trông đầy đủ".

## 3. Tác động trực tiếp, gián tiếp và lan truyền theo thời gian

Analyst không dừng ở tác động trực tiếp. Một hành động thành công tạo ra
chuỗi:
  Hành động A -> thay đổi vị trí / shape / áp lực -> tăng impact của
  hành động B -> tăng xác suất sự kiện C -> thay đổi phase -> thay đổi
  impact của mọi hành động tiếp theo trong cùng đợt tấn công / phòng ngự.

Ví dụ chuỗi (mô tả hướng tác động, KHÔNG ghi số — số chỉ điền sau khi
đo, xem mục 5):
- Qua người thành công: trực tiếp loại một hậu vệ khỏi pha bóng; gián
  tiếp kéo thêm một hậu vệ khác vào cover, mở lane cho đồng đội, tăng
  impact của đường chuyền tiếp theo và của cú sút sau đó; nếu qua người
  ở final third, tác động tới bàn thắng lớn hơn qua người ở sân nhà.
- Tạt bóng thành công: trực tiếp đưa bóng vào vùng nguy hiểm; gián tiếp
  phụ thuộc vào người nhận bóng đã chiếm vị trí chưa, hậu vệ đối thủ đã
  bị kéo ra chưa, và bóng tới chân hay tới đầu.
- Sút xa tốt: trực tiếp tạo cơ hội từ xa; gián tiếp ép đối thủ phải dâng
  lên chặn sút, mở khoảng trống sau lưng, và tạo rebound cho đồng đội.
- Chuyền bổng xuyên tuyến phá vỡ lớp phòng ngự: trực tiếp vượt một hoặc
  nhiều tuyến; gián tiếp đặt người nhận vào vị trí sau tuyến, tăng impact
  của mọi hành động tiếp theo của người nhận đó.
- Khả năng đánh hơi bàn thắng (goal scent): không phải một hành động đơn
  lẻ, mà là tổ hợp — đọc tình huống, chọn vị trí trước khi bóng tới, di
  chuyển vào khoảng trống, và timing. Impact của nó đo bằng: số lần cầu
  thủ xuất hiện đúng vị trí ghi bàn so với số lần đồng đội tạo cơ hội,
  và thời gian từ khi cơ hội hình thành tới khi cầu thủ vào vị trí.
- Chiếm vị trí (occupying position / pinning): cầu thủ không chạm bóng
  vẫn có impact — giữ hậu vệ, kéo shape đối thủ lệch, mở half-space cho
  đồng đội. Impact này đo bằng: shape đối thủ thay đổi bao nhiêu khi cầu
  thủ đó di chuyển, và đồng đội được hưởng lợi bao nhiêu từ khoảng trống
  đó. Bỏ qua cầu thủ không chạm bóng là bỏ qua một nửa trận đấu.

Mỗi chuỗi đều có thời gian: impact giảm dần theo thời gian và theo số
event chen vào giữa. Một pha qua người ở phút đầu đợt tấn công không còn
nguyên impact khi đợt tấn công đã kéo dài 30 giây và đối thủ đã về đủ
shape. Vì vậy mỗi ô impact cần ghi thêm: thời gian hiệu lực và điều kiện
hết hiệu lực (ví dụ: khi đối thủ về đủ shape, khi bóng ra ngoài, khi
phase đổi).

## 4. Bảng mẫu — chỉ khung, ô nào cũng đang UNKNOWN

| Yếu tố -> Sự kiện | Bàn thắng | Cú sút | Line break | Final third entry | Giành lại bóng | Mất bóng |
|---|---|---|---|---|---|---|
| Qua người thành công | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN |
| Tạt bóng thành công | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN |
| Sút xa tốt | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN |
| Chuyền bổng xuyên tuyến | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN |
| Đánh hơi bàn thắng | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN |
| Chiếm vị trí / pinning | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN |
| Pressing (đội) | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN |
| Cover đúng vị trí | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN |

Bảng này chỉ là mẫu 8 x 6. Bảng thật mở rộng theo: mọi thuộc tính x mọi
hành động x mọi sự kiện x zone x phase. Không ai điền tay hết bảng thật
trong một lần — bảng thật được điền dần bằng fixture và backtest, ô nào
chưa có bằng chứng thì vẫn là UNKNOWN.

## 5. Cách đo impact — không đoán số, không lấy số từ video

Mỗi ô impact chỉ được điền sau một trong các cách sau, ghi rõ cách đã dùng:
1. Ablation trong sim: chạy cùng seed, cùng tactic, chỉ tắt / giảm một
   yếu tố, đo sự kiện thay đổi bao nhiêu. Đây là cách chính của Sakura
   vì sim có seeded RNG và paired seeds.
2. Backtest trên dữ liệu thật (khi có dữ liệu thật đủ và có quyền): so
   sánh nhóm có yếu tố đó vs nhóm không có, kiểm soát zone/phase/đối thủ.
3. Fixture test: tình huống cố định, lặp lại nhiều seed, đo phân phối
   sự kiện, không đo một trận đơn lẻ.

Quy tắc:
- Một trận đơn lẻ không đủ kết luận impact. Cần nhiều repetition, báo
  kèm sample count và variance/uncertainty (đã có trong plan).
- Impact 1.00 và impact 0.00 đều cần bằng chứng mạnh ngang nhau: 1.00
  không được ghi theo cảm giác "chắc chắn", 0.00 không được ghi theo
  cảm giác "không liên quan".
- Khi impact thay đổi theo ngữ cảnh, ghi thành nhiều ô theo ngữ cảnh,
  không ghi một số trung bình rồi áp cho mọi ngữ cảnh.
- Mỗi ô có version. Khi sim thay đổi, impact cũ phải đo lại hoặc ghi là
  lỗi thời, không giữ số cũ như chân lý.

## 6. Impact dùng để làm gì trong Sakura (khi đã có số)

- Tactics Lab: khi ba đổi một instruction, hệ thống cho thấy instruction
  đó tác động mạnh nhất tới sự kiện nào, trong zone/phase nào, và tác
  động gián tiếp tới sự kiện nào tiếp theo — thay vì chỉ cho thấy một
  con số tổng.
- Đánh giá cầu thủ: từ metric tổng -> phase -> cầu thủ -> decision trace
  -> impact chain. Ví dụ: cầu thủ chuyền về nhiều — kiểm tra impact chain:
  có phải vì không có phương án lên (impact của đồng đội chiếm vị trí
  thấp), hay vì bị press heavy (impact của press đối thủ cao), hay vì
  vi phạm instruction thật.
- Backtest: so sánh 2 tactic bằng ma trận impact, không chỉ so tỉ số
  trận đấu. Tactic tốt là tactic làm tăng impact của chuỗi tấn công của
  mình và giảm impact của chuỗi tấn công đối thủ, trong cùng ngữ cảnh.
