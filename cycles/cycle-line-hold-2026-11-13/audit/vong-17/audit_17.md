# Audit vòng 17 — QC thiết kế độc lập, kiểm lại DESIGN-T4-DELTA.md ĐÃ SỬA sau QC vòng 16 FAIL (cycle-line-hold-2026-11-13)

## §0. Thông tin vòng

- **Cycle:** `cycles/cycle-line-hold-2026-11-13/`
- **Đối tượng QC chính:** `DESIGN-T4-DELTA.md` (delta T4 đã sửa theo fixReport_16).
- **Đối chiếu:** `audit/vong-16/audit_16.md` (Q16-01, verdict FAIL 0 Chặn/1 Cần sửa/0 Khuyến nghị) — kiểm finding đã sửa thật chưa;
  `audit/vong-16/fixReport_16.md` — kiểm lại từng claim bằng đọc code/file thật, không tin lời fix report;
  `audit/vong-15/audit_15.md` + `audit/vong-15/fixReport_15.md`,
  `audit/vong-14/audit_14.md` + `audit/vong-14/fixReport_14.md` (lịch sử, để đối chiếu không phá sửa cũ);
  `LAP-10X-T4.md`; `DESIGN-LINE-HOLD-4231.md` (T1);
  `MEASURE-LINE-HOLD.md` (T3); `INSTRUCTION-CHECK-T4.md`;
  code chỉ đọc: `engine/src/line-hold.ts`, `engine/src/sim.ts`, `engine/src/types.ts`,
  `engine/src/offball.ts`, `engine/test/line-hold.test.ts`; script `measure-line-hold-ab.ts`;
  dữ liệu `ab-baseline.json`, `b21-fixed-sign.json`, `t3-probe-seed8.json`.
- **QC vòng này:** độc lập, KHÔNG viết design, KHÔNG sửa design, KHÔNG implement, KHÔNG commit/push/deploy.
  Chỉ viết file này.
- **Ngày kiểm chứng:** 2026-11-14 (giờ +07).
- **Phương pháp:** đọc file thật + grep + tính lại bằng tay/máy, không tin số của delta, của LAP,
  của fix report, hay của QC vòng 16.
- **Branch/HEAD lúc kiểm:** `feat/line-hold-4231`, HEAD `9d5e212` (không commit gì trong vòng này —
  delta + fixReport_16 đều là file chưa commit, đúng trạng thái vòng).

### C15 — hai nguồn instruction (tự tính lại trên disk)

- Mirror Drive `.instruction`: `~/workspace/instruction/AGENTS.md`,
  md5 `a97ea92186d5745812e84744b34c8b77` — khớp INSTRUCTION-CHECK-T4.md (ngày mirror 2026-10-16).
- Repo `officialneaven/instructions`: `~/workspace/instructions-repo/AGENTS.md`,
  md5 `98de8ce905c281787ebf7922cecdebeb` — khớp INSTRUCTION-CHECK-T4.md.
- **Không mâu thuẫn** về bất cứ điểm nào liên quan tới vòng này. Không chọn một bên.

## §1. Verdict — **PASS: 0 Chặn, 0 Cần sửa, 3 Khuyến nghị (Q17-01 … Q17-03)**

Fix round 16 sửa đúng **Q16-01 trọn vẹn cả 3 phần QC16 yêu cầu** — signature method thêm
tham số `scored` có lead (delta :380-382), cả hai call site truyền `scored` (delta :387-390),
luật lấy lead theo identity + dừng-báo-cáo khi không tìm thấy (delta :394-402), dòng push
mở rộng (delta :466), và test (b)(i) assert `đónPosition` bằng đúng lead đã truyền
(delta :543-544). Chuỗi 5 mắt xích QC16 nêu kiểm lại đều đúng trên code thật, và luật
`store ⊆ scored` đúng theo cấu tạo (xem §3). Test (b)(i) nay phân biệt được
`đónPosition = null` — đúng chỗ Q16-01 chỉ ra.

Ba finding mới đều ở mức Khuyến nghị (độ chính xác dòng/chữ, không chặn implement):
Q17-01 (hai khai báo kiểu `scored` chưa được nêu tên), Q17-02 (setup lần gọi đầu của
test (b)(i) chưa pin `oldPlayers`), Q17-03 (LAP L-R1 tuyên bố "MỌI cơ chế" nhưng bảng
sót 5 cơ chế — QC17 đã tự verify cả 5 đều truy được, không có hole ẩn).

Delta **ĐƯỢC IMPLEMENT NGAY**. Vòng tiếp theo là **QC implementation (vòng 18)**.

| ID | Mức | Mục delta | Tóm tắt |
|----|-----|-----------|---------|
| Q17-01 | **Khuyến nghị** | §5.1 "Nới ranh giới" | Chỉ nêu dòng push `:3624` + "mở rộng kiểu trả về", không nêu tên hai khai báo kiểu phải nới cùng: annotation trả về `sim.ts:3455` và khai báo local `sim.ts:3492` (`const scored: { m, score }[]`) — chỉ đổi push thì TS báo lỗi tại `:3624` |
| Q17-02 | **Khuyến nghị** | §5.1 test (b)(i) | Assert bằng đã có, nhưng setup lần gọi đầu chưa pin `oldPlayers`/`oldCtx` để A là member mới — truyền `oldPlayers=[A]` + ctx không đổi thì implementation đúng vẫn không sinh, test fail giả |
| Q17-03 | **Khuyến nghị** | fixReport_16 §2 LAP L-R1 (không phải delta) | Checklist tuyên bố cho "MỌI cơ chế mới/đổi" nhưng bảng 10 dòng sót 5 cơ chế — QC17 verify cả 5 đều truy được nên không có hole thiết kế, chỉ claim "MỌI" nói quá |

## §2. Finding chi tiết

### Q17-01 — Khuyến nghị — §5.1 "Nới ranh giới": hai khai báo kiểu `scored` chưa được nêu tên

**Mô tả:** Delta nêu đúng dòng push đổi thành `scored.push({ m, score, lead: mLead })`
(`sim.ts:3624`, delta :466) và "mở rộng kiểu trả về … thành `scored: {m, score, lead:
{x, y}}[]`" (delta :464-465). Nhưng trong code thật, kiểu `{ m, score }[]` xuất hiện ở
**ba** chỗ, không phải một: annotation trả về (`sim.ts:3455`, trong khai báo
`scorePassTargets`), khai báo local (`sim.ts:3492`
`const scored: { m: SimPlayer; score: number }[] = [];`), và dòng push (`:3624`).
Chỉ đổi push mà giữ nguyên `:3455`/`:3492` thì TypeScript báo lỗi excess property tại
`:3624` + mismatch kiểu trả về — implementer phải tự tìm `:3492` qua compiler.

**Vì sao chỉ là Khuyến nghị, không phải Cần sửa:** khác Q16-01 (không có đường nào lấy
được lead), ở đây kiểu cần dùng đã được delta cho sẵn nguyên văn
(`{m, score, lead: {x, y}}`), và compiler chỉ đúng dòng lỗi — implementer không phải
bịa giá trị, logic hay kênh dữ liệu nào, chỉ nới cùng một kiểu ở hai chỗ đã có tên
trong code. "Mở rộng kiểu trả về" cũng đã bao hàm `:3455` (đó chính là annotation trả
về); chỗ duy nhất thật sự chưa được nêu tên là khai báo local `:3492`.

**Yêu cầu sửa (không chặn implement):** ghi thêm một câu vào đoạn "Nới ranh giới":
nới cả annotation trả về (`sim.ts:3455`) và khai báo local (`sim.ts:3492`) sang cùng
kiểu `{ m, score, lead: { x, y } }[]`. Vòng implementation QC (vòng 18) kiểm luôn
điểm này khi đọc diff.

### Q17-02 — Khuyến nghị — §5.1 test (b)(i): setup lần gọi đầu chưa pin `oldPlayers`

**Mô tả:** Test (b)(i) nay viết đúng yêu cầu QC16 (delta :543-544): "gọi với store chứa
A + `scored` chứa lead của A → sinh prediction cho A với `đónPosition` bằng đúng lead
đã truyền (assert bằng — không chỉ assert "sinh")". Nhưng test không nêu `oldPlayers`
và `oldCtx` của lần gọi đầu. Để A được tính là "member mới" (điều kiện sinh), lần gọi
(i) phải dùng `oldPlayers` không chứa A (vd `[]`) hoặc `oldCtx` khác context mới.
Nếu implementer viết test với `oldPlayers = [A]` + ctx không đổi, implementation đúng
vẫn không sinh prediction cho A → test fail giả, phải quay lại đọc chuỗi (i)→(ii)
mới hiểu setup.

**Vì sao chỉ là Khuyến nghị:** chuỗi (i)→(ii) ("gọi lại với A đã ra store") đã hàm ý
(i) bắt đầu từ store cũ không có A, và một test fail giả ở setup sẽ được implementer
phát hiện ngay khi chạy (không phải fail lặng lẽ như test yếu Q16-01). Không có
ambiguity về luật sinh — chỉ thiếu một dòng pin setup.

**Yêu cầu sửa (không chặn implement):** thêm vào (i): lần gọi đầu dùng
`oldPlayers = []` (A là mới; `oldCtx` = context mới hoặc `null`). Vòng 18 kiểm test
viết theo setup này.

### Q17-03 — Khuyến nghị — LAP L-R1 (fixReport_16 §2): claim "MỌI cơ chế" sót 5 cơ chế

**Mô tả:** fixReport_16 §2 mở đầu: "chạy checklist data-flow cho MỌI cơ chế mới/đổi
trong delta". Bảng chỉ có 10 dòng. Đối chiếu với delta, còn **5 cơ chế mới/đổi không
có trong bảng**:

| Cơ chế sót | Giá trị cần | Nguồn (QC17 tự verify) |
|---|---|---|
| Sinh P-c tại run-open site (§5.2) | `(rx, ry)` sau reflect, `this.tick`, slot runner, neighbour qua permanent lines, field `predictedBearing` mới | `sim.ts:1019` (`reflectAtEdge`), `:1043` (`appendRunEntry`, `this.tick`), `slotForPlayer` đã import tại `sim.ts:168` (`line-hold.ts:288-308`), `LINE_GRAPH_4231` (`line-hold.ts:92`), `this.players` quét cùng side; `predictedBearing` là field mới delta thêm (`LinePrediction` `line-hold.ts:382` + `createLinePrediction` + shape `types.ts:324`) |
| Hook resolver tại `:3294` (`changePossession` pre-kick) | `tick`, predictions đang mở | `changePossession(tick, ...)` (`sim.ts:5434`), call site `:3294` truyền `tick`; `this.lineHold.predictions` (`line-hold.ts:551`) |
| §4(b) `triOtherEdgesActive` | trạng thái cycle trước của 2 cạnh kề | `sim.ts:2381-2406` (veto hiện tại gồm cả `NGẮT-rest` tại `:2401` — đúng chỗ (b) sửa) |
| §1 `g_pull` | config gain | `this.config.lineHoldGPull` (`sim.ts:2297`) |
| §2 `suppressedFlips` diagnostic | bộ đếm recorder + export | field mới của recorder, schema export đã nêu trong delta §2 (`suppressedFlips: { total; perLine; perPhase }`) |

**Vì sao chỉ là Khuyến nghị, không phải Cần sửa:** cả 5 cơ chế sót đều **truy được tới
tham số/field** (bảng trên) — không có hole dữ-liệu-vào nào ẩn như Q16-01. Lỗi ở đây
là claim "MỌI" nói quá, không phải thiết kế thiếu. Nhưng mẫu sót này đã lặp 5 vòng
(H-R1 → K-R1 → L-R1): LAP focused luôn tuyên bố bao quát hơn bảng nó chạy. LAP vòng
sau không nên dựa vào claim bao quát này làm bằng chứng đủ.

**Yêu cầu:** vòng sau, khi chạy LAP focused, hoặc liệt kê đủ cơ chế, hoặc ghi rõ phạm
vi bảng ("checklist cho các cơ chế X, Y, Z — các cơ chế còn lại chưa kiểm trong LAP
này"). Không sửa file vòng cũ.

## §3. Những gì fix round 16 đã sửa ĐÚNG (kiểm lại trên disk — ghi lại để vòng sau không phá)

### Q16-01 (Cần sửa) — SỬA ĐÚNG trọn vẹn cả 3 phần QC16 yêu cầu

- **Signature đủ 4 tham số.** Delta :380-382:
  `private syncBallPredictions(oldCtx: { possession: TeamSide; carrier: SimPlayer | null } | null,
  oldPlayers: SimPlayer[], scored: { m: SimPlayer; score: number; lead: { x: number; y: number } }[],
  tick: number): void` — khớp từng ký tự với phương án chính QC16 đề xuất
  (`audit_16.md` §2). Grep signature cũ 3 tham số
  `"syncBallPredictions(oldCtx, oldPlayers, tick)"` trong delta = **0**; pattern 4 tham số
  1 dòng = **1** (dòng test (b) :540 — định nghĩa :380-382 và lệnh gọi :387-388 ngắt dòng
  nên không khớp pattern 1 dòng, đúng như fixReport_16 §3 ghi).
- **Cả hai call site truyền `scored`.** Delta :387-390: lệnh gọi
  `this.syncBallPredictions(oldCtx, oldPlayers, scored, tick)` + nêu rõ `scored` là local
  đã có sẵn ở cả hai site (`:2272` `{ target, scored }`, `:3833`
  `{ target, lead, scored, targetEst }`) — kiểm lại trên code thật: `sim.ts:2271-2272`
  trong `microDecide` và `sim.ts:3825`/`3833` trong `decide` đều destructure `scored`
  từ `scorePassTargets`, đúng số dòng. Không cần tính thêm, không thêm `perceivedMate` call.
- **Luật lấy lead đúng + có đường dừng.** Delta :394-402: tra `scored` theo identity
  (`s.m === member`) lấy `lead` làm `đónPosition`; nêu rõ 3 đường còn lại đều bịt
  (`buildAnticipationStore` vứt lead + cấm sửa; `this.anticipation` không có lead; tính
  lại vi phạm cổng §9.4); "nếu không tìm thấy thì đó là bug ở call site, implementer
  DỪNG và báo cáo (không tự bịa lead, không để `đónPosition = null` lặng lẽ)".
- **Chuỗi 5 mắt xích QC16 kiểm lại đều đúng trên code thật:**
  1. `mLead = computeLeadPoint(...)` tại `sim.ts:3543` ✓; `scored.push({ m, score })`
     tại `:3624` (chỉ giữ lead của best target `:3625-3628`) ✓.
  2. `buildAnticipationStore` `:911-923` `.map((s) => s.m)` vứt lead ✓; param type
     `{m, score}[]` (`:913`) ✓; `this.anticipation: { players: SimPlayer[]; side } | null`
     (`:1849`, không lead) ✓; `anticipationContext` (`:1854`) khớp kiểu `oldCtx` ✓.
  3. **Luật `store ⊆ scored` đúng theo cấu tạo.** `buildAnticipationStore` chỉ filter
     (loại GK) + sort + slice top-3 (`M2_TOP_K = 3`, `offball.ts:23`) + map của chính
     `scored` được truyền vào — và `scored` truyền vào `buildAnticipationStore` tại mỗi
     site là cùng một local `scored` mà delta bắt hook truyền vào `syncBallPredictions`
     (`:2272`, `:3833`). `.filter()` tạo array mới nên `.sort()` không mutate `scored`
     gốc; identity `s.m === member` giữ nguyên vì store giữ đúng object `SimPlayer`.
     Mọi member của store đều tìm thấy trong `scored` — luật "luôn tìm thấy, không tìm
     thấy là bug call site" có cơ sở, không phải khẳng định suông.
  4. **Không phá ranh giới "không sửa `buildAnticipationStore`".**
     `scored` mở rộng (`{m, score, lead}[]`) truyền vào param `{m, score}[]` (`:913`)
     là assignable theo structural typing (truyền biến, không phải object literal) —
     không cần đổi signature store. Hai consumer còn lại của `scorePassTargets`
     (`:2271`, `:3825`) chỉ destructure/pass-through, không giả định shape `scored`.
  5. **Test (b)(i) nay có sức phân biệt.** Delta :543-544 assert `đónPosition` **bằng
     đúng lead đã truyền** — `lead` trong test là object `{x, y}` non-null do chính test
     đưa vào, nên `đónPosition = null` fail assert bằng theo cả `toEqual` lẫn `toBe`.
     Đúng chỗ QC16 chỉ ra ("pass được cả khi `đónPosition = null`") nay đã đóng.
     Precedent `any` vẫn thật (`line-hold.test.ts:300`); bước (ii)/(iii) giữ nguyên
     như QC16 đã xác nhận gọi được.
- **Grep sau sửa khớp fixReport_16 §3 — trừ một liệt kê lời văn (ghi nhận, không phải
  finding về delta):** `"scored.push({ m, score, lead: mLead })"` = 1 (delta :466) ✓;
  `"fix16 Q16-01"` = 3 dòng (delta :394 luật, :467 push, :544 test) ✓ về số lượng —
  nhưng fixReport_16 §3 liệt kê 3 marker này là "(signature + luật lấy lead + dòng
  push; test (b)(i) mang marker trong cùng câu assert)", trong khi dòng định nghĩa
  signature (:380-382) **không mang marker fix16 nào** — 3 marker thực tế là luật +
  push + test. Số đếm đúng, liệt kê thành phần lệch một mục. Nội dung sửa trong delta
  không ảnh hưởng; chỉ ghi nhận để vòng sau không trích lại liệt kê đó.

### LAP focused L-R1 trong fixReport_16 §2 — kiểm lại từng dòng bằng code thật

| Dòng checklist | Kiểm lại | Kết quả |
|---|---|---|
| `syncBallPredictions`: oldCtx, oldPlayers, `scored` có lead, tick | Signature mới 4 tham số (delta :380-382) ✓ | ✅ |
| `syncBallPredictions`: ctx/membership mới | `this.anticipationContext` (`sim.ts:1854`) / `this.anticipation` (`:1849`) ✓ | ✅ |
| `syncBallPredictions`: predictions mở + counters | `this.lineHold.predictions` (`line-hold.ts:551`, init `[]` `:563`); 7 counter §5.4 là field mới của `LineHoldState` (delta :714-721, nhà `line-hold.ts:548`, export `sim.ts:5599` + `types.ts:317`) — chưa có trong code v1, implementer thêm theo §5.4 ✓ | ✅ |
| Sweep P-c (§5.2) | `this.runLog` (dùng tại nhiều site, vd `:898`, `:936`), `this.lineHold.predictions`, param `tick` của `lineHoldTick(tick)` (`sim.ts:2296`) ✓ | ✅ |
| `phaseSwitches` append (§6) | Append trong guard `noteCycle` khi `lastPhase` đổi và cũ `!== null` (`line-hold.ts:684-694`, `from` đọc trước `:695` ghi đè); `tick` là param `noteCycle` (`:670`); `c.phase` là biến vòng ✓; `phaseSwitches` là export mới (chưa có trong code — đúng như LAP ghi "export mới") ✓ | ✅ |
| Epilogue cuối trận (§5.1/§5.2) | `Sim.run()` tồn tại (`sim.ts:5518`), đọc `this.lineHold.predictions` được ✓ | ✅ |
| Hysteresis (§2) | `LineHoldEntry.candidate` + `candidateSinceTick` đã có trong type (`line-hold.ts:545-546`); param `tick` từ `lineHoldTick` ✓ | ✅ |
| REST_POS (§3) | 7 ô provisional trong bảng delta §3; `REST_POS` tồn tại (`line-hold.ts:184-195`) ✓ | ✅ |
| D7 (§6) | `phaseSwitches` (export mới, §6) + `transitions` của recorder (`line-hold.ts:631`, push `:653`, export `:734-742`) ✓ | ✅ |
| P-b resolution (§5.1) | Field `đónPosition` (`createLinePrediction` `line-hold.ts:398`); vị trí bóng lúc resolve `this.ballX`/`this.ballY` (`sim.ts:529-530`, dùng trong `resolvePassFlight` `:4335`) ✓ | ✅ |
| **Kết quả: 10/10 dòng đúng.** Nhưng bảng sót 5 cơ chế (xem Q17-03) — cả 5 đều truy được, không hole ẩn. Lỗ Q16-01 là hole duy nhất checklist này bắt thêm — đã sửa ở fix16. | | |

### Hồi quy — spot-check các sửa fix11–fix15 không bị phá (kiểm bằng grep + đọc code)

- Định nghĩa "mở" = `note === null` còn nguyên: `note === null` toàn delta = **8**
  (như QC16 đếm); `eventTick === null` chỉ còn **3 chỗ**, cả 3 đều là câu cấm
  (:362, :366, :637). Marker `fix13 Q13-01` = **6 dòng**, đủ như QC15 đếm.
- Kind "phase" ngoài phạm vi + epilogue chỉ run/ball còn nguyên (:367-371, :639-645);
  khóa diff context `name|side|carrier|possession` còn nguyên (:392-394); thứ tự ưu tiên
  note hủy 3 mức + phạm vi store-null còn nguyên (:404-419); bất biến re-entry còn
  nguyên (:425-429).
- `phaseSwitches` append trong guard + export + test `phaseSwitches[0].tick > 6` còn
  nguyên (:777, :795); epilogue P-b còn nguyên; SD quần thể + pooled mean-of-rows (§1)
  còn nguyên (:76-96, "chia n, không phải n−1"); `N = ceil(...)` + dwell theo line
  (§2) còn nguyên (:162-169); B-17 = 0,0 m² (§8) còn nguyên (:820); §3 grep "QUY ƯỚC"
  = 6 (7 ô đều ghi quy ước + nguồn §3); 7 counter §5.4 còn đủ (:714-721).
- **Không phát hiện hồi quy nào từ fix16.** Ba Khuyến nghị vòng này đều là độ chính
  xác dòng/chữ mới phát hiện, không phải phá sửa cũ.

## §4. Kết luận — delta ĐƯỢC IMPLEMENT NGAY (PASS 0 Chặn)

1. **0 Chặn, 0 Cần sửa, 3 Khuyến nghị (Q17-01 … Q17-03).** Fix round 16 đã đóng đúng
   Q16-01 trọn vẹn: signature 4 tham số có lead, cả hai call site truyền `scored`,
   luật tra cứu theo identity với đường dừng-báo-cáo, dòng push mở rộng, test (b)(i)
   assert bằng có sức phân biệt. Chuỗi 5 mắt xích và luật `store ⊆ scored` đều kiểm
   lại đúng trên code thật.
2. **Ba Khuyến nghị không chặn implement** (Q17-01: nêu tên `:3455`/`:3492` khi nới
   kiểu `scored`; Q17-02: pin `oldPlayers = []` cho lần gọi đầu test (b)(i); Q17-03:
   LAP vòng sau liệt kê đủ cơ chế hoặc ghi rõ phạm vi bảng). Implementer có thể áp
   dụng luôn trong lúc implement; vòng 18 kiểm cả 3 điểm này khi đọc diff/test.
3. **Về vòng sau — nói rõ theo lệnh task:** design re-QC vòng 17 **PASS**, nên
   **vòng 18 là QC implementation** (kiểm code implement theo delta này). Không ghi
   `☑ Done`, không ghi `green_bug_free` — vòng này ☐ Not done cho tới khi implementation
   QC PASS.

## §5. Evidence index (file đã đọc — verify trên disk)

| File | Đã dùng để kiểm |
|------|-----------------|
| `DESIGN-T4-DELTA.md` | Đối tượng QC chính, §§0–10 (891 dòng); §5.1 dòng 355-550, §5.2 dòng 551-670, §5.4 dòng 712-734, §6 dòng 736-800 |
| `audit/vong-16/audit_16.md` | Q16-01 — kiểm từng yêu cầu sửa (phương án chính §2) + chuỗi 5 mắt xích |
| `audit/vong-16/fixReport_16.md` | Từng claim sửa + LAP L-R1 (10 dòng) + grep §3 — kiểm lại bằng code/file thật |
| `audit/vong-15/audit_15.md` + `audit/vong-15/fixReport_15.md` | Lịch sử vòng trước (Q15-01/Q15-02), đối chiếu không phá sửa cũ |
| `audit/vong-14/audit_14.md` + `audit/vong-14/fixReport_14.md` | Lịch sử vòng trước (Q14-01…Q14-03), đối chiếu không phá sửa cũ |
| `LAP-10X-T4.md` | Đối chiếu vòng gốc |
| `DESIGN-LINE-HOLD-4231.md` | Design T1 (nguồn sự thật cho mục không đổi) |
| `MEASURE-LINE-HOLD.md` | T3 (đối chiếu nền) |
| `INSTRUCTION-CHECK-T4.md` | C15 — md5 tự tính lại khớp cả hai nguồn, ngày mirror 2026-10-16 |
| `engine/src/sim.ts` | `updateAnticipation` :862-905 (gán lại store/context `:904-905`); `buildAnticipationStore` :911-924 (`.map(s => s.m)` `:923`); call site `:2271-2272` trong `microDecide(tick)`; call site `:3825`/`3833` trong `decide(tick)`; `scorePassTargets` :3448-3632 (return type `:3455`, local `scored` `:3492`, `mLead` `:3543`, push `:3624`, best lead `:3625-3628`); `anticipation` `:1849`; `anticipationContext` `:1854`; `lineHoldTick(tick)` `:2296`; `triOtherEdgesActive` `:2381-2406` (veto gồm `NGẮT-rest` `:2401`); `changePossession` `:5434`, call site `:3294`; `resolvePassFlight` `:4324` (`this.ballX/Y` `:4335`); `run-open` `:1011-1043` (`reflectAtEdge` `:1019`, `appendRunEntry` `:1043`); `slotForPlayer` import `:168`; `lineHoldGPull` `:2297`; `run()` `:5518`; `lastPhase` `:1841`; `ballX/ballY` `:529-530` |
| `engine/src/line-hold.ts` | `createLinePrediction` :398 (tham số `đónPosition`); `LinePrediction` :380-398 (`predictedBearing` chưa có — field mới theo delta); `predictions` `:551`; `LineHoldEntry.candidate/candidateSinceTick` `:545-546`; `LINE_GRAPH_4231` `:92`; `REST_POS` `:184-195`; `slotForPlayer` `:288-308`; `phaseDeformationOffset` `:312`; recorder `transitions` `:631`, `noteCycle` `:670`, guard `:684-694` |
| `engine/src/types.ts` | Shape `lineHold` `:317-323` (counters + `phaseSwitches` khai báo theo §5.4/§6); `transitions` `:318` |
| `engine/src/offball.ts` | `M2_TOP_K = 3` (`:23`) |
| `engine/test/line-hold.test.ts` | `:300` `const sim: any = new Sim(...)` (precedent `any`) |
| `ab-baseline.json`, `b21-fixed-sign.json`, `t3-probe-seed8.json` | Đối chiếu nền (không đổi vòng này) |
| `measure-line-hold-ab.ts` | Đối chiếu nền (không đổi vòng này) |
| `git log/status` | Branch `feat/line-hold-4231`, HEAD `9d5e212`; delta + fixReport_16 chưa commit (đúng trạng thái vòng) |

☐ Not done
