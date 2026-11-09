# QC độc lập — chẩn đoán bước 6 vòng P1 Perception (DIAG-STEP6-T678)

Ngày: 2026-11-09. Phạm vi: QC chẩn đoán (không phải QC thiết kế — DESIGN-P1.md v4.1 đã PASS vòng 4).
Branch `feat/p1-perception`, HEAD `5d9c940`. Bước 6 CHƯA commit.
Báo cáo được kiểm chứng: `DIAG-STEP6-T678.md` (135 dòng) + `probe-step6-t678.ts` + `suite-step6.log`.
Phương pháp: lệnh/grep/re-run trên disk, không tin lời báo cáo. Không sửa code, không sửa file vòng, không commit/merge/deploy/push.

## Verdict tổng thể: PASS — chẩn đoán đứng trên cả 7 mục kiểm chứng

- (1) Repo + suite: đúng HEAD, bước 6 chưa commit, suite 186/182/4 đúng số node in ra; 5/5 test P1-REC pass thật.
- (2) T6/T7: cơ chế đã chứng minh bằng re-run độc lập trên cả hai cây (bước 6 + control bước 5): CB vào store tick 5, luật chặn §5.0(2)(B) cắt M1 live, thiết kế không có luật ưu tiên — mâu thuẫn tầng thiết kế, không phải bug engine.
- (3) T8: knock-on đã chứng minh — đường dribble giống hệt, chỉ target chuyền ở tick 90 đổi (Rashford → Amad), cơ chế sweep GK đúng cả hai bản.
- (4) Hai flip (gk:95, d3-gk recycle) pass thật; coordinator KHÔNG kết luận stall đã hết là đúng — diff bước 6 không đụng cơ chế stall, và QC đo thêm: stall không biểu hiện trên cả 3 seed bước 6 (restartPending ≤ 761 tick) nhưng cơ chế orbit vẫn còn nguyên trong code.
- (5) Stale runKind: đúng code (`issue()` set label không cần cap > 0; continuation đòi `dist < runCapM`; `scorePassTargets` đọc `m.runKind` qua `mLiveRun`).
- (6) Bound B9: 4,2 m đúng công thức 1,5 + 0,3 + 2,4; đo thực tế re-run khớp từng số (max 2,91–3,15 m; v10 control 34–43 m).
- (7) Ba hướng xử lý: (a) khả thi, rẻ nhất; (b) khả thi nhưng rủi ro nhất cho tính toàn vẹn P1-REC, bắt buộc vòng design-QC; (c) khả thi, rẻ, nhưng mất coverage AMEND-D §3.6 và không sửa T8. Chi tiết ở §7.

**Findings: 0 Chặn, 0 Cần sửa, 4 Khuyến nghị** (xem §8). Không có finding nào đổi kết luận STOP.

## 1. Trạng thái repo + suite

- `git log --oneline -3`: HEAD đúng `5d9c940` ("P1 QC fixes…"), branch `feat/p1-perception`.
- `git status --short`: bước 6 chưa commit — `M engine/src/sim.ts`, `M engine/src/offball.ts`, `?? engine/test/p1-rec.test.ts` (mới). Các file dirty khác (`cycles/FC27-MECHANISMS-QUEUE.md`, `modern-football/*`, các cycle khác) là tồn dư từ trước, không thuộc bước 6.
- `git diff --stat engine/`: sim.ts 565 dòng (+391/−174), offball.ts +1 dòng (`M2_ANTICIPATION_CAP_M = 1.5`).
- Suite log — node tự in (dòng 193–198): `tests 186, suites 3, pass 182, fail 4, cancelled 0, skipped 0, duration_ms 401922`. Khớp đúng báo cáo.
- 4 fail duy nhất (log dòng 202+): T6, T7, T8 + d3-gk "no toGK attempt from the final third". Assert khớp đúng số báo cáo:
  - `suite-step6.log:206` — `net attack displacement -0.70 m must be in (0, 10.5 m]`
  - `suite-step6.log:224` — `CB must actually run forward, advance -1.56 m`
  - `suite-step6.log:242` — `GK must shuffle to ty=30, y=36.21 (started 34.00)`
- 5/5 test P1-REC pass thật trong log: B9(A), B9(B), B9 live, B10, B9 fallback (đều `✔`).
- Ghi chú đếm (không phải finding): đếm thô dòng `✔` được 185, hơn pass 182 là 3 — do node in thêm 12 dòng subtest thụt đầu dòng (12 dòng `  ✔`); số có thẩm quyền là summary node tự in (186/182/4), khớp báo cáo.

## 2. T6/T7 — cơ chế đã chứng minh (re-run độc lập, hai cây)

Chạy `node probe-step6-t678.ts <engineRoot>` trên cây bước 6 (hiện tại) và control bước 5
(`git archive 5d9c940 engine` → `/tmp/qc-step5/engine`, ephemeral). Kết quả khớp báo cáo từng số:

| | Bước 6 (QC re-run) | Bước 5 control (QC re-run) | Báo cáo |
|---|---|---|---|
| T6 seed 1 storeEntryTick | 5 | null | 5 / null |
| T6 seed 1 net | −0.70 m | +9.17 m | −0.70 / +9.17 |
| T6 seed 2 | = seed 1 (storeEntryTick 5, net −0.70) | = seed 1 | — |
| T6 seed 42 | inStore từ setup, net −0.37 | inStore từ setup, net −10.69 | "đã trong store từ setup" |
| T6 firstM1Tick / dir / role1 | 1 / +1.00 / BuildUp | 1 / +1.00 / BuildUp | tick 1, dir +1.00, BuildUp |
| T6 runKind@90 | m2 | m1 | m2 / m1 |
| T7 seed 1 storeEntryTick | 5 | null | 5 / null |
| T7 seed 1 advance | −1.56 m | +3.98 m | −1.56 / +3.98 |
| T7 maxOver | −2.00 | −1.09 | −2.00 |
| T7 seed 42 | skipped at setup (cbInStore) | skipped at setup | skipped |

(a) **CB vào top-K store ở tick 5 — ĐÚNG.** Đường code: micro-decide refresh ở
`engine/src/sim.ts:1981-1982` (`scorePassTargets` → `updateAnticipation` →
`buildAnticipationStore`); cả hai chỗ gán store (`decide()` :3281 và micro-refresh :1982)
đều qua helper `updateAnticipation` (`sim.ts:692-698`). Store là top-K với
`M2_TOP_K = 3` (`engine/src/offball.ts:23`) — đúng "top-3" trong báo cáo.
Hình học T6 (DM ở (ax+20, ay), CB ở (ax, ay): recycle 20 m sau lưng, thoáng) làm CB
tự nhiên vào top-3 — hợp lý, không phải sắp xếp ép buộc.

(b) **Luật chặn §5.0(2)(B) cắt M1 live — ĐÚNG, và thiết kế không có luật ưu tiên.**
`DESIGN-P1.md:169` — "(B) Kiểm tra chặn TRƯỚC continuation (trong `currentRun`, trước
:604-606): nếu `p.runKind === "m1"` VÀ `m2BlockHolds(p)` → KHÔNG trả về live run, fall
through xuống nhánh M2". Cùng §5.0 còn (A) hủy live M1 lúc vào store (:168) và luật chặn
M1 sau nhánh M2 (:174). Grep toàn `DESIGN-P1.md` cho `ưu tiên|priority|miễn|exempt|ngoại
trừ|§3.6|AMEND-D` — không có luật nào miễn M1 chạy theo role BuildUp/Progress khỏi
luật chặn, không có luật "runner > receiver". Carve-out duy nhất là press-escape
(§5(a)(ii), `DESIGN-P1.md:177`: M1 issue qua đường `pressedNoLane`/`lineOk` refusal
không bị cap bound trực tiếp — chỉ bị (B) cắt khi `distFromEntry ≥ 1,5 m`) — đó là
đường issue-time khác, không phải M1 theo role. Kết luận "mâu thuẫn tầng thiết kế" đứng.

(c) **Số đo — ĐÚNG từng số** (bảng trên; T6/T7 re-run hai cây khớp báo cáo 100%).

(d) **"Không còn cửa sổ sạch trên seed [1,2,42]" — ĐÚNG theo nghĩa cửa sổ cả 90 tick
không store, cần một câu làm rõ thuật ngữ (QC-R-01).** Probe: seed 1,2 vào store tick 5;
seed 42 trong store từ setup — không còn cửa sổ nào CB đứng ngoài store suốt 90 tick.
Lưu ý: test T6/T7 tự định nghĩa "clean" chỉ ở ĐẦU cửa sổ (P1: `CB ∉ store at window
start`, `engine/test/amend-d.test.ts:162-164`; seed 1,2 clean theo định nghĩa này rồi
mới fail assert). Báo cáo dùng "cửa sổ sạch" theo nghĩa mạnh hơn (cả cửa sổ) — nội dung
đúng, chỉ cần ghi rõ để người đọc sau khỏi lẫn với P1 của test.

Bổ sung: T6 recovery và T6 degenerate vẫn `✔` trong log bước 6 — fail chỉ ở T6 chính,
phù hợp với chẩn đoán fail theo hình học/store-membership chứ không phải M1 gãy toàn cục
(QC không suy diễn thêm lý do hai test kia pass vì probe không đo cbDx=10/5).

## 3. T8 — knock-on, cơ chế GK đúng (re-run hai cây)

Cùng probe, cùng setup, hai cây:

| | Bước 6 (QC re-run) | Bước 5 control (QC re-run) |
|---|---|---|
| Dribble DM (Baleba) | ball (62.3,20.7) t=30 → (71.3,23.2) t=90 | giống hệt |
| Decide tick 90 | pass → **Amad** | pass → **Marcus Rashford** |
| Bóng kết thúc | (61.4,55.8) t=150 | (81.7,14.5) t=150 |
| GK cuối | (1.61,36.21), đang đi về ty=38 | (1.50,30.00) |
| gkSweepTicks | 300 | 247 |

- Đường dribble giống hệt nhau tới tick 90 (RNG stream không đổi — refresh store không
  dùng RNG; khớp báo cáo).
- Cơ chế sweep đúng cả hai bản: GK bám theo bóng, x → 1.5 (bước 6: x 5.85 → 1.61;
  bước 5: x 5.85 → 1.50). Chỉ target chuyền ở tick 90 đổi — do vị trí/lead receiver
  ở tick 90 đổi theo chuyển động bước 6 (M2/HOLD thay cho M1). Hiệu ứng hạ lưu hợp lệ.
- Test T8 assert điểm cố định (1.5, 30) với giả định ngầm bóng ở yên quanh y≈20 suốt
  150 tick — giả định này thuộc về đường chuyền của carrier, không thuộc về GK. Đúng
  như báo cáo.

## 4. Hai flip + stall — pass thật, không kết luận stall đã hết là ĐÚNG

- `suite-step6.log:47` — `✔ a GK that catches distributes (or is tackled) within 300 ticks`
  (test chứa `gk.test.ts:95`, assert `GK held the ball >300 ticks after a catch`). Pass thật.
- `✔ short own-third GK recycle survives (seeds 42,1,2)` trong log. Pass thật.
- Diff bước 6 không đụng cơ chế stall: grep diff `engine/src/sim.ts` cho
  `TURN_RATE|TURN_K|TURN_MAX|turnCap|turn-cap|restartPending|pickup|PICKUP` → 0 match
  (exit 1). Cơ chế turn-cap orbit (DIAG-STEP5-STALL.md) còn nguyên trong code.
- **Bằng chứng mới do QC đo thêm** (probe-step5-stall.ts, 54.000 tick/trận):
  - Control bước 5 seed 1: `restartPending 49.498` — tái hiện đúng số chẩn đoán bước 5
    (49.498), chứng tỏ cách đo của QC khớp cách đo gốc.
  - Bước 6: seed 1: **729**, seed 2: **761**, seed 42: **628** tick restartPending
    (≤ 1,4% trận; carrier ~35.900/54.000 tick — trận sống, so với bước 5 seed 1 chỉ
    2.829 tick carrier). Tổng < 800 tick cũng chặn trên mọi cửa sổ đơn < 800 tick
    (so với cửa sổ dài nhất bước 5 là 49.411).
  - Diễn giải: stall **không biểu hiện** trên cả 3 seed bước 6, nhưng **không phải đã
    sửa** — cấu hình kẹt không nảy sinh trong 3 trận này do game flow đổi; orbit
    turn-cap vẫn nằm trong code và có thể tái phát khi cấu hình kẹt xuất hiện trở lại.
    Flip gk:95 giải thích được bằng flow đổi, không phải bằng stall hết. Coordinator
    giữ lại không kết luận là đúng và thận trọng đúng mức.

## 5. Stale runKind — đúng code

- `engine/src/sim.ts:799` — continuation: `if (p.runKind !== null && dist(p.x, p.y, p.runStartX, p.runStartY) < p.runCapM)`.
- `issue()` (`sim.ts:820-855`): chỉ guard `dirX === 0 && dirY === 0 → return null`;
  sau đó set `p.runCapM = capM; p.runKind = kind;` vô điều kiện — gọi với cap ≈ 0
  (vd 0,0000469 m, cầu thủ đứng ngay tại line) thì label `runKind="m1"` tồn tại trong
  khi continuation không bao giờ thỏa sau tick đầu tiên (di chuyển 1 tick đã > cap).
  Chính xác hơn một chút so với câu "không bao giờ bắn": ở tick issue, dist = 0 < cap
  nên run trả về qua `issue()`; continuation ở các tick SAU mới không bao giờ bắn —
  hiệu ứng như báo cáo nói (label kẹt, cầu thủ đứng yên dưới HOLD).
- `scorePassTargets` (`sim.ts:2960-2966`): `mLiveRun = m.runKind !== null && m.runPossSide === this.possession && m.runCarrier === c;` rồi truyền `runDirX/runDirY: mLiveRun ? m.runDirX : undefined` vào `computeLeadPoint` — đúng là đọc `m.runKind` qua `mLiveRun`. Phạm vi hẹp như báo cáo nói ("có thể"): chỉ khi vận tốc receiver ~0 thì runDir mới được dùng (comment `sim.ts:2955-2958`).
- Test P1-REC live đã assert liveness thay vì label — đúng (`engine/test/p1-rec.test.ts`,
  comment trong test ghi rõ quirk stale-runKind là "pre-existing v10 quirk" và chỉ
  assert `liveM1` theo predicate continuation).

## 6. Bound B9 — đúng công thức, đo thực tế khớp từng số

- `engine/test/p1-rec.test.ts`: `B9_DISP_BOUND_M = 4.2` = 1,5 cap + 0,3 lag + 2,4 braking
  (9,45 m/s × TAU_DEC 0,25 s). Đúng báo cáo.
- Re-run `node probe-step6-rec.ts` trên cây bước 6: seed 42 max **3.15** m (p95 2.29,
  p99 3.15), seed 1 max **2.91** m (p95 2.18, p99 2.78), seed 2 max **2.93** m
  (p95 2.21, p99 2.41) — khớp đúng "max 2,91–3,15 m, p95 2,18–2,29 m, p99 2,41–3,15 m".
- Re-run cùng probe trên cây v10 thật (`git archive 94697f0 engine` → `/tmp/qc-v10/engine`):
  max **43.06 / 36.91 / 34.32** m (đúng "34–43 m"), p95 **28.03 / 24.11 / 22.65**
  (báo cáo ghi "23–28 m" — seed 2 là 22,65, làm tròn lên 23; không đáng kể).
- Lưu ý đo (QC-R-03): cùng probe chạy trên cây control bước 5 cho `entries=0` vì
  `anticipationContext` ở bước 5 được khai báo nhưng luôn null (chưa có
  `updateAnticipation`) → `ctxFresh` luôn false. Probe tương thích bước 6 và v10
  (v10 không có field này nên nhánh `=== undefined` cho true), không tương thích
  bước 5. Không ảnh hưởng kết luận; chỉ cần ghi chú để QC sau khỏi nhầm.

## 7. Đánh giá ba hướng xử lý (không chọn thay parent — chỉ khả thi + rủi ro)

Căn cứ chẩn đoán đã kiểm chứng ở trên:

- **(a) Hiệu chuẩn test — khả thi, rẻ nhất, rủi ro thấp nhất.**
  - T6/T7: đổi setup (hình học carrier/CB khác để CB không phải top-K tự nhiên) hoặc
    đo M1 leg trước khi vào store thay vì net 90 tick. M1 leg CÓ bắn (tick 1, dir +1.00
    — đã đo), nên phương án "đo leg trước store" có cơ sở đo thật. Rủi ro: đổi cái
    T6/T7 đang đo — hình học né store không còn là hình học tự nhiên của CB build-up
    (recycle 20 m sau lưng gần như luôn top-K); đo leg-only thì yếu hơn assert net
    (mất coverage "CB thực sự tiến lên trong 90 tick"). Là quyết định về đo lường,
    cần ghi lại, không cần vòng design-QC đầy đủ.
  - T8: đóng băng bóng/carrier mỗi tick (test thuần GK) hoặc assert GK bám bóng thay
    vì điểm cố định — hợp lý trực tiếp với cơ chế knock-on đã chứng minh.
- **(b) Sửa thiết kế (miễn M1 theo role / loại CB khỏi store / runner > receiver) —
  khả thi, nhưng rủi ro nhất cho tính toàn vẹn P1-REC; bắt buộc vòng design-QC
  (DESIGN-P1 v4.2).** Mọi phương án miễn đều mở lại đúng cái lỗ P1-REC vừa đóng:
  store member chạy M1 10 m trước kick — test B9 live (maxDisp ≤ 4,2 m) sẽ fail trên
  CB trừ khi phương án miễn mang theo bound riêng của nó. Loại CB khỏi store còn đổi
  cả pass scoring (CB là recycle option tự nhiên — bỏ khỏi store đổi ai được M2/HOLD
  và có thể đổi phân phối chuyền). "Runner > receiver" chỉ là tên khác của miễn M1.
  Vòng design-QC phải trả lời câu bóng đá trước: CB vừa là recycle option vừa là
  runner theo role thì hành vi đúng là gì — QC không quyết được.
- **(c) Chấp nhận T6/T7 bị P1-REC thay thế — khả thi, rẻ, nhưng mất coverage và
  không sửa T8.** Hệ quả: AMEND-D §3.6 chết với store member — CB BuildUp/Progress
  nào là top-K recycle option sẽ chạy M2/HOLD thay vì M1; không còn test nào giữ hành
  vi cũ. Cần ba/design-QC ký rõ (đúng như báo cáo nói — không tự quyết). Và (c) một
  mình không xử lý T8: T8 vẫn fail và vẫn cần hiệu chuẩn theo (a) dù chọn (b) hay (c).

## 8. Findings

**Chặn: không có.**

**Cần sửa: không có.**

**Khuyến nghị:**

- **QC-R-01 — Làm rõ thuật ngữ "cửa sổ sạch" trong DIAG-STEP6-T678 §2.** Câu "không
  còn cửa sổ sạch nào" dùng theo nghĩa cả 90 tick không store; test T6/T7 định nghĩa
  "clean" chỉ ở đầu cửa sổ (P1). Thêm một câu phân biệt để người đọc sau khỏi lẫn.
- **QC-R-02 — Hai số hiệu chuẩn trong comment `amend-d.test.ts` đã cũ so với control
  bước 5 (tồn dư từ trước, không do bước 6 sinh ra, không ảnh hưởng assert).**
  T6 comment `:162-164` ghi "m2 90/90, net −12.75 m" — QC re-run control bước 5 seed 42
  cho −10.69 m. T7 comment ghi "calibrated on fixed code: advance 2.35 m, max overshoot
  −0.57 m" — control bước 5 cho advance 3.98 m, maxOver −1.09 m. Nên cập nhật số hoặc
  ghi rõ đo trên code cũ.
- **QC-R-03 — Ghi chú tương thích probe trong `probe-step6-rec.ts`.** Probe cho
  `entries=0` trên cây bước 5 (`anticipationContext` null) — chỉ dùng được trên cây
  bước 6 và v10. Một dòng header tránh QC sau đo nhầm.
- **QC-R-04 — Lưu lại bằng chứng stall bước 6.** Các số restartPending bước 6
  (729/761/628 tick, §4) hiện chỉ nằm trong báo cáo QC này; nên commit probe
  `probe-step5-stall.ts` đã có + một log chạy trên cây bước 6 cùng hồ sơ P1 để lần
  sau đối chiếu trực tiếp thay vì đo lại.
