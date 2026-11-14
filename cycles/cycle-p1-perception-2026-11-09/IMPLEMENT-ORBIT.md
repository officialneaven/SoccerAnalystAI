# IMPLEMENT-ORBIT — fix stall restart (turn-cap orbit)

- Cycle: `cycle-p1-perception-2026-11-09`. Branch: `feat/p1-perception`.
- Base: HEAD `cf8a346` (0ec19fd bước 7 + QC fixes). Thiết kế: `DESIGN-ORBIT.md`
  (QC duyệt ✅ PASS — `scratch-qc-design-orbit-recheck2.md`, N1–N4 PASS).
- Trạng thái: **☐ Not done — G-ORB-4 STOP đã xử lý theo hướng (b): 3 fail known-fragile đã waived (xem §7 Waiver), commit theo quyết của ba 12/11 20:38**. KHÔNG merge / deploy / push. A/B P1 vẫn chờ quyết sàn goal-kick.

## 0. Bước 0 — phân phối cửa sổ restart thường (cây cf8a346, chưa sửa code)

- Probe: `probe-orbit-step0.ts` (dump TOÀN BỘ cửa sổ, theo loại restart;
  `probe-step5-stall3.ts` chỉ in top-5 nên không dùng được cho bước 0).
- Lệnh: `node probe-orbit-step0.ts /home/hatch/workspace/SoccerAnalystAI/engine <seed> 1800 probe-orbit-step0-seed<seed>.json`
- Kết quả (1800 s, 54.000 tick/seed):

| Seed | #windows | max | mean | median | p95 | >600 | >900 | pendingTicks | restrTicks | ballInPlayShare | goalKicks |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 42 | 12 | **1051** | 158,4 | 92 | 1051 | 1 | 1 | 1901 | 678 | 0,9522 | 2 |
| 1 | 16 | 155 | 79,1 | 72 | 155 | 0 | 0 | 1266 | 663 | 0,9643 | 4 |
| 2 | 8 | 108 | 63,1 | 70 | 108 | 0 | 0 | 505 | 502 | 0,9814 | 1 |
| 7 | 20 | 200 | 86,4 | 71 | 200 | 0 | 0 | 1728 | 663 | 0,9557 | 7 |

- Phân phối theo loại (max / mean / n):
  - seed 42: throw_in 126/83,2/6; goal_kick 77/59,0/2; indirect_fk **1051**/321,0/4.
  - seed 1: throw_in 119/92,3/7; indirect_fk 155/85,6/5; goal_kick 64/48,0/4.
  - seed 2: throw_in 108/84,8/4; goal_kick 47/47,0/1; indirect_fk 93/39,7/3.
  - seed 7: throw_in 187/109,8/6; corner 200/200,0/1; indirect_fk 131/90,7/6; goal_kick 64/46,4/7.
- Toàn bộ phân phối (từng cửa sổ): `probe-orbit-step0-seed{42,1,2,7}.json`.
  (Lưu ý provenance: `probe-orbit-step0-seed42.json` có `taker: null` 12/12 cửa sổ vì probe được sửa lúc 02:11:01, giữa lần chạy seed 42 (02:10:55) và seed 1/2/7 (02:11:07–17); số đo không sai — QC chạy lại bằng script hiện tại cho số giống hệt, chỉ thêm tên taker Bruno Fernandes.)

### Cửa sổ 1051 tick (seed 42) là stall orbit, KHÔNG phải cửa sổ thường

- Cửa sổ: indirect_fk @tick 32850–33900, taker pace 14, cách bóng **3,27 m**
  lúc bắt đầu — một bước đi ~25 tick ở tốc độ jog, nhưng kéo dài 1051 tick.
- Trace xác nhận (`scratch-orbit-trace42.ts`, mẫu mỗi 30 tick): khoảng cách
  dao động 3,5–6,5 m, độ lệch heading kẹt ~85–98° suốt cửa sổ, sprint
  5,3–7,1 m/s — đúng chữ ký chu trình giới hạn §2 (θ_stable > 90°,
  vận tốc hướng tâm âm). Thoát ở tick ~33840–33900 khi clamp biên
  (x = 0,0) giúp (§2.5). Đây là stall orbit thứ hai đã đo trên cây cf8a346
  (ngoài ca seed 3 đã biết), không phải cửa sổ thường.
- Cửa sổ dài thứ hai cùng seed chỉ 126 tick (gấp 8,4 lần ngắn hơn);
  các seed còn lại max 108–200 tick.

### Số đã chốt (§5.1) — ghi TRƯỚC khi chạy A/B

- W (cửa sổ thường dài nhất đã đo) = **200 tick** (seed 7, corner —
  taker Bukayo Saka pace 16 cách bóng 50,06 m, đi bộ dài hợp lý ~200 tick;
  throw-in 187 tick seed 7 và 126 tick seed 42 đều là đi bộ xa hợp lý).
- Cửa sổ 1051 tick bị LOẠI khỏi W vì đã chứng minh là stall (trace trên),
  không phải cửa sổ thường — đưa nó vào W sẽ nhúng chính defect vào cổng.
- **N = RESTART_WATCHDOG_TICKS = max(1800, 2×200) = 1800 tick (60 s).**
- **G-ORB-1 = max(600, 2×200) = 600 tick (20 s).**
- Số chốt này bền vững: mọi W thường trong [126, 200] đều cho cùng
  N = 1800, G-ORB-1 = 600 (2W ≤ 400 < sàn). Chỉ phân loại 1051 mới đổi
  số — và trace đã quyết phân loại đó bằng bằng chứng, không bằng cảm tính.
- Số tạm trong thiết kế (N = 1800, G-ORB-1 = 900) được thay bằng số đo:
  G-ORB-1 900 → **600** (2×W = 400 < sàn 600, lấy sàn).
- Kiểm chứng lại N / G-ORB-1 trên cây post-fix (R3): xem §5 — max thường
  post-fix 486 tick ≤ 600 (G-ORB-1) và ≤ 1800 (N) → số chốt giữ nguyên.

## 1. Backup trước khi sửa

- `cp engine/src/sim.ts engine/src/sim.ts.orbit-bak`, xác nhận bằng
  `cmp` — BACKUP-OK (cùng 251.562 B). Chỉ 1 file sửa trong vòng này
  (`engine/src/sim.ts`) + 1 file test mới (`engine/test/orbit.test.ts`).
- Cây baseline cf8a346 snapshot TRƯỚC mọi sửa đổi (engine/ sạch so với
  HEAD, `git status engine/` = 0 file):
  `cycles/cycle-p1-perception-2026-11-09/trees/cf8a346-engine/`
  (`diff -q` sim.ts trùng cây live trước khi sửa). Cây này KHÔNG bị sửa
  trong vòng này (chỉ copy tạm `orbit.test.ts` vào rồi xóa ngay sau khi
  chạy kiểm phân biệt, xem §3). Cây `trees/step7-engine/` là cây
  PRE-fix bước 7 (không có `BLANK_OPEN_CAP_M`), KHÔNG dùng làm baseline.

## 2. Thay đổi code (engine/src/sim.ts — diff duy nhất, xem `diff sim.ts.orbit-bak sim.ts`)

| # | Thay đổi | File:dòng (post-edit) |
|---|---|---|
| ORBIT-1 | Slice 2: taker `"sprint"` → `"jog"` + comment nguyên nhân (bất đẳng thức §2) + tham chiếu DESIGN-ORBIT §2 | `sim.ts:1510-1511` (comment 1503-1509) |
| ORBIT-2 | Hằng số `RESTART_WATCHDOG_TICKS = 1800` (PROVISIONAL, hiệu chuẩn §0) | `sim.ts:199` |
| ORBIT-2 | Counter `watchdogWalkInterventions` + `watchdogSnapInterventions` (khởi 0) | `sim.ts:1860-1861` |
| ORBIT-2 | Trigger trong `step()`, trước khối pickup: `!watchdogWalk && tick - sinceTick > 1800` → latch + `watchdogWalkInterventions++` (đúng 1 lần tại trigger) | `sim.ts:2823-2838` (tăng counter :2836) |
| ORBIT-2 | Branch watchdog trong `assignEffort` ngay trước Slice 2, sau loose-ball branch: latch → `effort = "walk"` (chỉ đọc flag, không tăng counter); injured branch (:1471 post-edit; :1463 pre-edit) vẫn đứng trước nên injured taker vẫn jog khi latch | `sim.ts:1489-1501` |
| ORBIT-2 | `restartPending` thêm `sinceTick` + `watchdogWalk`; `startRestart` đặt `sinceTick: tick, watchdogWalk: false` | `sim.ts:4916-4917`, `sim.ts:5020` |
| ORBIT-3 | `retreatTarget` thêm tham số `taker`; `d < 0.5` → hướng tránh taker; taker cũng < 0.5 m → fallback tâm sân `normalize(sign(55−x), sign(34−y))`, guard (0,0) → (1,0); trên 0.5 m giữ hướng thật; 1 dòng lý do ngưỡng 0.5 m trong comment | `sim.ts:4945-4981`, call site `sim.ts:2623` |

- Không đụng: TURN_K / ABRAKE / TURN_MAX / D_PIVOT / pickup 1.5 m; không
  snap heading ở đâu; không sửa runKind / P1-USE / P1-REC; không hiệu
  chuẩn sàn goal-kick; không chạm file dirty của thread khác (FC27,
  modern-football, v.v. — vòng này chỉ sửa `engine/src/sim.ts`
  + thêm 2 file mới; hai file index `modern-football/` chạm mtime 02:11
  trong cửa sổ vòng là việc của thread chiến thuật, nội dung dossier 121–145).

## 3. Test mới (engine/test/orbit.test.ts — 6 test)

| Test | Nội dung | Kết quả cây fix | Kết quả cây baseline cf8a346 |
|---|---|---|---|
| T-ORB-1 (pace 17) | Rashford pace 17, cách bóng 6,5 m, heading lệch 120°, pickup ≤ 300 tick | ✅ PASS | ✖ FAIL (orbit, không pickup trong 300 tick) |
| T-ORB-1 (pace 14) | de Ligt pace 14, cùng setup, pickup ≤ 300 tick | ✅ PASS | ✖ FAIL |
| T-ORB-2 | Ép pending già (`sinceTick = -2000`): latch ở tick 1, `watchdogWalkInterventions = 1` (tên đầy đủ, O1), effort → walk ở tick 2, restart hoàn tất, counter giữ 1, `watchdogSnapInterventions = 0` | ✅ PASS | ✖ FAIL (không có watchdog) |
| T-ORB-3 (tránh taker) | Đối phương đúng điểm bóng (55,34), taker 5 m → target (44,85; 34), cách bóng đúng 10,15 m | ✅ PASS | ✖ FAIL (target trùng điểm bóng, d = 0) |
| T-ORB-3 (tâm sân) | Taker cũng trên điểm bóng, spot đúng tâm (55,34) → guard (1,0), target (65,15; 34) | ✅ PASS | ✖ FAIL |
| T-ORB-3 (góc) | Spot (0,68), taker trên điểm bóng → target ≈ (7,18; 60,82), đúng số §4.3 | ✅ PASS | ✖ FAIL |

- Chạy: `node --test test/orbit.test.ts` (engine/) — 6/6 PASS, 0,56 s.
- Kiểm phân biệt: copy file test sang cây baseline, chạy — 0/6 PASS
  (cả 6 fail), xóa file copy ngay sau đó. Test không vacuous.

## 4. Suite (suite-orbit.log)

- Lệnh: `node --test test/*.test.ts` (engine/), 465 s.
- Kết quả: **195 test, 191 pass, 4 fail** (trước vòng này: 189 test,
  188 pass, 1 fail — thêm 6 test orbit mới, tất cả pass).
- 4 fail:

| # | Test | Lỗi | Trạng thái |
|---|---|---|---|
| 1 | `d3-gk.test.ts:51` no toGK attempt from the final third (seed 42) | `expected some toGK attempts to remain` — toGK = 0 cả trận 5400 s | **MỚI — hồi quy** |
| 2 | `d3-gk.test.ts:59` short own-third GK recycle survives (seeds 42,1,2) | `expected surviving own-third GK recycle, got 0` | **MỚI — hồi quy** |
| 3 | `restarts.test.ts:46` goal kicks lead to a GK distribution | `expected > 12 goal kicks across 4x1800s, got 5` (baseline: got 7) | Đã biết (fail từ cf8a346); số đổi 7 → 5, chỉ ghi nhận, không hiệu chuẩn |
| 4 | `sim.test.ts:86` contract events carry tags; second balls follow parried saves | `assert.notEqual(e.nearestDef, undefined)` tại `:117` | **MỚI — hồi quy** |

- Đối chứng baseline (cùng 3 file trên cây `trees/cf8a346-engine`,
  `baseline-3files.log`): **20 test, 19 pass, 1 fail** (chỉ restarts:46).
  Cả 3 fail mới đều PASS trên baseline → đúng là hồi quy do vòng này.
- Chẩn đoán 3 fail mới (xem §7):
  - d3-gk: toGK là sự kiện hiếm — baseline 3 seed × 5400 s chỉ có **3
    attempt, 1 success** (seed 42: 1 succ own; seed 1: 1 failed own;
    seed 2: 1 failed own); cây fix có **1 attempt, 0 success**
    (seed 42: 0; seed 1: 1 failed own; seed 2: 0) —
    `scratch-orbit-togk.ts`. Cơ chế recycle vẫn CÒN trên cây fix
    (seed 1 có 1 attempt own-third), không chết cấu trúc; test đỗ
    trên baseline với biên đúng 1 event nên một dịch chuyển quỹ đạo
    (jog taker đổi timing toàn trận) đủ lật nó. Đây vẫn là hồi quy
    theo chữ của G-ORB-4 (thiết kế ghi rõ "hồi quy d3-gk là fail
    cổng, không được xếp vào 'đã biết'").
  - sim.test.ts:117: shot duy nhất trong cửa sổ 600 s seed 42 là
    **penalty** (tick 12612, Bruno Fernandes), và shot penalty
    không mang `nearestDef` (đường emit penalty không đặt tag này —
    hành vi có từ trước, không phải code orbit thêm/bớt).
    `scratch-orbit-sim117.ts`. Test tự ghi là trajectory-fragile
    ("trace changes flip it"); dịch chuyển quỹ đạo do jog taker đã
    đổi seed/cú sút đầu tiên xuất hiện trong cửa sổ. Lỗi là test
    giả định mọi shot đều có `nearestDef`, sai với shot penalty.

## 5. Probe cửa sổ (post-fix, probe-orbit-step0.ts)

Lệnh như §0 trên cây fix (`probe-orbit-postfix-seed*.json`); seed 3 chạy
5400 s (`probe-orbit-postfix-seed3-5400s.json`).

| Seed | #windows | max | mean | >600 | pendingTicks | restrTicks | ballInPlayShare | goalKicks | walk | snap |
|---|---|---|---|---|---|---|---|---|---|---|
| 42 (1800 s) | 9 | **124** (was 1051) | 78,1 | 0 | 703 | 338 | 0,9807 (was 0,9522) | 1 | 0 | 0 |
| 1 (1800 s) | 10 | **133** (was 155) | 66,8 | 0 | 668 | 611 | 0,9763 (was 0,9643) | 1 | 0 | 0 |
| 2 (1800 s) | 10 | **486** (was 108) | 143,5 | 0 | 1435 | 314 | 0,9676 (was 0,9814) | 1 | 0 | 0 |
| 7 (1800 s) | 12 | **194** (was 200) | 97,3 | 0 | 1168 | 435 | 0,9703 (was 0,9557) | 3 | 0 | 0 |
| 3 (5400 s) | 38 | **589** | 123,4 | 0 | 4689 | 1515 | 0,9617 | 6 | 0 | 0 |

- Stall seed 42 (1051 tick) đã biến mất: max còn 124. Stall seed 3
  (gap 50.760 tick đã biết) đã biến mất: max 589/162.000 tick.
- Seed 2 max 486 là corner thường: taker Saka pace 16 cách bóng
  65,52 m lúc bắt đầu (corner taker chọn theo crossing, không nearest)
  — đi bộ dài hợp lý ở tốc độ jog, vẫn ≤ G-ORB-1 = 600 nhưng biên
  mỏng (xem §8: một corner ~80 m có thể chạm/vượt 600 dù là đi bộ
  thường — hệ số 2× trên số post-fix là 972 > 600).
- Seed 3 throw-in dài nhất 325 tick (Eze, 33,15 m) trên quỹ đạo thật (có half-time rest — probe gốc thiếu rest nên đo 341 cho Tzolis, số cũ sai quỹ đạo):
  đi bộ chậm + xoay đầu, không có dao động orbit; vẫn ≤ 600.
- Cửa sổ dài nhất seed 3 trên quỹ đạo thật là corner 589 tick (Saka, 69,24 m) — đi bộ thường đơn điệu, heading lệch ≤1,6°, vẫn ≤ 600 nhưng biên chỉ còn 11 tick (xem §8).
- R3: max thường post-fix 486 ≤ 600 (G-ORB-1) và ≤ 1800 (N) →
  số chốt §0 giữ nguyên, không suy lại.

## 6. A/B 3 seed vs cf8a346 (probe-orbit-ab.ts → probe-orbit-ab.json, log probe-orbit-ab.log)

- Cây baseline: `trees/cf8a346-engine/`; cây fix: `engine/` (live).
  Seeds 42/1/2, 5400 s, stepping từng tick (mirror `Sim.run()` đúng,
  gồm half-time rest tick 81000). Reproduction vs `Sim.run()` thuần:
  **digit-for-digit true cả 6 lượt**.
- Định nghĩa metric: pass% = pass/(pass+pass_failed); save =
  saves/(saves+goals); NOT_REACHED = pass_failed có detail
  "receiver didn't reach landing"; lead = mean lead của successful
  receives (theo `measure-lead-seeds.ts`); throw-in / offsides =
  đếm event.

| Metric (5400 s) | seed 42 base → fix | seed 1 base → fix | seed 2 base → fix | Mean base → fix |
|---|---|---|---|---|
| pass% | 0,621 → 0,606 (−0,015) | 0,602 → 0,605 (+0,003) | 0,609 → 0,642 (+0,033) | 0,611 → 0,618 (+0,007) |
| offsides | 7 → 12 (+5) | 14 → 12 (−2) | 9 → 11 (+2) | 10,0 → 11,7 (+1,7) |
| throw-in | 19 → 13 (−6) | 24 → 8 (−16) | 18 → 16 (−2) | 20,3 → 12,3 (−8,0) |
| save | 0,500 → 0,750 | 0,500 → 0,000 | 0,000 → 0,429 | 0,333 → 0,393 (+0,060) |
| mean lead (m) | 2,86 → 2,59 | 3,09 → 2,79 | 2,52 → 2,68 | 2,82 → 2,69 (−0,13) |
| NOT_REACHED | 218 → 203 | 206 → 206 | 218 → 195 | 214,0 → 201,3 (−12,7) |
| goal kicks | 7 → 3 | 8 → 7 | 2 → 8 | 5,7 → 6,0 (+0,3) |
| shots | 11 → 7 | 11 → 9 | 4 → 16 | 8,7 → 10,7 (+2,0) |
| goals | 2 → 1 | 1 → 2 | 2 → 4 | 1,7 → 2,3 (+0,7) |
| max window | 1051 → 373 | 288 → 413 | 332 → 486 | — |
| dead ticks (pending+restr) | 5491 → 4945 | 6698 → 4265 | 4167 → 5755 | 5452 → 4988 (−464) |
| ball-in-play share | 0,9661 → 0,9695 | 0,9587 → 0,9737 | 0,9743 → 0,9645 | 0,9664 → 0,9692 (+0,0028) |
| watchdog walk / snap | — → 0 / 0 | — → 0 / 0 | — → 0 / 0 | 0 / 0 |

- Lưu ý về băng tuyệt đối P1: các băng cổng cứng P1 (pass% ≥ 75,6%;
  offsides ≤ 4,5; throw-in [4,12]; save [63,8%, 73,8%]; mean lead
  ≤ 6,15 m; NOT_REACHED ≤ 12) đã bị vi phạm NGAY TRÊN CÂY BASELINE
  cf8a346 ở các độ lớn này (pass% ~0,61; offsides 7–14; throw-in
  18–24; NR ~206–218; chỉ lead đạt). G-ORB-5 vì vậy được đánh giá
  theo nghĩa so sánh (không hồi quy so với cf8a346), không phải theo
  băng tuyệt đối — xem §7.

## 7. Bảng cổng G-ORB-1..G-ORB-7

| Cổng | Yêu cầu | Kết quả | Verdict |
|---|---|---|---|
| G-ORB-1 | Max window mỗi seed (42/1/2/7, 1800 s) ≤ 600 | 124 / 133 / 486 / 194 | ✅ PASS |
| G-ORB-2 | `gk.test.ts:95` PASS | Test tại :95 ("off-target shots exist…") không nằm trong 4 fail; T-L8-03c cũng PASS | ✅ PASS |
| G-ORB-3 | 0 watchdog can thiệp (walk + snap) trên mọi lần chạy | 0 / 0 trong A/B (6 lượt), probe cửa sổ (5 lượt), suite | ✅ PASS |
| G-ORB-4 | Suite xanh trừ 1 fail đã biết (restarts:46) | 191/195 — thêm **3 fail mới**: d3-gk ×2, sim.test.ts:117 | ❌ **FAIL — STOP** |
| G-ORB-5 | Không hồi quy cổng cứng P1 vs cf8a346 (pass%, offsides, throw-in, save, lead, NOT_REACHED) | So sánh §6: pass% +0,007; throw-in −8,0; lead −0,13; NR −12,7; save +0,060 (nhiễu, mẫu nhỏ); offsides +1,7 mean (7→12, 14→12, 9→11) — trong nhiễu liên-seed của baseline (spread 7–14), là metric duy nhất xấu đi ròng | ⚠️ PASS (so sánh) với caveat offsides — xem chẩn đoán dưới |
| G-ORB-6 | Seed 3, 5400 s, không cửa sổ nào > 600 | Max 589 / 162.000 tick; stall 50.760 tick đã biết biến mất | ✅ PASS |
| G-ORB-7 (thông tin) | Ball-in-play share / tổng thời gian chết — báo delta; chết tăng > 5% trận thì flag | Thời gian chết GIẢM: A/B 5400 s dead mean 5452 → 4988 tick (−8,5%); ball-in-play 0,9664 → 0,9692 (+0,0028). 1800 s: bip mean 0,9634 → 0,9737 (+0,0103). Không flag | ✅ PASS (không tăng) |

### Chẩn đoán STOP (G-ORB-4)

- **Fix orbit làm đúng việc nó phải làm:** stall 1051 tick (seed 42)
  và stall 50.760 tick (seed 3) đều biến mất; 6/6 test mới pass và
  phân biệt được với baseline; watchdog 0 can thiệp ở mọi lần chạy;
  thời gian chết giảm (việc dọn stall lấn át chi phí jog chậm hơn).
- **Nhưng fix làm dịch chuyển quỹ đạo toàn trận** (taker jog thay vì
  sprint đổi timing mọi restart → mọi trận sau đó đi chệch): 3 test
  suite vốn đỗ sát biên trên baseline đã lật:
  - d3-gk ×2: biên đúng **1 event** (baseline 3 attempt / 1 success
    trên 3 trận; fix 1 attempt / 0 success). Cơ chế recycle không
    chết (seed 1 cây fix vẫn có 1 attempt own-third) — đây là nhiễu
    quỹ đạo trên sự kiện hiếm, KHÔNG phải break cấu trúc. Nhưng thiết
    kế đã chốt trước: "hồi quy d3-gk là fail cổng, không được xếp vào
    'đã biết'" — nên theo chữ, cổng trượt.
  - sim.test.ts:117: test giả định mọi shot có `nearestDef`, sai với
    shot penalty (đường emit penalty không đặt tag — hành vi có sẵn).
    Quỹ đạo mới đưa một penalty thành shot duy nhất trong cửa sổ.
- **Kết luận STOP theo §5.2/§5.4 bước 7:** không commit, không đi
  tiếp (không QC implementation, không A/B P1). Hướng xử lý thuộc về
  parent/ba — các phương án có thể (KHÔNG tự chọn):
  - (a) Sửa test d3-gk + sim.test.ts cho bớt trajectory-fragile
    (d3-gk: nới biên / đo trên nhiều seed hơn vì toGK ~1/trận;
    sim.test.ts:117: miễn `nearestDef` cho shot penalty hoặc lọc
    penalty ra khỏi vòng assert) rồi chạy lại suite — vì cơ chế
    recycle và tag shot đều không bị break cấu trúc.
  - (b) Chấp nhận hồi quy như nhiễu quỹ đạo và ghi nhận, nếu ba
    quyết các test này là fragile class đã biết (lưu ý: d3-gk đã
    từng fail/pass theo quỹ đạo ở các vòng L4/L5).
  - (c) Xem lại ORBIT-1 nếu ba muốn giữ nguyên quỹ đạo baseline
    bằng mọi giá (đắt: phải đổi cơ chế khác — fallback §6 (a)/(b)).
  - Lưu ý: restarts:46 (goal-kick floor) vẫn là quyết (a) riêng,
    không thuộc vòng này; số goal-kick 7 → 5 (suite 4×1800 s) chỉ
    ghi nhận.

### Waiver — quyết (b) 12/11: 3 fail known-fragile được chấp nhận (không phải miễn vĩnh viễn)

- **Quyết định:** ba chốt hướng (b) 2026-11-12 20:38 — "Chấp nhận là nhiễu, ghi waiver rồi commit". Suite 191/195 được commit trong trạng thái đỏ vì đúng 3 fail dưới đây, **đã biết và được chấp nhận — không phải lỗi lặng lẽ**.
- **Fail 1+2 — `d3-gk.test.ts:51` (no toGK attempt from the final third, seed 42) và `d3-gk.test.ts:59` (short own-third GK recycle survives, seeds 42/1/2):** sự kiện hiếm ở biên đúng 1 event. Baseline 3 seed × 5400 s chỉ có **3 attempt / 1 success**; cây fix có **1 attempt / 0 success**. Ban cấu trúc còn nguyên (`fromFinal=0` cả hai cây); cơ chế recycle không chết (cây fix vẫn có 1 attempt own-third, seed 1). Poisson λ≈1/trận → P(tổng ≤1/3 trận) ≈ 20% — nhất quán với nhiễu, **KHÔNG chứng minh được** là nhiễu (n=3 không đủ power phân biệt yếu đi hệ thống nhỏ). Đây là nhiễu quỹ đạo trên sự kiện hiếm, không phải break cấu trúc. QC khuyến nghị sửa test cho bớt fragile (nới biên / nhiều seed / rate-based, giữ 2 assert cấu trúc) — việc đó thuộc hướng (a), hoãn sang vòng sau, không làm trong waiver này.
- **Fail 3 — `sim.test.ts:86` (assert `nearestDef` tại `:117`, "contract events carry tags; second balls follow parried saves"):** test artifact đã chứng minh bằng code. Shot duy nhất trong cửa sổ 600 s seed 42 là **penalty** (Bruno, tick 12612); đường emit penalty (`sim.ts:4420/:4425`) vốn không đặt `nearestDef` — hành vi có sẵn, không do code orbit thêm/bớt. Test giả định mọi shot đều có `nearestDef` — giả định sai với shot penalty. Sửa test (QC khuyến nghị: thêm `nearestDef` vào emit penalty, hoặc lọc penalty ra khỏi vòng assert có comment) **được hoãn sang vòng sau, không phải miễn vĩnh viễn**.
- **Không thuộc waiver này:** `restarts.test.ts:46` (goal-kick 7 → 5) đã được chấp nhận TẠM THỜI từ trước theo quyết (b) 11/11, chờ hiệu chuẩn sàn goal-kick (quyết (a) riêng của vòng bước 7 — ba chốt sàn >4 ngày 13/11, xem cập nhật dưới) — không phải fail waived ở đây.
  **Cập nhật 2026-11-12 21:12: ba đã chốt hướng (a) — sàn mới >5/4×1800 s** (đo được 7, còn 2 kick headroom); assert đã đổi, fail này không còn tồn tại sau hiệu chuẩn, không còn thuộc diện chấp nhận tạm thời.
  **Cập nhật 2026-11-13 08:44: sàn >5 FAIL trên cây post-orbit** (đo thực tế 5, assert nghiêm ngặt `> 5`); ba chốt sàn **>4** (đo được 5, còn 1 kick headroom); assert đã đổi `> 12` → `> 4`.
- **Phạm vi waiver:** chỉ 3 test trên, chỉ trong vòng orbit này. Mọi fail MỚI xuất hiện sau commit này đều KHÔNG được waiver bao phủ. Waiver này không tuyên bố `green_bug_free` hay `Done` — vòng orbit vẫn ☐ Not done cho tới khi A/B P1 chạy được (A/B vẫn chờ quyết sàn goal-kick).

## 8. Việc còn mở

- ☑ Quyết hướng xử lý STOP G-ORB-4: (b) chấp nhận là nhiễu + waiver (ba chốt 12/11 20:38) — xem §7 Waiver; code đã commit.
- ☐ G-ORB-5 caveat: offsides mean +1,7 (10,0 → 11,7) là metric duy
  nhất xấu đi ròng; trong nhiễu liên-seed baseline (7–14) nhưng cần
  QC/parent xác nhận cách đọc "không hồi quy" (so sánh vs băng tuyệt
  đối P1 — băng tuyệt đối đã vỡ trên baseline).
- ☐ Biên G-ORB-1 mỏng với corner xa: max thường post-fix 486 tick
  (corner 65,5 m, jog) so với cổng 600; 2×486 = 972 > 600 — hệ số 2×
  không còn bao được trường hợp corner xa trên cây post-fix. Một
  corner ~80 m ở tốc độ jog có thể chạm/vượt 600 dù là đi bộ thường.
  Cân nhắc cho vòng sau: cổng theo loại restart (corner riêng) hoặc
  hiệu chuẩn lại W trên cây post-fix.
- ☐ Seed 3 throw-in dài nhất 325 tick (Eze, 33,15 m) trên quỹ đạo thật — đi bộ chậm hợp
  lý, không phải orbit; cửa sổ dài nhất còn lại là corner 589 tick (Saka 69,24 m), biên G-ORB-6 chỉ còn 11 tick.
- ☑ Không push/deploy/merge trong vòng này (đã tuân thủ); commit vòng orbit theo quyết (b) của ba 12/11.
- File đã sửa (chưa commit): `engine/src/sim.ts` (M),
  `engine/test/orbit.test.ts` (mới), backup `engine/src/sim.ts.orbit-bak`,
  cây baseline `cycles/cycle-p1-perception-2026-11-09/trees/cf8a346-engine/`.
  Không đụng file dirty của thread khác.
