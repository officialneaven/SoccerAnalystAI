# Atomic core — cách tính siêu logic vi mô cho mọi thông số

Ngày: 2026-10-30. Theo yêu cầu ba: tất cả kiến thức và thông
số đều cần bổ sung, tất cả thông số đều động, và phải có một
cách logic tính toán mọi thứ mọi thông số một cách siêu logic
vi mô nguyên tử, để phản ánh đúng nhất khả năng hiện tại.

## Nguyên tắc quản trị (luật, không chỉ code)

Không một chỉ số nào, không một công thức sim nào, không một
điểm suitability nào được phép có công thức riêng. Mọi con số
trong hệ chỉ được là một trong ba dạng:
- (a) ATOMIC FACTOR: hàm của input vi mô.
- (b) AGGREGATION: đếm / tổng / trung bình trên các atomic actions.
- (c) PRODUCT: tích các atomic factors (current ability).
Chỉ số nào không viết được dưới dạng này thì chưa được thêm
vào, cho tới khi viết xong phân rã nguyên tử của nó. Đây là
cái làm cho mọi thông số động và nhất quán với nhau: đổi một
thuộc tính, một grade phong độ, một giá trị mệt mỏi, mọi chỉ
số phụ thuộc đều chuyển động qua cùng một hàm, không bao giờ
có hai công thức mâu thuẫn nhau.

Code: `engine/src/atomic.ts`. Sim đã nối vào: hàm fatigue của
sim giờ delegate về `atomic.fatigueFactor`, không còn công thức
thứ hai trong sim (test 6/6 pass sau khi nối).

## Các tầng nguyên tử, từ nhỏ tới lớn

- L0 micro inputs: thuộc tính (1–20), khoảng cách (m), góc,
  tốc độ, áp lực (khoảng cách đối thủ gần nhất + số người
  pressing), zone (1/3 sân), phase, phút, tỉ số, energy, form,
  sharpness.
- L1 atomic factors (mỗi cái 0–1 trừ khi ghi khác):
  - fatigue = 0.55 + 0.45 × energy/100, chấn thương nhân 0.5.
  - form = grade/3 với S=5, A=4, B=3, C=2, D=1; chưa biết grade
    thì về B = 1.00 (trung tính). S = 1.67, D = 0.33 — thang này
    rất dốc, xem lưu ý cuối.
  - sharpness = 0.85 + 0.15 × trung bình(condition, sharpness).
    Lưu ý thang FM: raw_condition/raw_match_sharpness trong save
    là 0–10000, không phải 0–100 — code đã chia 100 khi trung
    bình >100. Lỗi này từng làm overall vọt lên 956 (xem dưới).
  - suitability = 0.5 + 0.5 × (position/100) × (tactic/100).
  - pressure = 1 − khoảng cách gần nhất/10, nhân thêm 0.2 cho
    mỗi presser thừa, kẹp 0–1.
  - distance = 1/(1 + dist/40).
  - zone value (Sakura v1, không phải Opta/WIRIS): sân nhà 0.04,
    giữa sân 0.10, cuối sân 0.25.
  - opponent = 1 + (sức mạnh mình − sức mạnh đối phương)/200.
  - score state: bị dẫn 1.1, dẫn trước 0.9, hòa 1.0.
- L2 atomic actions (mỗi action trả xác suất/chất lượng):
  evalPass, evalShot, evalTackle, evalAerial, evalPress,
  evalPacking, evalPossessionValueAdded. Ví dụ evalPass =
  skill(passing/vision/decisions) − áp lực − khoảng cách, nhân
  fatigue × form × sharpness; rồi nhân tiếp controlProb
  (first_touch/technique của người nhận − áp lực).
- L3 current ability (khả năng HIỆN TẠI, không phải CA tĩnh):
  overall = trung bình passing/shooting/defending/physical,
  mỗi cái = thuộc tính có trọng số × fatigue × form × sharpness
  × suitability × opponent. Cùng một cầu thủ, phút 0 và phút 80
  là hai con số khác nhau — đó mới là "khả năng hiện tại".
- L4 metrics: M01–M100, suitability, advanced stats — tất cả
  là aggregation của L2 hoặc product của L1. Ví dụ M72 chính
  xác chuyền = trung bình evalPass.successProb trên các đường
  chuyền đã thực hiện, không phải công thức riêng.
- L5 impact: MBAPPE kiểu Sakura, packing, PV/xT — tất cả là
  aggregation của L2 có trọng số bằng zone value L1.

## Kiểm chứng động (script `engine/current-ability.ts`)

Cùng một cầu thủ, cùng zone/phases/tỉ số, chỉ đổi energy và form:
- Bruno Fernandes: fresh (E100, form B) overall 60.4 → phút 80
  (E73) 53.0 (−12.2%). Chuyền atomic 15 m, đối thủ 8 m: 0.806 →
  0.708. Sút 20 m: 0.177 → 0.155.
- Cunha: fresh 47.9 → phút 80 (E40, mệt nhất) 35.0 (−27.0%).
  Chuyền atomic: 0.722 → 0.527. Đây là cầu thủ mệt nhất trận
  mẫu, và current ability của nó sụt mạnh nhất — đúng hướng.
- Šeško: fresh 53.0 → phút 80 (E62) 43.9 (−17.1%). Chuyền:
  0.707 → 0.586. Sút: 0.173 → 0.144.
- Form, cùng energy phút 80: Bruno form S 88.4 vs form D 17.7;
  Cunha 58.3 vs 11.7; Šeško 73.2 vs 14.6. Form một mình làm
  overall lệch ~70 điểm — vì thang tĩnh S=5/D=1 là tỉ lệ 5:1.
  Đây là thông số ba cho, con giữ nguyên, nhưng ghi rõ: thang
  này rất dốc, công thức điểm rơi phong độ sau này nên nén lại
  (ví dụ thang log) nếu không muốn phong độ D biến cầu thủ
  giỏi thành cầu thủ yếu hoàn toàn. Con không tự nén vì ba chưa
  cho công thức mới.

## 2 lỗi đã bắt trong lúc xây atomic (ghi rõ)

1. Sharpness vọt: condition/sharpness FM là thang 0–10000, code
   đầu chia 100 nên sharpness = 15.85, overall vọt lên 956, chuyền
   atomic = 1.000 cho mọi trạng thái (không còn động). Đã sửa:
   trung bình >100 thì chia 100 trước, overall về 47–60, chuyền
   atomic về 0.71–0.81 fresh và 0.53–0.71 khi mệt.
2. Sim nối atomic bị thiếu import (ReferenceError, 5/6 test fail).
   Đã sửa import, test về 6/6 pass. Bài học: nối core phải chạy
   test ngay, không báo xong bằng lời.

## Những gì atomic chưa bao phủ (gap mở, không giấu)

- Sim hiện chỉ nối fatigue vào atomic; các công thức sút/chuyền/
  tackle trong sim vẫn là công thức cũ (tương tự nhưng chưa phải
  cùng một hàm evalPass/evalShot). Nối toàn bộ sim sang atomic
  là bước tiếp theo, cần calibrate lại vì xác suất sẽ đổi.
- Zone value Sakura (0.04/0.10/0.25) là giá trị tự đặt v1, chưa
  được đo từ dữ liệu thật hay sim — PV/xT dùng nó chỉ có ý
  nghĩa tương đối trong hệ Sakura.
- Sharpness hiện ~1.00 cho mọi cầu thủ mẫu vì condition trong
  save gần như tối đa — tức sharpness chưa phân biệt được cầu
  thủ nào, cho tới khi có dữ liệu condition biến động thật.
