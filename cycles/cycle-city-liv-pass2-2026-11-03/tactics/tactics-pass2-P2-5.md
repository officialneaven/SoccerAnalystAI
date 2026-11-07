# Chiến thuật pass 2 — P2-5: Set piece + GK (City–Liverpool)

- ☐ Not done — hạng mục chiến thuật P2-5 chỉ, chưa qua LAP-10X, chưa qua audit theo vòng, chưa qua QC độc lập, không ghi green_bug_free.
- Chỉ làm chiến thuật. KHÔNG sửa engine, KHÔNG sửa UI, KHÔNG làm thay phần thông số của chat Hệ thống. File này là lớp đọc chiến thuật trên dữ liệu hệ thống P2-5, không thay thế 4 file hệ thống `pass2-P2-5/*.md`.
- Nguồn duy nhất: video `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, KHÔNG scorebug, KHÔNG đồng hồ). Chỉ dùng thời gian video, KHÔNG quy phút trận. Tỉ số chung cuộc UNKNOWN; bàn Liverpool KHÔNG QUAN SÁT ĐƯỢC ≠ Liverpool không ghi bàn.
- Nguồn frame: hệ thống P2-5 đã có 5 cửa sổ 2fps (400 frame), 5 cửa sổ 5fps (160 frame), 70 crop cầu môn và 34 sheet. Đợt chiến thuật này KHÔNG tách frame mới, KHÔNG ghi đè frame cycle cũ, vì clip 5fps + crop cầu môn của hệ thống đã đủ cho các câu hỏi chiến thuật đặt ra ở đây. Nếu sau này cần kiểm chứng thêm, frame mới phải tách riêng vào thư mục tactics tương ứng, không ghi đè.
- Luật phase: mỗi đội ghi state từ dữ liệu của chính nó, cấm suy phủ định; cặp state hai đội luôn khác nhau; restart → BUILD-UP trước rồi mới switch. Cutaway (HLV, CĐV, cận cảnh mặt, replay, ăn mừng cận cảnh) loại ra khỏi state live; stat board quảng cáo không phải dữ liệu trận đấu.
- Scorer bàn 3 giữ HIGH-theo-ăn-mừng (#42 SEMENYO), CHƯA frame-proven ở mức tiếp xúc sút. Người sút cả 4 bàn đều CHƯA frame-proven ở mức tiếp xúc sút.
- Class file 61 / flag file 54: chỉ ghi khi đủ căn cứ, còn lại BLANK kèm lý do. Thiếu = BLANK, không bịa, không 0/proxy.

## 0. Kết luận chiến thuật — đọc trước

1. **Không có routine set-piece nào đo chắc được shape trong 5 cửa sổ.** Cái đo chắc được chỉ là: một lần setup bóng chết của City trước bàn 1 (giữ bóng ≥7s dưới sự kiểm soát của trọng tài, thực thi BLANK vì cận cảnh phủ 2266–2278), và một lần ném biên của Liverpool #6 trước bàn 2 (giữ bóng trên đầu ≥11.5s, người nhận BLANK). Không thấy hàng rào, không thấy đội hình trong vòng cấm lúc đá, không thấy đường chạy đà, không thấy hướng delivery — nên không được viết thành "bài đá phạt", "bài phạt góc" hay "bài ném biên" của đội nào.
2. **Bàn 1 giữ nguyên POST-DEAD-BALL-UNKNOWN.** Có restart bóng chết trước bàn ~22s, nhưng delivery + đường bóng trung gian BLANK. Về chiến thuật, đây là bàn "sau restart, chuỗi nối BLANK" — không được dùng để kết luận City mạnh bóng chết, cũng không được dùng để kết luận City ghi bàn từ bóng sống. Quyết định có đếm bàn này vào tỉ lệ set-piece hay không vẫn chờ ba (CLOSING-pass2 §5 Q13); file này không tự quyết.
3. **Phạt góc: 0 quả trong 5 cửa sổ — và chỉ trong 5 cửa sổ.** Không có mẫu phạt góc nào để đọc chiến thuật tấn công hay phòng ngự phạt góc. "Chưa quan sát" ≠ "trận này không có phạt góc", ≠ "hai đội không đá phạt góc".
4. **GK Liverpool có 2 dive ngang thấp đã xác nhận, cùng một mẫu hình nhưng khác outcome:** D1 bàn 1 dive thất bại (bàn vẫn vào), D2 peak 4030 không bàn thắng nhưng save CHƯA XÁC NHẬN. Về chiến thuật, chỉ đọc được: GK giữ tư thế set tới sát khoảnh khắc đe dọa rồi đổ ngang thấp; không đọc được tốc độ phản ứng, không đọc được "đổ đúng/sai hướng" (hướng sút BLANK), không đọc được "cứu thua" ở D2 (không thấy bóng chạm GK hay đổi hướng).
5. **Bàn 2 KHÔNG phải bàn ném biên, bàn 4 là bóng sống trong cửa sổ, bàn 3 restart = chưa quan sát.** Ném biên Liverpool #6 đứng trước bàn 2 khoảng ~20s và thuộc về đội sau đó bị thủng lưới, với sự kiện đổi bóng BLANK ở giữa — nên không được đọc thành "Liverpool dùng ném biên tấn công rồi bị phản công", cũng không được đọc thành "City phản công từ ném biên" khi chuỗi đổi bóng chưa thấy.

## 1. Set-piece theo từng cửa sổ — chỉ ghi điều đo được

### 1.1 Bàn 1 (t≈2286): setup bóng chết chậm, có kiểm soát — routine thì BLANK

- Trình tự chiến thuật: cụm dừng trận (2245–2246.5) → cận cảnh cụm dừng (2247–2254.5, chỉ xác nhận đang dừng, loại khỏi live state) → người giữ bóng City ôm bóng hai tay, trọng tài đứng cạnh (2255.5–2262.5, giữ bóng ≥7s, số áo không đọc được) → góc sau cầu môn Liverpool, GK vàng #25 gần cột, cụm hai đội ở khoảng giữa sân (2263–2265.5) → cận cảnh phủ kín thực thi (2266–2278) → live rộng final-third (2279) → bàn (2284–2285).
- Đọc chiến thuật được phép: đây là restart KHÔNG đá nhanh — giữ bóng ≥7s dưới sự kiểm soát của trọng tài, có thời gian tổ chức lại. Đó là tín hiệu về nhịp restart (chậm, có tổ chức), không phải tín hiệu về bài đá.
- Không đọc được: loại đá (trực tiếp/gián tiếp), vị trí đá chính xác (chỉ biết khoảng giữa sân theo góc sau cầu môn, không đo mét), hàng rào Liverpool, đội hình City trong vòng cấm lúc đá, người chạy đà, hướng delivery, người chạm bóng đầu tiên sau delivery. Tất cả BLANK.
- Cặp state (mức mô tả, mỗi đội từ dữ liệu của chính nó): lúc giữ bóng (City DEAD-BALL SETUP, Liverpool SET-PIECE SHAPE); lúc live rộng trở lại (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE). Hai state trong mỗi cặp khác nhau, không suy một đội từ đội kia.

### 1.2 Bàn 2 (t≈2806): ném biên giữ bóng lâu — nhưng là restart của đội bị thủng lưới

- Trình tự chiến thuật: Liverpool #6 cầm bóng trên đầu, giữ tư thế ≥11.5s (2775–2786.5, cận dưới vì mốc đầu cửa sổ đã cầm bóng) → ném ở ≈2786.5–2787.0 (khoảnh khắc bóng rời tay không bắt được frame riêng, khoanh khoảng 0.5s) → bóng sống giữa sân (2787–2800, từng đường chuyền BLANK) → City final-third (2801–2806.6) → bàn (≈2806.6–2807.0).
- Đọc chiến thuật được phép: ném biên này KHÔNG ném vội — giữ bóng trên đầu ổn định ≥11.5s, đội hình dàn rộng ở góc sau lưng, không thấy kèm sát người ném biên trong góc quay này. Đó là tín hiệu về nhịp restart (chờ, có chủ đích), không phải tín hiệu về bài ném biên có tổ chức (không thấy người chạy chỗ đón ném ở cự ly gần trong góc này, người nhận BLANK).
- Không đọc được: biên bên sân nào (chưa xác định chắc từ góc sau lưng), người nhận, hướng ném chính xác, và quan trọng nhất — Liverpool mất bóng như thế nào (sự kiện đổi bóng BLANK ở mức chuyền). Vì vậy không được nối "ném biên chậm → mất bóng → thủng lưới" thành một chuỗi nhân quả chiến thuật.
- Cặp state lúc ném: (City RESTART SHAPE, Liverpool BUILD-UP) — Liverpool BUILD-UP theo luật restart (restart → BUILD-UP trước), không phải suy từ việc City đang đứng chờ. Lag ném biên → bàn ≈20s chỉ có nghĩa khi kèm nhãn chuỗi TURNOVER-BLANK; lag dài + gap BLANK không phải bằng chứng "restart dẫn tới bàn".

### 1.3 Bàn 3 (t≈3155): restart = chưa quan sát — không kết luận gì về set-piece

- Cửa sổ mở đầu bằng cutaway box 3125.0–3142.0 (17s, loại khỏi live state). Live rộng trở lại từ 3142.5 đã là City ở final-third cầu môn Liverpool. Bàn ≈3153.2, ăn mừng từ 3153.4.
- Đọc chiến thuật: trong cửa sổ quan sát được, không có restart nào, không có phạt góc nào, không bắt được dive GK nào (GK vàng đứng/set trong góc rộng tới 3153.2). Nhưng restart trước 3142.5 (nếu có) nằm trong đoạn cutaway = chưa quan sát. Vì vậy chỉ ghi "không có set-piece nào quan sát được trong cửa sổ", KHÔNG ghi "bàn 3 là bàn bóng sống" hay "bàn 3 không có bóng chết".

### 1.4 Bàn 4 (t≈3586): bóng sống thuần túy trong cửa sổ

- Toàn cửa sổ là bóng sống: giữa sân 3555–3570 → tiến dần final-third 3571–3584 → vòng cấm 3585–3589 → bàn ≈3588.8. Không restart, không phạt góc, không ném biên nào trong cửa sổ.
- Đọc chiến thuật: đây là ca đối chứng trong cùng hạng mục — một bàn City tới từ bóng sống liên tục quan sát được trong cửa sổ, khác bàn 1 (chuỗi restart BLANK ở đoạn thực thi) và khác bàn 3 (đầu cửa sổ bị cutaway phủ). Nhưng "bóng sống trong cửa sổ" không chứng minh toàn pha từ đầu trận đều là bóng sống — đầu cửa sổ đã là bóng sống, trước đó = ngoài cửa sổ, BLANK.

### 1.5 Peak 4030 (t≈4025–4032): setup phân phối của GK City — không nối sang pha tấn công sau đó

- Đầu cửa sổ: GK City áo xanh lá sau cầu môn City 4015–4019, giơ hai tay ở t4017 (động tác chuẩn bị phân phối; loại phân phối — phát bóng lên / đá phạt / ném bóng — đều BLANK, không thấy bóng trong tay GK ở góc này).
- Cutaway cận mặt cầu thủ Liverpool râu 4019.5–4024.5 cắt đứt chuỗi. Live rộng trở lại 4025 đã là City tấn công cầu môn Liverpool.
- Đọc chiến thuật: chỉ ghi setup phân phối ở mức "GK chủ động ra hiệu / chuẩn bị phân phối", không ghi loại phân phối, không ghi người nhận, và KHÔNG nối setup này sang pha City tấn công ở đầu sân Liverpool (4025+) — hai đoạn bị cutaway chia cắt, nối lại là bịa chuỗi.

## 2. GK — catalog chiến thuật (2 dive đã xác nhận, 3 dive chưa quan sát, 1 lần thấp người chưa phân xử)

| # | Thời điểm | GK | Dive? | Save? | Outcome chiến thuật đọc được |
|---|---|---|---|---|---|
| D1 | Bàn 1, ≈2283.6–2284.8 | Liverpool áo vàng | XÁC NHẬN (ngang thấp, về phía trái khung hình) | Không áp dụng (bàn vào) | Dive thất bại ở mức outcome. GK set 2279–2283.4 rồi đổ; nằm sát vạch 2283.8–2284.4 rồi bắt đầu đứng dậy khi đối phương ăn mừng. Hướng dive vs hướng sút = BLANK — cấm viết "GK đổ sai hướng". |
| D2 | Peak 4030, ≈4027.4–4029.4 | Liverpool áo vàng | XÁC NHẬN (ngang thấp, về phía phải khung crop) | CHƯA XÁC NHẬN | Không bàn thắng, nhưng không suy ra save. Không thấy tiếp xúc sút, bóng bay, bóng chạm GK hay đổi hướng; bóng sau dive = BLANK. GK đứng lại trong cầu môn 4029.2–4029.4; bước tiếp theo (ôm bóng / đẩy bóng / tái set cho bóng hai) = BLANK. |
| D3 | Bàn 2, tới 2806.6 | Liverpool áo vàng | Chưa quan sát | — | Bàn thắng. GK đứng/set trong góc rộng tới lúc cắt ăn mừng; dive trong khoảng cắt cảnh (nếu có) = chưa quan sát, không phải "GK không đổ người". |
| D4 | Bàn 3, tới 3153.2 | Liverpool áo vàng | Chưa quan sát | — | Bàn thắng. Như D3. |
| D5 | Bàn 4, tới 3589.0 | Liverpool áo vàng | Chưa quan sát | — | Bàn thắng. Như D3. |
| — | Peak 4030, t4030.2–4030.6 | Liverpool áo vàng | CHƯA PHÂN XỬ, không đếm thành dive thứ hai | — | GK thấp người trong khung crop đang lia + cầu thủ City chạy qua khung — không tách được dive khỏi chuyển động camera. Chỉ ghi ở mức đó. |
| — | Peak 4030, 4015–4019 | City áo xanh lá | Không phải dive (đứng, giơ tay chuẩn bị phân phối) | — | Setup chưa phân loại (xem §1.5). |

- Mẫu hình chung của 2 dive đã xác nhận (mức mô tả, không phải luật): GK set trong cầu môn → đổ ngang thấp (set→nằm ≈0.2–0.4s ở cả hai ca, đếm frame 5fps) → nằm sát vạch (D1 ≈0.6–0.8s; D2 ≈1.0–1.2s, dài hơn) → đứng dậy / đứng lại (D1 episode ≈1.0–1.2s; D2 episode ≈1.8–2.0s). Thời lượng này là thời lượng tư thế, KHÔNG phải vận tốc GK, KHÔNG phải thời gian phản ứng so với sút (tiếp xúc sút BLANK nên không có mốc t0 của sút để trừ).
- Giới hạn chiến thuật quan trọng: mẫu chỉ có 2 dive, và cả hai đều chỉ đo được nhờ camera crop cầu môn + clip 5fps. Không được suy "GK Liverpool hay đổ người" thành đặc điểm chiến thuật của GK này, và không được suy "GK đứng yên ở 3 bàn còn lại" — 3 bàn đó chỉ là dive chưa quan sát.
- GK City trong các cửa sổ bàn: chỉ xuất hiện ở mép frame khi play ở nửa sân Liverpool, không có dive/save nào quan sát được — không đưa vào catalog, không ghi "GK City không phải làm việc".

## 3. Tầng tư duy cầu thủ (perception → game-state → style → intent → action → consequence)

Mọi mục ghi đủ 6 tầng; game-state luôn ghi rõ phần UNKNOWN (tỉ số, phút trận, quân số ngoài frame) để không suy động cơ từ tỉ số giả định. "Style" chỉ là style đọc được từ shape/restart trong frame, không phải triết lý HLV.

### 3.1 Người giữ bóng ở restart bàn 1 (City, tóc vàng buộc đuôi ngựa, số áo không đọc được)

- Perception: bóng trong hai tay, trọng tài áo đen đứng cạnh nói chuyện, đồng đội/đối thủ ngoài khung cận (chỉ thấy lại ở góc sau cầu môn 2263: cụm giữa sân).
- Game-state: restart bóng chết cho City; tỉ số UNKNOWN; phút trận UNKNOWN; vị trí đá chính xác BLANK (khoảng giữa sân theo góc sau cầu môn).
- Style: tấn công có tổ chức từ bóng chết, không đá nhanh — đọc từ việc giữ bóng ≥7s dưới sự kiểm soát của trọng tài thay vì phát bóng ngay.
- Intent: đưa bóng vào cuộc theo phương án đã định, chuẩn bị đưa bóng vào khu vực cầu môn Liverpool (phương án cụ thể = BLANK vì không thấy delivery).
- Action: ôm bóng, chờ trọng tài, cúi người ở 2266–2269 (tư thế chuẩn bị), đứng thẳng quan sát 2270–2274.
- Consequence / bước tiếp theo chuẩn bị: live rộng 2279 cho thấy City đã ở final-third và ghi bàn 2284 — nhưng chuỗi nối giữa "chuẩn bị đá" và "vào final-third" là BLANK (cận cảnh phủ kín), nên KHÔNG ghi "quả đá này dẫn trực tiếp tới bàn thắng", chỉ ghi "cùng cửa sổ, trước bàn thắng".

### 3.2 Người ném biên bàn 2 (Liverpool #6)

- Perception: bóng trên đầu, tư thế ném biên, góc sau lưng cho thấy đồng đội/đối thủ dàn rộng ở giữa sân.
- Game-state: restart ném biên cho Liverpool → theo luật phase, Liverpool BUILD-UP trước; tỉ số UNKNOWN; biên bên sân nào = chưa xác định chắc từ góc sau lưng.
- Style: restart giữ bóng có chủ đích, không ném vội — đọc từ thời gian giữ bóng trên đầu ≥11.5s.
- Intent: chờ đồng đội di chuyển vào vị trí nhận bóng rồi mới ném (người nhận cụ thể = BLANK), chuẩn bị triển khai lên trên thay vì phá bóng.
- Action: giữ bóng trên đầu ổn định 2775–2786.5, ném ở ≈2786.5–2787.0.
- Consequence / bước tiếp theo chuẩn bị: bóng sống giữa sân 2787–2800, rồi City tấn công và ghi bàn ở cuối cửa sổ — đây là hậu quả của đội đối phương, và sự kiện đổi bóng ở giữa = BLANK, nên KHÔNG ghi "ném biên này mở ra bàn thua". Bước tiếp theo mà ném biên chuẩn bị (đợt triển khai của Liverpool) có outcome = UNKNOWN trong cửa sổ này.

### 3.3 GK Liverpool ở D1 và D2

- D1 — Perception: bóng ở phía trái vòng cấm (cụm cầu thủ, bóng không phân giải chắc), GK set trong cầu môn 2279–2283.4. Game-state: City final-third presence, tỉ số UNKNOWN. Style: GK giữ cầu môn ở tư thế set, phản ứng bằng dive ngang thấp khi đe dọa tới gần. Intent (mức vai trò): bảo vệ cầu môn trước đe dọa — intent cụ thể (đón sút / cắt căng ngang) = BLANK vì không thấy bóng bay. Action: đổ người ngang thấp về phía trái khung hình ≈2283.6, nằm sát vạch tới 2284.4. Consequence: bàn thắng (dive thất bại ở mức outcome); bước tiếp theo sau bàn (phát bóng / kickoff) = ngoài cửa sổ, BLANK.
- D2 — Perception: cụm City ở vòng cung / vòng cấm, GK set trong cầu môn 4025–4027.2. Game-state: City final-third presence, tỉ số UNKNOWN. Style: như D1 (set → dive ngang thấp). Intent (mức vai trò): bảo vệ cầu môn — intent cụ thể = BLANK (sút / căng ngang / chuyền xuyên đều chưa phân biệt được). Action: đổ người ngang thấp ≈4027.4, nằm sát vạch tới 4028.8, đứng lại 4029.2–4029.4. Consequence: không bàn thắng; bước tiếp theo mà dive chuẩn bị (ôm bóng / đẩy bóng ra / tái set cho bóng hai) = BLANK vì bóng sau dive không thấy — GK đứng lại trong cầu môn là fact duy nhất sau dive, không suy thành "GK đã cứu thua thành công và ôm bóng".

### 3.4 GK City áo xanh lá ở setup đầu cửa sổ peak 4030

- Perception: GK đứng sau cầu môn City, giơ hai tay lên ở t4017, cụm cầu thủ hai đội ở khoảng giữa sân trong góc sau cầu môn.
- Game-state: dừng / setup ở đầu sân City, loại phân phối = BLANK; tỉ số UNKNOWN.
- Style: GK chủ động ra hiệu / chuẩn bị phân phối (đọc từ động tác giơ tay, không phải từ bóng vì bóng không thấy trong góc này).
- Intent: tổ chức lại đợt phân phối bóng từ phía sau (hướng phân phối = BLANK).
- Action: đứng gần cầu môn, giơ tay, di chuyển ngang nhỏ 4015–4019.
- Consequence: cutaway 4019.5–4024.5 cắt đứt chuỗi — phân phối thực tế + người nhận = BLANK, KHÔNG nối setup này sang pha City tấn công ở đầu sân Liverpool (4025+).

## 4. Đối chiếu hệ thống vs chiến thuật trong P2-5

- File chiến thuật P2-5 này được viết SAU file hệ thống P2-5, trên cùng 5 cửa sổ và cùng clip 5fps + crop cầu môn — nên không có khác biệt cửa sổ như ở P2-2 (nơi cửa sổ chiến thuật rộng hơn cửa sổ hệ thống). Các mốc, thời lượng dive và phân loại bàn trong file này kế thừa trực tiếp từ hệ thống P2-5; nếu có khác biệt về cách đọc, nó nằm ở tầng diễn giải chiến thuật (nhịp restart, mẫu hình GK, ý nghĩa của "chưa quan sát"), không nằm ở mốc frame.
- Điểm duy nhất có thể đối chiếu chéo với tactics P2-2: tactics P2-2 ghi "không có set-piece trong các cửa sổ build-up sau bàn" — P2-5 không mâu thuẫn (các cửa sổ P2-5 là cửa sổ bàn / peak, khác cửa sổ P2-2; set-piece bàn 1 và ném biên bàn 2 đều nằm ngoài cửa sổ build-up của P2-2). P2-5 không dùng cửa sổ bàn để kiểm chứng hay bác bỏ claim về cửa sổ build-up.
- Ngưỡng bằng chứng: file này giữ ngưỡng hệ thống cho các claim về delivery / sút / save (phải thấy trong chuỗi wide liên tục mới ghi) — không hạ ngưỡng xuống "vùng bóng + hướng di chuyển ở mức tin cậy trung bình" để gán delivery hay save. Lý do: ở P2-5, đoạn delivery bị cận cảnh phủ kín hoàn toàn và bóng sau dive D2 không thấy trong cả frame rộng lẫn crop; hạ ngưỡng ở đây sẽ sinh claim từ khoảng trống, không phải từ frame.

## 5. Verdict chiến thuật (chỉ cho các claim kiểm chứng được trong hạng mục này)

| Claim | Verdict | Bằng chứng |
|---|---|---|
| Bàn 1 là bàn đá phạt trực tiếp / bàn phạt góc đã chứng minh | SAI (ở mức "đã chứng minh") | Có restart trước bàn nhưng thực thi BLANK 2266–2278; không có quả phạt góc nào trong cửa sổ. Phân loại đúng: POST-DEAD-BALL-UNKNOWN. |
| City mạnh bóng chết (suy từ bàn 1) | THIẾU | 1 ca restart trước bàn với delivery BLANK không đủ thành mẫu; 0 routine shape nào đo được. |
| Liverpool dùng ném biên tấn công rồi bị phản công ở bàn 2 | THIẾU | Ném biên thuộc về đội bị thủng lưới, sự kiện đổi bóng BLANK, không có chuỗi nhân quả đã chứng minh. |
| GK Liverpool cứu thua ở peak 4030 | THIẾU | Dive đã xác nhận + không bàn thắng, nhưng sút và save đều CHƯA XÁC NHẬN; bóng sau dive BLANK. |
| GK Liverpool không đổ người ở bàn 2/3/4 | THIẾU | Dive ở 3 bàn đó = chưa quan sát (cắt cảnh ăn mừng + góc rộng 360p có thể giấu dive), không phải "không dive". |
| Trận này không có phạt góc | THIẾU | 0 quả trong 5 cửa sổ ≠ 0 quả trong trận; khoảng giữa các cửa sổ (2295→2775, 2815→3125, 3165→3555, 3595→4015) = chưa quan sát. |
| Dive ngang thấp là mẫu hình GK Liverpool trong trận này | THIẾU | Chỉ 2 ca đã xác nhận, cả hai đều cần crop cầu môn + 5fps mới đo được — mẫu quá nhỏ và lệch phương pháp đo để nâng thành đặc điểm. Ghi ở mức catalog 2 ca. |

## 6. Điểm BLANK — danh sách chốt (chiến thuật)

1. Routine shape của mọi set-piece: hàng rào, đội hình trong vòng cấm lúc đá, đường chạy đà, hướng delivery, người chạm bóng đầu tiên sau delivery = BLANK toàn bộ.
2. Loại đá phạt bàn 1 (trực tiếp / gián tiếp), vị trí đá chính xác (mét) = BLANK.
3. Người sút cả 4 bàn ở mức tiếp xúc sút = CHƯA frame-proven (chỉ có ăn mừng: bàn 1/2/4 lưng áo "9", bàn 3 lưng áo "42" HIGH-theo-ăn-mừng).
4. Sút ở peak 4030 = CHƯA XÁC NHẬN; save ở peak 4030 = CHƯA XÁC NHẬN; bóng sau dive D2 = BLANK.
5. Dive ở bàn 2/3/4 = chưa quan sát. GK City dive/save trong các cửa sổ bàn = chưa quan sát (chỉ ở mép frame).
6. Phạt góc toàn trận = chưa quan sát; khoảng giữa các cửa sổ = chưa quan sát, không nối các cửa sổ thành một pha hay một chuỗi nguyên nhân.
7. Người nhận ném biên bàn 2, hướng ném chính xác, biên bên sân nào = BLANK; sự kiện đổi bóng giữa ném biên và bàn 2 = BLANK.
8. Restart trước bàn 3 (nếu có, trong cutaway box 3125–3142) = chưa quan sát.
9. Loại phân phối của GK City ở setup 4015–4019, người nhận phân phối = BLANK; không nối setup sang pha 4025+.
10. Từng đường chuyền trong 5 cửa sổ: class file 61 = BLANK; flag file 54 = BLANK cho mọi event (không có expectation / xG / xGoT / denominator từ video).
11. Tốc độ cầu thủ / bóng, quãng đường, vận tốc GK = BLANK (thời lượng tư thế dive không phải vận tốc).
12. Tỉ số thật tại mỗi thời điểm, phút trận, vị trí giờ nghỉ = UNKNOWN. Không dùng graphic trong cutaway / ăn mừng làm tỉ số.

## 7. Điểm đã phân xử — KHÔNG làm lại, KHÔNG tự sửa ngược

Ba điểm sau đã được phân xử ở `cycles/cycle-city-liv-pass4-2026-11-04/FIXES-pass4.md` và file này giữ nguyên, không làm lại:

1. Gesture t≈5110: actor là City (áo xanh nhạt), KHÔNG phải Liverpool; số áo / tên / nội dung gesture = BLANK.
2. W5: KHÔNG phải transition chase — là chạy song song rồi phân kỳ; chase chỉ còn là ứng viên chờ ca khác, W5 không còn là bằng chứng chase.
3. W4: carrier chuỗi cận là #22, tên vẫn BLANK; presser KHÔNG gán Khusanov từ cutaway; wide t=2395 gỡ số (chưa đọc lại riêng, không tự gán 22).

Cả ba điểm đều nằm ngoài 5 cửa sổ P2-5 (2245–2295, 2775–2815, 3125–3165, 3555–3595, 4015–4045), nên đợt chiến thuật P2-5 này không có frame mới nào ủng hộ hay phản bác chúng. **Mâu thuẫn mới từ P2-5: KHÔNG CÓ** — không phát hiện frame nào trong 5 cửa sổ P2-5 cho bằng chứng ngược một trong ba điểm trên. Nếu sau này kiểm chứng frame mà thấy bằng chứng ngược, phải ghi rõ mâu thuẫn (frame nào, đọc ra sao) và báo ba — không tự sửa ngược dossier.

## 8. Quyết định vẫn chờ ba — file này không tự quyết mục nào

- Toàn bộ quyết định ở CLOSING-pass2 §5 và CLOSING cycle 8h §4/§5 giữ nguyên trạng thái chờ, đặc biệt với P2-5: Q1 scorer bàn 3 (HIGH-theo-ăn-mừng hay giữ UNKNOWN), Q13 bàn 1 có đếm vào tỉ lệ set-piece không, Q12 graphic trong replay có chấp nhận làm bằng chứng phụ cho mốc bàn 1 không, và các đề xuất S1–S7 ở file params chiến thuật (quy tắc tag bàn bóng chết, tham số thời gian chờ restart, tách 3 trường dive / save / outcome, chuẩn đếm dive, thời lượng dive, lag goal-after-restart, tầng tư duy bắt buộc ghi game-state UNKNOWN) — tất cả đều là đề xuất, chưa thành luật, chờ ba quyết.
- Các quyết định còn lại trong CLOSING-pass2 §5 (L15 bàn 3, nhãn W7, segment B vòng 06, carrier W4, cửa sổ W5, mâu thuẫn 3720, CROSS, các clip liên tục chưa chạy, các state ứng viên, GK save prob có điều kiện, rest-defence arrival time, ngưỡng pressing file 34, ngưỡng phân loại hệ thống vs chiến thuật) cũng giữ nguyên trạng thái chờ; P2-5 không phân xử mục nào trong số đó, và kết quả P2-5 về GK save (mẫu vẫn 4 bàn, 0 cứu thua đã chứng minh) chỉ ghi nhận, không tự đổi base GK save prob.
