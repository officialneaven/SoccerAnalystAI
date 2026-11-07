# Checkpoint Engine — giờ 0 (tiếp), 2026-10-31 ~23:30 giờ Việt Nam

- Trụ: ENGINE + SỐ LIỆU. Chỉ đo, không đổi số engine nào.
- Script verify: `check-passfailed-fields.ts`, `check-pass-phase.ts` (mới, trong thư mục cycle; không sửa `src/` hay `test/`).

## 1. Gap field của `pass_failed` — ĐÃ XÁC NHẬN (seed 42, 1 trận)
- `pass` thành công: 754; `pass_failed`: 315; success seed này 70.5% (754/1069) — chỉ tham chiếu 1 seed, không thay số 5-seed 72.7% của coordinator.
- Keys của `pass` thành công: tick, type, team, player, x, y, detail, tSec, phase, source, **distance, progressive, underPressure, breaksPress, third, lineBroken, intoBox, isCross, completedToBox**, expectation, outcomeFlag.
- Keys của `pass_failed`: tick, type, team, player, x, y, detail, tSec, phase, source, expectation, outcomeFlag, interceptedBy. KHÔNG có distance/underPressure/third/destination/pressure/zone/direction.
- Đếm field trong `pass_failed`: underPressure 0/315, third 0/315, distance 0/315, destination 0/315, pressure 0/315, zone 0/315, direction 0/315.
- Kết luận: claim "mọi bảng tách hỏng theo hướng/áp lực/vùng đều vô nghĩa (artefact 100% success)" là ĐÚNG theo cấu trúc event — vì chỉ event thành công mới mang các field đó. Nuance: cấu trúc flag file-54 vẫn có trên `pass_failed` (expectation + outcomeFlag), gap chỉ nằm ở các field tình huống file-66.

## 2. Phân bố pass theo phase — cùng hướng với claim coordinator (seed 42)
| phase | pass | failed | success |
|---|---|---|---|
| attacking_transition | 131 | 60 | 68.6% |
| build_up | 3 | 16 | 15.8% |
| organised_attack | 255 | 144 | 63.9% |
| progression | 365 | 95 | 79.3% |

- Tổng khớp đúng 754/315 với mục 1 (cùng seed, sim deterministic — tín hiệu tái lập tốt).
- build_up lệch hỏng nặng (3 vs 16) cùng hướng với claim coordinator 5 seed (15 vs 59). NHƯNG 1 seed chưa phân biệt được cơ chế: (a) lỗi gắn nhãn phase, hay (b) các đường phát bóng của GK (fail 82.5% theo coordinator) bị gắn nhãn build_up. Cần split `pass_failed` build_up theo GK/outfield mới kết luận — xếp giờ sau.

## 3. Mix hỏng 10 seed — ĐANG CHẠY
- `node engine/measure-pass-failures.ts` (seeds 42, 1–9) đã khởi chạy nền, log tại `runs/measure-pass-failures-verify-20261031.log`. Kết quả sẽ ghi file riêng khi handoff hoàn thành tới, KHÔNG chạy lại.

## Việc tiếp theo (cho run 00:22 và các giờ sau)
1. Ghi kết quả mix 10 seed khi handoff tới (file riêng, không ghi đè file này).
2. `measure-goal-breakdown.ts` — verify GK save rate 80.5% / blocks 8.1%.
3. Split `pass_failed` build_up theo GK/outfield để phân biệt lỗi nhãn vs GK distribution.
4. Sau đó mới tới foul/thẻ, FK funnel, corner — mỗi giờ một script, không chạy song song nhiều sim.

## Cổng
Không đổi số engine, không deploy, không gửi ra ngoài. Deliverable chưa đủ LAP-10X + QC độc lập thì giữ Not done.
