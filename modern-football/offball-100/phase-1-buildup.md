# Phase 1 — Build-up: 16 đầu mục thông tin chiến thuật off-ball

Ngày: 2026-11-07. Thuộc bộ 100 đầu mục thông tin chiến thuật off-ball.

Trạng thái: ☐ Not done, PROVISIONAL, chưa qua LAP-10X, chưa qua QC độc lập, chưa được ba duyệt.

## Phạm vi phase

- **Phase:** BUILD-UP — từ thủ môn / phát bóng lên, qua tuyến pressing đầu tiên, shape 3-2-5 (spec §2.1; file 55: build-up → 3-2-5; mẫu chuẩn 4-2-3-1: LB lên ATT, RB bó vào MID, DM1 lùi về DEF).
- **State đầu sau restart:** ném biên, thủ môn phát bóng, kickoff → state đầu tiên là BUILD-UP, rồi mới switch (file 87 Luật 2). Trigger switch chính xác cho từng loại restart vẫn BLANK (file 87 §3).
- **Mỗi đội đọc state của chính mình:** hai đội không bao giờ cùng một phase state (file 87 Luật 1). Đội không bóng lúc này ở state pressing / phòng ngự tổ chức của chính nó — không suy từ state đội có bóng.
- **Cách mô tả cầu thủ:** mọi đầu mục dùng cặp position theo phase + role theo phase (F3, file 83 + file 77; file 52: position ≠ role; role đổi theo phase, file 55). F3 là khung mô tả áp cho toàn file, không phải một pattern thi đấu.
- **Quy tắc đọc:** mọi claim ghi nguồn; không bịa số, không bịa tên cầu thủ/đội/trận; thiếu thì BLANK. Pattern xuất hiện một lần không nâng thành luật chung (file 86). Dossier INCONCLUSIVE nào cũng chỉ lấy pattern ở mức PROVISIONAL, không trình bày như đã chốt.
- **Class chuyền tham chiếu:** một chuyền = đúng một class (file 61): BUILD-UP = advancing + vùng own; ESCAPE = pressing + nửa sân nhà + không advancing; TRANSITION chỉ trong cửa sổ 150 tick = 5 giây sau regain open-play (PROVISIONAL). Chuyền build-up thành công đo bằng class BUILD-UP, không đo bằng tổng số chuyền.
- **Format mỗi đầu mục (7 khối, theo yêu cầu R-T1):** 1. Vai trò quanh carrier — 2. Nhiệm vụ (☐) — 3. Conditions (trigger riêng một dòng, rồi điều kiện hoàn thành) — 4. Tiêu chí thành công đo được — 5. Nguồn — 6. Trạng thái (ghi rõ "PROVISIONAL (mấy nguồn: ...)" hoặc "BLANK") — 7. Map cơ chế engine.

---

### T-01 — Thủ môn hút pressing rồi chuyền xuyên tuyến (A1)

1. **Vai trò quanh carrier:** Carrier là chính thủ môn. Position GK (theo phase build-up), role sweeper-keeper / người chơi thứ 11 — role này chỉ có ở phase build-up, khi bóng đã rời vòng cấm thì thủ môn về role GK set thông thường (spec §2.1 A1; movement-mu-bou L2-3 GK shuffle).
2. **Nhiệm vụ:**
   - ☐ Giữ bóng trong vòng cấm đủ lâu để kéo 1+ presser đối phương dâng lên phía mình.
   - ☐ Khi pressing đã bị hút lên, chuyền xuyên tuyến pressing tới đồng đội ở phía sau tuyến pressing.
   - ☐ Khi pressing không bị hút (đối phương không dâng lên), không giữ bóng chờ — chuyền vượt tuyến theo T-02.
3. **Conditions:**
   - **Trigger:** đối phương dâng pressing lên thủ môn — quan sát được bằng: có presser đối phương tiến vào vòng cấm / áp sát thủ môn trong khi thủ môn đang có bóng (spec §2.1 A1).
   - **Điều kiện hoàn thành:** đường chuyền xuyên qua được tuyến pressing đầu tiên tới đồng đội (class BUILD-UP theo file 61: advancing + vùng own) — hoàn thành khi đồng đội nhận được bóng phía sau tuyến pressing; nếu đường chuyền bị cắt hoặc chỉ là chuyền ngang an toàn thì chưa hoàn thành.
   - ☐ THIẾU — BLANK: số presser tối thiểu thì tính là "pressing đã bị hút"; cự ly mét thủ môn được phép dâng cao khỏi vạch vôi; thời gian tối đa giữ bóng trước khi phải chuyền (cần đo từ tracking thật).
4. **Tiêu chí thành công đo được:** Tỉ lệ chuyền xuyên tuyến pressing của thủ môn thành công (class BUILD-UP, file 61) / tổng lần thủ môn giữ bóng chờ hút pressing; đối chiếu V3 (tam giác hỗ trợ quanh carrier có tồn tại không — spec §6 V3) ở các tick thủ môn có bóng. Ngưỡng tỉ lệ cụ thể BLANK — cần đo từ trận thật trước khi chốt.
5. **Nguồn:** file 74 (A1); file 86 mục A1; spec §2.1 A1, §1.2 (GK là carrier), §5.2 mode SUPPORT (tam giác quanh GK).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 74).
7. **Map cơ chế engine:** Chưa map chắc — bên engine quyết. Ứng viên: mode SUPPORT cho các đồng đội quanh GK (spec §5.2); GK distribution chưa có mode riêng trong 13 mode spec §5 — cần bên engine quyết có tách mode GK riêng hay dùng chung SUPPORT/THIRD_MAN.

---

### T-02 — Thủ môn phát bóng lên: chọn phát ngắn hay vượt tuyến

1. **Vai trò quanh carrier:** Carrier là thủ môn ở pha phát bóng lên (goal kick). Position GK, role distribution — role phát bóng chỉ tồn tại trong nhịp restart này; sau khi bóng rời chân thì thủ môn về role GK set (spec §2.1 A1; file 87 Luật 2: state đầu sau thủ môn phát bóng là BUILD-UP).
2. **Nhiệm vụ:**
   - ☐ Đọc pressing đối phương trước khi phát: nếu hàng thủ mình có lợi thế số ở tuyến dưới thì phát ngắn cho CB / số 6 lùi.
   - ☐ Nếu đối phương pressing 3 người lên hàng thủ và không có option ngắn an toàn thì phát bóng dài / vượt tuyến lên tuyến giữa.
   - ☐ Không phát ngắn vào vùng đã bị kèm chặt khi không có tam giác hỗ trợ.
3. **Conditions:**
   - **Trigger:** thủ môn chuẩn bị phát bóng lên sau restart (goal kick) — quan sát được bằng: bóng chết trong vòng cấm mình, thủ môn đặt bóng để phát (file 87 Luật 2).
   - **Điều kiện hoàn thành:** bóng tới được đồng đội (phát ngắn: đồng đội tuyến dưới nhận được; phát dài: đồng đội tuyến giữa nhận được hoặc tranh được bóng hai) mà không mất quyền kiểm soát ngay trong nhịp đầu; phân class theo file 61 (phát ngắn tiến triển = BUILD-UP; phát dài không tới đồng đội thì chưa hoàn thành).
   - ☐ THIẾU — BLANK: ngưỡng "pressing 3 người" đếm như thế nào (3 người trong bao nhiêu mét — spec §2.1 BLANK); cự ly phát ngắn / phát dài; tỉ lệ phát ngắn vs phát dài theo từng loại pressing (cần đo).
4. **Tiêu chí thành công đo được:** Tỉ lệ phát bóng lên tới đồng đội (tách phát ngắn / phát dài) theo class file 61; V2 (% receiver đứng yên — spec §6 V2) ở nhịp nhận phát bóng: receiver phải chạy đón, không đứng chờ. Ngưỡng tỉ lệ BLANK — cần đo.
5. **Nguồn:** file 74 (A1: "không hút được thì chuyền vượt tuyến"); file 86 mục A1; spec §2.1 A1; file 87 Luật 2; file 61 (class BUILD-UP / ESCAPE).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 74).
7. **Map cơ chế engine:** Chưa map — bên engine quyết. Ứng viên: L5c (receiver chạy đón — module chạy đón M1/M2) cho người nhận phát bóng; mode SUPPORT cho option ngắn. Quyết định phát ngắn/dài là logic chọn mode của GK, chưa có trong 13 mode spec §5.

---

### T-03 — Số 6 lùi thành trung vệ thứ tư khi đối thủ pressing 3 người (A2)

1. **Vai trò quanh carrier:** Cầu thủ lùi là số 6. Position theo phase build-up: DM → DEF (file 55: DM1 lùi về DEF ở shape 3-2-5); role theo phase: từ pivot / deep-lying playmaker đổi thành CB thứ 4 tạm thời — role đổi theo phase (file 52), khi bóng qua tuyến pressing đầu tiên thì số 6 dâng lên làm pivot trở lại (spec §2.1 A2).
2. **Nhiệm vụ:**
   - ☐ Khi đối thủ pressing 3 người lên hàng thủ, lùi xuống hàng thủ tạo hàng thủ 4 người.
   - ☐ Làm option nhận bóng ngắn đầu tiên từ thủ môn / CB có bóng (near support cho carrier).
   - ☐ Khi bóng đã qua tuyến pressing đầu tiên, dâng lên làm pivot ở giữa sân, trả lại hàng thủ 3 người.
3. **Conditions:**
   - **Trigger:** đối thủ pressing 3 người lên hàng thủ — quan sát được bằng: đếm được 3 cầu thủ đối phương áp sát hàng thủ mình trong pha build-up (spec §2.1 A2).
   - **Điều kiện hoàn thành:** hàng thủ 4 người được tạo thành (số 6 đã về line DEF) và số 6 nhận được bóng ngắn đầu tiên hoặc làm option mở để CB chuyền sang hướng khác; đổi mode khi bóng qua tuyến pressing đầu tiên (điều kiện đổi: bóng đã ở phía sau tuyến pressing đối phương).
   - ☐ THIẾU — BLANK: ngưỡng "pressing 3 người" đếm như thế nào (3 người trong bao nhiêu mét — spec §2.1 BLANK); cự ly mét số 6 lùi xuống; vị trí chính xác của số 6 trong hàng 4 (cần đo).
4. **Tiêu chí thành công đo được:** V3 (tam giác hỗ trợ quanh carrier có tồn tại không — spec §6 V3): số 6 lùi phải làm một đỉnh của tam giác chuyền ở tuyến dưới; tỉ lệ build-up qua được tuyến pressing đầu tiên khi số 6 lùi vs khi không lùi (class BUILD-UP, file 61). Ngưỡng tỉ lệ BLANK — cần đo.
5. **Nguồn:** file 73 (A2); file 86 mục A2; spec §2.1 A2; file 55 (DM1 lùi về DEF, build-up → 3-2-5); file 53 (pivot gánh build-up — số 6 lùi là một dạng gánh theo tình huống).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 73).
7. **Map cơ chế engine:** Mode SUPPORT (spec §5.2) cho số 6 lùi — di chuyển tới vị trí tạo tam giác chuyền quanh carrier. L5c (chạy đón) áp cho nhịp số 6 nhận bóng ngắn. Chưa map chắc phần "đổi mode khi bóng qua tuyến pressing" — bên engine quyết trigger đổi mode.

---

### T-04 — Trung vệ dạt biên làm option rộng tuyến dưới khi số 6 lùi (A2)

1. **Vai trò quanh carrier:** Cầu thủ dạt biên là trung vệ (CB). Position theo phase build-up: DC → DC dạt biên (vẫn line DEF nhưng dịch ra biên); role theo phase: ball-playing CB / option rộng tuyến dưới — khi số 6 lùi về hàng thủ 4 thì CB phải dạt biên để mở width tuyến dưới và làm option chuyền ngang cho carrier (spec §2.1 A2; file 55 mapping build-up).
2. **Nhiệm vụ:**
   - ☐ Khi số 6 lùi xuống hàng thủ, dạt ra biên để hàng thủ 4 người có width, không đứng chụm vào giữa với số 6.
   - ☐ Làm option nhận bóng ngang / chéo từ thủ môn hoặc CB còn lại khi carrier bị áp sát.
   - ☐ Khi bóng đã qua tuyến pressing đầu tiên, thu hẹp về vị trí CB trung tâm của hàng 3.
3. **Conditions:**
   - **Trigger:** số 6 đã lùi xuống hàng thủ (T-03 đã kích hoạt) — quan sát được bằng: số 6 đứng ở line DEF cùng hàng với CB trong pha build-up (spec §2.1 A2).
   - **Điều kiện hoàn thành:** CB dạt biên đủ xa khỏi số 6 để tạo lane chuyền ngang an toàn (không bị một presser che cả hai người); CB nhận được bóng ngang hoặc làm option mở để carrier chuyền sang hướng khác.
   - ☐ THIẾU — BLANK: cự ly mét CB dạt ra biên là bao nhiêu; khoảng cách tối thiểu giữa CB và số 6 trong hàng 4 (spec §7.1: mọi cự ly mét BLANK — cần đo).
4. **Tiêu chí thành công đo được:** V3 (tam giác hỗ trợ quanh carrier — spec §6 V3): CB dạt biên phải là một đỉnh của tam giác tuyến dưới; V12 (shape giữ ngoài 25 m — spec §6 V12) ở mức mô tả, ngưỡng chốt BLANK. Không có metric file 31/39 nào đo riêng CB dạt biên — ghi BLANK cho metric riêng.
5. **Nguồn:** file 73 (A2 — hàng thủ 4 khi pressing 3 người); file 86 mục A2; spec §2.1 A2; file 55 (shape 3-2-5, DM1 lùi về DEF).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 73).
7. **Map cơ chế engine:** Mode SUPPORT (spec §5.2) cho CB dạt biên; ràng buộc §5.3 (2): giữ khoảng cách tối thiểu với đồng đội — CB không được chạy vào cùng lane với số 6. Chưa map chắc ngưỡng khoảng cách — bên engine quyết.

---

### T-05 — Hậu vệ biên dâng cao giữ width ở build-up (A2, shape 3-2-5)

1. **Vai trò quanh carrier:** Cầu thủ dâng là hậu vệ biên (FB). Position theo phase build-up: FB → ATT (file 55: LB lên ATT ở build-up → 3-2-5); role theo phase: từ full-back đổi thành winger / width — role đổi theo phase (file 52), giữ biên cao để giãn pressing đối phương.
2. **Nhiệm vụ:**
   - ☐ Khi đội triển khai từ tuyến dưới, dâng cao bám biên phía mình để giữ width của shape 3-2-5.
   - ☐ Làm option nhận bóng ở biên cao khi bóng đảo sang phía mình, không lùi về nhận bóng ngắn ở tuyến dưới (việc đó là của số 6 lùi, T-03).
   - ☐ Khi bóng mất, lùi về theo mode TRACK_BACK (spec §5.2) về shape phòng ngự — nhiệm vụ này thuộc phase chuyển đổi, chỉ ghi ranh giới ở đây.
3. **Conditions:**
   - **Trigger:** đội bắt đầu build-up từ thủ môn / hàng thủ (state BUILD-UP sau restart — file 87 Luật 2) và bóng đang ở phía đối diện hoặc ở trung lộ — quan sát được bằng: bóng ở 1/3 sân nhà mình, đội mình đang kiểm soát (spec §2.1; file 55).
   - **Điều kiện hoàn thành:** FB đã đứng ở biên cao (line ATT của shape 3-2-5), đội hình đối phương phải giãn ra phía biên đó hoặc FB nhận được bóng ở biên cao; nếu FB vẫn đứng thấp ở line DEF thì chưa hoàn thành.
   - ☐ THIẾU — BLANK: độ cao dâng lên là bao nhiêu mét / tới vạch nào; cự ly FB cách biên; tốc độ dâng (spec §7.1 BLANK — cần đo).
4. **Tiêu chí thành công đo được:** V1 (% cầu thủ đứng yên theo phase — spec §6 V1): FB dâng phải di chuyển, không đứng yên chờ bóng; V12 (shape giữ ngoài 25 m — spec §6 V12) ở mức mô tả. Ngưỡng độ cao dâng BLANK — cần đo.
5. **Nguồn:** file 73 (A2); file 86 mục A2; spec §2.1 A2; file 55 (build-up → 3-2-5: LB lên ATT); spec §1.2 (Width).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 73).
7. **Map cơ chế engine:** Mode HOLD_WIDTH (spec §5.2) — giữ biên, giãn đội hình đối phương. Ưu tiên §5.4: rest defence (1) thắng width (6) — FB dâng không được phá rest defence tối thiểu phía sau bóng. Chưa map chắc độ cao dâng — bên engine quyết.

---

### T-06 — Hậu vệ biên bó vào trong làm thêm người giữa sân (inverted FB, build-up)

1. **Vai trò quanh carrier:** Cầu thủ bó vào là hậu vệ biên còn lại (phía đối diện với FB dâng ở T-05). Position theo phase build-up: FB → MID (file 55: RB bó vào MID ở build-up → 3-2-5); role theo phase: từ full-back đổi thành inverted full-back / tiền vệ trung tâm tạm thời — role đổi theo phase (file 52).
2. **Nhiệm vụ:**
   - ☐ Khi bóng ở phía đối diện hoặc ở trung lộ, bó vào hành lang trong / giữa sân để làm thêm người ở tuyến giữa.
   - ☐ Làm option nhận bóng ngắn ở trung lộ cho carrier (pivot / CB có bóng), tạo lợi thế số giữa sân.
   - ☐ Khi bóng ra biên phía mình, dâng lên giữ width, đổi sang vai trò T-05 (đổi mode ghi lý do theo file 87 §7: đổi vùng).
3. **Conditions:**
   - **Trigger:** bóng ở phía đối diện hoặc ở trung lộ trong pha build-up — quan sát được bằng: vị trí bóng ở nửa sân đối diện phía FB này, hoặc ở trung lộ (spec §2.2 C6 — cùng cơ chế bó vào, áp cho build-up; file 55).
   - **Điều kiện hoàn thành:** FB đã đứng ở hành lang trong / giữa sân (line MID của shape 3-2-5) và làm option nhận bóng trung lộ; nếu FB vẫn bám biên thì chưa hoàn thành.
   - ☐ THIẾU — BLANK: cự ly mét bó vào trong là bao nhiêu; vị trí chính xác trong hành lang trong (spec §7.1 BLANK — cần đo).
4. **Tiêu chí thành công đo được:** V3 (tam giác hỗ trợ quanh carrier — spec §6 V3): FB bó trong phải là một đỉnh của tam giác giữa sân; tỉ lệ build-up qua tuyến pressing đầu tiên khi có thêm người giữa sân (class BUILD-UP, file 61). Ngưỡng tỉ lệ BLANK — cần đo.
5. **Nguồn:** file 55 (build-up → 3-2-5: RB bó vào MID); spec §2.1 (shape 3-2-5), §2.2 C6 (cơ chế bó vào — nguồn file 80 + file 83, áp tương tự cho build-up, ghi rõ là áp tương tự, không phải nguồn trực tiếp cho phase này); file 53 (inverted FB gánh 2 — giải thoát tiền đạo cánh khỏi bó trong).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 55 — mapping mẫu chuẩn, không phải dữ liệu đo của một đội cụ thể).
7. **Map cơ chế engine:** Mode SUPPORT (spec §5.2) cho FB bó trong. Chưa map chắc: FB bó trong vs FB dâng (T-05) là hai cầu thủ khác nhau trong cùng shape — bên engine quyết cách phân công hai FB (một dâng, một bó) theo phía bóng.

---

### T-07 — Ba trung vệ luân chuyển vị trí trong build-up (A3, phần 1)

1. **Vai trò quanh carrier:** Ba trung vệ (CB) trong bộ 3 CB của shape 3-2-5. Position theo phase build-up: DC × 3 ở line DEF; role theo phase: ball-playing CB luân chuyển — cả ba đều có thể là carrier tạm thời hoặc support gần cho nhau, role đổi theo ai đang có bóng (spec §2.1 A3; file 52: role đổi theo phase và theo carrier).
2. **Nhiệm vụ:**
   - ☐ Luân chuyển bóng giữa ba CB (chuyền ngang / chéo) để kéo pressing đối phương dịch chuyển theo bóng.
   - ☐ CB không có bóng dịch chuyển ngang để luôn làm option nhận bóng cho CB đang có bóng (near support).
   - ☐ Không đứng yên cả ba cùng lúc — ít nhất một CB di chuyển để mở lane chuyền mới khi carrier bị áp sát.
3. **Conditions:**
   - **Trigger:** đội triển khai bằng bộ 3 CB ở tuyến dưới trong pha build-up — quan sát được bằng: 3 CB đứng ở line DEF, một trong ba đang có bóng (spec §2.1 A3).
   - **Điều kiện hoàn thành:** bóng được luân chuyển giữa các CB và pressing đối phương phải dịch chuyển theo (hoặc một CB thoát được áp lực để chuyền lên); nếu bóng chỉ chuyền qua lại giữa hai CB mà pressing không dịch và không có lane lên thì chưa hoàn thành.
   - ☐ THIẾU — BLANK: cự ly mét giữa các CB khi luân chuyển; tốc độ luân chuyển; số lần chuyền ngang tối đa trước khi phải chuyền lên (spec §7.1 BLANK — cần đo).
4. **Tiêu chí thành công đo được:** V1 (% cầu thủ đứng yên theo phase — spec §6 V1): CB không bóng phải di chuyển tạo option, không đứng yên; tỉ lệ chuyền giữa các CB thuộc class CIRCULATION vs BUILD-UP (file 61) — luân chuyển chỉ có nghĩa khi mở ra chuyền BUILD-UP lên tuyến trên. Ngưỡng tỉ lệ BLANK — cần đo.
5. **Nguồn:** file 79 (A3); file 86 mục A3; spec §2.1 A3; file 55 (shape 3-2-5, 3 CB ở line DEF).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 79).
7. **Map cơ chế engine:** Mode SUPPORT (spec §5.2) cho hai CB không bóng; mode RECYCLE cho CB nhận bóng luân chuyển lại khi lane lên bị chặn (spec §5.2, RECYCLE — ứng viên, chưa chốt). Chưa map chắc — bên engine quyết.

---

### T-08 — Một trung vệ bước lên khi đối thủ kèm người (A3, phần 2)

1. **Vai trò quanh carrier:** Cầu thủ bước lên là một CB trong bộ 3 CB. Position theo phase build-up: DC → MC tạm thời (bước lên line MID); role theo phase: từ CB đổi thành tiền vệ bước lên / người tạo lợi thế số giữa sân — role đổi trong cùng phase build-up khi trigger xuất hiện (spec §2.1 A3; file 52).
2. **Nhiệm vụ:**
   - ☐ Khi đối thủ kèm người (man-marking) thay vì kèm khu vực, một CB bước lên khỏi hàng thủ để tạo lợi thế số ở giữa sân.
   - ☐ Làm option nhận bóng ở giữa sân cho carrier ở tuyến dưới, kéo một marker đối phương theo hoặc bỏ lại khoảng trống phía sau.
   - ☐ Khi đối thủ chuyển sang kèm khu vực, CB về hàng, đổi sang circulation (spec §2.1 A3).
3. **Conditions:**
   - **Trigger:** đối thủ kèm người (man-marking) thay vì kèm khu vực — quan sát được bằng: cầu thủ đối phương bám theo một cầu thủ mình di chuyển (không giữ vị trí khu vực) trong pha build-up (spec §2.1 A3).
   - **Điều kiện hoàn thành:** CB đã bước lên line MID và đội có lợi thế số ở giữa sân (đếm được nhiều người mình hơn người đối phương ở khu vực giữa sân trong pha đó); hoặc CB nhận được bóng ở giữa sân.
   - ☐ THIẾU — BLANK: CB bước lên bao nhiêu mét; CB nào trong ba CB bước lên (trái / giữa / phải — chưa có quy tắc chọn); khoảng trống phía sau CB bước lên được ai lấp (spec §7.1 BLANK — cần đo; liên quan rest defence T-15).
4. **Tiêu chí thành công đo được:** V3 (tam giác hỗ trợ quanh carrier — spec §6 V3) ở giữa sân sau khi CB bước lên; tỉ lệ chuyền từ tuyến dưới lên giữa sân thuộc class BUILD-UP (file 61) khi CB bước lên vs khi không. Ngưỡng tỉ lệ BLANK — cần đo.
5. **Nguồn:** file 79 (A3); file 86 mục A3; spec §2.1 A3; file 53 (CB bước lên — liberation: CB gánh 2, DM khỏi lùi về kéo bóng).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 79).
7. **Map cơ chế engine:** Mode SUPPORT (spec §5.2) cho CB bước lên ở giữa sân; ràng buộc §5.3 (3): rest defence tối thiểu — CB bước lên không được phá rest defence phía sau bóng. L6 (việt vị deterministic) không áp ở đây vì CB bước lên từ tuyến dưới, nhưng bên engine quyết khi CB bước lên quá cao. Chưa map chắc quy tắc chọn CB nào bước lên — bên engine quyết.

---

### T-09 — Tiền vệ lùi sâu tạo thêm người tuyến dưới chống pressing cao (A4, phần 1)

1. **Vai trò quanh carrier:** Cầu thủ lùi sâu là tiền vệ (số 8 / tiền vệ trung tâm). Position theo phase build-up: MC → DM tạm thời (lùi về line MID thấp / sát line DEF); role theo phase: từ tiền vệ tấn công / box-to-box đổi thành deep support — role đổi theo phase (file 52), chỉ lùi khi pressing cao, khi bóng qua tuyến pressing thì dâng lên (spec §2.1 A4).
2. **Nhiệm vụ:**
   - ☐ Khi đối thủ pressing cao, lùi sâu về tuyến dưới để tạo thêm người ở tuyến dưới.
   - ☐ Làm option nhận bóng ngắn cho thủ môn / CB (near support), để carrier có đường thoát khi bị áp sát.
   - ☐ Khi bóng đã qua tuyến pressing, dâng lên làm support giữa sân cho phase progression.
3. **Conditions:**
   - **Trigger:** đối thủ pressing cao lên tuyến dưới — quan sát được bằng: 2+ presser đối phương áp sát hàng thủ / thủ môn trong pha build-up (spec §2.1 A4; ngưỡng "2+" là mô tả, chưa phải số chốt — ghi rõ).
   - **Điều kiện hoàn thành:** tiền vệ đã lùi về tuyến dưới và nhận được bóng ngắn hoặc làm option mở để carrier chuyền thoát pressing (class ESCAPE theo file 61 nếu chuyền không tiến triển — sống sót, không tính là build-up; class BUILD-UP nếu chuyền tiến triển).
   - ☐ THIẾU — BLANK: số presser tối thiểu thì tính là "pressing cao"; cự ly mét tiền vệ lùi xuống; ranh giới giữa T-09 (tiền vệ lùi sâu) và T-03 (số 6 lùi thành CB) khi cả hai cùng lùi — ai lùi tới đâu (cần đo).
4. **Tiêu chí thành công đo được:** V3 (tam giác hỗ trợ quanh carrier — spec §6 V3): tiền vệ lùi sâu phải là một đỉnh của tam giác chuyền chống pressing cao; V9 không áp ở đây (V9 là third man). Tỉ lệ thoát pressing cao thành công (chuyền ra khỏi vùng pressing mà không mất bóng) — ngưỡng BLANK, cần đo.
5. **Nguồn:** file 76 (A4); file 86 mục A4; spec §2.1 A4; file 53 (số 8 lùi về hỗ trợ thoát pressing là nhiệm vụ mặc định mà pivot giỏi sẽ giải thoát — ở đây là nhiệm vụ của chính tiền vệ).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 76).
7. **Map cơ chế engine:** Mode SUPPORT (spec §5.2) cho tiền vệ lùi sâu. L5c (chạy đón) áp cho nhịp tiền vệ nhận bóng ngắn dưới pressing. Chưa map chắc ranh giới T-03/T-09 — bên engine quyết.

---

### T-10 — Tam giác chuyền chống pressing cao (A4, phần 2 — support gần)

1. **Vai trò quanh carrier:** Ba cầu thủ tạo tam giác: carrier (thủ môn / CB / số 6) + 2 support gần. Position theo phase build-up: GK + DEF + MID thấp; role theo phase: mỗi người trong tam giác mang role near support cho người kia — role đổi theo ai đang là carrier (spec §1.2 Support gần; §2.1 A4; file 52).
2. **Nhiệm vụ:**
   - ☐ Duy trì tam giác chuyền quanh carrier ở tuyến dưới: 1 support gần + 1 option xa + 1 third man theo định nghĩa V3 (spec §6 V3).
   - ☐ Khi một đỉnh của tam giác bị kèm chặt, đỉnh còn lại dịch chuyển để mở lane chuyền mới — không đứng yên chờ carrier chuyền tới.
   - ☐ Không để hai support đứng cùng một lane (ràng buộc §5.3 (2): giữ khoảng cách tối thiểu với đồng đội).
3. **Conditions:**
   - **Trigger:** đối thủ pressing cao lên tuyến dưới trong pha build-up — quan sát được bằng: presser đối phương áp sát carrier ở tuyến dưới (spec §2.1 A4).
   - **Điều kiện hoàn thành:** tại tick carrier có bóng, đếm được đủ 3 đỉnh tam giác (carrier + 2 đồng đội tạo option chuyền) và carrier có ít nhất một lane chuyền an toàn ra khỏi vùng pressing; hoàn thành khi bóng thoát khỏi vùng pressing qua một đỉnh của tam giác.
   - ☐ THIẾU — BLANK: cự ly mét của tam giác chuyền (spec §2.1 BLANK); góc tam giác; khoảng cách tối thiểu giữa hai support (spec §7.1 BLANK — cần đo từ tracking thật).
4. **Tiêu chí thành công đo được:** V3 (tam giác hỗ trợ quanh carrier có tồn tại không — spec §6 V3): tỉ lệ tick build-up có tam giác / tổng tick build-up; mục tiêu "có tam giác ở đa số tick build-up" — tỉ lệ cụ thể BLANK, cần đo từ trận thật trước khi chốt ngưỡng (spec §6 V3).
5. **Nguồn:** file 76 (A4 — tam giác chuyền); file 86 mục A4; spec §1.2 (Support gần), §2.1 A4, §6 V3.
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 76).
7. **Map cơ chế engine:** Mode SUPPORT (spec §5.2) cho cả hai support trong tam giác; ràng buộc §5.3 (2) khoảng cách tối thiểu + §5.3 (5) không chắn lane chuyền của third man. Đây là mục đo bằng V3 trực tiếp — bên engine quyết cách đếm tam giác mỗi tick.

---

### T-11 — Người thứ ba vượt tuyến sau khi bóng qua trung gian (A5)

1. **Vai trò quanh carrier:** Người thứ ba (third man) là cầu thủ ở phía sau tuyến pressing đối phương, không phải người nhận trực tiếp. Position theo phase build-up: MID / ATT ở phía sau tuyến pressing; role theo phase: third man — role chỉ tồn tại trong nhịp bóng qua trung gian, khi nhận được bóng thì trở thành carrier mới (spec §1.2 Third man; §2.1 A5; file 52).
2. **Nhiệm vụ:**
   - ☐ Khi người nhận trực tiếp đang bị kèm chặt, không đứng chờ bóng chuyền thẳng tới mình — chạy vượt tuyến để nhận bóng từ người trung gian.
   - ☐ Chạy vào khoảng trống phía sau tuyến pressing, nơi người nhận trực tiếp đang bị kèm không tới được.
   - ☐ Khi nhận được bóng, trở thành carrier mới và chuyển sang phase progression; khi bóng mất, đổi sang defensive transition (spec §2.1 A5).
3. **Conditions:**
   - **Trigger:** người nhận trực tiếp đang bị kèm chặt — quan sát được bằng: marker đối phương đứng sát người nhận trực tiếp (trong tầm kèm) trong khi carrier đang có bóng ở tuyến dưới (spec §2.1 A5).
   - **Điều kiện hoàn thành:** third man nhận được bóng ở phía sau tuyến pressing sau khi bóng qua trung gian (người trung gian chạm bóng rồi chuyền tiếp); chuyền cuối tới third man thuộc class BUILD-UP hoặc PROGRESSION (file 61) tùy vùng nhận bóng.
   - ☐ THIẾU — BLANK: cự ly mét third man đứng sau tuyến pressing là bao xa; tốc độ chạy vượt tuyến; thời điểm bắt đầu chạy (trước hay sau khi trung gian nhận bóng — spec §7.1 BLANK — cần đo).
4. **Tiêu chí thành công đo được:** V9 (số lần third man nhận bóng sau tuyến pressing — spec §6 V9): đếm số lần third man nhận bóng phía sau tuyến pressing sau khi bóng qua trung gian; V2 (% receiver đứng yên — spec §6 V2) cho third man: phải chạy, không đứng chờ. Ngưỡng số lần BLANK — hiện chưa đo trong engine (spec §6 V9).
5. **Nguồn:** file 85 (A5); file 86 mục A5; spec §1.2 (Third man), §2.1 A5, §6 V9.
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 85).
7. **Map cơ chế engine:** Mode THIRD_MAN (spec §5.2) — chạy vượt tuyến sau khi bóng qua trung gian. L5c (chạy đón — module M1/M2) áp cho nhịp third man chạy đón bóng từ trung gian. Ràng buộc §5.3 (5): support gần không được chắn lane chuyền tới third man.

---

### T-12 — Người trung gian làm cầu nối cho third man (A5, phần 2)

1. **Vai trò quanh carrier:** Người trung gian là người nhận trực tiếp — cầu thủ nhận bóng đầu tiên từ carrier rồi chuyền ngay cho third man. Position theo phase build-up: MID ở giữa tuyến pressing hoặc ngay trước tuyến pressing; role theo phase: intermediary / cầu nối — role chỉ tồn tại trong một nhịp chạm (nhận rồi chuyền), không phải carrier giữ bóng (spec §2.1 A5; file 52: role đổi theo nhịp bóng).
2. **Nhiệm vụ:**
   - ☐ Nhận bóng từ carrier khi đang bị kèm (hoặc sắp bị kèm) và chuyền ngay cho third man sau một nhịp chạm — không giữ bóng, không xoay thoát rồi mới chuyền.
   - ☐ Che bóng bằng thân trong nhịp nhận (theo pass3-C4: giữ bóng bằng thân người, không nhất thiết chạy nhanh để thoát press) để đường chuyền tới third man không bị cắt.
   - ☐ Sau khi chuyền cho third man, dịch chuyển ra khỏi lane chuyền để không chắn đường bóng và làm option recycle nếu third man bị chặn lại.
3. **Conditions:**
   - **Trigger:** carrier chuyền bóng tới mình trong khi third man (T-11) đã bắt đầu chạy vượt tuyến — quan sát được bằng: bóng đang tới người trung gian, third man đang di chuyển phía sau tuyến pressing (spec §2.1 A5).
   - **Điều kiện hoàn thành:** bóng từ chân trung gian tới được third man phía sau tuyến pressing trong cùng nhịp (một-hai chạm); nếu trung gian giữ bóng quá lâu rồi mất bóng hoặc chuyền ngược về thì chưa hoàn thành.
   - ☐ THIẾU — BLANK: số chạm tối đa cho phép của trung gian (một hay hai chạm — chưa có nguồn); cự ly mét giữa trung gian và third man lúc chuyền; thời gian tối đa giữ bóng (spec §7.1 BLANK — cần đo).
4. **Tiêu chí thành công đo được:** V9 (số lần third man nhận bóng sau tuyến pressing — spec §6 V9): mỗi lần V9 đếm được thì trung gian đã hoàn thành; tỉ lệ chuyền trung gian → third man thành công / tổng lần trung gian nhận bóng với ý đồ chuyền tiếp. Ngưỡng BLANK — cần đo. Cờ file 54: chuyền của trung gian chỉ SUCCESS khi third man nhận được bóng (outcome đạt expectation).
5. **Nguồn:** file 85 (A5 — dùng trung gian rồi đưa bóng tới người thứ ba); file 86 mục A5; spec §2.1 A5; spec §3 (carrier #22 giữ bóng bằng thân người, pass3-C4) cho nhịp che bóng.
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 85).
7. **Map cơ chế engine:** Mode SUPPORT (spec §5.2) cho nhịp nhận bóng của trung gian, sau đó chuyển mode theo bóng (khi chuyền đi thì trung gian không còn là receiver). Chưa map chắc: engine có mode riêng cho "một chạm làm cầu nối" hay dùng chung SUPPORT — bên engine quyết.

---

### T-13 — Giữ width ở biên yếu chờ bóng đảo cánh (A6, phần 1)

1. **Vai trò quanh carrier:** Cầu thủ giữ biên yếu là cầu thủ ở biên đối diện với bóng. Position theo phase build-up: winger / FB ở biên yếu, line ATT hoặc MID của shape 3-2-5 tùy phía; role theo phase: width — giữ biên yếu, không bó vào trung lộ khi bóng chưa đảo sang (spec §1.2 Width; §2.1 A6; file 52).
2. **Nhiệm vụ:**
   - ☐ Khi bóng đang ở biên mạnh và đối thủ dồn sang biên mạnh, giữ width ở biên yếu (đứng bám biên, không bó vào).
   - ☐ Giữ đội hình đối phương phải giãn ra — hậu vệ biên đối phương phía biên yếu không được tự do bó vào trung lộ.
   - ☐ Khi bóng đảo sang biên yếu, trở thành carrier hoặc support gần (đổi mode, ghi lý do theo file 87 §7: đổi vùng).
3. **Conditions:**
   - **Trigger:** bóng đang ở biên mạnh, đối thủ dồn sang biên mạnh — quan sát được bằng: bóng ở một biên, đa số cầu thủ đối phương dịch về phía biên đó trong pha build-up (spec §2.1 A6).
   - **Điều kiện hoàn thành:** cầu thủ biên yếu vẫn bám biên trong suốt lúc bóng ở biên mạnh (không bó vào trung lộ sớm); và khi bóng đảo sang thì cầu thủ này nhận được bóng hoặc làm option nhận bóng ở biên yếu.
   - ☐ THIẾU — BLANK: cự ly mét "bám biên" là cách biên bao xa; thời gian tối đa được phép đứng chờ ở biên yếu trước khi phải di chuyển (spec §7.1 BLANK — cần đo).
4. **Tiêu chí thành công đo được:** V1 (% cầu thủ đứng yên theo phase — spec §6 V1): giữ width không có nghĩa đứng yên — cầu thủ biên yếu phải dịch chuyển theo bóng để giữ khoảng cách đội hình; V12 (shape giữ ngoài 25 m — spec §6 V12) ở mức mô tả. Ngưỡng cụ thể BLANK — cần đo.
5. **Nguồn:** file 75 (A6); file 86 mục A6; spec §1.2 (Width), §2.1 A6.
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 75).
7. **Map cơ chế engine:** Mode HOLD_WIDTH (spec §5.2) — giữ biên, giãn đội hình đối phương. Chưa map chắc: HOLD_WIDTH ở biên yếu có cần target cập nhật mỗi tick theo bóng (spec §5.1) hay giữ vị trí cố định — bên engine quyết.

---

### T-14 — Đảo cánh qua trung lộ sang biên yếu rồi mới tạt / triển khai (A6, phần 2)

1. **Vai trò quanh carrier:** Người đảo cánh là cầu thủ ở trung lộ (tiền vệ trung tâm / pivot / CB bước lên) nhận bóng từ biên mạnh và chuyền đảo sang biên yếu. Position theo phase build-up: MC / DM ở trung lộ; role theo phase: switcher / người đảo cánh — role chỉ tồn tại trong nhịp chuyền đảo cánh (spec §2.1 A6; file 52).
2. **Nhiệm vụ:**
   - ☐ Nhận bóng từ biên mạnh (từ carrier ở biên hoặc từ CB) và chuyền đảo qua trung lộ sang biên yếu, thay vì để bóng tạt ngay từ biên đầu tiên.
   - ☐ Chuyền đảo phải đi qua trung lộ (không phải chuyền dài chéo biên-biên qua đầu hàng thủ) để kéo đối phương dịch chuyển theo bóng.
   - ☐ Sau khi chuyền đảo, dịch chuyển để làm option recycle nếu biên yếu bị chặn lại và bóng phải quay về trung lộ.
3. **Conditions:**
   - **Trigger:** bóng đang ở biên mạnh và đối thủ đã dồn sang biên mạnh, biên yếu đang trống (T-13 đã giữ width) — quan sát được bằng: bóng ở một biên, đối thủ dồn về phía đó, cầu thủ biên yếu đang bám biên trống (spec §2.1 A6).
   - **Điều kiện hoàn thành:** bóng tới được cầu thủ biên yếu qua trung lộ (chuyền đảo thành công) và đối phương phải dịch chuyển theo bóng; nếu bóng chỉ chuyền ngang ở biên mạnh rồi mất, hoặc chuyền dài chéo qua đầu (không qua trung lộ) thì chưa hoàn thành theo A6.
   - ☐ THIẾU — BLANK: cự ly mét của đường chuyền đảo qua trung lộ; thời gian tối đa từ lúc nhận bóng biên mạnh tới lúc chuyền đảo; tỉ lệ đảo cánh thành công trong dossier (spec §7.1 BLANK — cần đo).
4. **Tiêu chí thành công đo được:** Tỉ lệ chuyền đảo cánh qua trung lộ tới biên yếu thành công / tổng lần thử đảo cánh; class chuyền theo file 61 (chuyền đảo tiến triển = BUILD-UP hoặc PROGRESSION tùy vùng; chuyền đảo không tiến triển = CIRCULATION). Ngưỡng tỉ lệ BLANK — cần đo. Không có V-criteria nào trong spec §6 đo riêng đảo cánh — ghi BLANK cho V riêng.
5. **Nguồn:** file 75 (A6 — đảo cánh qua trung lộ sang biên yếu rồi mới tạt); file 86 mục A6; spec §2.1 A6.
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 75).
7. **Map cơ chế engine:** Chưa map — bên engine quyết. Ứng viên: mode SUPPORT cho người đảo cánh ở trung lộ (nhận bóng từ biên mạnh); không có mode riêng cho "chuyền đảo cánh" trong 13 mode spec §5 — bên engine quyết có cần mode mới hay dùng SUPPORT + class chuyền file 61 để đo.

---

### T-15 — Rest defence phía sau bóng ở shape 3-2-5 (đầu mục thiếu — BLANK)

1. **Vai trò quanh carrier:** Cầu thủ giữ nhà là các cầu thủ ở phía sau bóng trong shape 3-2-5 khi đội đang build-up. Position theo phase build-up: DEF + MID thấp ở phía sau bóng; role theo phase: rest defence — giữ màn chắn trước cầu môn mình để đề phòng phản công (spec §1.2 Rest defence; §2.6 D5 là rest defence duy nhất có số người, cho 3 CB khi tấn công vòng cấm — không phải cho 3-2-5 build-up).
2. **Nhiệm vụ:**
   - ☐ Giữ đủ người phía sau bóng trong suốt pha build-up, theo hai số bắt buộc RD-(a) + RD-(b) (spec §4.4).
   - ☐ Không dâng toàn đội lên tuyến trên mà không giữ rest defence — vi phạm này là cấu trúc cảnh báo W-1 (file 89), không phải mẫu để làm theo.
   - ☐ Khi bóng mất trong build-up, rest defence trở thành hàng thủ đầu tiên chống phản công.
3. **Conditions:**
   - **Trigger:** đội đang kiểm soát bóng ở phase BUILD-UP, shape 3-2-5 — quan sát được bằng: bóng ở 1/3 sân nhà / giữa sân, đội mình có bóng, shape đang là 3-2-5 (spec §2.1; file 55).
   - **Điều kiện hoàn thành:** ☐ THIẾU — BLANK: số người tối thiểu cho rest defence ở shape 3-2-5 chưa có (file 86 lỗ hổng 1, vẫn mở; spec §2.1 BLANK; spec §7.3 BLANK). Không có điều kiện hoàn thành đo được cho tới khi số người tối thiểu được xác lập từ tracking thật.
   - ☐ THIẾU — BLANK, cần đo gì: số người goal-side visible RD-(a) + số người ở làn sút / bọc lót RD-(b) (spec §4.4) tại các thời điểm build-up; số người tối thiểu cho từng vị trí (CB còn lại + pivot + FB bó trong); cự ly mét rest defence đứng cách cầu môn.
4. **Tiêu chí thành công đo được:** V4 (rest defence RD-(a) + RD-(b) tại thời điểm sút — spec §6 V4): RD-(a) ≥ 3 và RD-(b) ≥ 2 ở thời điểm presence (số duy nhất đo được: peak 1380, RD-(a) ~3–4, RD-(b) ~2–3 — P2-3) — nhưng đó là số ở thời điểm presence, không phải thời điểm sút, và không phải cho shape 3-2-5 build-up. Ngưỡng chốt cho 3-2-5 vẫn BLANK — cần đo thêm.
5. **Nguồn:** file 86 lỗ hổng 1 (rest defence cho 3-2-5 vẫn mở; chỉ D5 có số người, cho 3 CB); spec §2.1 BLANK ở phase build-up, §4.4 (RD-(a) + RD-(b)), §7.3; file 89 (W-1 cảnh báo rest defence mỏng).
6. **Trạng thái:** BLANK — đầu mục thiếu cần đo/bổ sung, được tính là 1 đầu mục hợp lệ; không bịa doctrine để lấp.
7. **Map cơ chế engine:** Mode REST_DEFENCE (spec §5.2) — giữ vị trí phía sau bóng, giữ RD-(a) + RD-(b); ràng buộc §5.3 (3): rest defence tối thiểu phía sau bóng; ưu tiên §5.4 (1): rest defence tối thiểu thắng mọi nhu cầu chạy lên khác. Số người tối thiểu chưa map được vì BLANK — bên engine không được bịa số để lấp (spec §7).

---

### T-16 — Lệch hàng tiền vệ sang một phía, tiền vệ thứ ba tự do lấp khoảng trống (F2)

1. **Vai trò quanh carrier:** Hàng tiền vệ (3 người) trong phase build-up. Position theo phase build-up: MID × 3 ở line MID của shape 3-2-5; role theo phase: hai tiền vệ lệch sang một phía (phía bóng) mang role overload / áp đảo trung lộ, tiền vệ thứ ba mang role tự do — lấp khoảng trống và tạo áp đảo trung lộ (file 80 F2; file 52: role đổi theo phía bóng).
2. **Nhiệm vụ:**
   - ☐ Khi đối thủ dồn về một phía, lệch hàng tiền vệ sang phía đó để tạo áp đảo quân số ở trung lộ phía bóng.
   - ☐ Tiền vệ thứ ba không lệch theo cả hàng — đứng tự do, lấp khoảng trống mà hàng lệch để lại và sẵn sàng nhận bóng khi bóng đổi phía.
   - ☐ Khi bóng đổi phía, hàng tiền vệ dịch theo (đổi mode, ghi lý do theo file 87 §7: đổi vùng).
3. **Conditions:**
   - **Trigger:** đối thủ dồn về một phía trong pha build-up — quan sát được bằng: đa số cầu thủ đối phương dịch về một phía sân trong khi đội mình đang kiểm soát bóng ở tuyến dưới (file 86 mục F2).
   - **Điều kiện hoàn thành:** hàng tiền vệ đã lệch sang phía bóng (2 tiền vệ đứng cùng phía bóng) và tiền vệ thứ ba đứng ở vị trí lấp khoảng trống (không đứng cùng cụm với hai người kia); đội có lợi thế số ở trung lộ phía bóng hoặc tiền vệ thứ ba nhận được bóng khi bóng đổi phía.
   - ☐ THIẾU — BLANK: số người tối thiểu thì tính là "áp đảo" (2v1 hay 3v2 — chưa có nguồn); cự ly mét hàng tiền vệ lệch sang; vị trí chính xác của tiền vệ thứ ba tự do (spec §7.1 BLANK — cần đo).
4. **Tiêu chí thành công đo được:** V3 (tam giác hỗ trợ quanh carrier — spec §6 V3) ở phía bóng sau khi lệch hàng; tỉ lệ build-up qua tuyến pressing đầu tiên khi lệch hàng vs khi hàng tiền vệ đứng cân bằng (class BUILD-UP, file 61). Ngưỡng tỉ lệ BLANK — cần đo. Không có V-criteria nào trong spec §6 đo riêng lệch hàng — ghi BLANK cho V riêng.
5. **Nguồn:** file 80 (F2); file 86 mục F2; spec §2.3 (F2 ở final-third — cùng cơ chế lệch hàng, áp tương tự cho build-up, ghi rõ là áp tương tự); file 55 (shape 3-2-5, line MID 2 người + FB bó trong làm người thứ ba ở giữa sân — ghi rõ là suy từ mapping, không phải nguồn trực tiếp).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 80).
7. **Map cơ chế engine:** Mode SUPPORT (spec §5.2) cho hai tiền vệ lệch sang phía bóng; tiền vệ thứ ba tự do chưa map chắc — ứng viên COVER (bọc lót khoảng trống) hoặc SUPPORT, bên engine quyết. L7 (pressing gate) không áp trực tiếp ở đây vì đây là phía có bóng; L9 (Inspire) chưa áp — bên engine quyết khi triển khai.

---

## Tổng kết đếm mục

- Tổng: 16 đầu mục (T-01 → T-16), liên tục, tất cả thuộc phase BUILD-UP, shape 3-2-5.
- PROVISIONAL: 15 mục (T-01, T-02, T-03, T-04, T-05, T-06, T-07, T-08, T-09, T-10, T-11, T-12, T-13, T-14, T-16) — tất cả single-source (1 nguồn) trừ không mục nào có 2 nguồn; không mục nào được nâng thành luật chung.
- BLANK: 1 mục (T-15 — rest defence cho shape 3-2-5, file 86 lỗ hổng 1 vẫn mở).
- Phủ pattern: A1 (T-01, T-02), A2 (T-03, T-04, T-05), A3 (T-07, T-08), A4 (T-09, T-10), A5 (T-11, T-12), A6 (T-13, T-14), F2 (T-16), F3 (khung mô tả áp cho khối 1 của mọi mục); vai trò file 55 (T-06 FB bó trong) và rest defence spec §2.1/§4.4 (T-15).
- Chưa qua LAP-10X, chưa qua QC độc lập, chưa được ba duyệt. ☐ Not done.
