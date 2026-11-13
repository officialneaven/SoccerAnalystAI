# DIAG-SHOT-DROP — Chẩn đoán sút giảm sau gói fix F1–F4 (P1 bước 7)

- Cycle: `cycle-p1-perception-2026-11-09`
- Cây so sánh: step-7 (trước fix, `trees/step7-engine/`, rebuild 9/9 verified) vs FIX
  (hiện tại `engine/`, commit `0ec19fd`)
- Ngày: 2026-11-11. Tác giả: coordinator vòng chẩn đoán (b). QC độc lập: chưa có (parent lo sau).
- Phạm vi: chỉ đo + chẩn đoán. Không sửa code. Không đụng TURN/ABRAKE/TURN_K.
  Không A/B, không push, không merge.

## 0. Kết luận trước (đọc phần này là đủ)

**Sút giảm KHÔNG tái hiện ở thang trận 90 phút — cơ chế sút: BLANK (không có).**

- 10 seed × 5400 s: sút **142 → 130 (−8%)**, trong nhiễu (~0,7σ); bàn **19 → 22
  (TĂNG)**; chuyền **6101 → 6475 (TĂNG)**. Per-seed: chỉ seed 2 giảm mạnh
  (−13); seed 3 và seed 7 TĂNG (+5 mỗi seed); còn lại −1…−3.
- Cái "sút giảm một nửa" (21 → 11) trong DIAG-STEP7-FIX là artifact của cửa sổ
  1800 s: (a) seed 2 cold roll trên mọi nguồn sút, (b) seed 3 stall lấp đầy
  toàn bộ cửa sổ 1800 s trên cây FIX (0 sút trong cửa sổ đó; chạy 5400 s cùng
  seed/cây cho 11 sút, 473 chuyền).
- Mọi chỉ số exposure đều nói cơ hội sút TĂNG hoặc giữ nguyên trên FIX:
  thời gian bóng trong vùng sút +8–10%, canShoot-TRUE tại decide +12%
  (432 → 484), canLong-TRUE +3% (400 → 412), áp lực tại decide không đổi
  (nearest opp 1,02 m cả hai cây), carrier mix trong vòng cấm gần như giống hệt.
- Tỉ lệ nổ súng so với roll thuần 4%/2%: box 4,6% → 2,9%, long 3,0% → 1,2% —
  mỗi nguồn lệch ≤1,5σ so với kỳ vọng, tức là trong nhiễu RNG. Tempo skip = 0
  (tempo fixture 0,6/0,5 ≥ 0,5). Không có cổng hệ thống nào chặn sút trên FIX.

**Phát hiện thật của vòng này — không phải sút, mà là goal-kick: GIẢM CÓ HỆ
THỐNG, cơ chế ĐÃ CÔ LẬP.**

- 10 seed × 5400 s: goal-kick **120 → 71 (−41%)**, 10/10 seed giảm (seed 7 gần như phẳng 14→13)
  (trung bình 12,0 → 7,1/trận). Đây mới là thứ làm test suite fail.
- Nguyên nhân: goal-kick do **pass_failed gây ra: 23 → 1** (5 seed); goal-kick
  do **sút gây ra: 38 → 34 (gần như không đổi)**. Toàn bộ drop nằm ở
  pass_failed → bóng ra sau vạch cầu môn.
- Cơ chế: F2 (BLANK_OPEN_CAP_M = 10 m) + F3 (clamp + decay trong
  `estimatedPosition`) chặn bóng bay ra ngoài sân sau cầu môn — đúng cái defect
  F3 sửa (17 lead ngoài sân trên cây step-7). Cả hai ablation đều giảm GK
  (F2-only 27 → 12, F3-only 27 → 9 trên cửa sổ 1800 s, DIAG-STEP7-FIX §2).
- Hệ quả cho cổng: sàn test goal-kick (>12 trên 4×1800 s) được hiệu chuẩn từ
  đo 26 trên engine L5b+§1+§2 (true positions, trước P1 — không có perception,
  không có defect F3); cây step-7 (có defect) đo 27 trên cùng cửa sổ. Sàn đó
  không còn giá trị với engine đã fix. Phân phối mới của engine fix: ~7 trên
  cửa sổ test (đo trực tiếp), ~9,5 quy từ chạy 5400 s. Việc đặt sàn mới là
  quyết định hiệu chuẩn (hướng (a)) — doc này chỉ đưa phân phối, không đặt sàn.
  **Hiệu chuẩn 2026-11-12 (ba chốt hướng (a), 21:12): sàn mới >5/4×1800 s**
  — đo được 7, còn 2 kick headroom, vẫn bắt được sụt thảm về ~0–2. Đã áp vào
  `engine/test/restarts.test.ts:46` (assert `> 12` → `> 5`).
  **Cập nhật 2026-11-13 08:44: sàn >5 FAIL trên cây post-orbit** (đo thực tế
  5, assert nghiêm ngặt `> 5`); ba chốt sàn **>4** — đo được 5, còn 1 kick
  headroom. Assert đã đổi `> 12` → `> 4`.

## 1. Câu hỏi

DIAG-STEP7-FIX §2–§3 để lại: sút giảm một nửa trên MỌI biến thể (step-7 21 →
FIX 11, F2-only 13, F3-only 13; goal-kick 27 → 7/12/9), carrier vào final third
NHIỀU hơn (36% → 41%) mà sút ít hơn — nguyên nhân gốc chưa cô lập. Vòng này
đo 3 thứ: vùng sút, vị trí kết thúc tấn công, và quyết định sút-vs-chuyền thay
đổi ở đâu.

## 2. Phương pháp (5 probe + 2 probe goal-kick)

Tất cả chạy trên cả hai cây, seed cố định, `Sim.run()` hoặc step thủ công
mirror `run()` (1800 s/5400 s, 30 Hz). Không file cây nào bị sửa — probe 4
wrap `Sim.prototype.decide` trong probe only.

| Probe | File | Đo gì |
|---|---|---|
| 1 | `probe-step7-shotdrop.ts` (+`.log`) | Vị trí bóng theo vùng, pass_failed depth, shots/1000 zone-tick |
| 2 | `probe-step7-shotdrop2.ts` (+`.log`) | Snapshot pre-decide: canShoot/canLong, carrier mix, áp lực |
| 3 | `probe-step7-shotdrop3.ts` (+`.log`) | Phân loại sút theo nguồn (box/long/FK/penalty) qua `detail` |
| 4 | `probe-step7-shotdrop4.ts` (+`.log`) | canShoot/canLong THẬT tại entry `decide()` (wrap prototype) |
| 5 | `probe-step7-shotdrop5.ts` (+`.log`) | Phân phối sút 10 seed × 5400 s |
| GK-10 | `probe-step7-shotdrop-gk10.ts` | Goal-kick 10 seed × 5400 s |
| GK-cause | `probe-step7-shotdrop-gkcause.ts` | Event ngay trước mỗi goal-kick (5 seed) |
| seed-3 | `probe-step7-shotdrop-seed3dur.ts`, `probe-step7-shotdrop-seed3gap.ts` | Stall seed 3: 1800 s vs 5400 s |

**Đính chính phương pháp (quan trọng):** shot event emit lúc flight resolve
(`sim.ts` ~4089–4173), KHÔNG phải lúc sút. Nên "khoảng cách sút" ở probe 1
là vị trí bóng lúc resolve (gần khung thành), không phải vị trí đá. Band
16–25 m = 0 ở probe 1 là artifact của cách đo này, không phải finding về vị
trí sút. Bằng chứng vị trí sút thật nằm ở probe 4 (khoảng cách tại decide)
và exposure vùng ở probe 1 (ball-ticks, đo mọi tick, không phụ thuộc event).

Probe 3 đọc `e.shotDistance` trên event và nhận −1 — đó là lỗi tên field trong probe: giá trị CÓ emit dưới key `distance` (`sim.ts:4089,4107`, `distance: f.shotDistance`). Không dùng meanDist của probe 3.

## 3. Số đo

### 3.1 Probe 1 — exposure vùng sút (3 seed × 5400 s, step thủ công)

| | STEP7 | FIX |
|---|---|---|
| Sút (event) | 42 | 26 (−38%) |
| Mean "shot dist" lúc resolve | 16,1 m | 15,9 m (giống nhau) |
| Band <16 m / 16–25 m / >25 m | 33 / 0 / 9 | 21 / 0 / 5 |
| Ball-ticks vùng <16 m | 32.299 | 35.686 (+10%) |
| Ball-ticks vùng <25 m | 69.645 | 75.319 (+8%) |
| Chuyền từ vùng <25 m | 147 | 158 |
| pass_failed mean depth | 37,7 m | 37,5 m (giống nhau) |
| Sút / 1000 zone-25 tick | 0,60 | 0,35 |

**Bác bỏ:** ít thời gian trong vùng sút (thời gian vùng TĂNG trên FIX) và
tấn công kết thúc xa cầu môn hơn (depth không đổi).

### 3.2 Probe 2 — snapshot pre-decide (3 seed × 5400 s)

| | STEP7 | FIX |
|---|---|---|
| Decide ticks | 5103 | 5169 |
| Decide trong 16 m | 449 | 500 (+11%) |
| canShoot decide | 439 | 491 (+12%; attacker 426 → 468, khác 13 → 23) |
| canLong decide | 404 | 417 (+3%) |
| Mean nearest-opp THẬT tại canShoot | 1,02 m | 1,02 m (giống hệt) |
| Carrier mix <16 m (STC/AMC/AML/AMR) | 239/75/55/57 | 263/74/75/56 |
| Sút / canShoot decide | 0,096 | 0,053 (−45%) |
| Box sút / canShoot decide | 0,075 | 0,043 |

Snapshot có thể lệch do carrier đổi trong 1 tick giữa snapshot và decide —
probe 4 kiểm chứng bằng số THẬT (xem 3.4).

### 3.3 Probe 3 — phân loại sút theo nguồn (3 seed × 5400 s, `Sim.run()`)

| | STEP7 | FIX |
|---|---|---|
| Tổng sút | 42 | 26 |
| Box decide (`detail` bắt đầu `q=`) | 20 | 14 (−6) |
| Long decide (`long shot q=`) | 12 | 5 (−7) |
| Free kick trực tiếp | 10 | 7 (−3) |
| Penalty / khác | 0 / 0 | 0 / 0 |

Per-seed: 42: 12 → 11 (box 6→5, long 5→4, fk 1→2); 1: 13 → 11
(box 6→7, long 3→0, fk 4→4); **2: 17 → 4 (box 8→2, long 4→1, fk 5→1)**.
Drop rải đều cả 3 nguồn, tập trung ở seed 2. Chỉ có đúng 4 launch site sút
trong code (`sim.ts`:3341 box, 3398 long, 4311 penalty, 4506 FK) — phân loại
bao phủ hết, không có nguồn sút thứ năm.

### 3.4 Probe 4 — canShoot/canLong THẬT tại `decide()` (3 seed × 5400 s)

| | STEP7 | FIX |
|---|---|---|
| decide calls | 5036 | 5097 |
| canShoot TRUE | 432 (att 419 / khác 13) | 484 (att 462 / khác 22) (+12%) |
| canLong TRUE | 400 | 412 (+3%) |
| Mean nearDist tại canShoot | 1,04 m | 1,02 m |
| Box sút (kỳ vọng @4%) | 20 (17,3) | 14 (19,4) |
| Long sút (kỳ vọng @2%) | 12 (8,0) | 5 (8,2) |
| FK sút | 10 | 7 |

Tỉ lệ nổ: box **4,6% → 2,9%** (kỳ vọng 4,0%); long **3,0% → 1,2%**
(kỳ vọng 2,0%). Độ lệch nhị thức: box +0,66σ / −1,25σ; long +1,43σ /
−1,13σ — từng nguồn đều trong nhiễu RNG. Tổng chênh 16 sút trên σ≈8,2
(~1,9σ ở 3 seed — xem 3.5 để biết 10 seed nói gì). Snapshot probe 2 khớp số
THẬT trong ~1,5% (439 vs 432; 491 vs 484) — carrier đổi mid-tick không phải
cơ chế. Tempo skip = 0 cả hai cây (fixture tempo home 0,6 / away 0,5;
skip prob = max(0, 0,5−tempo)×0,6 = 0). `noDirectShot`/GK đã loại khỏi đếm
canShoot (caveat nhỏ: field `restartDelivery` — đếm khớp snapshot nên sai
số (nếu có) nhỏ và đối xứng hai cây).

### 3.5 Probe 5 — phân phối sút 10 seed × 5400 s (quyết định)

| Seed | STEP7 sút | FIX sút | STEP7 GK | FIX GK |
|---|---|---|---|---|
| 42 | 12 | 11 | 14 | 7 |
| 1 | 13 | 11 | 9 | 8 |
| 2 | 17 | 4 | 13 | 2 |
| 3 | 6 | 11 | 11 | 5 |
| 7 | 18 | 23 | 14 | 13 |
| 5 | 16 | 11 | 11 | 6 |
| 6 | 11 | 14 | 10 | 6 |
| 8 | 14 | 13 | 9 | 5 |
| 13 | 18 | 19 | 17 | 14 |
| 21 | 17 | 13 | 12 | 5 |
| **Tổng** | **142 (14,2/trận)** | **130 (13,0/trận)** | **120 (12,0/trận)** | **71 (7,1/trận)** |
| Trừ seed 3 | 136 (15,1/trận) | 119 (13,2/trận) | — | — |

Sút: box 68 → 59, long 33 → 28, FK 41 → 38. **Bàn 19 → 22 (TĂNG).
Chuyền 6101 → 6475 (TĂNG).** Chênh sút 12 trên σ≈16,5 (~0,7σ) — trong
nhiễu. Không có drop hệ thống ở thang 90 phút.

### 3.6 Goal-kick: drop thật + cơ chế (GK-10, GK-cause)

- 10 seed: GK **120 → 71 (−41%)**, 10/10 seed giảm (seed 7 gần như phẳng
  14 → 13).
- 5 seed (42/1/2/3/7), event ngay trước mỗi goal-kick:

| Trước goal-kick là | STEP7 | FIX |
|---|---|---|
| `shot` (sút hỏng đi sau vạch) | 38 | 34 |
| `pass_failed` (chuyền hỏng ra sau vạch) | 23 | **1** |
| Tổng | 61 | 35 |

Toàn bộ drop nằm ở pass_failed → GK. Sút → GK gần như không đổi, khớp với
kết luận "không có drop sút thật". Ablation DIAG-STEP7-FIX §2 (cửa sổ 1800 s):
F2-only GK 27 → 12, F3-only 27 → 9 — cả F2 và F3 đều góp phần chặn bóng ra
sau cầu môn; F3 có bằng chứng trực tiếp (17 lead ngoài sân trên cây step-7).

### 3.7 Seed 3 stall — giải thích cửa sổ 1800 s (seed3dur, seed3gap)

- FIX seed 3, 1800 s: 19 chuyền, 0 sút, 0 GK — stall từ tick 3780 tới hết
  cửa sổ (54000 tick).
- FIX seed 3, 5400 s: 473 chuyền, 11 sút, 5 GK — **cùng stall đó**
  (max event gap 50.760 tick = 1692 s, bắt đầu tick 3780), stall tự phá ở
  ~tick 54540 rồi trận chạy tiếp.
- `matchDurationSeconds` chỉ dùng để tính `totalTicks` trong `run()`
  (`sim.ts`:5105–5110) — không có cơ chế nào phụ thuộc duration trong tick.
  Hai chạy là cùng prefix trajectory; chạy 1800 s chỉ đơn giản là kết thúc
  trong lúc stall còn active. Cơ chế phá stall ở ~tick 54540 chưa xem (thuộc
  vòng orbit).

## 4. Kết luận

1. **Sút giảm: BLANK.** Không có cơ chế sút hệ thống nào được tìm ra, vì ở
   thang 90 phút không có drop hệ thống để giải thích (142 → 130, ~0,7σ;
   bàn và chuyền đều TĂNG). Cái "giảm một nửa" ở cửa sổ 1800 s phân rã thành:
   seed 2 cold roll trên cả 3 nguồn sút + seed 3 stall lấp đầy cửa sổ FIX +
   nhiễu nhỏ cùng chiều ở seed 42/1. Mọi cổng ứng viên đều bị bác bằng đo:
   exposure (tăng), carrier mix (giống), áp lực (giống), depth kết thúc tấn
   công (giống), tempo skip (0), mid-tick carrier change (khớp snapshot).
2. **Goal-kick giảm: ĐÃ CÔ LẬP.** 12,0 → 7,1/trận, do pass_failed → GK
   23 → 1. Đây là F2+F3 làm đúng việc (chặn bóng bay ra ngoài sân sau cầu
   môn qua lead ngoài sân / openness phồng), không phải defect mới.
3. **Sàn test goal-kick cần hiệu chuẩn lại (hướng (a)).** Sàn >12/4×1800 s
   hiệu chuẩn từ đo 26 trên engine L5b+§1+§2 (trước P1, true positions — không có defect F3); cây step-7 (có defect) đo 27. Phân phối engine fix:
   7 (đo trực tiếp trên cửa sổ test) / ~9,5 (quy từ 10 seed × 5400 s).
   Doc này không đặt sàn mới — đó là quyết định hiệu chuẩn, cần ba chốt.
   **Đã chốt 2026-11-12 21:12: sàn mới >5** (đo được 7, còn 2 kick
   headroom, vẫn bắt sụt thảm về ~0–2); assert đã đổi trong
   `engine/test/restarts.test.ts:46`.
   **Cập nhật 2026-11-13 08:44: sàn >5 FAIL trên cây post-orbit** (đo thực tế
   5 — số 7 đo trên cây pre-orbit cf8a346, fix orbit làm mất 2 goal-kick);
   ba chốt sàn **>4** (đo được 5, còn 1 kick headroom); assert đã đổi
   `> 12` → `> 4`.
4. **Hệ quả cho quyết định (b):** commit `0ec19fd` đứng vững. Test goal-kick
   fail không phản ánh sút hỏng hay engine hỏng — nó phản ánh sàn đo trên
   hành vi defect đã được fix.

## 5. Chưa đo được / đề xuất đo tiếp

- Trace từng event: lead nào (tọa độ) gây ra từng pass_failed → GK trên cây
  step-7 — chưa trace event-by-event; bằng chứng hiện tại là đếm predecessor
  (23 → 1) + defect F3 đã biết (17 lead ngoài sân). Đủ để kết luận hướng,
  chưa đủ để nói "100% GK mất đi là do lead ngoài sân".
- Số goal-kick/trận của bóng đá thật (tham chiếu ngoài): BLANK — không có số
  đã xác minh trong tay; không dùng số bịa để đặt sàn.
- Cơ chế phá stall seed 3 ở ~tick 54540: chưa xem — thuộc vòng orbit
  (ORBIT-BRIEF), không thuộc vòng này.
- Tỉ lệ canShoot-TRUE 10 seed: chỉ chạy wrapper 3 seed (probe 4). 10 seed
  chỉ đếm sút/GK (probe 5). Nếu cần khẳng định exposure 10 seed thì chạy
  thêm wrapper — không cần cho kết luận hiện tại vì 3 seed đã khớp snapshot.
- F2 vs F3 đóng góp riêng vào pass_failed → GK: ablation chỉ có tổng GK
  (F2-only 12, F3-only 9), không tách predecessor. Muốn tách thì chạy
  GK-cause trên cây ablation — ablation /tmp đã mất sau VM restart, cần
  rebuild nếu muốn số này.

## 6. Evidence

- `probe-step7-shotdrop.ts` / `.log` (probe 1)
- `probe-step7-shotdrop2.ts` / `.log` (probe 2)
- `probe-step7-shotdrop3.ts` / `.log` (probe 3)
- `probe-step7-shotdrop4.ts` / `.log` (probe 4)
- `probe-step7-shotdrop5.ts` / `.log` (probe 5, 10 seed)
- `probe-step7-shotdrop-gk10.ts` (GK 10 seed; số đo chép vào bảng §3.5 — chạy
  này không lưu `.log` riêng, script chạy lại được để tái hiện số)
- `probe-step7-shotdrop-gkcause.ts` (GK cause)
- `probe-step7-shotdrop-seed3dur.ts`, `probe-step7-shotdrop-seed3gap.ts`
  (stall seed 3)
- Cây step-7: `trees/step7-engine/` (rebuild 9/9 verified, 0 FIX remnant)
- Commit FIX: `0ec19fd` (suite 188/189, 1 fail goal-kick tạm chấp nhận theo (b))
