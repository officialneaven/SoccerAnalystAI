# LAP-10X — Implement line-hold (T2, cycle-line-hold-2026-11-13)

Cycle: `cycle-line-hold-2026-11-13`. Implementer: T2 subagent, 13/11 2026.
Base: `feat/p1-perception` @ `7945e00`, suite baseline 191/195 (3 fails waived
known-fragile per Danny decision (b) 12/11 — never "fixed" by changing tests).
GATE-01 adaptation for this cycle (per `INSTRUCTION-CHECK.md`): implementer
2 rounds recheck minimum; more if findings remain. Each round is an entry
here — a round with no log does not count. Builder never self-approves; QC
is a separate independent subagent. Status stays ☐ Not done until QC passes.

## Vòng 1 — Đọc design + đối chiếu code thật (13/11 10:53–11:20)

Đã đọc (đủ, không làm theo trí nhớ):
- `DESIGN-LINE-HOLD-4231.md` toàn bộ 1815 dòng, §§0–10.
- `CYCLE-README.md` + `REPORT-LINE-HOLD.md` (task matrix, T1 closed, constraints).
- `SHAPE-LINES-4-2-1-3.md` §1–§2 (READ-ONLY, không sửa).
- `framework/CHU-TRINH-XAY-DUNG.md` §§1–4 (CYCLE-01/02/03, cổng G1–G3,
  GATE-01–04) + `INSTRUCTION-CHECK.md` (mirror 2026-10-16, Drive AGENTS.md
  byte-identical, không xung đột hai nguồn — dựa theo kiểm chứng của T1,
  ghi ngày 13/11 10:52; không phát hiện xung đột mới).
- Code thật đối chiếu từng hook: `sim.ts` ANCHORS, `anchorFor` (:222),
  `perceivedMate` (:605), `adjustedAnchor` (:763), `updateAnticipation`
  (:824), `currentRun`/`issue()` (:908–:970), runKind=null (:859/:892/:931/
  :934/:2234), `phaseAt` (:1629), `anticipation` (:1776), `lineShift`
  (:2041), `intentTarget` (:2056), `microDecide` (:2096), `step` (:2209),
  `advanceFlight` (:3883+), `resolvePassFlight` (:3997+),
  `resolveShotFlight` (:4119+), `resolvePenaltyFlight` (:4394+),
  `lastPossessionTick` (:4824), `gkCatchSave` (:4869), `startRestart`
  (:4996+), `refreshTeamRoles` (:5175), `run()` (:5191+); `types.ts`
  `PhaseLabel` (:120), `MatchConfig` (:93), `MatchResult` (:299);
  `fixtures-mu-vs-arsenal.json` (anchor từng cầu thủ); `timeline-export.ts`
  (không đụng); `measure-goals-seeds.ts` (tập seed chuẩn [42,1..9]).

Phát hiện (holes/gaps) ghi trước khi code:
1. **Fixture anchor khớp design §1.1 từng số** (DM [38,34], MC [52,34],
   DC [24,26]/[24,42]) — anchor fixture, không phải ANCHORS mặc định
   trong `sim.ts` (DM [40,34], MC [50,34], DC [25,34]). Slot→anchor phải
   lấy từ fixture (`anchorForPlayer`), không hard-code ANCHORS.
2. **Không có quy tắc GENERATION cho `LinePrediction` trong design:**
   §6.1 chỉ cho luật matching + điều kiện cần (carrier ≠ null), không cho
   trigger nào sinh prediction. Quyết định v1: implement đủ type + matching
   helpers thuần + resolution loop (no-op khi rỗng), KHÔNG tự sinh
   prediction nào; ghi OPEN FINDING #1 cho QC/Danny. Không bịa trigger.
3. **B-17 (ngưỡng diện tích mở lúc chạy) BLANK, không fallback v1:**
   v1 dùng đúng 0 (§1.3, ngưỡng kiểm tĩnh) và ghi rõ giới hạn: tam giác
   gần-thẳng-hàng lúc chạy vẫn tính là mở. OPEN FINDING.
4. **B-03 hysteresis N BLANK, không fallback v1:** v1 áp candidate ngay
   (hiệu lực N=1 chu kỳ 6 tick); trace ghi transition nên T3 đo được độ
   nhấp nháy. OPEN FINDING.
5. **B-02 band GIỮ BLANK:** v1 so sánh dấu (`lenNow` vs `lenPhaseStart`):
   dài hơn → CĂNG, ngắn hơn → CHÙNG, bằng nhau → GIỮ (so sánh chính xác,
   không epsilon bịa). Ghi rõ caveat R9 (mốc đầu phase thiên lệch).
6. **KÍCH HOẠT "pivot lùi" chưa operationalised:** v1 bật 2 line phase ⟺
   phase của đội đó = `build_up` (theo ma trận §3.8); mirror luôn N (Q-01
   chưa chốt). OPEN FINDING.
7. **Blank endpoint:** §2 buộc GIỮ-theo-prior (không CĂNG/NGẮT) khi một
   chiều perceived BLANK — áp trước luật hình học; pull = 0 cho line đó.
8. **`issue()` không có tham số tick** — runLog dùng `this.tick` (đã set
   ở đầu `step()`); `updateAnticipation` có tick riêng.
9. **Kết quả trận hiện tại 24 MB JSON** (timeline seed 8) — trace 5 Hz
   phải có giới hạn: transitions luôn ghi; mẫu 5 Hz chỉ trong ±10 s quanh
   đổi phase (ring buffer); ngoài cửa sổ chỉ ghi tóm tắt 1 Hz theo đội.
   Sẽ đo kích thước thật sau trận A/B đầu tiên.
10. **Pre-existing uncommitted changes còn nguyên** (đã `git status`):
    không commit/revert/đụng; commit T2 chỉ đúng file của mình (xem
    IMPLEMENT-LINE-HOLD.md §1).

Sửa trong vòng này: chưa sửa code — chỉ lập kế hoạch + script đo A/B
(`measure-line-hold-ab.ts`, chạy được cả baseline worktree lẫn branch).
Còn lại: chạy baseline 10 seed TRƯỚC khi cắt branch; rồi cắt branch
`feat/line-hold-4231` và implement theo §6.

## Vòng 2 — Recheck sau implement, trước kết quả suite (13/11 ~11:40)

Baseline đã chạy xong TRƯỚC khi cắt branch (worktree sạch @7945e00):
10 seed × 5400 s, ~89 s. Băng nhiễu (min–max baseline):
goals [1,4] (mean 2.2), shots [7,17] (12.2), offsides [8,18] (12.4),
fouls [8,15] (12.1), passes [634,691] (665.8), passFailed [381,441]
(411.9), corners [0,1] (0.7), saves [0,5] (2.7). File `ab-baseline.json`.
Branch `feat/line-hold-4231` đã cắt đúng @7945e00 (`git log` xác nhận).

Đã implement (chưa có verdict suite lúc ghi vòng này):
- `engine/src/line-hold.ts` (mới, ~700 dòng, pure): graph 25 line,
  REST_LENGTH/REST_POS toàn null, triangleArea, lineState, phaseClock/
  defPhaseClock, linePull, slotForPlayer, phaseDeformationOffset,
  runLog helpers, LinePrediction + matching helpers thuần, ballArrivalPoint,
  LineHoldState/View/Input, LineTraceRecorder (±10 s 5 Hz + 1 Hz summary).
- `engine/src/sim.ts` hooks đúng vị trí design nêu: import; fields
  lineHold/runLog/recorder; adjustedAnchor (+offset = 0 v1); runLog tại
  issue() (:970) + 5 điểm null (:859/:892/:931/:934/:2234) + hook cap
  riêng sau guard :924 (R4-02); intentTarget tham số thứ 4 + pull;
  microDecide truyền byPlayer.get(p); step() gọi lineHoldTick khi
  tick % 6 === 0, sau microDecide, trước movement loop; run() export
  lineHold + runLog, không đụng events/snapshots/playerMetrics/tactical.
- `engine/src/types.ts` (ĐỘ LỆCH KHAI BÁO so với danh sách file của task —
  xem IMPLEMENT §1): chỉ 3 field optional (MatchConfig.lineHoldGPull?,
  MatchResult.lineHold?/runLog?) — bắt buộc để run() export đúng type
  theo §6.2; không đổi field cũ nào.
- `engine/test/line-hold.test.ts` (14 test): graph, tam giác tĩnh (10
  diện tích khớp §1.3), lineState động NGẮT-đứt, phase/mirror/N-rest,
  clocks, linePull, BLANK toàn null, slotForPlayer, prediction matching,
  runLog helpers, tích hợp Sim (export + exporter + invariant runLog +
  pull [0,0] → intentTarget không đổi), recorder window.
  Chạy riêng file: **14/14 PASS**.

Recheck — holes/gaps tìm được trong vòng này (đã sửa trước suite xong):
1. **Test degree sai, không phải code sai:** §1.2 đếm bậc trên 21 line
   thường trực (CAM/LDM/RDM 5, GK 2); test cũ đếm cả 25 line (LDM/RDM 7,
   GK 4). Đã sửa test đếm trên permanent — code giữ nguyên.
2. **Thiếu type `LineHoldInput` (§6.1 đặt tên):** tick v1 truyền giá trị
   rời vào hàm thuần thay vì dựng object input. Đã bổ sung type đầy đủ
   vào line-hold.ts + ghi rõ boundary (không handle Sim nào qua biên).
   Không đổi hành vi.
3. **Kiểm lại `adjustedAnchor` an toàn:** mọi caller đều trong step()
   (this.tick đã set) hoặc sau run(); phaseAt(0, side) an toàn từ field
   init. Không rủi ro.
4. **Hiệu năng lineHoldTick (rủi ro đã nhìn thấy, chưa đo):** ~86 cặp
   directed perceived × 2 đội × 27000 chu kỳ ≈ 4.6M perceivedMate/trận
   (đã memoise theo cặp trong chu kỳ). A/B sẽ đo runSeconds/trận; nếu
   chậm bất thường thì ghi finding, không tối ưu mù.
5. **§6.3 MUST NOT — đã đối chiếu diff:** perception.ts, offball.ts,
   team-roles.ts, phaseAt, orbit/restart, SHAPE-LINES đều không đụng
   (diff sim.ts chỉ 14 hunk đúng vị trí hook + types.ts 3 field).
   Pre-existing uncommitted changes vẫn nguyên, không commit/chạm.

Còn lại: chờ suite đầy đủ; rồi A/B line-hold vs băng baseline; rồi
thí nghiệm B-21; rồi commit đúng file của mình.

