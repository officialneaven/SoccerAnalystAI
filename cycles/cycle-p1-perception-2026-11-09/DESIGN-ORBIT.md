# DESIGN-ORBIT — fix stall restart (turn-cap orbit)

- Cycle: `cycle-p1-perception-2026-11-09`. Branch: `feat/p1-perception`.
- Base: HEAD `cf8a346` (0ec19fd bước 7 + QC fixes + vòng chẩn đoán sút giảm đã commit).
- Ngày: 2026-11-12. Tác giả: coordinator vòng orbit. QC thiết kế: chưa có (đang chờ).
- Trạng thái: **thiết kế, giai đoạn 1**. Chưa sửa code, chưa chạy sim, chưa commit.
- Deploy trận P1 bước 7 đã xong (live `d57d3f8d`, MU 3–1 Arsenal seed 8, chạy hết 90 phút
  không stall) nên cây engine không còn bị giữ — giai đoạn 2 bắt đầu ngay sau khi QC
  thiết kế xong, không cần chờ thêm.
- Tiền lệ: `ORBIT-BRIEF.md` (4 hướng ứng viên + cổng đề xuất), `DIAG-STEP5-STALL.md`
  (chẩn đoán đầy đủ), `DIAG-SHOT-DROP.md` §3.7 (stall seed 3 trên cây FIX).

## 0. Quyết định thiết kế (đọc phần này là đủ)

- **ORBIT-1 (chính): taker JOG thay vì SPRINT tới bóng chết.** Đổi 1 dòng trong
  `assignEffort` Slice 2 (`sim.ts:1481-1484`): effort `"sprint"` → `"jog"`.
  Lý do là cơ chế, không phải cảm tính: ở tốc độ sprint, turn-rate không đuổi kịp
  tốc độ góc của hướng tới bóng (bất đẳng thức §2); ở tốc độ jog, bất đẳng thức
  đảo chiều trên toàn dải tiếp cận (chứng minh §2, pace tối đa fixture là 17).
- **ORBIT-2 (lưới an toàn): watchdog restart.** `restartPending` kéo dài liên tục
  quá N tick → taker chuyển sang **đi bộ** (latch tới khi pickup), không snap
  heading. Đếm số lần can thiệp; cổng yêu cầu **0 lần can thiệp** trong mọi lần
  chạy A/B — watchdog là bảo hiểm, không phải fix, và không được che một lỗi
  của ORBIT-1.
- **ORBIT-3 (dọn dẹp cùng khu vực restart): `retreatTarget` suy biến d = 0.**
  Đối phương đứng đúng điểm bóng thì target rút lui trùng điểm bóng — sửa bằng
  hướng dự phòng (tránh taker). Có test riêng, revert độc lập được.
- **Bác làm chính:** (2) pivot snap theo tốc độ góc yêu cầu (discontinuity nhìn
  thấy được, blast radius toàn cục); (3) siết vAllow gần target tĩnh (trùng hiệu
  quả với (1) nhưng qua lever thứ hai trong code chung, khó lý giải hơn).
- **Không đụng:** TURN_K / ABRAKE / TURN_MAX / D_PIVOT (không tuning);
  runKind stale (chỉ là màu chẩn đoán — target của taker lấy từ restartPending,
  không từ run); P2 / L6 / EP56; A/B của P1 (chạy sau vòng này); hiệu chuẩn
  sàn goal-kick (quyết (a), vòng riêng).

## 1. Cơ chế orbit — tóm tắt có trích dẫn code

### 1.1 Vòng lặp di chuyển (đã đọc code trên cây cf8a346)

| Thành phần | Code | Giá trị / hành vi |
|---|---|---|
| Hằng số | `sim.ts:183-188` | ABRAKE = 4.0, TURN_MAX = 300 (°/s), TURN_K = 2.0, D_PIVOT = 3.0 m |
| Turn-rate | `sim.ts:194` | `TURN_RATE(v) = 300 / (1 + v/2)` °/s |
| Taker sprint | `sim.ts:1481-1484` | Slice 2: `if (restartPending && p === taker) p.effort = "sprint"` |
| vAllow | `sim.ts:1267-1271` | `vAllow = sqrt(2·ABRAKE·d)`; `vWantEff = min(vWant, vAllow)` |
| Pivot snap | `sim.ts:1319` | snap heading iff `vCurr < 0.5` hoặc `distToTarget ≤ D_PIVOT` |
| Di chuyển | `sim.ts:1340-1350` | đi dọc headingCurr (không phải hướng tới target); `stepLen = min(vCurr·dt, dist)` — không overshoot |
| Pickup | `sim.ts:2787-2792` | `dist(taker, ball) < 1.5` → `pickupRestart` |
| Chọn taker | `restart-takers.ts` `nearestCandidateIndex` — throw-in / indirect FK / dropped-ball chọn ứng viên gần điểm bóng nhất; **corner chọn theo crossing cao nhất** (`takeCorner`, `sim.ts:4540-4546` — sort crossing giảm dần, `candidates[0]`); goal-kick taker là GK (`takeGoalKick`, `sim.ts:4768`) |
| Bắt đầu restart | `sim.ts:4933` | pickup ngay nếu < 1.5 m, không thì `restartPending = {...}` |
| retreatTarget | `sim.ts:4887-4896` | `d = dist(p, spot) \|\| 1`; d = 0 chính xác → target = đúng điểm bóng |

Tốc độ theo effort (pace p, energyFactor = 1 — trường hợp xấu nhất; mệt chỉ làm
chậm thêm, xem §2.4): `base = (0.073 + (p/20)·0.102)` m/tick; jog `= base·30`;
sprint `= base·1.8·30`; walk `= base·0.45·30`. Pace 14: jog 4.33, sprint 7.80,
walk 1.95 m/s (khớp QC bước 7: `jogSpeedMS(14) = 4.332`, sprint 7.80).

### 1.2 Bằng chứng stall (đã đo, không đo lại)

| Cây | seed 1 | seed 2 | seed 7 | seed 42 |
|---|---|---|---|---|
| v10 baseline (94697f0), cửa sổ dài nhất / 54.000 tick | **37.298** | **12.421** | 297 | **31.141** |
| bước 5, cửa sổ dài nhất | **49.411** | — | **33.661** | — |
| FIX bước 7, seed 3 (5400 s) | max event gap **50.760 tick** từ tick 3780, tự phá ~tick 54540 | | | |

- Ca Yoro (bước 5, seed 1): indirect FK tick 4590 sau việt vị Havertz, bóng
  (13.9, 30.3), taker Yoro cách 6.5 m, heading lệch ~120° lúc đầu, sprint
  5.2–7.7 m/s, khoảng cách tới bóng dao động 4.2–7.9 m, không bao giờ < 4.2 m;
  heading tăng ~2.5°/tick (≈ 75°/s, đúng TURN_RATE ở v ≈ 6.5 m/s là 71°/s).
- QC bước 6 đã chứng minh stall KHÔNG được fix bởi P1: trên cây step-6
  restartPending chỉ 729/761/628 tick (seed 1/2/42) vs 49.498 ở control step-5,
  nhưng diff step-6 có 0 thay đổi TURN/turn-cap/restartPending/pickup — cấu hình
  kẹt chỉ không phát sinh vì flow đổi.
- `gk.test.ts:95` fail vì stall là tín hiệu đúng, không hiệu chuẩn né.

## 2. Điều kiện không-orbit (suy ra, không phải cảm tính)

### 2.1 Suy luận

Gọi θ là độ lệch heading so với hướng tới bóng. Taker di chuyển dọc heading:
thành phần hướng tâm `v·cosθ`, thành phần tiếp tuyến `v·sinθ`. Hướng tới bóng
tự xoay với tốc độ góc `v·sinθ/r`; heading xoay tối đa `TURN_RATE(v)`. Vậy:

```
dθ/dt = v·sinθ/r − TURN_RATE(v)
```

- Cân bằng khi `sinθ* = TURN_RATE(v)·r/v`. Nếu `TURN_RATE(v)·r/v > 1`: không có
  cân bằng nào, dθ/dt < 0 luôn — độ lệch co dần về 0, taker xoắn vào bóng.
- Nếu `< 1`: có 2 nghiệm; nghiệm ổn định là `θ_stable = π − asin(...)` > 90°,
  tại đó vận tốc hướng tâm `v·cosθ < 0` (đi RA khỏi bóng) — tạo chu trình
  giới hạn ổn định: lệch lớn → đi ra → r tăng → cân bằng biến mất → lệch co →
  tiến vào → r giảm → lệch lớn lại. Đúng dao động 4.2–7.9 m đã đo.
- **Điều kiện không-orbit:** `f(r) = TURN_RATE(v(r))·r/v(r) > 1` với mọi
  `r ∈ [D_PIVOT, ∞)`, trong đó `v(r) = min(vWant, sqrt(2·ABRAKE·r))`.
  TURN_RATE tính bằng rad/s: `TURN_RATE_rad(v) = (300·π/180)/(1+v/2)`.

### 2.2 Bảng f(r) — tính bằng tay, đơn vị rad/s

| Chế độ (pace 14) | r = 3 m | r = 5 m | r = 6 m |
|---|---|---|---|
| Sprint, vWant 7.80 | v = 4.90 (vAllow), TURN 1.518, **f = 0.929 ✗** | v = 6.32, TURN 1.258, **f = 0.994 ✗** | v = 6.93, TURN 1.173, f = 1.016 ✓ |
| Jog, vWant 4.33 | v = 4.33, TURN 1.654, **f = 1.146 ✓** | v = 4.33, TURN 1.654, **f = 1.909 ✓** | v = 4.33, TURN 1.654, **f = 2.291 ✓** |
| Walk, vWant 1.95 | v = 1.95, TURN 2.652, **f = 4.081 ✓✓** | — | — |

- Sprint: dải orbit `r ∈ [3, ~5.2]` (f = 1 tại r = 5,24) — khớp dao động đã đo
  (4.2–7.9 m, vượt biên trên do relaxation overshoot: θ còn > 90° một lúc sau
  khi f vượt 1 nên r tiếp tục tăng). Đây là nguyên nhân gốc: vAllow cho phép
  4.9–6.9 m/s ở r = 3–6 m, và ở tốc độ đó turn-rate thua tốc độ góc của hướng
  tới bóng.
- Jog (pace 14): `f > 1` trên toàn dải — không thể hình thành orbit.

### 2.3 Pace nhanh nhất fixture

Fixture MU–Arsenal (`engine/fixtures-mu-vs-arsenal.json`, 22 cầu thủ): pace tối
đa **17** (2 cầu thủ), tiếp theo 16 (3 cầu thủ), 15... Tính cho jog pace 17:
`vWant = 4.79 m/s`; tại r = 3 m, `TURN_RATE = 1.542 rad/s`,
`f = 1.542·3/4.79 = 0.966 < 1` — còn một khe hẹp `r ∈ [3, 3.11]`
(f = 1 tại r = v/TURN_RATE = 3.11 m). Khe này **tự thoát** — lập luận chặt
dựa trên cân bằng, không dựa trên thời gian đi qua khe: tại cân bằng ổn định
(θ_stable = 105,08°), vận tốc hướng tâm `v·cos(105,08°) = −1,25 m/s` tự đẩy
r ra khỏi khe trong ~0,09 s (0,11 m / 1,25 m/s); và θ = 90° không phải điểm
bám được (tại đó dθ/dt = v/r − TURN_RATE > 0 tới 3,15°/s nên θ trôi qua 90°
rồi vận tốc hướng tâm đổi dấu âm). Pha tiến vào với độ lệch nhỏ đi qua khe
11 cm trong ~0,02 s (0,11 m / 4,8 m/s). Khe rộng 11 cm không duy trì được
stall hàng nghìn tick — nhưng thiết kế không dựa vào lập luận này một mình:
cổng đo thực nghiệm (§5) mới là bằng chứng, và watchdog (§4.2) bao đúng
khe này.

### 2.4 Ghi chú về energyFactor

`energyFactor ∈ [0.55, 1.00]` nhân vào baseSpeed — cầu thủ mệt chạy chậm hơn,
mà chậm hơn thì TURN_RATE cao hơn và v/r thấp hơn, tức f lớn hơn. Tính toán
trên dùng energyFactor = 1 (cầu thủ khỏe) là trường hợp xấu nhất; mệt chỉ làm
điều kiện không-orbit dễ đạt hơn. Không cần xét riêng.

### 2.5 Pitch clamp — giúp thoát, không duy trì stall

§2 không mô hình clamp biên sân; phân tích ở đây cho thấy clamp chỉ giúp
thoát: `vCurr` được recompute từ **true displacement sau clamp**
(`sim.ts:1352-1359`, comment C-04) → bị clamp làm vCurr giảm → TURN_RATE
tăng → f tăng; nếu clamp mạnh tới `vCurr < 0,5` thì free pivot snap heading
về hướng bóng (`sim.ts:1319`). Heading vẫn xoay về hướng bóng trong lúc bị
clamp (xoay dùng vCurr trước clamp của tick đó, chậm 1 tick). Không có cơ
chế nào để clamp duy trì stall — biên sân không phải rủi ro cho vòng này
(xem lại §6).

## 3. Ma trận quyết định (4 hướng của ORBIT-BRIEF)

| Hướng | Verdict | Lý do có bằng chứng |
|---|---|---|
| (1) Taker đi bộ/jog thay vì sprint | **CHỌN — jog làm chính** | Xóa bất đẳng thức §2 tại nguồn (chính effort sprint gây ra); đổi 1 dòng tại đúng branch gây lỗi (`sim.ts:1481-1484`); thực tế (cầu thủ jog tới điểm đá; throw-in/FK taker là người gần nhất, ca Yoro chỉ 6.5 m → thêm 0,67 s so với sprint (jog 1,50 s vs sprint 0,83 s); corner taker chọn theo crossing nên có thể xa — 40 m thêm ~4,1 s (pace 14; dải pace 17→10 là 3,7–4,8 s), ~100 m thêm 9,3–12,0 s (pace 17→10) mỗi quả; chi phí tempo theo loại restart sẽ đo ở bước 0, §5.1); chứng minh §2.2–2.3 (f > 1 với pace ≤ 16 toàn dải; khe pace 17 tự thoát + watchdog bao). Chi phí đo được (phân phối cửa sổ restart theo loại + ball-in-play share, §5.4) |
| (1b) Walk thay vì jog | Bác làm chính | Chứng minh mạnh hơn (f = 4.08) nhưng chậm gấp đôi jog (6.5 m: 3.3 s vs 1.5 s), chi phí tempo lớn nhất mà không thêm an toàn thực tế nào so với jog + watchdog |
| (2) D_PIVOT theo tốc độ góc yêu cầu | Bác làm chính; giữ làm fallback | Nhắm đúng bất đẳng thức nhưng snap heading ở r tới ~8 m là discontinuity nhìn thấy được (xoay thân tức thì 120°); kích hoạt cả trong lối chơi thường (mọi pha tiếp cận nhanh với độ lệch heading lớn — receiver, defender), blast radius toàn cục; ngưỡng 0.9×TURN_RATE là hệ số tune |
| (3) vAllow mạnh hơn gần target tĩnh | Bác làm chính | vAllow dùng chung mọi target; làm nó phụ thuộc loại target là nhân đôi hiệu quả của (1) qua lever thứ hai trong code di chuyển chung, tương tác với ramp + sprint deadband khó lý giải hơn; cần thêm plumbing "target tĩnh" |
| (4) Watchdog | **CHỌN — làm lưới an toàn** | Bao trường hợp xấu nhất cho MỌI biến thể orbit (khe pace 17, hồi quy tương lai); hành động = chuyển sang đi bộ (latch tới pickup) — phá bất đẳng thức êm (f = 4.08 tại r = 3), không discontinuity, thực tế; rẻ (1 counter + 1 branch); cổng 0 lần can thiệp nên không che được lỗi của ORBIT-1 |

## 4. Đặc tả implement

### 4.1 ORBIT-1 — taker jog

- `sim.ts:1481-1484`: `p.effort = "sprint"` → `p.effort = "jog"` trong branch
  `if (this.restartPending && p === this.restartPending.taker)`.
- Comment mới tại chỗ đổi, ghi: nguyên nhân (bất đẳng thức turn-rate §2),
  tham chiếu DESIGN-ORBIT §2, và "không sprint lại ở đây — xem watchdog §4.2".
- Không đổi gì khác trong `assignEffort`. Áp cho mọi loại restart (goal-kick
  taker là GK cũng jog — GK pace thấp nên jog ~3.7 m/s, thực tế).

### 4.2 ORBIT-2 — watchdog restart

- State: thêm vào `restartPending` (`sim.ts:4853-4861`) hai field:
  `sinceTick: number` (đặt = tick hiện tại trong `startRestart`, `sim.ts:4933`)
  và `watchdogWalk: boolean` (khởi false). Thêm hai field đếm trên Sim:
  `watchdogWalkInterventions: number` và `watchdogSnapInterventions: number`
  (khởi 0, tăng mỗi lần kích hoạt loại tương ứng, đọc được từ probe/test).
  Hai counter tách riêng để G-ORB-3 và fallback (b) (§6) không mâu thuẫn
  nhau: walk-latch và snap là hai loại can thiệp khác nhau, đếm riêng.
- Kích hoạt (mỗi tick, trong `step()`, gần khối pickup `sim.ts:2786-2792`):
  nếu `restartPending` và `tick - sinceTick > RESTART_WATCHDOG_TICKS` và chưa
  latch → `watchdogWalk = true`, `watchdogWalkInterventions++`.
  Mỗi lần latch tăng đúng 1 lần, đúng 1 counter, tại trigger trong `step()`;
  branch `assignEffort` chỉ đọc flag, không tăng counter.
- Hành động: trong `assignEffort`, TRƯỚC branch ORBIT-1 — chèn ngay trước
  Slice 2 (`sim.ts:1481`), sau loose-ball branch (`sim.ts:1477-1480`):
  `if (restartPending && p === taker && restartPending.watchdogWalk)
  { p.effort = "walk"; continue; }`. Injured taker vẫn jog (không walk)
  khi latch — branch injured (`sim.ts:1463`) đứng trước và `continue`
  trước khi tới branch này; chấp nhận được vì injured đã chậm (f cao).
- Tương tác đã biết (không phá fix, ghi nhận để khỏi bất ngờ): loose-ball
  branch (`sim.ts:1477-1480`) đứng trước Slice 2 và có thể cho taker sprint
  tối đa 60 tick đầu pending qua đường duy nhất injury → dropped-ball
  (guard `sim.ts:2812` chỉ chặn `restartPending || restartRestriction`,
  không chặn `looseBall`; `looseBall` chỉ clear bởi `winLooseBall`,
  `sim.ts:4995`). Xác suất gộp ~1/25 trận, transient, tự hết khi
  `winLooseBall` clear — không phá được fix vì sau đó f > 1. Hardening
  ngoài phạm vi (cân nhắc clear `looseBall` trong `startRestart`) — không
  làm trong vòng này.
- `RESTART_WATCHDOG_TICKS`: tạm 1800 tick (60 s), hằng số PROVISIONAL đặt tên
  rõ, hiệu chuẩn theo quy tắc §5.1 (đo phân phối cửa sổ thường trước, N =
  max(1800, 2× cửa sổ thường dài nhất đã đo)). Xóa latch khi pickup
  (`clearRestartStates` đã null restartPending nên latch tự mất theo).
- Không snap heading ở bất kỳ đâu trong vòng này (trừ fallback (b) §6,
  vốn đòi viết lại cổng + QC lại trước khi được dùng).

### 4.3 ORBIT-3 — retreatTarget d = 0

- `sim.ts:4887-4896`: khi `d < 0.5` m (thay vì chỉ `d = 0` chính xác qua
  `|| 1`), dùng hướng dự phòng: hướng **tránh taker** — vector từ vị trí
  taker tới điểm bóng, chuẩn hóa. Cả hai nguồn `restr` đều có taker
  (`restartPending.taker`, `sim.ts:4853-4861`; `restartRestriction.taker`,
  `sim.ts:4861-4865`) nên truyền taker vào `retreatTarget` từ call site
  (`sim.ts:2586`).
- Nếu taker cũng trong 0.5 m của điểm bóng (hướng tránh suy biến): fallback
  theo **tâm sân** — unit = chuẩn hóa của `(sign(55−x), sign(34−y))`;
  nếu cả hai thành phần đều 0 (spot đúng tâm sân (55, 34)) thì dùng `(1, 0)`.
  Hướng tâm sân không suy biến tại bất kỳ góc nào (vd spot phạt góc (0, 68)
  → unit ≈ (0,71; −0,71), target ≈ (7,2; 60,8), trong sân và cách bóng
  đúng r+1).
  Fallback cố định `(0, +1)` bị loại vì clamp về đúng điểm bóng tại góc y=68.
- Ngưỡng `0.5` m (thay vì chỉ `d = 0` chính xác): dưới 0.5 m hướng từ spot
  tới đối phương bị nhiễu dưới mét chi phối (đối phương đứng gần như trùng
  spot) nên hướng tránh taker có ý nghĩa hơn; trên 0.5 m giữ hướng thật.
- Target vẫn `spot + unit·(r+1)` như cũ; chỉ đổi hướng unit khi suy biến.
- Test riêng, revert độc lập được. Đây là dọn dẹp trạng thái bất hợp lý
  (đối phương đứng trên bóng chết), không phải một phần của cơ chế orbit.

### 4.4 Ngoài phạm vi (ghi rõ để khỏi lấn)

- Không đổi TURN_K / ABRAKE / TURN_MAX / D_PIVOT / pickup 1.5 m.
- Không sửa runKind stale, không sửa `currentRun` return sớm khi `!carrier`.
- Không chạm P1-USE/P1-REC, không chạy A/B của P1 trong vòng này (A/B P1 chạy
  sau vòng orbit, trên cây đã fix).
- Không hiệu chuẩn sàn goal-kick (quyết (a) riêng); nếu fix orbit làm số
  goal-kick đổi, chỉ ghi nhận (§5.4).

## 5. Cổng + quy trình giai đoạn 2

### 5.1 Bước 0 — đo phân phối cửa sổ thường TRƯỚC khi chốt số

Chạy probe cửa sổ dài nhất (mẫu `probe-step5-stall3.ts`) trên cây cf8a346,
seed 42/1/2/7, 1800 s; ghi TẤT CẢ độ dài cửa sổ, không chỉ dài nhất —
probe hiện chỉ in top-5 nên bước 0 phải viết probe mới (hoặc mở rộng probe
hiện có) để dump toàn bộ phân phối. Ghi phân phối **theo từng loại restart**
(đặc biệt corner — taker không nearest, chi phí tempo khác, xem §3 (1)).
- Quy tắc hiệu chuẩn: `N = max(1800, 2 × cửa sổ thường dài nhất đã đo)`;
  cổng G-ORB-1 `= max(600, 2 × cửa sổ thường dài nhất đã đo)`, trần 1500.
  Số tạm trong thiết kế này: N = 1800, G-ORB-1 = 900 tick (30 s).
- Nếu cửa sổ thường dài nhất đã đo > 750 tick: số cổng phải suy lại theo quy
  tắc (không tune cho pass). **Xử lý khi W > 750:** N = max(1800, 2W) tách
  khỏi trần G-ORB-1 = 1500 — một cửa sổ trong (1500, N) sẽ fail G-ORB-1 dù
  watchdog chưa kịp can thiệp; đó là fail cổng để chẩn đoán, không phải pass.
- Kiểm chứng lại N / G-ORB-1 trên cây post-fix trước khi chốt số (phân phối
  đo trên cây pre-fix sprint, cổng áp cho cây post-fix jog — hệ số 2× là
  blanket factor, không theo từng case; bước kiểm chứng này bắt buộc).
  Ghi phân phối vào IMPLEMENT-ORBIT.md.

### 5.2 Cổng cứng (fail một cổng → STOP + chẩn đoán, không deploy)

- **G-ORB-1:** cửa sổ restartPending dài nhất mỗi seed (42/1/2/7, 1800 s)
  ≤ số cổng đã chốt ở §5.1.
- **G-ORB-2:** `gk.test.ts:95` PASS (seed 7, 1800 s — tín hiệu stall).
  Baseline: cổng này **đã xanh tại cf8a346** (suite rerun chỉ fail
  restarts.test.ts:46) nên ở đây nó chỉ chống hồi quy; bằng chứng chính
  của fix là G-ORB-1 / G-ORB-6. Test này trajectory-fragile
  (DIAG-STEP5-STALL §2.1) — pass ở seed 7 không đảm bảo không stall ở
  seed khác.
- **G-ORB-3:** 0 lần watchdog can thiệp (cả walk-latch lẫn snap — hai
  counter riêng, §4.2) trên mọi lần chạy (A/B + probe).
- **G-ORB-4:** suite xanh, trừ 1 fail đã biết được chấp nhận tạm thời
  (goal-kick floor, `restarts.test.ts:46` — không liên quan orbit; d3-gk
  đang PASS tại cf8a346 theo `qc-step7fix-suite-rerun.log` (189 test,
  188 pass, 1 fail duy nhất là restarts.test.ts:46), nên hồi quy d3-gk
  là fail cổng, không được xếp vào "đã biết").
- **G-ORB-5:** không hồi quy các cổng cứng P1 trong A/B 3 seed **42/1/2**
  (chốt seed như A/B P1) so với cây cf8a346 (pass%, offsides, throw-in,
  save, lead, NOT_REACHED).
- **G-ORB-6:** seed 3, 5400 s, không cửa sổ nào > cổng (ca stall đã biết
  phải biến mất ở độ dài trận đầy đủ).
- **G-ORB-7 (mới, thông tin):** ball-in-play share / tổng thời gian chết —
  báo delta, không phải cổng cứng; nếu thời gian chết tăng > 5% trận thì
  flag cho parent quyết (không tự chấp nhận thay đổi tempo lớn).

### 5.3 Test mới (giai đoạn 2 viết)

- **T-ORB-1** (deterministic): một restart đơn — taker đặt cách bóng 6.5 m,
  heading lệch 120°, trên cây fix taker pickup trong ≤ 300 tick. Dùng taker
  **pace 17 (xấu nhất)** hoặc chạy 2 pace (14 + 17) — taker pace thấp pass
  tầm thường mà không bao khe pace 17. Bound 300 tick là dư dả: taker 6,5 m,
  lệch 120°, jog pace 14 cần ~1,5 s đi + ~1,3 s xoay ≈ dưới 100 tick.
- **T-ORB-2** (watchdog): ép restartPending kéo dài (đặt sinceTick lùi /
  taker không tới được) → assert effort chuyển walk, counter walk = 1,
  restart hoàn tất.
- **T-ORB-3** (retreatTarget): đối phương đúng điểm bóng → target cách điểm
  bóng đúng r+1 (không trùng điểm bóng). Chọn spot xa biên để clamp không
  làm sai assert r+1.
- **Probe:** cửa sổ dài nhất 4 seed (mẫu probe-step5-stall3.ts) + seed 3
  5400 s.

### 5.4 Quy trình giai đoạn 2

1. Bước 0 đo phân phối (§5.1) → chốt số N + G-ORB-1, ghi vào
   IMPLEMENT-ORBIT.md TRƯỚC khi chạy A/B.
2. Implement ORBIT-1 + ORBIT-2 + ORBIT-3 trên `feat/p1-perception`
   (HEAD cf8a346). Backup trước khi sửa (theo luật backup: cp trước, xác
   nhận, rồi mới edit).
3. Chạy suite + test mới + probe cửa sổ + A/B 3 seed (so với cf8a346) +
   seed 3 5400 s + đo ball-in-play share.
4. QC độc lập implementation (QC agent riêng) → parent → commit nếu PASS.
5. Sau commit: A/B của P1 được mở lại trên cây đã fix (vòng riêng, không
   thuộc vòng này).

## 6. Rủi ro còn lại + fallback

- Rủi ro lớn nhất: jog không đủ với một cấu hình taker chưa từng thấy
  (pace 17 + heading 180° + bóng ở biên sân). Bao bằng G-ORB-3
  (0 can thiệp) + G-ORB-6 (seed 3 dài) + watchdog. Phân tích clamp (§2.5)
  cho thấy biên sân giúp thoát (vCurr giảm → f tăng + free pivot), không
  phải rủi ro — rủi ro còn lại là cấu hình taker, không phải vị trí sân.
- Nếu G-ORB-1/2/6 trượt sau khi implement: STOP, chẩn đoán lại — fallback
  theo thứ tự: (a) walk thay jog (ORBIT-1b, chứng minh §2.2 f = 4.08);
  (b) pivot snap theo tốc độ góc (hướng (2), chỉ kích hoạt khi watchdog đã
  latch — tức snap chỉ xảy ra sau N tick, không trong lối chơi thường).
  **Ràng buộc cổng khi dùng fallback (b):** snap là loại can thiệp riêng
  (`watchdogSnapInterventions`, §4.2), và G-ORB-3 phải được viết lại thành
  "0 snap" (walk-latch đếm riêng) + QC lại cổng đó TRƯỚC khi chạy A/B —
  fallback (b) không bao giờ được dùng với cổng G-ORB-3 gốc (0 can thiệp
  mọi loại), vì mọi lần snap đều đi qua latch và sẽ fail cổng gốc theo
  định nghĩa.
  Không tune TURN_K/ABRAKE để qua cổng.
- Stall seed 3 tự phá ở ~tick 54540 trên cây FIX (DIAG-SHOT-DROP §3.7) —
  cơ chế phá chưa biết; vòng này không cần giải thích nó, chỉ cần nó không
  còn xảy ra trên cây fix (G-ORB-6 kiểm chứng).
