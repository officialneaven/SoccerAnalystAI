# Segment 03 — City v Liverpool, FA Cup QF 2025-26 — t=24:00–36:00 (giây video 1440–2160)

- **PROVISIONAL — ☐ Not done.** Chưa qua LAP-10X, chưa qua audit theo vòng, chưa qua QC độc lập, không ghi `green_bug_free`.
- Video duy nhất: `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, 25fps, KHÔNG scorebug, KHÔNG đồng hồ trận). Mọi timestamp là **giây video**, ghi dạng t=MM:SS, KHÔNG đổi ra phút trận.
- Tỉ số chung cuộc UNKNOWN, phút trận UNKNOWN, vị trí half-time UNKNOWN. Đoạn này **không có bàn thắng** (4 bàn đã chốt đều ở t≈2286, 2806, 3155, 3586 — ngoài đoạn; bàn 1 ở t≈2286 nằm ngoài đoạn này).
- Frames: `segments/frames-03/` — **721 file f0001.jpg–f0721.jpg** (fXXXX = giây 1439+XXXX), đã có sẵn từ worker trước, KHÔNG trích lại.
- Phương pháp đọc: quét toàn bộ 721 frame qua 12 contact sheet (60 frame/sheet), sau đó đọc full-res từng frame chốt (final-third, duel cận, replay, set-piece). Tốc độ đóng (m/s) và khoảng cách mét = BLANK toàn đoạn (không hiệu chuẩn được qua mốc sân ở 360p/1fps; xem §6).
- **Trích 5fps quanh episode KHÔNG thực hiện:** episode duy nhất đủ chuỗi cận (E2, s1923–1929) là cận cảnh không có mốc sân trong frame nên không đo được tốc độ đóng bằng mét; các duel còn lại đều là frame rộng 1fps, bóng không phân giải liên tục. Tốc độ đóng ghi BLANK thay vì trích thêm frame không dùng được. Ghi rõ ở đây để không ai tưởng đã trích.
- Quy ước áo: City = xanh nhạt (GK xanh lá), Liverpool = đỏ (GK vàng #25 — số đọc được ở f0405). Số áo chỉ ghi khi đọc chắc ở frame; chữ trên lưng áo (vd "WIRTZ 7", "SZOBOSZLAI 8") chỉ ghi khi đọc được trực tiếp trong frame, không gán tên từ trí nhớ.

## 0. Tổng quan đoạn — đọc trước

- **City cầm bóng phần lớn đoạn** (build-up/progression giữa sân + nhiều lần vào final-third Liverpool, dài nhất s2100–2119 và s1787–1829), Liverpool chủ yếu giữ shape goal-side/mid-block, không lao lên press.
- Liverpool có 3 đợt presence ở final-third City (s1464–1479, s1514–1529, s1596–1620, thêm s2064–2088 ở 1/3 cuối sân City), trong đó có 1 lần GK City đổ người ở s1620 (f0181) sau khi bóng căng ngang vòng cấm s1619 (f0180) — sút hay căng ngang = chưa chứng minh được (bóng không phân giải chắc trong frame s1620).
- City có 1 cú sút chỉ quan sát được qua replay: GK Liverpool #25 đổ người hết cỡ ở s1844 (f0405, replay của pha bóng ~s1818–1823); không có frame live nào trong bộ 1fps phân giải chắc khoảnh khắc sút.
- **Episode pressing catalog được: 3** (E1, E2, E3) — E1 và E3 "chưa xếp", E2 là **ứng viên T5 duy nhất** (2 đỏ cùng kẹp 1 carrier xanh qua 3 frame cận liên tiếp) nhưng live/replay chưa xác lập chắc → ghi ở §5 là "ỨNG VIÊN MÂU THUẪN chờ quyết", KHÔNG tự lật phán quyết T5 = 0 của pass 1 + P2-4.
- Không có press-out/swarm (T6 = 0), không có transition chase đủ chuẩn (T4 = 0), không có T1/T3 đủ chuẩn (E1 gần T3 nhưng không đủ ngưỡng khép vào; E3 là ứng viên T2 ở mức frame rộng, không đủ ngưỡng cận).
- Cutaway/graphic/replay loại khỏi live state: ≈161 giây (liệt kê ở §3 cuối + §6). Live ≈560 giây (ước tính từ sheet, ±10s).
- Stat trên board quảng cáo KHÔNG phải dữ liệu trận đấu — không dùng (vd board "Antoine Semenyo's shot speed" ở s1878–1889 chỉ là quảng cáo).

## 1. Catalog episode pressing/duel (live)

Mã T theo P2-4 §2: T1 approach một phía rồi lùi, T2 bám sau lưng carrier, T3 khép từ goal-side, T4 transition chase, T5 kẹp 2+ người, T6 press-out/swarm. Không xếp được thì ghi "chưa xếp".

| # | t (video) | Đội pressing | Mã T | Trigger ứng viên quan sát được | Số người pressing + frame đếm | Khoảng cách định tính | Kết quả | Sau 5–8s không đoạt bóng thì làm gì |
|---|---|---|---|---|---|---|---|---|
| E1 | t=31:42–31:44 (s1902–s1904) | Liverpool (đỏ) | chưa xếp (gần T3 nhưng không đủ chuẩn — xem ghi chú) | BLANK — chuỗi rộng bắt đầu khi carrier xanh đã có bóng ở arc; không thấy tín hiệu khởi phát | 1 người (hậu vệ đỏ, số áo không đọc được, jockey trước mặt carrier qua f0463–f0465). Các đỏ khác ở xa, clamp = 0 | Jockey trước mặt, giữ khoảng ~1 thân người, lùi dần theo carrier (không khép vào rõ qua 3 frame rộng: khoảng cách gần như không đổi) | Carrier giữ bóng qua s1904; City còn ở final-third tới s1907 rồi bóng về giữa sân s1908+ | Không đuổi tiếp: s1908–s1915 frame rộng giữa sân, không có press nào theo sau; Liverpool về goal-side shape |
| E2 | t=32:03–32:09 (s1923–s1929) | Liverpool (đỏ) | **T5 (ứng viên — live/replay chưa xác lập chắc, xem §5 UV-1)** | BLANK — chuỗi cận bắt đầu khi bóng đã lỏng (f0484, s1923); không thấy tín hiệu khởi phát | **2 người** (đỏ #8 — lưng áo đọc được "SZOBOSZLAI 8" — + đỏ #2 — lưng áo đọc được "GOMEZ 2" — cùng áp sát carrier xanh #10 qua f0485–f0487, 3 frame cận liên tiếp; bóng dưới chân carrier #10 ở cả 3 frame) | Sát người, kẹp 2 phía: #8 sau lưng/bên carrier, #2 trước mặt-bên; cả hai trong ~1–2 thân người | **Không đoạt được bóng:** bóng lỏng ở s1927 (f0488), xanh #11 lấy bóng s1928–s1929 (f0489–f0490) và mang dọc biên; City tiếp tục tấn công | Không đuổi tiếp: s1933–s1944 City vẫn ở final-third Liverpool (f0494–f0495: bóng với xanh #11 ở cùng biên); không có press nào theo sau |
| E3 | t=34:27–34:29 (s2067–s2069) | Liverpool (đỏ) | chưa xếp (ứng viên T2 ở mức frame rộng — xem ghi chú) | BLANK — chuỗi rộng bắt đầu khi carrier xanh đã có bóng ở 1/3 cuối sân City; không thấy tín hiệu khởi phát | 1 người (hậu vệ đỏ, số áo không đọc được, bám sau lưng/bên carrier xanh qua f0627–f0629, 3 frame rộng). Đỏ thứ hai = 0 | Bám sau lưng/bên, giữ khoảng ~1–2 thân người, di chuyển cùng hướng với carrier | BLANK — bóng + carrier không phân giải chắc ở mức rộng (chấm trắng ứng viên ở f0628–f0629, tin cậy thấp); không thấy tắc bóng hay đổi quyền trong cửa sổ | Liverpool vẫn presence ở final-third City tới s2076; 1 đỏ nằm sân s2071 (f0632, nguyên nhân BLANK, không thấy còi dừng); không có press nào khác theo sau |

Ghi chú E1 (gần T3): hậu vệ đỏ đứng phía goal-side và jockey trước mặt carrier — giống điểm xuất phát của T3 — nhưng qua f0463–f0465 hậu vệ **giữ khoảng, không khép vào rõ** (khoảng cách presser–carrier gần như không đổi), nên không đạt ngưỡng "khép gần carrier" của T3. Ghi "chưa xếp", không ép thành T3 (cùng lý do như E3 của seg-01).

Ghi chú E3 (ứng viên T2 ở mức rộng): T2 theo P2-4 §2.1 cần **≥3 frame cận liên tiếp** với presser sát sau lưng carrier; ở đây chỉ có 3 frame **rộng**, bóng + carrier không phân giải chắc, nên không đủ chuẩn T2. Ghi "chưa xếp", không nâng thành T2.

Ghi chú E2 (vì sao là ứng viên, không phải ca T5 đã xác nhận): xem §5 UV-1 đầy đủ. Tóm tắt: đủ ngưỡng T5 của P2-4 §2.2 ("2 hậu vệ cùng áp sát một carrier trong cùng frame/frame kề", 3 frame liên tiếp), nhưng chuỗi cận đi ngay sau graphic sting "Emirates FA Cup" ở s1921 — cùng loại sting đi trước 2 replay đã xác nhận trong đoạn này (s1836–1844, s2004–2009). Ủng hộ live: frame rộng s1933–s1934 (f0494–f0495) cho thấy bóng với xanh #11 ở cùng biên, nối tiếp trực tiếp chuỗi cận (không có mâu thuẫn thời gian như UV-1 của seg-01). Chưa đủ để tự kết luận live — chờ QC độc lập / ba quyết.

### Cửa sổ âm tính — bằng chứng cho T6 = 0 trong đoạn

| Cửa sổ (video t) | Đội không press-out | Bối cảnh (trigger đã "thử" mà không bật) |
|---|---|---|
| 24:00–24:23 | Liverpool (đỏ) | City BUILD-UP giữa sân; cụm đỏ goal-side, dịch theo bóng thành khối, không ai rời cụm |
| 24:24–24:39 + 25:14–25:29 | City (xanh nhạt) | Liverpool FINAL-THIRD PRESENCE ở cầu môn City (s1464–1479, s1514–1529); xanh chỉ goal-side shape, không lao ra |
| 26:00–26:07 + 28:26–30:29 | Liverpool (đỏ) | City progression → final-third nhiều lần (s1560–1567, s1706–1719, s1749–1783, s1787–1829); đỏ chỉ goal-side block, không swarm |
| 31:35–31:47 + 32:13–32:24 | Liverpool (đỏ) | City final-third (s1895–1907, s1933–1944); đỏ goal-side, không lao ra |
| 34:24–34:48 | City (xanh nhạt) | Liverpool presence ở 1/3 cuối sân City (s2064–2088); xanh goal-side, không press-out |
| 35:00–35:19 + 35:40–35:47 | Liverpool (đỏ) | City sustained final-third (s2100–2119, s2140–2147); đỏ nén trong vòng cấm, không swarm |

Tổng: press-jump count = 0 trong toàn bộ frame rộng live của đoạn (~560 giây live). Đây là "0 trong đoạn đã xem", không phải "0 trong cả trận".

## 2. Snapshot rest defence RD-(a)/(b)

Định nghĩa theo P2-3 §0: RD-(a) = số người goal-side thấy được (giữa bóng và cầu môn của đội phòng ngự); RD-(b) = số người trong làn sút/bọc lót (chỉ có ý nghĩa khi đội kia đe dọa sút vào cầu môn đó). Khi City tấn công, RD-(a) của City = BLANK (final-third crop) và cột đối chiếu ghi số goal-side của Liverpool. Ngoài frame = UNKNOWN. GK ghi riêng ("+ GK"). "Tin cậy" = mức chắc chắn về vị trí bóng trong frame đếm.

| Lát cắt (video t) | Hướng tấn công | Đội phòng ngự đếm | RD-(a) goal-side | RD-(b) làn sút/bọc lót | Ghi chú / frame đếm |
|---|---|---|---|---|---|
| t=24:34 (s1474, f0035) | Liverpool → cầu môn City (trái-trên, GK xanh lá) | City (xanh nhạt) | **~5 (+ GK)** | **~1–2** | Bóng gần chân carrier đỏ ở giữa sân-trên (tin cậy trung bình); 5 xanh giữa bóng và cầu môn |
| t=26:44 (s1604, f0165) | Liverpool → cầu môn City (trái-trên, GK xanh lá) | City (xanh nhạt) | **~4 (+ GK)** | **~1** | Bóng ở arc (chấm trắng sát chân đỏ, tin cậy trung bình); 4 xanh goal-side, 1 xanh sát làn |
| t=27:00 (s1619, f0180) | Liverpool → cầu môn City (sau cầu môn) | City (xanh nhạt) | **BLANK** | **BLANK** | Góc quay sau cầu môn, không đếm goal-side chắc được; bóng thấy được đang căng ngang vòng cấm (chấm trắng ở ~390,175) nhưng vị trí goal-side không phân giải |
| t=29:16 (s1756, f0317) | City → cầu môn Liverpool (phải-trên, GK vàng) | Liverpool (đỏ) — đối chiếu | Đối chiếu: Liverpool goal-side **~6 (+ GK)** | **~3** | Bóng dưới chân carrier xanh ở arc (tin cậy trung bình); cụm 6 đỏ trong/vanh vòng cấm, ~3 đỏ trong làn bóng→cầu môn |
| t=30:20 (s1820, f0381) | City → cầu môn Liverpool (phải-trên, GK vàng) | Liverpool (đỏ) — đối chiếu | Đối chiếu: Liverpool goal-side **~6 (+ GK)** | **~2** | Bóng không phân giải chắc (tin cậy thấp) — chỉ ghi presence; ~6 đỏ trong/vanh vòng cấm |
| t=31:43 (s1903, f0464) | City → cầu môn Liverpool (phải-trên, GK vàng) | Liverpool (đỏ) — đối chiếu | Đối chiếu: Liverpool goal-side **~4 (+ GK)** | **~2** | Bóng dưới chân carrier xanh ở arc (tin cậy trung bình); E1 đang diễn ra (1 đỏ jockey carrier) |
| t=34:27 (s2067, f0628) | Liverpool pressing cao, City có bóng ở 1/3 cuối sân mình | City (xanh nhạt) | **~2 (+ GK)** | **~1** | Bóng gần chân carrier xanh (tin cậy trung bình); chỉ ~2 xanh giữa bóng và cầu môn City — City đang triển khai từ sâu, không phải block thủ |
| t=35:08 (s2108, f0669) | City → cầu môn Liverpool (phải-trên, GK vàng) | Liverpool (đỏ) — đối chiếu | Đối chiếu: Liverpool goal-side **~6 (+ GK)** | **~3** | Bóng ở arc (tin cậy trung bình); cụm 6 đỏ nén trong vòng cấm |
| t=35:14 (s2114, f0675) | City → cầu môn Liverpool (phải-trên, GK vàng) | Liverpool (đỏ) — đối chiếu | Đối chiếu: Liverpool goal-side **~5 (+ GK)** | **~2–3** | Bóng ở arc (tin cậy trung bình); 5 đỏ goal-side |
| t=35:44 (s2144, f0705) | City → cầu môn Liverpool (phải, GK vàng) | Liverpool (đỏ) — đối chiếu | Đối chiếu: Liverpool goal-side **~6 (+ GK)** | **~3** | Góc cao sau cầu môn, box thấy rõ; bóng gần chân carrier xanh ở mép vòng cấm (tin cậy trung bình); 6 đỏ trong/vanh vòng cấm |

**Rest defence trước bàn:** không áp dụng — đoạn 1440–2160 không có bàn thắng nào (bàn 1 ở t≈2286 nằm ngoài đoạn).

**Cú sút trong đoạn (ghi nhận, không phải episode pressing):**
- Liverpool ~s1619–s1620: bóng căng ngang vòng cấm City (f0180, s1619: bóng thấy được ở ~390,175), GK City đổ người ở s1620 (f0181) — **sút hay căng ngang = chưa chứng minh được** (bóng không phân giải chắc trong frame s1620); không vào lưới (không ăn mừng, play tiếp tục sau cutaway).
- City ~s1818–s1823: **chỉ quan sát được qua replay s1836–s1844** — GK Liverpool #25 (lưng áo đọc được "25", f0405) đổ người hết cỡ trong vòng cấm; không có frame live nào trong bộ 1fps phân giải chắc khoảnh khắc sút (frame rộng s1820/s1822 chỉ thấy presence, bóng không phân giải chắc); không vào lưới. Thời điểm sút chính xác = BLANK.

## 3. Nhãn phase theo lát cắt (file 87)

Ký hiệu cặp state: (state_City, state_Liverpool). Hai đội không bao giờ cùng state. Restart (kickoff, ném biên, GK phát bóng, phạt, phạt góc) → BUILD-UP trước rồi mới switch (file 87 luật 2). Lý do chuyển theo file 87 §7; lý do tỉ số + thời gian luôn BLANK (tỉ số/phút trận UNKNOWN). "CHƯA PHÂN LOẠI ĐƯỢC" = bóng không phân giải chắc ở frame rộng, chỉ ghi lãnh thổ.

| Lát cắt (video t) | Cặp state | Lý do chuyển (file 87 §7) | Bằng chứng frame |
|---|---|---|---|
| 24:00–24:23 (s1440–s1463) | (City BUILD-UP / PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Không có switch (đầu đoạn — trạng thái nối từ trước, thời điểm vào state BLANK) | f0001–f0024 frame rộng giữa sân; f0016 bóng với đỏ ở biên, không press |
| 24:24–24:39 (s1464–s1479) | (City GOAL-SIDE SHAPE, Liverpool FINAL-THIRD PRESENCE) | Đổi vùng (bóng vào final-third City) | f0025–f0040 frame rộng; RD s1474 (§2) |
| 24:40–25:08 (s1480–s1508) | (City BUILD-UP / PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Đổi vùng (bóng về giữa sân, chi tiết BLANK ở frame rộng) | f0041–f0069 frame rộng |
| 25:09–25:13 (s1509–s1513) | — (loại khỏi live state) | Không áp dụng — cận HLV Liverpool (board "LIVERPOOL" phía sau) | f0070–f0074 cận |
| 25:14–25:29 (s1514–s1529) | (City GOAL-SIDE SHAPE, Liverpool FINAL-THIRD PRESENCE) | Đổi vùng (bóng vào final-third City) | f0075–f0090 frame rộng; s1527 bóng BLANK → RD BLANK |
| 25:30–25:38 (s1530–s1538) | CHƯA PHÂN LOẠI ĐƯỢC (lãnh thổ giữa sân) | Không ghi switch — bóng không phân giải chắc ở frame rộng | f0091–f0099 frame rộng |
| 25:39–25:41 (s1539–s1541) | (City MID-BLOCK, Liverpool BUILD-UP) | Restart: việt vị — trọng tài biên giơ cờ (cận, f0100–f0102) → đá phạt cho City → BUILD-UP City (luật 2) | f0100–f0102 cận trọng tài biên |
| 25:42–25:59 (s1542–s1559) | (City BUILD-UP / PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Không có switch | f0103–f0120 frame rộng |
| 26:00–26:07 (s1560–s1567) | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Đổi vùng (bóng vào final-third Liverpool) | f0121–f0128 frame rộng; RD s1563: bóng không phân giải chắc → chỉ ghi presence |
| 26:08–26:35 (s1568–s1595) | (City BUILD-UP / PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Không có switch | f0129–f0156 frame rộng |
| 26:36–26:47 (s1596–s1607) | (City GOAL-SIDE SHAPE, Liverpool FINAL-THIRD PRESENCE) | Đổi vùng (bóng vào final-third City) | f0157–f0168 frame rộng; RD s1604 (§2) |
| 26:48–26:52 (s1608–s1612) | — (loại khỏi live state) | Không áp dụng — cận cầu thủ đỏ phản ứng + graphic FA Cup | f0169–f0173 cận/graphic |
| 26:53–27:00 (s1613–s1620) | (City GOAL-SIDE SHAPE, Liverpool FINAL-THIRD PRESENCE) | Không có switch — bóng căng ngang vòng cấm s1619, GK đổ người s1620 (xem §2) | f0174–f0181 (góc sau cầu môn); RD s1619 BLANK |
| 27:01–27:06 (s1621–s1626) | — (loại khỏi live state) | Không áp dụng — **replay** pha duel trước cơ hội (đỏ #7 vs xanh #20 ở f0182; xanh #16 vs đỏ #38/#22 ở f0184) + GK đổ người (f0187) | f0182–f0187 cận (replay) |
| 27:07–27:12 (s1627–s1632) | — (loại khỏi live state) | Không áp dụng — cận HLV Liverpool (bench) + cận cầu thủ phản ứng + graphic FA Cup | f0188–f0193 cận/graphic |
| 27:13–27:19 (s1633–s1639) | CHƯA PHÂN LOẠI ĐƯỢC (lãnh thổ giữa sân) | Không ghi switch | f0194–f0200 frame rộng |
| 27:20–27:30 (s1640–s1650) | — (loại khỏi live state) | Không áp dụng — cận trọng tài + khán đài/CĐV | f0201–f0211 cận |
| 27:31–27:36 (s1651–s1656) | CHƯA PHÂN LOẠI ĐƯỢC (lãnh thổ giữa sân, đội hình thưa — có thể sau dừng trận, nguyên nhân BLANK) | Không ghi switch — không thấy restart hay đổi quyền trong frame rộng | f0212–f0217 frame rộng |
| 27:37 (s1657) | — (loại khỏi live state) | Không áp dụng — graphic FA Cup | f0218 graphic |
| 27:38–27:59 (s1658–s1679) | (City BUILD-UP / PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Không có switch; s1678–s1679 bóng hướng final-third Liverpool | f0219–f0240 frame rộng |
| 28:00–28:02 (s1680–s1682) | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Đổi vùng (bóng vào final-third Liverpool) | f0241–f0243 frame rộng |
| 28:03–28:06 (s1683–s1686) | (City MID-BLOCK, Liverpool BUILD-UP) | Restart: việt vị — trọng tài biên giơ cờ (cận, f0244–f0247) → đá phạt cho Liverpool → BUILD-UP Liverpool (luật 2) | f0244–f0247 cận trọng tài biên |
| 28:07–28:25 (s1687–s1705) | — (loại khỏi live state) | Không áp dụng — cận cầu thủ đỏ + khán đài/CĐV (19 giây) | f0248–f0266 cận |
| 28:26–28:39 (s1706–s1719) | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Đổi vùng (bóng vào final-third Liverpool) | f0267–f0280 frame rộng |
| 28:40–28:49 (s1720–s1729) | — (loại khỏi live state) | Không áp dụng — cận khán đài/ghế khán giả | f0281–f0290 cận |
| 28:50–29:03 (s1730–s1743) | (City PROGRESSION → FINAL-THIRD PRESENCE s1740–s1743, Liverpool GOAL-SIDE SHAPE) | Đổi vùng (bóng vào final-third Liverpool) | f0291–f0304 frame rộng |
| 29:04–29:08 (s1744–s1748) | — (loại khỏi live state) | Không áp dụng — cận cầu thủ xanh + graphic FA Cup | f0305–f0309 cận/graphic |
| 29:09–29:21 (s1749–s1761) | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Không có switch | f0310–f0322 frame rộng; RD s1756 (§2) |
| 29:22–29:26 (s1762–s1766) | (City SET-PIECE — phạt góc, Liverpool GOAL-SIDE SHAPE trong vòng cấm) | Restart: phạt góc cho City (bóng đặt ở góc, xanh #10 đứng đá, f0323–f0327) | f0323–f0327 cận góc sân |
| 29:27–29:43 (s1767–s1783) | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Không có switch (sau góc, City vẫn ở final-third) | f0328–f0344 frame rộng; RD s1780: bóng không phân giải chắc → chỉ ghi presence |
| 29:44–29:46 (s1784–s1786) | — (loại khỏi live state) | Không áp dụng — cận cầu thủ đỏ giơ tay chỉ hướng (gesture N1, không phải trigger, không phải switch) | f0345–f0347 cận |
| 29:47–30:29 (s1787–s1829) | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Không có switch; cú sút của City ~s1818–s1823 chỉ thấy qua replay sau (xem §2) | f0348–f0390 frame rộng; RD s1820 (§2) |
| 30:30–30:34 (s1830–s1834) | (City MID-BLOCK, Liverpool BUILD-UP) | Restart: ném biên cho Liverpool (cận đỏ cầm bóng, f0391–f0395) → BUILD-UP Liverpool (luật 2) | f0391–f0395 cận |
| 30:35 (s1835) | — (loại khỏi live state) | Không áp dụng — graphic FA Cup | f0396 graphic |
| 30:36–30:44 (s1836–s1844) | — (loại khỏi live state) | Không áp dụng — **replay** cú sút của City + GK Liverpool #25 đổ người cản phá (f0405) | f0397–f0405 cận (replay) |
| 30:45 (s1845) | — (loại khỏi live state) | Không áp dụng — graphic FA Cup | f0406 graphic |
| 30:46–31:34 (s1846–s1894) | (City BUILD-UP / PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Không có switch | f0407–f0455 frame rộng |
| 31:35–31:47 (s1895–s1907) | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Đổi vùng (bóng vào final-third Liverpool); E1 là duel trong state này, không phải switch | f0456–f0468 frame rộng; RD s1903 (§2) |
| 31:48–31:55 (s1908–s1915) | (City BUILD-UP / PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Đổi vùng (bóng về giữa sân) | f0469–f0476 frame rộng |
| 31:56–32:01 (s1916–s1921) | — (một phần loại khỏi live state) | s1916–s1919: cận sát biên, xanh #11 với bóng (live-tight, f0477–f0480); s1920: cận cầu thủ xanh (loại); s1921: graphic FA Cup (loại) | f0477–f0482 cận/graphic |
| 32:02–32:12 (s1922–s1932) | (City PROGRESSION — biên, Liverpool T5-ỨNG VIÊN) | Không phải switch state đội chắc chắn — E2 là duel cận trong progression (live/replay chưa xác lập, xem §5 UV-1) | f0483–f0493 cận |
| 32:13–32:38 (s1933–s1958) | (City FINAL-THIRD PRESENCE s1933–s1944 rồi PROGRESSION, Liverpool GOAL-SIDE SHAPE → MID-BLOCK) | Đổi vùng (bóng ra/vào final-third) | f0494–f0519 frame rộng |
| 32:39–32:47 (s1959–s1967) | — (loại khỏi live state) | Không áp dụng — cận cầu thủ đỏ (lưng áo "WIRTZ 7" đọc được) + HLV Liverpool (bench) | f0520–f0528 cận |
| 32:48–33:13 (s1968–s1993) | (City GOAL-SIDE SHAPE s1988–s1993, Liverpool FINAL-THIRD PRESENCE) / trước đó (City BUILD-UP, Liverpool MID-BLOCK) | Đổi vùng (bóng vào final-third City s1988+); pha phạm lỗi ~s1992–s1993 (thời điểm chính xác BLANK, không phân giải chắc ở frame rộng) | f0529–f0554 frame rộng |
| 33:14–33:23 (s1994–s2003) | — (loại khỏi live state) | Không áp dụng — cận cầu thủ đỏ (lưng áo "KERKEZ 6") appeal + trọng tài rút thẻ vàng (f0557) + cầu thủ đi bộ + graphic FA Cup | f0555–f0564 cận/graphic |
| 33:24–33:29 (s2004–s2009) | — (loại khỏi live state) | Không áp dụng — **replay** pha phạm lỗi trên không (đỏ vs xanh #16, f0566; xanh #20 "BERNARDO 20" ở f0566) | f0565–f0570 cận (replay) |
| 33:30–33:38 (s2010–s2018) | — (loại khỏi live state) | Không áp dụng — graphic FA Cup + cận cầu thủ xanh | f0571–f0579 cận/graphic |
| 33:39–33:46 (s2019–s2026) | (City MID-BLOCK, Liverpool BUILD-UP) | Restart: ném biên cho Liverpool (cận đỏ cầm bóng, f0580–f0587) → BUILD-UP Liverpool (luật 2) | f0580–f0587 cận |
| 33:47–33:59 (s2027–s2039) | (City BUILD-UP / PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Không có switch | f0588–f0600 frame rộng |
| 34:00–34:05 (s2040–s2045) | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Đổi vùng (bóng vào final-third Liverpool); 1v1 thoáng qua ở s2042 (f0603) chỉ 1 frame, không đủ chuỗi để catalog episode | f0601–f0606 frame rộng |
| 34:06–34:23 (s2046–s2063) | (City BUILD-UP / PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Không có switch | f0607–f0624 frame rộng |
| 34:24–34:48 (s2064–s2088) | (City BUILD-UP — bị ép ở 1/3 cuối sân mình, Liverpool HIGH PRESENCE) | Đổi vùng (bóng về 1/3 cuối sân City); E3 là duel rộng trong state này, không phải switch; 1 đỏ nằm sân s2071 (f0632, nguyên nhân BLANK, không thấy còi dừng trong s2072–s2076) | f0625–f0649 frame rộng; RD s2067 (§2) |
| 34:49–34:59 (s2089–s2099) | (City BUILD-UP / PROGRESSION, Liverpool MID-BLOCK CONTAINMENT) | Đổi vùng (bóng về giữa sân) | f0650–f0660 frame rộng |
| 35:00–35:19 (s2100–s2119) | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Đổi vùng (bóng vào final-third Liverpool, duy trì 20 giây) | f0661–f0680 frame rộng; RD s2108/s2114 (§2) |
| 35:20–35:39 (s2120–s2139) | — (loại khỏi live state) | Không áp dụng — cận cầu thủ xanh + khán đài/CĐV + HLV City (bench) (20 giây) | f0681–f0700 cận |
| 35:40–35:47 (s2140–s2147) | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Không có switch | f0701–f0708 frame rộng (góc cao sau cầu môn); RD s2144 (§2) |
| 35:48–35:49 (s2148–s2149) | (City SET-PIECE — phạt góc, Liverpool GOAL-SIDE SHAPE trong vòng cấm) | Restart: phạt góc cho City (bóng đặt ở góc, xanh #10 đứng đá, f0709–f0710) | f0709–f0710 cận góc sân |
| 35:50–35:53 (s2150–s2153) | — (loại khỏi live state) | Không áp dụng — cận HLV City (bench) | f0711–f0714 cận |
| 35:54–36:00 (s2154–s2160) | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Không có switch (sau góc, City vẫn ở final-third; kết quả góc = BLANK) | f0715–f0721 frame rộng |

Cutaway/graphic/replay loại khỏi live state trong đoạn (tổng ≈161 giây): s1509–s1513 (5s), s1539–s1541 (3s), s1608–s1612 (5s), s1621–s1626 replay (6s), s1627–s1632 (6s), s1640–s1650 (11s), s1657 (1s), s1683–s1686 (4s), s1687–s1705 (19s), s1720–s1729 (10s), s1744–s1748 (5s), s1784–s1786 (3s), s1830–s1835 (6s, gồm throw-in cận + graphic), s1836–s1844 replay (9s), s1845 (1s), s1920–s1921 (2s), s1959–s1967 (9s), s1994–s2003 (10s), s2004–s2009 replay (6s), s2010–s2018 (9s), s2019–s2026 (8s, throw-in cận), s2120–s2139 (20s), s2150–s2153 (4s). Live ≈560 giây.

## 4. Tổng kết đếm

- **Episode live catalog được: 3** (E1, E2, E3) — E1 "chưa xếp" (gần T3), E2 **T5 (ứng viên)**, E3 "chưa xếp" (ứng viên T2 ở mức rộng).
- **Mã T có case:** T5 = 1 ứng viên (E2, chưa xác nhận live). T1 = 0, T2 = 0 (1 ứng viên ở mức frame rộng: E3), T3 = 0 (1 ca gần-T3: E1), T4 = 0, T6 = 0.
- Press-out/swarm (T6) = 0 trong ~560 giây live; clamp (2 người kẹp 1 carrier) = 1 ứng viên duy nhất (E2, chờ quyết), 0 ca đã xác nhận live.
- Rest defence: City khi Liverpool tấn công: RD-(a) ~4–5 (+GK), RD-(b) ~1–2 (s1474, s1604); Liverpool khi City tấn công: RD-(a) ~4–6 (+GK), RD-(b) ~2–3 (s1756, s1903, s2108, s2114, s2144) — tất cả ở thời điểm presence, không phải thời điểm sút đã chứng minh (đoạn không có cú sút nào có frame live phân giải chắc).
- Cú sút: 0 cú sút có frame live phân giải chắc trong đoạn. 1 cú sút của City chỉ thấy qua replay (GK #25 cản phá, s1844). 1 lần GK City đổ người s1620 sau bóng căng ngang s1619 — sút/căng ngang chưa chứng minh.
- Thẻ vàng: 1 (trọng tài rút thẻ ở s1996, f0557, sau pha phạm lỗi trên không ~s1992–s1993; cầu thủ nhận thẻ = BLANK — frame cận chỉ thấy trọng tài giơ thẻ, không thấy rõ người nhận trong cùng frame).

## 5. Ứng viên mâu thuẫn (chờ quyết — KHÔNG tự lật phán quyết cũ)

### UV-1 — Ứng viên T5 live đầu tiên (E2, s1923–s1929) — MÂU THUẪN với phán quyết T5 = 0 của pass 1 + P2-4 NẾU được xác nhận là live

- **Nội dung:** f0485–f0487 (3 frame cận liên tiếp): carrier City #10 có bóng dưới chân; **2 áo đỏ cùng áp sát** — đỏ #8 (lưng áo đọc được "SZOBOSZLAI 8") sau lưng/bên carrier + đỏ #2 (lưng áo đọc được "GOMEZ 2") trước mặt-bên carrier; cả hai trong ~1–2 thân người. Trước đó f0484 (s1923): bóng lỏng, cả hai đỏ cùng hội tụ về bóng. Sau đó f0488 (s1927): bóng lỏng; f0489–f0490 (s1928–s1929): xanh #11 lấy bóng và mang dọc biên.
- **Vì sao là ứng viên mâu thuẫn:** nếu tính sự kiện này là live, nó đủ ngưỡng T5 của P2-4 §2.2 ("2 hậu vệ cùng áp sát một carrier trong cùng frame/frame kề") — trong khi phán quyết đã chốt là **T5 = 0 ca trong toàn bộ pass 1 + P2-4**. Seg-01 cũng đã ghi 1 ứng viên T5 (UV-1) nhưng chỉ trong replay.
- **Bằng chứng ủng hộ live:** chuỗi cận liên tục 11 frame (s1922–s1932) không có graphic xen giữa; frame rộng ngay sau đó s1933–s1934 (f0494–f0495) cho thấy bóng với xanh #11 ở cùng biên, nối tiếp trực tiếp chuỗi cận — không có mâu thuẫn thời gian như UV-1 của seg-01 (ở đó tường phạt đã lập xong chỉ ~2 giây sau pha phạm lỗi trong replay).
- **Bằng chứng chống lại live (chưa loại trừ được replay):** chuỗi cận đi ngay sau graphic sting "Emirates FA Cup" ở s1921 — cùng loại sting đi trước cả 2 replay đã xác nhận trong đoạn này (s1836–1844 sau sting s1835; s2004–2009 sau sting s2003). Tuy nhiên sting này cũng đi trước nhiều lần trở lại live rộng trong đoạn (s1658 sau sting s1657; s1749 sau sting s1748), nên sting một mình không chứng minh được replay.
- **Quyết định:** ghi E2 là **T5 (ứng viên)** trong catalog §1 và là **ỨNG VIÊN MÂU THUẪN chờ ba/QC quyết** ở đây — **KHÔNG tự lật phán quyết T5 = 0**, không ghi thành ca T5 đã xác nhận. Cần QC độc lập xác nhận live/replay (vd đối chiếu vị trí bóng/cầu thủ ở frame rộng s1915 và s1933 với chuỗi cận) trước khi đếm vào tổng T5 của trận.

### UV-2 — Duel 2 đỏ quanh carrier xanh trong REPLAY s1621–s1625 (yếu — không đủ chuẩn T5)

- **Nội dung:** f0182 (replay): đỏ #7 (lưng áo đọc được "WIRTZ 7") áp sát carrier xanh #20 có bóng; f0184 (replay): xanh #16 có bóng, đỏ #38 đứng sát bên trái + đỏ #22 đứng phía trên-phải (cách ~2 thân người). Hai frame này có thể là 2 khoảnh khắc khác nhau trong cùng một đoạn replay montage, không phải một chuỗi liên tục — không xác lập được 2 đỏ cùng áp sát 1 carrier trong cùng frame/frame kề.
- **Vì sao chỉ ghi nhận, không tính:** (a) đây là replay, loại khỏi live state theo luật brief; (b) ngay cả trong replay, f0182 và f0184 không chứng minh được tính đồng thời (có thể là 2 pha khác nhau); (c) ở f0184, đỏ #22 đứng xa carrier hơn (~2 thân người) và không rõ có tham gia kẹp hay chỉ đứng xem. Ghi ở đây để QC sau này khỏi tưởng đã bỏ sót, **không tính là ứng viên T5**.

### UV-3 — Không có mâu thuẫn nào khác

- Kiểm tra các phán quyết đã chốt: carrier W4 là #22 / presser KHÔNG gán Khusanov (t≈2395–2405, ngoài đoạn); W5 là "chạy song song rồi tách ra" (ngoài đoạn); cử chỉ t≈5110 là của City (ngoài đoạn); possession ở t=3720 là BLANK (ngoài đoạn); nhãn W7 vẫn chờ ba (không tự quyết); peak 1380/2180/4030 đều KHÔNG phải cú sút đã chứng minh (ngoài đoạn — lưu ý: peak 1380 nằm NGOÀI đoạn này, 1380 < 1440). **Không có frame nào trong đoạn 1440–2160 thuộc các mốc đã phân xử trên, nên không phát sinh bằng chứng ngược cho phán quyết nào trong số đó.**
- Gesture đỏ giơ tay chỉ hướng ở s1785 (f0346): ghi nhận là gesture (N1 — gesture không phải trigger), không đi kèm press nào sau đó; không mâu thuẫn với N1.
- Lưu ý: đỏ #22 xuất hiện trong replay f0184 (s1623) — đây KHÔNG phải carrier W4 (chuỗi cận t≈2398–2402, ngoài đoạn); không dùng frame này để gán hay sửa phán quyết W4.

## 6. BLANK / không đếm được — danh sách chốt

1. Nguyên nhân trigger của cả 3 episode (E1–E3) = BLANK (không cửa sổ nào cho thấy khoảnh khắc press bắt đầu đáp lại một tín hiệu nhận diện được).
2. Khoảng cách presser–carrier bằng mét = BLANK toàn đoạn (không hiệu chuẩn được qua mốc sân ở 360p/1fps; chỉ ghi định tính "sát người / jockey / giữ khoảng").
3. Tốc độ đóng (m/s) = BLANK toàn đoạn (không trích 5fps — xem đầu file; 1fps không đo tốc độ).
4. T1 = 0; T2 đủ chuẩn = 0 (1 ứng viên ở mức rộng: E3); T3 đủ chuẩn = 0 (1 ca gần-T3: E1); T4 đủ chuẩn = 0; T5 đã xác nhận live = 0 (1 ứng viên: E2/UV-1); T6 = 0.
5. Possession từng đường chuyền = BLANK (bóng không phân giải chắc ở đa số frame rộng; chỉ ghi lãnh thổ + đổi quyền ở mức quan sát được).
6. RD-(a)/(b) tại s1527 = BLANK (bóng không phân giải chắc); tại s1619 = BLANK (góc sau cầu môn); tại thời điểm sút của City ~s1818–s1823 = BLANK (không có frame live phân giải chắc khoảnh khắc sút; RD s1820 chỉ là presence, tin cậy thấp).
7. Tỉ số thật tại mỗi thời điểm, phút trận, vị trí giờ nghỉ = UNKNOWN. Lý do chuyển phase nhóm tỉ số + thời gian = BLANK cho mọi switch.
8. Tên cầu thủ: KHÔNG gán tên nào mới từ trí nhớ (chỉ ghi chữ + số đọc được trực tiếp trên lưng áo trong frame: "WIRTZ 7", "SZOBOSZLAI 8", "GOMEZ 2", "KERKEZ 6", "BERNARDO 20", "DOKU 11"; không nối các chữ này vào episode live ngoài frame đã đọc).
9. Nguyên nhân 1 đỏ nằm sân s2071 (f0632) = BLANK (không thấy phạm lỗi/thẻ/còi dừng trong frame rộng s2071–s2076).
10. Kết quả phạt góc City s1763–s1766 và s2148–s2149 = BLANK ở mức chi tiết (không sút/cản phá nào phân giải được sau góc; play về giữa sân/final-third ở các frame sau).
11. Kết quả đá phạt sau việt vị s1539–s1541 và s1683–s1686, sau thẻ vàng s1996, và sau ném biên s1830–s1834 / s2019–s2026 = BLANK ở mức đường chuyền (chỉ biết đội được hưởng theo luật restart).
12. Cầu thủ nhận thẻ vàng s1996 = BLANK (frame cận f0557 chỉ thấy trọng tài giơ thẻ, không thấy rõ người nhận trong cùng frame; replay f0565–f0570 cho thấy pha phạm lỗi trên không nhưng không đọc được số áo của cầu thủ đỏ phạm lỗi).
13. Thời điểm chính xác của cú sút City dẫn tới pha cản phá của GK #25 (replay s1844) = BLANK (chỉ biết trong khoảng s1814–s1823 từ frame rộng; không có frame live nào phân giải chắc).
14. Khoảng giữa các lát cắt cutaway = chưa quan sát (đặc biệt s1687–s1705 19 giây, s2120–s2139 20 giây) — không nối các lát cắt thành một pha bóng hay một chuỗi nguyên nhân.
15. Class file 61 cho từng đường chuyền = BLANK; flag file 54 = BLANK (video không cho expectation/xG/xGoT/denominator nào).
16. Shape số (3-2-5, 2-2-6, 4-4-2...) = UNKNOWN — chỉ ghi dàn đều / goal-side / mid-block ở mức mô tả visible.
17. Ai giao bóng sau các lần GK phát bóng và sau đá phạt/góc/ném biên = BLANK ở mức đường chuyền (chỉ biết đội được hưởng theo luật restart).
18. Sút hay căng ngang ở pha bóng Liverpool s1619–s1620 = BLANK (bóng thấy được đang di chuyển ngang vòng cấm ở f0180 nhưng không phân giải chắc ý đồ/kết quả chạm bóng).
