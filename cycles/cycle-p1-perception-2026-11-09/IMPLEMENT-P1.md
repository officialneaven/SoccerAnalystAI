# IMPLEMENT-P1 — P1 Perception, bước 1–7 (DESIGN-P1.md v4.1)

Branch `feat/p1-perception`, repo `~/workspace/SoccerAnalystAI`.
Thiết kế: `DESIGN-P1.md` v4.1 (QC vòng 4 PASS, 0 Chặn).
Trạng thái vòng: **☐ Not done** — bước 7 + gói fix F1–F4 ĐÃ COMMIT
(`0ec19fd`, quyết định (b) của ba 19:38 11/11); suite 188/189, 1 fail
goal-kick được chấp nhận TẠM THỜI. Vòng chẩn đoán sút giảm đã chạy xong
(`DIAG-SHOT-DROP.md`): không có cơ chế sút — drop sút ở cửa sổ 1800 s là
artifact (seed 2 cold roll + seed 3 stall); goal-kick giảm là thật và đã cô
lập cơ chế (pass_failed → GK 23 → 1); sàn goal-kick cần hiệu chuẩn lại
(hướng (a), chờ ba chốt). A/B hoãn tới sau vòng orbit (lệnh ba
06:55 09/11). Không merge, không deploy, không push.

## Trạng thái từng bước

| Bước | Nội dung | Commit | Suite sau bước |
|---|---|---|---|
| 1 | M1 fix — ANCHORS DR/DL swap, anchorFor mirror x AND y (away), 6 fixture anchors | `ca7bf2f` | flank test 3/3, 0 frame sai cánh |
| 2 | P1-SUB — `perception.ts` substrate (pure) + unit | `3927d56` | unit 9/9 |
| 3 | SimPlayer fields (perception/intent/m2Entry) + scan tick + event hooks | `f11859e` | — |
| 4 | P1-CLK — async micro-decide clocks + persistent intent | `c42e37e` | — |
| 5 | P1-HOLD — DF/GK micro-move (§4a line shift + §4b GK depth) + T8 recalibration (window 90→150) | `6b6f354` | 181 test, 178 pass, 3 fail (2 d3-gk đã biết + `gk.test.ts:95` = stall thật) |
| 5-QC | Fix QC P1 partial (B-01/B-02/R-01/R-02/R-04 + stall probes) | `5d9c940` | QC độc lập PASS 03:35 |
| 6 | P1-REC (§5 anticipation/block/cap/store refresh) + hiệu chuẩn (a) T6/T7/T8 | `d6a4fdc` | 186 test, 185 pass, 1 fail (chỉ d3-gk đã biết) |
| 6-QC | Fix QC bước 6 (R-01..R-04) + ghi hash | `3f43a41`, `53b4417` | QC độc lập PASS 07:29 |
| 7 | P1-USE — perception trong quyết định (§6) | `0ec19fd` (gồm gói fix F1–F4, quyết (b) 11/11) | 189 test, 188 pass, **1 fail goal-kick (7 vs sàn >12, chấp nhận TẠM THỜI)** — xem `DIAG-STEP7-FIX.md` + `DIAG-SHOT-DROP.md`. **Hiệu chuẩn 2026-11-12 (ba chốt hướng (a), 21:12): sàn mới >5** (đo được 7, còn 2 kick headroom); assert đã đổi trong `engine/test/restarts.test.ts:46`. **Cập nhật 2026-11-13 08:44: sàn >5 FAIL trên cây post-orbit** (đo thực tế 5); ba chốt sàn **>4** (đo được 5, còn 1 kick headroom); assert đã đổi `> 12` → `> 4` |

## Bước 6 — đã xong (hướng (a) HIỆU CHUẨN TEST, ba chọn 19:42 09/11)

Chẩn đoán `DIAG-STEP6-T678.md` (QC PASS): T6/T7 là xung đột thiết kế
(CB vào top-K store tick 5 → luật chặn §5.0(2)(B) cắt M1 theo role
AMEND-D §3.6; M1 leg vẫn bắn đúng tick 1 dir +1,00); T8 là knock-on
(target chuyền tick 90 đổi Rashford → Amad, GK (1,61,36,21) thay vì
(1,50,30,00); test assert điểm cố định với giả định ngầm bóng quanh y≈20).
Hiệu chuẩn (`RECAL-STEP6.md`, probe `probe-step6-recal.ts`):
- T6/T7: assert (b) đo leg displacement tới store-entry stamp
  (`m2EntryX − x0`), bound (0, 1,5 m] (leg 4 tick, sprint cap 9,45 m/s ×
  4/30 s ≈ 1,26 m); không vào store thì giữ assert gốc 90 tick.
  Đo thực: T6 legNet 0,06 m, T7 legAdv 0,02 m, entry tick 5 (seeds 1, 2).
- T8: assert tracking `ty_end = clamp(ballY, 30, 38)` thay vì điểm cố
  định; cửa sổ 150 → 200 tick (arrival ~170 + 30 margin).
- Suite sau hiệu chuẩn: 186 test, 185 pass, 1 fail (chỉ d3-gk đã biết).

## Bước 7 — P1-USE, đã commit 0ec19fd (trước fix: STOP ở cổng cứng; 1 fail goal-kick chấp nhận tạm thời)

Implement theo DESIGN-P1 §6 (danh sách đóng), chỉ trong `engine/src/sim.ts`:
- **PERCEIVED inputs** trong `scorePassTargets`: vị trí/vận tốc receiver
  qua `perceivedMate` (track → `estimatedPosition`; BLANK → role prior
  `adjustedAnchor`, v=0, score −0,15 qua `applyBlankPenalty`); openness
  qua `nearestOpponentAtPerceived` (opp tracks của carrier; BLANK opp →
  role prior — mở rộng nhất quán với §6, xem ghi chú dưới).
- **TRUE inputs giữ nguyên**: vị trí carrier, locomotion state
  (`vCurr/vTop/tau`, live run), `nearestOpponent(c)` cho carrier
  pressure, offside check (`attackFrame` + second-last line), roleBonus.
- **Counters §6** (public, đọc sau `run()`): `perceivedScoreCount`,
  `perceivedErrorAtKick` (running mean |est − true| lúc kick),
  `perceivedErrorAtKickCount`, `blankFallbackCount`,
  `scanCountTotal`, `falseAwarePassNum/Den` (FAR (a) §8a — 2 launch
  `pass` có `targetPlayer` trong `decide()`, clearance không target
  loại ra), `falseAwareIntentNum/Den` (FAR (b) §8b — lúc micro-decide
  phát intent, ball-track C < 0,5). Tất cả gate `countStats` (decide
  path) trừ `scanCountTotal` và FAR (b) (micro-decide diagnostics theo
  cấu tạo). Không gọi RNG (R6).
- **Bug bắt được bởi test bước 7 (đã sửa)**: `estimatedPosition` chỉ
  trả `{x, y}` — bản đầu đọc `est.vx/est.vy` (= `undefined`) làm lead
  mất vận tốc perceived. Sửa: lấy vận tốc từ `track.vx/vy`. Probe trước
  fix: FAR pass 0,355 / mean err 3,13 m; sau fix: FAR pass 0,250 /
  mean err 2,30 m — số trước fix là sai, không dùng.
- **Test mới** `engine/test/p1-use.test.ts` 3/3 PASS: (i) perceivedMate
  trả stale estimate (62,20 từ last (60,20) + v 2 m/s × 1 s) và role
  prior khi BLANK; (ii) scorePassTargets với mọi mate BLANK →
  blankFallbackCount=10, targetEst = anchor của target; (iii) trận
  180 s seed 42 nối counters end-to-end.
- **Probe wiring** `probe-step7-use.ts` (seed 42, 180 s): perceivedScoreCount
  38, blankFallbackCount 78, perceivedErrorAtKick mean 2,30 m (n=36),
  FAR pass (a) 0,250 (9/36), FAR intent (b) 0,646 (12768/19770),
  scanCountTotal 1846, guardAdjustCount 0.
- **STOP**: suite 189 test, 184 pass, 5 fail — 4 mới. Chẩn đoán đầy đủ
  `DIAG-STEP7.md` (probe `probe-step7-diag.ts`,
  `probe-step7-diag-gk.ts`):
  - F1 T6: leg 2,01 m vượt bound (0, 1,5 m] — entry dời tick 5 → 29
    dưới scoring perceived; test-bound artifact, bound đúng theo
    legTicks: (0, 9,45×legTicks/30].
  - F2 GK recycle 0/3 seed — xung đột thiết kế §6 vs D3 (cơ chế chi phối:
    perceived inflation của outfielder, QC-B-01 — BLANK chỉ 2,2% lần
    chấm own-third; A2: GK BLANK 0,317 vs FRESH 0,467; top 0,547 →
    0,733; GK FRESH vẫn thua 0,266).
  - F3 pass_failed leadX ngoài sân (seed 42: 6, seed 1: 5, seed 2: 6 —
    tổng 17, QC-B-02) — defect thật:
    estimate stale ngoại suy ngoài sân (vd track 5 s, vx=8 → (135,34),
    C≈0,31 không blank, lead (155,7,34) — QC tái hiện độc lập
    (162,0, 34)); cần quyết thiết kế.
  - F4 injury tick 135000 seed 42 thiếu dropped_ball — test-proxy
    fragile: throw-in hold ≥307 tick (restriction active cuối 134999),
    ngoài cửa sổ 300 của test; handler đúng Law 8.
  - Cả 4 đều cần quyết hướng — không tự sửa ở vòng STOP.

## Bước 7 — gói fix F1–F4, ĐÃ COMMIT theo quyết định (b) của ba (19:38 11/11)

Commit `0ec19fd` (9 files, +785/−32): `engine/src/sim.ts`,
`engine/src/perception.ts`, `engine/test/amend-d.test.ts`,
`engine/test/perception.test.ts`, `engine/test/restarts.test.ts`,
`engine/test/p1-use.test.ts` (file này bắt buộc kèm theo — không có nó
commit không tái hiện được 189 test), `FIX-STEP7.md`, `DIAG-STEP7-FIX.md`,
`probe-step7-fix-verify.ts`. Message commit trung thực: suite 188/189, 1
fail goal-kick tạm chấp nhận theo (b), sút giảm mở vòng chẩn đoán riêng,
KHÔNG green_bug_free, KHÔNG Done. Suite xác nhận lại ngay trước commit:
188/189 (`suite-step7-fix3.log`, 408 s); `suite-step7-fix2.log` (520 s)
cho cùng kết quả. Cả hai log đều gitignore, không commit, giữ
trên disk như các log suite trước.

- F1: bound T6 theo pace (de Ligt sprint cap 7,28 m; leg 2,01 m pass).
- F2: `nearestOpponentAtPerceived` trả thêm flag `blank`; opp BLANK →
  effective distance cap `BLANK_OPEN_CAP_M = 10 m` (PROVISIONAL prior, không
  phải đo). Đo: toGK attempts 0/0/0 → 1/1/1 mỗi seed; A2 top 0,733 →
  0,588. Follow-up mở: role prior (BLANK receiver vẫn phồng +10–27 m).
- F3: `estimatedPosition` decay vận tốc (half-life) + clamp [0,110]×[0,68]
  tại estimate. Đo: 0 lead ngoài sân cả 3 seed (trước đó 17).
- F4: test bỏ cửa sổ 300 tick, mirror điều kiện engine (restart OPEN nếu có
  restart event trước injury mà không có delivery trước đó).
- Fail mới duy nhất: goal-kick test "expected > 12 goal kicks across
  4x1800s, got 7" (`DIAG-STEP7-FIX.md`).

## Sút giảm — vòng chẩn đoán riêng, ĐÃ XONG (`DIAG-SHOT-DROP.md`)

Mở theo quyết định (b), chỉ đo + chẩn đoán, không sửa code:

- **Sút giảm: BLANK (không có cơ chế).** 10 seed × 5400 s: sút 142 → 130
  (−8%, ~0,7σ), bàn 19 → 22, chuyền 6101 → 6475. "Giảm một nửa" ở cửa sổ
  1800 s (21 → 11) phân rã thành seed 2 cold roll + seed 3 stall lấp đầy
  cửa sổ FIX + nhiễu nhỏ cùng chiều. Exposure đều tăng/giữ: zone time
  +8–10%, canShoot-TRUE tại decide 432 → 484 (+12%), áp lực 1,02 m cả
  hai cây, carrier mix giống hệt; tỉ lệ nổ so với roll 4%/2% lệch ≤1,5σ
  từng nguồn; tempo skip = 0.
- **Goal-kick giảm: ĐÃ CÔ LẬP.** 10 seed × 5400 s: 120 → 71 (−41%),
  10/10 seed giảm (seed 7 gần như phẳng 14→13). Predecessor: sút → GK 38 → 34 (phẳng); pass_failed →
  GK 23 → 1 (toàn bộ drop). Cơ chế: F2 + F3 chặn bóng bay ra sau vạch
  cầu môn — đúng defect F3 sửa.
- **Sàn goal-kick cần hiệu chuẩn lại (hướng (a), chờ ba chốt).** Sàn >12
  hiệu chuẩn từ đo 26 trên engine L5b+§1+§2 (trước P1, true positions — không có defect F3); cây step-7 (có defect) đo 27. Phân phối engine fix:
  7 (cửa sổ test) / ~9,5 (quy từ 5400 s). Doc chẩn đoán không đặt sàn mới.
  **Đã chốt 2026-11-12 21:12: sàn mới >5** (đo được 7, còn 2 kick
  headroom, vẫn bắt sụt thảm về ~0–2); assert đã đổi trong
  `engine/test/restarts.test.ts:46`.
  **Cập nhật 2026-11-13 08:44: sàn >5 FAIL trên cây post-orbit** (đo thực tế
  5 — số 7 đo trên cây pre-orbit cf8a346, fix orbit làm mất 2 goal-kick);
  ba chốt sàn **>4** (đo được 5, còn 1 kick headroom); assert đã đổi
  `> 12` → `> 4`.
- Stall seed 3: gap 50.760 tick từ tick 3780, tự phá ~tick 54540 — chạy
  1800 s kết thúc trong stall, chạy 5400 s sống lại. Cơ chế phá stall
  thuộc vòng orbit, chưa xem.
- Probes: `probe-step7-shotdrop.ts` (1), `probe-step7-shotdrop2.ts` (2),
  `probe-step7-shotdrop3.ts` (3, phân loại nguồn sút),
  `probe-step7-shotdrop4.ts` (4, wrapper decide THẬT),
  `probe-step7-shotdrop5.ts` (5, 10 seed),
  `probe-step7-shotdrop-gk10.ts` + `probe-step7-shotdrop-gkcause.ts` (GK),
  `probe-step7-shotdrop-seed3dur.ts` +
  `probe-step7-shotdrop-seed3gap.ts` (stall seed 3). Cây step-7:
  `trees/step7-engine/` (rebuild 9/9 verified).

## Stall (turn-cap orbit) — defect đã biết, KHÔNG phải đã sửa

- Cơ chế (DIAG-STEP5-STALL.md + ORBIT-BRIEF.md): restart taker sprint
  5–7 m/s tới bóng chết với heading lệch ~120°; TURN_RATE ≈ 71°/s vs
  hướng-tới-bóng xoay ~74°/s ở r≈5 m → heading không bao giờ đuổi kịp
  (limit cycle). 3 lối thoát đã đóng trong code (pivot snap chỉ trong
  D_PIVOT 3 m; free pivot chỉ khi vCurr<0,5; vAllow ở d≈4–6 m vẫn
  5,7–6,9 m/s). Phụ: `retreatTarget` suy biến về d=0.
- Bằng chứng QC (re-run `probe-step5-stall.ts`, 54.000 tick): control
  bước 5 seed 1 = **49.498** tick restartPending; cây bước 6 chỉ
  **729 / 761 / 628** tick (seeds 1/2/42, ≤1,4% — trận sống,
  carrier ~35.900 tick). Diff bước 6 có 0 thay đổi TURN/turn-cap/
  restartPending/pickup — cấu hình kẹt chỉ không nảy sinh do flow đổi.
  **Stall KHÔNG phải đã sửa; không kết luận stall hết.** (gk.test.ts:95
  và d3-gk recycle lật sang PASS trên cây bước 6 cũng vậy — ghi nhận,
  không kết luận.)
- Vòng orbit-fix (thiết kế + implement) hoãn tới sau P1 theo lệnh ba;
  A/B hoãn tới sau vòng orbit. `ORBIT-BRIEF.md` có 4 hướng sửa + cổng
  đề xuất, CHƯA thiết kế/QC.

## Ghi chú đã biết (đưa vào theo yêu cầu)

(a) **WBL/WBR key `intent` trong episodeKey dù loop không đọc intent
của họ**: `episodeKey()` thêm nhánh `intent:<kind>` sau run, trước
anchor (DESIGN-P1 §3(g), QC-2 C19 + QC-3 R12) — nhánh kích hoạt cho
MỌI vị trí có intent sống, kể cả WBL/WBR; movement loop không đọc
intent của WBL/WBR (họ chạy theo run/anchor), nhưng key vẫn ghi
`intent:*` khi intent tồn tại. Đây là hành vi có chủ đích theo thiết
kế (key phản ánh trạng thái, không phải lệnh di chuyển) — không phải
bug, ghi lại để khỏi nhầm khi đọc log episodeKey.

(b) **guardAdjustCount = 0 trong probe 60 s**: đo lại ở probe bước 7
(180 s, seed 42): `guardAdjustCount = 0` — anti-freeze guard (§3(f))
chưa từng kích hoạt trong các probe chạy tới nay (guardActiveTicks /
guardStandTicks không đo ở probe này — không khẳng định). Không kết
luận guard thừa hay thiếu: guard chỉ kích hoạt khi intent hết hạn mà
cầu thủ vẫn đứng (điều kiện hiếm trong các trận probe); A/B 5 seed sẽ
cho số liệu thật. Ghi lại để QC/A-B đối chiếu.

## Mở rộng nhất quán với thiết kế (ghi rõ, không giấu)

- `nearestOpponentAtPerceived`: DESIGN-P1 §6 không quy định xử lý
  BLANK cho opp tracks. Implement áp cùng luật như receiver (BLANK →
  role prior `adjustedAnchor(o)`, không dùng tọa độ thật, không bỏ đối
  thủ khỏi openness — bỏ đi sẽ thổi phồng openness). Ghi trong comment
  code + ở đây để QC/design review.
- `perceivedMate` "near" cho half-life: estimated distance < 15 m
  (đúng định nghĩa §6), tính từ carrier tới estimated position.

## A/B — hoãn (lệnh ba 06:55 09/11)

Chưa chạy. Khi mở lại (sau vòng orbit + sau khi F1–F4 có quyết):
cổng §8 (pass% ≥ 75,6%, offsides ≤ 4,5, throw-in [4,12], save
[63,8%, 73,8%], mean lead ≤ 6,15 m, NOT_REACHED ≤ 12, suite foul-fields
PASS, suite goal-kick floor PASS; P1-only: stand% < 44,2% trung bình
3 seed, M1 0 wrong-flank frames). **Cổng goal-kick floor đã hiệu chuẩn
2026-11-12 (ba chốt hướng (a), 21:12): sàn mới >5/4×1800 s** (sàn cũ >12
hiệu chuẩn từ đo 26 trên engine L5b+§1+§2, trước P1, true positions —
không có defect F3; cây step-7 (có defect) đo 27; engine fix đo 7 pre-orbit
/ 5 post-orbit, ~9,5 quy 5400 s) — **cập nhật 2026-11-13 08:44: sàn >5 FAIL
trên cây post-orbit (đo 5), ba chốt sàn >4** (đo được 5, còn 1 kick
headroom); A/B dùng sàn mới này. Falsification → STOP +
chẩn đoán; nghi phạm chính §6 → control branch `p1/true-score`.

## File tham chiếu

- Thiết kế: `DESIGN-P1.md` (v4.1). Chẩn đoán bước 6: `DIAG-STEP6-T678.md`
  + `RECAL-STEP6.md`. Chẩn đoán STOP bước 7: `DIAG-STEP7.md`. Gói fix F1–F4:
  `FIX-STEP7.md` + `DIAG-STEP7-FIX.md`. Chẩn đoán sút giảm:
  `DIAG-SHOT-DROP.md`.
- Probes: `probe-step5-*.ts`, `probe-step6-*.ts`, `probe-step7-use.ts`,
  `probe-step7-diag.ts`, `probe-step7-diag-gk.ts`,
  `probe-step7-shotdrop*.ts` (vòng chẩn đoán sút giảm, probes 1–5 + GK +
  seed-3).
- Logs (gitignore, không commit): `suite-step6.log`,
  `suite-step6-recal.log`, `suite-step7.log`, `suite-step7-fix2.log`,
  `suite-step7-fix3.log` (188/189, xác nhận ngay trước commit `0ec19fd`).
- QC độc lập: `scratch-qc-p1-partial.md` (PASS 03:35),
  `scratch-qc-p1-step6.md` (PASS 07:29). QC bước 7 CHƯA chạy (parent lo).
