# CYCLE — Đo 3 phép đo mới sau chẩn đoán L4 (chỉ đo, không sửa)

- Lệnh: ba nói "Tiếp" ở chat chính (2026-11-05 ~20:13) — chạy tiếp vòng engine sau L4.
- Vòng này: CHỈ ĐO 3 phép đo mới đã xác định từ chẩn đoán L4, CHƯA sửa gì. Theo charter vòng lặp (cycles/loop-do-sua-do-2026-11-04/LOOP.md) bước (1) đo thật.
- Engine live: trạng thái pre-L4 sạch (revert 2026-11-05, suite 101/101 xanh) — KHÔNG đụng. Mọi run dùng bản sao scratch.
- Config giống hệt L4: fixture MU–Arsenal, 5400s, 30 ticks/s, seeds 42/1/2.
- Nguồn phương pháp: DIAG-L4.md (cycles/cycle-offball-l4-2026-11-04/DIAG-L4.md) — instrumentation tái tạo đúng số L4 từng chữ số trước khi đo.

## 3 phép đo

1. Phân rã lỗi gate Attack: 69 cờ Attack (60,5%) phân ra các lỗi con — continuation không re-gate, line tụt giữa hai lần issue, lateral tại line bị bỏ lại sau line, retreat chưa kịp, các dạng khác nếu đo ra. Instrumentation ghi d lúc issue + diễn biến line trong run.
2. Đo 4 đầu vào của shouldClear (hậu vệ sân nhà + sân nhà + bị press gần + best passProb < 0,80): đầu vào nào tăng trong L4 để giải thích clearance 14/4/5 → 74/63/49. Ghi shouldClear inputs bằng instrumentation, không đoán.
3. Cơ chế NOT_REACHED ở khâu arrival: pass% rớt do NOT_REACHED +~90/trận, KICK_FAILED phẳng. Đo xem flight branch ở sim.ts:1237 có thực sự đưa receiver về lead point trong mọi trường hợp run hay không, và phân rã NOT_REACHED theo nguyên nhân.

## Đầu ra

- `DIAG-L4B.md` trong thư mục cycle này: số đo + bảng, ghi rõ giới hạn từng số (3 seed, dùng để chẩn đoán cơ chế, không thay cổng §7).
- Script đo + log trong cùng thư mục.
- Không sửa engine live, không tuyên bố Done hay green_bug_free. Xong 3 phép đo thì báo ba, chờ ba quyết bước sửa tiếp theo.
