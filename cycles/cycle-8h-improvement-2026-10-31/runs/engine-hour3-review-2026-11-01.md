# Review checkpoint giờ 3 (soát độc lập, 2026-11-01 ~02:35 giờ Việt Nam)

- Đối tượng soát: `runs/engine-hour3-2026-11-01.md` + `runs/calibration-design-10seed-2026-11-01.md` + 3 log (`measure-calib-10seed`, `goal-details-10seed`, `verify-saves-10seed`) + header `engine/src/sim.ts`.
- Kết luận chung: baseline 10 seed ĐÁNG TIN, định nghĩa khóa tốt, design đúng cổng (chưa áp dụng gì). Có 1 sửa quan trọng về đơn vị ở quyết #4 và 1 sửa lineage save rate (cả hai đều do chính con/review giờ 1 gây ra một phần). Không có kẹt cổng cần quyết NGAY trong đêm — 4 quyết chờ báo cáo chốt 07:15, KHÔNG ping ba lúc 02:35.

## ĐÃ XÁC NHẬN (cộng lại từ log thô, không tin mù)
- Tổng 10 seed: bàn 17 (1.70/trận) ✓; sút 245 (24.50) ✓; shotGoals 11 + saved(gkDist) 66 + blocked 22 + off(gkDist) 146 = 245 ✓; xG 14.60 ✓; pass 7876 + fail 2852 = 10728, success 73.4% ✓ (khớp đúng số measure giờ 0); foul 122 (12.20) ✓; offside events 35 (3.50) ✓; presence 7016/108040 = 6.5% ✓; corner 25, cornerShots 7, cornerGoals 1, gk8s 8 ✓.
- Subset 5 seed đầu tái lập đúng từng số giờ 1: bàn 8, sút 124 (7+33+10+74), pass 3888/5345, foul 54, to-GK 2/68, GK phát bóng 18/85, corner 12→4 ✓.
- Split khóa (verify-saves): blocked 22 + open on-target 77 (66 saved + 11 bàn) + penalty 7 (5 bàn + 2 saved, 0 off) + header 7 (1 bàn + 3 saved + 3 off) + open off 132 = 245 ✓; on-target 88 = 77+7+4 ✓; save events 71 = 88−17 ✓; saveKind caught 53 + parried 13 + parriedBehind 5 = 71 ✓.
- Goal details: 17 bàn = 11 open + 5 penalty (seed 5: 3 Bruno, seed 8: 2 Saka) + 1 header corner (seed 42 Šeško) ✓; penalty events 7 = 5 bàn + 2 saved (seed 2, seed 7) ✓; seed 5 xG 3.01 mà 0 bàn open được giải thích đúng (3 bàn đều penalty) ✓.
- To-GK 10 seed: pass 5 / fail 138 = 96.5% ✓ (notReached 93 + kickFailed 44 + intercepted 1 = 138; phase build_up 92 + progression 45 + attacking_transition 1 = 138) ✓. GK phát bóng: 44/159 = 78.3% ✓ (111+44+3+1 = 159) ✓.
- Thẻ 3 cách đếm: (a) yellow_card 21, (b) yellow-shown 24, (c) red 3 ✓ (second_yellow 3 luôn kèm red — khớp sim.ts ~1348–1349 theo design); kỳ vọng 122×0.28 = 34.2 ✓ số học.
- Không sửa `src/` (mtime mới nhất sim.ts vẫn 06:15 UTC ngày 31/10, trước đợt 8h) ✓. `MEMORY.md` KHÔNG bị sửa (mtime vẫn 16:23 UTC = lần sửa giờ 0) ✓. 3 script chạy tuần tự, không sim song song ✓.

## SỬA #1 (QUAN TRỌNG): quyết #4 sai đơn vị — mục tiêu cũ KHÔNG mâu thuẫn với baseline về sút
- Header sim.ts (v0.4) ghi rõ: targets là **mỗi đội mỗi trận**: shots ~11–14, xG ~1.3–1.6, goals ~1.2–1.6, passes ~440–545, completion ~90%.
- Baseline 10 seed của design là **mỗi trận (cả 2 đội)**: sút 24.50, bàn 1.70, chuyền 1072.8, xG 1.46. Chia 2 ra mỗi đội: sút **12.25 ∈ [11,14] — ĐÚNG MỤC TIÊU, không mâu thuẫn**; chuyền ~536 ∈ [440,545] — đúng mục tiêu; bàn 0.85 < 1.2–1.6 — dưới mục tiêu (đúng gap bàn đã biết); completion 73.4% < 90% — dưới mục tiêu (đúng gap chuyền đã biết); xG 0.73 < 1.3–1.6 — dưới mục tiêu.
- Hệ quả: KHÔNG được trình với ba rằng "mục tiêu cũ mâu thuẫn với baseline" nói chung. Trình đúng: sút và chuyền (số lượng) đã trong mục tiêu cũ theo đơn vị mỗi đội; gap thật là bàn/completion/xG mỗi đội. Quyết #4 vẫn chờ ba, nhưng câu hỏi phải sửa lại đơn vị trước khi hỏi — giờ sau sửa design mục 3.4 theo hướng này (chỉ sửa chữ, không đổi số đo).
- Ghi chú thêm: kết quả calibration v0.4 trong header (goals 0.97/đội, shots 8.3/10.0) là của engine cũ; engine 0.7 hiện tại sút đã lên ~12.25/đội (vào mục tiêu) trong khi bàn xuống 0.85/đội — diễn biến này đáng ghi, không phải drift.

## SỬA #2: lineage save rate — 80.5% của review giờ 1 đã bị supersede
- Review giờ 1 của con chốt "dùng 80.5% (33/41)" — đó là numerator gkDist-only (thiếu save header + save penalty). Định nghĩa khóa của design đúng hơn: **save events / (save events + tổng bàn)** = 71/88 = **80.7%** (10 seed); cùng định nghĩa trên 5 seed = 35/43 = **81.4%** (35 = 33 gkDist + 1 header saved + 1 pen saved — cộng lại từ giờ 1, khớp).
- Từ nay dùng 80.7% làm baseline save rate. Dòng "saveRate 79.5% (66/83)" trong log measure-calib là định nghĩa trộn cũ (chỉ gkDist saves, mẫu số gồm cả bàn pen/header) — KHÔNG trích dòng đó nữa; chỉ dùng verify-saves.
- Design nói đúng: 80.5% vs 81.4% trên 5 seed là khác định nghĩa, không phải mâu thuẫn dữ liệu.

## GHI NHẬN TỐT (giữ làm chuẩn cho các giờ sau)
- "Timeout attribution: chỉ seed 42 đã trace-attributed, các seed khác BLANK" — đúng kỷ luật file 62, không suy flight time từ event (event không có launch tick).
- Save-kind split bị flag là không dùng được (prefix không match emit) nhưng tổng save vẫn khớp — tách rõ "tổng dùng được, split chưa dùng được".
- Kỳ vọng thẻ 0.28 được flag là "chưa có nguồn thật gắn kèm" — đúng: 0.28 là hệ số giả định của model (provenance chưa rõ), không được trình như số thật khi calibration thẻ.
- xG 5 seed 1.13 → 10 seed 1.46 được ghi là variance mẫu, không phải drift — đúng.

## Hướng cho run 03:22
1. KHÔNG đo lại: save rate (đã khóa 80.7%), corner (đã xong), to-GK (đã xong 96.5%), subset 5 seed (đã tái lập).
2. Việc chính: chuẩn bị sút 2 tầng — đọc `SHOT-TWO-TIER.md`, map 2 tầng vào code sút hiện tại (read-only), viết design đo cho shot arrival-resolved v2 (chưa code, chưa đổi số).
3. Nếu còn giờ: bảng foul theo seed/intent từ log đã có (không sim mới) + ghi rõ provenance 0.28 là PROVISIONAL.
4. Sửa chữ quyết #4 trong design theo Sửa #1 (đơn vị mỗi đội). 4 quyết vẫn CHỜ báo cáo chốt 07:15, không áp dụng trong đêm, không ping ba.
