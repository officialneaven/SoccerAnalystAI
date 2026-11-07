# LEARNING DOSSIER — Full match: Manchester City v Liverpool (Emirates FA Cup 2025-26, Quarter-Final)

- File nguồn: `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4`
- Thời lượng video: 5628 giây (93,8 phút), 640×360, h264 + aac.
- Evidence frames: `videos/learning-city-liv/` (map 20 frame cách 5 phút + cửa sổ goal + cửa sổ windows W1–W8 + peaks 37 frame từ quét âm thanh).
- Trạng thái: HOÀN THÀNH VÒNG 1 — đã quét toàn bộ trận bằng âm thanh khán giả (RMS từng giây, xem phương pháp ở mục 6) và kiểm chứng tất cả đỉnh ồn lớn bằng frame. Set-piece routine, GK dive/save, chuỗi ném biên → BUILD-UP, pressing trigger vẫn CHƯA QUAN SÁT sau cả vòng quét — ghi là chưa quan sát, không ghi là không tồn tại.

## 0. PHƯƠNG PHÁP GHI — LUẬT PHASE MỚI (ba chốt 2026-10-31, áp ngay)

1. **Mỗi đội ghi state từ dữ liệu của chính đội đó.** Cấm suy state đội này từ đội kia bằng phủ định ("City tấn công nên Liverpool thủ" là CẤM).
2. **Phase ghi dạng cặp của trận (state_City, state_Liverpool), hai state luôn khác nhau.** Trùng state là không thể; nếu quan sát cho ra trùng thì xem lại định nghĩa state, không xuất cặp trùng.
3. **Restart → BUILD-UP trước rồi mới switch.** Ném biên vào sân và thủ môn phát bóng đều là BUILD-UP trước, rồi mới chuyển sang state khác. Không nhảy thẳng từ restart sang tấn công.
4. **Catalog mọi state quan sát được, kể cả state chưa có tên.** Không ép quan sát vào khung công/thủ nhị phân. State chưa khớp khung cũ ghi riêng ở mục 6, kèm frame — đó là learnings quý nhất.

## 1. MATCH MAP — những gì xác lập được và không xác lập được

- **Feed này KHÔNG có scorebug thường trực và KHÔNG có đồng hồ trận đấu trong bất kỳ frame nào đã xem** (20 frame map + tất cả cửa sổ). Hệ quả: **phút trận đấu là UNKNOWN**; mọi mốc dưới đây dùng **thời gian video (t = giây từ đầu file)** làm anchor, không quy đổi sang phút trận.
- **Bàn thắng xác lập được: 4 bàn — tất cả của City, theo thứ tự video (video là feed liên tục nên thứ tự video = thứ tự trận đấu):**
  1. **City, video t ≈ 2286 giây (±2 giây).** Chuỗi: t=2280 City tấn công cầu môn Liverpool → t=2284 bóng ở mép vòng cấm, thủ môn Liverpool (áo vàng) trong cầu môn → t=2288 Haaland (lộ số 9 sau lưng) đang ăn mừng → t=2290 Haaland cận cảnh ăn mừng → t=2300 cầu thủ Liverpool đi bộ với dáng vẻ thất vọng trước khán đài nhà đang reo (xác nhận ngược: Liverpool vừa thủng lưới, không phải Liverpool ăn mừng — đọc sai frame này lúc đầu, đã sửa). Scorer: Haaland, độ tin cậy CAO (celebration focus #9), KHÔNG frame-proven (số áo người sút ở frame sút không đọc được).
  2. **City, video t ≈ 2806 giây (±2 giây).** Chuỗi: t=2800 City tấn công cầu môn Liverpool → t=2804 bóng ở biên trái vòng cấm, thủ môn áo vàng trong cầu môn → t=2808 Haaland cận cảnh ăn mừng → t=2810 Haaland chạy về phía khán đài ăn mừng → t=2820 Haaland ôm đồng đội (lưng áo "MA..."). Scorer: Haaland, độ tin cậy CAO (celebration focus), KHÔNG frame-proven.
  3. **City, video t ≈ 3155 giây (±5 giây).** Chuỗi: t=3150 City tấn công cầu môn Liverpool, bóng ở biên trái vòng cấm → t=3160 nhóm City ôm nhau ăn mừng (người ở giữa tóc dreadlocks, số áo không đọc được — KHÔNG phải dáng Haaland) → t=3170 CĐV City ăn mừng trên khán đài. Scorer: UNKNOWN (celebration focus không phải Haaland; không đoán tên).
  4. **City, video t ≈ 3586 giây (±1 giây).** Chuỗi: t=3576 → t=3584 cầu thủ City mang bóng từ biên trái vòng cấm → t=3585 mép vòng cấm, 1 hậu vệ đỏ áp sát → t=3586 sút → t=3587 bóng trong cầu môn → t=3590/3600/3610 ăn mừng xoay quanh Haaland (số 9 + Revolut ở t=3610). Scorer: Haaland, độ tin cậy CAO, KHÔNG frame-proven. Sau bàn: t=3630 bóng lăn lại giữa sân; t=3720 Liverpool cầm bóng triển khai (kickoff sau bàn thua → Liverpool BUILD-UP theo luật restart).
- **Bàn thắng của Liverpool: KHÔNG QUAN SÁT ĐƯỢC.** Tất cả đỉnh ồn lớn đã kiểm chứng bằng frame đều là bàn/chance của City, appeal, hoặc cutaway — không đỉnh nào là Liverpool ăn mừng. (Lưu ý: CĐV khách ồn nhỏ hơn nên một bàn Liverpool trong lúc lặng vẫn có thể lọt lưới phương pháp này — ghi rõ giới hạn, không khẳng định "Liverpool không ghi bàn".)
- **Tỉ số chung cuộc: UNKNOWN.** Không có frame nào cho thấy tỉ số cuối; không suy từ tiêu đề file hay kết quả thật ngoài đời.
- **Vị trí giờ nghỉ giữa hiệp: UNKNOWN.** Video 93,8 phút gợi ý bản ghi đã cắt, nhưng không có bằng chứng frame nào về điểm cắt nên không khẳng định.

## 2. CÁC CỬA SỔ ĐÃ XEM — state từng đội (ghi theo luật mới)

Ký hiệu: cặp (state_City, state_Liverpool). "VISIBLE" = chỉ đếm cầu thủ thấy trong frame, không suy cầu thủ ngoài màn hình.

### W1 — video t=300–310 (đầu trận): (City BUILD-UP, Liverpool MID-BLOCK CONTAINMENT)
- City: cầm bóng ở sân nhà, dàn rộng (hậu vệ dạt biên, 1 người lùi sâu nhận bóng), bóng di chuyển từ phải sang giữa trong 10 giây. State từ dữ liệu City: possession + sân nhà + shape dàn rộng = BUILD-UP.
- Liverpool: các cầu thủ đỏ đứng goal-side, shape giữa sân, KHÔNG có presser nào trong ~5m của người cầm bóng trong cả 3 frame. State từ dữ liệu Liverpool: không pressing quyết liệt, không lùi sâu sát vòng cấm — gọi là MID-BLOCK CONTAINMENT (state ứng viên, xem mục 6), không ghi "defending" chung chung.
- Learning: pressing KHÔNG phải bật/tắt theo bán kính — Liverpool ở gần bóng nhưng không press; model pressing cần trạng thái "containment" riêng, không phải chỉ press/không-press.

### W2 — video t=900–905: (Liverpool FINAL-THIRD PROBING, City COMPACT BLOCK)
- Liverpool cầm bóng ở 1/3 sân City, bóng di chuyển ngang, chưa xuyên được. State Liverpool: final-third possession dạng thăm dò (probing), chưa phải tấn công xuyên phá.
- City: các cầu thủ xanh goal-side, shape nén gần vòng cấm, không ai lao lên press người cầm bóng. State City: COMPACT BLOCK (từ vị trí City, không suy từ Liverpool).
- Learning: final-third cần tách "probing" khỏi "penetration" — cùng là final-third possession nhưng hệ thống đánh giá khác nhau (probing = chưa tạo cơ hội; penetration = phá line). File 61 hiện phân lớp chuyền, chưa phân lớp trạng thái tấn công final-third.

### W3 — video t=1500–1510: (City PROGRESSION, Liverpool SINGLE-SIDE PRESS APPROACH)
- City cầm bóng quanh vòng tròn giữa sân, triển khai lên. Liverpool: 1 cầu thủ đỏ tiếp cận người cầm bóng từ phía bên (side approach), không có pressing 2 người kẹp (clamp) trong frame.
- Learning: pressing mẫu này là single-side approach, không phải 2-man clamp như mẫu OP-3 trận Bournemouth. Module pressing-from-trajectory cần phân biệt approach 1 người (side) với clamp 2 người — hiện module có solo/coordinated nhưng "coordinated" cần định nghĩa rõ có bao gồm side-approach đơn lẻ hay không.

### W4 — video t=2395–2405 (1v1): LIVERPOOL #22 BACK-PRESSURE CARRY, outcome UNKNOWN (sửa 2026-11-04, xem ghi chú sửa cuối file)
- t=2395 (wide): Liverpool (áo đỏ, tóc vàng) mang bóng ở giữa sân, hậu vệ City tiếp cận từ phía trước-bên. (Số áo ở frame wide này chưa đọc lại riêng — dossier cũ ghi #11, xem ghi chú sửa.)
- t=2400 (close-up): #22 khống chế bóng ở chân, hậu vệ City (xanh nhạt) ngay sau lưng #22 — đây là mẫu **back-pressure carry** (sửa 2026-11-04: pass3-C4 đọc chắc "22" ở 7 frame độc lập; dossier cũ ghi #11 là sai cả số chữ số lẫn chữ số đầu) (press từ sau lưng, người mang bóng che bóng bằng thân).
- t=2405: broadcast cắt sang cận cảnh mặt cầu thủ City — outcome của pha 1v1 này là UNKNOWN (không có frame tiếp theo của pha bóng).
- Learning: đây là mẫu back-pressure carry thứ hai sau OP-4 Dalot (trận Bournemouth) — củng cố rằng back-pressure là 1v1 phổ biến, không phải edge case. Motion: cần clip/state "carry dưới áp lực sau lưng" (che bóng + chân xa khống chế) — hiện atlas ghi side/back receive là THIẾU; carry dưới back-pressure cũng THIẾU. Engine: presser từ sau lưng không tự động thắng bóng — carrier giữ được bóng bằng thân trong frame 2400.

### W5 — video t=3000–3005: CHẠY SONG SONG RỒI PHÂN KỲ (không phải transition chase — sửa 2026-11-04, xem ghi chú sửa cuối file)
- Bóng ở giữa sân quanh vòng tròn giữa sân (không phải biên phải); cầu thủ đỏ và cầu thủ xanh chạy song song rồi phân kỳ — đỏ vượt lên trước-phải và bỏ xa, không đuổi City. (Sửa 2026-11-04 theo pass3-C2: nhãn TRANSITION CHASE cho W5 bị bác bằng bằng chứng ngược.)
- Learning (SỬA 2026-11-04: ca W5 không còn là bằng chứng cho mẫu này — pass3-C2 bác cả hai điểm: bóng giữa sân, đỏ không đuổi. Mẫu chase còn là ứng viên chờ ca khác, không dùng W5 nữa.): hậu vệ chạy sprint đuổi từ phía sau là tiền trạng thái cần ghi riêng nếu có ca thật — hiện module chỉ tính episode khi vào 5m.

### Goal window — video t=3576–3720: (City FINAL-THIRD PENETRATION → GOAL, Liverpool GOAL-SIDE REACTION)
- City: carry từ biên trái vòng cấm → sút → bàn. State City: final-third penetration (xuyên phá, khác probing ở W2: lần này bóng đi thẳng vào cầu môn).
- Liverpool: 1 hậu vệ đỏ áp sát người sút + thủ môn áo vàng đứng trong cầu môn; KHÔNG có hậu vệ thứ hai bọc lót trong frame; các cầu thủ Liverpool còn lại ngoài màn hình = UNKNOWN.
- GK: thủ môn đứng set trong cầu môn ở t=3584–3585; ở t=3587 bóng đã trong cầu môn. **Không thấy dive** trong các frame cách nhau 1 giây — nhưng dive có thể xảy ra giữa 2 frame nên ghi là "dive KHÔNG QUAN SÁT ĐƯỢC", không ghi "GK không dive". Learning: GK bị đánh bại bởi sút từ biên trái vòng cấm khi chỉ có 1 hậu vệ áp sát + không có bọc lót trong frame — engine cần kiểm tra: GK save probability khi shot từ góc hẹp + 1 presser có đủ thấp không, và rest defence (bọc lót) có về kịp không.

### W7 — video t=5100–5110 (cuối trận): (Liverpool FINAL-THIRD PROBING, City COMPACT BLOCK)
- Liverpool tấn công cầu môn City (góc trên-phải), cầm bóng ở 1/3 sân City. City: shape nén sâu, goal-side.
- t=5110: 1 cầu thủ City (áo xanh nhạt) giang tay (appeal hoặc ra hiệu) — KHÔNG phải ăn mừng bàn thắng (không có cụm ăn mừng, không có bóng trong lưới trong frame). (Sửa 2026-11-04 theo pass3-C3: crop xác nhận áo xanh nhạt; dossier cũ ghi Liverpool là sai.) Outcome của tình huống này là UNKNOWN — ghi rõ để không nhầm thành bàn thắng.
- Learning: cử chỉ giang tay (appeal/signal) là một hành động cầu thủ có thật nhưng chưa có trong atlas — ứng viên "communication gesture" (không phải clip, là behavior) cho tầng brain: cầu thủ ra hiệu cho trọng tài/đồng đội.

### W8 — video t=5395–5405 (rất cuối trận): (Liverpool FINAL-THIRD PROBING, City DEEP COMPACT BLOCK)
- Liverpool tiếp tục tấn công cầu môn City; City block sâu hơn W7. Nhiều cầu thủ đứng dáng thẳng, không sprint — nhưng ở 360p + frame cách 10 giây, **không đo được reliably walking share hay hands-on-hips** → ghi là KHÔNG QUAN SÁT ĐƯỢC, không ghi "không có dấu hiệu mệt".
- Learning (âm): fatigue-visible cần dữ liệu tốt hơn broadcast 360p cách 10 giây — muốn học fatigue-visible phải xem clip liên tục, không phải frame rời. Đây là giới hạn phương pháp, ghi rõ cho lần xem sau.

### Các frame map khác (chỉ xem 1 frame mỗi điểm, không đủ cho chuỗi)
- t=60/600/1200/1800/2100/2700/3300/3900/4200/4500/4800/5400/5600: t=3300 City tấn công cầu môn Liverpool (GK áo xanh lá trong cầu môn, Liverpool block sâu); t=3900 đội trưởng City (băng đội trưởng) nói chuyện với trọng tài (huy hiệu FIFA) — bằng chứng cho luật captains-only giao tiếp trọng tài (file 69); t=4200 cận cảnh đội trưởng City; t=4800 khán đài (không phải diễn biến sân). Các frame đơn này chỉ dùng làm map, không dùng kết luận chuỗi.

### Cửa sổ từ quét âm thanh (peaks) — đã kiểm chứng bằng frame

- **Peak 1030–1120 (appeal, KHÔNG phải bàn thắng):** t=1030 City tấn công cầu môn Liverpool, 1 cầu thủ Liverpool nằm sân gần vòng cấm (nguyên nhân nằm sân UNKNOWN: tắc bóng/ngã/diving đều có thể ở 1 frame) → t=1040 đội trưởng City giang tay appeal → t=1050 Haaland #9 đuổi bóng, trận đấu tiếp tục (không thấy trọng tài chỉ tay vào chấm phạt đền trong các frame đã xem; quyết định trọng tài là UNKNOWN). Learning: appeal là hành vi có thật, xuất hiện 2 lần trong trận (lần 2: cầu thủ City giang tay ở W7 t=5110 — sửa 2026-11-04).
- **Peak 1380 (City chance, outcome UNKNOWN):** City tấn công cầu môn Liverpool, bóng ở mép vòng cấm, 1 cầu thủ đỏ nằm sân gần đó. 1 frame không đủ kết luận sút/cản/phạt.
- **Peak 1880 (KHÔNG có sự kiện):** bóng ở giữa sân, hai đội dàn đều; bảng quảng cáo hiện dòng "Antoine Semenyo's shot speed: 39mph" — đây là QUẢNG CÁO trên bảng (stat kiểu game), KHÔNG phải dữ liệu trận đấu. Đỉnh ồn ở đây là tiếng khán giả chung, không gắn sự kiện xác định được.
- **Peak 2090 (KHÔNG có sự kiện):** bóng giữa sân, hai đội dàn đều — tiếng ồn chung.
- **Peak 2180 (Liverpool chance, outcome UNKNOWN):** Liverpool tấn công cầu môn City, bóng ở mép vòng cấm, thủ môn áo vàng trong cầu môn. 1 frame không đủ kết luận.
- **Peak 3700 (cutaway, KHÔNG phải sự kiện):** frame toàn khán đài Etihad — broadcast cắt sang CĐV sau bàn thắng 3586, tiếng ồn là dư âm khán đài.
- **Peak 4030 (Liverpool attack, outcome UNKNOWN):** Liverpool tấn công cầu môn City, thủ môn áo xanh lá trong cầu môn, bóng ở 1/3 sân City. 1 frame không đủ kết luận.
- **Cutaway lặp lại — Guardiola trên khán đài (t=3140, t=4800, cùng một góc quay):** HLV City ngồi trên khán đài, tay chắp — broadcast cắt sang ông nhiều lần. Đây KHÔNG phải diễn biến sân; pipeline phân tích video tự động phải phân loại cutaway trước khi trích state, nếu không frame khán đài/HLV sẽ làm nhiễu state detection.
- **Cửa sổ lặng nhất t=1210 (avg −33,72 dB, chưa xem frame):** có thể là pha dừng trận (chấn thương/VAR) hoặc chỉ là lúc lặng — ghi là CHƯA KIỂM CHỨNG, không đoán.

## 3. LEARNINGS THEO PHẦN HỆ THỐNG (mỗi learning: quan sát → phần cải thiện → thay đổi cụ thể)

### Engine — pressing
- L1 (W1): Containment là state riêng, không phải "không press". Đề xuất: thêm state CONTAINMENT vào mô hình pressing (presser goal-side, giữ cự ly, không lao vào) — hiện file 34 có effective/bypassed nhưng chưa có containment như một lựa chọn chiến thuật của presser.
- L2 (W3): Single-side approach phổ biến hơn 2-man clamp trong mẫu này. Đề xuất: định nghĩa lại coordinated trong pressing-from-trajectory: coordinated = 2+ presser cùng lúc trong 5m, còn single-side approach là solo có hướng — tránh gộp.
- L3 (W5 — SỬA 2026-11-04: bằng chứng W5 đã bị bác bởi pass3-C2, đề xuất này chờ ca chase khác, không dùng W5 nữa): Transition chase là tiền trạng thái của pressing episode. Đề xuất: module pressing ghi thêm "chase" (ngoài 5m, đang sprint đuổi) trước khi episode bắt đầu.
- L4 (W4): Back-pressure không tự thắng bóng. Đề xuất: engine không cho presser sau lưng tỉ lệ thắng bóng cao như presser trước mặt; carrier có bonus che bóng khi press từ sau.

### Engine — GK và rest defence
- L5 (Goal window): Bàn thắng đến khi chỉ có 1 hậu vệ áp sát + không bọc lót trong frame. Đề xuất: kiểm tra gkSaveProb và rest defence — khi shot từ biên trái vòng cấm + 1 presser, GK có đủ khả năng cứu không; rest defence count có về kịp không. Nếu engine cho GK cứu quá nhiều trong tình huống này thì GK đang mạnh quá.
- L6 (GK dive): Dive KHÔNG quan sát được ở 1s sampling. Đề xuất: muốn học GK dive phải xem clip liên tục quanh cú sút, không dùng frame rời — ghi vào phương pháp lần sau.

### Engine — phase và shape
- L7 (mọi cửa sổ): Cặp state hai đội luôn khác nhau trong tất cả cửa sổ đã xem (BUILD-UP vs CONTAINMENT, PROBING vs BLOCK, PROGRESSION vs SINGLE-SIDE APPROACH...). Đây là bằng chứng ủng hộ luật phase mới — không cửa sổ nào cho ra cặp trùng.
- L8 (W1/W7/W8): Shape từ broadcast chỉ đếm được cầu thủ VISIBLE. Đề xuất: shape-from-positions KHÔNG được dùng số đếm broadcast làm formation — formation chỉ tin cậy khi có đủ 22 vị trí (tracking) hoặc ghi rõ "partial shape (N visible)".

### Motion / atlas
- L9 (W4): Back-pressure carry là mẫu thứ hai (sau Dalot OP-4). Đề xuất: bổ sung vào danh sách clip/state THIẾU: "carry dưới back-pressure" (thân che bóng, chân xa khống chế), cùng nhóm với side/back receive đang thiếu.
- L10 (W5 — SỬA 2026-11-04: bằng chứng W5 đã bị bác bởi pass3-C2, đề xuất này chờ ca chase khác, không dùng W5 nữa): Transition chase (sprint đuổi từ sau) là locomotion state cần có — hiện taxonomy có tracking back nhưng chưa có "chase at sprint from behind" như một chuyển động riêng.
- L11 (W7): Appeal/signal gesture (giang tay) là behavior chưa có trong atlas. Đề xuất: thêm mục behavior "communication gesture" (không cần clip mocap, là hành vi cho tầng brain).

### Chains / definitions
- L12 (W2 vs Goal window): Final-third cần tách PROBING khỏi PENETRATION. Đề xuất: định nghĩa 2 state con của final-third trong phase-of-play: probing (giữ bóng, chưa xuyên) vs penetration (bóng hướng cầu môn/xuyên line). Tiêu chí đo: penetration = bóng tiến vào vòng cấm hoặc qua line-cluster gần nhất; probing = còn lại.
- L13 (W1): MID-BLOCK CONTAINMENT là state ứng viên (xem mục 6). Đề xuất: đưa vào catalog phase/state với tiêu chí đo: đội không cầm bóng, shape ở giữa sân, không presser trong 5m của người cầm bóng, cầu thủ goal-side.
- L14 (W7/W8): COMPACT BLOCK / DEEP COMPACT BLOCK là state ứng viên cho đội không cầm bóng gần vòng cấm mình. Tiêu chí đo: đa số cầu thủ visible ở 1/3 sân nhà + goal-side + khoảng cách trung bình tới cầu môn mình nhỏ.

### Engine — bàn thắng và phòng ngự (từ 4 bàn City)
- L15 (4 bàn): Cả 4 bàn City đều đến từ final-third penetration trong đó người sút chỉ đối mặt ≤1 presser trực tiếp trong frame sút (bàn 3586: 1 hậu vệ đỏ; các bàn khác: không thấy bọc lót thứ hai trong frame). Đề xuất: kiểm tra rest defence trong engine — thời gian hậu vệ thứ hai/bọc lót về tới vị trí có đủ nhanh không; nếu engine cho bọc lót về kịp thường xuyên hơn trận thật thì rest defence đang nhanh quá.
- L16 (peak 1030 + W7): Appeal xuất hiện 2 lần (đội trưởng City giang tay xin penalty; cầu thủ City giang tay ở cuối trận — sửa 2026-11-04). Đề xuất: thêm behavior "appeal" vào tầng brain — cầu thủ có trạng thái appeal sau tình huống gây tranh cãi; trọng tài có quyết định riêng (UNKNOWN từ frame thì ghi UNKNOWN, không tự cho là penalty/không penalty).

### Tier-1 automation — học cho pipeline xem video tự động sau này
- L17 (cutaway Guardiola + fans): Broadcast cắt cảnh liên tục (HLV trên khán đài, CĐV, cận cảnh mặt). Đề xuất: pipeline tự động PHẢI có bước phân loại shot (wide/tight/cutaway) trước khi trích state; frame cutaway mà đưa vào shape/phase detection sẽ sinh state rác.
- L18 (peak 1880): Stat trên bảng quảng cáo (Semenyo 39mph) không phải dữ liệu trận đấu. Đề xuất: trích stat tự động phải phân biệt broadcast graphic với board ad — board ad mà đưa vào DB là nhiễm dữ liệu.
- L19 (phương pháp RMS, xem mục 6): Crowd-noise RMS khoanh vùng bàn thắng/chance hiệu quả (đã validate: bàn 3586 → peak 3590; tìm thêm 3 bàn). Đề xuất: đưa RMS scan thành bước 1 của mọi lần xem full match sau này, trước khi xem frame.

### MÂU THUẪN TÌM ĐƯỢC (giá trị cao nhất)
- C1: `chains/phase-of-play.js` hiện viết "đội cầm bóng ở phase tấn công, đội còn lại ở phase phòng thủ" — đúng kiểu suy bằng phủ định mà luật phase mới CẤM. Dossier này ghi state từng đội độc lập và không cửa sổ nào cần tới suy phủ định. Đề xuất: chains builder sửa catalog theo luật mới (parent đã chuyển luật cho builder; dossier ghi nhận mâu thuẫn để đối chiếu).
- C2: Module pressing-from-trajectory định nghĩa episode từ bán kính 5m — nhưng W1 cho thấy containment (không vào 5m) là hành vi chiến thuật có chủ đích, không phải "không pressing". Nếu chỉ đếm episode thì containment bị tàng hình. Đề xuất: module cần đếm containment spells song song với episodes, không gộp.

## 4. STATE CHƯA KHỚP KHUNG CŨ — CATALOG ỨNG VIÊN (kèm frame)

1. **MID-BLOCK CONTAINMENT** — W1 (t=300–310): đội không cầm bóng, shape giữa sân, goal-side, không presser trong ~5m của carrier. Khác "defensive organization" chung chung ở chỗ: có vị trí giữa sân + thái độ chờ, không phải block sâu.
2. **COMPACT BLOCK / DEEP COMPACT BLOCK** — W2/W7/W8: đội không cầm bóng, đa số visible ở gần vòng cấm mình, goal-side, nén hẹp. Khác mid-block ở độ sâu + độ nén.
3. **FINAL-THIRD PROBING** — W2/W7/W8: đội cầm bóng ở 1/3 sân đối phương, bóng di chuyển ngang/chờ, chưa xuyên line, chưa vào vòng cấm.
4. **FINAL-THIRD PENETRATION** — Goal window (t=3584–3587): đội cầm bóng, bóng đi thẳng vào vòng cấm/cầu môn, xuyên qua line đối phương.
5. **TRANSITION CHASE** — W5 (t=3000–3005) [SỬA 2026-11-04: ca này bị bác — thực tế là chạy song song rồi phân kỳ, xem mục W5; trạng thái chase còn là ứng viên chờ ca khác]: cầu thủ không cầm bóng sprint đuổi từ phía sau carrier, chưa vào cự ly tranh chấp.
6. **SINGLE-SIDE PRESS APPROACH** — W3 (t=1500): 1 presser tiếp cận carrier từ một phía, không có presser thứ hai kẹp.
7. **COMMUNICATION GESTURE (appeal/signal)** — W7 (t=5110): cầu thủ giang tay ra hiệu (đối tượng nhận không xác định được từ frame — trọng tài hay đồng đội đều có thể, ghi UNKNOWN).

## 5. CHƯA QUAN SÁT ĐƯỢC SAU CẢ VÒNG QUÉT (không có nghĩa là không tồn tại)

- Set-piece routine hoàn chỉnh (phạt góc, đá phạt trực tiếp có tổ chức): không đỉnh ồn nào dẫn tới set-piece — có thể trận này không có set-piece đáng chú ý, hoặc set-piece nằm trong lúc lặng. Cần tìm cố tình bằng cách khác (quét hình ảnh đám đông trong vòng cấm) nếu muốn học set-piece từ trận này.
- GK dive/save thành công: không thấy — các mẫu GK duy nhất là 4 bàn thua (GK set trong cầu môn, bị đánh bại; dive không quan sát được ở sampling 1 giây).
- Chuỗi ném biên → BUILD-UP và thủ môn phát bóng → BUILD-UP đúng luật mới: chưa thấy cửa sổ nào — cần tìm cố tình.
- Pressing trigger moment (khoảnh khắc kích hoạt pressing): chưa thấy frame nào bắt đúng thời điểm trigger.
- Hands-on-hips / walking share cuối trận: không đo được ở 360p + frame rời.
- Tỉ số chung cuộc, bàn thắng Liverpool (nếu có), phút trận đấu, vị trí giờ nghỉ, cửa sổ lặng t=1210: UNKNOWN (xem mục 1).

## 6. PHƯƠNG PHÁP QUÉT ÂM THANH — để lần sau dùng lại

- Cách làm đúng (đã validate): decode audio 1 lần ra PCM mono 16kHz (ffmpeg `-vn -ac 1 -ar 16000 -f f32le`), tính RMS từng giây bằng numpy, trung bình cửa sổ 10 giây và 30 giây, xếp hạng đỉnh ồn, kiểm chứng từng đỉnh bằng frame. Bàn thắng 3586 đã biết trước xuất hiện thành peak 3590 (tiếng reo ăn mừng trễ vài giây sau bàn) — peak trễ ~0–10 giây so với sự kiện.
- 2 lần thất bại trước khi ra cách đúng (ghi để khỏi lặp lại): (1) ffmpeg astats: tham số reset tính bằng FRAME chứ không phải sample, và stats chỉ xả ở cuối file — đặt reset=48000 hay reset=43 đều chỉ in 3 dòng cả trận; (2) ghi PCM ra /tmp: tmpfs chỉ 512MB, file PCM 360MB làm đầy ổ → ghi ra workspace rồi xóa sau khi phân tích xong.
- Giới hạn: đỉnh ồn ≠ bàn thắng (appeal, chance, cutaway, tiếng ồn chung đều có thể là đỉnh); CĐV khách ồn nhỏ hơn nên bàn của đội khách có thể không thành đỉnh; cửa sổ lặng không có nghĩa là không có sự kiện.

## 7. PHƯƠNG PHÁP — GIỚI HẠN ĐÃ RÚT RA

- Broadcast 360p + frame rời (5–10 giây) đủ cho: state cặp, shape visible, pressing dạng (approach/containment/chase), 1v1 loại (back-pressure), goal sequence (khi ghim dày 1–2 giây).
- KHÔNG đủ cho: tốc độ chính xác, GK dive timing, trigger moment, fatigue-visible, outcome 1v1 khi broadcast cắt cảnh (W4), số áo người sút ở xa (goal window).
- Lần xem sau cần: clip liên tục (không frame rời) quanh các khoảnh khắc GK/trigger/set-piece; quét âm thanh trước để khoanh vùng thay vì mò frame.

## Sửa 2026-11-04 (pass 3 + lệnh ba "Fix và tiếp tục") — cũ → mới, kèm bằng chứng

| Mục | Cũ (sai / chưa phân xử) | Mới (sau fix) | Bằng chứng |
|---|---|---|---|
| Gesture W7 t≈5110, actor | Cầu thủ Liverpool giang tay | Cầu thủ City (áo xanh nhạt) giang tay; số áo/tên/nội dung vẫn BLANK | pass3-C3: crop xác nhận áo xanh nhạt, đỉnh 5110.0; tay giang 5102.0–5102.5 là của trọng tài áo đen (bẫy đã loại) |
| W5 t=3000–3005 | Bóng biên phải; đỏ sprint đuổi City mang bóng (TRANSITION CHASE) | Bóng giữa sân quanh vòng tròn giữa sân; đỏ + xanh chạy song song rồi phân kỳ, đỏ vượt lên trước-phải và bỏ xa, không đuổi ai | pass3-C2: cả 3 điều kiện S1 đều trượt (carrier không xác định được, chỉ chạy song song, khoảng cách giãn ra) |
| Carrier W4, số áo | Dossier #11; giữ "2x, chữ số thứ hai chưa phân xử" (8h CLOSING §4.6) | Chuỗi cận = #22 (7 frame độc lập); tên vẫn BLANK; presser không gán Khusanov; outcome phân loại vẫn BLANK | pass3-C4: "22" đọc chắc 7 frame (chữ số thứ hai giống hệt chữ số đầu, không phải dạng hai vòng của "3"); 2 crop đầu bị lệch đã tách lại bản rộng. CAVEAT: số áo ở frame wide t=2395 chưa đọc lại riêng — dossier cũ ghi #11 ở frame đó được gỡ số, không tự gán 22 cho frame wide |
| L3 / L10 / mục TRANSITION CHASE (§ catalog) | Đề xuất trạng thái chase dựa trên ca W5 | Đề xuất còn là ứng viên, chờ ca chase thật khác; W5 không còn là bằng chứng | Hệ quả của fix W5 ở trên |
| L16 (appeal 2 lần) | Lần 2: cầu thủ Liverpool giang tay cuối trận | Lần 2: cầu thủ City giang tay cuối trận | Hệ quả của fix gesture W7; số lần (2) không đổi |
| Mâu thuẫn 3720 (KHÔNG sửa nhãn — chỉ ghi thêm bằng chứng) | PROGRESSION (ghi chú giờ 1, nội dung: "mang bóng lên biên phải, đã qua giữa sân") vs BUILD-UP tại 3720 | Chưa đóng nhãn; bằng chứng mới ỦNG HỘ MẠNH giả thuyết ghi nhầm mốc: nội dung claim PROGRESSION (biên phải, đã qua giữa sân) khớp đoạn ĐẦU cửa sổ C5 (3676–3694.8, final-third phía phải frame), không khớp frame 3720 (giữa sân dàn đều, possession BLANK). Văn bản gốc của ghi chú giờ 1 không tìm thấy trong file — chỉ còn mô tả lại ở tactics-vong-01 §6 — nên không khẳng định tuyệt đối là ghi nhầm | pass3-C5 + tactics-vong-01 §6 + tactics-vong-01-events E11 (Liverpool vẫn cầm bóng ở 3720, theo attribution dossier) |

## Quyết 2026-11-04 (ba ủy quyền con chọn — "Con chọn đc kk")

- W7: HAI LÁT CẮT — lát 1 (5100–5101): (PROBING, COMPACT BLOCK); lát 2 (5101.5–5110): Liverpool UNCLASSIFIED / POSSESSION RECYCLE-ứng-viên, City GOAL-SIDE SHAPE visible (block đầy đủ UNKNOWN, cầu môn ngoài frame). RECYCLE không nâng thành nhãn chốt (một lát cắt, bóng không phân giải chắc).
- 3720: BUILD-UP, kèm cờ "attribution dossier, chưa frame-proven" (possession tại 3720 = BLANK; PROGRESSION khớp đầu cửa sổ 3676–3694.8, giả thuyết ghi nhầm mốc vẫn là giả thuyết).
- L15 bàn 3: "THIẾU" (BLANK) — không shot-frame thì không có kiểm chứng một phần.
- CROSS: là chuyền (class file 61 giữ); FLAG crossGeometry cho đường biên → trước cầu môn, áp dụng từ nay, không đếm ngược.
- Scorer bàn 3: giữ HIGH-theo-ăn-mừng (#42). Bàn 1: giữ POST-DEAD-BALL-UNKNOWN, loại khỏi cả hai mẫu.
- Ngưỡng possession: giữ cả hai, ghi tên ngưỡng khi khác nhau. T5/T6: không vào engine dạng mặc định. Ngưỡng 5m file 34: giữ dạng PROVISIONAL.
- Chi tiết + lý do đầy đủ: cycles/cycle-city-liv-merged-2026-11-04/DECISIONS-2026-11-04.md.
