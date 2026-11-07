# Vòng 06 — Window GSR mới #5 + thử target dịch theo bóng, KHÔNG QUA CỔNG TEST → REVERT, engine giữ nguyên (2026-11-03 ~04:24–05:15 +07)

## Window thật mới (khác vòng 01–05)

- **SoccerTrack GSR match 117093 hiệp 1, frame 12000–12500** (~20.0s, gameTime 1 - 8:00 → 1 - 8:20; tiếp nối trực tiếp sau window vòng 05, không trùng frame nào với các window trước: 1589–1975, 4100–4600, 7500–8000, 11000–11500, 11500–12000).
- Stream: script `vong06-stream_gsr.py` (copy `vong05-stream_gsr.py`, đổi WIN 12000–12500, đã grep xác minh trước khi chạy — lưu ý bài học vòng này: lệnh `sed` đổi kép 11500→12000 rồi 12000→12500 đã làm sập cả hai đầu thành 12500–12500 trong `vong06-convert.py`; đã sửa tay lại 12000–12500 và grep xác minh trước khi convert, không chạy bản lỗi).
  - Thành công ngay lần 1 bằng `~/tools/venv-doc/bin/python`: **501/501 frame, monotonic image_id = True, 11022 object records, 521.469.952 bytes streamed**, log `vong06-stream.log`.
- Convert: `vong06-convert.py` (cùng quy ước vòng 01–05: centre-origin metric, x=GSR x, z=GSR y, tốc độ cửa sổ ±12 frame 0.96s, resample 10fps, không nội suy; phase label build_up xuyên suốt là provisional, không dùng trong đo) → `vong06-timeline.json` (201 frame, 22 cầu thủ, 12 BAS hiệp 1).
- Đo: `vong06-real-passrecv.mjs` (đúng phương pháp vòng 01: người nhận = actor BAS tiếp theo cùng đội, band stand <0.5 / low 0.5–2 / mid 2–5 / high >5 m/s) → `vong06-real.json`.
- **ballNull 0/201 frame** — window thứ hai liên tiếp trong cycle không có frame nào mất bóng (vòng 05 cũng 0; vòng 04 là 117). Mọi suy luận về bóng trong window này không kèm caveat che khuất.

## 5 đường chuyền thật

| # | Chuyền (BAS) | kickDist | recvDisp | flight | recvSpeed | nearOpp | recvSpeedAtRecv |
|---|---|---|---|---|---|---|---|
| 1 | RIGHT_29 → RIGHT_40 (12037→12106) | 20.9m | 5.0m | 2.76s | 1.81 m/s | 5.2m | 1.79 m/s |
| 2 | LEFT_27 → LEFT_7 (12136→12166) | 9.1m | 3.6m | 1.20s | 2.97 m/s | 2.7m | 2.83 m/s |
| 3 | LEFT_7 → LEFT_27 (12180→12302) | 8.8m | **17.9m** | 4.88s | 3.66 m/s | 2.9m | 2.19 m/s |
| 4 | LEFT_49 → LEFT_27 (12368→12404) | 7.4m | 1.7m | 1.44s | 1.19 m/s | 8.1m | 1.09 m/s |
| 5 | LEFT_27 → LEFT_7 (12444→12467) | 10.0m | 1.3m | 0.92s | 1.36 m/s | 1.7m | 4.39 m/s |

- Loại trừ (ghi rõ, không đo): CROSS 12019 LEFT_36 (không phải PASS); PASS 12106 RIGHT_40 → BAS tiếp theo 12136 là LEFT_27 (khác đội: turnover/interception, phương pháp vòng 01 không xác định được người nhận); PASS 12467 LEFT_7 → không có BAS tiếp theo trong window (người nhận chưa xác định được).
- **Kiểm chứng chuyền #3 (recvDisp 17.9m — không kết luận vội từ 1 số):** bóng tại frame kick trùng gần người chuyền (bóng (33.6, -14.28), LEFT_7 (33.6, -12.92)); các frame sau bóng đi trước và hội tụ dần với LEFT_27: khoảng cách bóng–LEFT_27 8.10m (t 7.2) → 3.43m (t 8.5) → 2.50m (t 10.0) → 1.05m (t 11.5) → 1.36m (t 12.1, frame nhận). Đây là chuyền dài chéo sân vào khoảng trống, người nhận chạy 17.9m đón bóng — không phải artefact gán nhầm người nhận. kickDist 8.8m chỉ là khoảng cách chuyền–nhận lúc chuyền, không phải độ dài đường chuyền.
- Chuyền #5 là lần nhận bóng chặt thứ hai trong cycle ở mức đo được sau chuyền #4 vòng 05: nearOpp 1.7m, người nhận vẫn nhận ở 4.39 m/s — nhận bóng dưới áp lực sát vẫn chạy đón, không đứng chờ.
- Riêng window này: kickDist trung bình 11.24m (thấp hơn tích lũy), recvDisp trung bình 5.9m, **0/5 người nhận tĩnh (disp <1m)**, nearOpp trung bình 4.12m, 3/5 nhận bóng có đối thủ <3m — window này là đoạn bóng sống nhanh, đối đầu sát, ngược với window tĩnh vòng 04.

## Di chuyển liên tục — gap vẫn đứng

| Band | Thật vòng 06 (4422 mẫu) | Thật vòng 05 | Thật vòng 04 | Thật vòng 03 | Thật vòng 02 | Thật vòng 01 | Engine vòng 06 (1.188.000 mẫu) |
|---|---|---|---|---|---|---|---|
| stand <0.5 | **6.9%** | 5.2% | 11.0% | 4.2% | 4.5% | 8.9% | **46.3%** |
| low 0.5–2 | 42.4% | 33.4% | 55.2% | 32.3% | 37.9% | 38.0% | 22.7% |
| mid 2–5 | 46.7% | 42.4% | 31.8% | 60.6% | 55.1% | 47.9% | 28.5% |
| high >5 | 4.0% | 19.0% | 2.1% | 2.9% | 2.6% | 5.2% | 2.5% |

- Stand thật 6.9% — trong khoảng 4.2–11.0% của 6 window, vẫn thấp hơn engine gần 7 lần. Kết luận khoảng vẫn đứng: stand thật dao động theo tính chất window, nhưng luôn ở một bậc thấp hơn engine (45.9–46.3%).

## So sánh tổng hợp (thật tích lũy vs engine vòng 06)

| Chỉ số | Thật tích lũy (n=25: vòng 01–06, đo lại từ 6 file real.json) | Engine vòng 06 (n=8388, `vong06-engine.json`) | Engine vòng 05 (n=8388) |
|---|---|---|---|
| kickDist trung bình (median) | 13.44m (11.6m) | 25.99m (23.6m) | 25.99m (23.6m) |
| recvDisp trung bình (median) | 4.18m (2.5m) | 1.30m, median 0 | 1.30m, 0 |
| Người nhận tĩnh (disp <1m) | **3/25 (12.0%)** | **59.7%** | 59.7% |
| nearOpp trung bình (median) | 6.49m (6.1m) | 10.96m (12.1m) | 10.96m (12.1m) |
| Tỉ lệ nhận bóng có đối thủ <3m | 8/25 (32.0%) | 9.3% | 9.3% |
| Pass fail | — | 2515/10903 (23.1%) | 2515/10903 (23.1%) |

- Mean recvDisp thật tăng 3.75 → 4.18m do 2 outlier chạy đón dài (22m vòng 05, 17.9m vòng 06); median 2.5m mới là số đại diện (vẫn gấp ~2 lần mean engine và vô hạn lần median engine = 0). Tỉ lệ tĩnh thật 12.0% vs engine 59.7%: gap nhận bóng không đóng.
- Caveat lặp lại từ vòng 02: số tĩnh engine bị phóng đại bởi lượng tử hóa snapshot 1s; gap đứng yên 46.3% vs 6.9% thì không bị caveat này (cùng thước ~1s hai phía).

## Thay đổi engine vòng 06 — THỬ RỒI REVERT (cổng test không qua, không giữ thay đổi hỏng cổng)

- **Thiết kế mang sang từ vòng 05:** target di chuyển không bóng cho cầu thủ fallback phía đội giữ bóng — shape dịch theo bóng thay vì anchor cố định.
- **Phạm vi thử (đúng 1 điểm, `engine/src/sim.ts`, nhánh di chuyển trong `step()`):** cầu thủ phía đội giữ bóng, không phải GK, có teamRole BuildUp (runM = 0 — tức target trước đó đúng bằng anchor) thì target = anchor + 25% vector bóng–anchor, cap 6m. Nhánh pressing/carrier/receiver/GK giữ nguyên.
- **Backup trước khi sửa:** `src/sim.ts.vong06-bak`, md5 `849ffc4f6f7fce134ba42058e9718265` khớp file gốc trước khi edit (cp riêng, xác nhận xong mới edit). Diff sau sửa đúng 1 điểm chèn, không đổi gì khác.
- **Baseline trước sửa:** test 87/87 (`vong06-test-before.log`); đo engine trên cùng 10 seeds 42,1–9 (`vong06-engine-before.json`) diff với `vong05-engine.json` = identical — engine đầu vòng 06 = engine vòng 04/05, không đổi.
- **Cổng test sau sửa: 86/87 — KHÔNG ĐẠT** (`vong06-test.log`): fail duy nhất là test GK `"a GK that catches distributes (or is tackled) within 300 ticks"` (`test/gk.test.ts:75`).
  - Lần thử 1: shift cho mọi BuildUp không-GK phía đội giữ bóng → 86/87, fail test GK.
  - Lần thu hẹp: thêm điều kiện không shift khi người cầm bóng là GK (nghi ngờ đồng đội kéo về GK bắt bóng làm nghẽn phát bóng) → **vẫn 86/87, cùng test GK**. Guard GK-carrier không gỡ được → fail không phải do cơ chế trực tiếp "đồng đội vây GK", mà do phân kỳ quỹ đạo trận đấu từ thay đổi di chuyển trong bóng sống làm xuất hiện một tình huống GK bắt bóng mà GK giữ >300 ticks.
  - Không thử tiếp lần 3 trong vòng này: sửa tiếp để qua 1 test oracle trong khi cơ chế gốc chưa rõ là đúng kiểu single-tweak-chasing mà cycle này cấm; và cổng của cycle yêu cầu ≥87 pass trước khi đo lại.
- **REVERT toàn bộ:** `cp src/sim.ts.vong06-bak src/sim.ts`, md5 sau revert khớp backup `849ffc4f6f7fce134ba42058e9718265`, diff rỗng. Test sau revert: **87/87 — ĐẠT CỔNG** (`vong06-test-after-revert.log`, fail 0).
- **Đo lại engine cuối cùng trên cùng 10 seeds** (`vong06-engine.json`): diff với `vong06-engine-before.json` và `vong05-engine.json` đều identical (totalPass 8388, recvDisp 1.30m median 0, stand 46.3%, phase counts identical). **Engine vòng 06 = engine vòng 04/05, không đổi một dòng.**

## Quyết định vòng 06 — KHÔNG SỬA ENGINE (sau khi thử và revert có bằng chứng)

- Không giữ thay đổi ball-shift: nó không qua cổng test 87/87. Giữ lại bản thử trong log vòng này để vòng sau không thử lại mù — hướng sửa tiếp cần hiểu vì sao GK giữ bóng >300 ticks trong quỹ đạo đã phân kỳ (đo riêng tình huống GK bắt bóng trước khi đụng lại target di chuyển), thay vì thu hẹp guard theo cảm giác.
- QC giữa theo CYCLE (QC độc lập kiểm tra vòng 05): **CHƯA thực hiện** — người build không tự approve; ghi rõ là việc còn chờ, không tự nhận QC pass.

## Thiết kế mang sang vòng 07

- Trước khi đụng lại target di chuyển: chẩn đoán riêng cơ chế GK sau khi bắt bóng (điều kiện phát bóng, vì sao một GK có thể giữ >300 ticks trong quỹ đạo phân kỳ) — nếu đó là lỗi độc lập với ball-shift thì sửa nó trước, rồi mới thử lại shape dịch theo bóng.
- Window tiếp theo (vòng 07): GSR 12500–13000, tiếp nối sau window này.

## Trạng thái

- ☐ Not done (mới 6/10 vòng; chưa QC độc lập giữa; chưa đủ bằng chứng cho green_bug_free).
- File vòng này: `vong-06.md`, `vong06-stream_gsr.py`, `vong06-stream.log`, `vong06-gsr-window.json`, `vong06-convert.py`, `vong06-timeline.json`, `vong06-real-passrecv.mjs`, `vong06-real.json`, `vong06-engine-passrecv.ts`, `vong06-test-before.log`, `vong06-engine-before.json`, `vong06-engine.log`, `vong06-engine.json`, `vong06-test.log` (86/87, bằng chứng fail cổng), `vong06-test-after-revert.log` (87/87 sau revert). Engine không đổi so với vòng 04/05 (backup `engine/src/sim.ts.vong06-bak`).
