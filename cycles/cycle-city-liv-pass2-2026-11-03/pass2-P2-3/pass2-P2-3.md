☐ Not done — hạng mục pass 2, chưa qua LAP-10X, chưa audit theo vòng, chưa QC độc lập, không ghi green_bug_free.

# P2-3 — Rest defence của City qua cả 4 bàn + các chance (peak 1380, 2180, 4030)

- Nguồn: video `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, KHÔNG scorebug live, KHÔNG đồng hồ). Mọi mốc đều là thời gian video, KHÔNG quy phút trận.
- Sự thật nền giữ nguyên từ cycle 8h: 4 bàn City t≈2286, t≈2806, t≈3155, t≈3586; tỉ số chung cuộc UNKNOWN; bàn Liverpool KHÔNG QUAN SÁT ĐƯỢC ≠ Liverpool không ghi bàn; scorer bàn 3 HIGH-theo-ăn-mừng (#42 SEMENYO) nhưng CHƯA frame-proven. Mọi quyết định ở CLOSING cycle 8h §4/§5 vẫn thuộc về ba — file này KHÔNG tự quyết thay.
- Phương pháp: ffmpeg tách 1fps, 7 cửa sổ = 323 frame, lưu ở `pass2-P2-3/frames/` (pre-goal1: f2256–f2290; pre-goal2: f2776–f2810; pre-goal3: f3125–f3159; pre-goal4: f3556–f3590; peak1380: f1350–f1410; peak2180: f2150–f2210; peak4030: f4000–f4060; tên file = giây video danh nghĩa, seek nhanh, dung sai ±1–3s — kiểm chứng neo: chuyển cảnh ăn mừng bàn 1 rơi vào f2284–f2285 trong đợt tách này so với mốc dossier 2286, chênh trong dung sai). 7 sheet tổng hợp (`sheet-*.jpg`) + đọc full-res 22 frame chốt (mọi frame đếm số trong bảng §1 đều là frame đã đọc full-res, trừ các frame chỉ ghi ở mức sheet và đã ghi rõ "mức sheet").
- Frame cutaway (HLV, khán đài/box, cận cảnh mặt, ăn mừng cận cảnh) loại ra khỏi live state; replay gắn nhãn REPLAY (không có gói replay nào trong 7 cửa sổ này); stat board quảng cáo KHÔNG phải dữ liệu trận đấu.
- Đọc kèm: CYCLE pass 2 (`../CYCLE.md`), file P2-2 (`../pass2-P2-2/pass2-P2-2.md`, cùng quy ước tên frame), file chiến thuật P2-2 (`../tactics/tactics-pass2-P2-2.md`, đối chiếu ở §6), CLOSING cycle 8h (`../../cycle-city-liv-8h-2026-11-03/CLOSING.md`, nguồn gốc peak 1380/2180/4030 + quy ước đếm rest defence 2 số).

## 0. Định nghĩa đếm — đọc trước khi dùng bảng §1

Bài học P2-1/CLOSING §2.2 (rest defence ghi HAI số) được áp dụng ở đây với định nghĩa thống nhất cho cả hai hướng tấn công:

- **RD-(a) — màn chắn goal-side của City:** số cầu thủ City VISIBLE nằm phía cầu môn City so với bóng (giữa bóng và cầu môn City). Khi Liverpool tấn công, đây là màn chắn trước cầu môn City. Khi City tấn công, đây là màn chắn rest defence phía sau bóng (đề phòng phản công) — cùng một định nghĩa hình học, chỉ khác hướng tấn công.
- **RD-(b) — làn sút / bọc lót của City:** số cầu thủ City VISIBLE nằm trong hành lang trực tiếp từ người có khả năng sút tới cầu môn City (làn sút), hoặc sát hành lang đó ở vị trí bọc lót. Chỉ có ý nghĩa khi Liverpool đe dọa sút vào cầu môn City. Khi City đang tấn công, RD-(b) ghi "không áp dụng" (City không thể tự bọc làn sút của chính mình); thay vào đó cột "đối chiếu" ghi số goal-side của Liverpool để giữ liên tục với P2-1/vòng 01–04.
- **Quy tắc BLANK (bắt buộc):** nếu camera chỉ theo bóng ở final-third khiến phần lớn cầu thủ City phía sau bóng ngoài frame, RD-(a) = BLANK (không suy từ shape tấn công). Nếu bóng không phân giải chắc ở 360p, RD-(a)/RD-(b) = BLANK hoặc "ước" có ghi rõ mức tin cậy thấp — không ghi số ước thành số chốt.
- **Số "City visible"** trong bảng là số áo xanh nhạt đếm được trong frame đó (kèm ±1 khi ranh giới mờ), KHÔNG phải số cầu thủ City trên sân (ngoài frame = UNKNOWN).
- **Game-state cho tầng tư duy (§5):** tỉ số thật và phút trận đều UNKNOWN trong toàn bộ file này, nên mọi mục intent đều ghi game-state = "tỉ số UNKNOWN, vị trí sân + loại restart quan sát được" — CẤM suy "đang dẫn nên thủ" hay "đang thua nên vội" từ tỉ số giả định.

## 1. Bảng hai số rest defence từng lát cắt đo được

Chỉ các lát cắt live rộng mới vào bảng. Lát cắt cận cảnh, cutaway, ăn mừng, behind-goal (không đọc được chiều sâu) không đếm số — ghi rõ lý do.

| Lát cắt (video t) | Hướng tấn công | City visible | RD-(a) City goal-side | RD-(b) City làn sút/bọc lót | Đối chiếu: Liverpool goal-side visible |
|---|---|---|---|---|---|
| G1 f2280 (live rộng, final-third) | City → cầu môn Liverpool (phải-trên, GK vàng) | 6 ± 1 | BLANK (camera final-third, cầu thủ City sau bóng ngoài frame) | không áp dụng (City tấn công) | ~8 + GK |
| G1 f2282 (live rộng, final-third) | City → cầu môn Liverpool | 5–6 | BLANK (lý do như trên) | không áp dụng | ~8 + GK |
| G1 f2284 (chuyển cảnh bàn thắng) | — | — | BLANK (GK vàng nằm trong cầu môn, đã qua thời điểm sút) | BLANK | — |
| G2 f2795 (live rộng, giữa sân) | City → phải (hướng cầu môn ở f2802/f2805) | 5 | ~3 (ƯỚC, tin cậy thấp: bóng suy từ cụm duel phải-giữa, không phân giải chắc) | không áp dụng (chưa có shot-threat) | ~6 |
| G2 f2802 (live rộng, final-third) | City → cầu môn Liverpool (phải-trên, GK vàng) | ~5 | BLANK (camera final-third) | không áp dụng | ~6 + GK |
| G2 f2805 (live rộng, final-third, frame rộng cuối trước ăn mừng) | City → cầu môn Liverpool | ~3 | BLANK (camera final-third) | không áp dụng | ~7 + GK |
| G3 f3150 (live rộng, final-third) | City → cầu môn Liverpool (trái-trên, GK vàng) | ~5 | BLANK (camera final-third) | không áp dụng | ~7 + GK |
| G4 f3570 (live rộng, giữa sân) | City → trái-trên (hướng cầu môn ở f3584) | 5 | BLANK (bóng không phân giải chắc, không có cụm duel rõ để suy) | không áp dụng (chưa có shot-threat) | ~5 |
| G4 f3584 (live rộng, final-third) | City → cầu môn Liverpool (trái-trên, GK vàng) | 4–5 | BLANK (camera final-third) | không áp dụng | ~5–6 + GK |
| P1380 f1376 (live rộng, final-third City) | Liverpool → cầu môn City (trái-trên, GK xanh lá) | ~6 | ~3 (giữa bóng ở cụm duel trái-giữa và cầu môn City) | ~2 (2 áo xanh ở arc, trong hành lang bóng → cầu môn) | ~4–5 advanced |
| P1380 f1378 (live rộng, final-third City) | Liverpool → cầu môn City | ~5–6 | ~3–4 | ~2–3 | ~4 advanced |
| P2180 f2180 (live rộng, final-third) | City → cầu môn Liverpool (phải-trên, GK vàng) | ~7 | BLANK (camera final-third; City tấn công) | không áp dụng | ~6 + GK |
| P4030 f4026 (live rộng, final-third) | City → cầu môn Liverpool (phải-trên, GK vàng đứng/set) | ~5 | BLANK (camera final-third) | không áp dụng | ~4–5 + GK |
| P4030 f4028 (live rộng, final-third, GK vàng nằm sát vạch cầu môn) | City → cầu môn Liverpool | ~5–6 | BLANK (thời điểm ứng viên sút/cứu, xem §4.3) | không áp dụng | ~5 + GK (nằm) |
| P4030 f4030 (live rộng, final-third, GK vàng đứng lại) | City → cầu môn Liverpool | ~5 | BLANK (camera final-third) | không áp dụng | ~5 + GK |

Đọc bảng đúng cách: RD-(a) chỉ đo CHẶT được ở 2 lát cắt P1380 (Liverpool tấn công, camera ôm cả bóng lẫn cầu môn City). Ở mọi lát cắt City tấn công, RD-(a) = BLANK là kết quả đo lường đúng quy tắc, không phải thiếu sót ghi chép — camera broadcast không bao giờ cho thấy màn chắn rest defence của City tại thời điểm City dứt điểm. Số "City visible" ở các lát cắt đó chỉ đếm người trong frame, KHÔNG được dùng làm "đội hình City lúc ghi bàn".

## 2. Bốn bàn — rest defence của City qua từng bàn

### 2.1 Bàn 1 (t≈2286): cửa sổ bóng chết, không đo được rest defence

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 2256–2262 | Cận cảnh bóng chết: cầu thủ City (tóc vàng buộc đuôi ngựa, số áo không đọc được) ôm bóng, trọng tài đứng cạnh. Đây là tình huống restart, KHÔNG phải open play — vị trí các cầu thủ lúc này là vị trí set-piece, không phải rest defence chuyển trạng thái. Loại đá phạt cụ thể (phạt trực tiếp/gián tiếp, vị trí đá) chưa phân xử được từ still — chuyển P2-5 | f2256 + sheet |
| 2263–2265 | Góc sau cầu môn: GK Liverpool áo vàng #25 (lưng áo "25" đọc được) đứng gần cột, cụm cầu thủ hai đội ở khoảng giữa sân, trọng tài ở giữa. Góc này không đọc được chiều sâu đội hình → không đếm RD | f2263 |
| 2266–2278 | Cận cảnh/cutaway (cầu thủ City cúi người, cận mặt) — loại khỏi live state | Sheet |
| 2279–2283 | Live rộng trở lại: City tấn công cầu môn Liverpool (phải-trên, GK vàng). f2280/f2282 như bảng §1. Chỉ ~5 giây live rộng trước bàn — attack start trước 2279 = BLANK (đoạn bắt đầu bằng cận cảnh, theo quy tắc vòng 02) | f2280, f2282 |
| 2284–2285 | Chuyển cảnh bàn thắng: f2284 GK vàng nằm trong cầu môn; f2285 cận cảnh ăn mừng (cầu thủ City tóc vàng chạy). Mốc dossier 2286 nằm trong dung sai seek ±1–3s của đợt tách này | f2284, f2285 |

- **Cặp state tại f2280/f2282 (mức lãnh thổ):** (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE). Mỗi đội ghi từ dữ liệu của chính mình; possession từng đường chuyền = BLANK (bóng không phân giải chắc); không gán tên block chi tiết cho Liverpool (độ nén không đo chắc ở 360p).
- **Kết luận bàn 1:** rest defence của City trong pha dẫn tới bàn 1 = KHÔNG ĐO ĐƯỢC ở bất kỳ lát cắt nào: 22 giây đầu cửa sổ là bóng chết + cận cảnh (không đếm được), 5 giây live rộng cuối là final-third crop (RD-(a) BLANK theo quy tắc). Đối chiếu vòng 02: frame sút của vòng 02 ghi Liverpool 0 cover ở làn sút dù ≥8 áo đỏ goal-side — đó là số của PHÍA PHÒNG NGỰ (Liverpool), không phải rest defence của City, và file này không dùng lại số đó làm số City.
- **Tư duy (§5 áp dụng):** xem §5.1.

### 2.2 Bàn 2 (t≈2806): lát cắt giữa sân duy nhất cho số ước, còn lại BLANK

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 2776–2789 | Cận cảnh ném biên: cầu thủ Liverpool #6 (lưng áo "6", nhiều cell sheet nhất quán) cầm bóng ném biên, sau đó các frame cận cảnh cầu thủ này giơ bóng lên đầu. Restart của Liverpool → theo luật phase, Liverpool BUILD-UP trước. City rest shape lúc ném biên không đếm được (camera cận) | Sheet |
| 2790–2800 | Live rộng giữa sân: hai đội dàn đều, không có pressing swarm của City trong frame rộng. f2795 như bảng §1 (City visible 5, RD-(a) ~3 ước tin cậy thấp) | f2795 |
| 2801–2805 | Live rộng final-third: City tấn công cầu môn Liverpool (phải-trên, GK vàng). f2802 City visible ~5, Liverpool goal-side ~6 + GK; f2805 City visible ~3, Liverpool ~7 + GK. RD-(a) BLANK (final-third crop) | f2802, f2805 |
| 2806+ | Ăn mừng (sheet, row cuối). Frame sút KHÔNG bắt được — khớp vòng 03 (f0017 trước sút → f0018 ăn mừng). L15 bàn 2 + cover tại thời điểm sút vẫn BLANK | Sheet + vòng 03 |

- **Cặp state:** f2795: cặp CHƯA PHÂN LOẠI ĐƯỢC (bóng không phân giải chắc, chỉ ghi lãnh thổ "giữa sân, hai đội dàn đều"). f2802/f2805: (City FINAL-THIRD PRESENCE — mức lãnh thổ, Liverpool GOAL-SIDE SHAPE).
- **Kết luận bàn 2:** đây là bàn duy nhất trong 4 bàn có một lát cắt giữa sân cho số RD-(a) ước (~3, tin cậy thấp) — nhưng số ước này đo TRƯỚC khi City vào final-third ~7–10 giây, không phải rest screen tại thời điểm sút. Tại thời điểm sút, RD-(a) = BLANK và frame sút cũng không có, nên bàn 2 đóng góp 0 số chốt nào cho câu hỏi rest defence. Đường đưa bóng cuối vào vòng cấm vẫn class file 61 = BLANK (chờ quyết CROSS của ba, như vòng 03).

### 2.3 Bàn 3 (t≈3155): 17 frame cutaway, live rộng chỉ còn final-third

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 3125–3141 | Cutaway box (người đàn ông áo khoác, phụ nữ áo sọc, ghế xanh logo City) — 17 frame liên tiếp, loại khỏi live state. Đây là lý do cửa sổ bàn 3 không có lát cắt giữa sân nào | Sheet |
| 3142–3150 | Live rộng trở lại: City tấn công cầu môn Liverpool (trái-trên, GK vàng). f3150 City visible ~5, Liverpool goal-side ~7 + GK. RD-(a) BLANK (final-third crop) | f3150 |
| 3151–3153 | Chuyển cảnh bàn thắng: f3153 cận cảnh ăn mừng, quần cầu thủ City đọc được "42" (khớp HIGH-theo-ăn-mừng của vòng 04, vẫn CHƯA frame-proven ở mức người sút — tiếp xúc sút không phân giải được trong cửa sổ này) | f3153 |
| 3154–3159 | Ăn mừng tiếp (sheet, row cuối) | Sheet |

- **Cặp state tại f3150:** (City FINAL-THIRD PRESENCE — mức lãnh thổ, Liverpool GOAL-SIDE SHAPE). Không gán tên block chi tiết.
- **Kết luận bàn 3:** rest defence của City = BLANK toàn cửa sổ (không có lát cắt giữa sân, không có frame sút). Đây cũng là bàn mà live rộng cho thấy City ở final-third ngay từ frame live đầu tiên sau cutaway — nhưng "City ở final-third ngay từ đầu" chỉ là lãnh thổ của frame đầu tiên quan sát được, không phải bằng chứng City dâng toàn đội (phần lớn đội hình ngoài frame = UNKNOWN).

### 2.4 Bàn 4 (t≈3586): cửa sổ rộng nhất, vẫn BLANK ở thời điểm sút

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 3556–3570 | Live rộng giữa sân → tấn công dần: hai đội dàn đều, không thấy pressing swarm của City trong frame rộng. f3570 City visible 5, Liverpool ~5; bóng không phân giải chắc → RD-(a) BLANK (nghiêm ngặt hơn bàn 2: ở đây không có cụm duel rõ để suy vị trí bóng) | f3570 |
| 3571–3584 | Live rộng tiến về final-third: City tấn công cầu môn Liverpool (trái-trên, GK vàng). f3584 City visible 4–5, Liverpool goal-side ~5–6 + GK. RD-(a) BLANK (final-third crop) | f3584 |
| 3585–3590 | Ăn mừng (sheet, row cuối: cận cảnh cầu thủ City tóc vàng chạy). Mốc dossier 3586 trong dung sai | Sheet |

- **Cặp state:** f3570: cặp CHƯA PHÂN LOẠI ĐƯỢC (bóng BLANK). f3584: (City FINAL-THIRD PRESENCE — mức lãnh thổ, Liverpool GOAL-SIDE SHAPE).
- **Đối chiếu vòng 01:** vòng 01 bắt được frame sút bàn 4 (f0010–f0011) với 1 presser Liverpool + 0 cover ở làn sút — đó là số phía Liverpool, không phải rest defence City. File này không tách lại frame sút bàn 4 ở 2fps (theo lệnh, P2-3 dùng 1fps), nên không bổ sung hay sửa số vòng 01.
- **Kết luận bàn 4:** dù cửa sổ rộng nhất (toàn live rộng, không cutaway đầu cửa sổ), rest defence City tại thời điểm sút vẫn BLANK — vì 15 giây cuối là final-third crop. Bài học: độ rộng cửa sổ không cứu được RD-(a) nếu camera cuối pha luôn crop vào vòng cấm.

### 2.5 Tổng kết 4 bàn

| Bàn | Lát cắt giữa sân đo được? | RD-(a) tại thời điểm sút | RD-(b) của City tại thời điểm sút | Đóng góp cho câu hỏi rest defence |
|---|---|---|---|---|
| 1 (2286) | Không (bóng chết + cận cảnh) | BLANK | không áp dụng (City tấn công) | 0 số chốt; chỉ biết pha bóng bắt đầu từ bóng chết |
| 2 (2806) | Có 1 lát ước ~3 (f2795, tin cậy thấp, trước sút ~7–10s) | BLANK | không áp dụng | 1 số ước tham chiếu, không dùng làm số chốt |
| 3 (3155) | Không (17 frame cutaway) | BLANK | không áp dụng | 0 số chốt |
| 4 (3586) | Có nhưng bóng BLANK (f3570) | BLANK | không áp dụng | 0 số chốt |

**Kết luận chung cho 4 bàn:** với dữ liệu 1fps/360p này, KHÔNG trả lời được "City để lại bao nhiêu người phía sau khi ghi bàn" — không phải vì City không có rest defence, mà vì broadcast không bao giờ cho thấy màn chắn đó tại thời điểm sút. Mọi câu trả lời kiểu "City dâng toàn đội, không còn ai phía sau" hay "City luôn để 3 người ở nhà" đều là suy luận vượt frame, và file này không ghi câu nào trong hai câu đó. Muốn đo RD-(a) tại thời điểm sút cần góc rộng ổn định (góc chiến thuật/tactical cam) hoặc clip liên tục có đoạn camera kéo rộng trước sút — cả hai đều không có trong video này. Đây là giới hạn đo lường, chuyển cho P2-5/ba quyết có mở góc khác hay không (không tự mở).

## 3. Ba peak — phân xử "chance": cả ba đều KHÔNG phải cú sút đã chứng minh

### 3.1 Peak 1380 (1350–1410): Liverpool final-third presence + phạm lỗi/thẻ vàng

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 1350–1368 | Live rộng: bóng ở khu vực trái/giữa sân, hai đội dàn đều; không có frame sút, không có cầu môn hoàn chỉnh trong nhiều frame → chỉ ghi lãnh thổ, không gán phase | Sheet |
| 1369–1370 | Cận cảnh live duel: cầu thủ City áo xanh nhạt vs cầu thủ Liverpool áo đỏ, bóng visible. Đủ 3 yếu tố (bóng + ≥2 đấu sĩ + mặt sân) → dữ liệu live ở mức duel, không đếm RD đội | Sheet |
| 1371–1373 | Live rộng trở lại, hướng về cầu môn City | Sheet |
| 1374–1380 | Liverpool ở final-third cầu môn City (trái-trên, GK áo xanh lá trong cầu môn): f1376 RD-(a) ~3, RD-(b) ~2; f1378 RD-(a) ~3–4, RD-(b) ~2–3 (bảng §1). Đây là lát cắt DUY NHẤT trong cả hạng mục đo được cả hai số City ở mức chặt — nhưng là số ở thời điểm PRESENCE (đang đe dọa), không phải thời điểm sút (không có sút sau đó trong cửa sổ) | f1376, f1378 |
| 1381–1386 | Vùng bóng về giữa sân: f1386 live rộng giữa sân, bóng là chấm nhỏ phía phải frame, hai đội dàn đều. Không có sút, không có tranh chấp đo chắc | f1386 |
| 1387–1389 | Dừng trận: f1388 cận cảnh Liverpool #38 hai tay ôm đầu (behaviour — chỉ ghi phản ứng, không suy nguyên nhân: tiếc cơ hội, bị phạm lỗi hay nhận thẻ đều = UNKNOWN); f1389 trọng tài giơ THẺ VÀNG lên cao (thẻ vàng là fact quan sát được; NGƯỜI NHẬN THẺ ngoài frame = UNKNOWN — không gán cho #38 chỉ vì hai frame kề nhau) | f1388, f1389 |
| 1390–1410 | Cận cảnh (trọng tài, cầu thủ Liverpool) + duel cận + graphic Emirates FA Cup xen kẽ — không có lát cắt live rộng nào cho thêm số RD; không có sút, không có ăn mừng bàn thắng | Sheet |

- **Cặp state tại f1376/f1378:** (Liverpool FINAL-THIRD PRESENCE — mức lãnh thổ, City GOAL-SIDE SHAPE). City: màn chắn goal-side có người trong làn sút (RD-(b) ~2–3), khác với Liverpool ở bàn 1 (0 cover tại thời điểm sút theo vòng 02) — NHƯNG so sánh này chỉ ở mức "presence vs shot-instant", không được viết thành "City bọc lót tốt hơn Liverpool" (mẫu khác thời điểm đo, khác mức đe dọa).
- **Kết luận peak 1380:** nhãn "chance" KHÔNG được xác nhận thành cú sút. Đọc đúng nhất từ frame: Liverpool có một đợt final-third presence (~1374–1380) rồi bóng về giữa sân, sau đó là một tình huống dừng trận có thẻ vàng (~1387–1389). Crowd-noise peak tại 1380 có thể gắn với đợt presence hoặc với tình huống phạm lỗi ngay sau đó — ở 1fps không gán peak cho một giây cụ thể. Peak này đóng góp 0 cú sút vào mẫu GK save-prob (CLOSING §3.1).

### 3.2 Peak 2180 (2150–2210): City final-third presence + dừng trận, KHÔNG phải chance của Liverpool

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 2150–2152 | Cutaway box — loại ra | Sheet |
| 2153–2181 | Live rộng: City tấn công cầu môn Liverpool (phải-trên, GK vàng). f2180 City visible ~7, Liverpool goal-side ~6 + GK; 1 cầu thủ City nằm sân ở giữa frame (nguyên nhân UNKNOWN — không ghi phạm lỗi/chấn thương/diving). Không có frame sút nào trong đoạn này | f2180 |
| 2182–2189 | Dừng trận: f2187 trọng tài ra hiệu với cầu thủ City (số áo không đọc được), cầu thủ Liverpool ở gần ôm đầu (sheet). Không thấy thẻ nào trong các frame đã đọc → có thẻ hay không = chưa quan sát (không ghi "không có thẻ") | f2187 + sheet |
| 2190–2210 | Cận cảnh (cầu thủ Liverpool, trọng tài, bench, graphic Emirates FA Cup) + duel cận cuối cửa sổ — không có lát cắt live rộng nào cho thêm số RD; không có sút, không có ăn mừng | Sheet |

- **Cặp state tại f2180:** (City FINAL-THIRD PRESENCE — mức lãnh thổ, Liverpool GOAL-SIDE SHAPE).
- **Kết luận peak 2180:** đây là đợt tấn công của CITY, không phải chance của Liverpool — nhãn "chance" nếu hiểu là cơ hội Liverpool thì SAI hướng. Và ngay cả theo hướng City, đợt này cũng không có cú sút nào chứng minh được (chỉ là presence + dừng trận). Peak 2180 đóng góp 0 cú sút vào mẫu. Lưu ý thời gian: cửa sổ này kết thúc ở 2210, cách cửa sổ bàn 1 (bắt đầu 2256) 46 giây — không nối hai cửa sổ thành một pha bóng (khoảng giữa = chưa quan sát).

### 3.3 Peak 4030 (4000–4060): City final-third presence + ứng viên sút/cứu chưa chứng minh

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 4000–4010 | Cận cảnh (cầu thủ Liverpool cúi người, City #33 thoáng qua ở sheet, GK áo xanh lá, cận mặt cầu thủ Liverpool) — loại khỏi live state (không action đếm được) | Sheet |
| 4011–4018 | Góc sau cầu môn City: GK áo xanh lá (số áo không đọc chắc) đứng gần cầu môn, cụm cầu thủ hai đội ở khoảng giữa sân, trọng tài ở giữa. Góc này không đọc được chiều sâu → không đếm RD. Tình huống dừng/setup tại đầu City — loại đá (phạt/GK phát bóng) = chưa quan sát | f4012 |
| 4019–4023 | Cận mặt cầu thủ Liverpool — loại ra | Sheet |
| 4024–4031 | Live rộng: City tấn công cầu môn Liverpool (phải-trên, GK vàng). f4026 GK đứng/set, City visible ~5; f4028 GK vàng nằm sát vạch cầu môn, chấm trắng gần cầu môn (ỨNG VIÊN sút + can thiệp của GK — tiếp xúc sút không phân giải, bóng chỉ là chấm trắng, nên sút = CHƯA XÁC NHẬN, cứu thua = CHƯA XÁC NHẬN); f4030 GK đứng lại, bóng vẫn ở khu vực vòng cấm, City visible ~5. Không có ăn mừng sau đó → không phải bàn thắng | f4026, f4028, f4030 |
| 4032–4060 | Live rộng giữa sân dần, xen cận mặt cầu thủ Liverpool — không có thêm lát cắt final-third nào; không có sút mới | Sheet |

- **Cặp state tại f4026–f4030:** (City FINAL-THIRD PRESENCE — mức lãnh thổ, Liverpool GOAL-SIDE SHAPE). Riêng f4028 ghi thêm "GK TRANSITION: đứng → nằm → đứng (f4026 → f4028 → f4030)" ở mức mô tả tư thế, không ghi "dive" hay "save" thành fact (dive cần clip liên tục — xem §4.3).
- **Kết luận peak 4030:** đây là peak duy nhất trong ba peak có một khoảnh khắc cầu môn (GK nằm ở f4028), nhưng vẫn KHÔNG đủ chuẩn thành cú sút đã chứng minh. Peak 4030 đóng góp 0 cú sút chốt vào mẫu GK save-prob; ứng viên f4028 chuyển cho P2-5 (clip liên tục 4026–4030) phân xử. Nếu P2-5 chứng minh được đây là sút + cứu thua, mẫu mới tăng thêm 1 — cho tới lúc đó, mẫu vẫn chỉ là 4 bàn (đều thành bàn, không có cứu thua nào).

### 3.4 Bảng chốt 3 peak

| Peak | Hướng tấn công chính | Cú sút chứng minh được? | Bàn thắng? | Thẻ/dừng trận? | Đóng góp mẫu sút |
|---|---|---|---|---|---|
| 1380 | Liverpool → cầu môn City | KHÔNG (chỉ presence + duel cận) | Không | CÓ — thẻ vàng f1389, người nhận UNKNOWN | 0 |
| 2180 | City → cầu môn Liverpool | KHÔNG (chỉ presence) | Không | Dừng trận f2187, thẻ = chưa quan sát | 0 |
| 4030 | City → cầu môn Liverpool | CHƯA XÁC NHẬN (ứng viên f4028) | Không | Không (GK đứng→nằm→đứng, chưa gọi là dive/save) | 0 (cho tới khi P2-5 phân xử) |

**Phát hiện quan trọng nhất của P2-3 (ghi cho CLOSING-pass2):** cả 3 peak 1380/2180/4030 đều KHÔNG phải cú sút đã chứng minh — 2 peak là presence + dừng trận có/không thẻ, 1 peak là ứng viên sút/cứu chưa phân xử. Crowd-noise peak ≠ chance/sút: dùng peak làm mẫu sút khi chưa có frame sút sẽ nhiễm mẫu GK save-prob bằng 3 ca không phải sút.

## 4. Giới hạn / không quan sát được (đọc kèm bảng §1)

1. **RD-(a) tại thời điểm sút của cả 4 bàn = BLANK.** Nguyên nhân hệ thống: camera broadcast crop vào final-third trong ~5–15 giây cuối mỗi pha ghi bàn. Không có góc tactical cam trong video này.
2. **RD-(b) của City tại thời điểm sút của Liverpool = không đo được ca nào.** Liverpool không có cú sút nào chứng minh được trong 7 cửa sổ (peak 1380 chỉ là presence; peak 4030 là ứng viên). So sánh lane-cover City vs Liverpool ở mức shot-instant là không thể với dữ liệu này.
3. **Rest-defence arrival time (vòng 01 S1) = BLANK toàn hạng mục.** Không quan sát được episode nào có hậu vệ thứ hai chạy về vùng sút (không có transition chase nào trong 7 cửa sổ; các pha đều là presence tĩnh hoặc bóng chết).
4. **Số đếm toàn đội, shape số (3-2-5, 2-2-6, 4-4-2...) = UNKNOWN.** Chỉ ghi dàn đều / goal-side ở mức mô tả visible; ngoài frame = UNKNOWN (kế thừa P2-2 §7.7).
5. **Từng đường chuyền trong cả 7 cửa sổ: class file 61 = BLANK.** Bóng không phân giải chắc ở frame rộng; không ép vào build-up/progression/final-third ở mức từng đường (kế thừa P2-2 §6.2).
6. **Flag file 54 cho mọi sự kiện: BLANK.** Video không cho expectation, xG, xGoT hay denominator nào.
7. **Tỉ số thật tại mỗi thời điểm, phút trận, vị trí giờ nghỉ = UNKNOWN.** Không dùng graphic trong replay/cutaway làm tỉ số (kế thừa P2-2 §6.1).
8. **GK dive/save ở f4028 = chưa phân xử.** Chỉ có chuỗi tư thế đứng → nằm → đứng qua 3 frame 1fps; dive/save cần clip liên tục (P2-5).
9. **Người nhận thẻ vàng f1389 = UNKNOWN.** Thẻ là fact, người nhận ngoài frame. Không gán cho #38 chỉ vì kề frame phản ứng.
10. **Cầu thủ City nằm sân f2180, cầu thủ Liverpool cúi người đầu cửa sổ peak4030 = nguyên nhân UNKNOWN.** Không mapping sang phạm lỗi / chấn thương / diving.
11. **Loại bóng chết ở bàn 1 (2256) và loại setup ở đầu City (4012) = chưa phân xử.** Chỉ ghi "bóng chết / setup", không ghi "phạt trực tiếp", "phạt góc" hay "phát bóng" khi still không phân biệt được.
12. **Khoảng giữa các cửa sổ = chưa quan sát.** Đặc biệt 2210→2256 (46s) và 2810→3125, 3159→3556, 1410→2150: không nối các cửa sổ thành một pha bóng hay một chuỗi nguyên nhân.

## 5. Tầng tư duy cầu thủ (luật ba chốt 2026-11-03 — perception → game-state → style → intent → action → consequence)

Mỗi mục ghi đủ 6 tầng; game-state luôn ghi rõ phần UNKNOWN (tỉ số) để không suy động cơ từ tỉ số giả định. "Style" ở đây chỉ là style đọc được từ shape/restart trong frame, không phải triết lý HLV (không có dữ liệu chỉ đạo).

### 5.1 Bàn 1 — người cầm bóng ở tình huống bóng chết (f2256)

- Perception: bóng trong tay, trọng tài đứng cạnh, đồng đội/đối thủ ngoài frame cận.
- Game-state: restart bóng chết cho City; tỉ số UNKNOWN; thời gian trận UNKNOWN; quân số UNKNOWN (camera cận).
- Style: tấn công có tổ chức từ bóng chết (không phải phản công vội) — đọc từ việc cầu thủ giữ bóng chờ thay vì phát nhanh (chờ là quan sát, không phải suy nghĩ trong đầu cầu thủ).
- Intent: đặt lại bóng vào cuộc theo phương án đã định, chuẩn bị đưa bóng vào khu vực cầu môn Liverpool.
- Action: ôm bóng, chờ trọng tài (frame 2256–2262 giữ nguyên tư thế qua nhiều frame).
- Consequence: ~20 giây sau, live rộng cho thấy City đã ở final-third cầu môn Liverpool (f2279+) và ghi bàn (f2284–2285) — nhưng chuỗi nối giữa "giữ bóng" và "vào final-third" là BLANK (đoạn giữa là cận cảnh, không thấy đường bóng), nên không ghi "quả đá phạt này dẫn trực tiếp tới bàn thắng" mà chỉ ghi "cùng cửa sổ, trước bàn thắng".

### 5.2 Bàn 2 — người ném biên Liverpool #6 (f2776–2789)

- Perception: bóng trong tay, tư thế ném biên, camera cận.
- Game-state: restart ném biên cho Liverpool; tỉ số UNKNOWN; phần sân: biên (bên sân nào = chưa xác định chắc từ cận cảnh).
- Style: restart giữ bóng (không phá) — đọc từ việc cầu thủ giữ bóng làm động tác ném biên thay vì để bóng chết lâu (thời gian chờ chính xác = BLANK ở 1fps).
- Intent: đưa bóng trở lại cuộc chơi cho đồng đội, chuẩn bị triển khai lên trên.
- Action: ném biên (động tác giơ bóng lên đầu qua các cell sheet).
- Consequence: chuỗi sau ném biên = BLANK ở mức chuyền (frame rộng tiếp theo đã là giữa sân dàn đều, f2795); không ghi "ném biên này mở ra đợt tấn công dẫn tới bàn City" — bàn City ở cuối cửa sổ là của đội đối phương, và khoảng giữa không quan sát được chuỗi đổi bóng (sự kiện đổi bóng = BLANK).

### 5.3 Peak 1380 — màn chắn goal-side của City (f1376/f1378) và phản ứng #38 + thẻ vàng (f1388/f1389)

- Perception (City goal-side): bóng ở cụm duel trái-giữa, cầu môn City phía trái-trên, 2–3 áo xanh trong hành lang bóng → cầu môn.
- Game-state: Liverpool đe dọa ở final-third City; tỉ số UNKNOWN; quân số trong frame: City ~5–6 visible, Liverpool ~4–5 advanced (ngoài frame = UNKNOWN).
- Style: containment giữ goal-side (giữ vị trí giữa bóng và cầu môn, không lao ra tắc bóng tập thể trong 2 frame đọc được) — cùng họ với STATIC GOAL-SIDE HOLD (ứng viên, vòng 02/CLOSING) nhưng ở phía City, và khác ở điểm: lần này có người trong làn sút (RD-(b) ~2–3), không phải 0 cover.
- Intent: chặn hành lang sút trực tiếp, ép Liverpool phải chuyền ngang hoặc sút qua người.
- Action: giữ vị trí goal-side + 2–3 người đứng trong làn (không thấy bước lao ra tắc bóng nào trong 2 frame này).
- Consequence: không có sút nào sau đó trong cửa sổ (bóng về giữa sân f1386) — không ghi "nhờ bọc lót nên Liverpool không sút được" (nguyên nhân không sút = UNKNOWN: có thể do chuyền hỏng, bị cắt, hoặc chủ động recycle — cả ba đều BLANK).
- Perception (thẻ vàng): trọng tài giơ thẻ vàng f1389 sau khi #38 ôm đầu f1388.
- Game-state: dừng trận; đội bị phạt, cầu thủ bị phạt = UNKNOWN (người nhận ngoài frame).
- Style/intent/action/consequence của tình huống phạm lỗi: toàn bộ BLANK — không thấy pha phạm lỗi trong frame nào (cận cảnh phản ứng và cận cảnh thẻ không cho biết lỗi gì, ai lỗi). Ghi thẻ là fact, không ghi câu chuyện phạm lỗi.

### 5.4 Peak 4030 — GK Liverpool (f4026 → f4028 → f4030)

- Perception: GK vàng đứng/set trong cầu môn (f4026) → nằm sát vạch cầu môn, chấm trắng gần cầu môn (f4028) → đứng lại trong cầu môn (f4030); bóng vẫn ở khu vực vòng cấm.
- Game-state: City presence ở final-third Liverpool; tỉ số UNKNOWN; loại can thiệp = chưa phân xử.
- Style: GK giữ cầu môn ở tư thế set, sau đó có hành động đổ người (đọc ở mức tư thế, chưa gọi là dive kỹ thuật).
- Intent (chỉ ghi ở mức vai trò): bảo vệ cầu môn trước đe dọa — intent cụ thể (đón sút/cắt đường chuyền/bắt bóng bổng) = BLANK vì không thấy bóng bay hay tiếp xúc sút.
- Action: đổi tư thế đứng → nằm → đứng trong 4 giây quan sát.
- Consequence: không bàn thắng (không ăn mừng sau đó); bóng vẫn ở vòng cấm ở f4030 rồi về giữa sân sau 4032 — cứu thua thành công hay bóng đi hết đường biên hay bóng bật ra đều = BLANK, chờ clip P2-5.

### 5.5 Nguyên tắc rút ra cho engine (không thành luật, chỉ là mapping)

- Rest defence trong engine phải là một MODULE RIÊNG đo ở góc rộng (toàn đội hình), không thể suy từ frame broadcast crop final-third — nếu engine chỉ học từ dữ liệu kiểu này, nó sẽ học sai rằng "lúc ghi bàn không còn ai phía sau" (vì phía sau ngoài frame).
- Tầng tư duy không được bịa game-state: khi tỉ số UNKNOWN, intent chỉ được viết từ restart + vị trí + số visible; mọi câu có "vì đang dẫn/thua" đều cấm trong dữ liệu này.

## 6. Đối chiếu chiến thuật P2-2 + CLOSING 8h

| Nguồn đối chiếu | Điểm khớp / khác | Ghi chú |
|---|---|---|
| tactics P2-2 §1.1: "City KHÔNG press có tổ chức trong bất kỳ cửa sổ nào sau khi ghi bàn" | KHỚP ở mức quan sát trong P2-3: không thấy pressing swarm của City trong bất kỳ frame rộng nào của 7 cửa sổ (chỉ thấy goal-side shape + duel đơn lẻ). Nhưng P2-3 đo rest defence, không đo press sau bàn — đây là khớp phụ, không phải kiểm chứng lại claim đó | Không nâng thành luật |
| tactics P2-2 §1.2: build-up sau thủng lưới không đồng nhất | KHÔNG ÁP DỤNG: P2-3 không đo build-up Liverpool sau bàn (các cửa sổ P2-3 kết thúc ở bàn thắng, không mở sau bàn) — không dùng P2-3 để xác nhận hay bác claim này | Tránh dùng chéo |
| CLOSING §2.2 bảng 4 bàn (L15/cover phía Liverpool) | GIỮ NGUYÊN, không sửa: vòng 02 (bàn 1: 0 cover), vòng 01 (bàn 4: 1 presser + 0 cover), vòng 03 (bàn 2: BLANK), vòng 04 (bàn 3: 0 cover ở frame bóng bay, presser BLANK). P2-3 không bắt lại frame sút nào nên không đổi bất kỳ số nào trong bảng đó | Số Liverpool ≠ số City trong file này |
| CLOSING §3.1: GK save prob có điều kiện "cần đối chiếu cả 4 bàn + peak 1380/2180/4030 (P2-3) trước khi đổi" | ĐÃ ĐỐI CHIẾU, KẾT QUẢ ÂM: 3 peak đóng góp 0 cú sút chốt (2 presence + dừng trận, 1 ứng viên chưa phân xử) → mẫu sút vẫn là 4 bàn, không đủ cơ sở đổi base 0.69. Đề xuất giữ nguyên câu hỏi đo, không đổi số | Chờ P2-5 phân xử f4028 |
| CLOSING §3.1: rest-defence arrival time | BLANK toàn hạng mục (không có episode về kịp/không kịp nào) → thông số này vẫn là đề xuất chưa có ca đo mới | Không thêm ca |
| CLOSING §4/§5 (8 quyết định chờ ba) | KHÔNG TỰ QUYẾT mục nào: scorer bàn 3 vẫn HIGH-theo-ăn-mừng; CROSS vẫn BLANK; cử chỉ t=5110, carrier W4 "2x", RECYCLE/HOLD catalog, nhãn W7, clip liên tục, thông số bổ sung — tất cả vẫn chờ ba | File này chỉ thêm 2 câu hỏi mới ở §7, không quyết thay |

## 7. Câu hỏi mới nảy sinh (chuyển ba/dossier, KHÔNG tự quyết)

1. **Có chấp nhận "presence + dừng trận" làm giải thích cho crowd-noise peak không?** Cả 3 peak đều khớp mẫu "final-third presence rồi dừng trận" (1380: thẻ vàng; 2180: trọng tài ra hiệu; 4030: GK nằm rồi đứng). Nếu ba chấp nhận, các peak sau này nên mổ theo cặp "presence → stoppage" thay vì tìm sút. Nếu không, 3 peak này vẫn là "peak chưa giải thích được".
2. **Bàn 1 có tính là "bàn từ bóng chết" không?** Cửa sổ bàn 1 mở đầu bằng cầu thủ City ôm bóng + trọng tài (f2256–2262) rồi mới tới live rộng final-third. Nếu ba chấp nhận, bàn 1 cần chuyển sang pool P2-5 (set-piece routine) thay vì pool bàn thắng bóng sống. File này giữ mức "tình huống bóng chết quan sát được, loại chưa phân xử" cho tới khi ba/P2-5 quyết.

## 8. Đếm file (đếm bằng find, không bịa)

- Frame: 323 file .jpg 1fps (7 cửa sổ: 4×35 + 3×61) + 7 sheet tổng hợp = 330 file trong `pass2-P2-3/frames/`.
- Báo cáo: 4 file .md trong `pass2-P2-3/` (file này + players + events + params).
- Tổng thư mục pass2-P2-3: 334 file. Không sửa INDEX.md, CYCLE.md, pass2-P2-2/ hay bất kỳ file nào ngoài thư mục này.
