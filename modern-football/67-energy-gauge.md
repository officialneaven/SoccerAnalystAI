# Energy Gauge — dựa đúng theo thông số chúng ta đã tạo ra

Ngày: 2026-10-31. Trả lời câu hỏi của ba: đúng, Energy Gauge không phải thanh stamina chung chung kiểu game, mà được tính thẳng từ các thông số hệ mình đã có: M01-M100, T01-T100, và mô hình suy hao v0.7 trong engine.

## Nguồn sự thật (không chế thêm hệ số mới)

Code gốc: `engine/src/sim.ts` (suy hao theo tick, 30 tick/giây) + `engine/src/atomic.ts` (fatigueFactor).

- Bắt đầu trận: energy = 100 cho mọi cầu thủ.
- Mỗi tick, theo effort lúc đó:
  - sprint: energy -= 0.0015 × staminaScale × gkRate
  - jog: energy -= 0.0005 × staminaScale × gkRate
  - walk (đã tới vị trí): energy += 0.0006 (hồi, kẹp tối đa 100)
  - staminaScale = 1.6 - stamina/20. Stamina 20 → 0.6x (hao ít), stamina 10 → 1.1x (hao nhiều).
  - gkRate: thủ môn = 0.1, cầu thủ thường = 1.
  - Kẹp: 0 ≤ energy ≤ 100.
- Giữa hiệp: mọi cầu thủ +12 energy, kẹp 100. Chấn thương không hồi.
- Chấn thương: kiểm tra mỗi phút, chỉ khi energy < 25 và không phải GK:
  risk = ((25 - energy)/25) × 0.02 × (0.5 + injury_proneness/20)

## Gauge hiển thị là gì

- Energy Gauge = energy 0-100 của từng cầu thủ, tại từng tick.
- Team Gauge không phải cộng dồn: là trung bình energy của 10 cầu thủ ngoài sân (loại GK, vì GK ~90 cả trận sẽ kéo trung bình lên sai), kèm 3 cầu thủ thấp nhất.
- Vùng hiển thị, cố định, không đổi theo cảm tính:
  - 75-100: tươi, xanh
  - 50-75: đang làm việc, vàng
  - 25-50: mệt, cam
  - 0-25: nguy hiểm, đỏ + bắt đầu kiểm tra chấn thương mỗi phút
- Hiển thị trong viewer: thanh nhỏ dưới tên cầu thủ (đúng vị trí tên đã chốt: dưới vòng chân), màu theo vùng, có fade. Trên 2D map: vòng chân đổi màu theo vùng, không vẽ thêm thanh to che sân.

## Gauge không chỉ để xem, nó nhân thẳng vào hiệu suất

`fatigueFactor = 0.55 + 0.45 × energy/100`, chấn thương nhân thêm 0.5.
Hệ số này nhân vào tốc độ, chuyền, sút, tranh chấp, đánh đầu trong `atomic.ts`.

Bảng tra nhanh:
- energy 100 → 1.00 (đủ 100% sức)
- energy 75 → 0.89
- energy 50 → 0.78
- energy 25 → 0.66
- energy 0 → 0.55 (sàn, không về 0, cầu thủ mệt vẫn chạy được nhưng yếu rõ)
- energy 50 mà chấn thương → 0.39

Đây chính là chỗ "hiệp 2 yếu đi rõ" ba chốt: không phải nói miệng, mà là hệ số nhân giảm dần theo gauge.

## Gauge lấy đầu vào từ thông số nào (map rõ)

- M01-M15 (chạy): tổng quãng đường, sprint/jog/walk, hiệp 1/2, độ sụt hiệp 2 (M95). Effort nào nhiều thì gauge tụt theo công thức trên.
- M16-M30 (pressing): pressing distance, tầm cao/trung/thấp, số episode. Pressing gần người giữ bóng được gán effort sprint, nên pressing nhiều = gauge tụt nhanh, đúng logic pressing tốn sức.
- M31-M40 (sprint cướp bóng): quãng đường + số lần sprint-to-steal, là phần sprint đắt nhất của hậu vệ/tiền vệ.
- M95-M100 (suy hao): M95 độ sụt hiệp 2, M96 hệ số mệt mỏi (= fatigueFactor), M99 nguy cơ chấn thương, M98 điểm thích hợp tổng hợp (đổi khi fatigue đổi).
- Thuộc tính: stamina (hao), work_rate (ai pressing nhiều, ai chạy nhiều), injury_proneness (nguy cơ khi <25).
- T01-T100: tactic pressIntensity cao → nhiều episode pressing → gauge tụt nhanh hơn, đội pressing cả trận sẽ thấy team gauge hiệp 2 thấp hơn đội lùi sâu.

## Ví dụ tính tay (để kiểm chứng, không phải dữ liệu thật)

Cầu thủ stamina 15 → staminaScale = 1.6 - 15/20 = 0.85.
- Sprint liên tục 1 phút (1800 tick): 1800 × 0.0015 × 0.85 = 2.30 điểm gauge mất.
- Jog liên tục 1 phút: 1800 × 0.0005 × 0.85 = 0.77 điểm mất.
- Walk liên tục 1 phút: 1800 × 0.0006 = 1.08 điểm hồi.
- Một trận hỗn hợp: 10 phút sprint, 60 phút jog, 20 phút walk, +12 giữa hiệp:
  100 - 23.0 - 45.9 + 21.6 + 12 = 64.7 cuối trận. Đúng tầm "cầu thủ trung bình ~50-65" mà code ghi chú.
- Cầu thủ pressing nặng: 20 phút sprint → riêng sprint đã mất 45.9, cuối trận rơi về vùng 25-40, đúng tầm "high-effort ~25-40" trong code.

## Gắn vào timeline-v1 + list event (file 66)

Thêm vào mỗi frame, mỗi cầu thủ: `energy`, `fatigueFactor`, `energy_zone`.
Thêm vào mỗi frame: `team_gauge {MU, BOU}` = trung bình 10 người ngoài sân.
Sinh event khi gauge vượt ngưỡng: 75 → 50 → 25, và khi chấn thương kích hoạt. Event này vào list event file 66, vì nó đổi được quyết định (thay người, lùi khối, giảm pressing).

## Cảnh báo trung thực (đừng dùng gauge sai)

- Sim hiện tại đang gán effort sprint quá thường xuyên (sprint 3-5 km/trận, cao hơn thật ~0.5-1 km) và pressing distance chiếm 62% tổng quãng đường MU. Nếu lấy thẳng effort sim ra gauge thì gauge sẽ tụt nhanh hơn thật. Muốn gauge thật thì phải sửa ngưỡng sprint + bán kính pressing trước, hoặc lấy effort từ tracking thật.
- FM không có effort theo tick, nên gauge từ FM chỉ là proxy, không phải đo thật. Tracking-only: PPDA, thời gian phản ứng cướp bóng để null, không bịa.
- Gauge của trận MU vs Bournemouth hiện tại là BLANK: chưa có tracking, chưa có energy theo tick, chỉ có 4 khung hình. Không vẽ gauge cho trận này từ file mẫu 10 giây.
