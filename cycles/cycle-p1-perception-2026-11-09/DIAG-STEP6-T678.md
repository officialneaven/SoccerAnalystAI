# DIAG-STEP6-T678 — P1 bước 6: 3 fail mới T6/T7/T8 (suite step 6)

Ngày: 2026-11-09. Trạng thái: **STOP theo cổng cứng** — không commit bước 6, không làm bước 7.
Branch `feat/p1-perception`, HEAD `5d9c940` + thay đổi bước 6 chưa commit
(`engine/src/sim.ts`, `engine/src/offball.ts`, `engine/test/p1-rec.test.ts` mới).

## 1. Kết quả suite bước 6

Log: `cycles/cycle-p1-perception-2026-11-09/suite-step6.log`.
**186 test, 182 pass, 4 fail.**

| Test | Kết quả bước 6 | Bước 5 |
|---|---|---|
| amend-D T6 (CB build-up run) | ✖ net −0.70 m, cần ∈ (0, 10.5] | ✔ |
| amend-D T7 (CB Progress run) | ✖ advance −1.56 m, cần ≥ 1 m | ✔ |
| amend-D T8 (GK sweep) | ✖ GK y=36.21, cần ty=30 | ✔ |
| d3-gk "no toGK attempt from the final third" | ✖ (đã biết) | ✖ (đã biết) |
| d3-gk "short own-third GK recycle survives" | ✔ | ✖ (đã biết) |
| gk.test.ts:95 (tín hiệu stall) | ✔ | ✖ (đã biết) |

5/5 test P1-REC mới pass. Probe bước 6: maxDisp 2.91–3.15 m (v10 control 34–43 m).

**Hai fail đã biết lật thành pass** (gk:95 và d3-gk recycle) — CHƯA kết luận stall
đã hết: cơ chế stall (turn-cap orbit, DIAG-STEP5-STALL.md) không hề bị đụng;
game flow đổi do chuyển động bước 6 nên cửa sổ restart/pickup đổi theo.
Chỉ ghi nhận là thay đổi trong tập fail đã biết, cần QC nhìn lại.

## 2. T6/T7 — cơ chế đã chứng minh (không phải phỏng đoán)

Probe: `probe-step6-t678.ts`. Control bước 5: bản sao engine tại `5d9c940`
(`git show 5d9c940:engine/src/{sim,offball,perception}.ts`, thư mục tạm
`/tmp/engine-step5`, ephemeral — tái tạo được từ commit).

| | Bước 6 (seed 1) | Bước 5 control (seed 1) |
|---|---|---|
| T6 storeEntryTick | **5** | null |
| T6 net | **−0.70 m** (= đúng số assert fail) | +9.17 m |
| T6 runKind@90 | m2 | m1 |
| T7 storeEntryTick | **5** | null |
| T7 advance | **−1.56 m** (= đúng số assert fail) | +3.98 m |
| T7 runKind | m2 | m1 |

Chi tiết bước 6: M1 leg vẫn bắn đúng ở tick 1 (dir +1.00, BuildUp/Progress
đúng role). Ở tick 5 — lần refresh store đầu tiên của micro-decide
(DESIGN-P1 §5(a)(i), carrier micro tick) — CB vào top-K store (DM ở
(ax+20, ay), CB ở (ax, ay): recycle 20 m sau lưng, thoáng, tự nhiên là
top-3). Từ đó luật chặn §5.0(2)(B) cắt M1 live, luật chặn sau nhánh M2
ngăn phát lại M1 → CB chạy M2 leg / SUPPORT (bóng ở sau lưng 20 m nên
SUPPORT kéo CB lùi) → net âm. maxOver T7 = −2.00 (không vượt line —
wall clamp vẫn làm việc; chỉ là CB không tiến).

**Engine làm đúng thiết kế.** Thiết kế yêu cầu refresh ở micro tick và
yêu cầu cắt M1 khi block holds. Test T6/T7 viết trước P1 với tiền điều
kiện P1 chỉ giữ ở ĐẦU cửa sổ ("CB ∉ store at window start", comment
trong test đã biết sẵn: "a stored CB runs M2 legs for the whole window
— QC-3 V3: m2 90/90, net −12.75 m — and T6 cannot see M1 at all").
Trước P1 store chỉ đổi ở decide nên giữ đầu cửa sổ là đủ; dưới P1
store đổi giữa cửa sổ.

**Vấn đề là mâu thuẫn ở tầng thiết kế, không phải bug engine:** P1-REC
(block) vs AMEND-D §3.6 (CB BuildUp/Progress chạy M1) — thiết kế không
có luật ưu tiên khi một cầu thủ VỪA là store member VỪA là runner theo
role. CB ở build-up gần như luôn là recycle option tự nhiên nên gần
như luôn top-K.

**Vì sao không tự hiệu chuẩn test rồi đi tiếp:** kéo P1 ra toàn cửa sổ
thì trên tập seed của test [1,2,42] KHÔNG còn cửa sổ sạch nào (seed 1,2
vào store tick 5; seed 42 đã trong store từ setup). Chú thích thuật ngữ
(QC-R-01): "cửa sổ sạch" ở đây nghĩa là sạch CẢ cửa sổ — test T6/T7 chỉ
định nghĩa clean ở ĐẦU cửa sổ (P1: CB ∉ store ở tick 1), nhưng store đổi
giữa cửa sổ (tick 5) nên cửa sổ không còn sạch theo nghĩa cả cửa sổ. Hiệu chuẩn thuần test
đòi đổi setup (hình học carrier/CB khác để CB không top-K) — tức đổi
cái T6/T7 đang đo. Đó là quyết định thuộc parent/design-QC, không phải
lựa chọn âm thầm của người implement.

Các hướng xử lý (để parent/QC chọn):
- (a) Hiệu chuẩn test: đổi setup T6/T7 để CB không phải top-K tự nhiên,
  hoặc đo M1 leg trước khi vào store thay vì net 90 tick.
- (b) Sửa thiết kế: miễn M1 run theo role BuildUp/Progress khỏi luật
  chặn, hoặc loại CB khỏi store, hoặc luật ưu tiên runner > receiver —
  cần vòng design-QC.
- (c) Chấp nhận T6/T7 bị P1-REC thay thế (AMEND-D §3.6 chết với store
  member) — cần ba/design-QC ký, không tự quyết.

## 3. T8 — cơ chế đã chứng minh (knock-on, không phải lỗi GK)

Trace bước 6 vs control bước 5 (cùng probe, cùng setup):

- Đường dribble của DM (Baleba) **giống hệt nhau**: ball (62.3,20.7) ở
  t=30 → (71.3,23.2) ở t=90 cả hai bản. RNG stream không đổi (refresh
  store không dùng RNG).
- Decide ở tick 90: bước 5 chuyền cho **Marcus Rashford** (bóng kết ở
  (81.7,14.5), y≈14.5 → ty=clamp(14.5,30,38)=30 → GK tới (1.50,30.00) ✔);
  bước 6 chuyền cho **Amad** (bóng kết ở (61.4,55.8), y≈55.8 → ty=38 →
  GK ở (1.61,36.21) đang đi về 38).
- Cơ chế sweep của GK **đúng ở cả hai bản**: gkSweepTicks đếm
  (300 bước 6 / 247 bước 5), x → 1.5, GK bám theo bóng. Chỉ target
  chuyền ở tick 90 đổi — vì vị trí/lead của receiver ở tick 90 đổi do
  chuyển động bước 6 (M2/HOLD thay cho M1). Đó là hiệu ứng hạ lưu hợp
  lệ, không phải lỗi GK.
- Test T8 assert một điểm cố định (1.5, 30) với giả định ngầm "bóng ở
  yên quanh y≈20 suốt 150 tick" — giả định này thuộc về đường chuyền
  của carrier, không thuộc về GK. Hướng hiệu chuẩn (nếu chọn): đóng
  băng bóng/carrier mỗi tick (test thuần GK), hoặc assert GK bám bóng
  thay vì điểm cố định.

## 4. Phát hiện ngoài thiết kế (ghi lại, không sửa trong P1)

**Stale runKind sau khi cap cạn (quirk có sẵn từ v10, không do P1 sinh
ra):** `issue()` với gate cap ≈ 0 (vd 0.0000469 m — cầu thủ đứng ngay
tại line) để lại `runKind="m1"` nhưng continuation (`dist < runCapM`)
không bao giờ bắn → label kẹt, cầu thủ đứng yên dưới HOLD. Luật chặn
P1 giữ label này lâu hơn (ngăn phát lại M1) cho tới khi đổi context.
Vô hại cho chuyển động (continuation predicate và episodeKey đều dùng
liveness, không dùng label) — test P1-REC live đã sửa lại để assert
liveness thay vì label. Nhưng `scorePassTargets` đọc `m.runKind` qua
`mLiveRun` nên một receiver đứng yên với stale run có thể bị chiếu
lead theo runDir cũ. Ghi lại cho vòng sau, ngoài phạm vi P1.

**Hiệu chuẩn bound B9 (đã ghi trong test):** bound chữ trong thiết kế
≤1.5 m + ~0.3 m = 1.8 m không đạt được cho displacement vật lý vì
không tính braking overshoot sau khi cắt (jog ~1.15 m, sprint ~2.4 m
từ vTop 9.45 × TAU_DEC 0.25 s). Test dùng 4.2 m = 1.5 cap + 0.3 lag +
2.4 braking sprint xấu nhất; đo thực tế max 3.15 m, còn ~1 m margin.
Đây là hiệu chuẩn có nguyên tắc, có bằng chứng (cùng mẫu với 4 lần
hiệu chuẩn bước 5), ghi lại để QC soi.

## 5. Kết luận và đề nghị

- Implementation bước 6 trung thành với DESIGN-P1 v4.1 (5/5 test P1-REC
  pass, probe cắt displacement ~10× so với v10).
- 3 fail mới không phải bug engine: T6/T7 là mâu thuẫn thiết kế
  (P1-REC vs AMEND-D §3.6, cần adjudication); T8 là giả định test
  về bóng đứng yên, bị phá bởi đổi target chuyền hợp lệ ở hạ lưu.
- Theo cổng cứng: **DỪNG tại đây. Không commit bước 6. Không làm bước 7.**
  Chờ parent/QC chọn hướng cho T6/T7/T8 (hiệu chuẩn test vs sửa thiết kế).
- Stall vẫn là defect đã biết, chưa sửa, chưa giấu; gk:95 lật sang pass
  là thay đổi cần QC nhìn lại, không phải bằng chứng stall đã hết.

## 6. Phụ lục QC (QC-R-04): stall trên cây bước 6

- QC re-run `probe-step5-stall.ts` (54.000 tick): control bước 5 seed 1 tái
  hiện đúng 49.498 tick restartPending; bước 6 chỉ còn **729 / 761 / 628**
  tick trên seed 1/2/42 (≤1,4% — trận sống, carrier ~35.900 tick).
- Stall KHÔNG phải đã sửa: diff bước 6 có 0 thay đổi TURN/turn-cap/
  restartPending/pickup; cấu hình kẹt chỉ không nảy sinh do flow đổi.
  Không kết luận stall hết.

## 7. Hiệu chuẩn hướng (a) + commit bước 6 (bổ sung 2026-11-09 ~20:00)

- Danny chọn hướng (a) HIỆU CHUẨN TEST (19:42 09/11). Chi tiết đầy đủ:
  `RECAL-STEP6.md` (probe `probe-step6-recal.ts`).
- T6/T7: assert (b) đo leg displacement tới store-entry stamp
  (`m2EntryX − x0`) khi CB vào store trong cửa sổ — bound (0, 1.5 m]
  (đo thực: T6 0.06 m, T7 0.02 m, entry tick 5, seeds 1,2); không vào
  store thì giữ assert gốc 90 tick. T6 recovery + degenerate không đổi.
- T8: assert tracking `ty_end = clamp(ballY, 30, 38)` thay vì điểm cố
  định (1.5, 30); cửa sổ 150 → 200 tick (arrival ~170 + 30 margin).
  T8 danger + shot không đổi.
- Suite sau hiệu chuẩn: **186 test, 185 pass, 1 fail** (chỉ d3-gk đã biết).
- Commit bước 6: `c697389` ("P1 step 6: P1-REC (§5 anticipation/block/cap/store
  refresh) + recalibration (a) T6/T7/T8; suite 185/186, only known d3-gk fail").
