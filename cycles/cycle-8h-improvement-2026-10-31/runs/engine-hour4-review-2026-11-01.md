# Review checkpoint giờ 4 (soát độc lập, 2026-11-01 ~03:30 giờ Việt Nam)

- Đối tượng soát: `runs/engine-hour4-2026-11-01.md` + `runs/shot-2tier-arrival-design-2026-11-01.md` + mục quyết #4 đã sửa trong calibration design + code `engine/src/sim.ts` (chỉ đọc) + đếm lại từ `runs/diag-events-20261101.json`.
- Kết luận chung: giờ 4 ĐÁNG TIN, làm đúng hướng review giờ 3 (không đo lại thứ đã khóa, không sim mới, không đổi số). Có 1 điểm cần làm rõ thêm về gap thẻ (không phải lỗi worker) và 1 ghi chú chính xác nhỏ. Không có kẹt cổng cần quyết trong đêm — 4 quyết vẫn chờ báo cáo chốt 07:15, KHÔNG ping ba.

## ĐÃ XÁC NHẬN
- **Sửa chữ quyết #4 — ĐÚNG Y HƯỚNG DẪN.** Grep design: mục 3.4 nay ghi rõ đơn vị mỗi đội vs mỗi trận, sút 12.25 ∈ [11,14] đúng mục tiêu cũ, chỉ gap bàn/completion/xG là thật, kèm dòng "Sửa theo review giờ 3" và "số đo baseline không đổi" ✓.
- **Bảng foul 5 seed — ĐẾM LẠI KHỚP TỪNG SỐ.** Từ dump: counter-stop 15, dangerous-stop 23, buildup-stop 0, other 16 = 54 ✓; theo seed 9/12/11/8/14 khớp log measure giờ 3 ✓; thẻ Y 8 / 2Y 2 / R 2 khớp subset ✓.
- **pCard 0.28 — ĐỌC CODE XÁC NHẬN, worker nói đúng.** sim.ts: `aggression = fouler.input.attributes.aggression ?? 10; pCard = 0.28 * (0.5 + aggression / 20)` → fixture không aggression ⇒ aggression=10 ⇒ pCard = 0.28 đúng phẳng (không phải NaN, không phải 0.14). Comment provenance trích đúng từng chữ: tune 0.22→0.28 sau đo 15 seed (~13 foul/trận, ~0.19 card rate, ~2.5 vàng vs target 3–4; 0.28 project ~3.6). Vậy 0.28 là hằng số model đã tune nội bộ, KHÔNG phải số thật — worker gắn nhãn đúng ("kỳ vọng nội bộ model").
- **Gap thẻ 19.7% — SỐ HỌC ĐÚNG, và không phải bug default.** 24/122 = 19.67% ✓; sd nhị thức √(122×0.28×0.72) = 4.96 ✓; lệch (24−34.2)/4.96 ≈ −2.1σ ✓. Vì pCard đã chứng minh đúng 0.28 phẳng, gap này không giải thích bằng default aggression — chỉ còn variance seed hoặc đường roll (worker chưa kết luận, đúng).
- **Nhánh intent foul — CODE XÁC NHẬN.** Thứ tự: counter-stop trước (tick − lastPossessionTick ≤ 150, tức 5s) → dangerous-stop (low-third + <25m, KHÔNG điều kiện chain) → buildup-stop (mid + chainPassCount ≥ 3) → other ✓. Worker ghi comment lệch code 2 chỗ (dangerous chain ≥2, buildup chain ≥2) — phía code đã verify đúng như worker mô tả; phía comment chưa tự đọc lại nhưng không ảnh hưởng kết luận.
- **Shot design — neo code spot-check ĐÚNG.** `resolveShotFlight` ở ~2210 ✓; `fkWallChecked` ~2063–2064 ✓; tường 9.15m cách nhau 1m ở ~2564 ✓; comment gk.ts stale ("~50% on-target, save ~87%") CÓ THẬT ở dòng 79 ✓ (lệch baseline 35.9% / 80.7% như design nói). Design không thêm quyết mới, chỉ thêm câu hỏi đo ✓.
- Cổng: sim.ts mtime vẫn 06:15 UTC (trước đợt 8h) ✓; `MEMORY.md` mtime vẫn 16:23 UTC ✓; không sim mới, không sim song song, không UI, không ping ✓.

## LÀM RÕ THÊM (không phải lỗi worker, để giờ sau khỏi suy sai)
1. **Gap thẻ −2.1σ chưa đủ kết luận.** −2.1σ trên 1 mẫu 10 seed có thể là variance (p một phía ~0.02, chưa loại trừ). Và gap tồn tại dưới mọi cách đếm: (a) yellow_card-only 21/122 = 17.2%, (b) yellow-shown 24/122 = 19.7% — đều dưới 28%. Hướng đúng như worker ghi: đo thêm seed (tuần tự) trước khi nghĩ tới chỉnh pCard; TUYỆT ĐỐI không tăng pCard chỉ vì −2.1σ trong đêm.
2. **Buildup-stop 0/54 — cơ chế "counter xét trước" mới chỉ là khả dĩ.** Code xác nhận thứ tự xét (counter trước trong 5s), nhưng chưa chứng minh rằng mọi foul mid-third chain≥3 đều rơi vào cửa sổ 5s đó — cũng có thể foul dạng đó vốn hiếm trong engine này. Giữ nguyên nhãn "khả dĩ" của worker, không nâng thành kết luận.
3. **Chính xác nhỏ:** comment stale gk.ts nằm ở dòng 79 trong khối header (không phải vài dòng đầu file) — nội dung design nói đúng, chỉ vị trí ghi "đầu gk.ts" là xấp xỉ, không ảnh hưởng gì.

## Hướng cho run 04:22
1. Việc chính: viết + chạy script đo v2 sút 2 tầng — LÀM 3 KIỂM TRA TRƯỚC theo §4 của design (event type nhánh penalty; FK có emit riêng khi tường chặn không; parry header vs open-play tách được bằng detail không), rồi mới chạy 1 pass tuần tự 10 seed, đối chiếu tổng 245 / on-target 88 / blocked 22 / save 71 / bàn 17.
2. Nếu v2 xong sớm: đo thêm seed cho foul/card (tuần tự, không song song) để kiểm tra gap 19.7% có phải variance không — vẫn KHÔNG chỉnh pCard.
3. 4 quyết giờ 3 + câu hỏi mục tiêu (đơn vị mỗi đội) vẫn CHỜ báo cáo chốt 07:15.
