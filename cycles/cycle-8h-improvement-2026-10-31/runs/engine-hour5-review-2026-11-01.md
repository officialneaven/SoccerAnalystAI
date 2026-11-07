# Review checkpoint giờ 5 (soát độc lập, 2026-11-01 ~04:30 giờ Việt Nam)

- Đối tượng soát: `runs/engine-hour5-2026-11-01.md` + `runs/measure-shot2tier-v2-20261101.log` + `runs/measure-shot2tier-v2.ts` (đã xác nhận tồn tại).
- Kết luận chung: đo v2 ĐÁNG TIN, đối chiếu khớp toàn bộ với baseline giờ 3, 3 kiểm tra trước đều làm thay đổi cách đếm đúng hướng. Có 2 làm rõ về định nghĩa (không phải lỗi) để giờ sau khỏi trộn số. Không có kẹt cổng cần quyết trong đêm — 4 quyết vẫn chờ báo cáo chốt 07:15, KHÔNG ping ba.

## ĐÃ XÁC NHẬN (tính lại từ log v2)
- Per-seed shots: 16/24/33/26/25/25/32/24/23/17 — khớp đúng từng số log measure giờ 3 ✓. Tổng: raw shot events 245, goals 17, saves 71, block mở 22 = flight blocked 22 ✓; voidPen 0, wallBlocks 0 mọi seed ✓; flagMismatch 0 mọi loại ✓.
- Bảng theo loại (cộng lại đúng từng cột): n 154+28+49+7+7 = 245 ✓; bàn 11+0+0+1+5 = 17 ✓; saved 44+7+15+3+2 = 71 ✓; blocked 17+0+5 = 22 ✓; off 82+21+29+3+0 = 135 ✓ (khớp off-target khóa giờ 3).
- Từng công thức trong bảng đều đúng: box P(onTarget) 72/154 = 46.8%, block|onTarget 17/72 = 23.6%, save 44/55 = 80.0%, implied (1−0.236)×0.468×(1−0.835) = 0.059 ✓; long implied 0.25×(1−0.836) = 0.041 ✓; FK implied 0.75×0.408×(1−0.833) = 0.051 ✓; header implied 0.571×(1−0.597) = 0.230 ✓.
- Tầng 1 vs tầng 2: lệch mean pOnTarget vs realized = box 3.4pp, long 1.9pp, FK 3.5pp, header 9.5pp — đúng "≤ ~9.5pp" ✓, không có bằng chứng accuracy lệch lớn.
- FK + long: n 49+28 = 77, GK-contest 15+7 = 22, saved 22, bàn 0 ✓; xác suất 22/22 cứu ở saveProb ~0.83 là 0.83^22 ≈ 0.016 — số học đúng, worker đã caveat đúng (saveProb từng cú khác nhau, n nhỏ, chưa phải bug).
- xG theo loại cộng lại ≈ 14.59 vs baseline 14.60 — chênh lệch làm tròn ✓.
- Save kinds: caught 53 / parried 13 / parriedBehind 5 = 71 ✓; deflected 0, parried-header 0, parried-penalty 0 ✓. Join save theo tick: box 44, FK 15, long 7, pen 2, header 3 = 71, UNMATCHED 0, AMBIGUOUS 0 ✓.
- 3 kiểm tra trước đều có kết quả làm đổi cách đếm: (a) penalty emit type riêng + shot ở arrival, void detail `retaken (void)` không outcomeFlag → loại khỏi n cuối (void=0 nên không ảnh hưởng đối chiếu) ✓; (b) tường FK chỉ emit `block` (không shot event) → đếm riêng, không gộp vào n FK ✓; (c) save caught giống hệt header/open → join theo tick + bucket UNMATCHED/AMBIGUOUS (cả hai 0) ✓.
- Chạy 2 lần số giống hệt (deterministic) sau khi sửa hiển thị penalty-block thành BLANK-by-construction ✓.
- Cổng: sim.ts mtime vẫn 06:15 UTC 31/10, gk.ts 04:08 UTC 31/10 — cả hai đều TRƯỚC đợt 8h (bắt đầu 23:15 +07 = 16:15 UTC 31/10) → không sửa src ✓. `MEMORY.md` mtime vẫn 16:23 UTC ✓. Chạy tuần tự, không song song ✓.

## LÀM RÕ (không phải lỗi, để khỏi trộn số sau này)
1. **P(onTarget) của v2 KHÁC on-target khóa giờ 3.** V2 định nghĩa P(onTarget) = (blocked + GK-contest)/n — tức tính cả blocked là on-target. Tổng v2 = 72+7+20+4+7 = 110 = 88 (on-target khóa, chỉ tính tới GK) + 22 (blocked). Cả hai đều đúng trong định nghĩa của mình — giờ sau phải ghi rõ đang dùng định nghĩa nào, không trích 110 thay cho 88 hay ngược lại.
2. **"Dive ≠ placement" ở penalty là gloss cơ chế, chưa kèm trích dẫn detail/code.** Nhánh taker-only (không qua gkSaveProb) đã có từ design giờ 4; 5 bàn không contest + 2 contest đều cứu thì khớp gloss đó. Khi dùng cho calibration thì trích dòng code resolvePenaltyFlight / detail event kèm theo, đừng chỉ trích câu gloss.
3. **Deflect 0/71 và wall 0 / void 0 được xử lý đúng chiều.** Deflect: không có detail deflected nào xuất hiện, UNMATCHED = 0 → 0 là số đo trong mẫu, nhưng chưa phân biệt được "điều kiện near-post/stretch không gặp" vs "detail lệch" — giữ mở như worker ghi. Wall/void: đường emit CÓ THẬT (block event / retaken void) nên 0 là số đo, khác với header-block BLANK-by-construction (không có đường code) — worker phân biệt đúng, giữ chuẩn này.

## Hướng cho run 05:22 (2 run đo còn lại trước chốt 07:15)
1. Việc chính: calibration thẻ — đo thêm seed TUẦN TỰ (1 pass, seed mới, không song song) để kiểm tra realization 19.7% vs nominal 28% có phải variance không. Vẫn TUYỆT ĐỐI không chỉnh pCard trong đêm.
2. Run 06:22 làm NHẸ: không mở đo nặng mới — chốt danh sách quyết cho báo cáo 07:15 (4 quyết giờ 3 + mục tiêu đơn vị mỗi đội + toàn bộ baseline khóa + v2 + gap thẻ) để báo cáo chốt sạch, kịp giờ.
3. 4 quyết giờ 3 vẫn CHỜ ba duyệt riêng; không áp dụng gì trong đêm.
