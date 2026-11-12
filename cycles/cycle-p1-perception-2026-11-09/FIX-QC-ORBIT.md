# Fix báo cáo QC — vòng fix ORBIT (implementation + chẩn đoán STOP)

- QC: `scratch-qc-implement-orbit.md`, 2026-11-12 10:05 UTC, verdict **PASS cho implementation + chẩn đoán STOP, 0 Chặn** (suite re-run độc lập 195 test / 191 pass / 4 fail; 6 lượt A/B re-run byte-identical; rebuild cây step-7 byte-identical; 2 cây ablation rebuild + chạy lại).
- Người sửa: parent (Minh Triết), 2026-11-12, theo đúng findings QC (4 Cần sửa mức báo cáo trong `IMPLEMENT-ORBIT.md`). Không sửa code engine, không đổi số đo.

## F1 — Số seed 3 5400 s đo sai quỹ đạo (nặng nhất, không lật cổng nào)

- Sai: max 341 tick. Nguyên nhân: `probe-orbit-step0.ts` thiếu half-time rest của `Sim.run()` nên đo sai quỹ đạo.
- Đúng (QC đo lại bằng variant mirror `Sim.run()` — `qc-orbit-step0-run.ts` — + trace cửa sổ 589): max thật là **589 tick (corner Saka 69,24 m)**, đi bộ thường đơn điệu, heading lệch ≤1,6°, 69,24 m / 3,53 m/s ≈ 588 tick. Throw-in dài nhất trên quỹ đạo thật là **325 tick (Eze, 33,15 m)**.
- Đã sửa trong `IMPLEMENT-ORBIT.md` §5 (bảng + text + bullet throw-in + bullet corner 589 mới), §7 (G-ORB-6), §8 (open item): 341 → 589; throw-in max 341 (Tzolis 28,71 m) → 325 (Eze 33,15 m), kèm ghi chú probe gốc thiếu rest.
- Hệ quả: G-ORB-6 **vẫn PASS nhưng biên chỉ còn 11 tick (589/600)**. Corner chọn taker theo crossing không giới hạn khoảng cách (`takeCorner` :4592–4600) nên corner ~75 m ở tốc độ mệt hoàn toàn có thể vượt 600 — cổng cần xử lý theo loại ở vòng sau, không tự đổi trong vòng này.

## F2 — Số dòng injured branch trong §2 là số pre-edit

- Báo cáo ghi "injured branch (:1463)"; trên file post-edit nó ở **:1471** (`if (p.injured)`, `assignEffort` bắt đầu :1469) — lệch +8 dòng đúng bằng const watchdog chèn ở đầu file. Thứ tự (injured trước watchdog) vẫn đúng.
- Đã sửa thành "injured branch (:1471 post-edit; :1463 pre-edit)".

## F3 — Câu về `git status` trong §2 gây hiểu lầm

- Câu cũ "git status chỉ thấy M engine/src/sim.ts + 2 file untracked mới của vòng này" không đúng nếu đọc như mô tả toàn bộ working tree (tree có hàng chục file dirty/untracked từ các thread khác).
- Đã sửa thành "vòng này chỉ sửa `engine/src/sim.ts` + thêm 2 file mới", kèm ghi chú: hai file index `modern-football/` chạm mtime 02:11 trong cửa sổ vòng là việc của thread chiến thuật (nội dung dossier 121–145), không phải của vòng orbit.

## F4 — Provenance `probe-orbit-step0-seed42.json`

- File này có `taker: null` 12/12 cửa sổ (các seed khác có tên) vì `probe-orbit-step0.ts` được sửa lúc 02:11:01, giữa lần chạy seed 42 (02:10:55) và seed 1/2/7 (02:11:07–17). Số đo không sai (QC re-run bằng script hiện tại cho số giống hệt, chỉ thêm tên taker Bruno Fernandes).
- Đã thêm ghi chú 1 dòng về phiên bản probe tại chỗ trích số seed 42 (§0, dòng phân phối).

## Verify sau sửa

- `grep '341'` trên `IMPLEMENT-ORBIT.md`: chỉ còn 1 chỗ — trong chính câu giải thích số cũ sai ("probe gốc thiếu rest nên đo 341 cho Tzolis, số cũ sai quỹ đạo"), là cố ý.
- `grep 'git status` chỉ thấy|(:1463)'`: 0 (1463 chỉ còn trong "pre-edit" đã sửa đúng).
- Vòng orbit vẫn STOP ở G-ORB-4 (suite 191/195: d3-gk ×2 + sim.test.ts:117 + restarts:46 đã biết), code chưa commit, chờ ba quyết (a)/(b)/(c).
