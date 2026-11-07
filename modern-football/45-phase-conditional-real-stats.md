# Stats thật theo phase — game chỉ cho stats init

Ngày: 2026-10-30. Code: `player-database/phase-conditional.ts` +
demo `player-database/phase-conditional-demo.ts` (chạy thật).

## Luật (ba chốt, ghi thành luật)

- Game stats (thuộc tính FM, CA, suitability) là INIT — giá trị
  khởi điểm, tiềm năng, không phải năng lực thật.
- Năng lực thật chỉ đo được trong phase nó bị thử thách:
  - Phòng ngự thật chỉ đo được khi thật sự phải thủ: đối phương
    cầm bóng, tấn công, sút vào mình.
  - Tấn công thật chỉ đo được khi thật sự phải công: mình cầm
    bóng, lên bóng, sút ra.
- Do đó mọi metrics phải kèm EXPOSURE = số lần bị thử thách
  trong phase đó. Không có exposure thì số đó là ẢO: nó phản
  ánh đối thủ yếu hoặc trận đấu nhẹ, không phản ánh năng lực.
  Ví dụ: một đội cả mùa ít khi phải thủ thì "thủng lưới ít"
  không chứng minh hàng thủ giỏi — nó chứng minh hàng thủ ít
  khi bị kiểm tra. Ngược lại, một đội bị dồn ép cả mùa mà thủng
  ở mức trung bình thì hàng thủ đó đã được kiểm tra thật.

## Cách xử lý — shrinkage về prior, và nhãn UNTESTED

- Mỗi tỉ lệ thật = số đếm trong phase / exposure trong phase.
  Ví dụ phòng ngự: bàn thủng / sút phải đối mặt; tấn công:
  bàn ghi / sút tung ra.
- Khi exposure thấp, kéo tỉ lệ về prior (trung bình giải) bằng
  Bayesian shrinkage: rate_shrunk = (rate × exposure + prior ×
  weight) / (exposure + weight). Weight 50 nghĩa là prior nặng
  như 50 lần thử thách thật. Exposure càng cao thì số đo càng
  là thật, càng thấp thì càng gần prior.
- Khi exposure dưới ngưỡng thì gắn nhãn UNTESTED: không xếp
  hạng, không kết luận, dù số raw có đẹp đến đâu.

## Demo số thật — FBref 2026/27, 8 vòng

Prior giải (20 đội, bảng "vs" của FBref): 212 bàn / 2182 sút =
0.097 bàn mỗi sút — dùng chung cho cả hai chiều vì tổng bàn
ghi = tổng bàn thủng, tổng sút ra = tổng sút phải đối mặt.

Phòng ngự (exposure = sút phải đối mặt, ngưỡng 80):

| Đội | Bị sút | Thủng/sút raw | Thủng/sút shrunk(50) | Trạng thái |
|---|---|---|---|---|
| Arsenal | 86 | 0.058 | 0.072 | TESTED |
| Man City | 88 | 0.091 | 0.093 | TESTED |
| MU | 87 | 0.138 | 0.123 | TESTED |
| Newcastle | 139 | 0.086 | 0.089 | TESTED |
| Crystal Palace | 135 | 0.133 | 0.124 | TESTED |
| Coventry | 134 | 0.112 | 0.108 | TESTED |

Tấn công (exposure = sút tung ra, ngưỡng 80):

| Đội | Sút ra | Bàn/sút raw | Bàn/sút shrunk(50) | Trạng thái |
|---|---|---|---|---|
| Arsenal | 107 | 0.121 | 0.114 | TESTED |
| Man City | 117 | 0.171 | 0.149 | TESTED |
| MU | 155 | 0.065 | 0.072 | TESTED |
| Newcastle | 96 | 0.125 | 0.115 | TESTED |
| Crystal Palace | 88 | 0.091 | 0.093 | TESTED |
| Coventry | 85 | 0.071 | 0.080 | TESTED |

Đọc: Newcastle bị sút 139 lần — exposure cao nhất — nên số thủ
của họ là THẬT nhất: thủng 0.086 mỗi sút dù bị dồn ép liên tục.
Arsenal thủng chỉ 0.058 mỗi sút nhưng chỉ bị sút 86 lần: số đẹp
một phần vì ít bị thử thách, sau shrinkage còn 0.072. MU thì
ngược lại: bị sút có 87 lần mà thủng tới 0.138 mỗi sút, sau
shrinkage vẫn 0.123 — thủ tệ thật, không phải do bị sút nhiều.
Tấn công: MU sút 155 lần (exposure cao nhất) mà chỉ 0.065 bàn
mỗi sút — tấn công tệ thật, không phải do thiếu cơ hội sút.

Ví dụ "ảo như game": đội giả định chỉ bị sút 20 lần, thủng 0
bàn → raw 0.000 nhìn như hàng thủ hoàn hảo, nhưng sau shrinkage
là 0.069 (kéo về prior) và gắn nhãn UNTESTED — không được xếp
hạng, không được kết luận.

## Hệ quả cho engine và cho mọi bảng trước đây

1. Mọi bảng metrics từ nay phải có thêm 2 cột: exposure và
   trạng thái TESTED/UNTESTED. Bảng nào thiếu 2 cột này thì số
   trong đó chưa đủ điều kiện kết luận.
2. So sánh cầu thủ/đội khác phase là sai phương pháp: không so
   hàng thủ của đội cầm bóng 65% với hàng thủ của đội cầm bóng
   35% bằng số thủng thô — phải so bằng tỉ lệ theo exposure
   (thủng/sút phải đối mặt) và sau shrinkage.
3. Trong sim: event log phải gắn phase cho từng sự kiện (đang
   là gap Group 4, file 39/44) thì mới đo được phase-conditional
   cho từng cầu thủ. Atomic MicroContext đã có trường phase —
   móc nối đã có sẵn, chỉ thiếu việc ghi phase vào log.
4. Game stats init không bị vứt đi: nó là prior. Khi exposure
   = 0 thì số thật = init; khi exposure tăng thì số thật dần
   rời init tiến về số đo. Đó là cầu nối đúng giữa "game" và
   "thật", thay vì hai hệ số song song không liên quan.

Ghi chú nguồn: MU bàn ghi dùng 10 (bảng xếp hạng, file 41),
MU bàn thủng dùng 12 (FBref vs-table); bảng xếp hạng ghi MU
thủng 13 — lệch 1 như đã flag ở file 43, không ảnh hưởng thứ
tự kết luận (MU vẫn tệ nhất nhóm mẫu ở cả hai bản).
