# Phân loại chuyền theo ngữ cảnh — chuyền nhiều ≠ hiệu quả

Ngày: 2026-10-30. Luật ba chốt: chuyền nhiều chưa chắc hiệu
quả — phải phân loại ngữ cảnh rồi mới suy ra metrics ý nghĩa
thực sự. Code: `player-database/pass-classes.ts` + demo +
test 13/13 (12 gốc + 1 guard NB1). Demo minh họa, KHÔNG phải số thật của cầu thủ nào.
Trạng thái: QC vòng 1 PASS, 3 NB đã sửa (xem cuối file);
chưa green_bug_free (chưa LAP-10X).

## Luật nền

Một đường chuyền chỉ có nghĩa khi biết 3 thứ: ở vùng nào,
có bị pressing không, và nó làm bóng tiến triển hay chỉ giữ
bóng sống sót. Tổng số chuyền và accuracy tổng KHÔNG được
dùng để kết luận ai chuyền hay — chúng trộn mọi ngữ cảnh
vào một số. Hiệu quả phải đo TRONG class của nó.

## Cây phân loại (một chuyền = đúng một class chính)

Đầu vào: zone (own/mid/final theo attackX trên sân 110m:
own < 36.7, mid < 73.3, final còn lại), ownHalf (attackX <
55), underPressure (đối thủ gần nhất ≤ 3m lúc chuyền —
chuẩn file 50/58; KHÔNG dùng counter breaksPress 10m của
sim, đó là tín hiệu khác lỏng hơn), advancing = progressive
(tiến ≥ 10m, chuẩn file 50) HOẶC lineBroken (file 54),
success, ticksSinceRegain (xem transition).

| Ưu tiên | Điều kiện | Class | Credit |
|---|---|---|---|
| 0 | trong cửa sổ transition VÀ advancing | TRANSITION | mở phản công |
| 1 | pressing + nửa sân nhà + không advancing | ESCAPE | sống sót, KHÔNG build-up |
| 2 | vùng final | FINAL-THIRD | subtype keypass/cross/into-box/general |
| 3 | advancing + vùng own | BUILD-UP | tiến triển từ sân nhà |
| 4 | advancing (vùng mid) | PROGRESSION | tiến triển tuyến giữa |
| 5 | còn lại | CIRCULATION | giữ bóng, không tính hiệu quả |

## Ví dụ gốc của ba — escape không phải build-up

Chuyền sát sân nhà khi đang bị pressing, không tiến triển
→ ESCAPE. Nó chỉ chứng minh cầu thủ sống sót dưới pressing,
không chứng minh anh ta build-up giỏi. Một cầu thủ có 100
chuyền mà 65 là circulation + 20 là escape thì accuracy
92% cũng không nói lên gì về build-up — build-up của anh
ta chỉ 8 đường.

## Ngoại lệ của ba — chuyền chuyển trạng thái

TRỪ KHI chuyền đó thành chuyền chuyển trạng thái, tức mở
ra đợt phản công. Ngoại lệ này đứng ƯU TIÊN 0, trên cả
escape lẫn build-up: chuyền trong cửa sổ chuyển trạng thái
(vừa giành lại bóng, Sakura v1 = 150 tick @30Hz = 5 giây,
PROVISIONAL) VÀ advancing thì là TRANSITION — dù bị
pressing, dù ở sân nhà, nó cũng không còn là escape nữa.
Ngược lại, chuyền trong cửa sổ nhưng KHÔNG advancing thì
vẫn là escape/circulation như cũ: nó chưa mở ra cái gì.
Cửa sổ chỉ mở khi possession đổi chủ bằng giành bóng
open-play (tackle/interception/clearance/GK parry) —
kickoff/throw-in/corner/phạt không mở cửa sổ.
Flag đi kèm: escapedPress = pressing + advancing — chuyền
vừa thoát pressing vừa tiến triển thì credit thuộc
transition/build-up/progression, flag chỉ ghi nhận nó đã
thoát pressing.

## Metrics ý nghĩa thực sự (suy ra từ class)

- successRate theo class: mẫu số = attempts của class đó,
  GỒM cả chuyền hỏng (chuyền hỏng vẫn mang class ngữ cảnh).
- share: tỉ trọng class trong tổng số chuyền.
- effectiveShare = (build-up + progression + final-third +
  transition thành công) / tổng attempts — tỉ lệ chuyền thực
  sự làm bóng tiến triển. Đây là số thay cho "chuyền nhiều".
- sterileShare = (circulation + escape thành công) / tổng
  attempts — tỉ lệ chuyền chỉ giữ bóng/sống sót.
- Transition (ba yêu cầu): attempts + successes, báo cả 3
  dạng — tổng cộng, trung bình/trận, per90 (số × 90 / phút).
  Không truyền matches/minutes thì 2 dạng sau là null
  (BLANK), không tự đoán. Transition successes đã nằm trong
  effectiveShare nên không cộng riêng thành share thứ hai
  (tránh double-count).

## Demo bẫy số lượng (minh họa, không phải số thật)

- Cầu thủ A: 100 chuyền, accuracy 92.0%, effectiveShare
  CHỈ 15.0%, sterileShare 77.0% (circulation 65%, escape 20%).
- Cầu thủ B: 60 chuyền, accuracy 85.0%, effectiveShare
  65.0%, sterileShare 20.0%.
- Xếp theo tổng số/accuracy thì A hơn; xếp theo hiệu quả
  thật thì B hơn gấp 4 lần. Đó là cái bẫy mà luật này sinh
  ra để chống.
- Cầu thủ C (transition demo, 10 trận, 850 phút):
  transition 22/29 thành công (76%), 2.9 chuyền/trận (2.2
  thành công), 3.07/90 (2.33 thành công). 10 chuyền trong
  cửa sổ nhưng không tiến triển vẫn là escape — minh chứng
  cho quy tắc "trong cửa sổ mà không mở ra gì thì chưa phải
  transition".

## Hiệu đính file 50 (ghi rõ, không sửa lén)

File 50 viết "press escape = progressive success while
pressed". Định nghĩa đó giờ thu hẹp thành 2 thứ khác nhau:
- Flag pressEscape (file 50): chuyền tiến triển khi bị
  pressing thì ĐÃ phá pressing — flag này vẫn đúng.
- Class ESCAPE (file này): CHỈ chuyền sống sót thuần
  (pressing + sân nhà + không tiến triển).
Chuyền tiến triển khi bị pressing không còn mang class
escape nữa — credit của nó thuộc transition/build-up/
progression tùy ngữ cảnh. File 50 giữ nguyên phần còn lại
(composite 5 outputs, pressureDelta, bands).

## Cái gì đo được từ sim, cái gì BLANK

- Sim (file 58) emit đủ: third, underPressure (≤3m),
  progressive, lineBroken, intoBox, isCross, keypass,
  pass/pass_failed → adapter `fromSimPassTag` chạy được,
  trừ 2 gap:
  - Sim chưa emit attackX → ownHalf chỉ suy được khi
    third own; third mid thì null, chuyền pressing không
    tiến triển ở mid rơi vào circulation kèm flag pressing,
    KHÔNG được ghi escape. Gap này cần sim emit attackX
    (hoặc ownHalf) per pass.
  - Sim chưa emit ticksSinceRegain → adapter hiện không
    bao giờ cho ra class transition từ event sim thật; NB3:
    sim thực ra ĐÃ có sẵn lastPossessionTick (cập nhật trong
    changePossession) và từng dùng cửa sổ 150 tick cho intent
    phạm lỗi chặn phản công — cái thực sự thiếu chỉ là (i)
    emit ticksSinceRegain lên từng pass event và (ii) lọc
    theo loại regain (chỉ open-play). Cửa sổ 150 tick vì thế
    có tiền lệ trong sim, nhưng với mục đích transition thì
    vẫn là PROVISIONAL cho tới khi validate.
- FM tổng hợp: KHÔNG có ngữ cảnh từng chuyền (vùng/áp lực/
  hướng) → mọi class đều BLANK cho dữ liệu FM, không suy
  từ proxy. Chỉ event log (sim/tracking) mới điền được.

## QC vòng 1 — PASS, 3 NB đã sửa

- NB1: ticksSinceRegain âm vẫn tính là trong cửa sổ (điều
  kiện chỉ có <= 150). Đã thêm guard >= 0 + test (ticks −5
  → không phải transition).
- NB2: demo C nói "xem perClass escape" nhưng đoạn in của
  C không in perClass. Đã thêm dòng in escape của C.
- NB3: mô tả gap sim thiếu chính xác (xem bullet sim ở
  trên — lastPossessionTick đã có sẵn, chỉ thiếu emit +
  lọc loại regain). Đã sửa câu chữ; kết luận không đổi.

## Chương trình định nghĩa tiếp theo (cùng mẫu này)

Mẫu "số lượng ≠ hiệu quả, phân loại ngữ cảnh trước rồi mới
đo" áp dụng tiếp cho: sút (số cú sút vs xG/sút + khoảng
cách + áp lực — cùng bẫy như chuyền), tranh chấp (số lần
tranh chấp vs giá trị theo vùng), đi bóng/carry (quãng
đường vs tiến triển), chạy (quãng đường vs cường độ cao
theo phase), pressing (đã có file 34: solo vs phối hợp).
Mỗi domain một file như file này, không gộp vội thành một
bảng chung khi định nghĩa chưa xong.
