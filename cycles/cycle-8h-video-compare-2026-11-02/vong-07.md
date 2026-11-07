# Vòng 07 — Window GSR mới #6 + chẩn đoán gốc lỗi GK vòng 06: KHÔNG phải GK giữ bóng, mà là oracle hẹp (2026-11-03 ~05:23–06:15 +07)

## Window thật mới (khác vòng 01–06)

- **SoccerTrack GSR match 117093 hiệp 1, frame 12500–13000** (~20.0s, gameTime 1 - 8:20 → 1 - 8:40; tiếp nối trực tiếp sau window vòng 06, không trùng frame nào với các window trước: 1589–1975, 4100–4600, 7500–8000, 11000–11500, 11500–12000, 12000–12500).
- Stream: `vong07-stream_gsr.py` (copy vòng 06, đổi window bằng placeholder tránh bẫy sed kép của vòng 06, grep xác minh trước khi chạy).
  - Thành công ngay lần 1 bằng `~/tools/venv-doc/bin/python`: **501/501 frame, monotonic image_id = True, 11022 object records, 541.392.896 bytes streamed**, log `vong07-stream.log`.
- Convert: `vong07-convert.py` (cùng quy ước vòng 01–06) → `vong07-timeline.json` (201 frame, 22 cầu thủ, 14 BAS hiệp 1).
- **Cảnh báo phương pháp trong vòng này (đã sửa, ghi rõ để vòng sau không lặp):** bản đo đầu tiên chạy script copy từ vòng 06 mà chưa thay danh sách seqs hardcode → ra lại đúng 5 chuyền của vòng 06 với window cũ. Đã phát hiện vì số window không khớp, viết lại seqs từ events của timeline mới (kiểm chứng bằng chương trình: mỗi PASS → BAS tiếp theo cùng đội, khác cầu thủ), chạy lại. Số trong file này là số chạy lại, không phải bản lỗi đầu.
- Đo: `vong07-real-passrecv.mjs` (đúng phương pháp vòng 01: người nhận = actor BAS tiếp theo cùng đội, band stand <0.5 / low 0.5–2 / mid 2–5 / high >5 m/s) → `vong07-real.json`.
- **ballNull 0/201 frame** — window thứ ba liên tiếp không có frame nào mất bóng.

## 6 đường chuyền thật

| # | Chuyền (BAS) | kickDist | recvDisp | flight | recvSpeed | nearOpp | recvSpeedAtRecv |
|---|---|---|---|---|---|---|---|
| 1 | LEFT_16 → LEFT_49 (12615→12660) | 14.1m | 3.8m | 1.80s | 2.08 m/s | 12.8m | 1.30 m/s |
| 2 | LEFT_49 → LEFT_16 (12685→12729) | 11.2m | 2.1m | 1.76s | 1.19 m/s | 5.2m | 2.30 m/s |
| 3 | LEFT_16 → LEFT_18 (12729→12753) | 12.0m | 1.3m | 0.96s | 1.30 m/s | 4.2m | 1.30 m/s |
| 4 | LEFT_18 → LEFT_12 (12764→12783) | 8.6m | **0.0m** | 0.76s | 0 m/s | 5.4m | 0 m/s |
| 5 | LEFT_12 → LEFT_9 (12817→12859) | 20.1m | **10.3m** | 1.68s | 6.14 m/s | 3.2m | 6.07 m/s |
| 6 | LEFT_27 → LEFT_16 (12970→12988) | 8.1m | 1.1m | 0.72s | 1.46 m/s | 5.5m | 1.09 m/s |

- Loại trừ: KHÔNG CÓ. Window này không có CROSS/HIGH PASS; mọi PASS đều có BAS tiếp theo trong window, cùng đội, khác cầu thủ.
- **Kiểm chứng chuyền #4 (recvDisp 0.0m — không kết luận vội):** LEFT_12 đứng đúng (1.05, -31.28) ở cả frame chuyền và frame nhận, bóng lúc nhận ở (1.05, -31.96) — cách 0.68m, tức bóng chuyền tới chân người đứng yên thật, không phải artefact gán nhầm. Đây là 1 trong 4 lần nhận tĩnh của cả cycle.
- Chuyền #5 ngược lại: người nhận chạy 10.3m đón bóng ở 6.07 m/s, đối thủ gần nhất 3.2m — chạy đón dưới áp lực vừa, mẫu quen thuộc của cycle.
- Riêng window này: kickDist trung bình 12.35m, recvDisp trung bình 3.10m (median 1.7m), **1/6 người nhận tĩnh (disp <1m)**, nearOpp trung bình 6.05m, **0/6 nhận bóng có đối thủ <3m** — window nhận bóng thoáng nhất cycle về nearOpp (vòng 06 là 3/5 <3m).

## Di chuyển liên tục — gap vẫn đứng

| Band | Thật vòng 07 (4422 mẫu) | Thật vòng 06 | Thật vòng 05 | Thật vòng 04 | Thật vòng 03 | Thật vòng 02 | Thật vòng 01 | Engine vòng 07 (1.188.000 mẫu) |
|---|---|---|---|---|---|---|---|---|
| stand <0.5 | **9.7%** | 6.9% | 5.2% | 11.0% | 4.2% | 4.5% | 8.9% | **46.3%** |
| low 0.5–2 | 43.5% | 42.4% | 33.4% | 55.2% | 32.3% | 37.9% | 38.0% | 22.7% |
| mid 2–5 | 42.1% | 46.7% | 42.4% | 31.8% | 60.6% | 55.1% | 47.9% | 28.5% |
| high >5 | 4.7% | 4.0% | 19.0% | 2.1% | 2.9% | 2.6% | 5.2% | 2.5% |

- Stand thật 9.7% — trong khoảng 4.2–11.0% của 7 window, vẫn thấp hơn engine gần 5 lần. Trung bình có trọng số 7 window: stand thật 7.1% (29.950 mẫu) vs engine 46.3%.

## So sánh tổng hợp (thật tích lũy vs engine vòng 07)

| Chỉ số | Thật tích lũy (n=31: vòng 01–07, đo lại từ 7 file real.json) | Engine vòng 07 (n=8388, `vong07-engine.json`) | Engine vòng 06 (n=8388) |
|---|---|---|---|
| kickDist trung bình (median) | 13.23m (11.6m) | 25.99m (23.6m) | 25.99m (23.6m) |
| recvDisp trung bình (median) | 3.97m (2.3m) | 1.30m, median 0 | 1.30m, 0 |
| Người nhận tĩnh (disp <1m) | **4/31 (12.9%)** | **59.7%** | 59.7% |
| nearOpp trung bình (median) | 6.41m (5.4m) | 10.96m (12.1m) | 10.96m (12.1m) |
| Tỉ lệ nhận bóng có đối thủ <3m | 8/31 (25.8%) | 9.3% | 9.3% |
| Pass fail | — | 2515/10903 (23.1%) | 2515/10903 (23.1%) |

- Engine vòng 07 diff với `vong06-engine.json` = identical (đo trước chẩn đoán GK). Gap nhận bóng và gap đứng yên đều không đóng — như kỳ vọng vì vòng này KHÔNG sửa engine (xem dưới).

## Chẩn đoán GK — việc chính của vòng 07 (thiết kế mang sang từ vòng 06)

- **Câu hỏi:** vì sao ball-shift vòng 06 làm test GK `"a GK that catches distributes (or is tackled) within 300 ticks"` fail, dù GK phân phối qua decide() mỗi 90 tick và từ vòng 03 GK không bao giờ roll dribble-only?
- **Công cụ chẩn đoán (không phải sửa engine):** `vong07-gk-diag.ts` — chạy đúng seed test [1,7,42,2,3] @1800s + 10 seeds @5400s, phân loại mọi lần GK bắt bóng theo cách giải quyết trong 300 tick: pass / tackled / offside-flag / gk_8s_corner / possession-change khác / unresolved.
- **Baseline (engine hiện tại, chưa sửa):** 41/41 lần bắt bóng giải quyết bằng pass trong 300 tick, 0 trường hợp khác (`vong07-gk-diag.json`). Cơ chế GK hiện tại sạch trên mọi quỹ đạo baseline.
- **Hai giả thuyết đã loại bằng đọc code trước khi tái hiện:**
  - Tempo-skip trong decide() (`sim.ts:1475`, skip tới 30% khi tempo <0.5): LOẠI — fixture MU–Arsenal có tempo 0.6 và 0.5, skip = 0 cho cả hai đội.
  - Guard "không shift khi người cầm bóng là GK" (thử lần 2 vòng 06): đã fail giống lần 1 — gợi ý lỗi không nằm ở đồng đội vây GK.
- **Tái hiện có kiểm soát:** backup `src/sim.ts` → `src/sim.ts.vong07-bak` (md5 `849ffc4f6f7fce134ba42058e9718265`, khớp hash backup vòng 06 — engine đầu vòng 07 = engine vòng 04/05/06), chèn lại đúng ball-shift attempt 1 của vòng 06 (BuildUp không-GK, target = anchor + 25% vector bóng–anchor, cap 6m), chạy test GK + diag trên bản shift.
  - Test GK fail đúng như vòng 06: `GK David Raya held the ball >300 ticks after a catch @48538` (seed 1, 1800s).
  - Diag trên bản shift: 45 pass + **4 offside-flag** / 49 lần bắt bóng (`vong07-gk-diag-shifted.json`). Trường hợp fail đúng là offside-flag @+62 tick, target Kai Havertz, GK phân phối rồi bị bắt việt vị → phạt gián tiếp cho đối thủ. Ba trường hợp offside-flag khác: seed 8 @+58 tick, seed 9 @+87 tick — cả ba đều Raya → Havertz.
  - **Kết luận chẩn đoán: GK KHÔNG giữ bóng >300 tick.** GK phân phối trong 62 tick. Test oracle chỉ đếm pass/pass_failed/tackle nên một lần phân phối bị bắt việt vị (bóng rời GK bằng đường hợp lệ của bóng đá — việt vị áp dụng cho phân phối bóng sống của GK, chỉ goal kick / ném biên mới miễn) bị tính là "giữ bóng". Lỗi nằm ở oracle hẹp, không nằm ở cơ chế GK.
  - Caveat trung thực: tần suất offside-flag GK 0/41 baseline vs 4/49 bản shift là gợi ý, chưa đủ chứng minh ball-shift làm tăng tỉ lệ này một cách có ý nghĩa thống kê; nhưng cơ chế gây fail test cụ thể (tick 48538) đã xác lập bằng tái hiện, không phải suy đoán.

## Quyết định vòng 07 — KHÔNG SỬA ENGINE (có bằng chứng chẩn đoán)

- Không sửa cơ chế GK: bắt GK không bao giờ bị bắt việt vị khi phân phối là sai luật bóng đá (chỉ goal kick mới miễn việt vị, bóng sống sau khi bắt thì không).
- Không tự sửa test oracle trong vòng này: nới oracle để đếm offside-flag là "đã phân phối" là thay đổi cổng kiểm chứng — cần QC độc lập / quyết định ở vòng 10, không phải việc builder tự làm trong đêm để cổng xanh.
- Không thử lại ball-shift trong vòng này: lần thử lại sẽ lại vấp đúng oracle này (guard GK-carrier vòng 06 đã chứng minh thu hẹp guard không gỡ được). Hướng cho vòng 08: hoặc đưa câu hỏi oracle ra QC, hoặc thiết kế target di chuyển khác không đi qua cổng GK này — nhưng mọi thiết kế mới đều phải đo lại từ đầu, không nối tiếp bản shift cũ.
- **REVERT chẩn đoán:** `cp src/sim.ts.vong07-bak src/sim.ts`, md5 sau revert khớp backup, diff rỗng. Test suite sau revert: **87/87 pass, fail 0** (`vong07-test-after-revert.log`). Đo lại engine sau revert (`vong07-engine.json`, log `vong07-engine-after-revert.log`): diff với baseline trước chẩn đoán = identical (totalPass 8388, recvDisp 1.30m median 0, stand 46.3%). **Engine vòng 07 = engine vòng 04/05/06, không đổi một dòng.**
- QC giữa theo CYCLE (QC độc lập kiểm tra vòng 05): **CHƯA thực hiện** — người build không tự approve; ghi rõ là việc còn chờ, không tự nhận QC pass. Thêm việc chờ mới: quyết định về oracle GK (đếm offside-flag hay không) cần QC độc lập.

## Thiết kế mang sang vòng 08

- Window tiếp theo (vòng 08): GSR 13000–13500, tiếp nối sau window này.
- Câu hỏi mở cho vòng 08/QC: oracle GK có nên đếm phân phối bị bắt việt vị là "đã phân phối" không — nếu có thì ball-shift mới được đo lại công bằng; nếu không thì mọi thay đổi di chuyển đều phải chứng minh không tạo thêm trường hợp GK-phân-phối-bị-việt-vị nào, một ràng buộc chưa từng ghi trong cycle.

## Trạng thái

- ☐ Not done (mới 7/10 vòng; chưa QC độc lập giữa; chưa đủ bằng chứng cho green_bug_free).
- File vòng này: `vong-07.md`, `vong07-stream_gsr.py`, `vong07-stream.log`, `vong07-gsr-window.json`, `vong07-convert.py`, `vong07-timeline.json`, `vong07-real-passrecv.mjs`, `vong07-real.json`, `vong07-engine-passrecv.ts`, `vong07-engine.json`, `vong07-engine.log`, `vong07-engine-before-revert.json`, `vong07-engine-after-revert.log`, `vong07-gk-diag.ts`, `vong07-gk-diag.json` (baseline 41 pass), `vong07-gk-diag-baseline.json`, `vong07-gk-diag-shifted.json` (45 pass + 4 offside-flag, bằng chứng tái hiện), `vong07-gk-diag-shifted.log`, `vong07-test-after-revert.log` (87/87). Engine không đổi so với vòng 04/05/06 (backup `engine/src/sim.ts.vong07-bak`).
