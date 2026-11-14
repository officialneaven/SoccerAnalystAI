# Audit vòng 16 — QC thiết kế độc lập, kiểm lại DESIGN-T4-DELTA.md ĐÃ SỬA sau QC vòng 15 FAIL (cycle-line-hold-2026-11-13)

## §0. Thông tin vòng

- **Cycle:** `cycles/cycle-line-hold-2026-11-13/`
- **Đối tượng QC chính:** `DESIGN-T4-DELTA.md` (delta T4 đã sửa theo fixReport_15).
- **Đối chiếu:** `audit/vong-15/audit_15.md` (Q15-01, Q15-02, verdict FAIL 0 Chặn/1 Cần sửa/1 Khuyến nghị) — kiểm từng finding;
  `audit/vong-15/fixReport_15.md` — kiểm lại từng claim bằng đọc code/file thật, không tin lời fix report;
  `audit/vong-14/audit_14.md` + `audit/vong-14/fixReport_14.md`,
  `audit/vong-13/audit_13.md` + `audit/vong-13/fixReport_13.md` (lịch sử, để đối chiếu không phá sửa cũ);
  `LAP-10X-T4.md`; `DESIGN-LINE-HOLD-4231.md` (T1);
  `MEASURE-LINE-HOLD.md` (T3); `INSTRUCTION-CHECK-T4.md`;
  code chỉ đọc: `engine/src/line-hold.ts`, `engine/src/sim.ts`, `engine/src/types.ts`,
  `engine/src/offball.ts`, `engine/test/line-hold.test.ts`; script `measure-line-hold-ab.ts`;
  dữ liệu `ab-baseline.json`, `b21-fixed-sign.json`, `t3-probe-seed8.json`.
- **QC vòng này:** độc lập, KHÔNG viết design, KHÔNG sửa design, KHÔNG implement, KHÔNG commit/push/deploy.
  Chỉ viết file này.
- **Ngày kiểm chứng:** 2026-11-14 (giờ +07).
- **Phương pháp:** đọc file thật + grep + tính lại bằng tay/máy, không tin số của delta, của LAP,
  của fix report, hay của QC vòng 15.
- **Branch/HEAD lúc kiểm:** `feat/line-hold-4231`, HEAD `9d5e212` (không commit gì trong vòng này —
  delta + fixReport_15 đều là file chưa commit, đúng trạng thái vòng).

### C15 — hai nguồn instruction (tự tính lại trên disk)

- Mirror Drive `.instruction`: `~/workspace/instruction/AGENTS.md`,
  md5 `a97ea92186d5745812e84744b34c8b77` — khớp INSTRUCTION-CHECK-T4.md (ngày mirror 2026-10-16).
- Repo `officialneaven/instructions`: `~/workspace/instructions-repo/AGENTS.md`,
  md5 `98de8ce905c281787ebf7922cecdebeb` — khớp INSTRUCTION-CHECK-T4.md.
- **Không mâu thuẫn** về bất cứ điểm nào liên quan tới vòng này. Không chọn một bên.

## §1. Verdict — **FAIL: 0 Chặn, 1 Cần sửa, 0 Khuyến nghị (Q16-01)**

Fix round 15 sửa đúng **Q15-01 ở mức identity callable** — hook P-b nay là method private có tên
`syncBallPredictions` với signature khớp đúng kiểu field, cả hai call site đều có `tick` trong scope,
câu cũ "gọi trực tiếp hook hai lần" đã hết, test (b) bước (ii)/(iii) gọi được và có sức phân biệt.
Q15-02 không cần sửa delta (đã hedge đúng) — đóng như ghi nhận.

Nhưng fix15 để lại **một lỗ mới trong chính signature vừa viết**: method không có đường nào lấy được
`đónPosition` (lead point) — dữ liệu mà quy tắc sinh P-b của chính §5.1 bắt buộc — vì lead chỉ tồn
tại trong local `scored` ở hai call site mà method không nhận, và `this.anticipation` không mang lead.
Implementer làm đúng chữ delta sẽ phải tự bịa một kênh truyền lead (hoặc để `đónPosition = null`) —
đúng mẫu lỗi Q15-01 vừa sửa, chỉ đổi chỗ bịa từ "dạng hook" sang "đường lấy lead".

Delta **KHÔNG được implement ngay**. Phải sửa rồi **QC thiết kế lại** trước khi implement.

| ID | Mức | Mục delta | Tóm tắt |
|----|-----|-----------|---------|
| Q16-01 | **Cần sửa** | §5.1 Trigger + đónPosition + test (b)(i) | `syncBallPredictions(oldCtx, oldPlayers, tick)` không nhận được lead point nào: `this.anticipation` chỉ có `players` (không lead), `buildAnticipationStore` vứt lead (`.map(s => s.m)`), delta cấm sửa `buildAnticipationStore`; `scored` mở rộng có lead chỉ tồn tại dạng local ở 2 call site mà method không được truyền — nên method không sinh được P-b với `đónPosition` đúng định nghĩa; test (b)(i) chỉ assert "sinh" mà không assert `đónPosition` nên pass được cả khi `đónPosition = null` |

## §2. Finding chi tiết

### Q16-01 — Cần sửa — §5.1: method mới không có đường lấy lead point cho `đónPosition`

**Mô tả:** Delta §5.1 bắt P-b sinh ra phải mang `đónPosition` = lead point của receiver, "lấy từ
`scored` ĐÃ MỞ RỘNG" (delta :434-437). Nhưng signature method vừa được fix15 viết
(delta :379-381):

```ts
private syncBallPredictions(oldCtx: { possession: TeamSide; carrier: SimPlayer | null } | null,
  oldPlayers: SimPlayer[], tick: number): void
```

không nhận `scored` hay bất cứ lead nào, và delta chỉ cho method đọc state mới từ
`this.anticipationContext`/`this.anticipation` (delta :382-384). Không một nguồn nào trong ba
nguồn đó chứa lead point.

**Bằng chứng (đọc code thật — chuỗi 5 mắt xích, đứt ở mắt 3–4):**

1. **Lead được tính, rồi bị vứt hai lần.** `scorePassTargets` tính `mLead` cho từng mate
   (`sim.ts:3543` `computeLeadPoint(...)`), nhưng `scored.push({ m, score })` (`sim.ts:3624`)
   không giữ nó — chỉ `lead` của target tốt nhất được giữ (`:3625-3628`). "Nới ranh giới" §5.1
   (delta :443-457) mở rộng kiểu trả về thành `scored: {m, score, lead}[]` — sửa được mắt
   xích thứ nhất: `scored` ở call site có lead.
2. **`buildAnticipationStore` vứt lead lần thứ hai — và delta cấm sửa nó.**
   `sim.ts:911-924`: `.map((s) => s.m)` — store chỉ giữ `SimPlayer`, lead rơi hết.
   `this.anticipation: { players: SimPlayer[]; side: TeamSide } | null` (`sim.ts:1849`) không
   có field lead nào. Delta :456-457 ghi rõ: "Không sửa gì khác trong `scorePassTargets`,
   `updateAnticipation`, `buildAnticipationStore`". Không có field Sim nào khác giữ lead
   theo member: `m2EntryX/Y` là vị trí lúc vào store, không phải lead; `lead` trả về của
   `scorePassTargets` chỉ là của target tốt nhất, không phải của từng member.
3. **Method không nhận `scored`.** Signature chỉ có `(oldCtx, oldPlayers, tick)`. Lệnh gọi ở
   cả hai site (delta :385-387) là `this.syncBallPredictions(oldCtx, oldPlayers, tick)` —
   không truyền `scored`, dù `scored` đang có sẵn trong scope ở cả hai site
   (`sim.ts:2272` trong `microDecide`, `const { target, scored } = this.scorePassTargets(...)`;
   `sim.ts:3833` trong `decide`, `const { target, lead, scored, targetEst } = ...`).
4. **Tính lại lead trong method không phải lối thoát.** Nó đòi gọi lại `perceivedMate` +
   `computeLeadPoint` cho từng member — thêm `perceivedMate` call vào hot path, vi phạm
   cổng §9.4 ("không thêm `perceivedMate` call nào"; delta :455-456 giữ cổng này chính vì
   "`mLead` đã tính sẵn"). Delta cũng không đặc tả việc tính lại này ở bất cứ chỗ nào.
5. **Hệ quả cho test.** Test "receiver vào store → 1 prediction với đónPosition = lead point
   từ `scored` mở rộng" (delta :510) không thể pass nếu method chỉ nhận 3 tham số trên —
   implementer hoặc để `đónPosition = null` (phá luôn bảng resolution §5.1, mọi note lỗi đều
   cần khoảng cách tới `đónPosition`), hoặc tự thêm tham số/kênh ngoài đặc tả. Test (b)(i)
   (delta :527) chỉ viết "gọi với store chứa A → sinh prediction cho A" — không assert
   `đónPosition` — nên nó **pass được cả khi `đónPosition = null`**, tức không bắt được
   chính lỗi này. Đây là test yếu đúng chỗ method thiếu dữ liệu.

**Yêu cầu sửa (phương án chính):** Thêm tham số lead vào signature — vd
`syncBallPredictions(oldCtx, oldPlayers, scored: { m: SimPlayer; score: number; lead: { x: number; y: number } }[], tick: number)`
(hoặc một map `Map<SimPlayer, {x, y}>` suy từ `scored`), truyền `scored` từ cả hai call site
(nó đã có sẵn trong scope ở cả hai site, không cần tính thêm, không thêm `perceivedMate`
call), và ghi rõ method tra lead của member mới từ tham số này khi tạo prediction qua
`createLinePrediction` (`line-hold.ts:398` — tham số `đónPosition` đã có sẵn).
Đồng thời sửa test (b)(i) thành: gọi với store chứa A **+ scored chứa lead của A** → sinh
prediction cho A **với `đónPosition` bằng đúng lead đã truyền** (assert giá trị, không chỉ
assert tồn tại). Cập nhật cả lệnh gọi trong mô tả site (delta :385-387) cho khớp signature mới.
Phương án thay thế (chỉ chấp nhận nếu fixer ghi rõ lý do): mở rộng `buildAnticipationStore`
để store mang lead theo member — nhưng phương án này đụng ranh giới "KHÔNG sửa
`buildAnticipationStore`" của chính §5.1 và đổi shape store mà P1 dùng, nên cần lập luận
đầy đủ, không làm lặng lẽ.

## §3. Những gì fix round 15 đã sửa ĐÚNG (kiểm lại trên disk — ghi lại để vòng sửa sau không phá)

### Q15-01 (Cần sửa) — SỬA ĐÚNG ở mức identity callable; lỗ còn lại là Q16-01 (dữ liệu vào)

- **Tên method không trùng code.** Grep `syncBallPredictions` toàn `engine/src/` + `engine/test/` = 0 —
  chỉ xuất hiện ở delta (3 lần: :380 định nghĩa, :386 lệnh gọi, :524 test (b)), `audit_15.md:106`
  (ví dụ QC15 đề xuất) và `fixReport_15.md`. FixReport_15 §2(a) đúng.
- **Signature khớp kiểu field có sẵn.** `oldCtx` cùng kiểu với field `anticipationContext`
  (`sim.ts:1854`: `{ possession: TeamSide; carrier: SimPlayer | null } | null`) — khớp từng ký tự.
  FixReport_15 §2(b) đúng.
- **Cả hai call site đều có `tick` trong scope, đúng số dòng.** `updateAnticipation` chỉ có đúng 2 call
  site: `sim.ts:2272` trong `microDecide(tick)` (`:2195`) và `sim.ts:3833` trong `decide(tick)`
  (`:3635`, `tick` được truyền ngay tại `:3833`). Khớp delta :377-378 và fixReport_15 §2(c).
- **Method đọc state mới từ `this.*` là khả thi.** `this.anticipation` (`sim.ts:1849`) và
  `this.anticipationContext` (`sim.ts:1854`) đều là field của Sim; `updateAnticipation` gán lại cả
  hai bằng phép gán (`:904-905` `this.anticipation = newStore`), không mutate tại chỗ — nên
  `oldPlayers` đọc trước khi gọi (dạng tham chiếu tới array cũ) vẫn giữ membership cũ sau khi gọi.
  FixReport_15 §2(d) đúng ở phần này.
- **Câu cũ đã hết.** Grep `"gọi trực tiếp hook hai lần"` trong delta = 0; `"syncBallPredictions"` = 3;
  `"fix15 Q15-01"` = 2 (trigger :378 + test (b) :524). Khớp fixReport_15 §3.
- **Test (b) bước (ii)/(iii) gọi được và có sức phân biệt.** Precedent `any` là thật
  (`line-hold.test.ts:300` `const sim: any = new Sim(...)`); method nay là method có tên trên Sim
  nên gọi trực tiếp qua `any` được — lúc này precedent mới áp dụng đúng chỗ (khác Q15-01: khi đó
  hook không phải method). Bước (ii) (A ra store, ctx không đổi → note "hủy: ra store tick N")
  và (iii) (context đổi → note của A vẫn giữ nguyên) đều thực thi được bằng cách đặt state qua
  `any` trước mỗi lần gọi, và chỉ pass khi method tôn trọng predicate `note === null` (chỉ hủy
  prediction đang mở) — một method hủy bừa theo `eventTick === null` sẽ ghi đè note của A ở
  bước (iii) và fail đúng chỗ. Phần này của test (b) đứng được.
- **Chưa đủ:** bước (i) thiếu dữ liệu vào (Q16-01) — method không lấy được lead, và bước (i)
  không assert `đónPosition`.

### Q15-02 (Khuyến nghị) — ĐÓNG, không cần sửa delta

- Delta test (a) hedge đúng như QC15 ghi nhận: "(seed có hủy + mất bóng — implementer chọn seed
  sau khi chạy thử, vd 42)" (delta :521-522) — không fix cứng seed, không lặp lại câu phổ quát
  "hủy xảy ra ở mọi lần đổi context" ở bất cứ chỗ nào trong delta.
- Bằng chứng chạy thật của QC15 (seed 42 = 91 tackle-won) đã có đủ trong `audit_15.md` §3 —
  không cần chạy lại vòng này, đúng lệnh task.
- FixReport_15 §1 ghi nhận claim phổ quát trong fixReport_14 §2(a) là nói quá — đúng chỗ, không
  sửa file vòng cũ. Vòng sau không trích lại câu đó làm tiền đề.

### LAP focused K-R1 trong fixReport_15 §2 — kiểm lại từng claim

- **(a) Tên không trùng — ĐÚNG** (grep `engine/` = 0, xem trên).
- **(b) Signature khớp kiểu field — ĐÚNG** (`sim.ts:1854`, xem trên).
- **(c) Tick trong scope ở cả hai site — ĐÚNG** (`:2272` / `:3833`, xem trên).
- **(d) Method đọc state mới từ `this.*`, test đặt state qua `any` — ĐÚNG ở phần đã kiểm, nhưng
  THIẾU một chiều kiểm.** LAP kiểm method có đọc được state mới không, nhưng không kiểm "method
  có đủ dữ liệu để sinh prediction đúng định nghĩa không" — `đónPosition` cần lead, lead không nằm
  trong tham số lẫn field nào method được đọc. Đúng mẫu sót lặp lại: LAP J-R1 vòng 14 duyệt test
  mà không kiểm test có gọi được không (Q15-01); LAP K-R1 vòng 15 kiểm method có gọi được không
  mà không kiểm method có đủ dữ liệu vào không (Q16-01).
- **Kết quả: 1 hole mới từ LAP K-R1 — Q16-01.** Không hole nào khác từ LAP này.

### Hồi quy — spot-check fix11–fix14 không bị phá (kiểm bằng grep + đọc code)

- Định nghĩa "mở" = `note === null` còn nguyên: `note === null` toàn delta = 8 (định nghĩa :356
  + 5 chỗ thay predicate có marker `fix13 Q13-01` :398/:461/:484/:618/:639 + 1 câu trong định
  nghĩa); `eventTick === null` chỉ còn 3 chỗ, cả 3 đều là câu cấm (:362, :366, :619).
  Marker `fix13 Q13-01` = 6 dòng, đủ như QC15 đếm.
- Kind "phase" ngoài phạm vi + epilogue chỉ run/ball còn nguyên (:367-371, :639-645);
  khóa diff context `name|side|carrier|possession` còn nguyên (:392-394); thứ tự ưu tiên note
  hủy 3 mức + phạm vi store-null còn nguyên (:404-419); bất biến re-entry còn nguyên (:425-429).
- `phaseSwitches` append trong guard + export + test `phaseSwitches[0].tick > 6` còn nguyên (:777);
  epilogue P-b còn nguyên; SD quần thể + pooled mean-of-rows (§1) còn nguyên; `N = ceil(...)` +
  dwell theo line (§2) còn nguyên; B-17 = 0,0 m² (§8) còn nguyên; §3 grep "suy ra từ" toàn delta
  chỉ còn đúng 1 chỗ (:245, hệ quả số học, QC11 đã chấp nhận giữ); §4 tính đơn điệu
  "chỉ có thể BỚT NGẮT-đứt" còn nguyên; 7 counter §5.4 còn đủ.
- **Không phát hiện hồi quy nào từ fix15.** Lỗi Cần sửa vòng này nằm trong chính signature mới
  thêm (thiếu đầu vào lead), không phải phá sửa cũ.

## §4. Kết luận — delta PHẢI SỬA RỒI QC THIẾT KẾ LẠI, không implement ngay

1. **0 Chặn, 1 Cần sửa (Q16-01), 0 Khuyến nghị.** Fix round 15 đã đóng đúng Q15-01 ở mức identity
   callable (tên method, signature khớp kiểu field, tick trong scope cả hai site, câu cũ đã hết,
   test (b)(ii)/(iii) gọi được và phân biệt được) và Q15-02 không cần sửa delta. Nhưng signature
   method mới thiếu đúng một đầu vào mà quy tắc sinh P-b bắt buộc — lead point cho `đónPosition` —
   vì lead chỉ sống trong local `scored` ở hai call site (method không nhận) và `buildAnticipationStore`
   vứt lead khi dựng store (delta cấm sửa nó). Implementer làm đúng chữ delta không sinh được P-b
   đúng định nghĩa; test (b)(i) lại không assert `đónPosition` nên không bắt được lỗi này.
2. **Thứ tự sửa khuyến nghị:** Q16-01 trước (§5.1 — thêm tham số `scored` có lead vào signature
   `syncBallPredictions`, truyền từ cả hai call site, test (b)(i) assert `đónPosition` bằng đúng
   lead đã truyền) + chạy lại LAP focused trên §5.1 — và LAP lần này phải kiểm cả "mỗi method/test
   mới có **đủ dữ liệu vào** không (mọi field/output mà luật sinh/resolve đòi hỏi đều tới được
   method/test bằng tham số hoặc field — không chỉ method có gọi được không)", không chỉ
   "test có đủ/gọi được không" (bài học lặp lại lần thứ tư: H-R1 vòng 12, I-R1 vòng 13,
   J-R1 vòng 14, K-R1 vòng 15 — LAP duyệt đúng cơ chế/test-list nhưng sót tính thực thi của test,
   nay sót cả tính đầy đủ của dữ liệu vào).
3. **Về vòng sau — nói rõ theo lệnh task:** vì design còn FAIL, **vòng 17 KHÔNG thể là
   implementation QC**. Vòng tiếp theo phải là **QC thiết kế độc lập lần 7 trên delta đã
   sửa** (design re-QC, `audit/vong-17/`). Chỉ khi design re-QC đó PASS thì mới giao
   implementer, và QC implementation dời sang **vòng 18**. Không ghi `☑ Done`, không ghi
   `green_bug_free` — vòng này ☐ Not done.

## §5. Evidence index (file đã đọc — verify trên disk)

| File | Đã dùng để kiểm |
|------|-----------------|
| `DESIGN-T4-DELTA.md` | Đối tượng QC chính, §§0–10 (873 dòng); §5.1 dòng 355-540, §5.2 dòng 541-670, §6 dòng 715-780 |
| `audit/vong-15/audit_15.md` | Q15-01, Q15-02 — kiểm từng finding + test yêu cầu kèm theo (đặc biệt Q15-01 "phương án chính" :106) |
| `audit/vong-15/fixReport_15.md` | Từng claim sửa + LAP K-R1(a)–(d) + grep §3 — kiểm lại bằng code/file thật |
| `audit/vong-14/audit_14.md` + `audit/vong-14/fixReport_14.md` | Lịch sử vòng trước, đối chiếu không phá sửa cũ |
| `audit/vong-13/audit_13.md` + `audit/vong-13/fixReport_13.md` | Lịch sử vòng trước, đối chiếu không phá sửa cũ |
| `LAP-10X-T4.md` | Đối chiếu vòng gốc |
| `DESIGN-LINE-HOLD-4231.md` | Design T1 (nguồn sự thật cho mục không đổi) |
| `MEASURE-LINE-HOLD.md` | T3 (đối chiếu nền) |
| `INSTRUCTION-CHECK-T4.md` | C15 — md5 tự tính lại khớp cả hai nguồn, ngày mirror 2026-10-16 |
| `engine/src/sim.ts` | `updateAnticipation` :862-905 (private, gán lại store/context `:904-905`, `oldPlayers` `:874`); `buildAnticipationStore` :911-924 (`.map(s => s.m)` `:923`, vứt lead); call site `:2272` trong `microDecide(tick)` (`:2195`); call site `:3833` trong `decide(tick)` (`:3635`); `scorePassTargets` :3448-3632 (`mLead` `:3543`, `scored.push({m, score})` `:3624`, chỉ giữ lead của best `:3625-3628`); `anticipation` `:1849` (`{players: SimPlayer[]; side}` — không lead); `anticipationContext` `:1854` (khớp signature từng ký tự) |
| `engine/src/line-hold.ts` | `createLinePrediction` :398 (tham số `đónPosition` bắt buộc); `resolveBallPredictionOnPossessionLoss` :447-456; `resolveRunPrediction` :471-495 |
| `engine/test/line-hold.test.ts` | `:300` `const sim: any = new Sim(...)` (precedent `any`) |
| `ab-baseline.json`, `b21-fixed-sign.json`, `t3-probe-seed8.json` | Đối chiếu nền (không đổi vòng này) |
| `measure-line-hold-ab.ts` | Đối chiếu nền (không đổi vòng này) |
| `git log/status` | Branch `feat/line-hold-4231`, HEAD `9d5e212`; delta + fixReport_15 chưa commit (đúng trạng thái vòng) |

☐ Not done
