# DIAG-STEP5-STALL — fail mới ở bước 5: restart kẹt + T8 sweep

- Ngày: 2026-11-09. Vòng: P1 Perception, bước 5 (P1-HOLD) — **CHƯA commit, DỪNG ở bước 5 theo luật vòng** (fail mới → chẩn đoán, báo parent, không đi tiếp bước 6–7, không commit bước 5).
- **Cập nhật sau commit (QC-R-02): bước 5 ĐÃ commit (`6b6f354`); T8 đã hiệu chuẩn (cửa sổ 90→150 tick) trong cùng commit; trạng thái mới nhất xem `ORBIT-BRIEF.md`.**
- Trạng thái suite bước 5: **181 tests, 177 pass, 4 fail** = 2 d3-gk (đã biết) + **2 fail MỚI** dưới đây. Log: `cycles/cycle-p1-perception-2026-11-09/suite-step5.log`.
- Branch: `feat/p1-perception`, HEAD `c42e37e` (bước 4). Thay đổi bước 5 chưa commit: `engine/src/sim.ts` (§4(a) line shift + §4(b) GK depth, 42 dòng) + `engine/test/amend-d.test.ts` (2 assertion T8, 19 dòng).

## 1. Hai fail mới

| Test | Lỗi |
|---|---|
| `amend-d.test.ts:357` T8 sweep | `GK must shuffle to ty=30, y=31.12 (started 34.00)` — GK chưa tới ty=30 trong 90 tick |
| `gk.test.ts:95` off-target shots | `expected off-target shots in 1800s` — seed 7, 1800 s, **0 cú sút** (không chỉ 0 sút lệch) |

## 2. Fail 2: trận kẹt ở restartPending (nguyên nhân chính)

### 2.1 Số đo

Probe `probe-step5-seed7.ts` (1800 s, seeds 7/42/1/2, bước 5 vs bước 4):

| seed | bước 5: pass (ok+fail) | bước 5: shots | bước 5: ball def% | bước 4: pass | bước 4: shots |
|---|---|---|---|---|---|
| 7 | 96+33 = 129 | **0** | 77% | 237+67 = 304 | 12 |
| 42 | 267+67 = 334 | 3 | 47% | 255+66 = 321 | 7 |
| 1 | 19+8 = **27** | 1 | **94%** | 266+65 = 331 | 8 |
| 2 | 275+63 = 338 | 10 | 35% | 114+44 = 158 | 1 |

Probe `probe-step5-stall.ts` (seed 1, bước 5): bóng đứng yên ở (13.9, 30.3), carrier null, từ ~t=180 s tới hết 1800 s. Đếm tick theo trạng thái: `restartPending 49.498 / 54.000 tick`. Chú thích (QC-B-02): 49.498 là TỔNG tick restartPending (49.411 cửa sổ dài nhất + 66 + 21 hai cửa sổ ngắn hơn); bảng §3 ghi cửa sổ dài nhất 49.411 — hai số đều đúng, đo hai thứ khác nhau.

Probe `probe-step5-stall3.ts` (cửa sổ restartPending dài nhất, 1800 s):

| cây | seed 1 | seed 2 | seed 7 | seed 42 |
|---|---|---|---|---|
| **v10 baseline (94697f0)** | **37.298 tick** | **12.421 tick** | 297 tick | **31.141 tick** |
| bước 4 (c42e37e) | 122 tick | **26.461 tick** | — | 1.050 tick (tự hết) |
| **bước 5** | **49.411 tick** | — | **33.661 tick** | — |

**Kết luận 1: stall là bug tiềm ẩn của v10, KHÔNG phải regression của bước 5.** Baseline v10 kẹt restart ở 3/4 seed; bước 4 kẹt ở seed 2 (26.461 tick) và seed 42 kẹt 1.050 tick rồi tự hết (orbit decay — xem §2.3). Tần suất kẹt đổi theo quỹ đạo, không theo bước. Test `gk.test.ts:95` (1800 s, seed 7) là trajectory-fragile: seed 7 không kẹt ở v10/bước 4 nên pass tình cờ, kẹt ở bước 5 nên fail.

### 2.2 Ca kẹt cụ thể (seed 1, bước 5)

- Tick 4590: indirect free kick sau việt vị (Kai Havertz), bóng (13.9, 30.3), taker = **Leny Yoro** (home DC), Yoro lúc đó ở (20.2, 28.5), cách bóng 6,5 m. Restart không bao giờ hoàn tất (49.411 tick tới hết trận).
- Track Yoro từng 30 tick (`probe-step5-taker.ts`): Yoro chạy **sprint 5,2–7,7 m/s, quay vòng tròn** quanh bóng, khoảng cách tới bóng dao động 4,2–7,9 m, **không bao giờ xuống dưới ~4,2 m**. `runKind=m1` (stale — run phát trước restart, `currentRun` return null sớm khi `!carrier` nên không invalidate), `defState=null`, `intent=-`, `pending=true` suốt.
- Log debug tạm (đã revert) tại tick 4591–4620: target của Yoro **đúng là bóng** (tx=13.94, ty=30.32, runDec=false, intentRead=false), heading 44° → 115°, tăng ~2,5°/tick. Hướng tới bóng lúc đầu ≈ 164° — heading lệch ~120°.

### 2.3 Cơ chế: turn-cap orbit (limit cycle) — cùng họ với ca dribble bước 4

- Taker đi tới bóng chết ở **sprint** (code ép: `assignEffort` — "Slice 2: a restart taker walking to the dead ball sprints"), tới nơi với vCurr ≈ 5–7 m/s và heading lệch lớn so với hướng tới bóng.
- Turn-cap L8: `TURN_RATE(v) = 300/(1+v/2)` °/s → ở v≈6,5 m/s chỉ ~71°/s ≈ 2,4°/tick. Trong khi Yoro chạy vòng quanh bóng ở bán kính r≈5 m với v≈6,5 m/s thì hướng tới bóng tự xoay với tốc độ góc v/r ≈ 1,3 rad/s ≈ **74°/s — nhanh hơn tốc độ xoay tối đa của heading (71°/s)**. Heading không bao giờ bắt kịp hướng tới bóng → **quỹ đạo tròn ổn định (stable orbit)**.
- Không có cơ chế nào phá orbit: pivot chỉ snap heading khi `distToTarget ≤ D_PIVOT` (= 3 m, Yoro không bao giờ vào trong 3 m); free pivot chỉ khi `vCurr < 0,5` (vAllow = √(2·4·d) ở d≈4–6 m vẫn 5,7–6,9 m/s nên Yoro không bao giờ chậm lại); `movePlayer` chặn overshoot (stepLen ≤ dist) nên không có chuyện lao qua bóng rồi quay lại — cậu ta quay vòng quanh chứ không lao qua.
- Orbit có thể decay chậm rồi tự hết (bước 4, seed 42: kẹt 1.050 tick rồi pickup) hoặc không hết tới hết trận (v10 seed 1/2/42, bước 5 seed 1/7). Tính ổn định của orbit phụ thuộc quỹ đạo cụ thể — không đoán trước được seed nào kẹt.
- Code gây orbit toàn là L8/v10 có sẵn (turn-cap, sprint ép cho taker, D_PIVOT, vAllow, pickup `< 1,5 m` ở `step():2439`); **bước 5 không đụng chỗ nào trong số đó** (§4(a) chỉ đổi target của Holding Line/Guarding/Covering khi có carrier; §4(b) chỉ đổi tx của GK). Bước 5 chỉ đổi quỹ đạo trận đấu → ca kẹt rơi vào seed khác.

### 2.4 Finding phụ (cùng ca kẹt): `retreatTarget` suy biến d = 0

- Kai Havertz (away STC, người phạm việt vị) **đứng đúng điểm bóng (13.94, 30.32), dBall = 0, vCurr = 0, episodeKind = override** suốt thời gian kẹt. Cậu ta đã ở đúng điểm đó ngay tick 4590 (v = 4,27, ep = run — điểm đá phạt chính là vị trí của cậu ta lúc phạm lỗi).
- Trong pending, Havertz là đối phương trong zone 9,15 m → retreat target = `spot + unit·(r+1)`; nhưng `d = dist(...) || 1` với d = 0 chính xác → ux = uy = 0 → **target = đúng điểm bóng**. Cậu ta đứng trên bóng chết vĩnh viễn. Đây cũng là code có sẵn (không phải do P1), nhưng là finding riêng đáng ghi: đối phương đứng trên bóng chết là trạng thái bất hợp lý, dù pickup chỉ kiểm tra khoảng cách taker nên nó không phải nguyên nhân kẹt.

## 3. Fail 1: T8 sweep — chỉ là cửa sổ test, không phải bug hành vi

- GK bắt đầu (7.00, 34.00), target mới (1.50, 30.00) theo §4(b) — quãng đường 6,8 m thay vì 4 m như trước (§4(b) đổi tx từ anchor x ≈ 7 sang 1,5 + depth).
- Probe: tick 30 (5.85, 33.17) → tick 60 (4.44, 32.14) → tick 90 (3.03, 31.12) → **tick 120 (1.50, 30.00)** → giữ nguyên tới tick 180. GK đi đúng hướng, tới đích chính xác, chỉ cần > 90 tick.
- Đề xuất hiệu chuẩn (chưa làm — chờ parent chốt cùng với hướng xử lý stall): nới cửa sổ T8 sweep từ 90 tick lên **150 tick**, giữ nguyên 2 assertion (ty = 30, tx = 1,5 + depth). T8 danger và T8 shot vẫn PASS ở bước 5.

## 4. Lựa chọn cho parent (con không tự quyết)

- (a) **Chấp nhận stall như fail đã biết (latent v10)** như d3-gk: hiệu chuẩn 2 test mong manh theo quỹ đạo (T8 sweep 90 → 150 tick; `gk.test.ts:95` — đổi seed/duration hoặc nới thành "≥ 1 shot off-target HOẶC không có stall", cần parent chốt dạng cụ thể), ghi stall vào IMPLEMENT-P1.md như defect L8 đã biết, đi tiếp bước 6–7. Lưu ý: stall làm nhiễu A/B (trận 90 phút cũng có thể kẹt — baseline 90 phút seed 42 đã có cửa sổ kẹt từ tick 22860; số headline v10 hiện tại đã chứa hiệu ứng kẹt này, nên so sánh A/B vẫn cùng một mặt bằng nhiễu, nhưng cần báo rõ).
- (b) **Dừng P1, sửa orbit trước** (vòng/design riêng ngoài P1 — chạm L8 locomotion, ngoài phạm vi P1): các hướng sửa ứng viên (chưa đánh giá, chỉ liệt kê): taker đi bộ (walk) thay vì sprint tới bóng chết; tăng D_PIVOT hoặc pivot theo tốc độ góc cần thiết; vAllow mạnh hơn khi gần target tĩnh; watchdog: restartPending quá N tick thì teleport/snap heading taker về hướng bóng. Hướng nào cũng cần design + test riêng.
- (c) **Bỏ §4(b) GK depth, giữ §4(a)** — KHÔNG giải quyết stall (stall không liên quan GK depth; v10 không có §4 vẫn kẹt), chỉ làm T8 pass lại với cửa sổ cũ. Không khuyến nghị.
- (d) **Thu hẹp P1**: bỏ hẳn bước 5 (revert §4), đi tiếp bước 6–7 trên nền bước 4 — stall vẫn còn đó (latent v10) nhưng bước 5 không thêm fail mới nào vào suite; §4 làm lại ở vòng sau cùng với fix orbit.

## 5. Ghi chú khác (bước 5)

- T8 danger (`tx ≈ 2,59`) và T8 shot đều PASS với code mới — §4(b) đúng như thiết kế.
- `git worktree add` trên VM vỡ do `git-lfs` không cài (`git-lfs filter-process: git-lfs: not found`) — cây bước 4 để đối chứng lấy bằng `git archive c42e37e engine | tar -x` vào `~/workspace/.worktrees/p1-step4-c42e37e/` (chỉ có `engine/`, đủ chạy probe). Worktree baseline v10 `~/workspace/.worktrees/p1-baseline-94697f0` vẫn nguyên.
- Probe mới trong cycle dir: `probe-step5-gk.ts`, `probe-step5-seed7.ts`, `probe-step5-stall.ts`, `probe-step5-stall2.ts` (sai logic — ghi restart đầu tiên thay vì dài nhất, đã thay bằng stall3), `probe-step5-stall3.ts`, `probe-step5-stall4.ts`, `probe-step5-taker.ts`, `probe-step5-dbg.ts` (chạy cùng patch debug tạm đã revert — patch không còn trong tree, `git diff` sim.ts không chứa `__DBG_TAKER`).
- Trạng thái tree lúc dừng: bước 5 CHƯA commit (`engine/src/sim.ts` + `engine/test/amend-d.test.ts` đang dirty), HEAD vẫn `c42e37e` (bước 4).
