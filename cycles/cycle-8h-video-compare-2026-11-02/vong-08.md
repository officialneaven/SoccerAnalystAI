# Vòng 08 — Window GSR mới #7 + tiền vệ đội giữ bóng dịch theo bóng: test 87/87, stand 46.3% → 45.0% (2026-11-03 ~06:24–07:05 +07)

## Window thật mới (khác vòng 01–07)

- **SoccerTrack GSR match 117093 hiệp 1, frame 13000–13500** (~20.0s, gameTime 1 - 8:40 → 1 - 9:00; tiếp nối trực tiếp sau window vòng 07, không trùng frame nào với các window trước: 1589–1975, 4100–4600, 7500–8000, 11000–11500, 11500–12000, 12000–12500, 12500–13000).
- Stream: `vong08-stream_gsr.py` (copy vòng 07, đổi window 13000–13500, grep xác minh trước khi chạy).
  - Thành công ngay lần 1 bằng `~/tools/venv-doc/bin/python`: **501/501 frame, monotonic image_id = True, 11022 object records, 561.119.232 bytes streamed**, log `vong08-stream.log`.
- Convert: `vong08-convert.py` (cùng quy ước vòng 01–07) → `vong08-timeline.json` (201 frame, 22 cầu thủ, 7 BAS hiệp 1).
- Đo: `vong08-real-passrecv.mjs` (đúng phương pháp vòng 01: người nhận = actor BAS tiếp theo cùng đội, khác cầu thủ, band stand <0.5 / low 0.5–2 / mid 2–5 / high >5 m/s) → `vong08-real.json`.
  - Seqs suy từ events của timeline mới bằng chương trình (không copy hardcode vòng cũ — bài học vòng 07), kiểm chứng: mỗi PASS đều có BAS tiếp theo trong window, cùng đội, khác cầu thủ.
- **ballNull 136/201 frame:** bóng mất dấu từ t=6.5s trở đi (sau SHOT 1 - 8:46 và OUT 1 - 8:47, bóng ra ngoài) — không ảnh hưởng 3 đường chuyền đo được (đều trước t=4.5s). Ghi rõ để không ai đọc ballNull cao thành lỗi stream.

## 3 đường chuyền thật

| # | Chuyền (BAS) | kickDist | recvDisp | flight | recvSpeed | nearOpp | recvSpeedAtRecv |
|---|---|---|---|---|---|---|---|
| 1 | LEFT_16 → LEFT_18 (13024→13041) | 9.3m | 0.7m | 0.68s | 1.00 m/s | 3.6m | 1.30 m/s |
| 2 | LEFT_18 → LEFT_7 (13065→13084) | 12.4m | 2.1m | 0.76s | 2.76 m/s | 4.0m | 1.30 m/s |
| 3 | LEFT_7 → LEFT_9 (13084→13112) | 11.0m | 4.4m | 1.12s | 3.94 m/s | 3.4m | 2.61 m/s |

- Loại trừ: KHÔNG CÓ. Window này không có CROSS/HIGH PASS; SHOT/OUT sau chuỗi chuyền không phải chuyền.
- Riêng window này: kickDist trung bình 10.9m (thấp nhất cycle sau vòng 04), recvDisp trung bình 2.4m (median 2.1m), **1/3 người nhận tĩnh (disp <1m)** — chuyền #1 chỉ 0.7m, nhưng 2 chuyền sau đều chạy đón 2.1m/4.4m; nearOpp trung bình 3.67m, **0/3 nhận bóng có đối thủ <3m nhưng cả 3 đều trong 3.4–4.0m** — nhận bóng dưới áp lực gần, không thoáng như engine (xem dưới). Chuỗi 3 chuyền này dẫn tới SHOT của LEFT_9 (1 - 8:46) rồi OUT — một đợt tấn công hoàn chỉnh, không phải chuyền vô thưởng vô phạt.

## Di chuyển liên tục — gap vẫn đứng

| Band | Thật vòng 08 (4422 mẫu) | Thật vòng 07 | Thật vòng 06 | Thật vòng 05 | Thật vòng 04 | Thật vòng 03 | Thật vòng 02 | Thật vòng 01 | Engine vòng 08 sau sửa (1.188.000 mẫu) | Engine trước sửa |
|---|---|---|---|---|---|---|---|---|---|---|
| stand <0.5 | **6.8%** | 9.7% | 6.9% | 5.2% | 11.0% | 4.2% | 4.5% | 8.9% | **45.0%** | 46.3% |
| low 0.5–2 | 50.4% | 43.5% | 42.4% | 33.4% | 55.2% | 32.3% | 37.9% | 38.0% | 23.2% | 22.7% |
| mid 2–5 | 41.8% | 42.1% | 46.7% | 42.4% | 31.8% | 60.6% | 55.1% | 47.9% | 29.4% | 28.5% |
| high >5 | 1.0% | 4.7% | 4.0% | 19.0% | 2.1% | 2.9% | 2.6% | 5.2% | 2.4% | 2.5% |

- Stand thật 6.8% — trong khoảng 4.2–11.0% của 8 window. Trung bình có trọng số 8 window: stand thật 7.1% (34.364 mẫu) vs engine sau sửa 45.0% — vẫn gấp ~6 lần.

## So sánh tổng hợp (thật tích lũy vs engine vòng 08)

| Chỉ số | Thật tích lũy (n=34: vòng 01–08, đo lại từ 8 file real.json) | Engine vòng 08 sau sửa (n=8456, `vong08-engine.json`) | Engine trước sửa (n=8388, `vong08-engine-before.json` = vòng 07) |
|---|---|---|---|
| kickDist trung bình (median) | 13.02m (11.55m) | 25.56m (23.3m) | 25.99m (23.6m) |
| recvDisp trung bình (median) | 3.84m (2.25m) | 1.28m, median 0 | 1.30m, 0 |
| Người nhận tĩnh (disp <1m) | **5/34 (14.7%)** | **59.4%** | 59.7% |
| nearOpp trung bình (median) | 6.16m (5.2m) | 10.76m (11.6m) | 10.96m (12.1m) |
| Tỉ lệ nhận bóng có đối thủ <3m | 8/34 (23.5%) | 9.6% | 9.3% |
| Pass fail | — | 2493/10949 (22.8%) | 2515/10903 (23.1%) |
| Effort tick share walk / jog / sprint | — | 57.4% / 33.6% / 9.0% | 60.6% / 30.5% / 8.9% |

## Thay đổi engine duy nhất của vòng 08 — GIỮ LẠI (test 87/87, không phá chỉ số nào)

- **Thiết kế (hẹp hơn vòng 06, tránh đúng cổng GK đã chẩn đoán ở vòng 07):** chỉ tiền vệ đội giữ bóng (MC/DM/ML/MR) dịch target theo người cầm bóng — target = target chạy chỗ + 25% vector tới carrier, cap 6m tính từ anchor. Tiền đạo và hậu vệ KHÔNG đụng (đường việt vị không đổi); khi carrier là GK, tiền vệ dịch VỀ phía khung thành mình, tức RA XA vị trí việt vị, nên không thể tái tạo fail test GK kiểu vòng 06 (phân phối của GK bị bắt việt vị).
- **Trước khi sửa:** backup `src/sim.ts` → `src/sim.ts.vong08-bak` (md5 `849ffc4f6f7fce134ba42058e9718265`, khớp hash backup vòng 06/07 — engine đầu vòng 08 = engine vòng 04–07), xác nhận xong mới edit (không cp + edit cùng batch).
- **Sau khi sửa:** test suite `node --test test/*.test.ts` từ `engine/`: **87/87 pass, fail 0** (`vong08-test.log`) — cổng GK sống sót, đúng như thiết kế dự đoán. Đo lại trên cùng 10 seeds 42,1–9 (`vong08-engine-passrecv.ts` → `vong08-engine.json`, log `vong08-engine.log`).
- **Hiệu ứng đo được (trước → sau):** stand 46.3% → 45.0% (−1.3 điểm %), walk tick share 60.6% → 57.4%, jog 30.5% → 33.6%; totalPass 8388 → 8456, pass fail 23.1% → 22.8%; recvDisp 1.30m → 1.28m, median vẫn 0, tĩnh 59.7% → 59.4%; nearOpp 10.96m → 10.76m; phase build_up 498 → 497 (không đổi thực chất).
- **Đánh giá trung thực:** thay đổi ĐÚNG HƯỚNG nhưng NHỎ — nó chuyển effort walk → jog (target di chuyển nên cầu thủ không còn ngồi yên hẳn) nhưng chưa đóng gap nhận bóng: người nhận vẫn median recvDisp 0 vì người nhận chuyền phần lớn KHÔNG phải tiền vệ đội giữ bóng, và target dịch 25%/cap 6m vẫn chậm so với bóng bay 0.7–1.1s. Giữ lại vì (a) không phá một chỉ số nào, (b) chứng minh được thiết kế tránh cổng GK là khả thi — mở đường cho vòng 09 thử cùng cơ chế trên phạm vi rộng hơn (ví dụ tiền đạo nhận bóng) mà không phải nới oracle. Không ghi green_bug_free: gap stand và gap nhận bóng vẫn mở.

## Quyết định vòng 08 — SỬA 1 ĐIỂM, GIỮ LẠI

- Không nới oracle GK trong vòng này (giữ quyết định vòng 07: thay đổi cổng kiểm chứng cần QC độc lập / vòng 10, builder không tự làm).
- Không thử lại ball-shift toàn đội (vòng 06) — thay bằng phạm vi tiền vệ hẹp, và phạm vi hẹp này đã qua test.
- QC giữa (QC độc lập kiểm tra vòng 05) + câu hỏi oracle GK: **CHƯA thực hiện**, còn chờ — ghi rõ, không tự nhận QC pass.

## Thiết kế mang sang vòng 09

- Window tiếp theo (vòng 09): GSR 13500–14000, tiếp nối sau window này.
- Hướng vòng 09: mở rộng cơ chế dịch-theo-bóng sang người nhận chuyền tiềm năng (tiền đạo/AMC) với cùng cap 6m, hoặc tăng hệ số dịch cho tiền vệ — nhưng phải đo lại từ đầu và qua test 87/87 trước khi kết luận; nếu test GK fail trở lại thì revert như vòng 06, không nới oracle để cổng xanh.

## Trạng thái

- ☐ Not done (mới 8/10 vòng; chưa QC độc lập giữa; chưa đủ bằng chứng cho green_bug_free).
- File vòng này: `vong-08.md`, `vong08-stream_gsr.py`, `vong08-stream.log`, `vong08-gsr-window.json`, `vong08-convert.py`, `vong08-convert.log`, `vong08-timeline.json`, `vong08-real-passrecv.mjs`, `vong08-real.json`, `vong08-engine-passrecv.ts`, `vong08-engine-before.json`, `vong08-engine-before.log`, `vong08-engine.json`, `vong08-engine.log`, `vong08-test.log` (87/87). Engine sau vòng 08 = engine vòng 04–07 + 1 thay đổi tiền vệ dịch theo bóng (backup `engine/src/sim.ts.vong08-bak`).
