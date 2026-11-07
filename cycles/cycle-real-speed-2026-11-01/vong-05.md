# Vòng 5 — D4 wiring field pass_failed/foul (chỉ quan sát, không đổi số)

- Quyết gốc (CYCLE.md D4): thêm field quan sát vào emit `pass_failed` (distance/underPressure/third/lead) và `foul` (third/chain/ticksSincePossession), không đổi số engine, kèm test.
- Lệch thứ tự có ghi rõ: D4 làm TRƯỚC D3 (trái D9 D1→D2→D3→D4) vì D4 là hạ tầng quan sát chung, behavior-neutral đã chứng minh, và D3-bước-0 (phân bố khoảng cách attempts toGK) cần field distance của pass_failed. D4 không prejudge lựa chọn cường độ-vs-D3 của ba: nó không implement lever nào của bên nào.

## Thay đổi (diff đã verify chỉ có đúng các điểm này)

- `engine/src/types.ts`: thêm field optional — leadX/leadY (pass/pass_failed: điểm lead nhắm tới); intent, foulThird, ticksSincePossession, chainPassCount, distToFoulerGoal (foul-only).
- `engine/src/sim.ts`:
  - Flight thất bại (kickSuccess=false) nay cũng mang `passTags` (cùng object kick-time như flight thành công; trước đây chỉ flight thành công có tags — đó là lý do pass_failed trống field).
  - Cả 5 emit `pass_failed` (out-of-bounds, kickFailed, intercepted, notReached, controlLost) nay spread `...f.passTags` + leadX/leadY (intendedX/Y, fallback targetX/Y).
  - Emit `foul` nay mang foulThird, intent, ticksSincePossession, chainPassCount, distToFoulerGoal (1dp).
  - `foulerThird` thêm type annotation (type-only, không đổi logic).
- Quyết đặt tên: foul dùng `foulThird` (low/mid/high, theo defensive third của fouler — đúng biến intent logic đang dùng), KHÔNG dùng lại `third` (own/mid/final, theo attack third của carrier ở pass events). Hai perspective khác nhau, không được chung tên field.

## Test + bug tự bắt

- Test mới `engine/test/d4-fields.test.ts` (3 test): mọi pass_failed đều có distance/third/underPressure/progressive/leadX/leadY trong sân; mọi foul đều có foulThird/intent/ticksSincePossession/chainPassCount/distToFoulerGoal và detail khớp intent; field D4 BLANK (absent) trên event không liên quan.
- Suite: **83/83 PASS** (80 cũ + 3 mới).
- Bug tự bắt trong lúc làm: emit foul viết shorthand `foulThird` trong khi biến là `foulerThird` → ReferenceError, test bắt được, sửa thành `foulThird: foulerThird` trước khi đo. Không có số nào bị ảnh hưởng vì bug chết ở test, chưa tới measure.

## Chứng minh behavior-neutral (10 seed 42,1–9, script d4-verify.ts)

| Chỉ số | D2 đã lưu | Sau D4 | Khớp |
|---|---|---|---|
| Bàn | 46 | 46 | ✓ |
| Pass thành / tổng | 7837 / 10526 (74.5%) | 7837 / 10526 (74.5%) | ✓ |
| Pass_failed | 2689 | 2689 | ✓ |
| notReached | 352 | 352 | ✓ |
| Fouls | 186 | 186 | ✓ |
| Corner | 30 | 30 | ✓ |
| Offsides | 38 | 38 | ✓ |
| Shot events | 397 | 397 | ✓ |
| Save events | 102 | 102 | ✓ |
| Cards (b) Y+2Y | 46+13 = 59 | 46+13 = 59 | ✓ |
| Đỏ | 13 | 13 | ✓ |
| Penalty shots | 23 | 23 | ✓ |
| Blocks | 28 | 28 | ✓ |

Diff sim-post-d2 → sim hiện tại chỉ chứa các edit D4 liệt kê trên (đã đọc diff trực tiếp). Backup: sim-post-d4.ts, types-post-d4.ts.

## Mở khóa

- D3-bước-0 giờ đo được: phân bố khoảng cách attempts toGK (decision-time) từ field distance của pass_failed + lead.
- D8 buildup-stop 0/195 giờ chẩn đoán được: foul mang chainPassCount + ticksSincePossession + foulThird.
- Mọi bảng tách pass_failed theo hướng/áp lực/vùng/distance từ nay có nghĩa (trước đây là artefact 100% success — xem checkpoint hour0).

## Chưa làm

- QC độc lập cho D4 (theo pattern QC-D1/QC-D2 — spawn khi ba cần hoặc gộp vào QC vòng sau).
- LAP-10X: vòng 5 xong; vòng 6–10 còn lại. Cycle vẫn ☐ Not done.
