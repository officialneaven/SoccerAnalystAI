# Revert L4 — về pre-implement (2026-11-05)

- Quyết: ba chọn "Chẩn đoán xong rồi revert" (2026-11-05 ~11:48). Chẩn đoán xong (DIAG-L4.md), revert thực hiện bởi con ngày 2026-11-05 ~11:55.
- L4 snapshot giữ lại: `backups-l4/` (6 file engine ở trạng thái L4, copy trước khi revert).
- Khôi phục: 4 file từ backup md5 pre-L4 (sim.ts, pass.ts, offball.ts, offball-runs.test.ts) + 2 file từ bản reconstructed pre-L4 (pass.test.ts, restarts.test.ts — hai file này người triển khai L4 đã sửa mà sót bước cp trước; bản reconstructed là nội dung pre-L4: test Slice-2 gốc, không có boundary guard).
- Kiểm chứng sau revert: diff 6 file đều rỗng so với bản pre-L4; `attackRunGate` = 0; comment boundary-aware = 0; sim.ts trở về 167.064 byte; **suite 101/101 pass, 0 fail** (chạy ngày 2026-11-05, ~105s).
- Lưu ý cho vòng sau: boundary guard ở restarts.test.ts (bỏ qua throw-in trong 600 tick cuối trận) là sửa test hợp lệ độc lập với L4 (cửa sổ quan sát bị cắt cụt là ضعف thật của test, L4 chỉ làm lộ ra) — vòng sau có thể áp lại riêng, không tính là một phần của L4.
- Trạng thái vòng lặp: L4 đã revert sạch. Taper (Phần 2) được chứng minh vô hại khi đứng một mình nhưng toàn bộ code L4 vẫn revert theo luật (iteration falsified thì không tích rác); taper có thể áp lại trong vòng sau từ backups-l4/pass.ts hoặc scratch-p2only.
