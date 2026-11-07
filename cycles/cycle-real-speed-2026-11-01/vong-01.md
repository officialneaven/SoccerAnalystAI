# LAP-10X vòng 1 — D1 tốc độ thật (2026-11-01 sáng)

- Ref chốt trước vòng: baseline khóa đợt 8h giờ 3 (10 seed 42,1–9, fixture MU–Arsenal) + dải locomotion thực (walk ~2, jog ~4–5.5, sprint ~9.5 top) + test suite engine 80 test.
- Làm: chỉ sửa `engine/src/sim.ts` `movePlayer` (backup `backup/sim-20261101-pre-speed.ts`): base (0.05 + pace/20×0.07) → (0.073 + pace/20×0.102); effortMult sprint 1.2 → 1.8, walk 0.5 → 0.45, jog giữ 1; cap displacement theo độ lớn vector (bỏ clamp từng trục). energyFactor không đổi.
- Phát hiện (đo cùng 10 seed, tuần tự):
  - Test: 80/80 PASS (lưu ý tool: `node --test test/` lỗi resolve module; chạy `node --test test/*.test.ts` mới đủ suite).
  - Top speed FULL-exclusion: 5.56 → 8.54 m/s ✓ (top-10: 8.54/8.48/8.42 — khớp sprint pace20 9.45 × fatigue ~0.9). Parity top 11.01 là restart placements, bỏ qua theo luật cũ.
  - Bàn: 1.70 → 2.80/trận — VÀO target 2.5–3.0 ✓. xG 1.46 → 2.24/trận (mỗi đội 1.12, target 1.3–1.6 — còn dưới nhưng gần hơn).
  - Sút: 24.50 → 42.40/trận — VƯỢT target 22–28 ✗ (mỗi đội 21.2 vs 11–14). Shot trigger nhạy với tốc độ — cơ chế range-entry (vào range nhiều hơn → roll 15% nổ nhiều hơn) là GIẢ THUYẾT, chưa trace; ablation chỉ chứng minh tốc độ→sút — lever calibration D5 phải kéo xuống.
  - Save khóa: 80.7% (71/88) → 81.5% theo định nghĩa events (123/(123+28)); theo prevented-saves là 122/150 = 81.3% — chênh nhau do 1 save-on-goal (GK chạm bóng nhưng bóng vẫn vào — hiện tượng mới ở tốc độ cao, chưa xác định case cụ thể). Về thực chất save ổn định ✓.
  - Chuyền: 73.4% → 71.6% (xa target 80–85% hơn). Mix: notReached 284 → 559 (GẤP ĐÔI — giả thuyết: receivers mất bonus chéo √2 do chuẩn hoá vector; cần trace xác nhận, chưa kết luận).
  - Tới GK hỏng: 96.5% → 96.6% (tỉ lệ không đổi) nhưng volume 143 → 416 lần (2.9x — pressing nhanh hơn → nhiều back-pass tuyệt vọng hơn, giả thuyết).
  - GK phát bóng hỏng: 78.3% → 70.6% (cải thiện).
  - Foul: 12.20 → 16.60/trận; thẻ (b) 2.40 → 5.30/trận; đỏ 1.20/trận (phi thực tế); realization 53/166 = 31.9% (vượt nominal 28% — đảo chiều so với gap cũ). Tốc độ làm tăng tần suất tackle → foul → thẻ — lever calibration D5.
  - Việt vị: events 3.50 → 3.30 (ổn định); presence 6.5% → 5.2% (10 seed), diag2 5 seed 6.4% → 5.3%, median margin 0.1m → 1.4m (vị trí việt vị sâu hơn).
  - Corner: 25 → 38; header shots 7 → 12, bàn corner 1 → 3. Deflect: 0/71 → 8 save (đường deflect không chết — ở tốc độ cũ nó chỉ không kích hoạt).
  - Năng lượng FT: 63.0 → 61.2 (5 seed diag2) — ổn định ✓ (drain theo gait, không theo mét).
- Sửa trong vòng: chỉ D1 (đã nêu). Không sửa test nào (không test nào encode hằng số tốc độ cũ).
- Còn (hole/gap mở): (1) sút vượt target — cần lever shot trigger; (2) foul/thẻ vượt — cần lever tackle/foul; (3) notReached gấp đôi — trace xác nhận giả thuyết chéo; (4) save-on-goal 1 case — xác định play cụ thể; (5) QC độc lập chưa làm; (6) vòng 2–10 chưa chạy. Vòng 1 KHÔNG chốt.
