# Wiring sim → contract event của data engine

Ngày: 2026-10-30. Code: `engine/src/types.ts` (MatchEvent mở
rộng) + `engine/src/sim.ts` (emit tags + second-ball) +
`engine/test/sim.test.ts` (thêm test thứ 7). Test: 7/7 PASS.
Nối vào contract file 51, cờ action file 54, liberation
file 53, bóng hai file 31.
Trạng thái: QC vòng 1 PASS, không finding chặn; 4 NB đã sửa
(xem cuối file); chưa green_bug_free (chưa LAP-10X).

## Phân công ba chốt (2026-10-30 12:10)

Chat SmartAnalysis này lo HỆ THỐNG; kiến thức bóng đá lấy
từ chat Chiến thuật sang khi cần. Việc wiring này là việc
hệ thống: không đổi luật bóng đá nào, chỉ gắn thêm trường
vào event log để data engine tiêu thụ được.

## Nguyên tắc wiring — không đổi hành vi sim

Wiring này là cộng thêm (additive): không đụng vào bất kỳ
xác suất, roll RNG hay công thức nào của sim. Bằng chứng:
test determinism cũ (cùng seed → cùng trace) vẫn pass, test
analytics cũ vẫn pass, và không có dòng probability nào bị
sửa. Mọi tag đều tính từ cùng tọa độ mà counter cũ đã dùng
— không có phép đo thứ hai. Vì vậy tỉ số, số cú sút, số
đường chuyền của sim trước và sau wiring là như nhau theo
thiết kế (không so sánh trực tiếp được vì repo này không
phải git repo nên không có baseline commit, nhưng không có
dòng RNG nào thay đổi để làm khác đi).

## Những gì đã gắn vào event

**PassEvent (chỉ chuyền thành công; chuyền hỏng không gắn
tag vì không có người nhận):**

- distance (m, làm tròn 1 thập phân), progressive (tiến ≥10m),
  underPressure (đối thủ gần nhất ≤3m lúc chuyền),
  breaksPress (có đối thủ đang pressing trong 10m lúc chuyền
  — cùng điều kiện với counter pressEscape cũ),
  third (own/mid/final từ attackX của người chuyền),
  lineBroken (giữa người chuyền và người nhận có ≥2 đối thủ
  — cùng điều kiện counter lineBreakPass cũ),
  intoBox (đích > 88m và trung tâm),
  isCross, completedToBox (chỉ với cross: vào box hay không;
  chuyền không phải cross thì trường này vắng = BLANK).
- keypass: gắn HỒI TỐ — khi một cú sút xảy ra trong 90 tick
  sau đường chuyền, event chuyền đó được set keypass = true
  (cùng điều kiện counter keyPass cũ). Chuyền không có sút
  theo sau thì keypass vắng, không phải false — vắng nghĩa
  là chưa thành keypass, không phải đã failed.

**ShotEvent (cả sút thường, sút xa, sút header từ phạt góc):**

- distance (m), nearestDef (khoảng cách hậu vệ gần nhất lúc
  sút, làm tròn 1 thập phân).
- xGoT CỐ TÌNH VẮNG: sim không có post-shot model nên không
  được viết xGoT vào đây (file 54: event thiếu trường thì cờ
  BLANK, không suy từ proxy). Viết xGoT từ pGoal hay q là bịa.

**SecondBallEvent (type mới "second_ball"):**

- Sau mỗi cú sút không ghi bàn, bóng lỏng được bên nào giành
  quyền kiểm soát thì event second_ball ghi bên đó thắng,
  kèm secondBallTrigger ("shot" hoặc "header shot"). Luồng
  được truyền tường minh qua tham số changePossession, không
  qua pending flag — không có trạng thái tồn đọng nào để
  gán nhầm sang tình huống sau.
- Trường hợp đặc biệt: cú sút bị cản thành phạt góc thì
  bóng lỏng của cú sút gốc thành quả phạt góc (set piece),
  không tính là second ball; second ball tính từ cú header
  sau đó (nếu header không ghi bàn). Vì vậy second ball ít
  hơn số cú sút không ghi bàn đúng bằng số cú sút gốc đã
  chuyển thành phạt góc.

## Kiểm chứng (trận 90 phút, seed 42, MU vs Arsenal)

- Tỉ số 1-1; passes 899, shots 48, second balls 44,
  keypass events 20.
- Pass thiếu tag: 0. Shot thiếu nearestDef/distance: 0
  (sau khi sửa: header shot ban đầu thiếu distance vì
  takeCorner không tính — đã bổ sung).
- Tag khớp counter cũ tuyệt đối: progressive events 137 =
  counters 137; lineBroken events 134 = counters 134.
- Second-ball số học khớp: 48 shots − 2 goals = 46 cú sút
  không ghi bàn; 44 second balls; chênh 2 = đúng 2 cú sút
  gốc chuyển thành phạt góc (trigger "header shot" cũng = 2).
- Shots có trường xGoT: 0 (đúng thiết kế).

## Gap và quan sát — đây là tính chất của sim, không phải lỗi wiring

1. **Cross chưa được exercise:** fixture MU 4-2-3-1 dùng
   DL/DR chứ không dùng WBL/WBR nên điều kiện isCross
   (WBL/WBR → STC/AMC) không bao giờ cháy: cross events 0 =
   cross counter 0. Tag completedToBox tồn tại nhưng chưa
   có mẫu thật trong fixture này — cần fixture có wing-back
   mới kiểm chứng được.
2. **Second ball chỉ cover sút + phạt góc:** tackle trong sim
   là thắng sạch (không có phase bóng lỏng sau duel) nên
   second ball sau duel không đo được; rebound sau penalty
   cũng không tách riêng. Định nghĩa file 31 (duel/clearance/
   blocked shot/GK parry) vì vậy mới cover được một phần.
3. **Retention = 0 theo thiết kế sim:** sút không ghi bàn
   luôn đổi quyền kiểm soát ngay (trực tiếp hoặc qua phạt
   góc), nên không có trường hợp bên sút giữ lại bóng. Tỉ lệ
   second ball từ sim vì vậy không có thành phần retention
   như bóng đá thật.
4. **Phân bố tag lệch về tấn công:** thirds final 644 / mid
   162 / own 93; underPressure 759/899 chuyền. Đây là tính
   chất spacing của sim (carrier bị kéo về trung tâm — gap
   file 39), không phải lỗi wiring: tag đo đúng những gì sim
   đang làm, kể cả khi sim đang làm lệch.

## QC vòng 1 — PASS, 4 NB đã sửa

QC độc lập tự chạy test (7/7) và đo lại trận 90 phút seed 42:
mọi số trong file này tái hiện chính xác 100%, và mở rộng
ra 4 seed (7, 99, 123 + 42) đẳng thức second-ball, tag =
counter, keypass event = keyPass counter đều đúng. Không
finding chặn.

- NB1: đẳng thức second-ball chưa được test khóa → ĐÃ SỬA:
  test mới assert `sb == shots − goals − corners` (trận 3
  phút seed 42: 1 = 1 − 0 − 0).
- NB2: comment cũ ghi phạt góc "25%" trong khi code là 0.12
  → ĐÃ SỬA comment thành 12% (không đổi code, code mới là
  hành vi thật).
- NB3: isCross lấy từ typeLabel cuối cùng, nên chuyền
  wing-back → STC bị phân loại lại thành through ball sẽ
  nhận isCross=false dù đã dùng crossing skill → ĐÃ GHI RÕ
  vào comment code và contract phải hiểu isCross là "nhãn
  cross còn giữ sau phân loại type", không phải "cross theo
  role". Không cháy trong fixture hiện tại nên không ảnh
  hưởng số liệu nào.
- NB4: completedToBox trên chuyền không phải cross tồn tại
  trong object JS với giá trị undefined, chỉ vắng hẳn sau
  khi serialize JSON → cách ghi "vắng = BLANK" đúng với
  consumer đọc JSON; consumer đọc in-memory cần biết điểm
  này.

## Việc tiếp theo của hệ thống (không phải việc của wiring này)

- L6 v2: percentile pool Position × Role (file 52).
- Duty layer (defend/support/attack) sau role.
- Recalibration sim (sút/ghi bàn còn cao, việt vị, khoảng
  cách pressing/sprint) — wiring không sửa những thứ này.
- Post-shot model cho xGoT thật (để cờ quality file 54 tính
  được trên log sim).
- Fixture có WBL/WBR để exercise cross tags.
