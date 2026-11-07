☐ Not done — hạng mục pass 2, chưa qua LAP-10X, chưa audit theo vòng, chưa QC độc lập, không ghi green_bug_free.

# P2-4 — Catalog pressing trigger (pass 2, City–Liverpool)

- Nguồn: video `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, KHÔNG scorebug live, KHÔNG đồng hồ). Mọi mốc đều là thời gian video, KHÔNG quy phút trận.
- Sự thật nền giữ nguyên từ cycle 8h: 4 bàn City t≈2286, t≈2806, t≈3155, t≈3586; tỉ số chung cuộc UNKNOWN; bàn Liverpool KHÔNG QUAN SÁT ĐƯỢC ≠ Liverpool không ghi bàn; scorer bàn 3 HIGH-theo-ăn-mừng (#42 SEMENYO) nhưng CHƯA frame-proven. Mọi quyết định ở CLOSING cycle 8h §4/§5 vẫn thuộc về ba — file này KHÔNG tự quyết thay.
- Phương pháp: ffmpeg tách 1fps, 9 cửa sổ = 109 frame, lưu ở `pass2-P2-4/frames/` (neg300: f300–f310; w2-900: f900–f905; app1500: f1500–f1510; back2395: f2395–f2405; chase3000: f3000–f3005; neg5100: f5100–f5110; neg5395: f5395–f5405; scan620: f620–f640; scan4700: f4700–f4720; tên file = giây video danh nghĩa, seek nhanh, dung sai ±1–3s). 9 sheet tổng hợp (`sheet-*.jpg`) + đọc full-res 4 frame chốt (f1501, f2400, f638, f4712).
- Frame cutaway (HLV, cận mặt, cận lưng áo GK) loại ra khỏi live state; stat board quảng cáo KHÔNG phải dữ liệu trận đấu.
- Đọc kèm: CYCLE pass 2 (`../CYCLE.md`), file P2-2/P2-3 (cùng quy ước tên frame), file chiến thuật P2-2 (`../tactics/tactics-pass2-P2-2.md`), CLOSING cycle 8h (`../../cycle-city-liv-8h-2026-11-03/CLOSING.md` §2–§5), vòng 05 (`../../cycle-city-liv-8h-2026-11-03/vong-05/`, nguyên liệu chính: điểm âm + tiền trạng thái, gesture không tính là trigger, press-jump count).
- File chiến thuật mới cho P2-4: CHƯA CÓ — trong `tactics/` chỉ có file P2-2, không có file nào cho P2-4 tới cuối hạng mục này. Vì vậy catalog này đối chiếu nhãn file 34 / L2 / L4 / L9 / L14 từ cycle 8h và file chiến thuật P2-2, không bịa nội dung chiến thuật mới.

## 0. Kết luận đọc trước — catalog này là catalog HÀNH VI, chưa phải catalog NGUYÊN NHÂN

Đây là phát hiện trung tâm của P2-4, phải đọc trước khi dùng bảng §1:

- **Ngưỡng ĐẾM hành vi press thì đặt được** (bao nhiêu frame, mấy người, rời cụm hay không, hướng nào) — vì hành vi nhìn thấy được trong frame.
- **Ngưỡng NGUYÊN NHÂN trigger thì KHÔNG đặt được ca nào** — vì không có cửa sổ nào cho thấy một pha press BẮT ĐẦU để đáp lại một tín hiệu nhận diện được (chạm bóng hỏng, chuyền về, kẹt biên, quay lưng nhận bóng...). Bóng ở 360p/1fps không phân giải chắc trong đa số frame rộng, nên "cái gì đã kích hoạt pha press" = chưa quan sát cho mọi loại, kể cả các loại có hành vi rõ.
- Hệ quả cho engine: module pressing KHÔNG được suy ngược "thấy approach → chắc chắn có trigger X". Catalog dưới đây ghi rõ từng loại: hành vi + ngưỡng đếm + ca + nguyên nhân trigger (luôn là "chưa quan sát" cho tới khi có clip liên tục + bóng phân giải được).
- **Tỉ số/nguyên nhân suy từ tỉ số đều cấm:** tỉ số thật và phút trận đều UNKNOWN trong toàn bộ file này, nên mọi mục tư duy (§5) chỉ ghi game-state = "tỉ số UNKNOWN + vị trí sân + loại tình huống quan sát được". CẤM viết "vì đang dẫn/thua nên...".

## 1. Bảng catalog — 3 loại có ngưỡng đếm, 3 loại thiếu ca, 3 loại trừ

### 1.1 Loại có ngưỡng đếm (≥1 ca quan sát được trong frame tự tách)

| Mã | Loại hành vi press | Ngưỡng đếm (định nghĩa áp dụng) | Ca trong P2-4 (frame tự tách) | Nguyên nhân trigger |
|---|---|---|---|---|
| T1 | SINGLE-SIDE APPROACH — 1 hậu vệ tiếp cận cụm/carrier từ một phía, phần còn lại của đội giữ shape | 1 hậu vệ ở gần cụm đối phương trong ≥2 frame rộng liên tiếp, theo một hướng duy nhất; clamp (2 người kẹp) = 0; khoảng cách mét = BLANK (không đo chắc ở 360p) | 1 episode: Liverpool approach ở f1500–f1502 (app1500), sau đó lùi về goal-side khi City tiến lên (f1504–f1508). Đối chiếu: vòng 07 đoạn A (cùng cửa sổ, khớp); vòng 01 bàn 4: 1 presser side-approach tại frame sút t3585 (ca ở thời điểm sút, không phải episode approach) | Chưa quan sát (bóng không phân giải chắc ở f1500–f1502; không thấy tín hiệu khởi phát) |
| T2 | BACK-PRESSURE PURSUIT — 1 presser bám sau lưng/bên carrier trong pha 1v1 carry | Presser sát sau lưng/bên carrier trong ≥3 frame cận liên tiếp; dispossession trong chuỗi = 0 mới ghi "survival"; presser thứ hai kẹp = 0; kết cục cuối = UNKNOWN nếu chuỗi kết thúc do cắt cảnh | 1 episode: City presser bám carrier Liverpool 2x qua 5 frame cận f2398–f2402 (back2395), dispossession = 0, survival ≥5 frame. Đối chiếu: vòng 07 đoạn B (cùng cửa sổ, khớp); mẫu thứ ba cho L4 sau OP-4 Dalot và W4-gốc (theo CLOSING §2.3) | Chưa quan sát (không thấy pha bắt đầu bám — chuỗi cận bắt đầu khi presser đã ở sau lưng; carrier nhận bóng từ đâu = BLANK) |
| T3 | GOAL-SIDE APPROACH — hậu vệ đã đứng phía goal-side khép vào carrier, KHÔNG rời cụm/block | Hậu vệ xuất phát từ vị trí goal-side (giữa bóng và cầu môn mình), khép gần carrier trong khi cụm vẫn nén goal-side; press-out count = 0 (không ai rời cụm lên cao); phân biệt với T1 ở điểm xuất phát (trong cụm vs ngoài cụm) | 3 episode: City khép vào carrier đỏ ở f904–f905 (w2-900, cụm vẫn nén gần arc); City khép gần vùng arc ở f638 (scan620, Liverpool tấn công cầu môn City, GK xanh lá trong cầu môn); Liverpool khép gần vùng arc ở f4712 (scan4700, City tấn công cầu môn Liverpool). Đối chiếu: vòng 06 đoạn A (cùng cửa sổ 900, khớp) | Chưa quan sát (không thấy tín hiệu khiến hậu vệ khép vào — có thể là carrier tiến vào arc, nhưng "tiến vào arc" chỉ là lãnh thổ, không phải tín hiệu trigger đã chứng minh) |

### 1.2 Loại thiếu ca (ngưỡng định nghĩa được, nhưng KHÔNG có ca đủ chuẩn)

| Mã | Loại | Ngưỡng cần để ghi ca đủ chuẩn | Tình trạng ca | Thiếu cái gì |
|---|---|---|---|---|
| T4 | TRANSITION CHASE — đuổi từ sau trong chuyển trạng thái | Đủ cả 3 điều kiện (vòng 08 S1): (a) carrier xác định được (bóng phân giải chắc gần chân), (b) chaser cùng hướng qua ≥2 frame, (c) chaser đang thu hẹp khoảng cách | 0 ca đủ chuẩn trong frame tự tách P2-4. 1 ca ỨNG VIÊN: tư thế giống chase ở f3004–f3005 (chase3000, 2 frame cùng hướng, bóng + carrier không phân giải chắc — chỉ đủ điều kiện (b) ở mức tư thế). Dossier W5 (bóng biên phải, đỏ sprint đuổi City) và bàn 4 (chaser → side approach) là ca dossier, không phải ca frame-proven trong P2-4 | Thiếu (a) + (c): bóng không phân giải chắc, khoảng cách mét không đo được → không ghi episode |
| T5 | COORDINATED PRESS / CLAMP — 2+ presser cùng kẹp một carrier (file 34: coordinated = 2+ presser trong 5m) | 2 hậu vệ cùng áp sát một carrier trong cùng frame/frame kề; ngưỡng 5m cần đo mét | 0 ca quan sát được trong toàn bộ pass 1 + P2-4. Các lần đếm clamp đều = 0: app1500 (0), back2395 (presser thứ hai = 0), các frame sút bàn 1/bàn 4 (≤1 presser), scan620/scan4700 (không có cặp kẹp nào phân giải rõ) | Thiếu cả ca lẫn khả năng đo: ngưỡng 5m KHÔNG đo được ở 360p/1fps → định nghĩa coordinated phải giữ ở mức định tính ("2 người cùng kẹp") cho tới khi có nguồn đo mét |
| T6 | PRESS-OUT / PRESS-JUMP / SWARM — cầu thủ rời cụm/block lao lên press cao, hoặc nhiều presser cùng lao vào vùng bóng | 1 cầu thủ rời khỏi cụm shape của đội mình để lao lên áp sát carrier (press-jump count, vòng 05 S2); swarm = nhiều presser cùng lúc | 0 ca trong mọi cửa sổ âm tính (xem §2): press-jump count = 0 ở 8 cửa sổ âm tính của P2-4 + các cửa sổ pass 1 (vòng 05: 0/11; vòng 06A: 0/6; vòng 06B: 0/11; vòng 08B: 0/11; P2-3: 0 swarm trong 7 cửa sổ). Đây là loại "chỉ có ca âm tính" — ngưỡng đếm đã rõ, nhưng không có ca dương để gắn nguyên nhân trigger | Thiếu ca dương: không biết điều kiện nào (nếu có) làm một cầu thủ rời cụm trong trận này — mọi bối cảnh đã thử (bóng về giữa sân, bóng ở arc, bóng ở final-third) đều KHÔNG bật press-out |

### 1.3 Loại trừ — KHÔNG được tính là trigger (quy tắc giữ nguyên, có thêm ca P2-4)

| Mã | Cái bị loại | Bằng chứng P2-4 | Quy tắc |
|---|---|---|---|
| N1 | GESTURE — giơ tay / giang tay / chắp tay | f306 (neg300, mức sheet): cầu thủ đỏ giữa sân giơ một tay, sau đó cụm đỏ vẫn containment, không ai lao lên — khớp vòng 05 f0007 (≈306). Đối chiếu vòng 06: gesture t≈5110 là của City (màu áo xanh), không phải Liverpool như dossier — actor ghi theo màu áo frame | Gesture KHÔNG tính là pressing trigger (vòng 05 S2 giữ nguyên). Không suy nội dung gesture (appeal / tín hiệu đồng đội đều = UNKNOWN) |
| N2 | PRESENCE — chỉ vì bóng ở final-third / gần arc mà gọi là press | f638 (scan620) + f4712 (scan4700): bóng ở vùng arc/final-third nhưng hàng thủ chỉ goal-side shape + T3 khép nhẹ, không có press-out nào | Presence ≠ press. Ghi presence ở mức lãnh thổ, không suy thành episode press |
| N3 | CROWD-NOISE PEAK — peak tiếng ồn ≠ trigger/sút | Kế thừa P2-3 §3.4: cả 3 peak 1380/2180/4030 đều không phải cú sút đã chứng minh (presence + dừng trận) | Không dùng peak làm mẫu tìm trigger; peak chỉ là gợi ý cửa sổ, phải có frame press mới ghi episode |

## 2. Cửa sổ âm tính — bằng chứng cho T6 (press-out = 0)

| Cửa sổ | Video t | Frame live | Đội không press-out | Bối cảnh (để thấy trigger đã "thử" mà không bật) |
|---|---|---|---|---|
| neg300 (vòng 05 kiểm chứng lại) | 300–310 | 11 rộng | Liverpool (đỏ) | City BUILD-UP giữa sân phía Liverpool, bóng dịch ngang/về giữa sân; cụm đỏ goal-side, dịch theo bóng thành khối |
| w2-900 (vòng 06A kiểm chứng lại) | 900–905 | 6 rộng | City (xanh nhạt) | Liverpool PROBING ở mép arc cầu môn City; cụm xanh nén goal-side, chỉ có T3 khép nhẹ |
| neg5100 (vòng 06B kiểm chứng lại) | 5100–5110 | 11 rộng | Cả hai đội | Dàn đều hai phía vạch giữa sân, không cụm nén goal-side nào, không cầu môn nào lọt frame — không có pressing có tổ chức nào phân giải rõ |
| neg5395 (vòng 08B kiểm chứng lại) | 5395–5405 | 11 rộng | City (xanh nhạt) | City DEEP COMPACT BLOCK sát vòng cấm/arc suốt 11 frame, không lần nào cả cụm rời block |
| scan620 (quét mù mới) | 620–640 | 21 rộng | Cả hai đội ở mức swarm | Giữa sân → final-third hai đầu sân (f638: Liverpool tấn công cầu môn City); chỉ có goal-side shape + T3, không swarm |
| scan4700 (quét mù mới) | 4700–4720 | 19 rộng (+ 2 cận GK loại ra) | Cả hai đội ở mức swarm | Tấn công về cầu môn Liverpool (f4712: City ở arc, Liverpool goal-side); chỉ có goal-side shape + T3, không swarm |

Tổng frame P2-4: 109 frame (102 live: 90 rộng + 12 cận live 1v1/duel; 7 cutaway loại ra: f1509–f1510 HLV, f2403–f2405 cận lưng áo/mặt, f4715–f4716 cận GK). Press-jump count trong 90 frame rộng = 0. Đây là mẫu âm tính lớn nhất từ trước tới nay cho T6 trong một hạng mục — nhưng vẫn chỉ là "0 trong các cửa sổ đã xem", không phải "0 trong cả trận".

## 3. Diễn biến theo giây video (chỉ ghi điều thấy trong frame tự tách)

### 3.1 neg300 — containment giữ nguyên 11 giây (kiểm chứng lại vòng 05)

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 300–302 | Góc rộng live: vòng tròn giữa sân ở mép dưới-trái, mép vòng cấm ở mép phải frame. City xanh nhạt dàn rộng ngang; Liverpool đỏ ở phía goal-side (phải, gần cầu môn hơn) so với cụm City | f300–f302 + sheet |
| 303–305 | Camera lia trái theo bóng; cụm hai đội dịch trái cùng nhau. Không cầu thủ đỏ nào rời cụm lao ra áp sát có tổ chức | f303–f305 + sheet |
| 306 | Cầu thủ đỏ giữa sân giơ một tay (mức sheet; khớp cử chỉ f0007 của vòng 05). Sau cử chỉ này không có press nào theo sau trong các frame tiếp theo | f306 + sheet |
| 307–310 | Vạch giữa sân + vòng tròn giữa sân lọt frame ở f310; bóng gần cầu thủ City phía trên-trái frame; Liverpool đỏ vẫn goal-side. Kết thúc không sút, không bóng vào vòng cấm, không restart | f307–f310 + sheet |

- Cặp state suốt 300–310: (City BUILD-UP, Liverpool MID-BLOCK CONTAINMENT) — khớp vòng 05, không switch. City đo từ chính City (giữ bóng, dàn rộng, di chuyển ngang/về giữa sân); Liverpool đo từ chính Liverpool (goal-side, dịch thành cụm, 0 lần rời cụm).

### 3.2 w2-900 — block nén + T3 khép nhẹ (kiểm chứng lại vòng 06 đoạn A)

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 900–902 | Góc rộng live: cầu môn ở góc trên-trái, bóng gần biên dọc dưới-trái, 1 đỏ + 1 xanh tranh chấp gần bóng; cụm xanh goal-side, không ai lao ra press cao. Bóng dịch vào trong, tới mép arc ở f902; cụm xanh nén lại phía goal-side | f900–f902 + sheet |
| 903 | Gần arc có 1 cầu thủ nằm sân (màu áo không phân giải chắc ở 360p); 1 đỏ + 1 xanh đứng sát đó. Nguyên nhân nằm sân = UNKNOWN; không thấy thẻ, không thấy restart trong frame này | f903 + sheet |
| 904–905 | Bóng ở giữa-phải frame gần 1 cầu thủ đỏ; 1 cầu thủ xanh áp sát từ phía goal-side (T3 — xuất phát goal-side, cụm vẫn nén gần arc, không dâng lên). Cầu môn ra ngoài frame trái ở f905. Kết thúc không sút, không bóng vào vòng cấm chắc chắn, không restart | f904–f905 + sheet |

- Cặp state: (Liverpool FINAL-THIRD PROBING, City COMPACT BLOCK) — khớp vòng 06; press-out count đoạn này = 0.

### 3.3 app1500 — T1 approach rồi lùi về goal-side (kiểm chứng lại vòng 07 đoạn A)

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 1500–1502 | Góc rộng live: vòng tròn giữa sân ở giữa frame; xanh nhạt dàn quanh vòng tròn và hai phía, đỏ xen kẽ. Cầu thủ đỏ ở gần cụm xanh phía trung tâm (f1501 full-res: đỏ đứng gần cụm xanh quanh vòng tròn giữa sân, bóng không phân giải chắc) — approach một phía, clamp = 0 | f1500–f1502 + full-res f1501 |
| 1503–1508 | Camera lia theo hướng cầu môn trái-trên; arc + cầu môn trái lọt frame từ f1504; cụm xanh tiến gần arc, cầu thủ đỏ lùi dần về phía goal-side; hình áo xanh lá nhỏ gần đường cầu môn trái (ghi ở mức "hình áo xanh lá gần cầu môn", chưa xác nhận là GK). Không sút, không bóng vào vòng cấm chắc chắn | f1503–f1508 + sheet |
| 1509–1510 | CUTAWAY: cận cảnh mặt HLV (board "LIVERPOOL" phía sau) — loại ra, không trích state. State hai đội sau cutaway = UNKNOWN | f1509–f1510 + sheet |

- Cặp state suốt frame rộng 1500–1508: (City PROGRESSION, Liverpool SINGLE-SIDE PRESS APPROACH → GOAL-SIDE RETREAT). Lưu ý: nhãn approach chỉ đúng cho f1500–f1502; từ f1504 trở đi hành vi quan sát được là lùi về goal-side, không còn approach — ghi hai lát cắt, không ghi một nhãn duy nhất cho cả cửa sổ (bài học vòng 06 W7).
- Tư duy (§5.1): approach rồi lùi cho thấy approach ở đây KHÔNG phải cam kết press — nó là bước thăm dò giữ khoảng cách, chuẩn bị cho việc lùi về shape khi đối phương tiến lên.

### 3.4 back2395 — T2 back-pressure 5 frame (kiểm chứng lại vòng 07 đoạn B)

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 2395–2397 | Góc rộng live: giữa sân, hai đội dàn đều; chưa thấy 1v1 cận | f2395–f2397 + sheet |
| 2398–2402 | Cận live 1v1: carrier Liverpool tóc vàng (số hai chữ số đầu 2 — "2x", xem players) mang bóng, presser City sát sau lưng/bên qua 5 frame liên tiếp; bóng trước chân carrier, mặt sân rõ. f2400 full-res: lưng áo carrier đọc dạng "22" ở frame này — NHƯNG tranh chấp 22-vs-23 ở CLOSING §4.6 vẫn mở, file này KHÔNG dùng frame này để chốt số áo, giữ "2x". Dispossession trong chuỗi = 0; presser thứ hai = 0; kết cục cuối = UNKNOWN (chuỗi kết thúc do cắt cảnh) | f2398–f2402 + full-res f2400 |
| 2403–2405 | CUTAWAY: lưng áo "KHUSANOV 45" (f2403) + cận cảnh mặt (f2404–f2405) — loại ra khỏi state trận đấu. KHÔNG kết luận cầu thủ cutaway là presser ở chuỗi cận (quy tắc vòng 07). Outcome cuối của pha 1v1 (chuyền/sút/phạm lỗi/tiếp tục carry) = UNKNOWN | f2403–f2405 + sheet |

- Cặp state chuỗi cận: (Liverpool BACK-PRESSURE CARRY, City BACK-PRESSURE DEFENDING) — khớp vòng 07; đây là ca T2 duy nhất đủ chuẩn cận trong P2-4.

### 3.5 chase3000 — ứng viên T4, không đủ chuẩn episode

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 3000–3003 | Góc rộng live: vòng tròn giữa sân ở giữa frame, hai đội dàn đều quanh đó; không có cặp đuổi nào phân giải rõ | f3000–f3003 + sheet |
| 3004–3005 | Tư thế giống chase ở dưới frame: đỏ nghiêng người trước + xanh nhạt ngay sau (f3004), rồi xanh nhạt trước-trái + đỏ sau-phải trong tư thế sprint (f3005). Bóng + carrier không phân giải chắc ở cả hai frame; khoảng cách mét = BLANK | f3004–f3005 + sheet |

- Kết luận: chỉ ghi flag ứng viên "chase-like posture (2 frame cùng hướng)". KHÔNG ghi TRANSITION CHASE đã xác nhận — vi phạm tiêu chí vòng 08 S1 nếu ghi (thiếu điều kiện (a) carrier xác định + (c) thu hẹp khoảng cách đo được).

### 3.6 neg5100 — dàn đều giữa sân, không press có tổ chức (kiểm chứng lại vòng 06 đoạn B)

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 5100–5110 | Góc rộng live suốt 11 frame: vòng tròn giữa sân chiếm phần lớn frame; đỏ và xanh dàn đều hai phía vạch giữa sân; không cụm nén goal-side nào, không cầu môn nào lọt frame, không có pressing có tổ chức nào phân giải rõ. Gesture t≈5110: trong cửa sổ này không có frame nào cho thấy cầu thủ Liverpool giang tay — khớp kết luận vòng 06/CLOSING §4.3 (actor giang tay ở t≈5110 là City, không phải Liverpool; cửa sổ này không dùng để xác nhận lại actor đó, chỉ ghi không thấy gesture Liverpool nào) | f5100–f5110 + sheet |

- Cặp state: CHƯA PHÂN LOẠI ĐƯỢC (bóng không phân giải chắc, không cầu môn hoàn chỉnh trong frame) — giữ nguyên kỷ luật vòng 06, không ép POSSESSION RECYCLE (ứng viên có tranh chấp về ngưỡng, CLOSING §4.5).

### 3.7 neg5395 — deep block giữ nguyên 11 giây (kiểm chứng lại vòng 08 đoạn B)

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 5395–5405 | Góc rộng live suốt 11 frame: cụm xanh nhạt goal-side gần vòng cấm/arc, không lần nào cả cụm rời block press lên cao; tắc bóng phân giải chắc = 0; không sút, không bàn, không restart | f5395–f5405 + sheet |

- Cặp state: (Liverpool FINAL-THIRD PRESENCE — mức lãnh thổ, City DEEP COMPACT BLOCK) — khớp vòng 08; press-out count = 0; độ sâu (sát vòng cấm) sâu hơn block ở w2-900 (mép arc).

### 3.8 scan620 — quét mù: giữa sân → final-third hai đầu, không swarm

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 620–631 | Góc rộng live: hai đội dàn đều khu vực giữa sân, camera lia theo bóng; không có cặp press nào phân giải rõ ở mức sheet | f620–f631 + sheet |
| 632–637 | Vùng bóng về vòng tròn giữa sân rồi tiến về final-third; các cặp đỏ–xanh ở gần nhau nhưng không có swarm (nhiều presser cùng lao vào vùng bóng) nào | f632–f637 + sheet |
| 638 | Full-res: Liverpool tấn công cầu môn City (trái-trên, GK áo xanh lá trong cầu môn, board Emirates sau cầu môn); cụm đỏ ở vùng arc, cầu thủ xanh goal-side + 1 xanh khép gần vùng arc (T3); trọng tài áo đen gần đó. Không có frame nào trong cửa sổ cho thấy 2 xanh cùng kẹp 1 đỏ | f638 full-res |
| 639–640 | Live rộng final-third tiếp tục; không sút nào phân giải chắc, không ăn mừng, không restart | f639–f640 + sheet |

- Cặp state tại f638: (Liverpool FINAL-THIRD PRESENCE — mức lãnh thổ, City GOAL-SIDE SHAPE + T3). Cửa sổ này là ca mới cho T3 (không phải kiểm chứng lại vòng cũ) — nhưng vẫn là presence, không phải episode press-out.

### 3.9 scan4700 — quét mù: tấn công về cầu môn Liverpool, không swarm; 2 cận GK loại ra

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 4700–4711 | Góc rộng live: bóng di chuyển về phía cầu môn Liverpool (phải-trên, board Emirates/OKX sau cầu môn); hai đội dàn đều rồi cụm dần về final-third; không swarm nào | f4700–f4711 + sheet |
| 4712 | Full-res: City tấn công cầu môn Liverpool (phải-trên); GK trong cầu môn (màu áo không đọc chắc ở frame này); cụm đỏ goal-side quanh arc, 1 đỏ khép gần vùng arc (T3); cụm xanh ở arc và phía xa. Không có cặp kẹp 2 đỏ–1 xanh nào phân giải rõ | f4712 full-res |
| 4713–4714 | Live rộng final-third tiếp tục; không sút nào phân giải chắc | f4713–f4714 + sheet |
| 4715–4716 | CẬN GK: cầu thủ áo xanh lá, đeo găng tay, đứng trước lưới (2 frame cận) — loại ra khỏi live state (không action, không đối thủ trong frame). Không dùng 2 frame này để gán GK cho f4712 (GK ở f4712 ghi riêng, màu áo không đọc chắc) | f4715–f4716 + sheet |
| 4717–4720 | Live rộng trở lại: giữa sân, hai đội dàn đều; không swarm, không sút | f4717–f4720 + sheet |

- Cặp state tại f4712: (City FINAL-THIRD PRESENCE — mức lãnh thổ, Liverpool GOAL-SIDE SHAPE + T3). Giống scan620: ca mới cho T3, không phải press-out.

## 4. Tổng kết catalog — đếm ca (đếm từ frame, không cộng dồn suy luận)

| Loại | Ca đủ chuẩn (P2-4) | Ca âm tính / thiếu | Ca từ pass 1 đối chiếu (không đếm lại thành ca P2-4) |
|---|---|---|---|
| T1 single-side approach | 1 episode (f1500–f1502) | — | Vòng 07A (cùng cửa sổ); vòng 01 frame sút (1 presser, khác loại moment) |
| T2 back-pressure pursuit | 1 episode, ≥5 frame (f2398–f2402) | — | Vòng 07B (cùng cửa sổ); OP-4/W4-gốc theo CLOSING |
| T3 goal-side approach | 3 episode (f904–f905, f638, f4712) | — | Vòng 06A (cùng cửa sổ 900) |
| T4 transition chase | 0 | 1 ứng viên (f3004–f3005) | Vòng 08A (cùng cửa sổ, ứng viên); dossier W5 + bàn 4 (chưa frame-proven ở P2-4) |
| T5 coordinated/clamp | 0 | 0 ca dương trong mọi cửa sổ đã xem (pass 1 + P2-4) | — (không có ca nào để đối chiếu) |
| T6 press-out/swarm | 0 | 0 trong 90 frame rộng P2-4 + 0 ở mọi cửa sổ âm tính pass 1 | P2-3: 0 swarm trong 7 cửa sổ; tactics P2-2: City không press có tổ chức sau bàn (khớp phụ, không phải kiểm chứng lại) |
| N1 gesture | 0 lần gesture → press | 1 ca gesture không bật press (f306) | Vòng 05/06/08 (quy tắc giữ nguyên) |

**Phát hiện quan trọng nhất của P2-4 (ghi cho CLOSING-pass2):** trong trận này, đội không cầm bóng press bằng 3 hành vi "giữ cự ly" (T1 approach rồi lùi, T2 bám sau lưng, T3 khép từ goal-side) — và KHÔNG có một ca nào rời cụm lao lên press cao (T6 = 0) hay kẹp 2 người (T5 = 0) trong 102 frame live của P2-4 cộng toàn bộ pass 1. Press-out và coordinated press là hai loại trigger mà catalog này chỉ định nghĩa được ngưỡng đếm, chưa có ca dương nào để gắn nguyên nhân — engine nào sinh press-out/swarm như phản ứng mặc định khi mất bóng sẽ sinh hành vi KHÔNG có trong mẫu trận thật này.

## 5. Tầng tư duy cầu thủ (luật ba chốt 2026-11-03 — perception → game-state → style → intent → action → consequence)

Mỗi mục ghi đủ 6 tầng; game-state luôn ghi rõ phần UNKNOWN (tỉ số, phút trận) để không suy động cơ từ tỉ số giả định. "Style" chỉ là style đọc được từ shape/restart trong frame, không phải triết lý HLV.

### 5.1 T1 — cầu thủ Liverpool approach ở f1500–f1502 rồi lùi về goal-side (f1504–f1508)

- Perception: đỏ ở gần cụm xanh quanh vòng tròn giữa sân (f1501 full-res), sau đó đỏ ở phía goal-side khi xanh tiến về arc trái-trên (f1504–f1508).
- Game-state: City triển khai từ giữa sân lên; tỉ số UNKNOWN; phút trận UNKNOWN; quân số ngoài frame = UNKNOWN; bóng không phân giải chắc.
- Style: pressing thăm dò giữ cự ly — không phải swarm, không phải block tĩnh từ đầu (approach trước, lùi sau).
- Intent: ở mức vai trò — tiếp cận để gây sức ép nhẹ / đọc hướng triển khai của City, chuẩn bị lùi về shape nếu City vượt qua (không ghi "muốn cướp bóng ngay" vì không có động tác tắc bóng nào).
- Action: di chuyển về phía cụm City (f1500–f1502) rồi di chuyển ngược về goal-side (f1504–f1508).
- Consequence: City tiến tới mép arc mà không bị tắc bóng nào trong cửa sổ; approach không chuyển thành press-out hay clamp — bước tiếp theo mà approach chuẩn bị là RETREAT về shape, không phải TACKLE. Đây là tư duy nhiều bước: approach là bước 1 để đo, retreat là bước 2 khi đo xong.

### 5.2 T2 — presser City bám sau lưng carrier Liverpool 2x (f2398–f2402)

- Perception: presser xanh sát sau lưng/bên carrier đỏ qua 5 frame cận; bóng trước chân carrier; không có presser thứ hai.
- Game-state: pha 1v1 carry; tỉ số UNKNOWN; vị trí sân: khu vực giữa sân→hướng tấn công (hướng chính xác = chưa xác định chắc từ cận cảnh); kết cục cuối = UNKNOWN (cắt cảnh).
- Style: back-pressure defending — bám sau lưng thay vì lao lên trước mặt (tránh bị vượt qua) hoặc bỏ vị trí đi kẹp.
- Intent: ở mức vai trò — giữ carrier trong tầm kiểm soát, chờ carrier mắc sai lầm (chạm bóng dài, quay lưng, hết đường) thay vì tự thắng bóng ngay; đồng thời ngăn carrier quay người đối mặt cầu môn.
- Action: bám sát sau lưng/bên, giữ cự ly 1 thân người qua 5 frame, không tắc bóng nào phân giải rõ.
- Consequence: carrier giữ bóng qua cả chuỗi (dispossession = 0) — back-pressure KHÔNG tự thắng bóng (khớp L4). Bước tiếp theo mà hành vi này chuẩn bị là TACKLE khi carrier lộ bóng hoặc PASS/CARRY tiếp của carrier khi hết sức ép — cả hai đều UNKNOWN vì cắt cảnh, không chọn một bên.

### 5.3 T3 — hậu vệ City khép từ goal-side ở f904–f905 (và f638, f4712)

- Perception: hậu vệ xanh đã đứng phía goal-side (giữa bóng và cầu môn mình), khép gần carrier đỏ trong khi cụm xanh vẫn nén gần arc.
- Game-state: đối phương probing/presence ở mép arc/final-third; tỉ số UNKNOWN; loại tình huống: open play (không phải restart).
- Style: containment trong block — khép vào nhưng không rời line; khác T1 ở điểm xuất phát (trong cụm, không phải từ ngoài cụm lao vào).
- Intent: thu hẹp không gian của carrier mà không phá shape — bảo vệ cầu môn là ưu tiên trên cướp bóng.
- Action: bước khép từ goal-side về phía carrier, giữ phía cầu môn sau lưng.
- Consequence: không có tắc bóng, không có sút nào sau đó trong cửa sổ (f904–f905 kết thúc ở biên frame; f638/f4712 tiếp tục là presence) — khép vào chuẩn bị cho bước tiếp theo là CHẶN ĐƯỜNG TIẾN (nếu carrier đi tiếp) hoặc LÙI LẠI LINE (nếu bóng chuyển hướng), không phải bước tiếp theo cố định nào cũng xảy ra.

### 5.4 T6 âm tính — cụm Liverpool containment ở f300–f310 (không press-out dù bóng dịch về giữa sân)

- Perception: cụm đỏ goal-side, dịch trái thành khối theo bóng suốt 11 frame; 1 cầu thủ đỏ giơ tay ở f306.
- Game-state: City BUILD-UP giữa sân phía Liverpool; tỉ số UNKNOWN; bóng dịch ngang/về giữa sân (hướng "dễ press" nếu theo trực giác — nhưng trực giác không phải bằng chứng).
- Style: MID-BLOCK CONTAINMENT — giữ khối, không cử người rời khối.
- Intent: ở mức vai trò — giữ shape và khoảng cách đội hình, chấp nhận cho City giữ bóng ở giữa sân thay vì phá khối để đuổi bóng.
- Action: dịch chuyển thành cụm theo bóng; KHÔNG có action rời cụm nào (press-jump = 0).
- Consequence: 10 giây trôi qua không có sút, không có bóng vào vòng cấm, không có restart — containment "thắng" ở mức giữ nguyên trạng thái, không phải ở mức cướp bóng. Bước tiếp theo mà containment chuẩn bị là ĐỢI City đưa bóng vào vùng nguy hiểm hơn (final-third) rồi mới chuyển sang block sâu — bước đó không xảy ra trong cửa sổ này (bóng không vào vòng cấm).

### 5.5 Nguyên tắc rút ra cho engine (không thành luật, chỉ là mapping)

- Engine phải có HAI tầng press riêng biệt: (a) tầng hành vi đếm được (T1/T2/T3 với ngưỡng frame/người/hướng như §1.1) và (b) tầng nguyên nhân trigger (hiện BLANK toàn bộ) — cấm gộp hai tầng thành một số "pressing intensity" duy nhất, vì (a) có mà (b) không có thì số đó là bịa.
- Khi engine sinh T6 (press-out) hay T5 (clamp), nó đang sinh hành vi ngoài mẫu trận này — phải ghi rõ đó là hành vi GIẢ ĐỊNH (simulation) chứ không phải hành vi học từ trận thật, cho tới khi có ca dương từ clip liên tục hoặc trận khác.

## 6. Đối chiếu chiến thuật P2-2 + CLOSING 8h

| Nguồn đối chiếu | Điểm khớp / khác | Ghi chú |
|---|---|---|
| tactics P2-2 §1.1: "City KHÔNG press có tổ chức trong bất kỳ cửa sổ nào sau khi ghi bàn" | KHỚP ở mức quan sát trong P2-4: không thấy pressing swarm của City trong bất kỳ frame rộng nào của 9 cửa sổ (chỉ thấy T3 khép nhẹ + goal-side shape). Nhưng P2-4 không đo press sau bàn — đây là khớp phụ, không phải kiểm chứng lại claim đó | Không nâng thành luật |
| CLOSING §2.1: "đội không cầm bóng có thể giữ shape mà KHÔNG press suốt một window" | KHỚP MẠNH, MỞ RỘNG MẪU: thêm 6 cửa sổ âm tính mới (neg300 kiểm chứng lại + neg5100/neg5395 kiểm chứng lại + scan620/scan4700 quét mù) vào 3 window pass 1 (W1, W2, W8). Pattern ứng viên giờ đứng trên 9+ cửa sổ, vẫn chưa phải luật (chưa có ca dương T6 để đối chiếu ngược) | Không ghi thành luật |
| CLOSING §2.2 bảng 4 bàn (presser/cover phía Liverpool) | GIỮ NGUYÊN, không sửa: P2-4 không bắt lại frame sút nào nên không đổi bất kỳ số nào (bàn 1: 0 cover; bàn 4: 1 presser + 0 cover; bàn 2: BLANK; bàn 3: kiểm chứng một phần) | Số Liverpool ≠ số City trong file này |
| CLOSING §3.1: đếm press-jump (vòng 05 S2) | ÁP DỤNG + TINH CHỈNH: press-jump chỉ đếm khi cầu thủ RỜI CỤM (T6); T1 approach từ ngoài cụm nhưng không rời shape đội mình theo nghĩa phá khối thì ghi riêng (T1), T3 khép từ trong cụm thì không đếm vào press-jump (xem params § bổ sung S2) | Tránh đếm trùng 3 loại thành một số |
| CLOSING §3.1: tiêu chí transition chase episode (vòng 08 S1) | GIỮ NGUYÊN 3 điều kiện; P2-4 áp dụng và cho kết quả 0 ca đủ chuẩn (ứng viên f3004–f3005 chỉ đủ 1/3) | Không hạ chuẩn để có ca |
| CLOSING §3.1: hướng presser (vòng 01 S4) | MỞ RỘNG: 3 hướng cũ (trước mặt / ngang / sau lưng) + phân biệt điểm xuất phát (ngoài cụm = T1, trong cụm goal-side = T3). Hướng "ngang" có ca mới là bàn 4 (vòng 01); hướng "sau lưng" có ca mới là T2 (f2398–f2402) | Xem params § bổ sung S6 |
| CLOSING §4/§5 (8 quyết định chờ ba) | KHÔNG TỰ QUYẾT mục nào: scorer bàn 3 vẫn HIGH-theo-ăn-mừng; CROSS vẫn BLANK; cử chỉ t=5110, carrier W4 "2x", RECYCLE/HOLD catalog, nhãn W7, clip liên tục, thông số bổ sung — tất cả vẫn chờ ba. Riêng carrier W4: frame f2400 của P2-4 đọc dạng "22" ở mức 1 frame, nhưng tranh chấp 22-vs-23 vẫn mở theo §4.6 nên file này KHÔNG dùng frame đó để chốt — giữ "2x" | File này chỉ thêm câu hỏi mới ở §7, không quyết thay |
| File 34 pressing (khung hiện có) | KHỚP ở mức solo/coordinated nhưng THIẾU: khung chưa phân biệt T1 vs T3 (cùng là "solo" nhưng điểm xuất phát khác nhau, hệ quả shape khác nhau) và chưa có ngưỡng frame cho back-pressure survival (≥3 frame cận đề xuất ở T2) | Xem params § bổ sung S2/S6 |

## 7. Câu hỏi mới nảy sinh (chuyển ba/dossier, KHÔNG tự quyết)

1. **Có mở clip liên tục để tìm nguyên nhân trigger không?** Catalog này chứng minh 1fps/360p đủ để đếm hành vi nhưng không đủ để thấy tín hiệu khởi phát (bóng không phân giải chắc, khoảnh khắc bắt đầu press rơi giữa 2 frame). Nếu ba đồng ý, pool clip liên tục cần thêm: quanh f1500–f1502 (T1 bắt đầu từ đâu), quanh f2398 (T2 bắt đầu bám từ khi nào), và một cửa sổ âm tính dài (ví dụ f300–f310) để xem có tín hiệu nào xuất hiện mà vẫn không bật press hay không.
2. **T5/T6 có đưa vào engine dưới dạng hành vi giả định không?** Coordinated press và press-out chưa có ca dương nào trong trận này. Nếu engine cần hai hành vi này cho gameplay, ba cần quyết: ghi rõ là hành vi GIẢ ĐỊNH (simulation, theo luật "bịa có logic" 2026-10-31) hay chờ ca dương từ trận khác. File này không tự chọn.
3. **Ngưỡng 5m của file 34 có giữ không?** Ở 360p/1fps không đo được mét, nên mọi claim "trong 5m" trong trận này đều không kiểm chứng được. Ba cần quyết: giữ ngưỡng 5m như định nghĩa lý thuyết (chờ nguồn đo tốt hơn) hay đổi sang ngưỡng định tính (số frame + số người + hướng) như catalog này đề xuất.

## 8. Giới hạn / không quan sát được (đọc kèm bảng §1)

1. **Nguyên nhân trigger của mọi loại = chưa quan sát.** Không có ca nào cho thấy tín hiệu khởi phát press.
2. **Khoảng cách presser–carrier bằng mét = BLANK toàn hạng mục** (kể cả T2: "sát sau lưng" chỉ là mức định tính "1 thân người", không phải số mét).
3. **Tốc độ chạy / sprint / walking share = BLANK** (frame tĩnh 1fps không đo tốc độ — theo vòng 08 S2).
4. **T5 coordinated = 0 ca; T6 press-out = 0 ca; T4 đủ chuẩn = 0 ca.** Ba loại này chỉ có định nghĩa + ca âm tính/ứng viên.
5. **Từng đường chuyền trong 9 cửa sổ: class file 61 = BLANK** (bóng không phân giải chắc ở frame rộng; không ép class).
6. **Flag file 54 cho mọi sự kiện: BLANK** (không có expectation/xG/xGoT/denominator từ video).
7. **Tỉ số thật tại mỗi thời điểm, phút trận, vị trí giờ nghỉ = UNKNOWN.**
8. **Tên cầu thủ: KHÔNG gán tên nào mới trong hạng mục này.** Carrier W4 giữ "2x"; mọi role khác ghi role + "số áo không đọc được" (xem players).
9. **Khoảng giữa các cửa sổ = chưa quan sát.** Không nối các cửa sổ thành một pha bóng hay một chuỗi nguyên nhân (đặc biệt không nối scan620/scan4700 với các bàn hay peak).
10. **GK dive/save = không đo trong hạng mục này** (2 cận GK ở f4715–f4716 là cutaway, loại ra; GK ở f638/f4712 chỉ ghi vị trí trong cầu môn, không ghi dive/save).

## 9. Đếm file (đếm bằng find, không bịa)

- Frame: 109 file .jpg 1fps (9 cửa sổ) + 9 sheet tổng hợp = 118 file trong `pass2-P2-4/frames/`.
- Báo cáo: 4 file .md trong `pass2-P2-4/` (file này + players + events + params).
- Tổng thư mục pass2-P2-4: 122 file. Không sửa CYCLE.md, pass2-P2-2/, pass2-P2-3/, bất kỳ file vòng pass 1 nào, và không viết CLOSING-pass2.md (P2-5 vẫn chưa xong).
