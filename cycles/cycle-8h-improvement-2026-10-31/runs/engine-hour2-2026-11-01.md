# Checkpoint Engine — giờ 2, 2026-11-01 ~01:22–01:30 giờ Việt Nam

- Trụ: ENGINE + SỐ LIỆU duy nhất. Chỉ đo + soi code (read-only), không đổi số engine nào, không sửa `src/` hay `test/`.
- Trạng thái cycle: ☐ Not done (chưa LAP-10X đầy đủ, chưa green_bug_free cho bất kỳ deliverable mới nào trong 8h này).
- Việc giờ trước đã xong (không làm lại): verify diag2 (giờ 0), verify diag-engine 5 seed + phát hiện chuyền về GK hỏng 97.1% (giờ 1), review độc lập giờ 1 (snapshot energy đã giải quyết, GK save chốt 80.5%, offside dùng 6.4%).

## Đã làm trong giờ 2

### 1. Trace 3 lần chuyền về GK hỏng dạng notReached — KẾT LUẬN MỚI, BÁC GIẢ THUYẾT GIỜ 1
- Script đo mới (chỉ đo, ngoài `src/`/`test/`): `runs/trace-gk-pass.ts`, log: `runs/trace-gk-pass-20261101.log`.
- Lệnh: 1 sim duy nhất seed 42, fixture MU–Arsenal, 90 phút, ~4s. Tái lập đúng tỉ số giờ 1 (1-0) và đúng tổng chuyền tới GK seed 42: fail 20 (notReached 16 + kickFailed 4), thành công 0 — khớp giờ 1 (0/20).
- 3 case trace (đều resolve đúng tick đầu tiên vượt timeout):

| Case | Passer → GK | Launch ≈ | Resolve | Bóng lúc resolve | GK lúc resolve |
|---|---|---|---|---|---|
| #1 | Rashford → Lammens, build_up | (85.0, 24.4), snap t18900 | t18991 = launch + 91 tick | (34.2, 30.6), còn cách GK 28.1 m | (6.8, 33.8), đứng yên ở anchor (7.0, 34.0) suốt flight |
| #2 | Amad → Lammens, build_up | (84.3, 43.5), snap t23850 | t23941 = launch + 91 tick | (33.5, 37.3), còn cách GK 27.4 m | (6.8, 34.2), đứng yên ở anchor suốt flight |
| #3 | Saka → Raya, build_up | (24.8, 34.0), snap t28620 | t28711 = launch + 91 tick | (75.9, 34.0), còn cách GK 29.8 m | (105.2, 34.0), đứng yên ở anchor (105, 34) suốt flight |

- Cơ chế thật (đo được, không phải giả thuyết): flight pass resolve khi `age > 90` tick (3 s) trong `advanceFlight` — cả 3 case resolve đúng tick age = 91, trong khi bóng còn cách GK ~28–30 m, tốc độ bóng quan sát ~16.5 m/s (không phải bóng dừng, không phải tới đích: `ARRIVAL_RADIUS_M = 2.0 m`). Quãng đường passer→GK ~76–80 m cần ~4.6 s ở tốc độ quan sát — vượt trần 3 s nên KHÔNG BAO GIỜ tới được. Đây là lỗi trần timeout, không phải GK chạy sai.
- Giả thuyết giờ 1 (line override `dangerAttack > 73` kéo GK khỏi lead point) BỊ BÁC cho 3 case này: GK đứng yên ở anchor suốt flight, state `Standing`; cờ LINE-ON chỉ bật ở snapshot cuối (bóng đã vào < 37 m) và GK chỉ nhích 0.2 m trước khi resolve. Line override có thể vẫn ảnh hưởng case khác (bóng gần cầu môn), nhưng không phải nguyên nhân của 3 case này.
- Hệ quả kiểm chứng chéo: 2 lần chuyền tới GK thành công duy nhất trên 5 seed đều ở attacking_transition, dist 30–32 m, lead sát cầu môn — tức chỉ đường chuyền NGẮN mới sống qua trần 3 s. Khớp hoàn toàn với lý thuyết timeout.
- Hậu quả sau resolve: bóng loose ở (27.1, 34.0) / (83.2, 34.0), đối phương nhận ngay ở snapshot sau (Havertz / Šeško) — tức mỗi lần hỏng này tặng bóng cho đối phương ở khu vực nguy hiểm, không chỉ là "chuyền hỏng" thường.
- Câu hỏi mở mới (cho calibration, KHÔNG sửa vội): (i) tại sao target selection chọn GK cho đường chuyền 76–80 m từ khu vực tấn công (passer ở x ≈ 85 / 25, tức cuối sân đối phương) — passer mang bóng từ (71, 11) lên (85, 24) rồi chuyền ngược toàn sân; (ii) trần 90 tick có nên scale theo quãng đường/tốc độ bóng không, hay target selection phải cấm chuyền vượt ~50 m — đây là quyết định calibration cần duyệt riêng của ba, không tự áp dụng trong đêm.

### 2. Đối chiếu "4 header shots từ 12 corner" từ dump — ✓ KHỚP, đóng việc mở giờ 1
- Nguồn: `runs/diag-events-20261101.json` (không chạy sim mới).
- 4 header shots: seed 42 t39056 Šeško (vào lưới, bàn duy nhất từ corner), seed 2 t126145 Šeško (off-target), seed 3 t28573 Havertz (off-target), seed 3 t79294 Šeško (on-target, saveProb 0.84).
- 8 corner còn lại đều bị phá (`corner cleared`): seed 42 ×2, seed 1 ×2, seed 2 ×2, seed 3 ×1, seed 4 ×1. Tổng 4 + 8 = 12 ✓. Claim coordinator đóng.

## Không làm trong giờ này (theo cổng)
- Không sửa `src/`/`test/`, không đổi số engine, không sửa UI, không làm việc trụ Chiến thuật.
- Không chạy nhiều sim song song (máy 2 CPU): chỉ 1 sim seed 42 cho trace; phần còn lại đếm từ dump cũ.

## Việc còn mở (theo thứ tự cho các giờ sau)
1. Calibration design: đo chung sút + GK + chặn trên 10 seed (chuẩn bị, chưa áp dụng thay đổi số) — trong đó đưa trần flight 90 tick và target selection chuyền dài về GK vào danh sách quyết cần ba duyệt.
2. Foul/thẻ: volume foul 54 vs kỳ vọng 70.5 và cách đếm thẻ (second yellow → red 0.40/trận) — phần "cách đếm" cho calibration.
3. Việt vị cuối, sút 2 tầng, fatigue, recycle, tốc độ, atlas — theo diagnostic, mỗi giờ một script, không chạy song song nhiều sim.
4. Mọi thay đổi làm đổi số engine vẫn chờ duyệt riêng của ba, trừ sửa bug rõ ràng có test kèm bằng chứng test.

## Cổng
Không thanh toán, không đăng công khai, không gửi tin ra ngoài, không xóa vĩnh viễn, không deploy production trừ khi ba bấm riêng. Không bịa dữ liệu, thiếu = BLANK. Deliverable chưa đủ LAP-10X + audit theo vòng + QC độc lập thì giữ Not done, không ghi green_bug_free. Dừng ngay khi ba nói dừng ở bất kỳ chat nào, hoặc quá 2026-11-01 07:15.
