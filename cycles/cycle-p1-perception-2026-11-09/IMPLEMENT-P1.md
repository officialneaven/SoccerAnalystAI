# IMPLEMENT-P1 — P1 Perception, bước 1–7 (DESIGN-P1.md v4.1)

Branch `feat/p1-perception`, repo `~/workspace/SoccerAnalystAI`.
Thiết kế: `DESIGN-P1.md` v4.1 (QC vòng 4 PASS, 0 Chặn).
Trạng thái vòng: **☐ Not done** — bước 7 STOP ở cổng cứng (4 fail mới,
chẩn đoán ở `DIAG-STEP7.md`), A/B hoãn tới sau vòng orbit (lệnh ba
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
| 7 | P1-USE — perception trong quyết định (§6) | **☐ CHƯA COMMIT — STOP** | 189 test, 184 pass, **5 fail (4 mới)** — xem `DIAG-STEP7.md` |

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

## Bước 7 — P1-USE, đã implement, STOP ở cổng cứng (chưa commit)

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
3 seed, M1 0 wrong-flank frames). Falsification → STOP + chẩn đoán;
nghi phạm chính §6 → control branch `p1/true-score`.

## File tham chiếu

- Thiết kế: `DESIGN-P1.md` (v4.1). Chẩn đoán bước 6: `DIAG-STEP6-T678.md`
  + `RECAL-STEP6.md`. Chẩn đoán STOP bước 7: `DIAG-STEP7.md`.
- Probes: `probe-step5-*.ts`, `probe-step6-*.ts`, `probe-step7-use.ts`,
  `probe-step7-diag.ts`, `probe-step7-diag-gk.ts`.
- Logs (gitignore, không commit): `suite-step6.log`,
  `suite-step6-recal.log`, `suite-step7.log`.
- QC độc lập: `scratch-qc-p1-partial.md` (PASS 03:35),
  `scratch-qc-p1-step6.md` (PASS 07:29). QC bước 7 CHƯA chạy (parent lo).
