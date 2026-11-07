# Phase 2 — PROGRESSION: 14 đầu mục thông tin chiến thuật off-ball (T-17 → T-30)

☐ Not done, PROVISIONAL, chưa qua LAP-10X, chưa qua QC độc lập, chưa được ba duyệt.

Phase: PROGRESSION — giữa sân → final-third, shape 3-2-5 (file 55: progression → 3-2-5, cùng mapping build-up).
Phạm vi: chỉ phase PROGRESSION. Các đầu mục T-01 → T-16 (build-up) và T-31 trở đi (final-third / transition / defence) không thuộc file này.
Nguồn chính: `off-ball-movement-around-carrier-spec.md` (§2.2 progression, §3 cơ chế C1/C3/C6/B2/B5, §5 13 mode, §6 V1–V12, §7 BLANK) + `86-pattern-index.md` (pattern C1, C3, C6, B2, B5) + file 55 (shape theo phase), file 52 (position ≠ role), file 53 (liberation theo tình huống), file 54 (cờ chỉ gắn khi có kỳ vọng), file 61 (một chuyền = một class), file 87 (Luật 1: mỗi đội đọc state của chính mình; §7: mỗi lần đổi mode phải ghi lý do chuyển).

Quy tắc đọc file này (kế thừa từ spec):
- Mọi claim đều ghi nguồn. Không bịa số, không bịa tên cầu thủ / đội / trận.
- Pattern chỉ là PROVISIONAL, single-source trừ khi ghi rõ có thêm nguồn — không nâng thành luật chung.
- Thiếu thì BLANK. Engine không được bịa tham số để lấp BLANK (spec §7).
- Dossier INCONCLUSIVE nào cũng được trình bày đúng trạng thái của nó, không ghi như đã chốt.
- Lưu ý tránh nhầm số hiệu: "T-17 → T-30" trong file này là ID đầu mục off-ball. "T11, T12, T14, T17, T19, T20" trong khối Tiêu chí là mã metric của file 39 (ví dụ file 39 T11 = progPass/90) — hai hệ số khác nhau, ghi rõ "file 39" mỗi lần trích.

Format mỗi đầu mục (đúng format ba chốt, siết theo R-T1 — yêu cầu từ bên engine):
1. Vai trò quanh carrier (position + role theo file 52; role đổi theo phase thì ghi rõ).
2. Nhiệm vụ (dạng to-do ☐).
3. Conditions — dòng đầu tiên luôn là trigger kích hoạt riêng một dòng (trigger là gì, quan sát được bằng gì), rồi mới tới điều kiện hoàn thành; trigger chưa biết thì ghi rõ "trigger BLANK — cần đo".
4. Tiêu chí thành công đo được (dạng V1–V12 trong spec §6, hoặc metric file 39 / class file 61; không có thì ghi BLANK).
5. Nguồn (số file dossier / pattern / spec cụ thể).
6. Trạng thái — ghi rõ ràng một trong hai: "PROVISIONAL (mấy nguồn: ...)" hoặc "BLANK".
7. Map cơ chế engine (spec §5 — 13 mode — hoặc L5c / L6 / L7 / L9; không chắc thì ghi "chưa map, bên engine quyết").

Ghi chú map engine chung: M1/M2 (module chạy đón) không có trong các nguồn đã đọc cho file này nên không map cụ thể ở từng mục — bên engine quyết. L9 Inspire (đồng đội phản ứng theo playstyle/role của carrier) chưa có cơ chế nào trong 14 mục này map trực tiếp được — không ép map.

---

### T-17 — Carrier ở biên chạm đầu tiên hướng vào trong khi bị áp sát (C1)

1. **Vai trò quanh carrier:** Carrier chính là winger / tiền đạo cánh ở biên (position LW/RW theo file 52; trong phase progression, position LW/RW mang role winger — role theo phase, không phải role cố định). Đây là vai trò carrier, không phải vai trò hỗ trợ — các vai trò xung quanh carrier trong cùng tình huống này là T-18 (support giữa sân) và T-27 (support gần).
2. **Nhiệm vụ:**
   - ☐ Nhận bóng ở biên trong tư thế đã xoay sẵn hướng vào trung tâm (không nhận bóng quay lưng ra biên rồi mới xử lý).
   - ☐ Chạm bóng đầu tiên hướng vào trung tâm thay vì chuyền ngược ngay về phía sau.
   - ☐ Sau chạm đầu tiên, giữ bóng đủ một nhịp để support giữa sân (T-18) di chuyển vào vị trí nhận bóng hướng vào trong đó.
3. **Conditions:**
   - Trigger kích hoạt: carrier bị áp sát ở biên (đối phương gần nhất ≤ 3 m lúc nhận bóng — chuẩn underPressure file 61; quan sát được bằng khoảng cách đối phương gần nhất tới carrier trong tracking/event log).
   - Điều kiện hoàn thành: chạm đầu tiên đưa bóng vào hướng trung lộ (attackX tăng hoặc y tiến về trung tâm, |y − 34| giảm — hướng đo được từ tracking; ngưỡng mét cụ thể ☐ THIẾU — BLANK, cần đo: chạm đầu tiên phải tiến vào trong bao nhiêu mét thì tính là "hướng vào trong"); carrier không chuyền ngược ngay trong nhịp đầu tiên; support giữa sân đã ở vị trí nhận bóng hướng vào trong đó (xem T-18).
4. **Tiêu chí thành công đo được:** V2 (% receiver đứng yên — áp cho người nhận ở trung lộ sau chạm này, mục tiêu gần số thật 17,1%); class chuyền sau chạm đầu tiên thuộc file 61 PROGRESSION (advancing, vùng mid) hoặc FINAL-THIRD thay vì ESCAPE / CIRCULATION; file 39 T19 centreProgShare (progPass qua trung lộ |y − 34| ≤ 15 / T11) tăng ở các đợt có C1. Ngưỡng tỉ lệ cụ thể cho từng tiêu chí: BLANK — cần đo từ trận thật trước khi chốt.
5. **Nguồn:** spec §2.2 (C1), spec §3 bảng cơ chế C1; file 77 (nguồn gốc pattern C1); file 86 mục C (C1).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 77).
7. **Map cơ chế engine:** spec §5.2 — carrier không mang mode không bóng; hành vi này thuộc logic carrier (chạm đầu tiên + hướng thân độc lập với hướng di chuyển, spec §1.1/§5.5: 3 hướng độc lập). Các mode không bóng liên quan: SUPPORT (T-18). Chưa map M1/M2 — bên engine quyết.

---

### T-18 — Support giữa sân di chuyển vào vị trí nhận bóng hướng vào trong (đồng đội của C1)

1. **Vai trò quanh carrier:** Support gần ở trung lộ (position MC/AMC theo file 52; trong phase progression, position MC/AMC mang role support — tiền vệ trung tâm / số 10 làm option nhận bóng hướng vào trong). Role này đổi theo phase: cùng một position MC, ở build-up mang role lùi sâu / pivot, ở progression mang role support nhận bóng hướng vào trong (file 55: role đổi theo phase).
2. **Nhiệm vụ:**
   - ☐ Khi carrier ở biên bị áp sát (trigger T-17), di chuyển vào vị trí nhận bóng trên hướng carrier chạm vào trong — không đứng chờ ở vị trí cũ.
   - ☐ Tạo option nhận bóng ngắn an toàn ở trung lộ để carrier có đường thoát khi bị áp sát (tam giác chuyền, xem T-27).
   - ☐ Giữ khoảng cách tối thiểu với đồng đội gần nhất — không chạy vào cùng lane với support khác (spec §5.3 ràng buộc 2).
3. **Conditions:**
   - Trigger kích hoạt: carrier bị áp sát ở biên và chuẩn bị chạm đầu tiên hướng vào trong (quan sát được bằng: carrier ở biên + đối phương gần nhất ≤ 3 m + hướng thân carrier xoay vào trong; tín hiệu "chuẩn bị chạm vào trong" là suy từ hướng thân, chưa phải tín hiệu đo trực tiếp — ghi rõ là suy luận từ hướng thân, không phải trigger đã đo).
   - Điều kiện hoàn thành: support đã ở vị trí nhận được chuyền hướng vào trong từ carrier trước khi carrier hết nhịp giữ bóng đầu tiên; vị trí nhận bóng nằm trên hướng chạm vào trong của carrier; cự ly support–carrier ☐ THIẾU — BLANK, cần đo (spec §7.1: mọi cự ly mét cho support gần đều BLANK — support gần cách carrier bao xa là chưa chốt).
4. **Tiêu chí thành công đo được:** V3 (tam giác hỗ trợ quanh carrier có tồn tại không — có / không theo tick, ở phase progression); V2 (% receiver đứng yên — support này chính là receiver, mục tiêu gần số thật 17,1%); file 61 class PROGRESSION cho chuyền carrier → support (advancing, vùng mid). Ngưỡng tỉ lệ V3 cụ thể: BLANK (spec §6 V3: tỉ lệ cụ thể BLANK — cần đo từ trận thật trước khi chốt ngưỡng).
5. **Nguồn:** spec §2.2 (C1: "đồng đội giữa sân phải di chuyển vào vị trí nhận bóng hướng vào trong đó"); spec §1.2 (support gần); file 77 (C1); file 86 mục C (C1).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 77 — qua spec §2.2; phần "đồng đội giữa sân di chuyển" là hệ quả của C1 trong spec, không phải pattern độc lập có nguồn riêng).
7. **Map cơ chế engine:** spec §5.2 mode SUPPORT (di chuyển tới vị trí tạo tam giác chuyền quanh carrier). Liên quan L5c (receiver chạy đón — support chạy đón bóng thay vì đứng chờ; xem MEMORY: L5c đã triển khai, receiver đứng yên còn 24,6% so với thật 17,1%). Chưa map M1/M2 — bên engine quyết.

---

### T-19 — Runner chạy chiều sâu sau eye contact với người chuyền (C3)

1. **Vai trò quanh carrier:** Runner in behind (position ST/LW/RW theo file 52; trong phase progression, position tiền đạo / tiền đạo cánh mang role runner — chạy sau lưng hàng thủ đối phương). Role này đổi theo phase: cùng position ST, ở build-up có thể mang role pin / làm tường, ở progression mang role runner in behind.
2. **Nhiệm vụ:**
   - ☐ Giao tiếp bằng mắt (eye contact) với người chuyền trước khi chạy — nhìn nhau để thống nhất thời điểm.
   - ☐ Ngay sau eye contact, chạy chiều sâu sau lưng hàng thủ đối phương (chạy chéo — xem T-20 cho phần chạy chéo tránh việt vị).
   - ☐ Chạy để tạo option chuyền xuyên / chuyền chiều sâu, đồng thời kéo giãn hàng thủ — không chạy vào vị trí việt vị (spec §5.3 ràng buộc 1).
   - ☐ Khi carrier chọn chuyền khác, dừng chạy chiều sâu và đổi sang recycle / giữ width, ghi lý do đổi mode theo file 87 §7.
3. **Conditions:**
   - Trigger kích hoạt: eye contact giữa người chuyền và runner (quan sát được bằng: hướng đầu của người chuyền và runner hướng về nhau trong cùng cửa sổ frame — hướng đầu độc lập với hướng thân và hướng di chuyển theo spec §1.1; cự ly eye contact bao xa thì tính là đã giao tiếp bằng mắt: ☐ THIẾU — BLANK, cần đo; thời gian nhìn nhau bao lâu thì tính: ☐ THIẾU — BLANK, cần đo — spec §2.2 và §7.2 đều ghi BLANK).
   - Điều kiện hoàn thành: runner bắt đầu chạy chiều sâu trong cửa sổ N tick sau eye contact (N = ☐ THIẾU — BLANK, cần đo — spec §6 V7: N = BLANK); runner không việt vị tại thời điểm bóng được chuyền đi; runner tạo được góc nhận chuyền xuyên (kênh chuyền từ người chuyền tới runner không bị chặn bởi hậu vệ đối phương — điều kiện "không bị chặn" đo bằng vị trí hậu vệ trên đường chuyền, ngưỡng cụ thể BLANK).
4. **Tiêu chí thành công đo được:** V7 (số lần chạy chiều sâu sau eye contact — đếm số lần runner chạy in behind trong vòng N tick sau eye contact; mục tiêu: có chạy sau eye contact; N hiện BLANK); V2 (% receiver đứng yên — runner là receiver, mục tiêu gần số thật 17,1%); file 61 class PROGRESSION hoặc FINAL-THIRD cho chuyền xuyên tới runner (advancing + lineBroken theo file 54 — cờ lineBroken là cờ thành phần). Tốc độ chạy chiều sâu (m/s): BLANK (spec §2.2: tốc độ chạy chiều sâu BLANK).
5. **Nguồn:** spec §2.2 (C3), spec §3 bảng cơ chế C3, spec §6 V7; file 77 (nguồn gốc pattern C3); file 86 mục C (C3).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 77).
7. **Map cơ chế engine:** spec §5.2 mode RUN_IN_BEHIND. Liên quan L5c (receiver chạy đón) và L6 (việt vị deterministic — kiểm tra việt vị trước khi cho runner chạy, spec §5.3 ràng buộc 1). Chưa map M1/M2 — bên engine quyết.

---

### T-20 — Runner chạy chéo để tránh việt vị và tạo góc tăng tốc (phần chạy chéo của C3)

1. **Vai trò quanh carrier:** Runner in behind — cùng vai trò với T-19 nhưng tách riêng nhiệm vụ chạy chéo (position ST/LW/RW; role runner trong phase progression). T-19 là "khi nào chạy" (sau eye contact); T-20 là "chạy theo hướng nào" (chéo, tránh việt vị).
2. **Nhiệm vụ:**
   - ☐ Chạy chéo (không chạy thẳng dọc biên / thẳng lên) để giữ mình ở phía sau bóng / ngang hàng hậu vệ cuối cùng, tránh việt vị.
   - ☐ Tạo góc tăng tốc: đường chạy chéo mở ra góc để runner tăng tốc nhận bóng mà không phải chạy cắt qua người hậu vệ đối phương.
   - ☐ Khi bóng được chuyền đi, trở thành receiver và nhận bóng ở vị trí đã chạy chéo tới; khi carrier chọn chuyền khác, dừng và đổi sang recycle / giữ width, ghi lý do đổi mode theo file 87 §7.
3. **Conditions:**
   - Trigger kích hoạt: eye contact đã xảy ra (như T-19) VÀ runner đang ở vị trí có nguy cơ việt vị nếu chạy thẳng (quan sát được bằng: vị trí runner so với bóng và hậu vệ cuối cùng đối phương trong tracking — runner ngang / trước hậu vệ cuối cùng thì chạy thẳng sẽ việt vị; ngưỡng "ngang" đo bằng tọa độ, không có số mét dung sai trong nguồn).
   - Điều kiện hoàn thành: đường chạy của runner là chéo (có thành phần di chuyển vào trong / ra ngoài theo trục y, không chỉ tiến dọc trục x — hướng chéo có trong nguồn, góc chéo cụ thể: ☐ THIẾU — BLANK, cần đo, spec §2.2: "góc chạy chéo tránh việt vị (BLANK, chỉ có hướng chéo)"); runner không việt vị tại thời điểm bóng được chuyền đi; runner nhận được bóng hoặc kéo được hậu vệ đối phương dịch chuyển theo đường chéo của mình (kéo giãn hàng thủ — đo bằng dịch chuyển của hậu vệ đối phương, ngưỡng BLANK).
4. **Tiêu chí thành công đo được:** V7 (số lần chạy chiều sâu sau eye contact — áp cho cả phần chạy chéo, vì V7 đếm lần chạy in behind); V1 (% cầu thủ đứng yên theo phase progression, mục tiêu gần số thật 7,5%); cờ file 54: runner kỳ vọng nhận được chuyền xuyên (expectation ghi trước) — cờ success chỉ gắn khi outcome đạt expectation đó, không có expectation ghi trước thì cờ = BLANK. Góc chạy chéo tối ưu: BLANK.
5. **Nguồn:** spec §2.2 (C3: "chạy chéo để tránh việt vị và tạo góc tăng tốc"), spec §3 bảng cơ chế C3, spec §5.3 ràng buộc 1 (không việt vị); file 77 (C3); file 86 mục C (C3).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 77 — riêng phần góc chéo là BLANK trong chính nguồn đó).
7. **Map cơ chế engine:** spec §5.2 mode RUN_IN_BEHIND (phần hướng chạy). Liên quan L6 (việt vị deterministic — engine phải kiểm tra việt vị trước khi cho runner chạy, spec §5.3 ràng buộc 1; L6 đang soạn song song theo MEMORY, chưa triển khai xong). Chưa map M1/M2 — bên engine quyết.

---

### T-21 — Hậu vệ biên bó vào trong chiếm hành lang trong (C6)

1. **Vai trò quanh carrier:** Hậu vệ biên bó trong — inverted fullback (position RB/LB theo file 52; trong phase progression, position RB/LB mang role inverted — bó vào chiếm hành lang trong, làm thêm người giữa sân — thay vì role winger / bám biên ở phase tấn công tổ chức). Đây là ví dụ chuẩn của file 55: role đổi theo phase — hậu vệ biên lúc build-up mang role inverted, lúc tấn công mang role winger.
2. **Nhiệm vụ:**
   - ☐ Khi bóng ở phía đối diện hoặc ở trung lộ, bó vào trong chiếm hành lang trong (inside channel) thay vì bám biên.
   - ☐ Làm thêm người giữa sân: tạo lợi thế số ở trung lộ cho progression (quân số trung lộ — xem T-23 cho cách bù quân số khác).
   - ☐ Giữ vị trí để nhận bóng ở hành lang trong khi bóng đảo sang, hoặc làm option chuyền ngắn cho pivot / carrier ở trung lộ.
   - ☐ Khi bóng ra biên phía mình, dâng lên giữ width và đổi sang 2-2-2 biên (xem T-22 — đó là mode switch, ghi lý do theo file 87 §7).
3. **Conditions:**
   - Trigger kích hoạt: bóng ở phía đối diện hoặc ở trung lộ (quan sát được bằng: vị trí bóng theo attackX / y trong tracking — bóng ở half-space / trung lộ phía đối diện với hậu vệ biên này; ngưỡng "phía đối diện" theo tọa độ y: ☐ THIẾU — BLANK, cần đo — nguồn chỉ nói "phía đối diện hoặc trung lộ", không có tọa độ cắt).
   - Điều kiện hoàn thành: hậu vệ biên đã ở trong hành lang trong (inside channel — vị trí giữa biên và trung lộ; ranh giới mét của hành lang trong: ☐ THIẾU — BLANK, cần đo); đội có thêm một người ở trung lộ so với khi hậu vệ biên bám biên (đếm được từ tracking — số người trung lộ tăng 1); hậu vệ biên không bỏ trống biên phía mình tới mức đối phương phản công được qua biên đó (điều kiện an toàn — ngưỡng BLANK, xem T-30 rest defence).
4. **Tiêu chí thành công đo được:** file 39 T19 centreProgShare (progPass qua trung lộ |y − 34| ≤ 15 / T11) — C6 làm tăng quân số trung lộ nên kỳ vọng centreProgShare cao hơn ở các đợt có RB/LB bó trong (kỳ vọng định hướng, chưa có số đo — BLANK); V1 (% cầu thủ đứng yên theo phase progression — hậu vệ biên bó trong phải di chuyển theo bóng, không đứng yên ở biên); file 61 class PROGRESSION cho chuyền qua hành lang trong. Số người trung lộ tối thiểu khi có C6: BLANK.
5. **Nguồn:** spec §2.2 (C6), spec §3 (C6 không nằm trong bảng §3 vì là vai trò, xem spec §8: "C6: file 80 + file 83"); file 80 + file 83 (nguồn gốc pattern C6); file 86 mục C (C6); file 55 (role hậu vệ biên đổi theo phase).
6. **Trạng thái:** PROVISIONAL (2 nguồn: file 80 + file 83).
7. **Map cơ chế engine:** spec §5.2 — mode gần nhất là SUPPORT (làm thêm người giữa sân tạo option chuyền) hoặc HOLD_WIDTH đảo ngược — spec §5.2 không có mode riêng cho "invert"; ghi rõ: chưa có mode riêng trong 13 mode, bên engine quyết có thêm mode INVERT hay dùng SUPPORT với target ở hành lang trong. Chưa map M1/M2 — bên engine quyết.

---

### T-22 — Hậu vệ biên dâng lên giữ width khi bóng ra biên phía mình (mode switch của C6)

1. **Vai trò quanh carrier:** Hậu vệ biên giữ width (position RB/LB theo file 52; trong phase progression, khi bóng ra biên phía mình thì position RB/LB đổi role từ inverted (T-21) sang role winger / giữ width — cùng một position, role đổi theo vị trí bóng trong cùng một phase). Đây là phía đối của T-21: T-21 là bó trong khi bóng ở xa, T-22 là dâng ra biên khi bóng tới gần.
2. **Nhiệm vụ:**
   - ☐ Khi bóng ra biên phía mình, dâng lên giữ width ở biên cao để giãn đội hình đối phương và làm option nhận bóng ở biên.
   - ☐ Phối hợp với winger cùng biên thành cặp biên (class 2-2-2 theo kênh của file 55: cặp [RB+RW] / [LB+LW] — chồng biên, một-hai, kéo người) khi đợt tấn công chuyển sang tấn công biên.
   - ☐ Không dâng lên cùng lúc với winger cùng biên mà không có người bọc lót phía sau (rest defence — xem T-30; ưu tiên rest defence thắng width theo spec §5.4 thứ tự ưu tiên: rest defence (1) thắng width (6)).
3. **Conditions:**
   - Trigger kích hoạt: bóng ra biên phía mình (quan sát được bằng: vị trí bóng ở biên phía của hậu vệ biên này trong tracking — bóng ở 1/3 biên cùng phía; ngưỡng y cụ thể: ☐ THIẾU — BLANK, cần đo).
   - Điều kiện hoàn thành: hậu vệ biên đã ở vị trí giữ width ở biên cao (cách biên bao xa: ☐ THIẾU — BLANK, cần đo — spec §7.1: width đứng cách biên bao xa là BLANK); đội hình đối phương giãn ra ở phía đó (đo bằng khoảng cách giữa các hậu vệ đối phương — ngưỡng BLANK); rest defence phía sau vẫn đủ người (xem T-30 — nếu không đủ thì hậu vệ biên không dâng, ưu tiên §5.4 (1) thắng (6)).
4. **Tiêu chí thành công đo được:** file 39 T20 wideProgShare (progPass qua biên |y − 34| > 20 / T11) — kỳ vọng wideProgShare cao hơn ở các đợt có hậu vệ biên dâng giữ width (kỳ vọng định hướng, chưa có số đo — BLANK); V1 (% cầu thủ đứng yên theo phase progression); file 61 class PROGRESSION cho chuyền ra biên tới hậu vệ biên dâng lên. Ngưỡng wideProgShare cụ thể: BLANK.
5. **Nguồn:** spec §2.2 (C6: "Khi bóng ra biên phía mình → RB dâng lên giữ width, đổi sang 2-2-2 biên"); file 80 + file 83 (C6); file 86 mục C (C6); file 55 (class 2-2-2 ba cặp theo kênh).
6. **Trạng thái:** PROVISIONAL (2 nguồn: file 80 + file 83).
7. **Map cơ chế engine:** spec §5.2 mode HOLD_WIDTH (giữ biên, giãn đội hình đối phương). Mode switch từ SUPPORT/invert (T-21) sang HOLD_WIDTH phải ghi lý do theo file 87 §7 (lý do: đổi vùng — bóng ra biên phía mình). Chưa map M1/M2 — bên engine quyết.

---

### T-23 — Tiền đạo mục tiêu ngồi lên số 6 đối phương để bù quân số trung lộ (B2)

1. **Vai trò quanh carrier:** Tiền đạo mục tiêu — target striker (position ST theo file 52; trong phase progression, position ST mang role pin / target — ngồi lên số 6 đối phương). Đây là vai trò PIN trong phase progression (spec §1.2: pin — đứng ghim một đối phương tại chỗ, mở khoảng trống phía sau cho đồng đội; ở đây đối tượng bị ghim là số 6 đối phương). Role này đổi theo phase: cùng position ST, ở final-third mang role dứt điểm / ghim CB2 (B3), ở progression mang role ngồi lên số 6.
2. **Nhiệm vụ:**
   - ☐ Ngồi lên số 6 đối phương (đứng sát, giữ số 6 đối phương không được tự do lùi về bọc lót / dâng lên pressing) để bù quân số trung lộ cho đội mình.
   - ☐ Làm điểm nhận bóng dài từ carrier (CB / pivot) — bóng dài lên tiền đạo mục tiêu (xem T-24 cho phần tranh bóng hai sau đó).
   - ☐ Không cần nhận bóng thành công mới có giá trị: chỉ cần số 6 đối phương không rời khỏi mình thì pin đã có tác dụng (spec §1.2 pin: "không cần nhận bóng, chỉ cần hậu vệ đối phương không rời khỏi mình").
3. **Conditions:**
   - Trigger kích hoạt: carrier (CB / pivot) chuẩn bị bóng dài (quan sát được bằng: carrier ở tuyến dưới có bóng + hướng thân / hướng đầu của carrier hướng lên phía trước + tiền đạo đã ở vị trí ngồi lên số 6; "chuẩn bị bóng dài" là suy từ tư thế carrier, chưa phải tín hiệu đo trực tiếp — ghi rõ là suy luận, không phải trigger đã đo).
   - Điều kiện hoàn thành: tiền đạo đứng sát số 6 đối phương (cự ly tiền đạo–số 6: ☐ THIẾU — BLANK, cần đo); số 6 đối phương không rời khỏi tiền đạo trong suốt đợt bóng dài (quan sát được bằng tracking — số 6 vẫn trong bán kính gần tiền đạo; bán kính mét: BLANK); quân số trung lộ của đội mình không thua đối phương tại thời điểm bóng dài (đếm được từ tracking — số người trung lộ hai đội, ngưỡng "bù đủ" BLANK).
4. **Tiêu chí thành công đo được:** V8 (số lần pin thành công — đếm số lần hậu vệ / số 6 đối phương không rời khỏi pin trong suốt đợt tấn công; kỳ vọng của pin ghi trước theo file 54: số 6 không rời — cờ chỉ gắn khi có kỳ vọng; mục tiêu: có pin đo được, hiện tại BLANK); file 61 class PROGRESSION cho bóng dài lên tiền đạo nếu bóng tiến triển (advancing, vùng mid — bóng dài từ tuyến dưới lên mà advancing thì là PROGRESSION, không phải CIRCULATION). Tỉ lệ pin thành công: BLANK.
5. **Nguồn:** spec §2.2 (B2), spec §1.2 (pin); file 84 (nguồn gốc pattern B2); file 86 mục B (B2).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 84).
7. **Map cơ chế engine:** spec §5.2 mode PIN (đứng ghim đối phương, mở khoảng trống sau lưng họ). Liên quan L7 (pressing gate — số 6 đối phương bị ghim thì không tham gia pressing; L7 là vòng sau L6 theo MEMORY, chưa triển khai). Chưa map M1/M2 — bên engine quyết.

---

### T-24 — Tranh bóng hai sau bóng dài lên tiền đạo mục tiêu (phần hai của B2)

1. **Vai trò quanh carrier:** Người tranh bóng hai — second-ball hunter (position MC/AMC/ST thứ hai theo file 52; trong phase progression, position tiền vệ trung tâm / tiền đạo thứ hai mang role tranh bóng hai — săn bóng rơi sau khi tiền đạo mục tiêu (T-23) tranh chấp bóng dài). Role này đổi theo phase: cùng position MC, ở build-up mang role support / pivot, ở progression sau bóng dài mang role tranh bóng hai.
2. **Nhiệm vụ:**
   - ☐ Khi bóng dài lên tiền đạo mục tiêu (T-23), di chuyển tới khu vực bóng hai sẽ rơi (điểm rơi dự kiến sau tranh chấp trên không / va chạm) — không đứng chờ bóng tới rồi mới tính (lỗi anchor-target, spec §1.3 nguyên tắc 1).
   - ☐ Tranh bóng hai ngay khi bóng rơi xuống, trước đối phương.
   - ☐ Khi tranh được bóng hai, trở thành carrier mới và đợt progression tiếp tục (chuyền tịnh tiến hoặc giữ bóng); khi bóng hai thất bại, đổi sang defensive transition (spec §2.2 B2: "khi bóng dài thất bại → đổi sang defensive transition"), ghi lý do đổi mode theo file 87 §7.
3. **Conditions:**
   - Trigger kích hoạt: bóng dài đã được chuyền lên tiền đạo mục tiêu và tiền đạo đang tranh chấp trên không / va chạm với số 6 đối phương (quan sát được bằng: bóng đang bay về phía tiền đạo + tiền đạo và số 6 đối phương cùng nhảy / tì đè tại cùng khu vực trong tracking).
   - Điều kiện hoàn thành: người tranh bóng hai đã ở khu vực điểm rơi trước khi bóng chạm đất lần đầu sau tranh chấp (thời gian di chuyển tới điểm rơi: ☐ THIẾU — BLANK, cần đo; điểm rơi dự kiến tính từ đâu: BLANK — cần đo hướng / lực bóng dài); người tranh bóng hai là người chạm bóng đầu tiên sau khi bóng rơi (đo được từ event log); số người tranh bóng hai của đội mình tại điểm rơi ☐ THIẾU — BLANK, cần đo (nguồn chỉ nói "tranh bóng hai", không có số người).
4. **Tiêu chí thành công đo được:** file 61 class PROGRESSION cho chuyền tiếp theo sau khi tranh được bóng hai (advancing, vùng mid — chuyền sau bóng hai mà advancing thì đợt progression sống tiếp); V1 (% cầu thủ đứng yên theo phase progression — người tranh bóng hai phải di chuyển tới điểm rơi, không đứng yên). Tỉ lệ tranh bóng hai thành công: BLANK (không có trong nguồn — không bịa tỉ lệ).
5. **Nguồn:** spec §2.2 (B2: "bóng dài lên rồi tranh bóng hai", "Khi bóng hai được tranh → người tranh bóng hai trở thành carrier"); file 84 (B2); file 86 mục B (B2).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 84 — riêng phần số người / điểm rơi là BLANK trong chính nguồn đó).
7. **Map cơ chế engine:** spec §5.2 — chưa có mode riêng cho "tranh bóng hai" trong 13 mode; mode gần nhất là SUPPORT (di chuyển tới vị trí nhận bóng) với target là điểm rơi dự kiến — ghi rõ: chưa map chính thức, bên engine quyết có thêm mode SECOND_BALL hay dùng SUPPORT. Liên quan L5c (chạy đón — di chuyển tới điểm rơi trước khi bóng tới). Chưa map M1/M2 — bên engine quyết.

---

### T-25 — Tiền đạo lùi giữ bóng (phần một của B5)

1. **Vai trò quanh carrier:** Tiền đạo lùi giữ bóng — dropping striker (position ST theo file 52; trong phase progression, position ST mang role false 9 / dropping striker — lùi về phía carrier để nhận bóng và giữ bóng). Role này đổi theo phase: cùng position ST, ở final-third mang role dứt điểm trong box, ở progression mang role lùi giữ bóng. Khác B4 (false 9 lùi kéo CB ra ở final-third — file 83): B5 lùi để GIỮ BÓNG và mở khoảng cho tiền vệ vượt lên, không phải chỉ để kéo CB ra.
2. **Nhiệm vụ:**
   - ☐ Lùi xuống nhận bóng từ carrier (CB / pivot / tiền vệ) ở giữa sân, quay lưng về phía cầu môn đối phương.
   - ☐ Giữ bóng (che bóng bằng thân người — xem spec §3 cơ chế giữ bóng bằng thân người: xoay lưng che bóng, presser chới với / tụt lại sau) đủ lâu để tiền vệ vượt lên (T-26) vào khoảng trống phía sau.
   - ☐ Khi tiền vệ đã vượt lên, chuyền / nhả bóng cho tiền vệ đó hoặc làm tường cho người khác; khi mất bóng, đổi sang counter-press (spec §2.2 B5), ghi lý do đổi mode theo file 87 §7.
3. **Conditions:**
   - Trigger kích hoạt: tiền đạo lùi xuống nhận bóng (quan sát được bằng: vị trí tiền đạo dịch về phía carrier / giữa sân trong tracking + carrier chuyền về phía tiền đạo lùi; khoảng lùi bao nhiêu mét: ☐ THIẾU — BLANK, cần đo).
   - Điều kiện hoàn thành: tiền đạo nhận được bóng ở vị trí lùi (giữa sân, trước hàng thủ đối phương); tiền đạo giữ được bóng ít nhất một nhịp (số tick giữ bóng trước khi bị mất / chuyền đi: ☐ THIẾU — BLANK, cần đo — nguồn chỉ nói "giữ bóng", không có thời gian); khoảng trống phía sau tiền đạo vừa bỏ lại đã xuất hiện (đo bằng: không còn hậu vệ đối phương trong khoảng trống đó — hậu vệ có theo tiền đạo lùi ra hay không, quan sát được từ tracking).
4. **Tiêu chí thành công đo được:** V2 (% receiver đứng yên — tiền đạo lùi là receiver, mục tiêu gần số thật 17,1%); file 61 class PROGRESSION cho chuyền tiếp theo từ tiền đạo lùi tới tiền vệ vượt lên (advancing, vùng mid); file 39 T14 lineBreakPass (chuyền phá tuyến — chuyền từ tiền đạo lùi xuyên qua ≥ 2 đối phương tới tiền vệ vượt lên). Thời gian giữ bóng tối thiểu: BLANK.
5. **Nguồn:** spec §2.2 (B5), spec §1.2 (late runner — đối tác của B5), spec §3 (giữ bóng bằng thân người, carrier #22); file 84 (nguồn gốc pattern B5); file 86 mục B (B5).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 84).
7. **Map cơ chế engine:** spec §5.2 — tiền đạo lùi mang mode SUPPORT (lùi để nhận bóng) với target lùi về phía carrier; mode LATE_RUN là của tiền vệ vượt lên (T-26), không phải của tiền đạo. Liên quan L5c (receiver chạy đón — tiền đạo lùi chạy đón bóng thay vì đứng chờ). Chưa map M1/M2 — bên engine quyết.

---

### T-26 — Tiền vệ vượt lên vào khoảng trống sau tiền đạo lùi (phần hai của B5, late runner)

1. **Vai trò quanh carrier:** Late runner — tiền vệ vượt lên muộn (position MC/AMC theo file 52; trong phase progression, position tiền vệ trung tâm / số 10 mang role late runner / box-to-box — từ tuyến dưới băng lên vào khoảng trống phía sau sau khi tiền đạo lùi giữ bóng). Role này đổi theo phase: cùng position MC, ở build-up mang role pivot / support, ở progression sau khi tiền đạo lùi mang role late runner.
2. **Nhiệm vụ:**
   - ☐ Khi tiền đạo lùi xuống nhận bóng (T-25), băng lên vào khoảng trống phía sau mà tiền đạo vừa bỏ lại — chạy vào khoảng trống, không chạy vào vị trí tiền đạo vừa rời theo hướng thẳng (tránh chạy vào cùng lane với tiền đạo — spec §5.3 ràng buộc 2).
   - ☐ Nhận bóng ở khoảng trống đó từ tiền đạo lùi / carrier, rồi trở thành carrier mới.
   - ☐ Không vượt lên cùng lúc với tiền vệ khác mà không có người bọc lót cho pivot (ưu tiên cover thắng late run theo spec §5.4: bọc lót cho presser đồng đội (3) thắng chạy chiều sâu / late run (5)).
3. **Conditions:**
   - Trigger kích hoạt: tiền đạo lùi xuống nhận bóng (quan sát được bằng: vị trí tiền đạo dịch về phía carrier trong tracking + tiền đạo nhận được bóng — cùng trigger với T-25, nhưng vai trò quan sát là tiền vệ: tiền vệ bắt đầu vượt lên khi thấy tiền đạo đã lùi và nhận bóng).
   - Điều kiện hoàn thành: tiền vệ đã ở trong khoảng trống phía sau tiền đạo trước khi bóng được chuyền tới (thời gian vượt lên: ☐ THIẾU — BLANK, cần đo; cự ly vượt lên: ☐ THIẾU — BLANK, cần đo — spec §3 bảng B5: "Không có cự ly / tốc độ vượt lên"); khoảng trống đó không còn hậu vệ đối phương (đo bằng tracking — hậu vệ đối phương có lấp khoảng trống không); tiền vệ nhận được bóng ở khoảng trống đó hoặc kéo được hậu vệ đối phương theo mình.
4. **Tiêu chí thành công đo được:** V2 (% receiver đứng yên — tiền vệ vượt lên là receiver, mục tiêu gần số thật 17,1%); V1 (% cầu thủ đứng yên theo phase progression); file 61 class PROGRESSION cho chuyền tiền đạo lùi → tiền vệ vượt lên (advancing, vùng mid); file 39 T11 progPass/90 (chuyền tịnh tiến — chuyền vào tiền vệ vượt lên mà tiến dọc ≥ 10 m thì tính progPass). Cự ly / tốc độ vượt lên: BLANK.
5. **Nguồn:** spec §2.2 (B5), spec §1.2 (late runner), spec §5.2 (mode LATE_RUN); file 84 (nguồn gốc pattern B5); file 86 mục B (B5).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 84).
7. **Map cơ chế engine:** spec §5.2 mode LATE_RUN (từ tuyến dưới băng lên vào khoảng trống phía sau sau khi tiền đạo lùi giữ bóng). Liên quan L5c (receiver chạy đón — tiền vệ vượt lên chạy đón bóng vào khoảng trống). Chưa map M1/M2 — bên engine quyết.

---

### T-27 — Support gần tạo tam giác chuyền quanh carrier ở progression

1. **Vai trò quanh carrier:** Support gần — near support (position MC/DM theo file 52; trong phase progression, position tiền vệ trung tâm / tiền vệ trụ mang role support — đứng gần carrier tạo tam giác chuyền). Role này đổi theo phase: cùng position DM, ở build-up mang role pivot lùi sâu (A2/A4), ở progression mang role support gần quanh carrier.
2. **Nhiệm vụ:**
   - ☐ Đứng gần carrier tạo tam giác chuyền: 1 support gần + 1 option xa + 1 third man (xem T-28 cho third man) — làm option nhận bóng ngắn an toàn để carrier có đường thoát khi bị áp sát.
   - ☐ Di chuyển theo carrier mỗi tick — carrier di chuyển thì target của support phải cập nhật theo (spec §5.1: target tính lại mỗi tick, carrier là tín hiệu).
   - ☐ Không đứng chắn đường chuyền từ carrier tới third man (spec §5.3 ràng buộc 5).
3. **Conditions:**
   - Trigger kích hoạt: carrier có bóng ở giữa sân và bị áp sát hoặc chuẩn bị chuyền tịnh tiến (quan sát được bằng: carrier có bóng ở vùng mid + đối phương gần nhất ≤ 3 m (chuẩn underPressure file 61) hoặc carrier hướng thân / hướng đầu về phía trước).
   - Điều kiện hoàn thành: tam giác hỗ trợ tồn tại quanh carrier tại tick đó (1 support gần + 1 option xa + 1 third man — đếm được từ tracking theo V3); support gần ở vị trí nhận được chuyền ngắn từ carrier (cự ly support–carrier: ☐ THIẾU — BLANK, cần đo — spec §2.1: "cự ly mét của tam giác chuyền" là BLANK; spec §7.1: mọi cự ly mét cho support gần đều BLANK); support không chắn lane chuyền tới third man.
4. **Tiêu chí thành công đo được:** V3 (tam giác hỗ trợ quanh carrier có tồn tại không — có / không theo tick, ở phase progression; mục tiêu: có tam giác ở đa số tick progression; tỉ lệ cụ thể BLANK — cần đo từ trận thật trước khi chốt ngưỡng); V2 (% receiver đứng yên — support gần là receiver tiềm năng, mục tiêu gần số thật 17,1%); file 61 class PROGRESSION cho chuyền carrier → support gần rồi tiếp tục tịnh tiến (chuyền đầu có thể là CIRCULATION, chuyền tiếp theo mới là PROGRESSION — mỗi chuyền một class, không gộp). Số người tối thiểu cho tam giác: 3 theo tên gọi, nhưng số đo chưa có (spec §7.3: BLANK).
5. **Nguồn:** spec §1.2 (support gần), spec §2.2 (progression — support quanh carrier), spec §6 V3; file 76 (A4 — tam giác chuyền chống pressing cao, nguồn gốc của tam giác hỗ trợ); file 86 mục A (A4).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 76 — qua A4; việc áp tam giác A4 từ build-up sang progression là suy luận theo spec §1.2, ghi rõ là suy luận, không phải pattern riêng có nguồn độc lập).
7. **Map cơ chế engine:** spec §5.2 mode SUPPORT (di chuyển tới vị trí tạo tam giác chuyền quanh carrier). Liên quan L5c (receiver chạy đón). Chưa map M1/M2 — bên engine quyết.

---

### T-28 — Third man vượt tuyến ở progression (chạy sau tuyến pressing, nhận từ trung gian)

1. **Vai trò quanh carrier:** Third man — người thứ ba (position AMC/MC/ST theo file 52; trong phase progression, position số 10 / tiền vệ / tiền đạo mang role third man — không phải người nhận trực tiếp, chạy vượt tuyến sau khi bóng qua trung gian). Role này đổi theo phase: cùng position AMC, ở final-third mang role số 10 dứt điểm / kiến tạo, ở progression mang role third man vượt tuyến.
2. **Nhiệm vụ:**
   - ☐ Không nhận bóng trực tiếp khi đang bị kèm chặt — chạy vượt tuyến để nhận bóng từ trung gian ở phía sau tuyến pressing đối phương.
   - ☐ Chạy vào vị trí sau tuyến pressing (nơi người nhận trực tiếp đang bị kèm) trước khi bóng tới trung gian — không đứng chờ bóng tới rồi mới tính.
   - ☐ Khi nhận được bóng, trở thành carrier mới và đợt progression tiếp tục bằng chuyền tịnh tiến (class PROGRESSION file 61); khi bóng mất, đổi sang defensive transition, ghi lý do đổi mode theo file 87 §7.
3. **Conditions:**
   - Trigger kích hoạt: người nhận trực tiếp đang bị kèm chặt (quan sát được bằng: đối phương gần nhất với người nhận trực tiếp ≤ 3 m (chuẩn underPressure file 61) + người nhận trực tiếp không có lane chuyền an toàn từ carrier; "bị kèm chặt" đo bằng khoảng cách, không suy ý đồ kèm).
   - Điều kiện hoàn thành: third man đã ở phía sau tuyến pressing đối phương trước khi trung gian nhận bóng (vị trí sau tuyến pressing đo bằng tọa độ — third man ở phía trước tuyến pressing gần nhất của đối phương; số mét sau tuyến: ☐ THIẾU — BLANK, cần đo); third man nhận được bóng từ trung gian (đo được từ event log — chuyền carrier → trung gian → third man, 2 chuyền, mỗi chuyền một class file 61); third man không chạy vào cùng lane với support gần (spec §5.3 ràng buộc 2).
4. **Tiêu chí thành công đo được:** V9 (số lần third man nhận bóng sau tuyến pressing — đếm số lần third man nhận bóng ở phía sau tuyến pressing sau khi bóng qua trung gian; mục tiêu: có third man đo được, hiện tại BLANK); V2 (% receiver đứng yên — third man là receiver, mục tiêu gần số thật 17,1%); file 61 class PROGRESSION cho chuyền trung gian → third man (advancing, vùng mid). Tỉ lệ third man thành công: BLANK.
5. **Nguồn:** spec §1.2 (third man), spec §2.1 (A5 — third man vượt tuyến, áp cho progression khi tuyến pressing ở giữa sân), spec §6 V9; file 85 (A5 — nguồn gốc pattern third man); file 86 mục A (A5).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 85 — qua A5; việc áp A5 từ build-up sang progression là suy luận theo spec §1.2, ghi rõ là suy luận, không phải pattern riêng có nguồn độc lập).
7. **Map cơ chế engine:** spec §5.2 mode THIRD_MAN (chạy vượt tuyến sau khi bóng qua trung gian). Liên quan L5c (receiver chạy đón — third man chạy đón bóng từ trung gian). Chưa map M1/M2 — bên engine quyết.

---

### T-29 — Width ở biên xa giữ giãn đội hình đối phương

1. **Vai trò quanh carrier:** Width — giữ biên xa (position LW/RW hoặc LB/RB dâng cao theo file 52; trong phase progression, position tiền đạo cánh / hậu vệ biên ở biên đối diện với bóng mang role width — giữ chiều rộng ở biên xa). Role này đổi theo phase: cùng position LW, ở final-third mang role dứt điểm / tạt, ở progression khi bóng ở phía đối diện mang role width.
2. **Nhiệm vụ:**
   - ☐ Giữ width ở biên xa (biên đối diện với bóng) để đội hình đối phương giãn ra, trung lộ có khoảng trống cho progression.
   - ☐ Chờ bóng đảo cánh qua trung lộ rồi mới tham gia tấn công — không tự bỏ biên xa chạy vào trung lộ khi bóng chưa đảo sang (đó là lỗi phá width; ngoại lệ: khi bóng đã đảo sang biên mình thì width trở thành carrier hoặc support gần — xem A6, file 75).
   - ☐ Khi bóng đảo sang biên mình, nhận bóng ở biên hoặc làm support gần cho carrier mới, ghi lý do đổi mode theo file 87 §7 (lý do: đổi vùng).
3. **Conditions:**
   - Trigger kích hoạt: bóng đang ở biên mạnh phía đối diện (quan sát được bằng: vị trí bóng ở biên một phía trong tracking + đối thủ dồn sang biên mạnh đó — đối thủ dồn đo bằng số người đối phương ở phía bóng; ngưỡng số người: ☐ THIẾU — BLANK, cần đo).
   - Điều kiện hoàn thành: cầu thủ width vẫn ở biên xa trong suốt đợt bóng ở biên mạnh (vị trí y gần biên xa — cách biên bao xa: ☐ THIẾU — BLANK, cần đo — spec §7.1: width đứng cách biên bao xa là BLANK); đội hình đối phương giãn ra ở phía biên xa (đo bằng khoảng cách giữa hậu vệ biên đối phương và trung vệ gần nhất — ngưỡng BLANK); khi bóng đảo sang, cầu thủ width nhận được bóng ở biên hoặc đã ở vị trí support gần.
4. **Tiêu chí thành công đo được:** V1 (% cầu thủ đứng yên theo phase progression — width giữ biên xa nhưng phải dịch theo bóng, không đứng yên một chỗ; mục tiêu gần số thật 7,5%); file 39 T20 wideProgShare (progPass qua biên |y − 34| > 20 / T11) cho chuyền đảo cánh tới width biên xa; file 61 class PROGRESSION cho chuyền đảo cánh qua trung lộ tới biên xa (advancing, vùng mid). Mức giãn đội hình đối phương do width tạo ra: BLANK.
5. **Nguồn:** spec §1.2 (width), spec §2.1 (A6 — giữ width ở biên yếu, chờ bóng đảo qua trung lộ, áp cho progression khi bóng ở biên mạnh); file 73 + file 75 (B1 — width làm giãn đội hình; A6 — file 75); file 86 mục A (A6), mục B (B1).
6. **Trạng thái:** PROVISIONAL (2 nguồn: file 73 + file 75 — qua B1/A6; riêng việc giữ width ở biên xa trong phase progression là suy luận từ A6/B1, ghi rõ là suy luận, không phải pattern riêng có nguồn độc lập).
7. **Map cơ chế engine:** spec §5.2 mode HOLD_WIDTH (giữ biên, giãn đội hình đối phương). Chưa map M1/M2 — bên engine quyết.

---

### T-30 — Rest defence ở shape 3-2-5 trong phase progression (ĐẦU MỤC THIẾU — CẦN ĐO / BỔ SUNG)

1. **Vai trò quanh carrier:** Rest defence — giữ nhà phía sau bóng (position CB/DM theo file 52; trong phase progression, position trung vệ / tiền vệ trụ mang role rest defence — ở phía sau bóng, giữ màn chắn trước cầu môn mình để đề phòng phản công). Role này đổi theo phase: cùng position DM, ở tấn công tổ chức (2-2-6) có thể mang role dâng cao / late runner, ở progression (3-2-5) mang role rest defence giữ nhà.
2. **Nhiệm vụ:**
   - ☐ Giữ đủ người phía sau bóng trong suốt phase progression theo shape 3-2-5 (số người tối thiểu: ☐ THIẾU — BLANK, cần đo — xem khối Conditions).
   - ☐ Ghi hai số RD-(a) + RD-(b) tại mọi thời điểm đội mình tấn công (spec §4.4: RD-(a) số người goal-side visible, RD-(b) số người ở làn sút / bọc lót — một số duy nhất sẽ che giấu lỗi ở làn sút).
   - ☐ Không dâng toàn đội lên mà không giữ rest defence — W-1 là cảnh báo cho cấu trúc này (chỉ còn 1 pivot trước hàng thủ → thủng lưới từ trả ngược; spec §2.6 W-1, file 89).
   - ☐ Khi mất bóng, rest defence trở thành hàng thủ đầu tiên chống phản công (đổi sang defensive transition, ghi lý do theo file 87 §7: đổi quyền kiểm soát).
3. **Conditions:**
   - Trigger kích hoạt: trigger BLANK — cần đo. (Chưa có trigger nào trong nguồn cho rest defence ở shape 3-2-5: rest defence không phải là phản ứng với một trigger đơn lẻ mà là trạng thái giữ liên tục trong suốt phase tấn công — nhưng trạng thái này bắt đầu khi nào, ai giữ, ai được phép dâng, đều chưa có trong nguồn. Không bịa trigger.)
   - Điều kiện hoàn thành: ☐ THIẾU — BLANK, cần đo toàn bộ: số người tối thiểu cho rest defence ở shape 3-2-5 (spec §7.3: BLANK, trừ D5 là 3 CB khi tấn công vòng cấm — D5 thuộc final-third, không phải progression); cự ly rest defence đứng cách cầu môn / cách bóng bao xa (spec §7.1: BLANK); RD-(a) / RD-(b) tối thiểu ở progression (chỉ có một số đo được ở mức presence: peak 1380, RD-(a) ~3–4, RD-(b) ~2–3 — đó là số ở thời điểm presence trong trận City–Liverpool, không phải ngưỡng chốt cho progression, và không phải thời điểm sút); ai trong 3-2-5 là người giữ rest defence (2 CB + pivot? 3 CB? — file 86 lỗ hổng 1: chỉ D5 có số người cụ thể, còn lại BLANK).
4. **Tiêu chí thành công đo được:** V4 (rest defence RD-(a) + RD-(b) tại thời điểm sút — ghi 2 số RD-(a) goal-side visible + RD-(b) lane cover tại mỗi cú sút của đối phương; mục tiêu tham chiếu duy nhất đo được: RD-(a) ≥ 3 và RD-(b) ≥ 2 ở thời điểm presence, peak 1380 — ngưỡng chốt vẫn BLANK, cần đo thêm); V12 (shape giữ ngoài 25 m — khoảng cách đội hình khi không bóng; ngưỡng chốt BLANK). Cả hai tiêu chí đều chưa có ngưỡng chốt cho phase progression — cần đo từ tracking thật / góc rộng trước khi khóa.
5. **Nguồn:** spec §2.6 (W-1 cảnh báo), spec §4.4 (RD-(a) + RD-(b), peak 1380), spec §6 V4 + V12, spec §7.3 (số người tối thiểu cho rest defence ở từng shape — BLANK); file 86 mục G lỗ hổng 1 + mục I lỗ hổng 1 (rest defence cho 3-2-5 vẫn mở sau ngày 07/11); file 79 (D5 — rest defence duy nhất có số người cụ thể, 3 CB, nhưng thuộc tấn công vòng cấm, không phải progression).
6. **Trạng thái:** BLANK
7. **Map cơ chế engine:** spec §5.2 mode REST_DEFENCE (giữ vị trí phía sau bóng, giữ RD-(a) + RD-(b)). Liên quan L7 (pressing gate — rest defence mỏng như W-1 thì xác suất thủng lưới từ trả ngược tăng; engine phải kiểm tra, spec §2.6 W-1). Số người tối thiểu và cự ly đều BLANK nên engine không được tự điền số để implement — test thiếu tham số thì ghi BLANK, không ghi pass bằng số giả (spec §8). Chưa map M1/M2 — bên engine quyết.

---

## Tổng kết file

- Tổng số đầu mục: 14 (T-17 → T-30), liên tục, không trùng, không độn, tất cả thuộc phase PROGRESSION (giữa sân → final-third, shape 3-2-5).
- PROVISIONAL: 13 mục (T-17, T-18, T-19, T-20, T-21, T-22, T-23, T-24, T-25, T-26, T-27, T-28, T-29).
  - Trong đó 1 nguồn: T-17, T-18, T-19, T-20, T-23, T-24, T-25, T-26, T-27, T-28 (10 mục).
  - 2 nguồn: T-21, T-22 (file 80 + file 83), T-29 (file 73 + file 75) (3 mục).
- BLANK: 1 mục (T-30 — rest defence 3-2-5 ở progression, đầu mục thiếu cần đo/bổ sung).
- Lỗ hổng lớn nhất còn mở trong phase này: rest defence cho shape 3-2-5 (file 86 lỗ hổng 1, vẫn mở sau ngày 07/11); cự ly mét cho mọi vai trò (spec §7.1); cự ly + thời gian eye contact cho C3 (spec §7.2); góc chạy chéo tránh việt vị (spec §2.2); tốc độ chạy chiều sâu và tốc độ vượt lên của B5 (spec §2.2, §3).
- Câu hỏi chuyển ba / bên engine (không tự quyết trong file này): trigger eye contact đo bằng gì (cự ly + thời gian nhìn nhau); có thêm mode SECOND_BALL cho T-24 hay dùng SUPPORT; có thêm mode INVERT cho T-21 hay dùng SUPPORT với target ở hành lang trong; số người tối thiểu rest defence 3-2-5 là bao nhiêu (T-30).
