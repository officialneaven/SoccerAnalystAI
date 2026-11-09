# QC độc lập — chẩn đoán STOP bước 7 (P1-USE)

Ngày: 2026-11-09 ~20:40 +07. QC: subagent độc lập (không sửa code, không sửa
file vòng, không commit/merge/deploy/push). Đối tượng: `DIAG-STEP7.md`
(8.159 B) + `suite-step7.log` + `IMPLEMENT-P1.md` (10.205 B) +
`RECAL-STEP6.md`, trên branch `feat/p1-perception`.

## Verdict: PASS — chẩn đoán đứng về kết luận STOP và 3/4 phân loại

**0 Chặn, 2 Cần sửa, 4 Khuyến nghị.**

- STOP là đúng: 4 fail mới đều thật, đo lại được (mục 1–5).
- F1 (test-bound artifact), F3 (defect thật), F4 (test-proxy fragile):
  phân loại đứng; số liệu đo lại khớp, trừ 1 lỗi đếm ở F3 (QC-B-02).
- F2 (GK recycle 0): hiện tượng thật và đo lại khớp, NHƯNG quy kết cơ
  chế SAI ở điểm quyết định hướng sửa (QC-B-01): GK **không** "gần như
  luôn BLANK" — đo trực tiếp trên trận thật: BLANK chỉ 2,2% số lần chấm
  ở own third (nơi recycle xảy ra). Cơ chế chi phối thật là **perceived
  inflation của outfielder** (vị trí perceived lệch lên +10–27 m +
  openness thổi phồng), đo được bằng so sánh có đối chứng cây bước 7
  vs cây bước 6. Hướng sửa "GK miễn penalty BLANK" như DIAG gợi ý sẽ
  KHÔNG khôi phục recycle — cần định hướng lại trước khi ba quyết.

## 1. Repo + suite — PASS

- HEAD đúng `53b4417`; commit `d6a4fdc` đúng 11 files +1361/−184,
  message "suite 185/186" (`git show d6a4fdc --stat`, `git log -1`).
- Bước 7 chưa commit: `engine/src/sim.ts` dirty (+158/−12);
  untracked: `engine/test/p1-use.test.ts`, `DIAG-STEP7.md`,
  `IMPLEMENT-P1.md`, `probe-step7-use.ts`, `probe-step7-diag.ts`,
  `probe-step7-diag-gk.ts` (`git status --short`). Khớp brief.
- Suite đếm lại từ `suite-step7.log:197-200` (node tự in):
  **ℹ tests 189, ℹ pass 184, ℹ fail 5**. 5 fail đúng như báo cáo:
  T6 + d3-gk "no toGK" (đã biết) + d3-gk recycle + pass_failed +
  injury (grep `^✖`).
- 3/3 test mới `p1-use.test.ts` PASS thật trong log
  (`:115` (i), `:116` (ii), `:117` (iii)).

## 2. F1 (T6 leg 2,01 m) — PASS, cơ chế + bound đúng

- Re-run độc lập `probe-step6-recal.ts` trên cây bước 7 (3 seed giống
  hệt nhau — setup deterministic):
  `T6 seed 1/2/42: inStore@0=false role@1=BuildUp entryTick=29
  firstM1Tick=1 dir=1.00 legNet=2.01 net90=0.79`;
  `T7: entryTick=5 legAdv=0.02` — vẫn PASS. Khớp DIAG từng số.
- Assert message trong log: "M1 leg displacement to store entry 2.01 m
  must be in (0, 1.5 m] (entry tick 29)" (`suite-step7.log`, test
  `amend-d.test.ts:287`).
- Bound đề xuất tính đúng: legTicks = 29 − 1 = 28;
  9,45 × 28/30 = **8,82 m**; đo thực 2,01 m — nằm trong.
  Sprint cap 9,45 m/s là cap pace-20: `jogSpeedMS` (pace 20, energy
  100) = (0,073+0,102)×30 = 5,25 m/s jog, ×1,8 = 9,45 sprint.
  Gốc bound cũ (0, 1,5 m] đúng là gắn entry tick 5 (leg 4 tick):
  `RECAL-STEP6.md:49-51`, test `amend-d.test.ts:182,288`.
- Cơ chế entry dời tick 5 → 29 tương thích code: store xây từ scored
  list top-K (`buildAnticipationStore`, `sim.ts:824-837`,
  `M2_TOP_K = 3`, `offball.ts:23`); dưới scoring perceived, CB BLANK
  → anchor sâu → score thấp → rớt top-3 tới khi scan làm tươi track.
  Phân loại "test-bound artifact, không phải hồi quy cơ chế" đứng:
  M1 leg vẫn bắn đúng (dir +1,00, net90 +0,79 dương, ngược với −0,70
  ở bước 6).

## 3. F2 (GK recycle 0) — HIỆN TƯỢNG ĐÚNG, QUY KẾT CƠ CHẾ SAI (QC-B-01)

### Đã xác nhận

- toGK = 0 trên cả 3 seed (pass 0 + pass_failed 0, mọi third) —
  re-run độc lập `probe-step7-diag-gk.ts` 2 lần, khớp nhau.
- A2 đúng từng số: GK BLANK score **0,317** rank 6/10, FRESH **0,467**
  rank 5/10, top AML 0,733 cả hai trường hợp (re-run).
  0,467 − 0,317 = 0,150 = đúng penalty BLANK.
- Penalty chồng nhau trong code: `scorePassTarget({... gkPenalty ...})`
  rồi `if (perc.blank) score = applyBlankPenalty(score)`
  (`sim.ts:3195,3201`); `gkTargetPenalty` = 0 ở ≤30 m
  (`pass.ts:363`); ý đồ D3 đúng như DIAG trích:
  `pass.ts:361` "leaving short own-third recycle untouched".
- Test d3-gk recycle đếm `pass` toGK ở own third qua 3 seed, cần ≥1
  (`d3-gk.test.ts:59-68`) — dưới bước 7 = 0 → fail thật.

### Bị bác: "GK gần như luôn BLANK → −0,15 trong MỌI lần chấm"

QC đo trực tiếp trên trận thật (probe `/tmp/qc-step7-focused.ts` Q2 +
`/tmp/qc-step7-followup.ts`, seed 42, 90 phút, mẫu tại mọi decide tick):
- GK track BLANK: **193/589 = 32,8%** mọi decide tick.
- Carrier ở own third (nơi recycle xảy ra): BLANK chỉ **2/93 = 2,2%**,
  dist trung bình 27,6 m, sau lưng 87/93 (93,5%).
- Đối chứng cây bước 6: own-third BLANK 5/77 = 6,5% — cùng bậc.
- Vậy penalty BLANK chỉ áp ~2% số lần chấm recycle — không thể là
  nguyên nhân chính của toGK = 0. Setup A2 ép track GK về never-seen
  là trường hợp xấu nhân tạo, không phải "trạng thái thường" như
  comment trong probe gốc viết.

### Cơ chế chi phối thật: perceived inflation của outfielder

So sánh có đối chứng cùng setup A2, chỉ đổi scoring (probe
`/tmp/qc-step7-decomp.ts` + `/tmp/qc-step7-followup.ts`):
- Cây bước 6 (true): top AMC **0,547**, GK 0,467 rank 4/10 — chênh 0,08.
- Cây bước 7 (perceived): top AML/AMR **0,733**, GK 0,467 rank 5/10 —
  chênh 0,266. **GK không đổi (0,467 cả hai cây)** — khoảng cách do
  outfielder phồng lên, không phải GK bị phạt xuống.
- Phân rã (cây bước 7, BLANK → role prior anchor+shift):
  AML perc (65,0, 10,8) vs thật (55,0, 10,8); STC perc (80,0, 34)
  vs thật (53,0, 34) — vị trí perceived lệch lên **+10–27 m** →
  relProg phồng. Nearest-opp perceived 20,0 m (open = 1,0) vs thật
  1,2 m (open = 0,06) — openness phồng ~+0,33 ở hạng open.
  GK: perc = thật (7,0, 34) khi FRESH, near-opp 23,0 vs thật 48,0
  (cả hai open = 1,0) → score không đổi.
- Hệ quả quyết định: **ngay cả khi GK FRESH (không phạt), GK 0,467
  vẫn thua 0,733 tới 0,266 > 0,15.** Miễn GK khỏi penalty BLANK
  không khôi phục recycle. DIAG có nhắc lớp (2) "openness thổi
  phồng" nhưng đặt sau lớp (1) và không nhắc thành phần relProg /
  lệch vị trí — hướng sửa đề xuất vì thế sai trọng tâm.

## 4. F3 (leadX ngoài sân) — PASS về defect, SAI SỐ ĐẾM (QC-B-02)

### Cơ chế — đúng, chứng minh độc lập

- `estimatedPosition` (`perception.ts:125-128`): `last + v·dt` tuyến
  tính, **không clamp sân, không decay vận tốc** — đọc code trực tiếp.
- Confidence: half-life đồng xa 3,0 s (`perception.ts`, "far mate
  3.0"); C(5 s) = 2^(−5/3) = 0,315 > 0,15 → không BLANK — tính đúng.
- Test nhắm tái hiện độc lập (probe `/tmp/qc-step7-focused.ts` Q1,
  setup riêng của QC): track stale 5 s, vx=8, last (95,34) →
  `perceivedMate` trả **(135,0, 34,0)**, vx=8, blank=false, C=0,315;
  scoring chọn STC, **score 0,750** — khớp DIAG từng số (trừ lead,
  xem QC-R-02).
- `pass_failed` emit nhánh "ball out of play": `leadX = f.intendedX`
  (`sim.ts:3817` area) — lead ĐÍCH từ scorePassTargets, đúng như DIAG.
- `taperPoint` (`pass.ts`): chỉ giới hạn hành trình TỪ điểm bắt đầu;
  điểm bắt đầu đã ngoài sân (tc < 0 → edge bị bỏ) thì lead ở ngoài
  sân — đọc code, khớp DIAG.
- Test assert leadX ∈ [0,110], leadY ∈ [0,68] mọi pass_failed qua
  seed 42/1/2 (`d4-fields.test.ts:40-67`) — fail thật.

### Số đếm — SAI (QC-B-02)

Re-run độc lập toàn bộ `probe-step7-diag.ts` Part B trên cây bước 7
(log `/tmp/qc-step7-diag-full.log`):
- seed 42: **6** (DIAG không báo con số này; vd @5627 leadX −5,25
  khớp), seed 1: **5** (DIAG ghi 2 — **SAI**), seed 2: **6** (khớp).
  Tổng **17**, không phải 8.
- Phạm vi: leadX −21,78…+135,13 ✓; leadY −11,89…+70,06 — DIAG ghi
  −8,3…+70,1 là cực trị RIÊNG seed 2 (min −8,25), min toàn cục là
  −11,89 (seed 42, tick 18333).
- Tất cả 17 đều có detail "to X ball out of play" — khẳng định
  "TẤT CẢ đều là nhánh ball out of play" của DIAG là đúng.
- Kết luận defect đứng — và mạnh hơn báo cáo (17 vi phạm / 1313
  pass_failed, không phải 8).

## 5. F4 (injury 135000 thiếu dropped_ball) — PASS

- Re-run Part C: **30 injury, 29 có dropped_ball, duy nhất seed 42
  tick 135000 không có** — khớp DIAG chính xác.
- Probe nhắm (`/tmp/qc-step7-focused.ts` Q3): throw_in tick **134693**
  "after pass out by Leny Yoro" (**307 tick** trước injury); cuối tick
  134999 `restartRestriction=throw_in:Christos Tzolis` VẪN ACTIVE,
  restartPending=null; cuối tick 135000 restriction=null; injury tick
  135000 đúng. Khớp DIAG từng chi tiết.
- Handler (`sim.ts:2768` area): skip dropped ball khi
  `restartPending || restartRestriction`, kèm comment Law 8 — hành vi
  đúng như DIAG nói.
- Test (`restarts.test.ts:125-147`): cửa sổ 300 tick, bỏ qua injury
  có restart event trong cửa sổ, assert dropped_ball cùng tick.
  134693 cách 135000 đúng 307 tick — 7 tick ngoài cửa sổ. Phân loại
  "test-proxy fragile" đứng.

## 6. Bug tự bắt (estimatedPosition chỉ trả {x,y}) — PASS

- Code hiện tại: `perceivedMate` trả `vx: track.vx, vy: track.vy`
  kèm comment giải thích (`sim.ts:599-605`) — đã sửa đúng như báo cáo.
- Số trước fix (FAR 0,355 / err 3,13 m) chỉ xuất hiện tại
  `IMPLEMENT-P1.md:62`, trong ngữ cảnh "số trước fix là sai, không
  dùng" — grep toàn cycle dir: không dùng làm bằng chứng ở đâu khác.

## 7. IMPLEMENT-P1.md — PASS (với 2 đính chính từ mục 3–4)

- Bảng bước 1–7 khớp commits; bước 6 suite 185/186 xác nhận từ
  `suite-step6-recal.log` (ℹ tests 186, pass 185, fail 1) và message
  `d6a4fdc`.
- Stall trích đúng: control bước 5 seed 1 = 49.498, cây bước 6 =
  729/761/628 (`scratch-qc-p1-step6.md:114-116`); "KHÔNG phải đã sửa"
  giữ nguyên.
- A/B hoãn sau vòng orbit: ghi rõ, khớp lệnh ba 06:55.
- Ghi chú (a) WBL/WBR key `intent` trong episodeKey: nhánh intent
  (`sim.ts:1176-1179`) không lọc theo vị trí — kích hoạt với mọi cầu
  thủ có intent sống tới được nhánh đó — khớp ghi chú.
- Ghi chú (b) guardAdjustCount = 0 trong probe 180 s: re-run
  `probe-step7-use.ts` cho `guardAdjustCount: 0` ✓ (cùng các số wiring
  khác: perceivedScoreCount 38, blankFallbackCount 78,
  perceivedErrorAtKick 2,302 (n=36), FAR pass (a) 9/36 = 0,250,
  FAR intent (b) 12768/19770 = 0,646, scanCountTotal 1846 — tất cả
  khớp DIAG/IMPLEMENT).
- Cổng A/B liệt kê khớp DESIGN-P1 §8 (`DESIGN-P1.md:228`:
  pass% ≥ 75,6%; offsides ≤ 4,5; throw-in [4,12]; save [63,8%,
  73,8%]; mean lead ≤ 6,15 m; NOT_REACHED ≤ 12; suite foul-fields
  PASS; goal-kick floor PASS; stand% < 44,2%; M1 0 wrong-flank).

## 8. Phát hiện ngoài thiết kế (nearestOpponentAtPerceived + BLANK) — PASS

- Code (`sim.ts:620-656`): BLANK opp track (hoặc chưa có track) →
  role prior `adjustedAnchor(o)`, không dùng tọa độ thật, không bỏ
  đối thủ khỏi openness — khớp báo cáo; comment trong code ghi rõ
  đây là mở rộng nhất quán với thiết kế.
- DESIGN-P1 §6: bảng input yêu cầu helper perceived cho openness
  (`nearestOpponentAtPerceived`, "cần method mới") nhưng KHÔNG quy
  định xử lý BLANK cho opp tracks — hàng "BLANK fallback + penalty"
  chỉ nói về track của receiver. Nhận định trong IMPLEMENT-P1.md
  ("§6 không quy định… mở rộng nhất quán") là chính xác.

## 9. Đánh giá 4 hướng xử lý (không chọn thay parent)

- **F1 — hiệu chuẩn bound theo legTicks:** tương thích. Bound
  (0, 9,45×legTicks/30] là bound vật lý cứng đúng (mục 2). Rủi ro
  thấp, chỉ đổi test. Xem QC-R-01 về độ lỏng của bound.
- **F2 — GK miễn/khác penalty BLANK:** KHÔNG tương thích với cơ chế
  đã kiểm chứng. Penalty BLANK chỉ áp ~2% số lần chấm own-third;
  GK FRESH vẫn thua 0,266. Hướng này gần như chắc chắn không khôi
  phục recycle. Cần định hướng lại: xử lý perceived inflation
  (vị trí/openness của outfielder khi BLANK) — ví dụ: role prior
  không đẩy receiver lên quá xa thật, hoặc openness không tính tối
  đa khi opp BLANK, hoặc GK được chấm trên thang riêng. Đây là quyết
  định thiết kế, không phải hiệu chuẩn.
- **F3 — clamp estimate / decay vận tốc / BLANK khi ngoài sân:**
  tương thích, cả ba đều nhắm đúng gốc (ngoại suy không bound).
  Lưu ý (QC-R-03): discount outLead −0,15 đã tồn tại trong scoring
  và đã trừ trong score 0,750 — nó không đủ, không phải chưa có.
  BLANK-khi-ngoài-sân là hướng an toàn nhất (role prior luôn trong sân theo
  cấu tạo); clamp estimate là quyết định thiết kế (carrier biết ranh
  sân — khác với post-hoc clamp output mà taper cấm).
- **F4 — nới cửa sổ test / check restriction state:** tương thích,
  cả hai đều sửa được proxy. Check restriction STATE là hướng bền
  (điều kiện engine là state, test hiện dùng event-proxy); nới cửa
  sổ tới số cố định vẫn fragile theo cấu tạo (hold dài hơn sẽ lại
  vượt). Rủi ro thấp, chỉ đổi test.

## Findings

### Cần sửa

- **QC-B-01 — F2 quy kết sai cơ chế chi phối (DIAG-STEP7.md §F2,
  IMPLEMENT-P1.md §F2):** "GK gần như luôn BLANK → −0,15 trong MỌI
  lần chấm" bị bác bằng đo trực tiếp (own-third BLANK 2,2%,
  n=93; toàn trận 32,8%, n=589). Cơ chế chi phối là perceived
  inflation của outfielder (relProg + openness), đo bằng so sánh có
  đối chứng bước 7 vs bước 6 (top 0,547 → 0,733, GK không đổi
  0,467). Sửa DIAG + IMPLEMENT: ghi cơ chế đúng, và định hướng lại
  hướng sửa F2 (không phải "GK miễn penalty BLANK"). Cần sửa TRƯỚC
  khi ba quyết hướng F2 — quyết trên cơ chế sai sẽ chọn fix không
  có tác dụng.
- **QC-B-02 — F3 sai số đếm (DIAG-STEP7.md §F3):** seed 1 có 5 lead
  ngoài sân, không phải 2; seed 42 có 6 (chưa báo); leadY toàn cục
  −11,89…+70,06 (không phải −8,3…+70,1). Sửa số đếm trong DIAG
  (và IMPLEMENT nếu trích lại). Kết luận defect không đổi — mạnh
  hơn (17 vi phạm).

### Khuyến nghị

- **QC-R-01 — Bound F1 lỏng hơn cần thiết:** 9,45 m/s là cap pace-20;
  CB trong test T6 là DC đầu tiên = de Ligt (pace 14) → sprint cap
  thật 7,80 m/s → bound theo từng cầu thủ là 7,28 m (thay vì 8,82 m).
  Bound đề xuất vẫn đúng (bound trên cứng cho mọi cầu thủ), chỉ lỏng.
  Cân nhắc dùng cap theo pace của chính CB khi hiệu chuẩn.
- **QC-R-02 — Lead (155,7, 34) của test nhắm F3 không tái hiện được
  từ disk:** setup của test nhắm không lưu ở đâu (grep chỉ thấy
  DIAG:75 + IMPLEMENT:83). QC tái hiện độc lập với setup riêng cho
  estimate (135,34), C=0,315, score 0,750 khớp — nhưng lead (162,0,
  34) vì geometry khác. Ghi lại setup test nhắm, hoặc bỏ giá trị
  lead cụ thể khỏi báo cáo.
- **QC-R-03 — F3: discount outLead −0,15 đã tồn tại:** score 0,750
  trong test nhắm ĐÃ trừ outLead. Hướng sửa F3 nên ghi rõ discount
  hiện có là không đủ (target stale vẫn thắng dù bị trừ), tránh hiểu
  nhầm là chưa có cơ chế nào chặn lead ngoài sân.
- **QC-R-04 — F4: ưu tiên check restriction state hơn nới cửa sổ:**
  test hiện dùng proxy event (300 tick), engine dùng state
  (restriction active). Nới cửa sổ chỉ dời ngưỡng vỡ; assert trên
  state cuối tick trước injury mới khớp đúng điều kiện handler.

## Probe QC tự viết (lưu ở /tmp, chạy lại được)

- `/tmp/qc-step7-diag-full.log` — re-run toàn bộ
  `probe-step7-diag.ts` (Part A/B/C) trên cây bước 7.
- `/tmp/qc-step7-focused.ts` — Q1 test nhắm F3, Q2 tần suất GK
  BLANK, Q3 F4 quanh tick 134693–135000.
- `/tmp/qc-step7-followup.ts` — A2 trên cây bước 7 + cây bước 6
  (`/tmp/qc-step6-engine`, `git archive d6a4fdc engine`) + GK BLANK
  riêng own third.
- `/tmp/qc-step7-decomp.ts` — phân rã điểm A2 (AML/AMR/AMC/GK/STC)
  trên cả hai cây.
