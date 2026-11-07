# Sự kiện — P2-2: Liverpool BUILD-UP sau khi thủng lưới

- ☐ Not done — file events của P2-2 chỉ, chưa qua LAP-10X, chưa qua QC độc lập, không ghi green_bug_free.
- Class file 61: chỉ ghi khi một đường chuyền cụ thể đọc chắc được (người chuyền, người nhận, hướng). Trong hạng mục này KHÔNG có đường chuyền nào đọc chắc ở 360p trong frame rộng, nên mọi event chuyền đều giữ class = BLANK kèm lý do, không ép vào build-up/progression/final-third ở mức từng đường.
- Flag file 54: mọi event đều giữ flag = BLANK — video không cho expectation, xG, xGoT, hay denominator nào để gắn cờ kỳ vọng.
- Mốc: g1 = sau bàn 1 (t2320–2449), g2 = sau bàn 2 (t2830–2959), g3 = sau bàn 3 (t3180–3309). Bàn 4 dùng lại vòng 01.

## Sau bàn 1

| # | Thời gian video | Sự kiện | Cặp state lúc đó | Class file 61 | Flag file 54 | Ghi chú |
|---|---|---|---|---|---|---|
| G1-E1 | ~2353–2355 | Kickoff sau bàn 1 — Liverpool giao bóng | (City KICKOFF FORMATION, Liverpool BUILD-UP) | BLANK — không phải chuyền trong bóng sống; là restart | BLANK | Frame đội hình g1_0034–0036; khoảnh khắc bóng lăn từng giây = BLANK |
| G1-E2 | 2359–2374 | Liverpool đưa vùng bóng lên vùng cầu môn City | (City GOAL-SIDE SHAPE, Liverpool PROGRESSION → FINAL-THIRD PROBING) | BLANK — tuyến vùng rõ, từng đường chuyền không đọc chắc | BLANK | Bằng chứng vùng: g1_0045 (2364) cầu môn City + GK xanh lá; không ghi tuyến chuyền cụ thể |
| G1-E3 | 2379–2389 | Liverpool recycle vùng bóng về giữa sân | (City GOAL-SIDE SHAPE, Liverpool POSSESSION RECYCLE — ứng viên) | BLANK — như trên | BLANK | Không có cú sút nào trước recycle; lý do recycle (bị chặn hay chủ động) = BLANK |
| G1-E4 | 2399 | 1v1 cận live: carrier đỏ tóc vàng vs hậu vệ City tư thế thấp | (City SINGLE-SIDE APPROACH, Liverpool BACK-PRESSURE CARRY) | BLANK — carry, không phải chuyền | BLANK | g1_0080; carrier giữ bóng trong frame; outcome sau frame = UNKNOWN; số áo carrier không đọc được, không gộp với carrier W4 |
| G1-E5 | 2409–2414 | Liverpool possession ở giữa sân / nửa sân City | (City GOAL-SIDE SHAPE, Liverpool POSSESSION) | BLANK | BLANK | g1_0090, g1_0095; không sút, không tranh chấp đo chắc |
| G1-E6 | 2419 | Vùng bóng chuyển sang nửa sân Liverpool | (state sau switch không đọc chắc — ghi ZONE SWITCH, không gán state đội) | BLANK | BLANK | g1_0100: cầu môn GK áo vàng góc phải-trên; sự kiện đổi bóng (tắc/cắt/chuyền hỏng) = BLANK |
| G1-E7 | 2429–2449 | Possession ở giữa sân tới cuối cửa sổ | (đội cầm bóng ở 2449 = BLANK) | BLANK | BLANK | g1_0110, g1_0120, g1_0130; không sút; outcome đợt = UNKNOWN |

## Sau bàn 2

| # | Thời gian video | Sự kiện | Cặp state lúc đó | Class file 61 | Flag file 54 | Ghi chú |
|---|---|---|---|---|---|---|
| G2-E1 | (2834, 2839] | Kickoff sau bàn 2 — khoảng BLANK | (City ?, Liverpool BUILD-UP từ bằng chứng đầu) | BLANK — restart, instant không bắt được | BLANK | g2_0005 (2834) vẫn ăn mừng; g2_0010 (2839) đã là wide live nửa sân Liverpool |
| G2-E2 | 2839–2854 | Liverpool BUILD-UP sân nhà → giữa sân | (City GOAL-SIDE SHAPE, Liverpool BUILD-UP) | BLANK — từng đường không đọc chắc | BLANK | g2_0010, g2_0015, g2_0025 |
| G2-E3 | 2864–2884 | Live UNKNOWN — replay + cutaway xen vào | Không ghi state live | BLANK | BLANK | g2_0035 replay bàn 2; g2_0045 bench; g2_0055 cận cảnh City — tất cả loại ra |
| G2-E4 | 2894–2904 | Liverpool BUILD-UP sân nhà → giữa sân, lần 2 | (City GOAL-SIDE SHAPE, Liverpool BUILD-UP) | BLANK | BLANK | g2_0065, g2_0075; ghi tách với G2-E2 — không xác nhận được là cùng đợt hay đợt mới |
| G2-E5 | 2914 | Liverpool tới nửa sân City | (City GOAL-SIDE SHAPE, Liverpool PROGRESSION) | BLANK | BLANK | g2_0085; không có cầu môn trong frame nên chỉ ghi "nửa sân", không ghi "final-third" |
| G2-E6 | 2924–2954 | Liverpool recycle về giữa sân, tới cuối cửa sổ | (City GOAL-SIDE SHAPE, Liverpool POSSESSION) | BLANK | BLANK | g2_0095, g2_0115, g2_0125; g2_0105 (2934) là cutaway lưng áo City số 9, loại ra; không sút, outcome = UNKNOWN |

## Sau bàn 3

| # | Thời gian video | Sự kiện | Cặp state lúc đó | Class file 61 | Flag file 54 | Ghi chú |
|---|---|---|---|---|---|---|
| G3-E1 | (3214, 3224] | Kickoff sau bàn 3 — khoảng BLANK | (City ?, Liverpool BUILD-UP từ bằng chứng đầu) | BLANK — restart, instant không bắt được | BLANK | g3_0035 (3214) vẫn replay; g3_0040 (3219) cận cảnh mặt (cutaway); g3_0045 (3224) đã là wide live nửa sân Liverpool |
| G3-E2 | 3224–3234 | Liverpool BUILD-UP sân nhà | (City GOAL-SIDE SHAPE, Liverpool BUILD-UP) | BLANK — từng đường không đọc chắc | BLANK | g3_0045, g3_0055; GK áo vàng ở góc frame, không có frame GK phân phối bóng |
| G3-E3 | 3244–3264 | Liverpool PROGRESSION qua giữa sân | (City GOAL-SIDE SHAPE, Liverpool PROGRESSION) | BLANK | BLANK | g3_0065, g3_0085; g3_0075 (3254) bench cutaway, live khoảng đó = UNKNOWN |
| G3-E4 | 3274–3304 | Liverpool FINAL-THIRD PROBING ở vùng cầu môn City | (City GOAL-SIDE SHAPE / BOX DEFENCE, Liverpool FINAL-THIRD PROBING) | BLANK — không ép đường đưa bóng cuối vào class (CROSS chờ quyết) | BLANK | g3_0095, g3_0105, g3_0125: GK áo xanh lá trong cầu môn City; không có cú sút nào quan sát được; cửa sổ kết thúc khi Liverpool vẫn ở đó — outcome = UNKNOWN |

## Sau bàn 4 — dùng lại vòng 01

| # | Thời gian video | Sự kiện | Ghi chú |
|---|---|---|---|
| G4-E1 | ~3630 | Kickoff sau bàn 4 — Liverpool giao bóng | Theo vòng 01 (frame dossier goal-window-t3630); state đầu tiên BUILD-UP theo luật restart |
| G4-E2 | 3676–3720 | Liverpool possession ở giữa sân, City goal-side, không presser trong 5m | Theo vòng 01; switch sau BUILD-UP = BLANK; outcome = UNKNOWN (đoạn cắt khi Liverpool vẫn cầm bóng) |
| G4-E3 | 3720 | Mâu thuẫn BUILD-UP vs PROGRESSION vẫn mở | Không phân xử trong file này; không dùng để gán state cho bàn 1/2/3 |

## Sự kiện KHÔNG quan sát được trong cả 4 đợt (ghi rõ, không ghi "không tồn tại")

- Cú sút của Liverpool sau thủng lưới: 0 trong cả 4 cửa sổ.
- Set-piece có tổ chức của Liverpool sau thủng lưới: 0 đo chắc được trong cả 4 cửa sổ.
- Episode press có tổ chức của City sau khi ghi bàn: 0 trong cả 4 cửa sổ.
- GK distribution của Liverpool trong build-up sau thủng lưới: 0 frame cho thấy GK cầm bóng phân phối trong 3 đoạn mới (các đợt bắt đầu từ kickoff, không phải từ GK).
- Tackle thắng / interception / kẹp 2 người đo chắc trong build-up sau thủng lưới: 0 trong các frame wide đã xem (lát cận 2399 chỉ có approach, chưa có tắc bóng).
