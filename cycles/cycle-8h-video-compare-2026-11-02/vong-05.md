# Vòng 05 — Window GSR mới #4 + chẩn đoán fallback anchor-walk, KHÔNG sửa engine (2026-11-03 ~03:24–03:55 +07)

## Window thật mới (khác vòng 01, 02, 03, 04)

- **SoccerTrack GSR match 117093 hiệp 1, frame 11500–12000** (~20.0s, gameTime 1 - 7:40 → 1 - 8:00; tiếp nối trực tiếp possession đội LEFT từ vòng 04 — PASS 11511 là đường chuyền đầu tiên sau window vòng 04).
- Stream: script `vong05-stream_gsr.py` (bản copy của `vong04-stream_gsr.py`, đổi WIN 11500–12000, đã grep xác minh trước khi chạy).
  - Lần 1: chạy bằng system `python3` → lỗi ngay `ModuleNotFoundError: ijson` (lỗi của người chạy, không phải lỗi stream — các vòng trước dùng `~/tools/venv-doc/bin/python`).
  - Lần 2 (venv-doc): gãy kết nối giữa chừng — `IncompleteRead (26934878 bytes read)`, chỉ thấy 911 annotations, frame tối đa 40, 0 frame window (log `vong05-stream.log`; script vẫn ghi file json rỗng 40 bytes, đã bị ghi đè bởi lần 3).
  - Lần 3 (venv-doc, thử lại): **thành công: 501/501 frame, monotonic image_id = True, 11022 object records, 501.612.544 bytes streamed**, log `vong05-stream2.log`.
- Convert: `vong05-convert.py` (cùng quy ước vòng 01–04: centre-origin metric, x=GSR x, z=GSR y, tốc độ cửa sổ ±12 frame 0.96s, resample 10fps, không nội suy; phase label build_up xuyên suốt là provisional, không dùng trong đo) → `vong05-timeline.json` (201 frame, 22 cầu thủ, 11 BAS hiệp 1).
- Đo: `vong05-real-passrecv.mjs` (đúng phương pháp vòng 01: người nhận = actor BAS tiếp theo cùng đội, band stand <0.5 / low 0.5–2 / mid 2–5 / high >5 m/s) → `vong05-real.json`.
- **ballNull 0/201 frame** — window đầu tiên trong cycle không có frame nào mất bóng (vòng 01: 33, vòng 04: 117). Mọi suy luận về bóng trong window này không kèm caveat che khuất.

## 5 đường chuyền thật

| # | Chuyền (BAS) | kickDist | recvDisp | flight | recvSpeed | nearOpp | recvSpeedAtRecv |
|---|---|---|---|---|---|---|---|
| 1 | LEFT_18 → LEFT_7 (11511→11536) | 11.6m | 3.2m | 1.00s | 3.15 m/s | 2.2m | 2.30 m/s |
| 2 | LEFT_7 → LEFT_18 (11536→11552) | 8.4m | 2.3m | 0.64s | 3.58 m/s | 4.6m | 3.58 m/s |
| 3 | LEFT_18 → LEFT_12 (11552→11578) | 14.7m | 0.7m | 1.04s | 0.65 m/s | 6.2m | 1.42 m/s |
| 4 | LEFT_12 → LEFT_16 (11696→11750) | 14.4m | 6.3m | 2.16s | 2.94 m/s | 0.7m | 5.77 m/s |
| 5 | LEFT_21 → LEFT_36 (11903→11984) | 10.0m | **22.0m** | 3.24s | 6.81 m/s | 12.4m | 6.60 m/s |

- Loại trừ (ghi rõ, không đo): HIGH PASS 11798 LEFT_16 → DRIVE 11853 LEFT_21 — phương pháp vòng 01–04 chỉ tính nhãn PASS, HIGH PASS không đổi phương pháp giữa cycle.
- **Kiểm chứng chuyền #5 (recvDisp 22m — không kết luận vội từ 1 số):** bóng tại frame kick trùng vị trí người chuyền (14.7, 21.08); các frame sau bóng đi trước, LEFT_36 chạy chéo sân đuổi theo và hội tụ với bóng ở cuối flight (frame 189: bóng (35.7, 27.2), LEFT_36 (35.7, 27.88) — cách 0.68m; frame 193: cách ~1.25m). Đây là chuyền xuyên tuyến vào khoảng trống (through ball), người nhận sprint 22m đón bóng — không phải artefact gán nhầm người nhận. kickDist 10m chỉ là khoảng cách chuyền–nhận lúc chuyền, không phải độ dài đường chuyền (bóng bay ~24m).
- Chuyền #4 là lần nhận bóng chặt nhất cycle tính tới nay ở mức đo được: nearOpp 0.7m, người nhận vẫn di chuyển 6.3m và nhận ở 5.77 m/s — nhận bóng dưới áp lực sát vẫn chạy đón, không đứng chờ.

## Di chuyển liên tục — gap vẫn đứng, window này nhanh nhất cycle

| Band | Thật vòng 05 (4422 mẫu) | Thật vòng 04 | Thật vòng 03 | Thật vòng 02 | Thật vòng 01 | Engine vòng 05 (1.188.000 mẫu) |
|---|---|---|---|---|---|---|
| stand <0.5 | **5.2%** | 11.0% | 4.2% | 4.5% | 8.9% | **46.3%** |
| low 0.5–2 | 33.4% | 55.2% | 32.3% | 37.9% | 38.0% | 22.7% |
| mid 2–5 | 42.4% | 31.8% | 60.6% | 55.1% | 47.9% | 28.5% |
| high >5 | **19.0%** | 2.1% | 2.9% | 2.6% | 5.2% | 2.5% |

- Stand thật 5.2% — trong khoảng 4.2–11.0% của 5 window, vẫn thấp hơn engine gần 9 lần. Band high thật 19.0% là cao nhất cycle (window này chứa pha sprint xuyên tuyến 22m và nhiều pha chạy nhanh) — engine chỉ 2.5%: engine không chỉ đứng nhiều mà còn thiếu hẳn dải chạy nhanh trong bóng sống.
- Kết luận khoảng vẫn đứng: stand thật dao động theo tính chất window (4.2–11.0%), nhưng luôn ở một bậc thấp hơn engine (45.9–46.3%).

## So sánh tổng hợp (thật tích lũy vs engine vòng 05)

| Chỉ số | Thật tích lũy (n=20: vòng 01–05, đo lại từ 5 file real.json) | Engine vòng 05 (n=8388, `vong05-engine.json`) | Engine vòng 04 (n=8388) |
|---|---|---|---|
| kickDist trung bình (median) | 13.99m (13.5m) | 25.99m (23.6m) | 25.99m (23.6m) |
| recvDisp trung bình (median) | 3.75m (2.4m) | 1.30m, median 0 | 1.30m, 0 |
| Người nhận tĩnh (disp <1m) | **3/20 (15.0%)** | **59.7%** | 59.7% |
| nearOpp trung bình (median) | 7.08m (6.25m) | 10.96m (12.1m) | 10.96m (12.1m) |
| Tỉ lệ nhận bóng có đối thủ <3m | 5/20 (25.0%) | 9.3% | 9.3% |
| Pass fail | — | 2515/10903 (23.1%) | 2515/10903 (23.1%) |

- Mean recvDisp thật tăng 2.71 → 3.75m do outlier 22m; median 2.4m mới là số đại diện (vẫn gấp ~2 lần mean engine và vô hạn lần median engine = 0). Tỉ lệ tĩnh thật 15.0% vs engine 59.7%: gap nhận bóng không đóng dù đã qua 2 vòng thử sửa phía người nhận.

## Chẩn đoán fallback (thiết kế mang sang từ vòng 04) — cơ chế đã rõ

- Đo mới vòng này (`vong05-engine-passrecv.ts` thêm effort tick share từ `playerMetrics`, 10 seeds 42,1–9): **effort tick share engine = sprint 8.9% / jog 30.5% / walk 60.6%** (tổng 35.640.000 tick cầu thủ).
- Walk 60.6% là cận trên của thời gian fallback (gồm cả đang đi bộ về anchor lẫn đã tới anchor — effort vẫn là "walk" khi trong 5m quanh anchor, theo `assignEffort()` cuối hàm). Chỉ số trực tiếp hơn là snapshot stand 46.3%: gần một nửa số giây-cầu thủ có độ dịch chuyển <0.5m.
- **Vì sao đứng yên dù effort là walk (~2 m/s ở pace 15):** `movePlayer()` giới hạn độ dịch chuyển bằng khoảng cách tới target (`scale = speed/rawLen` khi rawLen > speed, ngược lại đi trọn rawLen). Cầu thủ fallback có target = `adjustedAnchor` cố định; khi đã tới anchor thì rawLen = 0 → dx = dy = 0 mọi tick, bất kể effort là walk hay jog. Đây là cơ chế, không phải suy đoán: **đổi effort không thể làm cầu thủ đã ở anchor di chuyển được**.
- Hệ quả: hai vòng thử jog cho người nhận (vòng 02 revert do GK, vòng 04 qua cổng nhưng headline ~0) đều chạm cùng một tường — vấn đề không nằm ở effort, mà ở **target tĩnh**. Sửa đúng phải là target di chuyển không bóng (shape dịch theo bóng / drift khỏi anchor), tức một thiết kế hành vi, không phải single tweak.

## Quyết định vòng 05 — KHÔNG SỬA ENGINE, lý do ghi rõ

- **Không sửa.** Lý do: (1) vòng 04 đã chứng minh lever effort cho người nhận không đóng gap headline; (2) chẩn đoán vòng này chứng minh bằng code rằng mọi tweak effort đều vô hiệu với cầu thủ đã ở anchor (dx = 0 do target, không do effort); (3) sửa đúng cần thiết kế target di chuyển không bóng, chưa có thiết kế + test trong vòng này — sửa vội một tham số để đẹp một chỉ số là điều cycle này cấm (bài học cycle real-speed).
- Engine vòng này = engine vòng 04, không đổi một dòng. Bằng chứng tái lập: `vong05-engine.json` diff với `vong04-engine.json` chỉ khác đúng 2 trường chẩn đoán mới thêm (`effortTicks`, `effortTickShare`); mọi chỉ số khác identical (totalPass 8388, recvDisp 1.30m, stand 46.3%, phase counts identical).
- Test suite trên engine hiện tại: **87/87 — ĐẠT CỔNG** (`node --test test/*.test.ts` từ `engine/`, log `vong05-test.log`, fail 0). Test chạy TRƯỚC khi đo, trên engine không đổi — cổng này xác nhận trạng thái, không phải xác nhận một thay đổi (vì không có thay đổi).
- Không backup engine vòng này: không có edit thì không có gì để backup (quy tắc backup-trước-edit không phát sinh).

## Thiết kế mang sang vòng 06

- Thiết kế hành vi target di chuyển không bóng cho cầu thủ fallback phía đội giữ bóng: shape dịch theo vị trí bóng (anchor + một phần vector bóng) thay vì anchor cố định; giữ nguyên nhánh pressing/carrier/receiver/GK. Cần: thiết kế ghi rõ phạm vi, test mới cho hành vi, rồi mới sửa 1 điểm.
- QC giữa theo CYCLE (QC độc lập kiểm tra vòng 05): **CHƯA thực hiện trong vòng này** — người build không tự approve; ghi rõ là việc còn chờ, không tự nhận QC pass.

## Trạng thái

- ☐ Not done (mới 5/10 vòng; chưa QC độc lập giữa; chưa đủ bằng chứng cho green_bug_free).
- File vòng này: `vong-05.md`, `vong05-stream_gsr.py`, `vong05-stream.log` (lần gãy IncompleteRead), `vong05-stream2.log` (lần thành công), `vong05-gsr-window.json`, `vong05-convert.py`, `vong05-timeline.json`, `vong05-real-passrecv.mjs`, `vong05-real.json`, `vong05-engine-passrecv.ts`, `vong05-test.log`, `vong05-engine.log`, `vong05-engine.json`. Engine không đổi so với vòng 04.
