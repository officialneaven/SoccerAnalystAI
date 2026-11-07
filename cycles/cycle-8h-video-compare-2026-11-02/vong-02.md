# Vòng 02 — Window GSR mới + thử 1 thay đổi, rồi revert vì cổng test (2026-11-03 ~00:25–00:55 +07)

## Window thật mới (khác vòng 01)

- **SoccerTrack GSR match 117093 hiệp 1, frame 4100–4600** (~20.0s, gameTime 1 - 2:44 → 1 - 3:04, build-up, không phải đoạn tấn công như vòng 01).
- Stream: script `vong02-stream_gsr.py` (bản copy của `soccertrack-data/stream_gsr.py`, đổi WIN 4100–4600) — kết quả: **501/501 frame, monotonic image_id = True, 11022 object records, 208.207.872 bytes streamed**, log `vong02-stream.log`.
- Convert: `vong02-convert.py` (cùng quy ước vòng 01: centre-origin metric, x=GSR x, z=GSR y, tốc độ cửa sổ ±12 frame 0.96s, resample 10fps, không nội suy) → `vong02-timeline.json` (201 frame, 22 cầu thủ, 14 BAS hiệp 1).
- Đo: `vong02-real-passrecv.mjs` (đúng phương pháp vòng 01: người nhận = actor BAS tiếp theo, band stand <0.5 / low 0.5–2 / mid 2–5 / high >5 m/s) → `vong02-real.json`.

## 7 đường chuyền thật (1 đường loại trừ)

| # | Chuyền (BAS) | kickDist | recvDisp | flight | recvSpeed | nearOpp | recvSpeedAtRecv |
|---|---|---|---|---|---|---|---|
| 1 | LEFT_15 → LEFT_21 (4138→4162) | 9.8m | 2.5m | 0.96s | 2.61 m/s | 4.7m | 2.13 |
| 2 | LEFT_21 → LEFT_36 (4168→4188) | 6.1m | 1.3m | 0.80s | 1.56 m/s | 4.0m | 1.09 |
| 3 | LEFT_36 → LEFT_15 (4207→4250) | 15.1m | 3.2m | 1.72s | 1.83 m/s | 12.2m | 0* |
| 4 | LEFT_15 → LEFT_49 (4295→4356) | 25.0m | 2.2m | 2.44s | 0.90 m/s | 11.7m | 1.09 |
| 5 | LEFT_49 → LEFT_16 (4428→4457) | 11.5m | 2.1m | 1.16s | 1.81 m/s | 2.9m | 1.30 |
| 6 | LEFT_16 → LEFT_49 (4457→4491) | 10.6m | 1.3m | 1.36s | 0.92 m/s | 10.5m | 0* |
| 7 | LEFT_49 → LEFT_15 (4491→4530) | 17.8m | 4.3m | 1.56s | 2.73 m/s | 7.8m | 1.79 |

- Trung bình vòng 02: kickDist 13.7m, recvDisp **2.41m**, flight 1.43s, recvSpeed 1.77 m/s, nearOpp 7.69m.
- **Tỉ lệ người nhận gần như đứng yên (disp <1m): 0/7.** Mọi người nhận đều di chuyển trong lúc bóng bay.
- Loại trừ (không bịa số): chuyền 4552 PASS LEFT_15 → 4575 PASS có actor không map được trong GSR (tid null) → không có vị trí người nhận, ghi rõ loại trừ trong `vong02-real.json`.
- (*) recvSpeedAtRecv = 0 ở chuyền 3 và 6 trong khi recvDisp > 0: tốc độ timeline là trung bình cửa sổ 0.96s trên lưới lượng tử ~1.05×0.68m nên thô; recvDisp (hiệu vị trí) là chỉ số chính, không dùng 2 số 0 này để kết luận người nhận đứng yên.

## Di chuyển liên tục — gap vòng 01 lặp lại ở phase khác

| Band | Thật vòng 02 (4422 mẫu, build-up) | Thật vòng 01 (3410 mẫu, tấn công) | Engine baseline (1.188.000 mẫu) |
|---|---|---|---|
| stand <0.5 | **4.5%** | 8.9% | **45.9%** |
| low 0.5–2 | 37.9% | 38.0% | 22.8% |
| mid 2–5 | 55.1% | 47.9% | 28.7% |
| high >5 | 2.6% | 5.2% | 2.5% |

- Gap đứng yên xác nhận ở cả build-up lẫn tấn công: engine đứng yên gấp ~10 lần thật ở window này (45.9% vs 4.5%). Lời ba ("cầu thủ hầu như không bao giờ đứng yên") đứng vững qua window thứ hai, phase khác.

## So sánh tổng hợp (thật tích lũy vs engine)

| Chỉ số | Thật tích lũy (n=9: vòng 01 + 02) | Engine baseline (n=8248, `vong01-engine.json`) |
|---|---|---|
| kickDist trung bình | 15.4m | 25.6m |
| recvDisp trung bình | 2.54m (mọi chuyền ≥1.3m) | 1.19m, median 0 |
| Người nhận tĩnh (disp <1m) | 0/9 | 60.1% |
| nearOpp trung bình | 8.1m | 11.0m |
| Tỉ lệ nhận bóng có đối thủ <3m | 1/9 (chuyền 5 vòng 02: 2.9m) | 10% |

- **Caveat trung thực (mới, vòng 02):** số 60.1% tĩnh của engine bị phóng đại bởi lượng tử hóa đo: snapshot engine 1s, flight chuyền trung bình ~1.2s (passDist median 23.6m / 20 m/s), nên nhiều cặp kick/receive rơi cùng 1 bin snapshot → recvDisp đọc 0 dù cầu thủ có di chuyển giữa 2 snapshot. Con số tĩnh thật của engine THẤP HƠN 60.1% (chưa đo được bằng snapshot 1s — cần đo tinh hơn ở vòng sau, không đoán). Gap đứng yên 45.9% vs 4.5% thì không bị caveat này (cùng thước ~1s hai phía).
- Nhận xét thêm: chuyền thật build-up ngắn hơn chuyền engine trung bình (13.7m vs 25.6m) — engine chuyền dài hơn thật; để vòng sau đối chiếu theo phase, không kết luận vội từ mẫu build-up.

## Thay đổi engine vòng 02 — ĐÃ THỬ, ĐÃ REVERT (quyết định: KHÔNG SỬA)

- **Thay đổi thử (phạm vi rõ, 1 điểm):** trong `assignEffort` (`engine/src/sim.ts`), người nhận chuyền đang trong flight không rơi về nhánh anchor (walk khi ≤5m từ anchor) mà giữ effort **jog** tối thiểu. Lý do: 7/7 người nhận thật di chuyển trong lúc bóng bay; nhánh anchor-walk là một phần cơ chế làm người nhận chậm lại. Các nhánh ưu tiên cao hơn (loose ball, corner, carrier, pressing) giữ nguyên.
- **Backup trước khi sửa:** `src/sim.ts.vong02-bak`, md5 khớp `62a2b1c1f8d2abf8996d3d2822e788f2` trước khi edit (không cp + edit cùng batch).
- **Test sau sửa: 86/87 — KHÔNG ĐẠT CỔNG.** Test fail duy nhất: `gk.test.ts` — "a GK that catches distributes (or is tackled) within 300 ticks".
- **Chẩn đoán (bằng chứng, script `vong02-gk-diag.ts` + `vong02-gk-diag2.ts`):** với code đã sửa, seed 1 có catch @26192 của Senne Lammens, sau đó 2 quyết định dribble-only (@26280, @26370), rồi **`gk_8s_corner` @26433 — GK giữ bóng kết thúc HỢP LỆ theo Luật 12 (8s), không phải giữ bóng vô hạn.** Test chỉ chấp nhận pass/pass_failed/tackle làm nghiệm, không chấp nhận gk_8s_corner → fail. Gốc là test-oracle thiếu nghiệm hợp lệ + decide() cho phép GK roll dribble 35% không ngoại lệ GK (mục decide, không có nhánh GK) — **lỗi tiềm ẩn có sẵn, thay đổi của vòng 02 chỉ làm lệch quỹ đạo trận vào trường hợp đó** (chạy lại test với bản backup: 4/4 pass).
- **Quyết định:** REVERT toàn bộ thay đổi (khôi phục từ backup, md5 khớp lại, test suite về **87/87**). Không sửa test trong vòng đo để tự cho mình qua cổng — sửa test-oracle (chấp nhận gk_8s_corner làm nghiệm) hoặc guard phân phối GK phải là 1 thay đổi riêng có review, để vòng sau quyết.
- **Đo lại engine sau revert:** `vong02-engine-passrecv.ts` (copy script vòng 01, 10 seeds 42,1–9) → `vong02-engine.json`; `diff vong01-engine.json vong02-engine.json` = **IDENTICAL** (không khác 1 byte). Engine vòng 02 = baseline vòng 01, không thay đổi.

## Thiết kế mang sang vòng 03

- Hành vi di chuyển không bóng cho người nhận + đồng đội tấn công vẫn là việc chính (vòng 01 đã nêu), nhưng trước khi thay đổi hành vi nào nữa cần xử lý cổng test GK (test-oracle hoặc guard GK) — nếu không mọi thay đổi hành vi đều có thể vấp cùng 1 test do lệch quỹ đạo.
- Vòng 03 làm thêm theo CYCLE: rà repos GitHub về off-ball movement / pass-receive (chỉ khi gap cần — gap đã rõ: đứng yên + nhận bóng tĩnh; ghi rõ repo nào, dùng gì, không copy code vi phạm license).

## Trạng thái

- ☐ Not done (mới 2/10 vòng; chưa QC độc lập; chưa đủ bằng chứng cho green_bug_free).
- File vòng này: `vong-02.md`, `vong02-stream_gsr.py`, `vong02-stream.log`, `vong02-gsr-window.json`, `vong02-convert.py`, `vong02-timeline.json`, `vong02-real-passrecv.mjs`, `vong02-real.json`, `vong02-engine-passrecv.ts`, `vong02-engine.json`, `vong02-gk-diag.ts`, `vong02-gk-diag2.ts`. Engine không đổi (backup `engine/src/sim.ts.vong02-bak` giữ lại để đối chiếu).
