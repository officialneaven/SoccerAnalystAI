# QC-C1 — PASS (2026-11-01, QC độc lập verify-only)

- Diff behaviour sạch: sim-pre-c1 → sim.ts đúng 4 hunk, types-pre-c1 → types.ts đúng 1 hunk. Behaviour duy nhất: `foulProb = cautionDist < 18 ? 0.15 × 0.25 : 0.15` tại cùng call-site `rng.chance(...)` cũ (số lần rút RNG không đổi, seed thẳng hàng). Nhánh penalty bên dưới còn nguyên, không reorder; roll pen 25%, ngưỡng FK 30m, roll sút box 7%, roll thẻ 0.28 đều không đụng. Ngưỡng 37/73 thực sự KHÔNG bị align code (chỉ comment note). 5 comment đối chiếu đủ cả 5. Không TEMP.
- Test tự chạy bởi QC: 87/87 PASS.
- Đo lại khớp hết: headline 33/379/8221/10654 (77.2%)/124/26/41/103/45/9/3/18; fail modes 560/811/43/1019 (= 2433); byType 282/47/42/5/3; goals by type 24/1/6/2; save khóa 75.7% (103/136); boxFouls 13, pens 3, implied 23.1%; FK events 162; snapshot diagnostics khớp.
- EXACT split tái tạo độc lập: 283/47/41/5/3. Vòng 1 của QC (phân loại bằng `e.x`) thất bại ra box 371 — có giá trị chẩn đoán: `e.x` shot event là vị trí resolve, không phải điểm sút. Vòng 2 (pen theo mode, header/fk/long theo detail, còn lại box) tái tạo chính xác. Cầu nối 2 bảng: seed 4 tick 78493 (sút open 13.2m sau FK pass-restart; heuristic đếm fk, EXACT đếm box).
- Tuyên bố cards-variance ĐÚNG: C1 không đụng roll thẻ; pooled (40+45)/(166+124) = 29.31% vs nominal 28% (z ≈ +0.50, trong noise). Baseline pre-C1 QC lấy từ vong-08, không đo lại vòng này; phía C1 tự đo/tự tính.

## Finding: không có finding chặn. Minor (text, đã xử lý bởi parent)

- M1 — Phương pháp EXACT split chưa ghi trong cycle → parent đã thêm ghi chú vào vong-08.md (EXACT theo bản chất vs byType heuristic 300 tick + cầu nối seed 4 tick 78493). Chỉ sửa text, đã xong.
- M2 — Bẫy `e.x` shot event → parent đã thêm ghi chú vào vong-08.md (dùng field `distance` cho khoảng cách sút). Chỉ sửa text, đã xong.
- M3 — Việt vị 41 + đỏ 9 đã được vong-08 flag cho vòng 9, không phải finding C1.

Cycle vẫn ☐ Not done tổng thể (vòng 9: giải chung volume + conversion + drift việt vị; LAP-10X vòng 9–10).
