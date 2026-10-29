# xG — tính từ dữ liệu gì, và .fmf có cho được không?

Ngày: 2026-10-29. Trả lời trực tiếp câu hỏi của ba: .fmf có số liệu
cầu thủ / đội bóng để tính xG không?

## Trả lời ngắn

- Không. 10 file .fmf hiện có KHÔNG cho dữ liệu để tính xG.
- Không phải vì chưa parse được (đó cũng là một lý do), mà vì chủ đề
  của 10 file đó không chứa dữ liệu sút bóng nào cả.
- xG chỉ tính được từ dữ liệu từng cú sút. Dữ liệu đó phải đến từ:
  (a) sim của Sakura tự sinh ra cú sút, hoặc (b) dữ liệu trận đấu thật
  có từng cú sút (Opta / StatsHub ở mức shot-by-shot, không phải tổng
  hợp), chứ không phải từ .fmf.

## xG là gì, tính từ input nào

xG của một cú sút = xác suất cú sút đó thành bàn, từ 0 tới 1, dựa trên
đặc điểm của cú sút đó. xG của một cầu thủ / đội trong một trận = tổng
xG của mọi cú sút của cầu thủ / đội đó trong trận đó.

Input bắt buộc cho mỗi cú sút (theo khung plan Sakura đã chốt, và theo
định nghĩa Opta mà StatsHub tham chiếu):
- Vị trí sút: tọa độ X/Y trên sân.
- Khoảng cách tới tâm cầu môn.
- Góc sút: góc tạo bởi 2 cột dọc nhìn từ vị trí sút.
- Bộ phận sút: chân thuận / chân không thuận / đầu / bộ phận khác.
- Loại kiến tạo trước cú sút: bóng sống, tạt, chọc khe, cố định,
  rebound, tự tạo cơ hội, v.v.
- Áp lực: khoảng cách hậu vệ gần nhất, vị trí thủ môn, số người chắn.
- (Mở rộng, nếu có tracking): tốc độ bóng, hướng di chuyển trước khi sút.

Không có từng cú sút với các input trên thì không tính được xG, chỉ có
thể đoán tổng xG — và đoán tổng xG rồi ghi là xG là sai.

## Đối chiếu: .fmf có gì, thiếu gì cho xG

| Input xG cần | 10 file .fmf có không? | Lý do |
|---|---|---|
| Từng cú sút, vị trí, khoảng cách, góc | Không | Không file nào có chủ đề sút bóng |
| Bộ phận sút, loại kiến tạo, áp lực | Không | Không file nào có event trận đấu |
| Kết quả cú sút (vào / không vào) để calibrate | Không | Không file nào có kết quả trận đấu |
| Cầu thủ / đội bóng (ngữ cảnh) | Một phần, sau khi parse | Transfers cho biết ai ở đội nào, real names cho tên đội, injuries cho availability — nhưng đó là ngữ cảnh, không phải input xG |
| Thuộc tính cầu thủ 1–20 để sim sinh sút | Không | 10 file là mod editor, không phải database thuộc tính đầy đủ |

Kết luận: dù parse được .fmf, vẫn không tính được xG từ .fmf. Dùng
.fm cho xG là dùng sai nguồn.

## StatsHub cho xG ở mức nào?

- Trang StatsHub mà con đã khám phá cho xG TỔNG HỢP theo cầu thủ và theo
  đội (ví dụ: xG tổng, npxG tổng), không cho danh sách từng cú sút với
  tọa độ trong các view đã xem.
- Vì vậy StatsHub dùng được để CALIBRATE: tổng xG estimate của Sakura
  trên nhiều trận phải gần tổng xG thật của cầu thủ/đội tương ứng,
  chứ không dùng được để học công thức xG từng cú sút, vì không có
  từng cú sút để học.

## Cách tính xG cho Sakura — đúng nguồn, đúng tên

1. Sim sinh ra từng cú sút, ghi đầy đủ input ở trên vào event log.
2. Tính `shot_quality_est` (tên Sakura, có version) từ input đó bằng
   công thức trong file `xg-estimator.py` kèm theo.
3. Gọi nó là `shot_quality_est`, KHÔNG gọi là Opta xG, cho tới khi đã
   calibrate: tổng estimate trên nhiều trận so với tổng xG thật từ
   StatsHub/Opta, theo bin khoảng cách/góc/bộ phận, và báo kèm
   uncertainty.
4. Khi nào calibrate pass thì mới được đổi tên thành xG trong báo cáo,
   và phải ghi rõ model version + dữ liệu calibrate.

## Công thức tạm Sakura v0.1 (trong xg-estimator.py)

- Dạng logistic: p = 1 / (1 + exp(-z)), với z là tổ hợp tuyến tính của
  khoảng cách, góc, bộ phận sút, loại kiến tạo và áp lực.
- Các hệ số trong script là HỆ SỐ TẠM, ghi rõ là provisional, dùng để
  chạy sim và fixture ngay, KHÔNG phải hệ số Opta, KHÔNG lấy từ dữ liệu
  thật, và PHẢI fit lại khi có dữ liệu sút thật.
- Script chạy được ngay, không cần .fmf, không cần StatsHub, chỉ cần
  input của từng cú sút từ sim hoặc nhập tay để test.
- Ví dụ chạy thử (xem output trong script, đều là ví dụ minh họa, không
  phải dữ liệu thật): sút gần trung tâm, chân thuận, áp lực thấp cho
  p cao; sút xa, góc hẹp, đầu, áp lực cao cho p thấp — hướng đúng,
  số tuyệt đối chưa phải số thật cho tới khi calibrate.
