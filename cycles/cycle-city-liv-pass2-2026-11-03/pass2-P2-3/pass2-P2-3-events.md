☐ Not done — hạng mục pass 2, chưa qua LAP-10X, chưa audit theo vòng, chưa QC độc lập, không ghi green_bug_free.

# P2-3 — Events (pass 2, City–Liverpool, rest defence)

- 1 dòng/event. Mốc = thời gian video (giây danh nghĩa, dung sai seek ±1–3s). Class file 61 = BLANK cho mọi đường chuyền (bóng không phân giải chắc ở frame rộng — không ép class). Flag file 54 = BLANK cho mọi event (không có expectation/xG/xGoT/denominator từ video). State cặp ghi theo luật phase: mỗi đội từ dữ liệu của chính mình, cặp luôn khác nhau, restart → BUILD-UP trước (chỉ áp dụng khi restart quan sát được).
- Ký hiệu: LIVE = frame rộng/cận live đủ 3 yếu tố; CUT = cutaway (loại khỏi live state); CEL = ăn mừng (không phải live action); REPLAY = không có gói replay nào trong hạng mục này.

| # | Video t | Event (1 dòng) | Loại | Cặp state (City, Liverpool) | Class 61 / Flag 54 / Thông số |
|---|---|---|---|---|---|
| E01 | 2256–2262 | City giữ bóng ở tình huống bóng chết, trọng tài đứng cạnh (restart, loại đá chưa phân xử) | LIVE (cận) | (City DEAD-BALL SETUP, Liverpool SET-PIECE SHAPE — mức mô tả, không đếm) | Class BLANK / Flag BLANK / RD: không đếm (camera cận) |
| E02 | 2263–2265 | Góc sau cầu môn Liverpool: GK vàng #25 gần cột, cụm hai đội ở khoảng giữa sân | LIVE (góc sau cầu môn) | (City ATTACK SETUP, Liverpool GOAL-SIDE SETUP — mức mô tả) | Class BLANK / Flag BLANK / RD: không đếm (không đọc chiều sâu) |
| E03 | 2279–2283 | City tấn công final-third cầu môn Liverpool, live rộng (f2280 City visible 6±1; f2282 5–6) | LIVE | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Class BLANK / Flag BLANK / RD-(a) BLANK (final-third crop); Liverpool goal-side ~8 + GK |
| E04 | 2284–2285 | BÀN 1 City (chuyển cảnh: GK vàng nằm trong cầu môn f2284 → ăn mừng f2285; mốc dossier 2286 trong dung sai) | LIVE→CEL | (City GOAL, Liverpool CONCEDED — chỉ ghi outcome, không gán phase sau bàn) | Class BLANK / Flag BLANK / Frame sút riêng lẻ: không bắt được trong cửa sổ này (dùng số vòng 02, không ghi lại) |
| E05 | 2776–2789 | Liverpool #6 ném biên (restart → Liverpool BUILD-UP theo luật) | LIVE (cận) | (City RESTART SHAPE, Liverpool BUILD-UP — mức restart) | Class BLANK / Flag BLANK / RD: không đếm (camera cận) |
| E06 | 2790–2800 | Live rộng giữa sân, hai đội dàn đều (f2795 City visible 5, RD-(a) ~3 ước tin cậy thấp) | LIVE | CHƯA PHÂN LOẠI ĐƯỢC (bóng BLANK) | Class BLANK / Flag BLANK / RD-(a) ~3 (ước) |
| E07 | 2801–2805 | City tấn công final-third cầu môn Liverpool (f2802 City ~5; f2805 City ~3, frame rộng cuối trước ăn mừng) | LIVE | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Class BLANK / Flag BLANK / RD-(a) BLANK; Liverpool goal-side ~6–7 + GK |
| E08 | 2806+ | BÀN 2 City (ăn mừng từ sheet; frame sút KHÔNG bắt được — khớp vòng 03) | CEL | (City GOAL, Liverpool CONCEDED) | Class BLANK (đường cuối BLANK, chờ quyết CROSS) / Flag BLANK / L15 bàn 2: BLANK |
| E09 | 3125–3141 | Cutaway box 17 frame liên tiếp (không phải live) | CUT | — (loại khỏi live state) | — |
| E10 | 3142–3150 | City tấn công final-third cầu môn Liverpool (f3150 City ~5, Liverpool goal-side ~7 + GK) | LIVE | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Class BLANK / Flag BLANK / RD-(a) BLANK |
| E11 | 3151–3153 | BÀN 3 City (ăn mừng f3153, quần "42"; tiếp xúc sút không phân giải — scorer vẫn HIGH-theo-ăn-mừng, CHƯA frame-proven) | LIVE→CEL | (City GOAL, Liverpool CONCEDED) | Class BLANK / Flag BLANK / L15 bàn 3: kiểm chứng một phần theo vòng 04, không đổi |
| E12 | 3556–3570 | Live rộng giữa sân → tấn công dần (f3570 City 5, Liverpool ~5, bóng BLANK) | LIVE | CHƯA PHÂN LOẠI ĐƯỢC (bóng BLANK) | Class BLANK / Flag BLANK / RD-(a) BLANK |
| E13 | 3571–3584 | City tấn công final-third cầu môn Liverpool (f3584 City 4–5, Liverpool goal-side ~5–6 + GK) | LIVE | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Class BLANK / Flag BLANK / RD-(a) BLANK |
| E14 | 3585–3590 | BÀN 4 City (ăn mừng sheet; frame sút dùng số vòng 01, không tách lại ở 2fps) | CEL | (City GOAL, Liverpool CONCEDED) | Class BLANK / Flag BLANK / L15 bàn 4: 1 presser + 0 cover (vòng 01, phía Liverpool) |
| E15 | 1369–1370 | Duel cận live: City vs Liverpool, bóng visible (đủ 3 yếu tố) | LIVE (cận) | (City SINGLE-SIDE DUEL, Liverpool CARRY/DUEL — mức duel, không phải phase đội) | Class BLANK / Flag BLANK / RD: không đếm ở duel cận |
| E16 | 1374–1380 | Liverpool final-third presence ở cầu môn City (f1376 RD-(a) ~3, RD-(b) ~2; f1378 RD-(a) ~3–4, RD-(b) ~2–3) | LIVE | (City GOAL-SIDE SHAPE, Liverpool FINAL-THIRD PRESENCE) | Class BLANK / Flag BLANK / Sút: KHÔNG (chỉ presence) |
| E17 | 1381–1386 | Vùng bóng về giữa sân (f1386 live rộng giữa sân, không sút, không tranh chấp đo chắc) | LIVE | CHƯA PHÂN LOẠI ĐƯỢC (bóng BLANK ở mức chuyền) | Class BLANK / Flag BLANK |
| E18 | 1388 | Liverpool #38 phản ứng hai tay ôm đầu (behaviour, nguyên nhân UNKNOWN) | LIVE (cận) | — (behaviour, không phải state đội) | Class BLANK / Flag BLANK / Không suy nguyên nhân |
| E19 | 1389 | Trọng tài giơ THẺ VÀNG (fact; người nhận ngoài frame = UNKNOWN, không gán cho #38) | LIVE (cận) | — (dừng trận) | Class BLANK / Flag BLANK / Card: 1 thẻ vàng quan sát được, recipient UNKNOWN |
| E20 | 2153–2181 | City tấn công final-third cầu môn Liverpool (f2180 City ~7, Liverpool goal-side ~6 + GK; 1 cầu thủ City nằm sân, nguyên nhân UNKNOWN) | LIVE | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Class BLANK / Flag BLANK / RD-(a) BLANK; Sút: KHÔNG |
| E21 | 2182–2189 | Dừng trận: trọng tài ra hiệu với cầu thủ City (f2187); thẻ = chưa quan sát | LIVE (cận) | — (dừng trận) | Class BLANK / Flag BLANK |
| E22 | 4011–4018 | Góc sau cầu môn City: GK xanh lá gần cầu môn, cụm hai đội ở khoảng giữa sân (setup/dừng, loại chưa phân xử) | LIVE (góc sau cầu môn) | (City GOAL-AREA SETUP, Liverpool ATTACK SETUP — mức mô tả) | Class BLANK / Flag BLANK / RD: không đếm |
| E23 | 4024–4031 | City tấn công final-third cầu môn Liverpool; f4026 GK đứng/set; f4028 GK nằm sát vạch cầu môn + chấm trắng gần cầu môn (ỨNG VIÊN sút/cứu, CHƯA XÁC NHẬN); f4030 GK đứng lại, không ăn mừng → không phải bàn thắng | LIVE | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) + GK TRANSITION đứng→nằm→đứng (mô tả tư thế, chưa gọi dive/save) | Class BLANK / Flag BLANK / Sút: CHƯA XÁC NHẬN; Save: CHƯA XÁC NHẬN; chuyển P2-5 (clip 4026–4030) |
| E24 | 4032–4060 | Live rộng giữa sân dần, xen cận mặt cầu thủ Liverpool (cutaway loại ra); không thêm final-third nào | LIVE + CUT | CHƯA PHÂN LOẠI ĐƯỢC (bóng BLANK ở mức chuyền) | Class BLANK / Flag BLANK |

Ghi chú đếm: tổng 24 dòng event (E01–E24), trong đó live state: 19 (E01–E08, E10–E17, E20–E24 trừ CUT xen kẽ); cutaway thuần: E09 (+ các cận mặt xen kẽ trong E24, đã ghi rõ); behaviour/dừng trận: E18/E19/E21. Không có event REPLAY nào trong hạng mục này. Không có event sút nào được xác nhận (E23 là ứng viên duy nhất).
