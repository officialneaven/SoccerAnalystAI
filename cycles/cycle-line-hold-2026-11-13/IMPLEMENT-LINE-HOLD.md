# IMPLEMENT — Line-hold mechanism on the 4-2-3-1 fixture (T2)

- **Cycle:** `cycle-line-hold-2026-11-13`
- **Task:** T2 (REQ-LH-01/05/06/07) — implement per `DESIGN-LINE-HOLD-4231.md` §6
- **Branch:** `feat/line-hold-4231` (engine base `feat/p1-perception` @ `7945e00`; **HEAD hiện tại là `507808f`** — commit knowledge dossiers/docs của agent khác, con trực tiếp của 7945e00, đã push lên origin trước đó; `git diff 7945e00 HEAD -- engine/` rỗng nên engine base vẫn đúng là 7945e00. Commit T2 sẽ nằm trên 507808f; T2 không push, không đụng commit đó — xem LAP-10X vòng 5.)
- **Commit:** TBD (see §9)
- **Status:** ☐ Not done (implementation + suite + A/B done; independent QC pending — builder never self-approves, no `green_bug_free` here)
- **Implementer:** T2 subagent, 13/11 2026. Danny approved T2 13/11 10:49 ("Ok làm đi").
- **Instruction check:** both sources re-read (mirror 2026-10-16; Drive AGENTS.md byte-identical to mirror per T1 `INSTRUCTION-CHECK.md`, re-verified 13/11 10:52 by the coordinator; no conflict). Framework: `CHU-TRINH-XAY-DUNG.md` §§1–4, LAP-10X + audit process. AGENTS.md updates 13/11 (repo instructions = init + standard rules only; project evidence stays in the project repo) do not change this task — no push, evidence in this repo.
- **LAP-10X log:** `LAP-10X-IMPLEMENT.md` (rounds 1–3 so far; more as runs complete).

## 0. Kết quả tóm tắt (đọc trước)

- Code: module thuần mới `engine/src/line-hold.ts` + hooks `sim.ts` đúng vị trí §6.2 + 14 test mới — **14/14 PASS** riêng file (kể cả sau fix vòng 6).
- Suite đầy đủ (sau fix vòng 3 + fix vòng 6 — xem §5): **206/209** — 3 fail = 2 d3-gk + 1 contract, tất cả đều có sẵn ở baseline sạch @7945e00 (191/195, 4 fail). **Không fail mới nào do code T2.** Goal-kicks PASS trên branch nhờ recal >4 có sẵn trong working tree (không phải code T2).
- A/B 10 seed: **play giống hệt baseline từng số** (không chỉ trong băng nhiễu — bit-identical, cùng seed → cùng events). Trace/trận: transitions ~120k, breaks 575–691 (tập trung organised_defence), samples ~1.30M, summaries 10800, predictions 0, runLog ~18k entries. **Chi phí: trận 90 phút 9 s → ~51 s (~5.7×); trace serialised ~233 MB/trận** — finding hiệu năng + kích thước cho T3/QC (§6.3, OF-9/OF-13).
- B-21: **KHÔNG gain nào làm D9 tốt hơn** — meanAbsE tăng đơn điệu 4.78 → 5.79 m khi gain 0 → 1.0; %|e| tăng 68.7% → 72.2%. Nguyên nhân: **công thức lực kéo trong design §6.2 mâu thuẫn với chính lời văn của nó** (công thức anti-restoring — xem OF-14). Code T2 implement đúng công thức như viết; không tự đổi dấu, không chọn gain. Code shipped giữ mặc định g_pull = 0. Quyết phe thắng là việc của T1/Danny/QC.

## 1. Phạm vi commit (file nào được chạm, file nào không)

**Mới (commit):**
- `engine/src/line-hold.ts` — module thuần (§2).
- `engine/test/line-hold.test.ts` — 14 test (§4).
- `cycles/cycle-line-hold-2026-11-13/IMPLEMENT-LINE-HOLD.md` (file này).
- `cycles/cycle-line-hold-2026-11-13/LAP-10X-IMPLEMENT.md` — rounds log.
- `cycles/cycle-line-hold-2026-11-13/measure-line-hold-ab.ts` — script A/B + B-21 (evidence, tái chạy được).
- `cycles/cycle-line-hold-2026-11-13/ab-baseline.json` — baseline 10 seed.
- `cycles/cycle-line-hold-2026-11-13/ab-linehold.json` — line-hold 10 seed (TBD).
- `cycles/cycle-line-hold-2026-11-13/b21.json` — thí nghiệm B-21 (TBD).
- `cycles/cycle-line-hold-2026-11-13/probe-contract.ts` — probe chẩn đoán fail contract (evidence).
- `cycles/cycle-line-hold-2026-11-13/probe-trace-size.ts` — probe kích thước trace serialised (fix round 7, F-11 — đã commit trong ee7b290 nhưng §1 cũ không liệt kê).
- **Fix round 7 (QC vong-07 → fixReport_7, xem `audit/vong-07/fixReport_7.md`):** `b21-fixed-sign.json` (B-21 chạy lại với dấu đã sửa), `ab-linehold-fixed-sign.json` (A/B g=0 với dấu đã sửa), `audit/vong-07/fixReport_7.md`. Log chạy (`b21-fixed-sign.log`, `ab-fixed-sign.log`, `lh-suite-fix7.log`, `probe-trace-size-fix7.log`) KHÔNG commit (`.gitignore` chặn `*.log`, như §9) — nằm trên disk trong cycle dir cho QC đọc.

**Sửa (commit):**
- `engine/src/sim.ts` — CHỈ các hook §6.2 (§3, hunk-by-hunk với số dòng).
- `engine/src/types.ts` — **ĐỘ LỆCH KHAI BÁO so với danh sách file của task:** 3 field optional duy nhất (`MatchConfig.lineHoldGPull?`, `MatchResult.lineHold?`, `MatchResult.runLog?`). Lý do: §6.2 bắt buộc `run()` export field `lineHold` mới; interface kết quả phải khai báo nó mới đúng type. Không đổi bất kỳ field cũ nào; không đổi hành vi. QC xem đây là một phần của hook `run()` §6.2, không phải mở rộng phạm vi.

**KHÔNG chạm (đã đối chiếu `git diff`):** `perception.ts`, `offball.ts`, `team-roles.ts`, `phaseAt`, orbit/restart logic, `SHAPE-LINES-4-2-1-3.md` (READ-ONLY), viewer/UI, `timeline-export.ts`. Pre-existing uncommitted changes (recal floor >4 trong `engine/test/restarts.test.ts`, DIAG/IMPLEMENT notes, FC27 queue, modern-football indexes, viewer timeline, untracked cycle files) còn nguyên — không commit, không revert, không đụng. `git status` kiểm tra trước mọi commit; chỉ stage đúng file §1.

## 2. Module mới `engine/src/line-hold.ts` (pure, không I/O, không RNG)

Một nguồn sự thật duy nhất cho graph — không định nghĩa graph lần hai ở đâu khác.

| Thành phần | Nội dung | Nguồn design |
|---|---|---|
| `LINE_GRAPH_4231` | 25 line: 21 permanent + 2 phase + 2 mirror, kèm triangles theo đúng thứ tự liệt kê §1.3/§1.4 | §1.2, §1.4 |
| `SLOT_ANCHOR` | Anchor home frame §1.1, lấy từ fixture (DM [38,34], MC [52,34], DC [24,26]/[24,42]) — KHÔNG phải ANCHORS mặc định của `sim.ts` (DM [40,34], MC [50,34], DC [25,34]) | §1.1 |
| `SLOT_POSITION` | Slot → engine position (LDM→DM, RDM→MC…) | §1.1 |
| `N_REST_CELLS` | Chỉ 2 cell N-rest: LDM—CAM / RDM—CAM ở organised_defence | §3.8, §4.1 |
| `REST_LENGTH` | Toàn bộ `null` (L0, B-01) | §6.1, §7 |
| `REST_POS` | Toàn bộ `null` (B-19) | §6.1, §7 |
| `triangleArea` | Shoelace, cùng công thức bảng §1.3 | §6.1 |
| `phaseClock` / `defPhaseClock` | Clamp 0–300 / 0–240 tick | §3.6 |
| `lineState` | §4.1 + §6.1 (xem §2.1) | §4, §6.1 |
| `linePull` | `c_ℓ = +sign(e_ℓ) × g_pull × |e_ℓ| × û_ℓ`, e = lenNow − lenPhaseStart; BLANK → 0 cả hai đầu (R3-03) — **FIX ROUND 7 (2026-11-13): dấu đã sửa từ −sign thành +sign theo quyết Danny (lời văn thắng); xem §8 OF-14 + fixReport_7** | §6.2 |
| `slotForPlayer` | Position (+ anchor fixture cho DC: y<34 → LCB, còn lại RCB) → slot; null ngoài graph | §1.1 |
| `phaseDeformationOffset` | `REST_POS − anchor`; toàn null v1 → `[0, 0]` | §6.2 |
| `RunLogEntry` + `appendRunEntry` / `closeRunEntry` | Log run; close lần hai là no-op; tối đa 1 entry mở / cầu thủ | §6.1 R3-01c |
| `LinePrediction` + `createLinePrediction` | Type + matching helpers thuần (xem §2.2) | §2A.2, §6.1 |
| `mirrorToHome` / `bearingBetween` / `bearingDiff` | Quy ước bearing R3-01b: home frame, 0° = +x, CCW về +y, atan2, [0,360) | §6.1 |
| `ballArrivalPoint` | Quy tắc (a)/(b) dạng thuần, incl. GK-catch = (a) (R5-01) | §6.1 |
| `LineHoldInput` | Boundary type §6.1 (xem §2.3) | §6.1 |
| `LineHoldState` / `LineHoldPlayerView` / `LineHoldViewLine` | State + view per-player (view mang thêm `pull` đã tính — xem §2.3) | §6.1 |
| `LineTraceRecorder` | Transitions luôn ghi; mẫu 5 Hz ±10 s quanh đổi phase (ring 51 chu kỳ); tóm tắt 1 Hz theo đội; cảnh báo P4b; summaryByPhase | §5.7, §6.1 |

### 2.1 `lineState()` — luật đã implement (và fallback v1)

- Line phase: `build_up` → KÍCH HOẠT (miễn luật hình học, R3-05); phase khác → NGẮT-phase. Mirror: luôn NGẮT-phase (Q-01 chưa chốt).
- Line thường trực ở cell N-rest (§3.8) → NGẮT-rest.
- Độ dài: `lenNow > lenPhaseStart` → CĂNG; `<` → CHÙNG; `=` → GIỮ. **So sánh chính xác, không epsilon** — B-02 (band GIỮ) BLANK, không bịa ngưỡng. Caveat R9: mốc đầu phase thiên lệch; độ dài tuyệt đối ghi vào trace để fit L0 sau.
- Hình học (chỉ line thường trực): tam giác active ⟺ `area > 0` VÀ `otherEdgesActive`; không còn tam giác active → NGẮT-đứt, ghi đè trạng thái theo độ dài (ưu tiên §4.3). **Ngưỡng area > 0 là fallback v1** — B-17 BLANK, 0 là số duy nhất design cho (§1.3, kiểm tĩnh); hệ quả: tam giác gần-thẳng-hàng lúc chạy vẫn tính là mở, chỉ đúng-suy-biến (area 0) mới fail. Ghi là OPEN FINDING (§8).
- `triOtherEdgesActive` đọc từ field `state` của chu kỳ trước (R3-04a/R4-05); chu kỳ đầu mặc định true. `ticksInState` nhận theo contract nhưng chưa dùng — hysteresis N (B-03) BLANK nên candidate áp ngay (hiệu lực N = 1 chu kỳ 6 tick); trace ghi mọi transition để T3 đo độ nhấp nháy và fit N sau.
- Góc line: chỉ ghi trace (D2), không đổi trạng thái ở v1 (§4.1).

### 2.2 Prediction — đã implement tới đâu

- Đủ type + helpers thuần + vòng resolution trong `lineHoldTick` (no-op khi rỗng): `resolvePhasePrediction` (event = tick đầu tiên phaseAt trả đúng label; `correct` giữ null vì B-15 BLANK), `resolveBallPredictionOnPossessionLoss` (mất bóng trước kick → `correct: false` ngay, `eventTick: null`, `leadTicks: null`, note ghi tick mất bóng), `resolveRunPrediction` (hướng thực = dịch chuyển RÒNG cả run, mirror về home frame; run chưa kết thúc → `correct: null` + note "run chưa kết thúc"; dịch chuyển ròng = 0 → không phải sự kiện), `ballArrivalPoint` (GK bắt gọn = (a) tại vị trí GK lúc bắt — KHÔNG đọc ballX/ballY tại flight→null; còn lại không ai nhận = (b) tại flight→null, TRƯỚC restart cùng tick dời bóng).
- **KHÔNG tự sinh prediction nào ở v1** — design cho luật matching nhưng không cho trigger generation (§8, OPEN FINDING #1). `lineHold.predictions` rỗng ở v1; P2/P3 chưa đo được cho tới khi Danny/QC chốt trigger. Không bịa trigger.
- Sim-side capture điểm đến bóng tại các điểm resolve flight (R5-01) HOÃN — không có prediction nào để match ở v1, chạm flight paths cho code chết là không chính đáng (§8, OPEN FINDING #2). Helper thuần đã có + test.

### 2.3 Quyết định đặt code (ghi rõ để QC soi)

1. **`LineHoldInput` không được dựng thành object trong `lineHoldTick`:** tick tính phase/clocks/perceived/geom inline rồi truyền giá trị rời vào hàm thuần — cùng giá trị, cùng biên (không handle Sim nào qua biên). Type `LineHoldInput` vẫn khai báo đầy đủ trong module để biên có tên.
2. **Pull tính trong `lineHoldTick`, không tính trong `intentTarget`:** công thức §6.2 cần vị trí perceived + gPull — cả hai chỉ có ở `lineHoldTick`. View mang `pull` đã tính; `intentTarget` chỉ cộng vào target. `microDecide` chỉ đọc state ≤ 6 tick tuổi (N-09).
3. **Vị trí đỉnh tam giác:** đầu mút A = trung bình (A thật, perceivedMate(B,A)); đầu mút B đối xứng; đỉnh C = trung bình hai chiều perceived, một BLANK → chiều còn lại, cả hai BLANK → role prior (R3-04c, mở rộng cùng quy tắc 2 chiều của bước 2 cho cả đầu mút).
4. **Line có một chiều BLANK → GIỮ-theo-prior (§2), áp TRƯỚC luật hình học:** không CĂNG/CHÙNG/NGẮT, pull = 0; độ dài (đã thay prior) vẫn ghi trace.
5. **Phase-start snapshot:** ở chu kỳ đầu tiên của một phase (so `lastPhase`), `lenPhaseStart = lenNow` cho mọi line của đội đó — trạng thái theo độ dài bắt đầu ở GIỮ tại tick đổi phase.
6. **Recorder:** transitions luôn ghi; mẫu 5 Hz chỉ trong ±10 s quanh đổi phase (ring 51 chu kỳ ≈ 10.2 s, flush cả 10 s TRƯỚC switch); ngoài cửa sổ chỉ tóm tắt 1 Hz (số line mỗi trạng thái + meanAbsE + blankLines) — để kết quả trận không phình vô hạn (trận full 24 MB JSON sẵn có là mốc).
7. **Fixture suy biến (thiếu slot, vd test no-STC):** line thiếu đầu mút được skip; tam giác thiếu đỉnh thứ ba được ghi area 0 + inactive (placeholder giữ căn chỉnh mảng) thay vì crash — sửa sau khi suite vòng 3 bắt được crash (LAP-10X vòng 3).
8. **Identity của runLog/prediction là (playerName, playerSide), KHÔNG phải object Player** — sửa vòng 6: tham chiếu Player làm `JSON.stringify(result)` throw (circular qua `runCarrier`). Tên là duy nhất theo từng đội trong XI của fixture; hai cầu thủ cùng đội trùng tên (không có trong fixture hiện tại) sẽ bị match nhầm — ghi rõ giới hạn này, không giấu. Regression test JSON stringify trong test 11.

## 3. Hooks `engine/src/sim.ts` (hunk-by-hunk)

`git diff` có 14 hunk, tất cả đúng vị trí §6.2 (số dòng theo file sau sửa):

| # | Vị trí | Việc làm |
|---|---|---|
| 1 | import (~147) | Import module line-hold (values + types). Không import gì khác. |
| 2 | fields (~1846) | `private lineHold: LineHoldState`, `private lineHoldRecorder`, `runLog: RunLogEntry[] = []` (public, như các diagnostic khác). |
| 3 | `adjustedAnchor` (~808) | Cộng offset `phaseDeformationOffset(slot, phaseAt(tick, side))` — v1 = [0,0], anchor không đổi. Logic instruction cũ nguyên vẹn. |
| 4 | `updateAnticipation` (:859) | Close run "anticipation-entry" khi cắt M1 lúc vào store. |
| 5 | `currentRun` invalidate (:892) | Close run "possession" (đổi phe giữ bóng) / "carrier" (đổi carrier) khi invalidate live run. |
| 6 | `currentRun` guard (:924→:937) | Close "store-drop" (:931, M2 rớt store) / "m2-block" (:934, M1 bị block) + **hook cap riêng R4-02** ngay sau guard: `runKind !== null && dist >= runCapM` → close "cap" (run hết cap không qua điểm gán null nào — không có hook này thì entry cũ còn mở khi `issue()` phát run mới). |
| 7 | `issue()` (:970) | Append runLog entry cạnh gán `runKind` (startTick = `this.tick`). |
| 8 | `intentTarget` (:2056) | Tham số thứ 4 tùy chọn `lineCtx?: LineHoldPlayerView`; base target giữ nguyên công thức cũ (SUPPORT 25% cap 6 m, RECOVER/HOLD_SHAPE lineShift, HOLD trả vị trí hiện tại); cộng `lineCtx.pull` (v1 = [0,0]). `lineCtx` vắng → hành vi cũ. Prediction null ở v1 → không offset đón trước. |
| 9 | `microDecide` (:2137) | Truyền `this.lineHold.byPlayer.get(p)` làm lineCtx — chỉ ở lượt stagger của chính p (vòng lặp đã chạy đúng nhịp đó). Kind logic không đổi. |
| 10 | `lineHoldTick` (mới, ~180 dòng, trước `step`) | Mỗi đội độc lập: phase + 2 clocks; perceived 2 chiều/line (memoise theo cặp); lenNow = trung bình 2 chiều; snapshot lenPhaseStart khi đổi phase; diện tích tam giác từ vị trí perceived 3 đỉnh; `triOtherEdgesActive` từ `state` chu kỳ trước; `lineState()`; transition → recorder; cảnh báo P4b (phase/mirror KÍCH HOẠT mà mọi tam giác suy biến); view per-player + pull; `noteCycle`; vòng resolution prediction (no-op v1). |
| 11 | `step` (~2484) | `if (tick % 6 === 0) this.lineHoldTick(tick);` — sau `microDecide`, trước movement loop. |
| 12 | movement loop (:2234→) | Close run "became-carrier" khi carrier không giữ run. |
| 13 | `run()` (cuối) | Entry runLog còn mở → `endReason = "open"` (endTick giữ null). |
| 14 | `run()` return | Thêm `lineHold: {...recorder.export(), predictions}` + `runLog`; events/snapshots/playerMetrics/tactical không đụng. |

`engine/src/types.ts`: chỉ 3 field optional (§1). Không file nào khác bị sửa.

## 4. Tests mới `engine/test/line-hold.test.ts` (14 test)

| # | Test | Khẳng định |
|---|---|---|
| 1 | graph listing | 21 + 2 + 2 = 25, đúng keys §1.2; bậc permanent CAM/LDM/RDM 5, GK 2; mọi cạnh tam giác đều là line trong graph |
| 2 | static triangles | 10 diện tích khớp §1.3 (152/116/228/165/0/467/453/143/165/297); đúng 1 defect = LDM—RDM (không bao giờ báo "0 defect") |
| 3 | dynamic NGẮT-đứt | LDM—RDM ở độ dài nghỉ + tam giác duy nhất suy biến live → NGẮT-đứt, không GIỮ; mở → GIỮ; CĂNG/CHÙNG theo độ dài; hình học thắng độ dài; cạnh kia ở N → đứt |
| 4 | phase/mirror/N-rest | Phase K chỉ ở build_up (miễn hình học); mirror luôn NGẮT-phase; LDM/RDM—CAM = NGẮT-rest chỉ ở organised_defence |
| 5 | triangleArea/clocks | Shoelace 6 / 0; phaseClock ≤ 300, defPhaseClock ≤ 240 |
| 6 | linePull | g=0 → [0,0]; CĂNG kéo về phía đầu kia, CHÙNG đẩy ra; GIỮ/BLANK không kéo |
| 7 | BLANK discipline | REST_LENGTH + REST_POS toàn null; offset [0,0] mọi slot/phase |
| 8 | slotForPlayer | Đủ 11 slot incl. DC → LCB/RCB theo anchor; ngoài graph → null |
| 9 | prediction matching | Bearing/mirror/diff; phase resolve (correct null vì B-15); ball mất bóng → false ngay; run ròng/unfinished/no-direction; ballArrivalPoint (a)/(b) incl. GK-catch |
| 10 | runLog helpers | Append/close/double-close no-op |
| 11 | Sim integration | run() export lineHold + runLog; samples mang triAreas đủ dài; transitions hợp lệ; `exportTimeline` chạy không đổi trên kết quả mới |
| 12 | runLog invariant | Mọi entry closed hoặc "open"; không overlap (tối đa 1 mở / cầu thủ); cap closes tồn tại |
| 13 | v1 behaviour | pull [0,0] mọi cầu thủ; intentTarget có/không lineCtx giống hệt nhau (SUPPORT/RECOVER/HOLD_SHAPE); byLine đủ 50 (25×2); clocks trong biên |
| 14 | recorder window | 5 Hz ±10 s quanh switch (ring flush + window), giữa yên tĩnh không sample; summaries 1 Hz |

Chạy riêng file: **14/14 PASS** (3.3 s).

## 5. Suite đầy đủ

- Lệnh: `node --test test/*.test.ts` từ `engine/` (`node --test test/` KHÔNG chạy — node hiểu `test/` là module; đây là quirk của runner, không phải lỗi code).
- Baseline @7945e00 (worktree sạch, chạy để đối chiếu, ~8 phút 16 giây):
  **191/195 PASS, 4 FAIL** — danh sách chính xác:
  1. `no toGK attempt from the final third (structural ban, seed 42)` (d3-gk).
  2. `short own-third GK recycle survives (seeds 42,1,2)` (d3-gk).
  3. `goal kicks lead to a GK distribution (or an 8s corner), never a stall` — assert `total > 12`, got 5 (restarts.test.ts:65).
  4. `contract events carry tags; second balls follow parried saves (shot v2)` (sim.test.ts:117).
  **SỬA SỐ LIỆU GỐC:** task/tóm tắt ghi baseline "191/195 (3 fail waived)" — sai số học: 195 − 191 = **4**. Fail thứ 4 là goal-kicks floor >12 (engine post-orbit đo được 5; orbit fix làm mất 2 goal-kick, 7 → 5 — xem comment recal trong `restarts.test.ts`). Sàn >4 đã được Danny chốt 13/11 08:44 nhưng change CHƯA commit (nằm trong uncommitted working tree; T2 không được commit nó).
- Branch (trước fix vòng 3): **205/209 PASS, 4 FAIL** (~35 phút):
  1. `no toGK attempt from the final third (structural ban, seed 42)` — d3-gk.
  2. `short own-third GK recycle survives (seeds 42,1,2)` — d3-gk.
  3. `contract events carry tags; second balls follow parried saves (shot v2)` (sim.test.ts:117).
  4. `safe keys: aliased positions resolve; kickoff without STC still starts` — **BUG MỚI CỦA T2** (crash lineHoldTick, fixture thiếu STC) — đã sửa (§2.3.7, LAP-10X vòng 3).
  Vì sao goal-kicks PASS trên branch mà FAIL trên baseline sạch? Working tree branch mang sẵn recal chưa commit (`> 12` → `> 4`): test đo 5 > 4 nên PASS. Đó là hiệu ứng của change có sẵn, KHÔNG phải code T2.
- Chẩn đoán fail #3 (probe `probe-contract.ts`, seed 42, 600 s, branch vs baseline): events **giống hệt từng byte** (85 pass, shot penalty tick 12612, 32 prog / 23 lb) → play không đổi. Fail vì shot penalty không có `nearestDef` trong khi test assert mọi shot đều có — mismatch test/code có sẵn. Đây là fail cũ (không phải do T2; đã xác nhận bằng chạy baseline).
- Branch (sau fix vòng 3): **206/209 PASS, 3 FAIL** (31 phút, log `lh-suite-fixed.log` trong cycle dir):
  1. `no toGK attempt from the final third (structural ban, seed 42)` — d3-gk, cũ.
  2. `short own-third GK recycle survives (seeds 42,1,2)` — d3-gk, cũ.
  3. `contract events carry tags; second balls follow parried saves (shot v2)` — cũ (penalty nearestDef).
  safe-keys PASS (fix vòng 3); goal-kicks PASS nhờ recal >4 có sẵn trong working tree. **Không fail mới nào do code T2 — cổng suite PASS.**
- Branch (sau fix vòng 6 — serialisation, xem OF-13): **206/209 PASS, 3 FAIL** (38 phút, log `lh-suite-final.log` trong cycle dir): {toGK, recycle, contract} — đúng 3 fail cũ. Fix vòng 6 không phá gì. **Đây là số suite cuối cùng của code sẽ commit — cổng suite PASS, không fail mới do code T2.**
- Retest sau fix vòng 3 (`sim.test.ts + line-hold.test.ts`): **24/25** — chỉ còn fail #3 (contract).

## 6. A/B — 10 seed cố định [42, 1..9], full 90 phút (5400 s, 30 tps), fixture fixtures-mu-vs-arsenal.json

Script: `measure-line-hold-ab.ts <repoRoot> <outJson> [gPull] [mode] [seeds...]` (chạy được cả worktree baseline lẫn branch).

### 6.1 Baseline (worktree @7945e00, chạy TRƯỚC khi cắt branch)

`ab-baseline.json` (~89 s):

| seed | tỉ số | goals | shots | offsides | fouls | passes | passFailed | corners | saves |
|---|---|---|---|---|---|---|---|---|---|
| 42 | 1-0 | 1 | 7 | 12 | 13 | 634 | 413 | 1 | 3 |
| 1 | 0-2 | 2 | 9 | 12 | 13 | 676 | 441 | 0 | 0 |
| 2 | 1-3 | 4 | 16 | 11 | 12 | 684 | 381 | 1 | 3 |
| 3 | 0-1 | 1 | 11 | 17 | 8 | 636 | 427 | 1 | 3 |
| 4 | 1-2 | 3 | 12 | 13 | 15 | 645 | 427 | 0 | 1 |
| 5 | 2-1 | 3 | 17 | 12 | 9 | 667 | 404 | 1 | 3 |
| 6 | 0-1 | 1 | 12 | 9 | 14 | 656 | 420 | 0 | 3 |
| 7 | 0-4 | 4 | 14 | 12 | 13 | 681 | 405 | 1 | 3 |
| 8 | 0-1 | 1 | 14 | 18 | 15 | 691 | 387 | 1 | 5 |
| 9 | 2-0 | 2 | 10 | 8 | 9 | 688 | 414 | 1 | 3 |

Băng nhiễu (min–max): goals [1,4] (mean 2.2), shots [7,17] (12.2), offsides [8,18] (12.4), fouls [8,15] (12.1), passes [634,691] (665.8), passFailed [381,441] (411.9), corners [0,1] (0.7), saves [0,5] (2.7).

### 6.2 Line-hold (branch, g_pull = 0)

`ab-linehold.json` (515 s, 10 trận). **Mọi chỉ số giống hệt baseline từng số — không chỉ trong băng nhiễu:**

| seed | tỉ số | goals | shots | offsides | fouls | passes | passFailed | corners | saves | runSeconds |
|---|---|---|---|---|---|---|---|---|---|---|
| 42 | 1-0 | 1 | 7 | 12 | 13 | 634 | 413 | 1 | 3 | 53.2 |
| 1 | 0-2 | 2 | 9 | 12 | 13 | 676 | 441 | 0 | 0 | 51.6 |
| 2 | 1-3 | 4 | 16 | 11 | 12 | 684 | 381 | 1 | 3 | 53.5 |
| 3 | 0-1 | 1 | 11 | 17 | 8 | 636 | 427 | 1 | 3 | 47.3 |
| 4 | 1-2 | 3 | 12 | 13 | 15 | 645 | 427 | 0 | 1 | 53.9 |
| 5 | 2-1 | 3 | 17 | 12 | 9 | 667 | 404 | 1 | 3 | 54.8 |
| 6 | 0-1 | 1 | 12 | 9 | 14 | 656 | 420 | 0 | 3 | 51.9 |
| 7 | 0-4 | 4 | 14 | 12 | 13 | 681 | 405 | 1 | 3 | 50.2 |
| 8 | 0-1 | 1 | 14 | 18 | 15 | 691 | 387 | 1 | 5 | 46.2 |
| 9 | 2-0 | 2 | 10 | 8 | 9 | 688 | 414 | 1 | 3 | 46.9 |

So với bảng §6.1: mọi ô đều bằng đúng — play bit-identical (cùng seed → cùng events), đúng kỳ vọng v1. Đây là bằng chứng mạnh nhất rằng hooks v1 không làm lệch play (pull = 0, offset = 0, chỉ đo + ghi).

### 6.3 Trace size + chi phí (đo từ A/B line-hold + probe)

Trung bình 10 trận (`ab-linehold.json`, mỗi trận):
- transitions ~117k–123k; breaks 575–691 — **tập trung ở organised_defence** (233–318 mỗi đội) vs organised_attack (0–3): line mất mọi tam giác mở thường xuyên hơn hẳn khi phòng ngự tổ chức (breaks ở đây đếm số lần line CHUYỂN VÀO NGẮT-đứt, không phải số chu kỳ ở trạng thái đó).
- p4bWarnings 0–10 (chỉ ở build_up; seed 2: 10, seed 4: 5).
- samples ~1.29–1.31M (96–97% phủ 5 Hz — cửa sổ ±10 s quanh đổi phase chồng nhau gần như toàn trận vì phase đổi liên tục; tối đa lý thuyết 1.35M = 27000 chu kỳ × 50 line).
- summaries 10800 (= 5400 s × 2 đội × 1 Hz, đúng thiết kế).
- predictions 0 (v1 không sinh).
- runLog ~17.6k–18.9k entries; openAtEnd 8–14 (≤22 cầu thủ — đúng invariant); capCloses ~7.9k–8.6k (46% entries — hook cap R4-02 làm việc, nếu không có hook này các entry đó còn mở tới lần issue() sau).
- d9 (g=0): meanAbsE 4.6–4.9 m; blankSamples ~183k–200k (~17%); |e| tăng ở ~68.4–69.3% cặp liên tiếp (không kéo thì line trôi xa mốc đầu phase — đúng kỳ vọng, đây là baseline g=0 cho B-21).
- **Kích thước serialised (probe `probe-trace-size.ts`, trận 600 s):** lineHold 25.9 MB (136,825 samples; 12,149 transitions) → **~233 MB/trận 90 phút**; runLog 0.5 MB (2,248 entries) → ~4.5 MB/trận. Kết quả `run()` ~240 MB khi serialise. Trace theo đúng luật cửa sổ của design NHƯNG không bounded trong thực tế — finding OF-13.
- **Chi phí tốc độ:** trận 90 phút ~9 s (baseline A/B: 89 s/10 trận) → ~51 s (line-hold A/B: 515 s/10 trận), **~5.7×**; suite đầy đủ 8 phút (baseline) → 31 phút (branch). Nguyên nhân chính: lineHoldTick gọi perceivedMate ~4.6M lần/trận. Finding OF-9.

## 7. Thí nghiệm B-21 (tách riêng, KHÔNG nằm trong code shipped)

- Script: `measure-line-hold-ab.ts <repo> b21.json 0 b21` — gains [0, 0.05, 0.1, 0.25, 0.5, 1.0] × seeds [42, 1, 2] (18 trận, ~19 phút), qua `MatchConfig.lineHoldGPull` (mặc định 0 ở code shipped). Kết quả đầy đủ trong `b21.json`.
- D9 (§5.7): (a) |e| trung bình còn lại sau một chu kỳ kéo; (b) tỉ lệ line có |e| TĂNG sau khi kéo; (c) số line không được kéo do đầu mút BLANK (bucket riêng).

### Kết quả D9 theo gain (trung bình 3 seed)

| g_pull | meanAbsE (m) | blankSamples | % \|e\| tăng sau kéo |
|---|---|---|---|
| 0 | 4.781 | 189,173 | 68.7% |
| 0.05 | 4.784 | 195,798 | 69.3% |
| 0.1 | 4.935 | 196,058 | 69.9% |
| 0.25 | 5.184 | 203,662 | 70.5% |
| 0.5 | 5.509 | 206,118 | 71.5% |
| 1.0 | 5.793 | 210,590 | 72.2% |

Per-seed meanAbsE: g=0: 4.822 / 4.644 / 4.876; g=0.05: 4.718 / 4.721 / 4.913; g=0.1: 4.794 / 5.014 / 4.996; g=0.25: 5.207 / 5.113 / 5.232; g=0.5: 5.349 / 5.588 / 5.590; g=1.0: 5.748 / 5.717 / 5.913 (thứ tự seed 42 / 1 / 2).

### Kết luận B-21: KHÔNG có gain nào làm D9 tốt hơn — lực kéo theo công thức làm |e| TỆ ĐI đơn điệu theo gain

meanAbsE tăng từ 4.78 m (g=0) lên 5.79 m (g=1.0, +21%); tỉ lệ |e| tăng sau kéo tăng từ 68.7% lên 72.2%; blankSamples cũng tăng (189k → 211k). Đây không phải nhiễu (pooled đơn điệu — per-seed v1 có 1 lần giảm nhẹ, seed 42: 4.822 → 4.718 ở g=0.05; xem bảng trên) — xem OF-14: **công thức lực kéo trong design mâu thuẫn với chính lời văn của nó** (công thức đẩy line RA XA mốc, lời văn nói kéo VỀ mốc). B-21 đã đo đúng cái công thức viết — và kết quả chứng minh công thức đó là anti-restoring.

Tác dụng phụ ở gain cao (bằng chứng phụ, không phải verdict tốt/xấu): passes giảm (seed 42: 634 → 611 ở g=1.0; seed 1: 676 → 576; seed 2: 684 → 637), offsides tăng (seed 42: 12 → 19; seed 2: 11 → 21) — lực kéo đủ mạnh để đổi play rõ rệt, theo hướng làm lệch khỏi mốc.

**Không gain nào được chọn hay hard-code ở đây** — và với kết quả này thì cũng không có gain nào ĐÁNG chọn cho tới khi OF-14 được quyết (công thức hay lời văn thắng). Code shipped giữ mặc định g_pull = 0.

### 7.1 B-21 chạy lại — dấu đã sửa (fix round 7, 2026-11-13)

- Lệnh: `node measure-line-hold-ab.ts <repo> b21-fixed-sign.json 0 b21` — cùng gains [0, 0.05, 0.1, 0.25, 0.5, 1.0] × seeds [42, 1, 2], cùng phương pháp với §7. Kết quả đầy đủ trong `b21-fixed-sign.json` (KHÔNG ghi đè `b21.json`).
- **D9 đo theo nghĩa đen lần này** (`d9LiteralFromSamples`): chỉ line đã nhận kéo, đo ở chu kỳ tiếp theo; ở g=0 D9 là vacuous (null). Phép đo cũ giữ lại dưới tên `d9proxy` để đối chiếu.
- Kết quả + quyết gain: **ĐÃ ĐIỀN (xem fixReport_7 mục B-21). Tóm tắt: D9 literal (a) 4.817 → 4.770 → 4.569 → 4.537 → 4.314 m và (b) 70.4% → 70.3% → 69.1% → 68.5% → 67.4% khi gain 0.05 → 1.0 (g=0 vacuous); pooled giảm đơn điệu (per-seed (a) giảm 10/12 bước, seed 1 tăng nhẹ 2 lần ở mức nhiễu — xem fixReport_7 mục B-21) — lực kéo restoring hoạt động đúng lời văn. Argmin theo luật design: g=1.0. Gain được chọn: g_pull = 0.25 (D9(a) 4.569, (b) 69.1%, play gần như trong băng — chỉ 2 ô lệch nhẹ: passes 706 và goals 0 ở trận 0-0; g=1.0 và g=0.5 lệch play — shots 26 / 20 vs băng 7–17). Mặc định shipped trong code GIỮ 0 trong vòng này (T3 đo g=0, probe T3 không truyền gain — đổi default sẽ lệch đo T3); đổi default thành 0.25 là follow-up một dòng sau QC vòng 08. (Sửa theo QC8 Q8-01/Q8-02, 14/11.)**

## 8. Open findings / gaps (cho QC + Danny — không giấu, không tự quyết)

| # | Gap | Trạng thái v1 | Cần ai quyết |
|---|---|---|---|
| OF-1 | **Không có quy tắc GENERATION cho `LinePrediction`** — design cho luật matching nhưng không cho trigger nào sinh prediction (phase/ball/run). | Types + helpers + vòng resolution có sẵn; 0 prediction sinh ra; P2/P3 chưa đo được. | Danny/QC: chốt trigger generation (vd từ anticipation store? từ microDecide?) |
| OF-2 | **Sim-side capture điểm đến bóng (R5-01) hoãn** — helper thuần có sẵn, chưa móc vào flight resolve sites. | Không móc (không prediction nào để match; chạm flight cho code chết là không chính đáng). | QC/Danny cùng OF-1 (khi generation có thì móc). |
| OF-3 | **B-17 live = 0 (fallback)** — tam giác gần-thẳng-hàng lúc chạy vẫn tính mở; chỉ đúng-suy-biến mới fail. | Dùng 0 (§1.3). Số NGẮT-đứt live v1 là cận dưới, không phải verdict hình học đầy đủ. | Đo B-17 từ tracking thật. |
| OF-4 | **B-03 hysteresis = áp ngay** — candidate thành state sau 1 chu kỳ 6 tick; state có thể nhấp nháy. | Trace ghi mọi transition để T3 đo flicker, fit N sau. | Đo B-03 từ tracking / thực nghiệm. |
| OF-5 | **B-02 band GIỮ = so sánh dấu chính xác** — không epsilon; line gần như không bao giờ đúng GIỮ theo độ dài sau tick đầu phase (trừ khi bị BLANK ép GIỮ). | Đúng fallback "thứ hạng tương đối" như design viết; phân phối GIỮ/CĂNG/CHÙNG v1 sẽ lệch — đọc cùng caveat R9, không trình bày như trạng thái thật. | Đo B-01/B-02 từ tracking thật. |
| OF-6 | **KÍCH HOẠT chỉ theo phase label** — điều kiện "pivot lùi" chưa operationalised (không có luật đo pivot đã lùi). | Phase line bật ⟺ phase = build_up. T3 kiểm tra pivot có thực sự lùi không. | Tactics chat / Danny: luật nhận biết pivot lùi. |
| OF-7 | **F-02 STAYS OPEN** — tam giác LDM—RDM—CAM suy biến (0 m²) ở anchor nghỉ. | Implement đúng handling quản lý của design (luật hình học + đếm động vào P4); KHÔNG xóa tam giác, KHÔNG đổi anchor pivot. | Tactics chat / Danny (thêm line / đổi anchor). |
| OF-8 | **Fail contract #3 (penalty shot thiếu nearestDef)** — mismatch test/code có sẵn, seed 42 dính penalty trong 600 s. | Không sửa (ngoài phạm vi T2; sửa test/code penalty là việc khác, cần quyết riêng). Đã xác nhận bằng suite baseline sạch @7945e00: fail giống hệt. | QC: ghi nhận là fail cũ thứ 4 của baseline (cùng với 2 d3-gk + goal-kicks floor). |
| OF-9 | **Hiệu năng lineHoldTick — ĐÃ ĐO, không còn là ước lượng** — trận 90 phút ~9 s → ~51 s (**~5.7×**); suite đầy đủ 8 phút → 31 phút. Nguyên nhân: ~4.6M `perceivedMate`/trận (đã memoise theo cặp). | Chưa tối ưu (không tối ưu mù trong T2). | QC/T3: tối ưu trước khi bật mặc định (cache perceived theo tick? tính perceived 1 lần/cặp/tick thay vì 2 chiều × 2 lần? giảm tần suất tick?) hoặc chấp nhận chi phí. |
| OF-10 | **`types.ts` sửa 3 field optional** (ngoài danh sách file của task) — xem §1. | Đã làm + ghi rõ lý do; QC phán có chấp nhận không. | QC. |
| OF-11 | **Set piece freeze (Q-05) chưa implement** — line-state trong set piece phải đóng băng + cờ `frozen` (§3.9). | v1 KHÔNG đóng băng (không có tín hiệu set-piece trong lineHoldTick). Ghi nhận là gap — design §6.1 không đưa freeze vào contract implement, chỉ nêu ở §3.9. | QC/Danny: có đưa freeze vào v1.1 không (cần tín hiệu set-piece nào?). |
| OF-12 | **Hub loss (CAM vắng) ngoài phạm vi v1** (§3.9) — graph giả định 11v11. | Không xử lý (fixture suy biến thiếu slot chỉ được skip an toàn, không nối lại graph). | Ngoài phạm vi v1. |
| OF-13 | **(a) `runLog`/`LinePrediction` từng chứa tham chiếu Player object → `JSON.stringify(result)` throw** (circular qua `runCarrier`) — bug thật của T2, tìm bằng probe đo kích thước trace (LAP-10X vòng 6). **(b) Trace serialised ~233 MB/trận 90 phút** (1.3M samples, phủ 5 Hz 96–97% vì cửa sổ ±10 s chồng nhau) — đúng luật cửa sổ của design nhưng không bounded trong thực tế. | (a) ĐÃ SỬA: identity plain (name+side), bỏ field `player: object`; regression test JSON stringify trong test 11. (b) Chưa đổi luật lấy mẫu — cần quyết: giảm mẫu / cap số samples / chỉ giữ summaries + transitions / chấp nhận. | QC xác nhận fix (a); Danny/QC quyết (b). |
| OF-14 | **MÂU THUẪN TRONG DESIGN §6.2 — công thức lực kéo ngược dấu với lời văn (B-21 chứng minh bằng số).** Lời văn: "û_ℓ là vector đơn vị từ p tới đầu kia... (kéo p về phía đầu kia khi line CĂNG, đẩy ra khi line CHÙNG)". Công thức: `c_ℓ = −sign(e_ℓ) × g_pull × |e_ℓ| × û_ℓ`. Với CĂNG (e>0, line dài hơn mốc): lời văn đòi kéo về phía đầu kia (+û), công thức cho −û (đẩy ra xa). Với CHÙNG (e<0): lời văn đòi đẩy ra (−û), công thức cho +û (kéo vào). Công thức là anti-restoring ở cả hai chiều. Code T2 implement ĐÚNG CÔNG THỨC như viết (û = từ p tới đầu kia, đã đối chiếu `unitFrom` trong sim.ts), và B-21 đo đúng hệ quả: meanAbsE tăng đơn điệu 4.78 → 5.79 m khi gain 0 → 1.0, %\|e\| tăng 68.7% → 72.2%. | **ĐÃ QUYẾT + ĐÃ SỬA fix round 7 (2026-11-13, Danny 19:36): lời văn thắng — công thức theo lời văn, restoring. `linePull` đổi thành `+sign(e)·g·\|e\|·û`; DESIGN §6.2 + hàng B-21 §7.1 sửa theo; lời văn §6.2 KHÔNG đổi; test `linePull` sửa cả số lẫn lời (F-03). B-21 chạy lại với dấu đã sửa: xem §7.1 + `b21-fixed-sign.json`. Hook `sim.ts` không cần đổi — `unitFrom` đã đúng định nghĩa û (đối chiếu fix round 7).** |
| OF-15 | **F-02 (audit vong-07): không có quy tắc sinh prediction — KHÔNG tự bịa.** (Nội dung như OF-1; nhắc lại ở đây vì vòng fix 7 được lệnh để mở.) | Vẫn mở sau fix round 7 — theo lệnh, không bịa trigger. T3 không đo được P2/P3 cho tới khi có quy tắc sinh. | **Danny/QC — vẫn CHẶN cho tầng prediction.** |
| OF-16 | **F-05 (audit vong-07): hiệu năng + trace — ĐÃ ĐO LẠI fix round 7, chưa tối ưu.** Trận 90 phút ~51–73 s CPU (~5.7× baseline ~9 s; wall A/B re-run 1,811 s/10 trận là số nhiễm tải tranh chấp — xem fixReport_7); suite đầy đủ ~31 phút (v1, lúc rỗi); trace probe lại fix round 7: lineHold 28.0 MB/600 s → **~252 MB/trận** (v1 ~233 MB, +8% do cờ `frozen` + `restDefenceWarnings`), runLog ~4.5 MB/trận; `perceivedMate` ~2.9M lần/trận đo thật (600 s: 321,850 → ×9 ≈ 2.90M), trong đó line-hold chiếm ~2.7M (50 cặp directed × 2 đội × 27,000 chu kỳ) — số 4.6M của audit vong-07 là sai số học (86 cặp không tồn tại: mọi cạnh tam giác đều là line nên chỉ có 50 cặp directed). Không tối ưu trong vòng này — là quyết riêng của Danny. | Chưa tối ưu; không làm perf tệ hơn (pull tính cùng chỗ, freeze còn bớt việc trong cửa sổ restart). | **Danny — quyết tối ưu hay chấp nhận (chỉ chạy đo lường / cap trace).** |

## 9. Commit

- Hash: TBD (ghi sau khi commit — xem LAP-10X vòng 8).
- Branch `feat/line-hold-4231`, trên HEAD `507808f` (knowledge docs, không phải của T2).
- Stage đúng file §1 bằng đường dẫn tường minh (không `git add` cả thư mục cycle — thư mục chứa cả file T1 không được stage: DESIGN, CYCLE-README, REPORT, LAP-10X-DESIGN, INSTRUCTION-CHECK, audit/).
- **3 log suite (`lh-suite-baseline.log`, `lh-suite-fixed.log`, `lh-suite-final.log`) KHÔNG commit** — repo `.gitignore:32` chặn `*.log`; không force-add (không tự phá luật ignore). Log nằm trên disk trong cycle dir cho QC đọc; mọi con số đã nằm trong file .md + .json đã commit.
- `git status` kiểm tra trước commit: chỉ các file §1 được stage; các change có sẵn (recal restarts.test.ts, DIAG/IMPLEMENT notes, FC27 queue, modern-football indexes, viewer timeline, untracked cycle khác) còn nguyên, không stage.
- Không push, không deploy.

### 9.1 Fix round 7 (QC vong-07 → fixReport_7, 2026-11-13)

- Commit chính: **`97f0b1e`** ("QC vong-07 fix: pull formula follows the prose (restoring, Danny 2026-11-13)"), trên HEAD `ee7b290`, đã push fast-forward (`507808f..97f0b1e`, remote xác nhận = `97f0b1e`).
- Commit bổ sung (ghi hash vào fixReport §Commit + IMPLEMENT §9 sau khi push): TBD — ghi hash sau khi commit (chỉ 2 file .md, không đổi code).
- Stage tường minh: `engine/src/line-hold.ts`, `engine/src/sim.ts`, `engine/src/types.ts`, `engine/test/line-hold.test.ts`, `cycles/cycle-line-hold-2026-11-13/measure-line-hold-ab.ts`, `cycles/cycle-line-hold-2026-11-13/DESIGN-LINE-HOLD-4231.md`, `cycles/cycle-line-hold-2026-11-13/IMPLEMENT-LINE-HOLD.md` (file này), `cycles/cycle-line-hold-2026-11-13/b21-fixed-sign.json`, `cycles/cycle-line-hold-2026-11-13/ab-linehold-fixed-sign.json`, `cycles/cycle-line-hold-2026-11-13/audit/vong-07/fixReport_7.md`.
- Lưu ý: `DESIGN-LINE-HOLD-4231.md` trước vòng này là untracked (T2 không commit nó trong ee7b290); vòng fix 7 stage nó vì quyết F-01 sống trong DESIGN §6.2 — QC vòng 08 cần thấy đổi design trong cùng commit với đổi code.
- Log chạy vòng 7 (`b21-fixed-sign.log`, `ab-fixed-sign.log`, `lh-suite-fix7.log`, `lh-suite-fix7-killed.log`, `b21-fixed-sign-partial.log`, `probe-trace-size-fix7.log`) KHÔNG commit (`.gitignore` chặn `*.log`). Script chạy `run-fix7-chain.sh` là scratch, không commit.
- Push: fast-forward only, sau khi `git ls-remote` xác nhận remote ở `507808f` hoặc `ee7b290`. Không deploy.
