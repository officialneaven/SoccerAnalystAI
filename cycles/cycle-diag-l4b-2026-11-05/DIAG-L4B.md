# DIAG-L4B — 3 phép đo mới sau chẩn đoán L4

- **Vòng:** `cycle-diag-l4b-2026-11-05` (vòng đo, thuộc loop `loop-do-sua-do-2026-11-04`)
- **Ngày:** 2026-11-05
- **Trạng thái:** báo cáo đo — **không phải verdict vòng lặp, không tuyên bố Done, không green_bug_free**
- **Phạm vi:** CHỈ ĐO. Không sửa engine live, không sửa thiết kế, không triển khai fix.
- **Config mọi run (giống hệt L4):** fixture MU–Arsenal, 5400s, 30 ticks/s, seeds 42/1/2.
- **Engine live:** không chạm (xác minh cuối file).

## 0. Xác minh phương pháp (bắt buộc, như DIAG-L4)

Bản instrumented phải tái tạo đúng số L4/PRE từng chữ số trước khi tin số đo mới.

| Metric (3 seeds 42/1/2) | L4 (gốc) | L4b (bản đo) | PRE (gốc) | PREb (bản đo) |
|---|---|---|---|---|
| Offsides / trận | 39 / 41 / 34 | **39 / 41 / 34** | 7 / 4 / 5 | **7 / 4 / 5** |
| Throw-in / trận | 73 / 60 / 49 | **73 / 60 / 49** | 12 / 4 / 5 | **12 / 4 / 5** |
| Pass % | 0.681 / 0.681 / 0.710 | **0.681 / 0.681 / 0.710** | 0.756 / 0.793 / 0.777 | **0.756 / 0.793 / 0.777** |
| Passes | 631 / 655 / 645 | **631 / 655 / 645** | 830 / 867 / 814 | **830 / 867 / 814** |
| Pass failed | 295 / 307 / 264 | **295 / 307 / 264** | 268 / 226 / 234 | **268 / 226 / 234** |
| Goals | 5 / 2 / 3 | **5 / 2 / 3** | 0 / 2 / 2 | **0 / 2 / 2** |
| Shots | 22 / 21 / 39 | **22 / 21 / 39** | 19 / 27 / 24 | **19 / 27 / 24** |
| NOT_REACHED | 103 / 90 / 79 | **103 / 90 / 79** | 0 / 1 / 0 | **0 / 1 / 0** |
| INTERCEPTED | 26 / 34 / 24 | **26 / 34 / 24** | 52 / 51 / 64 | **52 / 51 / 64** |
| CONTROL_LOST | 48 / 61 / 43 | **48 / 61 / 43** | 110 / 83 / 82 | **110 / 83 / 82** |
| KICK_FAILED | 108 / 120 / 112 | **108 / 120 / 112** | 106 / 91 / 88 | **106 / 91 / 88** |
| OOB | 10 / 2 / 6 | **10 / 2 / 6** | 0 / 0 / 0 | **0 / 0 / 0** |

**Kết luận phương pháp: PASS cả 6 run.** Instrumentation chỉ thêm code ghi log (read-only); diff với scratch builds của DIAG-L4 chỉ toàn dòng thêm + 3 lệnh `issue()` được thêm 1 tham số nhãn branch (chỉ ghi vào bản ghi diag, hành vi giống hệt). Hai lần chạy (log v1 và log v2) đều tái tạo đúng từng chữ số.

**File:** script `diag-l4b.ts`, log chính thức `diag-l4b-v2.log` (77s, exit 0), log v1 `diag-l4b.log` (chỉ còn giá trị lưu trữ — xem §5 về 2 lỗi đã sửa), dữ liệu thô `diag-l4b-raw.json` (4,69 MB: toàn bộ offFlags, clearEvals, flights của 6 run).

---

## 1. M1 — Phân rã lỗi gate Attack: 69 cờ Attack (60,5% trong 114 cờ L4)

### 1.1 Classifier v2 — phân rã margin tại tick cờ

Mỗi cờ Attack được phân rã bằng đẳng thức đo tại **tick cờ** (tick `decide()` phát cờ):

```
dFlag = attackX_flag − secondLast_flag
      = runnerMove + lineDropToFlag − dIssue
```

trong đó `runnerMove` = quãng runner đã chạy từ lúc issue run, `lineDropToFlag` =
`slIssue − secondLast_flag` (line tụt bao nhiêu tới lúc cờ), `dIssue` = margin lúc
issue run. Đẳng thức này là hệ quả đại số trực tiếp — **đã kiểm chứng: margin +
dFlag = 0 cho cả 69/69 cờ, sai số lớn nhất 0,0** (tính lại từ `diag-l4b-raw.json`).

Phân loại (goalward):
- **A** (line-driven): `lineDropToFlag > dIssue` — chỉ line tụt đã đủ làm việt vị.
- **E1** (runner-driven): `runnerMove > dIssue` — chỉ runner chạy đã đủ vượt line.
  - `E1_CAP_OVERSHOOT`: vượt trong ≤2 tick sau issue (1 bước chân vượt cap).
  - `E1_RUNNER_CROSSED`: vượt sau 3–15 tick, không có line drop.
- **JOINT_BOTH_SUFFICIENT**: cả hai đều đủ một mình.
- **JOINT_NEITHER_ALONE**: không bên nào đủ một mình, tổng mới đủ.
- **C1** (retreat): retreat đã issue nhưng `covered < needed` (nghiêm ngặt, không dung sai).
- **C2** (retreat): retreat đã về đủ nhưng line tụt thêm > 0,05m.
- **B** (lateral tại line bị bỏ lại), **D** (reflect can thiệp): kiểm tra riêng.

**Lưu ý phương pháp quan trọng (sửa classifier v1):** v1 dùng `lineDrop` = giá trị
secondLast THẤP NHẤT trong suốt run (series lấy mẫu đầu tick). Line có thể tụt
nhất thời giữa run rồi hồi lại trước tick cờ — v1 đếm những lần tụt đó là nguyên
nhân dù chúng không tồn tại ở tick cờ. v2 dùng vị trí line **tại tick cờ**
(`flag.secondLast`, cuối tick `decide()`), là giá trị duy nhất có quan hệ nhân quả
với cờ. Series lấy mẫu đầu tick còn bỏ sót tới ~0,3m line di chuyển trong chính
tick cờ — đó là nguyên nhân 2 ca UNKNOWN của v1 và 5 cờ không có episode mở.

### 1.2 Kết quả (69 cờ Attack, gộp 3 seeds)

| Class | n | % | Ý nghĩa |
|---|---|---|---|
| **E1_CAP_OVERSHOOT** | **49** | **71,0%** | Runner vượt line trong 0–2 tick sau issue; cap siêu nhỏ (dIssue 0,02–0,27m), 1 bước (~0,14–0,39m) đã vượt line |
| **C1_RETREAT_TOO_SLOW** | **10** | **14,5%** | Retreat đã issue nhưng không về kịp: covered 0,22–0,61m so với needed 0,17–1,77m; cờ phát 0–5 tick sau issue |
| **E1_RUNNER_CROSSED** | **3** | **4,3%** | Runner chạy vượt line sau 3–15 tick, không line drop (dIssue 0,76–3,67m) |
| **JOINT_NEITHER_ALONE** | **3** | **4,3%** | Không bên nào đủ một mình; tổng line drop (0,11–0,20m) + runner move (0,13–0,25m) mới vượt dIssue (0,18–0,26m) |
| **JOINT_BOTH_SUFFICIENT** | **3** | **4,3%** | Cả line drop (0,05–0,15m) và runner move (0,11–0,15m) đều đủ một mình (dIssue chỉ 0,04–0,06m) |
| **C2_RETREAT_LINE_DROPPED_AGAIN** | **1** | **1,4%** | Retreat đã về đủ nhưng line tụt thêm 0,12m trong cùng tick |
| A_CONTINUATION | 0 | 0% | — |
| B / D / UNKNOWN | 0 | 0% | — |

Theo seed — 42: E1 16, E1-crossed 2, C1 4, C2 1, JOINT-neither 1 (tổng 24);
1: E1 21, JOINT-both 2, C1 2, JOINT-neither 1 (tổng 26);
2: E1 12, E1-crossed 1, C1 4, JOINT-both 1, JOINT-neither 1 (tổng 19).

Đối chiếu vai trò (114 cờ L4): Attack 69 (60,5%), Progress 44 (38,6%), BuildUp 1
(0,9%). Cross: Attack/m1 69, Progress/m1 43, Progress/m2 1, BuildUp/m1 1.
(Progress KHÔNG phân rã trong vòng này — phạm vi task chỉ Attack.)

### 1.3 Biên độ là sợi tóc — số đo nền

- **dIssue lúc issue run goalward (n=58): trung vị 0,08m**; 55/58 ≤ 0,30m; 56/58
  ≤ 1,0m; max 3,67m. Gate cấp run goalward từ vị trí trung bình chỉ **8cm**
  trước line.
- **|dFlag| lúc cờ (n=69): trung vị 0,09m**; 40/69 ≤ 0,10m; 62/69 ≤ 0,35m;
  max 1,5m. 58% số cờ phát ở biên ≤10cm.
- **Retreat (11 cờ):** needed 0,17–1,77m, covered 0,22–0,61m, cờ phát 0–5 tick
  sau khi retreat được issue. Retreat chạy ở jog (~0,15m/tick) nên về mặt cấu
  trúc không thể lấp khoảng 0,5–1,8m trong 0–5 tick.
- **2 ca v1-UNKNOWN đã giải quyết:**
  - Šeško, tick 104040 (seed 42) → **C2**: retreat covered 0,24m > needed
    0,17m, nhưng line tụt thêm 0,12m trong cùng tick, cờ phát ở d = −0,05m.
  - Havertz, tick 97920 (seed 1) → **C1**: retreat covered 0,24m < needed
    0,26m (thiếu 0,02m), cờ phát 1 tick sau issue ở d = −0,005m (5mm).
- **5 cờ không có episode mở** đều phân loại được dưới v2 (phân rã tại tick cờ
  không cần episode mở — line tụt trong chính tick cờ).

### 1.4 Kết luận M1 — gate Attack thiếu ở đâu

**Gate không thiếu ở "line tụt giữa run". Gate thiếu ở bước chân đầu tiên.**

- **52/69 (75,4%) là runner-driven crossings** (49 cap overshoot + 3 multi-tick):
  gate cấp khoảng cách chạy (capM = dIssue) nhưng **không bao giờ cấp độ dài
  một bước di chuyển (per-tick displacement)**. Với dIssue trung vị 0,08m và một
  bước jog ~0,15m/tick, runner việt vị ngay tick đầu tiên sau khi issue run.
- **6/69 (8,7%) là joint line+runner** — line có đóng góp, nhưng luôn đi kèm
  runner move; không có ca nào line tụt một mình gây cờ (A = 0).
- **11/69 (15,9%) là retreat không cứu được** — retreat chỉ là nỗ lực cứu hộ
  phát sau khi đã việt vị, với 0–5 tick thời gian; gốc rễ vẫn là E1 (không
  vượt line thì không cần retreat).
- **Sửa v1:** class A_CONTINUATION 30/69 (43,5%) của classifier v1 là **artefact
  của metric series-min**, không phải cơ chế. Line ĐÚNG là có tụt nhất thời giữa
  run (v1 đo 0,13–0,41m), nhưng những lần tụt đó hồi lại trước tick cờ và không
  gây cờ. Dưới phân rã tại tick cờ, A = 0. Số v1 không được trích dẫn nữa.

---

## 2. M2 — 4 đầu vào của shouldClear: clearance 14/4/5 → 74/63/49

### 2.1 Xác minh điều kiện từ code (throwin.ts, giống hệt ở cả 2 build)

```ts
shouldClear = BACK_LINE_POSITIONS.includes(position)          // (1) hậu vệ
  && attackX < CLEAR_DEFENSIVE_THIRD_X                        // (2) sân nhà (< 37)
  && !isRestartTaker                                          // (3) không phải người phát restart
  && nearestOppDist !== null                                  // (4) có đối thủ gần nhất
  && nearestOppDist < CLEAR_PRESS_DIST_M                      // (5) bị press gần (< 4m)
  && passProb < CLEAR_SHAKY_PASS_P                            // (6) best passProb < 0,80
```

Hằng số: `BACK_LINE_POSITIONS = [DC, DL, DR, WBL, WBR]`,
`CLEAR_DEFENSIVE_THIRD_X = 37`, `CLEAR_PRESS_DIST_M = 4`,
`CLEAR_SHAKY_PASS_P = 0.80`. L4 không chạm throwin.ts — rule giống hệt nhau;
chỉ **đầu vào** thay đổi.

Công thức passProb (sim.ts, đã xác minh): `clamp(0.94 + (passSkill/20)×0.15 +
(vision/20)×0.1 + (decisions/20)×0.05 + (energy−0.85)×0.3 + (chain−1)×0.3 −
passDist/200 − targetPressure×0.15 + typeBonus − turnPen) × relativeStrength,
[0.70, 0.96]`. passDist càng dài → passProb càng thấp (−passDist/200: chuyền
60m tốn −0,30 so với chuyền 24m tốn −0,12).

Call site: `decide()` (mỗi 90 tick, chỉ khi có target và không có cờ việt vị).
Mỗi lần đánh giá ghi lại cả 6 conjunct + passProb + passDist + targetPressure +
energy + kết quả.

### 2.2 Đối chiếu số lượng: clearance events vs shouldClear

| | L4 (3 seeds) | PRE (3 seeds) |
|---|---|---|
| Clearance **events** (abMetrics) | 74 / 63 / 49 = **186** | 14 / 4 / 5 = **23** |
| shouldClear = true (instrumentation) | 73 / 60 / 49 = **182** | 12 / 4 / 5 = **21** |
| Corner-cleared (emit riêng ở resolveCornerFlight) | 1 / 3 / 0 = **4** | 2 / 0 / 0 = **2** |

Số "clearance 74/63/49 vs 14/4/5" trong DIAG-L4 bao gồm cả corner clears.
**Vụ nổ clearance là do shouldClear: 21 → 182 (8,7×).** Corner clears
không đáng kể (4 vs 2).

### 2.3 Tỉ lệ từng đầu vào (gộp 3 seeds)

| Conjunct | L4 | PRE | Thay đổi |
|---|---|---|---|
| cBackLine (hậu vệ) | 0,232 | 0,150 | +8,2pp |
| cOwnThird (sân nhà) | 0,241 | 0,138 | +10,3pp |
| cNotRestart (không phải restart taker) | 0,879 | 0,975 | −9,6pp |
| cHasNear (có đối thủ gần nhất) | 1,000 | 1,000 | 0 (không bao giờ chặn) |
| cPressed (đối thủ < 4m) | 0,647 | 0,848 | −20,1pp |
| cShaky (passProb < 0,80) | 0,317 | 0,120 | +19,7pp |
| **P(clear) = nTrue/n** | **0,0611** (182/2980) | **0,0064** (21/3261) | **9,5×** |

### 2.4 Phân rã joint — thủ phạm là 2 đầu vào, không phải 1

P(clear) = P(C1∧C2) × P(C3|C1∧C2) × P(C5|C1∧C2∧C3) × P(C6|…∧C5)
(C4 luôn đúng nên loại khỏi tích; `factored` = tích này, khớp nTrue/n từng chữ số.)

| Yếu tố trong tích | L4 | PRE | Tỉ lệ L4/PRE |
|---|---|---|---|
| P(C1∧C2) — hậu vệ + sân nhà (n12) | 0,160 (476) | 0,081 (265) | **1,98×** |
| P(C3\|C1∧C2) — không phải restart taker | 0,769 | 0,947 | 0,81× (kìm hãm) |
| P(C5\|…) — bị press gần | 0,749 | 0,817 | 0,92× (kìm hãm) |
| P(C6\|…) — best pass shaky | 0,664 | 0,102 | **6,5×** |
| **Tích (= P(clear))** | **0,0611** | **0,0064** | **9,5×** |

Theo seed, pShaky|1235: L4 0,682 / 0,690 / 0,613 vs PRE 0,133 / 0,077 / 0,079 —
nhất quán cả 3 seeds. p12: L4 0,172 / 0,162 / 0,144 vs PRE 0,100 / 0,066 / 0,078.

**Thủ phạm #1 — passProb shaky (6,5×):** trong số hậu vệ sân nhà, không phải
restart taker, đang bị press, best pass bị shaky 66,4% thời gian ở L4 so với
10,2% ở PRE. Nguyên nhân theo dữ liệu: **passDist, không phải áp lực.**
Chuyền shaky dài trung bình 61,3m (L4) vs 49,4m (PRE); chuyền không shaky chỉ
24,4m vs 22,0m. targetPressure của chuyền shaky THẤP HƠN chuyền không shaky ở
cả 2 build (L4 0,406 vs 0,489; PRE 0,389 vs 0,568). Energy phẳng (0,891 vs
0,869). Cơ chế đo được: ở L4, target được chấm cao nhất thường là runner xa
phía trên (relProg thưởng lead tiến lên) → khoảng cách carrier→lead dài →
passProb thấp → shaky → clearance.

**Thủ phạm #2 — quyết định của hậu vệ sân nhà tăng gấp đôi (2×):** số lần đánh
giá bởi hậu vệ: DC 278 → 400 (+44%), DL 78 → 161 (+106%), DR 133 → 129
(phẳng); tổng 489 → 690. Tỉ lệ quyết định ở sân nhà: 13,8% → 24,1%. Số lần
đánh giá bởi GK cũng tăng 68 → 211 (3,1×). **Vì sao p12 tăng thì CHƯA đo
được** — phù hợp với nhiều turnover hơn (NOT_REACHED +~90/trận → bóng lỏng
hậu vệ nhặt ở sân nhà) và nhiều restart hơn (throw-in 73/60/49 vs 12/4/5),
nhưng tỉ lệ turnover-won vs restart chưa được đo; ghi là giả thuyết, không
phải kết luận.

**Hai yếu tố kìm hãm (đi ngược vụ nổ):** quyết định bởi restart taker tăng
(cNotRestart 97,5% → 87,9% — nhiều throw-in/việt vị tạo ra restart taker, và
rule loại restart taker khỏi clearance) và pressing giảm (cPressed 84,8% →
64,7%). **Vụ nổ KHÔNG phải do "pressing nhiều hơn" — pressing đã GIẢM.**

Tỉ lệ clearance khi đã là hậu vệ: L4 182/690 = **26,4%** vs PRE 21/489 =
**4,3%** (6×). Theo vị trí: DC 145/400 = 36,3% vs 20/278 = 7,2%; DL 17/161 =
10,6% vs 0/78 = 0%; DR 20/129 = 15,5% vs 1/133 = 0,8%. Mọi vị trí khác: 0
clearance ở cả 2 build — cổng hậu vệ hoạt động đúng thiết kế.

nearDist trung vị: L4 1,86m vs PRE 0,15m — carrier ở L4 ít bị press sát hơn
(receiver chạy vào khoảng trống; ở PRE receiver đứng yên tại anchor và marker
đứng sát). Đây là số đo, chưa phân rã cơ chế marking/pressing sâu hơn.

### 2.5 Kết luận M2

Vụ nổ clearance không phải do một đầu vào, không phải do pressing tăng, và
không phải do rule thay đổi (rule giống hệt nhau). Nó là **tích của hai thay
đổi do runs gây ra**: (a) best pass trở nên shaky gấp 6,5× vì target tốt nhất
nằm xa phía trên (passDist dài); (b) số quyết định của hậu vệ ở sân nhà tăng
gấp đôi. Hai yếu tố kìm hãm (nhiều restart taker hơn, pressing ít hơn) đã làm
giảm bớt vụ nổ — nếu không có chúng, tỉ lệ còn cao hơn 9,5×.

---

## 3. M3 — Cơ chế NOT_REACHED ở khâu arrival (PRE 0/1/0 → L4 103/90/79)

### 3.1 (a) Flight branch có đưa receiver về lead point không? — CÓ, 100%

2.798 pass flights, 164.309 flight ticks, **offLead = 0 tick (0,0000)**,
runIssuedDuringFlight = 0, overrides = {} (không GK/loose/restart/wall override
nào). Trong mọi tick của mọi flight, target của receiver = lead point.
**GK flights = 0** (không chuyền nào nhắm GK — nhất quán với toGK = 0).
Flight branch (sim.ts:1237) không phải vấn đề.

### 3.2 (b) Phân rã NOT_REACHED theo nguyên nhân đo được (272 ca)

Tiêu chí phân loại (vJog tính bằng **m/s** — xem §5 về lỗi đơn vị v1):
- `vNeed` = (khoảng cách từ vị trí receiver lúc kick tới vị trí bóng lúc
  resolve − 3m CONTROL_RADIUS) / thời gian bay.
- `vJog` = tốc độ jog từ pace/energy (movePlayer, ×30 ticks/s).
- `vSprint` = 1,8 × vJog.
- UNREACHABLE_EVEN_SPRINT: vNeed > vSprint. UNREACHABLE_AT_JOG: vJog < vNeed
  ≤ vSprint. DIVERTED: target ≠ lead > 25% số tick bay. WRONG_DIRECTION:
  độ dời dọc hướng tới bóng < 0,5. TOO_SLOW: path < 90% quãng cần dù vNeed ≤
  vJog. Còn lại = UNKNOWN.

| Class | n | % | Đặc điểm |
|---|---|---|---|
| **UNREACHABLE_AT_JOG** | **166** | **61,0%** | vNeed 4,4–8,2 m/s vs jog 4,3–4,7; sprint đã tới được |
| **UNREACHABLE_EVEN_SPRINT** | **93** | **34,2%** | vNeed 12–13,5 m/s vs sprint 7,7–8,6; flight ngắn (0,3–0,5s, passDist 7–11m, dist0 5–8m) |
| **UNKNOWN** | **13** | **4,8%** | Tới được ở jog, đúng hướng, đủ nhanh — nhưng recvDist 3,01–3,21m (chỉ 0,01–0,21m ngoài CONTROL_RADIUS 3,0m): trượt trong gang tấc |
| DIVERTED | 0 | 0% | — |
| WRONG_DIRECTION | 0 | 0% | — |
| TOO_SLOW | 0 | 0% | — |

Theo seed — 42: AT_JOG 62, EVEN_SPRINT 36, UNKNOWN 5 (103); 1: 52 / 31 / 7
(90); 2: 52 / 26 / 1 (79).

**Nhóm đối chứng (SUCCESS): 0/1.931 lần nhận bóng thành công cần tốc độ hơn
jog** (0/631, 0/655, 0/645). Phân tách sắc nét: mọi lần nhận thành công đều
tới được ở jog; **259/272 (95,2%) NOT_REACHED cần hơn jog.**

**vKick > vJog ở 272/272 ca:** mọi receiver NOT_REACHED đều đang chạy nhanh hơn
jog lúc kick (vKick 4,31–8,6 m/s). Tất cả đều đang trên run m1/m2 lúc kick.

**Effort trong flight: sprint 0 tick trong mọi ca kiểm tra** — receiver chỉ jog
suốt flight (`assignEffort` cho receiver trong flight chỉ jog, không bao giờ
sprint).

**Bóng bay đúng giờ:** trung vị tFlight/travelTime = 1,05–1,07 (travelTime =
passDist/20, passDist = khoảng cách carrier→lead); resolve sớm (<0,8) chỉ
15/272 (5,5%); resolve muộn (>1,2) 0. Bóng không phải vấn đề.

### 3.3 Cơ chế — lead giả định sprinter, receiver chỉ jog

`computeLeadPoint` lấy vận tốc HIỆN TẠI của receiver lúc kick — với runner đó
là vận tốc sprint (7–8,6 m/s) — và chiếu hết travelTime: lead = pos + v ×
travelTime, dist0 = 5–26m. Nhưng trong flight receiver chỉ jog (~4,3–4,8 m/s).
Khoảng cách cần lấp (dist0 − 3m) trong thời gian bay tFlight đòi hỏi tốc độ
cao hơn jog ở 95,2% ca.

Cơ chế con (UNREACHABLE_EVEN_SPRINT, 34,2%): khi receiver chạy VỀ PHÍA carrier,
lead nằm gần carrier hơn chính receiver, nên bóng bay tới lead (passDist/20)
nhanh hơn travelTime mà lead được tính theo (khoảng cách carrier→receiver / 20)
— receiver còn ít thời gian hơn cả giả định của công thức lead. Ví dụ Šeško
tick 900: travelTime ngầm 0,9s (dist0 7,8m ở 8,6 m/s) nhưng passDist 10,79m →
bóng tới sau 0,54s; receiver đi được 2,4m trong 0,5s, kết thúc cách bóng 7,0m
(cần 12,66 m/s).

### 3.4 Kết luận M3

NOT_REACHED đến chủ yếu từ **thiếu hụt tốc độ giữa giả định của lead
(sprint sustained) và effort thực trong flight (chỉ jog): 259/272 (95,2%)**.
Flight branch đúng, lead target đúng, thời gian bay của bóng đúng — chỉ
effort assignment là lệch. 13 ca còn lại (4,8%) là trượt trong gang tấc
(0,01–0,21m ngoài bán kính control).

---

## 4. Gốc chung của cả 3 phép đo

Một gốc nuôi cả M1 và M3: **vận tốc run lúc kick/decide (sprint, 7–8,6 m/s)
được dùng để chiếu tương lai (lead point, gate cap), nhưng hành vi thực thi
gần line / trong flight chỉ chạy ở jog (~4,3–4,8 m/s) và không có bảo vệ ở
mức từng bước.** Engine lập kế hoạch cho sprinter nhưng thi hành như jogger.
M2 là hệ quả hạ nguồn của cùng runs đó: runner kéo target tốt nhất ra xa phía
trên (passDist dài → passProb shaky) và tạo thêm sở hữu bóng ở sân nhà
(turnover + restart).

## 5. Sửa chữa trung thực — những gì đã sai ở lần đo đầu và đã sửa

Báo cáo này dùng **log v2** (`diag-l4b-v2.log`). Lần đo đầu (`diag-l4b.log`)
có 2 lỗi, cả hai đều đã sửa và chạy lại (phương pháp xác minh lại PASS cả 6 run):

1. **M3 v1 vô hiệu — lỗi đơn vị + vị trí bóng sai.** (a) `vJog` tính bằng
   m/tick thay vì m/s (thiếu ×30) nên gần như mọi ca trông như
   UNREACHABLE_EVEN_SPRINT. (b) `ballX/ballY` trong flight record được đọc
   SAU `changePossession` — hàm này snap bóng về vị trí carrier mới
   (`this.ballX = this.carrier.x`), và nhánh SUCCESS snap bóng về receiver —
   nên vị trí resolve ghi được là vị trí carrier/receiver mới, không phải vị
   trí bóng lúc resolve. Đã sửa: chụp vị trí bóng ở đầu `resolvePassFlight`
   (trước mọi mutation) và truyền tường minh vào finalize; `vJog` ×30 ra m/s. Số M3
   v1 không được trích dẫn.
2. **M1 v1 → v2 — artefact metric.** Class A_CONTINUATION 30/69 của v1 dùng
   line drop thấp nhất trong run (series-min); v2 dùng phân rã margin tại
   tick cờ, A = 0. Số v1 không được trích dẫn (xem §1.1/§1.4).
3. **Lỗi dấu trong check nhất quán của log v2** (`marginCheck.errGt005: 55`):
   công thức check viết `margin − dFlag`; đẳng thức đúng là `margin = −dFlag`
   nên check phải là `margin + dFlag ≈ 0`. Tính lại từ dữ liệu thô: **0/69 cờ
   vượt 0,05; sai số lớn nhất 0,0**. Script đã sửa dòng này; phân loại không
   bao giờ dùng dFlag nên không bị ảnh hưởng.

## 6. Giới hạn

- 3 seeds (42/1/2), một fixture (MU–Arsenal), trận 5400s. Chẩn đoán cơ chế,
  không phải verdict vòng lặp; **không thay đổi cổng §7**.
- M1 chỉ phân rã cờ **Attack** (69/114); cờ Progress (44) chưa phân rã.
- Cơ chế tăng p12 trong M2 (turnover-won vs restart) chưa đo — chỉ ghi giả
  thuyết có cơ sở.
- 13 ca UNKNOWN của M3 (trượt 0,01–0,21m ngoài bán kính control) chưa phân rã
  hình học resolve sâu hơn (arrival radius 2m).
- Mọi số trong báo cáo này là số đo trên 3 seeds cố định; không ngoại suy ra
  fixture hay seed khác.

## 7. Files

- `DIAG-L4B.md` (file này)
- `diag-l4b.ts` — script đo (đã sửa 2 lỗi §5 + classifier v2 + joint M2 + dump thô)
- `diag-l4b-v2.log` — log chính thức (41.533 bytes; verify 6/6 ok)
- `diag-l4b.log` — log v1 (33.341 bytes; lưu trữ — M1/M3 trong đó đã bị thay thế)
- `diag-l4b-raw.json` — dữ liệu thô 6 run (4.692.004 bytes: offFlags, clearEvals, flights)
- `scratch-l4b/` — build L4 + instrumentation (chỉ đo, không đổi logic)
- `scratch-preb/` — build PRE + instrumentation shouldClear
- `CYCLE.md` — task vòng này

## 8. Xác minh engine live không chạm

- `engine/src/sim.ts`, `pass.ts` mtime 2026-11-05 04:53 (thời điểm revert L4);
  `gk.ts` 2026-11-01 12:28, `types.ts` 2026-11-01 12:10 — tất cả đều trước
  vòng này (bắt đầu 2026-11-05 ~20:13); không file engine live nào bị chạm
  trong vòng này. `grep attackRunGate engine/src/` = 0.
- Mọi run trong vòng này dùng bản sao scratch trong thư mục vòng này.
