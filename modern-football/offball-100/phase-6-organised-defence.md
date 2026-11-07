# Phase 6 — Organised Defence (phòng ngự tổ chức, mid/low block, rest defence)

Ngày: 2026-11-07. Bộ 100 đầu mục thông tin chiến thuật off-ball, mục T-73 tới T-90.

☐ Not done, PROVISIONAL, chưa qua LAP-10X, chưa qua QC độc lập, chưa được ba duyệt.

## Quy tắc đọc file này

- **"Carrier" trong file này là carrier đối phương** (cầu thủ đối phương đang cầm bóng).
  Mọi vai trò dưới đây là vai trò của cầu thủ **đội mình** quanh carrier đối phương.
- Phase này: **ORGANISED DEFENCE** — phòng ngự tổ chức, mid/low block, rest defence,
  shape 4-4-2 (file 55: phòng ngự có tổ chức → 4-4-2; LW/RW lùi về MID, số 10 đổi vai
  trò trong cùng line ATT thành tiền đạo thứ hai đá cặp với tiền đạo cắm).
- Mọi claim đều ghi nguồn (file dossier / pattern / spec). Không bịa số, không bịa tên
  cầu thủ / đội / trận / tỉ số / phút trận.
- Pattern chỉ là PROVISIONAL, single-source trừ khi ghi rõ có thêm nguồn — không nâng
  pattern 1 lần thành luật chung (file 86). Dossier INCONCLUSIVE không trình bày như đã chốt.
- Thiếu thì BLANK. Engine không được bịa tham số để lấp BLANK (spec §7).
- Hai đội không bao giờ cùng một phase state (file 87 Luật 1): đội mình đọc state phòng
  ngự của chính mình, không suy từ state tấn công của đối phương.
- Mỗi lần switch mode / phase phải ghi lý do kèm bằng chứng (file 87 §7): restart,
  đổi quyền, đổi vùng, press không nổ / press thất bại → lùi về giữ shape. Nhóm lý do
  tỉ số + thời gian chỉ ghi khi có đồng thời (a) tỉ số dẫn đủ, (b) thời gian cuối trận,
  (c) hành vi quan sát được (press giảm rõ, shape giữ, bóng recycle); thiếu (a) hoặc (b)
  thì BLANK. Ví dụ 4-0 hiệp hai / 3-0 phút 80 là ví dụ của ba, không phải ngưỡng cứng,
  và KHÔNG được gán vào trận City–Liverpool (tỉ số và phút trận UNKNOWN trong video đó).
- Format mỗi đầu mục (ba chốt, siết theo R-T1): Vai trò / Nhiệm vụ ☐ / Conditions
  (trigger riêng một dòng, rồi điều kiện hoàn thành) / Tiêu chí thành công / Nguồn /
  Trạng thái (PROVISIONAL (mấy nguồn) hoặc BLANK) / Map cơ chế engine.
- Số đo bối cảnh (spec §1.4, trích lại, không phải số đo mới của file này): pressing
  thật 16,0 lần/phút vs engine 17,8 lần/phút; thật hay jockey 41% episode (vận tốc đóng
  trung bình 0,16 m/s); engine hút hậu vệ về phía bóng gấp 2,6 lần thật (38% quãng đường
  trong bán kính press vs thật 14,8%); thật giữ shape ngoài 25 m (mô tả từ đo tracking,
  chưa phải ngưỡng chốt); cầu thủ engine đứng yên 45,0% vs thật 7,5%.

---

### T-73 — Khối giữa 4-4-1-1 kèm người nhưng giữ hình khối chung

1. **Vai trò quanh carrier:** Toàn đội, shape khối giữa 4-4-1-1. Position theo phase
   (file 52): DEF 4 + MID 4 + ATT 1 + 1 tiền đạo lùi (số 10, position AMC, role đổi
   theo phase thành tiền đạo thứ hai / hộ công lùi — file 55). Role của từng cầu thủ
   trong phase này là kèm người (man-marking) đối với carrier đối phương và người
   nhận bóng gần carrier, nhưng role kèm người này không được phá shape chung.
2. **Nhiệm vụ:**
   - ☐ Mỗi cầu thủ kèm một người đối phương trong khối giữa, không kèm theo kiểu
     đuổi theo người khắp sân.
   - ☐ Giữ hình khối chung (khoảng cách giữa các tuyến, compact) trong khi kèm người.
   - ☐ Khi carrier đối phương đổi vị trí, khối dịch chuyển theo bóng mà không vỡ tuyến.
3. **Conditions:**
   - Trigger kích hoạt: đối thủ triển khai từ giữa sân (bóng ở khu vực giữa sân, đội
     đối phương giữ bóng và tổ chức lên bóng) — quan sát được bằng vị trí bóng ở
     1/3 giữa sân + đội đối phương kiểm soát bóng.
   - Điều kiện hoàn thành: khối 4-4-1-1 còn nguyên hình (không có tuyến nào bị kéo
     vỡ, không có khoảng trống lớn giữa các tuyến do kèm người gây ra); khi đối thủ
     vào final-third thì chuyển sang deep block (spec §2.6).
   - ☐ THIẾU — BLANK: cự ly mét giữa các tuyến khi kèm người; bao xa thì tính là
     "kèm người" thay vì "kèm khu vực" (cần đo từ tracking thật).
4. **Tiêu chí thành công đo được:** V1 (% cầu thủ đứng yên theo phase, mục tiêu gần
   số thật 7,5%); V12 (shape giữ ngoài 25 m — mô tả từ đo tracking, ngưỡng chốt
   BLANK). Chưa có metric riêng cho "giữ shape trong khi kèm người" — ☐ THIẾU.
5. **Nguồn:** D1, file 81 (spec §2.6, file 86 mục D); file 55 (shape 4-4-2 / khối giữa);
   file 52 (position ≠ role, role đổi theo phase).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 81).
7. **Map cơ chế engine:** spec §5 mode CONTAIN (giữ shape goal-side, dịch thành khối
   theo bóng) + COVER (bọc lót). Chưa map chi tiết — bên engine quyết.

### T-74 — Người thứ hai cắt hướng thoát + bọc lót sau presser đầu tiên

1. **Vai trò quanh carrier:** Cầu thủ phòng ngự thứ hai gần carrier đối phương nhất
   (thường là tiền vệ / hậu vệ biên, position theo phase trong line MID hoặc DEF của
   4-4-2). Role: cover / bọc lót — không phải presser thứ hai lao vào bóng. Role này
   đổi theo phase: ở defensive transition thì là người kẹp biên thứ hai, ở organised
   defence thì là người bọc lót giữ shape.
2. **Nhiệm vụ:**
   - ☐ KHÔNG chạy thẳng vào bóng cùng lúc với presser đầu tiên.
   - ☐ Chạy cắt hướng thoát của carrier đối phương (một presser chắn hướng vào trong,
     một chắn dọc biên), rồi cùng giảm tốc + hạ trọng tâm vào tư thế side-on containment.
   - ☐ Đứng ở vị trí bọc lót: sau presser đầu tiên, giữa presser và cầu môn mình, sẵn
     sàng bọc khi presser bị vượt qua.
3. **Conditions:**
   - Trigger kích hoạt: presser đầu tiên đã áp sát carrier đối phương (presser thứ
     nhất đang jockey hoặc đã vào tư thế áp sát) — quan sát được bằng vị trí presser
     đầu tiên trong tầm gần carrier + carrier đối phương chưa thoát.
   - Điều kiện hoàn thành: carrier đối phương không còn hướng thoát vào trong lẫn dọc
     biên mà không gặp người thứ hai; khi presser đầu tiên bị vượt qua thì người thứ
     hai đã ở vị trí bọc lót (giữa bóng và cầu môn mình).
   - ☐ THIẾU — BLANK: cự ly mét giữa người thứ hai và presser đầu tiên; cự ly cắt
     hướng thoát (cần đo từ tracking thật). Coordinated press / clamp (2 người cùng
     kẹp một carrier) = 0 ca trong toàn bộ pass 1 + P2-4 trận City–Liverpool — vì vậy
     clamp KHÔNG được sinh như phản ứng mặc định; trigger cho clamp hiện tại là BLANK.
4. **Tiêu chí thành công đo được:** BLANK — chưa có metric file 31/39 cho "bọc lót
   thành công". Cần đo: số lần presser bị vượt qua và người thứ hai can thiệp giữ
   được bóng khỏi tiến triển (chưa đo, chưa có ngưỡng).
5. **Nguồn:** D1, file 81 ("giữ shape nhờ vị trí hỗ trợ", spec §2.6, file 86 mục D);
   spec §4.2 (người thứ hai cắt hướng thoát, movement-mu-bou OP-3: một chắn hướng vào
   trong, một chắn dọc biên); P2-4 (T5 coordinated press / clamp = 0 ca).
6. **Trạng thái:** PROVISIONAL (2 nguồn: file 81 + movement-mu-bou OP-3).
7. **Map cơ chế engine:** spec §5 mode COVER (đứng sau presser đồng đội, bọc lót).
   Chưa map ngưỡng cự ly — bên engine quyết.

### T-75 — Bẫy biên: ép carrier đối phương ra biên thay vì ép trung lộ

1. **Vai trò quanh carrier:** Hậu vệ biên / tiền vệ cánh phía bóng (position FB/W
   trong 4-4-2, line MID/DEF). Role: presser biên — ép carrier đối phương ra biên.
   Phía còn lại (hậu vệ biên / tiền vệ cánh phía xa) mang role che khoảng trống, không
   lao sang phía bóng.
2. **Nhiệm vụ:**
   - ☐ Ép carrier đối phương ra biên (dồn về phía đường biên), không ép vào trung lộ.
   - ☐ Hàng thủ dịch chuyển theo bóng trong khi bẫy biên diễn ra; phía xa che khoảng
     trống, không bỏ vị trí.
   - ☐ Khi bóng vào trung lộ thì bỏ bẫy biên, về kèm khu vực trung lộ.
3. **Conditions:**
   - Trigger kích hoạt: bóng ra biên (carrier đối phương nhận bóng ở khu vực biên) —
     quan sát được bằng vị trí bóng ở biên + carrier đối phương đang cầm bóng ở đó.
   - Điều kiện hoàn thành: carrier đối phương bị dồn sát biên, không còn đường chuyền
     vào trung lộ mà không qua người bẫy; khi carrier thoát bẫy hoặc bóng vào trung lộ
     thì nhiệm vụ này kết thúc, chuyển về kèm khu vực trung lộ.
   - ☐ THIẾU — BLANK: cự ly mét của bẫy (bao xa biên thì tính là đã vào bẫy); số người
     tối thiểu tham gia bẫy biên (cần đo từ trận thật).
4. **Tiêu chí thành công đo được:** BLANK — chưa có metric cho "số lần bẫy biên thành
   công". Cần đo: số lần carrier đối phương ở biên bị ép chuyền ngược / mất bóng /
   đưa bóng ra ngoài, so với số lần thoát bẫy vào trung lộ (chưa đo).
5. **Nguồn:** D2, file 84 (spec §2.6, file 86 mục D: "bẫy biên thay vì ép trung lộ, vì
   đội có thể thua quân số ở giữa"); PR-1, file 87 (phía còn lại che khoảng trống,
   hàng thủ dịch chuyển theo — xem thêm T-79).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 84).
7. **Map cơ chế engine:** spec §5 mode CONTAIN + COVER (giữ shape goal-side, dịch
   thành khối theo bóng). Chưa map chi tiết — bên engine quyết.

### T-76 — Giữ cố định 4-4-2 khi phòng ngự để dễ tái tổ chức

1. **Vai trò quanh carrier:** Toàn đội, shape 4-4-2 cố định. Position theo phase
   (file 52 + file 55): DEF 4 + MID 4 + ATT 2 (số 10 đổi role thành tiền đạo thứ hai
   trong cùng line ATT). Role của từng cầu thủ là giữ vị trí trong shape 4-4-2, không
   xoay shape liên tục theo bóng.
2. **Nhiệm vụ:**
   - ☐ Giữ cố định shape 4-4-2 trong suốt phase phòng ngự tổ chức, thay vì xoay shape
     liên tục làm cầu thủ bối rối.
   - ☐ Khi bị vượt tuyến pressing hoặc sau mất bóng, về đúng vị trí 4-4-2 để tái tổ chức.
   - ☐ Khi đoạt bóng thì chuyển sang attacking transition (spec §2.4), không giữ
     4-4-2 nữa.
3. **Conditions:**
   - Trigger kích hoạt: sau mất bóng, hoặc sau khi bị đối thủ vượt tuyến pressing —
     quan sát được bằng đổi quyền kiểm soát (đội mình mất bóng) hoặc bóng đã qua tuyến
     pressing đầu tiên của đội mình.
   - Điều kiện hoàn thành: cả 10 cầu thủ ngoài đã về đúng line 4-4-2 (DEF 4 + MID 4 +
     ATT 2), shape ổn định trước khi đối thủ vào final-third; khi đoạt bóng thì nhiệm
     vụ này kết thúc.
   - ☐ THIẾU — BLANK: thời gian tối đa cho phép để tái tổ chức về 4-4-2 (bao nhiêu giây
     / tick); cự ly mét cho phép lệch khỏi vị trí shape (cần đo từ tracking thật).
4. **Tiêu chí thành công đo được:** V1 (% cầu thủ đứng yên theo phase); V12 (shape
   giữ ngoài 25 m — ngưỡng chốt BLANK). Thời gian tái tổ chức về 4-4-2: BLANK, cần đo.
5. **Nguồn:** D3, file 73 (spec §2.6, file 86 mục D — ghi rõ: đây là đề xuất của video,
   chưa phải kết quả đo); file 55 (phòng ngự có tổ chức → 4-4-2); file 87 §7 (lý do
   chuyển: press không nổ / thất bại → lùi về giữ shape).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 73, mức đề xuất của video).
7. **Map cơ chế engine:** spec §5 mode CONTAIN + TRACK_BACK (chạy chậm về giữ shape
   sau mất bóng). Chưa map ngưỡng thời gian tái tổ chức — bên engine quyết.


### T-77 — Pressing kèm người ở pha phát bóng lên (tiền đạo lệch trong + tiền vệ trung tâm)

1. **Vai trò quanh carrier:** (a) Tiền đạo lệch trong (position ST/ATT lệch trong, role
   presser kèm người): kèm số 10 đối phương. (b) Tiền vệ trung tâm (position MC/DM,
   role presser kèm người): kèm tiền vệ đối thủ. Carrier ở đây là cầu thủ đối phương
   phát bóng lên / nhận bóng từ phát bóng lên (thủ môn hoặc trung vệ đối phương).
2. **Nhiệm vụ:**
   - ☐ Tiền đạo lệch trong kèm chặt số 10 đối phương trong pha phát bóng lên, không
     để số 10 nhận bóng tự do giữa các tuyến.
   - ☐ Tiền vệ trung tâm kèm tiền vệ đối thủ tương ứng, cắt đường chuyền ngắn từ tuyến
     dưới đối phương.
   - ☐ Chỉ pressing kèm người ở pha phát bóng lên, không duy trì thành pressing tầm cao
     liên tục cả trận.
3. **Conditions:**
   - Trigger kích hoạt: đối thủ phát bóng lên (thủ môn đối phương chuẩn bị phát bóng
     hoặc vừa phát bóng lên) — quan sát được bằng tình huống bóng chết phát bóng lên
     của đối phương.
   - Điều kiện hoàn thành: đối thủ không triển khai ngắn được từ phát bóng lên (phải
     phất dài hoặc chuyền ra biên); khi đối thủ đã thoát khỏi pha phát bóng lên và
     triển khai thành công thì nhiệm vụ này kết thúc, chuyển theo PR-4 (T-82).
   - ☐ THIẾU — BLANK: cự ly kèm người bằng mét; số lần phát bóng lên cần pressing kèm
     người thì tính là thành công (chưa đo). Pressing tầm cao liên tục cả trận là lỗ
     hổng 6 file 86, vẫn mở — chỉ có D4 / PR-2 ở pha phát bóng lên.
4. **Tiêu chí thành công đo được:** BLANK — chưa có metric cho "phát bóng lên bị ép
   phất dài". Cần đo: tỉ lệ phát bóng lên của đối phương bị ép thành bóng dài / mất
   bóng, trên tổng số pha phát bóng lên bị pressing kèm người (chưa đo).
5. **Nguồn:** D4, file 79 (spec §2.6, file 86 mục D — chỉ cho pha phát bóng lên, không
   phải pressing tầm cao liên tục); file 86 lỗ hổng 6 (pressing tầm cao liên tục vẫn mở).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 79).
7. **Map cơ chế engine:** spec §5 mode CONTAIN (chưa có mode pressing kèm người riêng
   trong 13 mode) — liên quan vòng L7 (pressing gate, sau L6), chưa triển khai.
   Chưa map, bên engine quyết.

### T-78 — Rest defence 3 trung vệ khi đội mình tấn công vòng cấm (2 giữ + 1 tổ chức/bọc lót)

1. **Vai trò quanh carrier:** 3 trung vệ phía sau bóng (position DC trong shape tấn công
   2-2-6 / khi đội mình tấn công vòng cấm). Role chia hai: (a) 2 CB giữ vị trí — role
   giữ nhà; (b) 1 CB tổ chức / bọc lót — role chỉ huy + bọc lót. Carrier ở đây là
   carrier đối phương trong pha phản công ngay sau khi đội mình mất bóng (rest defence
   là hàng thủ đầu tiên chống phản công).
2. **Nhiệm vụ:**
   - ☐ 2 trung vệ giữ vị trí phía sau bóng, giữ goal-side + làn sút trước cầu môn mình.
   - ☐ 1 trung vệ tổ chức / bọc lót: đọc phản công đối phương, bọc cho 2 CB giữ vị trí,
     lấp khoảng trống khi một trong hai bị kéo ra.
   - ☐ Khi mất bóng, 3 CB lập tức trở thành hàng thủ đầu tiên chống phản công, không
     dâng lên cùng đợt tấn công.
3. **Conditions:**
   - Trigger kích hoạt: đội mình tấn công vòng cấm (bóng ở final-third / trong vòng cấm
     đối phương, đội mình đang tổ chức dứt điểm) — quan sát được bằng vị trí bóng ở
     final-third + đội mình kiểm soát bóng.
   - Điều kiện hoàn thành: luôn có 3 CB phía sau bóng trong suốt đợt tấn công vòng cấm;
     khi mất bóng, 3 CB đã ở vị trí goal-side trước cầu thủ phản công đối phương. Ghi
     cả hai số RD-(a) + RD-(b) (spec §4.4): RD-(a) = số người goal-side visible,
     RD-(b) = số người ở làn sút / bọc lót.
   - ☐ THIẾU — BLANK: cự ly mét của 3 CB so với cầu môn mình và so với bóng; rest
     defence cho shape 4-4-2 (file 86 lỗ hổng 1, vẫn mở — chỉ D5 có số người cụ thể).
4. **Tiêu chí thành công đo được:** V4 (RD-(a) + RD-(b) tại thời điểm sút: RD-(a) ≥ 3
   và RD-(b) ≥ 2 ở thời điểm presence — số duy nhất đo được: peak 1380, RD-(a) ~3–4,
   RD-(b) ~2–3; ngưỡng chốt vẫn BLANK, cần đo thêm; RD-(a)/RD-(b) của City tại thời
   điểm sút của cả 4 bàn = BLANK vì camera broadcast crop).
5. **Nguồn:** D5, file 79 (spec §2.6, file 86 mục D — rest defence DUY NHẤT có số người
   cụ thể trong toàn bộ dossier); P2-3 (RD-(a)/RD-(b), peak 1380); spec §4.4; file 86
   lỗ hổng 1 (rest defence cho 3-2-5, 2-2-6, 4-4-2 vẫn mở).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 79).
7. **Map cơ chế engine:** spec §5 mode REST_DEFENCE (giữ vị trí phía sau bóng, giữ
   RD-(a) + RD-(b)). Đây là mode duy nhất có số người cụ thể cho rest defence. Chưa
   map cự ly — bên engine quyết.

### T-79 — Trigger pressing theo biên: hậu vệ biên phía bóng nhảy lên áp sát (shape 4-2-4)

1. **Vai trò quanh carrier:** Hậu vệ biên phía bóng (position FB, line DEF trong 4-4-2,
   role đổi theo trigger thành presser biên trong shape pressing 4-2-4). Phía còn lại
   (hậu vệ biên phía xa) mang role che khoảng trống. Carrier là carrier đối phương ở biên.
2. **Nhiệm vụ:**
   - ☐ Khi bóng đi xuống một biên, hậu vệ biên phía đó nhảy lên áp sát carrier đối
     phương.
   - ☐ Phía còn lại che khoảng trống; hàng thủ dịch chuyển theo bóng; shape pressing
     chuyển thành 4-2-4.
   - ☐ Không áp sát khi bóng chưa xuống biên — pressing này là pressing tổ chức theo
     biên, không phải counter-pressing sau mất bóng.
3. **Conditions:**
   - Trigger kích hoạt: bóng đi xuống một biên (bóng được chuyền / dẫn ra biên phía
     hậu vệ biên đó) — quan sát được bằng vị trí bóng chuyển sang khu vực biên.
   - Điều kiện hoàn thành: hậu vệ biên đã áp sát carrier đối phương ở biên trong khi
     phía xa vẫn che khoảng trống và hàng thủ đã dịch theo; khi bóng rời biên về trung
     lộ thì nhiệm vụ này kết thúc, về kèm khu vực.
   - ☐ THIẾU — BLANK: số người và cự ly cho trigger pressing theo biên (file 86:
     PR-1 thiếu số người và cự ly); trigger này là pressing tổ chức, không lấp lỗ hổng
     2 (counter-pressing sau mất bóng).
4. **Tiêu chí thành công đo được:** BLANK — chưa có metric cho "trigger pressing theo
   biên nổ ra". Cần đo: số lần bóng xuống biên dẫn tới hậu vệ biên áp sát thành công
   (carrier bị ép / mất bóng) so với số lần bóng xuống biên (chưa đo).
5. **Nguồn:** PR-1, file 87 (spec §3, file 86 mục H — một phần, chưa đủ thành pattern
   hoàn chỉnh); file 86 lỗ hổng 2 (counter-pressing vẫn mở — PR-1 không lấp).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 87, mức một phần).
7. **Map cơ chế engine:** spec §5 mode CONTAIN — liên quan vòng L7 (pressing gate,
   sau L6), chưa triển khai. Chưa map, bên engine quyết.

### T-80 — Pressing cao kèm người từ phát bóng lên: tuyến đầu + CB dâng kèm số 10

1. **Vai trò quanh carrier:** Toàn tuyến pressing cao, shape 4-2-3-1 gặp 4-2-3-1.
   Position + role (file 52, role đổi theo phase — từ vị trí tổ chức sang kèm người):
   tiền đạo + CAM kèm 2 CB đối phương; 2 cánh kèm 2 FB đối phương; 2 trụ kèm nhau;
   1 CB dâng lên kèm tiền vệ tấn công (số 10) đối phương. Carrier là thủ môn / trung vệ
   đối phương triển khai từ sân nhà.
2. **Nhiệm vụ:**
   - ☐ Tiền đạo + CAM mỗi người kèm một trung vệ đối phương, cắt đường chuyền ngắn
     giữa hai CB.
   - ☐ Hai cánh mỗi người kèm một hậu vệ biên đối phương, ép bóng không ra được biên
     ngắn.
   - ☐ Hai trụ kèm nhau; trung vệ dâng lên kèm số 10 đối phương, không để số 10 nhận
     bóng quay người giữa các tuyến.
   - ☐ Khi đối thủ thoát pressing thì chuyển theo PR-4 (T-82), không đuổi kèm người
     khắp sân.
3. **Conditions:**
   - Trigger kích hoạt: đối thủ phát bóng lên / triển khai từ sân nhà (thủ môn đối
     phương có bóng, chuẩn bị phát bóng lên hoặc triển khai ngắn) — quan sát được bằng
     tình huống phát bóng lên / bóng ở sân nhà đối phương.
   - Điều kiện hoàn thành: đối thủ không triển khai ngắn được từ sân nhà (phải phất dài
     hoặc mất bóng ở sân nhà); khi đối thủ triển khai thành công qua tuyến pressing thì
     nhiệm vụ này kết thúc, chuyển sang PR-4.
   - ☐ THIẾU — BLANK: cự ly kèm người bằng mét; tỉ lệ phát bóng lên bị ép thành bóng
     dài (chưa đo). Video tự nêu đa số đội không duy trì kèm người toàn sân cả trận
     (file 86) — PR-2 không lấp lỗ hổng 6.
4. **Tiêu chí thành công đo được:** BLANK — chưa có metric cho "pressing cao kèm người
   từ phát bóng lên thành công". Cần đo: tỉ lệ đối thủ thoát pressing kèm người bằng
   chuyền ngắn vs phất dài vs mất bóng, trên tổng số pha phát bóng lên (chưa đo).
5. **Nguồn:** PR-2, file 88 (spec §2.6, file 86 mục H); file 86 lỗ hổng 6 (pressing
   tầm cao liên tục cả trận vẫn mở).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 88).
7. **Map cơ chế engine:** spec §5 — chưa có mode pressing kèm người riêng trong 13
   mode; liên quan vòng L7 (pressing gate, sau L6), chưa triển khai. Chưa map, bên
   engine quyết.

### T-81 — Tiền đạo chạy cong ép bóng ra biên hoặc phất dài

1. **Vai trò quanh carrier:** Tiền đạo (position ST, line ATT trong 4-4-2 / 4-2-3-1),
   role presser chạy cong. Carrier là thủ môn / trung vệ đối phương đang triển khai
   từ sân nhà.
2. **Nhiệm vụ:**
   - ☐ Chạy cong (đường chạy vòng cung) chặn đường chuyền về trung vệ đối phương.
   - ☐ Ép thủ môn đối phương chỉ còn hai lựa chọn: chọn biên hoặc phất bóng dài.
   - ☐ Khi thủ môn chọn biên thì chuyển sang bẫy biên (T-75 / D2); khi thủ môn phất
     dài thì chuyển sang tranh bóng hai (GP-2, file 89 — săn bóng hai ở tuyến giữa).
3. **Conditions:**
   - Trigger kích hoạt: đối thủ triển khai từ thủ môn / trung vệ (thủ môn đối phương
     có bóng ở sân nhà, chuẩn bị chuyền lên) — quan sát được bằng vị trí thủ môn đối
     phương có bóng + trung vệ đối phương lùi nhận bóng.
   - Điều kiện hoàn thành: đường chuyền về trung vệ đã bị chặn bởi đường chạy cong;
     thủ môn đối phương đã chọn biên hoặc phất dài (quan sát được bằng hướng chuyền
     tiếp theo của thủ môn). Nếu thủ môn vẫn chuyền được về trung vệ thì đường chạy
     cong đã thất bại.
   - ☐ THIẾU — BLANK: góc cong / bán kính đường chạy (chỉ có hướng cong, không có số
     đo); tốc độ chạy cong (cần đo từ tracking thật).
4. **Tiêu chí thành công đo được:** BLANK — chưa có metric cho "chạy cong thành công".
   Cần đo: số lần thủ môn đối phương chọn biên / phất dài sau đường chạy cong, so với
   số lần chuyền được về trung vệ (chưa đo).
5. **Nguồn:** PR-3, file 88 (spec §2.6, file 86 mục H — pattern con của PR-2); GP-2,
   file 89 (tranh bóng hai sau bóng dài — chỉ nêu hướng chuyển, không phải nguồn của
   đường chạy cong).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 88).
7. **Map cơ chế engine:** spec §5 — chưa có mode chạy cong riêng trong 13 mode; gần
   CONTAIN nhất nhưng đường chạy cong là hành vi presser, không phải giữ shape. Chưa
   map, bên engine quyết.


### T-82 — Lùi về kèm khu vực 4-4-2 khi bị đối thủ vượt tuyến pressing

1. **Vai trò quanh carrier:** Toàn đội. Position theo phase (file 52 + file 55): từ
   shape pressing kèm người (4-2-3-1 / 4-2-4) chuyển về DEF 4 + MID 4 + ATT 2. Role
   của từng cầu thủ đổi theo phase: từ kèm người (man-marking) sang kèm khu vực
   (zonal) trong 4-4-2. Carrier là carrier đối phương đã vượt qua tuyến pressing.
2. **Nhiệm vụ:**
   - ☐ Ngay khi đối thủ triển khai thành công qua tuyến pressing, toàn đội bỏ kèm
     người, lùi về kèm khu vực 4-4-2.
   - ☐ Không đuổi theo người đã vượt qua mình khắp sân — về vị trí khu vực của mình
     trong 4-4-2.
   - ☐ Khi đã về 4-4-2 ổn định thì chuyển sang organised defence (§2.6 / T-73, T-76).
3. **Conditions:**
   - Trigger kích hoạt: đối thủ triển khai thành công qua tuyến pressing (bóng đã qua
     tuyến pressing đầu tiên của đội mình, carrier đối phương đã thoát kèm người) —
     quan sát được bằng vị trí bóng đã qua tuyến pressing + carrier đối phương không
     còn bị kèm sát.
   - Điều kiện hoàn thành: đội đã về 4-4-2 ổn định (DEF 4 + MID 4 + ATT 2, các tuyến
     giữ khoảng cách) trước khi đối thủ vào final-third; lý do chuyển ghi theo file 87
     §7: press không nổ / press thất bại.
   - ☐ THIẾU — BLANK: thời gian tối đa cho phép để lùi về 4-4-2; cự ly mét cho phép
     lệch khỏi vị trí khu vực (cần đo từ tracking thật).
4. **Tiêu chí thành công đo được:** V1 (% cầu thủ đứng yên theo phase); V12 (shape
   giữ ngoài 25 m — ngưỡng chốt BLANK). Thời gian lùi về 4-4-2 ổn định: BLANK, cần đo.
5. **Nguồn:** PR-4, file 88 (spec §2.5 + §2.6, file 86 mục H — pattern này đặt giới
   hạn cho PR-2: kèm người không phải trạng thái vĩnh viễn cả trận); file 87 §7 nhóm
   4 (press không nổ / press thất bại → lùi về giữ shape).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 88).
7. **Map cơ chế engine:** spec §5 mode CONTAIN + TRACK_BACK (chạy về giữ shape sau khi
   pressing thất bại). Lý do chuyển ghi theo file 87 §7. Chưa map ngưỡng thời gian —
   bên engine quyết.

### T-83 — Low block: nhân đôi / nhân ba cầu thủ đối phương ở half-space

1. **Vai trò quanh carrier:** Cầu thủ then chốt ở half-space + đồng đội hỗ trợ
   (position: hậu vệ / tiền vệ trong hàng thủ 4 hoặc 5 người giữ chặt giữa các tuyến;
   line DEF + MID trong low block). Role: người nhân đôi / nhân ba — cầu thủ đầu tiên
   áp sát carrier đối phương ở half-space, người thứ hai / thứ ba lập tức bọc và kẹp.
   Carrier là cầu thủ đối phương nhận bóng ở half-space.
2. **Nhiệm vụ:**
   - ☐ Bất kỳ cầu thủ đối phương nào ở half-space cũng lập tức bị nhân đôi, thậm chí
     nhân ba (hai / ba cầu thủ đội mình cùng áp vào).
   - ☐ Hàng thủ 4 hoặc 5 người giữ chặt giữa các tuyến trong khi nhân đôi diễn ra —
     không bỏ vị trí giữa các tuyến để chạy theo bóng.
   - ☐ Nhân đôi theo tình huống (bám theo pha chạy tùy tình huống), không phải kèm
     người cố định cả trận.
3. **Conditions:**
   - Trigger kích hoạt: đối phương chuyền ngược về trung vệ, hoặc đối phương bắt đầu
     dâng lên (đội đối phương dâng cao vào half-space) — quan sát được bằng hướng
     chuyền ngược về trung vệ đối phương, hoặc vị trí bóng tiến vào half-space.
   - Điều kiện hoàn thành: carrier đối phương ở half-space đã bị 2–3 cầu thủ đội mình
     vây (quan sát được bằng số người đội mình trong tầm gần carrier ở half-space);
     khi đối phương ra biên thì giữ block, không lao ra biên.
   - ☐ THIẾU — BLANK: số người chính thức tham gia nhân đôi / nhân ba và cự ly bằng
     mét (file 86: LD-1 vẫn thiếu số người chính thức và cự ly bằng mét).
4. **Tiêu chí thành công đo được:** BLANK — chưa có metric cho "nhân đôi half-space
   thành công". Cần đo: số lần đối phương ở half-space bị nhân đôi/nhân ba và mất bóng
   / chuyền ngược, so với số lần thoát nhân đôi (chưa đo).
5. **Nguồn:** LD-1, file 111 (spec §2.6, file 86 mục P — phía phòng ngự low block,
   KHÔNG phải phía phá low block; ví dụ Anh–Ghana, Bỉ–Iran, Uzbekistan–Bồ Đào Nha,
   Tây Ban Nha–Ả Rập Xê Út tại World Cup 2026); file 86 mục Q (LD-1 không lấp lỗ
   hổng 2 hay 3).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 111).
7. **Map cơ chế engine:** spec §5 mode CONTAIN — chưa có mode nhân đôi / nhân ba riêng
   trong 13 mode. Chưa map, bên engine quyết.

### T-84 — Low block: tiền đạo dịch chuyển chậm kèm bóng tiền vệ trụ đối phương, ép bóng ra biên

1. **Vai trò quanh carrier:** Tiền đạo cắm (position ST, line ATT trong low block),
   role: tiền đạo dịch chuyển chậm — di chuyển từ trung vệ này sang trung vệ kia của
   đối phương và kèm bóng tiền vệ trụ đối phương. Carrier là trung vệ / tiền vệ trụ
   đối phương đang triển khai từ sân nhà.
2. **Nhiệm vụ:**
   - ☐ Dịch chuyển chậm từ trung vệ này sang trung vệ kia của đối phương, theo hướng
     bóng, không lao vào tắc bóng.
   - ☐ Kèm bóng tiền vệ trụ đối phương (đứng ở hướng chuyền vào tiền vệ trụ) để ép
     bóng ra biên.
   - ☐ Khi đối phương ra biên thì giữ block, không lao ra biên theo bóng.
3. **Conditions:**
   - Trigger kích hoạt: đối phương chuyền ngược về trung vệ, hoặc đối phương bắt đầu
     dâng lên — quan sát được bằng hướng chuyền ngược về trung vệ đối phương (giống
     trigger LD-1, T-83).
   - Điều kiện hoàn thành: tiền vệ trụ đối phương đã bị kèm bóng (không nhận được
     chuyền từ trung vệ); bóng đã bị ép ra biên (quan sát được bằng hướng chuyền tiếp
     theo của đối phương ra biên). Nếu bóng vẫn vào được tiền vệ trụ thì nhiệm vụ này
     chưa hoàn thành.
   - ☐ THIẾU — BLANK: tốc độ dịch chuyển ("chậm" là bao nhiêu m/s); cự ly kèm bóng
     tiền vệ trụ (cần đo từ tracking thật).
4. **Tiêu chí thành công đo được:** BLANK — chưa có metric cho "kèm bóng tiền vệ trụ
   thành công". Cần đo: số lần bóng bị ép ra biên sau khi tiền đạo kèm bóng tiền vệ
   trụ, so với số lần bóng vào được tiền vệ trụ (chưa đo).
5. **Nguồn:** LD-1, file 111 (spec §2.6, file 86 mục P — cùng nguồn với T-83, vai trò
   khác trong cùng pattern: tiền đạo dịch chuyển + kèm bóng tiền vệ trụ).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 111).
7. **Map cơ chế engine:** spec §5 mode CONTAIN (giữ shape, dịch thành khối theo bóng).
   Chưa map tốc độ dịch chuyển — bên engine quyết.

### T-85 — TRÁNH: không để rest defence mỏng — 1 pivot trước hàng thủ + khoảng trống trả ngược (W-1)

1. **Vai trò quanh carrier:** Đây KHÔNG phải vai trò để làm theo — đây là nhiệm vụ
   KIỂM TRA / TRÁNH của toàn đội, đặc biệt hậu vệ biên dâng cao và tiền vệ phòng ngự
   bị kéo về phía bóng. Position liên quan: FB dâng cao (line ATT/MID) + pivot (DM)
   bị kéo về phía bóng + hàng thủ còn lại. Carrier là carrier đối phương ở rìa vòng
   cấm chuẩn bị trả ngược.
2. **Nhiệm vụ (dạng việc cần TRÁNH, kiểm tra sau mỗi đợt tấn công):**
   - ☐ KHÔNG để cấu trúc chỉ còn 1 tiền vệ phòng ngự trước hàng thủ trong khi hậu vệ
     biên đã dâng cao.
   - ☐ KHÔNG để khoảng trống ở rìa vòng cấm cho pha trả ngược của đối phương (kiểm tra
     RD-(b): có người ở làn sút / bọc lót hay không).
   - ☐ Khi phát hiện rest defence mỏng (RD-(a) đủ nhưng RD-(b) = 0–1), một cầu thủ phải
     lùi về lấp làn trả ngược trước khi đối phương dứt điểm.
3. **Conditions:**
   - Trigger kích hoạt: hậu vệ biên dâng cao + tiền vệ phòng ngự bị kéo về phía bóng
     (cả hai xảy ra cùng lúc) — quan sát được bằng vị trí FB đã qua line giữa sân +
     pivot đã rời vị trí trước hàng thủ, tiến về phía bóng.
   - Điều kiện hoàn thành (điều kiện TRÁNH được): khi kiểm tra RD-(a) + RD-(b)
     (spec §4.4) thì RD-(b) ≥ 2 — có người ở làn sút / bọc lót ở rìa vòng cấm; nếu
     RD-(b) = 0 thì cấu trúc đã rơi vào W-1, phải có người lùi về lấp ngay.
   - ☐ THIẾU — BLANK: ngưỡng xác suất thủng lưới từ trả ngược khi rest defence mỏng
     (spec §2.6 chỉ nêu "engine phải kiểm tra xác suất tăng" — chưa có số đo xác suất).
4. **Tiêu chí thành công đo được:** V4 (RD-(a) + RD-(b) tại thời điểm sút / presence).
   Số tham chiếu (không phải mục tiêu): file 89 ghi 8 bàn thua từ trả ngược trong 47
   bàn thua của đội trong video — đây là số của đội đó, không phải mục tiêu cho đội
   mình; tỉ lệ này chưa được dùng làm ngưỡng chốt.
5. **Nguồn:** W-1, file 89 (spec §2.6, file 86 mục H — pattern CẢNH BÁO, không phải
   giải pháp; không lấp lỗ hổng 1 rest defence); P2-3 (bài học: số đông goal-side ≠
   có cover ở làn sút — Liverpool ở bàn 1: ≥8 áo đỏ + GK nhưng 0 người ở làn sút tại
   thời điểm sút).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 89, mức pattern cảnh báo).
7. **Map cơ chế engine:** spec §5 mode REST_DEFENCE + ràng buộc §5.3 (rest defence tối
   thiểu phía sau bóng; W-1 là cảnh báo khi ràng buộc này bị phá). Ưu tiên §5.4: rest
   defence tối thiểu (1) thắng mọi nhu cầu dâng cao khác — thứ tự ưu tiên này là đề
   xuất của spec, chưa có dossier đo. Bên engine quyết.

### T-86 — Trung vệ đổi role thành hậu vệ trái tình huống khi đối thủ đổi hướng

1. **Vai trò quanh carrier:** Trung vệ lệch trái (position DC, line DEF trong 4-4-2),
   role đổi theo phase / theo tình huống (file 52: role đổi theo phase): từ trung vệ
   thành hậu vệ trái tình huống. Carrier là carrier đối phương ở biên trái / half-space
   trái sau khi đối thủ đổi hướng tấn công.
2. **Nhiệm vụ:**
   - ☐ Khi đối thủ đổi hướng tấn công sang biên trái, trung vệ dạt sang biên trái,
     đảm nhận role hậu vệ trái tình huống (chắn biên trái, kèm người ở biên trái).
   - ☐ Trong khi trung vệ dạt biên, đồng đội còn lại trong hàng thủ phải lấp khoảng
     trống trung tâm mà trung vệ vừa bỏ lại (bọc lót trung lộ).
   - ☐ Khi bóng về trung lộ thì trung vệ về vị trí trung tâm, trả role hậu vệ trái
     tình huống lại cho hậu vệ biên.
3. **Conditions:**
   - Trigger kích hoạt: đối thủ đổi hướng tấn công sang biên trái (bóng được chuyển
     hướng từ phía phải / trung lộ sang biên trái) — quan sát được bằng hướng chuyền
     đổi cánh sang biên trái + carrier đối phương xuất hiện ở biên trái.
   - Điều kiện hoàn thành: trung vệ đã ở vị trí hậu vệ trái (chắn được biên trái, đối
     mặt carrier đối phương ở biên); khoảng trống trung tâm đã có người lấp; khi bóng
     về trung lộ thì trung vệ đã về vị trí trung tâm.
   - ☐ THIẾU — BLANK: cự ly dạt biên (bao xa thì tính là đã thành hậu vệ trái tình
     huống); ai là người lấp trung tâm khi CB dạt ra (chưa ghi rõ trong nguồn).
4. **Tiêu chí thành công đo được:** BLANK — chưa có metric cho "CB thành LB tình huống
   thành công". Cần đo: số lần đối thủ đổi hướng sang biên trái và bị chặn / ép chuyền
   ngược, so với số lần khai thác được khoảng trống trung tâm do CB bỏ lại (chưa đo).
5. **Nguồn:** C7, file 79 (spec §2.6, file 86 mục C).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 79).
7. **Map cơ chế engine:** spec §5 — chưa có mode đổi role CB→LB riêng trong 13 mode;
   gần CONTAIN + COVER (giữ shape + bọc lót). Chưa map, bên engine quyết.


### T-87 — Jockey: hậu vệ lùi theo carrier đối phương thay vì lao vào tắc bóng

1. **Vai trò quanh carrier:** Hậu vệ gần nhất đối mặt carrier đối phương (position
   theo phase trong line DEF/MID của 4-4-2). Role: jockey — lùi theo carrier, giữ
   khoảng cách, không lao vào tắc bóng. Đây là mode thường gặp nhất ở trận thật.
2. **Nhiệm vụ:**
   - ☐ Lùi theo carrier đối phương khi carrier tiến về phía mình, giữ khoảng cách,
     không lao vào tắc bóng ngay.
   - ☐ Giảm tốc + hạ trọng tâm khi tới gần carrier (deceleration khi áp sát —
     movement-mu-bou OP-1, OP-3), không giữ nguyên tốc độ tới lúc chạm người.
   - ☐ Chờ carrier lộ bóng / mắc sai lầm rồi mới chuyển sang áp vào / tắc bóng; nếu
     carrier chưa lộ bóng thì tiếp tục jockey.
3. **Conditions:**
   - Trigger kích hoạt: carrier đối phương tiến về phía hậu vệ, carrier chưa lộ bóng
     (còn che bóng tốt) — quan sát được bằng hướng di chuyển của carrier về phía hậu
     vệ + bóng còn sát chân / được che bằng thân người.
   - Điều kiện hoàn thành: hậu vệ vẫn giữ được khoảng cách với carrier (không bị vượt
     qua) trong khi lùi theo; vận tốc đóng trung bình 0,16 m/s (số đo tracking thật —
     không phải tham số chốt cho engine). Khi carrier lộ bóng (chạm dài, quay lưng, hết
     đường) thì chuyển sang áp vào — nhưng trigger "lộ bóng" vẫn BLANK ở mức đo (C4
     cắt cảnh trước khi khoảnh khắc này xảy ra).
   - ☐ THIẾU — BLANK: khoảng cách jockey bằng mét (bao xa thì tính là đang jockey);
     ngưỡng chính xác "bao nhiêu % jockey là đủ" vẫn BLANK — cần đo từ tracking thật
     trước khi khóa.
4. **Tiêu chí thành công đo được:** V5 (% episode jockey vs lao vào: tỉ lệ jockey gần
   số thật 41% episode, vận tốc đóng 0,16 m/s); V6 (tỉ lệ quãng đường trong bán kính
   press gần số thật 14,8% — hiện engine 38%, gấp 2,6 lần).
5. **Nguồn:** spec §4.1 mode 1 (jockey) + §1.4 (số đo tracking thật: 41% episode,
   0,16 m/s); spec §4.5 (carrier chưa lộ bóng → jockey / back-pressure); movement-mu-bou
   OP-1, OP-3 (deceleration khi áp sát); pass3-C4 (presser chờ sai lầm thay vì tắc ngay
   khi carrier còn che bóng tốt).
6. **Trạng thái:** PROVISIONAL (1 nguồn đo: tracking thật trong spec §1.4/§4.1 — số đo
   thật, chưa phải tham số chốt cho engine).
7. **Map cơ chế engine:** spec §5 mode JOCKEY (lùi theo carrier đối phương, giữ khoảng
   cách). Liên quan vòng L7 (pressing gate — giảm tỉ lệ "lao vào bóng", tăng tỉ lệ
   jockey / giữ shape), chưa triển khai. Cần thêm trạng thái deceleration + mất thăng
   bằng / hồi phục 1–2 nhịp (spec §5.5, movement-mu-bou G2-A) — bên engine quyết.

### T-88 — Back-pressure pursuit: presser bám sau lưng / bên carrier đối phương

1. **Vai trò quanh carrier:** Presser bám sau lưng / bên carrier đối phương (position
   theo phase, thường là tiền vệ / hậu vệ đã ở sau lưng carrier sau khi carrier quay
   lưng). Role: back-pressure — giữ carrier trong tầm kiểm soát, chờ carrier lộ bóng.
   Không phải role tắc bóng ngay.
2. **Nhiệm vụ:**
   - ☐ Bám sát sau lưng / bên carrier đối phương trong nhiều frame liên tiếp (ngưỡng
     đề xuất P2-4: ≥3 frame cận liên tiếp mới ghi là episode back-pressure).
   - ☐ Giữ carrier lại, không để carrier quay người / tăng tốc thoát — nhưng KHÔNG kỳ
     vọng tự thắng bóng: dispossession trong episode T2 = 0, back-pressure chỉ giữ
     carrier lại.
   - ☐ Khi carrier lộ bóng thì chuyển sang tắc bóng (bước tiếp theo mà back-pressure
     chuẩn bị là TACKLE — nhưng khoảnh khắc này chưa quan sát được trong C4 do cắt
     cảnh, trigger "lộ bóng" vẫn BLANK ở mức đo).
3. **Conditions:**
   - Trigger kích hoạt: trigger BLANK — cần đo. Chuỗi quan sát được bắt đầu khi presser
     đã ở sau lưng carrier (P2-4 §2: "chuỗi bắt đầu khi presser đã ở sau lưng"); carrier
     nhận bóng từ đâu = BLANK; không thấy tín hiệu khởi phát của back-pressure.
   - Điều kiện hoàn thành: presser bám sau lưng / bên carrier ≥3 frame cận liên tiếp
     (ngưỡng đề xuất P2-4, chưa phải ngưỡng chốt); presser thứ hai kẹp = 0 trong
     episode (nếu có người thứ hai cùng kẹp thì đó là T5, không phải T2); kết cục cuối
     = UNKNOWN nếu chuỗi kết thúc do cắt cảnh.
   - ☐ THIẾU — BLANK: khoảng cách presser–carrier bằng mét ("sát sau lưng" chỉ là mức
     định tính "1 thân người", không phải số mét); trigger khởi phát back-pressure.
4. **Tiêu chí thành công đo được:** V5 (% episode jockey vs lao vào — back-pressure là
   một dạng của nhóm "không lao vào ngay"). Cờ theo file 54: kỳ vọng của back-pressure
   là GIỮ carrier lại (không phải đoạt bóng) — vì vậy episode T2 có dispossession = 0
   vẫn SUCCESS ở cờ giữ chân, FAILED nếu carrier thoát và tiến triển. Chưa có ngưỡng
   số cho "giữ được bao lâu thì tính là thành công" — BLANK.
5. **Nguồn:** T2, P2-4 (1 episode: City presser bám carrier Liverpool #22 — tên BLANK —
   qua 5 frame cận f2398–f2402, dispossession = 0, survival ≥5 frame) + pass3-C4
   (1 episode chi tiết 5fps; carrier #22 thắng nhịp 1v1 bằng thân người, xoay thoát ở
   2401.2–2401.4, presser chới với / mất thăng bằng và tụt lại sau); spec §3 (bảng tra
   cứu T2) + §4.1 mode 2 + §4.5.
6. **Trạng thái:** PROVISIONAL (2 nguồn: P2-4 + pass3-C4).
7. **Map cơ chế engine:** spec §5 mode BACK_PRESSURE (bám sau lưng / bên carrier đối
   phương). Liên quan vòng L7 (pressing gate), chưa triển khai. Cần trạng thái mất thăng
   bằng / hồi phục của presser khi bị xoay thoát (spec §5.5, G2-A) — bên engine quyết.

### T-89 — Approach thăm dò rồi lùi về goal-side giữ shape (T1)

1. **Vai trò quanh carrier:** Hậu vệ tiếp cận từ một phía (position theo phase trong
   line DEF/MID của 4-4-2), role: approach thăm dò — bước đo, không phải cam kết press.
   Phần còn lại của đội giữ shape trong khi một người approach.
2. **Nhiệm vụ:**
   - ☐ Tiếp cận carrier đối phương / cụm đối phương từ một phía duy nhất, trong ≥2
     frame rộng liên tiếp (ngưỡng đề xuất P2-4).
   - ☐ Khi đối phương tiến lên mà approach không thành press, LÙI VỀ goal-side giữ
     shape — bước tiếp theo mà approach chuẩn bị là RETREAT về shape, không phải TACKLE.
   - ☐ Không lao vào tắc bóng chỉ vì đã approach — approach là bước thăm dò, không
     phải cam kết press.
3. **Conditions:**
   - Trigger kích hoạt: trigger BLANK — cần đo. P2-4 §2: "không thấy tín hiệu khởi
     phát" của T1 (bóng không phân giải chắc ở f1500–f1502); T1 ở giữa sân là
     counter-example cho mẫu đơn giản "giữa sân = 0 tiếp cận" — khoảng cách tới cầu môn
     một mình không đủ làm ngưỡng trigger; ngưỡng thật (hướng mặt carrier? vị trí bóng
     theo chiều ngang? số người đã dâng?) vẫn BLANK.
   - Điều kiện hoàn thành: approach diễn ra từ một phía duy nhất, phần còn lại giữ
     shape (clamp = 0 — không có người thứ hai cùng kẹp); sau approach, cầu thủ đã lùi
     về goal-side khi đối phương tiến lên (quan sát được bằng vị trí lùi về phía cầu
     môn mình); lý do chuyển ghi theo file 87 §7: đổi vùng + press không nổ.
   - ☐ THIẾU — BLANK: trigger khởi phát approach; khoảng cách approach bằng mét.
4. **Tiêu chí thành công đo được:** BLANK — chưa có metric cho "approach rồi retreat
   thành công". Cần đo: số lần approach rồi lùi về goal-side mà shape còn nguyên (không
   bị vượt qua trong lúc lùi), so với số lần approach dẫn tới bị vượt qua (chưa đo).
5. **Nguồn:** T1, P2-4 (1 episode: Liverpool approach ở f1500–f1502, sau đó lùi về
   goal-side khi City tiến lên, f1504–f1508); spec §3 (bảng tra cứu T1) + §4.1 mode 3
   + §4.5 (đối phương tiến lên, approach không thành press → lùi về goal-side giữ shape).
6. **Trạng thái:** PROVISIONAL (1 nguồn: P2-4, 1 episode).
7. **Map cơ chế engine:** spec §5 — chưa có mode riêng cho approach thăm dò trong 13
   mode (gần JOCKEY nhất nhưng approach là bước thăm dò rồi RETREAT, không phải jockey
   lùi theo liên tục). Chưa map, bên engine quyết.

### T-90 — Giữ shape goal-side: khép vào từ goal-side trong khi cụm vẫn nén (T3 / CONTAIN)

1. **Vai trò quanh carrier:** Hậu vệ đã đứng phía goal-side (position theo phase trong
   line DEF/MID của 4-4-2, giữa bóng và cầu môn mình), role: containment — khép vào
   carrier đối phương từ phía goal-side trong khi cụm vẫn nén. Bảo vệ cầu môn là ưu
   tiên trên cướp bóng.
2. **Nhiệm vụ:**
   - ☐ Đứng giữa bóng và cầu môn mình (goal-side), khép gần carrier đối phương nhưng
     KHÔNG rời cụm / block của đội mình.
   - ☐ Dịch thành khối theo bóng khi bóng dịch ngang / về giữa sân; giữ shape mà KHÔNG
     press-out — containment giữ nguyên 11 giây không press-out là hành vi đã quan sát
     được (Liverpool containment f300–f310; City deep block f5395–f5405).
   - ☐ KHÔNG press-out / swarm khi bóng ở final-third / gần arc: presence không phải
     press — bóng ở vùng arc chỉ cho ra goal-side shape + khép nhẹ, không cho ra
     press-out hay swarm.
3. **Conditions:**
   - Trigger kích hoạt: trigger BLANK — cần đo. P2-4 §2: "carrier tiến vào arc" chỉ là
     lãnh thổ, không phải tín hiệu trigger đã chứng minh; không thấy tín hiệu khởi phát
     của T3. Ghi presence ở mức lãnh thổ, không nâng thành episode press.
   - Điều kiện hoàn thành: hậu vệ xuất phát từ vị trí goal-side, khép gần carrier trong
     khi cụm vẫn nén goal-side; press-out count = 0 trong episode; khi bóng rời vùng
     arc / final-third thì cụm vẫn giữ nguyên shape goal-side.
   - ☐ THIẾU — BLANK: khoảng cách khép vào bằng mét; thời gian tối đa giữ containment
     không press-out (đã quan sát 11 giây / 11 frame, chưa phải ngưỡng chốt).
4. **Tiêu chí thành công đo được:** V6 (tỉ lệ quãng đường trong bán kính press gần số
   thật 14,8% — hiện engine 38%, gấp 2,6 lần); V12 (shape giữ ngoài 25 m — ngưỡng chốt
   BLANK); V11 (số lần press-out / swarm sinh ra ngoài mẫu trận thật: T6 = 0 ca trong
   90 frame rộng P2-4 + mọi cửa sổ âm tính pass 1 — engine sinh T6 mà không có trigger
   đo được thì đó là hành vi giả định, phải ghi rõ).
5. **Nguồn:** T3, P2-4 (3 episode: City khép vào carrier đỏ f904–f905, cụm vẫn nén gần
   arc; City khép gần vùng arc f638, Liverpool tấn công cầu môn City; Liverpool khép
   gần vùng arc f4712, City tấn công cầu môn Liverpool) + P2-4 §4 (cửa sổ âm tính:
   containment f300–f310 giữ 11 giây không press-out; City deep block f5395–f5405);
   spec §3 (bảng tra cứu T3) + §4.3 (giữ shape goal-side, presence ≠ press, gesture ≠
   trigger) + §4.5 (bóng ở final-third / gần arc → goal-side shape + T3 khép nhẹ,
   không press-out).
6. **Trạng thái:** PROVISIONAL (1 nguồn: P2-4, 3 episode).
7. **Map cơ chế engine:** spec §5 mode CONTAIN (giữ shape goal-side, dịch thành khối
   theo bóng). Liên quan vòng L7 (pressing gate — giảm tỉ lệ lao vào bóng, tăng tỉ lệ
   giữ shape), chưa triển khai. Chưa map ngưỡng cự ly / thời gian — bên engine quyết.

---

## Tổng kết file

- Tổng số đầu mục: 18 (T-73 tới T-90, liên tục, không trùng, không độn), tất cả thuộc
  phase ORGANISED DEFENCE.
- Trạng thái: 18 PROVISIONAL, 0 BLANK. Không có đầu mục nào ở trạng thái BLANK vì mỗi
  đầu mục đều gắn với ít nhất một pattern / hành vi quan sát được có nguồn. Các BLANK
  nằm BÊN TRONG từng đầu mục (trigger chưa biết, cự ly mét, tốc độ, ngưỡng, metric
  chưa đo) — ghi rõ ở khối Conditions và khối Tiêu chí, không bịa để lấp.
- Phân bổ nguồn: D1 (T-73, T-74), D2 (T-75), D3 (T-76), D4 (T-77), D5 (T-78), PR-1
  (T-79), PR-2 (T-80), PR-3 (T-81), PR-4 (T-82), LD-1 (T-83, T-84), W-1 (T-85, dạng
  việc cần TRÁNH), C7 (T-86), spec §4 / P2-4 (T-87 jockey, T-88 back-pressure T2,
  T-89 approach T1, T-90 goal-side T3/CONTAIN).
- Trigger BLANK (ghi rõ "trigger BLANK — cần đo" trong Conditions): T-88 (back-pressure),
  T-89 (approach T1), T-90 (khép vào T3). Các trigger còn lại đều ghi rõ trigger + cách
  quan sát được; trigger "lộ bóng" (chuyển jockey/back-pressure sang tắc bóng) vẫn BLANK
  ở mức đo (spec §4.5, C4 cắt cảnh).
- Không có đầu mục nào trình bày dossier INCONCLUSIVE như đã chốt; không có pattern 1 lần
  nào được nâng thành luật chung.
- Câu hỏi chuyển ba / bên engine (không tự quyết trong file này): ngưỡng 5 m của file 34
  (coordinated press) có giữ không hay đổi sang ngưỡng định tính (P2-4 §10 Q3); T5/T6 có
  đưa vào engine dưới dạng hành vi giả định không hay chờ ca dương (P2-4 §10 Q2); có mở
  clip liên tục để tìm nguyên nhân trigger pressing T1–T6 không (P2-4 §10 Q1).
