# Checkpoint Engine — giờ 3, 2026-11-01 ~02:22–02:50 giờ Việt Nam

- Trụ: ENGINE + SỐ LIỆU duy nhất. Chỉ đo + chuẩn bị, không đổi số engine nào, không sửa `src/` hay `test/`, không sửa UI, không làm việc trụ Chiến thuật.
- Trạng thái cycle: ☐ Not done (chưa LAP-10X đầy đủ, chưa green_bug_free cho bất kỳ deliverable mới nào trong 8h này).
- Việc giờ trước đã xong (không làm lại): verify diag2 (giờ 0), verify diag-engine 5 seed + phát hiện chuyền về GK hỏng 97.1% (giờ 1), trace timeout chuyền về GK + đối chiếu corner 12→4 (giờ 2), review độc lập giờ 2 (sửa cách đọc event x, hướng giờ 3 = calibration design).

## Đã làm trong giờ 3

### 1. Đo chung sút + GK + chặn + chuyền + thẻ + việt vị trên 10 seed — 1 pass tuần tự
- Script đo mới (chỉ đo, ngoài `src/`/`test/`): `runs/measure-calib-10seed.ts`, log: `runs/measure-calib-10seed-20261101.log` (31.2s, exit 0, seeds 42,1–9, fixture MU–Arsenal, 90 phút).
- Kết quả tổng: bàn 17 (1.70/trận), sút 245 (24.50), chuyền 7876/2852 fail (73.4%), foul 122 (12.20), việt vị events 35, presence 6.5%, corner 25 → 7 header shots.
- Đối chiếu subset 5 seed đầu với giờ 1: khớp từng số (bàn 8, sút 124 = 7 shot-linked + 33 saved + 10 blocked + 74 off, chuyền 3888/5345 = 72.7%, foul 54, tới GK 2/68, GK phát bóng 18/85, corner 12 → 4 header). Đo 10 seed tái lập được 5 seed cũ → baseline đáng tin.

### 2. Gỡ 2 nuance của split sút (bằng 2 script verify riêng, mỗi script 1 pass tuần tự)
- `runs/goal-details-10seed.ts` → `goal-details-10seed-20261101.log`: 17 bàn = 11 bàn open-play gắn sút + 5 bàn penalty (seed 5: 3, seed 8: 2) + 1 bàn header corner (seed 42). Giải thích seed 5 (xG 3.01 nhưng 0 bàn open): cả 3 bàn đều là penalty.
- `runs/verify-saves-10seed.ts` → `verify-saves-10seed-20261101.log`: split sút đúng = blocked 22 + open on-target 77 (66 saved + 11 bàn) + penalty 7 (5 bàn + 2 saved, 0 off) + header 7 (1 bàn + 3 saved + 3 off) + open off 132 = 245 ✓. On-target thật 88, save events 71 = 88 − 17 ✓. Script đo chung ban đầu xếp penalty + header vào off-target (thiếu gkDist) — đã sửa, không dùng split cũ.
- Save rate theo định nghĩa khóa (save events / (save events + tổng bàn)) = 71/88 = 80.7% (10 seed); cùng định nghĩa trên 5 seed = 35/43 = 81.4% (khác 80.5% gkDist-only của giờ 1 — khác định nghĩa, không mâu thuẫn).

### 3. Xác nhận gap file-66 cho pass_failed (từ dump, không chạy sim mới)
- Union keys của pass_failed trong dump 5 seed: không có distance/underPressure/third; pass thành công có đủ 3 field. Mọi split pass_failed theo khoảng cách/áp lực/1-3 sân hiện tại = BLANK, không suy từ pass thành công. Đưa vào design mục quyết cần duyệt (wiring emit, không đổi số).

### 4. Design calibration (file riêng, không ghi đè checkpoint cũ)
- `runs/calibration-design-10seed-2026-11-01.md`: định nghĩa khóa (save rate, shot split, 3 cách đếm thẻ, offside correct-frame, event x = bóng lúc resolve, pass_failed BLANK), baseline 10 seed đầy đủ, 4 quyết cần ba duyệt riêng (trần flight 90 tick, cấm chuyền dài về GK, wiring field pass_failed, mục tiêu số sút/GK/chặn), việc còn mở.
- Chuyền tới GK trên 10 seed: 5/138 = 96.5% fail (notReached 93, kickFailed 44, intercepted 1; phase build_up 92 / progression 45 / attacking_transition 1) — anomaly giờ 1 đứng vững trên mẫu lớn hơn. GK phát bóng: 44/159 = 78.3% fail (notReached 111).
- Thẻ theo 3 cách đếm (10 seed): (a) yellow_card 21, (b) yellow-shown 24, (c) red 3; kỳ vọng ở 0.28/foul = 34.2 — hệ số 0.28 chưa có nguồn thật gắn kèm, ghi rõ khi calibration thẻ.
- Việt vị "cuối": presence correct-frame 6.5% (10 seed) vs 6.4% (5 seed) — ổn định, không còn là việc mở lớn.

## Không làm trong giờ này (theo cổng)
- Không sửa `src/`/`test/`, không đổi số engine, không áp dụng 4 quyết mục 3 của design khi chưa có duyệt riêng của ba (trừ sửa bug rõ ràng có test — giờ này không có bug nào đủ điều kiện đó).
- Không chạy nhiều sim song song: 3 script chạy tuần tự, mỗi script 1 process.

## Việc còn mở (theo thứ tự cho các giờ sau)
1. Chờ ba duyệt 4 quyết trong design (trần flight, target selection GK, wiring pass_failed, mục tiêu số) — checkpoint giờ sau không tự áp dụng.
2. Sút 2 tầng, fatigue, recycle, tốc độ, atlas — mỗi giờ một script, theo diagnostic.
3. Save-kind detail: prefix "parried header"/"parried penalty" không match detail thực tế (verify ghi caught 53 / parried 13 / parriedBehind 5) — tổng save đã khớp, split kind chờ đọc lại emit path, không dùng cho calibration.
4. Mọi thay đổi làm đổi số engine vẫn chờ duyệt riêng của ba.

## Cổng
Không thanh toán, không đăng công khai, không gửi tin ra ngoài, không xóa vĩnh viễn, không deploy production trừ khi ba bấm riêng. Không bịa dữ liệu, thiếu = BLANK. Deliverable chưa đủ LAP-10X + audit theo vòng + QC độc lập thì giữ Not done, không ghi green_bug_free. Dừng ngay khi ba nói dừng ở bất kỳ chat nào, hoặc quá 2026-11-01 07:15.
