# Phase 7 — Set pieces (bóng chết): 10 đầu mục T-91 → T-100

☐ Not done, PROVISIONAL, chưa qua LAP-10X, chưa qua QC độc lập, chưa được ba duyệt.

## 0. Phạm vi và quy tắc đọc

- File này là phase 7 của bộ 100 đầu mục thông tin chiến thuật off-ball
  (chuyển động không bóng xung quanh carrier). Chỉ viết 10 đầu mục
  T-91 → T-100, tất cả thuộc phase SET PIECES (tấn công + phòng ngự
  bóng chết). Không sửa bất kỳ file nào khác, không viết code engine.
- **"Carrier" ở phase này** = người thực hiện bóng chết (người đá phạt /
  đá phạt góc / ném biên / đá phạt đền) hoặc cầu thủ chạy trong bài đánh.
  Mỗi đầu mục ghi rõ carrier là ai trong khối Vai trò.
- **Format mỗi đầu mục (đúng format ba chốt, bổ sung R-T1):**
  Vai trò / Nhiệm vụ ☐ / Conditions / Tiêu chí thành công / Nguồn /
  Trạng thái / Map cơ chế engine. Trong khối Conditions, trigger kích
  hoạt ghi riêng một dòng đầu tiên (trigger là gì, quan sát được bằng gì),
  rồi mới tới điều kiện hoàn thành; trigger chưa biết thì ghi rõ
  "trigger BLANK — cần đo". Khối Trạng thái ghi rõ một trong hai:
  "PROVISIONAL (mấy nguồn: ...)" hoặc "BLANK".
- **Quy tắc chung (spec, file 86, file 87):** không bịa số, không bịa tên
  cầu thủ / đội / trận; claim nào cũng ghi nguồn; thiếu thì BLANK.
  Không nâng pattern 1 lần thành luật chung (file 86). Không trình bày
  dossier INCONCLUSIVE nào như đã chốt. Pattern single-source vẫn là
  PROVISIONAL.
- **Set piece shapes chưa đưa vào hệ phase** (file 55, gap 3): phạt góc /
  phạt trực tiếp có shape riêng, chưa có trong hệ Shape(phase) 3-2-5 /
  2-2-6 / 4-4-2. File này không tự vẽ shape phạt góc / phạt trực tiếp.
- **Restart → BUILD-UP trước rồi mới switch** (file 87 Luật 2): state đầu
  tiên sau ném biên / thủ môn phát bóng / phạt / phạt góc là BUILD-UP
  của đội thực hiện, rồi mới switch. Trigger switch chính xác cho từng
  loại restart vẫn BLANK (file 87 §3).
- **Cửa sổ transition không mở ở bóng chết** (file 61): cửa sổ transition
  150 tick @ 30 Hz = 5 giây, PROVISIONAL, chỉ mở khi possession đổi chủ
  bằng giành bóng open-play; kickoff / throw-in / corner / phạt KHÔNG
  mở cửa sổ. Vì vậy một đường chuyền sau bóng chết không mang class
  TRANSITION.
- **Hai đội không bao giờ cùng một phase state** (file 87 Luật 1): đội
  đá bóng chết và đội phòng ngự bóng chết ghi state từ dữ liệu của chính
  mình; cấm suy state đội này từ đội kia. Lý do chuyển phase ghi kèm mỗi
  switch (file 87 §7); lý do tỉ số + thời gian chỉ ghi khi có đồng thời
  tỉ số dẫn đủ + thời gian cuối trận + hành vi quan sát được, thiếu thì
  BLANK — và KHÔNG gán ví dụ 4-0 hiệp hai / 3-0 phút 80 vào trận
  City–Liverpool (tỉ số chung cuộc và phút trận UNKNOWN trong video đó).
- **Bằng chứng trận thật duy nhất về bóng chết trong tay** (P2-5,
  City–Liverpool, 5 cửa sổ quan sát): không có routine set-piece nào đo
  chắc được shape; bàn 1 giữ nguyên POST-DEAD-BALL-UNKNOWN (có restart
  trước bàn ~22s, delivery + đường bóng trung gian BLANK); 0 quả phạt góc
  trong 5 cửa sổ — và CHỈ trong 5 cửa sổ đó, không phải cả trận. Mọi
  claim từ P2-5 dưới đây đều giữ đúng giới hạn này.
- **Vị trí (position) ≠ vai trò (role)** (file 52): role đổi theo phase.
  Ở phase này một cầu thủ mang role set-piece (người chạy bài, người
  làm mồi/screen, người giữ rest defence, người kèm người/zonal) bất kể
  position danh nghĩa của anh ta trên sơ đồ.

---

### T-91 — Cặp chạy qua cùng một khoảng trống ở đá phạt (E1)

**1. Vai trò quanh carrier**

- Carrier ở đây = người đá phạt (người thực hiện bóng chết). Hai cầu thủ
  chạy bài là runner không bóng cùng đội với người đá phạt.
- Position: hai cầu thủ tấn công bất kỳ (thường là tiền đạo / tiền vệ tấn
  công / cầu thủ chạy cánh — position danh nghĩa không chốt trong nguồn,
  chỉ biết là hai người chạy); role theo phase SET PIECES: runner bài
  đá phạt (chạy qua cùng một khoảng trống). Role này chỉ tồn tại trong
  phase bóng chết, không phải role cố định của cầu thủ (file 52).

**2. Nhiệm vụ**

- ☐ Hai cầu thủ cùng chạy qua MỘT khoảng trống duy nhất (không chạy hai
  khoảng trống khác nhau) khi bài đá phạt được thực hiện.
- ☐ Mục đích của cặp chạy là để MỘT trong hai người thoát khỏi người kèm
  (người nào thoát thì nhận bóng / dứt điểm; nguồn không chỉ định trước
  người nào là người thoát — người thoát là kết quả, không phải role
  gán trước).
- ☐ Người còn lại (không thoát kèm) vẫn hoàn thành đường chạy của mình
  qua khoảng trống — nguồn không ghi người này dừng lại hay đổi hướng
  giữa chừng.

**3. Conditions**

- Trigger kích hoạt: quả đá phạt trực tiếp / gián tiếp gần vòng cấm đối
  phương được thực hiện (bóng chết tấn công, đội mình đá). Quan sát được
  bằng: trọng tài cho đá, người đá phạt vào tư thế thực hiện, hai runner
  bắt đầu di chuyển. Vị trí đá chính xác (mét) và cự ly khoảng trống =
  ☐ THIẾU — BLANK, cần đo: khoảng cách từ điểm đá tới vòng cấm, bề rộng
  khoảng trống hai runner cùng chạy qua, thời điểm hai runner bắt đầu
  chạy so với thời điểm chạm bóng của người đá.
- Điều kiện hoàn thành: cả hai runner đều đã chạy qua cùng khoảng trống
  đó trong lúc bóng được đưa vào; một trong hai người thoát khỏi người
  kèm của mình (người kèm không còn bám được). Điều kiện "thoát kèm"
  đo bằng: người kèm mất vị trí goal-side / mất tiếp xúc trong lúc bóng
  tới — ngưỡng mét / số frame để tính là "thoát" = ☐ THIẾU — BLANK,
  cần đo.
- Điều kiện dừng / đổi mode: khi bóng được đưa vào thì cặp chạy kết thúc,
  chuyển sang dứt điểm / tranh bóng hai; khi bóng không được đưa vào
  (đá hỏng, bị chặn) thì chuyển sang defensive transition theo spec §2.5.

**4. Tiêu chí thành công đo được**

- Cờ file 54: kỳ vọng ghi trước = một trong hai runner thoát kèm và nhận
  được bóng (hoặc dứt điểm) từ quả đá phạt; outcome = có / không. Không
  có kỳ vọng ghi trước thì cờ = BLANK.
- Metric file 39 T86 setPieceShots: có sút từ bài đá phạt này trong cùng
  sequence hay không (T86 đếm sút từ phạt góc + sút phạt trực tiếp;
  lưu ý: sút phạt trực tiếp chưa có trong sim — gap, file 39).
- BLANK: tỉ lệ cặp chạy thoát kèm thành công (chưa có mẫu số, chưa có số
  đo); cự ly / tốc độ chạy của hai runner (spec §7.1 BLANK).

**5. Nguồn**

- File 82, pattern E1 (file 86 mục E): "Đá phạt: hai cầu thủ chạy qua
  cùng một khoảng trống để một người thoát kèm". PROVISIONAL.
- File 110 (podcast set piece, chương 52:30–59:05, khách mời Kaustubh
  Kapoor): cơ chế "hai người chạy qua một khoảng trống trước hàng thủ
  ba người" trùng cơ chế E1 — NHƯNG khách mời là cùng một người phân
  tích nên đây là cùng một nguồn nhắc lại, KHÔNG tính là nguồn độc lập
  thứ hai cho E1 (file 86 §P). E1 vẫn single-source.
- Spec §2.7 (bảng set pieces, dòng E1) và §3 (bảng cơ chế — E1 không có
  trong bảng §3 vì chỉ có tên + trigger + shape/role ở mức nguyên tắc).
- File 86 lỗ hổng 4 (phòng ngự bóng chết chi tiết, đá phạt trực tiếp sút,
  phạt góc tấn công/phòng ngự: VẪN MỞ) — E1 không lấp lỗ hổng 4.

**6. Trạng thái**

- PROVISIONAL (1 nguồn: file 82; file 110 là cùng một người phân tích
  nhắc lại, không tính là nguồn thứ hai).

**7. Map cơ chế engine**

- Spec §5 mode RUN_IN_BEHIND (chạy chiều sâu, thường chạy chéo) cho cả
  hai runner; mode PIN không áp dụng ở đây (không có ai đứng ghim —
  cả hai đều chạy). Ràng buộc spec §5.3 (1): kiểm tra việt vị trước khi
  cho runner chạy — điều kiện việt vị ở bóng chết cần bên engine xác
  nhận (nhận trực tiếp từ phạt góc / ném biên / phát bóng lên thì không
  việt vị; đá phạt thì việt vị vẫn áp dụng).
- L5c (AMEND-D, receiver chạy đón): cặp chạy này là một dạng off-ball run
  đón bóng chết — map ở mức mode, tham số chạy (thời điểm xuất phát,
  tốc độ, góc chạy) = BLANK, bên engine quyết. L6 (việt vị
  deterministic): áp cho pha chạy ở đá phạt, không áp cho delivery phạt
  góc trực tiếp. L7 (pressing gate) và L9 (Inspire): chưa map — không có
  pressing trigger hay phản ứng theo playstyle của carrier trong nguồn
  E1; nếu không map được thì "chưa map, bên engine quyết".

---

### T-92 — Người đưa bóng ở bài đá phạt / phạt góc (E2, phía delivery)

**1. Vai trò quanh carrier**

- Carrier ở đây CHÍNH LÀ cầu thủ này: người đưa bóng (người đá phạt /
  đá phạt góc). Position: bất kỳ (thường là cầu thủ đá phạt / chuyên gia
  bóng chết của đội — position danh nghĩa không chốt trong nguồn); role
  theo phase SET PIECES: set-piece taker / deliverer. Role này chỉ tồn
  tại trong phase bóng chết (file 52).
- Khác T-91: T-91 là hai người CHẠY trong bài; T-92 là người ĐƯA BÓNG
  vào. Không trùng nội dung.

**2. Nhiệm vụ**

- ☐ Đưa bóng vào đúng khu vực bài đánh đã chọn (điểm đến đã định trước
  trận, xem T-94) — bóng tới được khu vực có người đánh đầu / dứt điểm.
- ☐ Chỉ thực hiện bài đánh khi đội đủ bộ kỹ năng: có người đưa bóng phù
  hợp (chính mình) VÀ có người đánh đầu phù hợp (T-93) — thiếu một trong
  hai thì không chọn bài đó.
- ☐ Không tự đổi bài đánh giữa chừng trong trận nếu bộ kỹ năng đã chọn
  trước trận không còn đủ (ví dụ người đánh đầu đã rời sân — nguồn không
  ghi trường hợp này, chỉ ghi nguyên tắc chọn bài trước trận; xem
  Conditions).

**3. Conditions**

- Trigger kích hoạt: trước trận, khi ban huấn luyện chọn bài đánh cho
  trận đó (quyết định chọn bài, không phải chuyển động trong trận).
  Quan sát được bằng: danh sách bài đánh đã chọn + đội hình ra sân có
  đủ người đưa bóng và người đánh đầu phù hợp. Đây là trigger NGOÀI
  TRẬN — trong trận không có trigger kích hoạt lại cho vai trò này
  (spec §2.7 dòng E2: "Không áp dụng trong trận — đây là quyết định
  chọn bài, không phải chuyển động").
- Điều kiện hoàn thành: bài đánh được chọn VÀ người đưa bóng có mặt trên
  sân ở thời điểm bóng chết diễn ra; bóng được đưa vào khu vực đã định.
  "Người đưa bóng phù hợp" đo bằng tiêu chí nào (chân thuận, độ chính
  xác delivery, loại xoáy) = ☐ THIẾU — BLANK, cần đo: tiêu chí chọn
  người đưa bóng cho từng loại bài (gần / xa / xoáy trong / xoáy ngoài)
  chưa có trong nguồn.
- Điều kiện dừng / đổi mode: khi quả bóng chết được thực hiện xong thì
  vai trò delivery kết thúc cho pha đó; khi bài đánh không còn đủ bộ kỹ
  năng (người đánh đầu rời sân) thì bài đó không được chọn nữa — cách
  chọn bài thay thế trong trận = ☐ THIẾU — BLANK, cần đo.

**4. Tiêu chí thành công đo được**

- Cờ file 54: kỳ vọng ghi trước = bóng tới được khu vực đã định (tới
  được đồng đội trong box, theo chuẩn cờ tạt sớm file 54); outcome =
  tới / không tới. Keypass là cờ thành phần riêng (bóng tới đồng đội
  nhưng đồng đội không dứt điểm được vẫn SUCCESS ở cờ chính, FAILED ở
  cờ keypass).
- Metric file 39 T86 setPieceShots: có sút từ quả delivery này trong
  cùng sequence hay không.
- BLANK: tỉ lệ delivery tới đúng khu vực (chưa có mẫu số); độ chính xác
  delivery theo loại bài (chưa có số đo).

**5. Nguồn**

- File 82, pattern E2 (file 86 mục E): "Bài đánh chỉ chọn khi đủ bộ kỹ
  năng: người đưa bóng + người đánh đầu phù hợp". PROVISIONAL.
- Spec §2.7 (bảng set pieces, dòng E2).
- File 39 T86 setPieceShots (định nghĩa metric sút từ bóng chết).

**6. Trạng thái**

- PROVISIONAL (1 nguồn: file 82).

**7. Map cơ chế engine**

- Spec §5 không có mode riêng cho "người đưa bóng" — delivery là hành
  động của carrier, không phải mode di chuyển không bóng. Map ở mức:
  carrier thực hiện bóng chết theo bài đã chọn; các runner xung quanh
  chạy theo mode RUN_IN_BEHIND (T-91) / PIN (T-93, xem dưới).
- Chưa map sang module chạy đón M1/M2 hay L5c/L6/L7/L9 — đây là quyết
  định chọn bài trước trận, không phải chuyển động trong trận; "chưa map,
  bên engine quyết" cho phần chọn bài tự động (nếu engine có module chọn
  bài thì ghi rõ đó là giả định, không phải doctrine từ E2).

---

### T-93 — Người đánh đầu / dứt điểm trong bài đá phạt / phạt góc (E2, phía dứt điểm)

**1. Vai trò quanh carrier**

- Carrier ở đây = người đưa bóng (T-92); cầu thủ này là người NHẬN bóng
  trong bài đánh — target không bóng chính của quả delivery.
- Position: tiền đạo / trung vệ dâng cao / cầu thủ đánh đầu tốt của đội
  (position danh nghĩa không chốt trong nguồn — chỉ biết là "người đánh
  đầu phù hợp"); role theo phase SET PIECES: aerial target / finisher
  của bài bóng chết. Role này chỉ tồn tại trong phase bóng chết
  (file 52).
- Khác T-92: T-92 là người ĐƯA bóng; T-93 là người ĐÁNH ĐẦU / DỨT ĐIỂM
  quả bóng đó. Không trùng nội dung.

**2. Nhiệm vụ**

- ☐ Có mặt ở khu vực đã định của bài đánh (điểm đến của delivery) đúng
  thời điểm bóng tới.
- ☐ Đánh đầu / dứt điểm từ quả delivery — đây là kỳ vọng chính của vai
  trò này (khác T-91: T-91 kỳ vọng thoát kèm để nhận bóng; T-93 kỳ vọng
  dứt điểm thành bàn hoặc tạo ra cú sút).
- ☐ Nếu không nhận được bóng (bóng bị phá / delivery hỏng) thì chuyển
  sang tranh bóng hai trong / quanh vòng cấm — chi tiết tranh bóng hai
  sau bóng chết = ☐ THIẾU — BLANK, cần đo.

**3. Conditions**

- Trigger kích hoạt: trước trận, khi bài đánh được chọn vì đội có người
  đánh đầu phù hợp (cùng trigger chọn bài với T-92 — quyết định trước
  trận, không phải chuyển động trong trận). Quan sát được bằng: danh
  sách bài đánh đã chọn + cầu thủ này có tên trong nhóm đánh đầu của
  bài đó. Trong trận, trigger phụ để cầu thủ này bắt đầu di chuyển vào
  khu vực dứt điểm (thời điểm nào so với lúc người đá chạm bóng) =
  trigger BLANK — cần đo: mốc thời gian xuất phát, tín hiệu bắt đầu
  chạy (nhìn người đá / nghe hiệu lệnh / theo nhịp chạy đà) chưa có
  trong nguồn.
- Điều kiện hoàn thành: cầu thủ này ở đúng khu vực đã định khi bóng tới
  VÀ thực hiện được pha đánh đầu / dứt điểm (chạm bóng trở lên). "Khu
  vực đã định" đo bằng mét / vùng (cột gần / cột xa / điểm phạt đền) =
  ☐ THIẾU — BLANK, cần đo: tọa độ khu vực dứt điểm của từng bài đánh.
- Điều kiện dừng / đổi mode: khi đã dứt điểm xong thì chuyển sang tranh
  bóng hai hoặc lùi về theo rest defence (T-95); khi bóng bị phá ra
  ngoài vòng cấm thì chuyển sang recycle / defensive transition.

**4. Tiêu chí thành công đo được**

- Cờ file 54 (sút): kỳ vọng = xG của cú sút đó; cờ chính = chất lượng
  sút đạt mô hình (xGoT ≥ xG); ghi bàn là cờ outcome riêng. Một cú đánh
  đầu bị thủ môn cản vẫn có thể SUCCESS về chất lượng nếu xGoT vượt xG.
  Event sút thiếu xG / xGoT thì cờ = BLANK, không suy từ proxy
  (file 54).
- Metric file 39 T86 setPieceShots: cú sút này có được đếm vào
  setPieceShots hay không (sút từ phạt góc + sút phạt trực tiếp).
- Quan sát định tính từ file 110 (KHÔNG phải số liệu, không dùng làm
  tiêu chí): "chạm bóng đầu tiên nhiều ở cột gần nhưng bàn thắng nhiều
  ở cột xa" — chỉ là quan sát định tính không số liệu (file 86 §P),
  chưa đủ thành pattern; ghi lại để bên đo kiểm chứng, không dùng làm
  ngưỡng.
- BLANK: tỉ lệ đánh đầu thành bàn / thành sút của bài đánh (chưa có mẫu
  số); chiều cao / khả năng không chiến cần thiết của "người đánh đầu
  phù hợp" (chưa có ngưỡng).

**5. Nguồn**

- File 82, pattern E2 (file 86 mục E): "người đưa bóng + người đánh đầu
  phù hợp" — nửa sau của E2.
- Spec §2.7 (bảng set pieces, dòng E2).
- File 54 (cờ sút: xG / xGoT / ghi bàn); file 39 T86 setPieceShots.
- File 110 (quan sát cột gần / cột xa — định tính, không số liệu,
  file 86 §P).

**6. Trạng thái**

- PROVISIONAL (1 nguồn: file 82; file 110 chỉ cho quan sát định tính
  phụ, không tính là nguồn thứ hai cho E2).

**7. Map cơ chế engine**

- Spec §5 mode RUN_IN_BEHIND (chạy vào khu vực dứt điểm) hoặc PIN
  (đứng ghim hậu vệ để mở khoảng cho chính mình / đồng đội — tùy bài;
  nguồn không phân biệt, bên engine ghi rõ đang dùng mode nào).
  Ràng buộc spec §5.3 (1): kiểm tra việt vị trước khi chạy (đá phạt);
  ràng buộc (4): không chạy vào lane sút của đồng đội.
- L5c (AMEND-D, receiver chạy đón): người đánh đầu chạy đón delivery —
  map ở mức mode; thời điểm xuất phát / tốc độ / góc chạy = BLANK, bên
  engine quyết. L6 (việt vị deterministic): áp cho pha chạy ở đá phạt.
  L7 / L9: chưa map — "chưa map, bên engine quyết".

---

### T-94 — Trinh sát bóng chết theo từng trận (E3)

**1. Vai trò quanh carrier**

- Carrier ở đây = người thực hiện bóng chết của ĐỘI MÌNH (người đá phạt /
  góc) — vai trò này phục vụ carrier bằng thông tin về đối thủ, không
  phải bằng chuyển động trong trận.
- Position: không gắn với một position trên sân — đây là vai trò của
  bộ phận phân tích / ban huấn luyện trước trận (người đọc báo cáo trinh
  sát) và của các cầu thủ thực hiện bài đánh khi áp dụng điều chỉnh;
  role theo phase SET PIECES: set-piece scout / analyst. Role này chỉ
  tồn tại trước trận, không phải role trong trận (file 52: role đổi theo
  phase — ở đây là phase chuẩn bị, không phải phase thi đấu).
- Khác T-92/T-93: T-92/T-93 làm việc TRONG trận (đưa bóng / dứt điểm);
  T-94 làm việc TRƯỚC trận (đọc đối thủ rồi điều chỉnh bài đánh).

**2. Nhiệm vụ**

- ☐ Trước mỗi trận, xem ba thứ của đối thủ: (a) điểm chạm bóng đầu tiên
  của đối thủ ở các quả bóng chết trước đó, (b) người chạm bóng (ai là
  người chạm đầu tiên), (c) xu hướng chạy của đối thủ (đối thủ chạy về
  hướng nào / theo mẫu nào).
- ☐ Điều chỉnh bài đánh của đội mình theo ba thứ đã xem (đổi điểm đến,
  đổi người chạy, đổi hướng chạy — mức độ điều chỉnh cụ thể = BLANK,
  xem Conditions).
- ☐ Ghi lại điều chỉnh đã áp dụng cho từng trận (để đối chiếu sau trận
  xem điều chỉnh có đúng không — nguồn không ghi việc đối chiếu sau
  trận; đây là yêu cầu đo, xem khối 4).

**3. Conditions**

- Trigger kích hoạt: trước trận, khi chuẩn bị set-piece cho trận gặp đối
  thủ cụ thể (chuẩn bị trận đấu). Quan sát được bằng: có báo cáo trinh
  sát bóng chết của đối thủ cho trận đó (video / dữ liệu các quả bóng
  chết trước đó của đối thủ) và có bài đánh đã điều chỉnh theo báo cáo.
  Trigger này là NGOÀI TRẬN (spec §2.7 dòng E3: "Không áp dụng trong
  trận").
- Điều kiện hoàn thành: cả ba mục (a) điểm chạm đầu tiên, (b) người chạm
  bóng, (c) xu hướng chạy của đối thủ đều đã được xem và ghi lại TRƯỚC
  trận; bài đánh đã được điều chỉnh (hoặc ghi rõ "không điều chỉnh vì
  không thấy mẫu lặp lại"). Số trận / số quả bóng chết tối thiểu phải
  xem mới đủ kết luận xu hướng = ☐ THIẾU — BLANK, cần đo: mẫu tối thiểu
  (bao nhiêu quả phạt góc / đá phạt của đối thủ) và ngưỡng "xu hướng"
  (lặp lại bao nhiêu lần thì tính là xu hướng, không phải một lần) chưa
  có trong nguồn.
- Điều kiện dừng / đổi mode: khi trận đấu bắt đầu thì vai trò trinh sát
  cho trận đó kết thúc; điều chỉnh trong trận theo diễn biến thực tế
  (đối thủ đổi bài giữa trận) = ☐ THIẾU — BLANK, cần đo: có cơ chế điều
  chỉnh giữa trận hay không, ai quyết, dựa trên tín hiệu nào.

**4. Tiêu chí thành công đo được**

- Đo ở mức quy trình (chưa có metric kết quả): có / không có báo cáo
  trinh sát đủ ba mục (a)(b)(c) trước trận; có / không có bài đánh đã
  điều chỉnh theo báo cáo. Đây là tiêu chí kiểm tra quy trình, không
  phải tiêu chí chứng minh bài đánh tốt hơn.
- Cờ file 54: KHÔNG áp dụng trực tiếp — E3 là công việc chuẩn bị, không
  phải một action trong trận; không gắn cờ success/failed cho E3 (cờ chỉ
  gắn khi có expectation + outcome của một action, file 54).
- BLANK: tỉ lệ bài đánh đã điều chỉnh theo trinh sát mà thành công trong
  trận (chưa có mẫu số, chưa có định nghĩa "thành công" cho E3); mẫu tối
  thiểu để kết luận xu hướng đối thủ (xem khối 3).

**5. Nguồn**

- File 82, pattern E3 (file 86 mục E): "Báo cáo trinh sát theo từng
  trận: xem điểm chạm bóng đầu tiên, người chạm bóng và xu hướng chạy
  của đối thủ trước mỗi trận, rồi điều chỉnh bài đánh".
- Spec §2.7 (bảng set pieces, dòng E3).
- File 110 (podcast set piece, chương 52:30–59:05): chỉ cho quy trình
  làm việc, loại dữ liệu trinh sát và một ví dụ đối thủ — không có giáo
  án phạt góc / phòng ngự cố định chi tiết (file 86 §Q, lỗ hổng 4 vẫn
  mở). File 110 không phải nguồn thứ hai độc lập cho E3 (cùng người
  phân tích Kapoor như file 82 — xem T-91).

**6. Trạng thái**

- PROVISIONAL (1 nguồn: file 82).

**7. Map cơ chế engine**

- Không có mode di chuyển nào trong spec §5 áp cho E3 — đây là công việc
  chuẩn bị trước trận, không phải chuyển động trong trận. Map duy nhất:
  dữ liệu trinh sát (điểm chạm đầu tiên, người chạm, xu hướng chạy) là
  ĐẦU VÀO cho module chọn bài đánh (nếu engine có); module đó hiện
  "chưa map, bên engine quyết" — và phải ghi rõ mọi tham số chọn bài
  suy từ trinh sát là giả định (simulation) cho tới khi có doctrine đo
  được, không được trình bày như luật đã chốt.

---

### T-95 — Người giữ rest defence khi đá phạt góc / phạt trực tiếp tấn công

**1. Vai trò quanh carrier**

- Carrier ở đây = người đá phạt góc / đá phạt trực tiếp của đội mình
  (người thực hiện bóng chết tấn công). Cầu thủ này là người GIỮ NHÀ
  phía sau bóng trong lúc đội mình dâng lên đá bóng chết.
- Position: trung vệ / tiền vệ trụ ở lại phía sau (position danh nghĩa
  theo D5 là 3 trung vệ khi tấn công vòng cấm — file 79); role theo
  phase SET PIECES (tấn công): rest defence — giữ màn chắn trước cầu
  môn mình đề phòng phản công. Role này đổi theo phase (file 52):
  cùng một trung vệ, lúc open-play tấn công vòng cấm mang role rest
  defence D5, lúc đá phạt góc tấn công mang role rest defence bóng chết
  (số người / vị trí cho bóng chết thì BLANK — xem khối 3).
- Khác T-91/T-92/T-93: các mục đó chạy / đưa / dứt điểm ở phía TRÊN;
  T-95 ở lại phía SAU, không tham gia bài đánh.

**2. Nhiệm vụ**

- ☐ Ở lại phía sau bóng trong lúc đội mình thực hiện phạt góc / phạt
  trực tiếp tấn công, giữ goal-side + làn sút trước cầu môn mình (theo
  định nghĩa rest defence, spec §1.2).
- ☐ Giữ đủ hai số RD-(a) + RD-(b) theo spec §4.4: RD-(a) = số người
  goal-side visible (giữa bóng và cầu môn mình); RD-(b) = số người ở
  làn sút / bọc lót (hành lang trực tiếp từ người có khả năng sút tới
  cầu môn mình, hoặc sát hành lang đó ở vị trí bọc lót).
- ☐ Khi mất bóng từ bóng chết (bóng bị phá ra, đối phương phản công) thì
  trở thành hàng thủ đầu tiên chống phản công — không dâng lên đuổi theo
  bóng chết đã mất.
- ☐ Không phá rest defence để chạy lên tham gia bài đánh (ưu tiên số 1
  trong thứ tự ưu tiên spec §5.4 — lưu ý: thứ tự này là đề xuất của
  spec, chưa có dossier nào đo, cần đo trước khi khóa).

**3. Conditions**

- Trigger kích hoạt: đội mình được hưởng phạt góc / đá phạt trực tiếp
  tấn công và dâng cầu thủ lên vòng cấm đối phương. Quan sát được bằng:
  bóng chết tấn công đã được xác định + số cầu thủ đội mình đã dâng qua
  vạch giữa sân / vào vòng cấm đối phương. Số cầu thủ dâng lên tối thiểu
  thì cần rest defence (ngưỡng "dâng bao nhiêu người thì phải giữ nhà")
  = ☐ THIẾU — BLANK, cần đo.
- Điều kiện hoàn thành: trong suốt lúc bóng chết diễn ra, RD-(a) và
  RD-(b) đều được giữ (ghi cả hai số, không ghi một số — bài học P2-3:
  số đông goal-side ≠ có cover ở làn sút). Số người tối thiểu cho rest
  defence Ở BÓNG CHẾT = ☐ THIẾU — BLANK, cần đo: D5 chỉ cho 3 CB
  (2 giữ vị trí + 1 tổ chức / bọc lót) khi tấn công vòng cấm open-play
  (file 79) — con số này CHƯA được xác nhận là áp cho phạt góc / phạt
  trực tiếp; shape số cho rest defence bóng chết (mấy người, đứng ở
  đâu, cách cầu môn bao xa) = BLANK (file 86 lỗ hổng 1 vẫn mở; spec
  §7.3).
- Điều kiện dừng / đổi mode: khi bóng chết kết thúc có lợi cho đội mình
  (giữ được bóng ở final-third) thì chuyển sang organised attack (§2.3
  spec); khi mất bóng thì ở lại làm hàng thủ đầu tiên chống phản công;
  khi bóng ra ngoài / trận dừng thì chuyển sang restart tiếp theo
  (BUILD-UP theo file 87 Luật 2).

**4. Tiêu chí thành công đo được**

- Spec V4: ghi 2 số RD-(a) goal-side visible + RD-(b) lane cover tại mỗi
  cú sút của đối phương (đo từ góc rộng / tactical cam). Mục tiêu đo
  (không phải cam kết): RD-(a) ≥ 3 và RD-(b) ≥ 2 ở thời điểm presence
  (số duy nhất đo được: peak 1380, P2-3, RD-(a) ~3–4, RD-(b) ~2–3) —
  ngưỡng chốt vẫn BLANK, cần đo thêm. Lưu ý: số P2-3 là số ở thời điểm
  PRESENCE, không phải thời điểm sút, và RD-(a)/RD-(b) của City tại thời
  điểm sút của cả 4 bàn = BLANK (camera broadcast crop vào final-third,
  cầu thủ phía sau bóng ngoài frame; ngoài frame = UNKNOWN).
- Spec V1: % cầu thủ đứng yên theo phase — người giữ rest defence được
  phép đứng yên tương đối (giữ vị trí), không tính vào lỗi "đứng yên"
  của receiver; đo tách riêng theo phase SET PIECES.
- Cảnh báo W-1 (file 89, pattern cảnh báo, KHÔNG phải giải pháp): chỉ
  còn 1 tiền vệ phòng ngự trước hàng thủ + hậu vệ biên dâng cao thì
  khoảng trống ở rìa vòng cấm cho pha trả ngược tăng — engine phải kiểm
  tra cấu trúc này, không được sinh ra nó như mẫu đúng.
- BLANK: số người rest defence tối thiểu ở bóng chết (xem khối 3); tỉ lệ
  phản công đối phương sau bóng chết bị chặn ở rest defence (chưa có
  mẫu số).

**5. Nguồn**

- Spec §1.2 (định nghĩa rest defence), §2.6 dòng D5 (file 79: rest
  defence 3 CB, 2 giữ + 1 tổ chức / bọc lót — rest defence DUY NHẤT có
  số người cụ thể trong toàn bộ dossier, file 86), §4.4 (hai số RD-(a) /
  RD-(b), bằng chứng P2-3), §5.2 mode REST_DEFENCE, §5.3 ràng buộc (3),
  §6 V4.
- File 86 lỗ hổng 1 (rest defence cho các shape khác ngoài 3 CB: VẪN MỞ)
  và lỗ hổng 4 (phòng ngự bóng chết chi tiết: VẪN MỞ).
- File 89, pattern cảnh báo W-1 (cấu trúc còn lại mỏng dẫn tới thủng lưới
  từ trả ngược).

**6. Trạng thái**

- PROVISIONAL (một phần — 2 nguồn cho phần rest defence open-play: file
  79 cho D5 + P2-3 cho cách đo RD-(a)/RD-(b); nhưng số người / shape
  rest defence RIÊNG CHO BÓNG CHẾT = BLANK, chưa có nguồn nào).

**7. Map cơ chế engine**

- Spec §5 mode REST_DEFENCE (giữ vị trí phía sau bóng, giữ RD-(a) +
  RD-(b)) — map trực tiếp. Ràng buộc spec §5.3 (3): rest defence tối
  thiểu phía sau bóng, mọi lúc tấn công; ưu tiên spec §5.4 (1): rest
  defence thắng mọi nhu cầu chạy lên khác (đề xuất, chưa đo).
- L5c / L6 / L7 / L9: không map trực tiếp cho vai trò giữ nhà (không
  phải chạy đón, không phải việt vị, không phải pressing, không phải
  Inspire) — "chưa map, bên engine quyết" nếu engine cần module riêng
  cho rest defence bóng chết; tham số số người tối thiểu = BLANK, engine
  không được bịa số để lấp.

---

### T-96 — Phòng ngự phạt góc: kèm người / zonal, người đứng cột, người chặn chạy đà

**1. Vai trò quanh carrier**

- Carrier ở đây = người đá phạt góc của ĐỐI PHƯƠNG (người thực hiện bóng
  chết tấn công). Các cầu thủ trong mục này là cầu thủ PHÒNG NGỰ bóng
  chết của đội mình.
- Position: hậu vệ / tiền vệ phòng ngự / cầu thủ đánh đầu tốt của đội
  mình trong vòng cấm mình (position danh nghĩa không chốt — shape
  phòng ngự phạt góc chưa có trong nguồn); role theo phase SET PIECES
  (phòng ngự): zonal marker / man marker / post guard / người chặn
  chạy đà — bốn role con này đều CHƯA có doctrine phân biệt trong nguồn,
  liệt kê ở đây chỉ là các vai trò CẦN ĐO, không phải các role đã chốt
  (xem khối 6).
- Khác T-95: T-95 là rest defence của ĐỘI TẤN CÔNG bóng chết; T-96 là
  PHÒNG NGỰ của đội bị đá phạt góc. Không trùng nội dung.

**2. Nhiệm vụ**

- ☐ (CẦN ĐO — chưa có doctrine) Tổ chức phòng ngự trong vòng cấm mình
  khi đối phương đá phạt góc: ai kèm người, ai giữ khu vực, ai đứng cột
  gần / cột xa, ai chặn đường chạy của đối phương.
- ☐ (CẦN ĐO) Ngăn đối phương chạm bóng đầu tiên ở khu vực nguy hiểm
  (điểm chạm đầu tiên — cùng khái niệm với E3, nhưng ở phía phòng ngự).
- ☐ (CẦN ĐO) Sau khi phá được bóng khỏi vòng cấm: ai giữ bóng hai, ai
  lùi về giữ shape, ai chuyển sang phản công — chuỗi sau phá bóng =
  BLANK.
- ☐ Ghi rõ: các nhiệm vụ trên là DANH SÁCH CẦN ĐO, không phải nhiệm vụ
  đã có bằng chứng. Không được trình bày như doctrine đã chốt.

**3. Conditions**

- Trigger kích hoạt: trigger BLANK — cần đo. Chưa biết trigger nào khiến
  đội phòng ngự chuyển từ shape tổ chức sang shape phòng ngự phạt góc
  (trọng tài chỉ phạt góc? bóng đã đặt ở cột cờ? người đá vào tư thế?),
  và chưa biết ai ra hiệu chuyển shape. Cần đo: mốc thời gian bắt đầu
  set shape phòng ngự phạt góc, tín hiệu khởi phát, thời gian tối thiểu
  để set xong shape trước khi bóng được đá.
- Điều kiện hoàn thành: trigger BLANK — cần đo. Chưa biết điều kiện nào
  thì tính là phòng ngự phạt góc đã set xong (đủ người trong vòng cấm?
  đủ người ở cột? kèm đúng người?) và chưa biết điều kiện nào thì tính
  là phòng ngự thành công (phá được bóng? đối phương không dứt điểm?
  không thủng lưới?). Cần đo: số người tối thiểu trong vòng cấm, vị trí
  đứng cột, phân công kèm người / zonal, tỉ lệ phá bóng thành công theo
  từng cách tổ chức.
- Điều kiện dừng / đổi mode: khi bóng rời khỏi vòng cấm sau pha phá bóng
  thì chuyển sang defensive transition / organised defence — mốc chính
  xác (bóng ra khỏi vòng cấm bao xa thì tính là đã phá xong) = BLANK,
  cần đo.

**4. Tiêu chí thành công đo được**

- BLANK — cần đo. Chưa có tiêu chí nào từ nguồn: không có V-metric nào
  trong spec §6 đo phòng ngự phạt góc; file 39 T86 chỉ đếm sút từ bóng
  chết của phía tấn công, không có metric phòng ngự phạt góc; file 54
  chỉ định nghĩa cờ cho action tấn công (chuyền / sút / tạt), chưa định
  nghĩa cờ cho action phòng ngự bóng chết (phá bóng, kèm người thành
  công — gap mở file 54: cờ cho tackle / tranh chấp tay đôi chưa định
  nghĩa kỳ vọng).
- Cần đo để lập tiêu chí: tỉ lệ phạt góc đối phương dẫn tới sút (mẫu số
  = số quả phạt góc phải đối mặt); tỉ lệ phạt góc dẫn tới bàn thua; điểm
  chạm bóng đầu tiên của đối phương ở đâu (cột gần / cột xa / điểm phạt
  đền) và do ai chạm; số người phòng ngự trong vòng cấm tại thời điểm
  bóng được đá.

**5. Nguồn**

- File 86 lỗ hổng 4 (phòng ngự bóng chết chi tiết, đá phạt trực tiếp sút,
  phạt góc tấn công/phòng ngự: VẪN MỞ, không có tiến triển tới ngày
  06/11 — file 86 §Q, §S) và file 86 mục E ("Thiếu: phạt góc tấn công/
  phòng ngự chi tiết...").
- Spec §2.7 (BLANK ở phase này: "phạt góc tấn công / phòng ngự chi tiết...
  file 86 lỗ hổng 4, vẫn mở; shape số cho mọi bài set-piece BLANK")
  và §7.5 (set piece shapes chi tiết = BLANK).
- P2-5: 0 quả phạt góc trong 5 cửa sổ quan sát — CHỈ trong 5 cửa sổ,
  không phải cả trận; không có mẫu phạt góc nào để đọc chiến thuật tấn
  công hay phòng ngự phạt góc (P2-5 §0.3, §5 verdict "Trận này không có
  phạt góc" = THIẾU). P2-5 là bằng chứng ÂM (không quan sát được), không
  phải doctrine phòng ngự phạt góc.

**6. Trạng thái**

- BLANK (đầu mục thiếu cần đo/bổ sung — đây là 1 đầu mục hợp lệ, KHÔNG
  bịa doctrine để lấp).

**7. Map cơ chế engine**

- Chưa map — "chưa map, bên engine quyết". Các mode spec §5 có thể liên
  quan sau này (CONTAIN giữ shape goal-side, JOCKEY / BACK_PRESSURE ở
  1v1 trong vòng cấm, COVER bọc lót) nhưng nguồn không gán mode nào cho
  phòng ngự phạt góc; engine không được tự gán mode rồi trình bày như
  doctrine. L6 (việt vị): không áp cho delivery phạt góc trực tiếp (nhận
  trực tiếp từ phạt góc thì không việt vị) — cần engine xác nhận theo
  luật áp dụng. L7 / L9: chưa map.

---

### T-97 — Hàng rào phòng ngự đá phạt trực tiếp (wall shuffle + head turn)

**1. Vai trò quanh carrier**

- Carrier ở đây = người đá phạt trực tiếp của ĐỐI PHƯƠNG (người thực
  hiện bóng chết tấn công). Các cầu thủ trong mục này là HÀNG RÀO của
  đội mình.
- Position: 2–5 cầu thủ bất kỳ đứng thành hàng rào trước cầu môn mình
  (số người trong hàng rào = BLANK, xem khối 3; position danh nghĩa
  không chốt trong nguồn); role theo phase SET PIECES (phòng ngự):
  wall — chắn hướng sút trực tiếp. Role này chỉ tồn tại trong phase
  bóng chết phòng ngự (file 52).
- Khác T-96: T-96 là phòng ngự PHẠT GÓC (bóng bổng vào vòng cấm, kèm
  người/zonal); T-97 là hàng rào PHẠT TRỰC TIẾP (chắn sút thẳng). Không
  trùng nội dung.

**2. Nhiệm vụ**

- ☐ Đứng thành hàng rào che hướng sút trực tiếp của người đá phạt đối
  phương, giữ hàng bằng bước nhỏ ngang (lateral shuffle) khi cần dịch
  chuyển — không bước dài, không phá hàng.
- ☐ Quay đầu nhìn người đá (head turn) để đọc thời điểm sút — đầu quay
  độc lập với thân (movement-mu-bou: head scanning, OP-4 / L2-4).
- ☐ Tay chống hông hoặc dang nhẹ (tư thế hàng rào theo movement-mu-bou
  G1-B / L2-4) — chi tiết tư thế tay = mô tả từ nguồn, không phải
  tham số chốt.
- ☐ Khi bóng được đá thì nhảy tranh chấp / chặn bóng — thời điểm nhảy
  (nhảy trước / cùng lúc / sau khi bóng rời chân) = ☐ THIẾU — BLANK,
  cần đo.

**3. Conditions**

- Trigger kích hoạt: đối phương được hưởng đá phạt trực tiếp trong tầm
  sút trước cầu môn mình (trọng tài cho đá, người đá vào tư thế thực
  hiện). Quan sát được bằng: vị trí đặt bóng + người đá bắt đầu chạy
  đà + hàng rào đã set. "Trong tầm sút" là bao xa (mét) thì cần hàng
  rào = ☐ THIẾU — BLANK, cần đo: cự ly tối đa từ cầu môn mà hàng rào
  vẫn được set, và số người trong hàng rào theo cự ly (gần / xa khác
  nhau ra sao) chưa có trong nguồn.
- Điều kiện hoàn thành: hàng rào giữ được hàng (không vỡ, không có khe
  hở) cho tới thời điểm bóng được đá; bóng không đi xuyên qua hàng rào
  vào cầu môn (hoặc bị chặn / đổi hướng bởi hàng rào). Số người tối
  thiểu trong hàng rào, khoảng cách giữa các cầu thủ trong hàng rào,
  khoảng cách hàng rào – vạch cầu môn = ☐ THIẾU — BLANK, cần đo.
- Điều kiện dừng / đổi mode: khi bóng được đá xong thì hàng rào tan —
  chuyển sang tranh bóng hai / defensive transition (nếu bóng bị chặn)
  hoặc restart sau bàn thua (nếu bóng vào lưới); khi đối phương đổi ý
  đá chuyền thay vì sút thì hàng rào phải đọc được và chuyển mode — tín
  hiệu đọc "đá chuyền thay vì sút" = ☐ THIẾU — BLANK, cần đo.

**4. Tiêu chí thành công đo được**

- Cờ file 54 (ở phía sút của đối phương, đọc ngược): kỳ vọng của cú sút
  đối phương = xG; nếu hàng rào chặn được sút (bóng không tới cầu môn)
  thì cú sút đó FAILED ở cờ chính của phía sút — nhưng file 54 chưa
  định nghĩa cờ thành công cho HÀNG RÀO (gap mở file 54: cờ cho tackle /
  tranh chấp tay đôi chưa định nghĩa kỳ vọng). Vì vậy cờ hàng rào =
  BLANK, cần định nghĩa kỳ vọng riêng trước khi đo.
- Đo trực tiếp được (đếm, chưa có ngưỡng): số quả đá phạt trực tiếp đối
  phương mà bóng xuyên qua hàng rào / bị hàng rào chặn / đi chệch; số
  lần hàng rào vỡ hàng trước khi bóng được đá. Mẫu số = số quả đá phạt
  trực tiếp trong tầm sút phải đối mặt. Chưa có số đo nào từ nguồn.
- BLANK: tỉ lệ chặn thành công theo số người trong hàng rào (chưa có mẫu
  số); thời điểm nhảy tối ưu (chưa đo).

**5. Nguồn**

- Spec §2.7 (bảng set pieces, dòng "Wall shuffle + head turn",
  movement-mu-bou G1-B, L2-4): "Hàng rào di chuyển bằng bước nhỏ ngang
  để giữ hàng, quay đầu nhìn người đá, tay chống hông hoặc dang nhẹ".
- Spec §5.5 (các trạng thái chuyển động còn thiếu: lateral shuffle —
  bước ngang, mặt hướng bóng — L2-4 wall; head scanning — quay đầu quét
  độc lập với thân — OP-4, L2-4).
- File 86 lỗ hổng 4 (đá phạt trực tiếp sút: VẪN MỞ) — file 98 chỉ là
  bảng xếp hạng lịch sử các chân sút phạt (kỹ thuật cá nhân: sút dưới
  chân hàng rào đang nhảy, uốn bóng vòng qua hàng rào, knuckleball...),
  không phải pattern đội bóng, không có phòng ngự set-piece, nên lỗ
  hổng 4 vẫn mở (file 86 §L).

**6. Trạng thái**

- PROVISIONAL (1 nguồn: movement-mu-bou, qua spec §2.7 — mức mô tả hành
  vi, chưa có số người / cự ly / thời điểm nhảy).

**7. Map cơ chế engine**

- Spec §5.5: lateral shuffle (bước ngang, mặt hướng bóng) + head
  scanning (quay đầu độc lập với thân) — hai trạng thái logic di chuyển
  engine cần có (có/không, khi nào vào, khi nào ra, mất bao nhiêu tick);
  pose / animation làm sau theo lệnh ba 2026-11-03 (spec §5.5, §7.5).
- Spec §5 không có mode riêng cho wall — gần nhất là CONTAIN (giữ shape
  goal-side) ở mức tương tự, nhưng nguồn không gán; ghi rõ mode wall =
  "chưa map chính thức, bên engine quyết" nếu engine cần mode riêng.
- L6 / L7 / L9: không map cho hàng rào (không phải chạy việt vị, không
  phải pressing, không phải Inspire) — "chưa map, bên engine quyết".

---

### T-98 — Thủ môn ở bóng chết (GK shuffle dọc vạch vôi + dive)

**1. Vai trò quanh carrier**

- Carrier ở đây = người đá phạt / đá phạt góc của ĐỐI PHƯƠNG (người thực
  hiện bóng chết tấn công). Cầu thủ trong mục này là THỦ MÔN của đội
  mình.
- Position: thủ môn (GK); role theo phase SET PIECES (phòng ngự): GK
  set-piece — giữ cầu môn ở tư thế set, di chuyển ngang dọc vạch vôi,
  rồi đổ người khi sút tới. Role này là role GK theo phase bóng chết,
  khác role GK lúc build-up (thủ môn là người chơi thứ 11, A1 file 74)
  và khác role GK lúc open-play (file 52: role đổi theo phase).
- Khác T-97: T-97 là HÀNG RÀO (chắn sút bằng thân người); T-98 là THỦ
  MÔN (giữ cầu môn + đổ người cứu thua). Không trùng nội dung.

**2. Nhiệm vụ**

- ☐ Di chuyển ngang dọc vạch vôi bằng bước nhỏ (GK shuffle / lateral
  shuffle), thân luôn hướng về phía bóng, gối hơi gập, tay hơi dang —
  giữ tư thế set tới sát khoảnh khắc đe dọa (movement-mu-bou L2-3).
- ☐ Khi đối phương sút thì dive theo chuỗi: set → đạp trụ → bay ngang
  tay duỗi → tiếp đất nằm (movement-mu-bou G2-B) — không đổ người sớm
  trước khi sút.
- ☐ Sau dive: nằm sát vạch rồi đứng dậy / đứng lại trong cầu môn để tái
  set cho bóng hai — bước tiếp theo sau dive (ôm bóng / đẩy bóng / tái
  set) phải ghi rõ theo từng ca, không suy từ "không bàn thắng" thành
  "đã cứu thua" (P2-5 D2: save CHƯA XÁC NHẬN).
- ☐ Không rời vạch vôi lao ra khi chưa có trigger đo được (backpedal /
  retreat khi cần — G3-A: lùi, mặt hướng bóng, tốc độ chậm, không dive
  được ngay; spec §5.5).

**3. Conditions**

- Trigger kích hoạt: bóng ở rìa vòng cấm, chưa sút (đối phương chuẩn bị
  đá phạt / bóng sắp vào box từ phạt góc). Quan sát được bằng: bóng
  chết tấn công của đối phương đã được xác định + GK đã vào tư thế set
  trong cầu môn. Mốc "bóng ở rìa vòng cấm" đo bằng mét = ☐ THIẾU —
  BLANK, cần đo: khoảng cách từ bóng tới cầu môn thì GK bắt đầu shuffle.
- Trigger chuyển từ shuffle sang dive: đối phương sút (bóng rời chân
  người sút / người đá). Quan sát được bằng: tiếp xúc sút trong frame
  (bóng rời chân + hướng bóng). Nếu tiếp xúc sút BLANK (không thấy bóng
  rời chân) thì trigger dive = BLANK cho ca đó — không suy dive từ tư
  thế nằm (P2-5: thời lượng tư thế dive không phải vận tốc GK, không
  phải thời gian phản ứng so với sút vì mốc t0 của sút BLANK).
- Điều kiện hoàn thành: GK giữ tư thế set tới sát khoảnh khắc sút; dive
  (nếu có) đúng chuỗi set → đạp trụ → bay ngang tay duỗi → tiếp đất
  nằm; sau dive GK đứng lại trong cầu môn hoặc ôm / đẩy được bóng (ghi
  rõ ca nào làm được bước nào). Tốc độ phản ứng, hướng dive đúng / sai
  so với hướng sút = ☐ THIẾU — BLANK, cần đo: hướng sút phải thấy
  trong frame mới phân xử được (P2-5 D1: hướng dive vs hướng sút =
  BLANK — cấm viết "GK đổ sai hướng").
- Điều kiện dừng / đổi mode: khi bóng đã qua (vào lưới / ra ngoài / được
  ôm) thì GK chuyển sang phát bóng lên (BUILD-UP theo file 87 Luật 2)
  hoặc kickoff sau bàn thua; khi bóng hai còn trong vòng cấm thì GK tái
  set cho bóng hai.

**4. Tiêu chí thành công đo được**

- Catalog P2-5 (2 dive đã xác nhận, mẫu quá nhỏ — KHÔNG nâng thành đặc
  điểm GK): D1 bàn 1 dive ngang thấp thất bại ở mức outcome (bàn vào);
  D2 peak 4030 dive ngang thấp, không bàn thắng nhưng save CHƯA XÁC
  NHẬN (không thấy tiếp xúc sút, bóng bay, bóng chạm GK hay đổi hướng;
  bóng sau dive = BLANK). Mẫu hình chung ở mức mô tả: GK set → đổ ngang
  thấp (set→nằm ≈0.2–0.4s ở cả hai ca, đếm frame 5fps) → nằm sát vạch
  (D1 ≈0.6–0.8s; D2 ≈1.0–1.2s) → đứng dậy / đứng lại (D1 episode
  ≈1.0–1.2s; D2 episode ≈1.8–2.0s). Thời lượng này là thời lượng tư thế,
  KHÔNG phải vận tốc GK, KHÔNG phải thời gian phản ứng (P2-5 §2).
- Cờ file 54 (phía sút đối phương): xGoT ≥ xG thì cú sút SUCCESS về
  chất lượng dù GK có cản được hay không; ghi bàn là cờ outcome riêng.
  Không có xG / xGoT thì cờ = BLANK.
- BLANK: tỉ lệ cứu thua ở bóng chết (mẫu số = số cú sút trúng đích từ
  bóng chết; P2-5: mẫu vẫn 4 bàn, 0 cứu thua đã chứng minh — chỉ ghi
  nhận, không tự đổi base GK save prob, P2-5 §8); thời gian phản ứng GK
  (chưa có mốc t0 của sút); tỉ lệ dive đúng hướng (hướng sút BLANK ở
  D1/D2).

**5. Nguồn**

- Spec §2.7 (bảng set pieces, dòng "GK shuffle dọc vạch vôi",
  movement-mu-bou L2-3) và §5.5 (GK dive / set / shuffle / retreat —
  G2-B, L2-3, G3-A; backpedal G3-A).
- P2-5 (City–Liverpool, 5 cửa sổ): catalog dive D1/D2 (§2), verdict
  "GK Liverpool cứu thua ở peak 4030" = THIẾU (§5), "GK Liverpool
  không đổ người ở bàn 2/3/4" = THIẾU (dive 3 bàn đó = chưa quan sát),
  "Dive ngang thấp là mẫu hình GK Liverpool" = THIẾU (chỉ 2 ca, mẫu quá
  nhỏ và lệch phương pháp đo).
- File 86 lỗ hổng 4 (VẪN MỞ) — không có doctrine GK bóng chết ngoài hai
  nguồn trên.

**6. Trạng thái**

- PROVISIONAL (2 nguồn: movement-mu-bou cho shuffle/dive + P2-5 cho
  catalog 2 dive đã xác nhận; cả hai đều ở mức mô tả, chưa có số đo
  phản ứng / hướng dive / tỉ lệ cứu thua).

**7. Map cơ chế engine**

- Spec §5.5: GK shuffle (lateral shuffle dọc vạch vôi), GK dive (chuỗi
  set → đạp trụ → bay ngang tay duỗi → tiếp đất nằm), backpedal /
  retreat (G3-A) — các trạng thái logic engine cần có (có/không, khi
  nào vào, khi nào ra, mất bao nhiêu tick); pose làm sau (spec §7.5).
- Spec §5 không có mode riêng cho GK bóng chết — gần nhất là CONTAIN ở
  mức tương tự, nhưng nguồn không gán; "chưa map chính thức, bên engine
  quyết" nếu engine cần mode riêng.
- L5c / L6 / L7 / L9: không map cho GK bóng chết — "chưa map, bên engine
  quyết".

---

### T-99 — Ném biên tấn công: người ném, người chạy đón, người làm mồi/screen

**1. Vai trò quanh carrier**

- Carrier ở đây = NGƯỜI NÉM BIÊN của đội mình (người thực hiện bóng
  chết ném biên tấn công). Các cầu thủ không bóng trong mục này: người
  chạy đón ném (receiver), người làm mồi / screen (che người kèm để
  receiver thoát), người giữ rest defence phía sau (T-95 — mục này
  không viết lại rest defence, chỉ ghi ranh giới).
- Position: người ném là cầu thủ biên gần nhất với vị trí bóng ra ngoài
  (thường là hậu vệ biên / tiền vệ cánh — position danh nghĩa không
  chốt trong nguồn); receiver và screen là cầu thủ tấn công gần biên
  ném; role theo phase SET PIECES (tấn công): throw-in taker / throw-in
  receiver / throw-in screen. Role này chỉ tồn tại trong phase bóng
  chết (file 52).
- Khác các mục trước: T-91→T-94 là đá phạt / phạt góc (bóng đá bằng
  chân); T-99 là NÉM BIÊN (bóng ném bằng tay, luật và nhịp khác).
  Khác T-96: T-96 là phòng ngự phạt góc; T-99 là tấn công ném biên.

**2. Nhiệm vụ**

- ☐ (CẦN ĐO — chưa có doctrine) Người ném đưa bóng vào cuộc: chọn ném
  ngắn nhanh hay ném dài vào vòng cấm, chọn hướng ném và người nhận.
- ☐ (CẦN ĐO) Người chạy đón di chuyển vào vị trí nhận ném (chạy đón
  thay vì đứng chờ — cùng lỗi gốc anchor-target mà ba đã chỉ ra, spec
  §1.3 nguyên tắc 1; nhưng thời điểm / hướng / cự ly chạy đón ở ném
  biên = BLANK).
- ☐ (CẦN ĐO) Người làm mồi / screen che người kèm để receiver thoát
  (khái niệm screen trong file 112 — chỉ là khái niệm chung, không có
  trigger / shape / role định nghĩa riêng).
- ☐ (CẦN ĐO) Trộn ném dài + ném ngắn để khó đoán (khái niệm trong file
  112 — chỉ là khái niệm chung, không có tỉ lệ trộn / trigger chọn dài
  hay ngắn).
- ☐ Ghi rõ: các nhiệm vụ trên là DANH SÁCH CẦN ĐO, không phải nhiệm vụ
  đã có bằng chứng. Không được trình bày như doctrine đã chốt.

**3. Conditions**

- Trigger kích hoạt: trigger BLANK — cần đo. Chưa biết trigger nào khiến
  người ném chọn ném nhanh hay giữ bóng chờ (P2-5 chỉ đo được NHỊP:
  Liverpool #6 giữ bóng trên đầu ≥11.5s trước bàn 2 — đó là tín hiệu về
  nhịp restart "chờ, có chủ đích", không phải tín hiệu về bài ném biên
  có tổ chức; người nhận BLANK, hướng ném chính xác BLANK, biên bên sân
  nào chưa xác định chắc). Cần đo: tín hiệu để ném nhanh (đồng đội đã
  vào vị trí? đối phương chưa set shape?) vs tín hiệu để giữ bóng chờ,
  và thời gian giữ bóng tối đa trước khi ném.
- Điều kiện hoàn thành: trigger BLANK — cần đo. Chưa biết điều kiện nào
  thì tính là ném biên tấn công thành công (người nhận nhận được bóng?
  bóng vào được final-third? tạo ra sút?). Cần đo: tỉ lệ ném biên giữ
  được quyền kiểm soát, tỉ lệ ném biên dẫn tới sút / bàn (mẫu số = số
  quả ném biên tấn công), cự ly ném dài vào vòng cấm, số người tham gia
  phối hợp ba người (khái niệm file 112 — chưa có shape).
- Điều kiện dừng / đổi mode: khi bóng đã vào cuộc thì state đầu tiên là
  BUILD-UP của đội ném (file 87 Luật 2), rồi mới switch — trigger switch
  chính xác cho ném biên nhanh / dài = BLANK (file 87 §3). Khi ném biên
  mất bóng thì chuyển sang defensive transition — sự kiện đổi bóng sau
  ném biên ở P2-5 bàn 2 = BLANK, không được nối "ném biên chậm → mất
  bóng → thủng lưới" thành chuỗi nhân quả (P2-5 §1.2, §5).

**4. Tiêu chí thành công đo được**

- BLANK — cần đo. Chưa có tiêu chí nào từ nguồn: không có V-metric nào
  trong spec §6 đo ném biên tấn công; file 39 không có metric ném biên;
  file 61 ghi rõ throw-in KHÔNG mở cửa sổ transition (nên không đo bằng
  class TRANSITION); file 54 chưa định nghĩa cờ cho action ném biên.
- Số liệu duy nhất có từ nguồn (chỉ là SỐ LẦN quan sát, không phải tiêu
  chí thành công): file 112 — số lần ném biên dài vào vòng cấm mùa
  2025–2026: PL 175, Bundesliga 132, La Liga 98, Serie A 95, Ligue 1
  55, Eredivisie 167 lần. Các số này KHÔNG có tỉ lệ chuyển hóa, KHÔNG
  có mẫu số cho khẳng định "nhiều cơ hội hơn phạt góc", tên nguồn đầy
  đủ BLANK (chỉ có logo "WA") — không dùng làm tiêu chí, không dùng để
  so sánh ném biên với phạt góc (file 86 §R).
- Cần đo để lập tiêu chí: tỉ lệ giữ bóng sau ném biên; tỉ lệ ném biên
  tấn công dẫn tới sút trong cùng sequence; thời gian giữ bóng trên đầu
  trước khi ném (P2-5 đã đo được ≥11.5s cho 1 ca — 1 ca không thành
  ngưỡng); rebound zone overload đo như thế nào (khái niệm file 112 —
  chưa có định nghĩa đo).

**5. Nguồn**

- File 112 (@forproclub, ném biên tạo cơ hội — file 86 §R): các khái
  niệm rebound zone overload, screen, phối hợp ba người, ném biên ngắn
  nhanh, trộn ném dài + ném ngắn — đều là khái niệm chung đã có, không
  có tên pattern mới kèm trigger và shape/role định nghĩa riêng. File
  112 chạm lỗ hổng 4 ở mức ném biên TẤN CÔNG, không phải phòng ngự bóng
  chết, nên không lấp lỗ hổng 4.
- P2-5 §1.2 (ném biên Liverpool #6 trước bàn 2: giữ bóng trên đầu
  ≥11.5s, ném ở ≈2786.5–2787.0, người nhận BLANK, sự kiện đổi bóng
  BLANK) và §5 verdict "Liverpool dùng ném biên tấn công rồi bị phản
  công ở bàn 2" = THIẾU.
- File 86 lỗ hổng 4 (ném biên tấn công: VẪN MỞ — file 86 mục E "Thiếu:
  ... ném biên tấn công ... cần tìm riêng"); file 87 Luật 2 + §3
  (restart ném biên → BUILD-UP, trigger switch BLANK); file 61 (throw-in
  không mở cửa sổ transition).
- File 99 (clip 1:06, nhãn counter-pressing ở ném biên — toàn bộ
  checklist BLANK, không xác định được đội thực hiện, không bổ sung yếu
  tố nào cho lỗ hổng 2 và không đặt được giả thuyết test được nào mà
  không bịa thêm chi tiết, file 86 §L): ghi nhận ÂM — không dùng làm
  nguồn cho ném biên tấn công.

**6. Trạng thái**

- BLANK (đầu mục thiếu cần đo/bổ sung — đây là 1 đầu mục hợp lệ, KHÔNG
  bịa doctrine để lấp).

**7. Map cơ chế engine**

- Chưa map — "chưa map, bên engine quyết". Các mode spec §5 có thể liên
  quan sau này (RUN_IN_BEHIND cho người chạy đón ném, PIN cho người
  làm mồi/screen, REST_DEFENCE cho người giữ nhà) nhưng nguồn không
  gán mode nào cho ném biên tấn công; engine không được tự gán mode rồi
  trình bày như doctrine. L5c (receiver chạy đón): có thể áp cho người
  chạy đón ném sau này, nhưng thời điểm / hướng / cự ly = BLANK nên
  hiện tại "chưa map, bên engine quyết". L6 (việt vị): không áp cho
  người nhận trực tiếp từ ném biên (nhận trực tiếp từ ném biên thì không
  việt vị) — cần engine xác nhận theo luật áp dụng. L7 / L9: chưa map.

---

### T-100 — Phạt đền: người đá, người chờ bóng hai, thủ môn và hàng thủ chờ phạt đền

**1. Vai trò quanh carrier**

- Carrier ở đây = NGƯỜI ĐÁ PHẠT ĐỀN của đội tấn công (người thực hiện
  bóng chết phạt đền). Các cầu thủ trong mục này: người đá phạt đền,
  người chờ bóng hai (đứng ngoài vòng cấm chờ bóng bật ra), thủ môn
  đối phương, và cầu thủ hai đội đứng ngoài vòng cấm / vòng cung chờ
  bóng vào cuộc.
- Position: người đá là cầu thủ được chỉ định đá phạt đền (position
  danh nghĩa không chốt trong nguồn); người chờ bóng hai là cầu thủ tấn
  công / phòng ngự đứng ở vòng cung; thủ môn là GK; role theo phase SET
  PIECES: penalty taker / penalty rebound waiter / penalty GK. Role này
  chỉ tồn tại trong phase bóng chết (file 52).
- Khác các mục trước: T-91→T-94 là đá phạt / phạt góc (bóng sống sau
  delivery, nhiều người tham gia); T-99 là ném biên; T-100 là PHẠT ĐỀN
  (một đối một giữa người đá và thủ môn, các cầu thủ còn lại chờ ngoài
  vòng cấm). Không trùng nội dung.

**2. Nhiệm vụ**

- ☐ (CẦN ĐO — chưa có doctrine) Người đá phạt đền thực hiện cú sút từ
  chấm phạt đền (chọn góc, chọn lực, chọn nhịp chạy đà — chưa có
  doctrine nào trong nguồn).
- ☐ (CẦN ĐO) Người chờ bóng hai đứng ở vòng cung, sẵn sàng lao vào khi
  bóng bật ra từ thủ môn / cột dọc (ai chờ, đứng ở đâu, lao vào khi nào
  = BLANK).
- ☐ (CẦN ĐO) Thủ môn ở phạt đền: đứng trên vạch vôi, đọc hướng sút,
  đổ người khi sút (khác T-98: T-98 là GK ở đá phạt / phạt góc với hàng
  rào + nhiều người trong vòng cấm; T-100 là GK một đối một ở phạt đền,
  không có hàng rào, không có người chắn).
- ☐ (CẦN ĐO) Cầu thủ hai đội ngoài vòng cấm giữ đúng vị trí chờ (không
  lao vào sớm — luật chờ bóng vào cuộc; chi tiết luật và mốc lao vào =
  BLANK, cần xác nhận theo luật áp dụng, không bịa).
- ☐ Ghi rõ: các nhiệm vụ trên là DANH SÁCH CẦN ĐO, không phải nhiệm vụ
  đã có bằng chứng. Không được trình bày như doctrine đã chốt.

**3. Conditions**

- Trigger kích hoạt: trigger BLANK — cần đo. Chưa có nguồn nào trong bộ
  dossier mô tả trigger phạt đền (trọng tài chỉ chấm phạt đền là điều
  kiện trận đấu, không phải trigger chiến thuật; trigger chiến thuật ở
  đây — khi nào người đá bắt đầu chạy đà, khi nào người chờ bóng hai
  bắt đầu lao vào, khi nào GK bắt đầu di chuyển ngang — đều chưa có
  trong nguồn). Cần đo: mốc thời gian chạy đà, tín hiệu lao vào bóng
  hai, chuyển động GK trước khi sút.
- Điều kiện hoàn thành: trigger BLANK — cần đo. Chưa biết điều kiện nào
  thì tính là phạt đền thành công ở mức chiến thuật (ghi bàn? sút trúng
  đích? bóng hai được xử lý?) và chưa biết điều kiện nào thì tính là
  phòng ngự phạt đền thành công (cản được sút? bắt được bóng hai?).
  Cần đo: tỉ lệ ghi bàn từ phạt đền theo hướng sút / nhịp chạy đà (mẫu
  số = số quả phạt đền), tỉ lệ bóng hai sau phạt đền được đội nào kiểm
  soát, vị trí đứng chờ bóng hai tối ưu.
- Điều kiện dừng / đổi mode: khi bóng đã vào lưới thì restart kickoff
  (BUILD-UP theo file 87 Luật 2); khi GK cản / bóng bật ra thì bóng
  sống ngay — các cầu thủ chờ ngoài vòng cấm lao vào tranh bóng hai;
  khi bóng ra ngoài thì phát bóng lên (BUILD-UP). Mốc "bóng sống" sau
  phạt đền (bóng chạm GK / cột thì sống ngay, hay phải chờ) = BLANK,
  cần xác nhận theo luật áp dụng, không bịa.

**4. Tiêu chí thành công đo được**

- BLANK — cần đo. Chưa có tiêu chí nào từ nguồn: không có V-metric nào
  trong spec §6 đo phạt đền; file 39 không có metric phạt đền (file 39
  T86 chỉ đếm sút từ phạt góc + sút phạt trực tiếp, không gồm phạt đền;
  file 31 chỉ nhắc "vòng cấm, penalty" ở mức ranh giới vùng, không phải
  metric phạt đền); file 54 định nghĩa cờ sút chung (xG / xGoT / ghi
  bàn) — áp được cho cú sút phạt đền ở mức cờ cá nhân (kỳ vọng = xG của
  cú sút phạt đền; xGoT ≥ xG thì SUCCESS về chất lượng), nhưng xG chuẩn
  cho phạt đền và baseline tỉ lệ ghi bàn phạt đền = BLANK, chưa có
  trong nguồn, không bịa.
- Cần đo để lập tiêu chí: tỉ lệ ghi bàn phạt đền (mẫu số = số quả phạt
  đền); tỉ lệ GK cản phá; tỉ lệ bóng hai sau phạt đền thuộc về đội nào;
  vị trí đứng chờ bóng hai và thời điểm lao vào.

**5. Nguồn**

- File 86 lỗ hổng 4 (phòng ngự bóng chết chi tiết, đá phạt trực tiếp
  sút, phạt góc tấn công/phòng ngự: VẪN MỞ) — phạt đền không xuất hiện
  trong bất kỳ pattern E1–E3 hay dossier nào của file 86; đây là lỗ
  hổng trong lỗ hổng 4, chưa có doctrine.
- Spec §2.7 (BLANK ở phase này: shape số cho mọi bài set-piece BLANK)
  và §7.5 (set piece shapes chi tiết = BLANK).
- File 54 (cờ sút chung: xG / xGoT / ghi bàn — áp ở mức cờ cá nhân, xem
  khối 4); file 61 (một chuyền = một class — sau phạt đền, bóng sống
  thì class chuyền tính như open-play, không phải TRANSITION vì phạt
  đền là bóng chết, không mở cửa sổ transition).
- P2-5: không có quả phạt đền nào trong 5 cửa sổ quan sát — ghi nhận ÂM
  (không quan sát được), không phải doctrine.

**6. Trạng thái**

- BLANK (đầu mục thiếu cần đo/bổ sung — đây là 1 đầu mục hợp lệ, KHÔNG
  bịa doctrine để lấp).

**7. Map cơ chế engine**

- Chưa map — "chưa map, bên engine quyết". Spec §5 không có mode nào cho
  phạt đền (không có chạy đón, không có hàng rào, không có kèm người /
  zonal trong vòng cấm ở phạt đền); GK dive ở T-98 (chuỗi set → đạp trụ
  → bay ngang tay duỗi → tiếp đất nằm, G2-B) có thể tái dùng cho GK ở
  phạt đền, nhưng nguồn không ghi như vậy — ghi rõ là "có thể tái dùng,
  bên engine quyết", không trình bày như đã map. L5c / L6 / L7 / L9:
  chưa map — L6 (việt vị) không áp cho phạt đền (bóng chết, người chờ
  đứng ngoài vòng cấm theo luật) — cần engine xác nhận theo luật áp
  dụng.

---

## 1. Tổng kết 10 đầu mục (để bên engine đối chiếu với CARRIER-100.md)

| ID | Tên mục | Trạng thái |
|---|---|---|
| T-91 | Cặp chạy qua cùng một khoảng trống ở đá phạt (E1) | PROVISIONAL (1 nguồn: file 82) |
| T-92 | Người đưa bóng ở bài đá phạt / phạt góc (E2, phía delivery) | PROVISIONAL (1 nguồn: file 82) |
| T-93 | Người đánh đầu / dứt điểm trong bài đá phạt / phạt góc (E2, phía dứt điểm) | PROVISIONAL (1 nguồn: file 82) |
| T-94 | Trinh sát bóng chết theo từng trận (E3) | PROVISIONAL (1 nguồn: file 82) |
| T-95 | Người giữ rest defence khi đá phạt góc / phạt trực tiếp tấn công | PROVISIONAL (một phần — 2 nguồn cho phần rest defence open-play: file 79 + P2-3; số người / shape rest defence riêng cho bóng chết = BLANK) |
| T-96 | Phòng ngự phạt góc: kèm người / zonal, người đứng cột, người chặn chạy đà | BLANK |
| T-97 | Hàng rào phòng ngự đá phạt trực tiếp (wall shuffle + head turn) | PROVISIONAL (1 nguồn: movement-mu-bou, qua spec §2.7) |
| T-98 | Thủ môn ở bóng chết (GK shuffle dọc vạch vôi + dive) | PROVISIONAL (2 nguồn: movement-mu-bou + P2-5) |
| T-99 | Ném biên tấn công: người ném, người chạy đón, người làm mồi/screen | BLANK |
| T-100 | Phạt đền: người đá, người chờ bóng hai, thủ môn và hàng thủ chờ phạt đền | BLANK |

- Tổng: 10 đầu mục (T-91 → T-100, liên tục, không trùng, không độn).
- PROVISIONAL: 7 mục (T-91, T-92, T-93, T-94, T-95, T-97, T-98).
- BLANK: 3 mục (T-96, T-99, T-100).
- Lỗ hổng file 86 số 4 (phòng ngự bóng chết chi tiết, đá phạt trực tiếp
  sút, phạt góc tấn công/phòng ngự) VẪN MỞ sau file này: T-96, T-99,
  T-100 là 3 đầu mục BLANK ghi rõ cần đo cái gì; T-97/T-98 chỉ có mức
  mô tả hành vi, chưa có số người / cự ly / thời điểm; T-91→T-94 vẫn
  single-source, chưa thành luật chung.
- Câu hỏi chuyển ba (không tự quyết trong file này): bàn 1 City–Liverpool
  có đếm vào tỉ lệ set-piece không (P2-5 Q13, CLOSING-pass2 §5); ngưỡng
  "xu hướng" cho E3 là bao nhiêu lần lặp lại; số người rest defence tối
  thiểu ở bóng chết có lấy D5 (3 CB) làm chuẩn không, hay đo riêng.

## Nguồn tổng

- Spec: `off-ball-movement-around-carrier-spec.md` (§1.2, §1.3, §2.7,
  §3, §4.4, §5, §5.2, §5.3, §5.4, §5.5, §6 V1–V12, §7, §8).
- File 86: `86-pattern-index.md` (mục E: E1–E3; lỗ hổng 1, 4; §L file 98/
  99; §P file 110; §Q lỗ hổng 4; §R file 112).
- File 82 (E1–E3); file 79 (D5); file 89 (W-1, GP-1); file 110 (Kapoor —
  cùng nguồn với file 82, không tính nguồn thứ hai); file 112 (ném biên).
- File 52 (position ≠ role), file 53 (liberation theo tình huống), file 54
  (cờ theo kỳ vọng), file 55 (Shape(phase); set piece shapes chưa đưa
  vào hệ phase), file 61 (một chuyền = một class; cửa sổ transition 5
  giây, bóng chết không mở cửa sổ), file 87 (Luật 1, Luật 2, §7 lý do
  chuyển phase).
- File 39 T86 setPieceShots (sút từ phạt góc + sút phạt trực tiếp; sút
  phạt trực tiếp chưa có trong sim — gap).
- P2-5: `cycles/cycle-city-liv-pass2-2026-11-03/tactics/tactics-pass2-P2-5.md`
  (§0 kết luận, §1.1 bàn 1, §1.2 bàn 2, §2 catalog dive D1/D2, §5 verdict,
  §6 điểm BLANK, §8 quyết định chờ ba).
- `analysis/movement-mu-bou.md` (qua spec §2.7/§5.5: G1-B, G2-B, G3-A,
  L2-3, L2-4, OP-4).
