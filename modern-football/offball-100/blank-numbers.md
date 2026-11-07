# R-T2 — Rà soát số liệu §7 BLANK trong spec carrier (offball-100)

**Trạng thái: ☐ Not done, PROVISIONAL, chưa qua LAP-10X, chưa qua QC độc lập, chưa được ba duyệt.**

- Yêu cầu: R-T2 trong `cycles/cycle-carrier-100-2026-11-07/REQUESTS-TO-OTHER-CHATS.md` mục 1 (ba lệnh bổ sung 2026-11-07 12:02).
- Nguồn rà: `modern-football/off-ball-movement-around-carrier-spec.md` §7 (toàn bộ) + §3, §5, §6; `modern-football/86-pattern-index.md` (mục A–U); các dossier 73–120 trong `modern-football/`; `analysis/movement-mu-bou.md` (MU–Bournemouth); `cycles/cycle-city-liv-pass2-2026-11-03/tactics/tactics-pass2-P2-3.md` và `tactics-pass2-P2-4.md`; `modern-football/34-pressing-effectiveness.md`; `modern-football/61-pass-classes.md`; `modern-football/87-phase-state-law.md`.
- Quy tắc: KHÔNG bịa số dưới mọi hình thức. Chỉ đưa số khi nguồn thực sự nêu số đó. Số nào chỉ là mô tả / định nghĩa / một episode / thiếu mẫu số thì ghi rõ mức caveat, không nâng thành tham số chốt.
- **T-xx: toàn bộ file này ghi "chưa map T-xx".** Lý do: `CARRIER-100.md` (bản nháp bên engine) chưa giao — file REQUESTS ghi "bản nháp sắp xong; danh sách mục PROVISIONAL sẽ gửi tiếp sau khi nháp xong" — và thư mục `modern-football/offball-100/` còn trống tại thời điểm viết (2026-11-07). Không có danh sách T-xx để đối chiếu, nên không tự gán số T-xx. Mỗi mục ghi mã cơ chế trong spec (A2, C3, GP-1…) để R-T1 map sau.
- Ký hiệu kết quả lục tìm:
  - **CÓ BẰNG CHỨNG** — nguồn nêu số, dùng được (ghi rõ caveat nếu có).
  - **CÓ BẰNG CHỨNG MỘT PHẦN** — số có trong nguồn nhưng chỉ là mô tả / định nghĩa / một episode / thiếu mẫu số / chưa chốt; KHÔNG được dùng làm tham số chốt.
  - **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO** — không nguồn nào nêu số; ghi rõ cần đo từ trận/clip nào.

---

## 1. Cự ly (m)

### D-01 — Khoảng cách support gần tới carrier (m)
- (a) Cự ly support gần – carrier, đơn vị m.
- (b) Cơ chế: near support / tam giác chuyền (A4, file 76); mode SUPPORT (§5.2). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** Không dossier nào trong 73–120 nêu support gần đứng cách carrier bao nhiêu mét; file 76 chỉ nêu tam giác chuyền ở mức định tính. Cần đo: tracking thật có góc rộng (tactical cam), đo khoảng cách carrier–support gần nhất theo phase build-up/progression; hoặc clip liên tục City–Liverpool quanh các pha build-up giữa sân (f300–f310, f2395–f2397) nếu có nguồn đo mét.

### D-02 — Khoảng cách runner bắt đầu chạy chiều sâu (m)
- (a) Khoảng cách từ runner tới hàng thủ / tới bóng lúc bắt đầu chạy in behind, đơn vị m.
- (b) Cơ chế: runner in behind (C3, file 77); mode RUN_IN_BEHIND (§5.2). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** File 77 chỉ nêu "chạy chéo" và "tạo góc tăng tốc", không nêu cự ly bắt đầu chạy. Cần đo: clip theo dõi một runner liên tục (movement-mu-bou §"cần cửa sổ theo dõi một cầu thủ chạy không bóng liên tục"), hoặc tracking thật đo khoảng cách runner–hàng thủ tại thời điểm xuất phát chạy.

### D-03 — Khoảng cách width đứng cách biên (m)
- (a) Khoảng cách cầu thủ giữ biên tới đường biên dọc, đơn vị m.
- (b) Cơ chế: width / HOLD_WIDTH (B1, file 73 + file 75; LB-1, file 87). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** Không dossier nào nêu width đứng cách biên bao nhiêu mét. Cần đo: tracking thật, đo vị trí width theo phase (build-up 3-2-5, tấn công 2-2-6); dossier queue 111 sắp tới về switch-play / overload biên nếu có số đo thì bổ sung.

### D-04 — Khoảng cách cover đứng sau presser (m)
- (a) Khoảng cách cover tới presser đồng đội (phía sau, giữa presser và cầu môn mình), đơn vị m.
- (b) Cơ chế: cover / bọc lót (D1, file 81; P2-4 T2/T3). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** File 81 chỉ nêu "giữ shape nhờ vị trí hỗ trợ" ở mức định tính; P2-4 không đo mét (360p/1fps). Cần đo: tracking thật hoặc clip liên tục City–Liverpool quanh T2 (f2398–f2402) và T3 (f904–f905, f638, f4712) với nguồn đo mét.

### D-05 — Khoảng cách rest defence tới cầu môn mình (m)
- (a) Khoảng cách hàng rest defence tới cầu môn mình / tới bóng, đơn vị m.
- (b) Cơ chế: rest defence (D5, file 79; §4.4 RD-(a)/RD-(b)). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** File 79 nêu rest defence 3 CB nhưng ghi rõ "không có cự ly giữa rest defence và hàng tấn công, nên cự ly là BLANK" (file 79, mục rest defence). P2-3 chỉ đếm người (RD-(a)/RD-(b)), không đo mét. Cần đo: tactical cam / góc rộng ổn định ở thời điểm sút (P2-3 §6 kết luận: broadcast crop 5–15 s cuối mỗi pha làm rest defence ngoài frame — cần góc chiến thuật mới đo được).

### D-06 — Bán kính press (m)
- (a) Bán kính press: bao nhiêu mét thì tính là "trong bán kính press", đơn vị m.
- (b) Cơ chế: pressing / bán kính press (§7.1; V6). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** Chỉ biết tỉ lệ quãng đường trong bán kính press: thật 14,8%, engine 38% (spec §1.4) — tỉ lệ này không cho ra bán kính mét. Bằng chứng âm từ file 34: bán kính pressing **15–35 m** làm gần như episode nào cũng "phối hợp" nếu tính theo bán kính — đó là khoảng bị loại vì quá lỏng, KHÔNG phải ngưỡng chốt (file 34, mục định nghĩa coordinated). Cần đo: tracking thật, thử các bán kính và đối chiếu tỉ lệ 14,8% để khóa bán kính.

### D-07 — Cự ly các cạnh tam giác chuyền (m)
- (a) Cự ly mỗi cạnh tam giác chuyền quanh carrier, đơn vị m.
- (b) Cơ chế: tam giác chuyền chống pressing cao (A4, file 76); V3. T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** File 76 chỉ nêu tam giác chuyền ở mức định tính, không nêu mét. Cần đo: tracking thật các pha build-up chống pressing cao; hoặc clip City–Liverpool build-up giữa sân (f300–f310) nếu có nguồn đo mét.

### D-08 — Cự ly vị trí trong vòng cấm: điểm mù / cột xa / khu vực dự phòng (m)
- (a) Cự ly vị trí đứng trong box (điểm mù hậu vệ, cột xa, khu vực dự phòng), đơn vị m.
- (b) Cơ chế: C4 đứng điểm mù, ưu tiên cột xa (file 77); mode trong box §2.3. T-xx: chưa map T-xx.
- (c) **CÓ BẰNG CHỨNG MỘT PHẦN — số: khu vực 11 m.** File 77 nêu: tiền đạo "sẵn sàng tấn công khu vực **11 m** và khu vực ngay trước thủ môn" (file 77, dòng 23; lặp lại dòng 62: "dự phòng khu vực 11 m và trước thủ môn"). Caveat: 11 m là vị trí điểm phạt đền / khu vực dự phòng được nêu tên, KHÔNG phải cự ly đo vị trí đứng của cầu thủ trong box; cự ly điểm mù tới hậu vệ, khoảng thu hẹp dần khi khả năng tạt tăng — vẫn BLANK. Cần đo thêm: tracking thật trong box đo khoảng cách tiền đạo–hậu vệ kèm và tiền đạo–cột xa theo từng pha tạt.

### D-09 — Cự ly eye contact giữa người chuyền và runner (m)
- (a) Khoảng cách người chuyền – runner lúc giao tiếp bằng mắt, đơn vị m.
- (b) Cơ chế: chạy chiều sâu sau eye contact (C3, file 77). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** File 77 chỉ nêu "tín hiệu giao tiếp bằng mắt", không nêu bao xa. Cần đo: clip cận cảnh liên tục ghi được cả người chuyền và runner trong cùng frame (City–Liverpool không có: P2-4 Q1 đề xuất mở clip liên tục quanh f1500–f1502 và f2398 để tìm tín hiệu khởi phát — eye contact là một ứng viên tín hiệu cần kiểm chứng ở đó).

### D-10 — Khoảng cách presser giữ khi containment / tiếp cận (m)
- (a) Khoảng cách presser – người nhận lúc containment và lúc tiếp cận, đơn vị m.
- (b) Cơ chế: containment / tiếp cận trực diện + giảm tốc (OP-1, movement-mu-bou); JOCKEY / CONTAIN (§5.2). T-xx: chưa map T-xx.
- (c) **CÓ BẰNG CHỨNG MỘT PHẦN — số: tiếp cận từ khoảng 3 m, giữ khoảng cách ~1 m.** movement-mu-bou OP-1 (Maguire, MU–Bournemouth phút 12:30): presser tiếp cận "từ khoảng **3 m**, thân vuông góc với người nhận" và "giữ khoảng cách **~1 m**", giảm tốc + hạ trọng tâm, không xoạc trong cửa sổ (dòng 161–166). Caveat: chỉ 1 episode cận cảnh, số đo ước lượng bằng mắt (~), không phải tracking mét; chưa đủ làm tham số chốt cho mọi pha containment. Cần đo thêm: nhiều episode containment giữa sân (movement-mu-bou ghi mẫu giữa sân còn YẾU, L2-8) và clip City–Liverpool T3.

### D-11 — Ngưỡng 5 m cho coordinated press (m)
- (a) Ngưỡng khoảng cách coordinated press: presser khác trong bao nhiêu mét quanh người giữ bóng, đơn vị m.
- (b) Cơ chế: coordinated press / clamp T5 (file 34; P2-4). T-xx: chưa map T-xx.
- (c) **CÓ BẰNG CHỨNG MỘT PHẦN — số: 5 m (định nghĩa, chưa phải số đo trận).** File 34: "Phối hợp (coordinated): lúc episode bắt đầu, có ít nhất 1 presser khác trong **5 m** quanh người giữ bóng. Đơn độc (solo): không có ai khác trong 5 m. Ngưỡng 5 m là cố tình chặt" (file 34, mục định nghĩa). Caveat: 5 m là ngưỡng định nghĩa do tác giả file 34 đặt, không phải số đo từ trận thật; P2-4 ghi rõ ở 360p/1fps không đo được mét nên giữ T5 ở mức định tính "2 người cùng kẹp" cho tới khi có nguồn đo mét (P2-4, bảng T5); câu hỏi giữ hay đổi ngưỡng là §8 Q3, chờ ba quyết. Cần đo: tracking thật đo khoảng cách presser thứ hai tới carrier tại thời điểm episode bắt đầu, kiểm chứng 5 m.

### D-12 — Khoảng cách giữ shape khi không bóng: ngoài 25 m (m)
- (a) Khoảng cách đội hình (spread) khi không bóng, đơn vị m.
- (b) Cơ chế: giữ shape / containment (§4.3, §4.5; V12). T-xx: chưa map T-xx.
- (c) **CÓ BẰNG CHỨNG MỘT PHẦN — số: ngoài 25 m (mô tả, chưa phải ngưỡng chốt).** Spec §1.4: "Thật giữ shape ngoài **25 m** (khoảng cách đội hình giữ ngoài 25 m) — con số này là mô tả từ đo tracking, chưa phải ngưỡng chốt cho engine" (lặp lại §4.5 và V12). Caveat: nguồn dataset tracking không nêu tên trong spec; chưa có phân phối theo phase. Cần đo thêm: tracking thật tách theo phase (build-up / progression / final-third / defence) để khóa ngưỡng theo phase.

### D-13 — Cự ly counter-pressing GP-1 (m)
- (a) Cự ly các presser trong gegenpressing (khoảng cách tới bóng / tới nhau), đơn vị m.
- (b) Cơ chế: gegenpressing GP-1 (file 89). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** File 89 cho trigger + số người (6 người) nhưng "THIẾU cự ly, và thiếu cửa sổ thời gian đo được" (file 89, dòng 42); file 86 lỗ hổng 2 vẫn mở. Cần đo: tracking trận Newcastle 24/25 (nguồn video file 89) đo cự ly 6 presser tới bóng lúc trigger; hoặc trận khác có gegenpressing đo được.

### D-14 — Cự ly CA-1 phản công từ khối chặt chẽ (m)
- (a) Cự ly đội hình / khoảng cách chạy phản công trong CA-1, đơn vị m.
- (b) Cơ chế: CA-1 (file 116). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** File 116 viết từ mô tả + chương video (transcript KHÔNG đọc được — trình duyệt kẹt ở bảng transcript, file 116 dòng 9); "mọi mục phụ thuộc transcript đều ghi BLANK — cần đọc lại transcript để bổ sung". Cần đo: đọc lại transcript video David Webb (TheCoachesVoice) khi trình duyệt mở được bảng transcript; đo từ các ví dụ trong video (Georgia thắng Portugal 2-0, Euro 2024).

### D-15 — Cự ly LB-3 phá lane sớm (m)
- (a) Cự ly chuyền tịnh tiến vào số 10/số 9 giữa hai tuyến; khoảng cách xoay vị trí lấp lane, đơn vị m.
- (b) Cơ chế: LB-3 (file 97). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** File 97: "Chưa áp được vì còn BLANK: shape số theo phase; role cụ thể theo phase; trigger/số người/cự ly pressing; shape rest defence" (file 97, dòng 81). Cần đo: video Pháp phá low block (file 97) — cần tên đối thủ/kết quả trận cụ thể + tracking đo cự ly chuyền vào số 10/số 9; dossier queue 111 sắp tới về phá low block nếu có số đo thì bổ sung.

### D-16 — Cự ly LB-5: tạt từ đâu / xoay vị trí bao xa (m)
- (a) Vị trí tạt (cách biên ngang / cách cầu môn bao xa) và cự ly xoay vị trí, đơn vị m.
- (b) Cơ chế: LB-5 (file 120). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** File 120: LB-5 "cần transcript xác minh chi tiết (pha xoay nào, tạt từ đâu, hiệu quả ra sao)" (file 86 mục T); transcript KHÔNG đọc được (file 120, dòng 9). Cần đo: đọc lại transcript video Man City–Sunderland (A9_sportss, file 120) khi trình duyệt mở được bảng transcript; đo vị trí tạt của Gvardiol/Cherki/Enzo Fernández.

### D-17 — Cự ly LB-4 tấn công biên lặp lại (m)
- (a) Mọi cự ly di chuyển / chuyền / vị trí trong LB-4, đơn vị m.
- (b) Cơ chế: LB-4 (file 119). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** File 119: LB-4 "CHƯA có cơ chế cụ thể (di chuyển/chuyền/vị trí/thứ tự đều BLANK)" (spec §3); transcript KHÔNG đọc được (file 119, dòng 10). Cần đo: đọc lại transcript video Arteta (atomicanalyst, file 119) khi trình duyệt mở được bảng transcript; nếu transcript không có số đo thì cần tracking trận Arsenal phá low block.

---

## 2. Tốc độ (m/s)

### S-01 — Tốc độ chạy chiều sâu của runner (m/s)
- (a) Tốc độ chạy in behind, đơn vị m/s.
- (b) Cơ chế: runner in behind (C3, file 77); RUN_IN_BEHIND. T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** Spec §2.2 ghi rõ "tốc độ chạy chiều sâu (BLANK)". Ghi chú để khỏi nhầm: movement-mu-bou dòng 465 nêu "hiệu chuẩn tốc độ **9–10 m/s** của engine" — đó là nhu cầu hiệu chuẩn cho clip sprint chuyên biệt, KHÔNG phải tốc độ chạy chiều sâu đo được từ trận MU–Bournemouth, nên KHÔNG tính là bằng chứng cho mục này. Cần đo: tracking thật đo tốc độ runner trong pha chạy chiều sâu (tốc độ đỉnh + tốc độ trung bình); hoặc clip sprint cận cảnh theo dõi liên tục một runner.

### S-02 — Tốc độ jockey của hậu vệ (m/s)
- (a) Tốc độ lùi theo carrier khi jockey; vận tốc đóng (closing speed), đơn vị m/s.
- (b) Cơ chế: jockey (§4.1, §4.5; V5). T-xx: chưa map T-xx.
- (c) **CÓ BẰNG CHỨNG MỘT PHẦN — số: vận tốc đóng trung bình 0,16 m/s; 41% episode jockey.** Spec §1.4/§4.1: "Thật hay jockey: **41%** episode hậu vệ lùi theo carrier (**vận tốc đóng trung bình 0,16 m/s**)" — số đo tracking thật do ba / chat Hệ thống cung cấp. Caveat: 0,16 m/s là vận tốc ĐÓNG (tốc độ thu hẹp khoảng cách), không phải tốc độ di chuyển của bản thân hậu vệ khi jockey; tốc độ lùi theo của hậu vệ vẫn BLANK; dataset tracking không nêu tên trong spec. Cần đo thêm: tracking thật tách tốc độ hậu vệ và vận tốc đóng theo từng episode 1v1.

### S-03 — Tốc độ tracking back sau mất bóng (m/s)
- (a) Tốc độ chạy về giữ shape sau mất bóng, đơn vị m/s.
- (b) Cơ chế: tracking back (movement-mu-bou L2-5); TRACK_BACK (§5.2). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** Movement-mu-bou L2-5 chỉ mô tả định tính: "chạy chậm về giữ shape", "tốc độ vừa, mắt nhìn bóng — khác pressing (tốc độ cao) và khác chạy chỗ tấn công"; file movement dòng 24 ghi rõ "tốc độ chỉ là cảm nhận (đi bộ/chạy chậm/…), không có góc đo chính xác". Cần đo: tracking trận MU–Bournemouth phút ~64:38 (L2-5) hoặc tracking thật các pha mất bóng, đo tốc độ chạy về theo từng cầu thủ.

### S-04 — Tốc độ recycle khi đợt tấn công bế tắc (m/s)
- (a) Tốc độ di chuyển recycle (lùi/dạt ra nhận bóng), đơn vị m/s.
- (b) Cơ chế: recycle (RECYCLE §5.2; vòng 06 W7 — ứng viên, chờ ba quyết). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** Không dossier nào đo tốc độ recycle; bản thân mode RECYCLE còn là ứng viên chờ ba quyết (spec §5.2). Cần đo: sau khi ba chốt mode RECYCLE, đo tracking các pha bóng về giữa sân (City–Liverpool f5100–f5110 là cửa sổ ứng viên recycle, P2-4 — nhưng bóng không phân giải chắc ở đó, cần clip liên tục).

### S-05 — Tốc độ giảm tốc của presser khi áp sát (deceleration, m/s)
- (a) Mức giảm tốc presser khi tới gần carrier, đơn vị m/s (hoặc m/s² nếu đo gia tốc).
- (b) Cơ chế: deceleration khi áp sát (OP-1 Maguire, OP-3 kẹp biên, movement-mu-bou); JOCKEY / BACK_PRESSURE. T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** Movement-mu-bou chỉ ghi định tính "presser giảm tốc + hạ trọng tâm khi tới gần carrier, không giữ nguyên tốc độ" (OP-1, OP-3); spec §4.1 ghi "engine hiện tại chưa có deceleration này". Cần đo: tracking tốc độ cao / clip cận cảnh OP-1 (MU–Bournemouth 12:30) và OP-3 (phút ~78:31) đo tốc độ presser theo từng khoảnh khắc tiếp cận.

### S-06 — Tốc độ third man vượt tuyến (m/s)
- (a) Tốc độ chạy vượt tuyến của third man sau khi bóng qua trung gian, đơn vị m/s.
- (b) Cơ chế: third man (A5, file 85); THIRD_MAN. T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** File 85 không nêu tốc độ; spec §3 bảng A5 không có trong danh mục cơ chế có tốc độ. Cần đo: tracking các pha third-man vượt tuyến (video file 85) hoặc clip City–Liverpool có third-man chạy sau tuyến pressing.

### S-07 — Tốc độ late run vượt lên từ tuyến dưới (m/s)
- (a) Tốc độ băng lên của tiền vệ sau khi tiền đạo lùi giữ bóng, đơn vị m/s.
- (b) Cơ chế: late runner (B5, file 84); LATE_RUN. T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** Spec §3: B5 "không có cự ly / tốc độ vượt lên". Cần đo: tracking trận trong video file 84 (Rose FM26 blueprint) hoặc trận thật có tiền đạo lùi + tiền vệ vượt lên; đo tốc độ băng lên từ lúc tiền đạo chạm bóng.

---

## 3. Ngưỡng trigger

### T-01 — Ngưỡng trigger cho mọi loại pressing T1–T6
- (a) Ngưỡng trigger (điều kiện đo được để press bắt đầu), đơn vị: điều kiện + ngưỡng số nếu có.
- (b) Cơ chế: T1–T6 (P2-4). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** Spec §7.2: "Ngưỡng trigger cho mọi loại pressing (T1–T6) — BLANK toàn bộ (P2-4 §9.1: không cửa sổ nào cho thấy một pha press BẮT ĐẦU)". Số đếm âm tính đã có (ghi ở K-11): T4 đủ chuẩn = 0 ca, T5 = 0 ca, T6 = 0 ca trong toàn bộ pass 1 + P2-4; T1 = 1 episode, T2 = 1 episode, T3 = 3 episode nhưng trigger đều BLANK. Cần đo: mở clip liên tục theo P2-4 Q1 (quanh f1500–f1502 T1 bắt đầu từ đâu, quanh f2398 T2 bắt đầu bám từ khi nào, cửa sổ âm tính dài f300–f310) — câu hỏi này là §8 Q1, chờ ba quyết có mở clip liên tục không.

### T-02 — Trigger "lộ bóng" để presser chuyển từ jockey sang tắc bóng
- (a) Ngưỡng "carrier lộ bóng" (chạm dài / quay lưng / hết đường), đơn vị: điều kiện đo được.
- (b) Cơ chế: jockey → tackle (§4.5; pass3-C4 carrier #22). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** Spec §4.5: "trigger 'lộ bóng' vẫn BLANK ở mức đo (C4 cắt cảnh trước khi khoảnh khắc này xảy ra)". Carrier #22 chuỗi cận f2398–f2402: presser bám sau lưng, dispossession = 0, chuỗi kết thúc do cắt cảnh (f2403–f2405 cutaway) nên khoảnh khắc lộ bóng không quan sát được. Cần đo: clip liên tục quanh f2398–f2405 (P2-4 Q1) hoặc clip cận cảnh 1v1 khác ghi được khoảnh khắc carrier lộ bóng + presser tắc ngay sau đó.

### T-03 — Trigger switch sau restart (ném biên / phát bóng lên)
- (a) Ngưỡng switch BUILD-UP sau restart theo loại restart (ném biên nhanh/dài, phát bóng ngắn/dài).
- (b) Cơ chế: switch sau restart (file 87 §3, Luật 2). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** Spec §7.2: "Trigger switch sau restart — BLANK (file 87 §3)". Ghi chú để khỏi nhầm: file 112 có số ném biên dài — bóng rơi **9–10 m** trước khung thành, điểm ném cách đường biên ngang **14–16 m** (file 112, dòng 17/53) — đó là mô tả vùng bóng rơi / vùng ném, dossier tự ghi "không được nêu thành ngưỡng hành động" (dòng 61), nên KHÔNG tính là trigger switch. Cần đo: tracking + event log các pha restart (ném biên, phát bóng lên) ghi loại restart → switch nào theo sau; dossier queue 111 về ném biên / restart nếu có số đo thì bổ sung.

### T-04 — Trigger eye contact cho C3 (bao xa, bao lâu)
- (a) Ngưỡng eye contact: khoảng cách + thời gian nhìn nhau thì tính là đã giao tiếp, đơn vị m + giây.
- (b) Cơ chế: C3 (file 77). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** Xem D-09: file 77 chỉ nêu tín hiệu bằng mắt, không nêu bao xa/bao lâu. Cần đo: như D-09 — clip cận cảnh liên tục ghi được cả người chuyền và runner; City–Liverpool P2-4 Q1 (clip liên tục quanh f1500–f1502, f2398) là pool ứng viên nếu ba duyệt mở clip liên tục (§8 Q1).

### T-05 — Trigger cho LB-4
- (a) Trigger cơ chế LB-4 ngoài claim "đối thủ tổ chức low block".
- (b) Cơ chế: LB-4 (file 119). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** Spec §7.2: "Trigger cho LB-4 (chỉ có claim 'đối thủ tổ chức low block', không có cơ chế) — BLANK". Cần đo: đọc lại transcript file 119 (xem D-17); nếu transcript không có cơ chế thì cần tracking trận Arsenal phá low block.

### T-06 — Ngưỡng tỉ số + thời gian cho nhóm 5 file 87 §7 ("đủ số bàn" + còn bao nhiêu phút)
- (a) Ngưỡng: dẫn bao nhiêu bàn + còn bao nhiêu phút thì chuyển sang control / thủ nhẹ, đơn vị bàn + phút.
- (b) Cơ chế: lý do chuyển phase nhóm 5 (file 87 §7; spec §1.3 điểm 6). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** File 87-phase-state-law.md dòng 42–44: ví dụ ba cho "**4-0 ở hiệp hai** là ok, hoặc **3-0 ở phút 80**" — và ghi rõ "Đây là VÍ DỤ, không phải ngưỡng cứng… ngưỡng chính xác (bao nhiêu bàn + còn bao nhiêu phút thì bắt đầu chuyển) vẫn BLANK, cần đo từ trận thật, không suy từ hai ví dụ". Cảnh báo: KHÔNG gán hai ví dụ này vào trận City–Liverpool (tỉ số và phút trận UNKNOWN trong video đó). Cần đo: các trận có đủ scorebug + đồng hồ trận, ghi tỉ số + thời gian tại mỗi switch sang control/thủ nhẹ; đối chiếu nhiều trận để tìm ngưỡng.

### T-07 — Trigger counter-pressing GP-1 (định tính đã có, ngưỡng số chưa có)
- (a) Ngưỡng trigger gegenpressing (điều kiện đo được), đơn vị: điều kiện + ngưỡng số nếu có.
- (b) Cơ chế: GP-1 (file 89). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG SỐ — CẦN ĐO (trigger định tính đã có).** Trigger định tính đã có bằng chứng: "đối thủ chuyền ngược về sau, hoặc tiền đạo gây sức ép buộc trung vệ chuyền ngang" thì "tiền vệ trung tâm bị kích hoạt và đội ập vào với pressing sáu người" (file 89, dòng 83/94). Nhưng ngưỡng số (chuyền ngược bao xa / bao lâu sau chuyền ngược thì ập vào / bao nhiêu người trong bao nhiêu mét) vẫn BLANK; file 89 dòng 42 ghi thiếu cự ly + thiếu cửa sổ thời gian. Cần đo: tracking Newcastle 24/25 đo thời gian từ trigger tới khi 6 presser vào vị trí + cự ly (xem D-13).

### T-08 — Trigger pressing kèm người ở pha phát bóng lên PR-2 / D4 (định tính đã có, ngưỡng số chưa có)
- (a) Ngưỡng trigger pressing cao kèm người từ phát bóng lên.
- (b) Cơ chế: PR-2 (file 88), D4 (file 79). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG SỐ — CẦN ĐO (trigger định tính + scheme số người đã có).** Trigger định tính: "đối thủ phát bóng lên / triển khai từ sân nhà" (file 88, dòng 14). Scheme số người đã có — xem N-08. Ngưỡng số (phát bóng lên ở vị trí nào / thủ môn giữ bóng bao lâu thì pressing bật) vẫn BLANK; và pressing này chỉ cho pha phát bóng lên, "không phải pressing tầm cao liên tục" (file 86 lỗ hổng 6). Cần đo: tracking các pha phát bóng lên đo thời gian + vị trí kích hoạt pressing kèm người.

### T-09 — Trigger phá low block LB-1 / LB-2 / LB-3 / LB-5 (định tính đã có, ngưỡng số chưa có)
- (a) Ngưỡng trigger phá low block (khi nào đổi sang từng cơ chế).
- (b) Cơ chế: LB-1, LB-2 (file 87), LB-3 (file 97), LB-5 (file 120). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG SỐ — CẦN ĐO (trigger định tính đã có).** Trigger định tính đã có: LB-1 "đối phương xếp khối thấp, làm hẹp trung lộ"; LB-2 "hậu vệ biên đối phương bị kéo ra bởi chồng biên"; LB-3 "đối phương xếp low block zonal"; LB-5 "đối thủ chặn trung lộ bằng khối chặt chẽ (4-4-2)". Ngưỡng số (khối thấp là bao nhiêu người trong bao nhiêu mét / hẹp trung lộ đo thế nào / bị kéo ra bao xa) vẫn BLANK ở cả 4 cơ chế; LB-1 chỉ từ một trận gặp đối thủ video tự mô tả là "không khó" (file 87); LB-3 thiếu shape số/đối thủ/kết quả; LB-5 chưa có transcript. Cần đo: tracking các trận phá low block (MU–Sabah 4-0 file 87; Pháp file 97; Man City–Sunderland file 120) đo mật độ khối thấp + khoảng cách kéo giãn.

### T-10 — Cơ chế phá low block trong file 117 ("Finding The Breakthrough" / "Nagelsmann's Tactical Fix")
- (a) Mọi trigger / số người / cự ly trong hai chương này của file 117.
- (b) Cơ chế: chưa đặt mã (file 117). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** Spec §7.4: "File 117: hai chương 'Finding The Breakthrough' và 'Nagelsmann's Tactical Fix' có thể chứa cơ chế phá low block, nhưng nội dung chi tiết BLANK vì chưa đọc transcript — không ghi thành pattern, không đưa vào spec". File 117: transcript KHÔNG đọc được (trình duyệt kẹt ở bảng transcript, file 117 dòng 9). Cần đo: đọc lại transcript video Nagelsmann vs Paraguay (FootballMeta, file 117) khi trình duyệt mở được bảng transcript; nếu có cơ chế thì lập mục số riêng cho nó.

---

## 4. Số người tối thiểu

### N-01 — Số người tối thiểu rest defence ở shape 3-2-5
- (a) Số người tối thiểu phía sau bóng khi tấn công ở shape 3-2-5, đơn vị người.
- (b) Cơ chế: rest defence 3-2-5 (§2.1; file 86 lỗ hổng 1). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** File 86 lỗ hổng 1 vẫn mở sau ngày 07/11: "Vẫn thiếu sơ đồ rest defence tường minh có số người/cự ly cho 3-2-5, 2-2-6, 4-4-2" (file 86 mục U.1). File 87 chỉ suy ra được cấu trúc hai tiền vệ thấp + hậu vệ phải thấp/bó trong, không phải sơ đồ rest defence tường minh. Cần đo: tactical cam các trận tấn công ở shape 3-2-5, đếm người phía sau bóng theo từng pha (RD-(a)/RD-(b) như P2-3).

### N-02 — Số người tối thiểu rest defence ở shape 2-2-6
- (a) Số người tối thiểu phía sau bóng khi tấn công ở shape 2-2-6, đơn vị người.
- (b) Cơ chế: rest defence 2-2-6 (§2.3; file 86 lỗ hổng 1). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** Như N-01: lỗ hổng 1 vẫn mở; chỉ D5 có số người cụ thể (cho 3 CB, xem N-04). Cần đo: tactical cam các pha tấn công vòng cấm ở shape 2-2-6 (hàng 6 phân rã 2-2-2 / 3-3 / 4-2 / 2-4 theo file 55), đếm người phía sau bóng theo từng class hàng 6.

### N-03 — Số người tối thiểu rest defence ở shape 4-4-2
- (a) Số người tối thiểu phía sau bóng khi tấn công ở shape 4-4-2, đơn vị người.
- (b) Cơ chế: rest defence 4-4-2 (§2.6; file 86 lỗ hổng 1). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** Như N-01: lỗ hổng 1 vẫn mở; file 113 nói về hàng thủ 4 người nhưng "KHÔNG bàn rest defence, nên không lấp lỗ hổng 1" (file 86 mục R). Cần đo: tactical cam các trận đội tấn công từ shape 4-4-2, đếm người phía sau bóng; dossier queue 111 sắp tới về rest defence nếu có thì bổ sung.

### N-04 — Rest defence 3 CB (D5) — ĐÃ CHỐT, NGOÀI PHẠM VI RÀ CỦA R-T2
- (a) Số người rest defence khi tấn công vòng cấm: **3 CB (2 giữ vị trí + 1 tổ chức / bọc lót)**, đơn vị người.
- (b) Cơ chế: D5 (file 79). T-xx: chưa map T-xx.
- (c) **ĐÃ CHỐT — không đếm vào tổng rà.** Nguồn: file 79 dòng 17 ("khi tấn công vào vòng cấm, Marco và Victor giữ vị trí phòng ngự lùi, Carlo tổ chức và bọc lót. Tức rest defence của video này là 3 trung vệ ở lại (2 giữ vị trí + 1 tổ chức/bọc lót)"), dòng 54 ("rest defence 3 người khi tấn công vòng cấm"), dòng 68 (giả thuyết test: đo xGA phản công khi rest defence là 3 so với 2). Caveat ghi rõ: đây là số đếm từ kế hoạch trước trận (prematch team talk), chưa phải số đo trong trận — file 79 dòng 54: "Đây là số đếm từ kế hoạch, không phải số đo trận đấu". Mục này chỉ liệt kê để khỏi mất dấu, không tính vào tổng số mục đã rà / đã tìm được bằng chứng.

### N-05 — Số người tối thiểu cho tam giác hỗ trợ V3
- (a) Số người tối thiểu tạo tam giác hỗ trợ quanh carrier, đơn vị người.
- (b) Cơ chế: tam giác chuyền (A4, file 76); V3 (§6). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** Spec §7.3: "Số người tối thiểu cho tam giác hỗ trợ (V3) — BLANK (chỉ biết 'tam giác' là 3 người theo tên gọi, không có số đo)". V3 định nghĩa tam giác là "1 support gần + 1 option xa + 1 third man" (spec §6) — đó là định nghĩa cấu trúc, không phải số đo từ trận. Cần đo: tracking build-up/progression, đếm số đồng đội trong tam giác hỗ trợ mỗi tick carrier có bóng, tách theo phase, rồi mới chốt tỉ lệ ngưỡng (V3 ghi "tỉ lệ cụ thể BLANK — cần đo từ trận thật trước khi chốt ngưỡng").

### N-06 — Số người counter-pressing GP-1
- (a) Số người tham gia gegenpressing, đơn vị người.
- (b) Cơ chế: GP-1 (file 89). T-xx: chưa map T-xx.
- (c) **CÓ BẰNG CHỨNG MỘT PHẦN — số: 6 người (thường xuyên); ví dụ 5 người.** File 89 dòng 35: "thường tạo thành pressing **sáu người**; ví dụ trước Crystal Palace có **năm người** dâng cao"; dòng 94 (pattern GP-1): "pressing sáu người định hướng theo khoảng trống (tiền đạo theo tiền vệ phòng ngự đối phương, cánh theo hậu vệ biên, tiền vệ dâng cao, tiền vệ trung tâm bị kích hoạt ập vào)". Caveat: PROVISIONAL, single-source; cự ly + cửa sổ thời gian vẫn thiếu (xem D-13, T-07); số 6 là số thường xuyên, không phải số tối thiểu chốt. Cần đo thêm: tracking đo số người thực tế theo từng lần trigger (6 có phải số tối thiểu hay chỉ là mode) + nguồn độc lập thứ hai.

### N-07 — Số người tối thiểu cho pressing cao liên tục cả trận
- (a) Số người pressing cao duy trì cả trận, đơn vị người.
- (b) Cơ chế: pressing cao liên tục (file 86 lỗ hổng 6). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** Spec §7.3: "Số người tối thiểu cho pressing cao liên tục cả trận — BLANK (file 86 lỗ hổng 6; chỉ có D4 / PR-2 ở pha phát bóng lên)". File 88 ghi rõ đa số đội chuyển sang kèm khu vực 4-4-2 khi đối thủ triển khai thành công; "rất ít đội kèm người toàn sân" (Atalanta là ví dụ hiếm, không có số đo). Cần đo: tracking cả trận của đội pressing cao (ứng viên: Newcastle 24/25 file 89; Atalanta dưới Gasperini file 88) đếm số người pressing theo từng pha + theo thời gian trận.

### N-08 — Số người pressing kèm người ở pha phát bóng lên PR-2 (scheme)
- (a) Số người kèm từng vị trí đối phương ở pha phát bóng lên, đơn vị người.
- (b) Cơ chế: PR-2 (file 88). T-xx: chưa map T-xx.
- (c) **CÓ BẰNG CHỨNG MỘT PHẦN — số: scheme kèm 1–1 toàn đội ở pha phát bóng lên.** File 88 dòng 14: sơ đồ ví dụ 4-2-3-1 gặp 4-2-3-1 — "tiền đạo và tiền vệ tấn công kèm **hai trung vệ**, hai cầu thủ chạy cánh kèm **hai hậu vệ biên**, hai tiền vệ trụ kèm nhau ở giữa", "gần như luôn là một **trung vệ dâng lên** phá vỡ hàng phòng ngự để kèm tiền vệ tấn công đối phương" (dòng 14, 24–28). Caveat: đây là scheme kèm người mô tả trong video, không phải số người tối thiểu đo được; chỉ áp cho pha phát bóng lên, không phải pressing liên tục (xem N-07). Cần đo: tracking các pha phát bóng lên đếm số presser thực tế + tỉ lệ kèm thành công.

### N-09 — Số người vào box cho B1
- (a) Số người vào vòng cấm khi tạt/căng ngang, đơn vị người.
- (b) Cơ chế: B1 chiếm vòng cấm cột gần / trả ngược / cột xa (file 73 + file 75). T-xx: chưa map T-xx.
- (c) **CÓ BẰNG CHỨNG MỘT PHẦN — số: 4–5 người.** File 75 dòng 63: "Luật chiếm vòng cấm: khi tạt, cần **4–5 người** vào vòng cấm ở các vị trí khác nhau, không chỉ 1–2 người". Nguồn thứ hai cùng số: file 86 mục B (B1: "4–5 người vào vòng cấm", nguồn file 73 + file 75). Caveat: khoảng 4–5, không có số chốt cho từng tình huống (spec §2.3); "không chỉ 1–2 người" là cận dưới định tính. Cần đo: tracking các pha tạt đo số người trong box + vị trí (cột gần / trả ngược / cột xa) theo từng pha, tách theo loại tạt.

### N-10 — Số người còn lại trước hàng thủ ở cấu trúc cảnh báo W-1
- (a) Số tiền vệ phòng ngự còn lại trước hàng thủ khi cấu trúc mỏng, đơn vị người.
- (b) Cơ chế: W-1 cảnh báo (file 89) — KHÔNG phải mẫu để làm theo. T-xx: chưa map T-xx.
- (c) **CÓ BẰNG CHỨNG MỘT PHẦN — số: chỉ còn 1 tiền vệ phòng ngự (trường hợp thất bại).** File 89 dòng 97: "chỉ còn **một tiền vệ phòng ngự** trước hàng thủ, khoảng trống ở rìa vòng cấm cho pha trả ngược"; dòng 20: "khu vực trước hàng thủ chỉ còn tiền vệ phòng ngự… tiền vệ phòng ngự bị kéo về phía bóng sẽ để lại khoảng trống ở rìa vòng cấm". Caveat: đây là số người trong trường hợp THẤT BẠI (8 bàn thua từ trả ngược trong 47 bàn thua), không phải số người tối thiểu đúng; số tối thiểu để tránh W-1 vẫn BLANK. Cần đo: tracking các pha trả ngược đo số người trước hàng thủ lúc thủng lưới vs lúc không thủng lưới để tìm ngưỡng.

### N-11 — Số người low block LD-1: hàng thủ + nhân đôi/nhân ba half-space
- (a) Số người hàng thủ low block; số người nhân đôi/nhân ba ở half-space, đơn vị người.
- (b) Cơ chế: LD-1 (file 111) — phía PHÒNG NGỰ low block, không phải phía phá. T-xx: chưa map T-xx.
- (c) **CÓ BẰNG CHỨNG MỘT PHẦN — số: hàng thủ 4 hoặc 5 người + 1 tiền đạo cắm; nhân đôi, thậm chí nhân ba ở half-space.** File 111 dòng 14: "chỉ có hai lựa chọn đội hình theo video — hàng thủ **bốn người hoặc** hàng thủ **năm người**, giữ chặt chẽ giữa các tuyến, chỉ giữ **một tiền đạo cắm** phía trên"; "bất kỳ cầu thủ nào ở khu vực [half-space] cũng lập tức bị **nhân đôi, thậm chí nhân ba** quân số" (dòng 14, 29, 45–46). Caveat: PROVISIONAL, single-source độc lập (file 117 chỉ là cùng kênh FootballMeta lặp lại luận điểm, không tính là nguồn độc lập thứ hai — file 86 mục T); số người chính thức và cự ly bằng mét vẫn thiếu theo file 86 ("vẫn thiếu số người chính thức và cự ly bằng mét", spec §2.6). Cần đo: tracking các trận World Cup 2026 trong file 111 (Anh–Ghana, Bỉ–Iran, Uzbekistan–Bồ Đào Nha, Tây Ban Nha–Ả Rập Xê Út) đếm số người thực tế ở half-space theo từng pha.

### N-12 — Số người quá tải biên (file 93, bài tập)
- (a) Số người tạo quá tải ở biên, đơn vị người.
- (b) Cơ chế: quá tải biên 3 người (file 93, Brentford B). T-xx: chưa map T-xx.
- (c) **CÓ BẰNG CHỨNG MỘT PHẦN — số: 3 người (bài tập, không phải trận đấu).** File 93 dòng 30/90: "trong mẫu quá tải biên, hậu vệ biên cùng **số 10 và tiền vệ trung tâm** tạo ưu thế quân số ở biên" — giả thuyết 3: "ưu thế **3 người** ở biên gồm hậu vệ biên, số 10 và tiền vệ trung tâm". Caveat: bài tập với đối phương là hình nộm/đối tác tập, không có kết quả trận đấu (file 86 mục J); không tính là đã lấp lỗ hổng. Cần đo: tracking trận thật có quá tải biên, đếm số người + hiệu quả (số lần đưa bóng vào vòng cấm thành công trên tổng số lần thử — cách kiểm chứng file 93 dòng 90 đề xuất).

### N-13 — Số người CA-1 phản công từ khối chặt chẽ
- (a) Số người tham gia phản công trong CA-1, đơn vị người.
- (b) Cơ chế: CA-1 (file 116). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** Spec §7.4: "CA-1 (file 116): số người, cự ly, trigger chính xác — BLANK (chưa đọc transcript; chỉ có mô tả + chương video)". Số mô tả đã có (không tính là số người phản công): nền **3-5-2**, chuyển sang **4-3-3** tùy đối thủ (file 86 mục T); ví dụ Georgia thắng Portugal 2-0 (Euro 2024). Cần đo: đọc lại transcript file 116 (xem D-14) rồi đếm số người phản công theo từng pha trong video.

### N-14 — Số người / shape số LB-3 theo phase
- (a) Shape số theo phase của LB-3 (số người từng tuyến khi phá lane), đơn vị người.
- (b) Cơ chế: LB-3 (file 97). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** File 97 dòng 81: "shape số theo phase" còn BLANK; file 86 mục L: "Thiếu shape số theo phase và tên đối thủ/kết quả trận cụ thể". Cần đo: như D-15 — video Pháp phá low block, cần tên đối thủ/kết quả trận + tracking đếm shape số theo phase.

### N-15 — Số người LB-5 (xoay vị trí + tấn công biên)
- (a) Số người tham gia xoay vị trí / tấn công biên trong LB-5, đơn vị người.
- (b) Cơ chế: LB-5 (file 120). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** File 120: LB-5 "chưa có chi tiết lặp lại được và chưa có bằng chứng hiệu quả (không tỉ số, không thông số)" (file 120 dòng 88). Số mô tả đã có (không tính là số người LB-5): build-up **3-1** làm nền; khối đối thủ **4-4-2** chặt chẽ (file 86 mục T). Cần đo: đọc lại transcript file 120 (xem D-16) rồi đếm số người xoay vị trí theo từng pha.

### N-16 — Số người chạy qua cùng khoảng trống ở đá phạt E1
- (a) Số người chạy qua cùng một khoảng trống ở đá phạt, đơn vị người.
- (b) Cơ chế: E1 (file 82). T-xx: chưa map T-xx.
- (c) **CÓ BẰNG CHỨNG MỘT PHẦN — số: 2 người.** File 82 / file 86 mục E: "Đá phạt: **hai cầu thủ** chạy qua cùng một khoảng trống để một người thoát kèm" (E1). Caveat: PROVISIONAL, single-source (nguồn phân tích duy nhất là Kapoor — file 110 chỉ là cùng người nhắc lại, không tính là nguồn độc lập thứ hai, file 86 mục P); shape phạt góc/phạt trực tiếp sút/ném biên tấn công chi tiết vẫn BLANK theo §7.5 (file 86 lỗ hổng 4). Cần đo: tracking các pha đá phạt đo số người chạy qua khoảng trống + tỉ lệ thoát kèm.

### N-17 — Số người rest defence RD-(a) + RD-(b) tại thời điểm sút
- (a) RD-(a) số người goal-side visible; RD-(b) số người ở làn sút/bọc lót, đơn vị người.
- (b) Cơ chế: rest defence hai số (§4.4; V4). T-xx: chưa map T-xx.
- (c) **CÓ BẰNG CHỨNG MỘT PHẦN — số: peak 1380 RD-(a) ~3–4, RD-(b) ~2–3 (thời điểm PRESENCE, không phải thời điểm sút).** P2-3: "Ở đó City có RD-(a) **~3–4**, RD-(b) **~2–3**" (f1376: ~3/~2; f1378: ~3–4/~2–3 — P2-3 dòng 41–42, 104) — "nhưng đó là số ở thời điểm PRESENCE (đang đe dọa), không phải thời điểm sút, vì sau đó không có cú sút nào trong cửa sổ". RD-(a)/RD-(b) của City tại thời điểm sút của cả 4 bàn = **BLANK** (camera broadcast crop vào final-third trong ~5–15 s cuối mỗi pha — P2-3 dòng 22, 198). Số đối chiếu đã có: Liverpool ở bàn 1 "**≥8 áo đỏ + GK nhưng 0 người ở làn sút** tại thời điểm sút" (P2-3 dòng 144; spec §4.4). Caveat: V4 ghi ngưỡng chốt vẫn BLANK — "RD-(a) ≥ 3 và RD-(b) ≥ 2 ở thời điểm presence" chỉ là mục tiêu đo từ 1 cửa sổ duy nhất, chưa phải ngưỡng chốt. Cần đo: tactical cam / góc rộng ổn định ghi RD-(a)+RD-(b) tại thời điểm sút của nhiều trận, tách presence khỏi shot-instant.

---

## 5. Các số khác (thời gian, tỉ lệ, góc, nhịp, frame)

### K-01 — Cửa sổ transition: 5 giây (file 61) hay 10 giây (lỗ hổng 5)
- (a) Độ dài cửa sổ transition sau đoạt bóng, đơn vị giây (tick @ Hz).
- (b) Cơ chế: transition / counter-press (file 61; TR-1 file 89; V10). T-xx: chưa map T-xx.
- (c) **CÓ BẰNG CHỨNG MỘT PHẦN — số: 5 giây = 150 tick @ 30 Hz (PROVISIONAL, file 61); quy tắc 10 giây: KHÔNG CÓ BẰNG CHỨNG.** File 61 dòng 51: "Sakura v1 = **150 tick @30Hz = 5 giây**" cho class TRANSITION, "chỉ mở khi possession đổi chủ bằng giành bóng open-play (tackle / interception / clearance / GK parry)". Spec §2.4: "file 61 dùng cửa sổ 5 giây cho class chuyền TRANSITION, trong khi lỗ hổng pattern số 5 nói về '10 giây đầu sau đoạt bóng' — hai cửa sổ này khác nhau, engine phải ghi rõ đang dùng cửa sổ nào khi đo, không gộp 5 giây và 10 giây thành một". Quy tắc 10 giây sau đoạt bóng chưa có bằng chứng: TR-1 chỉ có tỉ lệ bàn thắng từ đợt cầm bóng dưới 10 giây (xem K-09), không phải quy tắc 10 giây sau đoạt bóng. Câu hỏi dùng cửa sổ nào là §8 Q5, chờ ba quyết. Cần đo: event log + tracking đo tỉ lệ đoạt lại bóng / ghi bàn theo từng cửa sổ (5 s vs 10 s) để ba chọn cửa sổ có cơ sở.

### K-02 — Góc chạy chéo tránh việt vị của runner (độ)
- (a) Góc chạy chéo của runner so với hướng tấn công / so với hàng thủ, đơn vị độ.
- (b) Cơ chế: C3 chạy chéo tránh việt vị (file 77). T-xx: chưa map T-xx.
- (c) **KHÔNG CÓ BẰNG CHỨNG — CẦN ĐO.** Spec §2.2: "góc chạy chéo tránh việt vị (BLANK, chỉ có hướng chéo)". Cần đo: tracking các pha chạy chiều sâu đo góc chạy so với đường biên dọc / so với vị trí hậu vệ cuối cùng tại thời điểm xuất phát.

### K-03 — Thời gian hồi phục sau lỡ đà / sau xoạc trượt (nhịp)
- (a) Số nhịp hồi phục sau khi hậu vệ lỡ đà; số nhịp đứng dậy sau xoạc trượt, đơn vị nhịp.
- (b) Cơ chế: lỡ đà / mất thăng bằng (G2-A); xoạc trượt (G1-A, OP-5) — movement-mu-bou; §4.1. T-xx: chưa map T-xx.
- (c) **CÓ BẰNG CHỨNG MỘT PHẦN — số: 1–2 nhịp hồi phục sau lỡ đà; 2–3 nhịp để ngồi dậy sau xoạc.** Movement-mu-bou G2-A (MU–Bournemouth phút 42:01): "hậu vệ mất **1–2 nhịp** mới quay người lại được (quay đầu… chân bước hụt → **1–2 nhịp hồi phục** (quay hông chậm) trước khi đuổi lại được)" (dòng 104–108). Xoạc trượt: "ngồi → chống tay → đứng, mất **2–3 nhịp**" (dòng 253). Caveat: mỗi số chỉ từ 1 episode, "nhịp" là đơn vị đếm bằng mắt từ video, chưa quy đổi sang giây/tick; engine cần trạng thái "mất thăng bằng / hồi phục" 1–2 nhịp nhưng thời gian tuyệt đối vẫn BLANK. Cần đo: clip tốc độ cao đo thời gian hồi phục bằng giây + tick (30 Hz) qua nhiều episode.

### K-04 — Thời gian plant → đổ người trước contact (giây)
- (a) Khoảng thời gian tackler plant chân rồi đổ người trước khi chạm bóng/người, đơn vị giây.
- (b) Cơ chế: xoạc / plant (G1-A, movement-mu-bou). T-xx: chưa map T-xx.
- (c) **CÓ BẰNG CHỨNG MỘT PHẦN — số: 0,25–0,5 giây trước contact.** Movement-mu-bou dòng 51: "**Plant → đổ người (0,25–0,5 giây trước contact)**". Caveat: 1 episode (G1-A, phút 36:55), số ước lượng từ video 4 fps quanh pha; chưa đủ làm tham số chốt. Cần đo: clip tốc độ cao nhiều pha xoạc đo plant→contact bằng giây.

### K-05 — Cửa sổ containment giữ shape không press-out (giây)
- (a) Thời gian đội không bóng giữ shape mà không press-out, đơn vị giây (frame @ 1fps).
- (b) Cơ chế: containment / giữ shape (P2-4; spec §4.3). T-xx: chưa map T-xx.
- (c) **CÓ BẰNG CHỨNG MỘT PHẦN — số: 11 giây (f300–f310); cửa sổ 6–11 giây.** Spec §4.3: "Liverpool containment ở **f300–f310** (… press-jump = 0); City deep block ở **f5395–f5405** (cụm xanh goal-side sát vòng cấm / arc suốt **11 frame**, press-out = 0). Đây là bằng chứng đội không bóng có thể giữ shape mà KHÔNG press suốt một window **6–11 giây**". Caveat: 1fps nên 11 frame ≈ 11 giây danh nghĩa, dung sai seek ±1–3 s; chỉ là 2 cửa sổ quan sát được, không phải ngưỡng tối đa. Cần đo: clip liên tục đo thời gian giữ containment dài nhất trước khi press-out bật (nếu có) qua nhiều trận.

### K-06 — Tỉ lệ cầu thủ đứng yên: tổng thể và receiver (%)
- (a) % tick đứng yên (tổng thể; receiver riêng), đơn vị %.
- (b) Cơ chế: validation V1, V2 (§6). T-xx: chưa map T-xx.
- (c) **CÓ BẰNG CHỨNG — số: engine 45,0% vs thật 7,5% (tổng thể); receiver engine 59,4% vs thật 17,1%; sau L5c receiver còn 24,6%.** Spec §1.4 (số đo tracking thật và đo engine do ba / chat Hệ thống cung cấp; spec chỉ trích lại). Caveat: đây là số đo bối cảnh để hiệu chuẩn, không phải tham số cơ chế; số thật 7,5%/17,1% là mục tiêu đo (V1/V2), không phải cam kết. Cần đo thêm: tách theo phase (V1/V2 yêu cầu tách theo phase — hiện chỉ có số tổng).

### K-07 — Tần suất pressing (lần/phút)
- (a) Số lần pressing mỗi phút, đơn vị lần/phút.
- (b) Cơ chế: pressing (§1.4; V5/V6). T-xx: chưa map T-xx.
- (c) **CÓ BẰNG CHỨNG — số: thật 16,0 lần/phút, engine 17,8 lần/phút.** Spec §1.4: "Pressing: thật **16,0 lần/phút**, engine **17,8 lần/phút** — tần suất gần nhau, nhưng cách pressing khác nhau (xem §4)". Caveat: tần suất gần nhau không có nghĩa cách pressing đúng — spec kết luận vấn đề là cách di chuyển sai (receiver chờ bóng, hậu vệ lao vào thay vì jockey), không phải tần suất. Cần đo thêm: tần suất tách theo phase và theo loại pressing (T1–T6) — hiện chỉ có số tổng.

### K-08 — Tỉ lệ quãng đường trong bán kính press (%)
- (a) Quãng đường hậu vệ di chuyển trong bán kính press / tổng quãng đường, đơn vị %.
- (b) Cơ chế: pressing / hút về bóng (§4.5; V6). T-xx: chưa map T-xx.
- (c) **CÓ BẰNG CHỨNG — số: thật 14,8%, engine 38% (gấp 2,6 lần).** Spec §1.4/§4.5: "Engine hút hậu vệ về phía bóng gấp **2,6 lần** thật: **38%** quãng đường trong bán kính press, so với thật **14,8%**". Caveat: tỉ lệ này phụ thuộc bán kính press (xem D-06 — bán kính vẫn BLANK), nên số 14,8% chỉ có nghĩa với bán kính đã dùng khi đo; bán kính đó không nêu trong spec. Cần đo: tracking thật với bán kính đã ghi rõ, tách theo phase.

### K-09 — Tỉ lệ bàn thắng / bàn thua theo thời gian sau đoạt bóng (file 89)
- (a) % bàn thắng từ đợt cầm bóng dưới 10 giây; số bàn thua trong 15 giây / 10 giây sau khi đối thủ đoạt bóng, đơn vị % / bàn.
- (b) Cơ chế: TR-1 / transition (file 89). T-xx: chưa map T-xx.
- (c) **CÓ BẰNG CHỨNG MỘT PHẦN — số: 37% bàn thắng từ đợt cầm bóng dưới 10 giây; 34/47 bàn thua trong 15 giây sau khi đối thủ đoạt bóng, 24 bàn trong 10 giây.** File 89 dòng 67/72: "**37%** số bàn thắng của Newcastle ở Premier League đến từ các đợt cầm bóng **dưới 10 giây**"; "34 trong tổng số **47** bàn thua… đến trong vòng **15 giây** sau khi đối thủ đoạt bóng… **24 bàn** đến trong vòng **10 giây**". Caveat quan trọng (file 89 dòng 63/67): các tỉ lệ này "là tỉ lệ mô tả sau sự kiện, không phải cờ action theo file 54, vì không có kỳ vọng ghi trước"; mẫu số là bàn thắng / bàn thua, KHÔNG phải số lần đoạt bóng — "không được dùng thay cho pattern transition 10 giây sau đoạt bóng"; nguồn dữ liệu cụ thể BLANK. Cần đo: event log đếm số lần đoạt bóng → ghi bàn trong 10 giây (mẫu số = số lần đoạt bóng) mới thành quy tắc transition.

### K-10 — Tỉ lệ bàn thắng Pháp trong 3 đường chuyền sau giành bóng (file 97)
- (a) % bàn thắng đến trong vòng 3 đường chuyền sau khi giành lại bóng, đơn vị %.
- (b) Cơ chế: transition, ghi nhận cạnh TR-1 (file 97). T-xx: chưa map T-xx.
- (c) **CÓ BẰNG CHỨNG MỘT PHẦN — số: 50%.** File 97 dòng 64: "**50%** số bàn thắng của Pháp đến trong vòng **3 đường chuyền** sau khi giành lại bóng. Mẫu số: tổng số bàn thắng của Pháp tại giải theo lời video. Nguồn: BLANK — không nêu nhà cung cấp dữ liệu". Caveat: mẫu số là bàn thắng, không phải số lần giành bóng; không có quy tắc 10 giây sau đoạt bóng (file 97 dòng 79/88; file 86 mục L). Cần đo: như K-09 — đếm theo mẫu số số lần giành bóng + ghi tên đối thủ/kết quả trận.

### K-11 — Ngưỡng frame cho T1/T2/T3 và số ca T4/T5/T6 (frame / ca)
- (a) Số frame liên tiếp để ghi episode; số ca quan sát được, đơn vị frame / ca.
- (b) Cơ chế: T1–T6 (P2-4). T-xx: chưa map T-xx.
- (c) **CÓ BẰNG CHỨNG MỘT PHẦN — số: T1 ≥2 frame rộng liên tiếp (1 episode, f1500–f1502); T2 presser bám ≥3 frame cận liên tiếp, survival ≥5 frame, dispossession = 0, presser thứ hai = 0 (1 episode, f2398–f2402, carrier #22); T3 = 3 episode (f904–f905, f638, f4712); T4 đủ chuẩn = 0 ca; T5 = 0 ca; T6 press-jump = 0 trong 90 frame rộng P2-4 + mọi cửa sổ âm tính pass 1.** Nguồn: P2-4 bảng catalog (dòng 26–28, 34–36, 140) và spec §3. Caveat: ngưỡng frame (≥2/≥3) là định nghĩa đếm do P2-4 đề xuất, không phải ngưỡng sinh lý đo được; 0 ca chỉ là "0 trong các cửa sổ đã xem", không phải "0 trong cả trận" (P2-4 dòng 140). Cần đo: clip liên tục (P2-4 Q1) để tìm ca dương T4/T5/T6 và kiểm chứng ngưỡng frame.

### K-12 — Tỉ lệ pressing đơn độc trong sim (file 34)
- (a) % episode pressing đơn độc (solo), đơn vị %.
- (b) Cơ chế: pressing solo vs coordinated (file 34). T-xx: chưa map T-xx.
- (c) **CÓ BẰNG CHỨNG MỘT PHẦN — số: MU 1104/1340 = 82%, Arsenal 848/1149 = 74% (sim).** File 34: "Trong trận mẫu, solo chiếm đa số (MU **1104/1340 = 82%**, Arsenal **848/1149 = 74%**) — tức phần lớn pressing trong sim là dạng này". Caveat: đây là số đo trong SIM (trận mẫu MU–Arsenal), không phải trận thật; dùng để chẩn đoán sim, không phải tham số trận thật. Cần đo: tracking thật đếm tỉ lệ solo vs coordinated theo định nghĩa file 34 (5 m, xem D-11) để có baseline thật đối chiếu.

---

## 6. Các mục §7.5 — không phải số, ghi rõ để khỏi đếm nhầm

Các mục sau thuộc §7.5 của spec, KHÔNG phải số liệu cần đo nên KHÔNG đếm vào tổng ở §7:

- Pose / animation cho các trạng thái chuyển động (§5.5) — làm sau theo lệnh ba 2026-11-03 (receiver movement trước, pose sau).
- Set piece shapes chi tiết (phạt góc tấn công/phòng ngự, đá phạt trực tiếp sút, ném biên tấn công) — BLANK (file 86 lỗ hổng 4); chỉ có E1 (2 người, xem N-16) và số ném biên mô tả file 112 (xem Phụ lục).
- Duty layer (file 52) — chưa build, spec không đặc tả duty.
- Bảng chuyển state đầy đủ và danh sách state đối tác cho từng state (file 87 §2) — BLANK.
- Thứ tự ưu tiên §5.4 — đề xuất của spec, chưa có dossier nào đo; câu hỏi chốt hay đo trước là §8 Q4, chờ ba quyết.

---

## 7. Bảng tổng kết

Tổng số mục đã rà (không tính N-04 đã chốt, ngoài phạm vi): **62 mục**.

| Nhóm | Số mục | Có bằng chứng (kể cả một phần) | Không có bằng chứng — cần đo |
|---|---|---|---|
| (1) Cự ly (m) | 17 (D-01–D-17) | 4 (D-08, D-10, D-11, D-12) | 13 |
| (2) Tốc độ (m/s) | 7 (S-01–S-07) | 1 (S-02) | 6 |
| (3) Ngưỡng trigger | 10 (T-01–T-10) | 0 | 10 |
| (4) Số người tối thiểu | 16 (N-01–N-03, N-05–N-17; N-04 ngoài phạm vi) | 8 (N-06, N-08, N-09, N-10, N-11, N-12, N-16, N-17) | 8 |
| (5) Các số khác (thời gian, tỉ lệ, góc, nhịp, frame) | 12 (K-01–K-12) | 11 (K-01, K-03–K-12 trừ K-02) | 1 (K-02) |
| **Tổng** | **62** | **24** | **38** |

### 24 số tìm được bằng chứng (kể cả một phần — xem caveat từng mục)

1. D-08 — khu vực **11 m** trong box (file 77, dòng 23/62).
2. D-10 — tiếp cận từ khoảng **3 m**, giữ khoảng cách **~1 m** khi containment (movement-mu-bou OP-1, dòng 161–166).
3. D-11 — ngưỡng **5 m** coordinated press, định nghĩa file 34 (chưa phải số đo trận; P2-4 giữ định tính).
4. D-12 — giữ shape ngoài **25 m**, mô tả từ đo tracking (spec §1.4/§4.5/V12; chưa phải ngưỡng chốt).
5. S-02 — vận tốc đóng khi jockey **0,16 m/s**, **41%** episode (spec §1.4/§4.1; số đo tracking).
6. N-06 — gegenpressing **6 người** (ví dụ Palace 5 người) (file 89, dòng 35/94).
7. N-08 — scheme PR-2: ST+CAM kèm **2 CB**, 2 cánh kèm **2 FB**, 2 trụ kèm nhau, **1 CB** dâng kèm số 10 (file 88, dòng 14/24–28).
8. N-09 — vào box **4–5 người** khi tạt (file 75, dòng 63; file 73 + file 75).
9. N-10 — W-1: chỉ còn **1 tiền vệ phòng ngự** trước hàng thủ (file 89, dòng 20/97) — trường hợp thất bại, không phải số tối thiểu.
10. N-11 — LD-1: hàng thủ **4 hoặc 5 người** + **1 tiền đạo cắm**; nhân đôi, thậm chí **nhân ba** ở half-space (file 111, dòng 14/29).
11. N-12 — quá tải biên **3 người** (FB + số 10 + CM) — bài tập file 93, không phải trận đấu.
12. N-16 — E1 đá phạt: **2 người** chạy qua cùng khoảng trống (file 82).
13. N-17 — peak 1380: RD-(a) **~3–4**, RD-(b) **~2–3** ở thời điểm presence (P2-3, f1376/f1378); Liverpool bàn 1: **≥8 áo đỏ + GK nhưng 0 người** ở làn sút.
14. K-01 — cửa sổ transition **5 giây = 150 tick @ 30 Hz** (file 61, PROVISIONAL); quy tắc 10 giây chưa có bằng chứng.
15. K-03 — hồi phục sau lỡ đà **1–2 nhịp**; đứng dậy sau xoạc **2–3 nhịp** (movement-mu-bou G2-A, dòng 104–108; dòng 253).
16. K-04 — plant → đổ người **0,25–0,5 giây** trước contact (movement-mu-bou, dòng 51).
17. K-05 — containment không press-out **11 giây** (f300–f310; f5395–f5405, 11 frame), cửa sổ 6–11 giây (spec §4.3).
18. K-06 — đứng yên: engine **45,0%** vs thật **7,5%**; receiver **59,4%** vs thật **17,1%**; sau L5c **24,6%** (spec §1.4).
19. K-07 — pressing **16,0 lần/phút** (thật) vs **17,8** (engine) (spec §1.4).
20. K-08 — quãng đường trong bán kính press: thật **14,8%**, engine **38%**, gấp **2,6 lần** (spec §1.4/§4.5).
21. K-09 — **37%** bàn thắng từ đợt cầm bóng dưới 10 giây; **34/47** bàn thua trong 15 giây, **24** trong 10 giây sau mất bóng (file 89, dòng 67/72; mẫu số là bàn, nguồn BLANK).
22. K-10 — **50%** bàn thắng Pháp trong 3 đường chuyền sau giành bóng (file 97, dòng 64; mẫu số là bàn, nguồn BLANK).
23. K-11 — T1 **≥2 frame** (1 episode); T2 **≥3 frame** cận, survival **≥5 frame**, dispossession **0**; T3 **3 episode**; T4/T5/T6 **0 ca** (P2-4).
24. K-12 — pressing solo trong sim: MU **82% (1104/1340)**, Arsenal **74% (848/1149)** (file 34; số sim, không phải trận thật).

### 38 số vẫn "không có bằng chứng — cần đo"

- Cự ly (13): D-01, D-02, D-03, D-04, D-05, D-06, D-07, D-09, D-13, D-14, D-15, D-16, D-17.
- Tốc độ (6): S-01, S-03, S-04, S-05, S-06, S-07.
- Ngưỡng trigger (10): T-01, T-02, T-03, T-04, T-05, T-06, T-07, T-08, T-09, T-10 (T-07/T-08/T-09 đã có trigger định tính, chỉ thiếu ngưỡng số — xem từng mục).
- Số người (8): N-01, N-02, N-03, N-05, N-07, N-13, N-14, N-15.
- Số khác (1): K-02 (góc chạy chéo tránh việt vị).

### Nơi cần đo tập trung (gom từ các mục)

1. **Clip liên tục City–Liverpool** (P2-4 Q1, §8 Q1 — chờ ba quyết): quanh f1500–f1502 (T1 bắt đầu từ đâu), f2398 (T2 bắt đầu bám từ khi nào), cửa sổ âm tính dài f300–f310 — phục vụ T-01, T-02, T-04, D-02, D-04, D-09, K-11.
2. **Tactical cam / góc rộng ổn định** (thay broadcast crop): đo RD-(a)/RD-(b) tại thời điểm sút (D-05, N-01–N-03, N-17) và rest defence theo shape.
3. **Tracking thật có ghi bán kính + phase**: khóa bán kính press (D-06, K-08), cự ly support/tam giác/width/cover (D-01, D-03, D-04, D-07), tốc độ chạy chiều sâu / tracking back / recycle (S-01, S-03, S-04), ngưỡng 5 m (D-11), spread 25 m theo phase (D-12).
4. **Transcript 5 dossier ngày 07/11** (trình duyệt kẹt bảng transcript, cần đọc lại): file 116 (CA-1: D-14, N-13), file 117 (T-10), file 119 (LB-4: D-17, T-05), file 120 (LB-5: D-16, N-15).
5. **Trận có đủ scorebug + đồng hồ trận**: ngưỡng tỉ số + thời gian nhóm 5 file 87 §7 (T-06) — City–Liverpool KHÔNG dùng được (tỉ số/phút UNKNOWN).
6. **Tracking Newcastle 24/25 + Pháp (file 97) + các trận phá low block**: cự ly + cửa sổ GP-1 (D-13, T-07), LB-3 (D-15, N-14), LB-1/LB-2/LB-5 (T-09), LD-1 (N-11).
7. **Clip MU–Bournemouth tốc độ cao / theo dõi liên tục một cầu thủ**: tốc độ chạy chiều sâu + deceleration + hồi phục bằng giây/tick (S-01, S-05, K-03, K-04); mẫu containment giữa sân còn yếu (L2-8).
8. **Dossier queue 111 sắp tới** (R-T4): ưu tiên third-man, overload, switch-play, decoy, rest defence có số đo — bổ sung D-01–D-07, N-01–N-03, N-05.

---

## Phụ lục — Số liệu dossier khác đã thấy nhưng KHÔNG thuộc §7 (không đếm vào tổng)

Các số dưới đây có trong dossier 73–120 nhưng không phải số §7 cần cho spec carrier; ghi lại để khỏi mất dấu và khỏi nhầm thành bằng chứng §7:

- File 73: **72%** sút phải nhận từ trong vòng cấm; **64%** bàn thua liên quan dead ball (mẫu số BLANK — dossier ghi không dùng để đặt tham số); pressing **3 người** lên hàng thủ (A2, định tính); hàng công **5 người** (3-2-2-3).
- File 79: phản ứng trước bóng dài: **1 người** tranh chấp + **3 người** ép phía sau; đội hình 1+3+2+2+2+1 = 11 (3-4-2-1 danh nghĩa).
- File 87: MU thắng Sabah **4-0**; kiểm soát bóng **58%** (một trận, nguồn không nêu).
- File 88: Newcastle **11 bàn** từ đoạt lại bóng cao, **0,32 bàn/trận** (không nguồn, không tổng số trận); 10v11 khi thủ môn tham gia triển khai; tuyến phòng ngự **4v3**; đường chuyền loại bỏ tới **6 cầu thủ**.
- File 89: đối thủ Newcastle chỉ hoàn thành **74,8%** chuyền ở sân nhà; **16 bàn** từ tạt (chỉ sau Arsenal); **8 bàn** thua từ trả ngược; **16 bàn** thua sau chuyền hỏng (~34% tổng số bàn thua).
- File 93: giữ bóng **6 đường chuyền** liên tiếp trong bài tập; khối tập **90 giây**; khóa học **52:42**; đoạn trích **7:15**, thiết kế **10 đợt** tấn công.
- File 102: MU phòng ngự lùi sâu với **6 người**; tình huống **2 đấu 1**; ưu thế **3 đấu 2** trung lộ (đề xuất).
- File 107: Madrid build-up **4+2** (4 người tuyến đầu + 2 trụ).
- File 109: Arsenal build-up **3+1** (Rice lùi thành hàng thủ 3 người); đối phương dồn **5 người** một khu vực.
- File 111: Thổ Nhĩ Kỳ **62 cú sút** trong 2 trận, trung bình **75%** kiểm soát bóng; Anh–Ghana **79%** kiểm soát bóng, chỉ **1 cơ hội** rõ rệt (nguồn là dữ liệu video trình bày, không nêu nguồn bên ngoài; không dùng làm thống kê đánh giá theo file 62).
- File 112: ném biên dài vào vòng cấm: PL **175**, Bundesliga **132**, La Liga **98**, Serie A **95**, Ligue 1 **55**, Eredivisie **167** lần (mùa 2025–2026, số lần quan sát, không tỉ lệ chuyển hóa; tên nguồn đầy đủ BLANK, chỉ có logo "WA"); bóng rơi **9–10 m**, điểm ném cách biên ngang **14–16 m** (mô tả vùng, không phải ngưỡng hành động).
- File 115: nước rút **5–20 m**; "**khoảng 4 giây**" cho nước rút; "**90%**" trong tiêu đề — cả hai đều không có mẫu số/nguồn, không dùng làm thống kê theo file 62.
- File 116: ví dụ Georgia thắng Portugal **2-0** (Euro 2024); nền **3-5-2** → **4-3-3**.
- File 120: khối đối thủ **4-4-2**; pressing **4-1-4-1** phối hợp của City (mức mô tả).

---

## Nguồn đã lục

- Spec carrier: `modern-football/off-ball-movement-around-carrier-spec.md` (§1.4, §2.1–§2.7, §3, §4.1–§4.5, §5.2, §6 V1–V12, §7.1–§7.5, §8).
- Chỉ mục pattern: `modern-football/86-pattern-index.md` (mục A–U; lỗ hổng 1–6 vẫn mở sau ngày 07/11).
- Dossier 73–120: đã rà toàn bộ; số liệu dùng được chỉ nằm ở file 73, 75, 77, 79, 82, 88, 89, 93, 97, 111, 112 (xem từng mục + Phụ lục). Các file còn lại (74, 76, 78, 80, 81, 83–87, 90–92, 94–96, 98–110, 113–120) không nêu số nào thuộc §7 — trong đó file 94 chỉ có trigger bài tập (không số người/cự ly), file 99/114/115 không có số đo chiến thuật, file 116–120 chưa đọc được transcript.
- `analysis/movement-mu-bou.md` (MU–Bournemouth; OP-1–OP-5, G1-A–G3-A, L2-1–L2-8).
- `cycles/cycle-city-liv-pass2-2026-11-03/tactics/tactics-pass2-P2-3.md` (RD-(a)/RD-(b), peak 1380/2180/4030) và `tactics-pass2-P2-4.md` (catalog T1–T6, N1–N3, §10 câu hỏi).
- `modern-football/34-pressing-effectiveness.md` (ngưỡng 5 m; bán kính 15–35 m bị loại; solo 82%/74% sim).
- `modern-football/61-pass-classes.md` (150 tick @ 30 Hz = 5 giây, PROVISIONAL).
- `modern-football/87-phase-state-law.md` (§7 nhóm 5: ví dụ 4-0 hiệp hai / 3-0 phút 80 không phải ngưỡng cứng).
- Yêu cầu: `cycles/cycle-carrier-100-2026-11-07/REQUESTS-TO-OTHER-CHATS.md` mục 1 (R-T2).
