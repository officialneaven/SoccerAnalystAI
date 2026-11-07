# CYCLE — Đo vị trí cầu thủ theo phase of play (seed 8, engine L5b+§1)

- **Cycle dir:** `~/workspace/SoccerAnalystAI/cycles/cycle-phase-positions-2026-11-07/`
- **Mở:** 2026-11-07 ~11:52, theo lệnh ba (xem viewer live, ảnh t=0:36) + bổ sung 11:55 (phối hợp quanh carrier).
- **Loại việc:** ĐO ĐẾM ONLY. Không sửa engine, không sửa viewer, không deploy.
- **Dữ liệu:** `viewer-3d/timelines/mu-ars-full-seed8-l5c.json` (5401 frames @1fps, 3131 events, MU 2–2 Arsenal, engine L5b + AMEND-D §1; §2/§3 chưa làm).
- **Mirror/instruction:** đo đếm, không phải deliverable build — không mở LAP-10X; số liệu + ảnh + tên cơ chế trong code là bằng chứng.

## REQ → TASK

| REQ | TASK | Evidence | Gate |
|---|---|---|---|
| R1. Phase nào, cầu thủ đứng ở đâu | Đếm phase + thirds/mean-pos/static/spread theo phase & đội | `measure_phase_positions.json`, DIAG §2 | Số khớp file |
| R2. "Vị trí kì cục" là gì, nhiều cỡ nào | Định nghĩa W1–W6 TRƯỚC khi đếm; đếm theo phase + khối 5 phút | DIAG §1/§3, JSON | Định nghĩa ghi trước, số đếm lại được |
| R3. Ảnh bằng chứng | 6 desktop + 1 mobile, phương pháp đã chứng minh | `shots/*.png` | Con tự mở ảnh, ghi những gì thấy |
| R4. Cơ chế gốc trong code | Đọc sim.ts/offball.ts, đặt tên cơ chế; không chứng minh được = BLANK | DIAG §4, trích dẫn dòng code | Mọi cơ chế có dòng code |
| R5. Phối hợp quanh carrier (bổ sung 11:55) | 10 pha dribble, cửa sổ 3s, phân loại 3 đồng đội gần nhất (a)–(e) | `measure_carrier_coord.json`, DIAG §5 | Định nghĩa lớp ghi trước |

## Trạng thái
- [x] R1, R2, R5 (đo xong; số trong DIAG-PHASE-POSITIONS.md)
- [x] R3 (7/7 ảnh xong + con đã mở xem tất cả: t036-desktop, t036-mobile, t143-freeze, t4015-weirdest, t1583-gk-ball, t100-buildup, t4871-carrier-watch; server 8893 đã kill)
- [x] R4 (đọc code xong: M1–M7; ghi vào DIAG §4, trích dẫn dòng code)
- [x] DIAG-PHASE-POSITIONS.md (đã viết, 27.710 byte)

Vòng đo xong 2026-11-07 ~13:32. Không tuyên bố Done / green_bug_free (đây là đo đếm).
