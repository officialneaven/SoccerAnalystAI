# QC-DRAFT-L8-10 — Re-check hẹp draft L8 v10 (9 mục M9-01→M9-05 + R9-01→R9-04)

- Ngày QC: 2026-11-08. QC: subagent độc lập (không phải designer v10, không sửa draft, không sửa code).
- Đối tượng: `cycles/cycle-l8-accel-ramp-2026-11-07/DRAFT-L8.md` v10 — 707 dòng, md5 `67d801448570dc0a5a410e81906beaf8` (đã xác minh bằng md5sum).
- Đối chiếu: `DRAFT-L8.md.v9-bak` — 674 dòng, md5 `767dbd3bca1c885654cf2eb747c0dbf9` (đã xác minh).
- Tiêu chuẩn re-check: `QC-DRAFT-L8-9.md` (verdict PASS — 0 Chặn / 5 Cần sửa / 4 Khuyến nghị).
- Code đối chiếu: `engine/src/sim.ts` md5 `a3c0faf3f45339f656311a645419d3a3` — **trùng md5 QC9 đã xác minh**, tức cùng một bản code L8, các anchor QC9 đo vẫn có giá trị.

## VERDICT: PASS — ĐƯỢC ĐI IMPLEMENT — 0 finding Chặn / 1 finding Cần sửa nhẹ còn lại (M10-01, không chặn)

Cả 9 mục QC9 yêu cầu sửa đều đã sửa đúng (M9-01→M9-05, R9-01→R9-04 — xem bảng §2). Không có mục nào chưa sửa đúng, không có finding Chặn. Quyết định thiết kế (D_PIVOT = 3,0 m, pivot snap, run-boundary snap, T8 30 tick/1,5 m) và mọi cổng/bound test không đổi. Không tuyên bố Done/green_bug_free — đó là việc của cổng §9 + QC sau implement.

Finding còn lại duy nhất là **M10-01 (Cần sửa, KHÔNG chặn)**: mâu thuẫn một dòng giữa prose §4.7.6 ("chỉ push khi heading đổi") và code block §4.7.2 (push mọi tick trong pivot) — xem §4. Hành vi theo code block được chấp nhận (hướng bảo thủ, cổng an toàn); chỉ cần sửa một dòng prose cho khớp trước/khi implement để implementer không phải đoán. Implementer làm theo **code block §4.7.2** nếu prose chưa kịp sửa.

## §1. Phương pháp — cái gì tôi tự kiểm chứng, cái gì dựa vào QC9

**Tự chạy/kiểm chứng độc lập (không tin lời designer):**
1. `md5sum` + `wc -l` draft v10, v9-bak, QC9 — khớp đúng số task nêu.
2. `diff` toàn bộ v9→v10 (20 hunks, 83 dòng đổi `<>`) và map từng hunk vào đúng 1 trong 9 mục (xem §5).
3. Grep toàn draft v10 mọi số cũ (37 tick, 88 tick, biên 62, 9,46, 4,65, 4,6×, 10–37, `:157–164`, `:605–630`, `snapTicks: number[]`) và phân loại từng lần xuất hiện: live spec hay changelog/audit-trail.
4. Đối chiếu code thật bằng grep/sed từng anchor M9-05/R9-02 nêu: hằng số `:157–165`, `issue()` `:605–634`, nhánh pivot `:940–952`, `resetL8State` `:739`, `arrivalRecords` `:1407`, `gkSweepTicks` `:1396`, `this.tick` set ở `step()` `:1411`, `currentRun` gọi ở `:1515`, callers `movePlayer` `:1829`/`:2003`.
5. Đọc code đo G-L8-5/6 trong `measure-l8-baseline-v2.ts` (:95–130) để quyết điểm (a) của designer về snap thuần `vCurr < 0,5`.

**Dựa vào QC9 (không chạy lại, vì code md5 trùng và QC9 đã đo độc lập):**
- Số mô phỏng 1-D bảng §4.7.3 (jog 26/23/16/11 và 24/22/16/11), trace GK per-tick (d ≤ 3,0 @9419, pickup ~9428), trace T6 (tick 85 lật dấu), tính lại T8 instant @20 = 4,38 m. Nhiệm vụ vòng này là kiểm draft v10 có ghi đúng số QC9 đã xác minh hay không — đã kiểm bằng đọc/grep, không mô phỏng lại.

## §2. Bảng kết luận 9 mục

| # | Mục | Kết luận | Bằng chứng chính (dòng v10 tôi đọc được) |
|---|---|---|---|
| M9-01 | Bảng jog §4.7.3 + "10–27 tick" + bound 45 giữ nguyên | ✅ Đã sửa đúng | Bảng :380–381: jog 26/23/16/11 và 24/22/16/11; :383 "~27 tick … biên ~18 tick", bound **45 tick** giữ nguyên; D9-01 :32 "10–27 tick"; §11 :657 "~27 tick" |
| M9-02 | §4.7.4 entry @9419 / pickup ~9428 (~74 tick) / biên ~76 | ✅ Đã sửa đúng | §4.7.4 :388: d ≤ 3,0 @~9419 (65 tick), đóng ~9 tick, pickup ~9428 (~74 tick), biên ~76; §9.2 :603, §9.3 :628, §11 :657 đều ~74 tick |
| M9-03 | Net T6 ≈ 9,18 m + lý do off-by-one | ✅ Đã sửa đúng | §4.8.1 :442: **9,18 m**, recovery ≈ −9,18, lý do tick 85 (+0,14 → −0,14, rồi −0,72); §9.2 :604, §9.3 :629 đều ~9,18 m |
| M9-04 | Instant T8 @20 = 4,38 m, tỉ lệ 4,4× | ✅ Đã sửa đúng | Bảng §4.8.2 :455: 4,38 m; :460 "4,4×" + phép tính 6,97×(20/30)×0,943; D9-03 :34 "4,4×"; dy ramp 0,89/1,85 không đổi |
| M9-05 | Spec log `snapTicks` đầy đủ, khả thi theo code thật | ✅ Đã sửa đúng (trừ mâu thuẫn prose/code một dòng — xem M10-01, §4) | §4.7.6 :398–407: field/kind/init/push site; §4.7.2 :352–353 code pivot; §4.8.1 :435–438 + :443 code/log run; REQ-L8-11 :562, REQ-L8-12 :563, §11 :658 nhất quán |
| R9-01 | T-L8-03c latch tick pickup đầu tiên | ✅ Đã sửa đúng | §11 :657: "ghi lại tick ĐẦU TIÊN … assert tick đó − tick pending ≤ 150", cửa sổ ~22 tick, decide ~9450 |
| R9-02 | Dải trích `:157–161` + `:163–165`; `issue()` `:605–634` | ✅ Đã sửa đúng | REQ-L8-11 :562 (`:157–161`, `turnRateDegPerSec` `:163–165`); REQ-L8-12 :563, §4.7.6 :407, §4.8.1 :441 (`:605–634`, đóng :634) — đều khớp code thật (xem §3) |
| R9-03 | Câu giới hạn Bổ đề 3 §4.7.3 | ✅ Đã sửa đúng | :372: "chỉ đúng cho target cố định trong sân … lead point ngoài biên … hoặc run chạm backstop, `trueDisp` có thể nhỏ hơn `stepLen` … chỉ làm chậm hội tụ ~1 tick" |
| R9-04 | G-L8-12 §9.2 tách 2 metric | ✅ Đã sửa đúng | :603: (a) > 12 goal kicks / 4×1800 s, (b) Pickup ≤ 150 tick — hai dòng riêng + ghi chú "báo cáo A/B tách thành hai dòng riêng" |

## §3. Chi tiết từng mục

### M9-01 — ✅ Đã sửa đúng
- Bảng §4.7.3 (:380–381) ghi đúng số QC9 tính lại: Jog Lammens **26/23/16/11**, Jog pace15 **24/22/16/11**; hai hàng sprint không đổi (26/23/16/10; 24/22/16/10) — đúng, vì sprint vWant = vTop nên hai mô hình trùng nhau.
- Câu biên (:383): "Ca xấu nhất ~27 tick … → test T-L8-03d lấy biên **45 tick** (biên ~18 tick)" — bound 45 **giữ nguyên** như QC9 yêu cầu, biên ~18 tick đúng số học (45 − 27 = 18).
- "10–27 tick" xuất hiện đúng ở D9-01 (:32) và §11 T-L8-03d(ii) (:657 "cho tối đa ~27 tick").
- **Quyết điểm designer để lại ("~27" vs ô xấu nhất đo được 26 tick): CHẤP NHẬN "10–27 tick".** Lý do: (1) chính QC9 đã chỉ định sửa thành "10–27 tick"; (2) draft ghi rõ cơ sở làm tròn ngay tại chỗ (:383 "ô xấu nhất đo được 26 tick, lấy ~27 làm tròn dự báo") — không giấu số đo, dấu "~" đánh dấu đây là dự báo chứ không phải số đo; (3) làm tròn lên là hướng bảo thủ (27 > 26) và bound test 45 tick không phụ thuộc vào 26 hay 27. Không yêu cầu đổi thành "10–26 tick".

### M9-02 — ✅ Đã sửa đúng
- §4.7.4 (:388): "d ≤ 3,0 lần đầu @t≈9419 (65 tick sau khi `restartPending` đặt @t=9354) … đóng 2,8 → 1,5 m trong ~9 tick … pickup dự báo ~t=9428, tức ~74 tick … biên ~76 tick" — khớp từng số QC9 (65 tick, ~9 tick, ~74 tick, biên 150 − 74 = 76).
- Mọi chỗ dẫn cũ đã sửa: §9.2 G-L8-12 (:603 "dự báo ~74 tick"), §9.3 (:628 "pickup ~74 tick … d ≤ 3,0 lần đầu @~9419 (65 tick) → … đóng trong ~9 tick"), §11 T-L8-03c (:657 "dự báo ~74 tick"). Test T-L8-03c không đổi ngoài latch (R9-01) và số dự báo.
- Số cũ "88 tick"/"biên 62 tick" chỉ còn ở changelog v9→v10 (:15, trong câu mô tả lỗi v9) — là audit-trail, không phải spec sống. Không còn số cũ nào ở vị trí spec sống.

### M9-03 — ✅ Đã sửa đúng
- §4.8.1 (:442): net cuối ≈ **9,18 m ∈ (0, 10,5]**, recovery ≈ **−9,18**, kèm đúng lý do QC9 chỉ ra: "`issue()` chạy trong `currentRun` ở :1515, **cùng tick, cùng vòng lặp**, trước `movePlayer` ở :1829 — nên tick 85 đã đi −x … Không snap: tick 85 đi +0,14 (36,04 → 36,18, net 10,18). Có snap: tick 85 đi −0,14 (36,04 → 35,90, net 9,90), rồi 5 tick 86–90 đi −x (−0,72) → **net cuối ≈ 9,18 m**". Phép tính đầy đủ, chênh 0,28 m = 2 × 0,14 m được ghi rõ.
- §9.2 (:604) và §9.3 (:629) đều ghi ~9,18 m với cùng phép tính (tick 85 −0,14 + 5 tick −0,72). Cổng G-L8-13 và test T6 không đổi (net ∈ (0, 10,5] / [−10,5, 0)).
- Số cũ "9,46" chỉ còn ở changelog (:16) — audit-trail.

### M9-04 — ✅ Đã sửa đúng
- Bảng §4.8.2 (:455): instant @20 tick = **4,38 m**; câu quyết (:460): "thấp hơn 4,4× so với giá trị instant-speed (6,57 m)" + parenthetical ghi đúng phép tính "6,97 × (20/30) × 0,943 = **4,38 m** … tỉ lệ 6,57/1,5 = **4,38×**". D9-03 (:34) cũng "4,4×".
- Số cốt lõi dy ramp 0,89/1,85 không đổi (:455 và :460 giữ nguyên). Số cũ "4,65"/"4,6×" chỉ còn ở changelog (:17) và trong chính parenthetical :460 — nhưng ở đó chúng được trích dẫn tường minh là **giá trị v9 sai** ("v9 ghi 4,65 là … quên nhân |sin h|"), không phải spec sống. Chấp nhận (ghi chú audit-trail tại chỗ, giá trị spec là 4,38/4,4×).
- Lưu ý: "4,44 s" ở :267 là số deadband đuôi phân phối (pace 12), có từ trước v9, không liên quan tới M9-04.

### M9-05 — ✅ Đã sửa đúng (trừ M10-01, xem §4)
Đối chiếu từng yêu cầu QC9 với code thật (`sim.ts`, md5 trùng QC9):
- **Field/kiểu:** §4.7.6 (:401) `snapTicks: Array<{ tick: number; kind: 'pivot' | 'run' }> = [];` — public field trên Sim, có `kind`, không phải `number[]` trần. Tiền lệ viện đúng: `arrivalRecords` thật ở **:1407** (`Array<{...}> = []`, push ở :925), `gkSweepTicks` thật ở **:1396** (`= 0`, tăng ở :1748). ✓
- **Init/reset:** §4.7.6 (:405) "initializer `= []` tại khai báo là init duy nhất … **KHÔNG** đặt reset trong `resetL8State` (`sim.ts:739`)". Đã xác minh code: `resetL8State` thật ở **:739**, `private resetL8State(p: SimPlayer)` — reset **per-player** (`p.vCurr`, `p.headingCurr`, `p.prevDist`, …), gọi ở placement kickoff/penalty/wall. Log Sim-level đặt reset ở đó là sai chỗ — draft nói đúng. ✓
- **Tick lấy ở đâu:** " `this.tick` — đã set ở `step()` (`sim.ts:1411`) trước movement loop". Đã xác minh: `step()` có `this.tick = tick;` ở **:1411** (dòng đầu hàm, trước `assignEffort()` và movement loop); `movePlayer` gọi ở :1829/:2003, `currentRun` gọi ở :1515 — đều sau đó trong cùng tick. `movePlayer`/`issue()` không nhận tham số tick, không đổi chữ ký. ✓
- **Push site pivot:** §4.7.2 code block (:352–353) push `{ tick: this.tick, kind: 'pivot' }` khi `distToTarget <= D_PIVOT`, trong nhánh pivot; §4.7.6 (:406) ghi rõ nhánh `headingCurr === null` không push, nhánh turn-cap không push. Nhánh pivot thật ở code là :940–952 (null :940–941, `vCurr < 0.5` :943–944, turn cap :946–950, đóng :952) — draft trích ":940–952" ở §4.7.6 (đúng); REQ-L8-11 (:562) trích ":940–951" (lệch 1 dòng đóng ngoặc — chính QC9 đã ghi nhận và chấp nhận ở V-17, không thuộc phạm vi 9 mục, không tính là finding). ✓
- **Push site run:** §4.8.1 code block (:435–438) — `if (p.headingCurr !== null) { p.headingCurr = Math.atan2(ry, rx); this.snapTicks.push({ tick: this.tick, kind: 'run' }); }` — cùng điều kiện với dòng snap heading; §4.8.1 (:443), REQ-L8-12 (:563) và §11 (:658) đều nhắc push này. Closure `issue()` thật **:605–634** (mở `const issue = (` :605, if backline-count :628–632, đóng `};` :634) — khớp dải trích v10. ✓
- **Nhất quán §4.7.6 / REQ-L8-11/12 / §11:** REQ-L8-11 (:562) ghi đủ type + tiền lệ :1407 + init + `this.tick` (:1411) + null-branch không push; REQ-L8-12 (:563) ghi push run snap + spec §4.7.6; §11 (:658) ghi script đọc field + kind, báo `pivotTicks/n_total` + `runSnapTicks/n_total` tách theo `kind`. ✓
- `snapTicks` vẫn = 0 kết quả trong code hiện tại (chưa implement — đúng trạng thái, draft chỉ định nghĩa spec).

### R9-01 — ✅ Đã sửa đúng
§11 (:657): T-L8-03c "ghi lại tick ĐẦU TIÊN điều kiện `restartPending === null && carrier === taker` đúng, assert tick đó − tick pending ≤ 150 — KHÔNG assert trạng thái ở đúng tick+150", kèm lý do (~t=9428 pickup, taker giữ bóng tới kỳ `decide()` ~9450, cửa sổ ~22 tick). Đúng yêu cầu QC9 từng chữ.

### R9-02 — ✅ Đã sửa đúng
- Block hằng số ":157–164" → ":157–161" + ghi chú `turnRateDegPerSec` :163–165 (REQ-L8-11 :562). Đã xác minh code: ABRAKE :157, TURN_MAX :158, TURN_K :159, SNAP_M :160, DEADBAND_REL :161, blank :162, `function turnRateDegPerSec` :163–165. ✓
- `issue()` ":605–630" → ":605–634" (REQ-L8-12 :563, §4.7.6 :407, §4.8.1 :441). Đã xác minh: đóng `};` ở :634, 4 dòng cuối :628–632 là if backline-count. ✓

### R9-03 — ✅ Đã sửa đúng
Bổ đề 3 (:372) có câu giới hạn đầy đủ: lập luận "clamp không ăn displacement" "chỉ đúng cho target cố định trong sân như trên. Với lead point ngoài biên sân (`computeLeadPoint` có clamp hay không — chưa xác minh) hoặc run chạm backstop, `trueDisp` có thể nhỏ hơn `stepLen` … chỉ làm chậm hội tụ ~1 tick, không phá định lý cho ca goal-kick (cổng G-L8-12); không áp định lý ra ngoài phạm vi đã chứng minh." ✓

### R9-04 — ✅ Đã sửa đúng
§9.2 hàng G-L8-12 (:603): ô cổng tách thành "(a) > 12 goal kicks / 4×1800 s (test sim.test.ts)" và "(b) Pickup ≤ 150 tick (T-L8-03c)", kèm ghi chú "(a) và (b) là hai metric khác nhau trong một hàng — báo cáo A/B tách thành hai dòng riêng". ✓

## §4. Hai điểm designer để lại — quyết của QC

### (a) M9-01 "~27 tick" — CHẤP NHẬN, không finding
Xem M9-01 ở §3: QC9 đã chỉ định "10–27 tick"; draft ghi rõ số đo 26 và lý do làm tròn; hướng bảo thủ; bound 45 không đổi. "10–27" giữ nguyên.

### (b) M9-05 — hai điểm con

#### (b1) Snap thuần `vCurr < 0,5` khi dist > 3,0 KHÔNG được log — KHÔNG phải gap đo lường. Không cần sửa draft.
Bằng chứng từ code đo thật (`measure-l8-baseline-v2.ts`, cùng họ script sẽ chạy A/B):
- G-L8-6 (per-tick): chỉ ghi khi `s.prevSpeed > 2 && speed > 2` (:117–118). Tick snap thuần có `vCurr < 0,5` → không bao giờ vào quần thể. (QC9 đã ghi điểm này.)
- G-L8-5 (cửa sổ 0,5 s): chỉ ghi khi `s.headHist.length === 15 && s.speedHist15.every(v => v > 2)` (:125–127) — cả 15 tick trong cửa sổ đều phải có speed > 2; hơn nữa khi speed ≤ 0,5 thì `headHist`/`speedHist15` bị xóa sạch (:130). Một tick snap thuần (speed < 0,5) phá mọi cửa sổ chứa nó — không bao giờ lọt vào quần thể G-L8-5.
- Bằng chứng thực nghiệm: G-L8-5 baseline đo được p99 = 144 °/s ≤ 200 (bảng §9.1) trong khi quy tắc `< 0,5` đã tồn tại từ L8 v1 — snap thuần chưa từng làm vỡ cổng.
- Chỉ hai loại snap MỚI (pivot theo khoảng cách — snap ở tốc độ tới ~5 m/s; run-boundary snap — tốc độ không đổi, có thể > 2) mới lọt qua filter speed > 2 — và cả hai đều đã được log theo M9-05. Kết luận: không gap, không đổi draft.

#### (b2) Push trong code block §4.7.2 kích hoạt cả ca no-op (heading đã thẳng) — CHẤP NHẬN hành vi, nhưng prose mâu thuẫn code → finding M10-01 (Cần sửa, KHÔNG chặn).
- Code block §4.7.2 (:352–353) push mỗi tick mà nhánh pivot chạy (`distToTarget <= D_PIVOT`), không kiểm tra heading có đổi hay không. Sau tick snap đầu tiên, heading đã = `hWant` nên mọi tick pivot tiếp theo (~10 tick/episode ca stall) đều push dù heading không đổi — đếm thừa theo hướng bảo thủ.
- **Vì sao hành vi này chấp nhận được (không chặn):** (1) G-L8-6: các tick pivot sau tick đầu có delta heading = 0 — loại hay giữ cũng không đổi p99. (2) G-L8-5: cửa sổ phủ tick pivot thẳng có turn ≈ 0 — loại hay giữ cũng không đổi p99. (3) Tỉ lệ watch Q-OPEN-10 (`pivotTicks/n_total`) vốn định nghĩa theo **tick**, không theo sự kiện — đếm tick pivot là đúng nghĩa của nó; ngưỡng 1% chỉ là PROPOSED, không có cổng nào phụ thuộc vào thang đo này.
- **Vì sao vẫn là finding:** prose §4.7.6 (:406) viết "**chỉ push khi snap thật sự kích hoạt**, tức nhánh `distToTarget <= D_PIVOT` chạy **và heading đổi sang `hWant`**" — mâu thuẫn trực tiếp với code block. Implementer đọc hai chỗ sẽ phải tự chọn một. Đây là mâu thuẫn spec, không phải vấn đề cơ chế.

#### M10-01 (Cần sửa, KHÔNG chặn) — Khớp prose §4.7.6 với code block §4.7.2 (một dòng)
- **Vị trí:** §4.7.6 bullet "Push site pivot", dòng :406.
- **Cách sửa (khuyến nghị — giữ hành vi code block):** sửa "chỉ push khi snap thật sự kích hoạt, tức nhánh `distToTarget <= D_PIVOT` chạy và heading đổi sang `hWant`" thành "push mỗi tick nhánh pivot chạy (`distToTarget <= D_PIVOT`), kể cả tick heading đã thẳng — đếm theo hướng bảo thủ (loại nhiều hơn khỏi quần thể G-L8-5/6), khớp định nghĩa tick-based của `pivotTicks/n_total` ở §11/Q-OPEN-10". Phương án ngược lại (thêm guard chỉ push khi heading thật sự đổi) cũng chấp nhận được về cổng, nhưng sẽ đổi nghĩa `pivotTicks` từ tick sang sự kiện và phải sửa cả §11/Q-OPEN-10 — tốn hơn, không cần thiết.
- **Vì sao không chặn:** code block là spec implement được (rõ ràng, biên dịch được); hai cách đọc cho kết quả cổng G-L8-5/6 như nhau (chứng minh ở trên); implementer làm theo code block thì đúng. Sửa prose trước hoặc ngay khi implement (một dòng, không cần vòng QC mới — QC sau implement đối chiếu code với code block).

## §5. Quét diff v9→v10 — không có thay đổi lén

- `diff DRAFT-L8.md.v9-bak DRAFT-L8.md`: **20 hunks, 83 dòng đổi** (`<`/`>`). Designer ghi "81 dòng đổi" — chênh 2 dòng là khác biệt cách đếm (83 là số dòng diff thô), không phải nội dung lạ; toàn bộ 83 dòng đều nằm trong 20 hunks dưới đây, mỗi hunk map đúng 1 trong 9 mục hoặc header/footer/changelog:
  - Header/status/footer: hunk 3c3, 158c176, 674c707 (v10, ☐ Not done, chờ re-check hẹp, chưa implement).
  - Changelog v9→v10 mới: 7a8,25 (bảng 9 mục M9-01→R9-04 + bằng chứng đối chiếu QC9/code).
  - M9-01: 14c32 (D9-01 "10–27"), 354c374 (ghi chú asymptote), 360,361c380,381 (bảng jog), 363c383 (ca xấu nhất ~27, biên ~18, bound 45 giữ nguyên), 624,625c657,658 (phần T-L8-03d(ii) "~27 tick").
  - M9-02: 368c388 (§4.7.4), 570,571c603,604 (phần G-L8-12 §9.2), 595,596c628,629 (phần G-L8-12 §9.3), 624,625c657,658 (phần T-L8-03c "~74 tick").
  - M9-03: 409,410c441,443 (§4.8.1), 570,571c603,604 (phần G-L8-13 §9.2), 595,596c628,629 (phần G-L8-13 §9.3).
  - M9-04: 16c34 (D9-03 "4,4×"), 422c455 (bảng 4,38), 427c460 ("4,4×" + phép tính).
  - M9-05: 333a352,353 (code block pivot push), 378c398,407 (§4.7.6 spec đầy đủ), 406c435,438 (code block `issue()` push run), 409,410c441,443 (bullet log run §4.8.1), 529,530c562,563 (REQ-L8-11/12), 624,625c657,658 (metric §11).
  - R9-01: 624,625c657,658 (latch T-L8-03c).
  - R9-02: 529,530c562,563 (`:157–161`, `:163–165`, `:605–634`), 409,410c441,443, 378c398,407.
  - R9-03: 352c372 (giới hạn Bổ đề 3).
  - R9-04: 570,571c603,604 (tách (a)/(b) G-L8-12 §9.2).
- Không hunk nào ngoài phạm vi trên. Không đổi quyết định thiết kế, không đổi cổng/bound test nào (G-L8-12 150 tick, G-L8-13 (0, 10,5], T-L8-03d 45 tick, T8 30 tick/1,5 m đều giữ nguyên).

## §6. Header/footer/changelog v10 nhất quán

- Header (:3): "draft v10 (sửa theo QC-DRAFT-L8-9.md, verdict PASS — 0 Chặn / 5 Cần sửa M9-01→M9-05 / 4 Khuyến nghị R9-01→R9-04; v10 chờ re-check hẹp, chưa implement)", trạng thái **☐ Not done**. ✓
- Status (:176): "☐ Not done (draft v10, sửa theo QC-DRAFT-L8-9.md … chờ re-check hẹp, chưa implement)". ✓
- Footer (:707): "Draft v10: sửa theo QC-DRAFT-L8-9.md …, 2026-11-08. Chờ re-check hẹp, chưa implement. Không tuyên bố Done/green_bug_free." + lịch sử v9/v8/v7 đúng. ✓
- Changelog v9→v10 (:8–25) liệt kê đúng 9 mục + bằng chứng đối chiếu (mô phỏng QC9, trace GK/T6, tính lại T8, grep `snapTicks` = 0, tiền lệ `arrivalRecords` :1407 / `gkSweepTicks` :1396, `this.tick` :1411, hằng số :157–161, `issue()` :605–634) — tất cả khớp với những gì tôi tự xác minh ở §3. ✓
- Số cũ chỉ còn ở vị trí audit-trail (changelog :14–17 và các câu "số v9 sai"/"v9 ghi"/"không phải … như v9 ghi" ở :374, :388, :442, :460) — không còn số cũ nào ở vị trí spec sống. Các lần xuất hiện "37" khác (:79, :253–254, :257, :267) là nội dung cũ không liên quan (số dòng code, 4,44 s deadband), không phải số jog. ✓

## §7. Điều kiện đi tiếp

1. Designer sửa M10-01 (một dòng prose §4.7.6, :406) — hoặc ghi rõ code block §4.7.2 là spec chi phối — trước/khi implement; không cần vòng QC draft mới cho một dòng này (QC sau implement đối chiếu code với code block).
2. Implement theo §14 (fail-check T-L8-00 trước, một REQ một commit, backup trước khi sửa).
3. Lưu ý cho vòng implement: log `snapTicks` theo M9-05 trước khi chạy A/B (không có log thì G-L8-5/6 không đo được theo re-scope); T-L8-03c latch theo R9-01; bound T-L8-03d 45 tick giữ nguyên.

---
*QC-DRAFT-L8-10: verdict PASS — ĐƯỢC ĐI IMPLEMENT — 0 Chặn / 1 Cần sửa nhẹ còn lại (M10-01, không chặn). Draft v10 chưa implement, không tuyên bố Done/green_bug_free.*
