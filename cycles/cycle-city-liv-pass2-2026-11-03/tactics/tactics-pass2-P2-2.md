# Chiến thuật pass 2 — P2-2: Liverpool BUILD-UP sau khi thủng lưới

- ☐ Not done — hạng mục P2-2 chỉ, chưa qua LAP-10X, chưa qua audit theo vòng, chưa qua QC độc lập, không ghi green_bug_free.
- Nguồn: video `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, KHÔNG scorebug, KHÔNG đồng hồ). Chỉ dùng thời gian video, không quy ra phút trận. Tỉ số chung cuộc UNKNOWN; bàn Liverpool KHÔNG QUAN SÁT ĐƯỢC, không phải Liverpool không ghi bàn.
- Frame: 390 frame 1fps tự tách trong hạng mục này tại `tactics/frames-pass2-P2-2/` (g1_0001–0130 = t2320–2449; g2_0001–0130 = t2830–2959; g3_0001–0130 = t3180–3309) + 3 sheet tổng quan `tactics/sheet-pass2-P2-2-g{1,2,3}.jpg`. Cách tính mốc: frame gN_kkkk ≈ t = start + kkkk − 1, dung sai ±2s.
- Kế thừa: CYCLE pass 2 (`../CYCLE.md`) + file chốt cycle 8h (`../../cycle-city-liv-8h-2026-11-03/tactics/tactics-closing-2026-11-03.md` §2, §3, §5). Các quyết định chờ ba ở CLOSING §4/§5 KHÔNG được tự quyết thay trong file này — scorer bàn 3 giữ mức HIGH-theo-ăn-mừng (#42 SEMENYO), chưa frame-proven; CROSS là chuyền hay action riêng vẫn chờ quyết, nên class file 61 của các đường đưa bóng cuối vào vòng cấm (nếu có) giữ BLANK.
- Luật phase: mỗi đội ghi state từ dữ liệu của chính nó, cấm suy phủ định; cặp state hai đội luôn khác nhau; restart → BUILD-UP trước rồi mới switch; frame cutaway (HLV, CĐV, cận cảnh mặt, ăn mừng cận cảnh, replay) và stat trên board quảng cáo KHÔNG phải dữ liệu trận đấu, loại ra khỏi state live.
- Phạm vi: chỉ 3 đoạn mới (sau bàn 1/2/3). Sau bàn 4 DÙNG LẠI dữ liệu vòng 01 cycle 8h, không mổ lại.

## 1. Tóm tắt — kết luận ghi trước để khỏi đọc lệch

1. Cả 4 đợt build-up sau thủng lưới đều bắt đầu bằng Liverpool BUILD-UP theo luật restart, và City đều KHÔNG press có tổ chức trong bất kỳ cửa sổ nào: City goal-side, không presser nào trong khoảng 5m nhìn thấy được ở các frame wide, không có episode press tập thể nào đo được. Đây là counter-example cho giả thuyết "đội vừa ghi bàn sẽ press ngay" — ít nhất trong 4 cửa sổ này, giả thuyết đó không đứng.
2. Build-up sau thủng lưới KHÔNG đồng nhất. Tốc độ tới vùng cầu môn City khác hẳn nhau: bàn 1 có bằng chứng vùng cầu môn City chỉ khoảng 10s sau frame đội hình kickoff; bàn 3 tới vùng cầu môn City sau khoảng 50s từ bằng chứng build-up đầu tiên; bàn 2 chỉ tới nửa sân City sau khoảng 75s rồi recycle, không có bằng chứng vào vòng cấm; bàn 4 không có bằng chứng vào final-third trong 90s cửa sổ vòng 01. Vì vậy không được ghi "build-up sau thủng lưới luôn nhanh" hay "luôn chậm" — cả hai đều sai với dữ liệu.
3. Không đợt nào trong 4 đợt cho ra cú sút trong cửa sổ quan sát, không đợt nào cho ra set-piece có tổ chức đo chắc được. Outcome cuối của cả 4 đợt đều là UNKNOWN (cửa sổ cắt khi Liverpool vẫn cầm bóng hoặc khi vùng bóng đã về giữa sân với carrier không đọc chắc), không phải "build-up thất bại" hay "build-up thành công".
4. So sánh với "build-up thường" — GIỚI HẠN RÕ: trong pass 1 không có baseline nào đo được cho build-up thường của Liverpool từ sân nhà (W1 là Liverpool containment khi City cầm bóng, W2/W8 là Liverpool probing ở final-third, không phải build-up từ sân nhà). Vì vậy file này CHỈ so sánh 4 đợt sau thủng lưới với nhau và với đợt bàn 4, không kết luận build-up sau thủng lưới khác build-up thường ở điểm nào — điểm đó là BLANK cho tới khi có baseline đo được.

## 2. Cặp state từng lát cắt

Ký hiệu: (state_City, state_Liverpool). "VISIBLE" = chỉ đếm cầu thủ thấy trong frame. Ngoài frame = UNKNOWN, không suy.

### 2.1 Sau bàn 1 — kickoff bắt được, final-third sớm, recycle, zone switch BLANK về sự kiện đổi bóng

| Lát cắt (video t) | Cặp state | Bằng chứng frame | Độ tin cậy |
|---|---|---|---|
| 2320–2352 | (City CELEBRATION, Liverpool REACTION) — không phải state trận đấu | g1_0001–0033: ăn mừng, replay, bench cutaway (g1_0030, g1_0033) | Loại ra khỏi live |
| ~2353–2355 | (City KICKOFF FORMATION, Liverpool BUILD-UP sau restart) | g1_0034–0036: wide, hai đội dàn quanh vòng tròn giữa sân, Liverpool cầm bóng triển khai theo luật restart | Trung bình — frame đội hình rõ, khoảnh khắc bóng lăn khỏi điểm giữa sân không bắt được chính xác từng giây |
| 2359–2374 | (City GOAL-SIDE SHAPE, Liverpool PROGRESSION → FINAL-THIRD PROBING) | g1_0040: wide giữa sân; g1_0045 (2364): vùng cầu môn City (GK áo xanh lá) ở góc trái frame, các áo đỏ tiến lên; g1_0050 (2369), g1_0055 (2374): các áo đỏ quanh vùng cầu môn City, các áo xanh goal-side, không presser nào lao ra tắc bóng đo chắc | Trung bình cho vùng bóng (bóng 360p khó đọc); cao cho "không có episode press tập thể" trong các frame wide |
| 2379–2389 | (City GOAL-SIDE SHAPE, Liverpool POSSESSION RECYCLE — ứng viên, xem §5) | g1_0060 (2379), g1_0065 (2384), g1_0070 (2389): vùng bóng về giữa sân, các áo đỏ dàn rộng, các áo xanh goal-side | Trung bình — recycle suy từ hướng di chuyển của vùng bóng, không phải từ một đường chuyền đọc chắc |
| 2399 | (City SINGLE-SIDE APPROACH, Liverpool BACK-PRESSURE CARRY — lát cận live) | g1_0080: cận live, carrier đỏ tóc vàng mang bóng, bóng ở chân, hậu vệ xanh nhạt tư thế thấp ở phía trái carrier, chưa có tắc bóng trước mặt | Cao cho cơ chế 1v1 trong frame; thấp cho số áo (không đọc được) và cho outcome sau frame |
| 2409–2414 | (City GOAL-SIDE SHAPE, Liverpool POSSESSION, middle third) | g1_0090 (2409), g1_0095 (2414): wide, các áo đỏ và xanh dàn ở giữa sân / nửa sân City, không sút, không tranh chấp đo chắc | Trung bình |
| 2419 | ZONE SWITCH — vùng bóng sang nửa sân Liverpool | g1_0100: cầu môn có GK áo vàng (Liverpool) ở góc phải-trên frame, cầu thủ xanh nhạt đã lên cao ở nửa sân Liverpool | Trung bình cho vùng bóng; sự kiện đổi bóng (tắc bóng / cắt bóng / chuyền hỏng) = BLANK ở 1fps — không gán cho một pha cụ thể |
| 2429–2449 | (City POSSESSION / Liverpool GOAL-SIDE SHAPE — chỉ phần visible, Liverpool POSSESSION middle third) | g1_0110 (2429), g1_0120 (2439), g1_0130 (2449): vòng tròn giữa sân, hai đội dàn rộng, bóng không đọc chắc ở frame cuối | Thấp cho đội cầm bóng ở 2449 — carrier = BLANK, không ghi Liverpool vẫn cầm bóng tới cuối cửa sổ |

- Thời lượng build-up có bằng chứng của Liverpool sau bàn 1: từ kickoff ~2354 tới bằng chứng possession cuối cùng đọc chắc ở 2414 = khoảng 60s. Từ 2419 trở đi, build-up này không còn bằng chứng possession liên tục — outcome = UNKNOWN, không ghi "Liverpool mất bóng ở giây X".
- Từng đường chuyền trong đợt này: BLANK (bóng không đọc chắc ở 360p trong frame rộng; chỉ có vùng bóng + hướng di chuyển). Vì vậy không ghi đợt này là "chuyền dài lên" hay "ban ngắn từ dưới lên" — tuyến chuyền cụ thể = BLANK, chỉ ghi tuyến vùng: sân nhà → giữa sân → final-third City → recycle về giữa sân.

### 2.2 Sau bàn 2 — kickoff không bắt được trực tiếp, build-up chậm, recycle, không vào vòng cấm

| Lát cắt (video t) | Cặp state | Bằng chứng frame | Độ tin cậy |
|---|---|---|---|
| 2830–2834 | (City CELEBRATION, Liverpool REACTION) — không phải state | g2_0001–0005: ăn mừng ôm nhau | Loại ra |
| 2834–2839 | KICKOFF — KHOẢNG BLANK | g2_0005 (2834) vẫn là ăn mừng; g2_0010 (2839) đã là wide live ở nửa sân Liverpool (GK áo vàng ở góc phải-trên, các áo đỏ triển khai) | Kickoff instant = BLANK — chỉ khoanh được khoảng (2834, 2839]; không có frame vòng tròn giữa sân nào trong khoảng này |
| 2839–2854 | (City GOAL-SIDE SHAPE, Liverpool BUILD-UP, sân nhà → giữa sân) | g2_0010 (2839): nửa sân Liverpool, các áo đỏ cầm bóng triển khai; g2_0015 (2844): cùng nửa sân, cầu thủ đỏ ở trung tâm dưới frame với bóng; g2_0025 (2854): giữa sân, các áo đỏ dàn rộng, các áo xanh goal-side | Trung bình |
| 2864–2884 | LIVE UNKNOWN (replay + cutaway xen vào) | g2_0035 (2864): replay cận cảnh bóng bay về cầu môn (là replay bàn 2, không phải live); g2_0045 (2874): bench cutaway; g2_0055 (2884): cận cảnh cầu thủ City (cutaway) | Không ghi state live trong khoảng này |
| 2894–2904 | (City GOAL-SIDE SHAPE, Liverpool BUILD-UP, sân nhà → giữa sân, lần 2) | g2_0065 (2894): nửa sân Liverpool (GK áo vàng góc phải-trên), các áo đỏ triển khai; g2_0075 (2904): vòng tròn giữa sân, hai đội dàn rộng | Trung bình — không xác nhận được đây là cùng một đợt build-up với 2839–2854 hay một đợt mới sau một lần mất bóng không quan sát được; ghi tách, không gộp |
| 2914 | (City GOAL-SIDE SHAPE, Liverpool PROGRESSION, nửa sân City) | g2_0085: vùng bóng ở nửa sân City (vạch giữa sân ở mép phải frame), các áo đỏ tiến lên, các áo xanh goal-side | Trung bình cho vùng bóng; không có cầu môn trong frame nên không ghi "vào final-third" — chỉ ghi "nửa sân City" |
| 2924–2954 | (City GOAL-SIDE SHAPE, Liverpool POSSESSION, middle third) | g2_0095 (2924): vòng tròn giữa sân; g2_0115 (2944), g2_0125 (2954): giữa sân, hai đội dàn rộng, không sút, không tranh chấp đo chắc | Trung bình cho vùng bóng; carrier ở 2954 = BLANK |
| 2934 | LIVE UNKNOWN (cutaway xen vào) | g2_0105: cận cảnh lưng áo City số 9 (cutaway, loại ra) | Không dùng làm state |

- Thời lượng build-up có bằng chứng sau bàn 2: từ bằng chứng đầu tiên 2839 tới bằng chứng cuối 2954 = khoảng 115s, nhưng bị ngắt bởi replay/cutaway ở 2864–2884 và 2934, nên đây là tổng cửa sổ quan sát, không phải một đợt possession liên tục đã chứng minh được. Không có cú sút, không có bằng chứng vào vòng cấm City, không có set-piece trong cửa sổ này.
- Từng đường chuyền: BLANK, cùng lý do như §2.1. Tuyến vùng: sân nhà Liverpool → giữa sân → nửa sân City (2914) → recycle về giữa sân.

### 2.3 Sau bàn 3 — kickoff khoanh khoảng, build-up từ sân nhà lên tới vùng cầu môn City, cửa sổ kết thúc khi Liverpool vẫn ở đó

| Lát cắt (video t) | Cặp state | Bằng chứng frame | Độ tin cậy |
|---|---|---|---|
| 3180–3214 | (City CELEBRATION + REPLAY, Liverpool REACTION) — không phải state | g3_0001–0035: ăn mừng, replay góc sau cầu môn (g3_0025 ở 3204: cầu thủ City với bóng, GK áo vàng — là replay bàn 3; g3_0035 ở 3214: bóng cận cảnh trước cầu môn — replay) | Loại ra |
| 3219 | REACTION — không phải state | g3_0040: cận cảnh mặt cầu thủ đỏ (cutaway, loại ra; không dùng để gán tên hay hành động live) | Loại ra |
| 3214–3224 | KICKOFF — KHOẢNG BLANK | g3_0035 (3214) vẫn là replay; g3_0045 (3224) đã là wide live ở nửa sân Liverpool (GK áo vàng góc trái-trên, các áo đỏ triển khai, các áo xanh goal-side) | Kickoff instant = BLANK — khoanh khoảng (3214, 3224]; không có frame vòng tròn giữa sân nào trong khoảng này |
| 3224–3234 | (City GOAL-SIDE SHAPE, Liverpool BUILD-UP, sân nhà) | g3_0045 (3224), g3_0055 (3234): nửa sân Liverpool, các áo đỏ cầm bóng triển khai, các áo xanh goal-side, không presser nào lao lên tắc bóng đo chắc | Trung bình |
| 3244–3264 | (City GOAL-SIDE SHAPE, Liverpool PROGRESSION, middle third) | g3_0065 (3244): giữa sân, vùng bóng ở trung tâm; g3_0085 (3264): vòng tròn giữa sân, hai đội dàn rộng | Trung bình — 3254 là bench cutaway (g3_0075), live trong khoảng đó = UNKNOWN |
| 3274–3304 | (City GOAL-SIDE SHAPE / BOX DEFENCE, Liverpool FINAL-THIRD PROBING) | g3_0095 (3274), g3_0105 (3284), g3_0125 (3304): vùng cầu môn City (GK áo xanh lá trong cầu môn), các áo đỏ quanh vùng cấm, các áo xanh goal-side; g3_0115 (3294): giữa sân / rìa final-third, các áo đỏ dàn rộng | Trung bình cho vùng bóng; không có cú sút nào quan sát được trong các frame này; bóng ở 3294 không đọc chắc |
- Thời lượng build-up có bằng chứng sau bàn 3: từ bằng chứng đầu tiên 3224 tới bằng chứng cuối 3304 = khoảng 80s. Cửa sổ kết thúc (3309) khi Liverpool vẫn ở vùng cầu môn City trong frame cuối cùng đọc được — outcome = UNKNOWN, không ghi "build-up kết thúc bằng sút / mất bóng / phạt góc".
- Từng đường chuyền: BLANK. Tuyến vùng: sân nhà Liverpool → giữa sân → vùng cầu môn City, không recycle về giữa sân trong cửa sổ này (khác bàn 1 và bàn 2).

### 2.4 Sau bàn 4 — DÙNG LẠI vòng 01, không mổ lại

- Kickoff khoảng t≈3630 → Liverpool BUILD-UP theo luật restart → tới t≈3720 Liverpool vẫn cầm bóng ở khu giữa sân, City goal-side, không presser City nào trong khoảng 5m nhìn thấy được. Switch từ BUILD-UP sang state khác = BLANK (live bị cắt bởi replay/ăn mừng/khán đài ở 3641–3675 và 3696–3710). Outcome đợt 3676–3720 = UNKNOWN (đoạn cắt khi Liverpool vẫn cầm bóng).
- Thời lượng: khoảng 90s (3630–3720), không có bằng chứng vào final-third trong cửa sổ vòng 01.
- Mâu thuẫn 3720 (BUILD-UP theo nhãn CYCLE vs PROGRESSION theo một ghi chú giờ 1 trước đó) VẪN MỞ — file này không chọn một bên, không dùng đợt bàn 4 để phân xử, và không mượn đợt bàn 4 gán sang bàn 1/2/3.

## 3. So sánh 4 đợt — bảng chốt

|  | Sau bàn 1 | Sau bàn 2 | Sau bàn 3 | Sau bàn 4 (vòng 01) |
|---|---|---|---|---|
| Kickoff bắt được trực tiếp? | CÓ — đội hình ở 2353–2355 | KHÔNG — khoảng (2834, 2839] | KHÔNG — khoảng (3214, 3224] | CÓ — khoảng t≈3630 (frame dossier) |
| Bằng chứng build-up đầu tiên | 2353, vòng tròn giữa sân | 2839, nửa sân Liverpool | 3224, nửa sân Liverpool | 3630, giữa sân |
| Tới nửa sân City sau | ~2359–2364 (vài giây sau đội hình) | 2914 (~75s sau bằng chứng đầu) | 3244–3264 (~20–40s) | Không có bằng chứng trong cửa sổ |
| Tới vùng cầu môn City sau | 2364–2374 (~10–20s sau đội hình) | Không có bằng chứng | 3274 (~50s sau bằng chứng đầu) | Không có bằng chứng |
| Recycle về giữa sân? | CÓ — 2379–2389 | CÓ — 2924–2954 | KHÔNG trong cửa sổ | Không áp dụng (chưa rời giữa sân) |
| Cú sút trong cửa sổ? | 0 | 0 | 0 | 0 |
| Set-piece có tổ chức? | Không quan sát được | Không quan sát được | Không quan sát được | Không quan sát được |
| City press có tổ chức? | Không quan sát được | Không quan sát được | Không quan sát được | Không quan sát được |
| Outcome cuối cửa sổ | UNKNOWN (vùng bóng sang nửa sân Liverpool ở 2419, sự kiện đổi bóng BLANK; giữa sân tới 2449 với carrier BLANK) | UNKNOWN (vẫn giữa sân ở 2954) | UNKNOWN (vẫn vùng cầu môn City ở 3304) | UNKNOWN (vẫn giữa sân ở 3720) |
| Thời lượng có bằng chứng | ~60s (2354–2414) | ~115s cửa sổ, ngắt quãng (2839–2954) | ~80s (3224–3304) | ~90s (3630–3720) |

- Shape chung (cả 4 đợt, mức visible): Liverpool dàn rộng khi cầm bóng, không xếp hẹp; City goal-side, không dâng line press; không đợt nào cho thấy Liverpool xếp 3-2-5 hay 2-2-6 đo chắc được ở 360p — shape số đếm toàn đội = UNKNOWN (ngoài frame = UNKNOWN), chỉ ghi dàn rộng / goal-side ở mức mô tả.
- Tốc độ: không đo được bằng m/s ở 360p/1fps — "nhanh/chậm" ở đây chỉ là thời gian từ bằng chứng đầu tới bằng chứng vùng, không phải vận tốc cầu thủ hay bóng. Không ghi cầu thủ nào chạy nhanh hơn sau thủng lưới.
- Tuyến: cả 4 đợt đều đi qua giữa sân; không đợt nào cho thấy một tuyến biên cố định hay một đường chuyền dài đọc chắc được — tuyến chuyền cụ thể = BLANK cho cả 4 đợt.

## 4. Vì sao build-up diễn ra như vậy — chỉ ghi điều frame cho phép

1. City không press sau khi ghi bàn là điều kiện cho phép cả 4 đợt tồn tại lâu như vậy: không có episode press nào buộc Liverpool phải phá bóng sớm trong các frame wide. Nhưng đây là điều kiện cần, không phải nguyên nhân đủ — frame không cho biết City "chủ động không press" hay "press nhưng không vào frame"; chỉ ghi "không quan sát được press có tổ chức".
2. Sự khác nhau về tốc độ tới vùng cầu môn City không giải thích được bằng một yếu tố duy nhất từ frame: bàn 1 tới sớm nhưng recycle ngay (không ở lại final-third), bàn 3 tới chậm hơn nhưng ở lại vùng cầu môn tới cuối cửa sổ, bàn 2 tới nửa sân rồi recycle, bàn 4 không rời giữa sân. Không có dữ liệu về chỉ đạo HLV, về mệt mỏi, hay về tỉ số thật (UNKNOWN) để gán nguyên nhân — mọi nguyên nhân sâu hơn đều là BLANK.
3. Lát cận 1v1 ở 2399 (sau bàn 1) cho thấy Liverpool vẫn dùng carry cá nhân qua presser đơn lẻ trong build-up sau thủng lưới, giống cơ chế back-pressure carry ở W4 — nhưng đây là một frame duy nhất, không nâng thành "mẫu build-up sau thủng lưới". Carrier ở frame này và carrier W4 đều là cầu thủ đỏ tóc vàng, nhưng tính liên tục giữa hai pha KHÔNG chứng minh được (số áo không đọc được ở frame 2399), nên không gộp thành một cầu thủ trong file players.

## 5. Verdict file 56 (chỉ cho các claim kiểm chứng được trong hạng mục này)

| Claim | Verdict | Bằng chứng |
|---|---|---|
| Liverpool build-up sau thủng lưới luôn nhanh (tới final-third trong <30s) | SAI | Bàn 2 (~75s mới tới nửa sân, không vào vòng cấm), bàn 4 (90s không rời giữa sân) là counter-example trực tiếp |
| City press ngay sau khi ghi bàn | THIẾU (counter-example ở mức quan sát) | 0 episode press có tổ chức nào trong cả 4 cửa sổ; nhưng "City không press" ở mức toàn trận thì chưa chứng minh được — chỉ ghi "không quan sát được trong các cửa sổ này" |
| Build-up sau thủng lưới khác build-up thường | THIẾU | Không có baseline build-up thường của Liverpool từ sân nhà nào được đo trong pass 1 để đối chiếu — claim này không kiểm chứng được từ dữ liệu hiện có, không phải là đúng hay sai |
| Liverpool sau thủng lưới luôn vào được final-third | SAI | Bàn 2 và bàn 4 không có bằng chứng vào final-third trong cửa sổ |
| POSSESSION RECYCLE là state riêng tách khỏi BUILD-UP/PROGRESSION (lát 2379–2389 sau bàn 1, và 2924–2954 sau bàn 2) | THIẾU | Mới có 2 lát cắt ủng hộ tên này (cộng lát W7 ở cycle 8h); cần thêm ca recycle ở các trận/đoạn khác trước khi đề xuất khóa — giữ ở mức ứng viên, có tranh chấp về ngưỡng như vòng 06 cycle 8h đã ghi |

## 6. Điểm còn BLANK — danh sách chốt

1. Kickoff instant sau bàn 2 và sau bàn 3 (chỉ khoanh được khoảng, do ăn mừng/replay chen vào). Kickoff sau bàn 1 chỉ có frame đội hình, không có frame bóng lăn khỏi điểm giữa sân từng giây.
2. Từng đường chuyền trong cả 4 đợt (class file 61 = BLANK có chủ đích; không ép vào build-up/progression/final-third ở mức từng đường).
3. Flag file 54 cho mọi sự kiện trong hạng mục này = BLANK (video không cho expectation, xG, xGoT, hay denominator nào).
4. Sự kiện đổi bóng sau bàn 1 ở khoảng 2414–2419 (vùng bóng sang nửa sân Liverpool) — tắc bóng / cắt bóng / chuyền hỏng đều BLANK.
5. Switch BUILD-UP → state khác sau cả 4 đợt — tất cả đều BLANK (bàn 1: vùng bóng đổi nhưng state sau đó không đọc chắc; bàn 2/3/4: cửa sổ cắt khi vẫn ở state cũ hoặc ở giữa sân).
6. Outcome cuối của cả 4 đợt = UNKNOWN. Không đợt nào được ghi là "thành công" hay "thất bại".
7. Số đếm toàn đội, shape số (3-2-5, 2-2-6, 4-4-2...) trong build-up = UNKNOWN — chỉ ghi dàn rộng / goal-side ở mức mô tả visible.
8. GK Liverpool có tham gia phân phối bóng trong build-up sau thủng lưới hay không = BLANK — các đợt này bắt đầu từ kickoff ở giữa sân, không phải từ GK distribution; GK áo vàng chỉ xuất hiện ở góc frame khi play ở nửa sân Liverpool, không có frame nào cho thấy GK cầm bóng phân phối trong 3 đoạn mới.
9. Build-up thường của Liverpool (baseline để so sánh) = BLANK — chưa được đo trong pass 1.
10. Mâu thuẫn 3720 (BUILD-UP vs PROGRESSION) vẫn mở, không phân xử trong file này.

## 7. Mâu thuẫn mới với thông số đã có

- KHÔNG CÓ mâu thuẫn mới nào với dossier, với CYCLE pass 2, hay với file chốt cycle 8h được phát hiện trong hạng mục này. Cụ thể: không có số áo mới nào đọc được để đối chiếu với dossier #11 (W4) hay #42 (bàn 3); không có claim nào của dossier về build-up sau thủng lưới bị bác hay xác nhận thêm — dossier vốn không có mục build-up sau thủng lưới cho bàn 1/2/3 (CLOSING §3.5 ghi BLANK hoàn toàn), và hạng mục này lấp BLANK đó ở mức "có bằng chứng vùng + thời lượng", không phải ở mức "đã có cơ chế hoàn chỉnh".
- Điểm cần lưu ý, không phải mâu thuẫn: kickoff sau bàn 2 và bàn 3 không bắt được trực tiếp, nên mọi mốc "sau kickoff Xs" cho hai đợt này phải đọc là "sau bằng chứng build-up đầu tiên", không phải "sau khoảnh khắc kickoff". Ai dùng file này để tính thời gian build-up mà lấy mốc kickoff giả định sẽ sai khoảng ±10s.
- Điểm kế thừa, không thay đổi: scorer bàn 3 vẫn HIGH-theo-ăn-mừng, chưa frame-proven; bàn 3 vẫn tách khỏi nhóm "3 bàn Haaland" của P2-1; CYCLE pass 2 vẫn ghi P2-2 đang chạy, file này không tự cập nhật tiến trình CYCLE.
