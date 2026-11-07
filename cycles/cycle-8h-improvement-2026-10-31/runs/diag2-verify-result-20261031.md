# Verify độc lập diag2 — kết quả (chạy 2026-10-31 ~23:23 giờ Việt Nam)

- Lệnh: `cd engine && node diag2.ts` (node v24.22.1), exit 0, 25.3s.
- Fixture: `fixtures-mu-vs-arsenal.json`, seeds [42, 1, 2, 3, 4], 5400s, 30 ticks/s.
- Log thô: `runs/diag2-verify-20261031.log` (1956 bytes).
- Phạm vi script trên disk: CHỈ (a) offside presence, (b) năng lượng, (c) phân bố state, (d) tốc độ 1s-window. Script không in số bàn thắng, GK save, pass-failure split, FK, lỗi/thẻ, corner — các số đó không thuộc lần verify này (xem mục chưa verify).

## Đối chiếu với số coordinator đã báo (trùng khớp toàn bộ trong phạm vi script)

| Hạng mục | Coordinator báo | Con đo lại | Verdict |
|---|---|---|---|
| Tốc độ parity (loại kickoff/goal/penalty/free_kick) | 10.94 m/s (FAKE) | 10.94 m/s, teleports 0 | ✓ KHỚP |
| Tốc độ FULL-exclusion (loại thêm throw_in/corner/goal_kick/gk_8s/second_ball/dropped) | ~5.56 m/s | 5.56 m/s, teleports 0; top-10: 5.56 (seed4,t1680), 5.55, 5.53, 5.48, 5.47… | ✓ KHỚP |
| Năng lượng HT (tick 81000) | 85.6 | 85.6 (theo seed: 85.3, 85.2, 86.2, 86.0, 85.5) | ✓ KHỚP |
| Năng lượng FT (tick 162000) | 63.0 | 63.0 (theo seed: 62.7, 63.2, 63.5, 63.8, 61.6); playerMetrics energyEnd mean = 63.0 → snapshot energy là LIVE | ✓ KHỚP |
| Offside presence, khung tấn công đúng | home 3.8%, away 9.1%, median margin 0.1m | home 1016/27010 = 3.8%, away 2456/27010 = 9.1%, tổng 3472/54020 = 6.4%, median margin 0.1m, max 26.8m | ✓ KHỚP |
| Phân bố state (tổng 594220, undefined 73.3%) | Holding Line 22241, Marking 31534, Pressing 20962, Jockeying 14892, Covering 14239, Guarding 767 | Giống hệt từng count: Holding Line 22241 (3.7%), Marking 31534 (5.3%), Pressing 20962 (3.5%), Jockeying 14892 (2.5%), Covering 14239 (2.4%), Guarding 767 (0.1%), undefined 435565 (73.3%); thêm: Standing 53399, Distributing 333, Holding Ball 281, Diving 5, Preparing for Save 2 | ✓ KHỚP (count giống hệt) |
| Snapshot | HT tick 81000, FT tick 162000 | 5402 snapshots/seed, firstTick 0, lastTick 162000, tổng 27010, non-30-tick spacings = 5 | ✓ KHỚP |

## Chưa verify bởi lần chạy này (vẫn là số coordinator báo, chờ đo lại)
- GK save 80.5% trên target, blocks 8.1%, counterfactual 2.46 bàn/trận.
- Pass: kick success 90.7%, 65.8% lỗi xảy ra sau cú sút thành công; split kickFailed 499 / controlLost 479 / intercepted 322 / notReached 157; GK distribution fail 82.5%; `pass_failed` thiếu field underPressure/third/distance/destination.
- FK 0/24, funnel 8 on-target → 8 saved, 2 blocked, 14 off-target; wall trang trí ở technique 17–18.
- Fouls 10.8/trận, yellows 1.60 (2.00 nếu tính second yellow), 54 fouls vs kỳ vọng 70.5.
- Goals 1.60/trận, shots 24.8, corners 12 → 4 header shots.
- Các số này cần chạy riêng bằng `measure-goal-breakdown.ts`, `measure-pass-failures.ts`, `measure-restarts.ts`, `measure-goals-seeds.ts` (đã có sẵn trong `engine/`) — xếp vào các giờ tiếp theo, mỗi giờ một script, không chạy song song nhiều sim.

## Hệ quả cho calibration
- Được phép dùng làm nền đã verify: tốc độ thật ~5.56 m/s (parity 10.94 là ảo do restart placements), năng lượng HT 85.6 / FT 63.0, offside presence lệch home/away 3.8% vs 9.1%, phân bố state như trên.
- Câu hỏi tốc độ gửi ba (có muốn ~9–10 m/s thật không) vẫn là quyết định nền tảng, dựa trên số đã verify này.
- Các số GK/pass/FK/foul KHÔNG được dùng làm nền chốt cho tới khi đo lại bằng measure-*.ts.
- Không đổi số engine nào trong lần verify này (chỉ đo).
