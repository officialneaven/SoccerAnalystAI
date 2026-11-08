# IMPLEMENT-L8-v10 — close-range pivot + run-boundary snap + T8 ramp-aware (DRAFT-L8 v10) — ☐ Not done: STOPPED at suite + A/B gates

- Ngày: 2026-11-08. Implementer: subagent (session 22ebc7bf).
- Draft: `DRAFT-L8.md` v10 (707 dòng, md5 `67d801448570dc0a5a410e81906beaf8`).
- QC draft: `QC-DRAFT-L8-9.md` PASS (0 Chặn / 5 Cần sửa / 4 Khuyến nghị) + `QC-DRAFT-L8-10.md` re-check hẹp 9/9 PASS — ĐƯỢC ĐI IMPLEMENT, 0 Chặn, 1 finding nhẹ còn lại M10-01 (xem §5).
- Trạng thái: ☐ Not done. **Không ghi Done / green_bug_free.**

## VERDICT: STOP — suite gate FAIL, A/B 3-seed FAIL — không chạy 10 seed, không export/deploy, không tự revert

- Suite: **164/168 pass, 4 fail** (control 139/141; L8-v8 150/164). 10/12 lỗi mới của v8 đã hết (stall, T6, T8, d4-fields ×2, sim ×5 — xem §7). Còn lại 4 fail: 2 d3-gk đã biết từ control + 2 lỗi floor-count mới (foul 12 vs >12, goal-kick 12 vs >12 — đều trượt đúng 1 đơn vị).
- A/B 3 seed (42/1/2): cổng chính §9.1 **PASS 7 / FAIL 3** (G-L8-4, G-L8-4b, G-L8-5-chưa-rescope — sau re-scope G-L8-5 PASS, xem §8.3); cổng hồi quy §9.2 **nhiều FAIL**: mean lead 6,61 > 6,31; goals 2,0 < 2,5; shots 14 < 20; offsides 19,67 > 14,33; save 0,50 < 0,633; through-ball 83 < 90; stand 46,2% (watch, tệ hơn L5c 28,8%); G-L8-12(a) 12 goal kicks (cần > 12).
- Theo §9.4 (bất kỳ cổng cứng nào trượt mà không có chẩn đoán → DỪNG sau A/B 3 seed): **dừng vòng, không chạy 10 seed, không export/deploy.** Chẩn đoán sơ bộ ở §9 — vòng tiếp theo do parent/ba quyết.

## 1. Files changed (md5 before → after)

| file | before | after |
|---|---|---|
| `engine/src/sim.ts` | `a3c0faf3f45339f656311a645419d3a3` | `d91d11b6b410e4e96d8c7f3628b3dd67` |
| `engine/test/amend-d.test.ts` | `e7a0403ec3151cae4b5c7dc6c3bc70bb` (HEAD, đã verify chứa T8 20-tick cũ) | `e8ba4186c6543889699990ea18a08869` |
| `engine/test/l8-accel-ramp.test.ts` | *(không ghi được — file untracked, không có trong HEAD; nội dung trước = bản IMPLEMENT-L8 19 test)* | `f4916a8b99739c499e22a8e04cb91a73` |
| `engine/src/pass.ts` | `cdc8186cb1447c8ecf10c2709905f153` | không đổi |
| `engine/src/offball.ts` | `20d90a4bd13684d5a411aa0c7a9dd1ef` | không đổi |

- Diff toàn `engine/src/*.ts` so với backup pre-v10: **chỉ `sim.ts` đổi** (các file còn lại md5 khớp backup).
- Backup: `cycles/cycle-l8-accel-ramp-2026-11-07/backups-l8-v10/*.ts` (22 file, **22/22 md5 khớp** file gốc trước khi sửa; riêng `sim.ts a3c0faf3…`, `pass.ts cdc8186c…`, `offball.ts 20d90a4b…` khớp đúng số task nêu). Backup cũ `backups-l8/` không động vào.
- **Sự cố nhỏ trong lúc viết test (đã khắc phục, không giấu):** lần edit đầu thêm T-L8-03c/d đã thay thế mất test T-L8-08c thay vì append. Phát hiện ngay bằng grep, khôi phục lại nguyên văn (byte-identical với bản đã đọc trước đó) trước khi chạy test. Bằng chứng khôi phục đúng: T-L8-08c **pass** trong full suite (`suite-after-l8-v10.log`), và tổng số test file L8 = 23 (19 cũ + 4 mới).

## 2. Thay đổi code theo §8 (chỉ những gì draft viết)

### REQ-L8-11 (D9-01) — close-range pivot
- `sim.ts`: thêm hằng `D_PIVOT = 3.0` vào block hằng số (sau `DEADBAND_REL`, :157–161; `turnRateDegPerSec` ở :163–165, khớp R9-02).
- Nhánh xoay `movePlayer`: `if (p.vCurr < 0.5)` → `if (p.vCurr < 0.5 || distToTarget <= D_PIVOT)` — dùng đúng biến `distToTarget` đã tính ở §4.2 bước 2 (không đặt tên biến mới, không shadow `dist()` như lỗi v8).
- Log debug-only: public field trên Sim `snapTicks: Array<{ tick: number; kind: 'pivot' | 'run' }> = [];` (cùng nhóm với tiền lệ `arrivalRecords` :1407); init = initializer `= []` duy nhất; **KHÔNG** reset trong `resetL8State` (:739, per-player). Push `this.tick` (set ở `step()` :1411) trong nhánh pivot.

### REQ-L8-12 (D9-02) — run-boundary snap
- Closure `issue()` trong `currentRun` (:605–634): ngay sau `p.runDirX = rx; p.runDirY = ry;` thêm:
  ```ts
  if (p.headingCurr !== null) {
    p.headingCurr = Math.atan2(ry, rx);
    this.snapTicks.push({ tick: this.tick, kind: 'run' });
  }
  ```
  Hướng đã reflect `(rx, ry)`; `vCurr` KHÔNG reset; push log cùng điều kiện với dòng snap heading.

### REQ-L8-13 (D9-03) — T8 ramp-aware, chỉ đổi test
- `engine/test/amend-d.test.ts` T8 shot: vòng 20 → **30 tick**; ngưỡng `y0 − gk.y ≥ 1` → **`≥ 1,5 m`**; sweep `≤ 20` → **`≤ 30`**. Setup shot + `gkState` assertion không đổi. Không đổi code engine cho T8.

## 3. M10-01 (QC10, không chặn) — cách xử lý

- Mâu thuẫn: prose §4.7.6 (:406 "chỉ push khi heading đổi") vs code block §4.7.2 (push mọi tick nhánh pivot chạy).
- **Không sửa `DRAFT-L8.md`** (draft đã QC PASS; task lệnh rõ). Implement **đúng theo code block §4.7.2**: push mỗi tick nhánh pivot chạy (`distToTarget <= D_PIVOT`), kể cả tick heading đã thẳng (đếm theo hướng bảo thủ, tick-based); nhánh `headingCurr === null` không push. Comment trong code ghi rõ điểm này + viện QC10 M10-01.
- Ghi chú cho lần chạm draft sau: sửa prose §4.7.6:406 cho khớp code block (theo khuyến nghị QC10 §4 — giữ hành vi code block, không thêm guard "chỉ push khi heading đổi", vì phương án ngược lại đổi nghĩa `pivotTicks` từ tick sang sự kiện và phải sửa cả §11/Q-OPEN-10).
- Hệ quả đo được của cách đếm này (xem §8.4): log pivot ~394k/trận, `pivotTicks`/player-tick ~10,7–11,6% — chủ yếu là tick no-op ở anchor. Q-OPEN-10 watch 1% (PROPOSED) bị vượt ~11×, xem §8.4.

## 4. Test mới (§11)

### T-L8-03c — regression stall seed 42: PASS
- Full match seed 42 từ kickoff, phát hiện động goal_kick pending đầu tiên (không hardcode tick), latch tick pickup đầu tiên (`restartPending === null && carrier === taker`).
- Đo được: **pending @924, pickup @984, delta = 60 tick ≤ 150** (dự báo draft ~74 tick trên trajectory v8).
- **Lưu ý:** trajectory v10 khác v8 — pending đầu tiên ở @924 thay vì @9354 (run-boundary snap đổi diễn biến trận từ tick 1: run issue nào cũng snap heading ngay). Test phát hiện động nên không bị ảnh hưởng; delta 60 vẫn trong biên 150 (biên 90 tick).
- Chi tiết: `diag-l8-v10-03c.log` (pending#1 @924 taker=Senne Lammens, ball=(5.5,27)).

### T-L8-03d — unit pivot (`movePlayer` trực tiếp, Lammens pace 11 / acc 12): 3/3 PASS
- (i) Snap 1 tick @d = 3,00 m: `headingCurr === hWant` (sai số < 1e−9), dist giảm, log ghi 1 entry `kind: 'pivot'`. PASS.
- (ii) Đóng 3,00 → <1,5 m ≤ 45 tick, jog từ đứng yên (ca xấu nhất): đo trực tiếp **đóng ở tick 26** (khớp mô phỏng §4.7.3: tối đa ~27 tick). PASS.
- (iii) Biên: @d = 3,01 m KHÔNG snap — heading chỉ xoay ≤ 1 cap step (~0,05 rad), không log pivot. PASS (ghim đúng dấu `<=`).

### T-L8-12 (unit run-boundary snap, §11)
- Không viết test unit riêng: TEST-ID của REQ-L8-12 theo §8 chính là **amend-d T6 + T6 recovery (suite)**. Đo net trực tiếp bằng script replicate `t6Window` (xem §6): **+9,17 / −9,16 m**, khớp dự báo ~9,18 m của draft (sai số 0,01–0,02 m).

## 5. Kết quả test mới (chạy trước) + amend-D T6/T8

- Test mới: **4/4 pass** (`T-L8-03c`, `T-L8-03d(i)/(ii)/(iii)`).
- Amend-D T6/T8: **6/6 pass** (T6, T6 recovery, T6 degenerate, T8 sweep, T8 danger, T8 shot).

## 6. Full suite — BEFORE vs AFTER

- Lệnh: `node --test test/*.test.ts` từ `engine/` (log: `suite-after-l8-v10.log`, SUITE-EXIT=1).
- **Sau v10: 164 pass / 4 fail / 168 test** (control 139/141; L8-v8 150/164, 14 fail).
- 27 test mới (23 L8 + 4 v10) **pass hết**. Trong 141 test cũ: 137 pass, 4 fail.

| # | failing test | file | số đo v10 | phân loại |
|---|---|---|---|---|
| 1 | no toGK attempt from final third (seed 42) | d3-gk.test.ts:54 | "expected some toGK attempts to remain" (toGK = 0) | **Đã biết từ control** — 1 trong 2 fail d3-gk của control 139/141 (GK recycle Part 3 deferred, §10 NOT-CHANGED) |
| 2 | short own-third GK recycle survives (42,1,2) | d3-gk.test.ts:67 | "expected surviving own-third GK recycle, got 0" | **Đã biết từ control** — fail d3-gk thứ hai của control |
| 3 | foul carries intent mechanism fields | d4-fields.test.ts:65 | **12 fouls / 3 seed** (floor `> 12`), per-seed **8/3/1** | Stall-related về nguồn gốc (v8: 6 fouls vì trận chết) nhưng **trận nay đã sống** (523–594 pass/trận/seed) — còn lại là **floor-count trượt đúng 1** (12 không > 12). Các assert field intent chưa được chạy tới (assert floor nổ trước) |
| 4 | goal kicks lead to GK distribution, never stall | restarts.test.ts:65 | **12 goal kicks / 4×1800 s** (floor `> 12`), per-seed **4/0/5/3** | **Không phải stall** — cơ chế distribution **hoạt động: 12/12 goal kick đã kiểm tra distribute trong 600 tick** (4/4, 5/5, 3/3; seed 1 có 0 goal kick trong 1800 s). Chỉ trượt floor-count đúng 1. So control: 26 (L5b+§1+§2: 0/10/6/10) — số goal kick giảm mạnh do trajectory đổi |

- 10/12 lỗi v8 đã hết: T6 ×2, T8, d3-gk ×2 (no — xem lại: d3-gk ×2 là #1/#2 còn fail; 10 lỗi hết gồm T6 ×2, T8, d4-fields pass_failed, d4-fields foul field — nay foul chỉ còn floor, sim.test.ts ×5 (block ×2, flag, tackle, wall/through-ball), injury. Đếm lại theo IMPLEMENT-L8 §3: lỗi 1–2 (T6) hết, lỗi 3 (T8) hết, lỗi 6 (pass_failed fields) hết, lỗi 7 (foul fields) → chỉ còn floor-count, lỗi 8–12 (sim ×5) hết, lỗi 13 (goal-kick stall) → chỉ còn floor-count, lỗi 14 (injury) hết. **10 lỗi hết hoàn toàn + 2 lỗi còn một nửa (floor-count).**
- **Không tự sửa test nào để cho pass** (trừ T8 theo đúng REQ-L8-13). Hai floor `> 12` trượt đúng 1 đơn vị (12 vs >12) — việc đổi threshold là quyết định draft/test, không phải của implementer; ghi rõ ở đây, không đổi.

## 7. A/B 3 seed — kết quả + đối chiếu cổng §9

Script đã build sẵn, chạy lần đầu: headline → lead → ab → v2 → v2b (tuần tự, seeds 42/1/2, 5400 s). Lead reproduction **digit-for-digit 3/3 seed** (chuỗi đo tin cậy). Control đối chiếu: `measure-l8-control-ab.json` (L5c), `measure-l8-baseline-v2/v2b.json`.

### 7.1 Cổng chính §9.1

| Cổng | Band | Đo v10 | Verdict |
|---|---|---|---|
| G-L8-1 t_to_jog p50 | [0,8, 1,6] s | **1,30 s** (n=2108; baseline n=5232, −60% — flag selection bias §9.3) | **PASS** |
| G-L8-2 t_to_sprint p50 | [2,0, 4,0] s | **3,20 s** (n=351; baseline n=2522, **−86% — flag selection bias §9.3**) | **PASS** (kèm flag n) |
| G-L8-3 frac t_to_jog ≤ 0,1 s | ≤ 10% | **2,0%** | **PASS** |
| G-L8-4 t 4,5→2,5 mid-flight p50 | [0,25, 0,65] s | **2,17 s** (last-arm, xem §8.2; first-arm 6,43 s) | **FAIL** |
| G-L8-4b speed @1 m (median gộp) | [2,0, 4,2] m/s | **1,986** (n=21131) | **FAIL** (trượt 0,014 — xem phân rã dưới) |
| G-L8-5 turn 0,5 s p99 | ≤ 200 °/s (p90 ∈ [50,120]) | **111,7** (p90 90,5) sau re-scope; chưa re-scope 357,2 | **PASS sau re-scope** |
| G-L8-6 turn/tick p99 | ≤ 200 °/s | **133,8** sau re-scope; chưa re-scope 149,6 | **PASS** |
| G-L8-7 peakClean median | [7,5, 10,5] m/s | **8,63**; sustained-1s p99 **6,07** ∈ [6,0, 8,5] | **PASS** |
| G-L8-8 \|Δv\|/tick p99 / switch p50 | ≤ 0,5 / ≤ 1,0 m/s | **0,191 / 0,154** | **PASS** |
| G-L8-9 snap/trận | ≤ 203 | **112,3** (displacement snap > 0,35 m) | **PASS** |

**G-L8-4b — phân rã theo effort × bucket tiếp cận × trạng thái đầu (joint, `diag-l8-v10-4bjoint.log`; n=21131 khớp `measure-l8-ab.json`):**

| Nhóm | Median đo được | Dải kỳ vọng §9.1 | Nhận xét |
|---|---|---|---|
| walk (mọi bucket/trạng thái, n=13061, **61,8%** tổng) | 1,67–1,94 (trừ 1 ô running [0,3] = 2,71, n=170) | ~2,0 | Hơi thấp; walk chiếm đa số nên kéo median gộp xuống dưới 2,0 |
| jog/sprint từ đứng yên, ≤ 3 m | jog 2,83; sprint 2,76 (n=68) | ~2,9–3,2 | Thấp hơn ~0,1–0,3 |
| jog dài (≥ 5 m) | 3,36–3,54 (đứng yên), 3,43–3,52 (jogging), 3,58–3,62 (running) | ~3,6 | Thấp hơn ~0,1–0,2, trừ ô running |
| sprint dài (≥ 5 m) | 3,49–4,01 (đứng yên), 3,73–3,84 (jogging), 3,87–3,95 (running) | ~3,6–4,1 | **Trong dải** |
| jog đang chạy (≥ 4,5), ≤ 3 m | 3,82 (n=82) | ~3,6–3,7 | Cao hơn dải (đuôi lag) |
| Đuôi sprint-đang-chạy ≤ 3 m | median 3,79; p90 4,31; max 5,70; n=229; **tỉ lệ vs tổng 1,1% < 10%** (PROPOSED) | tách được khi < 10% | **Tách được** |

→ G-L8-4b: median gộp FAIL sát nút (1,986 < 2,0), nhưng theo đúng luật §9.1/§9.4 thì verdict không dựa vào median gộp một mình: các ô jog/sprint chạy **thấp hơn dự báo ~0,1–0,3 m/s một cách hệ thống** (trừ ô running-start), walk thấp hơn ~2,0 một chút. Đây là lệch cần chẩn đoán (vAllow bind mạnh hơn mô phỏng 1-D dự báo, hoặc mix episode), không phải pass.

### 7.2 Cổng hồi quy §9.2

| Metric | L5c | Cổng L8 | Đo v10 | Verdict |
|---|---|---|---|---|
| stand | 28,8% | ≤ 28,8% (watch) | **46,2%** | **FAIL watch — tệ hơn nhiều** |
| recvStatic | 20,7% | ≤ 20,7% (watch) | **17,4%** | PASS watch |
| mean lead (G-L8-10) | 6,31 m | ≤ 6,31 m | **6,61 m** | **FAIL** |
| sprint-run mean lead | 9,75 m | ≤ 10,1 m | **~8,99 m** (9,36/8,87/8,73) | PASS |
| offsides / trận | 14,33 | ≤ 14,33 | **19,67** (15/19/25) | **FAIL** |
| throw-in / trận | 59,0 | ≤ 59,0 | **26,67** (24/31/25) | PASS |
| goals / trận | 3,67 | ∈ [2,5, 4,5] | **2,0** (3/0/3) | **FAIL** |
| shots / trận | 24,0 | ∈ [20, 30] | **14,0** (18/11/13) | **FAIL** |
| pass% | 77,6% | ≥ 75,6% | **78,3%** | PASS |
| save (locked) | 63,3% | ≥ 63,3% | **50,0%** (0,50/1,00/0,25) | **FAIL** |
| through-ball / trận | 102,7 | ≥ 90 | **83,0** (83/82/84) | **FAIL** |
| NOT_REACHED / trận (G-L8-11) | 10,0 | ≤ 12 | **6,67** (9/10/1) | PASS |
| JN / 3 seed | 2 | ≤ 3 | *không đo được* | — (xem ghi chú) |
| RS / 3 seed | 19 | ≤ 19 | *không đo được* | — (xem ghi chú) |
| suite | 139/141 | 139/141, không thêm fail mới | **164/168 (+2 fail mới vs control)** | **FAIL** |
| goal-kick no-stall (G-L8-12) | 8 / 4×1800 s (stall) | (a) > 12 goal kicks / 4×1800 s; (b) pickup ≤ 150 tick | (a) **12 — FAIL**; (b) **60 tick — PASS** | **FAIL (a)** |
| T6 run-cap (G-L8-13) | net 10,89 / −10,87 | net ∈ (0, 10,5] / [−10,5, 0) | **+9,17 / −9,16** | **PASS** |
| snap tick / trận (G-L8-9) | ~184 | ≤ 203 | **112,3** | PASS |
| carryProg / trận (D-CAR) | (chưa có baseline trong cycle) | báo cáo | **~3500** (3470/3647/3388) | diagnostic |
| energyEndMean (watch) | 42,1 | báo cáo (flag nếu < 40) | **55,7** | không flag (cao hơn L5c — cầu thủ kết trận còn nhiều energy hơn, nhất quán với stand 46,2%) |
| wallBackstopCount / trận (watch) | 2734 | báo cáo | **7977** (8507/7840/7584) | watch — tăng 2,9× vs control |
| decel-tới-dừng từ jog p50 (watch) | 4,4 s | flag nếu > 4,4 s | **5,00 s** | **FLAG** (R-new-04) |
| decel sprint 7,0→2,5 p50 (watch) | — | báo cáo | **4,70 s** (last-arm) | watch |

- Ghi chú JN/RS: script A/B L8 không xuất breakdown flag việt vị (không có trong output headline/v2) — **không đo được, không bịa số**. Cần script bổ sung nếu parent muốn đối chiếu hai cổng này.
- D-GK (diagnostic save): 41 shot được đo — GK di chuyển < 2 m: **32 shot, save 100%**; 2–5 m: 3 shot, save 0%; 5–10 m: 3 shot, save 0% (còn lại "other"). Save rơi tập trung ở shot GK phải chạy xa — nhất quán với giả thuyết GK ramp tới muộn (R2/Q-OPEN-4), chưa chứng minh nhân quả.
- D-CAR: displacement 1 s sau receipt — xem `measure-l8-ab.json` `dCar.disp1sAfterReceipt_m` (standing/jogging/running).

## 8. Sửa script đo (không sửa draft)

Ba chỗ sửa, tất cả đều là script đo, ghi rõ ở đây:

### 8.1 Meta md5 (trước khi chạy A/B)
- `measure-l8-ab.ts` + `measure-l8-ab-v2.ts`: meta `simMd5` còn ghi md5 bản cũ (v8/control) → cập nhật thành sim v10 `d91d11b6…` (pass `cdc8186c…` không đổi). Không ảnh hưởng số đo.

### 8.2 G-L8-4 arming — script sai định nghĩa draft (đã sửa, chạy lại)
- Script `measure-l8-ab.ts` như build sẵn arm ở **tick ĐẦU TIÊN** speed ≥ 4,5 (`dec45Arm < 0` mới gán) → đo độ dài fast-episode, không phải thời gian phanh. Draft §9.1 định nghĩa rõ: "từ **tick cuối** ≥ 4,5 tới tick đầu < 2,5".
- Sửa thành last-tick arming (gán lại mỗi tick ≥ ngưỡng, cùng mẫu `measure-l8-ab-v2b.ts`), chạy lại. Bản first-arm lưu thành `measure-l8-ab-firstarm.json`.
- Kết quả: dec45 p50 **6,43 s → 2,17 s**; dec7→2,5 p50 **4,70 s**. **Vẫn FAIL** band [0,25, 0,65] — sửa arming không đổi verdict, chỉ làm số đo đúng nghĩa draft. Các metric khác trong `measure-l8-ab.json` tái tạo giống hệt (arrival4b median 1,986; snapTicks/match 112,3) — cross-check tính xác định.

### 8.3 G-L8-5/6 re-scope — script chưa loại tick snap (đã implement, chạy lại)
- **Vấn đề:** script v2/v2b như build sẵn không dùng log `snapTicks` — chúng đo turn từ displacement với filter speed > 2 (QC10 (b1) đã chứng minh filter này loại được snap thuần `vCurr < 0,5`, nhưng KHÔNG loại pivot/run snap ở tốc độ > 2). Kết quả chưa re-scope: G-L8-5 p99 **357,2 FAIL**, G-L8-6 p99 149,6 PASS.
- **Vì sao không loại theo log trực tiếp:** log `snapTicks` (theo đúng spec M9-05) chỉ mang `(tick, kind)`, **không có player id** — một log entry không map được tới sample turn `(player, tick)` cần loại. Loại **toàn bộ tick** có ≥ 1 log entry cũng không được: 66–72% tổng số tick có ≥ 1 pivot push (chủ yếu tick no-op ở anchor) → quần thể turn gần như bị xóa sạch.
- **Cách làm (script đo):** phát hiện snap theo từng cầu thủ từ `|ΔheadingCurr|` vượt turn cap trong tick (`TURN_RATE(vCurr)·dt`) — định nghĩa này tương đương cơ học với log (snap = heading đổi vượt cap; snap no-op có Δ ≈ 0 nên ở lại quần thể cũng không nhiễm turn). Tick snap của cầu thủ đó bị loại khỏi sample turn + clear lịch sử cửa sổ 0,5 s (cùng cách xử lý displacement snap). Log `snapTicks` vẫn được báo cáo riêng từng seed để cross-check.
- Bản chưa re-scope lưu thành `measure-l8-ab-v2-unrescoped.json` / `measure-l8-ab-v2b-unrescoped.json`.
- Kết quả sau re-scope: **G-L8-5 p99 357,2 → 111,7 PASS** (p90 102,9 → 90,5); **G-L8-6 p99 149,6 → 133,8 PASS**; turn-by-band p99 low/mid/high 151,8/97,5/74,1 → **135,2/91,9/66,2**. Số tick snap-đầu-người bị loại: **81.243 / 10.692.000 player-tick (0,76%)**; turn n giảm 4.564.634 → 4.477.332; turn05 n giảm 4.332.912 → 3.832.688 (clear history làm mất cửa sổ sau snap).
- **Kết luận re-scope:** FAIL G-L8-5 trước re-scope là **nhiễm snap, đúng như draft §4.7.6 dự báo** — không phải lỗi turn-cap. Sau re-scope cả hai cổng turn PASS.

### 8.4 Q-OPEN-10 — tỉ lệ tick pivot: watch BỊ VƯỢT, cần quyết
- Log `snapTicks` / trận (trung bình 3 seed): **total 412.120; pivot 394.486; run 17.634; distinct tick 111.344/162.000 (68,7%)**.
- `pivotTicks` / player-tick = **10,7–11,6%** (seed 42: 10,69%; seed 1: 11,61%; seed 2: 10,91%) vs ngưỡng watch PROPOSED **1%** → **vượt ~11×**.
- Nguyên nhân đã biết (M10-01): cách đếm theo code block push mọi tick nhánh pivot chạy, kể cả tick no-op cầu thủ đã đứng ở anchor (heading thẳng sẵn). Chỉ **81.243** tick trong số đó là snap trên-cap thật (0,76% player-tick — dưới 1%).
- **Không đổi code hay ngưỡng trong vòng này.** Đề xuất parent/architect quyết: (a) định nghĩa lại watch theo snap trên-cap (0,76% — pass 1%), hay (b) giữ định nghĩa tick-based và chấp nhận tỉ lệ ~11% là hành vi bình thường của anchor drift, hay (c) thu hẹp D_PIVOT / đổi snap thành boosted turn-rate (phương án Q-OPEN-10 đã nêu). Đây là quyết định thiết kế, không phải việc implementer.

## 9. Chẩn đoán sơ bộ (chưa chứng minh đầy đủ — cho vòng sau, không tự patch)

1. **Trận đấu "chậm lại" toàn diện so với L5c** — stand 46,2% (từ 28,8%), goals 2,0 (từ 3,67), shots 14 (từ 24), through-ball 83 (từ 102,7), clearance 53,7 → 22,3, throw-in 59 → 26,7, corners 1,33 → 0,33, pass attempts seed 42: 677 (từ 949), energyEndMean 55,7 (từ 42,1), wallBackstop 2.734 → 7.977. Hai thay đổi v10 đều chạm mọi cầu thủ mọi tick (pivot mọi arrival gần; run snap **17,6k lần/trận** — mọi lần `issue()` chạy). Giả thuyết cần kiểm: run snap làm run đổi hướng đột ngột → offside tăng (19,67 vs 14,33) + through-ball giảm; pivot + ramp làm cầu thủ tới lead chậm → ít pass thành công hơn → ít shot hơn. **Chưa có bằng chứng phân rã** — cần instrumented run tách theo run-kind/episode trước khi kết luận.
2. **G-L8-4 / decel:** ngay cả với định nghĩa đúng (last-tick), 4,5→2,5 p50 = 2,17 s vs dự báo 0,40 s. Cầu thủ rời 4,5 m/s rồi **jog tiếp ở 3–4,5 m/s nhiều giây** trước khi xuống 2,5 — tức metric này đo cả decision-layer cruising, cùng họ với Q-OPEN-7 (decel-tới-dừng đã bị hạ xuống watch vì lý do này). Đề xuất: hoặc thu hẹp quần thể G-L8-4 về episode arrival (cần metric mới), hoặc hạ G-L8-4 xuống watch như decel-tới-dừng. Quyết của parent/architect.
3. **G-L8-4b:** tốc độ @1 m thấp hơn dự báo 1-D ~0,1–0,3 m/s ở hầu hết các ô jog/sprint — vAllow bind mạnh hơn mô phỏng dự báo, hoặc mix episodeStartVCurr khác giả định. Cần đối chiếu với mô phỏng `sim-g-l8-4b-v4.py` theo đúng phân phối episode đo được.
4. **D-GK:** save rơi (63,3% → 50%) tập trung ở shot GK phải chạy ≥ 2 m (0/6 save) — ramp GK là nghi phạm chính (R2/Q-OPEN-4), chưa tách được nhân quả khỏi shot quality.

## 10. Bước tiếp theo đề xuất (parent/ba quyết — không tự làm)

1. **Không chạy 10 seed, không export/deploy** (luật §9.4 — nhiều cổng cứng trượt).
2. **Không revert** nếu chưa có lệnh (engine để ở trạng thái v10, backup `backups-l8-v10/` đầy đủ).
3. Quyết các điểm sau trước vòng tiếp theo:
   a. Hướng chẩn đoán vòng sau: (i) tách stand/shots/offside regression theo run-kind/episode; (ii) G-L8-4 — thu hẹp quần thể hay hạ xuống watch; (iii) Q-OPEN-10 — định nghĩa lại watch pivot theo snap trên-cap hay giữ tick-based; (iv) hai floor-count suite 12 vs >12 — giữ threshold (thì cần tăng foul/goal-kick rate thật) hay nới threshold (quyết định test).
   b. Giao **QC độc lập sau implement (T-L8-11)**: review diff sim.ts, chạy lại suite + A/B độc lập, đối chiếu S-01–S-14 (đặc biệt S-12 lần đầu được thỏa, S-04 thể lực, S-11 τ theo acc).
4. M10-01: sửa một dòng prose §4.7.6:406 cho khớp code block ở lần chạm draft sau (không cần vòng QC draft mới — QC10 đã phán).

## 11. Evidence

- Cycle dir: `cycles/cycle-l8-accel-ramp-2026-11-07/`
- Báo cáo này: `IMPLEMENT-L8-v10.md`; draft `DRAFT-L8.md` (v10, không sửa); QC `QC-DRAFT-L8-9.md`, `QC-DRAFT-L8-10.md`
- Backup pre-v10: `backups-l8-v10/*.ts` (22 file, md5 đã verify)
- Suite: `suite-after-l8-v10.log` (164/168)
- A/B JSON: `measure-l8-ab-headline.json`, `measure-l8-ab-lead.json`, `measure-l8-ab.json` (last-arm; first-arm: `measure-l8-ab-firstarm.json`), `measure-l8-ab-v2.json` (re-scoped; un-rescoped: `measure-l8-ab-v2-unrescoped.json`), `measure-l8-ab-v2b.json` (re-scoped; un-rescoped: `measure-l8-ab-v2b-unrescoped.json`); log chạy: `measure-l8-ab-*.log`
- Diag: `diag-l8-v10-03c.log` (pickup 60 tick), `diag-l8-v10-t6.log` (net +9,17/−9,16), `diag-l8-v10-4bjoint.log` (joint G-L8-4b), `diag-l8-v10-fail34.log` (foul 8/3/1, goal-kick 4/0/5/3 + distribution 12/12, snapTicks log/trận)
- Control đối chiếu: `measure-l8-control-ab.json`, `measure-l8-control-lead.json`, `measure-l8-baseline-v2.json`, `measure-l8-baseline-v2b.json`
