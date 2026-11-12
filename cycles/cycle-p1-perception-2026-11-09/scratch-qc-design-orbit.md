# QC ĐỘC LẬP — THIẾT KẾ VÒNG FIX ORBIT (DESIGN-ORBIT.md)

- Cycle: `cycle-p1-perception-2026-11-09`. Branch: `feat/p1-perception`.
- Base: HEAD `cf8a346` (đã xác minh `git rev-parse HEAD` = `cf8a346e74fe3ee53c1672a96e227eded43fe696`).
- Tài liệu QC: `DESIGN-ORBIT.md` (18.110 B) đối chiếu `ORBIT-BRIEF.md`,
  `DIAG-STEP5-STALL.md`, `DIAG-SHOT-DROP.md` (§3.7), code
  `engine/src/sim.ts` + `engine/src/restart-takers.ts` +
  `engine/fixtures-mu-vs-arsenal.json`.
- Phương pháp: đọc code + tính lại bằng tay (số học kiểm bằng python chỉ
  như máy tính bỏ túi). **Không sửa code, không chạy sim, không
  commit/merge/deploy/push.** Không chạy suite (đó là chạy sim); trạng thái
  suite lấy từ log QC có sẵn `qc-step7fix-suite-rerun.log`.
- Ngày QC: 2026-11-12. QC: subagent độc lập (không phải tác giả thiết kế).

## 0. VERDICT TỔNG THỂ: ❌ FAIL — CHƯA DUYỆT, SỬA RỒI QC LẠI PHẦN SỬA

- **Hướng tiếp cận ĐÚNG, đã chứng minh được bằng tính tay:** taker jog
  (ORBIT-1) xóa bất đẳng thức orbit trên toàn dải với pace ≤ 16, chỉ còn
  khe hẹp 11 cm ở pace 17 mà khe đó tự thoát; watchdog walk (ORBIT-2) phá
  được mọi biến thể orbit còn lại (f = 4,08 / 3,51). Ma trận quyết định
  §3 về cơ bản đúng. Đặc tả §4 implement được. Đây **không phải bác bỏ
  thiết kế** — đây là FAIL vì tài liệu còn sai số và sai cổng.
- **Không có finding Chặn** (không có lỗi nền tảng nào làm hướng jog +
  watchdog không làm được). Nhưng có **5 finding Cần sửa (F1–F5)**,
  trong đó 2 cái nằm ở trung tâm bằng chứng và cổng cứng:
  - F1: 2 số trong bảng f(r) §2.2 sai (jog r=5, r=6).
  - F2: G-ORB-4 ghi sai danh sách fail đã biết — d3-gk đang PASS, chỉ còn
    1 fail; cổng như viết sẽ cho một regression d3-gk mới lọt qua.
  - F3: mâu thuẫn nội bộ G-ORB-3 (0 can thiệp) ↔ fallback (b) §6 (snap
    chỉ khi watchdog latch) — fallback (b) không bao giờ pass được cổng.
  - F4: fallback cố định (0,+1) của ORBIT-3 suy biến trở lại tại 2 góc
    sân y=68 (target clamp về đúng điểm bóng).
  - F5: "taker là người gần nhất" sai với corner (chọn theo crossing) —
    lập luận chi phí tempo "~0,5 s" trong ma trận quyết định sai với
    corner (thực tế +4,1 s cho 40 m, tới +23 s cho 100 m).
- **Điều kiện sang giai đoạn 2:** sửa F1–F5 trong DESIGN-ORBIT.md, QC lại
  (chỉ các phần sửa + các cổng liên quan). Không cần viết lại thiết kế.
  9 khuyến nghị R1–R9 nên làm cùng lúc (không chặn).

---

## 1. Kiểm chứng trích dẫn code §1.1 — TẤT CẢ ĐÚNG (trừ 1 ghi chú nhỏ)

| Trích dẫn trong thiết kế | Kiểm chứng trên cây cf8a346 | Kết quả |
|---|---|---|
| Hằng số `sim.ts:183-188`: ABRAKE=4.0, TURN_MAX=300, TURN_K=2.0, D_PIVOT=3.0 | `sim.ts:183` ABRAKE=4.0; `:184` TURN_MAX=300; `:185` TURN_K=2.0; `:188` D_PIVOT=3.0 | ✅ Đúng |
| Turn-rate `sim.ts:194`: `TURN_RATE(v)=300/(1+v/2)` °/s | `turnRateDegPerSec` `:193-195`, dòng return `:194` = `TURN_MAX/(1+v/TURN_K)` | ✅ Đúng |
| Taker sprint `sim.ts:1481-1484` | `:1481` comment Slice 2; `:1482` `if (this.restartPending && p === this.restartPending.taker)`; `:1483` `p.effort = "sprint"`; `:1484` `continue` | ✅ Đúng, từng dòng |
| vAllow `sim.ts:1267-1271` | `:1267` `vAllow = sqrt(2*ABRAKE*distToTarget)`; `:1268` `vWantEff = min(vWant, vAllow)` (`:1269-1271` là comment ramp) | ✅ Đúng |
| Pivot snap `sim.ts:1319` | `:1319` `if (p.vCurr < 0.5 \|\| distToTarget <= D_PIVOT) { p.headingCurr = hWant; }` | ✅ Đúng |
| Di chuyển `sim.ts:1340-1350` | `:1348` `stepLen = min(vCurr*dt, distToTarget)`; `:1349-1350` đi dọc `headingCurr` (cos/sin); `:1351-1352` clamp sân | ✅ Đúng, không overshoot |
| Pickup `sim.ts:2787-2792` | `:2787-2790` `if (restartPending) { ... if (dist(taker, ball) < 1.5) pickupRestart(...) }` | ✅ Đúng |
| Chọn taker `restart-takers.ts` | `nearestCandidateIndex` — ứng viên gần điểm bóng nhất, tie-break strict `<` (first wins) | ✅ Đúng (xem F5 về corner) |
| Bắt đầu restart `sim.ts:4933` | `startRestart` bắt đầu `:4909`; `:4931-4932` pickup ngay nếu < 1,5 m; **`:4933` `this.restartPending = { kind, side, x, y, taker, cornerZone }`** | ✅ Đúng (dòng 4933 là lệnh gán, không phải đầu hàm — ghi chú nhỏ, không phải finding) |
| retreatTarget `sim.ts:4887-4896` | `:4887` function; **`:4892` `d = dist(p.x, p.y, x, y) \|\| 1`**; `:4893-4894` ux, uy; `:4895` return `spot + unit·(r+1)` có clamp | ✅ Đúng; d=0 chính xác → ux=uy=0 → target = đúng điểm bóng |
| restartPending / restartRestriction `sim.ts:4853-4865` | `:4853-4861` type `restartPending` (có `taker`, `cornerZone?`); `:4861-4865` type `restartRestriction` (có `taker`) | ✅ Đúng |
| Call site retreatTarget `sim.ts:2586` | `:2579` `restr = restartPending ?? restartRestriction`; `:2586` `[tx, ty] = retreatTarget(...)` trong branch đối phương trong zone | ✅ Đúng; `restr.taker` có sẵn tại call site (xem §5.3) |
| clearRestartStates `sim.ts:4899-4902` | `:4899-4902` null cả 3: `restartPending`, `restartRestriction`, `restartDelivery` | ✅ Đúng |
| Tốc độ theo effort §1.1 | `sim.ts:1242-1246`: `effortMult` sprint 1.8 / walk 0.45 / jog 1; `baseSpeed = (0.073 + (pace/20)·0.102)·energyFactor`; `vWant = baseSpeed·effortMult·30` | ✅ Đúng |
| energyFactor §2.4 ∈ [0.55, 1.00] | `atomic.ts:60-63` `fatigueFactor`: base `0.55+0.45·energy/100`, injured ×0.5 → non-injured [0.55, 1.00]; injured [0.275, 0.50] (chậm hơn → f cao hơn, xem §2.4) | ✅ Đúng |
| `runKind` stale / target taker từ restartPending | `sim.ts:2581-2583`: taker → `tx = restr.x, ty = restr.y` (điểm restart), không từ run | ✅ Đúng |
| Số liệu stall §1.2 | v10 37.298/12.421/297/31.141; bước 5 49.411/33.661; seed 3 FIX max gap 50.760 tick từ tick 3780, tự phá ~tick 54540 | ✅ Khớp `DIAG-STEP5-STALL.md` §2.1 và `DIAG-SHOT-DROP.md` §3.7 |
| Số bước 6 §1.2 (729/761/628) | `DIAG-STEP6-T678.md:143`: probe `probe-step5-stall.ts` đếm TỔNG tick restartPending — 49.498 (control bước 5) vs 729/761/628 (bước 6, seed 1/2/42); cả hai vế đều là tổng, so sánh đồng nhất | ✅ Đúng |

**Ghi chú nhỏ (không phải finding):** trích dẫn `startRestart (sim.ts:4933)`
trỏ đúng dòng gán `restartPending`, nhưng đầu hàm là `:4909`. Không ảnh
hưởng gì vì §4.2 cần chính dòng `:4933` để đặt `sinceTick` trong object
literal — vị trí đó đúng.

---

## 2. Tính lại bằng tay §2 — CƠ HỌC ĐÚNG, BẢNG SỐ SAI 2 Ô (F1)

### 2.1 Suy luận §2.1 — ĐÚNG, không có lỗ hổng cơ học

Đặt θ = độ lệch heading so với hướng tới bóng, taker đi dọc heading với
tốc độ v, cách bóng r. Thành phần hướng tâm `v·cosθ`, tiếp tuyến
`v·sinθ`. Hướng tới bóng tự xoay với tốc độ góc `v·sinθ/r`; heading xoay
tối đa `TURN_RATE(v)`. Vậy `dθ/dt = v·sinθ/r − TURN_RATE(v)`.

- Cân bằng khi `sinθ* = TURN_RATE(v)·r/v`. Nếu `TURN_RATE(v)·r/v > 1`:
  `sinθ ≤ 1` nên `dθ/dt < 0` luôn — không có cân bằng, độ lệch co dần
  về 0. ✅
- Nếu `< 1`: 2 nghiệm. Độ ổn định: `d(dθ/dt)/dθ = v·cosθ/r` — âm
  (ổn định) khi `cosθ < 0`, tức nghiệm `θ_stable = π − asin(...) > 90°`.
  Tại đó vận tốc hướng tâm `v·cosθ < 0` (đi RA khỏi bóng). ✅
- Khi r tăng (đi ra), `f(r) = TURN_RATE·r/v` tăng → `θ_stable` giảm dần
  về 90°; tại f = 1 hai nghiệm nhập làm một rồi biến mất (saddle-node) →
  `dθ/dt < 0` → θ co → tiến vào → r giảm → f < 1 → lệch lớn lại.
  Đúng ảnh relaxation oscillation, khớp dao động 4,2–7,9 m đã đo. ✅
- Điều kiện không-orbit `f(r) > 1 ∀ r ∈ [D_PIVOT, ∞)` với
  `v(r) = min(vWant, √(2·ABRAKE·r))` là đúng hệ quả của trên. ✅
- Giả định ẩn đã kiểm: (a) vCurr bám `v(r)` — code `:1286-1291`:
  `vCurr > vWantEff` thì clamp cứng xuống ngay trong nhánh ramp-up, còn
  không thì decay hàm mũ với `TAU_DEC = 0,25 s`; r đổi chậm so với 0,25 s
  trong orbit (chu kỳ ~5 s) nên xấp xỉ tốt; (b) bóng chết đứng yên trong
  pending — đúng theo `startRestart`.

**Lỗ hổng đã xét — pitch clamp (câu hỏi QC):** §2 không mô hình clamp,
nhưng phân tích của QC cho thấy clamp chỉ giúp thoát, không duy trì stall:
`vCurr` được recompute từ **true displacement sau clamp**
(`sim.ts:1352-1359`, comment C-04) → bị clamp làm vCurr giảm → TURN_RATE
tăng → f tăng; nếu clamp mạnh tới `vCurr < 0,5` thì free pivot snap
heading về hướng bóng (`:1319`). Heading vẫn xoay về hướng bóng trong
lúc bị clamp (xoay dùng vCurr trước clamp của tick đó, chậm 1 tick).
Không tìm được cơ chế nào để clamp duy trì stall. Xem R1 (đề nghị bổ
sung phân tích này vào §2 thay vì chỉ nêu là rủi ro lớn nhất ở §6).

### 2.2 Bảng f(r) — TÍNH LẠI TỪNG SỐ (pace 14, energyFactor = 1)

Cơ số: `base(14) = 0,073 + (14/20)·0,102 = 0,1444` m/tick.
`jog = 4,332 m/s`; `sprint = 7,798 m/s`; `walk = 1,949 m/s`.
`TURN_RATE_rad(v) = 5,2360/(1+v/2)`; `vAllow(r) = √(8r)`;
`f = TURN_RATE·r/v`.

| Chế độ | r = 3 m | r = 5 m | r = 6 m |
|---|---|---|---|
| Sprint, vWant 7,798 | v=4,899; TURN=1,518; **f=0,929** ✅ khớp | v=6,325; TURN=1,258; **f=0,994** ✅ khớp | v=6,928; TURN=1,173; **f=1,016** ✅ khớp |
| Jog, vWant 4,332 | v=4,332; TURN=1,654; **f=1,146** ✅ khớp | v=4,332; TURN=1,654; **f=1,909** ❌ thiết kế ghi 1,527 | v=4,332; TURN=1,654; **f=2,291** ❌ thiết kế ghi 1,833 |
| Walk, vWant 1,949 | v=1,949; TURN=2,652; **f=4,081** ✅ khớp | — | — |

**→ F1 (Cần sửa):** 2 ô jog r=5 và r=6 sai. Giá trị thiết kế bằng đúng
0,8× giá trị đúng (1,909×0,8 = 1,527; 2,291×0,8 = 1,833) — có vẻ tác
giả đã nhân nhầm hệ số 0,8 ở đâu đó. **Kết luận f > 1 vẫn đứng, thậm
chí mạnh hơn** (1,909 / 2,291 thay vì 1,527 / 1,833), nên hướng jog
không bị ảnh hưởng — nhưng bảng bằng chứng trung tâm sai số thì phải
sửa trước khi dùng làm căn cứ.

Hệ quả khác: dải orbit sprint tính chính xác là **r ∈ [3, 5,24]**
(f = 1 tại r = 5,237; f(5,3) = 1,0014), thiết kế ghi "~5,5" — lệch
0,26 m, "~" bao được nhưng nên sửa thành ~5,2 (xem R8). Dao động đo
được 4,2–7,9 m vượt biên trên 5,24 là relaxation overshoot (θ còn > 90°
một lúc sau khi f vượt 1 nên r tiếp tục tăng) — giải thích định tính
hợp lý, chưa chứng minh chặt, nhưng không ảnh hưởng kết luận.

### 2.3 Khe pace 17 — SỐ ĐÚNG, LẬP LUẬN "TỰ THOÁT" ĐÚNG PHẦN CÂN BẰNG, SAI PHẦN 0,2 s

- `vWant` jog pace 17 = `(0,073 + 0,85·0,102)·30 = 4,791 m/s` ✅.
- Tại r = 3: `TURN = 5,2360/(1+2,3955) = 1,542 rad/s` ✅;
  `f = 1,542·3/4,791 = 0,966` ✅. f = 1 tại `r = 4,791/1,542 = 3,107 m` ✅.
  Khe `[3, 3,11]`, rộng 11 cm ✅. (Với r ∈ [3, 3,11], vAllow > vWant nên
  v = 4,791 hằng, f tuyến tính theo r — đúng.)
- `θ_stable = 180° − asin(0,966) = 180° − 74,92° = 105,08°` ✅.
  Vận tốc hướng tâm `v·cos(105,08°) = 4,791·(−0,2605) = −1,25 m/s`
  ≈ −1,2 m/s ✅. Thoát khe trong `0,11/1,25 ≈ 0,09 s < 0,5 s` ✅.
- Tốc độ tăng lệch tối đa trong khe: `v/r − TURN = 4,791/3 − 1,542
  = 0,055 rad/s = 3,15°/s ≈ 3°/s` ✅.
- **Phần "pha tiến vào đi qua khe trong ~0,2 s" không suy ra được:**
  với độ lệch heading nhỏ (như thiết kế tự viết), vận tốc hướng tâm
  ≈ 4,8 m/s → qua khe 11 cm chỉ mất **~0,02 s**, không phải 0,2 s.
  0,2 s tương ứng độ lệch ~83° lúc vào khe. Con số 0,2 s không có căn
  cứ, nhưng sai theo hướng **bi quan** (ở trong khe lâu hơn thì lệch
  tăng nhiều hơn) mà ngay cả vậy lệch chỉ tăng ~0,6° — nên kết luận
  không đổi. Lập luận chặt thực sự là phần cân bằng: tại cân bằng ổn
  định, vận tốc hướng tâm −1,25 m/s tự đẩy r ra khỏi khe trong ~0,09 s;
  và θ = 90° không phải điểm bám được (dθ/dt > 0 tới 3,15°/s nên θ
  trôi qua 90° rồi vận tốc hướng tâm đổi dấu âm). Xem R2.
- **Trường hợp khe duy trì stall?** Đã xét: (a) taker kẹt ở biên sân —
  clamp làm vCurr giảm → f tăng + free pivot (xem §2.1), không duy trì
  được; (b) taker vào khe với θ ≈ 90° — θ trôi lên, r tăng ra khỏi khe,
  không bám; (c) energyFactor < 1 hoặc chấn thương — chậm hơn → f cao
  hơn, khe hẹp lại/biến mất. Không tìm được cấu hình nào duy trì stall
  trong khe. Watchdog bao đúng khe này như thiết kế nói. ✅
- Kiểm thêm: jog pace 16 tại r = 3: v = 4,638; TURN = 1,577;
  **f = 1,020 > 1** ✅ — khẳng định "f > 1 với pace ≤ 16 toàn dải"
  đúng, dù biên chỉ 2% tại r = 3 (f tăng tuyến tính theo r sau đó).

### 2.4 energyFactor — ĐÚNG

`energyFactor = 1` là trường hợp xấu nhất (nhanh nhất → f nhỏ nhất).
Mệt/chấn thương chỉ làm chậm thêm → TURN_RATE cao hơn, f lớn hơn.
Không cần xét riêng. ✅ (Bổ sung: chấn thương halved factor xuống
[0,275, 0,50] nhưng vẫn theo hướng an toàn cho f.)

---

## 3. Số pace fixture §2.3 — ĐẾM LẠI ĐỘC LẬP: ĐÚNG

Đếm từ `engine/fixtures-mu-vs-arsenal.json` (22 cầu thủ):

| pace | 10 | 11 | 13 | 14 | 15 | 16 | 17 |
|---|---|---|---|---|---|---|---|
| số cầu thủ | 1 | 2 | 2 | 7 | 5 | 3 | 2 |

Tổng 22 ✅. Max pace **17 (2 cầu thủ: Marcus Rashford AML, Benjamin
Šeško STC — đều là home)** ✅; tiếp theo 16 (3: Leny Yoro, Amad, Bukayo
Saka) ✅. Khẳng định "pace tối đa 17 (2 cầu thủ), tiếp theo 16
(3 cầu thủ)" đúng. Lưu ý: cả 2 cầu thủ pace 17 đều có thể làm taker
(throw-in / indirect FK chọn nearest; corner chọn theo crossing) nên
khe pace 17 là trường hợp thật, không phải giả thuyết.

GK: Senne Lammens pace 11 → jog 3,87 m/s; David Raya pace 10 → jog
3,72 m/s. Thiết kế ghi "GK pace thấp nên jog ~3,7 m/s" ✅ (Raya đúng
3,72; Lammens 3,87 — xấp xỉ chấp nhận được).

---

## 4. Ma trận quyết định §3 — CÁC VERDICT VỀ CƠ BẢN ĐÚNG, 1 LẬP LUẬN CHI PHÍ SAI (F5)

### (1) Jog làm chính — CHỌN, ĐỦ MẠNH ✅ (với 1 sửa về chi phí, F5)

- Chứng minh §2 (sau khi sửa F1) cho f > 1 với pace ≤ 16 toàn dải,
  khe pace 17 tự thoát + watchdog bao. Đủ mạnh. ✅
- Đổi đúng 1 dòng tại đúng branch gây lỗi (`sim.ts:1481-1484`). ✅
- **Chi phí tempo ghi trong ma trận SAI với corner (F5, xem §4.5).**

### (1b) Walk bác làm chính — HỢP LÝ ✅

- Walk f = 4,08 tại r = 3 (pace 14), 3,51 với pace 17 — mạnh hơn jog
  thật, nhưng chậm: 6,5 m mất 3,33 s (walk) vs 1,50 s (jog) vs 0,83 s
  (sprint). Thiết kế ghi "3,3 s vs 1,5 s" ✅ đúng số. Không thêm an
  toàn thực tế nào so với jog + watchdog (jog đã f > 1 trừ khe 11 cm
  đã có watchdog bao). Bác làm chính, giữ làm fallback (a) là hợp lý. ✅

### (2) Pivot snap theo tốc độ góc — BÁC LÀM CHÍNH, ĐÚNG ✅

- Blast radius toàn cục: ĐÚNG. Điều kiện snap "required angular
  velocity > TURN_RATE" kích hoạt trong lối chơi thường thật — ví dụ
  receiver chạy 7 m/s tới lead point cách 5 m với lệch 90° cần
  `v·sinθ/r = 1,4 rad/s = 80°/s > TURN_RATE(7) = 67°/s` → snap sẽ
  nổ cả khi không có orbit. Mọi pha tiếp cận nhanh lệch lớn (receiver,
  defender áp sát) đều có thể chạm ngưỡng. ✅
- Snap heading ở r tới ~8 m là discontinuity nhìn thấy được ✅
  (heading đổi tức thì, khác với xoay liên tục của turn-cap).
- Ngưỡng 0,9×TURN_RATE là hệ số tune, không suy ra từ cơ học ✅
  (nguồn: ORBIT-BRIEF §4(2)).

### (3) Siết vAllow — BÁC LÀM CHÍNH, ĐÚNG ✅

- `vAllow` dùng chung mọi target (`sim.ts:1267-1268`, mọi `movePlayer`
  đều qua đó); làm nó phụ thuộc loại target cần thêm plumbing "target
  tĩnh" mà code hiện không có. ✅
- Trùng hiệu quả với (1) đối với taker: cả hai đều giảm tốc độ gần
  bóng → TURN_RATE tăng → f tăng. (1) đạt cùng hiệu quả bằng 1 dòng
  tại đúng branch, không chạm code di chuyển chung. ✅
- Tương tác với ramp + sprint deadband (`sim.ts:1283-1286`) khó lý
  giải hơn — đúng, vì vAllow là đầu vào của cả ramp-up lẫn deadband.

### (4) Watchdog làm lưới an toàn — CHỌN, HÀNH ĐỘNG WALK PHÁ ĐƯỢC ORBIT THẬT ✅

- Tính f tại walk: pace 14 r=3 → **4,08** ✅; pace 17 r=3 → **3,51**
  (v=2,156; TURN=2,525); pace 17 r=5 → 5,84. Walk phá bất đẳng thức
  với biên lớn ở mọi pace, mọi r ≥ 3. ✅
- Không snap heading (không discontinuity) ✅; rẻ (1 counter +
  1 branch) ✅; latch tới pickup ✅.
- Thời gian chuyển trạng thái: từ sprint 7,8 m/s về walk 1,95 m/s
  theo decay `TAU_DEC = 0,25 s` mất ~1 s; trong lúc giảm tốc f tăng
  dần — orbit phá trong ~1 s sau latch. ✅
- **Mâu thuẫn với G-ORB-3 khi đi kèm fallback (b) — xem F3.**

---

## 5. Đặc tả §4 — IMPLEMENT ĐƯỢC, CÓ 2 LỖI ĐẶC TẢ (F4, F5) + 1 TƯƠNG TÁC CHƯA GHI (R7)

### 5.1 ORBIT-1 — Đổi đúng 1 dòng ✅

- `sim.ts:1481-1484`: `"sprint"` → `"jog"` trong branch
  `if (this.restartPending && p === this.restartPending.taker)`. ✅
- Áp cho mọi loại restart: Slice 2 bao mọi kind trong `restartPending`
  (goal_kick / throw_in / indirect_fk / dropped_ball / corner) vì
  branch chỉ kiểm tra `restartPending && p === taker`. ✅
- GK taker goal-kick cũng jog (3,72–3,87 m/s) — thực tế, và f của GK
  còn cao hơn (pace thấp → TURN cao). ✅

### 5.2 ORBIT-2 — State + trigger + clear ĐÚNG, vị trí chèn chưa chốt (R7)

- **Chỉ có đúng 1 nơi tạo `restartPending`:** grep toàn `engine/src`
  cho thấy lệnh gán non-null duy nhất là `sim.ts:4933` trong
  `startRestart`; hai nơi còn lại là null (`:4899` clearRestartStates,
  `:4949` pickupRestart). Đặt `sinceTick`/`watchdogWalk` trong
  `startRestart` là ĐỦ — không có đường nào khác tạo pending. ✅
- `startRestart` gọi `clearRestartStates()` trước (`:4923`) nên
  restart mới luôn nhận object mới, latch cũ không rò sang restart
  mới. ✅
- Latch tự mất khi pickup vì `sinceTick`/`watchdogWalk` nằm TRÊN
  object `restartPending` mà `clearRestartStates` null — đúng như
  thiết kế nói. ✅ Counter `watchdogInterventions` nằm trên Sim, không
  bị reset — đúng, nó phải tích lũy cả trận để G-ORB-3 đếm. ✅
- Trigger "mỗi tick trong `step()`, gần khối pickup `:2786-2792`":
  khối pickup nằm trong `step()`, `tick` có sẵn làm tham số. ✅
- **R7 (Khuyến nghị):** vị trí chèn branch watchdog trong
  `assignEffort` chưa chốt chính xác — "TRƯỚC branch ORBIT-1" nhưng
  trước hay sau branch injured (`:1463`, injured → jog + `continue`)
  và branch loose-ball (`:1477`, sprint + `continue`)? Thứ tự này có
  hệ quả thật (xem §5.5). Đề nghị chốt: chèn ngay trước Slice 2
  (`:1481`), sau loose-ball branch, và ghi rõ injured taker vẫn jog
  (không walk) khi latch — chấp nhận được vì injured đã chậm (f cao).

### 5.3 ORBIT-3 — Implement được, FALLBACK CỐ ĐỊNH SAI TẠI 2 GÓC SÂN (F4)

- Call site duy nhất của `retreatTarget` là `sim.ts:2586` ✅;
  `restr = restartPending ?? restartRestriction` tại `:2579`, và
  `restr.taker` có sẵn trong scope ✅ — truyền taker vào được đúng
  như mô tả.
- Cả hai nguồn đều có taker ✅ (`restartPending.taker`,
  `restartRestriction.taker`).
- Hướng dự phòng "tránh taker" (vector từ taker tới điểm bóng, chuẩn
  hóa) implement được; target vẫn `spot + unit·(r+1)` ✅.
- **→ F4 (Cần sửa):** fallback cố định `(0, +1)` suy biến tại góc
  phạt có y = 68. Ví dụ spot phạt góc (0, 68), taker cũng trong 0,5 m:
  target = (0 + 0·10,15; 68 + 1·10,15) = (0; 78,15) → clamp về
  (0; 68) = đúng điểm bóng — suy biến KHÔNG được phá. Tương tự góc
  (110, 68). 2/4 góc phạt góc bị ảnh hưởng. Sửa: hướng fallback theo
  tâm sân, ví dụ `(sign(55−x), sign(34−y))` chuẩn hóa, hoặc
  `(0,+1)` nếu `y < 34` else `(0,−1)`. (Lưu ý: phạt góc đặt bóng đúng
  góc sân theo `takeCorner` `:4550-4551`: `cornerY = ballY < 34 ? 0 : 68`,
  nên trường hợp này là thật, không phải giả thuyết.)
- Ngưỡng `d < 0,5 m` (thay vì chỉ `d = 0` chính xác): với 0 < d < 0,5
  code hiện tại cho unit vector hợp lệ (hướng từ spot tới đối phương)
  nên việc đổi ngưỡng là lựa chọn thiết kế, không phải sửa lỗi —
  chấp nhận được (tránh hướng nhảy lung tung khi đối phương gần như
  trùng spot), nhưng thiết kế nên ghi 1 dòng lý do chọn 0,5 thay vì 0.
  Không tính là finding.

### 5.4 Trường hợp biên §4 bỏ sót — ĐÃ KIỂM TỪNG MỤC

| Trường hợp biên | Kết quả kiểm chứng |
|---|---|
| Corner taker | Có trong pending (kind `corner`, `takeCorner` `:4554` → `startRestart`). Taker = cầu thủ crossing cao nhất, KHÔNG phải nearest (xem F5). ORBIT-1/2 áp dụng được. ✅ nhưng chi phí tempo khác |
| Dropped-ball taker | `takeDroppedBall` `:4755`: nearest trong toàn đội (kể cả GK). ORBIT-1/2 áp dụng được. ✅ |
| GK taker goal-kick | `takeGoalKick` `:4768`: GK. GK không bao giờ chấn thương (injury check loại GK, `:2797`). ORBIT-1 áp dụng (jog ~3,7 m/s). ✅ |
| Taker bị chấn thương giữa chừng | Injury check mỗi 1800 tick, chỉ energy < 25, không GK. Nếu taker chấn thương giữa pending: `assignEffort` `:1463-1466` cho injured effort jog + `continue`; vòng di chuyển chính (`:2644` `movePlayer`) KHÔNG skip injured → taker vẫn đi, chậm hơn (factor halved) → f cao hơn → an toàn hơn. Không cần xử lý riêng. ✅ (thiết kế không nhắc tới nhưng code đã an toàn) |
| restartPending khi taker đổi | Không có đường nào đổi taker của một pending đang mở: taker chỉ set 1 lần tại `:4933`; không có code nào gán lại `restartPending.taker`. Restart mới gọi `clearRestartStates()` trước. ✅ |
| Cầu thủ bị đuổi (sentOff) làm taker | `sentOff` chỉ được RECORD (`sim.ts:308`: "10v11 dismissal is not implemented"), cầu thủ vẫn đá bình thường. Không có edge case. ✅ |
| Taker bị kẹt vì đối phương đứng trên bóng | Không chặn pickup (pickup chỉ kiểm tra khoảng cách taker–bóng, `:2789`) — đúng như ORBIT-BRIEF §3 đã ghi. ORBIT-3 chỉ dọn trạng thái bất hợp lý. ✅ |

### 5.5 Tương tác chưa ghi trong thiết kế — loose-ball branch đứng TRƯỚC Slice 2 (R7)

`assignEffort` có 2 branch đứng trước Slice 2 có thể set effort khác jog:

- GK-shot branch (`:1470-1475`): cần `flight.kind === "shot"` — không
  có flight trong pending → không bao giờ kích hoạt. An toàn. ✅
- Loose-ball branch (`:1477-1480`): `if (looseBall && dist < 15 m)
  → sprint`. `looseBall` chỉ bị clear bởi `winLooseBall` (`:4995`),
  **không** bị clear bởi `startRestart`. Một restart CÓ THỂ được award
  trong lúc loose-ball còn active qua đúng 1 đường: injury →
  dropped-ball (`:2812`) — guard tại `:2812` chỉ chặn
  `restartPending || restartRestriction`, không chặn `looseBall`.
  (Các đường award khác cần bóng động/carrier/flight nên không thể nổ
  trong cửa sổ loose 60 tick.) Xác suất gộp rất thấp (~1/25 trận theo
  ước lượng: ~20 cửa sổ loose/trận × 3,3% chứa mốc phút × ~6% injury
  mỗi phút cuối trận). Hệ quả nếu xảy ra: taker sprint tối đa 60 tick
  đầu pending, rồi `winLooseBall` clear loose (≤ 60 tick) và Slice 2
  jog tiếp quản — transient, tự hết, không phá được fix vì sau đó
  f > 1. **Không chặn ORBIT-1**, nhưng thiết kế tuyên bố "đổi 1 dòng
  là taker jog" là chưa đầy đủ — cần ghi nhận interaction này.
  Cân nhắc hardening ngoài phạm vi: clear `looseBall` trong
  `startRestart` (không làm trong vòng này).

---

## 6. Cổng §5 + test §5.3 — ĐO ĐƯỢC, NHƯNG G-ORB-4 SAI VÀ G-ORB-3 MÂU THUẪN FALLBACK (F2, F3)

### 6.1 Quy tắc hiệu chuẩn §5.1 — ĐÚNG HƯỚNG, CÓ 1 LỖI PHƯƠNG PHÁP (R3)

- Đo phân phối cửa sổ thường TRƯỚC khi chốt N/G-ORB-1, ghi TẤT CẢ độ
  dài cửa sổ, số cổng suy lại theo quy tắc, "không tune cho pass" —
  đúng hướng, chống tune-cho-pass thật ở mức quy tắc. ✅
- Hệ số 2× bao được tỉ lệ jog/sprint (~1,8×) cho trường hợp thường. ✅
- **R3:** đo trên cây PRE-fix (sprint) trong khi cổng áp cho cây
  POST-fix (jog) — 2× là blanket factor, không theo từng case. Trường
  hợp gộp (corner taker xa ~100 m + chấn thương, jog ~1,4 m/s → ~2160
  tick) vượt cả trần G-ORB-1 = 1500 lẫn N = 1800 → watchdog can thiệp
  vào restart thường → G-ORB-3 fail giả. Đề nghị: bước 0 ghi phân phối
  theo từng loại restart (đặc biệt corner — taker không nearest, xem
  F5), và kiểm chứng lại N/G-ORB-1 trên cây post-fix trước khi chốt;
  nêu rõ cách xử lý khi W > 750 tick (lúc đó N = 2W và trần G-ORB-1 =
  1500 tách nhau: một cửa sổ 1500 < w < N sẽ fail G-ORB-1 dù watchdog
  chưa kịp can thiệp).

### 6.2 Cổng cứng G-ORB-1..G-ORB-7

| Cổng | Đánh giá |
|---|---|
| G-ORB-1: cửa sổ dài nhất mỗi seed ≤ số cổng §5.1 | Đo được bằng probe `probe-step5-stall3.ts` (tồn tại, đã đọc). Số tạm 900 tick (30 s): hợp lý cho taker gần, chật cho corner xa + chấn thương (xem R3). Cần chốt số TRƯỚC A/B theo §5.4 bước 1. ✅ đo được |
| G-ORB-2: `gk.test.ts:95` PASS | Đo được. **Nhưng đã PASS tại cf8a346** (suite rerun chỉ fail restarts.test.ts:46) — cổng này chỉ chống hồi quy, không chứng minh fix có tác dụng; bằng chứng chính là G-ORB-1/G-ORB-6 (xem R4). Test này trajectory-fragile (DIAG-STEP5-STALL §2.1) — pass ở seed 7 không đảm bảo không stall ở seed khác. ✅ đo được, yếu |
| G-ORB-3: 0 lần watchdog can thiệp | Đo được qua counter `watchdogInterventions`. **Không mâu thuẫn với watchdog là lưới an toàn**: 0 can thiệp là tiêu chí chấp nhận cho ORBIT-1 (không được che lỗi của ORBIT-1); watchdog chỉ là bảo hiểm cho cấu hình chưa thấy. Logic này đúng và thiết kế đã nói rõ. ✅ **NHƯNG mâu thuẫn với fallback (b) — xem F3.** |
| G-ORB-4: suite xanh trừ 2 fail đã biết (d3-gk + goal-kick floor) | ❌ **F2 (Cần sửa) — SAI DANH SÁCH.** Tại cf8a346, `qc-step7fix-suite-rerun.log`: **189 tests, 188 pass, 1 fail** — fail duy nhất là goal-kick floor (`restarts.test.ts:46`, "expected > 12 goal kicks across 4x1800s, got 7"). **d3-gk PASS** tại cf8a346 (không xuất hiện trong failing tests). Thiết kế đã mang danh sách fail từ bước 5 (2 d3-gk + gk:95) sang mà không kiểm lại tại cf8a346. Nguy hiểm: cổng như viết sẽ **cho một regression d3-gk mới lọt qua** với danh nghĩa "đã biết". Sửa thành: "trừ 1 fail đã biết (goal-kick floor, restarts.test.ts:46)". |
| G-ORB-5: không hồi quy cổng cứng P1 trong A/B 3 seed | Đo được qua A/B harness có sẵn (pass%, offsides, throw-in, save, lead, NOT_REACHED). **Thiếu chốt seed** — "A/B 3 seed" không nêu seed nào (xem R5). ✅ đo được, thiếu seed |
| G-ORB-6: seed 3, 5400 s, không cửa sổ nào > cổng | Đo được; đúng ca stall đã biết (DIAG-SHOT-DROP §3.7: max gap 50.760 tick từ tick 3780). ✅ |
| G-ORB-7 (thông tin): ball-in-play share / thời gian chết, flag nếu tăng > 5% | Đo được (metric "ball def%" đã dùng trong DIAG-STEP5-STALL §2.1; probe đếm tick theo trạng thái có sẵn). Ngưỡng 5% ≈ 270 s/trận — delta jog ước tính ~40–60 s/trận (chủ yếu corner, xem F5), nằm trong. ✅ đo được |

### 6.3 Mâu thuẫn F3 (Cần sửa)

**G-ORB-3 (0 can thiệp) ↔ fallback (b) §6.** Fallback (b) là "pivot
snap theo tốc độ góc (hướng (2), chỉ kích hoạt khi watchdog đã latch —
tức snap chỉ xảy ra sau N tick, không trong lối chơi thường)". Mọi lần
fallback (b) kích hoạt đều đi qua latch → `watchdogInterventions++`
→ G-ORB-3 fail theo định nghĩa. **Fallback (b) không bao giờ pass
được cổng như viết.** Phải định nghĩa lại trước khi cần tới fallback:
ví dụ tách counter (walk-latch vs snap), G-ORB-3 đổi thành "0 snap"
khi dùng fallback (b), hoặc ghi rõ fallback (b) đi kèm việc viết lại
G-ORB-3 và QC lại cổng đó.

### 6.4 Test mới T-ORB-1/2/3 — VIẾT ĐƯỢC NHƯ MÔ TẢ ✅ (với 2 lưu ý R6)

- Tiền lệ có sẵn: `engine/test/l8-accel-ramp.test.ts` T-L8-03c
  (`:476-503`) — test xác định chạy sim từng tick, đọc
  `sim.restartPending` (truy cập private qua `sim: any`), assert
  pickup trong ≤ 150 tick. Cùng pattern viết được T-ORB-1/2/3 mà
  **không sửa code production**. Các test khác cũng mutate trực tiếp
  `p.x/p.y/vCurr/headingCurr` (l8-accel-ramp.test.ts:54, 174, 349) —
  T-ORB-1 "đặt taker cách bóng 6,5 m, heading lệch 120°" làm được
  bằng cách này. ✅
- T-ORB-2 "ép pending kéo dài (đặt sinceTick lùi / taker không tới
  được)": `sinceTick` là field trên object `restartPending` (sau khi
  ORBIT-2 thêm) — test set lùi qua `sim: any` rồi step 1 tick là
  latch kích hoạt; assert effort walk + counter = 1 + restart hoàn
  tất. Viết được, không cần sửa production. ✅
- T-ORB-3: đối phương đúng điểm bóng → assert target cách điểm bóng
  đúng r+1. Lưu ý clamp: phải chọn spot xa biên, nếu không target bị
  clamp làm sai assert (xem R6). ✅
- **R6:** T-ORB-1 không chốt pace taker — test với taker pace thấp
  pass tầm thường mà không bao khe pace 17. Đề nghị dùng taker pace
  17 (xấu nhất) hoặc chạy 2 pace (14 + 17). T-ORB-1 bound 300 tick
  là dư dả: taker 6,5 m, lệch 120°, jog pace 14 cần ~1,5 s đi +
  ~1,3 s xoay ≈ dưới 100 tick.
- **R9:** §5.1 yêu cầu probe "ghi TẤT CẢ độ dài cửa sổ" nhưng
  `probe-step5-stall3.ts` hiện chỉ in top-5 — cần sửa probe (hoặc
  probe mới) để dump toàn bộ phân phối trước khi chốt số.

---

## 7. Đính chính C-01 (sàn goal-kick) — THIẾT KẾ KHÔNG MÂU THUẪN ✅

Đính chính QC bước 7: sàn goal-kick >12 hiệu chuẩn từ đo 26 trên engine
L5b+§1+§2 (trước P1, true positions, KHÔNG có defect F3); cây step-7 đo
27; engine fix đo 7; đề xuất sàn mới >5 (quyết (a), vòng riêng).

- DESIGN-ORBIT không câu nào đụng sàn goal-kick: §0 "hiệu chuẩn sàn
  goal-kick (quyết (a), vòng riêng)"; §4.4 "Không hiệu chuẩn sàn
  goal-kick (quyết (a) riêng); nếu fix orbit làm số goal-kick đổi, chỉ
  ghi nhận (§5.4)". ✅ Giữ đúng ranh giới.
- Xác nhận độc lập từ code test: `engine/test/restarts.test.ts:46-57`
  comment ghi rõ lịch sử hiệu chuẩn — "L5b+§1: 8/15/10/8 = 41;
  L5b+§1+§2: 0/10/6/10 = 26" và "assert a total floor (12 < 26
  measured)" — khớp đính chính C-01. ✅
- G-ORB-4 gọi fail goal-kick floor là "không liên quan orbit": đúng ở
  mức nguyên nhân (fail do F2+F3 chặn bóng ra sau cầu môn,
  DIAG-SHOT-DROP §3.6, không phải do orbit). Lưu ý nhỏ: fix orbit có
  thể làm số goal-kick ĐỔI (nhiều bóng sống hơn → nhiều sút hơn → nhiều
  GK hơn), nhưng hướng đổi đó chỉ có thể làm test dễ pass hơn, và
  thiết kế đã ghi "chỉ ghi nhận" — không mâu thuẫn. ✅

---

## 8. FINDINGS — PHÂN LOẠI

### Cần sửa (F1–F5) — sửa trong DESIGN-ORBIT.md rồi QC lại phần sửa

- **F1 — Bảng f(r) §2.2 sai 2 số (jog r=5, r=6).** Thiết kế: 1,527 /
  1,833. Tính lại đúng: **1,909 / 2,291** (thiết kế = 0,8× giá trị
  đúng). Kết luận f > 1 không đổi (mạnh hơn), nhưng bảng bằng chứng
  trung tâm phải sửa. Kèm theo: dải orbit sprint là [3, 5,24], không
  phải "~5,5".
- **F2 — G-ORB-4 sai danh sách fail đã biết.** Tại cf8a346 suite là
  188/189, fail duy nhất goal-kick floor (`restarts.test.ts:46`);
  **d3-gk đang PASS**. Thiết kế ghi "2 fail (d3-gk + goal-kick
  floor)" — sai, và cổng như viết sẽ cho regression d3-gk mới lọt qua.
  Sửa thành 1 fail đã biết (goal-kick floor).
- **F3 — Mâu thuẫn G-ORB-3 ↔ fallback (b) §6.** Fallback (b) (snap
  khi watchdog latch) luôn đếm 1 intervention → luôn fail G-ORB-3.
  Định nghĩa lại cổng/counter trước khi fallback (b) có thể được dùng.
- **F4 — Fallback (0,+1) của ORBIT-3 suy biến tại góc sân y=68.**
  Target clamp về đúng điểm bóng. Sửa thành hướng theo tâm sân
  (vd: `(sign(55−x), sign(34−y))` chuẩn hóa, hoặc `(0,+1)` nếu
  `y < 34` else `(0,−1)`).
- **F5 — "Taker là người gần nhất" sai với corner; chi phí tempo
  "~0,5 s" sai.** Corner taker chọn theo crossing cao nhất
  (`takeCorner`, `sim.ts:4540-4546`), không qua `nearestCandidateIndex`;
  goal-kick taker là GK. Chi phí thật: Yoro 6,5 m là **0,67 s** (không
  phải ~0,5 s); corner 40 m là **+4,1 s**, 100 m là **+9–23 s** mỗi
  quả. Sửa bảng §1.1 (taker theo từng loại restart) và tính lại chi
  phí tempo theo loại trong ma trận §3 (1).

### Khuyến nghị (R1–R9) — nên làm cùng lúc, không chặn

- **R1 — Bổ sung phân tích clamp biên sân vào §2** (QC đã phân tích:
  clamp làm vCurr giảm → f tăng + free pivot; giúp thoát, không duy
  trì stall) thay vì chỉ nêu là rủi ro lớn nhất ở §6.
- **R2 — Viết lại lập luận "tự thoát" §2.3** dựa trên cân bằng-đẩy-ra
  (vận tốc hướng tâm −1,25 m/s, thoát khe ~0,09 s) thay vì con số
  "~0,2 s" không có căn cứ (thực tế ~0,02 s với độ lệch nhỏ).
- **R3 — Bước 0 (§5.1): ghi phân phối theo từng loại restart** (đặc
  biệt corner) và kiểm chứng lại N/G-ORB-1 trên cây post-fix; nêu rõ
  xử lý khi W > 750 tick (N = 2W tách khỏi trần G-ORB-1 = 1500).
- **R4 — Ghi rõ baseline từng cổng §5.2:** G-ORB-2 đã xanh tại
  cf8a346 (chỉ chống hồi quy); bằng chứng chính là G-ORB-1/G-ORB-6.
- **R5 — Chốt seed cho G-ORB-5** (vd: 42/1/2 như A/B P1) trước khi
  chạy A/B.
- **R6 — T-ORB-1 dùng taker pace 17** (xấu nhất) hoặc 2 pace (14+17);
  T-ORB-3 chọn spot xa biên để tránh clamp làm sai assert r+1.
- **R7 — Chốt vị trí chèn branch watchdog trong `assignEffort`** (ngay
  trước Slice 2, sau loose-ball branch); ghi nhận interaction
  loose-ball branch (`:1477`) có thể cho taker sprint tối đa 60 tick
  đầu pending qua đường duy nhất injury → dropped-ball trong cửa sổ
  loose (xác suất ~1/25 trận, transient, không phá fix); cân nhắc
  clear `looseBall` trong `startRestart` làm hardening ngoài phạm vi.
- **R8 — Sửa "~5,5" thành "~5,2"** cho biên trên dải orbit sprint
  (f = 1 tại r = 5,24).
- **R9 — Probe bước 0 phải dump toàn bộ phân phối** (probe-step5-stall3.ts
  hiện chỉ in top-5).

### Không có finding Chặn

Hướng jog + watchdog đã chứng minh được bằng tính tay; không có lỗi
nền tảng nào. Các finding trên đều sửa được trong tài liệu thiết kế
mà không đổi hướng tiếp cận.

---

## 9. Kết luận báo về parent

- **Verdict: FAIL (có điều kiện) — chưa duyệt DESIGN-ORBIT.md để sang
  giai đoạn 2.** Sửa F1–F5, QC lại phần sửa, sau đó mở giai đoạn 2.
- Cái đúng (đã chứng minh): cơ học orbit §2.1; bảng sprint/walk và
  jog r=3; khe pace 17 (0,966 tại r=3, f=1 tại 3,11 m, tự thoát);
  fixture pace 17×2 / 16×3; verdict bác (2)/(3); watchdog walk phá
  orbit (f=4,08/3,51); đặc tả ORBIT-1/2 implement được (chỉ 1 nơi tạo
  pending); test T-ORB-1/2/3 viết được không cần sửa production;
  thiết kế giữ đúng ranh giới C-01 (không đụng sàn goal-kick).
- Cái sai phải sửa: 2 số bảng f(r) (F1); G-ORB-4 sai fail đã biết,
  d3-gk đang PASS (F2); G-ORB-3 mâu thuẫn fallback (b) (F3); fallback
  ORBIT-3 suy biến tại góc y=68 (F4); "taker gần nhất" + chi phí
  "~0,5 s" sai với corner (F5).
- Không chạy sim, không sửa code trong vòng QC này. Mọi số trong báo
  cáo này đều tính lại bằng tay từ code tại HEAD cf8a346 và đối chiếu
  với ORBIT-BRIEF / DIAG-STEP5-STALL / DIAG-SHOT-DROP.
