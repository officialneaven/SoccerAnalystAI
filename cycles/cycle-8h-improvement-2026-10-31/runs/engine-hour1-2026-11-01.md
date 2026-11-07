# Checkpoint Engine — giờ 1, 2026-11-01 ~00:22–00:30 giờ Việt Nam

- Trụ: ENGINE + SỐ LIỆU duy nhất. Chỉ đo + soi code (read-only), không đổi số engine nào, không sửa `src/` hay `test/`.
- Trạng thái cycle: ☐ Not done (chưa LAP-10X đầy đủ, chưa green_bug_free cho bất kỳ deliverable mới nào trong 8h này).

## Đã làm trong giờ 1

### 1. Verify độc lập diag-engine (5 seed, fixture MU–Arsenal, 90 phút)
- Lệnh: `node engine/diag-engine.ts`, exit 0, 33.7s. Log thô: `runs/diag-engine-verify-20261101.log`.
- Dump event thô 5 trận đã copy về workspace làm bằng chứng cho giờ sau: `runs/diag-events-20261101.json` (4.3 MB; bản gốc script ghi ra `/tmp/diag-events.json`).
- Tỉ số từng seed: 1-0, 2-0, 0-3, 0-1, 1-0 → tổng 8 bàn / 5 trận = 1.60 bàn/trận.

### 2. Đối chiếu số coordinator — KHỚP, kèm 1 khác biệt do định nghĩa (đã giải thích)
| Hạng mục | Coordinator báo | Con đo lại (diag-engine) | Verdict |
|---|---|---|---|
| Bàn/trận | 1.60 | 1.60 (8/5) | ✓ KHỚP |
| Sút/trận | 24.8 | 24.8 (124/5) | ✓ KHỚP |
| Shot split | — | goals 7 (shot-linked) / saved 33 / blocked 10 / off-target 74, tổng 124 | ✓ Tổng khớp |
| Blocks | 8.1% | 10/124 = 8.1% | ✓ KHỚP |
| GK save rate | 80.5% | 82.5% theo dòng shot-split của diag (33/(33+7)); 80.5% nếu tính saved/(saved + TỔNG bàn 8) = 33/41 | ✓ KHỚP sau khi gỡ định nghĩa: diag đếm 7 bàn gắn sút, còn 1 bàn header từ corner không gắn sút; coordinator dùng mẫu số 8 bàn |
| FK funnel | 0/24 | 24 FK shots = 8 on-target + 16 off-target, 0 bàn, wall blocks 0 | ✓ KHỚP (wall 0 lần chặn — "wall trang trí" đứng về mặt funnel; claim technique 17–18 chưa đo riêng) |
| Fouls / thẻ | 10.8/trận, yellows 1.60 (2.00 tính second yellow), 54 fouls vs kỳ vọng 70.5 | fouls 10.80/trận (tổng 54), yellow_card 1.60/trận, second_yellow 0.40/trận → tổng thẻ 2.00/trận, kỳ vọng fouls×0.28 = 3.02 | ✓ KHỚP |
| Pass success / mix 5 seed | 72.7%, kickFailed 499 / controlLost 479 / intercepted 322 / notReached 157 | Giống hệt từng số (3888/5345 = 72.7%) | ✓ KHỚP CHÍNH XÁC (cùng code state, cùng seed) |
| Corner | 12 corner → 4 header shots (coordinator) | corner 2.40/trận = 12 tổng; 1 bàn header từ corner | ⚠️ CHƯA ĐỐI CHIẾU "4 header shots": diag-engine log giờ này không in cornerShots; cần đo riêng từ dump (giờ sau) |
| Năng lượng | HT 85.6 / FT 63.0 (diag2-verify) | metrics energyEnd mean 63.0, outfield 59.3, GK 100.0 — khớp FT | ✓ FT khớp; xem mục mở về snapshot energy |

### 3. PHÁT HIỆN MỚI — Chuyền VỀ GK hỏng 97.1% (đo từ dump, không chạy sim mới)
- Nguồn: `runs/diag-events-20261101.json` (5 seed, GK = Senne Lammens, David Raya).
- Chuyền tới GK: thành công 2 / hỏng 68 / tổng 70 → fail 97.1%. Theo seed: 42: 0/20, 1: 0/6, 2: 0/14, 3: 1/19, 4: 1/9.
- Mode hỏng tới GK: notReached ("receiver didn't reach landing") 48, kickFailed/other 20, intercepted 0, controlLost 0.
- 48 notReached tới GK = 30.6% của toàn bộ 157 notReached — GK là "ổ" notReached lớn nhất, dù chỉ nhận 70/5345 đường chuyền (1.3%).
- Phase của hỏng tới GK: build_up 44, progression 23, attacking_transition 1. 2 lần thành công đều ở attacking_transition, 0 lần ở build_up/progression.
- GK phát bóng (chiều ngược): ok 18 / fail 85 → fail 82.5%, KHỚP CHÍNH XÁC claim coordinator 82.5% (5 seed).
- Kết luận: anomaly build_up giờ 0 (3 pass vs 16 failed, seed 42) KHÔNG còn là chuyện 1 seed — trên 5 seed, build_up hỏng tới GK là 44 lần, và cơ chế trội là GK không tới được điểm rơi (notReached), không phải bị cắt bóng hay mất kiểm soát.

### 4. Giả thuyết cơ chế (CHƯA verify, chỉ soi code — không phải kết luận)
- Code: `engine/src/sim.ts` ~1013: receiver của đường chuyền được chạy tới lead point; ngay sau đó, khối GK ~1028–1040: nếu `dangerAttack > 73` thì GK bị ép về vị trí line (1.5 m off line, y clamp 30–38), GHI ĐÈ target chạy tới lead.
- `dangerAttack = attackX(đội đối phương, ballX)`: với GK home, = 110 − ballX. Bóng ở own third (ballX < 37) → dangerAttack > 73 → khối line LUÔN kích hoạt trong chính lúc build-up sân nhà — tức GK đang nhận chuyền về vẫn bị kéo về line thay vì chạy ra đón lead point. Độ lệch vị trí line vs lead point dễ vượt CONTROL_RADIUS_M = 3.0 m (`engine/src/pass.ts:20`), sinh "didn't reach landing".
- Cần trace thực nghiệm giờ sau (snapshot quanh tick của 1 lần hỏng tới GK: vị trí GK vs lead point, GK có đang ở state line không) trước khi gọi đây là bug. KHÔNG sửa code theo giả thuyết này khi chưa có trace + duyệt của ba.

## Việc còn mở (theo thứ tự cho các giờ sau)
1. Trace 1–2 lần hỏng tới GK (snapshot quanh tick hỏng: GK ở đâu, lead point ở đâu, GK target có bị line override không) — xác nhận/bác giả thuyết mục 4.
2. Đối chiếu "4 header shots từ 12 corner" từ dump (cornerShots theo seed).
3. Foul/thẻ: volume foul 54 vs kỳ vọng 70.5 và cách đếm thẻ (second yellow → red 0.40/trận) — đã verify số, còn mở phần "cách đếm" cho calibration.
4. Hoà giải snapshot energy (diag-engine §5: HT 99.1 / FT 98.2) vs metrics energy (HT 85.6 / FT 63.0 theo diag2-verify): hai nguồn lệch nhau, snapshot energy có vẻ không live — cần xác định field nào là thật trước khi dùng năng lượng làm nền calibration.
5. Sau đó: việt vị cuối, sút 2 tầng, fatigue, recycle, tốc độ, atlas — theo diagnostic, mỗi giờ một script, không chạy song song nhiều sim.
6. Mọi thay đổi làm đổi số engine vẫn chờ duyệt riêng của ba, trừ sửa bug rõ ràng có test kèm bằng chứng test.

## Cổng
Không thanh toán, không đăng công khai, không gửi tin ra ngoài, không xóa vĩnh viễn, không deploy production trừ khi ba bấm riêng. Không bịa dữ liệu, thiếu = BLANK. Deliverable chưa đủ LAP-10X + audit theo vòng + QC độc lập thì giữ Not done, không ghi green_bug_free. Dừng ngay khi ba nói dừng ở bất kỳ chat nào, hoặc quá 2026-11-01 07:15.
