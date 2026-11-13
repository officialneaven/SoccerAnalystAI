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

## Vòng 3 — Suite đầy đủ: 205/209, 1 bug thật của con + 1 fail cũ (13/11 ~12:35)

Suite đầy đủ (branch, `node --test test/*.test.ts`, ~35 phút — lưu ý:
`node --test test/` KHÔNG chạy được, node hiểu `test/` là module;
phải dùng glob `test/*.test.ts` như task ghi):
**205/209 PASS, 4 FAIL:**
1. `no toGK attempt from the final third` (d3-gk) — nghi cũ.
2. `short own-third GK recycle survives` (d3-gk) — nghi cũ.
3. `contract events carry tags; second balls follow parried saves`
   (sim.test.ts:117) — nghi cũ.
4. `safe keys: aliased positions resolve; kickoff without STC still
   starts` — **BUG CỦA CON (mới):** `lineHoldTick` crash
   `Cannot read properties of undefined (reading 'input')` khi fixture
   không có STC: line CAM—LW có tam giác qua ST, `vertexPos` gọi
   `playerOfSlot.get("ST")!` = undefined. Nguyên nhân: vòng line chỉ
   skip line thiếu đầu mút, không skip tam giác thiếu đỉnh thứ ba.

Sửa trong vòng này (bug #4):
- Trong vòng tam giác của `lineHoldTick`: đỉnh thứ ba vắng slot thì
  push placeholder (area 0 + otherEdgesActive false — tam giác không
  đánh giá được thì KHÔNG active) và `continue`, giữ căn chỉnh mảng
  với `line.triangles`. Không đổi luật cho fixture đủ XI.
- Retest `sim.test.ts + line-hold.test.ts`: **24/25** — safe-keys PASS,
  chỉ còn contract fail.

Chẩn đoán fail #3 (bằng probe so sánh trực tiếp, không suy đoán):
- Chạy cùng scenario (seed 42, 600 s) trên branch và worktree baseline
  @7945e00: **events giống hệt từng byte** (cùng 85 pass, cùng shot
  penalty tick 12612, cùng 32 prog / 23 lb). Play không đổi — code
  line-hold không làm lệch play (pull = 0, offset = 0).
- Fail #3 là do shot PENALTY không có `nearestDef`
  (`resolvePenaltyFlight` emit shot không kèm nearestDef) trong khi test
  assert mọi shot đều có nearestDef — mismatch test/code có sẵn từ
  trước, seed 42 dính penalty trong cửa sổ 600 s nên fail. Đây là fail
  cũ (ứng viên fail waived thứ 3), KHÔNG phải do T2 — chờ suite baseline
  đầy đủ xác nhận danh sách 3 fail waived.
- Đang chạy suite baseline đầy đủ trong worktree để đối chiếu chính xác
  (không kết luận "cũ" chỉ bằng trí nhớ).

Còn lại: (a) chờ suite baseline → đối chiếu 3 fail; (b) chạy LẠI suite
đầy đủ trên branch SAU fix (cổng yêu cầu — fix dù nhỏ cũng phải chạy
lại toàn bộ); (c) A/B line-hold; (d) B-21; (e) commit.

## Vòng 4 — Baseline đầy đủ: 191/195 với 4 fail, KHÔNG phải 3 (13/11 ~05:15)

Suite baseline trong worktree sạch @7945e00 (`node --test test/*.test.ts`,
~8 phút 16 giây — nhanh hơn suite branch vì không có line-hold):
**191/195 PASS, 4 FAIL:**
1. `no toGK attempt from the final third` (d3-gk).
2. `short own-third GK recycle survives` (d3-gk).
3. `goal kicks lead to a GK distribution (or an 8s corner), never a stall`
   — assert `total > 12`, got **5** (restarts.test.ts:65).
4. `contract events carry tags...` (sim.test.ts:117) — cùng lỗi penalty
   nearestDef như chẩn đoán vòng 3.

**SỬA SỐ LIỆU GỐC:** Tóm tắt/task ghi baseline "191/195 (3 fail waived)"
— sai số học: 195 − 191 = **4**. Commit orbit ghi "3 fail waived" cũng
sai tương tự. Fail thứ 4 là goal-kicks floor >12 (đo được 5 trên engine
post-orbit — orbit fix làm mất 2 goal-kick, 7 → 5; xem comment recal
trong restarts.test.ts). Đây là fail CÓ SẴN, không phải do T2; sàn
>4 đã được Danny chốt 13/11 08:44 nhưng change CHƯA commit (nằm trong
uncommitted working tree — con không được commit nó).

Vì sao suite branch vòng 3 chỉ fail 4 mà KHÔNG có goal-kicks? Vì working
tree branch mang sẵn recal chưa commit (`> 12` → `> 4`): test đo 5 >
4 nên PASS trên branch. Đó là hiệu ứng của change có sẵn, KHÔNG phải
code T2. So sánh công bằng:
- Baseline sạch @7945e00: 191/195, fail = {toGK, recycle, goal-kicks,
  contract}.
- Branch (fix vòng 3 + working tree hiện trạng): kỳ vọng 206/209, fail
  = {toGK, recycle, contract} — goal-kicks PASS nhờ recal có sẵn,
  safe-keys PASS nhờ fix vòng 3. **Không fail mới nào do code T2.**
- Đang chạy suite đầy đủ trên branch SAU fix để xác nhận con số này.

Còn lại: chờ suite sau fix → A/B line-hold → B-21 → commit.

## Vòng 6 — A/B: play giống hệt từng số + 2 bug/thông số hiệu năng thật (13/11 ~06:00)

**Suite branch sau fix: 206/209 PASS, 3 FAIL** (31 phút, log
`lh-suite-fixed.log` trong cycle dir): chỉ còn {toGK, recycle,
contract} — đúng 3 fail cũ của baseline (trừ goal-kicks PASS nhờ recal
>4 có sẵn trong working tree). **Không fail mới nào do code T2.
Cổng suite PASS.** safe-keys PASS sau fix vòng 3.

**A/B line-hold 10 seed (515 s): play GIỐNG HỆT baseline từng số**
— mọi seed, mọi chỉ số (tỉ số, goals, shots, offsides, fouls,
passes, passFailed, corners, saves) đều bằng đúng baseline
(`ab-linehold.json`). Không chỉ "trong băng nhiễu" mà là bit-identical
(cùng seed → cùng events), đúng kỳ vọng v1 (pull = 0, offset = 0).
Chi tiết trace/trận (trung bình 10 seed):
- transitions ~120k/trận; breaks 575–691/trận — tập trung ở
  organised_defence (233–318 mỗi đội) vs organised_attack (0–3):
  line mất mọi tam giác mở thường xuyên hơn hẳn khi phòng ngự tổ chức.
- p4bWarnings 0–10/trận, chỉ ở build_up (seed 2: 10, seed 4: 5).
- samples ~1.30M/trận (96–97% phủ 5 Hz — cửa sổ ±10 s quanh switch
  chồng nhau gần như toàn trận vì phase đổi liên tục).
- summaries 10800/trận (= 5400 s × 2 đội × 1 Hz, đúng thiết kế).
- predictions 0 (v1 không sinh).
- runLog ~18k entries/trận; openAtEnd 8–14 (≤22 cầu thủ); capCloses
  ~8.3k (46% entries — hook cap R4-02 làm việc).
- d9 (g=0): meanAbsE 4.6–4.9 m; blank ~17%; |e| tăng ~68.7% cặp liên
  tiếp (không kéo thì line trôi xa mốc đầu phase — đúng kỳ vọng).

**BUG THẬT #2 (tìm bằng probe đo kích thước trace): `runLog` chứa
tham chiếu Player object → `JSON.stringify(result)` throw
"Converting circular structure" (qua `runCarrier`).** Export `run()`
theo §6.2 không serialise được là defect. Sửa: identity plain
(name+side) cho `RunLogEntry` + `LinePrediction` (bỏ field `player:
object`; `closeRunEntry`/`resolveRunPrediction` match theo name+side;
7 call site sim.ts + test cập nhật theo). Thêm regression test:
`JSON.stringify(r.lineHold)` + `JSON.stringify(r.runLog)` phải chạy
được; test line-hold 14/14 PASS lại sau sửa.

**Kích thước trace (probe 600 s, đo thật):** lineHold serialised
25.9 MB/600 s → **~233 MB/trận 90 phút** (1.3M samples); runLog
~0.5 MB/600 s → ~4.5 MB/trận. Kết quả `run()` ~240 MB khi serialise
— trace theo đúng luật cửa sổ của design NHƯNG không bounded trong
thực tế (96–97% phủ). Ghi là finding cho T3/QC (giảm mẫu / cap /
chấp nhận), không tự đổi luật lấy mẫu.

**Chi phí tốc độ (đo thật):** trận 90 phút 9 s (baseline) → ~51 s
(line-hold), **~5.7×**; suite đầy đủ 8 phút → 31 phút. Nguyên nhân:
lineHoldTick gọi perceivedMate ~4.6M lần/trận. Ghi là finding hiệu
năng (OF-9) — cần tối ưu trước khi bật mặc định, không tối ưu mù
trong T2.

Còn lại: chờ B-21 → cập nhật IMPLEMENT §6–§8 → commit.

## Vòng 7 — B-21: công thức lực kéo của design NGƯỢC DẤU với lời văn của chính nó (13/11 ~06:30)

B-21 xong: 18 trận, gains [0, 0.05, 0.1, 0.25, 0.5, 1.0] × seeds
[42, 1, 2], `b21.json`. D9 trung bình 3 seed:
- meanAbsE: 4.781 → 4.784 → 4.935 → 5.184 → 5.509 → 5.793 m
  (tăng đơn điệu, +21% ở g=1.0).
- %|e| tăng sau kéo: 68.7% → 69.3% → 69.9% → 70.5% → 71.5% → 72.2%.
- blankSamples: 189k → 211k.
- Tác dụng phụ ở gain cao: passes giảm (seed 42: 634 → 611; seed 1:
  676 → 576), offsides tăng (seed 42: 12 → 19; seed 2: 11 → 21).

**Kết luận: KHÔNG gain nào làm D9 tốt hơn — lực kéo làm |e| tệ đi
đơn điệu.** Chẩn đoán bằng cách đọc lại design §6.2 từng chữ:
- Lời văn: û là vector đơn vị từ p tới đầu kia; "kéo p về phía đầu
  kia khi line CĂNG, đẩy ra khi line CHÙNG".
- Công thức: `c_ℓ = −sign(e_ℓ) × g_pull × |e_ℓ| × û_ℓ`.
- CĂNG (e>0): lời văn đòi +û, công thức cho −û. CHÙNG (e<0): lời văn
  đòi −û, công thức cho +û. **Công thức là anti-restoring ở cả hai
  chiều — mâu thuẫn nội bộ của design, không phải lỗi implement.**
- Đối chiếu code: `unitFrom` trong sim.ts = (đầu kia − p)/|…| — đúng
  định nghĩa û của design; `linePull` implement đúng công thức như
  viết. Code T2 trung thực với công thức; B-21 đo đúng hệ quả của nó.
- Hành động: KHÔNG tự đổi dấu (đó là chọn phe trong mâu thuẫn của
  design — việc của T1/Danny/QC). Ghi OF-14 vào IMPLEMENT, kèm bảng
  B-21 đầy đủ. Không gain nào được chọn; code shipped giữ g_pull = 0.
  Follow-up đề xuất (không tự chạy): sau khi quyết phe thắng, chạy
  lại B-21 với phía đó để xem D9 có giảm không.

Còn lại: chạy suite đầy đủ LẦN CUỐI trên code cuối (sau fix vòng 6)
→ cập nhật IMPLEMENT §5/§9 → commit đúng file của mình.

## Vòng 8 — Suite cuối trên code cuối: 206/209, cổng PASS; đóng vòng implement (13/11 ~07:15)

- Suite đầy đủ lần cuối trên code cuối (sau fix vòng 6), 38 phút, log
  `lh-suite-final.log` trong cycle dir: **206/209 PASS, 3 FAIL** =
  {toGK, recycle, contract} — đúng 3 fail cũ của baseline. Fix vòng 6
  không phá gì. **Đây là số suite của đúng code sẽ commit.**
- Đối chiếu cuối: baseline sạch 191/195 (4 fail cũ) vs branch cuối
  206/209 (3 fail cũ — goal-kicks PASS nhờ recal >4 có sẵn trong
  working tree, không phải code T2) + 14 test mới đều PASS.
  **Không fail mới nào do code T2 ở bất kỳ vòng nào.**
- A/B 10 seed: play bit-identical với baseline. B-21: không gain nào
  tốt hơn g=0; OF-14 (công thức ngược dấu với lời văn) đã ghi đầy đủ,
  chờ T1/Danny/QC quyết — T2 không tự đổi dấu, không chọn gain.
- Còn lại duy nhất: commit đúng file §1 (IMPLEMENT §9) rồi báo cáo
  coordinator. Worktree baseline `~/workspace/lh-baseline-worktree`
  gỡ sau khi commit (đã hết việc so sánh baseline).
- LAP-10X: 8 vòng có log, mỗi vòng ghi phát hiện + sửa + còn lại.
  Vòng implement đóng ở đây; QC độc lập audit sau, T2 không tự
  approve, không ghi green_bug_free / Done.

## Vòng 5 — Runtime restart: suite sau fix chết giữa chừng + /tmp bị wipe + branch HEAD là 507808f (13/11 ~05:30)

- Runtime restart giữa lúc suite branch sau fix đang chạy (mới ~4 phút):
  run bị giết, **không có kết quả**, `/tmp` bị wipe sạch — các log
  `lh-suite.log`, `lh-suite-baseline.log`, `lh-baseline.log`,
  `lh-sim-retest.log` đều mất. Số liệu đã ghi trong LAP-10X vòng 1–4
  và IMPLEMENT-LINE-HOLD.md còn nguyên (workspace persistent), nhưng
  raw log evidence đã mất → **từ nay mọi log suite/A-B/B-21 ghi thẳng
  vào cycle dir (persistent), không ghi /tmp nữa.** Sẽ chạy lại baseline
  suite (~8 phút) để tái tạo log evidence, rồi chạy lại suite branch
  sau fix.
- Kiểm tra `git log` sau restart: HEAD branch `feat/line-hold-4231` là
  **507808f** "Knowledge: video dossiers 121-150..." — commit này là
  con trực tiếp của 7945e00, chỉ chạm dossiers/docs + `.gitignore`
  (`git diff 7945e00 HEAD -- engine/` RỖNG — không đụng engine).
  Branch này đã được agent khác (knowledge) push lên origin trước đó.
  **SỬA GHI CHÉP GỐC:** tóm tắt ghi "cắt branch mới off 7945e00" —
  đúng về engine base (7945e00), nhưng HEAD hiện tại là 507808f (commit
  knowledge có sẵn, không phải của T2). Commit của T2 sẽ nằm trên
  507808f; T2 không push, không đụng commit đó. Baseline @7945e00 vẫn
  đúng vì engine ở 507808f = engine ở 7945e00 (diff rỗng).
- Working tree sau restart: mọi change của T2 còn nguyên (sim.ts,
  types.ts, line-hold.ts, line-hold.test.ts, cycle docs) + các change
  có sẵn trước đó. Không mất code.


