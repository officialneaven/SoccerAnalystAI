# ORBIT-BRIEF — restart stall: turn-cap orbit (defect tiềm ẩn v10)

- Ngày: 2026-11-09. Vòng: P1 Perception — **TẠM DỪNG sau bước 5**, chờ vòng sửa stall riêng.
- Branch: `feat/p1-perception`. Bước 5 đã commit (P1-HOLD §4a + §4b, T8 sweep 90→150 tick).
- Suite sau commit bước 5: **181 tests, 178 pass, 3 fail** = 2 d3-gk (đã biết) + `gk.test.ts:95`
  ("off-target shots exist", seed 7, 1800 s, 0 cú sút — trận kẹt 33.661/54.000 tick).
- Chẩn đoán đầy đủ: `DIAG-STEP5-STALL.md` (cùng thư mục). Brief này là bản tóm tắt để
  parent/ba duyệt mở vòng sửa orbit riêng — **không phải design, không phải fix**.
- Phạm vi vòng orbit: chạm L8 locomotion (turn-cap, D_PIVOT, vAllow, pickup, effort của
  taker) — ngoài phạm vi P1, cần design + QC độc lập + A/B riêng.

## 1. Cơ chế orbit (limit cycle) — vì sao taker quay vòng mãi không tới bóng

### 1.1 Chuỗi sự kiện

1. Bóng chết sau một restart (phạt gián tiếp, phạt góc, ném biên, phát bóng…):
   `restartPending = true`, `carrier = null`, bóng đứng yên.
2. Taker được chỉ định đi tới bóng. Code ép taker **sprint** tới bóng chết
   (`assignEffort` — "Slice 2: a restart taker walking to the dead ball sprints"),
   nên taker tới gần bóng với `vCurr ≈ 5–7 m/s` và heading lệch lớn so với hướng tới bóng.
3. Heading không bao giờ bắt kịp hướng tới bóng → taker chạy vòng tròn quanh bóng
   ở bán kính ~4–8 m, mãi không vào đủ gần để pickup. Không có đường thoát (§1.3).

### 1.2 So sánh tốc độ góc — bất đẳng thức cốt lõi

Turn-cap L8: `TURN_RATE(v) = 300 / (1 + v/2)` °/s.

- Ở `v ≈ 6,5 m/s`: `TURN_RATE ≈ 300 / 4,25 ≈ 71°/s ≈ 2,4°/tick`.
- Trong khi taker chạy vòng quanh bóng ở bán kính `r ≈ 5 m` với `v ≈ 6,5 m/s`,
  hướng tới bóng tự xoay với tốc độ góc `v/r ≈ 1,3 rad/s ≈ 74°/s`.

**74°/s (hướng tới bóng xoay) > 71°/s (heading xoay tối đa)** — heading không bao giờ
bắt kịp. Đây là limit cycle ổn định: càng chạy, hướng tới bóng càng xoay nhanh bằng
đúng tốc độ taker chạy vòng, heading mãi tụt lại phía sau. Orbit chỉ decay khi quỹ
đạo cụ thể làm bán kính hoặc tốc độ đổi đủ để bất đẳng thức đảo chiều — có seed tự
hết (bước 4, seed 42: kẹt 1.050 tick rồi pickup), có seed kẹt tới hết trận.

### 1.3 Ba đường thoát đều đóng

| Đường thoát | Điều kiện | Vì sao đóng trong ca kẹt |
|---|---|---|
| Pivot snap heading | `distToTarget ≤ D_PIVOT` (= 3 m) | Taker không bao giờ vào trong ~4,2 m (dao động 4,2–7,9 m) |
| Free pivot | `vCurr < 0,5 m/s` | `vAllow = √(2·4·d)` ở `d ≈ 4–6 m` vẫn 5,7–6,9 m/s — taker không bao giờ chậm lại đủ |
| Pickup bóng | khoảng cách taker–bóng `< 1,5 m` | Taker không bao giờ vào dưới ~4,2 m |

Thêm một chi tiết: `movePlayer` chặn overshoot (`stepLen ≤ dist`) nên taker không lao
qua bóng rồi quay lại — cậu ta quay vòng quanh chứ không lao qua. Và `runKind = m1`
là stale (run phát trước restart; `currentRun` return null sớm khi `!carrier` nên
không invalidate) — taker chạy bằng run cũ trong suốt thời gian kẹt.

### 1.4 Ca kẹt cụ thể (seed 1, bước 5 — đã tái hiện)

- **Tick 4590**: indirect free kick sau việt vị của Kai Havertz, bóng ở **(13,9, 30,3)**.
- Taker = **Leny Yoro** (home DC), lúc đó ở (20,2, 28,5), **cách bóng 6,5 m**.
- Restart không bao giờ hoàn tất: cửa sổ kẹt **49.411 tick** (từ tick 4590 tới hết
  54.000 tick = 1800 s). Đếm theo trạng thái: `restartPending 49.498 / 54.000 tick`.
- Track Yoro từng 30 tick: sprint **5,2–7,7 m/s, quay vòng tròn** quanh bóng, khoảng
  cách tới bóng dao động 4,2–7,9 m. Log debug tạm (đã revert): target của Yoro đúng
  là bóng (tx = 13,94, ty = 30,32), heading 44° → 115°, tăng ~2,5°/tick, trong khi
  hướng tới bóng lúc đầu ≈ 164° — heading lệch ~120°.
- Toàn bộ code gây orbit là L8/v10 có sẵn (turn-cap, sprint ép cho taker, D_PIVOT,
  vAllow, pickup `< 1,5 m` ở `step():2439`). **Bước 5 không đụng chỗ nào trong số đó**
  (§4(a) chỉ đổi target của Holding Line/Guarding/Covering khi có carrier; §4(b) chỉ
  đổi tx của GK). Bước 5 chỉ đổi quỹ đạo trận đấu → ca kẹt rơi vào seed khác.

## 2. Bảng stall đã xác minh (probe `probe-step5-stall3.ts`, 1800 s)

Probe đọc `sim.restartPending` từng tick, ghi cửa sổ kẹt dài nhất (đơn vị: tick;
1800 s = 54.000 tick). Số in đậm = kẹt dài (≥ 10.000 tick, tức ≥ ~18% trận).

| Cây | seed 1 | seed 2 | seed 7 | seed 42 |
|---|---|---|---|---|
| **v10 baseline (94697f0)** | **37.298** | **12.421** | 297 | **31.141** |
| bước 4 (c42e37e) | 122 | **26.461** | — (không đo) | 1.050 (tự hết, orbit decay) |
| **bước 5** | **49.411** | — (không đo) | **33.661** | — (không đo) |

Kết luận: **stall là defect tiềm ẩn của v10, KHÔNG phải regression của bước 5.**
Baseline v10 kẹt ở 3/4 seed; bước 4 kẹt ở seed 2; bước 5 kẹt ở seed 1 và 7.
Tần suất kẹt đổi theo quỹ đạo, không theo bước. Test `gk.test.ts:95` (1800 s, seed 7)
là trajectory-fragile: seed 7 không kẹt ở v10/bước 4 nên pass tình cờ, kẹt ở bước 5
nên fail — test báo ĐÚNG trận hỏng, không hiệu chuẩn test này để né stall.

Ảnh hưởng lên số đo: seed 1 bước 5 chỉ có 27 đường chuyền (19 ok + 8 fail) và 1 cú
sút, ball def 94% (so với bước 4: 331 chuyền, 8 cú sút); seed 7 bước 5: 129 chuyền,
0 cú sút (bước 4: 304 chuyền, 12 cú sút). Stall cũng xuất hiện ở trận 90 phút —
baseline 90 phút seed 42 đã có cửa sổ kẹt từ tick 22860 — nên số headline v10 hiện
tại đã chứa hiệu ứng kẹt này.

## 3. Finding phụ: `retreatTarget` suy biến d = 0 (code có sẵn)

Cùng ca kẹt seed 1 bước 5: Kai Havertz (away STC, người phạm việt vị) **đứng đúng
điểm bóng (13,94, 30,32), dBall = 0, vCurr = 0, episodeKind = override** suốt thời
gian kẹt. Cậu ta đã ở đúng điểm đó ngay tick 4590 (v = 4,27 — điểm đá phạt chính là
vị trí của cậu ta lúc phạm lỗi).

Trong pending, Havertz là đối phương trong zone 9,15 m → retreat target =
`spot + unit·(r+1)`; nhưng `d = dist(...) || 1` với d = 0 chính xác → ux = uy = 0 →
**target = đúng điểm bóng**. Cậu ta đứng trên bóng chết vĩnh viễn.

Đây là code có sẵn (không phải do P1), và không phải nguyên nhân kẹt (pickup chỉ
kiểm tra khoảng cách taker nên Havertz đứng trên bóng không chặn Yoro). Nhưng đối
phương đứng trên bóng chết là trạng thái bất hợp lý — vòng orbit nên xem có sửa
chung không (ví dụ: retreat target khi d = 0 thì đẩy ra theo hướng ngược taker,
hoặc tối thiểu không để target trùng điểm bóng).

## 4. Bốn hướng sửa ứng viên (chưa đánh giá sâu — vòng design sẽ làm)

### (1) Taker đi bộ (walk) thay vì sprint tới bóng chết

- Đổi gì: `assignEffort` Slice 2 — taker đi bộ tới bóng chết thay vì sprint.
- Vì sao có thể hết orbit: ở `v ≈ 1,5 m/s`, `TURN_RATE ≈ 300/1,75 ≈ 171°/s` —
  heading xoay nhanh hơn nhiều so với tốc độ góc hướng tới bóng (`v/r ≈ 17°/s`
  ở r ≈ 5 m), bất đẳng thức §1.2 đảo chiều, orbit không hình thành.
- Rủi ro: restart chậm hơn (đi bộ ~6 m tốn ~4 s thay vì ~1 s sprint) — đổi thời
  gian bóng chết toàn cục, có thể chạm metric thời gian/match tempo; vẫn cần kiểm
  chứng heading ban đầu lệch lớn có gây vòng nhỏ ở tốc độ đi bộ không; ảnh hưởng
  mọi loại restart nên blast radius rộng nhất trong 4 hướng.

### (2) D_PIVOT theo tốc độ góc cần thiết

- Đổi gì: pivot snap heading không chỉ khi `dist ≤ 3 m` mà khi tốc độ góc cần thiết
  để quay về hướng target vượt quá `TURN_RATE(v)` — tức snap đúng lúc heading
  không thể bắt kịp bằng xoay thường.
- Vì sao có thể hết orbit: can thiệp đúng điểm bất đẳng thức §1.2 đảo chiều, chỉ
  kích hoạt khi orbit sắp hình thành, không đổi hành vi chạy bình thường.
- Rủi ro: ngưỡng cần có nguyên tắc (ví dụ: required angular velocity > 0,9 ×
  TURN_RATE) — đặt rộng quá thì snap xuất hiện cả khi không cần, nhìn như
  teleport heading; đặt hẹp quá thì orbit vẫn hình thành trước khi snap kịp.

### (3) vAllow mạnh hơn khi gần target tĩnh

- Đổi gì: giảm tốc độ cho phép khi tiến tới target đứng yên (bóng chết), ví dụ
  hạ hệ số giảm tốc trong `vAllow = √(2·a·d)` hoặc cap vAllow theo khoảng cách
  mạnh hơn khi target không di chuyển.
- Vì sao có thể hết orbit: taker tới gần bóng ở tốc độ thấp → `TURN_RATE` cao →
  heading bắt kịp → vào được D_PIVOT rồi pickup.
- Rủi ro: `vAllow` dùng chung cho mọi target, không riêng bóng chết — siết nó có
  thể làm chậm cả receiver đón chuyền, defender áp sát, cầu thủ chạy chỗ; dễ đổi
  NOT_REACHED, pass%, và tempo toàn cục — cần A/B kỹ trên các cổng cứng P1.

### (4) Watchdog: restartPending quá N tick thì snap heading taker về hướng bóng

- Đổi gì: watchdog đếm tick `restartPending` liên tục; quá N tick thì snap heading
  của taker về hướng bóng (hoặc chuyển taker sang trạng thái đi bộ tới bóng),
  phá orbit bằng can thiệp một lần.
- Vì sao có thể hết orbit: đảm bảo không bao giờ kẹt vô hạn; chỉ kích hoạt trong
  trường hợp bệnh lý nên blast radius nhỏ nhất.
- Rủi ro: che nguyên nhân gốc thay vì sửa (taker vẫn chạy vòng N tick trước khi
  watchdog can thiệp); snap heading là discontinuity nhìn thấy được; N phải đo từ
  thời gian restart bình thường (đi bộ tới điểm đá cũng tốn thời gian) — đặt N
  thấp quá thì can thiệp cả restart thường, đặt cao quá thì trận vẫn kẹt lâu.

## 5. Đề xuất cổng cho vòng orbit (để vòng đó chốt số)

1. **Longest restartPending window mỗi seed (42/1/2/7, 1800 s)** — metric chính,
   đo bằng `probe-step5-stall3.ts` (hoặc probe tương đương trong vòng đó).
   Ngưỡng longest-window do vòng design chốt, với lưu ý: **cửa sổ restart bình
   thường (đi bộ tới điểm đá) cũng tốn thời gian** — ngưỡng phải phân biệt restart
   thường (hàng trăm tick) với orbit (hàng chục nghìn tick). Cần đo phân phối thời
   gian restart bình thường trước khi chốt N.
2. **`gk.test.ts:95` PASS** — test này hiện fail vì trận kẹt 33.661/54.000 tick
   (0 cú sút); nó là tín hiệu đúng của stall nên vòng orbit lấy nó làm cổng, không
   hiệu chuẩn nó.
3. **Không regression các cổng cứng P1 trên A/B 3 seed**: pass% / offsides /
   throw-in / save / lead / NOT_REACHED — fix orbit chạm L8 locomotion nên phải
   chứng minh không phá các số này (đặc biệt hướng (3), và hướng (1) qua thời
   gian bóng chết).
4. (Tùy chọn, vòng design quyết) Kiểm tra thêm trận 90 phút seed 42 — baseline đã
   có cửa sổ kẹt từ tick 22860 — để xác nhận fix hết stall cả ở độ dài trận đầy đủ.

## 6. Điểm resume P1

- P1 dừng sau bước 5: **bước 6–7 + A/B CHƯA làm**, chờ vòng orbit xong.
- Sau khi fix orbit: P1 chạy tiếp trên nền đã fix — branch mới từ v10 + fix, hoặc
  rebase `feat/p1-perception` lên đó (parent quyết).
- `IMPLEMENT-P1.md` sẽ ghi stall + fix (khi vòng orbit xong) vào hồ sơ P1.
- Stall làm nhiễu trực tiếp metric chính của P1 (stand%): trong lúc kẹt, bóng chết
  và cầu thủ đứng yên — trận kẹt 69% thời gian (v10 seed 1: 69,07%; bước 5 seed 1 là 91,5%) thì stand% ≥ ~69% bất kể perception;
  so sánh A/B trên nền kẹt sẽ đo vận may stall, không đo perception. Đó là lý do
  P1 dừng thay vì đi tiếp với stall như fail đã biết.
