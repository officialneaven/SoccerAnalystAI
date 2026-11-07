# Sự kiện — P2-3 chiến thuật: Rest defence của City

- ☐ Not done — file events của P2-3 chiến thuật chỉ, chưa qua LAP-10X, chưa qua QC độc lập, không ghi green_bug_free.
- 1 dòng/event trong bảng chính. Mốc = thời gian video (giây danh nghĩa, dung sai seek ±1–3s). Class file 61 = BLANK cho mọi đường chuyền (bóng không phân giải chắc ở frame rộng — không ép class; đường cuối vào vòng cấm chờ quyết CROSS của ba). Flag file 54 = BLANK cho mọi event (không có expectation/xG/xGoT/denominator từ video). State cặp ghi theo luật phase: mỗi đội từ dữ liệu của chính mình, cặp luôn khác nhau, restart → BUILD-UP trước (chỉ áp dụng khi restart quan sát được).
- Ký hiệu: LIVE = frame rộng/cận live đủ 3 yếu tố; CUT = cutaway (loại khỏi live state); CEL = ăn mừng (không phải live action); REPLAY = không có gói replay nào trong hạng mục này.
- Frame: dùng lại bộ frame hệ thống P2-3 (`../pass2-P2-3/frames/`), không tách frame mới, không ghi đè frame cũ.

## Bàn 1 (t≈2286)

| # | Video t | Event (1 dòng) | Loại | Cặp state (City, Liverpool) | Class 61 / Flag 54 / Thông số |
|---|---|---|---|---|---|
| G1-E1 | 2256–2262 | City giữ bóng ở tình huống bóng chết, trọng tài đứng cạnh (restart, loại đá chưa phân xử) | LIVE (cận) | (City DEAD-BALL SETUP, Liverpool SET-PIECE SHAPE — mức mô tả, không đếm) | Class BLANK / Flag BLANK / RD: không đếm (camera cận; vị trí set-piece ≠ rest defence open play) |
| G1-E2 | 2263–2265 | Góc sau cầu môn Liverpool: GK vàng #25 gần cột, cụm hai đội ở khoảng giữa sân | LIVE (góc sau cầu môn) | (City ATTACK SETUP, Liverpool GOAL-SIDE SETUP — mức mô tả) | Class BLANK / Flag BLANK / RD: không đếm (không đọc chiều sâu) |
| G1-E3 | 2279–2283 | City tấn công final-third cầu môn Liverpool, live rộng (f2280 City visible 6±1; f2282 5–6) | LIVE | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Class BLANK / Flag BLANK / RD-(a) City BLANK (final-third crop); Liverpool goal-side ~8 + GK (số phía Liverpool) |
| G1-E4 | 2284–2285 | BÀN 1 City (chuyển cảnh: GK vàng nằm trong cầu môn f2284 → ăn mừng f2285; mốc dossier 2286 trong dung sai) | LIVE→CEL | (City GOAL, Liverpool CONCEDED — chỉ ghi outcome, không gán phase sau bàn) | Class BLANK / Flag BLANK / Frame sút riêng lẻ: không bắt được trong cửa sổ này (dùng số vòng 02: Liverpool 0 cover ở làn sút, không ghi lại thành số City) |

## Bàn 2 (t≈2806)

| # | Video t | Event (1 dòng) | Loại | Cặp state (City, Liverpool) | Class 61 / Flag 54 / Thông số |
|---|---|---|---|---|---|
| G2-E1 | 2776–2789 | Liverpool #6 ném biên (restart → Liverpool BUILD-UP theo luật) | LIVE (cận) | (City RESTART SHAPE, Liverpool BUILD-UP — mức restart) | Class BLANK / Flag BLANK / RD: không đếm (camera cận) |
| G2-E2 | 2790–2800 | Live rộng giữa sân, hai đội dàn đều (f2795 City visible 5, RD-(a) ~3 ước tin cậy thấp) | LIVE | CHƯA PHÂN LOẠI ĐƯỢC (bóng BLANK) | Class BLANK / Flag BLANK / RD-(a) ~3 (ước, trước sút ~7–10s, không phải số chốt tại thời điểm sút) |
| G2-E3 | 2801–2805 | City tấn công final-third cầu môn Liverpool (f2802 City ~5; f2805 City ~3, frame rộng cuối trước ăn mừng) | LIVE | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Class BLANK / Flag BLANK / RD-(a) City BLANK; Liverpool goal-side ~6–7 + GK |
| G2-E4 | 2806+ | BÀN 2 City (ăn mừng từ sheet; frame sút KHÔNG bắt được — khớp vòng 03) | CEL | (City GOAL, Liverpool CONCEDED) | Class BLANK (đường cuối BLANK, chờ quyết CROSS) / Flag BLANK / L15 bàn 2: BLANK |

## Bàn 3 (t≈3155)

| # | Video t | Event (1 dòng) | Loại | Cặp state (City, Liverpool) | Class 61 / Flag 54 / Thông số |
|---|---|---|---|---|---|
| G3-E1 | 3125–3141 | Cutaway box 17 frame liên tiếp (không phải live) | CUT | — (loại khỏi live state) | — |
| G3-E2 | 3142–3150 | City tấn công final-third cầu môn Liverpool (f3150 City ~5, Liverpool goal-side ~7 + GK) | LIVE | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Class BLANK / Flag BLANK / RD-(a) City BLANK |
| G3-E3 | 3151–3153 | BÀN 3 City (ăn mừng f3153, quần "42"; tiếp xúc sút không phân giải — scorer vẫn HIGH-theo-ăn-mừng #42 SEMENYO, CHƯA frame-proven) | LIVE→CEL | (City GOAL, Liverpool CONCEDED) | Class BLANK / Flag BLANK / L15 bàn 3: kiểm chứng một phần theo vòng 04, không đổi trong file này |

## Bàn 4 (t≈3586)

| # | Video t | Event (1 dòng) | Loại | Cặp state (City, Liverpool) | Class 61 / Flag 54 / Thông số |
|---|---|---|---|---|---|
| G4-E1 | 3556–3570 | Live rộng giữa sân → tấn công dần (f3570 City 5, Liverpool ~5, bóng BLANK) | LIVE | CHƯA PHÂN LOẠI ĐƯỢC (bóng BLANK) | Class BLANK / Flag BLANK / RD-(a) City BLANK |
| G4-E2 | 3571–3584 | City tấn công final-third cầu môn Liverpool (f3584 City 4–5, Liverpool goal-side ~5–6 + GK) | LIVE | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Class BLANK / Flag BLANK / RD-(a) City BLANK |
| G4-E3 | 3585–3590 | BÀN 4 City (ăn mừng sheet; frame sút dùng số vòng 01, không tách lại ở 2fps) | CEL | (City GOAL, Liverpool CONCEDED) | Class BLANK / Flag BLANK / L15 bàn 4: 1 presser + 0 cover (vòng 01, phía Liverpool) |

## Peak 1380

| # | Video t | Event (1 dòng) | Loại | Cặp state (City, Liverpool) | Class 61 / Flag 54 / Thông số |
|---|---|---|---|---|---|
| P1-E1 | 1369–1370 | Duel cận live: City vs Liverpool, bóng visible (đủ 3 yếu tố) | LIVE (cận) | (City SINGLE-SIDE DUEL, Liverpool CARRY/DUEL — mức duel, không phải phase đội) | Class BLANK / Flag BLANK / RD: không đếm ở duel cận |
| P1-E2 | 1374–1380 | Liverpool final-third presence ở cầu môn City (f1376 RD-(a) ~3, RD-(b) ~2; f1378 RD-(a) ~3–4, RD-(b) ~2–3) | LIVE | (City GOAL-SIDE SHAPE, Liverpool FINAL-THIRD PRESENCE) | Class BLANK / Flag BLANK / Sút: KHÔNG (chỉ presence) — lát cắt chặt duy nhất của hạng mục |
| P1-E3 | 1381–1386 | Vùng bóng về giữa sân (f1386 live rộng giữa sân, không sút, không tranh chấp đo chắc) | LIVE | CHƯA PHÂN LOẠI ĐƯỢC (bóng BLANK ở mức chuyền) | Class BLANK / Flag BLANK |
| P1-E4 | 1388 | Liverpool #38 phản ứng hai tay ôm đầu (behaviour, nguyên nhân UNKNOWN) | LIVE (cận) | — (behaviour, không phải state đội) | Class BLANK / Flag BLANK / Không suy nguyên nhân |
| P1-E5 | 1389 | Trọng tài giơ THẺ VÀNG (fact; người nhận ngoài frame = UNKNOWN, không gán cho #38) | LIVE (cận) | — (dừng trận) | Class BLANK / Flag BLANK / Card: 1 thẻ vàng quan sát được, recipient UNKNOWN |

## Peak 2180

| # | Video t | Event (1 dòng) | Loại | Cặp state (City, Liverpool) | Class 61 / Flag 54 / Thông số |
|---|---|---|---|---|---|
| P2-E1 | 2153–2181 | City tấn công final-third cầu môn Liverpool (f2180 City ~7, Liverpool goal-side ~6 + GK; 1 cầu thủ City nằm sân, nguyên nhân UNKNOWN) | LIVE | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Class BLANK / Flag BLANK / RD-(a) City BLANK; Sút: KHÔNG |
| P2-E2 | 2182–2189 | Dừng trận: trọng tài ra hiệu với cầu thủ City (f2187); thẻ = chưa quan sát | LIVE (cận) | — (dừng trận) | Class BLANK / Flag BLANK |

## Peak 4030

| # | Video t | Event (1 dòng) | Loại | Cặp state (City, Liverpool) | Class 61 / Flag 54 / Thông số |
|---|---|---|---|---|---|
| P3-E1 | 4011–4018 | Góc sau cầu môn City: GK xanh lá gần cầu môn, cụm hai đội ở khoảng giữa sân (setup/dừng, loại chưa phân xử) | LIVE (góc sau cầu môn) | (City GOAL-AREA SETUP, Liverpool ATTACK SETUP — mức mô tả) | Class BLANK / Flag BLANK / RD: không đếm |
| P3-E2 | 4024–4031 | City tấn công final-third cầu môn Liverpool; f4026 GK đứng/set; f4028 GK nằm sát vạch cầu môn + chấm trắng gần cầu môn (ỨNG VIÊN sút/cứu, CHƯA XÁC NHẬN ở mức 1fps); f4030 GK đứng lại, không ăn mừng → không phải bàn thắng | LIVE | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) + GK TRANSITION đứng→nằm→đứng (mô tả tư thế, chưa gọi dive/save thành fact chiến thuật) | Class BLANK / Flag BLANK / Sút: CHƯA XÁC NHẬN; Save: CHƯA XÁC NHẬN (phía hệ thống P2-5: dive xác nhận ở mức clip, save vẫn chưa xác nhận) |
| P3-E3 | 4032–4060 | Live rộng giữa sân dần, xen cận mặt cầu thủ Liverpool (cutaway loại ra); không thêm final-third nào | LIVE + CUT | CHƯA PHÂN LOẠI ĐƯỢC (bóng BLANK ở mức chuyền) | Class BLANK / Flag BLANK |

## Sự kiện KHÔNG quan sát được trong cả 7 cửa sổ (ghi rõ, không ghi "không tồn tại")

- Cú sút của Liverpool vào cầu môn City: 0 chứng minh được (peak 1380 chỉ là presence; peak 4030 là ứng viên của City, không phải sút của Liverpool).
- Cú sút chốt nào của City ngoài 4 bàn: 0 trong các cửa sổ peak (2180 và 4030 đều chỉ là presence + ứng viên).
- Episode press có tổ chức của City: 0 trong các frame rộng đã xem (chỉ goal-side shape + duel đơn lẻ).
- Episode transition chase / hậu vệ City chạy về vùng sút: 0 — rest-defence arrival time = BLANK.
- Tackle thắng / interception / kẹp 2 người đo chắc ở các lát cắt rest defence: 0 trong các frame rộng đã xem (lát cận 1369–1370 chỉ có duel, chưa có tắc bóng thắng).
- Set-piece có tổ chức đo chắc trong các cửa sổ peak: 0 (setup đầu peak4030 và bóng chết đầu bàn 1 đều chưa phân xử loại).
- Kickoff / restart sau các bàn trong các cửa sổ P2-3: các cửa sổ này kết thúc ở bàn thắng, không mở sau bàn — không dùng P2-3 để học build-up sau thủng lưới (xem P2-2).

Ghi chú đếm: tổng 24 dòng event trong bảng chính (G1-E1–E4, G2-E1–E4, G3-E1–E3, G4-E1–E3, P1-E1–E5, P2-E1–E2, P3-E1–E3), trong đó 1 dòng cutaway thuần (G3-E1), 3 dòng behaviour/dừng trận (P1-E4, P1-E5, P2-E2), 20 dòng còn lại đều có phần live rộng/cận (P3-E3 xen cutaway, đã ghi rõ). Không có event REPLAY nào trong hạng mục này. Không có event sút nào được xác nhận ở mức chiến thuật 1fps (P3-E2 là ứng viên duy nhất).
