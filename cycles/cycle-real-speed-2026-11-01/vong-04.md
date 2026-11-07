# LAP-10X vòng 4 — D2 trần flight scale theo vật lý (2026-11-01)

- Ref: D2 (CYCLE.md) + phát hiện hour-2 (trần 90 tick bóp chết chuyền dài 76–80m).
- Làm: chỉ sửa `engine/src/sim.ts`: thêm `passFlightCap(f)` = max(90, ceil(passDist/20×30×1.5)), thay `age > 90` trong nhánh pass của `advanceFlight`. Backup pre-D2: `sim-pre-d2.ts` (= D1, đã verify); backup post-D2: `sim-post-d2.ts`. Corner (90) và shot (150) KHÔNG đụng. Pass ≤40m giữ nguyên đúng 90 (40/20×30×1.5 = 90).
- Cơ sở vật lý: DRAG_K 0.012 → thời gian bay 80m chỉ tính drag ≈ 123 tick; cap 180 cho ~46% dư cho bounce/curve/lead drift. Hệ số 1.5 là PROVISIONAL.
- Phát hiện 1 — hiệu ứng TRỰC TIẾP, tái lập trên seed mới (systematic, GIỮ D2):
  - notReached tổng: 559→352 (seed cũ, −37%), 474→315 (seed mới 10–19, −34%).
  - GK phát bóng hỏng: 70.6%→26.6% (cũ), 72.2%→31.3% (mới); notReached của GK-dist: 135–173 → 0.
  - Chuyền thành công: 71.6%→74.5% (cũ), 71.1%→73.4% (mới).
  - toGK fail rate KHÔNG đổi (~96% cả hai mẫu) — GK nhận bóng không chạy tới điểm rơi nên nới trần không cứu được toGK; đó là gap ở hành vi receiver, không phải trần flight. toGK attempts còn TĂNG (cũ 416→477, mới 386→453) vì GK tham gia nhiều hơn khi phát bóng thành công (GIẢ THUYẾT — log chỉ cho tương quan attempts tăng, chưa đo cơ chế).
  - Phase mix lật có hệ thống: toGK-fail từ {progression 271, build_up 129} → {build_up 450, progression 0} (cũ) và {246, 123} → {431, 0} (mới) — chơi bóng từ GK thành công kéo trận đấu về build_up.
- Phát hiện 2 — bàn thắng: surge ở seed cũ (28→46) KHÔNG tái lập ở seed mới (36→37). Kết luận: surge seed cũ = phân kỳ hỗn loạn (chaos), KHÔNG phải hiệu ứng hệ thống của D2. Pooled 20 seed D1 64 (3.20) vs D2 83 (4.15) vẫn cao hơn target 2.5–3.0 — nhưng fresh-seed control nói không có bằng chứng hiệu ứng hệ thống cỡ seed gốc (diff seed mới +1/10 trận, khoảng không định rộng); bàn cao là vấn đề calibration (sút 39–41/trận vs target 22–28) chứ không phải lỗi D2.
- Phát hiện 3 — phạt đền cao có hệ thống từ D1-speed, KHÔNG phải D2: seed mới D1 15 pens = D2 14 pens (D1: 10 bàn, 3 cứu, 2 lệch; D2: 13 bàn, 1 cứu, 0 lệch); seed cũ D1 8 vs D2 23 là chaos như bàn. Pooled pens D2 37/20 trận (1.85/trận, 35% tổng bàn) vs thực ~0.3/trận — backlog calibration (đường foul→pen: tỉ lệ foul trong vòng cấm và/hoặc roll 25% + điều kiện <18m), không phải finding chặn D2.
- Phát hiện 4 — save rate: pooled events-based D1 79.4% (246/310) vs D2 72.5% (219/302), rơi −6.9pp; D1 pooled chỉ thấp hơn baseline giờ 3 (80.7%) có 1.3pp (số 75.2% cũ đã trộn nhầm save baseline tiền-D1 với bàn D1 — sửa theo QC-D2, xem qc-d2.md); fresh-seed D1 77.4% vs D2 76.0% — thấp hơn baseline một phần do thành phần (pens kéo xuống; open-play pooled prevented D1 85.6% → D2 80.4%, gộp 83.0%). Backlog calibration, không phải lỗi D2.
- Lưu ý kế toán: chênh save-events vs prevented-saves ±1 tái diễn ở cả 4 mẫu (save-on-goal hoặc save thiếu event) — nhiễu mức ±1, ghi nhận, không lái calibration.
- Sửa trong vòng: chỉ D2 (đã nêu). Test 80/80 PASS, không test nào phải sửa theo.
- Còn: D3 từ options vong-03 (penalty GK theo khoảng cách và/hoặc cấm GK khi carrier final-third + đo substitution); D4 wiring; calibration: sút (39–41/trận), pens (~1.5/trận), save, foul/thẻ; vòng 5–10; QC riêng cho D2 trước khi gọi D2 xong.
