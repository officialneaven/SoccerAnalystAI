# Audit vòng 14 — QC thiết kế độc lập, kiểm lại DESIGN-T4-DELTA.md ĐÃ SỬA sau QC vòng 13 FAIL (cycle-line-hold-2026-11-13)

## §0. Thông tin vòng

- **Cycle:** `cycles/cycle-line-hold-2026-11-13/`
- **Đối tượng QC chính:** `DESIGN-T4-DELTA.md` (delta T4 đã sửa theo fixReport_13).
- **Đối chiếu:** `audit/vong-13/audit_13.md` (Q13-01…Q13-04, verdict FAIL 0 Chặn/2 Cần sửa/2 Khuyến nghị) — kiểm từng finding;
  `audit/vong-13/fixReport_13.md` — kiểm lại từng claim bằng đọc code/file thật, không tin lời fix report;
  `audit/vong-12/audit_12.md` + `audit/vong-12/fixReport_12.md`,
  `audit/vong-11/audit_11.md` + `audit/vong-11/fixReport_11.md` (lịch sử, đối chiếu không phá sửa cũ);
  `LAP-10X-T4.md`; `DESIGN-LINE-HOLD-4231.md` (T1);
  `MEASURE-LINE-HOLD.md` (T3); `INSTRUCTION-CHECK-T4.md`;
  code chỉ đọc: `engine/src/line-hold.ts`, `engine/src/sim.ts`, `engine/src/types.ts`,
  `engine/src/offball.ts`; script `measure-line-hold-ab.ts`;
  dữ liệu `ab-baseline.json`, `b21-fixed-sign.json`, `t3-probe-seed8.json`.
- **QC vòng này:** độc lập, KHÔNG viết design, KHÔNG sửa design, KHÔNG implement, KHÔNG commit/push/deploy.
  Chỉ viết file này.
- **Ngày kiểm chứng:** 2026-11-14 (giờ +07).
- **Phương pháp:** đọc file thật + grep + tính lại bằng tay/máy, không tin số của delta, của LAP, của fix report, hay của QC vòng 13.
- **Branch/HEAD lúc kiểm:** `feat/line-hold-4231`, HEAD `9d5e212` (không commit gì trong vòng này —
  delta + fixReport_13 đều là file chưa commit, đúng trạng thái vòng).

### C15 — hai nguồn instruction (tự tính lại trên disk)

- Mirror Drive `.instruction`: `~/workspace/instruction/AGENTS.md`,
  md5 `a97ea92186d5745812e84744b34c8b77` — khớp INSTRUCTION-CHECK-T4.md (ngày mirror 2026-10-16).
- Repo `officialneaven/instructions`: `~/workspace/instructions-repo/AGENTS.md`,
  md5 `98de8ce905c281787ebf7922cecdebeb` — khớp INSTRUCTION-CHECK-T4.md.
- 13 dòng đầu của hai file khớp nhau (diff = 0); hai file khác md5 vì là hai tài liệu khác nhau
  (repo = văn bản gốc, mirror = gốc + bài học C7–C15).
  **Không mâu thuẫn** về bất cứ điểm nào liên quan tới vòng này. Không chọn một bên.

## §1. Verdict — **FAIL: 0 Chặn, 1 Cần sửa, 2 Khuyến nghị (Q14-01 … Q14-03)**

Fix round 13 sửa đúng **cơ chế của cả 4 finding QC13** — định nghĩa "mở" = `note === null`
đặt đúng chỗ và thay đúng cả 5 predicate, đủ 3 test QC13-02 yêu cầu, đúng 2 số dòng
QC13-03, đúng phạm vi store-null QC13-04, và hole I-R1-1 (kind "phase") đã được đóng
ngay trong vòng sửa. Nhưng vòng sửa để lại **1 lỗi Cần sửa**, nằm ở đúng finding
khó nhất vừa sửa:

- **Q14-01 (§5.1):** fix13 làm đủ nửa cơ chế của Q13-01 (định nghĩa predicate) nhưng
  **không thêm test bảo vệ mà QC13 yêu cầu rõ trong "Yêu cầu sửa" của Q13-01** —
  test duy nhất bắt được đúng failure mode của Q13-01 (epilogue ghi đè note "hủy:" /
  note "mất bóng" + `correct: false`). Test cuối trận đã thêm ("không còn kind
  `"ball"` nào có `note = null` sau `run()`") KHÔNG bắt được lỗi này: một epilogue
  ghi đè vẫn để lại 0 prediction có `note = null`.

Delta **KHÔNG được implement ngay**. Phải sửa rồi **QC thiết kế lại** trước khi implement.

| ID | Mức | Mục delta | Tóm tắt |
|----|-----|-----------|---------|
| Q14-01 | **Cần sửa** | §5.1 Bằng chứng verify | Test bảo vệ Q13-01 mà QC13 yêu cầu rõ vắng mặt: P-b đã hủy ("hủy:…") và P-b resolve pre-kick (note "mất bóng", `correct: false`) phải còn nguyên sau `run()` — grep "còn nguyên" = 0; test cuối trận hiện có không bắt được failure mode ghi đè |
| Q14-02 | **Khuyến nghị** | §5.1 định nghĩa "mở" | Liệt kê "no-direction ghi note" lược mất chủ thể: resolver KHÔNG ghi note cho nhánh này (`line-hold.ts:471-495`), sweep mới ghi — câu định nghĩa đọc riêng dễ hiểu lầm là resolver ghi |
| Q14-03 | **Khuyến nghị** | fixReport_13 §3 (không phải delta) | Hai claim grep/marker trong fix report sai chi tiết: `"eventTick === null"` còn lại ở 3 chỗ chứ không "chỉ trong đoạn định nghĩa" (thêm dòng 593 ở sweep); marker `"fix13 Q13"` không đủ như ghi — Q13-03 không có marker nào trong delta, Q13-01 chỉ 2/5 chỗ mang marker — nội dung sửa thì đúng, chỉ số liệu kiểm chứng trong fix report lệch |

## §2. Findings chi tiết

### Q14-01 — Cần sửa — §5.1: thiếu test bảo vệ Q13-01 (note "hủy:" / "mất bóng" còn nguyên sau `run()`)

**Mô tả:** QC13 Q13-01 yêu cầu rõ hai phần: (1) một câu định nghĩa "mở" = `note === null`,
(2) "Kèm test: trận có P-b đã hủy trước cuối trận → note 'hủy:…' còn nguyên sau `run()`;
P-b resolve pre-kick → note 'mất bóng tick N' + `correct: false` còn nguyên sau `run()`".
Fix13 làm đủ (1) nhưng không làm (2) — đây đúng mẫu lỗi của Q13-02 vòng trước
(cơ chế đúng, test yêu cầu vắng mặt), mà QC13 đã xếp Cần sửa.

**Bằng chứng (grep + đọc delta thật):**

1. **Test yêu cầu vắng mặt.** Grep toàn delta: `"còn nguyên"` = 0 kết quả;
   `"hủy:.*sau"` / `"mất bóng.*còn"` / `"correct: false.*sau"` = 0 kết quả.
   Danh sách test unit §5.1 ("Bằng chứng verify", dòng 498-505) có: receiver vào store →
   1 prediction; mất bóng trước kick → correct false; nhận bóng → leadTicks + lỗi;
   intercept → note "bị chặn"; carrier đổi → hủy cũ + sinh mới; test cuối trận P-b mở →
   note "chưa kết thúc" + không còn kind `"ball"` nào có `note = null` sau `run()`.
   Không test nào assert một prediction đã mang note TRƯỚC cuối trận còn giữ nguyên
   note đó SAU `run()`.
2. **Test cuối trận hiện có không bắt được failure mode ghi đè.** Test "sau `run()`
   không còn prediction kind `"ball"` nào có `note = null`" chỉ kiểm mọi P-b đều có note.
   Một epilogue implement sai (dùng `eventTick === null` làm predicate, đúng lỗi Q13-01)
   sẽ ghi đè note "hủy:" thành "chưa kết thúc" và note "mất bóng" thành "chưa kết thúc" —
   sau đó vẫn còn 0 prediction có `note = null` → test này PASS trong khi tỉ lệ hủy = 0
   và dấu vết `correct: false` duy nhất bị xóa. Đây là test duy nhất trong delta chạm
   tới epilogue P-b, và nó mù trước đúng lỗi nó được thêm vào để bắt.
3. **Nửa "mất bóng" của test yêu cầu cũng không có bằng chứng nào khác thay thế.**
   Test "mất bóng trước kick → correct false" (dòng 501) kiểm resolver tại thời điểm
   resolve, không kiểm note/`correct` còn sống sau epilogue cuối trận. Không có dòng nào
   trong §5.1, §5.2 hay §9 assert `correct: false` tồn tại trong trace cuối trận —
   trong khi QC13 đã cảnh báo rõ: nếu implementer đọc "correct giữ null" như "gán null"
   thì cả `correct: false` cũng bị xóa.
4. **Fix report không hề nhắc tới test này.** fixReport_13 §1 hàng Q13-01 chỉ liệt kê
   "định nghĩa + 5 chỗ thay predicate", §3 chỉ đếm marker/test của Q13-02 — test bảo vệ
   Q13-01 không xuất hiện ở bất cứ đâu trong fix report. Đây là sót, không phải cố ý
   gộp: test Q13-02 (§5.1/§5.2 cuối trận) và test Q13-01 (bảo vệ note cũ) kiểm hai tính
   chất khác nhau, không thay thế được nhau.

**Yêu cầu sửa:** Thêm đúng test QC13 đã viết vào "Bằng chứng verify" §5.1 (kèm test
tương tự cho hook hủy nếu muốn, nhưng tối thiểu phải có hai assert này sau `run()`):
trận có P-b đã hủy trước cuối trận → note "hủy:…" còn nguyên sau `run()`; P-b resolve
pre-kick → note "mất bóng tick N" + `correct: false` còn nguyên sau `run()`.

### Q14-02 — Khuyến nghị — §5.1 định nghĩa "mở": "no-direction ghi note" lược mất chủ thể

**Mô tả:** Câu định nghĩa (dòng 356-360) liệt kê các đường resolve/hủy để chứng minh
"mọi đường đều ghi note": "(flight resolve ghi note theo bảng §5.1; hủy ghi note
"hủy:..."; mất bóng pre-kick ghi note "mất bóng"; no-direction ghi note; cuối trận
ghi note)". Bốn mục đầu ghi đúng chủ thể (bảng / hủy / resolver pre-kick / epilogue);
riêng "no-direction ghi note" lược mất chủ thể — mà chủ thể thật KHÔNG phải resolver.

**Bằng chứng (đọc code thật):**

- `resolveRunPrediction` (`line-hold.ts:471-495`): nhánh `net === 0` chỉ
  `return "no-direction"` — không chạm field nào, không ghi note. Nhánh `"matched"`
  ghi `eventTick` + note; nhánh `"unfinished"` ghi note "run chưa kết thúc" — hai nhánh
  này resolver ghi thật, chỉ riêng `"no-direction"` là không.
- Người ghi note cho `"no-direction"` là **sweep** (§5.2, dòng 606-611): "sweep tự đóng
  prediction: ghi `note` = "không có hướng (net=0)", đặt `eventTick` = tick sweep" —
  và LAP I-R1(c) trong fixReport_13 đã ghi chính xác điều này ("'no-direction' không
  ghi gì — nhưng sweep ghi note theo thiết kế fix11").
- Kết luận của câu định nghĩa ("`note === null` là predicate duy nhất") vẫn đúng ở mức
  hệ thống — sau sweep, prediction no-direction có note. Chỉ cách viết trong câu
  định nghĩa là lỏng.

**Tác động:** thấp — §5.2 viết rõ sweep là người ghi, và §5.2 còn ghi "Không đổi các
nhánh `unfinished` / `no-direction` / `already-resolved`" cho resolver, nên implementer
làm theo đủ cả hai đoạn sẽ làm đúng. Rủi ro chỉ còn nếu ai đó đọc riêng câu định nghĩa
và dời việc ghi note vào trong resolver (ghi đè eventTick sai — resolver không có tick
sweep trong tay).

**Yêu cầu sửa:** Một từ trong câu định nghĩa: "no-direction ghi note" → "no-direction
(sweep ghi note)". Không đổi cơ chế, không đổi test.

### Q14-03 — Khuyến nghị — fixReport_13 §3: hai claim grep/marker sai chi tiết (delta thì đúng)

**Mô tả:** Nội dung sửa trong delta đã verify là đúng (xem §3), nhưng hai câu tổng kết
kiểm chứng trong fixReport_13 §3 ghi sai chi tiết. File vòng cũ KHÔNG sửa lại — chỉ ghi
nhận ở đây để vòng sau không trích lại số sai (đúng tiền lệ Q13-03).

**Bằng chứng:**

1. **`"eventTick === null"` còn lại.** fixReport_13 §3 ghi: "chỉ trong đoạn định nghĩa
   'mở' (câu 'KHÔNG dùng `eventTick === null`...') — không còn chỗ nào dùng nó làm
   predicate". Grep thật toàn delta cho `eventTick === null` = **3 chỗ**: dòng 361, 365
   (đoạn định nghĩa) và dòng **593 (đoạn sweep §5.2**: "không dùng `eventTick === null`
   làm predicate 'mở'"). Cả 3 đều là câu cấm, không chỗ nào dùng làm predicate — nên
   **nội dung** "không còn chỗ nào dùng nó làm predicate" là đúng, chỉ **vị trí** "chỉ
   trong đoạn định nghĩa" là sai.
2. **Marker `"fix13 Q13"`.** fixReport_13 §3 ghi marker "đủ cho Q13-01 (định nghĩa +
   5 chỗ thay predicate), Q13-02 (3 test), Q13-03 (số dòng), Q13-04 (phạm vi store-null)".
   Grep thật `fix13` trong delta = 7 dòng: 356 (Q13-01 định nghĩa), 367 (I-R1-1),
   398 (Q13-04), 505 + 648 + 752 (Q13-02, 3 test), 592 (Q13-01 sweep). **Không có dòng
   nào mang marker Q13-03** (grep `Q13-03` trong delta = 0) — số dòng guard §6 (dòng
   724-725) đã sửa đúng nhưng không gắn marker. Và trong 5 chỗ thay predicate Q13-01,
   chỉ **2 chỗ** mang marker (356, 592); 3 chỗ còn lại (hook ctx-change dòng 386, bảng
   resolution dòng 449, hook `:3294` dòng 472, epilogue dòng 613 — 4 vị trí, kể cả
   định nghĩa thì 5 chỗ đổi) chỉ mang `(note === null)` nội tuyến, không mang marker.
   Nội dung sửa thì đủ cả 5 chỗ (đã verify từng chỗ ở §3), chỉ bảng marker trong fix
   report là overstated.

**Yêu cầu sửa:** Không sửa file vòng cũ. Vòng sau verify marker bằng grep lại thay vì
tin claim trong fix report; fixer vòng này khi sửa Q14-01 thì gắn marker `fix14 Q14-01`
đúng chỗ test mới thêm.

## §3. Những gì fix round 13 đã sửa ĐÚNG (kiểm lại trên disk — ghi lại để vòng sửa sau không phá)

### Q13-01 (Cần sửa) — SỬA ĐÚNG về cơ chế (định nghĩa + 5 predicate), trừ Q14-01 (test bảo vệ)

- **Định nghĩa đặt đúng chỗ, đúng nội dung.** §5.1 dòng 356-366: "một prediction là
  'mở' khi và chỉ khi `note === null`"; liệt kê mọi đường resolve/hủy đều ghi note;
  cấm `eventTick === null` làm predicate với đúng lý do (P-b hủy + mất bóng pre-kick
  đều giữ `eventTick = null` mà đã đóng; dùng sai sẽ ghi đè note "hủy:" và xóa dấu vết
  `correct: false` duy nhất được phép).
- **Đủ 5 chỗ thay predicate, mỗi chỗ mang `(note === null)` nội tuyến:**
  (1) hook hủy ctx-change, dòng 386; (2) bảng resolution, dòng 449 ("đang mở của
  TARGET"); (3) hook `:3294`, dòng 472; (4) sweep §5.2, dòng 592; (5) epilogue,
  dòng 613. Grep `note === null` toàn delta = 7 dòng: 5 chỗ trên + dòng 357 (định
  nghĩa) + dòng 370 (loại kind "phase").
- **Không còn chỗ nào dùng `eventTick === null` làm predicate.** Grep toàn delta =
  3 chỗ (361, 365, 593), cả 3 đều là câu cấm ("KHÔNG dùng…"), không phải predicate.
- **Resolver pre-kick đúng như QC13 mô tả.** `resolveBallPredictionOnPossessionLoss`
  (`line-hold.ts:447-456`): `correct = false`, `eventTick = null`,
  `leadTicks = null`, `note = "mất bóng tick N"` — đúng là đã đóng mà
  `eventTick = null`, đúng là nơi duy nhất `correct: false` được phép.
- **Chưa đủ:** test bảo vệ QC13 yêu cầu vắng mặt (Q14-01).

### Q13-02 (Cần sửa) — SỬA ĐÚNG, đủ 3 test

- **§6 test phaseSwitches** (dòng 750-752): "`phaseSwitches[0].tick > 6` (không có
  switch giả ở lần gán phase đầu tiên) + không entry nào có `from = null`".
  Tính đúng của test đã verify bằng code: `run()` lặp `for (let tick = 1; …)`
  (`sim.ts:5524`), `lineHoldTick` chỉ chạy khi `tick % 6 === 0` (`sim.ts:2534`)
  → chu kỳ đầu tiên là tick 6 (gán phase đầu, không append), lần append sớm nhất
  là tick 12 > 6. (Câu "Called from step() every tick and once from run()" ở
  `sim.ts:5500` là của `refreshTeamRoles`, không liên quan `lineHoldTick`.)
- **§5.1 test P-b cuối trận** (dòng 504-505): "P-b mở cuối trận → note 'chưa kết thúc';
  sau `run()` không còn prediction kind `"ball"` nào có `note = null`".
- **§5.2 test P-c cuối trận** (dòng 646-648): "P-c mở cuối trận → note 'run chưa kết
  thúc'; sau `run()` không còn prediction kind `"run"` nào có `note = null`".
- Cả 3 test đều nằm đúng mục "Bằng chứng verify" của section mình kiểm.

### Q13-03 (Khuyến nghị) — SỬA ĐÚNG, số dòng khớp code thật

- **§6 nay ghi guard `line-hold.ts:684-694`, ghi đè `:695`.** Đọc `noteCycle`
  (`line-hold.ts:670-699`) thật: guard ngoài `:683`
  (`if (this.lastPhase[c.team] !== c.phase)`); guard trong `:684`
  (`if (this.lastPhase[c.team] !== null)`); hai vòng `for` ring-flush `:685-693`;
  đóng guard trong `:694`; ghi đè `lastPhase` tại `:695`, `lastSwitchTick` tại
  `:696` — cả hai đều NGOÀI guard trong. Câu "`:696` nằm ngoài guard nên không phải
  chỗ append" (dòng 728-729) đúng với guard trong đang bàn.
- Grep "686-693" / ":694 ghi đè" toàn delta = 0 — không còn số cũ.

### Q13-04 (Khuyến nghị) — SỬA ĐÚNG, cơ chế tới được đã verify bằng code

- **Phạm vi store-null** (§5.1 dòng 398-404): "quy tắc store-null áp dụng DÙ context
  có đổi hay không — store null tới được cả khi context KHÔNG đổi
  (`buildAnticipationStore` trả null khi `!target` trong khi carrier/possession giữ
  nguyên): khi đó mọi prediction P-b đang mở vẫn hủy với note 'hủy: store rỗng tick N',
  không phải 'hủy: ra store'. 'Hủy: ra store' chỉ dùng khi store mới non-null và member
  đã ra khỏi nó."
- **Cơ chế tới được verify:** `buildAnticipationStore` trả null khi `!target`
  (`sim.ts:911-923`); `ctxChanged` chỉ xét possession/carrier (`sim.ts:870-872`);
  cả hai call site đều truyền thẳng kết quả đó vào `updateAnticipation` — `:2272`
  (micro-tick) và `:3833` (decide()); comment tại decide() ghi rõ "a null target clears
  the store (no valid receivers this cycle)". `updateAnticipation` nhận `newStore`
  null bất kể `ctxChanged` (`sim.ts:862-900`, `oldPlayers = []` khi đổi context
  `:875-876`, `this.anticipation = newStore` cuối hàm).

### LAP focused I-R1 trong fixReport_13 §2 — kiểm lại từng claim

- **(a) Flight resolve — đúng ở mức chỉ thị thiết kế.** Bảng §5.1 ghi mọi nhánh ghi
  `eventTick` + `leadTicks` + `note`. Đây là chỉ thị cho implementer (chưa có code —
  delta tự ghi resolver "không có caller nào trong `sim.ts`"), không phải claim về
  code hiện có; không kiểm được bằng code, nhưng bảng đủ 6 đường ra + nhánh ra ngoài,
  không thiếu nhánh nào trong `resolvePassFlight` đã biết.
- **(b) Mất bóng pre-kick — đúng.** `line-hold.ts:447-456` như trên.
- **(c) P-c resolver — đúng.** `line-hold.ts:471-495`: "matched" ghi `eventTick` +
  note; "unfinished" ghi note "run chưa kết thúc"; "no-direction" không ghi gì
  (sweep ghi note theo §5.2, dòng 606-611); "already-resolved" không ghi (prediction
  đã có note từ lần resolve đầu — mọi nhánh resolve đều ghi note, trừ no-direction
  qua sweep cũng ghi — nên không có trạng thái eventTick ≠ null mà note null).
- **(d) Mọi đường hủy ghi note — đúng** theo văn bản §5.1 (3 template hủy + store rỗng,
  đều ghi note, giữ `eventTick`/`leadTicks` null).
- **(e) Epilogue ghi note cho cả P-b và P-c — đúng** theo văn bản §5.2 (dòng 613-620).
- **Hole I-R1-1 (kind "phase") — đã sửa ĐÚNG, verify đủ 3 điểm:**
  1. `resolvePhasePrediction` (`line-hold.ts:430-442`) đặt `eventTick` + `leadTicks`,
     `correct` giữ null, và **không ghi note** (grep `pred.note` trong hàm = 0) —
     đúng "theo thiết kế T1".
  2. Vòng phase-resolution là `sim.ts:2486-2491` thật: lặp predictions, bỏ qua
     prediction đã có `correct`/`eventTick`, chỉ resolve kind `"phase"` qua
     `resolvePhasePrediction(pred, tick, this.phaseAt(tick, pred.playerSide))` —
     đúng dòng, đúng nội dung, và delta §5.2 dòng 587-588 trích đúng site này.
  3. Định nghĩa "mở" loại kind "phase" rõ ràng (dòng 367-371) và epilogue ghi rõ
     "chỉ kind 'run' và kind 'ball' (không chạm kind 'phase')" (dòng 613-615);
     sweep §5.2 chỉ quét kind `"run"`. Grep toàn delta: không chỗ nào áp định nghĩa
     "mở" cho kind `"phase"` ngoài hai câu loại trừ này.
- **Kết quả: 0 hole mới từ LAP I-R1 — đồng ý "1 hole mới, đã sửa", trừ Q14-01/Q14-02
  (hai gap nằm trong chính phần sửa mà LAP focused đã duyệt qua: LAP kiểm "mọi đường
  đóng có ghi note không" nhưng không kiểm "test bảo vệ cho predicate mới có đủ không",
  và không bắt lỗi lược chủ thể ở câu liệt kê).**

### Hồi quy — spot-check fix11/fix12 không bị phá (kiểm nhanh bằng grep + đọc code)

- Khóa diff context §5.1 (`name|side|carrier|possession`, dòng 380-381) còn nguyên;
  `updateAnticipation` `sim.ts:862-900` đúng như QC11 mô tả.
- `phaseSwitches` append trong guard trong + export (§6, dòng 721-731) còn nguyên;
  epilogue P-b (§5.2, dòng 613-620) còn nguyên; thứ tự ưu tiên note hủy 3 mức
  (dòng 389-395) còn nguyên.
- SD quần thể + pooled mean-of-rows + D9(b) `d9.pctIncreased` (§1, dòng 76, 89-90, 96)
  còn nguyên; `N = ceil(phân vị_tick / 6)` + dwell theo LINE (§2, dòng 162, 168)
  còn nguyên; B-17 = 0,0 m² (§8, dòng 775) còn nguyên; §3 grep "suy ra từ" toàn delta
  chỉ còn đúng 1 chỗ (dòng 245, hệ quả số học, QC11 đã chấp nhận giữ); §4 tính đơn
  điệu "chỉ có thể BỚT NGẮT-đứt" (dòng 320) còn nguyên; 7 counter §5.4
  (`pbMemberEntries`, `pbGenerated`, `pcMissingTarget`, `pcMissingEntry`,
  `pcNoDirection`, `pcLateResolve`, `pcSlotNull`) còn đủ trong §5.1/§5.2/§5.4.
- `Sim.run()` tại `sim.ts:5518`, ráp `MatchResult` với `lineHold` tại `:5599-5601`
  (`predictions: this.lineHold.predictions` tại `:5601`) — đúng như QC13 đã verify.
- **Không phát hiện hồi quy nào từ fix13.** Lỗi Cần sửa vòng này là thiếu test cho
  chính phần fix13 thêm vào (định nghĩa predicate), không phải phá sửa cũ.

## §4. Kết luận — delta PHẢI SỬA RỒI QC THIẾT KẾ LẠI, không implement ngay

1. **0 Chặn, 1 Cần sửa (Q14-01), 2 Khuyến nghị (Q14-02, Q14-03).** Fix round 13 đã
   đóng đúng cơ chế cả 4 finding QC13 — kể cả hole I-R1-1 (kind "phase") bắt được
   trong chính vòng sửa. Nhưng test bảo vệ cho predicate mới — test duy nhất bắt
   được failure mode ghi đè mà Q13-01 tồn tại để ngăn — vẫn chưa được thêm, dù QC13
   đã viết rõ nó trong "Yêu cầu sửa". Cơ chế không có test bảo vệ thì implementer
   làm sai vẫn pass hết test hiện có.
2. **Thứ tự sửa khuyến nghị:** Q14-01 trước (§5.1 — thêm test bảo vệ đúng như QC13
   đã viết: note "hủy:…" và note "mất bóng" + `correct: false` còn nguyên sau `run()`,
   gắn marker `fix14 Q14-01`) + Q14-02 (§5.1 — một từ: "no-direction (sweep ghi
   note)") + Q14-03 (không sửa file vòng cũ — chỉ ghi nhận). Sửa xong chạy lại LAP
   focused trên §5.1/§5.2/§6 — và LAP lần này phải kiểm cả "test bảo vệ cho mỗi
   predicate/luật mới có đủ không", không chỉ "mọi đường đóng có ghi note không"
   (bài học lặp lại từ H-R1 vòng 12 và I-R1 vòng 13: LAP duyệt đúng cơ chế nhưng
   sót test).
3. **Về vòng sau — nói rõ theo lệnh task:** vì design còn FAIL, **vòng 15 KHÔNG thể là
   implementation QC**. Vòng tiếp theo phải là **QC thiết kế độc lập lần 5 trên delta đã
   sửa** (design re-QC, `audit/vong-15/`). Chỉ khi design re-QC đó PASS thì mới giao
   implementer, và QC implementation dời sang **vòng 16**. Không ghi `☑ Done`, không ghi
   `green_bug_free` — vòng này ☐ Not done.

## §5. Evidence index (file đã đọc — verify trên disk)

| File | Đã dùng để kiểm |
|------|-----------------|
| `DESIGN-T4-DELTA.md` | Đối tượng QC chính, §§0–10 (đọc toàn bộ, 846 dòng); §5.1 dòng 356-410/449-505, §5.2 dòng 585-655, §6 dòng 715-755 |
| `audit/vong-13/audit_13.md` | Q13-01…Q13-04 — kiểm từng finding + test yêu cầu kèm theo (đặc biệt Q13-01 "Kèm test") |
| `audit/vong-13/fixReport_13.md` | Từng claim sửa + LAP I-R1(a)–(e) + hole I-R1-1 + grep §3 — kiểm lại bằng code/file thật |
| `audit/vong-12/audit_12.md` + `audit/vong-12/fixReport_12.md` | Lịch sử vòng trước, đối chiếu không phá sửa cũ |
| `audit/vong-11/audit_11.md` + `audit/vong-11/fixReport_11.md` | Lịch sử vòng trước, đối chiếu không phá sửa cũ |
| `LAP-10X-T4.md` | Đối chiếu vòng gốc (R1/R3/R5/R7/R9/R10) |
| `DESIGN-LINE-HOLD-4231.md` | Design T1 (nguồn sự thật cho mục không đổi) |
| `MEASURE-LINE-HOLD.md` | T3 (đối chiếu nền) |
| `INSTRUCTION-CHECK-T4.md` | C15 — md5 tự tính lại khớp cả hai nguồn, ngày mirror 2026-10-16 |
| `engine/src/line-hold.ts` | `resolvePhasePrediction` :430-442 (đặt eventTick, không ghi note); `resolveBallPredictionOnPossessionLoss` :447-456 (`correct: false`, `eventTick = null`, note "mất bóng"); `resolveRunPrediction` :471-495 (matched/unfinished ghi note, no-direction không ghi); `noteCycle` :670-699 (guard ngoài `:683`, guard trong `:684-694`, ghi đè `:695`, `lastSwitchTick` `:696`); `lastPhase` khởi tạo null `:638` |
| `engine/src/sim.ts` | `updateAnticipation` :862-900 (`ctxChanged` :870-872, `oldPlayers` :875-876), call site :2272/:3833 (truyền `buildAnticipationStore(...)`); `buildAnticipationStore` :911-923 (null khi `!target`); vòng phase-resolution :2486-2491 (chỉ kind phase); `tick % 6 === 0` :2534; `run()` :5518 (vòng tick từ 1, :5524), export `lineHold` :5599-5601; `refreshTeamRoles` :5500-5516 (không liên quan lineHoldTick) |
| `engine/src/types.ts` | shape `lineHold` :317, predictions :324 (đối chiếu nền, không đổi vòng này) |
| `engine/src/offball.ts` | `M2_TOP_K = 3` :23 (đối chiếu nền) |
| `measure-line-hold-ab.ts` | Đối chiếu nền (không đổi vòng này) |
| `git log/status` | Branch `feat/line-hold-4231`, HEAD `9d5e212`; delta + fixReport_13 chưa commit (đúng trạng thái vòng) |

☐ Not done
