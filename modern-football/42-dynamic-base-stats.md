# Base stats động — đổi 1 số, cả dàn đi theo

Ngày: 2026-10-30. Theo luật ba nhắc lại: mọi thông số đều dynamic.
Kiến trúc chốt: chỉ BASE STATS được lưu; mọi thông số còn lại đều
là hàm tính từ base, tính lúc đọc, không lưu thành số cứng. Đổi 1
base thì tất cả các hàm phụ thuộc vào nó đổi theo — và CHỈ các hàm
phụ thuộc mới đổi, không phải mọi số đều nhảy lung tung.

## Nguyên tắc lưu trữ (bắt buộc)

- Mỗi giá trị base lưu kèm: giá trị + nguồn + mô hình (nếu có) +
  mùa giải + ngày lấy. Ví dụ: xG phải ghi rõ là Opta xG, Understat
  xG, hay FM xG — ba mô hình khác nhau, không bao giờ trộn vào
  cùng một trường rồi tính tiếp.
- Derived KHÔNG được lưu đè lên base. Nếu một báo cáo cần số
  derived, nó ghi công thức + base version, không ghi số trần.
- Đổi base = tạo version mới, chạy lại toàn bộ đồ thị phụ thuộc,
  diff trước/sau phải in ra được (demo dưới làm đúng như vậy).

## Base stats là gì — và lấy từ đâu

Base chia 3 tầng, tầng dưới nuôi tầng trên:

Tầng 0 — Thuộc tính và danh tính (ít đổi nhất):
- 52 thuộc tính FM (passing, finishing, pace...), vị trí + độ thành
  thạo từng vị trí, chân thuận, traits, CA/PA, hợp đồng, giá.
  Nguồn: FM84 save (đã có, 1,462 cầu thủ PL). Khi có save mới thì
  thay tầng này, toàn bộ suitability và current ability đổi theo.

Tầng 1 — Sự kiện và số đếm mùa giải (đổi theo từng trận):
- Passes attempted/completed, progressive passes, key passes, CCC,
  crosses, dribbles, shots, shots on target, shots outside box,
  tackles, interceptions, possession won/lost, pressures, blocks,
  clearances, fouls, mistakes leading to goal, minutes, goals,
  assists, xG, xA, distance, sprints.
  Nguồn: FM84 season history (đã có); mùa thật: FBref (số Opta),
  Understat (xG/xPts riêng), Premier League/Opta Analyst.
- Event + tracking (để đo thời gian, build-up, pressing escape thật):
  nguồn Opta/Stats Perform. Đây là tầng đắt nhất và khó lấy bulk
  nhất — xem cảnh báo StatsHub dưới đây.

Tầng 2 — Trạng thái động trong trận (đổi theo từng phút):
- Energy, form grade, condition, sharpness, chấn thương, tỉ số,
  zone, phase. Nguồn: engine sim (đo trực tiếp) hoặc tracking thật.
  Tầng này nhân vào mọi hàm atomic (fatigue × form × sharpness ×
  suitability) nên một cầu thủ phút 0 và phút 80 là hai con số khác
  nhau dù thuộc tính gốc không đổi.

## Bản đồ nguồn — nói rõ cái nào lấy bulk được, cái nào không

- Opta (qua FBref + Premier League/Opta Analyst): lấy được bảng
  squad/player (standard, shooting, passing, misc) theo mùa — đây
  là base bulk chính cho mùa thật, đã dùng cho file 41 (FBref
  2026/27 sau 8 vòng). Opta xG thì khác Understat xG, ghi model
  riêng.
- Understat: xG/xPts theo mô hình riêng, đã dùng cho file 41.
  Không trộn với Opta xG.
- Footystats: đưa vào danh sách nguồn cần tra (team/player stats,
  xG, form) — CHƯA mở kiểm chứng trang 2026/27 trong đợt này,
  nên chưa ghi số nào từ Footystats vào file nào. Tra xong mới ghi.
- StatsHub: KHÔNG lấy bulk được. Audit trước đây (file 07/09) đã
  kết luận: trang stats-explained chỉ có 39 stats dù quảng cáo
  "60+", định nghĩa theo Opta, KHÔNG có API miễn phí, KHÔNG có
  xuất CSV, KHÔNG tìm thấy trang điều khoản — nên StatsHub chỉ
  dùng làm tài liệu định nghĩa + tra cứu mẫu nhỏ từng cầu thủ
  (kèm nguồn + phiên bản database), không phải base bulk. Ai nói
  "lấy hết StatsHub" là nói quá.
- FM84: base thuộc tính + lịch sử mùa giải, đã có đầy đủ.

## Đồ thị phụ thuộc (base → derived)

- passing/vision/technique/decisions → skill chuyền → evalPass →
  pass accuracy, progPass, keyPass, escapeRate, build-up.
- finishing/composure/off_the_ball/long_shots → evalShot → bàn/sút,
  xG/sút, G−xG, conversion funnel.
- tackling/marking/positioning/anticipation → evalTackle → tackles
  won, duels, press effective, transition.
- pace/stamina/strength/acceleration → tốc độ, quãng đường, sprint,
  fatigue drain → energy → lại nhân ngược vào mọi hàm (vòng động).
- energy → fatigueFactor → currentAbility toàn bộ + evalPass +
  evalShot + evalTackle (một số, ba tầng cùng đổi).
- formGrade → formFactor → currentAbility toàn bộ + evalPass +
  evalShot (cảnh báo: thang S=5/D=1 rất dốc, D làm overall còn 1/3).
- suitability (vị trí × chiến thuật) → suitabilityFactor →
  currentAbility toàn bộ.
- minutes → mọi chỉ số /90 (đổi minutes mà không đổi số đếm thì
  mọi /90 đều đổi — đó là lý do /90 luôn phải đi kèm minutes).
- shots/SoT/goals/xG → G/Sh, SoT%, xG/shot, G−xG, xPts proxy.
- big chances created/conceded → bigDiff → đánh giá tấn công/phòng
  ngự tách khỏi bàn thắng (bàn thắng nhiễu hơn big chance).

## Demo chạy thật — đổi 1 số, dàn đi theo (engine/dynamic-demo.ts)

Cầu thủ: Bruno Fernandes, thuộc tính FM (passing 18, vision 18,
technique 18, finishing 15, composure 14...), suitability vị trí
92 / chiến thuật 81.1, đối thủ strength 92.

- BASE (energy 100, form B): overall 57.6 (chuyền 71.9 / sút 62.3 /
  thủ 34.6 / thể chất 61.7); chuyền 15 m xác suất thành công 0.793;
  sút 20 m 0.195.
- PATCH-A energy 100 → 73 (phút 80): overall 57.6 → 50.6 (−12%);
  chuyền 0.793 → 0.697; sút 0.195 → 0.172. Một số energy đổi thì
  cả current ability lẫn xác suất chuyền/sút cùng đổi.
- PATCH-B finishing 15 → 17 (+2): sút 62.3 → 65.6, overall 57.6 →
  58.4, sút 20 m 0.195 → 0.206 — nhưng chuyền KHÔNG đổi (71.9),
  thủ KHÔNG đổi, thể chất KHÔNG đổi. Chứng minh đồ thị có chọn
  lọc: chỉ dependents mới đổi, không phải mọi số đều nhảy.
- PATCH-C form B → D: overall 57.6 → 19.2 (còn 1/3); chuyền 0.793
  → 0.264; sút 0.195 → 0.065. Thang form hiện tại quá dốc, chờ
  công thức điểm rơi phong độ của ba để nén lại (đã ghi từ file 33).

Đội: MU 2026/27 sau 8 vòng (file 41: bàn 10, sút 155, trúng đích
40, xG 13.23, thủng 13, xGA 9.57, big chance tạo 18/thủng 25).

- BASE: bàn/sút 0.065, trúng đích 25.8%, xG/sút 0.085, bàn−xG
  −3.23, thủng−xGA +3.43, bigDiff −7.
- PATCH-D bàn 10 → 13 (3 cú sút thành bàn): bàn/sút 0.065 →
  0.084, bàn−xG −3.23 → −0.23 — nhưng trúng đích, xG/sút, thủng,
  bigDiff KHÔNG đổi. Và ĐIỂM SỐ không suy ra từ đây: 3 bàn thêm
  rơi vào trận nào mới biết có thêm điểm hay không, cần dữ liệu
  match-level, không được cộng điểm ẩu.
- PATCH-E xG 13.23 → 21.5 (chất lượng sút bằng Arsenal) mà bàn
  vẫn 10: xG/sút 0.085 → 0.139 nhưng bàn−xG tệ đi thành −11.50.
  Bài học: tăng xG một mình mà bàn không tăng thì không phải
  "tiến bộ", mà là dứt điểm tệ đi so với cơ hội. Dynamic có
  nghĩa là phải đọc cả dàn cùng lúc, không đọc một số lẻ.

## Việc tiếp theo (chưa làm, ghi để không quên)

1. Viết bộ nạp base theo schema (value, source, model, season,
   date) cho 4 nguồn bulk: FM84, FBref/Opta, Understat, và
   Footystats sau khi kiểm chứng — thay vì mỗi file tự ghi số
   rời rạc như hiện tại (file 29/31/37/39/41 đang là các snapshot
   rời).
2. Gắn version cho base: mỗi lần base đổi, chạy lại demo diff
   như trên cho toàn bộ cầu thủ PL + 20 đội, in ra danh sách
   derived đổi nhiều nhất — đó mới là "dynamic" vận hành thật,
   không chỉ demo 1 cầu thủ + 1 đội.
3. Công thức điểm rơi phong độ của ba vẫn là mảnh ghép thiếu lớn
   nhất: formFactor hiện tại là thang tĩnh S=5/D=1, và demo trên
   cho thấy nó có sức phá lớn nhất trong tất cả các factor.
