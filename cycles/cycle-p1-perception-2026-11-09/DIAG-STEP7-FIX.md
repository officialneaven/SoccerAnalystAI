# DIAG-STEP7-FIX — Goal-kick test FAIL sau gói fix F1–F4

Cycle: `cycle-p1-perception-2026-11-09` · Branch `feat/p1-perception`, HEAD `00d9a88`
Trạng thái: **STOP tại cổng cứng — KHÔNG commit.** Fail mới duy nhất là goal-kick test.
Ngày: 2026-11-11 · Người viết: implementer gói fix (không tự approve; chờ QC độc lập + quyết định của ba).

## 0. Tóm tắt một dòng

Gói fix F1–F4 đạt đúng mục tiêu trực tiếp (recycle về 1/seed, 0 lead ngoài sân, pass-fail
giảm trên seed sống) nhưng **sút giảm một nửa trên mọi biến thể** (21 → 11/13/13) và goal kick
rơi dưới sàn test (>12): FIX 7, F2-only 12, F3-only 9 — trong khi cây step-7 đo 27.
Sút giảm là hiệu ứng cấp P1-USE (chọn mục tiêu chuyền đổi → ít cơ hội sút), không phải bug
của riêng F2 hay F3; sàn goal-kick không còn headroom trước bất kỳ thay đổi perception nào.
Cần ba quyết: hiệu chuẩn lại sàn, chấp nhận sút giảm để chẩn đoán riêng, hay sửa lại F2/F3.

## 1. Fail

```
restarts.test.ts:46 — "goal kicks lead to a GK distribution (or an 8s corner), never a stall"
  expected > 12 goal kicks across 4x1800s, got 7
```

Sàn >12: đặt từ đo L5b+§1+§2 = 26 (comment trong test: "12 < 26 measured, mean > 3 per window").
Cây step-7 đo 27 — sàn chỉ có ~2,2× headroom so với giá trị đo, không đủ trước thay đổi perception.

## 2. Số đo — probe `probe-step7-fix-gk-diag.ts` (4×1800 s, seeds 42/1/2/3)

| | step-6 | step-7 | FIX (F2+F3) | V1 F2-only | V2 F3-only |
|---|---:|---:|---:|---:|---:|
| goal_kick | 17 | 27 | **7** | 12 | 9 |
| throw_in | 3 | 26 | 17 | 12 | 11 |
| corner | — | 3 | 0 | 1 | 0 |
| free_kick | — | 26 | 23 | 16 | 38 |
| shots | 33 | 21 | **11** | 13 | 13 |
| goals | 5 | 3 | **0** | 2 | 2 |
| pass | 1126 | 810 | 675 | 643 | 917 |
| pass_failed | 276 | 593 | 413 | 497 | 524 |
| offside | — | 14 | 15 | 13 | 16 |

Chi tiết theo seed (goal_kick / shots / pass):

| seed | step-7 | FIX | V1 F2-only | V2 F3-only |
|---|---|---|---|---|
| 42 | 9 / 6 / 205 | 3 / 4 / 129 | 6 / 1 / 41 | 1 / 3 / 228 |
| 1 | 9 / 5 / 199 | 2 / 6 / 224 | 4 / 4 / 218 | 3 / 6 / 244 |
| 2 | 3 / 9 / 211 | 1 / 1 / 303 | 1 / 6 / 197 | 1 / 1 / 221 |
| 3 | 6 / 1 / 195 | 1 / 0 / 19 | 1 / 2 / 187 | 4 / 3 / 224 |

**Lưu ý phương pháp:** lần so sánh đầu của con là SAI — `git archive 00d9a88 engine`
là cây step-6 (không có P1-USE, 0 hit `perceivedMate`), không phải step-7. Cây step-7 thật
được tái tạo bằng reverse-apply các edit của fix (`rebuild-step7-tree.mjs`, 9/9 replacement
verified, 0 FIX remnant; grep `BLANK_OPEN_CAP_M` = 0). Mọi số trong bảng trên là từ cây
tái tạo, không phải từ archive sai. Cây ablation V1/V2 được build bằng
`apply-fix-variant.mjs` từ cây step-7 tái tạo.

**/tmp bị wipe:** các cây ablation `/tmp/step7-engine`, `/tmp/abl-f2`, `/tmp/abl-f3`
đã mất sau restart VM (tmpfs). Cây step-7 tái tạo lại và giữ bền vững tại
`cycles/cycle-p1-perception-2026-11-09/trees/step7-engine/` — ablation sau này build
lại từ đó, không dùng /tmp cho cây cần giữ.

## 3. Phân tích

### 3.1 P1-USE (step-7) tự nó đã làm trận đấu tệ hơn so với step-6

pass_failed 276 → 593 (tỉ lệ fail 19,7% → 42,3%), pass 1126 → 810, shots 33 → 21.
Đó là hệ quả kỳ vọng của perception không hoàn hảo — nhưng tỉ lệ fail 42% cao hơn nhiều
so với trận thật (~20%), tức P1-USE đang "mù" quá mức. Fix F2+F3 cải thiện tỉ lệ fail
so với step-7 (38,0% toàn bộ; **38,2% trên seed sống** vs 41,7% step-7, số lần chuyền
gần như không đổi 1062 vs 1054) — nhưng đổi lại là sút và goal kick.

### 3.2 Cả hai fix đơn lẻ đều cắt sút — không phải bug của một fix

V1 (chỉ F2) và V2 (chỉ F3) đều cho shots 13 (vs 21) và goal kick 12 / 9 (vs 27).
Không có biến thể nào giữ được sút. Kết luận: sút giảm là hiệu ứng chung của việc thay
đổi chọn mục tiêu chuyền qua perceived state, không phải lỗi cài đặt của F2 hay F3.

### 3.3 Cơ chế sút giảm — KHÔNG phải ít xâm nhập (đã bác bỏ)

Probe `scratch-penetration.ts` đếm pass theo third (seed sống 42/1/2):

| | step-7 | FIX |
|---|---:|---:|
| pass final-third | 223 (36%) | 267 (41%) |
| pass_failed final-third | 172 | 184 |
| shots | 20 | 11 |

Carrier vào final third NHIỀU hơn (36% → 41% số chuyền) nhưng sút ít hơn gần một nửa.
Quyết định sút dùng TRUE state (`sim.ts:3270`: `nearestOpponent(c)` thật, khoảng cách tới
gôn, vị trí, roll 4%/decide) — F2/F3 không chạm trực tiếp vào nó. Suy ra sút giảm là
gián tiếp: ít thời gian/cơ hội trong vùng <16 m trước gôn (vùng sút, khác với final
third rộng 36,7 m), hoặc vị trí receiver sau lead đã decay khiến các đợt tấn công kết
thúc xa gôn hơn. **Nguyên nhân gốc của sút giảm CHƯA được cô lập** — cần một vòng chẩn
đoán riêng (đo thời gian carrier trong vùng sút, vị trí kết thúc đợt tấn công) trước khi
quyết định sửa F2/F3 hay chấp nhận.

### 3.4 Stall seed 3 (FIX) và seed 42 (V1) — defect đã biết, không phải cơ chế mới

- FIX seed 3: chỉ 19 passes/1800 s; events cuối: offside@3780 → free_kick@3780 →
  possession_change@3780 → **không gì nữa tới full_time@54000** (`scratch-seed3-stall.ts`).
- V1 seed 42: 41 passes/1800 s (vs ~200 khi sống) — cùng signature chết trận.
- Đây là **turn-cap orbit stall** đã chẩn đoán ở step 5 (`DIAG-STEP5-STALL`, ORBIT-BRIEF):
  taker chạy 5–7 m/s tới bóng chết với heading lệch ~120°, TURN_RATE không bắt kịp
  hướng tới bóng (limit cycle); restartPending kẹt tới hết trận. Trajectory divergence
  do fix làm stall lộ ra trên seed khác — không phải cơ chế mới do F2/F3 sinh ra.
- Stall đóng góp −6 trong −20 goal-kick drop (seed 3 step-7 có 6 GK, FIX có 1).
  Kể cả bỏ seed 3: goal kick seed sống 21 → 6, vẫn dưới sàn.

### 3.5 Sàn goal-kick không còn headroom

Sàn >12 đặt trên đo 26–27. Mọi biến thể perception đều đo 7–12. Sàn này không phân biệt
được "trận đấu vỡ" với "perception đổi làm sút giảm một nửa" — nó fail cả khi trận đấu
vẫn chạy tốt (V2: 917 pass, không seed chết, vẫn chỉ 9 GK). Hiệu chuẩn lại sàn mà không
chẩn đoán sút giảm trước sẽ là **nới ngưỡng để cho qua** — cấm theo luật vòng.

## 4. Kết luận chẩn đoán

1. **F1, F2, F3, F4 đạt mục tiêu trực tiếp của chúng** (xem FIX-STEP7.md): bound pace 7,28 m
   (leg 2,01 m pass); recycle 0 → 1/seed; 0 lead ngoài sân (was 17); injury test theo
   restriction state. Không có bằng chứng fix nào cài đặt sai.
2. **Goal-kick fail là knock-on cấp P1-USE**, không phải regression của riêng F2/F3:
   cả hai fix đơn lẻ đều tái hiện nó; sút giảm một nửa trên mọi biến thể.
3. **Sút giảm chưa có nguyên nhân gốc** — đã bác bỏ "ít xâm nhập"; cần đo thêm
   (thời gian trong vùng sút, vị trí kết thúc tấn công) trước khi sửa.
4. **Stall là defect đã biết** (turn-cap orbit), lộ ra do trajectory divergence.
5. **Không commit.** Gói fix giữ ở working tree, chưa commit, chưa merge, chưa A/B,
   chưa push, chưa deploy.

## 5. Các lựa chọn cần ba quyết (không tự chọn)

- **(a) Hiệu chuẩn lại sàn goal-kick** sau khi chẩn đoán sút giảm xong (sàn mới phải
  suy từ đo mới, không hạ cho vừa số hiện tại).
- **(b) Chấp nhận sút giảm tạm thời** — commit gói fix, mở vòng chẩn đoán sút giảm
  riêng (đo vùng sút / vị trí kết thúc tấn công) rồi quyết tiếp.
- **(c) Sửa lại F2/F3 cho nhẹ hơn** — ví dụ cap openness 15 m thay vì 10 m, hoặc
  decay chậm hơn — rồi đo lại sút/goal-kick (mỗi biến thể ~7 phút suite + probe;
  đây là tuning, cần ba gật trước khi thử).
- **(d) Lùi gói fix** — giữ step-7 (vẫn 4 fail F1–F4) và thiết kế lại F2/F3 từ đầu.

Khuyến nghị của con: **(b) kèm chẩn đoán sút giảm ngay sau** — vì fix đạt đúng mục tiêu
trực tiếp, pass-fail cải thiện trên seed sống, và sút giảm là hiệu ứng cấp P1-USE sẽ
còn đó dù sửa F2/F3 kiểu nào (cả hai biến thể đơn lẻ đều tái hiện). Nhưng đây là
quyết định của ba — con dừng ở STOP, không commit.

## 6. Evidence

- `suite-step7-fix.log` — 189 test, 187 pass, 2 fail (p1-use (i) + goal-kick).
- `suite-step7-fix2.log` — re-run sau khi update p1-use (i) (chờ kết quả; xem FIX-STEP7.md).
- `probe-step7-fix-gk-diag.ts` — bảng đếm §2 (4×1800 s).
- `probe-step7-fix-verify.ts` — Part B: 0 out-of-pitch leads.
- `scratch-seed3-stall.ts` — seed 3 chết từ tick ~3780.
- `scratch-penetration.ts` — pass theo third, §3.3.
- `scratch-check-delivery.ts` — định nghĩa delivery cho F4.
- `rebuild-step7-tree.mjs` — tái tạo cây step-7 (9/9 verified).
- `apply-fix-variant.mjs` — build V1 (F2-only) / V2 (F3-only).
- Cây step-7 tái tạo (bền vững): `trees/step7-engine/`.
