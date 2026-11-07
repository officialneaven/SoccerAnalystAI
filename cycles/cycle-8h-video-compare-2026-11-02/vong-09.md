# Vòng 09 — Window GSR mới #8 + mở rộng dịch-theo-bóng sang tiền đạo: test 84/87 → REVERT, engine = vòng 08 (chạy 2026-11-03 từ ~07:23 +07, 1 vòng)

## Window thật mới (khác vòng 01–08)

- **SoccerTrack GSR match 117093 hiệp 1, frame 13500–14000** (~20.0s, gameTime 1 - 9:00 → 1 - 9:20; tiếp nối trực tiếp sau window vòng 08, không trùng frame nào với các window trước: 1589–1975, 4100–4600, 7500–8000, 11000–11500, 11500–12000, 12000–12500, 12500–13000, 13000–13500).
- Stream: `vong09-stream_gsr.py` (copy vòng 08; bẫy sed kép của vòng 06 tái hiện — thay 13000→13500 rồi 13500→14000 làm WIN_START cũng thành 14000 — đã bắt bằng grep verify và sửa bằng placeholder trước khi chạy).
  - Thành công ngay lần 1 bằng `~/tools/venv-doc/bin/python`: **501/501 frame, monotonic image_id = True, 11022 object records, 581.107.712 bytes streamed**, log `vong09-stream.log`.
- Convert: `vong09-convert.py` (cùng quy ước vòng 01–08) → `vong09-timeline.json` (201 frame, 22 cầu thủ, 4 BAS hiệp 1).
- Đo: `vong09-real-passrecv.mjs` (đúng phương pháp vòng 01: người nhận = actor BAS tiếp theo cùng đội, khác cầu thủ; seqs suy bằng chương trình từ events của timeline mới, không hardcode) → `vong09-real.json`.
  - **ballNull 157/201 frame:** bóng mất dấu nhiều trong window (34/57 frame đầu cũng null) — bóng chỉ known rời rạc; riêng đường chuyền đo được: frame lúc chuyền (t=3.3) ball_known = false (vị trí bóng lúc chuyền = BLANK, không dùng), frame lúc nhận (t=4.7) ball_known = true. Đo kickDist/recvDisp dùng vị trí cầu thủ GSR nên không bị ảnh hưởng. Ghi rõ để không ai đọc ballNull cao thành lỗi stream.
  - **Đổi quyền kiểm soát:** window này là đội RIGHT giữ bóng (vòng 08 là chuỗi LEFT dẫn tới SHOT rồi OUT 1 - 8:47) — lần đầu cycle đo window của đội RIGHT.

## 1 đường chuyền thật

| # | Chuyền (BAS) | kickDist | recvDisp | flight | recvSpeed | nearOpp | recvSpeedAtRecv |
|---|---|---|---|---|---|---|---|
| 1 | RIGHT_99 → RIGHT_15 (13583→13617, nhận = DRIVE tiếp theo) | 13.3m | 0.7m | 1.36s | 0.50 m/s | 9.6m | 0.71 m/s |

- Loại trừ: HIGH PASS của RIGHT_15 (13642, 1 - 9:05) — loại theo phương pháp (HIGH PASS/CROSS không đo); OUT (13731) không phải chuyền; DRIVE (13617) là hành động nhận bóng, không phải chuyền mới.
- Ghi trung thực: đây là **1 lần nhận bóng tĩnh** (disp 0.7m < 1m) — phản ví dụ cho "người nhận luôn chạy đón": người nhận đứng gần như yên, nhận thoáng (nearOpp 9.6m, không đối thủ gần). Nó kéo tỉ lệ tĩnh tích lũy từ 5/34 lên 6/35, nhưng không đổi kết luận tổng (xem dưới).

## Di chuyển liên tục — gap vẫn đứng

| Band | Thật vòng 09 (4422 mẫu) | Thật vòng 08 | Thật vòng 07 | Thật vòng 06 | Thật vòng 05 | Thật vòng 04 | Thật vòng 03 | Thật vòng 02 | Thật vòng 01 | Engine vòng 09 (= vòng 08, sau revert) |
|---|---|---|---|---|---|---|---|---|---|---|
| stand <0.5 | **10.4%** | 6.8% | 9.7% | 6.9% | 5.2% | 11.0% | 4.2% | 4.5% | 8.9% | **45.0%** |
| low 0.5–2 | 51.6% | 50.4% | 43.5% | 42.4% | 33.4% | 55.2% | 32.3% | 37.9% | 38.0% | 23.2% |
| mid 2–5 | 36.0% | 41.8% | 42.1% | 46.7% | 42.4% | 31.8% | 60.6% | 55.1% | 47.9% | 29.4% |
| high >5 | 2.0% | 1.0% | 4.7% | 4.0% | 19.0% | 2.1% | 2.9% | 2.6% | 5.2% | 2.4% |

- Stand thật vòng 09 = 10.4% — cao thứ hai trong cycle (sau vòng 04: 11.0%), vẫn thấp hơn engine 45.0% hơn 4 lần. Trung bình có trọng số 9 window: stand thật **7.5%** (38.786 mẫu) vs engine 45.0% — vẫn gấp 6 lần.

## So sánh tổng hợp (thật tích lũy vs engine vòng 09)

| Chỉ số | Thật tích lũy (n=35: vòng 01–09, đo lại từ 9 file real.json) | Engine vòng 09 sau revert (= `vong08-engine.json`, n=8456) |
|---|---|---|
| kickDist trung bình (median) | 13.03m (11.6m) | 25.56m (23.3m) |
| recvDisp trung bình (median) | 3.75m (2.2m) | 1.28m, median 0 |
| Người nhận tĩnh (disp <1m) | **6/35 (17.1%)** | **59.4%** |
| nearOpp trung bình (median) | 6.26m (5.2m) | 10.76m (11.6m) |
| Tỉ lệ nhận bóng có đối thủ <3m | 8/35 (22.9%) | 9.6% |
| Pass fail | — | 2493/10949 (22.8%) |
| Effort tick share walk / jog / sprint | — | 57.4% / 33.6% / 9.0% |

- Engine sau revert không đo lại 10 seeds trong vòng này: code sau revert md5-khớp đúng code đã đo ra `vong08-engine.json` (sim.ts md5 `46e3a691595a02ce96bb25030e4520fd`, diff với backup rỗng), sim dùng seed cố định nên output đo lại sẽ identical — ghi rõ thay vì giả vờ có file đo mới.

## Thay đổi engine duy nhất của vòng 09 — THỬ RỒI REVERT (cổng test không qua)

- **Thiết kế (theo hướng mang sang từ vòng 08):** mở rộng cơ chế dịch-theo-bóng 25%/cap 6m từ tiền vệ sang tiền đạo (STC/AMC/AML/AMR) — người nhận chuyền tiềm năng, nhóm mà median recvDisp vẫn = 0. Lý do an toàn dự kiến: tiền đạo dịch về phía người cầm bóng (thường đứng sau) tức về phía khung thành mình, ra xa vị trí việt vị — cùng hướng an toàn như vòng 08; hậu vệ vẫn không đụng.
- **Trước khi sửa:** backup `src/sim.ts` → `src/sim.ts.vong09-bak` (md5 `46e3a691595a02ce96bb25030e4520fd`, khớp sim.ts trước edit), xác nhận xong mới edit (không cp + edit cùng batch). Diff sau sửa đúng 1 điểm: thêm 4 vị trí vào list + comment.
- **Cổng test sau sửa: 84/87 — KHÔNG ĐẠT** (`vong09-test.log`): fail 3 test, KHÔNG phải test GK kiểu vòng 06 (test GK "goal kicks lead to a GK distribution" vẫn ✔):
  1. `no toGK attempt from the final third (structural ban, seed 42)`
  2. `throw-ins occur (the unclamped lead makes the dead path live)` — log ghi "no pass out of play in 5 x 90 min — throw_in path is dead in practice"
  3. `throw-in delivery is a pass (never a shot or a dribble) and never offside` (hệ quả của 2: không có throw-in nào để kiểm tra)
- **Chẩn đoán:** cùng mẫu vòng 06 nhưng ở cổng khác — thay đổi di chuyển làm phân kỳ quỹ đạo trận đấu, giết đường throw-in trong các seed của test restarts. Không nới oracle, không sửa test để cổng xanh (cấm single-tweak-chasing của cycle).
- **REVERT toàn bộ:** `cp src/sim.ts.vong09-bak src/sim.ts`, md5 sau revert khớp backup `46e3a691595a02ce96bb25030e4520fd`, diff rỗng. Test sau revert: **87/87 — ĐẠT CỔNG** (`vong09-test-after-revert.log`, fail 0). **Engine vòng 09 = engine vòng 08, không đổi một dòng.**
- **Bài học cho vòng 10:** cơ chế dịch-theo-bóng đã chạm trần phạm vi an toàn — tiền vệ qua được, tiền đạo làm chết đường throw-in. Vòng 10 tổng kết không nên thử mở rộng phạm vi này nữa; hướng còn lại là thiết kế hành vi nhận bóng trong lúc bóng bay (flight) hoặc target của riêng người nhận tiềm năng, cần QC độc lập xem xét cùng câu hỏi oracle GK còn mở.

## Quyết định vòng 09 — THỬ 1 ĐIỂM, REVERT, KHÔNG GIỮ THAY ĐỔI

- Không giữ thay đổi phá cổng test, dù nó đúng hướng về mặt ý tưởng.
- QC giữa (QC độc lập kiểm tra vòng 05) + câu hỏi oracle GK: **CHƯA thực hiện**, còn chờ — ghi rõ, không tự nhận QC pass.

## Thiết kế mang sang vòng 10

- Vòng 10: tổng kết 10 lần + 1 trận full bằng engine sau cải thiện (engine vòng 08 = engine hiện tại) + QC độc lập cuối. Không thử thêm thay đổi engine trong vòng 10 ngoài những gì vòng tổng kết quyết định.
- Window tiếp theo nếu cần thêm số: GSR 14000–14500 (chưa dùng).

## Trạng thái

- ☐ Not done (mới 9/10 vòng; chưa QC độc lập giữa; chưa đủ bằng chứng cho green_bug_free).
- File vòng này: `vong-09.md`, `vong09-stream_gsr.py`, `vong09-stream.log`, `vong09-gsr-window.json`, `vong09-convert.py`, `vong09-convert.log`, `vong09-timeline.json`, `vong09-real-passrecv.mjs`, `vong09-real.json`, `vong09-engine-passrecv.ts` (chuẩn bị, chưa chạy vì revert), `vong09-test.log` (84/87), `vong09-test-after-revert.log` (87/87). Engine sau vòng 09 = engine vòng 08 (backup `engine/src/sim.ts.vong09-bak`).
