# Formation biến đổi theo phase — và hàng 6 phân rã thành 4 class

Ngày: 2026-10-30. Code: `player-database/phase-shapes.ts` +
`phase-shapes-demo.ts` + `attack-decomposition.ts` +
`attack-decomposition-demo.ts` (đều đã chạy, kiểm chứng đủ
10 cầu thủ). Nối vào position (file 52), liberation (file 53),
phase-conditional (file 45).
Trạng thái: đã qua QC độc lập vòng 1: PASS, không finding
chặn (5 phase + all-out đủ 10 và khớp chuỗi shape, 4 class
đều là phân hoạch đúng của 6, mapping đổi line khớp mô tả,
mẫu chuẩn ghi rõ trạng thái, bằng chứng Pep chỉ ghi caption
đọc được và không ép map slot). 2 điểm wording không chặn
NB1–NB2 đã sửa (gloss số đầu/số sau chỉ áp cho class hai
cụm, 2-2-2 phân theo kênh; số 10 ở 4-4-2 đổi vai trò trong
cùng line ATT chứ không đổi line) + nit HOLD trong counts,
không cần QC lại. Chưa đủ LAP-10X nên chưa ghi green_bug_free.

## Luật — formation là hàm của phase

Formation KHÔNG phải thuộc tính của đội. Formation là hàm
của phase: Shape(phase). Đội hình danh nghĩa 4-2-3-1 chỉ là
nhãn trên đội hình xuất phát. Mỗi phase, từng cầu thủ đổi
line — và đó chính là lý do liberation (file 53) phải đo theo
tình huống, và position (file 52) phải ghi theo phase. Một
cầu thủ ghi là "hậu vệ biên" mà lúc tấn công đứng ở line
tiền đạo thì position của anh ta trong phase đó là tiền đạo,
không phải hậu vệ biên.

## Ví dụ chuẩn — 4-2-3-1 biến đổi ra sao

Mapping dưới đây là MẪU CHUẨN (canonical), không phải dữ
liệu đo của một đội cụ thể nào. Đội cụ thể có mapping riêng
(ví dụ MU thời Carrick: có bóng → 3-2-5, mất bóng → 4-4-2
compact — file 37). Kiểm chứng: mỗi shape đủ 10 cầu thủ
ngoài, số line khớp chuỗi shape.

- **Build-up → 3-2-5.** Đổi line: LB lên ATT, RB bó vào
  MID, DM1 lùi về DEF. Một hậu vệ biên bó trong, một tiền vệ
  trụ lùi về làm trung vệ thứ ba, hậu vệ biên còn lại dâng
  cao giữ width.
- **Tiến công giữa sân → 3-2-5.** Cùng mapping build-up.
- **Tấn công có tổ chức (ví dụ của ba) → 2-2-6.** Đổi line:
  LB lên ATT, RB lên ATT. Chỉ còn 2 trung vệ + 2 tiền vệ trụ
  ở sau, 6 người phía trên: 2 hậu vệ biên, 2 tiền đạo cánh,
  số 10, tiền đạo cắm.
- **Chuyển đổi phòng ngự → 2-3-5.** Đổi line: LB lên ATT
  (pressing/counterpress), RB bó vào MID. Rest defence chỉ
  còn 2 trung vệ + 3 tiền vệ.
- **Phòng ngự có tổ chức → 4-4-2.** Đổi line thật sự: LW
  lùi về MID, RW lùi về MID. Số 10 không đổi line (vốn đã ở
  ATT trong 4-2-3-1 danh nghĩa) mà đổi vai trò trong cùng line
  ATT, từ số 10 thành tiền đạo thứ hai đá cặp với tiền đạo
  cắm. Đây là shape nghỉ của 4-2-3-1, không phải shape tấn
  công.

## Hàng 6 phân rã thành 4 class

Hàng 6 trong 2-2-6 mà để phẳng thì không nói được gì: 6 cầu
thủ không phối hợp với nhau cùng lúc. Thực tế 6 luôn phân rã
thành các cụm nhỏ, và trong hệ này chỉ có 4 class phân rã.
Gloss "số đầu = line trên, số sau = line dưới" chỉ áp cho
các class hai cụm (3-3, 4-2, 2-4); riêng 2-2-2 phân theo kênh
(trái/giữa/phải), không phân theo line trên/dưới. 6 phẳng
không cụm nào là trạng thái chưa phân rã, không phải class.
Nhóm 6 lấy từ 2-2-6: LB, RB, LW, AM, RW, ST.

- **2-2-2 — ba cặp theo kênh:** [LB+LW] trái, [AM+ST] giữa,
  [RB+RW] phải. Phối hợp trong cặp: chồng biên, một-hai, kéo
  người. Đây là class của tấn công biên.
- **3-3 — hai bộ ba:** [LW+ST+RW] trên ghim hàng thủ,
  [LB+AM+RB] dưới hỗ trợ từ sau. Đây là class của tấn công
  tổng lực (xem bằng chứng Pep dưới).
- **4-2 — bốn trên + hai dưới:** [LW+AM+RW+ST] dứt điểm và
  kiến tạo, [LB+RB] giữ width và bóng hai. Đây là class khi
  đội đã ép sân và cần người dứt điểm trong box.
- **2-4 — hai trên + bốn dưới:** [ST+AM] là mũi nhọn trung
  lộ, [LB+LW+RW+RB] bao quanh hỗ trợ từ rộng và sau. Đây là
  class khi đội chơi qua trung lộ với hai mũi nhọn.

Class không cố định trong cả phase tấn công: cùng một đợt
tấn công, 6 có thể bắt đầu ở 2-2-2 (tấn công biên), chuyển
sang 3-3 khi số 10 dâng lên ghim hàng thủ, rồi thành 4-2 khi
cả hai hậu vệ biên đã lên cao. Vì vậy class cũng phải đo
theo từng đợt tấn công, giống như shape đo theo phase. Và
người được giải thoát (file 53) khi gia nhập một cụm sẽ làm
đổi class của cụm đó — ví dụ một hậu vệ biên được giải thoát
dâng lên sẽ biến cặp [LB+LW] thành bộ ba, đẩy class từ 2-2-2
sang 3-3.

## Bằng chứng thật — Pep all-out attack (ảnh ba gửi)

Video "Pep's Manchester City ALL-OUT ATTACK Tactics | Pep's
Tactics When City Need Goals" (@SpreadSheet Soccer). File
này chỉ ghi những gì đọc được từ caption hai ảnh ba gửi
ngày 2026-10-30, không suy thêm đội đối thủ hay tỉ số:

- Ảnh 1: "In attack, even Rodri pushed high leaving just
  Walker in midfield." Ngay cả pivot cũng dâng cao, chỉ còn
  Walker một mình ở tuyến giữa. Đây là phase transformation
  ở mức cực đoan: người giữ pivot cũng đổi line.
- Ảnh 2: "Forming a 3-1-3-3 with Gundo under Haaland."
  Shape tấn công tổng lực là 3-1-3-3, Gündoğan đá dưới
  Haaland. Rest defence chỉ còn 4 người (3 DEF + 1 HOLD là
  Walker) — đó là giá risk của all-out attack, và nó khớp
  với luật liberation: đội chấp nhận giảm người giữ nhà để
  tăng người tấn công.
- Hàng 6 phía trên của 3-1-3-3 (MID 3 + ATT 3) chính là
  class phân rã 3-3: hai bộ ba, với Gündoğan là cầu nối
  giữa bộ ba dưới và Haaland ở bộ ba trên. Tức class 3-3
  không phải lý thuyết suông — nó là shape thật của Pep khi
  cần bàn thắng.

Vì video không xác minh được đủ 10 slot nên all-out attack
không ép vào map slot của 4-2-3-1 mà nằm ở hằng riêng
CITY_ALLOUT_3133 trong code (shape + strata + 4 cái tên đã
xác minh). Ép đủ 10 slot từ hai ảnh mờ là bịa số. Nhãn nguồn
theo file 56: CITY_ALLOUT_3133 là node single-source (một
video duy nhất), chưa phải luật established, không được trích
như luật đã có nhiều nguồn xác nhận.

## Hệ quả cho engine

1. Position phải ghi theo phase: position(slot, phase), không
   phải position(slot) duy nhất. File 52 cần mở rộng theo
   hướng này.
2. Role cũng đổi theo phase: hậu vệ biên lúc build-up mang
   role inverted, lúc tấn công mang role winger. Role theo
   phase, không phải role cố định.
3. Liberation đo theo phase đã đúng — giờ có lý do cấu trúc:
   vì shape đổi theo phase nên số người được giải thoát cũng
   đổi theo phase.
4. Sim cần phase detection (có bóng + 1/3 sân + timer chuyển
   đổi) và shape table theo phase; sim hiện tại giữ slot cố
   định nên chưa mô phỏng được biến đổi này.

## Gap mở

1. Mapping shape riêng của từng đội (City, MU Carrick, các
   đội khác) — hiện chỉ có mẫu chuẩn + một bằng chứng Pep.
2. Class phân rã đo thật: cần tracking vị trí từng tick để
   xác định cụm nào đang hoạt động trong từng đợt tấn công.
3. Set piece shapes: phạt góc/phạt trực tiếp có shape riêng,
   chưa đưa vào hệ phase này.
