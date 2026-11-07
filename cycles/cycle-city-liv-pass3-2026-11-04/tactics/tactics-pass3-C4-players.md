# Chiến thuật pass 3 — C4: Players (góc chiến thuật, W4 2395–2405)

- ☐ Not done — chưa LAP-10X, chưa audit theo vòng, chưa QC độc lập, không ghi green_bug_free.
- Nguồn và mốc như file chính `tactics-pass3-C4.md` (video 5628s, 640×360, không scorebug/đồng hồ; mốc là thời gian video danh nghĩa, thứ tự frame là neo chắc). Không tách frame mới; mọi card dựa trên bằng chứng hệ thống `pass3-C4/`.
- Luật card: số áo chỉ ghi khi đọc chắc trong đúng moment đó; không đọc được thì ghi role + "số áo không đọc được", KHÔNG đoán tên; cấm dùng số áo làm khóa nối sang moment khác; cutaway loại ra khỏi live state.
- Góc của file này: mỗi card ghi **vai trò chiến thuật trong pha** (không chỉ mô tả), **điều vai trò đó làm được/không làm được trong frame**, và **BLANK riêng của card**. Tên cầu thủ = BLANK ở mọi card live.

## Card T-C4-1 — Carrier Liverpool #22, chuỗi cận (2398.0–2403.0)

- **Định danh:** Liverpool #22 (chuỗi cận). Tên: BLANK (chữ tên trên lưng mờ ở 360p, không phiên âm; không đoán tên từ số áo 22).
- **Dấu nhận diện:** tóc vàng, áo đỏ dài tay, quần đỏ, tất đỏ; lưng áo "22" đọc chắc ở 7 frame (f5_0011, 0013, 0015, 0016, 0021, 0023, 0026); quần đùi dạng "22" ở f5_0002, f5_0003, f5_0006 (hỗ trợ).
- **Role chiến thuật trong pha:** back-pressure carrier — người giữ bóng sống dưới áp lực từ phía sau, nhiệm vụ trong frame là không mất bóng, không phải người tổ chức tấn công đã chứng minh (không thấy đường chuyền tổ chức nào từ card này trong cửa sổ).
- **Hành động chiến thuật quan sát được:**
  - Carry sát chân qua chuỗi cận 2398.0–2402.2, bóng ở chân qua mọi frame tới ~2402.0–2402.2.
  - Che bóng bằng thân khi presser bám sau lưng (2400.0–2401.0) — dùng thân làm khiên, ép presser phải vòng qua người.
  - Xoay thoát khi presser chới với (2401.2–2401.4) — thắng nhịp 1v1 bằng nhịp xoay, không bằng tốc độ đường dài.
  - Sau thoát press: đứng thẳng, giữ nhịp trống 2401.6–2402.2, rồi bước chậm/đứng trong khi bóng tách khỏi chân và rời frame (2402.2–2402.8).
- **Điều card này làm được về chiến thuật:** giữ bóng sống trước một presser đơn lẻ; tạo ra một nhịp trống sau khi presser tụt lại. **Điều card này KHÔNG làm được (trong dữ liệu):** không chứng minh đã biến nhịp trống thành progression, escape, chuyền, hay sút — outcome cuối = UNKNOWN.
- **Tư duy 6 tầng (tóm tắt từ file hệ thống §4.1, góc chiến thuật):** perception — presser sát sau lưng, không presser thứ hai trong frame cận; game-state — đội mình giữ bóng, bản thân bị bám sát, tỉ số/phút UNKNOWN, phase BLANK; style — giữ bóng bằng thân dưới áp lực thay vì chuyền vội (mức hành động đơn lẻ); intent — giữ bóng sống, xoay tạo nhịp trống; action — carry sát chân → che bóng → xoay thoát; consequence — presser tụt lại, nhịp trống 2401.6–2402.2, sau đó bóng tách (cơ chế UNKNOWN) nên bước tiếp theo thực tế = UNKNOWN.
- **BLANK riêng:** tên; phase của pha; người nhận nếu có chuyền sau 2402.2; tốc độ/khoảng cách; style cả đội (một pha không đủ).

## Card T-C4-2 — Presser City bám sau lưng carrier, chuỗi cận (2400–2401)

- **Định danh:** cầu thủ City áo xanh nhạt, quần trắng. Số áo: **không đọc được** trong chuỗi cận. Tên: BLANK.
- **Dấu nhận diện:** áo xanh nhạt, quần trắng, tất xanh nhạt; sát sau lưng/bên carrier ở f5_0011–f5_0016, rồi chới với/cúi người bên trái frame ở f5_0017–f5_0019.
- **Role chiến thuật trong pha:** back-pressure presser (T2) — người bám sát từ phía sau, nhiệm vụ trong frame là ngăn carrier xoay thoải mái và chờ carrier lộ bóng, không phải người tắc bóng ngay.
- **Hành động chiến thuật quan sát được:**
  - Bám sát sau lưng/bên carrier qua chuỗi cận; không lao tắc ngay khi carrier còn che bóng tốt.
  - Can thiệp ở nhịp carrier xoay (2401.2) nhưng không có frame nào cho thấy chạm bóng thành công hay lấy được bóng.
  - Sau can thiệp: mất thăng bằng, tụt lại sau, rời khỏi trọng tâm frame.
- **Điều card này làm được về chiến thuật:** duy trì áp lực bám sát đủ lâu để carrier phải dùng thân che bóng và không thể xử lý thoải mái ngay. **Điều card này KHÔNG làm được:** không lấy được bóng (dispossession gây ra = 0), không ép carrier chuyền vội đã chứng minh (không thấy đường chuyền nào), không tạo ra kẹp hai phía (presser thứ hai trong frame cận = 0).
- **Tư duy 6 tầng (tóm tắt từ file hệ thống §4.2):** perception — carrier che bóng bằng thân, bóng ở chân carrier, carrier xoay người; game-state — đội mình không có bóng, mình là người gần bóng nhất trong frame cận; style — bám sát từ phía sau, chờ sai lầm thay vì lao tắc ngay (mức hành động đơn lẻ); intent — bám đủ gần để carrier không xoay thoải mái, chờ lộ bóng để can thiệp; action — bám sau lưng/bên → can thiệp ở nhịp xoay → không chạm bóng phân giải rõ; consequence — mất thăng bằng, tụt lại sau, dispossession gây ra = 0; bước tiếp theo sau khi tụt lại = BLANK.
- **CẤM:** không gán card này = "KHUSANOV 45". Cutaway loại ra; số áo presser trong chuỗi cận không đọc được; vệt số dạng "45" ở đầu chuỗi cận không chứng minh được là cùng người (xem Card T-C4-3).
- **BLANK riêng:** số áo, tên, bước tiếp theo sau khi tụt lại, nguyên nhân trigger của episode này.

## Card T-C4-3 — Cầu thủ City bên trái đầu chuỗi cận (2398.0–2399.8)

- **Định danh:** cầu thủ City áo xanh nhạt, quần trắng, xuất hiện bên trái carrier ở đầu chuỗi cận, dang tay ở f5_0001–f5_0003 rồi áp sát dần.
- **Số áo:** không đọc chắc — vệt số trên quần đùi ở f5_0002–f5_0003 dạng "45" nhưng mờ do chuyển động; **không dùng để định danh** và không dùng để nối sang Card T-C4-2 hay sang cutaway.
- **Tên:** BLANK.
- **Role chiến thuật:** BLANK — chưa chứng minh được đây là presser chính của pha bám sau lưng hay một cầu thủ City khác trong cùng pha (vị trí tương đối đổi khi carrier xoay người). File này ghi là "cầu thủ City đầu chuỗi cận", không gán role presser chính thức cho card này.
- **Hành động quan sát được:** đứng/dang tay bên trái carrier, sau đó áp sát dần về phía carrier tới khoảng 2399.8.
- **Ý nghĩa chiến thuật (giới hạn):** card này cho thấy City có người ở phía trước-bên carrier ngay từ đầu chuỗi cận, nhưng vì tính liên tục với Card T-C4-2 chưa chứng minh được, nên **không được cộng** card này với Card T-C4-2 thành "2 presser" — presser thứ hai trong frame cận vẫn = 0 theo cách đếm của file hệ thống (một presser bám sát tại mỗi thời điểm, không có kẹp hai phía quan sát được).
- **BLANK riêng:** số áo chắc, tên, role chính thức, tính liên tục với Card T-C4-2 (cùng người hay khác người = chưa chứng minh được).

## Card T-C4-4 — Cầu thủ City phía phải frame cuối chuỗi live (2402.4–2403.0)

- **Định danh:** cầu thủ City áo xanh nhạt, quần trắng, xuất hiện phía phải frame ở f5_0023–f5_0026, tay có động tác vỗ/chắp (không phân giải rõ là vỗ tay, kêu gọi hay phản ứng — chỉ ghi động tác tay, không suy ý nghĩa).
- **Số áo:** không đọc được. Tên: BLANK.
- **Role chiến thuật:** BLANK — cầu thủ nền ở cuối pha, không tham gia tranh bóng trong frame; không gán role presser/cover.
- **Hành động quan sát được:** đứng phía phải frame, tay chuyển động trong khi carrier đứng/bước chậm và bóng đã rời frame.
- **Ý nghĩa chiến thuật:** không có — card này không đóng góp vào pha 1v1 (không áp sát, không tranh bóng, không nhận bóng trong frame). Ghi card này để tránh việc sau này có ai dùng sự xuất hiện của cầu thủ này để suy ra "City có cover" hay "City đổi shape" — cả hai đều không có bằng chứng trong frame.
- **BLANK riêng:** số áo, tên, ý nghĩa động tác tay, vai trò trong pha.

## Card T-C4-5 — Cầu thủ trong CUTAWAY (2403 trở đi) — LOẠI RA khỏi live state

- **Định danh theo chữ trong cutaway:** lưng áo "KHUSANOV 45" (f5_0027 trở đi; f2_0017 trở đi) + cận mặt sau đó.
- **Role trong live state:** KHÔNG CÓ — cutaway không phải live state, không dùng để gán vai trò trong chuỗi cận 2398–2402.
- **Ghi nhận duy nhất:** chữ "KHUSANOV 45" đọc được trong cutaway. Không suy từ cutaway ra presser, outcome, hay bất kỳ trạng thái trận đấu nào.
- **Tên:** chỉ ghi đúng chữ trên áo trong cutaway ("KHUSANOV") như một ghi nhận chữ, không dùng làm định danh cầu thủ live; tên cầu thủ live tương ứng (nếu có) = BLANK trong hạng mục này.

## Card T-C4-6 — Các cầu thủ nền khác (góc rộng 2395–2397 + nền chuỗi cận)

- **Định danh:** các cầu thủ áo đỏ / áo xanh nhạt nhỏ trong góc rộng và nền chuỗi cận.
- **Số áo:** không đọc được (toàn bộ). Tên: BLANK. Role: BLANK — không gán role khi không phân giải được hành động cá nhân trong frame.
- **Ghi chú chiến thuật:** góc rộng 2395–2397 chỉ dùng làm bối cảnh (đội đỏ giữ bóng quanh giữa sân); không dùng góc rộng để gán số áo, role, hay shape đội cho bất kỳ cầu thủ nền nào. Đặc biệt: **không gán số 22 của chuỗi cận cho bất kỳ cầu thủ nào trong góc rộng** — wide t=2395 đã gỡ số (FIXES-pass4 F3), và việc nối góc rộng sang chuỗi cận chỉ dựa trên định danh hạng mục (áo đỏ + tóc vàng + bóng ở chân), không phải tracking liền mạch.

## Bảng tóm tắt card — ai làm gì trong pha, ở mức nào

| Card | Role chiến thuật | Thắng/thua nhịp 1v1 | BLANK chính |
|---|---|---|---|
| T-C4-1 Liverpool #22 (chuỗi cận) | Back-pressure carrier | Thắng nhịp: thoát press, dispossession = 0 | Tên; outcome cuối; người nhận sau 2402.2 |
| T-C4-2 Presser City (chuỗi cận) | Back-pressure presser (T2) | Thua nhịp: chới với, tụt lại, dispossession gây ra = 0 | Số áo; tên; bước tiếp theo |
| T-C4-3 City đầu chuỗi cận | BLANK (chưa chứng minh là presser chính) | Không đánh giá (tính liên tục chưa chứng minh) | Số áo chắc; tên; role; liên tục với T-C4-2 |
| T-C4-4 City phía phải cuối pha | BLANK (nền cuối pha) | Không tham gia tranh bóng | Số áo; tên; ý nghĩa động tác tay |
| T-C4-5 Cutaway "KHUSANOV 45" | KHÔNG CÓ (loại ra) | Không đánh giá | Không dùng cho bất kỳ định danh live nào |
| T-C4-6 Nền góc rộng | BLANK | Không đánh giá | Toàn bộ số áo/tên/role |
