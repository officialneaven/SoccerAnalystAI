# Phase 5 — Defensive Transition (sau mất bóng): 12 đầu mục T-61 → T-72

Ngày: 2026-11-07. Thuộc bộ 100 đầu mục thông tin chiến thuật off-ball
(`offball-100/`), phase 5/7.

Trạng thái: ☐ Not done, PROVISIONAL, chưa qua LAP-10X, chưa qua QC độc lập,
chưa được ba duyệt.

## Quy tắc đọc file này

- Mọi claim đều ghi nguồn (file dossier / pattern / spec). Mọi con số đều là
  số đã đo hoặc số trong nguồn trích dẫn, hoặc ghi BLANK. Không bịa tên cầu
  thủ, tên đội, tên trận, tỉ số, phút trận.
- **"Carrier" trong phase này là carrier đối phương** — đội mình vừa mất
  bóng, đối phương đang có bóng. Mọi vai trò dưới đây là vai trò của cầu
  thủ đội mình quanh carrier đối phương.
- **R-T1 (ba lệnh bổ sung 2026-11-07, từ bên engine):** mỗi đầu mục đủ
  format Vai trò / Nhiệm vụ ☐ / Conditions / Trạng thái. Trong khối
  Conditions, dòng đầu tiên là trigger kích hoạt riêng (trigger là gì,
  quan sát được bằng gì), rồi mới tới điều kiện hoàn thành; trigger chưa
  biết thì ghi rõ "trigger BLANK — cần đo". Khối Trạng thái ghi rõ một
  trong hai: "PROVISIONAL (mấy nguồn: ...)" hoặc "BLANK" — để bên engine
  đối chiếu với danh sách mục PROVISIONAL trong bản CARRIER-100.md của họ.
- Pattern chỉ là PROVISIONAL, single-source trừ khi ghi rõ có thêm nguồn —
  không nâng thành luật chung chỉ vì xuất hiện một lần (file 86).
- Thiếu thì BLANK, engine không được bịa tham số để lấp BLANK
  (spec §7).

## Bối cảnh phase (trích spec, không suy thêm)

- Phase: DEFENSIVE TRANSITION — khoảnh khắc ngay sau khi đội mình mất bóng,
  trước khi đội mình về được shape phòng ngự tổ chức (§2.5 spec).
- Shape phase này: **2-3-5** (file 55). Rest defence lúc này chỉ còn
  **2 CB + 3 tiền vệ** (file 55; spec §2.5). Hai đội không bao giờ cùng một
  phase state (file 87 Luật 1): đội mình đọc state phòng ngự của chính mình,
  không suy từ state tấn công của đối phương.
- Lý do chuyển phase phải ghi kèm mỗi switch (file 87 §7): đổi quyền kiểm
  soát (mất bóng) là lý do vào phase này; press không nổ / press thất bại
  là lý do switch từ counter-press sang lùi về; lý do tỉ số + thời gian
  chỉ ghi khi có đồng thời tỉ số dẫn đủ + thời gian cuối trận + hành vi
  quan sát được — thiếu thì BLANK, và KHÔNG gán ví dụ 4-0 hiệp hai /
  3-0 phút 80 vào trận City–Liverpool (tỉ số và phút trận UNKNOWN).
- Cửa sổ transition theo file 61: **150 tick @ 30 Hz = 5 giây, PROVISIONAL**,
  chỉ mở khi possession đổi chủ bằng giành bóng open-play (tackle /
  interception / clearance / GK parry); kickoff / throw-in / corner / phạt
  không mở cửa sổ. Lỗ hổng pattern số 5 nói về "10 giây đầu sau đoạt bóng"
  — hai cửa sổ này khác nhau, ghi rõ đang dùng cửa sổ nào khi đo, không
  gộp 5 giây và 10 giây thành một (spec §2.4).
- **Cảnh báo T4/T5/T6 (P2-4 §5.5, spec §3):** trong trận City–Liverpool,
  T4 transition chase đủ chuẩn = 0 ca, T5 coordinated press / clamp
  (2+ presser cùng kẹp một carrier) = 0 ca trong toàn bộ pass 1 + P2-4,
  T6 press-out / swarm (rời cụm lao lên press cao) = 0 ca trong 90 frame
  rộng P2-4 + mọi cửa sổ âm tính pass 1. Nếu engine sinh ra T4 / T5 / T6
  thì đó là hành vi GIẢ ĐỊNH (simulation), phải ghi rõ là giả định, không
  phải hành vi học từ trận thật. Ngưỡng 5 m cho coordinated press (file 34:
  2+ presser trong 5 m) ở 360p/1fps không đo được mét — P2-4 giữ ở mức
  định tính "2 người cùng kẹp" cho tới khi có nguồn đo mét (spec §2.5).
- Số đo bối cảnh (spec §1.4, trích lại, không phải số đo mới của file này):
  thật hay jockey 41% episode (vận tốc đóng trung bình 0,16 m/s); engine
  hút hậu vệ về phía bóng gấp 2,6 lần thật (38% quãng đường trong bán kính
  press, so với thật 14,8%); thật giữ shape ngoài 25 m (mô tả từ đo
  tracking, chưa phải ngưỡng chốt).

---

### T-61 — Nhận diện trigger gegenpressing (GP-1): chuyền ngược hoặc ép trung vệ chuyền ngang

1. **Vai trò quanh carrier:** mọi cầu thủ đội mình ở tuyến trên quanh
   carrier đối phương — position theo phase 2-3-5 (file 55): ST, LW/RW ở
   line ATT; AM/CM ở line MID. Role theo phase: presser tiềm năng
   (chưa phải presser đang áp sát — vai trò này là *người đọc trigger*,
   đổi thành presser khi trigger nổ, đổi thành tracking-back khi trigger
   không nổ). Carrier ở đây là CB / pivot đối phương vừa nhận bóng sau
   khi đội mình mất bóng.
2. **Nhiệm vụ:**
   - ☐ Đọc tín hiệu trigger GP-1 ngay khi đội mình mất bóng: đối phương
     chuyền ngược về sau, hoặc tiền đạo đội mình gây sức ép buộc trung vệ
     đối phương chuyền ngang (file 89, GP-1).
   - ☐ Không lao lên press trước khi trigger xuất hiện — press-out /
     swarm = 0 ca trong trận City–Liverpool (P2-4 §5.5); lao lên không
     trigger là hành vi giả định, phải ghi rõ.
   - ☐ Khi trigger nổ, chuyển ngay sang vai trò presser của mình
     (T-62 / T-63 / T-64); khi trigger không nổ, chuyển sang tracking-back
     (T-69) hoặc giữ shape (T-71), ghi lý do chuyển theo file 87 §7
     (press không nổ).
3. **Conditions:**
   - **Trigger kích hoạt:** đối phương chuyền ngược về sau, HOẶC tiền đạo
     đội mình gây sức ép buộc trung vệ đối phương chuyền ngang. Quan sát
     được bằng: hướng chuyền của đối phương (về phía cầu môn đối phương)
     trong event log / tracking, hoặc CB đối phương đổi hướng chuyền sang
     ngang dưới sức ép của tiền đạo. Nguồn trigger: file 89 (GP-1),
     file 86 §H.
   - Điều kiện hoàn thành: trigger được ghi nhận trong event log kèm
     thời điểm mất bóng (tick mất bóng → tick trigger); cầu thủ gần nhất
     đổi mode sang press trong cùng cửa sổ transition (file 61: 5 giây,
     PROVISIONAL). Cự ly từ presser tới carrier lúc trigger nổ: ☐ THIẾU
     — BLANK (GP-1 thiếu cự ly đo được, file 86 lỗ hổng 2, vẫn mở).
   - Điều kiện dừng: đối phương thoát pressing (chuyền qua tuyến) →
     switch sang PR-4 (T-67); hoặc đoạt lại bóng → attacking transition
     (spec §2.5).
4. **Tiêu chí thành công đo được:** V10 (spec §6): số lần counter-press
   đoạt lại bóng trong cửa sổ transition — ghi rõ dùng cửa sổ 5 giây
   (file 61) hay 10 giây (lỗ hổng 5). Tỉ lệ trigger GP-1 dẫn tới đoạt lại
   bóng: ☐ THIẾU — BLANK (chưa có mẫu số đo được; file 86 lỗ hổng 2).
   V11: số lần engine sinh T5 / T6 ngoài mẫu trận thật — phải ghi rõ là
   hành vi giả định (P2-4 §5.5).
5. **Nguồn:** file 89 (GP-1, một phần); file 86 §H (GP-1 chưa đủ thành
   pattern counter-pressing hoàn chỉnh — thiếu cự ly và cửa sổ thời gian
   đo được); spec §2.5; file 61 (cửa sổ transition 5 giây, PROVISIONAL);
   P2-4 §5.5 (T5/T6 = 0 ca).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 89; GP-1 là pattern một
   phần, chưa đủ thành pattern hoàn chỉnh).
7. **Map cơ chế engine:** spec §5 mode — chưa có mode riêng cho "đọc
   trigger"; gần nhất là chuyển mode sang press khi trigger nổ (bên
   engine quyết mode nào). Vòng L7 (pressing gate) là nơi quyết trigger
   này có thành cổng cứng hay không — chưa map, bên engine quyết.

---

### T-62 — Tiền đạo theo tiền vệ phòng ngự đối phương (presser đầu tiên của GP-1)

1. **Vai trò quanh carrier:** position ST (line ATT trong shape 2-3-5,
   file 55), role theo phase: presser đầu tiên — người áp sát carrier
   đối phương gần nhất sau mất bóng. Trong GP-1: tiền đạo theo tiền vệ
   phòng ngự đối phương (file 89). Carrier ở đây là pivot / DM đối phương
   vừa nhận bóng.
2. **Nhiệm vụ:**
   - ☐ Áp sát pivot đối phương ngay khi trigger GP-1 nổ (T-61), cắt
     đường chuyền ngược / chuyền ngang của pivot.
   - ☐ Khi áp sát thì giảm tốc + hạ trọng tâm khi tới gần carrier
     (deceleration, movement-mu-bou OP-1 / OP-3) — không chạy thẳng vào
     người nhận với tốc độ không đổi.
   - ☐ Chọn mode theo tình huống (spec §4.1): jockey khi carrier chưa lộ
     bóng / còn che bóng tốt; back-pressure (T2) khi carrier quay lưng /
     che bóng; chỉ tắc bóng khi carrier lộ bóng — trigger "lộ bóng" vẫn
     BLANK ở mức đo (spec §7.2).
   - ☐ Không lao vào cùng lúc với presser thứ hai — người thứ hai cắt
     hướng thoát (T-68), không chạy thẳng vào bóng (spec §4.2).
3. **Conditions:**
   - **Trigger kích hoạt:** trigger GP-1 đã nổ (T-61: đối phương chuyền
     ngược, hoặc CB đối phương bị ép chuyền ngang). Quan sát được bằng:
     event chuyền ngược / chuyền ngang của đối phương trong log + vị trí
     tiền đạo đội mình gần pivot đối phương nhất tại tick đó.
   - Điều kiện hoàn thành: tiền đạo khép được vào pivot đối phương trong
     cửa sổ transition (file 61: 5 giây, PROVISIONAL) mà không phá shape
     goal-side của đội mình; pivot đối phương không có đường chuyền ngược /
     ngang tự do sau khi bị áp sát. Cự ly áp sát (mét): ☐ THIẾU — BLANK.
     Tốc độ áp sát (m/s): ☐ THIẾU — BLANK.
   - Điều kiện dừng: pivot đối phương chuyền thoát qua tuyến pressing →
     switch sang PR-4 (T-67); hoặc đoạt lại bóng → attacking transition.
4. **Tiêu chí thành công đo được:** V10 (spec §6): đoạt lại bóng trong
   cửa sổ transition sau khi tiền đạo áp sát pivot. V5: % episode jockey
   vs lao vào — mục tiêu đo gần số thật 41% episode jockey (vận tốc đóng
   0,16 m/s). V6: tỉ lệ quãng đường trong bán kính press — mục tiêu đo
   gần số thật 14,8% (hiện engine 38%). Bán kính press bao nhiêu mét:
   ☐ THIẾU — BLANK (spec §7.1).
5. **Nguồn:** file 89 (GP-1: tiền đạo theo tiền vệ phòng ngự đối phương);
   file 86 §H; spec §2.5, §4.1 (3 mode của presser gần nhất: jockey /
   back-pressure / approach thăm dò); movement-mu-bou OP-1, OP-3
   (deceleration khi áp sát); P2-4 T2 (back-pressure pursuit, 1 episode,
   dispossession = 0).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 89; cộng quan sát hành vi
   T2 từ P2-4 cho mode back-pressure — T2 chỉ có 1 episode, trigger
   BLANK).
7. **Map cơ chế engine:** spec §5 mode JOCKEY / BACK_PRESSURE (chọn theo
   tình huống, không mang hai mode cùng lúc). Module chạy đón / pressing
   (M1/M2) — chưa map, bên engine quyết. Vòng L7 (pressing gate) quyết
   ngưỡng chuyển jockey → tắc bóng khi có trigger "lộ bóng" đo được.

---

### T-63 — Cánh theo hậu vệ biên đối phương (presser biên của GP-1)

1. **Vai trò quanh carrier:** position LW / RW (line ATT trong shape
   2-3-5, file 55; khi lùi về thì về line MID trong shape 4-4-2, file 55),
   role theo phase: presser biên — trong GP-1, cánh theo hậu vệ biên đối
   phương (file 89). Carrier ở đây là FB đối phương vừa nhận bóng ở biên
   sau khi đội mình mất bóng.
2. **Nhiệm vụ:**
   - ☐ Áp sát FB đối phương ở biên mình phụ trách khi trigger GP-1 nổ,
     cắt đường chuyền dọc biên / chuyền ngược về CB của FB.
   - ☐ Không để FB đối phương có đường chuyền vào trung lộ tự do — ép
     FB ra biên hoặc chuyền ngược (cùng hướng với trigger GP-1).
   - ☐ Khi carrier đối phương bị dồn ra biên gần cột cờ góc thì phối hợp
     kẹp biên với presser thứ hai (T-68), không lao vào một mình.
   - ☐ Khi đối phương thoát pressing ở biên mình thì lùi về kèm khu vực
     4-4-2 (T-67), không đuổi theo FB qua cả sân.
3. **Conditions:**
   - **Trigger kích hoạt:** trigger GP-1 đã nổ (T-61) VÀ bóng tới FB đối
     phương ở biên phía mình. Quan sát được bằng: event nhận bóng của FB
     đối phương ở 1/3 biên + vị trí cánh đội mình là cầu thủ gần FB đó
     nhất tại tick đó.
   - Điều kiện hoàn thành: cánh khép vào FB đối phương trong cửa sổ
     transition (file 61: 5 giây, PROVISIONAL); FB đối phương không chuyền
     vào trung lộ tự do. Cự ly áp sát (mét): ☐ THIẾU — BLANK. Góc ép
     (ép ra biên hay ép vào trong): ☐ THIẾU — BLANK (GP-1 không ghi góc).
   - Điều kiện dừng: FB đối phương chuyền thoát qua tuyến → PR-4 (T-67);
     hoặc bóng ra ngoài → restart (BUILD-UP, file 87 Luật 2).
4. **Tiêu chí thành công đo được:** V10 (spec §6): đoạt lại bóng trong
   cửa sổ transition sau khi cánh áp sát FB. Số lần FB đối phương bị ép
   chuyền ngược / ra biên: ☐ THIẾU — BLANK (chưa có metric này trong
   file 31/39 cho riêng vai trò cánh counter-press).
5. **Nguồn:** file 89 (GP-1: cánh theo hậu vệ biên); file 86 §H; spec
   §2.5; file 55 (LW/RW đổi line ATT → MID khi về 4-4-2).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 89; GP-1 là pattern một
   phần).
7. **Map cơ chế engine:** spec §5 — mode press biên chưa có tên mode
   riêng; gần nhất là JOCKEY / BACK_PRESSURE áp cho biên (bên engine
   quyết). Vòng L7 (pressing gate) quyết có kẹp biên hay không; T5 clamp
   = 0 ca trong trận City–Liverpool nên kẹp 2 người ở biên chỉ sinh khi
   có trigger đo được (xem T-68).

---

### T-64 — Tiền vệ trung tâm bị kích hoạt ập vào (người ập vào của GP-1)

1. **Vai trò quanh carrier:** position CM / DM (line MID trong shape
   2-3-5, file 55), role theo phase: tiền vệ trung tâm bị kích hoạt ập
   vào — trong GP-1, tiền vệ trung tâm là người được kích hoạt ập vào
   khi trigger nổ (file 89). Khác với tiền vệ dâng cao trong GP-1 ở chỗ
   người này xuất phát từ tuyến giữa, không phải từ tuyến trên. Carrier
   ở đây là cầu thủ đối phương ở trung lộ vừa nhận bóng sau mất bóng.
2. **Nhiệm vụ:**
   - ☐ Chờ tín hiệu kích hoạt (trigger GP-1, T-61) rồi mới ập vào —
     không ập vào trước trigger, không rời shape giữa sân khi chưa có
     tín hiệu.
   - ☐ Ập vào carrier đối phương ở trung lộ, cắt đường chuyền tiến lên
     của đối phương qua tuyến giữa.
   - ☐ Khi ập vào không đoạt được bóng thì không đuổi tiếp qua tuyến —
     lùi về giữ shape goal-side (T-71) hoặc về 4-4-2 (T-67); bước tiếp
     theo sau approach không thành là RETREAT, không phải TACKLE
     (P2-4 §5.1, T1).
   - ☐ Không bỏ trống vị trí rest defence của mình khi ập vào — rest
     defence 2-3-5 chỉ còn 2 CB + 3 tiền vệ (file 55); ập vào phải có
     người bọc (T-71).
3. **Conditions:**
   - **Trigger kích hoạt:** trigger GP-1 đã nổ (T-61) VÀ carrier đối
     phương ở trung lộ trong tầm ập vào của tiền vệ trung tâm. Quan sát
     được bằng: event chuyền ngược / chuyền ngang của đối phương + vị trí
     carrier đối phương ở trung lộ + tiền vệ trung tâm đội mình là cầu
     thủ gần carrier đó nhất ở tuyến giữa tại tick đó. Tín hiệu "bị kích
     hoạt" cụ thể là gì (ai kích hoạt, bằng gesture hay bằng vị trí bóng):
     ☐ THIẾU — BLANK (file 89 chỉ nói "bị kích hoạt ập vào", không ghi
     tín hiệu kích hoạt; gesture không phải trigger — P2-4 N1).
   - Điều kiện hoàn thành: tiền vệ trung tâm ập vào trong cửa sổ
     transition (file 61: 5 giây, PROVISIONAL); đối phương không chuyền
     xuyên qua tuyến giữa tự do. Cự ly ập vào (mét) và tốc độ (m/s):
     ☐ THIẾU — BLANK.
   - Điều kiện dừng: đối phương thoát qua tuyến giữa → PR-4 (T-67);
     hoặc đoạt lại bóng → attacking transition.
4. **Tiêu chí thành công đo được:** V10 (spec §6): đoạt lại bóng trong
   cửa sổ transition sau khi tiền vệ trung tâm ập vào. V6: tỉ lệ quãng
   đường trong bán kính press — mục tiêu đo gần số thật 14,8%.
5. **Nguồn:** file 89 (GP-1: tiền vệ trung tâm bị kích hoạt ập vào);
   file 86 §H; spec §2.5, §4.1; P2-4 N1 (gesture không phải trigger),
   P2-4 §5.1 (approach không thành → retreat).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 89; tín hiệu kích hoạt cụ
   thể BLANK — xem Conditions).
7. **Map cơ chế engine:** spec §5 — chưa có mode riêng cho "ập vào theo
   kích hoạt" (bên engine quyết, có thể là mode press từ MID). Vòng L7
   (pressing gate) là nơi quyết điều kiện ập vào; vòng L5c/L6 (runs /
   việt vị) không áp cho mục này.

---

### T-65 — Số người counter-press và cự ly counter-press (đầu mục thiếu cần đo)

1. **Vai trò quanh carrier:** toàn đội mình quanh carrier đối phương
   trong cửa sổ transition — position theo phase 2-3-5 (file 55): 5 người
   tuyến trên (LB lên ATT, RB bó vào MID — file 55) là nhóm counter-press
   tiềm năng; 2 CB + 3 tiền vệ là rest defence (T-70). Role theo phase:
   chưa gán được role cụ thể cho từng người vì số người và cự ly chưa đo
   được — đây chính là nội dung thiếu của mục này.
2. **Nhiệm vụ:**
   - ☐ Đếm số người thực sự tham gia counter-press trong mỗi lần mất
     bóng (số người áp sát carrier đối phương trong cửa sổ transition).
   - ☐ Đo cự ly từng presser tới carrier đối phương tại tick trigger nổ
     và tại tick đoạt lại / thoát pressing (bằng mét, từ tracking).
   - ☐ Đo cửa sổ thời gian counter-press kéo dài bao lâu (từ tick mất
     bóng tới tick đoạt lại hoặc tick lùi về).
   - ☐ Không dùng số 6 người của GP-1 làm số chốt cho mọi tình huống —
     GP-1 là một pattern một phần, single-source (file 86 §H).
3. **Conditions:**
   - **Trigger kích hoạt:** trigger BLANK — cần đo. Cần đo: mất bóng
     xảy ra ở vùng nào, với bao nhiêu cầu thủ đội mình trong bán kính bao
     nhiêu mét quanh bóng tại tick mất bóng, thì bao nhiêu người trong số
     đó chuyển sang counter-press (và bao nhiêu người lùi về). Hiện chưa
     có quan sát nào cho ra quy tắc "mất bóng ở vùng X với N người gần
     bóng thì counter-press với M người" — file 86 lỗ hổng 2 vẫn mở;
     file 94 chỉ có trigger trong bài tập (mất bóng → pressing ngay),
     thiếu số người / cự ly, không phải trận đấu.
   - Điều kiện hoàn thành: có bảng đo từ trận thật / tracking thật: số
     người counter-press theo vùng mất bóng + cự ly từng presser + cửa sổ
     thời gian, đủ N=3 nguồn độc lập mới chốt (file 56). Hiện chưa có.
   - Số người GP-1 ghi trong nguồn: 6 người pressing định hướng theo
     khoảng trống (file 89) — đây là số của một pattern, không phải số
     chốt chung; cự ly của 6 người đó: ☐ THIẾU — BLANK.
4. **Tiêu chí thành công đo được:** V10 (spec §6): số lần counter-press
   đoạt lại bóng trong cửa sổ transition — nhưng mẫu số (số lần
   counter-press với M người) hiện BLANK nên tỉ lệ thành công chưa tính
   được. Cần đo thêm: phân phối số người counter-press (M = 1..6) và tỉ
   lệ đoạt lại bóng theo từng M.
5. **Nguồn:** file 86 lỗ hổng 2 (counter-pressing chưa có pattern nào có
   trigger, số người và cự ly đầy đủ) và §I.2 / §M.2 / §Q.2 (lỗ hổng vẫn
   mở sau ngày 01/11, 03/11, 05/11); file 89 (GP-1: 6 người, thiếu cự ly
   và cửa sổ thời gian); file 94 (trigger trong bài tập, thiếu số người /
   cự ly, không phải trận đấu); spec §2.5, §7.3.
6. **Trạng thái:** BLANK — đầu mục thiếu cần đo/bổ sung; không bịa
   doctrine để lấp. (Số 6 người của GP-1 được ghi ở Conditions như một
   con số của pattern đơn lẻ, không phải số chốt của mục này.)
7. **Map cơ chế engine:** chưa map, bên engine quyết. Khi có số đo, vòng
   L7 (pressing gate) là nơi khóa số người / cự ly; hiện tại engine không
   được bịa tham số để lấp BLANK (spec §7).

---

### T-66 — Khi nào counter-press, khi nào lùi về (quyết định press hay retreat)

1. **Vai trò quanh carrier:** cầu thủ đội mình gần carrier đối phương
   nhất tại tick mất bóng — position bất kỳ trong shape 2-3-5 (file 55),
   role theo phase: *người quyết định* — trong tick đầu sau mất bóng,
   cầu thủ này (cùng đồng đội gần nhất) phải chọn một trong hai: counter-
   press (T-62/T-63/T-64) hoặc lùi về giữ shape (T-69/T-71/T-67). Role
   này đổi theo phase và theo quyết định từng tình huống (file 52: role
   đổi theo phase; file 53: liberation theo tình huống).
2. **Nhiệm vụ:**
   - ☐ Trong tick đầu sau mất bóng, chọn press hay lùi — không đứng yên
     chờ bóng tới rồi mới tính (lỗi anchor-target, spec §1.3 nguyên tắc 1).
   - ☐ Nếu chọn press thì áp sát theo T-62/T-63/T-64; nếu chọn lùi thì
     tracking-back (T-69) về shape goal-side (T-71) hoặc 4-4-2 (T-67).
   - ☐ Ghi lý do chuyển theo file 87 §7 cho mỗi lần đổi từ press sang
     lùi (press không nổ / press thất bại) hoặc từ lùi sang press;
     lý do không quan sát được thì BLANK, không suy ý đồ.
   - ☐ Không chọn press khi đội mình đã mất shape (rest defence mỏng
     như W-1: chỉ còn 1 pivot trước hàng thủ — file 89, pattern cảnh báo,
     không phải giải pháp).
3. **Conditions:**
   - **Trigger kích hoạt:** trigger BLANK — cần đo. Cần đo: điều kiện
     nào (số người đội mình gần bóng, vị trí mất bóng, tư thế carrier đối
     phương, rest defence còn bao nhiêu người goal-side) thì đội chọn
     counter-press, và điều kiện nào thì đội chọn lùi về. Hiện chưa có
     quan sát nào cho ra quy tắc chọn này: P2-4 §9.1 — ngưỡng trigger cho
     mọi loại pressing (T1–T6) BLANK toàn bộ (không cửa sổ nào cho thấy
     một pha press BẮT ĐẦU); spec §7.2 — trigger "lộ bóng" để chuyển từ
     jockey sang tắc bóng BLANK ở mức đo; file 86 lỗ hổng 2 vẫn mở.
   - Điều kiện hoàn thành: có bảng quyết định đo từ trận thật: với mỗi
     lần mất bóng, ghi (vùng mất bóng, số người gần bóng, RD-(a)/RD-(b)
     lúc mất bóng, quyết định press hay lùi, kết quả) — đủ mẫu mới chốt
     quy tắc. Hiện chưa có bảng này.
   - Điều kiện dừng: quyết định được ghi xong cho lần mất bóng đó (press
     hay lùi đã chọn và thực hiện); đổi quyết định giữa chừng thì ghi lý
     do theo file 87 §7.
4. **Tiêu chí thành công đo được:** V10 (spec §6): tỉ lệ đoạt lại bóng
   khi chọn press vs khi chọn lùi — hiện BLANK vì chưa có bảng quyết
   định. V1 (spec §6): % cầu thủ đứng yên theo phase — mục tiêu đo gần
   số thật 7,5% (hiện engine 45,0%); cầu thủ đứng yên trong tick đầu sau
   mất bóng là dấu hiệu quyết định chưa được đưa ra. V4: RD-(a) ≥ 3 và
   RD-(b) ≥ 2 ở thời điểm presence (P2-3 peak 1380) — ngưỡng chốt vẫn
   BLANK.
5. **Nguồn:** P2-4 §9.1 (trigger mọi loại pressing BLANK toàn bộ); spec
   §4.5 (bảng khi nào jockey / áp vào / lùi về — trigger "lộ bóng" BLANK);
   spec §7.2; file 86 lỗ hổng 2; file 87 §7 (lý do chuyển phase);
   file 89 (W-1: rest defence mỏng là cấu trúc cần tránh).
6. **Trạng thái:** BLANK — đầu mục thiếu cần đo/bổ sung; không bịa
   doctrine để lấp. (Bảng spec §4.5 được trích ở Nguồn như bảng tình
   huống đã quan sát, không phải quy tắc quyết định đã chốt.)
7. **Map cơ chế engine:** chưa map, bên engine quyết. Đây là quyết định
   cổng (gate) của vòng L7 (pressing gate): khi nào press, khi nào lùi —
   engine chỉ khóa khi có bảng đo từ trận thật; hiện tại không bịa ngưỡng.

---

### T-67 — Lùi về kèm khu vực 4-4-2 khi bị vượt tuyến pressing (PR-4)

1. **Vai trò quanh carrier:** toàn đội mình — position đổi theo phase từ
   2-3-5 sang 4-4-2 (file 55): LW/RW lùi về MID, số 10 đổi vai trò trong
   cùng line ATT thành tiền đạo thứ hai đá cặp với tiền đạo cắm (file 55).
   Role theo phase đổi từ presser (kèm người) sang kèm khu vực
   (zonal) trong khối 4-4-2. Carrier ở đây là carrier đối phương đã vượt
   qua tuyến pressing của đội mình.
2. **Nhiệm vụ:**
   - ☐ Khi đối thủ triển khai thành công qua tuyến pressing, toàn đội
     chuyển từ kèm người sang kèm khu vực 4-4-2 (file 88, PR-4).
   - ☐ Về đúng vị trí trong khối 4-4-2 (mỗi người về khu vực của mình),
     không đuổi theo người đã vượt qua mình qua cả sân.
   - ☐ Giữ shape 4-4-2 ổn định rồi mới chuyển sang organised defence
     (§2.6 spec) — không xoay shape liên tục làm cầu thủ bối rối
     (D3, file 73, đề xuất của video).
   - ☐ Ghi lý do chuyển theo file 87 §7: press không nổ / press thất bại
     (đối thủ triển khai thành công qua tuyến pressing).
3. **Conditions:**
   - **Trigger kích hoạt:** đối thủ triển khai thành công qua tuyến
     pressing của đội mình. Quan sát được bằng: event chuyền / carry của
     đối phương vượt qua line pressing đầu tiên (bóng từ 1/3 sân mình
     qua tuyến pressing lên giữa sân) trong event log / tracking; hoặc
     đối phương đã nhận bóng phía sau presser đầu tiên của đội mình.
   - Điều kiện hoàn thành: đội mình về đủ shape 4-4-2 (10 cầu thủ ngoài
     đúng line MID/ATT theo file 55) trước khi đối phương vào final-third;
     không còn cầu thủ nào đuổi theo carrier đối phương ngoài khu vực
     của mình. Thời gian về shape (giây / tick): ☐ THIẾU — BLANK.
     Cự ly giữa hai line 4-4-2 (mét): ☐ THIẾU — BLANK.
   - Điều kiện dừng: đã về 4-4-2 ổn định → organised defence (spec
     §2.6); hoặc đoạt lại bóng trong lúc lùi → attacking transition.
4. **Tiêu chí thành công đo được:** V12 (spec §6): shape giữ ngoài 25 m
   (mô tả từ đo tracking, ngưỡng chốt BLANK). V1: % cầu thủ đứng yên theo
   phase — mục tiêu đo gần số thật 7,5%. Số lần đối phương xuyên qua
   4-4-2 sau khi đội mình đã về shape: ☐ THIẾU — BLANK (chưa có metric
   này trong file 31/39 cho riêng PR-4).
5. **Nguồn:** file 88 (PR-4: quy tắc lùi về kèm khu vực 4-4-2 khi bị vượt
   tuyến pressing); file 86 §H (PR-4 đặt giới hạn cho PR-2: kèm người
   không phải trạng thái vĩnh viễn cả trận); spec §2.5, §2.6; file 55
   (4-4-2 là shape nghỉ của 4-2-3-1; số 10 đổi vai trò trong cùng line
   ATT); file 73 (D3: giữ cố định 4-4-2 để dễ tái tổ chức — đề xuất của
   video, chưa phải kết quả đo).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 88; D3 là đề xuất của video
   file 73, chưa phải kết quả đo — không tính là nguồn thứ hai cho PR-4).
7. **Map cơ chế engine:** spec §5 mode TRACK_BACK (về shape) → CONTAIN
   (giữ shape goal-side trong 4-4-2). Vòng L7 (pressing gate) quyết điều
   kiện switch press → retreat; L6 (việt vị deterministic) không áp cho
   mục này. Module chạy đón (M1/M2) — chưa map, bên engine quyết.

---

### T-68 — Pressing kẹp 2 người ở biên: người thứ hai cắt hướng thoát (OP-3)

1. **Vai trò quanh carrier:** HAI cầu thủ đội mình quanh carrier đối
   phương ở biên — position: một presser (thường là FB hoặc winger phía
   bóng) + một presser thứ hai (cầu thủ gần nhất còn lại ở phía bóng).
   Role theo phase: presser thứ nhất chắn một hướng thoát, presser thứ
   hai chắn hướng thoát còn lại — theo movement-mu-bou OP-3: một presser
   chắn hướng vào trong, một chắn dọc biên. Carrier ở đây là carrier đối
   phương bị dồn ra biên, gần cột cờ góc.
2. **Nhiệm vụ:**
   - ☐ Người thứ hai KHÔNG chạy thẳng vào bóng cùng lúc với presser đầu
     tiên — người thứ hai chạy cắt hướng thoát của carrier (spec §4.2).
   - ☐ Cả hai cùng giảm tốc + hạ trọng tâm vào tư thế side-on containment
     khi tới gần carrier (movement-mu-bou OP-3).
   - ☐ Một người chắn hướng vào trong, một người chắn dọc biên — carrier
     đối phương không còn hướng thoát nào ngoài chuyền ngược / phá bóng
     ra ngoài.
   - ☐ Khi carrier thoát kẹp thì lùi về shape (T-67/T-71), không đuổi
     theo qua cả sân.
3. **Conditions:**
   - **Trigger kích hoạt:** carrier đối phương bị dồn ra biên, gần cột
     cờ góc (movement-mu-bou OP-3). Quan sát được bằng: vị trí carrier
     đối phương ở 1/3 biên (tracking: x/z gần đường biên dọc + gần cột
     cờ góc) + presser đầu tiên đã áp sát từ một phía. Điều kiện "dồn ra
     biên" được đo bằng gì (khoảng cách tới biên bao nhiêu mét thì tính
     là đã dồn): ☐ THIẾU — BLANK.
   - Điều kiện hoàn thành: hai presser cùng ở tư thế side-on containment
     quanh carrier, mỗi người chắn một hướng thoát; carrier đối phương
     không chuyền vào trong / dọc biên tự do. Cự ly giữa hai presser và
     carrier (mét): ☐ THIẾU — BLANK.
   - **Cảnh báo ranh giới:** coordinated press / clamp (2 người cùng kẹp
     một carrier) = 0 ca trong toàn bộ pass 1 + P2-4 của trận
     City–Liverpool (spec §3, §4.2; P2-4 T5). Vì vậy kẹp biên OP-3 là
     hành vi từ phân tích chuyển động (movement-mu-bou), KHÔNG phải hành
     vi đã đếm được ca trong trận City–Liverpool; engine sinh clamp như
     phản ứng mặc định khi mất bóng là hành vi giả định, phải ghi rõ
     (P2-4 §5.5). Ngưỡng 5 m cho coordinated press (file 34) không đo
     được ở 360p/1fps — giữ ở mức định tính "2 người cùng kẹp" (P2-4 T5).
   - Điều kiện dừng: bóng ra ngoài → restart; carrier thoát kẹp → lùi
     về shape.
4. **Tiêu chí thành công đo được:** V11 (spec §6): số lần engine sinh T5
   trong một trận — đối chiếu với 0 ca trong trận City–Liverpool; T5 sinh
   ra phải ghi rõ là hành vi giả định. Số lần kẹp biên đoạt lại bóng:
   ☐ THIẾU — BLANK (chưa có ca đếm được trong trận City–Liverpool).
5. **Nguồn:** movement-mu-bou OP-3 (pressing kẹp 2 người ở biên); spec
   §2.5, §4.2 (người thứ hai cắt hướng thoát, không chạy thẳng vào bóng);
   P2-4 T5 (coordinated press = 0 ca; ngưỡng 5 m không đo được ở
   360p/1fps); file 34 (coordinated = 2+ presser trong 5 m).
6. **Trạng thái:** PROVISIONAL (1 nguồn: movement-mu-bou OP-3; cộng cảnh
   báo âm tính từ P2-4 T5 — 0 ca trong trận City–Liverpool, không tính là
   nguồn xác nhận cho kẹp biên).
7. **Map cơ chế engine:** spec §5 — chưa có mode riêng cho "cắt hướng
   thoát" (bên engine quyết; gần nhất là BACK_PRESSURE / CONTAIN ở biên).
   Vòng L7 (pressing gate) quyết khi nào cho phép kẹp 2 người; nếu engine
   cần T5 thì đó là hành vi giả định, phải ghi rõ (P2-4 §5.5, spec §8
   câu hỏi 2 chuyển ba).

---

### T-69 — Tracking back: chạy chậm về giữ shape sau khi mất bóng (L2-5)

1. **Vai trò quanh carrier:** cầu thủ đội mình ở xa bóng / ở tuyến trên
   sau khi mất bóng — position theo phase 2-3-5 (file 55), role theo phase
   đổi từ vai trò tấn công sang tracking-back: chạy về giữ shape. Carrier
   ở đây là carrier đối phương đang triển khai sau khi đoạt bóng; cầu thủ
   tracking-back không áp sát carrier mà chạy về phía sân nhà.
2. **Nhiệm vụ:**
   - ☐ Chạy chậm về giữ shape sau khi mất bóng, tốc độ vừa, mắt nhìn
     bóng (movement-mu-bou L2-5).
   - ☐ Thân hướng về phía bóng trong lúc chạy về — khác pressing (hướng
     về bóng, tốc độ cao) và khác chạy chỗ tấn công (movement-mu-bou
     L2-5).
   - ☐ Về đúng vị trí trong shape 2-3-5 rồi 4-4-2 (T-67), không đứng yên
     chờ bóng tới (lỗi anchor-target, spec §1.3 nguyên tắc 1).
   - ☐ Khi đã về shape thì đổi mode sang CONTAIN (T-71) hoặc organised
     defence (spec §2.6), ghi lý do chuyển theo file 87 §7 (press không
     nổ / đã về shape).
3. **Conditions:**
   - **Trigger kích hoạt:** đội mình mất bóng và đội mình chưa tổ chức
     lại (movement-mu-bou L2-5; spec §2.5). Quan sát được bằng: event mất
     bóng trong log + cầu thủ đội mình ở phía trên bóng (xa cầu môn mình)
     bắt đầu di chuyển về phía sân nhà mà không áp sát carrier đối
     phương.
   - Điều kiện hoàn thành: cầu thủ về tới vị trí shape của mình trong
     2-3-5 / 4-4-2 trước khi đối phương vào final-third. Tốc độ tracking-
     back (m/s): ☐ THIẾU — BLANK (spec §7.1: mọi tốc độ m/s BLANK).
     Thời gian về shape (giây): ☐ THIẾU — BLANK.
   - Điều kiện dừng: đã về shape → organised defence; hoặc đoạt lại bóng
     trong lúc lùi → attacking transition.
4. **Tiêu chí thành công đo được:** V1 (spec §6): % cầu thủ đứng yên theo
   phase — mục tiêu đo gần số thật 7,5% (hiện engine 45,0%); tracking-
   back đúng thì % đứng yên sau mất bóng giảm. V12: shape giữ ngoài 25 m
   (mô tả từ đo tracking, ngưỡng chốt BLANK).
5. **Nguồn:** movement-mu-bou L2-5 (tracking back); spec §2.5 (bảng
   defensive transition), §5.2 (mode TRACK_BACK); file 55 (shape 2-3-5 →
   4-4-2); file 87 §7 (lý do chuyển phase).
6. **Trạng thái:** PROVISIONAL (1 nguồn: movement-mu-bou L2-5).
7. **Map cơ chế engine:** spec §5 mode TRACK_BACK (chạy chậm về giữ shape,
   thân hướng về phía bóng). Module chạy đón (M1/M2) — chưa map, bên engine
   quyết. Vòng L5c (runs đón bóng) không áp cho mục này; đây là chạy về
   không bóng sau mất bóng.

---

### T-70 — Rest defence 2-3-5 sau mất bóng: 2 CB + 3 tiền vệ giữ RD-(a) + RD-(b)

1. **Vai trò quanh carrier:** 2 CB + 3 tiền vệ đội mình phía sau bóng —
   position DEF + MID trong shape 2-3-5 (file 55): rest defence lúc này
   chỉ còn 2 CB + 3 tiền vệ. Role theo phase: rest defence — giữ màn chắn
   trước cầu môn mình để đề phòng phản công (spec §1.2, §4.4). Carrier ở
   đây là carrier đối phương đang phản công sau khi đoạt bóng.
2. **Nhiệm vụ:**
   - ☐ Giữ đủ người phía sau bóng trong suốt defensive transition — không
     dâng toàn đội lên counter-press mà không giữ rest defence (spec §5.3
     ràng buộc 3; W-1 là cảnh báo: chỉ còn 1 pivot trước hàng thủ thì
     thủng lưới từ trả ngược — file 89).
   - ☐ Ghi HAI số rest defence, không ghi một số (spec §4.4, bài học
     P2-1/P2-3): RD-(a) số người goal-side visible (giữa bóng và cầu môn
     mình); RD-(b) số người ở làn sút / bọc lót (trong hành lang trực tiếp
     từ người có khả năng sút tới cầu môn mình, hoặc sát hành lang đó).
   - ☐ Số đông goal-side ≠ có cover ở làn sút — Liverpool ở bàn 1 (vòng
     02, P2-3): ≥8 áo đỏ + GK nhưng 0 người ở làn sút tại thời điểm sút
     (spec §4.4).
   - ☐ Khi đối phương sút thì ghi RD-(a)/RD-(b) tại thời điểm sút (đo từ
     góc rộng / tactical cam) — ngoài frame = UNKNOWN, không đoán.
3. **Conditions:**
   - **Trigger kích hoạt:** trigger BLANK — cần đo. Cần đo: tại tick mất
     bóng, rest defence 2-3-5 cần bao nhiêu người goal-side (RD-(a)) và
     bao nhiêu người ở làn sút (RD-(b)) thì được coi là đủ — hiện chưa có
     sơ đồ rest defence tường minh có số người / cự ly cho 2-3-5 (file 86
     lỗ hổng 1, vẫn mở sau ngày 05/11). Chỉ có D5 có số người cụ thể
     (3 CB khi tấn công vòng cấm — file 79), không áp cho shape 2-3-5 sau
     mất bóng.
   - Điều kiện hoàn thành: RD-(a) + RD-(b) được ghi ở mọi thời điểm sút
     của đối phương trong defensive transition; số người tối thiểu cho
     từng shape vẫn BLANK trừ D5 (spec §7.3). Số đo duy nhất ở mức chặt:
     peak 1380 (Liverpool tấn công cầu môn City), RD-(a) ~3–4, RD-(b)
     ~2–3 — nhưng đó là số ở thời điểm PRESENCE, không phải thời điểm sút
     (P2-3, spec §4.4).
   - Điều kiện dừng: đội mình về 4-4-2 ổn định (T-67) → rest defence
     chuyển sang organised defence; hoặc đoạt lại bóng → attacking
     transition.
4. **Tiêu chí thành công đo được:** V4 (spec §6): RD-(a) + RD-(b) tại thời
   điểm sút — mục tiêu đo RD-(a) ≥ 3 và RD-(b) ≥ 2 ở thời điểm presence
   (số duy nhất đo được: peak 1380); ngưỡng chốt vẫn BLANK, cần đo thêm.
   RD-(a)/RD-(b) của City tại thời điểm sút của cả 4 bàn = BLANK (camera
   broadcast crop vào final-third, cầu thủ phía sau bóng ngoài frame —
   P2-3, spec §4.4).
5. **Nguồn:** file 55 (rest defence 2-3-5 chỉ còn 2 CB + 3 tiền vệ); spec
   §2.5, §4.4 (RD-(a)/RD-(b), peak 1380, bàn 1 Liverpool 0 người ở làn
   sút); file 86 lỗ hổng 1 (rest defence cho 3-2-5, 2-2-6, 4-4-2 vẫn mở)
   và §I.1/§M.1/§Q.1; file 79 (D5: rest defence duy nhất có số người cụ
   thể); P2-3 (RD-(a)/RD-(b) tại thời điểm sút = BLANK cho cả 4 bàn);
   file 89 (W-1: pattern cảnh báo, không phải giải pháp).
6. **Trạng thái:** BLANK — đầu mục thiếu cần đo/bổ sung; không bịa
   doctrine để lấp. (Số RD-(a) ~3–4 / RD-(b) ~2–3 ở peak 1380 được ghi ở
   Conditions như số ở thời điểm presence, không phải ngưỡng chốt.)
7. **Map cơ chế engine:** spec §5 mode REST_DEFENCE (giữ vị trí phía sau
   bóng, giữ RD-(a) + RD-(b)); ràng buộc §5.3(3): rest defence tối thiểu
   phía sau bóng, ưu tiên 1 trong thứ tự §5.4 (đề xuất của spec, chưa có
   dossier nào đo — cần đo trước khi khóa). Chưa map module cụ thể, bên
   engine quyết.

---

### T-71 — Người giữ shape goal-side / bọc lót: không lao vào cùng presser (cover + containment)

1. **Vai trò quanh carrier:** cầu thủ đội mình còn lại quanh carrier đối
   phương — position bất kỳ trong shape 2-3-5 (file 55), role theo phase:
   cover / containment. Gồm hai vai trò con trong cùng một đầu mục vì
   cùng một nhiệm vụ giữ shape: (a) người thứ hai bọc lót sau presser
   đầu tiên (spec §4.2; D1, file 81); (b) người giữ shape goal-side,
   khép vào từ phía goal-side trong khi cụm vẫn nén (T3, P2-4). Carrier
   ở đây là carrier đối phương đang bị presser đầu tiên áp sát hoặc đang
   tiến lên.
2. **Nhiệm vụ:**
   - ☐ Người thứ hai KHÔNG chạy thẳng vào bóng cùng lúc với presser đầu
     tiên — đứng ở vị trí bọc lót: sau presser đầu tiên, giữa presser và
     cầu môn mình, sẵn sàng bọc khi presser bị vượt qua (spec §4.2;
     D1, file 81 — giữ shape nhờ vị trí hỗ trợ).
   - ☐ Giữ shape goal-side: đứng giữa bóng và cầu môn mình, khép vào
     carrier từ phía goal-side trong khi cụm vẫn nén (T3, P2-4 §5.3) —
     bảo vệ cầu môn là ưu tiên trên cướp bóng.
   - ☐ Giữ containment mà không press-out: đội không bóng có thể giữ
     shape mà KHÔNG press suốt một window 6–11 giây (P2-4 §4: Liverpool
     containment f300–f310, 11 giây, press-jump = 0; City deep block
     f5395–f5405, 11 frame, press-out = 0).
   - ☐ Không nhầm presence với press (P2-4 N2) và không lấy gesture làm
     trigger (P2-4 N1): bóng ở vùng arc / final-third chỉ cho ra goal-side
     shape + T3 khép nhẹ, không cho ra press-out hay swarm.
3. **Conditions:**
   - **Trigger kích hoạt:** trigger BLANK — cần đo. Cần đo: điều kiện nào
     thì một cầu thủ chọn cover/containment thay vì lao vào press — hiện
     P2-4 §9.1: nguyên nhân trigger của mọi loại (T1–T6) = chưa quan sát;
     không cửa sổ nào cho thấy một pha press BẮT ĐẦU. Điều quan sát được
     chỉ là hành vi: T3 khép vào từ goal-side khi carrier tiến vào arc
     (f904–f905, f638, f4712) — nhưng "carrier tiến vào arc" chỉ là lãnh
     thổ, không phải tín hiệu trigger đã chứng minh (P2-4 §2.1, T3).
   - Điều kiện hoàn thành: cụm đội mình vẫn nén goal-side trong khi khép
     vào; press-out count = 0; không có cầu thủ nào rời cụm lao lên
     (T6 = 0 ca, P2-4 §4). Cự ly cover sau presser (mét): ☐ THIẾU — BLANK.
     Cự ly khép vào của T3 (mét): ☐ THIẾU — BLANK (P2-4 §9.2).
   - Điều kiện dừng: presser đầu tiên bị vượt qua → cover trở thành
     presser / jockey mới (spec §4.1); hoặc đội về 4-4-2 (T-67); hoặc
     đoạt lại bóng → attacking transition.
4. **Tiêu chí thành công đo được:** V5 (spec §6): % episode jockey vs
   lao vào — mục tiêu đo gần số thật 41% episode jockey. V6: tỉ lệ quãng
   đường trong bán kính press — mục tiêu đo gần số thật 14,8% (hiện
   engine 38%, gấp 2,6 lần). V12: shape giữ ngoài 25 m (mô tả từ đo
   tracking, ngưỡng chốt BLANK). V11: số lần engine sinh T6 ngoài mẫu
   trận thật — phải ghi rõ là hành vi giả định.
5. **Nguồn:** spec §4.2 (người thứ hai bọc lót), §4.3 (giữ shape
   goal-side), §1.4 (jockey 41%, hút về bóng gấp 2,6 lần, shape ngoài
   25 m); P2-4 T3 (3 episode: f904–f905, f638, f4712), §4 (cửa sổ âm
   tính T6), §5.3 (bảo vệ cầu môn trên cướp bóng), N1 (gesture không phải
   trigger), N2 (presence không phải press), §9.1–§9.2 (trigger BLANK,
   khoảng cách mét BLANK); file 81 (D1: giữ shape nhờ vị trí hỗ trợ).
6. **Trạng thái:** PROVISIONAL (2 nguồn: spec §4.2/§4.3 + P2-4 T3 với 3
   episode; trigger của T3 vẫn BLANK — xem Conditions).
7. **Map cơ chế engine:** spec §5 mode COVER (đứng sau presser đồng đội,
   bọc lót) + CONTAIN (giữ shape goal-side, dịch thành khối theo bóng).
   Ràng buộc §5.3(6): presser không được rời shape để lao vào bóng khi
   chưa có trigger. Vòng L7 (pressing gate) quyết ngưỡng cover → press;
   L9 (Inspire, PES 2021 — đồng đội phản ứng theo playstyle/role của
   carrier) chưa map cho mục này, bên engine quyết.

---

### T-72 — Cửa sổ đo counter-press: 5 giây (file 61) hay 10 giây (lỗ hổng 5) — đầu mục thiếu cần đo

1. **Vai trò quanh carrier:** toàn đội mình trong cửa sổ transition sau
   mất bóng — position theo phase 2-3-5 (file 55), role theo phase: chưa
   gán role đo riêng cho từng người trong cửa sổ này vì bản thân cửa sổ
   đo còn chưa chốt — đây chính là nội dung thiếu của mục này. Carrier ở
   đây là carrier đối phương trong cửa sổ transition sau khi đội mình mất
   bóng.
2. **Nhiệm vụ:**
   - ☐ Ghi rõ đang dùng cửa sổ nào khi đo counter-press: 5 giây (file 61:
     150 tick @ 30 Hz, PROVISIONAL) hay 10 giây (lỗ hổng pattern số 5:
     "10 giây đầu sau đoạt bóng") — không gộp hai cửa sổ thành một
     (spec §2.4).
   - ☐ Đếm số lần đoạt lại bóng trong từng cửa sổ (5 giây và 10 giây
     riêng) sau mỗi lần mất bóng, kèm tick mất bóng và tick đoạt lại.
   - ☐ Ghi rõ cửa sổ chỉ mở khi possession đổi chủ bằng giành bóng
     open-play (tackle / interception / clearance / GK parry); kickoff /
     throw-in / corner / phạt không mở cửa sổ (file 61; spec §2.4).
   - ☐ Không dùng tỉ lệ bàn thắng từ đợt cầm bóng dưới 10 giây làm tỉ lệ
     đoạt lại bóng — mẫu số của TR-1 là bàn thắng, không phải số lần đoạt
     bóng (file 86 §H, TR-1 một phần).
3. **Conditions:**
   - **Trigger kích hoạt:** trigger BLANK — cần đo. Cần đo: cửa sổ nào
     (5 giây hay 10 giây) phản ánh đúng counter-pressing sau mất bóng —
     hiện chưa có quy tắc 10 giây sau đoạt bóng (file 86 §I.5/§M.5/§Q.5:
     TR-1 một phần, video chỉ cho tỉ lệ bàn thắng từ đợt cầm bóng dưới 10
     giây, mẫu số là bàn thắng, không phải số lần đoạt bóng); cửa sổ 5
     giây của file 61 là PROVISIONAL cho class chuyền TRANSITION, chưa
     phải quy tắc counter-pressing đã chốt. Câu hỏi chuyển ba (spec §8
     câu hỏi 5): cửa sổ transition dùng 5 giây hay 10 giây khi đo V10 —
     chưa có quyết.
   - Điều kiện hoàn thành: có số đo đoạt lại bóng trong cả hai cửa sổ
     trên cùng một fixture (ví dụ MU–Arsenal, seed 42 / 1 / 2 như các lần
     đo trước — spec §6), đủ mẫu mới chốt cửa sổ nào dùng cho V10.
   - Điều kiện dừng: hết cửa sổ transition mà chưa đoạt lại bóng → đối
     phương đã tổ chức lại → chuyển sang organised attack / organised
     defence (spec §2.4: khi hết cửa sổ transition hoặc khi đối phương đã
     tổ chức lại).
4. **Tiêu chí thành công đo được:** V10 (spec §6): số lần counter-press
   đoạt lại bóng trong cửa sổ transition — ghi rõ đang dùng cửa sổ nào;
   hiện tại BLANK (GP-1 thiếu cự ly và cửa sổ thời gian — spec §6).
   File 61 class TRANSITION: chuyền trong cửa sổ transition VÀ advancing
   thì là TRANSITION (file 61) — class chuyền sau đoạt lại bóng, không
   phải metric đoạt lại bóng.
5. **Nguồn:** file 61 (cửa sổ transition 150 tick @ 30 Hz = 5 giây,
   PROVISIONAL; chỉ mở khi possession đổi chủ bằng giành bóng open-play);
   spec §2.4 (hai cửa sổ 5 giây và 10 giây khác nhau, không gộp), §6
   (V10), §8 câu hỏi 5 (chuyển ba: dùng 5 giây hay 10 giây khi đo V10);
   file 86 §H (TR-1 một phần: tỉ lệ bàn thắng dưới 10 giây, mẫu số là bàn
   thắng), §I.5/§M.5/§Q.5 (lỗ hổng 5 vẫn mở); file 97 (tỉ lệ 50% bàn
   thắng của Pháp trong vòng 3 đường chuyền sau khi giành bóng — ghi nhận
   cạnh TR-1, mẫu số là bàn thắng, không thay thế TR-1).
6. **Trạng thái:** BLANK — đầu mục thiếu cần đo/bổ sung; không bịa
   doctrine để lấp. (Cửa sổ 5 giây của file 61 được ghi ở Conditions như
   cửa sổ PROVISIONAL cho class chuyền, không phải quy tắc counter-press
   đã chốt.)
7. **Map cơ chế engine:** chưa map, bên engine quyết. Khi ba quyết cửa sổ
   (spec §8 câu hỏi 5), V10 mới đo được; hiện tại engine ghi rõ đang dùng
   cửa sổ nào trong log, không gộp 5 giây và 10 giây thành một.

---

## Tổng kết phase 5

| ID | Tên mục | Trạng thái |
|---|---|---|
| T-61 | Nhận diện trigger gegenpressing (GP-1) | PROVISIONAL (1 nguồn: file 89) |
| T-62 | Tiền đạo theo tiền vệ phòng ngự đối phương | PROVISIONAL (1 nguồn: file 89 + T2 P2-4) |
| T-63 | Cánh theo hậu vệ biên đối phương | PROVISIONAL (1 nguồn: file 89) |
| T-64 | Tiền vệ trung tâm bị kích hoạt ập vào | PROVISIONAL (1 nguồn: file 89) |
| T-65 | Số người counter-press và cự ly counter-press | BLANK |
| T-66 | Khi nào counter-press, khi nào lùi về | BLANK |
| T-67 | Lùi về kèm khu vực 4-4-2 khi bị vượt tuyến (PR-4) | PROVISIONAL (1 nguồn: file 88) |
| T-68 | Pressing kẹp 2 người ở biên: người thứ hai cắt hướng thoát | PROVISIONAL (1 nguồn: movement-mu-bou OP-3) |
| T-69 | Tracking back: chạy chậm về giữ shape | PROVISIONAL (1 nguồn: movement-mu-bou L2-5) |
| T-70 | Rest defence 2-3-5: 2 CB + 3 tiền vệ giữ RD-(a) + RD-(b) | BLANK |
| T-71 | Người giữ shape goal-side / bọc lót | PROVISIONAL (2 nguồn: spec §4.2/§4.3 + P2-4 T3) |
| T-72 | Cửa sổ đo counter-press: 5 giây hay 10 giây | BLANK |

Tổng: 12/12 đầu mục. PROVISIONAL: 8 mục (T-61, T-62, T-63, T-64, T-67,
T-68, T-69, T-71). BLANK: 4 mục (T-65, T-66, T-70, T-72). Không mục nào
ghi số bịa, không mục nào nâng pattern 1 lần thành luật chung.

## Nguồn chung của file

- Spec: `modern-football/off-ball-movement-around-carrier-spec.md`
  (§1.2, §1.3, §1.4, §2.5, §2.6, §3, §4.1–§4.5, §5, §6 V1/V4/V5/V6/V10/
  V11/V12, §7, §8 câu hỏi 2 và 5).
- File 86: `modern-football/86-pattern-index.md` (§H GP-1/PR-4, lỗ hổng
  1–2–5–6, §I/§M/§Q cập nhật sau 01/11, 03/11, 05/11).
- File 55: `modern-football/55-phase-shapes.md` (2-3-5, 4-4-2, rest
  defence 2 CB + 3 tiền vệ).
- File 52: `modern-football/52-position-vs-role.md` (position ≠ role;
  role đổi theo phase).
- File 53: `modern-football/53-liberation.md` (gánh theo tình huống).
- File 54: `modern-football/54-action-flags.md` (cờ chỉ có nghĩa khi có
  expectation + outcome).
- File 87: `modern-football/87-phase-state-law.md` (Luật 1, Luật 2, §7 lý
  do chuyển phase).
- File 61: `modern-football/61-pass-classes.md` (cửa sổ transition 150
  tick = 5 giây, PROVISIONAL; class TRANSITION).
- File 34: `modern-football/34-pressing-effectiveness.md` (coordinated =
  2+ presser trong 5 m).
- P2-4: `cycles/cycle-city-liv-pass2-2026-11-03/tactics/tactics-pass2-P2-4.md`
  (T1–T6, N1–N3, §4 cửa sổ âm tính, §5.5, §9 BLANK, §10 câu hỏi).
- P2-3: `cycles/cycle-city-liv-pass2-2026-11-03/tactics/tactics-pass2-P2-3.md`
  (RD-(a)/RD-(b), peak 1380).
- movement-mu-bou: `analysis/movement-mu-bou.md` (OP-1, OP-3, L2-5).
- File 88 (PR-4), file 89 (GP-1, W-1), file 94 (trigger counter-pressing
  trong bài tập) — qua file 86.
