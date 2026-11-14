# Audit vòng 13 — QC thiết kế độc lập, kiểm lại DESIGN-T4-DELTA.md ĐÃ SỬA sau QC vòng 12 FAIL (cycle-line-hold-2026-11-13)

## §0. Thông tin vòng

- **Cycle:** `cycles/cycle-line-hold-2026-11-13/`
- **Đối tượng QC chính:** `DESIGN-T4-DELTA.md` (delta T4 đã sửa theo fixReport_12).
- **Đối chiếu:** `audit/vong-12/audit_12.md` (Q12-01…Q12-03, verdict FAIL 0 Chặn/2 Cần sửa/1 Khuyến nghị) — kiểm từng finding;
  `audit/vong-12/fixReport_12.md` — kiểm lại từng claim bằng đọc code/file thật, không tin lời fix report;
  `audit/vong-11/audit_11.md` + `audit/vong-11/fixReport_11.md` (lịch sử, đối chiếu không phá sửa cũ);
  `LAP-10X-T4.md`; `DESIGN-LINE-HOLD-4231.md` (T1);
  `MEASURE-LINE-HOLD.md` (T3); `INSTRUCTION-CHECK-T4.md`;
  code chỉ đọc: `engine/src/line-hold.ts`, `engine/src/sim.ts`, `engine/src/types.ts`,
  `engine/src/offball.ts`; script `measure-line-hold-ab.ts`;
  dữ liệu `ab-baseline.json`, `b21-fixed-sign.json`, `t3-probe-seed8.json`.
- **QC vòng này:** độc lập, KHÔNG viết design, KHÔNG sửa design, KHÔNG implement, KHÔNG commit/push/deploy.
  Chỉ viết file này.
- **Ngày kiểm chứng:** 2026-11-14 (giờ +07).
- **Phương pháp:** đọc file thật + grep + tính lại bằng tay/máy, không tin số của delta, của LAP, của fix report, hay của QC vòng 12.
- **Branch/HEAD lúc kiểm:** `feat/line-hold-4231`, HEAD `9d5e212` (không commit gì trong vòng này —
  delta + fixReport_12 đều là file chưa commit, đúng trạng thái vòng).

### C15 — hai nguồn instruction (tự tính lại trên disk)

- Mirror Drive `.instruction`: `~/workspace/instruction/AGENTS.md`,
  md5 `a97ea92186d5745812e84744b34c8b77` — khớp INSTRUCTION-CHECK-T4.md (ngày mirror 2026-10-16).
- Repo `officialneaven/instructions`: `~/workspace/instructions-repo/AGENTS.md`,
  md5 `98de8ce905c281787ebf7922cecdebeb` — khớp INSTRUCTION-CHECK-T4.md.
- Hai file khác md5 vì là hai tài liệu khác nhau (repo = văn bản gốc, mirror = gốc + bài học C7–C15).
  **Không mâu thuẫn** về bất cứ điểm nào liên quan tới vòng này. Không chọn một bên.

## §1. Verdict — **FAIL: 0 Chặn, 2 Cần sửa, 2 Khuyến nghị (Q13-01 … Q13-04)**

Fix round 12 sửa đúng **cơ chế** của cả 3 finding QC12 — guard append Q12-01 đặt đúng chỗ,
epilogue Q12-02 mở đúng sang P-b, thứ tự ưu tiên Q12-03 ghi đúng 3 mức. Nhưng vòng sửa để lại
**2 lỗi Cần sửa mới**, cả hai đều nằm ở đúng phần fix12 vừa chạm vào:

- **Q13-01 (§5.1/§5.2):** epilogue P-b mới mở rộng (và hook hủy P-b từ fix11) dùng từ
  "đang mở"/"còn mở" mà **không định nghĩa predicate** — định nghĩa vận hành duy nhất
  của "mở" trong delta là `eventTick === null` (§5.2 sweep) — mà prediction P-b đã hủy
  (`note "hủy:…"`) và đã resolve pre-kick (`note "mất bóng tick N"`, `correct: false`)
  đều có `eventTick === null`. Implementer làm theo định nghĩa đó sẽ **ghi đè toàn bộ
  note "hủy:" thành "chưa kết thúc"** (tỉ lệ hủy → 0) và xóa note "mất bóng" duy nhất
  mang `correct: false` được phép.
- **Q13-02 (§5.2/§6):** cả hai test mà QC12 yêu cầu rõ trong "Yêu cầu sửa" của Q12-01
  và Q12-02 đều **không có trong delta** (grep 0 kết quả) — fix chưa có bằng chứng
  verify như QC đã đòi.

Delta **KHÔNG được implement ngay**. Phải sửa rồi **QC thiết kế lại** trước khi implement.

| ID | Mức | Mục delta | Tóm tắt |
|----|-----|-----------|---------|
| Q13-01 | **Cần sửa** | §5.1 + §5.2 epilogue | Predicate "đang mở"/"còn mở" không định nghĩa; `eventTick === null` (định nghĩa duy nhất trong delta) sẽ ghi đè note "hủy:" và note "mất bóng" (kèm `correct: false` duy nhất được phép) của P-b |
| Q13-02 | **Cần sửa** | §5.2 + §6 | Hai test QC12 yêu cầu rõ đều vắng mặt: `phaseSwitches[0].tick > 6` + không `from = null` (Q12-01); P-b mở cuối trận → note "chưa kết thúc", không còn kind `"ball"` nào `note = null` sau `run()` (Q12-02) |
| Q13-03 | **Khuyến nghị** | §6 + fixReport_12 | Trích dẫn dòng mới của fix12 trôi 1 dòng: guard "686-693" (thực tế `:684-694`, câu guard `:684`), ghi đè ":694" (thực tế `:695`); fixReport_12 §0/§2(a) trôi tương tự — nội dung đúng, số dòng sai |
| Q13-04 | **Khuyến nghị** | §5.1 P-b | Ca biên chưa rõ: store null mà context KHÔNG đổi — note "hủy: ra store" (nhánh không-đổi) hay "hủy: store rỗng" (câu vô điều kiện + ưu tiên (1)) — hai luật cùng nhận cùng prediction |

## §2. Findings chi tiết

### Q13-01 — Cần sửa — §5.1 + §5.2: "đang mở"/"còn mở" không có predicate — epilogue P-b ghi đè note hủy và note mất bóng

**Mô tả:** Fix Q12-02 mở rộng epilogue sang P-b là đúng hướng, đúng site. Nhưng cả epilogue
(§5.2: "đóng mọi prediction còn mở — P-c … VÀ P-b (mọi prediction kind:\"ball\" còn mở)")
lẫn hook hủy P-b (§5.1: "mọi prediction P-b đang mở bị HỦY") đều không định nghĩa "mở"
bằng field nào. Định nghĩa vận hành duy nhất của từ này trong toàn delta nằm ở sweep P-c
(§5.2 dòng 565): prediction `run` "đang mở (`eventTick === null`)". Với P-c, định nghĩa
đó vô hại (P-c không có đường hủy, resolve nào cũng set `eventTick`). Với P-b thì không:
hai lớp prediction P-b đã có terminal note mà vẫn giữ `eventTick === null`.

**Bằng chứng (đọc code/delta thật):**

1. **Lớp 1 — prediction P-b đã hủy.** §5.1 ghi rõ mọi đường hủy đều giữ
   `eventTick`/`leadTicks` null, chỉ ghi `note`: "hủy: đổi carrier/possession tick N"
   (dòng 368-370), "hủy: store rỗng tick N" (dòng 378-379), "hủy: ra store tick N"
   (dòng 455-456). Tỉ lệ hủy §5.1 đếm đúng bằng note: `(# P-b có note bắt đầu bằng "hủy:") /
   (# P-b đã sinh)` (dòng 456-457).
2. **Lớp 2 — prediction P-b resolve pre-kick.** `resolveBallPredictionOnPossessionLoss`
   (`line-hold.ts:447`) ghi `correct: false, eventTick = null, note "mất bóng tick N"`
   (delta dòng 441-444). Đây là nơi duy nhất `correct: false` được phép xuất hiện —
   tiêu chí fail §5.1 cấm mọi `correct` khác null ở đường ra flight, chỉ chừa đúng
   resolver này.
3. **Epilogue áp `eventTick === null` sẽ ghi đè cả hai lớp.** Epilogue P-b ghi
   `note = "chưa kết thúc"` (dòng 588-590) lên "mọi prediction kind:\"ball\" còn mở".
   Không có câu nào loại prediction đã mang note. Hậu quả đo được: mọi note "hủy:"
   biến mất → tỉ lệ hủy = 0 trên mọi trận (bằng chứng §5.1 bị phá); note "mất bóng"
   biến mất → `correct: false` mất dấu vết duy nhất phân biệt nó với prediction bỏ quên;
   nếu implementer đọc "correct giữ null" như "gán null" thì cả `correct: false` cũng bị xóa.
4. **Cùng lỗ hổng ở hook hủy (fix11, chưa từng được định nghĩa).** Hook hủy-trước-sinh
   (§5.1) quét "mọi prediction P-b đang mở" mỗi lần đổi context — với predicate
   `eventTick === null`, một prediction đã hủy ("hủy: ra store") sẽ bị hủy LẠI ở lần
   đổi context sau, note bị ghi đè thành "hủy: đổi carrier/possession" — vi phạm đúng
   claim của fixReport_12 §2(c) ("mỗi prediction hủy nhận đúng 1 note"). Lỗ này có từ
   fix11 nhưng fix12 đã có cơ hội đóng nó khi viết thứ tự ưu tiên note mà không làm.

**Yêu cầu sửa:** Một câu định nghĩa, áp cho cả hook (§5.1) lẫn epilogue (§5.2):
"mở" = `note === null` (chưa resolve, chưa hủy, chưa ghi nhận mất bóng) — không bao giờ
ghi đè prediction đã mang note; hoặc tương đương: `eventTick === null AND note === null`.
Kèm test: trận có P-b đã hủy trước cuối trận → note "hủy:…" còn nguyên sau `run()`;
P-b resolve pre-kick → note "mất bóng tick N" + `correct: false` còn nguyên sau `run()`.

### Q13-02 — Cần sửa — §5.2 + §6: hai test QC12 yêu cầu rõ đều không có trong delta

**Mô tả:** QC12 ghi rõ test kèm theo trong "Yêu cầu sửa" của cả hai finding Cần sửa.
Fix12 sửa đúng cơ chế nhưng không thêm test nào trong hai test đó — grep toàn delta
cho cả hai mẫu đều 0 kết quả.

**Bằng chứng:**

1. **Q12-01:** QC12 yêu cầu "kèm test: `phaseSwitches[0].tick > 6` và không phần tử nào
   có `from = null`". Grep delta: `phaseSwitches[0]` = 0, `tick > 6` = 0,
   "không phần tử nào" = 0. Bằng chứng verify của §6 chỉ có "bảng D7-causal per-switch
   (S, P, tử, mẫu, tỉ lệ)" — bảng đó đọc `phaseSwitches` mà không kiểm tính sạch của
   chính danh sách (2 dòng giả đầu trận sẽ chui thẳng vào bảng D7).
2. **Q12-02:** QC12 yêu cầu "kèm test: trận có P-b mở cuối trận → note 'chưa kết thúc'
   xuất hiện, không còn prediction kind `'ball'` nào `note = null` sau `run()`".
   Grep delta: "không còn prediction" = 0, "sau `run()`" = 0. Không có test nào cho
   epilogue P-b trong §5.1 hay §5.2 (test unit P-b hiện có chỉ nêu "nhận bóng →
   leadTicks + lỗi ghi đúng; intercept → resolve với note 'bị chặn'").
3. **Lưu ý:** test Q12-02 như QC12 viết ("không còn kind `\"ball\"` nào `note = null`
   sau `run()`") chỉ đúng khi Q13-01 đã sửa — với predicate đúng (`note === null` là
   "mở"), epilogue ghi note cho đúng lớp chưa-có-note thì mọi P-b đều có note sau
   `run()`. Hai finding này sửa cùng nhau, không sửa rời.

**Yêu cầu sửa:** Thêm đúng hai test đã nêu vào §6 (phaseSwitches) và §5.2 (epilogue P-b),
kèm test bảo vệ Q13-01 (note "hủy:"/"mất bóng" còn nguyên sau `run()`).

### Q13-03 — Khuyến nghị — §6 + fixReport_12: trích dẫn dòng mới của fix12 trôi 1 dòng

**Mô tả:** Cơ chế Q12-01 sửa đúng, nhưng hai số dòng fix12 viết vào §6 đều lệch 1 so với
code thật — và fixReport_12 §0/§2(a) lặp lại cùng độ lệch khi "verify" chúng. Nội dung
bằng lời thì đúng ("trong cùng guard", "đọc trước khi ghi đè", "`:696` nằm ngoài guard"),
chỉ số dòng sai; implementer đọc lời sẽ làm đúng, đọc số sẽ nhìn nhầm dòng.

**Bằng chứng (đọc `line-hold.ts` thật, `noteCycle` `:670-699`):**

| Câu trong delta/fix report | Số đã ghi | Số thật trên disk |
|---|---|---|
| Guard trong bao quanh ring-flush (§6: "(`line-hold.ts:686-693`)") | 686-693 | Câu guard `:684`, khối `:684-694`; 686-693 chỉ là 2 vòng `for` bên trong |
| Ghi đè `lastPhase` (§6: "đọc trước khi `:694` ghi đè") | :694 | `:695` (`this.lastPhase[c.team] = c.phase`); `:694` chỉ là dấu `}` đóng guard trong |
| fixReport_12 §0: "guard ngoài … (`:684`)", "guard trong … (`:686`)", "ghi đè tại `:694-695`" | 684 / 686 / 694-695 | Guard ngoài `:683`, guard trong `:684`, ghi đè `:695-696` (`lastSwitchTick` tại `:696`) |
| fixReport_12 §2(a): "guard trong (`:686-693`) đóng TRƯỚC khi `:694` ghi đè" | 686-693 / :694 | Guard đóng `:694`, ghi đè `:695` — kết luận "đóng trước khi ghi đè" vẫn đúng, số sai |

- Đối chiếu: QC12 ghi đúng `:696` cho `lastSwitchTick` (audit_12 §2 Q12-01 + §3 Q11-03) —
  số này fix12 giữ đúng trong câu "`:696` nằm ngoài guard nên không phải chỗ append".
- Kết luận về guard trong §2 LAP H-R1(a) của fix report ("append trong guard này không
  bao giờ thấy `from = null`") đứng về nội dung, nhưng nó được "verify" bằng số dòng sai.

**Yêu cầu sửa:** Sửa §6 thành guard `line-hold.ts:684-694` (câu guard `:684`) và ghi đè
`:695`; ghi chú fixReport_12 §0/§2(a) lệch số dòng tương tự (không sửa file vòng cũ —
chỉ ghi nhận ở đây để vòng sau không trích lại số sai).

### Q13-04 — Khuyến nghị — §5.1 P-b: store null mà context KHÔNG đổi — "ra store" hay "store rỗng"?

**Mô tả:** Thứ tự ưu tiên fix12 (Q12-03) bao đúng hai ca QC12 nêu (context đổi + store
null; carrier + possession cùng đổi). Nhưng còn một ca biên thứ ba mà hai luật trong §5.1
cùng nhận: store mới null trong khi context KHÔNG đổi — nhánh không-đổi cho note
"hủy: ra store" (mọi member cũ đều đã ra), câu store-null vô điều kiện cho note
"hủy: store rỗng tick N". Thứ tự ưu tiên (1) đặt trong đoạn context-đổi, nên người đọc
có thể khoanh phạm vi của nó chỉ trong nhánh đổi context.

**Bằng chứng:**

- **Ca này tới được.** `buildAnticipationStore` trả null khi `!target`
  (`sim.ts:911-923`, kiểm lại đúng); cả hai call site `:2272` (micro-tick) và `:3833`
  (decide()) đều truyền thẳng kết quả đó vào `updateAnticipation` — carrier giữ bóng
  mà không còn target hợp lệ thì store null trong khi carrier/possession không đổi.
  `ctxChanged` (`sim.ts:870-872`) chỉ xét possession/carrier, không xét store null,
  nên ca này đi nhánh không-đổi.
- **Hai luật cùng nhận.** Nhánh không-đổi (dòng 377-378): "member đã ra → hủy với note
  'hủy: ra store tick N'" — store null thì mọi member cũ đều "đã ra". Câu store-null
  (dòng 378-379): "Store mới là null … mọi prediction P-b đang mở bị hủy với note
  'hủy: store rỗng tick N'" — không ghi điều kiện nhánh. Thứ tự ưu tiên (dòng 371-376)
  nói "khi nhiều điều kiện hủy cùng đúng" với ví dụ "context đổi + store mới null" —
  ví dụ, không phải giới hạn phạm vi, nhưng vị trí đặt câu (trong đoạn context-đổi,
  trước câu "Nếu context KHÔNG đổi") khiến phạm vi áp dụng mơ hồ.
- **Tác động chỉ ở nội dung note** (cả hai template đều bắt đầu bằng "hủy:" nên tỉ lệ
  hủy không đổi) — vì vậy mức Khuyến nghị, không phải Cần sửa.

**Yêu cầu sửa:** Một mệnh đề làm rõ phạm vi: thứ tự ưu tiên (1) store-null áp cho CẢ HAI
nhánh (đổi context và không đổi) — store null → luôn "hủy: store rỗng tick N"; note
"hủy: ra store" chỉ khi store mới non-null. Hoặc chọn ngược lại và ghi ra — chỉ cần
chọn một và ghi rõ.

## §3. Những gì fix round 12 đã sửa ĐÚNG (kiểm lại trên disk — ghi lại để vòng sửa sau không phá)

### Q12-01 (Cần sửa) — SỬA ĐÚNG về cơ chế, trừ Q13-02/Q13-03

- **Vị trí append đúng.** `noteCycle` (`line-hold.ts:683-697`): guard ngoài `:683`
  (`lastPhase !== c.phase`) chạy cả lần đầu (null ≠ phase đầu); guard trong `:684`
  (`lastPhase !== null`) chỉ bao ring-flush (`:685-693`, đóng `:694`); ghi đè
  `lastPhase` tại `:695`, `lastSwitchTick` tại `:696` — cả hai đều NGOÀI guard trong.
  Append đặt trong guard trong, đọc `from` trước `:695` → `from` là phase cũ thật,
  không bao giờ null; lần gán phase đầu tiên (guard trong false) không append.
  `:696` nằm ngoài guard trong — đúng như delta ghi.
- **Kiểu + test logic.** `phaseSwitches: Array<{tick, team, from, to}>` với `from/to`
  là `PhaseLabel` (không null) — lần gán đầu không ghi thì không còn dòng `from = null`
  nào; 2 dòng switch giả/đội biến mất khỏi bảng D7. "`:696` còn 1 lần" trong delta
  (fixReport_12 §3) — kiểm lại grep `:696` = 1, đúng (chỉ còn trong chú thích sửa ở §6).
- **Chưa đủ:** test QC12 yêu cầu vắng mặt (Q13-02); hai số dòng trôi (Q13-03).

### Q12-02 (Cần sửa) — SỬA ĐÚNG về phạm vi, trừ Q13-01/Q13-02

- **Epilogue mở đúng sang P-b.** §5.2 nay ghi "đóng mọi prediction còn mở — P-c …
  VÀ P-b (mọi prediction kind:\"ball\" còn mở): ghi `note` = \"chưa kết thúc\",
  `correct` giữ null, `eventTick`/`leadTicks` giữ null" (dòng 584-591); §5.1 nay ghi
  rõ executor là epilogue này (dòng 459-461). Không còn câu nào nói epilogue chỉ đóng
  P-c — grep `"P-c còn mở"` / `"chỉ P-c"` = 0 (khớp fixReport_12 §3).
- **Site + mảng chung đúng.** `Sim.run()` tại `sim.ts:5518`, ráp `MatchResult` với
  `lineHold: { ...export(), predictions: this.lineHold.predictions }` tại `:5599-5601`
  (kiểm lại đúng dòng); P-b và P-c cùng nằm trong `this.lineHold.predictions`
  (`line-hold.ts:551`, khởi tạo `[]` tại `:563`; shape khai báo `types.ts:324`).
  Probe T3 chạy qua `sim.run()` (`probe-t3-perline.ts:33`) nên epilogue tới được mọi phép đo.
  LAP H-R1(b) đúng ở điểm này: không cần site mới, rẽ nhánh theo kind trong cùng mảng.
- **Chưa đủ:** predicate "còn mở" không định nghĩa (Q13-01); test QC12 yêu cầu vắng mặt (Q13-02).

### Q12-03 (Khuyến nghị) — SỬA ĐÚNG cho hai ca QC12 nêu, trừ Q13-04

- **Thứ tự ưu tiên đã ghi, đủ 3 mức.** §5.1 dòng 371-376: (1) store mới null →
  "hủy: store rỗng tick N"; (2) possession đổi → "hủy: đổi possession tick N";
  (3) carrier đổi → "hủy: đổi carrier tick N"; chỉ ghi MỘT note. Bao đúng hai ca
  QC12 nêu: sau tackle possession + carrier cùng đổi → (2) thắng (lý do "sự kiện thô
  hơn" ghi rõ); context đổi + store null → (1) thắng.
- **Tỉ lệ hủy không đổi.** Cả ba template đều bắt đầu bằng "hủy:" nên công thức tỉ lệ
  hủy §5.1 (§5.1 dòng 456-457) không bị ảnh hưởng — đúng như fixReport_12 §2(c) nói.
- **Chưa đủ:** ca biên store-null + context-không-đổi còn mơ hồ (Q13-04); claim
  "mỗi prediction hủy nhận đúng 1 note" (fixReport_12 §2(c)) chưa được bảo đảm vì
  predicate "đang mở" của hook chưa định nghĩa (xem Q13-01).

### LAP focused H-R1 trong fixReport_12 §2 — kiểm lại từng claim

- **(a) Guard append — đúng nội dung, sai số dòng.** Guard trong đóng (`:694`) TRƯỚC
  khi `:695` ghi đè — kết luận đứng; nhưng fix report ghi guard "(`:686-693`)" và ghi
  đè "`:694`" — cả hai đều lệch 1 (xem Q13-03). LAP này đã duyệt bằng số dòng sai mà
  không đối chiếu lại guard lân cận — đúng kiểu lọt mà QC12 đã ghi nhận ở LAP G-R2(b)
  vòng trước ("duyệt append tại noteCycle mà không đối chiếu guard").
- **(b) Epilogue P-b — đúng về mảng/site, THIẾU predicate.** "Prediction P-b nằm cùng
  mảng `this.lineHold.predictions` với P-c … epilogue duyệt mọi prediction mở và rẽ
  nhánh theo kind" — đúng về cấu trúc, nhưng "mọi prediction mở" không được định nghĩa
  ở đây, và LAP không kiểm xem lớp prediction nào khác cũng thỏa predicate đó. Đó là
  chỗ Q13-01 lọt qua.
- **(c) Ưu tiên note — đúng về thứ tự, CHƯA chứng minh "đúng 1 note".** "3 nhánh loại
  trừ nhau theo thứ tự … mỗi prediction hủy nhận đúng 1 note" — thứ tự thì loại trừ nhau,
  nhưng "đúng 1 note" còn phụ thuộc predicate "đang mở" của hook: một prediction đã mang
  note mà vẫn thỏa predicate sẽ bị ghi note lần hai (xem Q13-01). Claim này overstated
  cho tới khi predicate được định nghĩa.
- **Kết quả: 2 hole mới (Q13-01, Q13-02) + 2 khuyến nghị (Q13-03, Q13-04) — không đồng ý
  với "0 hole mới".**

### Hồi quy — spot-check fix11 không bị phá (kiểm nhanh bằng grep + đọc code)

- Khóa diff context §5.1 (`name|side|carrier|possession`, dòng 361-362) còn nguyên;
  `updateAnticipation` `sim.ts:862-900` đúng như QC11 mô tả (`ctxChanged` `:870-872`,
  `oldPlayers = []` khi đổi context `:875-876`); đúng 2 call site (`:2272`, `:3833`).
- `pcLateResolve`/`pcNoDirection`/`pcSlotNull` còn đủ trong §5.2/§5.4 (dòng 507, 571-582,
  603-609, 639-645); `phaseSwitches` export + shape `types.ts:317` còn nguyên
  (shape `lineHold` tại `:317`, predictions tại `:324` — kiểm lại đúng dòng).
- SD quần thể + pooled mean-of-rows + D9(b) `d9.pctIncreased` (§1, dòng 76, 96) còn nguyên;
  `N = ceil(phân vị_tick / 6)` + dwell theo line (§2, dòng 162) còn nguyên;
  B-17 = 0,0 m² (§8, dòng 741) còn nguyên; §3 đã đổi "suy ra từ" thành quy ước —
  grep "suy ra từ" toàn delta chỉ còn đúng 1 chỗ (dòng 245, hệ quả số học, QC11 đã
  chấp nhận giữ).
- **Không phát hiện hồi quy nào từ fix12.** Hai lỗi Cần sửa vòng này đều là lỗi mới
  trong chính phần fix12 thêm vào (epilogue P-b, test còn thiếu), không phải phá sửa cũ.

## §4. Kết luận — delta PHẢI SỬA RỒI QC THIẾT KẾ LẠI, không implement ngay

1. **0 Chặn, 2 Cần sửa (Q13-01, Q13-02), 2 Khuyến nghị (Q13-03, Q13-04).** Fix round 12
   đã đóng đúng cơ chế cả 3 finding QC12 — nhưng epilogue P-b mới mở rộng mang theo một
   lỗi predicate có thể phá bằng chứng tỉ lệ hủy và dấu vết `correct: false` duy nhất,
   và cả hai test QC12 yêu cầu rõ đều chưa được thêm. Cả hai đều sửa bằng ít câu —
   nhưng phải sửa ở tầng thiết kế trước khi implementer chạm code, vì implementer làm
   theo chữ (`eventTick === null` là định nghĩa "mở" duy nhất trong delta) sẽ ghi đè
   note đúng thành note sai.
2. **Thứ tự sửa khuyến nghị:** Q13-01 trước (§5.1/§5.2 — một câu định nghĩa "mở" =
   `note === null`, áp cho cả hook lẫn epilogue) + Q13-02 (thêm 2 test QC12 yêu cầu +
   test bảo vệ Q13-01) + Q13-03 (sửa 2 số dòng §6: guard `:684-694`, ghi đè `:695`) +
   Q13-04 (§5.1 — một mệnh đề phạm vi cho ưu tiên (1)). Sửa xong chạy lại LAP focused
   trên §5.1/§5.2/§6 (khóa context, epilogue, phaseSwitches) — và LAP lần này phải đối
   chiếu cả predicate "mở" lẫn guard lân cận, không chỉ tên hàm + số dòng (bài học lặp
   lại từ G-R2(b) vòng 11 và H-R1(a)/(b) vòng 12).
3. **Về vòng sau — nói rõ theo lệnh task:** vì design còn FAIL, **vòng 14 KHÔNG thể là
   implementation QC**. Vòng tiếp theo phải là **QC thiết kế độc lập lần 4 trên delta đã
   sửa** (design re-QC, `audit/vong-14/`). Chỉ khi design re-QC đó PASS thì mới giao
   implementer, và QC implementation dời sang **vòng 15**. Không ghi `☑ Done`, không ghi
   `green_bug_free` — vòng này ☐ Not done.

## §5. Evidence index (file đã đọc — verify trên disk)

| File | Đã dùng để kiểm |
|------|-----------------|
| `DESIGN-T4-DELTA.md` | Đối tượng QC chính, §§0–10 (đọc toàn bộ); §5.1 dòng 360-382/441-461, §5.2 dòng 565-591, §6 dòng 688-699 |
| `audit/vong-12/audit_12.md` | Q12-01…Q12-03 — kiểm từng finding + test yêu cầu kèm theo |
| `audit/vong-12/fixReport_12.md` | Từng claim sửa + LAP H-R1(a)(b)(c) — kiểm lại bằng code/file thật |
| `audit/vong-11/audit_11.md` + `audit/vong-11/fixReport_11.md` | Lịch sử vòng trước, đối chiếu không phá sửa cũ |
| `LAP-10X-T4.md` | Đối chiếu vòng gốc (R1/R3/R5/R7/R9/R10) |
| `DESIGN-LINE-HOLD-4231.md` | Design T1 (nguồn sự thật cho mục không đổi) |
| `MEASURE-LINE-HOLD.md` | T3 (đối chiếu nền) |
| `INSTRUCTION-CHECK-T4.md` | C15 — md5 tự tính lại khớp cả hai nguồn |
| `engine/src/line-hold.ts` | `noteCycle` :670-699 (guard ngoài `:683`, guard trong `:684-694`, ghi đè `:695`, `lastSwitchTick` `:696`); `predictions` `:551`, khởi tạo `:563`; `resolveBallPredictionOnPossessionLoss` `:447`; `LineHoldState` `:548` |
| `engine/src/sim.ts` | `updateAnticipation` :862-900 (`ctxChanged` :870-872, `oldPlayers` :875-876), call site :2272/:3833; `buildAnticipationStore` :911-923 (null khi `!target`); `run()` :5518, export `lineHold` :5599-5601; `lineHoldTick` :2296-2500 |
| `engine/src/types.ts` | shape `lineHold` :317, predictions :324 |
| `engine/src/offball.ts` | `M2_TOP_K = 3` :23 (đối chiếu nền) |
| `measure-line-hold-ab.ts` + `probe-t3-perline.ts` | Chạy qua `sim.run()` (`:86` / `:33`) — epilogue tới được mọi phép đo |
| `git log/status` | Branch `feat/line-hold-4231`, HEAD `9d5e212`; delta + fixReport_12 chưa commit (đúng trạng thái vòng) |

☐ Not done
