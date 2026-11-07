# Hình thái triển khai — dọc, zigzag hay sang ngang

Ngày: 2026-10-30. Câu hỏi của ba: khi triển khai (đi bóng
lên, vào phase tấn công), đội đi theo DỌC, ZIGZAG, hay SANG
NGANG nhiều? File này khóa định nghĩa và đo lần đầu trên
sim. Code: `player-database/deployment-shape.ts` + demo +
test 8/8.
Trạng thái: QC vòng 1 PASS, không finding chặn (2 NB đã
sửa); chưa green_bug_free (chưa LAP-10X).

## Định nghĩa (Sakura v1, PROVISIONAL)

Đơn vị: một chuỗi chuyền của một đội, từ 4 chuyền trở lên
VÀ vào được 1/3 cuối sân. "Vào phase" ở đây được xấp xỉ
bằng "vào 1/3 cuối" vì sim CHƯA có phase detection thật
(file 55 mới có shape đội hình theo phase, chưa gắn phase
cho sequence; grep phase trong sim = 0). Đừng đọc file này
như shape của phase build-up/progression/establishedAttack
theo nghĩa file 55 — đó là gap, xem cuối file.

Đầu vào: điểm ĐÍCH của từng chuyền thành công, theo tọa
độ tấn công (attackX 0–110, y 0–68, giữa sân y = 34).
Event chuyền của sim mang tọa độ đích (sim set carrier =
target rồi mới emit), nên một đoạn = từ đích chuyền trước
tới đích chuyền sau. Chuyền đầu tiên của chuỗi không có
đoạn và bị loại khỏi thống kê đoạn. Rê bóng giữa hai
chuyền KHÔNG nằm trong hình thái này — đây là hình thái
của mạng chuyền, không phải quỹ đạo bóng liên tục.

Kênh ngang: 3 phần bằng nhau của chiều rộng 68m (trái
< 22.7, giữa 22.7–45.3, phải > 45.3). 1/3 dọc sân: own
< 36.7, mid < 73.3, final còn lại (chuẩn file 61).

Phân loại một đoạn (thứ tự ưu tiên cố định, một đoạn
đúng một class):
- DỌC: tiến >= 8m và |ngang| <= 0.5×|tiến| (lệch khỏi
  trục dọc tối đa ~26.6 độ).
- NGANG: |ngang| >= 8m và tiến < 5m (chuyền ngang lùi
  cũng vào ngang theo thứ tự này; chuyền lùi thuần không
  ngang thì vào ngược).
- CHÉO: tiến >= 5m và |ngang| >= 5m, không thuộc hai
  loại trên.
- NGƯỢC: tiến < −5m, không thuộc ba loại trên.
- KHÁC: còn lại (đoạn nhỏ, không đủ ngưỡng).

Phân loại một chuỗi (thứ tự ưu tiên: zigzag -> ngang ->
dọc -> hỗn hợp):
- ZIGZAG: đổi kênh >= 2 lần VÀ đổi chiều ngang >= 1 lần
  VÀ tổng tiến dọc >= 20m. Đổi kênh/chiều chỉ tính khi
  |ngang| >= 10m (tránh nhiễu vạch kênh: chuyền ngang
  2–3m qua vạch 22.7/45.3 không phải đổi biên; probe kiểm
  chứng định nghĩa chặt này cho cùng kết quả với định
  nghĩa lỏng).
- NGANG: tỉ trọng ngang (tổng |ngang| / tổng quãng đoạn)
  > 0.55.
- DỌC: tỉ trọng tiến dọc >= 0.60 và đổi kênh <= 1.
- HỖN HỢP: còn lại.
Chuỗi dưới 4 chuyền, không vào 1/3 cuối, hoặc tổng quãng
= 0 thì trả null = BLANK, không gắn nhãn.

Tách chuỗi từ event log theo luật sequence của chính sim:
đổi chủ bóng (possession_change), kickoff, full_time,
hoặc đổi đội chuyền đều đóng chuỗi cũ. Sút/phạt/phạt góc/
tackle không tự đóng chuỗi — nếu bóng đổi chủ thật thì
possession_change đi kèm sẽ đóng. Đội khách gương attackX
= 110 − x, y giữ nguyên.

## Kết quả demo — sim MU vs Arsenal 90 phút, 4-2-3-1

| Seed / đội | Chuỗi vào 1/3 cuối | Dọc | Zigzag | Ngang | Hỗn hợp |
|---|---|---|---|---|---|
| 42 / MU | 40 | 0 | 34 (85.0%) | 6 (15.0%) | 0 |
| 42 / Arsenal | 46 | 1 (2.2%) | 43 (93.5%) | 1 (2.2%) | 1 |
| 100 / MU | 37 | 0 | 34 (91.9%) | 3 (8.1%) | 0 |
| 100 / Arsenal | 48 | 2 (4.2%) | 41 (85.4%) | 5 (10.4%) | 0 |

Đoạn chuyền (tổng, cùng thứ tự doc/chéo/ngang/ngược/khác):
- 42 MU (266 đoạn): 13 / 99 / 132 / 22 / 0. Tiến dọc
  0.266, ngang 0.810, đổi kênh trung bình 5.78/chuỗi,
  đoạn ngang >= 10m: 231 (86.8%).
- 42 Arsenal (306): 10 / 131 / 158 / 7 / 0. Tiến dọc
  0.282, ngang 0.816, đổi kênh 6.24/chuỗi, ngang >= 10m:
  287 (93.8%).
- 100 MU (264): 15 / 102 / 122 / 19 / 6. Tiến dọc 0.288,
  ngang 0.780, đổi kênh 5.81/chuỗi, ngang >= 10m: 216
  (81.8%).
- 100 Arsenal (345): 19 / 146 / 168 / 10 / 2. Tiến dọc
  0.297, ngang 0.805, đổi kênh 6.52/chuỗi, ngang >= 10m:
  314 (91.0%).

Kết luận demo: trong sim, triển khai vào 1/3 cuối chủ yếu
là ZIGZAG — vừa tiến lên vừa đổi biên liên tục — không
phải dọc thuần, không phải ngang giữ bóng thuần.

## Phân rã theo 1/3 sân và trước/sau khi vào 1/3 cuối

Đoạn theo 1/3 sân của ĐIỂM XUẤT PHÁT đoạn (đích chuyền
trước). Đây là xấp xỉ "theo phase" duy nhất đo được từ
event log hiện tại, chưa phải phase file 55.

Seed 42, MU (266 đoạn): own 7 (chéo 6, ngang 1), mid 153
(dọc 13, chéo 77, ngang 63), final 106 (chéo 16, ngang 68,
ngược 22, dọc 0). Seed 42, Arsenal (306): own 4, mid 175
(dọc 10, chéo 112, ngang 52, ngược 1), final 127 (chéo 15,
ngang 106, ngược 6, dọc 0).
Seed 100, MU (264): own 10, mid 127, final 127 (dọc 0).
Seed 100, Arsenal (345): own 11, mid 189, final 145
(dọc 0).

Hai điểm đáng chú ý, ghi đúng như số đo:
- Đoạn dọc = 0 ở 1/3 cuối trong cả 4 lượt đội×seed: chuyền
  xuất phát từ 1/3 cuối trong sim không bao giờ là dọc
  thuần theo ngưỡng trên — toàn chéo, ngang và ngược
  (trả ngược, căng ngang, nhả lại).
- Đoạn xuất phát từ 1/3 sân nhà rất ít (4–11 đoạn/đội/
  trận): chuỗi vào 1/3 cuối trong sim thường bắt đầu từ
  giữa sân hoặc gần 1/3 cuối sau khi đổi chủ bóng, không
  phải từ khung thành nhà đi lên. Vì vậy file này ĐO
  KÉM build-up từ sân nhà — đừng dùng nó để kết luận
  đội triển khai từ sân nhà theo hình gì.

Trước/sau lần đầu vào 1/3 cuối (đoạn kết thúc trước
entry = pre; đoạn kết thúc tại/sau entry = post, gồm cả
đoạn vào 1/3 cuối; mỗi đoạn đúng một phía):
- 42 MU: pre 43 (dọc 3, chéo 13, ngang 27), post 223
  (dọc 10, chéo 86, ngang 105, ngược 22).
- 42 Arsenal: pre 49, post 257.
- 100 MU: pre 31, post 233.
- 100 Arsenal: pre 68, post 277.
Post áp đảo vì lần vào 1/3 cuối xảy ra sớm trong chuỗi
như sim tái cấu trúc (trung bình chỉ ~1 đoạn pre/chuỗi
ở MU seed 42) — cùng một hệ quả của điểm trên, không
phải bằng chứng đội "vào phase rồi mới chuyền nhiều".

## Cảnh báo artefact — đọc trước khi dùng số này

Luật chọn người nhận trong sim chấm điểm = tiến dọc
0.55 + độ trống 0.35 + bonus vai trò, KHÔNG phạt đổi biên
hay quãng ngang. Vì vậy sim có động cơ nhảy sang biên đối
diện tìm người trống nhất và tiến nhất ở mỗi quyết định
— đúng cơ chế sinh ra zigzag và tỉ trọng ngang 0.78–0.82
đo được. Số file này là SỐ CỦA SIM, chưa phải số bóng đá
thật. Muốn kết luận thật cần một trong hai: sửa luật chọn
mục tiêu cho tốn chi phí đổi biên (sẽ làm đổi cả calib
của sim, phải chạy lại các file đo trước), hoặc đo cùng
classifier này trên dữ liệu tracking/event thật (classifier
nhận điểm chuyền bất kỳ, không gắn riêng sim — chỉ cần
team, attackX, y theo thứ tự).
Gap liên quan đã biết: sim kéo carrier về giữa trước khi
chuyền (file 39: wide/cutback = 0) — mâu thuẫn bề mặt với
ngang cao ở đây được giải thích: wide đo theo ĐIỂM XUẤT
PHÁT (carrier ở giữa nên ít wide), còn ngang ở đây là
hiệu ngang giữa hai đích chuyền liên tiếp (đích sau ở
biên so với đích trước nên ngang lớn). Hai số đo
hai đầu khác nhau của cùng một đường chuyền, không mâu
thuẫn nhau.

## Giới hạn (ghi rõ, không giấu)

- Chưa phải phase thật (file 55): muốn gắn hình thái vào
  từng phase (build-up, progression, establishedAttack,
  defensiveTransition, establishedDefence) phải thêm phase
  detection + shape table vào sim trước.
- FM tổng hợp: mọi số file này đều BLANK (không có tọa
  độ từng chuyền), không suy từ proxy.
- Chuyền đầu chuỗi không có đoạn; rê bóng giữa các chuyền
  không được tính; snapshot 1 giây/lần chưa dùng để làm
  mịn quỹ đạo.
- Ngưỡng Sakura v1 (8m, 5m, 10m, 0.55, 0.60, 20m) là
  PROVISIONAL — đổi ngưỡng thì tỉ lệ shape đổi theo; QC
  check ngưỡng được áp dụng nhất quán, không check ngưỡng
  có "đúng" tuyệt đối không.
- Chỉ 2 seed, 1 cặp đấu, 1 fixture (MU vs Arsenal 4-2-3-1)
  — chưa kiểm ổn định theo đội, sơ đồ, hay seed khác.

## QC vòng 1 — PASS, không finding chặn

Chạy thật test 8/8 và demo seed 42 (1-1, 899 chuyền) +
seed 100 (4-1, 903 chuyền); mọi số trong file (bảng
shape, đoạn chuyền, forward/lateral share, avgSwitches,
bigLateral, perThird, pre/post) khớp output demo, không
lệch số nào. Định nghĩa khớp code từng ngưỡng và thứ tự
ưu tiên; các claim về sim đều đúng: grep phase trong
sim = 0; luật chọn người nhận = tiến 0.55 + trống 0.35,
không phạt đổi biên; widePass đếm theo điểm xuất phát
(= 0 cả hai seed) trong khi đoạn ngang >= 10m là 231–314
— giải thích wide vs ngang đúng cơ chế; FM chỉ có cột
tổng hợp per-90, không có tọa độ từng chuyền nên BLANK
là đúng.
- NB1: "sau khi giành bóng" chưa chặt vì chuỗi tách theo
  mọi possession_change (chuyền hỏng, sút bị cản, kickoff
  cũng đóng chuỗi). ĐÃ SỬA: "sau khi đổi chủ bóng".
- NB2: "ngang đo theo ĐÍCH" là nói rút gọn; thực chất
  đoạn ngang là hiệu y giữa hai đích liên tiếp. ĐÃ SỬA:
  ghi rõ "hiệu ngang giữa hai đích chuyền liên tiếp".
  Không cần QC lại (QC nói rõ 2 NB không đổi verdict).
