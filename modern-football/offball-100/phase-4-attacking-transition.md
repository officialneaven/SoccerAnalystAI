# Phase 4 — Attacking Transition (10 giây đầu sau đoạt bóng)

☐ Not done, PROVISIONAL, chưa qua LAP-10X, chưa qua QC độc lập, chưa được ba duyệt.

Ngày: 2026-11-07. Thuộc bộ 100 đầu mục thông tin chiến thuật off-ball
(`offball-100/`). Phase này: T-51 tới T-60 (10 đầu mục, liên tục, không trùng).

## Phạm vi và quy tắc đọc

- **Phase:** ATTACKING TRANSITION — 10 giây đầu sau khi đội mình đoạt
  bóng (đổi quyền kiểm soát bằng giành bóng open-play: tackle /
  interception / clearance / GK parry — theo file 61). Hết cửa sổ
  transition, hoặc đối phương đã tổ chức lại, thì chuyển sang tấn công
  tổ chức (spec §2.3).
- **Hai cửa sổ khác nhau, không gộp:** file 61 dùng cửa sổ transition
  **150 tick @ 30 Hz = 5 giây** (PROVISIONAL) cho class chuyền
  TRANSITION; lỗ hổng pattern số 5 (file 86 §G.5, §I.5) nói về
  **"10 giây đầu sau đoạt bóng"**. File này lấy mốc 10 giây làm phạm vi
  phase theo tên gọi của bộ 100, nhưng mọi đo lường phải ghi rõ đang
  dùng cửa sổ nào (5 giây hay 10 giây) — xem T-58.
- **Shape theo phase (file 55):** file 55 không cho số shape riêng cho
  attacking transition (chỉ có build-up 3-2-5, progression 3-2-5, tấn
  công tổ chức 2-2-6, chuyển đổi phòng ngự 2-3-5, phòng ngự tổ chức
  4-4-2). Shape lúc đoạt bóng trong phase này là BLANK — mỗi mục dưới
  đây ghi vị trí tương đối so với carrier/bóng, không gán shape số.
- **Không có trong file này:** transition chase của phía phòng ngự (T4,
  P2-4: 0 ca đủ chuẩn trong trận City–Liverpool) không phải vai trò
  tấn công nên không có mục riêng; **W5 đã bị loại khỏi catalog
  transition chase** — W5 là chạy song song rồi phân kỳ, KHÔNG phải
  transition chase (FIXES-pass4 F2, P2-4 §7) — không ghi W5 là
  transition chase ở bất cứ mục nào.
- **Quy tắc chung:** không bịa số, không bịa tên cầu thủ/đội/trận; claim
  nào cũng ghi nguồn; thiếu thì BLANK. Pattern xuất hiện một lần không
  nâng thành luật chung (file 86). Dossier INCONCLUSIVE không trình bày
  như đã chốt. Mỗi mục đúng 7 khối: (1) Vai trò quanh carrier,
  (2) Nhiệm vụ, (3) Conditions (trigger riêng một dòng trước, rồi điều
  kiện hoàn thành), (4) Tiêu chí thành công đo được, (5) Nguồn,
  (6) Trạng thái, (7) Map cơ chế engine.
- **Đếm trạng thái:** 7 mục PROVISIONAL (T-51, T-52, T-53, T-54, T-55,
  T-56, T-60) và 3 mục BLANK (T-57, T-58, T-59).

---

### T-51 — Carrier đoạt bóng tấn công trực diện (TR-1)

1. **Vai trò quanh carrier:** Người đoạt bóng chính là carrier mới.
   Position: vị trí của người đoạt bóng tại thời điểm đoạt bóng (không
   cố định — có thể là tiền đạo, tiền vệ, hậu vệ dâng cao). Role trong
   phase này: carrier tấn công trực diện (spec §2.4, TR-1). Role đổi
   theo phase (file 52): cùng một cầu thủ, trước khi đoạt bóng mang
   role phòng ngự/presser, sau khi đoạt bóng đổi thành carrier.
2. **Nhiệm vụ:**
   - ☐ Ngay sau đoạt bóng, tấn công thẳng vào khung thành đối phương
     càng nhanh càng tốt, không chuyền ngang/chuyền về giữ bóng trừ khi
     đường tiến lên đã đóng.
   - ☐ Giữ bóng sống và tiến lên trong cửa sổ transition (5 giây file 61
     / 10 giây lỗ hổng 5 — ghi rõ cửa sổ đang dùng khi đo).
   - ☐ Nếu bị áp sát ngay thì che bóng + xoay thoát bằng thân người
     (spec §3, pass3-C4: carrier thắng nhịp 1v1 bằng thân người, không
     chỉ bằng tốc độ) rồi mới chuyền hoặc tiếp tục carry.
3. **Conditions:**
   - **Trigger:** đoạt bóng cao bằng giành bóng open-play (tackle /
     interception / clearance / GK parry) — quan sát được bằng event đổi
     quyền kiểm soát trong event log (file 61: chỉ open-play mới mở cửa
     sổ transition; kickoff / throw-in / corner / phạt không mở cửa sổ).
   - **Điều kiện hoàn thành:** bóng đã tiến lên (chuyền/carry advancing
     theo file 61: tiến ≥ 10 m hoặc phá tuyến — lineBroken, file 54)
     trong cửa sổ transition; hoặc carrier đã tạo ra một đường chuyền
     thuộc class TRANSITION (file 61, ưu tiên 0: trong cửa sổ + advancing).
   - ☐ THIẾU — BLANK: cự ly "đoạt bóng cao" là bao xa khỏi cầu môn đối
     phương thì tính là cao (chưa có ngưỡng mét); tốc độ carry yêu cầu
     (chưa đo).
4. **Tiêu chí thành công đo được:** file 61 — số chuyền class TRANSITION
   (attempts + successes, báo tổng/trận/per90) sau đoạt bóng; tỉ lệ
   đợt transition có ít nhất một chuyền advancing trong cửa sổ. Spec
   V1/V2 tách theo phase transition: % cầu thủ đứng yên và % receiver
   đứng yên trong phase này (mục tiêu số thật 7,5% / 17,1% — spec §6,
   là mục tiêu đo, không phải cam kết). ☐ BLANK: tỉ lệ đợt đoạt bóng
   dẫn tới sút/bàn (mẫu số phải là số lần đoạt bóng, không phải số bàn
   thắng — TR-1 chỉ có tỉ lệ bàn thắng từ đợt cầm bóng dưới 10 giây,
   mẫu số là bàn thắng, file 86 §H).
5. **Nguồn:** spec §2.4 (TR-1, file 89 — một phần); file 86 §H (TR-1);
   file 61 (cửa sổ 150 tick = 5 giây, class TRANSITION); spec §3
   (carrier giữ bóng bằng thân người, pass3-C4).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 89 qua spec §2.4 / file 86
   TR-1; TR-1 là pattern một phần, chưa đủ thành pattern transition
   10 giây hoàn chỉnh — file 86 §I.5, lỗ hổng 5 vẫn mở).
7. **Map cơ chế engine:** chưa map chắc — bên engine quyết. Gợi ý đối
   chiếu: spec §5 mode RUN_IN_BEHIND / SUPPORT cho đồng đội quanh
   carrier này; carrier cần mode "shield + turn" (spec §3), không chỉ
   mode sprint; cửa sổ transition 150 tick đã có tiền lệ trong sim
   (file 61: lastPossessionTick + intent phạm lỗi chặn phản công) nhưng
   với mục đích transition vẫn PROVISIONAL.

### T-52 — Runner in behind trong transition (chạy chiều sâu sau lưng hàng thủ chưa kịp tổ chức lại)

1. **Vai trò quanh carrier:** Runner in behind (spec §1.2: chạy sau
   lưng hàng thủ đối phương, thường chạy chéo). Position: tiền đạo /
   tiền vệ cánh / tiền vệ tấn công ở phía trước carrier tại thời điểm
   đoạt bóng. Role trong phase này: runner chiều sâu — khác role của
   cùng cầu thủ ở organised attack ở chỗ hàng thủ đối phương chưa kịp
   tổ chức lại (đang chuyển từ tấn công sang phòng ngự), nên khoảng
   trống sau lưng lớn hơn và thời gian quyết định ngắn hơn. Role đổi
   theo phase (file 52).
2. **Nhiệm vụ:**
   - ☐ Ngay khi đội đoạt bóng, chạy chiều sâu sau lưng hàng thủ đối
     phương (thường chạy chéo để tránh việt vị — spec §1.2, §5.3 ràng
     buộc 1), tạo option chuyền xuyên / chuyền chiều sâu cho carrier.
   - ☐ Kéo giãn hàng thủ đối phương ngay cả khi không nhận được bóng
     (chạy để mở khoảng trống cho đồng đội — kỳ vọng ghi trước theo
     file 54, nếu không thì cờ = BLANK).
   - ☐ Không chạy vào vị trí việt vị (spec §5.3 ràng buộc 1: engine
     phải kiểm tra việt vị trước khi cho runner chạy).
3. **Conditions:**
   - **Trigger:** đội mình đoạt bóng bằng giành bóng open-play — quan
     sát được bằng event đổi quyền kiểm soát (file 61). Runner bắt đầu
     chạy trong cửa sổ transition sau trigger này.
   - **Điều kiện hoàn thành:** runner đã ở vị trí sau lưng hàng thủ đối
     phương (hoặc đã kéo được hậu vệ đối phương chạy theo) trước khi
     cửa sổ transition hết; hoặc carrier đã có option chuyền xuyên tuyến
     tới runner (chuyền thuộc class TRANSITION nếu advancing trong cửa
     sổ, file 61).
   - ☐ THIẾU — BLANK: cự ly bắt đầu chạy, góc chạy chéo, tốc độ chạy
     chiều sâu (chưa đo — spec §7.1); có cần eye contact với carrier
     như C3 (file 77) hay không — C3 là cơ chế ở progression, KHÔNG có
     bằng chứng áp dụng trong transition, nên không ghi eye contact
     làm trigger ở đây.
4. **Tiêu chí thành công đo được:** số lần runner nhận được chuyền xuyên
   / chuyền chiều sâu trong cửa sổ transition (đếm từ event log, class
   TRANSITION theo file 61); số lần pin/kéo giãn thành công — chỉ đếm
   khi đã ghi kỳ vọng trước (file 54, spec V8 tương tự cho pin).
   ☐ BLANK: ngưỡng tỉ lệ/thời gian (bao nhiêu giây sau đoạt bóng thì
   runner phải bắt đầu chạy mới tính là kịp — chưa đo).
5. **Nguồn:** spec §1.2 (định nghĩa runner in behind); spec §2.4
   (TR-1: tấn công thẳng sau đoạt bóng cao); spec §5.3 ràng buộc 1
   (không việt vị); file 61 (class TRANSITION). Lưu ý: C3 (file 77,
   chạy chiều sâu sau eye contact) KHÔNG dùng làm nguồn cho mục này
   vì C3 thuộc progression, không phải transition.
6. **Trạng thái:** PROVISIONAL (1 nguồn: spec §2.4 TR-1 / file 89 —
   TR-1 chỉ nói "tấn công thẳng, tiền vệ băng lên", không mô tả riêng
   runner in behind trong transition; vai trò runner ở đây suy từ định
   nghĩa §1.2, chưa có dossier nào đo riêng runner trong transition).
7. **Map cơ chế engine:** spec §5 mode RUN_IN_BEHIND; kiểm tra việt vị
   trước khi chạy (spec §5.3 ràng buộc 1; L6 việt vị deterministic —
   bên engine quyết). Chưa map tốc độ/góc chạy — BLANK, bên engine
   không tự bịa tham số.

### T-53 — Tiền vệ băng lên muộn (late runner) sau đoạt bóng cao

1. **Vai trò quanh carrier:** Late runner (spec §1.2: cầu thủ từ tuyến
   dưới băng lên vào khoảng trống phía sau). Position: tiền vệ trung
   tâm / tiền vệ phòng ngự ở tuyến dưới so với carrier tại thời điểm
   đoạt bóng. Role trong phase này: late runner băng lên tạo khác biệt
   (TR-1: "tiền vệ băng lên tạo khác biệt"). Role đổi theo phase
   (file 52): cùng một tiền vệ, trước đoạt bóng mang role giữ vị trí /
   rest defence, sau đoạt bóng đổi thành late runner — đổi mode phải
   ghi lý do theo file 87 §7 (lý do ở đây: đổi quyền kiểm soát).
2. **Nhiệm vụ:**
   - ☐ Từ tuyến dưới băng lên vào khoảng trống phía sau hàng thủ đối
     phương / phía sau tiền đạo đã kéo người, trong cửa sổ transition.
   - ☐ Trở thành option nhận bóng thứ hai sau runner in behind (T-52),
     hoặc người dứt điểm từ tuyến hai nếu bóng được trả ngược.
   - ☐ Không băng lên cùng lúc với toàn bộ tuyến dưới — phải còn người
     giữ rest defence (spec §5.4 thứ tự ưu tiên: rest defence (1)
     thắng late run (5)).
3. **Conditions:**
   - **Trigger:** đoạt bóng cao (đặc biệt sau gegenpressing — TR-1,
     file 89) — quan sát được bằng event đoạt bóng ở khu vực cao
     (vùng final-third/mid cao theo file 61: zone) + đổi quyền kiểm
     soát open-play.
   - **Điều kiện hoàn thành:** tiền vệ đã vào được khoảng trống phía
     sau tuyến pressing/hàng thủ đối phương trong cửa sổ transition;
     hoặc đã nhận bóng ở vị trí đó (trở thành carrier mới).
   - ☐ THIẾU — BLANK: "đoạt bóng cao" chưa có ngưỡng mét/vùng chốt;
     số tiền vệ được băng lên cùng lúc (chưa có số người); tốc độ băng
     lên (chưa đo).
4. **Tiêu chí thành công đo được:** số lần late runner nhận bóng trong
   cửa sổ transition sau đoạt bóng cao (đếm từ event log, class
   TRANSITION nếu advancing, file 61). Spec V2 tách theo phase
   transition: % receiver đứng yên trong phase này (mục tiêu số thật
   17,1%). ☐ BLANK: tỉ lệ late run dẫn tới sút (chưa có mẫu số đo).
5. **Nguồn:** spec §2.4 (TR-1, file 89: "tiền vệ băng lên tạo khác
   biệt"); file 86 §H (TR-1); spec §1.2 (định nghĩa late runner, nguồn
   gốc B5 file 84 — B5 là ở organised attack, chỉ mượn định nghĩa vai
   trò, không mượn trigger); spec §5.4 (thứ tự ưu tiên rest defence
   thắng late run — đề xuất của spec, chưa có dossier đo).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 89 qua TR-1; TR-1 là
   pattern một phần — chỉ có tỉ lệ bàn thắng từ đợt cầm bóng dưới
   10 giây, mẫu số là bàn thắng, không phải số lần đoạt bóng).
7. **Map cơ chế engine:** spec §5 mode LATE_RUN; M1/M2 chạy đón
   (L5c) chỉ áp cho receiver chạy đón bóng — late runner băng lên
   không bóng thì module nào phụ trách là bên engine quyết. Ưu tiên
   rest defence (§5.4) là đề xuất, chưa khóa.

### T-54 — Support gần sau đoạt bóng (option chuyền ngắn an toàn cho carrier mới)

1. **Vai trò quanh carrier:** Support gần — near support (spec §1.2:
   cầu thủ đứng gần carrier, tạo tam giác chuyền). Position: cầu thủ
   gần carrier nhất tại thời điểm đoạt bóng (thường là tiền vệ / hậu
   vệ biên gần đó). Role trong phase này: support gần — làm option
   nhận bóng ngắn an toàn để carrier có đường thoát khi bị áp sát ngay
   sau đoạt bóng (đối phương counter-press). Role đổi theo phase
   (file 52).
2. **Nhiệm vụ:**
   - ☐ Di chuyển tới vị trí tạo tam giác chuyền quanh carrier mới
     (spec §6 V3: 1 support gần + 1 option xa + 1 third man), để
     carrier không bị cô lập khi đối phương ập vào ngay sau mất bóng.
   - ☐ Không đứng chắn đường chuyền từ carrier tới third man / runner
     (spec §5.3 ràng buộc 5).
   - ☐ Không chạy vào cùng một điểm / cùng một lane với đồng đội khác
     (spec §5.3 ràng buộc 2: hai target trùng nhau thì một người đổi
     mode).
3. **Conditions:**
   - **Trigger:** đội mình đoạt bóng bằng giành bóng open-play — quan
     sát được bằng event đổi quyền kiểm soát (file 61); đồng thời
     carrier mới đang bị áp sát hoặc có nguy cơ bị áp sát ngay (đối
     phương counter-press sau mất bóng — GP-1, file 89, là phía đối
     phương; trigger "bị áp sát" đo bằng đối thủ gần nhất ≤ 3 m lúc
     carrier nhận bóng, chuẩn file 61 underPressure).
   - **Điều kiện hoàn thành:** carrier có ít nhất một option chuyền
     ngắn an toàn (support gần trong tầm chuyền) trong cửa sổ
     transition; hoặc tam giác hỗ trợ V3 tồn tại ở tick carrier có
     bóng.
   - ☐ THIẾU — BLANK: cự ly mét của tam giác chuyền (support gần cách
     carrier bao xa — spec §7.1 BLANK); tỉ lệ tick cần có tam giác
     (spec V3: "tỉ lệ cụ thể BLANK").
4. **Tiêu chí thành công đo được:** spec V3 — tam giác hỗ trợ quanh
   carrier có tồn tại không (có/không theo phase, đếm mỗi tick carrier
   có bóng); file 61 — tỉ lệ chuyền đầu tiên sau đoạt bóng thuộc class
   TRANSITION (advancing) vs ESCAPE/CIRCULATION (chuyền trong cửa sổ
   nhưng không advancing thì vẫn là escape/circulation như cũ).
   ☐ BLANK: ngưỡng tỉ lệ V3 (cần đo từ trận thật trước khi chốt).
5. **Nguồn:** spec §1.2 (định nghĩa support gần; nguồn gốc A4, file 76
   — tam giác chuyền chống pressing cao, ở build-up); spec §6 V3;
   file 61 (underPressure ≤ 3 m, class TRANSITION/ESCAPE). Lưu ý: A4
   thuộc build-up, KHÔNG phải transition — mục này mượn định nghĩa
   vai trò support gần, chưa có dossier nào đo support gần riêng
   trong transition.
6. **Trạng thái:** PROVISIONAL (1 nguồn: spec §1.2 / A4 file 76 cho
   định nghĩa vai trò; ứng dụng vào transition chưa có dossier đo
   riêng — ghi rõ để không nâng thành luật chung).
7. **Map cơ chế engine:** spec §5 mode SUPPORT; ràng buộc §5.3 (2) và
   (5) (không trùng lane, không chắn đường chuyền third man). Chưa map
   cự ly tam giác — BLANK, bên engine không tự bịa.

### T-55 — Width trong transition (giữ biên để giãn hàng thủ chưa kịp tổ chức lại)

1. **Vai trò quanh carrier:** Width — giữ biên (spec §1.2: cầu thủ giữ
   chiều rộng ở biên xa hoặc biên gần, làm đội hình đối phương giãn
   ra). Position: tiền vệ cánh / hậu vệ biên ở biên xa (biên đối diện
   với bóng) hoặc biên gần tại thời điểm đoạt bóng. Role trong phase
   này: width — giữ biên để trung lộ có khoảng trống cho carrier +
   runner (T-51/T-52), hoặc nhận bóng ở biên khi bóng đảo cánh. Role
   đổi theo phase (file 52).
2. **Nhiệm vụ:**
   - ☐ Giữ width ở biên (đặc biệt biên yếu — biên đối diện với bóng,
     theo A6 file 75 ở build-up) trong cửa sổ transition, để hàng thủ
     đối phương đang lùi về không được thu hẹp toàn bộ vào trung lộ.
   - ☐ Sẵn sàng nhận bóng ở biên khi carrier đảo cánh; khi nhận bóng
     thì trở thành carrier mới ở biên.
   - ☐ Không bó hết vào trung lộ cùng lúc với runner (spec §5.3 ràng
     buộc 2: hai cầu thủ không chạy vào cùng một lane).
3. **Conditions:**
   - **Trigger:** đội mình đoạt bóng bằng giành bóng open-play — quan
     sát được bằng event đổi quyền kiểm soát (file 61). Width giữ biên
     từ thời điểm đoạt bóng cho tới khi cửa sổ transition hết hoặc bóng
     đã vào organised attack.
   - **Điều kiện hoàn thành:** đội hình đối phương không thu hẹp hoàn
     toàn vào trung lộ trong cửa sổ transition (đo bằng spread đội
     hình — spec V12, giữ shape ngoài 25 m là mô tả từ đo tracking);
     hoặc bóng đã được đảo sang biên width đang giữ.
   - ☐ THIẾU — BLANK: width đứng cách biên bao xa, cách carrier bao xa
     (spec §7.1 BLANK); bóng ở biên nào thì width ở biên đối diện được
     tính là "biên yếu" trong transition (A6 là ở build-up, chưa có
     chuẩn cho transition).
4. **Tiêu chí thành công đo được:** spec V12 — khoảng cách đội hình
   (spread) khi đội mình có bóng trong transition (mô tả thật: giữ
   shape ngoài 25 m; ngưỡng chốt BLANK); file 61 — chuyền đảo cánh
   trong cửa sổ transition có advancing thì thuộc class TRANSITION.
   ☐ BLANK: số đo spread cụ thể cho transition (chưa đo riêng phase
   này).
5. **Nguồn:** spec §1.2 (định nghĩa width; nguồn gốc B1, file 73 +
   file 75; LB-1, file 87); spec §5 mode HOLD_WIDTH; spec §6 V12;
   file 61 (zone/advancing). Lưu ý: B1/LB-1 thuộc organised attack /
   phá low block, KHÔNG phải transition — mục này mượn định nghĩa vai
   trò width, chưa có dossier nào đo width riêng trong transition.
6. **Trạng thái:** PROVISIONAL (1 nguồn: spec §1.2 / B1 file 73 +
   file 75 cho định nghĩa vai trò; ứng dụng vào transition chưa có
   dossier đo riêng).
7. **Map cơ chế engine:** spec §5 mode HOLD_WIDTH. Chưa map cự ly biên
   — BLANK, bên engine không tự bịa. Thứ tự ưu tiên §5.4: width (6)
   thua rest defence (1) và thua tạo option chuyền (4) khi xung đột —
   là đề xuất của spec, chưa khóa.

### T-56 — Săn bóng hai sau bóng dài của trung vệ đối phương (GP-2)

1. **Vai trò quanh carrier:** Người săn bóng hai (second-ball hunter).
   Position: tiền vệ trung tâm / tiền đạo ở tuyến giữa tại thời điểm
   trung vệ đối phương phát bóng dài lên. Role trong phase này: săn
   bóng hai — KHÔNG phải carrier (chưa có bóng), mà là người chạy tới
   điểm bóng hai rơi để đoạt bóng và mở transition. Sau khi đoạt được
   bóng hai thì đổi role thành carrier (chuyển sang T-51/TR-1). Role
   đổi theo phase và theo quyền kiểm soát (file 52).
2. **Nhiệm vụ:**
   - ☐ Sau khi trung vệ đối phương phát bóng dài lên và đối thủ đánh
     đầu trả về, săn bóng hai ở tuyến giữa (GP-2, file 89).
   - ☐ Sau khi đoạt bóng hai: pressing đoạt bóng cao rồi tấn công nhanh
     (GP-2: "rồi pressing đoạt bóng cao và tấn công nhanh" — tức bóng
     hai là bàn đạp vào TR-1, T-51).
   - ☐ Nếu mất bóng hai thì đổi sang defensive transition (spec §2.4
     bảng: "khi mất bóng hai → defensive transition").
3. **Conditions:**
   - **Trigger:** trung vệ đối phương phát bóng dài lên trên — quan sát
     được bằng event chuyền dài của trung vệ đối phương (pass event,
     file 61) + pha đánh đầu trả về của đối thủ. Đây là trigger có
     trong pattern, khác với trigger đoạt bóng trực tiếp của T-51.
   - **Điều kiện hoàn thành:** đội mình đoạt được bóng hai ở tuyến giữa
     (đổi quyền kiểm soát open-play — mở cửa sổ transition theo
     file 61) và sau đó có ít nhất một chuyền/carry advancing trong
     cửa sổ (class TRANSITION, file 61); hoặc bóng hai đã được tranh
     chấp xong và quyền kiểm soát đã ngã ngũ (đoạt được → T-51; mất →
     defensive transition).
   - ☐ THIẾU — BLANK: cự ly săn bóng hai (đứng cách điểm rơi bao xa);
     số người săn bóng hai; cửa sổ thời gian đo được cho GP-2 (file 86
     lỗ hổng 2 và 5, vẫn mở).
4. **Tiêu chí thành công đo được:** tỉ lệ đoạt bóng hai sau bóng dài
   của trung vệ đối phương (số lần đoạt / số lần bóng dài — mẫu số là
   số lần bóng dài, không phải số bàn thắng, theo file 62); sau đó,
   số chuyền class TRANSITION trong cửa sổ (file 61). ☐ BLANK: ngưỡng
   tỉ lệ và cửa sổ thời gian (chưa đo).
5. **Nguồn:** spec §2.4 (GP-2, file 89); file 86 §H (GP-2); file 61
   (cửa sổ transition chỉ mở khi đổi quyền bằng giành bóng open-play).
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 89 qua spec §2.4 / file 86
   GP-2; GP-2 là pattern PROVISIONAL, thiếu cự ly và cửa sổ thời gian
   đo được).
7. **Map cơ chế engine:** chưa map — bên engine quyết. Gợi ý đối chiếu:
   GP-2 nối vào TR-1 (T-51) khi đoạt được bóng hai; L7 pressing gate
   (hàng đợi cơ chế) có thể liên quan tới pha pressing sau bóng hai —
   bên engine quyết, không suy thêm ở đây.

### T-57 — Rest defence trong attacking transition (đầu mục thiếu cần đo/bổ sung)

1. **Vai trò quanh carrier:** Rest defence trong transition — người giữ
   nhà phía sau bóng khi đội mình vừa đoạt bóng và dâng lên phản công.
   Position: các cầu thủ ở phía sau bóng tại thời điểm đoạt bóng
   (thường là trung vệ + tiền vệ trụ còn lại). Role trong phase này:
   rest defence (spec §1.2: giữ màn chắn trước cầu môn mình để đề
   phòng phản công ngược). Role đổi theo phase (file 52): cùng cầu
   thủ có thể vừa là support (T-54) vừa phải giữ rest defence — xung
   đột này giải quyết theo thứ tự ưu tiên spec §5.4 (rest defence (1)
   thắng mọi nhu cầu chạy lên).
2. **Nhiệm vụ:**
   - ☐ Giữ đủ người phía sau bóng trong suốt cửa sổ transition, giữ
     RD-(a) + RD-(b) (spec §4.4: RD-(a) số người goal-side visible,
     RD-(b) số người ở làn sút/bọc lót — hai số bắt buộc, không ghi
     một số).
   - ☐ Không dâng toàn đội lên phản công mà không giữ rest defence
     (spec §5.3 ràng buộc 3; W-1, file 89 là cảnh báo: chỉ còn 1 tiền
     vệ phòng ngự trước hàng thủ → thủng lưới từ trả ngược).
   - ☐ Khi transition thất bại (mất bóng lại), rest defence trở thành
     hàng thủ đầu tiên chống phản công ngược.
3. **Conditions:**
   - **Trigger:** BLANK — cần đo. Chưa biết trigger nào xác định "đủ
     người ở lại" trong transition: có phải mọi đợt phản công đều giữ
     cùng một số người, hay số người ở lại đổi theo khu vực đoạt bóng
     (đoạt bóng cao thì ở lại ít hơn, đoạt bóng thấp thì ở lại nhiều
     hơn)? Cần đo từ timeline thật: đếm số người goal-side tại thời
     điểm đoạt bóng theo từng khu vực sân.
   - **Điều kiện hoàn thành:** BLANK — cần đo. Số người tối thiểu cho
     rest defence ở từng shape trong transition chưa có (spec §7.3:
     BLANK, trừ D5 — 3 CB khi tấn công vòng cấm, file 79 — mà D5 là ở
     organised attack, không phải transition). Cần đo RD-(a) + RD-(b)
     tại thời điểm đoạt bóng và tại thời điểm sút (nếu transition dẫn
     tới sút) theo spec §4.4.
4. **Tiêu chí thành công đo được:** BLANK — cần đo. Ứng viên đo: spec
   V4 (RD-(a) + RD-(b) tại thời điểm sút; ngưỡng chốt vẫn BLANK, số
   duy nhất đo được là peak 1380: RD-(a) ~3–4, RD-(b) ~2–3 ở thời
   điểm presence, không phải thời điểm sút — P2-3). Chưa có V nào đo
   riêng rest defence trong transition.
5. **Nguồn:** spec §4.4 (RD-(a)/RD-(b) hai số bắt buộc; P2-3); spec
   §7.3 (số người tối thiểu cho rest defence ở từng shape — BLANK);
   file 86 §G.1/§I.1 (lỗ hổng rest defence vẫn mở — chỉ D5 có số
   người cụ thể); spec §2.6 (W-1 là pattern cảnh báo, không phải giải
   pháp).
6. **Trạng thái:** BLANK — đầu mục thiếu cần đo/bổ sung (không bịa
   doctrine để lấp: không ghi số người tối thiểu, không ghi cự ly).
7. **Map cơ chế engine:** chưa map — bên engine quyết. Chỉ ghi: mode
   REST_DEFENCE đã có trong spec §5.2; số người tối thiểu và cự ly là
   BLANK nên engine không được thay bằng số bịa để test chạy qua
   (spec §8).

### T-58 — Mốc thời gian đo transition: cửa sổ 5 giây (file 61) hay 10 giây (lỗ hổng 5) (đầu mục thiếu cần đo/bổ sung)

1. **Vai trò quanh carrier:** Không phải một vai trò cầu thủ — đây là
   đầu mục đo lường (measurement item) cho toàn phase: xác định mốc
   thời gian nào được tính là "transition" khi đo mọi mục T-51–T-60.
   Position/role: không áp dụng (không gắn với một slot nào — ghi rõ
   để khỏi ép thành vai trò cầu thủ).
2. **Nhiệm vụ:**
   - ☐ Đo và đối chiếu hai cửa sổ: 5 giây (file 61: 150 tick @ 30 Hz,
     PROVISIONAL, cho class chuyền TRANSITION) và 10 giây (lỗ hổng
     pattern số 5, file 86: "10 giây đầu sau đoạt bóng").
   - ☐ Với mỗi đợt đoạt bóng, đếm: có bao nhiêu đợt có chuyền advancing
     trong 5 giây, bao nhiêu đợt có chuyền advancing trong 10 giây,
     bao nhiêu đợt dẫn tới sút trong từng cửa sổ — mẫu số là số lần
     đoạt bóng (file 62: stat phải có mẫu số đúng).
   - ☐ Báo cáo cho ba/engine quyết dùng cửa sổ nào khi đo V10 và khi
     gán class TRANSITION (spec §8 câu hỏi 5: "Cửa sổ transition dùng
     5 giây hay 10 giây khi đo V10?").
3. **Conditions:**
   - **Trigger:** BLANK — cần đo. Chưa biết trigger kết thúc cửa sổ
     trong thực tế: cửa sổ hết theo đồng hồ (5 giây/10 giây trôi qua),
     hay hết khi đối phương đã tổ chức lại (shape phòng ngự ổn định),
     hay hết khi bóng đã vào organised attack? Cần đo từ timeline thật:
     ghi thời điểm đối phương tổ chức lại sau mỗi lần đoạt bóng, đối
     chiếu với mốc 5 giây và 10 giây.
   - **Điều kiện hoàn thành:** BLANK — cần đo. Có số đo đối chiếu hai
     cửa sổ trên cùng một tập đợt đoạt bóng (cùng fixture, cùng mẫu
     số), và ba/engine đã chọn một cửa sổ để khóa cho đo lường.
4. **Tiêu chí thành công đo được:** BLANK — cần đo. Ứng viên đo: file 61
   — transition attempts + successes (tổng/trận/per90) tính riêng theo
   từng cửa sổ; spec V10 — số lần đoạt lại bóng trong cửa sổ sau mất
   bóng, ghi rõ đang dùng cửa sổ nào (V10 là phía defensive transition,
   mượn cách ghi cửa sổ, không mượn số). Chưa có số đo nào cho mục này.
5. **Nguồn:** file 61 (cửa sổ 150 tick = 5 giây, PROVISIONAL); spec
   §2.4 (lưu ý hai cửa sổ khác nhau, không gộp); file 86 §G.5/§I.5
   (lỗ hổng 5 vẫn mở — TR-1 chỉ có tỉ lệ bàn thắng từ đợt cầm bóng
   dưới 10 giây, mẫu số là bàn thắng); spec §8 câu hỏi 5.
6. **Trạng thái:** BLANK — đầu mục thiếu cần đo/bổ sung (không bịa
   doctrine để lấp: không tự chọn 5 giây hay 10 giây làm chuẩn).
7. **Map cơ chế engine:** chưa map — bên engine quyết. Chỉ ghi: sim đã
   có sẵn lastPossessionTick và từng dùng cửa sổ 150 tick cho intent
   phạm lỗi chặn phản công (file 61 NB3) — đó là tiền lệ kỹ thuật,
   không phải quyết định cửa sổ đo lường.

### T-59 — Ai chạy đầu tiên và chạy hướng nào sau đoạt bóng, theo từng khu vực sân (đầu mục thiếu cần đo/bổ sung)

1. **Vai trò quanh carrier:** Không phải một vai trò cố định — đây là
   đầu mục đo lường (measurement item): xác định, sau mỗi lần đoạt
   bóng, cầu thủ nào là người đầu tiên chạy (first runner) và chạy
   hướng nào, tách theo khu vực đoạt bóng (sân nhà / giữa sân / sân
   đối phương — zone theo file 61: own < 36,7 m, mid < 73,3 m, final
   còn lại, trên sân 110 m). Position/role của first runner ghi theo
   thực đo từng pha (file 52: position × role theo phase), không gán
   trước.
2. **Nhiệm vụ:**
   - ☐ Đo từ timeline thật: với mỗi lần đoạt bóng open-play, ghi người
     đầu tiên chạy (position + role theo phase), thời điểm bắt đầu chạy
     (bao nhiêu tick/giây sau đoạt bóng), hướng chạy (tiến lên / chéo
     vào trong / dạt ra biên / lùi về support), và khu vực đoạt bóng.
   - ☐ Tách bảng theo khu vực: đoạt bóng ở sân nhà, giữa sân, sân đối
     phương có cùng một "người chạy đầu tiên" hay khác nhau (ví dụ:
     đoạt bóng cao thì tiền đạo chạy trước, đoạt bóng thấp thì tiền vệ
     chạy trước — đây là câu hỏi, không phải kết luận).
   - ☐ Đối chiếu với engine: engine hiện tại có sinh ra cùng một first
     runner / cùng hướng chạy trong cùng khu vực không (so với số đo
     V1/V2: receiver engine đứng yên 59,4% vs thật 17,1% — spec §1.4).
3. **Conditions:**
   - **Trigger:** BLANK — cần đo. Chưa biết tín hiệu nào khiến một cầu
     thủ cụ thể (chứ không phải cầu thủ khác) chạy đầu tiên: có phải
     người gần bóng nhất, người có lane trống nhất, hay người được
     phân công theo role? Và chưa biết trigger "đoạt bóng ở khu vực
     nào thì ai chạy" — cần đo từ tracking thật, không suy từ một pha.
   - **Điều kiện hoàn thành:** BLANK — cần đo. Có bảng first runner ×
     hướng chạy × khu vực đoạt bóng từ đủ nhiều pha thật (mẫu số rõ —
     file 62), để thấy mẫu lặp lại hay mỗi pha một kiểu; chưa có bảng
     nào như vậy.
4. **Tiêu chí thành công đo được:** BLANK — cần đo. Ứng viên đo: tỉ lệ
   pha mà first runner đo được trùng với first runner engine sinh ra
   (cùng khu vực, cùng hướng — đo trên cùng fixture như các lần đo
   trước, spec §6); spec V1/V2 tách theo phase transition. Chưa có số
   đo nào cho mục này.
5. **Nguồn:** spec §1.4 (số đo bối cảnh: receiver đứng yên 59,4% vs
   17,1% — lý do cần đo first runner); file 61 (zone own/mid/final);
   file 52 (position × role theo phase); file 87 §7 (lý do chuyển
   mode phải ghi kèm — first runner đổi mode thì ghi lý do: đổi quyền
   kiểm soát). Không có dossier nào đo first runner — ghi rõ.
6. **Trạng thái:** BLANK — đầu mục thiếu cần đo/bổ sung (không bịa
   doctrine để lấp: không gán trước "tiền đạo chạy đầu tiên" hay bất
   kỳ hướng chạy mặc định nào).
7. **Map cơ chế engine:** chưa map — bên engine quyết. Gợi ý đối chiếu:
   spec §5.1 (target mỗi tick là hàm của vị trí carrier + phase +
   role + shape — first runner là cầu thủ có target đổi mạnh nhất
   ngay sau đoạt bóng); L5c/L6/L7 (chạy đón, việt vị, pressing) có
   thể liên quan — bên engine quyết, không suy thêm ở đây.

### T-60 — Phản công từ khối chặt chẽ sau khi mời đối thủ dâng lên (CA-1, mức mô tả)

1. **Vai trò quanh carrier:** Toàn đội trong khối chặt chẽ làm nền phản
   công — không phải một cầu thủ đơn lẻ. Position: nền 3-5-2, chuyển
   sang 4-3-3 tùy đối thủ (file 116). Role đổi theo sơ đồ và theo đối
   thủ (file 52, file 116 §2: role của cùng cầu thủ đổi khi đổi từ
   3-5-2 sang 4-3-3; chi tiết đổi như thế nào BLANK vì chưa đọc
   transcript). Carrier trong pha phản công là người nhận bóng đầu
   tiên sau đoạt bóng từ khối chặt chẽ (chuyển sang T-51 khi đã có
   bóng).
2. **Nhiệm vụ:**
   - ☐ Phòng ngự trong một khối chặt chẽ (compact shape) trước, chủ
     động mời đối thủ dâng lên (file 116, chương 23:15 "Inviting the
     opposition on") để kéo đối thủ lên rồi phản công vào khoảng trống
     sau lưng (giả thuyết H-116b, file 116 §9).
   - ☐ Khi đoạt bóng từ khối chặt chẽ: phản công ngay (chương 25:02
     "Countering from a compact shape" — giả thuyết H-116a), thay vì
     phản công từ đội hình đã dâng cao.
   - ☐ Pressing bật/tắt theo kiểu đối thủ (file 116: "tổ chức pressing
     (hoặc không pressing)" tùy từng kiểu đối thủ — giả thuyết H-116c);
     shape đổi theo đối thủ (3-5-2 làm nền, chuyển sang 4-3-3 trước
     một số kiểu đối thủ).
3. **Conditions:**
   - **Trigger:** đối thủ dâng lên — quan sát được bằng vị trí đội hình
     đối phương dâng cao (hàng thủ đối phương lên cao, khoảng trống sau
     lưng xuất hiện). Đây là trigger ở mức mô tả từ tên chương video,
     chưa có ngưỡng đo (bao nhiêu cầu thủ đối phương dâng lên, dâng
     cao tới đâu thì tính là "đã dâng lên" — BLANK, cần transcript).
   - **Điều kiện hoàn thành:** đội đã phản công từ khối chặt chẽ sau
     khi đối thủ dâng lên (đoạt bóng + chuyền/carry advancing trong cửa
     sổ transition, class TRANSITION theo file 61); hoặc đã chuyển
     shape 3-5-2 → 4-3-3 theo đối thủ (ghi rõ đối thủ nào thì đổi —
     BLANK, cần transcript).
   - ☐ THIẾU — BLANK: số người trong khối chặt chẽ, cự ly giữa các
     tuyến, trigger chính xác (spec §7.4: CA-1 số người/cự ly/trigger
     chính xác BLANK, chưa đọc transcript; chỉ có mô tả + chương video).
4. **Tiêu chí thành công đo được:** BLANK — chưa có. File 116 §7: mô tả
   không có con số thống kê nào (không xG, không tỉ lệ chuyền, không
   số lần phản công). Ứng viên đo (khi có transcript/timeline): số lần
   phản công từ khối chặt chẽ / số lần đối thủ dâng lên (mẫu số là số
   lần dâng lên, file 62); file 61 — chuyền class TRANSITION sau đoạt
   bóng từ khối chặt chẽ. Hiện tại cả hai đều BLANK.
5. **Nguồn:** file 116 (The Coaches' Voice, David Webb, Counter-attacking
   — CHỈ transcript + dossier, transcript KHÔNG đọc được trong lần
   làm dossier; mọi mục phụ thuộc transcript đều BLANK); spec §2.4
   (CA-1, file 116 — mức mô tả); spec §3 (CA-1 trong bảng cơ chế);
   file 86 §H (CA-1). File 116 §8: hệ thống Georgia 3-5-2 phản công
   và hệ thống 4-3-3 đều INCONCLUSIVE (một trận thắng 2-0, không xPts,
   không sức mạnh đối thủ) — trình bày đúng verdict này, không chốt.
6. **Trạng thái:** PROVISIONAL (1 nguồn: file 116, mức mô tả — chưa có
   transcript; CA-1 là mức mô tả, chưa transcript, theo đúng yêu cầu
   nhiệm vụ; hệ thống trong dossier là INCONCLUSIVE, không phải đã
   chốt).
7. **Map cơ chế engine:** chưa map — bên engine quyết. Ghi rõ: CA-1
   chưa có số người/cự ly/trigger nên engine KHÔNG được tự suy cơ chế
   cho CA-1 (spec §7.4, tương tự LB-4). Khi có transcript thì bổ sung,
   không bịa trước.

---

## Tổng kết phase 4

| ID | Tên mục | Trạng thái |
|---|---|---|
| T-51 | Carrier đoạt bóng tấn công trực diện (TR-1) | PROVISIONAL (1 nguồn: file 89) |
| T-52 | Runner in behind trong transition | PROVISIONAL (1 nguồn: spec §1.2 + TR-1) |
| T-53 | Tiền vệ băng lên muộn sau đoạt bóng cao | PROVISIONAL (1 nguồn: file 89) |
| T-54 | Support gần sau đoạt bóng | PROVISIONAL (1 nguồn: spec §1.2 / A4 file 76) |
| T-55 | Width trong transition | PROVISIONAL (1 nguồn: spec §1.2 / B1 file 73 + file 75) |
| T-56 | Săn bóng hai sau bóng dài của trung vệ đối phương (GP-2) | PROVISIONAL (1 nguồn: file 89) |
| T-57 | Rest defence trong attacking transition | BLANK |
| T-58 | Mốc thời gian đo transition: 5 giây hay 10 giây | BLANK |
| T-59 | Ai chạy đầu tiên và chạy hướng nào, theo khu vực sân | BLANK |
| T-60 | Phản công từ khối chặt chẽ sau khi mời đối thủ dâng lên (CA-1) | PROVISIONAL (1 nguồn: file 116, mức mô tả) |

- Đủ 10 mục (T-51–T-60), liên tục, không trùng, không độn; tất cả thuộc
  phase ATTACKING TRANSITION.
- PROVISIONAL: 7 mục. BLANK: 3 mục.
- W5 không xuất hiện như transition chase ở bất cứ mục nào (W5 = chạy
  song song rồi phân kỳ, FIXES-pass4 F2). T4 transition chase đủ chuẩn
  = 0 ca (P2-4) nên không có mục riêng.
- Câu hỏi chuyển ba/engine (chưa tự quyết): cửa sổ transition dùng
  5 giây (file 61) hay 10 giây (lỗ hổng 5) khi đo (spec §8 câu hỏi 5;
  xem T-58).
