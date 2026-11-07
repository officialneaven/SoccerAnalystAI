# Chiến thuật pass 2 — P2-4: Catalog pressing-trigger (hành vi quan sát được)

- ☐ Not done — file chiến thuật của P2-4 chỉ, chưa qua LAP-10X, chưa qua audit theo vòng, chưa qua QC độc lập, không ghi green_bug_free.
- Nguồn video duy nhất: `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, KHÔNG scorebug, KHÔNG đồng hồ). Chỉ dùng thời gian video, KHÔNG quy phút trận. Tỉ số chung cuộc UNKNOWN; bàn Liverpool KHÔNG QUAN SÁT ĐƯỢC, không phải Liverpool không ghi bàn.
- Nguồn frame: hệ thống P2-4 (`../pass2-P2-4/`, 109 frame 1fps + 9 sheet, 9 cửa sổ: neg300 f300–f310, w2-900 f900–f905, app1500 f1500–f1510, back2395 f2395–f2405, chase3000 f3000–f3005, neg5100 f5100–f5110, neg5395 f5395–f5405, scan620 f620–f640, scan4700 f4700–f4720; tên file = giây video danh nghĩa, dung sai seek ±1–3s). File chiến thuật này KHÔNG tách frame mới, KHÔNG ghi đè frame cycle cũ — kiểm tra lại ở mức sheet của 3 cửa sổ (neg5100, app1500, chase3000) cho thấy không có bằng chứng ngược với 3 điểm đã phân xử ở §7.
- Đọc kèm: hệ thống P2-4 (`../pass2-P2-4/pass2-P2-4.md` + players + events + params), file chiến thuật P2-2 (`tactics-pass2-P2-2.md`), CLOSING-pass2 (`../CLOSING-pass2.md` §2.3, §5), FIXES-pass4 (`../../cycle-city-liv-pass4-2026-11-04/FIXES-pass4.md`), luật phase file 87 §7 (`../../../modern-football/87-phase-state-law.md`), vòng 05 cycle 8h (điểm âm + gesture).
- Luật chung: chỉ ghi điều thấy trong frame; cutaway (HLV, CĐV, cận cảnh mặt, replay, ăn mừng) loại ra khỏi state live; stat board quảng cáo không phải dữ liệu trận đấu. Mỗi đội ghi state từ dữ liệu của chính nó, cấm suy phủ định; cặp state hai đội luôn khác nhau; restart → BUILD-UP trước rồi mới switch (trong P2-4 không có restart nào quan sát được, nên luật restart không áp dụng vào cửa sổ nào ở đây — ghi rõ để khỏi suy ngược). Số áo chỉ ghi khi đọc chắc, không đọc được thì ghi role + "số áo không đọc được", KHÔNG đoán tên.
- Các quyết định đang chờ ba trong CLOSING-pass2 §5 và CLOSING 8h §4/§5: KHÔNG tự quyết thay trong file này. Scorer bàn 3 giữ HIGH-theo-ăn-mừng (#42 SEMENYO), chưa frame-proven. CROSS vẫn BLANK.

## 1. Tóm tắt — kết luận ghi trước để khỏi đọc lệch

1. **Trong trận này, đội không cầm bóng phòng ngự chủ yếu bằng GIỮ SHAPE, không phải bằng LAO LÊN PRESS.** 3 hành vi có ca quan sát được đều là hành vi "giữ cự ly": T1 approach một phía rồi lùi về goal-side, T2 bám sau lưng carrier, T3 khép vào từ phía goal-side trong khi cụm vẫn nén. Không có ca nào rời cụm lao lên press cao (T6 = 0) hay 2 người cùng kẹp một carrier (T5 = 0) trong 102 frame live của P2-4 cộng toàn bộ pass 1 đã xem.
2. **Đây là catalog HÀNH VI, chưa phải catalog NGUYÊN NHÂN.** Ngưỡng đếm hành vi thì đặt được (mấy người, mấy frame, hướng nào, rời cụm hay không). Nguyên nhân trigger thì BLANK cho mọi loại: không cửa sổ nào cho thấy một pha press BẮT ĐẦU để đáp lại một tín hiệu nhận diện được (chạm bóng hỏng, chuyền về, kẹt biên, quay lưng nhận bóng...). Bóng ở 360p/1fps không phân giải chắc trong đa số frame rộng, và khoảnh khắc khởi phát thường rơi giữa 2 frame. Vì vậy KHÔNG được viết "vì X nên press" cho bất kỳ loại nào trong file này.
3. **Gesture không phải trigger.** Cử chỉ giơ tay ở f306 (cầu thủ đỏ, neg300) không đi kèm press nào sau đó. Gesture t≈5110 đã phân xử là của City (áo xanh nhạt) — xem §7 — không phải của Liverpool, và cũng không được dùng làm bằng chứng trigger.
4. **Presence không phải press.** Bóng ở vùng arc/final-third (f638, f4712) chỉ cho ra goal-side shape + T3 khép nhẹ, không cho ra press-out hay swarm. Ghi presence ở mức lãnh thổ, không nâng thành episode press.
5. **Chiến thuật đọc được ở mức đội:** Liverpool ở giữa sân dùng containment dịch thành khối (neg300) và có lần approach thăm dò rồi rút (app1500); City ở final-third của mình dùng compact block (w2-900) và deep compact block (neg5395), khép từ goal-side chứ không dâng line. Hai đội đều "chờ" đối phương đưa bóng vào vùng nguy hiểm hơn thay vì phá shape để đuổi bóng sớm — nhưng "chờ" ở đây chỉ là mô tả hành vi giữ shape, không phải ý đồ đã chứng minh (ý đồ = BLANK nếu chỉ có shape).

## 2. Catalog — 3 loại có ca, 3 loại thiếu ca, 3 loại trừ

Ký hiệu: "episode" = chuỗi frame liên tiếp đủ ngưỡng đếm ở §2.1/§2.2. "Ứng viên" = chưa đủ ngưỡng, không ghi thành episode.

### 2.1 Loại có ngưỡng đếm và có ca

| Mã | Loại hành vi | Ngưỡng đếm áp dụng | Ca (frame hệ thống P2-4) | Nguyên nhân trigger |
|---|---|---|---|---|
| T1 | SINGLE-SIDE APPROACH — 1 hậu vệ tiếp cận cụm/carrier từ một phía, phần còn lại giữ shape | 1 hậu vệ ở gần cụm đối phương trong ≥2 frame rộng liên tiếp, theo một hướng duy nhất; clamp (2 người kẹp) = 0 | 1 episode: Liverpool approach ở f1500–f1502 (app1500), sau đó lùi về goal-side khi City tiến lên (f1504–f1508) | BLANK — bóng không phân giải chắc ở f1500–f1502; không thấy tín hiệu khởi phát |
| T2 | BACK-PRESSURE PURSUIT — 1 presser bám sau lưng/bên carrier trong pha 1v1 carry | Presser sát sau lưng/bên carrier trong ≥3 frame cận liên tiếp; dispossession trong chuỗi = 0 mới ghi "survival"; presser thứ hai kẹp = 0; kết cục cuối = UNKNOWN nếu chuỗi kết thúc do cắt cảnh | 1 episode: City presser bám carrier Liverpool #22 (chuỗi cận) qua 5 frame cận f2398–f2402 (back2395), dispossession = 0, survival ≥5 frame | BLANK — chuỗi cận bắt đầu khi presser đã ở sau lưng; carrier nhận bóng từ đâu = BLANK |
| T3 | GOAL-SIDE APPROACH — hậu vệ đã đứng phía goal-side khép vào carrier, KHÔNG rời cụm/block | Hậu vệ xuất phát từ vị trí goal-side (giữa bóng và cầu môn mình), khép gần carrier trong khi cụm vẫn nén goal-side; press-out count = 0; phân biệt với T1 ở điểm xuất phát (trong cụm vs ngoài cụm) | 3 episode: City khép vào carrier đỏ ở f904–f905 (w2-900, cụm vẫn nén gần arc); City khép gần vùng arc ở f638 (scan620, Liverpool tấn công cầu môn City); Liverpool khép gần vùng arc ở f4712 (scan4700, City tấn công cầu môn Liverpool) | BLANK — "carrier tiến vào arc" chỉ là lãnh thổ, không phải tín hiệu trigger đã chứng minh |

### 2.2 Loại thiếu ca (ngưỡng định nghĩa được, nhưng KHÔNG có ca đủ chuẩn)

| Mã | Loại | Ngưỡng cần để ghi ca đủ chuẩn | Tình trạng ca | Thiếu cái gì |
|---|---|---|---|---|
| T4 | TRANSITION CHASE — đuổi từ sau trong chuyển trạng thái | Đủ cả 3 điều kiện (vòng 08 S1): (a) carrier xác định được (bóng phân giải chắc gần chân), (b) chaser cùng hướng qua ≥2 frame, (c) chaser đang thu hẹp khoảng cách | 0 ca đủ chuẩn trong frame P2-4. 1 ca ỨNG VIÊN: tư thế giống chase ở f3004–f3005 (chase3000, chỉ đủ (b) ở mức tư thế; bóng + carrier không phân giải chắc, khoảng cách mét = BLANK) | Thiếu (a) + (c) |
| T5 | COORDINATED PRESS / CLAMP — 2+ presser cùng kẹp một carrier (file 34: coordinated = 2+ presser trong 5m) | 2 hậu vệ cùng áp sát một carrier trong cùng frame/frame kề; ngưỡng 5m cần đo mét | 0 ca quan sát được trong toàn bộ pass 1 + P2-4. Mọi lần đếm clamp đều = 0 | Thiếu cả ca lẫn khả năng đo: ngưỡng 5m KHÔNG đo được ở 360p/1fps → giữ ở mức định tính ("2 người cùng kẹp") cho tới khi có nguồn đo mét |
| T6 | PRESS-OUT / PRESS-JUMP / SWARM — cầu thủ rời cụm/block lao lên press cao, hoặc nhiều presser cùng lao vào vùng bóng | 1 cầu thủ rời khỏi cụm shape của đội mình để lao lên áp sát carrier (press-jump count, vòng 05 S2); swarm = nhiều presser cùng lúc | 0 ca trong mọi cửa sổ âm tính (§4): press-jump = 0 ở 90 frame rộng P2-4 + các cửa sổ pass 1 (vòng 05: 0/11; vòng 06A: 0/6; vòng 06B: 0/11; vòng 08B: 0/11; P2-3: 0 swarm trong 7 cửa sổ) | Thiếu ca dương: không biết điều kiện nào (nếu có) làm một cầu thủ rời cụm trong trận này — mọi bối cảnh đã thử (bóng về giữa sân, bóng ở arc, bóng ở final-third) đều KHÔNG bật press-out |

### 2.3 Loại trừ — KHÔNG được tính là trigger

| Mã | Cái bị loại | Bằng chứng P2-4 | Quy tắc |
|---|---|---|---|
| N1 | GESTURE — giơ tay / giang tay / chắp tay | f306 (neg300): cầu thủ đỏ giữa sân giơ một tay, sau đó cụm đỏ vẫn containment, không ai lao lên. Gesture t≈5110: actor đã phân xử là City (áo xanh nhạt), xem §7 — không phải Liverpool, và không dùng làm trigger | Gesture KHÔNG tính là pressing trigger (vòng 05 S2 giữ nguyên). Nội dung gesture (appeal / tín hiệu đồng đội) = UNKNOWN |
| N2 | PRESENCE — chỉ vì bóng ở final-third / gần arc mà gọi là press | f638 (scan620) + f4712 (scan4700): bóng ở vùng arc/final-third nhưng hàng thủ chỉ goal-side shape + T3 khép nhẹ, không press-out nào | Presence ≠ press. Ghi presence ở mức lãnh thổ, không suy thành episode press |
| N3 | CROWD-NOISE PEAK — peak tiếng ồn ≠ trigger/sút | Kế thừa P2-3 §3.4: cả 3 peak 1380/2180/4030 đều không phải cú sút đã chứng minh (presence + dừng trận) | Không dùng peak làm mẫu tìm trigger; peak chỉ là gợi ý cửa sổ, phải có frame press mới ghi episode |

## 3. Cặp state từng lát cắt + lý do chuyển phase (file 87 §7)

Ký hiệu: (state_City, state_Liverpool). "Lý do chuyển" ghi theo file 87 §7: restart / đổi quyền / đổi vùng / press không nổ-thất bại / tỉ số + thời gian. **Cột tỉ số + thời gian luôn là BLANK trong file này** — vì tỉ số thật và phút trận đều UNKNOWN trong trận này, và ví dụ 4-0 ở hiệp hai / 3-0 ở phút 80 chỉ là ví dụ, KHÔNG phải ngưỡng cứng, KHÔNG được gán vào trận City–Liverpool. Không switch nào trong §3 được giải thích bằng tỉ số + thời gian.

### 3.1 neg300 — Liverpool containment giữ nguyên 11 giây (kiểm chứng lại vòng 05)

| Lát cắt (video t) | Cặp state | Lý do chuyển (file 87 §7) | Bằng chứng frame |
|---|---|---|---|
| 300–310, không switch | (City BUILD-UP, Liverpool MID-BLOCK CONTAINMENT) | Không có switch — không ghi lý do chuyển. Hai điểm âm từ vòng 05 giữ nguyên: (a) bóng đổi vùng (phải → giữa) KHÔNG bật press; (b) City có người lùi sâu nhận bóng gần vòng tròn giữa sân KHÔNG bật press | f300–f310 + sheet-neg300 |
| 306 (behaviour trong lát cắt, không phải switch) | — (behaviour, không phải state đội) | Không áp dụng — gesture không phải switch, không phải trigger (N1) | f306 (mức sheet): cầu thủ đỏ giơ một tay; sau đó cụm đỏ vẫn containment |

- Đọc chiến thuật: đây là đoạn containment thuần túy nhất trong cycle tới nay ở mức giữa sân — Liverpool đã dàn containment từ trước, chấp nhận cho City giữ bóng ở giữa sân thay vì phá khối. "Chấp nhận" ở đây là mô tả hành vi (không rời khối), không phải ý đồ đã đọc được từ frame.

### 3.2 w2-900 — City compact block + T3 khép nhẹ (kiểm chứng lại vòng 06 đoạn A)

| Lát cắt (video t) | Cặp state | Lý do chuyển (file 87 §7) | Bằng chứng frame |
|---|---|---|---|
| 900–902 | (City COMPACT BLOCK, Liverpool FINAL-THIRD PROBING) | Không có switch trong lát cắt — probing từ biên/mép arc vào trong, cụm xanh nén lại phía goal-side theo bóng | f900–f902 + sheet |
| 903 | — (dừng lẻ, không đủ ghi state đội) | Không áp dụng — 1 cầu thủ nằm sân gần arc, màu áo không phân giải chắc, nguyên nhân UNKNOWN, không thẻ, không restart trong frame | f903 |
| 904–905, T3 xuất hiện trong cùng state | (City COMPACT BLOCK + T3, Liverpool FINAL-THIRD PROBING) | Không phải switch state đội — T3 là hành vi trong block, không phải chuyển sang press. Lý do khép vào = BLANK (không thấy tín hiệu khởi phát) | f904–f905: hậu vệ xanh từ goal-side khép gần carrier đỏ, cụm vẫn nén gần arc, không dâng lên |

### 3.3 app1500 — T1 approach rồi lùi về goal-side (kiểm chứng lại vòng 07 đoạn A)

| Lát cắt (video t) | Cặp state | Lý do chuyển (file 87 §7) | Bằng chứng frame |
|---|---|---|---|
| 1500–1502 | (City PROGRESSION, Liverpool SINGLE-SIDE PRESS APPROACH) | Switch vào approach: lý do = BLANK (không thấy tín hiệu khởi phát; bóng không phân giải chắc) | f1500–f1502, full-res f1501: đỏ gần cụm xanh quanh vòng tròn giữa sân, clamp = 0 |
| 1504–1508 | (City PROGRESSION, Liverpool GOAL-SIDE RETREAT) | Switch approach → retreat: lý do = đổi vùng (vùng bóng tiến về phía arc/cầu môn trái-trên) + press không nổ (không có tắc bóng nào trong cửa sổ; approach không chuyển thành press-out hay clamp). Tỉ số + thời gian = BLANK | f1504–f1508: arc + cầu môn trái lọt frame từ f1504; đỏ lùi dần về phía goal-side |
| 1509–1510 | — (loại khỏi live state) | Không áp dụng — cutaway cận cảnh mặt HLV (board "LIVERPOOL" phía sau) | f1509–f1510 |

- Đọc chiến thuật, quan trọng: **approach rồi lùi cho thấy approach ở đây KHÔNG phải cam kết press** — nó là bước thăm dò giữ khoảng cách, chuẩn bị cho việc lùi về shape khi đối phương tiến lên. Ghi hai lát cắt, không ghi một nhãn duy nhất cho cả cửa sổ (bài học vòng 06 W7).
- Hệ quả cho mẫu "càng gần cầu môn càng dễ approach" của vòng 05: T1 ở giữa sân là counter-example cho mẫu đơn giản "giữa sân = 0 tiếp cận" — approach có thể xuất hiện ở giữa sân, nên khoảng cách tới cầu môn một mình không đủ làm ngưỡng trigger. Ngưỡng thật (hướng mặt carrier? vị trí bóng theo chiều ngang? số người đã dâng?) vẫn BLANK.

### 3.4 back2395 — T2 back-pressure 5 frame (kiểm chứng lại vòng 07 đoạn B)

| Lát cắt (video t) | Cặp state | Lý do chuyển (file 87 §7) | Bằng chứng frame |
|---|---|---|---|
| 2395–2397 | CHƯA PHÂN LOẠI ĐƯỢC (ở mức chuyền) | Không ghi switch — live rộng giữa sân, hai đội dàn đều, chưa thấy 1v1 cận | f2395–f2397 + sheet |
| 2398–2402 | (City BACK-PRESSURE DEFENDING, Liverpool BACK-PRESSURE CARRY) | Switch vào cặp 1v1 này: lý do = BLANK (chuỗi cận bắt đầu khi presser đã ở sau lưng; carrier nhận bóng từ đâu = BLANK; không thấy khoảnh khắc bắt đầu bám) | f2398–f2402 cận live: carrier Liverpool #22 (chuỗi cận) mang bóng, presser City sát sau lưng/bên, dispossession = 0, presser thứ hai = 0 |
| 2403–2405 | — (loại khỏi live state) | Không áp dụng — cutaway lưng áo "KHUSANOV 45" (f2403) + cận mặt (f2404–f2405). KHÔNG gán cầu thủ cutaway làm presser của chuỗi cận (quy tắc vòng 07, xem §7) | f2403–f2405 |

- Đọc chiến thuật: back-pressure là cách phòng ngự 1v1 "không tự thắng bóng" — presser bám sau lưng để giữ carrier trong tầm kiểm soát, chờ carrier lộ bóng, thay vì lao lên trước mặt (dễ bị vượt qua) hay bỏ vị trí đi kẹp. Carrier giữ bóng qua cả chuỗi (dispossession = 0) khớp L4. Kết cục cuối = UNKNOWN vì cắt cảnh — không chọn "tackle tiếp theo" hay "carry tiếp" thay cho dữ liệu.

### 3.5 chase3000 — ứng viên T4, không đủ chuẩn episode

| Lát cắt (video t) | Cặp state | Lý do chuyển (file 87 §7) | Bằng chứng frame |
|---|---|---|---|
| 3000–3003 | CHƯA PHÂN LOẠI ĐƯỢC (bóng BLANK) | Không ghi switch — live rộng vòng tròn giữa sân, không cặp đuổi nào phân giải rõ | f3000–f3003 + sheet |
| 3004–3005 | — (flag ứng viên, không phải state đội) | Không áp dụng — chỉ ghi flag "chase-like posture (2 frame cùng hướng)"; KHÔNG ghi TRANSITION CHASE đã xác nhận (thiếu điều kiện (a) carrier xác định + (c) thu hẹp khoảng cách đo được, vòng 08 S1) | f3004–f3005: đỏ trước + xanh sau, rồi xanh trước-trái + đỏ sau-phải trong tư thế sprint; bóng + carrier không phân giải chắc |

- Phân biệt bắt buộc với dossier W5: W5 đã phân xử là **chạy song song rồi phân kỳ, KHÔNG phải transition chase** (FIXES-pass4 F2) — W5 không còn là bằng chứng chase, và ứng viên f3004–f3005 ở đây cũng không thay thế W5 thành ca chase. Chase vẫn là ứng viên chờ ca khác.

### 3.6 neg5100 — dàn đều giữa sân, không press có tổ chức (kiểm chứng lại vòng 06 đoạn B)

| Lát cắt (video t) | Cặp state | Lý do chuyển (file 87 §7) | Bằng chứng frame |
|---|---|---|---|
| 5100–5110, không switch | CHƯA PHÂN LOẠI ĐƯỢC (bóng không phân giải chắc, không cầu môn hoàn chỉnh trong frame) | Không ghi switch — giữ kỷ luật vòng 06, không ép POSSESSION RECYCLE (ứng viên có tranh chấp về ngưỡng, CLOSING-pass2 §5 mục 5, vẫn chờ ba) | f5100–f5110 + sheet-neg5100 (kiểm tra lại ở mức sheet: dàn đều hai phía vạch giữa sân, không cụm nén goal-side nào, không pressing có tổ chức nào phân giải rõ; không thấy gesture Liverpool nào trong cửa sổ) |

- Gesture t≈5110: xem §7 — actor đã phân xử là City (áo xanh nhạt), không phải Liverpool. Cửa sổ này không dùng để xác nhận lại actor đó, chỉ ghi không thấy gesture Liverpool nào.

### 3.7 neg5395 — City deep block giữ nguyên 11 giây (kiểm chứng lại vòng 08 đoạn B)

| Lát cắt (video t) | Cặp state | Lý do chuyển (file 87 §7) | Bằng chứng frame |
|---|---|---|---|
| 5395–5405, không switch | (City DEEP COMPACT BLOCK, Liverpool FINAL-THIRD PRESENCE — mức lãnh thổ) | Không có switch — block sâu hơn block ở w2-900 (sát vòng cấm thay vì mép arc), không lần nào cả cụm rời block | f5395–f5405: cụm xanh goal-side sát vòng cấm/arc suốt 11 frame, tắc bóng phân giải chắc = 0, press-out = 0 |

### 3.8 scan620 — quét mù: giữa sân → final-third hai đầu, không swarm (ca T3 mới)

| Lát cắt (video t) | Cặp state | Lý do chuyển (file 87 §7) | Bằng chứng frame |
|---|---|---|---|
| 620–637 | CHƯA PHÂN LOẠI ĐƯỢC ở mức chuyền (chỉ ghi lãnh thổ) | Không ghi switch — vùng bóng về vòng tròn giữa sân rồi tiến về final-third; các cặp đỏ–xanh gần nhau nhưng không swarm nào | f620–f637 + sheet |
| 638 | (City GOAL-SIDE SHAPE + T3, Liverpool FINAL-THIRD PRESENCE) | T3 xuất hiện trong shape, không phải switch state đội — lý do khép vào = BLANK | f638 full-res: Liverpool tấn công cầu môn City (trái-trên, GK áo xanh lá trong cầu môn); 1 xanh khép gần vùng arc; không có cặp kẹp 2 xanh–1 đỏ nào phân giải rõ |
| 639–640 | (City GOAL-SIDE SHAPE, Liverpool FINAL-THIRD PRESENCE) | Không có switch — live rộng final-third tiếp tục, không sút nào phân giải chắc, không ăn mừng, không restart | f639–f640 |

### 3.9 scan4700 — quét mù: tấn công về cầu môn Liverpool, không swarm (ca T3 mới)

| Lát cắt (video t) | Cặp state | Lý do chuyển (file 87 §7) | Bằng chứng frame |
|---|---|---|---|
| 4700–4711 | CHƯA PHÂN LOẠI ĐƯỢC ở mức chuyền (chỉ ghi lãnh thổ) | Không ghi switch — bóng về phía cầu môn Liverpool, cụm dần về final-third, không swarm nào | f4700–f4711 + sheet |
| 4712 | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE + T3) | T3 xuất hiện trong shape, không phải switch state đội — lý do khép vào = BLANK | f4712 full-res: City ở arc cầu môn Liverpool (phải-trên); 1 đỏ khép gần vùng arc; không có cặp kẹp 2 đỏ–1 xanh nào phân giải rõ |
| 4713–4714 | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Không có switch — live rộng final-third tiếp tục, không sút nào phân giải chắc | f4713–f4714 |
| 4715–4716 | — (loại khỏi live state) | Không áp dụng — cận GK áo xanh lá đeo găng tay trước lưới (2 frame cận, không đối thủ trong frame); không dùng để gán GK cho f4712 | f4715–f4716 |
| 4717–4720 | CHƯA PHÂN LOẠI ĐƯỢC (bóng BLANK ở mức chuyền) | Không ghi switch — live rộng trở lại giữa sân, không swarm, không sút | f4717–f4720 |

## 4. Cửa sổ âm tính — bằng chứng cho T6 (press-out = 0)

| Cửa sổ | Video t | Đội không press-out | Bối cảnh (để thấy trigger đã "thử" mà không bật) |
|---|---|---|---|
| neg300 | 300–310 | Liverpool (đỏ) | City BUILD-UP giữa sân phía Liverpool, bóng dịch ngang/về giữa sân; cụm đỏ goal-side, dịch theo bóng thành khối |
| w2-900 | 900–905 | City (xanh nhạt) | Liverpool PROBING ở mép arc cầu môn City; cụm xanh nén goal-side, chỉ có T3 khép nhẹ |
| neg5100 | 5100–5110 | Cả hai đội (ở mức press có tổ chức) | Dàn đều hai phía vạch giữa sân, không cụm nén goal-side nào, không cầu môn nào lọt frame |
| neg5395 | 5395–5405 | City (xanh nhạt) | City DEEP COMPACT BLOCK sát vòng cấm/arc suốt 11 frame, không lần nào cả cụm rời block |
| scan620 | 620–640 | Cả hai đội ở mức swarm | Giữa sân → final-third hai đầu sân (f638: Liverpool tấn công cầu môn City); chỉ có goal-side shape + T3, không swarm |
| scan4700 | 4700–4720 | Cả hai đội ở mức swarm | Tấn công về cầu môn Liverpool (f4712: City ở arc, Liverpool goal-side); chỉ có goal-side shape + T3, không swarm |

Tổng frame P2-4: 109 frame (102 live: 90 rộng + 12 cận live 1v1/duel; 7 cutaway loại ra: f1509–f1510 HLV, f2403–f2405 cận lưng áo/mặt, f4715–f4716 cận GK). Press-jump count trong 90 frame rộng = 0. Đây là mẫu âm tính lớn nhất từ trước tới nay cho T6 trong một hạng mục — nhưng vẫn chỉ là "0 trong các cửa sổ đã xem", không phải "0 trong cả trận".

## 5. Tầng tư duy cầu thủ (luật ba chốt 2026-11-03 — perception → game-state → style → intent → action → consequence)

Mỗi mục ghi đủ 6 tầng; game-state luôn ghi rõ phần UNKNOWN (tỉ số, phút trận) để không suy động cơ từ tỉ số giả định. "Style" chỉ là style đọc được từ shape/restart trong frame, không phải triết lý HLV. Lý do chuyển phase (file 87 §7) ghi trong từng mục; lý do tỉ số + thời gian luôn BLANK ở đây (xem §3 đầu).

### 5.1 T1 — cầu thủ Liverpool approach ở f1500–f1502 rồi lùi về goal-side (f1504–f1508)

- Perception: đỏ ở gần cụm xanh quanh vòng tròn giữa sân (f1501 full-res), sau đó đỏ ở phía goal-side khi xanh tiến về arc trái-trên (f1504–f1508).
- Game-state: City triển khai từ giữa sân lên; tỉ số UNKNOWN; phút trận UNKNOWN; quân số ngoài frame = UNKNOWN; bóng không phân giải chắc.
- Style: pressing thăm dò giữ cự ly — không phải swarm, không phải block tĩnh từ đầu (approach trước, lùi sau).
- Intent: ở mức vai trò — tiếp cận để gây sức ép nhẹ / đọc hướng triển khai của City, chuẩn bị lùi về shape nếu City vượt qua (không ghi "muốn cướp bóng ngay" vì không có động tác tắc bóng nào).
- Action: di chuyển về phía cụm City (f1500–f1502) rồi di chuyển ngược về goal-side (f1504–f1508).
- Consequence: City tiến tới mép arc mà không bị tắc bóng nào trong cửa sổ; approach không chuyển thành press-out hay clamp — bước tiếp theo mà approach chuẩn bị là RETREAT về shape, không phải TACKLE. Đây là tư duy nhiều bước: approach là bước 1 để đo, retreat là bước 2 khi đo xong. Lý do chuyển approach → retreat: đổi vùng + press không nổ (§3.3).

### 5.2 T2 — presser City bám sau lưng carrier Liverpool #22 chuỗi cận (f2398–f2402)

- Perception: presser xanh sát sau lưng/bên carrier đỏ qua 5 frame cận; bóng trước chân carrier; không có presser thứ hai.
- Game-state: pha 1v1 carry; tỉ số UNKNOWN; vị trí sân: khu vực giữa sân → hướng tấn công (hướng chính xác = chưa xác định chắc từ cận cảnh); kết cục cuối = UNKNOWN (cắt cảnh).
- Style: back-pressure defending — bám sau lưng thay vì lao lên trước mặt (tránh bị vượt qua) hoặc bỏ vị trí đi kẹp.
- Intent: ở mức vai trò — giữ carrier trong tầm kiểm soát, chờ carrier mắc sai lầm (chạm bóng dài, quay lưng, hết đường) thay vì tự thắng bóng ngay; đồng thời ngăn carrier quay người đối mặt cầu môn.
- Action: bám sát sau lưng/bên, giữ cự ly 1 thân người qua 5 frame, không tắc bóng nào phân giải rõ.
- Consequence: carrier giữ bóng qua cả chuỗi (dispossession = 0) — back-pressure KHÔNG tự thắng bóng (khớp L4). Bước tiếp theo mà hành vi này chuẩn bị là TACKLE khi carrier lộ bóng hoặc PASS/CARRY tiếp của carrier khi hết sức ép — cả hai đều UNKNOWN vì cắt cảnh, không chọn một bên. Lý do chuyển vào cặp 1v1 này = BLANK (§3.4).

### 5.3 T3 — hậu vệ khép từ goal-side (f904–f905, f638, f4712)

- Perception: hậu vệ đã đứng phía goal-side (giữa bóng và cầu môn mình), khép gần carrier trong khi cụm vẫn nén.
- Game-state: đối phương probing/presence ở mép arc/final-third; tỉ số UNKNOWN; loại tình huống: open play (không phải restart).
- Style: containment trong block — khép vào nhưng không rời line; khác T1 ở điểm xuất phát (trong cụm, không phải từ ngoài cụm lao vào).
- Intent: thu hẹp không gian của carrier mà không phá shape — bảo vệ cầu môn là ưu tiên trên cướp bóng.
- Action: bước khép từ goal-side về phía carrier, giữ phía cầu môn sau lưng.
- Consequence: không có tắc bóng, không có sút nào sau đó trong cửa sổ — khép vào chuẩn bị cho bước tiếp theo là CHẶN ĐƯỜNG TIẾN (nếu carrier đi tiếp) hoặc LÙI LẠI LINE (nếu bóng chuyển hướng), không phải bước tiếp theo cố định nào cũng xảy ra. Lý do khép vào = BLANK (§3.2, §3.8, §3.9).

### 5.4 T6 âm tính — cụm Liverpool containment ở f300–f310 (không press-out dù bóng dịch về giữa sân)

- Perception: cụm đỏ goal-side, dịch trái thành khối theo bóng suốt 11 frame; 1 cầu thủ đỏ giơ tay ở f306.
- Game-state: City BUILD-UP giữa sân phía Liverpool; tỉ số UNKNOWN; bóng dịch ngang/về giữa sân (hướng "dễ press" nếu theo trực giác — nhưng trực giác không phải bằng chứng).
- Style: MID-BLOCK CONTAINMENT — giữ khối, không cử người rời khối.
- Intent: ở mức vai trò — giữ shape và khoảng cách đội hình, chấp nhận cho City giữ bóng ở giữa sân thay vì phá khối để đuổi bóng.
- Action: dịch chuyển thành cụm theo bóng; KHÔNG có action rời cụm nào (press-jump = 0).
- Consequence: 10 giây trôi qua không có sút, không có bóng vào vòng cấm, không có restart — containment "thắng" ở mức giữ nguyên trạng thái, không phải ở mức cướp bóng. Bước tiếp theo mà containment chuẩn bị là ĐỢI City đưa bóng vào vùng nguy hiểm hơn (final-third) rồi mới chuyển sang block sâu — bước đó không xảy ra trong cửa sổ này (bóng không vào vòng cấm). Không có switch nên không ghi lý do chuyển.

### 5.5 Nguyên tắc rút ra cho chiến thuật (không thành luật, chỉ là mapping)

- Phải có HAI tầng press riêng biệt: (a) tầng hành vi đếm được (T1/T2/T3 với ngưỡng frame/người/hướng như §2) và (b) tầng nguyên nhân trigger (hiện BLANK toàn bộ) — cấm gộp hai tầng thành một số "pressing intensity" duy nhất, vì (a) có mà (b) không có thì số đó là bịa.
- Khi một mô hình chiến thuật sinh T6 (press-out) hay T5 (clamp) cho trận này, nó đang sinh hành vi ngoài mẫu trận này — phải ghi rõ đó là hành vi GIẢ ĐỊNH (simulation) chứ không phải hành vi học từ trận thật, cho tới khi có ca dương từ clip liên tục hoặc trận khác.

## 6. Đối chiếu chiến thuật P2-2 + CLOSING 8h + vòng 05

| Nguồn đối chiếu | Điểm khớp / khác | Ghi chú |
|---|---|---|
| tactics P2-2 §1.1: "City KHÔNG press có tổ chức trong bất kỳ cửa sổ nào sau khi ghi bàn" | KHỚP ở mức quan sát trong P2-4: không thấy pressing swarm của City trong bất kỳ frame rộng nào của 9 cửa sổ (chỉ thấy T3 khép nhẹ + goal-side shape). Nhưng P2-4 không đo press sau bàn — đây là khớp phụ, không phải kiểm chứng lại claim đó | Không nâng thành luật |
| CLOSING-pass2 §2.3: catalog P2-4 là catalog hành vi, chưa phải nguyên nhân | KHỚP HOÀN TOÀN — file chiến thuật này giữ nguyên phân biệt đó, và bổ sung cột lý do chuyển phase (§3) theo file 87 §7 | Không đổi kết luận hệ thống |
| CLOSING 8h §2.1: "đội không cầm bóng có thể giữ shape mà KHÔNG press suốt một window" | KHỚP MẠNH, MỞ RỘNG MẪU: thêm 6 cửa sổ âm tính (§4) vào 3 window pass 1 (W1, W2, W8). Pattern ứng viên giờ đứng trên 9+ cửa sổ, vẫn chưa phải luật (chưa có ca dương T6 để đối chiếu ngược) | Không ghi thành luật |
| Vòng 05 (W1): hai điểm âm — bóng đổi vùng không bật press, người lùi sâu nhận bóng không bật press | KHỚP + GIỮ NGUYÊN cho ngữ cảnh W1 (đầu trận, bóng ở sân nhà City, Liverpool containment đã ổn định). Hai ứng viên trigger này bị loại trừ CHO NGỮ CẢNH ĐÓ, không phải loại trừ toàn trận | Không suy ngược thành "hai tín hiệu này không bao giờ là trigger" |
| Vòng 05 mẫu ứng viên "càng gần cầu môn càng dễ approach" | BỊ PHÁ Ở DẠNG ĐƠN GIẢN bởi T1 ở giữa sân (f1500–f1502): approach xuất hiện ở giữa sân, nên khoảng cách tới cầu môn một mình không đủ làm ngưỡng trigger | Mẫu này cần sửa thành mẫu phức tạp hơn (hướng mặt carrier? vị trí bóng theo chiều ngang? số người đã dâng?) — tất cả vẫn BLANK, chờ ca mới |
| File 34 pressing (khung hiện có) | KHỚP ở mức solo/coordinated nhưng THIẾU: khung chưa phân biệt T1 vs T3 (cùng là "solo" nhưng điểm xuất phát khác nhau, hệ quả shape khác nhau) và chưa có ngưỡng frame cho back-pressure survival (≥3 frame cận đề xuất ở T2) | Xem params § bổ sung |
| CLOSING-pass2 §5 (16 quyết định chờ ba) | KHÔNG TỰ QUYẾT mục nào — xem §8 | File này chỉ thêm câu hỏi mới ở §8, không quyết thay |

## 7. Điểm đã phân xử — giữ nguyên, kiểm tra lại không thấy mâu thuẫn mới

Ba điểm dưới đây đã phân xử, file này KHÔNG làm lại, KHÔNG tự sửa ngược. Kiểm tra lại ở mức sheet của 3 cửa sổ (neg5100, app1500, chase3000) trong hạng mục này không cho bằng chứng ngược điểm nào — chi tiết kiểm tra ghi ở từng dòng, không phải kiểm chứng full-res lại toàn bộ.

1. **Gesture t≈5110 actor là City (áo xanh nhạt), KHÔNG phải Liverpool** (FIXES-pass4 F1; pass3-C3 crop áo xanh nhạt, đỉnh 5110.0; tay giang 5102.0–5102.5 là trọng tài áo đen). Kiểm tra lại: sheet-neg5100 cho thấy dàn đều giữa sân, không có gesture Liverpool nào phân giải rõ trong f5100–f5110 — phù hợp, không ngược. Nội dung gesture + số áo/tên = BLANK. Gesture không tính là trigger (N1) bất kể actor là ai.
2. **W5 KHÔNG phải transition chase mà là chạy song song rồi phân kỳ** (FIXES-pass4 F2; cả 3 điều kiện S1 trượt; bóng giữa sân, không phải biên phải; đỏ không đuổi). Kiểm tra lại: ứng viên f3004–f3005 (chase3000) ở mức sheet cũng chỉ là tư thế giống chase, bóng + carrier không phân giải chắc — không đủ chuẩn episode, và không dùng để khôi phục W5 thành chase. Chase vẫn là ứng viên chờ ca khác.
3. **Carrier W4 chuỗi cận là #22, tên vẫn BLANK, presser KHÔNG gán Khusanov từ cutaway** (FIXES-pass4 F3: cận = #22 qua 7 frame; wide t=2395 gỡ số, không tự gán 22 cho frame wide). Trong file này: carrier chuỗi cận f2398–f2402 ghi #22 (chuỗi cận), presser City ghi role + "số áo không đọc được", và lưng áo "KHUSANOV 45" ở f2403 (cutaway) chỉ ghi nhận dạng chữ, KHÔNG gán vai trò presser. Hệ thống P2-4 viết trước phân xử này nên giữ "2x" ở thời điểm đó — file chiến thuật này theo bản phân xử mới nhất, không phải tự sửa ngược hệ thống P2-4 (file hệ thống không được sửa trong hạng mục này).

## 8. Verdict file 56 (chỉ cho các claim kiểm chứng được trong hạng mục này)

| Claim | Verdict | Bằng chứng |
|---|---|---|
| Đội không cầm bóng trong trận này press bằng cách rời cụm lao lên (press-out) | THIẾU (counter-example ở mức quan sát: 0 ca trong 90 frame rộng P2-4 + mọi cửa sổ âm tính pass 1) | §4; nhưng "không bao giờ press-out" ở mức toàn trận thì chưa chứng minh được — chỉ ghi "không quan sát được trong các cửa sổ này" |
| Gesture là trigger press | SAI trong các ca đã xem | f306: gesture rồi không press nào theo sau; gesture t≈5110 không dùng làm trigger (actor City, nội dung BLANK) |
| Bóng ở final-third / gần arc thì hàng thủ sẽ press | SAI trong các ca đã xem | f638 + f4712: chỉ có goal-side shape + T3, không press-out/swarm |
| Bóng đổi vùng (phải → giữa) kích hoạt press của Liverpool | SAI trong ngữ cảnh W1 | Vòng 05 / neg300: bóng đã đổi vùng, Liverpool vẫn containment — chỉ loại trừ cho ngữ cảnh đó, không loại trừ toàn trận |
| Người lùi sâu nhận bóng kích hoạt press của Liverpool | SAI trong ngữ cảnh W1 | Vòng 05 / neg300 f0011 tương ứng: có người lùi sâu, Liverpool vẫn không áp sát — chỉ loại trừ cho ngữ cảnh đó |
| Coordinated press (2 người kẹp) là hành vi thường xuyên trong trận này | THIẾU | 0 ca trong toàn bộ pass 1 + P2-4; clamp đếm = 0 ở mọi cửa sổ |
| Ngưỡng trigger thật của mọi loại pressing trong trận này | THIẾU | Không cửa sổ nào chứa điểm chuyển press để đo ngưỡng; nguyên nhân trigger = BLANK toàn bộ |
| POSSESSION RECYCLE là state riêng (lát neg5100) | THIẾU (vẫn chờ ba) | neg5100 giữ CHƯA PHÂN LOẠI ĐƯỢC theo kỷ luật vòng 06; ứng viên có tranh chấp về ngưỡng, không ghi thành state trong file này |

## 9. Điểm còn BLANK — danh sách chốt

1. Nguyên nhân trigger của mọi loại (T1–T6) = chưa quan sát.
2. Khoảng cách presser–carrier bằng mét = BLANK toàn hạng mục (kể cả T2: "sát sau lưng" chỉ là mức định tính "1 thân người", không phải số mét).
3. Tốc độ chạy / sprint / walking share = BLANK (frame tĩnh 1fps không đo tốc độ — theo vòng 08 S2).
4. T5 coordinated = 0 ca; T6 press-out = 0 ca; T4 đủ chuẩn = 0 ca.
5. Từng đường chuyền trong 9 cửa sổ: class file 61 = BLANK (bóng không phân giải chắc ở frame rộng; không ép class; CROSS vẫn chờ quyết).
6. Flag file 54 cho mọi sự kiện: BLANK (không có expectation/xG/xGoT/denominator từ video).
7. Tỉ số thật tại mỗi thời điểm, phút trận, vị trí giờ nghỉ = UNKNOWN. Lý do chuyển phase nhóm tỉ số + thời gian = BLANK cho mọi switch (file 87 §7) — ví dụ 4-0 hiệp hai / 3-0 phút 80 không phải ngưỡng cứng, không gán vào trận này.
8. Tên cầu thủ: KHÔNG gán tên nào mới trong hạng mục này (carrier chuỗi cận #22 vẫn BLANK tên; mọi role khác ghi role + "số áo không đọc được" — xem players).
9. Khoảng giữa các cửa sổ = chưa quan sát. Không nối các cửa sổ thành một pha bóng hay một chuỗi nguyên nhân (đặc biệt không nối scan620/scan4700 với các bàn hay peak).
10. GK dive/save = không đo trong hạng mục này (2 cận GK ở f4715–f4716 là cutaway, loại ra; GK ở f638/f4712 chỉ ghi vị trí trong cầu môn, không ghi dive/save).
11. Switch sau BUILD-UP bàn 4 (sau 3720), L15 bàn 3, nhãn W7, segment B vòng 06, clip liên tục — tất cả vẫn chờ ba (CLOSING-pass2 §5), file này không chạm vào.

## 10. Câu hỏi mới nảy sinh (chuyển ba, KHÔNG tự quyết)

1. **Có mở clip liên tục để tìm nguyên nhân trigger không?** 1fps/360p đủ để đếm hành vi nhưng không đủ để thấy tín hiệu khởi phát. Nếu ba đồng ý, pool clip liên tục cần thêm: quanh f1500–f1502 (T1 bắt đầu từ đâu), quanh f2398 (T2 bắt đầu bám từ khi nào), và một cửa sổ âm tính dài (ví dụ f300–f310) để xem có tín hiệu nào xuất hiện mà vẫn không bật press hay không. Đây cũng là CLOSING-pass2 §5 mục 15 (P2-4 Q1).
2. **T5/T6 có đưa vào mô hình chiến thuật dưới dạng hành vi giả định không?** Coordinated press và press-out chưa có ca dương nào trong trận này. Nếu mô hình cần hai hành vi này, ba cần quyết: ghi rõ là hành vi GIẢ ĐỊNH (simulation, theo luật "bịa có logic" 2026-10-31) hay chờ ca dương từ trận khác. File này không tự chọn (P2-4 Q2).
3. **Ngưỡng 5m của file 34 có giữ không?** Ở 360p/1fps không đo được mét, nên mọi claim "trong 5m" trong trận này đều không kiểm chứng được. Ba cần quyết: giữ ngưỡng 5m như định nghĩa lý thuyết (chờ nguồn đo tốt hơn) hay đổi sang ngưỡng định tính (số frame + số người + hướng) như catalog này đề xuất (P2-4 Q3).
4. **Khác biệt ngưỡng bằng chứng hệ thống vs chiến thuật (CLOSING-pass2 §3, mục 16) có phân xử theo ngưỡng nào không?** File này dùng frame hệ thống P2-4 làm nguồn, nên không tự tạo thêm khác biệt mới — nhưng mọi lát cắt CHƯA PHÂN LOẠI ĐƯỢC ở §3 vẫn là điểm mà phía chiến thuật (vùng bóng + hướng di chuyển, tin cậy trung bình) có thể gán state khác phía hệ thống (bóng phải phân giải được). Ba phân xử ngưỡng nào thì các lát cắt đó mới đổi nhãn.
