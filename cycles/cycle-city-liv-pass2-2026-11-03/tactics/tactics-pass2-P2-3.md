# Chiến thuật pass 2 — P2-3: Rest defence của City qua 4 bàn + peak 1380/2180/4030

- ☐ Not done — hạng mục P2-3 phía chiến thuật chỉ, chưa qua LAP-10X, chưa qua audit theo vòng, chưa qua QC độc lập, không ghi green_bug_free.
- Nguồn video duy nhất: `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, KHÔNG scorebug, KHÔNG đồng hồ). Chỉ dùng thời gian video, KHÔNG quy phút trận. Tỉ số chung cuộc UNKNOWN; bàn Liverpool KHÔNG QUAN SÁT ĐƯỢC ≠ Liverpool không ghi bàn.
- Frame: DÙNG LẠI bộ frame hệ thống P2-3 tại `../pass2-P2-3/frames/` (1fps, 7 cửa sổ: pre-goal1 f2256–f2290, pre-goal2 f2776–f2810, pre-goal3 f3125–f3159, pre-goal4 f3556–f3590, peak1380 f1350–f1410, peak2180 f2150–f2210, peak4030 f4000–f4060; tên file = giây video danh nghĩa, dung sai seek ±1–3s) + 7 sheet tổng hợp của hạng mục đó. File chiến thuật này KHÔNG tách frame mới, KHÔNG ghi đè frame cycle cũ. Kiểm chứng trực tiếp trong lúc viết: đã xem lại f1376, f1378, f4028, f2280, f3584, f2180 — cấu trúc frame khớp với đọc của phía hệ thống, không phát sinh số đếm khác.
- Kế thừa: file hệ thống P2-3 (`../pass2-P2-3/pass2-P2-3.md` + players/events/params), file chiến thuật P2-2 (`tactics-pass2-P2-2.md`), CLOSING-pass2 (`../CLOSING-pass2.md`), và FIXES-pass4 (`../../cycle-city-liv-pass4-2026-11-04/FIXES-pass4.md`). Các quyết định đang chờ ba trong CLOSING-pass2 §5 và CLOSING 8h §4/§5 KHÔNG được tự quyết thay trong file này.
- Luật phase: mỗi đội ghi state từ dữ liệu của chính nó, cấm suy phủ định; cặp state hai đội luôn khác nhau; restart → BUILD-UP trước rồi mới switch. Cutaway (HLV, CĐV, cận cảnh mặt, replay, ăn mừng cận cảnh) loại ra khỏi state live; stat trên board quảng cáo KHÔNG phải dữ liệu trận đấu.
- Luật ghi cầu thủ: role + vị trí + hành động nhìn thấy; số áo chỉ ghi khi đọc chắc, không đọc được thì ghi role + "số áo không đọc được", KHÔNG đoán tên. Scorer bàn 3 giữ HIGH-theo-ăn-mừng (#42 SEMENYO), chưa frame-proven. Class file 61 / flag file 54 chỉ ghi khi đủ căn cứ, còn lại BLANK kèm lý do. Thiếu = BLANK, không bịa, không 0/proxy.
- Phạm vi và ranh giới: file này CHỈ làm chiến thuật rest defence City. KHÔNG sửa engine, KHÔNG sửa UI, KHÔNG làm thay phần thông số của chat Hệ thống. Số đếm hai số RD-(a)/RD-(b) lấy từ phía hệ thống P2-3 và chỉ dùng ở mức chiến thuật (đọc shape, không đổi số).

## 0. Định nghĩa đếm — đọc trước khi dùng bảng §1

Theo bài học P2-1, rest defence ghi HAI số, không ghi một số:

- **RD-(a) — số người goal-side visible:** số cầu thủ City VISIBLE nằm phía cầu môn City so với bóng (giữa bóng và cầu môn City). Khi Liverpool tấn công, đây là màn chắn trước cầu môn City. Khi City tấn công, đây là màn chắn rest defence phía sau bóng (đề phòng phản công) — cùng một định nghĩa hình học, chỉ khác hướng tấn công.
- **RD-(b) — số người ở làn sút / bọc lót:** số cầu thủ City VISIBLE nằm trong hành lang trực tiếp từ người có khả năng sút tới cầu môn City, hoặc sát hành lang đó ở vị trí bọc lót. Chỉ có ý nghĩa khi Liverpool đe dọa sút vào cầu môn City. Khi City tấn công, RD-(b) ghi "không áp dụng" (City không tự bọc làn sút của chính mình); cột đối chiếu khi đó ghi số goal-side của Liverpool để giữ liên tục, và số đó là số của PHÍA PHÒNG NGỰ, không phải rest defence của City.
- **Quy tắc BLANK:** camera broadcast crop vào final-third trong ~5–15s cuối mỗi pha ghi bàn khiến cầu thủ City phía sau bóng ngoài frame → RD-(a) = BLANK, không suy từ shape tấn công. Ngoài frame = UNKNOWN. Số "City visible" chỉ là số áo xanh nhạt đếm được trong frame, KHÔNG phải số cầu thủ City trên sân.

## 1. Tóm tắt — kết luận ghi trước để khỏi đọc lệch

1. **Rest defence của City tại thời điểm sút của cả 4 bàn = BLANK toàn bộ.** Đây là phát hiện chiến thuật chính, không phải lỗi ghi chép: broadcast không bao giờ cho thấy màn chắn phía sau bóng của City vào lúc City dứt điểm. Vì vậy mọi câu kiểu "City dâng toàn đội, không còn ai phía sau" hay "City luôn để 3 người ở nhà" đều là suy luận vượt frame — file này không ghi câu nào trong hai câu đó.
2. **Cả hạng mục chỉ có ĐÚNG MỘT cửa sổ đo được màn chắn của City ở mức chặt: peak 1380** (Liverpool tấn công cầu môn City, camera ôm cả bóng lẫn cầu môn City). Ở đó City có RD-(a) ~3–4, RD-(b) ~2–3 — nhưng đó là số ở thời điểm PRESENCE (đang đe dọa), không phải thời điểm sút, vì sau đó không có cú sút nào trong cửa sổ. Rest defence của City dưới áp lực sút thật = 0 ca đo được trong toàn hạng mục.
3. **Cả 3 peak 1380/2180/4030 đều KHÔNG phải cú sút đã chứng minh.** 1380 = Liverpool presence + dừng trận có thẻ vàng (người nhận thẻ UNKNOWN); 2180 = City presence + dừng trận, KHÔNG phải chance của Liverpool (đọc ngược hướng nếu gán peak này cho Liverpool); 4030 = ứng viên sút/cứu ở f4028, chưa chứng minh. Crowd-noise peak ≠ chance/sút — dùng peak làm mẫu sút sẽ nhiễm mẫu.
4. **Shape phòng ngự duy nhất đọc được của City là goal-side containment rải, không phải compact block kín, không phải pressing swarm.** Ở peak 1380, các áo xanh goal-side dàn rải quanh arc/vùng cấm, có người trong làn sút, nhưng không có bước lao ra tắc bóng tập thể nào trong 2 frame đọc được. Và vì không có sút sau đó, không được viết "nhờ bọc lót nên Liverpool không sút được" — nguyên nhân không sút = UNKNOWN (chuyền hỏng, bị cắt, chủ động recycle đều BLANK).
5. **Không có episode nào cho thấy hậu vệ City chạy về kịp/không kịp vùng sút** trong 7 cửa sổ → rest-defence arrival time = BLANK toàn hạng mục. Không có transition chase nào của City để học cách City hồi vị.

## 2. Bảng hai số rest defence từng lát cắt

Chỉ các lát cắt live rộng mới vào bảng. Lát cắt cận cảnh, cutaway, ăn mừng, góc sau cầu môn (không đọc được chiều sâu) không đếm số — ghi rõ lý do. Số lấy từ phía hệ thống P2-3 §1, đã kiểm chứng cấu trúc bằng xem lại frame chốt.

| Lát cắt (video t) | Hướng tấn công | City visible | RD-(a) City goal-side | RD-(b) City làn sút/bọc lót | Đối chiếu: Liverpool goal-side visible |
|---|---|---|---|---|---|
| G1 f2280 (live rộng, final-third) | City → cầu môn Liverpool (phải-trên, GK vàng) | 6 ± 1 | BLANK (camera final-third, cầu thủ City sau bóng ngoài frame) | không áp dụng (City tấn công) | ~8 + GK |
| G1 f2282 (live rộng, final-third) | City → cầu môn Liverpool | 5–6 | BLANK (lý do như trên) | không áp dụng | ~8 + GK |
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

Đọc bảng đúng cách: RD-(a) chỉ đo CHẶT được ở 2 lát cắt P1380. Ở mọi lát cắt City tấn công, RD-(a) = BLANK là kết quả đo lường đúng quy tắc, không phải thiếu sót. Số "City visible" ở các lát cắt đó chỉ đếm người trong frame, KHÔNG được dùng làm "đội hình City lúc ghi bàn". Số goal-side của Liverpool ở cột đối chiếu là số của phía phòng ngự Liverpool, KHÔNG được đọc thành rest defence của City.

## 3. Bốn bàn — rest defence City qua từng bàn, đọc theo chiến thuật

### 3.1 Bàn 1 (t≈2286): pha bóng bắt đầu từ bóng chết, không đo được rest defence

- 2256–2262: cận cảnh bóng chết — cầu thủ City (số áo không đọc được) ôm bóng, trọng tài đứng cạnh. Vị trí các cầu thủ lúc này là vị trí set-piece, KHÔNG phải rest defence chuyển trạng thái. Loại bóng chết cụ thể chưa phân xử (chuyển P2-5 phía hệ thống; theo CLOSING-pass2 §2.4, bàn 1 = POST-DEAD-BALL-UNKNOWN, không phải bàn bóng chết đã chứng minh — ba quyết có đếm nó vào tỉ lệ set-piece không, xem §7).
- 2263–2265: góc sau cầu môn, GK Liverpool áo vàng #25 gần cột — góc này không đọc được chiều sâu đội hình → không đếm RD.
- 2266–2278: cận cảnh/cutaway — loại khỏi live state.
- 2279–2283: live rộng trở lại, City tấn công cầu môn Liverpool (f2280/f2282 như bảng §2). Chỉ ~5 giây live rộng trước bàn — attack start trước 2279 = BLANK.
- 2284–2285: chuyển cảnh bàn thắng (GK vàng nằm trong cầu môn, rồi ăn mừng). Mốc dossier 2286 nằm trong dung sai seek.
- Cặp state tại f2280/f2282 (mức lãnh thổ): (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE). Possession từng đường chuyền = BLANK; không gán tên block chi tiết cho Liverpool.
- Đọc chiến thuật: pha này KHÔNG cho biết gì về rest defence open-play của City — vì điểm xuất phát quan sát được là một tình huống bóng chết, và 5 giây live rộng cuối là final-third crop. Đối chiếu vòng 02: Liverpool 0 cover ở làn sút dù ≥8 áo đỏ goal-side — đó là lỗi của PHÍA PHÒNG NGỰ Liverpool (nhiều người nhưng làn sút trống, xem §6), không phải rest defence của City, và file này không dùng lại số đó làm số City.

### 3.2 Bàn 2 (t≈2806): lát cắt giữa sân duy nhất cho số ước, còn lại BLANK

- 2776–2789: cận cảnh ném biên Liverpool #6 (lưng áo "6"). Restart của Liverpool → theo luật phase, Liverpool BUILD-UP trước. City rest shape lúc ném biên không đếm được (camera cận).
- 2790–2800: live rộng giữa sân, hai đội dàn đều, không thấy pressing swarm của City. f2795: City visible 5, RD-(a) ~3 ước tin cậy thấp — đo TRƯỚC khi City vào final-third ~7–10 giây, không phải màn chắn tại thời điểm sút. Đọc chiến thuật ở mức ước này: City dàn đều giữa sân, không thấy một hàng rest line nào xếp sẵn phía sau bóng — nhưng bóng suy từ cụm duel, không phân giải chắc, nên chỉ ghi "dàn đều ở mức ước", không ghi "City không có rest line".
- 2801–2805: live rộng final-third, City tấn công cầu môn Liverpool (f2802 City ~5, Liverpool ~6 + GK; f2805 City ~3, Liverpool ~7 + GK). RD-(a) BLANK (final-third crop).
- 2806+: ăn mừng; frame sút KHÔNG bắt được — khớp vòng 03. Đường đưa bóng cuối vào vòng cấm: class file 61 = BLANK (chờ quyết CROSS của ba).
- Cặp state: f2795 CHƯA PHÂN LOẠI ĐƯỢC (bóng không phân giải chắc, chỉ ghi lãnh thổ "giữa sân, hai đội dàn đều"); f2802/f2805 (City FINAL-THIRD PRESENCE — mức lãnh thổ, Liverpool GOAL-SIDE SHAPE).
- Kết luận bàn 2: bàn duy nhất có một lát cắt giữa sân cho số ước, nhưng đóng góp 0 số chốt nào cho câu hỏi rest defence tại thời điểm sút.

### 3.3 Bàn 3 (t≈3155): 17 frame cutaway, live rộng chỉ còn final-third

- 3125–3141: cutaway box 17 frame liên tiếp — loại khỏi live state. Đây là lý do cửa sổ bàn 3 không có lát cắt giữa sân nào.
- 3142–3150: live rộng trở lại, City tấn công cầu môn Liverpool (trái-trên, GK vàng). f3150 City ~5, Liverpool ~7 + GK. RD-(a) BLANK (final-third crop).
- 3151–3153: chuyển cảnh bàn thắng, ăn mừng f3153 (quần đọc được "42" — scorer HIGH-theo-ăn-mừng #42 SEMENYO, CHƯA frame-proven ở mức người sút: tiếp xúc sút không phân giải được trong cửa sổ này).
- Cặp state tại f3150: (City FINAL-THIRD PRESENCE — mức lãnh thổ, Liverpool GOAL-SIDE SHAPE). Không gán tên block chi tiết.
- Kết luận bàn 3: rest defence City = BLANK toàn cửa sổ. "City ở final-third ngay từ frame live đầu tiên sau cutaway" chỉ là lãnh thổ của frame đầu tiên quan sát được, không phải bằng chứng City dâng toàn đội (phần lớn đội hình ngoài frame = UNKNOWN).

### 3.4 Bàn 4 (t≈3586): cửa sổ rộng nhất, vẫn BLANK ở thời điểm sút

- 3556–3570: live rộng giữa sân → tấn công dần, hai đội dàn đều, không thấy pressing swarm của City. f3570 City 5, Liverpool ~5; bóng không phân giải chắc → RD-(a) BLANK (nghiêm ngặt hơn bàn 2: ở đây không có cụm duel rõ để suy vị trí bóng).
- 3571–3584: live rộng tiến về final-third, City tấn công cầu môn Liverpool (trái-trên, GK vàng). f3584 City 4–5, Liverpool ~5–6 + GK. RD-(a) BLANK (final-third crop).
- 3585–3590: ăn mừng. Mốc dossier 3586 trong dung sai.
- Cặp state: f3570 CHƯA PHÂN LOẠI ĐƯỢC (bóng BLANK); f3584 (City FINAL-THIRD PRESENCE — mức lãnh thổ, Liverpool GOAL-SIDE SHAPE).
- Đối chiếu vòng 01: vòng 01 bắt được frame sút bàn 4 với 1 presser Liverpool + 0 cover ở làn sút — đó là số phía Liverpool, không phải rest defence City. File này không tách lại frame sút bàn 4 ở 2fps (P2-3 dùng 1fps), nên không bổ sung hay sửa số vòng 01.
- Bài học chiến thuật: độ rộng cửa sổ không cứu được RD-(a) nếu camera cuối pha luôn crop vào vòng cấm. Muốn đo rest defence tại thời điểm sút cần góc rộng ổn định (góc chiến thuật/tactical cam) hoặc clip liên tục có đoạn camera kéo rộng trước sút — cả hai đều không có trong video này.

### 3.5 Tổng kết 4 bàn

| Bàn | Lát cắt giữa sân đo được? | RD-(a) tại thời điểm sút | RD-(b) của City tại thời điểm sút | Đóng góp cho câu hỏi rest defence |
|---|---|---|---|---|
| 1 (2286) | Không (bóng chết + cận cảnh) | BLANK | không áp dụng (City tấn công) | 0 số chốt; chỉ biết pha bóng bắt đầu từ bóng chết |
| 2 (2806) | Có 1 lát ước ~3 (f2795, tin cậy thấp, trước sút ~7–10s) | BLANK | không áp dụng | 1 số ước tham chiếu, không dùng làm số chốt |
| 3 (3155) | Không (17 frame cutaway) | BLANK | không áp dụng | 0 số chốt |
| 4 (3586) | Có nhưng bóng BLANK (f3570) | BLANK | không áp dụng | 0 số chốt |

## 4. Ba peak — phân xử "chance": cả ba đều KHÔNG phải cú sút đã chứng minh

### 4.1 Peak 1380 (1350–1410): Liverpool final-third presence + phạm lỗi/thẻ vàng — cửa sổ duy nhất đo được màn chắn City

- 1350–1368: live rộng, bóng ở khu vực trái/giữa sân, hai đội dàn đều; không có frame sút, không có cầu môn hoàn chỉnh trong nhiều frame → chỉ ghi lãnh thổ, không gán phase.
- 1369–1370: cận cảnh live duel — cầu thủ City áo xanh nhạt vs cầu thủ Liverpool áo đỏ, bóng visible. Đủ 3 yếu tố → dữ liệu live ở mức duel, không đếm RD đội.
- 1371–1373: live rộng trở lại, hướng về cầu môn City.
- 1374–1380: Liverpool ở final-third cầu môn City (trái-trên, GK áo xanh lá trong cầu môn): f1376 RD-(a) ~3, RD-(b) ~2; f1378 RD-(a) ~3–4, RD-(b) ~2–3. Xem lại trực tiếp f1376/f1378 trong lúc viết: các áo xanh goal-side dàn rải quanh arc/vùng cấm (không thành một hàng ngang kín), có người đứng trong hành lang bóng → cầu môn, không thấy bước lao ra tắc bóng tập thể trong 2 frame này.
- 1381–1386: vùng bóng về giữa sân (f1386 live rộng giữa sân, không sút, không tranh chấp đo chắc).
- 1387–1389: dừng trận — f1388 cận cảnh Liverpool #38 hai tay ôm đầu (behaviour, nguyên nhân UNKNOWN: tiếc cơ hội, bị phạm lỗi hay nhận thẻ đều UNKNOWN); f1389 trọng tài giơ THẺ VÀNG lên cao (thẻ vàng là fact; NGƯỜI NHẬN THẺ ngoài frame = UNKNOWN — không gán cho #38 chỉ vì hai frame kề nhau).
- 1390–1410: cận cảnh + duel cận + graphic Emirates FA Cup xen kẽ — không có lát cắt live rộng nào cho thêm số RD; không có sút, không có ăn mừng bàn thắng.
- Cặp state tại f1376/f1378: (Liverpool FINAL-THIRD PRESENCE — mức lãnh thổ, City GOAL-SIDE SHAPE).
- Đọc chiến thuật: đây là màn chắn goal-side CÓ người trong làn sút (RD-(b) ~2–3), khác với Liverpool ở bàn 1 (0 cover tại thời điểm sút theo vòng 02) — NHƯNG so sánh này chỉ ở mức "presence vs shot-instant", không được viết thành "City bọc lót tốt hơn Liverpool" (mẫu khác thời điểm đo, khác mức đe dọa). Shape City ở đây gần họ STATIC GOAL-SIDE HOLD (ứng viên, vòng 02) ở phía City, nhưng khác ở điểm có người trong làn — và vì chỉ có 2 frame đọc được, giữ ở mức mô tả "containment giữ goal-side có người trong làn", không nâng thành state mới.
- Kết luận peak 1380: nhãn "chance" KHÔNG được xác nhận thành cú sút. Đọc đúng nhất: Liverpool có một đợt final-third presence (~1374–1380) rồi bóng về giữa sân, sau đó là một tình huống dừng trận có thẻ vàng (~1387–1389). Crowd-noise peak tại 1380 có thể gắn với đợt presence hoặc với tình huống phạm lỗi ngay sau đó — ở 1fps không gán peak cho một giây cụ thể. Peak này đóng góp 0 cú sút vào mẫu.

### 4.2 Peak 2180 (2150–2210): City final-third presence + dừng trận, KHÔNG phải chance của Liverpool

- 2150–2152: cutaway box — loại ra.
- 2153–2181: live rộng, City tấn công cầu môn Liverpool (phải-trên, GK vàng). f2180 City ~7, Liverpool ~6 + GK; 1 cầu thủ City nằm sân ở giữa frame (nguyên nhân UNKNOWN — không ghi phạm lỗi/chấn thương/diving). Xem lại trực tiếp f2180: các áo đỏ goal-side quanh vòng cấm, các áo xanh dàn ở final-third, không có pressing swarm của Liverpool nào lao ra trong frame. Không có frame sút nào trong đoạn này.
- 2182–2189: dừng trận — f2187 trọng tài ra hiệu với cầu thủ City (số áo không đọc được); không thấy thẻ nào trong các frame đã đọc → có thẻ hay không = chưa quan sát (không ghi "không có thẻ").
- 2190–2210: cận cảnh + duel cận cuối cửa sổ — không có lát cắt live rộng nào cho thêm số RD; không có sút, không có ăn mừng.
- Cặp state tại f2180: (City FINAL-THIRD PRESENCE — mức lãnh thổ, Liverpool GOAL-SIDE SHAPE).
- Kết luận peak 2180: đây là đợt tấn công của CITY, không phải chance của Liverpool — nhãn "chance" nếu hiểu là cơ hội Liverpool thì SAI hướng. Và ngay cả theo hướng City, đợt này cũng không có cú sút nào chứng minh được (chỉ là presence + dừng trận). Peak 2180 đóng góp 0 cú sút vào mẫu. Lưu ý thời gian: cửa sổ này kết thúc ở 2210, cách cửa sổ bàn 1 (bắt đầu 2256) 46 giây — không nối hai cửa sổ thành một pha bóng (khoảng giữa = chưa quan sát).

### 4.3 Peak 4030 (4000–4060): City final-third presence + ứng viên sút/cứu chưa chứng minh

- 4000–4010: cận cảnh — loại khỏi live state.
- 4011–4018: góc sau cầu môn City, GK áo xanh lá gần cầu môn, cụm hai đội ở khoảng giữa sân — góc này không đọc được chiều sâu → không đếm RD. Tình huống dừng/setup tại đầu City, loại đá = chưa quan sát.
- 4019–4023: cận mặt cầu thủ Liverpool — loại ra.
- 4024–4031: live rộng, City tấn công cầu môn Liverpool (phải-trên, GK vàng). f4026 GK đứng/set, City ~5; f4028 GK vàng nằm sát vạch cầu môn, chấm trắng gần cầu môn (ỨNG VIÊN sút + can thiệp của GK — tiếp xúc sút không phân giải, bóng chỉ là chấm trắng, nên sút = CHƯA XÁC NHẬN, cứu thua = CHƯA XÁC NHẬN); f4030 GK đứng lại, bóng vẫn ở khu vực vòng cấm, City ~5. Xem lại trực tiếp f4028: GK vàng nằm trong cầu môn (phải-trên frame), các áo đỏ goal-side quanh vòng cấm, không thấy rõ bóng bay hay tiếp xúc sút. Không có ăn mừng sau đó → không phải bàn thắng.
- 4032–4060: live rộng giữa sân dần, xen cận mặt cầu thủ Liverpool — không có thêm lát cắt final-third nào; không có sút mới.
- Cặp state tại f4026–f4030: (City FINAL-THIRD PRESENCE — mức lãnh thổ, Liverpool GOAL-SIDE SHAPE). Riêng f4028 ghi thêm "GK TRANSITION: đứng → nằm → đứng (f4026 → f4028 → f4030)" ở mức mô tả tư thế trong file chiến thuật này.
- Ghi chú đối chiếu (không phải quyết mới): phía hệ thống P2-5 sau đó đã xem clip liên tục quanh f4028 và xác nhận dive ở mức clip, nhưng SAVE vẫn CHƯA XÁC NHẬN (theo CLOSING-pass2 §2.4). File chiến thuật này giữ mức 1fps (tư thế, chưa gọi dive/save thành fact chiến thuật) và không sửa kết luận hệ thống P2-5.
- Kết luận peak 4030: peak duy nhất trong ba peak có một khoảnh khắc cầu môn (GK nằm ở f4028), nhưng vẫn KHÔNG đủ chuẩn thành cú sút đã chứng minh ở mức chiến thuật 1fps. Peak 4030 đóng góp 0 cú sút chốt vào mẫu cho tới khi có phân xử khác từ ba.

### 4.4 Bảng chốt 3 peak

| Peak | Hướng tấn công chính | Cú sút chứng minh được? | Bàn thắng? | Thẻ/dừng trận? | Đóng góp mẫu sút |
|---|---|---|---|---|---|
| 1380 | Liverpool → cầu môn City | KHÔNG (chỉ presence + duel cận) | Không | CÓ — thẻ vàng f1389, người nhận UNKNOWN | 0 |
| 2180 | City → cầu môn Liverpool | KHÔNG (chỉ presence) | Không | Dừng trận f2187, thẻ = chưa quan sát | 0 |
| 4030 | City → cầu môn Liverpool | CHƯA XÁC NHẬN (ứng viên f4028) | Không | Không (GK đứng→nằm→đứng, chưa gọi là dive/save ở mức 1fps) | 0 (cho tới khi có phân xử khác) |

## 5. Vì sao rest defence City đọc được như vậy — chỉ ghi điều frame cho phép

1. **Broadcast crop là nguyên nhân hệ thống, không phải lỗi chiến thuật của City.** Camera theo bóng vào final-third trong ~5–15 giây cuối mỗi pha ghi bàn, nên màn chắn phía sau bóng của đội tấn công luôn ngoài frame. Bất kỳ engine hay phân tích nào chỉ học từ dữ liệu kiểu này cũng sẽ học sai rằng "lúc ghi bàn không còn ai phía sau" — vì phía sau ngoài frame, không phải vì không có ai.
2. **City không press tập thể trong các lát cắt quan sát được — nhưng đây là absence ở mức frame, không phải luật toàn trận.** Không thấy pressing swarm của City trong bất kỳ frame rộng nào của 7 cửa sổ (chỉ thấy goal-side shape + duel đơn lẻ). Khớp phụ với tactics P2-2 §1.1 ("City KHÔNG press có tổ chức trong bất kỳ cửa sổ nào sau khi ghi bàn") — nhưng P2-3 đo rest defence, không đo press sau bàn, nên đây chỉ là khớp phụ, không phải kiểm chứng lại claim đó, và không nâng thành "City không press".
3. **Số đông goal-side ≠ có cover ở làn sút — bài học này thuộc về phía Liverpool ở các bàn, và là gương soi cho City ở peak 1380.** Liverpool ở bàn 1: ≥8 áo đỏ + GK nhưng 0 người ở làn sút tại thời điểm sút (vòng 02). City ở peak 1380: ~3–4 goal-side và ~2–3 người trong làn ở thời điểm presence. Hai số này khác mức đo (shot-instant vs presence) nên không xếp hạng hai đội — nhưng chúng cùng chứng minh một điểm phương pháp: rest defence phải ghi hai số, một số duy nhất sẽ che giấu lỗi ở làn sút.
4. **Không có dữ liệu về chỉ đạo HLV, mệt mỏi, hay tỉ số thật (UNKNOWN) để gán nguyên nhân sâu hơn** cho việc City dàn đều, goal-side hay không press trong các cửa sổ này. Mọi nguyên nhân sâu hơn đều là BLANK.

## 6. Tầng tư duy cầu thủ (luật ba 2026-11-03 — perception → game-state → style → intent → action → consequence)

Mỗi mục ghi đủ 6 tầng; game-state luôn ghi rõ phần UNKNOWN (tỉ số, phút trận) để không suy động cơ từ tỉ số giả định. "Style" ở đây chỉ là style đọc được từ shape/restart trong frame, không phải triết lý HLV.

### 6.1 Peak 1380 — màn chắn goal-side của City (f1376/f1378)

- Perception: bóng ở cụm duel trái-giữa, cầu môn City phía trái-trên, 2–3 áo xanh trong hành lang bóng → cầu môn, GK xanh lá trong cầu môn.
- Game-state: Liverpool đe dọa ở final-third City; tỉ số UNKNOWN; phút trận UNKNOWN; quân số trong frame: City ~5–6 visible, Liverpool ~4–5 advanced (ngoài frame = UNKNOWN).
- Style: containment giữ goal-side có người trong làn (giữ vị trí giữa bóng và cầu môn, không lao ra tắc bóng tập thể trong 2 frame đọc được).
- Intent: chặn hành lang sút trực tiếp, ép Liverpool phải chuyền ngang hoặc sút qua người.
- Action: giữ vị trí goal-side + 2–3 người đứng trong làn (không thấy bước lao ra tắc bóng nào trong 2 frame này).
- Consequence: không có sút nào sau đó trong cửa sổ (bóng về giữa sân f1386) — không ghi "nhờ bọc lót nên Liverpool không sút được" (nguyên nhân không sút = UNKNOWN).

### 6.2 Bàn 1 — người cầm bóng ở tình huống bóng chết (f2256)

- Perception: bóng trong tay, trọng tài đứng cạnh, đồng đội/đối thủ ngoài frame cận.
- Game-state: restart bóng chết cho City; tỉ số UNKNOWN; quân số UNKNOWN (camera cận).
- Style: tấn công có tổ chức từ bóng chết (không phải phản công vội) — đọc từ việc cầu thủ giữ bóng chờ thay vì phát nhanh.
- Intent: đặt lại bóng vào cuộc theo phương án đã định, chuẩn bị đưa bóng vào khu vực cầu môn Liverpool.
- Action: ôm bóng, chờ trọng tài (frame 2256–2262 giữ nguyên tư thế qua nhiều frame).
- Consequence: ~20 giây sau, live rộng cho thấy City đã ở final-third cầu môn Liverpool (f2279+) và ghi bàn (f2284–2285) — nhưng chuỗi nối giữa "giữ bóng" và "vào final-third" là BLANK (đoạn giữa là cận cảnh, không thấy đường bóng), nên không ghi "quả bóng chết này dẫn trực tiếp tới bàn thắng", chỉ ghi "cùng cửa sổ, trước bàn thắng".

### 6.3 Peak 4030 — GK Liverpool (f4026 → f4028 → f4030)

- Perception: GK vàng đứng/set trong cầu môn (f4026) → nằm sát vạch cầu môn, chấm trắng gần cầu môn (f4028) → đứng lại trong cầu môn (f4030); bóng vẫn ở khu vực vòng cấm.
- Game-state: City presence ở final-third Liverpool; tỉ số UNKNOWN; loại can thiệp = chưa phân xử ở mức chiến thuật 1fps.
- Style: GK giữ cầu môn ở tư thế set, sau đó có hành động đổ người (đọc ở mức tư thế, chưa gọi là dive kỹ thuật trong file này).
- Intent (chỉ ghi ở mức vai trò): bảo vệ cầu môn trước đe dọa — intent cụ thể (đón sút/cắt đường chuyền/bắt bóng bổng) = BLANK vì không thấy bóng bay hay tiếp xúc sút.
- Action: đổi tư thế đứng → nằm → đứng trong 4 giây quan sát.
- Consequence: không bàn thắng (không ăn mừng sau đó); bóng vẫn ở vòng cấm ở f4030 rồi về giữa sân sau 4032 — cứu thua thành công hay bóng đi hết đường biên hay bóng bật ra đều = BLANK ở mức 1fps.

### 6.4 Thẻ vàng peak 1380 (f1388/f1389) — ghi thẻ là fact, không ghi câu chuyện phạm lỗi

- Perception: trọng tài giơ thẻ vàng f1389 sau khi Liverpool #38 ôm đầu f1388.
- Game-state: dừng trận; đội bị phạt, cầu thủ bị phạt = UNKNOWN (người nhận ngoài frame).
- Style/intent/action/consequence của tình huống phạm lỗi: toàn bộ BLANK — không thấy pha phạm lỗi trong frame nào (cận cảnh phản ứng và cận cảnh thẻ không cho biết lỗi gì, ai lỗi). Ghi thẻ là fact, không ghi câu chuyện phạm lỗi, không gán recipient cho #38.

## 7. Đối chiếu, BLANK chốt, và quyết định vẫn chờ ba

### 7.1 Đối chiếu

| Nguồn đối chiếu | Điểm khớp / khác | Ghi chú |
|---|---|---|
| Hệ thống P2-3 §1–§3 | KHỚP về số và về kết luận BLANK: RD-(a) tại thời điểm sút BLANK cả 4 bàn; 3 peak 0 cú sút chốt; lát cắt chặt duy nhất là P1380 | File chiến thuật này không đổi số nào của hệ thống, chỉ đọc shape chiến thuật từ các số đó |
| tactics P2-2 §1.1: "City KHÔNG press có tổ chức trong bất kỳ cửa sổ nào sau khi ghi bàn" | KHỚP ở mức quan sát phụ: không thấy pressing swarm của City trong bất kỳ frame rộng nào của 7 cửa sổ P2-3 | P2-3 không đo press sau bàn — đây là khớp phụ, không phải kiểm chứng lại claim đó |
| tactics P2-2 §1.2: build-up sau thủng lưới không đồng nhất | KHÔNG ÁP DỤNG: P2-3 không đo build-up Liverpool sau bàn (các cửa sổ P2-3 kết thúc ở bàn thắng, không mở sau bàn) — không dùng P2-3 để xác nhận hay bác claim này | Tránh dùng chéo |
| Vòng 01/02 (bàn 4: 1 presser + 0 cover; bàn 1: 0 cover, ≥8 áo đỏ goal-side) | GIỮ NGUYÊN, không sửa: đó là số phía Liverpool, không phải rest defence City | Số Liverpool ≠ số City trong file này |
| FIXES-pass4 (3 điểm đã phân xử) | KHÔNG LÀM LẠI, KHÔNG TỰ SỬA NGƯỢC: gesture t≈5110 actor là City (áo xanh nhạt); W5 là chạy song song rồi phân kỳ, không phải transition chase; carrier W4 chuỗi cận là #22, tên vẫn BLANK, presser KHÔNG gán Khusanov từ cutaway | 3 điểm này nằm ngoài cửa sổ P2-3 (t≈5110, t≈3000, t≈2395–2405 không thuộc 7 cửa sổ này) — P2-3 không có frame nào để kiểm chứng lại, nên không phát sinh bằng chứng ngược; xem §7.3 |

### 7.2 Điểm còn BLANK — danh sách chốt

1. RD-(a) của City tại thời điểm sút của cả 4 bàn = BLANK (final-third crop).
2. RD-(b) của City tại thời điểm sút của Liverpool = không đo được ca nào (Liverpool không có cú sút nào chứng minh được trong 7 cửa sổ).
3. Rest-defence arrival time = BLANK toàn hạng mục (không có episode hậu vệ chạy về vùng sút).
4. Số đếm toàn đội, shape số (3-2-5, 2-2-6, 4-4-2...) = UNKNOWN — chỉ ghi dàn đều / goal-side ở mức mô tả visible.
5. Từng đường chuyền trong cả 7 cửa sổ: class file 61 = BLANK (bóng không phân giải chắc ở frame rộng; đường cuối vào vòng cấm chờ quyết CROSS).
6. Flag file 54 cho mọi sự kiện = BLANK (video không cho expectation, xG, xGoT hay denominator nào).
7. Tỉ số thật tại mỗi thời điểm, phút trận, vị trí giờ nghỉ = UNKNOWN.
8. Người nhận thẻ vàng f1389 = UNKNOWN; nguyên nhân cầu thủ City nằm sân f2180 = UNKNOWN; loại bóng chết ở bàn 1 (2256) và loại setup ở đầu City (4012) = chưa phân xử.
9. Khoảng giữa các cửa sổ = chưa quan sát (đặc biệt 2210→2256: 46s) — không nối các cửa sổ thành một pha bóng hay một chuỗi nguyên nhân.
10. Baseline "rest defence thường" của City (khi City không ở final-third, khi Liverpool cầm bóng ở giữa sân) = BLANK — P2-3 chỉ có 1 lát cắt presence (peak 1380) và 2 lát cắt giữa sân trước các bàn, không đủ làm baseline.

### 7.3 Mâu thuẫn mới — KHÔNG CÓ

- KHÔNG CÓ mâu thuẫn mới nào với dossier, với CLOSING-pass2, với file hệ thống P2-3, hay với FIXES-pass4 được phát hiện trong hạng mục chiến thuật này. Cụ thể: không có frame nào trong 7 cửa sổ P2-3 thuộc các mốc đã phân xử (t≈5110, W5, W4), nên không có bằng chứng ngược nào cho 3 điểm đã phân xử — file này giữ nguyên cả ba, không tự sửa ngược dossier, không tự quyết thay ba.
- Điểm cần lưu ý, không phải mâu thuẫn: ở mức 1fps, f4028 chỉ cho chuỗi tư thế GK đứng → nằm → đứng, trong khi phía hệ thống P2-5 (clip liên tục) đã xác nhận dive ở mức clip nhưng save vẫn chưa xác nhận. Hai mức đọc khác nhau về fps, không mâu thuẫn về outcome (không bàn thắng, save chưa xác nhận) — file này giữ cả hai mức rõ ràng, không gộp thành một fact duy nhất.

### 7.4 Quyết định vẫn chờ ba — toàn bộ, không tự quyết mục nào

1. Scorer bàn 3: cập nhật thành "HIGH (ăn mừng: #42 SEMENYO), chưa frame-proven" hay giữ UNKNOWN? (CLOSING-pass2 §5.1 — file này giữ HIGH-theo-ăn-mừng, chưa frame-proven.)
2. L15 bàn 3, nhãn W7, segment B vòng 06, carrier W4 "2x" vs #22 ở wide, cửa sổ W5, mâu thuẫn 3720, CROSS = class chuyền hay action riêng, các clip liên tục còn lại, các state ứng viên — giữ nguyên trạng thái chờ trong CLOSING-pass2 §5 / CLOSING 8h §4/§5, file này không quyết mục nào.
3. Có chấp nhận "presence + dừng trận" làm giải thích cho crowd-noise peak không? (CLOSING-pass2 §5.14 — cả 3 peak P2-3 đều khớp mẫu "final-third presence rồi dừng trận".)
4. Bàn 1 có tính là "bàn từ bóng chết" không? (CLOSING-pass2 §5.13 — file này giữ POST-DEAD-BALL-UNKNOWN.)
5. Có đưa các bổ sung sau vào khung không: tách lane cover ở thời điểm presence khỏi lane cover ở thời điểm sút (không gộp thành một chỉ số "cover"); định nghĩa RD-(a) thống nhất; quy tắc "crowd peak ≠ shot"; vị trí bóng chết ≠ rest defence open play; quy tắc thẻ không người nhận? (Kế thừa đề xuất S1–S6 của hệ thống P2-3-params, ở mức đề xuất, chưa thành luật.)

## 8. Đếm file và phạm vi ghi

- File chiến thuật mới trong hạng mục này: đúng 4 file .md trong `tactics/` (file này + players + events + params). Không tách frame mới cho hạng mục chiến thuật này (dùng lại 330 frame + 7 sheet của hệ thống P2-3); không sửa `tactics-pass2-P2-2` (3 file) hay bất kỳ file nào khác; không sửa INDEX.md, CYCLE.md, CLOSING-pass2.md hay dossier.
