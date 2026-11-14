# Fix Report vòng 11 — sửa DESIGN-T4-DELTA.md theo audit_11.md (FAIL: 1 Chặn / 7 Cần sửa / 3 Khuyến nghị)

- **Cycle:** `cycles/cycle-line-hold-2026-11-13/`
- **Đối tượng sửa:** `DESIGN-T4-DELTA.md` (delta T4 sau fix round 10).
- **Đối chiếu:** `audit/vong-11/audit_11.md` (Q11-01…Q11-11); code đọc lại:
  `engine/src/sim.ts`, `engine/src/line-hold.ts`, `engine/src/types.ts`;
  dữ liệu `t3-probe-seed8.json`, `b21-fixed-sign.json`, `ab-baseline.json`;
  script `measure-line-hold-ab.ts`.
- **Ngày sửa:** 2026-11-14 (giờ +07).
- **Quy tắc vòng:** không ghi đè vòng cũ. `audit_11.md` giữ nguyên;
  file này nằm trong `audit/vong-11/` (cùng vòng với audit nó sửa theo —
  như fixReport_10 nằm trong `audit/vong-10/`).
- **Kết quả:** 11/11 finding đã sửa trong delta. QC thiết kế lại = **vòng 12**
  (`audit/vong-12/`); implementation QC dời sang **vòng 13** (xem §4).

## §0. Verify trước khi sửa — mọi claim QC11 kiểm lại trên disk

| Finding | Claim QC11 | Kiểm lại | Kết quả |
|---|---|---|---|
| Q11-01 | `updateAnticipation` coi đổi carrier/possession là store mới hoàn toàn (`oldPlayers = []`) | `sim.ts:862-900`: `ctxChanged` (possession/carrier, `:870-872`), `oldPlayers = !ctxChanged && this.anticipation ? ... : []` (`:875-876`), reset `m2Entry*` toàn bộ khi ctx đổi (`:878-884`); comment "Newly entered (or context changed, so everyone is new)" | ✅ ĐÚNG — Chặn thật. Diff chỉ theo tên đi ngược ngữ nghĩa của chính hàm nó hook vào. |
| Q11-02 | `no-direction` không set `eventTick`/`note`, kẹt mở; run mở cuối trận (seed 42: `openAtEnd: 14`) không bao giờ resolve | `resolveRunPrediction` (`line-hold.ts:471-495`): nhánh net=0 trả `"no-direction"` không chạm field nào; sweep chỉ gọi khi `endTick !== null` nên nhánh `unfinished` không tới được; `b21-fixed-sign.json`: `openAtEnd: 14` (seed 42, g=0, `row.runLog.openAtEnd`) | ✅ ĐÚNG |
| Q11-03 | `lastSwitchTick` chỉ giữ switch cuối; switches probe đều chia hết cho 30 (1 Hz) | `line-hold.ts:639` `Record<TeamSide, number>`, set tại `:696`; `export()` `:733-746` không có lịch sử switch; `t3-probe-seed8.json`: home 1021 + away 999 tick, **100% chia hết cho 30** (tính bằng máy) | ✅ ĐÚNG |
| Q11-04 | SD quần thể vs mẫu khác 4 metric; pooled không định nghĩa; D9(b) hai nguồn; ≤2 tăng không chặn biên độ; ab mode 1 gain/lần gọi | Tính lại: SD quần thể shots 2,96 / mẫu 3,12 (allowance đổi [−8,+6]→[−9,+7]); `measure-line-hold-ab.ts:137-142` mode ab 1 gain/lần gọi, mode b21 6 gain × 3 seed; `:153-160` `summary.d9ByGain` chỉ mode b21, pooled = **trung bình per-seed** (`mean(sub.map(...))`); `row.d9`/`row.d9proxy` tính không điều kiện (`:116-117`) | ✅ ĐÚNG |
| Q11-05 | N không ghi phép đổi tick→chu kỳ; transitions không có field phase | Transition mẫu `{'tick': 12, 'team': 'home', 'line': 'LDM—CAM', 'from': 'GIỮ', 'to': 'CĂNG', ...}` — không có field phase; N đếm chu kỳ 6 tick, phân vị tính bằng tick | ✅ ĐÚNG |
| Q11-06 | 0,3 m² là LDM—CAM—LW, không phải LDM—RDM—CAM; live = 0,0 m² | MEASURE §2: LDM (25,9; 26,0), RDM (25,9; 26,0), CAM (26,2; 25,9); dòng 106: "LDM—CAM—LW **0,3 m²**"; shoelace LDM—RDM—CAM = \|2,59 − 2,59 + 0\|/2 = **0,0 m²** | ✅ ĐÚNG (lỗi kế thừa từ QC10, QC11 tự nhận) |
| Q11-07 | Tiêu đề cột + mở đầu + §8 vẫn "suy ra từ" | grep delta: dòng 200/208/639 (số dòng trước khi sửa) — "Suy ra từ" ở tiêu đề bảng, "suy ra từ chữ" ở mở đầu, "suy ra từ §3" ở §8; dòng 221 (20 m) là hệ quả số học, giữ được | ✅ ĐÚNG |
| Q11-08 | Không nêu cách lấy slot runner / map neighbour / luật slot null / GK | `slotForPlayer` (`line-hold.ts:288-308`, import `sim.ts:168`) bao đủ 11 vị trí fixture, default → null; không có hàm map ngược slot → cầu thủ | ✅ ĐÚNG |
| Q11-09 | Trôi số dòng: `:1021`→`:1019`, issue `:1017`→`:1011`, `LineHoldState :547`→`:548`, shape `:323`→`:324`, `:5049` trong `resolveCornerFlight`, "9 metric"→8 | `reflectAtEdge` gọi tại `sim.ts:1019`; `issue()` bắt đầu `:1011`; `LineHoldState` tại `:548`; predictions tại `types.ts:324`; `resolveCornerFlight` def `:4953` (chứa `:5049`); bảng allowance có 8 metric | ✅ ĐÚNG toàn bộ |
| Q11-10 | `pcMissingEntry` đếm sweep-miss; scope hook `:3294` không nêu | runLog append-only (QC10 đã grep: không có `runLog =`/`splice`); tại `:3294` chỉ store của carrier cũ có thể mở | ✅ ĐÚNG |
| Q11-11 | Chặn trên 2× của `suppressedFlips` không có cơ sở (candidate bị thay bằng giá trị thứ ba cũng đếm) | Lập luận đúng theo định nghĩa counter (đếm mọi candidate bị hủy) — vd thô A→B→C: B bị hủy = 1 suppressed, v1 có 0 flip-back ở đó | ✅ ĐÚNG |

## §1. Bảng sửa theo từng finding (11/11)

| ID | Mức | Sửa trong delta |
|---|---|---|
| Q11-01 | **Chặn** | §5.1: **khóa diff gồm context** — khóa member = `name\|side\|carrier\|possession` (cùng hai field `updateAnticipation` dùng tính `ctxChanged`, `sim.ts:862-900`). Đổi context → mọi member store mới đều tính là vào mới (như engine) + mọi prediction P-b đang mở bị **hủy trước** (note "hủy: đổi carrier tick N" / "hủy: đổi possession tick N"). Context không đổi → diff theo tên. Store mới null → hủy hết với note "hủy: store rỗng tick N". **(b) Bất biến re-entry:** prediction cũ hủy TRƯỚC KHI sinh mới — không bao giờ có 2 prediction P-b mở cùng `predictedEvent` cho cùng receiver (bảng resolution "số ít" đúng vì bất biến này). **(c) Exit giao cho cùng hook** (diff hai chiều: entry sinh, exit hủy, cùng khóa). Test unit mới: carrier đổi, member trùng tên ở lại store → prediction cũ hủy + mới sinh với đónPosition từ carrier mới. Counter `pbMemberEntries`/`pbGenerated` vẫn phải bằng nhau dưới khóa context. |
| Q11-02 | Cần sửa | §5.2: **(a)** sweep nhận `"no-direction"` thì tự đóng prediction: note "không có hướng (net=0)", `eventTick` = tick sweep, đếm `pcNoDirection` (mới). **(b)** cuối trận: trong `Sim.run()`, trước khi ráp `MatchResult`, đóng mọi P-c còn mở với note "run chưa kết thúc", `eventTick` giữ null (nhánh `unfinished` nay tới được qua epilogue, không qua sweep). **(c)** tiêu chí trễ cũ (không kiểm được) BỎ, thay bằng counter `pcLateResolve`: tăng khi sweep resolve một entry có `tick − endTick > 6` (chu kỳ lineHoldTick là 6 tick — `sim.ts:2534` `tick % 6 === 0` — nên đóng bình thường resolve trong ≤ 6 tick; trễ hơn = sweep bỏ một chu kỳ); fail nếu `pcLateResolve > 0`. QC11 chấp nhận giữ ngữ nghĩa T1 (`eventTick = startTick`, `leadTicks = 0` với P-c) — ghi nhận. |
| Q11-03 | Cần sửa | §6: **nguồn S = lịch sử switch** — recorder giữ `phaseSwitches: Array<{tick, team, from, to}>`, append trong `noteCycle` khi `lastPhase` đổi (cùng chỗ set `lastSwitchTick`, `line-hold.ts:696`), export qua `export()` + khai báo vào shape `lineHold` ở `types.ts:317` (như §5.4 làm cho counters). Độ phân giải 6 tick. `lastSwitchTick` giữ nguyên, không dùng cho D7. Tuyên bố "tick-chính-xác" nay có đường export thật (không còn dựa vào summaries 1 Hz). |
| Q11-04 | Cần sửa | §1: **(a)** allowance ghi rõ "SD QUẦN THỂ (chia n, không phải n−1)". **(b)** "pooled" = trung bình các giá trị per-seed (như `summary.d9ByGain` của script tính ở mode b21 — KHÔNG phải pair-weighted; chênh 0,001 ở B-21: 4,569 vs 4,570). **(c)** D9(b) lấy từ `d9.pctIncreased` (cặp đã pull, 70,4% → 69,1%), KHÔNG phải `d9proxy` (68,2% → 67,3%). **(d)** chặn biên độ: mỗi lần tăng trong ≤ 2 lần được phép phải ≤ 1,0%; gốc "2/12" ghi rõ là 4 bước liên-gain × 3 seed (MEASURE §124). **(e)** kế hoạch chạy tường minh: 3 lần gọi mode `ab` (mỗi gain một file `ab-t4-step0-g0.json` / `-g005.json` / `-g025.json`) + bước gộp bằng script mới `merge-ab-t4-step0.py` (implementer viết — tính paired delta + pooled D9 mean-of-rows, ghi `ab-t4-step0.json`). "9 metric" → **8 metric** (Q11-09). |
| Q11-05 | Cần sửa | §2: **(a)** công thức `N = ceil(phân vị_thời_gian_flip-back_theo_tick / 6)` (phân vị tính bằng tick, N đếm bằng chu kỳ 6 tick). **(b)** dwell trung vị tính **theo LINE** (khoảng cách giữa 2 transition liên tiếp cùng (team, line) — transitions không có field phase nên bỏ phân tách theo phase; baseline N=1 đo cùng cách từ `t3-probe-seed8.json`). |
| Q11-06 | Cần sửa | §8 B-17: "T3 đo ở t=2706: LDM—RDM—CAM = **0,0 m²** (shoelace từ vị trí MEASURE §2: LDM/RDM cùng (25,9; 26,0), CAM (26,2; 25,9))" + ghi rõ số 0,3 m² cũ là của tam giác LDM—CAM—LW. Grep toàn delta: chỉ còn đúng 1 chỗ trích "0,3 m²" (dòng này) — đã sửa, không còn chỗ nào khác. |
| Q11-07 | Cần sửa | §3: tiêu đề cột → "Quy ước (PROVISIONAL — câu §3 nó dựa vào + lý do chọn)"; mở đầu → "lớp phủ tạm theo quy ước thiết kế, dựa trên chữ của DESIGN §3 + anchor fixture"; §8 B-19 → "7 ô là quy ước thiết kế tạm dựa trên §3, không phải đo". Chỉ đổi lời, không đổi số. Dòng 20 m ("suy ra từ anchor") giữ nguyên — hệ quả số học, QC11 chấp nhận. |
| Q11-08 | Cần sửa | §5.2: slot runner = `slotForPlayer(p.input.position, p.input.anchor)` (`line-hold.ts:288-308`, import `sim.ts:168`); neighbour slot từ LINE_GRAPH_4231 (chỉ line permanent chứa slot runner); cầu thủ neighbour = quét `this.players` cùng side có slot đó (fixture 11/11 nên 1–1). Slot null → KHÔNG sinh P-c, đếm `pcSlotNull` (mới — báo số, không phải cổng fail: vị trí chưa map, không phải bug). GK: run của GK có neighbour permanent LCB + RCB (line GK—LCB/GK—RCB kind permanent) → sinh P-c bình thường, không trường hợp đặc biệt. |
| Q11-09 | Khuyến nghị | Sửa toàn bộ trích dẫn trôi: `sim.ts:1021`→`:1019` (reflect), issue `:1017-1043`→`:1011-1043`, `LineHoldState :547`→`:548`, shape predictions `:323`→`:324`, `:5049` xếp lại vào `resolveCornerFlight` (không phải site restart — restart thật chỉ `:5082/:5102/:5144`), "9 metric"→"8 metric" (§1). |
| Q11-10 | Khuyến nghị | §5.2: `pcMissingEntry` ghi rõ ngữ nghĩa — **đếm số lần sweep trượt** (một prediction thiếu tăng counter mỗi chu kỳ cho tới hết trận; cổng fail > 0 vẫn đúng cả hai cách đếm). §5.1: scope hook `:3294` — lặp qua MỌI prediction kind:"ball" đang mở (thực tế chỉ có phía carrier cũ — store là duy nhất cho carrier hiện tại). |
| Q11-11 | Khuyến nghị | §2: **bỏ chặn trên 2×** của `suppressedFlips`. Giữ chặn dưới 0,5× (mỗi flip-back bị loại đóng góp ≈ 1 suppressed); total vượt 2× là chuyện thường dưới churn nhiều trạng thái — chỉ báo cáo tỉ lệ, không fail. Hệ quả định nghĩa đủ 3 nhánh: total ≈ 0 + flicker giảm → báo cáo sai; total < 0,5× hiệu flip-back → báo cáo sai; total ≥ 0,5× → pass, báo cáo tỉ lệ. |

## §2. LAP focused trên phần đã sửa (theo khuyến nghị QC11 §4)

Chạy 2 vòng focused sau khi sửa (không phải LAP-10X đầy đủ — phần sửa là
11 điểm rời rạc trên delta đã qua LAP-10X + fix round 10; 2 vòng này kiểm
phần sửa mới khớp code thật không).

### G-R1 — §5.1 khóa context (Q11-01) vs code

- (a) Field context đọc được tại hook: `anticipationContext` là field của
  Sim (`sim.ts:1854`, `{possession, carrier} | null`, khởi tạo null) — hook
  tại `:2272`/`:3833` đều trong method của Sim nên đọc được trước/sau gọi.
  `ctxChanged` tính đúng từ hai field đó (`:870-872`).
- (b) Lần gọi đầu tiên: context cũ = null → tính là đổi context, mọi member
  là vào mới, không có prediction mở nào để hủy (cancel là no-op). Nhất quán,
  không cần luật riêng.
- (c) Thứ tự hủy-trước-sinh: bất biến "≤ 1 prediction P-b mở / receiver"
  giữ được vì cancel quét toàn bộ prediction mở trước khi sinh mới.
- (d) Counter: đổi context → entries = số member store mới, generated = cùng
  số; không đổi → entries = tên mới, generated = cùng số; store null →
  0 = 0. `pbGenerated = pbMemberEntries` vẫn đứng.
- (e) Trường hợp store mới trùng top-3 cũ sau đổi carrier: cả 3 tính là vào
  mới → hủy cũ + sinh mới — ĐÚNG theo ngữ nghĩa engine (lead point tính từ
  vị trí carrier MỚI; prediction cũ mang lead point của carrier cũ là stale).
  Đây chính là bug Q11-01 bắt được.
- **Kết quả: 0 hole mới.** (Ghi nhận: không có hole — phần sửa khớp code.)

### G-R2 — §5.2/§6/§1/§2 (Q11-02…Q11-05, Q11-08, Q11-11) vs code

- (a) Ngưỡng `pcLateResolve` (> 6 tick): `lineHoldTick` chạy tại
  `tick % 6 === 0` (`sim.ts:2534`) — chu kỳ 6 tick, một lần đóng bình thường
  được resolve trong ≤ 6 tick. Ngưỡng có căn cứ, không phải số bịa.
- (b) `phaseSwitches` append tại `noteCycle` (`line-hold.ts:670`): tick có
  trong scope (nó set `lastSwitchTick = tick` tại `:696`).
- (c) Epilogue cuối trận: `run(): MatchResult` tại `sim.ts:5518`, export
  `lineHold` tại `:5599` — có một chỗ ráp kết quả duy nhất để đóng P-c mở.
- (d) `N = ceil(p_tick / 6)`: phân vị tính từ `tick` của transitions
  (field có sẵn); N đếm chu kỳ 6 tick — phép đổi đúng chiều.
- (e) Dwell theo line: transitions có `(team, line, tick)` — khoảng cách
  giữa 2 transition liên tiếp cùng (team, line) tính được, không cần phase.
- (f) Pooled = mean-of-rows: script b21 `summary.d9ByGain` dùng
  `mean(sub.map((r) => r.d9.meanAbsEAfterPull))` (`measure-line-hold-ab.ts:153-160`)
  — định nghĩa delta chọn khớp đúng cách script tính.
- (g) GK neighbours permanent: `GK—LCB` + `GK—RCB` kind `permanent`
  (`line-hold.ts:93-94`); `GK—LDM` kind `phase` (`:114`) — delta ghi đúng.
- (h) `slotForPlayer` import tại `sim.ts:168`, đã dùng tại `:809` và `:2314`
  — hook P-c dùng cùng hàm, không cần import mới.
- **Kết quả: 0 hole mới.**

## §3. Grep sau sửa (trên DESIGN-T4-DELTA.md)

- `"Suy ra từ"` (tiêu đề cột): 0 — chỉ còn 1 chỗ "suy ra từ anchor" (dòng 244,
  hệ quả số học 20 m, QC11 chấp nhận giữ).
- `"0,3 m²"`: 1 — chỉ còn trong câu sửa Q11-06 ở B-17 ("số 0,3 m² cũ là của
  tam giác LDM—CAM—LW") — trích dẫn để sửa, không phải số liệu.
- `"9 metric"`: 0 — chỉ còn "8 metric".
- `"5 ô"`: 0 (giữ từ fix10).
- `"snapshot"` (nghĩa cũ): 0 — chỉ còn §2 re-snapshot + §5.1 câu XÓA.
- `":1017-1043"`, `"types.ts:323"`, `"LineHoldState :547"`: 0. `":1021"` còn
  1 lần — trong chú thích sửa ở §5.2 ("`:1019`, không phải `:1021`"), ghi rõ
  giá trị cũ sai, không phải trích dẫn dữ liệu.
- Counter mới trong §5.4: 7 counter (`pbMemberEntries`, `pbGenerated`,
  `pcMissingTarget`, `pcMissingEntry`, `pcNoDirection`, `pcLateResolve`,
  `pcSlotNull`) — export + shape đã cập nhật khớp.

## §4. Đánh số vòng tiếp theo

- Design re-QC lần 2 = **`audit/vong-12/`** (QC thiết kế độc lập trên delta
  đã sửa theo fix này).
- Implementation QC dời sang **`audit/vong-13/`** — chỉ mở khi design re-QC
  vòng 12 PASS.
- Không ghi đè vòng cũ: `audit_10.md` + `fixReport_10.md` giữ nguyên trong
  `audit/vong-10/`; `audit_11.md` + file này giữ nguyên trong
  `audit/vong-11/`.
- Không ghi `☑ Done` / `green_bug_free` — vòng này ☐ Not done cho tới khi
  QC vòng 12 verdict PASS.
