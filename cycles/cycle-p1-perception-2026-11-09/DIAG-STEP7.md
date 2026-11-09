# Chẩn đoán STOP bước 7 (P1-USE) — 4 fail mới, 2026-11-09 ~20:40

CỔNG CỨNG: suite sau bước 7: **189 test, 184 pass, 5 fail** (log
`suite-step7.log`, 416 s). Fail đã biết: d3-gk "no toGK attempt from the
final third" (1). Fail MỚI: 4 — STOP theo luật vòng, không commit bước 7,
không đi tiếp, không deploy. Code bước 7 giữ dirty trên branch
`feat/p1-perception` (HEAD `53b4417` = commit bước 6 `d6a4fdc` + ghi hash).

3/3 test mới `p1-use.test.ts` PASS (perceivedMate unit, BLANK fallback qua
scorePassTargets, counters end-to-end 180 s). Probe wiring bước 7
(`probe-step7-use.ts`, seed 42, 180 s, SAU fix velocity):
perceivedScoreCount=38, blankFallbackCount=78, perceivedErrorAtKick mean
2,30 m (n=36), FAR pass (a)=0,250 (9/36), FAR intent (b)=0,646
(12768/19770), scanCountTotal=1846, guardAdjustCount=0.

## F1 — amend-D T6: leg 2,01 m vượt bound (0, 1,5 m], entry tick 29

- Đo lại bằng `probe-step6-recal.ts` trên cây bước 7 (seeds 1, 2, 42 giống
  hệt nhau — setup deterministic): entryTick=**29** (bước 6: 5),
  firstM1Tick=1, dir=+1,00, legNet=**2,01 m**, net90=+0,79 (bước 6: −0,70).
  T7 không đổi (entry tick 5, legAdv 0,02) — vẫn PASS.
- Cơ chế: dưới scoring perceived, CB KHÔNG vào top-K store ở tick 5
  nữa — track của carrier về CB lúc đó còn BLANK/stale nên CB rớt khỏi
  top-3, vào store muộn ở tick 29 (sau khi scan làm tươi track). M1 leg
  vì thế chạy 28 tick thay vì 4 tick.
- Phân loại: **test-bound artifact, KHÔNG phải hồi quy cơ chế.** M1 leg
  vẫn chạy đúng theo role (dir +1,00, dời dương 2,01 m, net90 dương).
  Bound (0, 1,5 m] của hiệu chuẩn bước 6 suy từ leg 4 tick (sprint cap
  9,45 m/s × 4/30 s ≈ 1,26 m) — bound này gắn với entry tick 5, không
  còn đúng khi entry dời sang tick 29.
- Bound đúng theo cơ chế: legNet ∈ (0, 9,45 × legTicks/30] (bound vật lý
  cứng — peakSpeedInstant ≤ 9,45 là cổng suite). Với legTicks=28:
  bound = 8,82 m; đo thực 2,01 m — nằm trong. (Áp dụng bound này là
  hiệu chuẩn test tiếp theo, CẦN quyết trước khi làm — không tự áp ở
  vòng STOP này.) (QC-R-01: bound 8,82 m lỏng hơn cần thiết — CB trong
  T6 là de Ligt (pace 14, sprint cap 7,80 m/s) → bound theo pace là
  7,28 m; bound 8,82 m vẫn đúng như bound trên cứng.)

## F2 — d3-gk recycle: 0 own-third GK recycle (cả 3 seed)

- Đo bằng `probe-step7-diag-gk.ts`: toGK attempts = **0 trên cả 3 seed**
  (pass 0 + pass_failed 0, mọi third). Carrier KHÔNG BAO GIỜ chọn GK
  nữa — lỗi ở scoring, không phải flight/interception.
- Đo nhắm (`A2`, DM carrier ở (30,34), own third): GK track BLANK →
  score **0,317**, rank 6/10; GK track FRESH → score **0,467**, rank 5/10;
  top là AML 0,733 cả hai trường hợp. Penalty BLANK −0,15 đúng bằng
  hiệu hai score (0,467 − 0,317 = 0,150).
- Cơ chế (2 lớp — ĐÍNH CHÍNH QC-B-01, xem lại):
  1. [Quy kết cũ SAI] "GK gần như luôn BLANK → −0,15 trong MỌI lần
     chấm" BỊ BÁC bằng đo trực tiếp trên trận thật: BLANK chỉ **2,2%**
     số lần chấm ở own third (2/93; toàn trận 32,8%, 193/589).
     Penalty BLANK chỉ áp ~2% lần chấm own-third, không phải cơ chế
     chi phối. D3 viết gkTargetPenalty=0 ở ≤30 m để "leaving short
     own-third recycle untouched" vẫn đúng về mặt đó — recycle chết
     vì lớp 2, không phải vì penalty này.
  2. Perceived inflation của outfielder — CƠ CHẾ CHI PHỐI (QC đo có
     đối chứng cây bước 7 vs bước 6, cùng setup A2): top 0,547 →
     0,733, GK không đổi 0,467 cả hai cây; BLANK receiver lệch lên
     +10–27 m (AML 55→65, STC 53→80); nearest-opp perceived 20,0 m
     (open=1,0) vs thật 1,2 m (open=0,06). Hệ quả: ngay cả GK FRESH
     0,467 vẫn thua top 0,733 tới 0,266 > 0,15 — penalty BLANK không
     phải nút thắt. Đối thủ BLANK fallback về anchor (xa vị trí thật)
     → mọi outfielder trông thoáng hơn thật → carrier chọn
     outfielder "thoáng" thay vì GK.
- Phân loại: **xung đột thiết kế (P1-USE §6 vs ý đồ D3), không phải bug
  code bước 7.** §6 bắt BLANK → role prior + −0,15 cho MỌI receiver
  kể cả GK; D3 bắt recycle ngắn phải sống. [ĐÍNH CHÍNH QC-B-01] Hướng
  sửa phải ĐỊNH HƯỚNG LẠI về perceived inflation — "GK miễn penalty
  BLANK" KHÔNG tương thích với cơ chế đã kiểm chứng (penalty chỉ áp
  ~2% lần chấm own-third; GK FRESH vẫn thua 0,266) và gần như chắc
  chắn không khôi phục recycle. Các hướng cần quyết: role prior không
  đẩy receiver quá xa, openness không tối đa khi opp BLANK, hoặc GK
  chấm thang riêng. KHÔNG tự chọn ở vòng STOP này.

## F3 — pass_failed leadX out of pitch (vd @5627; seed 42: 6, seed 1: 5, seed 2: 6 — tổng 17)

- Đo bằng `probe-step7-diag.ts` Part B: seed 42 có 6, seed 1 có 5,
  seed 2 có 6 — tổng 17 lead out-of-pitch (leadX −21,8…+135,1; leadY
  toàn cục −11,89…+70,06; −8,3…+70,1 là cực trị riêng seed 2).
  [Đính chính QC-B-02: DIAG cũ ghi seed 1: 2, thiếu seed 42 — kết luận
  defect không đổi, mạnh hơn (17/1313 pass_failed).] TẤT CẢ đều là
  nhánh "ball out of play" (`pass_failed` emit ở sim.ts:3817,
  leadX = `f.intendedX` — lead ĐÍCH từ scorePassTargets, không phải
  điểm rơi lệch).
- Cơ chế — ĐÃ CHỨNG MINH bằng test nhắm: track stale 5 s, vx=8 m/s,
  last (95,34) → perceivedMate trả (135,34) — NGOÀI SÂN 25 m — mà
  KHÔNG blank (C ≈ 0,31 > 0,15 vì half-life đồng xa 3 s:
  0,5^(5/3) ≈ 0,31). scorePassTargets chọn STC đó (score 0,750 —
  estimate stale làm nó trông như target tiến công tuyệt vời) và lead
  ra (155,7, 34). (QC-R-02: setup test nhắm không lưu nên lead
  (155,7, 34) không tái hiện được từ disk; QC tái hiện độc lập cho
  lead (162,0, 34) với cùng estimate/score. QC-R-03: discount outLead
  −0,15 đã tồn tại trong scoring và đã trừ trong score 0,750 — nó
  không đủ, không phải chưa có.)
- Gốc: `estimatedPosition` ngoại suy tuyến tính KHÔNG clamp theo sân,
  KHÔNG decay vận tốc; confidence chỉ quyết BLANK, không giới hạn sai
  số vị trí. Track vừa trên ngưỡng BLANK (C ≈ 0,2–0,3) có thể sai
  hàng chục mét. Taper của computeLeadPoint chỉ giới hạn hành trình
  TỪ điểm bắt đầu — điểm bắt đầu đã ngoài sân thì lead ở ngoài sân.
  Dưới bước 6 (true positions, luôn trong sân) invariant leadX ∈
  [0,110] luôn đúng; dưới P1-USE thiết kế §6 không đảm bảo invariant
  này.
- Phân loại: **defect thật do P1-USE phơi ra (thiếu bound trên
  estimate), cần quyết thiết kế** — ví dụ: clamp vị trí perceived
  vào sân trước khi tính lead (carrier biết ranh sân — khác với
  post-hoc clamp output mà taper cấm), hoặc decay vận tốc track,
  hoặc coi estimate ngoài sân là BLANK. KHÔNG tự chọn ở vòng STOP này.

## F4 — injury tick 135000 (seed 42) không có dropped_ball

- Đo bằng `probe-step7-diag.ts` Part C (8 seed, step từng tick): 30
  injury, 29 có dropped_ball; DUY NHẤT seed 42 tick 135000 không có.
  Tại tick đó: restartPending=-, recentRestart300=false — đúng điều
  kiện test xét.
- Nhưng: event throw_in ở tick **134693** (307 tick trước injury — 7
  tick NGOÀI cửa sổ 300 của test). Đo trạng thái cuối tick 134999:
  `restartRestriction=throw_in:Christos Tzolis` VẪN ACTIVE (taker đang
  giữ bóng chờ ném); cuối tick 135000 restriction mới clear (ném xong
  trong tick đó). Handler injury (sim.ts:2768) skip dropped ball khi
  `restartPending || restartRestriction` — hành vi ĐÚNG theo comment
  Law 8 trong code (trận đã dừng vì throw-in rồi, không dừng lần 2).
- Phân loại: **test-proxy fragile, KHÔNG phải bug engine hay bug bước 7.**
  Cửa sổ 300 tick của test không bao phủ throw-in hold ≥307 tick
  (~10,2 s từ bóng ra tới lúc ném — taker đi bộ + hold). Quỹ đạo bước 7
  chỉ làm injury rơi vào hold đó (trên cây bước 6 injury seed 42 rơi
  vào tick khác). Sửa thuộc về test — ưu tiên kiểm tra restriction
  state hơn nới cửa sổ (QC-R-04: test dùng event-proxy, engine dùng
  state; nới cửa sổ vẫn fragile theo cấu tạo) — cần quyết, không tự
  sửa ở vòng STOP này. (Code bước 7
  không đụng injury/restart path — diff sim.ts chỉ có scoring +
  counters + FAR.)

## Tổng kết phân loại (4 fail mới)

| Fail | Loại | Cần quyết |
|---|---|---|
| F1 T6 leg 2,01 m | Test-bound artifact (bound gắn entry tick 5) | Hiệu chuẩn lại bound theo legTicks (0, 9,45×legTicks/30] |
| F2 GK recycle 0 | Xung đột thiết kế §6 vs D3 (cơ chế chi phối: perceived inflation, QC-B-01) | Định hướng lại: role prior / openness opp BLANK / GK thang riêng? |
| F3 leadX ngoài sân | Defect thật do P1-USE phơi ra (estimate không bound) | Clamp estimate / decay v / BLANK khi ngoài sân? |
| F4 injury 135000 | Test-proxy fragile (cửa sổ 300 < hold 307) | Ưu tiên check restriction state (QC-R-04) |

## Không làm ở vòng STOP này

- Không commit bước 7 (code dirty, chưa commit).
- Không hiệu chuẩn F1, không sửa thiết kế cho F2/F3, không sửa test F4 —
  cả 4 đều cần quyết hướng (tương tự vòng (a)/(b)/(c) của bước 6).
- Không chạy A/B (đã hoãn tới sau vòng orbit theo lệnh ba 06:55).
