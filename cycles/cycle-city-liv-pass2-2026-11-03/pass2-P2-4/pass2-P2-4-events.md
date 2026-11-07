☐ Not done — hạng mục pass 2, chưa qua LAP-10X, chưa audit theo vòng, chưa QC độc lập, không ghi green_bug_free.

# P2-4 — Events (pass 2, City–Liverpool, pressing trigger catalog)

- 1 dòng/event. Mốc = thời gian video (giây danh nghĩa, dung sai seek ±1–3s). Class file 61 = BLANK cho mọi đường chuyền (bóng không phân giải chắc ở frame rộng — không ép class). Flag file 54 = BLANK cho mọi event (không có expectation/xG/xGoT/denominator từ video). State cặp ghi theo luật phase: mỗi đội từ dữ liệu của chính mình, cặp luôn khác nhau, restart → BUILD-UP trước (chỉ áp dụng khi restart quan sát được — không có restart nào trong hạng mục này).
- Ký hiệu: LIVE = frame rộng/cận live đủ 3 yếu tố (bóng + ≥2 đấu sĩ + mặt sân) hoặc frame rộng đủ đọc shape; CUT = cutaway (loại khỏi live state); TRIG = loại trigger catalog (T1–T6/N1–N3).

| # | Video t | Event (1 dòng) | Loại | Cặp state (City, Liverpool) | Class 61 / Flag 54 / Thông số |
|---|---|---|---|---|---|
| E01 | 300–310 | Liverpool containment giữ nguyên 11 frame: cụm đỏ goal-side dịch trái thành khối theo bóng, press-jump = 0 | LIVE | (City BUILD-UP, Liverpool MID-BLOCK CONTAINMENT) | Class BLANK / Flag BLANK / Press-jump 0/11 frame (T6 âm tính) |
| E02 | 306 | Cầu thủ đỏ giữa sân giơ một tay (mức sheet); sau đó không có press nào theo sau | LIVE (behaviour) | — (behaviour, không phải state đội) | Class BLANK / Flag BLANK / N1: gesture KHÔNG tính là trigger |
| E03 | 900–902 | Liverpool probing ở biên/mép arc cầu môn City; cụm xanh goal-side, không ai lao ra press cao | LIVE | (City COMPACT BLOCK, Liverpool FINAL-THIRD PROBING) | Class BLANK / Flag BLANK / Press-out 0 (T6 âm tính) |
| E04 | 903 | 1 cầu thủ nằm sân gần arc (màu áo không phân giải chắc); nguyên nhân UNKNOWN, không thẻ, không restart trong frame | LIVE | — (dừng lẻ, không đủ ghi state đội) | Class BLANK / Flag BLANK / Không mapping sang phạm lỗi/chấn thương/diving |
| E05 | 904–905 | T3: hậu vệ City khép từ goal-side vào carrier đỏ, cụm xanh vẫn nén gần arc, không dâng lên | LIVE | (City COMPACT BLOCK + T3, Liverpool FINAL-THIRD PROBING) | Class BLANK / Flag BLANK / T3 episode 1/3; press-out 0 |
| E06 | 1500–1502 | T1: cầu thủ Liverpool approach một phía gần cụm City quanh vòng tròn giữa sân, clamp = 0 | LIVE | (City PROGRESSION, Liverpool SINGLE-SIDE PRESS APPROACH) | Class BLANK / Flag BLANK / T1 episode 1; khoảng cách mét BLANK |
| E07 | 1503–1508 | Liverpool lùi về goal-side khi City tiến tới mép arc/cầu môn trái-trên; không sút, không bóng vào vòng cấm chắc chắn | LIVE | (City PROGRESSION, Liverpool GOAL-SIDE RETREAT) | Class BLANK / Flag BLANK / Approach kết thúc bằng retreat, không thành press-out/clamp |
| E08 | 1509–1510 | CUTAWAY: cận cảnh mặt HLV (board "LIVERPOOL" phía sau) | CUT | — (loại khỏi live state) | — |
| E09 | 2395–2397 | Live rộng giữa sân, hai đội dàn đều; chưa thấy 1v1 cận | LIVE | CHƯA PHÂN LOẠI ĐƯỢC (bóng BLANK ở mức chuyền) | Class BLANK / Flag BLANK |
| E10 | 2398–2402 | T2: presser City bám sau lưng/bên carrier Liverpool 2x qua 5 frame cận, dispossession = 0, presser thứ hai = 0, kết cục cuối UNKNOWN (cắt cảnh) | LIVE (cận) | (City BACK-PRESSURE DEFENDING, Liverpool BACK-PRESSURE CARRY) | Class BLANK / Flag BLANK / T2 episode 1, survival ≥5 frame; L4/L9 khớp |
| E11 | 2403–2405 | CUTAWAY: lưng áo "KHUSANOV 45" + cận mặt — loại ra, không gán vai trò presser cho cầu thủ cutaway | CUT | — (loại khỏi live state) | — |
| E12 | 3000–3003 | Live rộng vòng tròn giữa sân, hai đội dàn đều; không cặp đuổi nào phân giải rõ | LIVE | CHƯA PHÂN LOẠI ĐƯỢC (bóng BLANK) | Class BLANK / Flag BLANK |
| E13 | 3004–3005 | Tư thế giống chase 2 frame cùng hướng (đỏ trước + xanh sau, rồi xanh trước-trái + đỏ sau-phải); bóng + carrier không phân giải chắc | LIVE | — (flag ứng viên, không phải state đội) | Class BLANK / Flag BLANK / T4 ỨNG VIÊN (chỉ đủ 1/3 điều kiện episode) |
| E14 | 5100–5110 | Dàn đều giữa sân hai phía vạch giữa sân suốt 11 frame; không cụm nén goal-side, không cầu môn lọt frame, không pressing có tổ chức nào phân giải rõ | LIVE | CHƯA PHÂN LOẠI ĐƯỢC (bóng BLANK, không cầu môn hoàn chỉnh) | Class BLANK / Flag BLANK / Press có tổ chức 0 quan sát được; POSSESSION RECYCLE vẫn là ứng viên tranh chấp, không ghi thành state |
| E15 | 5395–5405 | City DEEP COMPACT BLOCK sát vòng cấm/arc suốt 11 frame, không lần nào cả cụm rời block; tắc bóng phân giải chắc = 0 | LIVE | (City DEEP COMPACT BLOCK, Liverpool FINAL-THIRD PRESENCE — mức lãnh thổ) | Class BLANK / Flag BLANK / Press-out 0/11 frame (T6 âm tính) |
| E16 | 620–637 | Quét mù: giữa sân → final-third hai đầu sân, các cặp đỏ–xanh gần nhau nhưng không swarm nào | LIVE | CHƯA PHÂN LOẠI ĐƯỢC ở mức chuyền (chỉ ghi lãnh thổ) | Class BLANK / Flag BLANK / Swarm 0 |
| E17 | 638 | T3 (ca mới): Liverpool presence ở arc cầu môn City (GK xanh lá trong cầu môn), 1 xanh khép gần vùng arc; không cặp kẹp nào phân giải rõ | LIVE | (City GOAL-SIDE SHAPE + T3, Liverpool FINAL-THIRD PRESENCE) | Class BLANK / Flag BLANK / T3 episode 2/3; sút: KHÔNG phân giải chắc |
| E18 | 639–640 | Live rộng final-third tiếp tục; không sút nào phân giải chắc, không ăn mừng, không restart | LIVE | (City GOAL-SIDE SHAPE, Liverpool FINAL-THIRD PRESENCE) | Class BLANK / Flag BLANK |
| E19 | 4700–4711 | Quét mù: bóng về phía cầu môn Liverpool, hai đội dàn đều rồi cụm dần về final-third; không swarm nào | LIVE | CHƯA PHÂN LOẠI ĐƯỢC ở mức chuyền (chỉ ghi lãnh thổ) | Class BLANK / Flag BLANK / Swarm 0 |
| E20 | 4712 | T3 (ca mới): City presence ở arc cầu môn Liverpool, 1 đỏ khép gần vùng arc; không cặp kẹp 2 đỏ–1 xanh nào phân giải rõ | LIVE | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE + T3) | Class BLANK / Flag BLANK / T3 episode 3/3; sút: KHÔNG phân giải chắc |
| E21 | 4713–4714 | Live rộng final-third tiếp tục; không sút nào phân giải chắc | LIVE | (City FINAL-THIRD PRESENCE, Liverpool GOAL-SIDE SHAPE) | Class BLANK / Flag BLANK |
| E22 | 4715–4716 | CẬN GK: cầu thủ áo xanh lá đeo găng tay trước lưới (2 frame cận) — loại ra khỏi live state | CUT | — (loại khỏi live state) | — |
| E23 | 4717–4720 | Live rộng trở lại giữa sân, hai đội dàn đều; không swarm, không sút | LIVE | CHƯA PHÂN LOẠI ĐƯỢC (bóng BLANK ở mức chuyền) | Class BLANK / Flag BLANK |

Ghi chú đếm: tổng 23 dòng event (E01–E23), trong đó live state: 20 (E01–E07, E09–E10, E12–E21, E23 — gồm behaviour E02/E04 và flag ứng viên E13); cutaway thuần: 3 (E08, E11, E22). Không có event REPLAY nào trong hạng mục này. Không có event sút nào được xác nhận, không có bàn thắng nào trong 9 cửa sổ (bàn Liverpool: KHÔNG QUAN SÁT ĐƯỢC trong hạng mục này, không phải "Liverpool không ghi bàn"; tỉ số chung cuộc UNKNOWN). Không có event press-out (T6), coordinated press/clamp (T5) hay transition chase đủ chuẩn (T4) nào — 3 loại này chỉ có ca âm tính/ứng viên.
