# Audit vòng 12 — QC thiết kế độc lập, kiểm lại DESIGN-T4-DELTA.md ĐÃ SỬA sau QC vòng 11 FAIL (cycle-line-hold-2026-11-13)

## §0. Thông tin vòng

- **Cycle:** `cycles/cycle-line-hold-2026-11-13/`
- **Đối tượng QC chính:** `DESIGN-T4-DELTA.md` (delta T4 đã sửa theo fixReport_11).
- **Đối chiếu:** `audit/vong-11/audit_11.md` (Q11-01…Q11-11, verdict FAIL) — kiểm từng finding;
  `audit/vong-11/fixReport_11.md` — kiểm lại từng claim bằng đọc code/file thật, không tin lời fix report;
  `LAP-10X-T4.md`; `DESIGN-LINE-HOLD-4231.md` (T1);
  `MEASURE-LINE-HOLD.md` (T3); `INSTRUCTION-CHECK-T4.md`;
  code chỉ đọc: `engine/src/line-hold.ts`, `engine/src/sim.ts`, `engine/src/types.ts`,
  `engine/src/offball.ts`; script `measure-line-hold-ab.ts`;
  dữ liệu `ab-baseline.json`, `b21-fixed-sign.json`, `t3-probe-seed8.json`.
- **QC vòng này:** độc lập, KHÔNG viết design, KHÔNG sửa design, KHÔNG implement, KHÔNG commit/push/deploy.
  Chỉ viết file này.
- **Ngày kiểm chứng:** 2026-11-14 (giờ +07).
- **Phương pháp:** đọc file thật + grep + tính lại bằng tay/máy (shoelace, SD quần thể/mẫu,
  paired delta, pooled D9), không tin số của delta, của LAP, của fix report, hay của QC vòng 11.
- **Branch/HEAD lúc kiểm:** `feat/line-hold-4231`, HEAD `9d5e212` (không commit gì trong vòng này —
  delta + fixReport_11 đều là file chưa commit, đúng trạng thái vòng).

### C15 — hai nguồn instruction (tự tính lại trên disk)

- Mirror Drive `.instruction`: `~/workspace/instruction/AGENTS.md`,
  md5 `a97ea92186d5745812e84744b34c8b77` — khớp INSTRUCTION-CHECK-T4.md (ngày mirror 2026-10-16).
- Repo `officialneaven/instructions`: `~/workspace/instructions-repo/AGENTS.md`,
  md5 `98de8ce905c281787ebf7922cecdebeb` — khớp INSTRUCTION-CHECK-T4.md.
- Hai file khác md5 vì là hai tài liệu khác nhau (repo = văn bản gốc 13 dòng, mirror = gốc + bài học C7–C15).
  **Không mâu thuẫn** về bất cứ điểm nào liên quan tới vòng này. Không chọn một bên.

## §1. Verdict — **FAIL: 0 Chặn, 2 Cần sửa, 1 Khuyến nghị (Q12-01 … Q12-03)**

Fix round 11 sửa đúng **toàn bộ 11 finding của QC11** — kể cả Chặn Q11-01 (khóa context của hook
P-b), kiểm lại bằng code/số liệu thật (xem §3). Nhưng vòng sửa để lại **2 lỗi Cần sửa mới**,
cả hai đều nằm ở đúng hai cơ chế fix round 11 vừa thêm vào:

- **Q12-01 (§6):** lịch sử switch `phaseSwitches` mới thêm ghi cả lần gán phase đầu tiên
  (`from = null`) — sai kiểu đã khai báo, thêm 2 dòng switch giả vào bảng D7.
- **Q12-02 (§5.1/§5.2):** epilogue cuối trận mới thêm (fix Q11-02(b)) chỉ đóng P-c; luật
  "hết trận" của P-b (§5.1) vẫn không có executor nào — implementer làm theo chữ sẽ để
  prediction P-b mở cuối trận không bao giờ nhận note.

Delta **KHÔNG được implement ngay**. Phải sửa rồi **QC thiết kế lại** trước khi implement.

| ID | Mức | Mục delta | Tóm tắt |
|----|-----|-----------|---------|
| Q12-01 | **Cần sửa** | §6 D7 | `phaseSwitches` append "cùng chỗ set `lastSwitchTick` (:696)" ghi cả lần gán phase đầu tiên (`from = null`, tick 6) — sai kiểu `Array<{tick, team, from, to}>` đã khai báo, thêm 2 dòng switch giả (1/đội) vào bảng D7-causal |
| Q12-02 | **Cần sửa** | §5.1 + §5.2(b) | Luật "Hết trận mà prediction chưa resolve → note 'chưa kết thúc'" của P-b không có executor: epilogue mới trong `Sim.run()` chỉ đóng P-c; P-b mở cuối trận không bao giờ nhận note |
| Q12-03 | **Khuyến nghị** | §5.1 P-b | Chưa ghi thứ tự ưu tiên khi hai luật hủy cùng áp dụng trong một lần gọi hook: đổi context + store null cùng lúc; carrier + possession cùng đổi (trường hợp thường gặp sau tackle) thì dùng note "hủy: đổi carrier" hay "hủy: đổi possession" |

## §2. Findings chi tiết

### Q12-01 — Cần sửa — §6 D7: `phaseSwitches` ghi cả lần gán phase đầu tiên (`from = null`)

**Mô tả:** Fix Q11-03 thêm lịch sử switch — đúng hướng, đúng chỗ. Nhưng vị trí append như viết
("cùng chỗ set `lastSwitchTick`, `line-hold.ts:696`") nằm NGOÀI guard `lastPhase !== null`,
nên lần gán phase đầu tiên của mỗi đội cũng bị ghi thành một "switch" với `from = null` —
sai kiểu phần tử đã khai báo, và bảng D7-causal nhận thêm 2 dòng giả.

**Bằng chứng (đọc code thật):**

- `noteCycle` (`line-hold.ts:670-699`): khối switch là
  `if (this.lastPhase[c.team] !== c.phase) { if (this.lastPhase[c.team] !== null) { /* flush ring */ } this.lastPhase[c.team] = c.phase; this.lastSwitchTick[c.team] = tick; }`.
  Dòng set `lastSwitchTick` (`:696`) nằm ngoài guard `!== null` trong — nó chạy cả lần đầu
  (`lastPhase` khởi tạo `null`, `:638`), tức cycle `lineHoldTick` đầu tiên (tick 6, gọi
  `noteCycle(tick, cycle)` tại `sim.ts:2479`) đã set `lastSwitchTick` cho cả hai đội.
- Delta §6: "recorder giữ lịch sử `phaseSwitches: Array<{tick, team, from, to}>`, append trong
  `noteCycle` khi `lastPhase` đổi (cùng chỗ set `lastSwitchTick`, `line-hold.ts:696`)".
  Một append đặt đúng chỗ đó ghi 2 phần tử `{tick: 6, team, from: null, to: <phase đầu>}` —
  `from` không thuộc kiểu đã khai báo (kiểu không có `null`), và không phải một lần "đổi phase"
  theo định nghĩa D7 ("mỗi lần đổi phase của một đội (switch tick S, phase mới P)").
- Tác động nhỏ nhưng thật: 2 dòng giả / ~2020 switch một trận (probe T3: home 1021 + away 999,
  kiểm lại bằng máy — xem §3), mỗi dòng kéo theo một cửa sổ D7 [6, 156] cho một "switch"
  không tồn tại. Không làm đổi kết luận D7, nhưng làm bẩn đúng bằng chứng mà cổng D7 đọc.

**Yêu cầu sửa:** Chỉ append khi `lastPhase` cũ `!== null` — tức đặt append bên trong guard
`if (this.lastPhase[c.team] !== null)` (cùng chỗ flush ring), không phải chỗ set
`lastSwitchTick`. Hoặc khai báo `from: PhaseLabel | null` và loại các dòng `from = null`
khỏi bảng D7 — nhưng cách thứ nhất sạch hơn (không ghi dữ liệu giả ngay từ đầu).
Ghi rõ một trong hai vào §6, kèm test: `phaseSwitches[0].tick > 6` và không phần tử nào
có `from = null`.

### Q12-02 — Cần sửa — §5.1 + §5.2(b): luật "hết trận" của P-b không có executor

**Mô tả:** Fix Q11-02(b) tạo ra cơ chế epilogue cuối trận — nhưng chỉ cho P-c. Luật song song
của P-b (§5.1: "Hết trận mà prediction chưa resolve → `correct: null`, note 'chưa kết thúc'")
vẫn chỉ là một câu tuyên bố, không có site, không có executor. Implementer làm đúng chữ
của §5.2(b) sẽ để prediction P-b mở cuối trận mãi mãi không có note — đúng lỗi "luật không
có ai thực thi" mà QC11 đã bắt ở phía P-c.

**Bằng chứng:**

- §5.2(b): "trong `Sim.run()`, ngay trước khi ráp `MatchResult`, đóng **mọi prediction P-c
  còn mở** (run chưa đóng — sweep không bao giờ gọi được nhánh `unfinished`...)".
  Phạm vi ghi rõ là P-c, không nhắc P-b.
- §5.1 (dòng "Hết trận mà prediction chưa resolve → `correct: null`, note 'chưa kết thúc'"):
  không nêu site, không nêu ai ghi — grep toàn delta, chỉ §5.2(b) nhắc lại câu này trong
  ngoặc đơn ("P-b đã có luật tương tự ở §5.1") như một tham chiếu, không phải một chỉ thị
  thực thi. Không có vòng epilogue nào khác trong delta chạm tới prediction kind `"ball"`.
- Site thì có sẵn và đã được xác minh: `Sim.run()` (`sim.ts:5518`), ráp `MatchResult` với
  `lineHold: { ...export(), predictions: ... }` tại `:5599-5601`; probe T3 và script A/B
  đều chạy qua `sim.run()` (`probe-t3-perline.ts:33`, `measure-line-hold-ab.ts:86`) nên
  epilogue ở đó tới được mọi phép đo. Chỉ thiếu một câu mở rộng phạm vi.
- Tác động: nhỏ về số lượng (P-b mở cuối trận là thiểu số — prediction P-b thường resolve
  qua flight hoặc bị hủy khi ra store), nhưng là lỗi trace: prediction P-b cuối trận sẽ ở
  trạng thái `eventTick = null, note = null`, không phân biệt được với prediction bị bỏ
  quên giữa trận — đúng thứ mà cổng "tỉ lệ hủy" và bằng chứng P-b cần phân biệt.

**Yêu cầu sửa:** Mở rộng epilogue §5.2(b) thành "đóng mọi prediction còn mở (cả P-b lẫn P-c)":
P-b → `note` = "chưa kết thúc", `correct` giữ null, `eventTick` giữ null (đúng luật §5.1);
P-c → `note` = "run chưa kết thúc" (như hiện tại). Sửa luôn câu tham chiếu trong §5.2(b)
thành chỉ thị thực thi, không để dạng ngoặc đơn. Kèm test: trận có P-b mở cuối trận →
  note "chưa kết thúc" xuất hiện, không còn prediction kind `"ball"` nào `note = null`
  sau `run()`.

### Q12-03 — Khuyến nghị — §5.1 P-b: chưa ghi thứ tự ưu tiên khi hai luật hủy cùng áp dụng

**Mô tả:** Hai cặp luật hủy trong §5.1 có thể cùng đúng trong một lần gọi hook, nhưng delta
không nói luật nào thắng — note ghi vào prediction sẽ tùy implementer chọn.

**Bằng chứng:**

1. **Đổi context + store null cùng lúc.** §5.1 viết theo thứ tự: đổi context → hủy với note
   "hủy: đổi carrier tick N" / "hủy: đổi possession tick N"; rồi "Store mới là null ...
   thì mọi prediction P-b đang mở bị hủy với note 'hủy: store rỗng tick N'". Một lần gọi
   `updateAnticipation` vừa đổi context vừa trả store null (vd decide() không tìm được
   target sau khi mất bóng) kích hoạt cả hai luật; prediction bị hủy một lần, chỉ mang
   một note. Thứ tự đọc trong văn bản gợi ý luật context trước, nhưng không được ghi rõ.
2. **Carrier + possession cùng đổi.** Hai template note "hủy: đổi carrier" / "hủy: đổi
   possession" không có luật chọn khi cả hai field cùng đổi — mà đó là trường hợp thường
   gặp, không phải biên: sau một pha tackle thành công, possession lật phía VÀ carrier
   thành tackler (phía bên kia) trong cùng một lần đổi context (`ctxChanged` tại
   `sim.ts:870-872` đúng khi EITHER đổi). Mọi lần đổi possession do tackle đều đổi cả hai.
- Tác động giới hạn ở nội dung note (cả ba template đều bắt đầu bằng "hủy:" nên công thức
  tỉ lệ hủy ở §5.1 không bị ảnh hưởng — chỉ chẩn đoán bằng tay mới thấy khác).

**Yêu cầu sửa:** Một câu thứ tự ưu tiên, vd: "khi nhiều luật hủy cùng áp dụng trong một lần
gọi, áp dụng theo thứ tự: đổi possession → đổi carrier → store rỗng (chỉ ghi note của luật
đầu tiên)" — hoặc một note gộp ("hủy: đổi carrier+possession tick N"). Chỉ cần chọn một
và ghi ra, không đổi cơ chế.

## §3. Những gì fix round 11 đã sửa ĐÚNG (kiểm lại trên disk — ghi lại để vòng sửa sau không phá)

### Q11-01 (Chặn) — SỬA ĐÚNG, kiểm kỹ cả 3 yêu cầu (a)(b)(c)

- **(a) Khóa context.** `anticipationContext` là field của Sim (`sim.ts:1854`,
  `{possession, carrier} | null`, khởi tạo null) — hook tại cả hai site đều trong method
  của Sim nên đọc được trước/sau gọi. `updateAnticipation` (`sim.ts:862-900`): `ctxChanged`
  tính đúng từ hai field đó (`:870-872`, gồm cả `anticipationContext === null` cho lần gọi
  đầu); `oldPlayers = []` khi đổi context (`:875-876`); reset `m2Entry*` toàn bộ khi đổi
  context (`:878-884`). Chỉ có đúng 2 call site (`:2272` micro-tick, `:3833` decide() —
  grep `updateAnticipation(` toàn `engine/src/sim.ts` = 2 site + 1 định nghĩa). Lần gọi đầu:
  context cũ null → tính là đổi context, mọi member là vào mới, không có prediction mở nào
  để hủy (cancel là no-op) — nhất quán, không cần luật riêng.
- **(b) Bất biến re-entry.** Delta ghi hủy TRƯỚC khi sinh, bất biến ≤ 1 prediction P-b mở /
  receiver — giữ được vì cancel quét toàn bộ prediction mở trước khi sinh mới; store là
  duy nhất cho carrier hiện tại nên cancel-all không chạm prediction của phía khác (không
  có phía khác). Test unit mới đã nêu đúng trường hợp (carrier đổi, member trùng tên ở lại
  store → hủy cũ + sinh mới với đónPosition từ carrier mới).
- **(c) Exit giao cho cùng hook.** Diff hai chiều (entry sinh, exit hủy, cùng khóa) đã ghi
  tường minh; phía hủy có note riêng ("hủy: ra store tick N").
- **Counter dưới khóa context.** Đổi context → entries = số member store mới, generated =
  cùng số; không đổi → entries = tên mới, generated = cùng số; store null → 0 = 0.
  `pbGenerated = pbMemberEntries` vẫn đứng. Mọi member store đều đến từ `scored`
  (`buildAnticipationStore`, `sim.ts:911-923`: filter GK + sort + slice top-3 từ `scored`)
  nên lead point luôn có sẵn từ `scored` mở rộng — không có đường nào member vào mà không
  sinh được prediction.
- **Không có blind spot mới.** Double-call cùng tick (`:2272` rồi `:3833`, code comment ghi
  "calling it twice in one tick is safe") → lần gọi thứ hai thấy cùng context + membership
  → diff rỗng, no-op.

### Q11-02 — SỬA ĐÚNG cả 3 điểm (a)(b)(c)

- **(a) `no-direction` có trạng thái kết thúc.** Sweep nhận `"no-direction"` → tự đóng:
  note "không có hướng (net=0)", `eventTick` = tick sweep, đếm `pcNoDirection` mới.
  Resolver (`line-hold.ts:471-495`) vẫn trả `"no-direction"` mà không chạm field nào (nhánh
  `net === 0`) — đúng như QC11 mô tả; việc đóng giao cho sweep, không sửa resolver.
  Ví dụ nêu đúng: run mở rồi cùng tick trở thành carrier — close site `sim.ts:2560`
  ("became-carrier", kiểm lại đúng dòng; comment trong code tại `:1001` ghi `:2561` là
  comment lệch 1, không phải lỗi delta).
- **(b) Epilogue cuối trận.** `Sim.run()` (`sim.ts:5518`), ráp `MatchResult` với export
  `lineHold` tại `:5599-5601` — có đúng một chỗ ráp kết quả để đóng P-c mở. Probe T3 và
  script A/B đều chạy qua `sim.run()` nên epilogue tới được mọi phép đo. Số liệu QC11
  trích đúng: `b21-fixed-sign.json`, seed 42 g=0, `runLog.openAtEnd = 14` (kiểm lại bằng
  máy: entries 17860, open 14).
- **(c) `pcLateResolve` thay tiêu chí trễ cũ.** Ngưỡng `tick − endTick > 6` có căn cứ:
  `lineHoldTick` chạy tại `tick % 6 === 0` (`sim.ts:2534`), không có early-return trong
  `lineHoldTick` (`sim.ts:2296-2500`, các `return` trong khoảng đều thuộc closure/helper
  con), sweep chạy mọi chu kỳ kể cả frozen (freeze chỉ chặn đánh giá trạng thái/pull,
  `:2413-2474`) — nên một lần đóng bình thường được resolve trong ≤ 6 tick (cực đại đúng
  6: đóng sau sweep cùng tick → sweep sau diff 6). Ngưỡng > 6 là ngưỡng chặt nhất đúng
  (≤ 6 là legit, > 6 chỉ xảy ra khi một chu kỳ sweep bị bỏ) — counter đóng vai trò tripwire
  cho sweep, không phải cổng chết vô căn cứ. Tiêu chí trễ cũ không kiểm được đã bỏ (chỉ
  còn nhắc tên trong câu "thay tiêu chí trễ 1 chu kỳ cũ").

### Q11-03 — SỬA ĐÚNG, trừ Q12-01 (lần gán đầu tiên)

- Lịch sử `phaseSwitches: Array<{tick, team, from, to}>`, append trong `noteCycle` khi
  `lastPhase` đổi (cùng chỗ set `lastSwitchTick`, `line-hold.ts:696` — kiểm lại đúng dòng;
  `noteCycle` định nghĩa tại `:670`, nhận `tick` từ `lineHoldTick` qua call site
  `sim.ts:2479`), export qua `export()` + shape `types.ts:317`, độ phân giải 6 tick (tick
  của `lineHoldTick`). `lastSwitchTick` giữ nguyên, không dùng cho D7 — đúng.
- Số liệu QC11 trích đúng: `t3-probe-seed8.json` switches home 1021 + away 999, **100%
  tick chia hết cho 30** (tính lại bằng máy: 2020/2020) — đúng độ phân giải summaries 1 Hz.
  `lastSwitchTick` chỉ giữ switch cuối (`line-hold.ts:639`, `Record<TeamSide, number>`).

### Q11-04 — SỬA ĐÚNG, tính lại toàn bộ bằng máy

- **SD quần thể.** Từ `ab-baseline.json` (10 seed, g=0): goals 1,17; shots 2,96; offsides
  2,94; fouls 2,43; passes 20,55; passFailed 17,49; corners 0,46; saves 1,27 (chia n).
  SD mẫu (chia n−1): 1,23 / 3,12 / 3,10 / 2,56 / 21,66 / 18,44 / 0,48 / 1,34. Delta ghi
  rõ "SD QUẦN THỂ (chia n, không phải n−1)" — đúng.
- **Bảng allowance khớp toàn bộ với SD quần thể** (paired delta g=0.25−g=0, seed 42/1/2,
  từ `b21-fixed-sign.json`): goals [−4,+2]; shots [−8,+6]; offsides [−6,+2]; fouls [−8,+4];
  passes [−48,+93]; passFailed [−50,+61]; corners [−2,+1]; saves [−2,+4]. Tính lại:
  goals delta [0,−2,−1]; shots [3,−1,−5]; offsides [−3,−1,−3]; fouls [−1,−5,1];
  passes [72,−27,−15]; passFailed [−4,−32,43]; corners [0,0,−1]; saves [2,2,0] — khớp
  fixReport_10 §0 và bảng delta.
- **"Pooled" = trung bình per-seed.** Script `measure-line-hold-ab.ts:154-160`
  (`summary.d9ByGain`, chỉ mode b21): `mean(sub.map((r) => r.d9.meanAbsEAfterPull))` và
  `mean(...pctIncreased)` — đúng mean-of-rows. Tính lại B-21: D9(a) mean-of-rows 4,569 vs
  pair-weighted 4,570 (g=0.25), 4,817 vs 4,818 (g=0.05) — chênh 0,001 như delta ghi.
- **D9(b) từ `d9.pctIncreased`:** 70,4% → 69,1% (tính lại bằng máy); `d9proxy` 68,2% →
  67,3% — delta ghi rõ lấy `d9`, không phải `d9proxy`. Đúng.
- **Chặn biên độ + gốc "2/12".** Mỗi lần tăng trong ≤ 2 lần được phép phải ≤ 1,0%; gốc
  "2/12" = 4 bước liên-gain × 3 seed — đúng như MEASURE §124 (seed 1 tăng 2 lần,
  +0,4% và +1,0%). Per-seed B-21 0.05→0.25 đều giảm (−1,76% / −6,88% / −6,59%).
- **Kế hoạch chạy.** 3 lần gọi mode `ab` (mỗi gain một file `ab-t4-step0-g0.json` /
  `-g005.json` / `-g025.json`) + script gộp mới `merge-ab-t4-step0.py` (implementer viết,
  tính paired delta + pooled D9 mean-of-rows, ghi `ab-t4-step0.json`) — đúng cấu trúc
  script (mode `ab` nhận một gain mỗi lần gọi, `:137-142`; mode `b21` chạy 6 gain × 3 seed).
  "9 metric" → **8 metric** (goals/shots/offsides/fouls/passes/passFailed/corners/saves) —
  grep "9 metric" = 0, "8 metric" đã sửa.

### Q11-05 — SỬA ĐÚNG

- Công thức `N = ceil(phân vị_thời_gian_flip-back_theo_tick / 6)` đã ghi rõ (phân vị tính
  bằng tick, N đếm bằng chu kỳ 6 tick).
- Dwell trung vị tính **theo LINE** (khoảng cách giữa 2 transition liên tiếp cùng
  (team, line)); bỏ phân tách theo phase — đúng, vì transitions không có field phase
  (kiểm lại bằng máy trên `t3-probe-seed8.json`: 116.911 transitions, 0 cái có field
  phase; mẫu `{'tick': 12, 'team': 'home', 'line': 'LDM—CAM', 'from': 'GIỮ', 'to': 'CĂNG', ...}`).

### Q11-06 — SỬA ĐÚNG

- §8 B-17 nay ghi "T3 đo ở t=2706: LDM—RDM—CAM = 0,0 m² (shoelace từ vị trí MEASURE §2:
  LDM/RDM cùng (25,9; 26,0), CAM (26,2; 25,9))" + ghi rõ số 0,3 m² cũ là của tam giác
  LDM—CAM—LW. Tính lại shoelace: |25,9×(26,0−25,9) + 25,9×(25,9−26,0) + 26,2×(26,0−26,0)|/2
  = 0,0 m² ✓. MEASURE §2 dòng 106 xác nhận "LDM—CAM—LW **0,3 m²**". Grep toàn delta:
  "0,3 m²" chỉ còn đúng 1 chỗ (câu sửa này).

### Q11-07 — SỬA ĐÚNG (chỉ đổi lời, không đổi số)

- Tiêu đề cột §3 nay là "Quy ước (PROVISIONAL — câu §3 nó dựa vào + lý do chọn)"; mở đầu
  §3: "lớp phủ tạm theo quy ước thiết kế, dựa trên chữ của DESIGN §3 + anchor fixture";
  §8 B-19: "7 ô là quy ước thiết kế tạm dựa trên §3, không phải đo". Grep "suy ra từ" toàn
  delta chỉ còn đúng 1 chỗ (dòng 245: "khoảng cách tới cánh (20 m) suy ra từ anchor") —
  hệ quả số học, QC11 đã chấp nhận giữ.

### Q11-08 — SỬA ĐÚNG

- Slot runner = `slotForPlayer(p.input.position, p.input.anchor)` (`line-hold.ts:288-308`,
  import `sim.ts:168` — kiểm lại đúng; hàm đã dùng tại `sim.ts:809`, `:2314`, `:2320-2321`,
  không cần import mới). Bao đủ 11 vị trí fixture — kiểm lại fixture
  `engine/fixtures-mu-vs-arsenal.json`: mỗi đội đúng 11 vị trí GK/DR/DC/DC/DL/DM/MC/AMC/
  AML/AMR/STC; DC phân biệt LCB/RCB bằng anchor y < 34 (26 vs 42) ✓; DM → LDM, MC → RDM
  (mỗi đội đúng 1 DM + 1 MC, không trùng slot).
- Neighbour slot từ LINE_GRAPH_4231 (chỉ line permanent chứa slot runner); cầu thủ neighbour
  quét `this.players` cùng side có slot đó (fixture 11 người/11 slot nên 1–1). Slot null →
  không sinh P-c, đếm `pcSlotNull` (báo số, không phải cổng fail). GK: neighbour permanent
  là LCB + RCB — kiểm lại `line-hold.ts:93-94` (`GK—LCB`, `GK—RCB` kind `permanent` ✓;
  `GK—LDM` kind `phase` tại `:114`) → sinh P-c bình thường, không trường hợp đặc biệt. Đúng.

### Q11-09 — SỬA ĐÚNG (toàn bộ trích dẫn trôi)

- Hướng `(rx, ry)` sau reflect tại `sim.ts:1019` ✓ (closure `issue()` bắt đầu `:1011`,
  `appendRunEntry` tại `:1043` — kiểm lại đúng cả ba); `LineHoldState` tại
  `line-hold.ts:548` ✓; shape predictions tại `types.ts:324` ✓ (dòng `:317` là `lineHold?: {`,
  `:324` là `predictions`); `:5049` nằm trong `resolveCornerFlight` — kiểm lại đúng
  (`:5049` là `changePossession(tick, "corner cleared", ...)`; restart thật chỉ
  `:5082/:5102/:5144`); "9 metric" → "8 metric" ✓ (xem Q11-04).

### Q11-10 — SỬA ĐÚNG

- `pcMissingEntry` ghi rõ ngữ nghĩa "đếm SỐ LẦN sweep trượt — một prediction thiếu tăng
  counter mỗi chu kỳ cho tới hết trận; cổng fail > 0 vẫn đúng cả hai cách đếm".
- Hook `:3294` lặp qua MỌI prediction kind `"ball"` đang mở (thực tế chỉ có phía carrier cũ
  — store là duy nhất cho carrier hiện tại). Site `:3294` là `changePossession(tick,
  "tackle won", ...)` trong tackle block (`:3267-3294`, điều kiện `this.carrier &&
  tick % 900 === 0`) — kiểm lại đúng.

### Q11-11 — SỬA ĐÚNG

- Bỏ chặn trên 2× của `suppressedFlips`; giữ chặn dưới 0,5×; hệ quả định nghĩa đủ 3 nhánh
  (total ≈ 0 + flicker giảm → báo cáo sai; total < 0,5× hiệu flip-back → báo cáo sai;
  total ≥ 0,5× → pass, báo cáo tỉ lệ). Lý do bỏ chặn trên đúng theo định nghĩa counter
  (đếm mọi candidate bị hủy, kể cả candidate bị thay bằng giá trị thứ ba).

### LAP focused G-R1/G-R2 trong fixReport_11 §2 — kiểm lại từng claim

- **G-R1:** (a) `anticipationContext` tại `sim.ts:1854` ✓; (b) lần gọi đầu context null →
  đổi context, cancel no-op ✓ (code `:870-872` gồm `anticipationContext === null`);
  (c) hủy-trước-sinh giữ bất biến ≤ 1 ✓; (d) counter bằng nhau dưới khóa context ✓
  (lập luận xem Q11-01 trên); (e) store mới trùng top-3 cũ sau đổi carrier → cả 3 tính
  là vào mới, hủy cũ + sinh mới — ĐÚNG theo ngữ nghĩa engine ✓. **0 hole mới — đồng ý.**
- **G-R2:** (a) `tick % 6 === 0` tại `sim.ts:2534` ✓; (b) `phaseSwitches` append tại
  `noteCycle` — fix report ghi `line-hold.ts:670` (đó là dòng định nghĩa hàm; chỗ set
  `lastSwitchTick` là `:696`, delta ghi đúng `:696` — trích dẫn của fix report lỏng,
  không phải lỗi delta; xem Q12-01 về nội dung append); (c) `run(): MatchResult` tại
  `sim.ts:5518`, export `lineHold` tại `:5599` ✓; (d) `N = ceil(p_tick / 6)` ✓;
  (e) dwell theo line tính được từ `(team, line, tick)` ✓; (f) pooled = mean-of-rows,
  script `:159-160` dùng `mean(sub.map(...))` ✓; (g) GK neighbours permanent
  `line-hold.ts:93-94` ✓, `GK—LDM` kind `phase` tại `:114` ✓; (h) `slotForPlayer`
  import tại `sim.ts:168`, đã dùng tại `:809` và `:2314` ✓. **0 hole mới — đồng ý, trừ
  Q12-01/Q12-02 (hai gap nằm trong chính phần sửa mà LAP focused đã duyệt qua).**
- **Ghi nhận:** LAP focused G-R2(b) duyệt "append tại noteCycle" mà không đối chiếu guard
  `lastPhase !== null` quanh chỗ set `lastSwitchTick` — đó là chỗ Q12-01 lọt qua. LAP vòng
  sau cần đối chiếu cả guard lân cận, không chỉ tên hàm + số dòng.

## §4. Kết luận — delta PHẢI SỬA RỒI QC THIẾT KẾ LẠI, không implement ngay

1. **0 Chặn, 2 Cần sửa (Q12-01, Q12-02), 1 Khuyến nghị (Q12-03).** Fix round 11 đã đóng
   đúng toàn bộ 11 finding QC11 — kể cả Chặn Q11-01 ở trigger P-b, phần khó nhất của
   vòng này. Nhưng hai cơ chế mới thêm vào (lịch sử switch §6, epilogue cuối trận §5.2)
   đều còn một lỗi phạm vi: §6 ghi thừa lần gán đầu tiên, §5.2(b) đóng thiếu P-b. Cả hai
   đều sửa bằng một câu mỗi cái, không đổi cơ chế — nhưng phải sửa ở tầng thiết kế trước
   khi implementer chạm code, vì implementer làm theo chữ sẽ ghi dữ liệu giả (Q12-01)
   hoặc để trace thiếu (Q12-02).
2. **Thứ tự sửa khuyến nghị:** Q12-01 trước (§6 — một câu guard append) + Q12-02 (§5.2(b)
   mở rộng epilogue sang P-b + sửa câu tham chiếu) + Q12-03 (§5.1 — một câu thứ tự ưu tiên
   note hủy). Sửa xong chạy lại LAP focused trên §5.1/§5.2/§6 (khóa context, epilogue,
   phaseSwitches) vì ba chỗ này chạm nhau qua cùng một vòng đời prediction.
3. **Về vòng sau — nói rõ theo lệnh task:** vì design còn FAIL, **vòng 13 KHÔNG thể là
   implementation QC**. Vòng tiếp theo phải là **QC thiết kế độc lập lần 3 trên delta đã
   sửa** (design re-QC, `audit/vong-13/`). Chỉ khi design re-QC đó PASS thì mới giao
   implementer, và QC implementation dời sang **vòng 14**. Không ghi `☑ Done`, không ghi
   `green_bug_free` — vòng này ☐ Not done.

## §5. Evidence index (file đã đọc — verify trên disk)

| File | Đã dùng để kiểm |
|------|-----------------|
| `DESIGN-T4-DELTA.md` | Đối tượng QC chính, §§0–10 (đọc toàn bộ, 2 lượt) |
| `audit/vong-11/audit_11.md` | Q11-01…Q11-11 — kiểm từng finding |
| `audit/vong-11/fixReport_11.md` | Từng claim sửa + LAP G-R1/G-R2 — kiểm lại bằng code/file thật |
| `LAP-10X-T4.md` | Đối chiếu vòng gốc (R1/R3/R5/R7/R9/R10) |
| `DESIGN-LINE-HOLD-4231.md` | Design T1 (nguồn sự thật cho mục không đổi) |
| `MEASURE-LINE-HOLD.md` | T3: §2 (vị trí + tam giác t=2706, dòng 106: LDM—CAM—LW 0,3 m²), §124 (B-21 2/12 bước) |
| `INSTRUCTION-CHECK-T4.md` | C15 — md5 tự tính lại khớp cả hai nguồn |
| `engine/src/sim.ts` | `updateAnticipation` :862-900, call site :2272/:3833, `anticipationContext` :1854, `issue()` :1011-1043, reflect `:1019`, `appendRunEntry` :1043, `closeRunEntry` sites, `became-carrier` :2560, tackle block :3267-3294, `lineHoldTick` :2296-2500, `tick % 6` :2534, `noteCycle` call :2479, `run()` :5518, export `lineHold` :5599-5601, `slotForPlayer` import :168 / dùng :809/:2314/:2320-2321, `resolvePassFlight` :4324 / gọi :4265, `:5049` trong `resolveCornerFlight`, restart :5082/:5102/:5144, `scorePassTargets` :3448/:3543/:3625-3628 |
| `engine/src/line-hold.ts` | `LINE_GRAPH_4231` :93-94 (GK—LCB/RCB permanent), `:114` (GK—LDM phase), `slotForPlayer` :288-308, `LinePrediction` :382, `createLinePrediction` :398, `bearingDiff` :422, `resolveBallPredictionOnPossessionLoss` :447, `resolveRunPrediction` :471-495, `LineHoldState` :548, `LineTraceRecorder` :639 (`lastSwitchTick`), `noteCycle` :670 (set `:696`), `export()` :733-746, `closeRunEntry` :358-378 (luôn set endX/endY cùng endTick) |
| `engine/src/types.ts` | shape `lineHold` :317, predictions :324 |
| `engine/src/offball.ts` | `M2_TOP_K = 3` :23, `reflectAtEdge` :273-292 |
| `engine/fixtures-mu-vs-arsenal.json` | 11 vị trí/đội (GK/DR/DC/DC/DL/DM/MC/AMC/AML/AMR/STC), DC anchor y 26/42, 1 DM + 1 MC/đội |
| `measure-line-hold-ab.ts` | `:84` (gain≠0 mới truyền — chỗ sửa trước flip), `:116` (`row.d9`), `:137-142` (mode ab 1 gain/lần gọi), `:153-160` (`summary.d9ByGain` mean-of-rows) |
| `ab-baseline.json` + `b21-fixed-sign.json` | Tính lại SD quần thể/mẫu, paired delta, allowance, pooled D9(a)/(b) — xem Q11-04 |
| `t3-probe-seed8.json` | Transitions (116.911, 0 cái có field phase), switches (1021+999, 100% tick chia hết cho 30) |
| `probe-t3-perline.ts` + `measure-line-hold-ab.ts` | Đều chạy qua `sim.run()` (`:33` / `:86`) — epilogue tới được mọi phép đo |
| `git log/status` | Branch `feat/line-hold-4231`, HEAD `9d5e212`; delta + fixReport_11 chưa commit (đúng trạng thái vòng) |

☐ Not done
