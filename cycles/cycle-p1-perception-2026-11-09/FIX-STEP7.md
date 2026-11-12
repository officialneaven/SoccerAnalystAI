# Gói fix F1–F4 cho bước 7 (P1-USE) — đã chốt, 2026-11-11

Ba chốt gói fix 11/11 08:13. STOP bước 7 (suite 189 test, 184 pass, 5 fail:
4 mới F1–F4 + 1 d3-gk đã biết "no toGK") — chẩn đoán ở `DIAG-STEP7.md`
(đã đính chính QC-B-01/B-02 + R-01..R-04, commit `00d9a88`), QC độc lập
PASS 3/4 phân loại (`scratch-qc-p1-step7.md`).

## F1 — T6 leg bound theo pace (test-bound artifact)

- **Vấn đề:** entry dời tick 5 → 29 dưới scoring perceived; leg chạy đúng
  (dir +1,00, net90 +0,79) nhưng legNet 2,01 m vượt bound (0, 1,5 m] của
  hiệu chuẩn bước 6 (bound đó suy từ leg 4 tick).
- **Fix (`engine/test/amend-d.test.ts`, `t6Window` + assert T6):** bound
  (0, sprintCap × legTicks/30] — cap vật lý cứng cho ĐÚNG số tick leg
  chạy, ở tốc độ sprint của ĐÚNG CB đó. `legTicks = entryTick −
  firstM1Tick` (entry stamp lấy trước vòng movement của tick entry, nên
  leg chạy các tick firstM1Tick..entryTick−1); `sprintCapMS =
  sprintSpeedMS(pace, 100, false)` — cap ở năng lượng đầy (năng lượng
  thực chỉ làm cap thấp hơn, nên bound vẫn đúng).
- **Số đo:** de Ligt (pace 14) → 7,80 m/s × 28/30 = **7,28 m** (QC-R-01;
  8,82 m là bound trên cứng với cap pace-20). Đo thực legNet **2,01 m** ∈
  (0, 7,28 m] ✓.
- **Phạm vi:** chỉ T6. T7 giữ bound (0, 1,5 m] (entry vẫn tick 5, legAdv
  0,02 m — pass; công thức pace cho T7 sẽ cho 1,04 m, chặt hơn, nhưng
  T7 đang pass nên không đụng — ghi nhận, xem lại nếu entry của T7 dời).

## F2 — openness không tối đa khi opp BLANK (xung đột thiết kế §6 vs D3)

- **Vấn đề (cơ chế đã đính chính QC-B-01):** perceived inflation của
  outfielder — nearest-opp perceived 20,0 m vs thật 1,2 m → open 1,0 vs
  0,06; top 0,547 → 0,733, GK không đổi 0,467; GK BLANK chỉ 2,2% lần
  chấm own-third. "GK miễn penalty BLANK" đã loại (GK FRESH vẫn thua
  0,266 > 0,15).
- **Fix (`engine/src/sim.ts`, `nearestOpponentAtPerceived`):** hàm giờ trả
  thêm `blank` (nearest opp có phải BLANK fallback không); khi nearest
  là BLANK, khoảng cách hiệu dụng bị cap ở `BLANK_OPEN_CAP_M = 10 m` —
  midpoint của thang openness [0, 20] m → open ≤ 0,5. Unknown là
  half-open: không chắc bị kèm (0) cũng không chắc thoáng (1,0). Cap đặt
  TRONG hàm này nên cả hai nơi dùng đều xử lý giống nhau: scoring
  openness (`open = clamp(d/20, 0, 1)`) VÀ kick-time pressure
  (`targetPressure`). **Cap = 10 m là prior PROVISIONAL, không phải số
  đo** — chọn midpoint thang đo; nếu đo sau này cho thấy unknown nên
  khắt khe/hào phóng hơn thì hiệu chuẩn lại.
- **Số đo (probe `probe-step7-diag-gk.ts`, sau fix):**
  - toGK attempts: **1/1/1 mỗi seed** (trước: 0/0/0). Seed 42 có 1
    pass thành công own-third → test recycle pass.
  - A2 (DM carrier (30,34)): top 0,733 → **0,588** (AML → AMC);
    GK FRESH 0,467 → **0,292**, GK BLANK 0,317 → **0,142** — GK cũng
    mất 0,175 vì openness của chính nó bị cap (nearest opp tới lead
    của GK cũng BLANK). Gap A2 còn 0,296 (trước 0,266) — A2 là setup
    xấu nhất cho GK (DM có AMC/AML thoáng phía trước); trong trận thật
    recycle đã về 1/trận/seed nhờ các tình huống khác.
- **Follow-up đã biết (KHÔNG làm ở vòng này):** role prior — BLANK
  receiver vẫn lệch lên +10–27 m (AML 55→65, STC 53→80), thổi phồng
  relProg. Nếu recycle chưa đủ sau fix này, bước tiếp theo là role
  prior (không đẩy receiver quá xa), KHÔNG phải miễn penalty BLANK.

## F3 — clamp + decay vận tốc trong `estimatedPosition` (defect thật)

- **Vấn đề:** `estimatedPosition` ngoại suy tuyến tính `last + v·dt`
  không clamp sân, không decay vận tốc — track stale 5 s, vx=8, last
  (95,34) → estimate (135,34), C≈0,31 không blank, lead (155,7,34);
  tổng **17 lead ngoài sân** (seed 42: 6, seed 1: 5, seed 2: 6),
  leadY toàn cục −11,89…+70,06. Discount outLead −0,15 ĐÃ tồn tại
  trong scoring và đã trừ trong score 0,750 — không đủ, không phải
  chưa có (QC-R-03).
- **Fix (`engine/src/perception.ts`, `estimatedPosition` — giờ trả cả
  vận tốc decayed `{x, y, vx, vy}` và nhận thêm `velocityHalfLifeS`):**
  - **(a) Decay vận tốc theo half-life của chính track:** v(t) =
    v0·2^(−dt/H); vị trí là tích phân của vận tốc decay — effDt =
    (H/ln2)·(1 − 2^(−dt/H)) — thay vì v0·dt. H là half-life mà check
    confidence/BLANK dùng cho track đó: độ stale của kiến thức là một
    đại lượng, không phải hai. (Coupling PROVISIONAL — nếu đo cho thấy
    vận tốc stale nhanh/chậm hơn confidence thì tách hằng số riêng.)
    Tại dt=0 effDt=0; dt→∞ displacement bão hòa ở v0·H/ln2 thay vì
    tăng vô hạn.
  - **(b) Clamp vị trí vào sân [0,110]×[0,68]** — carrier biết ranh
    sân, vị trí perceived ngoài sân là kiến thức không thể có. Clamp
    ở ĐÂY (tại estimate), trước mọi tính lead/openness — không phải
    clamp post-hoc trên lead output (taper cấm).
  - `perceivedMate` giờ trả vận tốc DECAYED (`est.vx/vy`) — supersedes
    fix tự bắt ở bước 7 (lấy vận tốc thô từ track). Lead solver không
    còn được cho vay full-speed từ track stale.
  - **Thay đổi kèm (ghi rõ):** "near" (< 15 m, chọn half-life) giờ
    tính từ vị trí QUAN SÁT CUỐI (track.lastX/lastY), không phải từ
    prediction — prediction giờ phụ thuộc half-life nên tính near từ
    nó sẽ circular. Ảnh hưởng: hành vi isBlank ở biên 15 m có thể
    đổi nhẹ; suite 189 test là lưới bắt hồi quy.
- **Số đo:**
  - Unit (`perception.test.ts`, viết lại theo semantics mới + case F3):
    @1 s H=3 → (53,57, 32,21), vx 3,17 (linear cũ: (54, 32), vx 4);
    track stale 5 s vx=8 last (95,34) → **x=110 (clamp), vx≈2,52**
    (linear cũ: (135,34), vx 8).
  - Probe Part B (`probe-step7-fix-verify.ts`, sau fix): **0 lead
    ngoài sân** cả 3 seed (trước: 6/5/6 = 17); pass_failed 412/425/425.

## F4 — test injury suy openness qua delivery events = event-proxy v2 (test-proxy fragile)

- **Vấn đề:** injury tick 135000 seed 42 thiếu dropped_ball vì throw-in
  ở 134693 (307 tick trước, 7 tick ngoài cửa sổ 300 của test);
  `restartRestriction=throw_in` vẫn ACTIVE cuối tick 134999; handler
  skip đúng Law 8 (`sim.ts:2768`).
- **Fix (`engine/test/restarts.test.ts`):** bỏ cửa sổ 300 tick; test giờ
  mirror điều kiện của engine — một restart được coi là OPEN tại tick
  chấn thương nếu có restart event trước đó mà KHÔNG có delivery
  (pass/pass_failed/shot) nào trước tick chấn thương. Delivery CÙNG
  tick với chấn thương không đóng restart (restriction clear cuối tick,
  sau khi injury được xử lý). `possession_change`/`press`/`carry`
  không tính là delivery — đã kiểm chứng bằng probe
  (`scratch-check-delivery.ts`, seed 42: throw_in@1586 → pass_failed
  @1764; free_kick@16200 → pass_failed@16328; goal_kick@21632 →
  pass@21783).
- **Residual đã biết:** test dùng event-proxy, engine dùng state — event
  delivery là dấu hiệu quan sát được của restriction clearing. Edge chưa
  bao phủ: chấn thương trong lúc restart dropped_ball đang mở
  (dropped_ball không nằm trong 5 loại restart của test).

## Suite sau fix

- Chạy 1 (`suite-step7-fix.log`, 409 s): **189 test, 187 pass, 2 fail** —
  `p1-use.test.ts:46` P1-USE (i) + goal-kick test. 4 fail F1–F4 đều đã fix.
- **P1-USE (i) — test update, không phải engine:** test cũ assert estimate tuyến
  tính cũ (61,786 vs 62 kỳ vọng); F3 đổi semantics có chủ ý sang decayed. Đã
  update assert sang giá trị decayed (x 61,7858, vx 1,5874).
- **Goal-kick test — FAIL MỚI, cổng cứng STOP:** "expected > 12 goal kicks
  across 4x1800s, got 7". Chẩn đoán đầy đủ ở `DIAG-STEP7-FIX.md`: gói fix đạt
  mục tiêu trực tiếp (recycle 1/seed, 0 lead ngoài sân, pass-fail 41,7% →
  38,2% trên seed sống) nhưng sút giảm một nửa trên MỌI biến thể (21 → 11
  FIX / 13 F2-only / 13 F3-only); carrier vào final third nhiều hơn
  (36% → 41%) nhưng sút ít hơn — nguyên nhân gốc chưa cô lập; stall
  seed 3 là turn-cap orbit đã biết, lộ ra do trajectory divergence.
- Chạy 2 (`suite-step7-fix2.log`, 520 s) sau update P1-USE (i): **189 test,
  188 pass, 1 fail** — chỉ còn goal-kick test ("expected > 12 goal kicks
  across 4x1800s, got 7"). P1-USE (i) đã pass. Đây là trạng thái cuối của
  vòng fix: 4 fail F1–F4 đã fix, fail duy nhất còn lại là knock-on goal-kick.

## Trạng thái vòng

**☐ Not done — STOP tại cổng cứng.** Gói fix giữ ở working tree, CHƯA commit,
CHƯA merge, CHƯA A/B, CHƯA push, CHƯA deploy. Cần ba quyết một trong 4 hướng
ở `DIAG-STEP7-FIX.md` §5 (hiệu chuẩn lại sàn / chấp nhận sút giảm + chẩn đoán
riêng / sửa nhẹ F2,F3 / lùi gói fix). QC độc lập do parent sắp xếp sau khi ba quyết.
