# Audit vòng 15 — QC thiết kế độc lập, kiểm lại DESIGN-T4-DELTA.md ĐÃ SỬA sau QC vòng 14 FAIL (cycle-line-hold-2026-11-13)

## §0. Thông tin vòng

- **Cycle:** `cycles/cycle-line-hold-2026-11-13/`
- **Đối tượng QC chính:** `DESIGN-T4-DELTA.md` (delta T4 đã sửa theo fixReport_14).
- **Đối chiếu:** `audit/vong-14/audit_14.md` (Q14-01…Q14-03, verdict FAIL 0 Chặn/1 Cần sửa/2 Khuyến nghị) — kiểm từng finding;
  `audit/vong-14/fixReport_14.md` — kiểm lại từng claim bằng đọc code/file thật, không tin lời fix report;
  `audit/vong-13/audit_13.md` + `audit/vong-13/fixReport_13.md`,
  `audit/vong-12/audit_12.md` + `audit/vong-12/fixReport_12.md`,
  `audit/vong-11/audit_11.md` + `audit/vong-11/fixReport_11.md` (lịch sử, để đối chiếu không phá sửa cũ);
  `LAP-10X-T4.md`; `DESIGN-LINE-HOLD-4231.md` (T1);
  `MEASURE-LINE-HOLD.md` (T3); `INSTRUCTION-CHECK-T4.md`;
  code chỉ đọc: `engine/src/line-hold.ts`, `engine/src/sim.ts`, `engine/src/types.ts`,
  `engine/src/offball.ts`, `engine/test/line-hold.test.ts`; script `measure-line-hold-ab.ts`;
  dữ liệu `ab-baseline.json`, `b21-fixed-sign.json`, `t3-probe-seed8.json`.
- **QC vòng này:** độc lập, KHÔNG viết design, KHÔNG sửa design, KHÔNG implement, KHÔNG commit/push/deploy.
  Chỉ viết file này.
- **Ngày kiểm chứng:** 2026-11-14 (giờ +07).
- **Phương pháp:** đọc file thật + grep + tính lại bằng tay/máy + chạy thử Sim thật (đếm tackle theo seed),
  không tin số của delta, của LAP, của fix report, hay của QC vòng 14.
- **Branch/HEAD lúc kiểm:** `feat/line-hold-4231`, HEAD `9d5e212` (không commit gì trong vòng này —
  delta + fixReport_14 đều là file chưa commit, đúng trạng thái vòng).

### C15 — hai nguồn instruction (tự tính lại trên disk)

- Mirror Drive `.instruction`: `~/workspace/instruction/AGENTS.md`,
  md5 `a97ea92186d5745812e84744b34c8b77` — khớp INSTRUCTION-CHECK-T4.md (ngày mirror 2026-10-16).
- Repo `officialneaven/instructions`: `~/workspace/instructions-repo/AGENTS.md`,
  md5 `98de8ce905c281787ebf7922cecdebeb` — khớp INSTRUCTION-CHECK-T4.md.
- 13 dòng đầu của hai file khớp nhau; hai file khác md5 vì là hai tài liệu khác nhau
  (repo = văn bản gốc, mirror = gốc + bài học C7–C15).
  **Không mâu thuẫn** về bất cứ điểm nào liên quan tới vòng này. Không chọn một bên.

## §1. Verdict — **FAIL: 0 Chặn, 1 Cần sửa, 1 Khuyến nghị (Q15-01 … Q15-02)**

Fix round 14 sửa đúng **cả 3 finding QC14 ở mức nội dung ghi trong delta** — test bảo vệ
predicate "mở" đã có mặt ở §5.1 (cả (a) trace cuối trận lẫn (b) unit test), câu định nghĩa
"mở" đã nêu đúng chủ thể sweep, đủ 6 marker `fix13 Q13-01` + 1 marker `fix13 Q13-03`.
Nhưng test (b) — một nửa của cổng fail Q14-01 — **không gọi được như đặc tả**:

- **Q15-01 (§5.1):** test (b) viết "gọi trực tiếp hook hai lần trên cùng Sim", nhưng hook
  P-b trong delta **không phải một hàm** — nó là code nội tuyến tại hai call site của
  `updateAnticipation` (`sim.ts:2272` + `:3833`), delta nói rõ "không phải sửa trong
  `updateAnticipation`". Không có tên hàm, không có signature, không có yêu cầu tách hook
  thành method riêng — nên không có gì để test "gọi trực tiếp". Lý do fixReport_14 §2(b)
  viện ra (precedent `any` ở `line-hold.test.ts:300`) chứng minh được việc gọi
  `updateAnticipation` trực tiếp, nhưng gọi `updateAnticipation` thì **bỏ qua hook hoàn
  toàn**, nên không làm được test (b).

Delta **KHÔNG được implement ngay**. Phải sửa rồi **QC thiết kế lại** trước khi implement.

| ID | Mức | Mục delta | Tóm tắt |
|----|-----|-----------|---------|
| Q15-01 | **Cần sửa** | §5.1 Bằng chứng verify, test (b) | Test (b) "gọi trực tiếp hook hai lần" không thực thi được như viết: hook P-b không có identity callable (code nội tuyến tại 2 call site, không phải method); precedent `any` chỉ gọi được `updateAnticipation`, mà gọi nó thì bỏ qua hook |
| Q15-02 | **Khuyến nghị** | fixReport_14 §2(a) (không phải delta) | Claim LAP "hủy xảy ra ở mọi lần đổi context" nói quá ở mức phổ quát — hủy chỉ xảy ra khi có P-b đang mở; kết luận tồn tại (≥1 note "hủy:" trong trận đầy đủ) thì đúng, và delta đã hedge đúng bằng "chọn seed sau khi chạy thử" — chỉ ghi nhận, không sửa file vòng cũ |

## §2. Findings chi tiết

### Q15-01 — Cần sửa — §5.1 test (b): "gọi trực tiếp hook" — hook không có gì để gọi

**Mô tả:** Test bảo vệ predicate "mở" thêm ở fix14 có hai nửa, cả hai là cổng fail.
Nửa (a) đứng được (xem §3). Nửa (b) viết (delta dòng 512-515): "unit test gọi trực
tiếp hook hai lần trên cùng Sim: hủy một P-b (note "hủy: ra store tick N") rồi đổi
context — assert note vẫn giữ NGUYÊN (không bị ghi đè thành "hủy: đổi carrier")".
"Hook" ở đây không trỏ tới một thực thể gọi được nào trong thiết kế.

**Bằng chứng (đọc code + delta thật):**

1. **Hook không phải một hàm.** Delta §5.1 dòng 377-408: hook "sinh tại HAI call site
   của `updateAnticipation` (`sim.ts:2272` carrier micro-tick + `:3833` decide())",
   "Hook xử lý CẢ HAI CHIỀU của diff tại cùng site", "đây là hook tại call site, cùng
   loại với hook §6.2, không phải sửa trong `updateAnticipation`". Grep toàn delta cho
   tên hàm/signature của hook P-b = 0 — không có tên, không có tham số, không có câu
   nào yêu cầu tách hook thành method riêng trên Sim. Một implementer làm đúng chữ
   delta sẽ viết hook nội tuyến ở cả hai site (hai bản copy) — khi đó không tồn tại
   một "hook" duy nhất để test gọi hai lần.
2. **Precedent `any` không cứu được test (b).** fixReport_14 §2(b) viết: "test suite
   đã có precedent truy cập private Sim qua `any` (`engine/test/line-hold.test.ts:300`:
   `const sim: any = new Sim(...)`) — gọi trực tiếp hook / `updateAnticipation` trong
   test là làm được theo pattern có sẵn". Precedent là thật — `line-hold.test.ts:300`
   đúng là `const sim: any = new Sim(...)`, và `engine/test/p1-rec.test.ts:33-35,71`
   còn gọi thẳng `sim.updateAnticipation({ side: "home", players: [p] }, 0)` qua
   `newSim(): any`. Nhưng `updateAnticipation` là `private` method (`sim.ts:862`)
   chứa **logic store, không chứa hook** — gọi nó trực tiếp thì hook ở call site
   không chạy, không một P-b nào được sinh hay hủy. Precedent chứng minh gọi được
   private method **có sẵn**; hook P-b không phải method có sẵn. Hai việc khác nhau,
   fix report đã đồng nhất chúng.
3. **Hai đường duy nhất chạm hook đều không phải "gọi trực tiếp hook".**
   `microDecide` (`sim.ts:2195`, private) chứa site `:2272` và `decide` (`sim.ts:3635`,
   private) chứa site `:3833` — cả hai đều làm nhiều việc khác ngoài hook
   (microDecide: vòng intent toàn đội + refresh store cho carrier; decide(): shot
   rolls, kick, offside check). Lái một trong hai hai lần với state dàn xếp để cho
   ra đúng chuỗi "hủy: ra store" → "đổi context" đòi hỏi dàn xếp membership của store
   (do `scorePassTargets` quyết, phụ thuộc vị trí/perception/RNG) — delta không đặc
   tả setup, thứ tự gọi, hay cách dàn xếp nào. Đó không phải "gọi trực tiếp hook",
   và viết test đó từ đặc tả hiện tại là đoán, không phải implement.
4. **Hệ quả đúng mẫu lỗi Q14-01.** Test (b) là cổng fail duy nhất bắt failure mode
   ghi đè **ở tầng hook** (test (a) chỉ bắt ghi đè ở tầng epilogue cuối trận — xem
   §3). Nếu test (b) không viết được như đặc tả, implementer hoặc bỏ nó, hoặc tự bịa
   dạng hook để test gọi được — và một hook bịa dạng khác có thể pass test mà không
   bắt đúng failure mode. Cổng fail không thực thi được thì cổng đó không tồn tại.

**Yêu cầu sửa (phương án chính):** Delta phải cho hook một identity callable — yêu cầu
hook là **một method private có tên trên Sim** (tên do fixer chọn, ghi rõ trong §5.1,
vd `syncBallPredictions`), nhận đủ đầu vào để xử lý diff (context cũ/mới, membership
cũ/mới, tick), được **cả hai call site gọi**, và test (b) gọi trực tiếp method đó hai
lần qua `any` (precedent đã có — lúc đó precedent mới áp dụng được đúng chỗ).
Phương án thay thế (chỉ chấp nhận nếu fixer ghi rõ lý do không tách method): viết lại
test (b) thành test trace-level — sau `run()`, tồn tại note "hủy: ra store" (hook ghi
đè sai sẽ đổi nó thành "hủy: đổi carrier" ở lần đổi context sau đó; chọn seed sau khi
chạy thử như test (a)) — nhưng phải kèm lập luận đếm: chỉ assert tồn tại 1 note thì
yếu (lần hủy ra-store cuối trận có thể không còn đổi context nào sau nó để ghi đè),
nên phương án này cần ngưỡng đếm, không phải assert tồn tại trần.

### Q15-02 — Khuyến nghị — fixReport_14 §2(a): "hủy xảy ra ở mọi lần đổi context" nói quá

**Mô tả:** LAP focused J-R1(a) viết: "hủy xảy ra ở mọi lần đổi context (mỗi đường
chuyền) nên note "hủy:" tồn tại trong bất cứ trận đầy đủ nào". Nửa đầu nói quá ở mức
phổ quát; nửa sau (kết luận tồn tại) thì đúng và delta đã hedge đúng — nên đây chỉ là
ghi nhận, không phải lỗi của delta.

**Bằng chứng:**

- Hủy chỉ xảy ra khi **có P-b đang mở** tại lúc đổi context (hook chỉ hủy prediction
  có `note === null`). Một lần đổi context trước lần vào store đầu tiên (store chỉ
  được xây từ chu kỳ decide đầu tiên) thì không hủy gì cả. "Mọi lần" là sai.
- Kết luận tồn tại thì đúng: store refresh ở mỗi chu kỳ decide (90 tick) + micro-tick
  của carrier sinh P-b liên tục, còn đổi context xảy ra hàng trăm lần/trận (seed 42:
  634 passes ở `ab-baseline.json`; mỗi đường chuyền qua flight đều đổi carrier) — nên
  sau lần vào store đầu tiên, lần đổi context kế tiếp hủy P-b đang mở của các member
  không phải target. ≥1 note "hủy:" trong trận đầy đủ là chắc chắn về cơ chế.
- Delta không lặp lại câu phổ quát này — delta viết đúng mức tồn tại có điều kiện:
  "(seed có hủy + mất bóng — implementer chọn seed sau khi chạy thử, vd 42)"
  (dòng 507-510). Không có gì trong delta cần sửa theo finding này.

**Yêu cầu sửa:** Không sửa file vòng cũ. Vòng sau không trích lại câu "mọi lần đổi
context" làm tiền đề; chỉ dùng dạng tồn tại đã verify ở §3.

## §3. Những gì fix round 14 đã sửa ĐÚNG (kiểm lại trên disk — ghi lại để vòng sửa sau không phá)

### Q14-01 (Cần sửa) — SỬA ĐÚNG một nửa (test (a)), nửa còn lại là Q15-01

- **Test (a) có mặt, đúng chỗ, đủ sức phân biệt.** §5.1 dòng 507-515: "(a) trace cuối
  trận (seed có hủy + mất bóng — implementer chọn seed sau khi chạy thử, vd 42): tồn
  tại prediction note bắt đầu "hủy:" (epilogue ghi đè sẽ cho 0) VÀ tồn tại prediction
  note "mất bóng tick N" với `correct: false` (ghi đè sẽ xóa)". Kiểm sức phân biệt:
  epilogue ghi đè (dùng `eventTick === null` làm predicate, đúng lỗi Q13-01) sẽ chạm
  tới P-b đã hủy (note "hủy:…", `eventTick = null`) và P-b mất bóng pre-kick (note
  "mất bóng", `correct: false`, `eventTick = null`) và ghi đè note thành "chưa kết
  thúc" (theo đúng đặc tả epilogue §5.2 dòng 630-632) → 0 note "hủy:" và 0 note
  "mất bóng tick N". Cả hai assert của (a) đều fail dưới failure mode ghi đè — dù
  "correct giữ null" ở epilogue được đọc là giữ nguyên hay gán null (trường hợp
  giữ nguyên: `correct: false` còn sống nhưng note đã bị đổi nên assert về note
  vẫn fail). Test (a) bắt được đúng lỗi mà test cuối trận cũ mù trước nó.
- **Seed "vd 42" đã xác minh bằng chạy thật, không phải ví dụ suông.** Chạy `Sim`
  full trận 5400 s trên code hiện tại (`/tmp/qc15-tackle-check.mjs`, đếm event
  `type === "tackle"`): seed 42 = **91 tackle-won**, tackle đầu tiên tick 4500,
  tỉ số 1-0 (khớp `ab-baseline.json` seed 42: 1-0); seed 1 = **105 tackle-won**,
  tick 3600, tỉ số 0-2 (khớp baseline 0-2). Mất bóng pre-kick qua tackle tồn tại
  dày đặc trên seed ví dụ, không cần tìm seed khác. (Job đếm các seed còn lại đã
  dừng sau 2 seed — đủ cho kết luận này; test (a) chỉ cần một seed.)
- **Site mất bóng pre-kick đúng là pre-kick.** `sim.ts:3293-3294`: emit "tackle" +
  `changePossession(tick, "tackle won", ...)` trong khối guard `this.carrier &&`
  (`tick % 900 === 0`, defender < 2,5 m, `pWin` 0,02–0,18); khi flight bắt đầu
  `this.carrier = null` (`sim.ts:4164`) nên khối tackle không thể chạy giữa flight.
  `:3294` là site mất bóng pre-kick duy nhất đã biết — khớp delta dòng 469-472.
- **Hedge seed đúng chỗ.** Delta không fix cứng seed 42 — "implementer chọn seed sau
  khi chạy thử, vd 42" — nên dù một seed nào đó thiếu mất bóng thì test vẫn làm
  được bằng seed khác. Đúng yêu cầu QC14 ("nếu chưa chắc thì ghi rõ seed phải chọn
  sau khi chạy thử, không fix cứng").
- **Chưa đủ:** test (b) không gọi được như viết (Q15-01).

### Q14-02 (Khuyến nghị) — SỬA ĐÚNG, khớp code thật

- **Câu định nghĩa đã sửa đúng một từ như yêu cầu.** §5.1 dòng 359-360 nay viết:
  "no-direction ghi note (sweep ghi — resolver trả `"no-direction"` mà không chạm
  field nào)". Grep `"no-direction ghi note (sweep ghi"` = 1, đúng chỗ định nghĩa.
- **Code khớp từng chữ.** `resolveRunPrediction` (`line-hold.ts:471-495`): nhánh
  `net === 0` chỉ `return "no-direction"` (dòng 490) — không chạm field nào; nhánh
  `"matched"` ghi `eventTick` + note, nhánh `"unfinished"` ghi note "run chưa kết
  thúc". Người ghi note cho no-direction là sweep (§5.2 dòng 619-621: ghi note
  "không có hướng (net=0)", đặt `eventTick` = tick sweep, đếm `pcNoDirection`).
- **Resolver pre-kick vẫn đúng như QC13/QC14 mô tả.**
  `resolveBallPredictionOnPossessionLoss` (`line-hold.ts:447-456`): `correct = false`,
  `eventTick = null`, `leadTicks = null`, `note = "mất bóng tick N"`.

### Q14-03 (Khuyến nghị) — SỬA ĐÚNG, đủ marker, đúng vị trí ngữ nghĩa

- **Marker `fix13 Q13-01`: đủ 6 chỗ.** Grep = 6 dòng: 356 (định nghĩa), 387 (hook
  đổi context), 450 (bảng resolution), 473 (hook `:3294`), 603 (sweep §5.2), 624
  (epilogue) — đúng 1 định nghĩa + 5 chỗ thay predicate như fixReport_14 §3 ghi.
  (Số dòng trong fixReport_14 §0 — :386/:449/:472/:613 — là số dòng trước fix14;
  sau khi chèn test (a)/(b) các dòng dịch xuống, marker vẫn nằm đúng chỗ ngữ nghĩa.)
- **Marker `fix13 Q13-03`: đủ 1 chỗ.** Grep = 1 dòng: 735 — "(SỬA fix13 Q13-03:
  số dòng guard/ghi đè)", đúng §6. Số dòng guard `line-hold.ts:684-694`, ghi đè
  `:695`, `:696` ngoài guard — đã verify ở QC13/QC14, còn nguyên.
- **Claim sai trong fixReport_13 §3 KHÔNG sửa lại** — file vòng cũ, đúng luật không
  ghi đè vòng cũ; chỉ ghi nhận ở đây (đúng tiền lệ Q14-03).
- **Grep kiểm chứng của fixReport_14 §3 khớp disk:** `"giữ NGUYÊN"` = 1 (dòng 514,
  test (b)); `"fix13 Q13-01"` = 6; `"fix13 Q13-03"` = 1; `"no-direction ghi note
  (sweep ghi"` = 1 — cả bốn số đều khớp khi QC15 grep lại.

### LAP focused J-R1 trong fixReport_14 §2 — kiểm lại từng claim

- **(a) Trace cuối trận — đúng ở mức tồn tại, sai ở mức phổ quát (xem Q15-02).**
  Mất bóng pre-kick qua tackle `sim.ts:3294` (`tick % 900 === 0`): đúng — đã
  verify cả guard `this.carrier` (pre-kick) lẫn chạy thật (91 tackle seed 42,
  105 tackle seed 1). Hedge "chọn seed sau khi chạy thử, vd 42": đúng và đã có
  trong delta.
- **(b) Unit test hai lần gọi hook — SAI ở phần suy luận (xem Q15-01).** Precedent
  `any` ở `line-hold.test.ts:300` (`const sim: any = new Sim(...)`) là thật, và
  `p1-rec.test.ts:33-35,71` còn có precedent mạnh hơn (`newSim(): any` +
  `sim.updateAnticipation(...)` trực tiếp). Nhưng precedent chỉ chứng minh gọi được
  private method **có sẵn** — `updateAnticipation` không chứa hook, gọi nó thì bỏ
  qua hook. LAP đã duyệt test (b) mà không kiểm "hook có phải một thực thể gọi
  được không" — đúng mẫu sót của LAP vòng 13 (I-R1 duyệt đúng cơ chế nhưng sót
  test) mà QC14 §4 đã cảnh báo: LAP lần này phải kiểm cả "test bảo vệ cho mỗi
  predicate/luật mới có đủ không" — LAP J-R1 kiểm test có đủ không nhưng không
  kiểm test có **gọi được** không.
- **Kết quả: 1 hole mới từ LAP J-R1 — Q15-01.** Không hole nào khác từ LAP này.

### Hồi quy — spot-check fix11/fix12/fix13 không bị phá (kiểm bằng grep + đọc code)

- Định nghĩa "mở" = `note === null` + 5 predicate còn nguyên: grep `note === null`
  toàn delta = 8 dòng (357, 360 định nghĩa; 371 loại kind "phase"; 387, 450, 473,
  603, 624 là 5 chỗ thay predicate) — đủ, không chỗ nào dùng `eventTick === null`
  làm predicate (grep = 3 chỗ, cả 3 đều là câu cấm: 362, 366, 604).
- Kind "phase" ngoài phạm vi + epilogue chỉ run/ball còn nguyên (dòng 367-371,
  623-632); khóa diff context `name|side|carrier|possession` còn nguyên
  (dòng 380-381); `updateAnticipation` `sim.ts:862-900` đúng như QC11 mô tả
  (`ctxChanged` :870-872, `oldPlayers` :875-876).
- `phaseSwitches` append trong guard + export + test `phaseSwitches[0].tick > 6`
  còn nguyên (dòng 732-737, 762); epilogue P-b còn nguyên (dòng 623-632); thứ tự
  ưu tiên note hủy 3 mức + phạm vi store-null còn nguyên (dòng 389-404, đọc ở
  vòng trước — không đổi trong fix14, diff fix14 chỉ chạm §5.1 evidence + định
  nghĩa + marker).
- SD quần thể + pooled mean-of-rows (§1, dòng 76, 80-82) còn nguyên; `N = ceil(...)`
  + dwell theo line (§2, dòng 162, 169) còn nguyên; B-17 = 0,0 m² (§8, dòng 787)
  còn nguyên; §3 grep "suy ra từ" toàn delta chỉ còn đúng 1 chỗ (dòng 245, hệ quả
  số học, QC11 đã chấp nhận giữ); §4 tính đơn điệu "chỉ có thể BỚT NGẮT-đứt"
  còn nguyên; 7 counter §5.4 (`pbMemberEntries`, `pbGenerated`, `pcMissingTarget`,
  `pcMissingEntry`, `pcNoDirection`, `pcLateResolve`, `pcSlotNull`) còn đủ
  (dòng 681-684).
- **Không phát hiện hồi quy nào từ fix14.** Lỗi Cần sửa vòng này nằm trong chính
  test mới thêm (test (b)), không phải phá sửa cũ.

## §4. Kết luận — delta PHẢI SỬA RỒI QC THIẾT KẾ LẠI, không implement ngay

1. **0 Chặn, 1 Cần sửa (Q15-01), 1 Khuyến nghị (Q15-02).** Fix round 14 đã đóng đúng
   nội dung cả 3 finding QC14 — test (a) đứng được cả về sức phân biệt lẫn bằng chứng
   chạy thật (seed 42: 91 tackle-won), định nghĩa "mở" đúng chủ thể sweep, đủ marker.
   Nhưng test (b) — nửa cổng fail còn lại của Q14-01 — viết "gọi trực tiếp hook" trong
   khi hook không có identity callable; precedent `any` mà fix report viện ra không
   áp dụng được cho hook (nó chỉ gọi được `updateAnticipation`, mà gọi đó thì bỏ qua
   hook). Cổng fail không thực thi được thì cổng đó không tồn tại.
2. **Thứ tự sửa khuyến nghị:** Q15-01 trước (§5.1 — cho hook tên + signature method
   private trên Sim, cả hai call site gọi nó, test (b) gọi trực tiếp method đó hai lần
   qua `any`) + Q15-02 (không sửa file vòng cũ — chỉ ghi nhận câu phổ quát sai).
   Sửa xong chạy lại LAP focused trên §5.1/§5.2/§6 — và LAP lần này phải kiểm cả
   "mỗi test yêu cầu có **gọi được** không (target có phải thực thể callable không)",
   không chỉ "test có đủ không" (bài học lặp lại lần thứ ba: H-R1 vòng 12, I-R1
   vòng 13, J-R1 vòng 14 — LAP duyệt đúng cơ chế/test-list nhưng sót tính thực thi
   của test).
3. **Về vòng sau — nói rõ theo lệnh task:** vì design còn FAIL, **vòng 16 KHÔNG thể là
   implementation QC**. Vòng tiếp theo phải là **QC thiết kế độc lập lần 6 trên delta đã
   sửa** (design re-QC, `audit/vong-16/`). Chỉ khi design re-QC đó PASS thì mới giao
   implementer, và QC implementation dời sang **vòng 17**. Không ghi `☑ Done`, không ghi
   `green_bug_free` — vòng này ☐ Not done.

## §5. Evidence index (file đã đọc — verify trên disk)

| File | Đã dùng để kiểm |
|------|-----------------|
| `DESIGN-T4-DELTA.md` | Đối tượng QC chính, §§0–10 (846 dòng); §5.1 dòng 356-410/449-520, §5.2 dòng 585-655, §6 dòng 715-765 |
| `audit/vong-14/audit_14.md` | Q14-01…Q14-03 — kiểm từng finding + test yêu cầu kèm theo (đặc biệt Q14-01 "Kèm test") |
| `audit/vong-14/fixReport_14.md` | Từng claim sửa + LAP J-R1(a)–(b) + grep §3 — kiểm lại bằng code/file thật + chạy Sim thật |
| `audit/vong-13/audit_13.md` + `audit/vong-13/fixReport_13.md` | Lịch sử vòng trước, đối chiếu không phá sửa cũ |
| `audit/vong-12/audit_12.md` + `audit/vong-12/fixReport_12.md` | Lịch sử vòng trước, đối chiếu không phá sửa cũ |
| `audit/vong-11/audit_11.md` + `audit/vong-11/fixReport_11.md` | Lịch sử vòng trước, đối chiếu không phá sửa cũ |
| `LAP-10X-T4.md` | Đối chiếu vòng gốc (R1/R3/R5/R7/R9/R10) |
| `DESIGN-LINE-HOLD-4231.md` | Design T1 (nguồn sự thật cho mục không đổi) |
| `MEASURE-LINE-HOLD.md` | T3 (đối chiếu nền) |
| `INSTRUCTION-CHECK-T4.md` | C15 — md5 tự tính lại khớp cả hai nguồn, ngày mirror 2026-10-16 |
| `engine/src/line-hold.ts` | `resolvePhasePrediction` :430-442 (đặt eventTick, không ghi note); `resolveBallPredictionOnPossessionLoss` :447-456 (`correct: false`, `eventTick = null`, note "mất bóng"); `resolveRunPrediction` :471-495 (nhánh net=0 `:490` chỉ `return "no-direction"`, không chạm field); `noteCycle` :670-699 (guard trong `:684-694`, ghi đè `:695`) |
| `engine/src/sim.ts` | `updateAnticipation` :862-900 (private, logic store, `ctxChanged` :870-872); call site `:2272` trong `microDecide` (`:2195`, private); call site `:3833` trong `decide` (`:3635`, private); tackle `:3293-3294` (guard `this.carrier &&`, `tick % 900 === 0`); `carrier = null` khi flight bắt đầu `:4164`; `run()` ráp `MatchResult` `:5599-5601` |
| `engine/test/line-hold.test.ts` | `:300` `const sim: any = new Sim(...)` (precedent `any`) |
| `engine/test/p1-rec.test.ts` | `:33-35` `newSim(): any`, `:71` `sim.updateAnticipation(...)` trực tiếp (precedent gọi private method có sẵn — không chứa hook) |
| `ab-baseline.json` | Seed 42: 1-0, 634 passes; seed 1: 0-2 — khớp tỉ số chạy thật |
| `b21-fixed-sign.json`, `t3-probe-seed8.json` | Đối chiếu nền (không đổi vòng này) |
| `measure-line-hold-ab.ts` | Đối chiếu nền (không đổi vòng này) |
| `/tmp/qc15-tackle-check.mjs` (chạy thật, đã xóa sau khi dùng — chỉ để đếm) | Full trận 5400 s: seed 42 = 91 tackle-won (đầu tiên tick 4500, 1-0); seed 1 = 105 tackle-won (đầu tiên tick 3600, 0-2); job dừng sau 2 seed |
| `git log/status` | Branch `feat/line-hold-4231`, HEAD `9d5e212`; delta + fixReport_14 chưa commit (đúng trạng thái vòng) |

☐ Not done
