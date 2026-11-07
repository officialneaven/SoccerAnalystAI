# Vòng 03 — Window GSR mới #2 + rà repos + gỡ cổng GK (2026-11-03 ~01:23–01:35 +07)

## Window thật mới (khác vòng 01 và vòng 02)

- **SoccerTrack GSR match 117093 hiệp 1, frame 7500–8000** (~20.0s, gameTime 1 - 5:00 → 1 - 5:20; build-up rồi CROSS ở 7755 chuyển sang final-third).
- Stream: script `vong03-stream_gsr.py` (bản copy của `vong02-stream_gsr.py`, đổi WIN 7500–8000, chạy bằng `~/tools/venv-doc/bin/python` vì python hệ thống thiếu `ijson`).
  - Lần 1: gãy kết nối sau 11.757.443 bytes (`IncompleteRead`, 0 frame) → ghi log, thử lại 1 lần, không đổi window.
  - Lần 2: **thành công — 501/501 frame, monotonic image_id = True, 11022 object records, 342.818.816 bytes streamed**, log `vong03-stream.log`.
- Convert: `vong03-convert.py` (cùng quy ước vòng 01/02: centre-origin metric, x=GSR x, z=GSR y, tốc độ cửa sổ ±12 frame 0.96s, resample 10fps, không nội suy; phase build_up trước CROSS 7755 (t=10.2s), final_third từ CROSS trở đi — cùng quy tắc BAS-anchored của `convert_to_timeline.py`, khác vòng 02 là vòng này CÓ cross nên không ghi "build_up throughout") → `vong03-timeline.json` (201 frame, 22 cầu thủ, 14 BAS hiệp 1).
- Đo: `vong03-real-passrecv.mjs` (đúng phương pháp vòng 01: người nhận = actor BAS tiếp theo cùng đội, band stand <0.5 / low 0.5–2 / mid 2–5 / high >5 m/s) → `vong03-real.json`.

## 5 đường chuyền thật (2 đường loại trừ, ghi rõ lý do — không bịa số)

| # | Chuyền (BAS) | kickDist | recvDisp | flight | recvSpeed | nearOpp | recvSpeedAtRecv |
|---|---|---|---|---|---|---|---|
| 1 | LEFT_16 → LEFT_15 (7560→7599) | 16.9m | **0.7m** | 1.56s | 0.44 m/s | 12.7m | 1.30 |
| 2 | LEFT_15 → LEFT_49 (7621→7649) | 12.6m | 2.5m | 1.12s | 2.23 m/s | 10.0m | 1.79 |
| 3 | LEFT_49 → LEFT_12 (7677→7731) | 24.7m | 8.1m | 2.16s | 3.75 m/s | 6.1m | 2.30 |
| 4 | LEFT_15 → LEFT_7 (7872→7905) | 16.9m | 4.3m | 1.32s | 3.22 m/s | 2.1m | 3.57 |
| 5 | LEFT_7 → LEFT_18 (7941→7958) | 4.9m | 2.1m | 0.68s | 3.09 m/s | 2.7m | 2.19 |

- Trung bình vòng 03: kickDist 15.2m, recvDisp **3.54m**, flight 1.37s, recvSpeed 2.55 m/s, nearOpp 6.72m.
- Tỉ lệ người nhận gần như đứng yên (disp <1m): **1/5** — chuyền 1 là chuyền thật đầu tiên trong cycle có recvDisp <1m (0.7m). Không vì thế mà đảo kết luận: 4/5 vẫn di chuyển rõ, và trung bình recvDisp vòng này cao nhất 3 vòng.
- Loại trừ:
  - 7837 PASS RIGHT_23 → BAS tiếp theo trong window là 7872 PASS LEFT_15 (đội khác), không có actor cùng đội tiếp theo trong window → người nhận không xác định được bằng phương pháp, loại trừ.
  - 7967 PASS LEFT_18 → BAS tiếp theo 8013 DRIVE nằm ngoài window 7500–8000, vị trí người nhận lúc nhận không có trong timeline này → loại trừ.
  - CROSS 7755 không tính vào bảng chuyền (giữ đúng phương pháp vòng 02: chỉ nhãn PASS; CROSS chỉ dùng làm mốc phase).
- Caveat như vòng 02: recvSpeedAtRecv là tốc độ trung bình cửa sổ 0.96s trên lưới lượng tử, thô; recvDisp (hiệu vị trí) là chỉ số chính.

## Di chuyển liên tục — gap vòng 01 lặp lại ở window thứ ba, phase thứ ba

| Band | Thật vòng 03 (4422 mẫu, build-up → final-third) | Thật vòng 02 (4422 mẫu, build-up) | Thật vòng 01 (3410 mẫu, tấn công) | Engine vòng 03 (1.188.000 mẫu) |
|---|---|---|---|---|
| stand <0.5 | **4.2%** | 4.5% | 8.9% | **45.9%** |
| low 0.5–2 | 32.3% | 37.9% | 38.0% | 22.9% |
| mid 2–5 | 60.6% | 55.1% | 47.9% | 28.7% |
| high >5 | 2.9% | 2.6% | 5.2% | 2.5% |

- Engine đứng yên gấp ~11 lần thật ở window này (45.9% vs 4.2%). Lời ba đứng vững qua window thứ ba, ở cả build-up, tấn công và đoạn có cross sang final-third.

## So sánh tổng hợp (thật tích lũy vs engine vòng 03)

| Chỉ số | Thật tích lũy (n=14: vòng 01 + 02 + 03) | Engine vòng 03 (n=8352, `vong03-engine.json`) | Engine baseline vòng 01 (n=8248) |
|---|---|---|---|
| kickDist trung bình | 15.31m | 25.88m | 25.63m |
| recvDisp trung bình | 2.90m | 1.20m, median 0 | 1.19m, median 0 |
| Người nhận tĩnh (disp <1m) | **1/14 (7.1%)** | **60.4%** | 60.1% |
| nearOpp trung bình | 7.63m | 11.02m | 11.02m |
| Tỉ lệ nhận bóng có đối thủ <3m | 3/14 (21.4%) | 9.9% | 10.0% |

- **Sửa hồ sơ cũ (đối chiếu từ file, không từ trí nhớ):** `vong-01.md` ghi "tỉ lệ người nhận tĩnh 1/2", nhưng chính `vong01-real.json` cho 2 chuyền recvDisp 4.7m và 1.3m — cả hai đều ≥1m, tức 0/2 theo tiêu chí disp <1m. Con số tích lũy đúng là 0/9 sau vòng 02 (như `vong-02.md` đã ghi) và 1/14 sau vòng 03. Không sửa file vòng 01 trong vòng này (mỗi vòng ghi riêng, không ghi đè vòng cũ); ghi sửa ở đây để vòng sau không trích lại số 1/2.
- Caveat vòng 02 vẫn đứng: số tĩnh 60.4% của engine bị phóng đại bởi lượng tử hóa snapshot 1s (flight ~1.2s, nhiều cặp kick/receive rơi cùng bin) — số tĩnh thật của engine thấp hơn 60.4%, chưa đo được bằng snapshot 1s. Gap đứng yên 45.9% vs 4.2% thì không bị caveat này (cùng thước ~1s hai phía).

## Vòng 03 làm thêm: rà repos GitHub về off-ball movement / pass-receive

Gap cần lời giải đã rõ: (1) người nhận engine không chạy đón bóng, (2) cầu thủ engine đứng yên quá nhiều. Không copy code nào; chỉ ghi ý tưởng + nguồn, license chưa xác minh thì ghi rõ chưa xác minh.

1. **CYRUS / Pyrus (RoboCup 2D Soccer Simulation, github.com/Cyrus2D/Pyrus, Pyrus2D)** — ý dùng được nhất cho gap này: "Unmarking" tách 2 phần, Decisioning (dự đoán mình sẽ là người nhận chuyền sắp tới — Pass Prediction) rồi Positioning (tìm điểm tốt nhất để nhận chuyền đó). Áp vào engine ta: người nhận không nên chỉ phản ứng khi bóng đã bay, mà phải dịch chuyển TRƯỚC khi chuyền được đá, về phía điểm nhận dự kiến — đúng hướng thiết kế vòng 04 (thử lại jog cho người nhận, nhưng lần này kèm dự đoán điểm nhận, không chỉ giữ effort tối thiểu trong flight). Giấy phép của repo chưa xác minh trong vòng này → không copy code, không trích code.
2. **"Three Seconds Before the Pass" (The Cutback, phân tích tracking World Cup 2022)** — không phải repo engine, là phương pháp đo: chạy không bóng được tính trong 3 giây TRƯỚC chuyền/cross/carry, đủ điều kiện khi di chuyển ≥3m, không lùi, và kéo được hậu vệ theo (cosine vector chạy vs vector hậu vệ ≥0.7, hậu vệ đi ≥50% quãng chạy). Dùng được làm thước đo bổ sung ở vòng sau (đo chuyển động người nhận TRƯỚC kick, không chỉ trong flight) — hiện tại bộ đo cycle chỉ đo trong flight.
3. **FPP — Football Pass Predictor (MLSA 2018, heuristics chọn người nhận)** — ý đã có sẵn trong engine (điểm openness tại lead point trong target scoring): người nhận càng thoáng (xa đối thủ) càng dễ được chọn. Không thêm gì mới; ghi để khỏi rà lại.
4. **Đã sàng lọc và LOẠI (không áp cho engine):** các repo phân tích video bằng YOLO (TLILIFIRAS Football-Video-Analysis, Mhmdwael77 ai-football-analytics) chỉ đo từ video, không quyết định di chuyển cho agent sim → không dùng.
5. 3 repos cũ trong CYCLE (openfootmanager, open-football, League-Soccer, đã học trước cycle) không có lời giải mới cho gap này, không rà lại.

## Thay đổi engine vòng 03 — ĐÚNG 1 ĐIỂM: guard GK trong decide()

- **Phạm vi:** `engine/src/sim.ts`, hàm `decide()`, nhánh dribble-only 35%: thêm điều kiện `c.input.position !== "GK"`. GK giữ bóng không bao giờ roll dribble-only nữa — quyết định đầu tiên của GK sau khi bắt bóng phải là phân phối (pass/pass_failed), không đốt roll 35% rồi trượt qua mốc 8s.
- **Lý do (nối vòng 02):** vòng 02 chẩn đoán 2 gốc của fail GK — test-oracle thiếu nghiệm `gk_8s_corner` hợp lệ, và decide() cho GK roll dribble 35% không ngoại lệ. Vòng này sửa gốc thứ hai ở phía engine (không sửa test để tự cho mình qua cổng — test giữ nguyên, vẫn là cổng độc lập). Đây là bước gỡ cổng để vòng 04 thử lại thay đổi hành vi người nhận mà không vấp cùng 1 test do lệch quỹ đạo.
- **Backup trước khi sửa:** `src/sim.ts.vong03-bak`, md5 khớp `62a2b1c1f8d2abf8996d3d2822e788f2` trước khi edit (không cp + edit cùng batch; md5 này trùng baseline vòng 02, xác nhận engine chưa đổi kể từ revert vòng 02).
- **Test sau sửa: 87/87 — ĐẠT CỔNG** (`node --test test/*.test.ts` từ `engine/`, fail 0).
- **Đo lại engine trên cùng 10 seeds 42,1–9** (`vong03-engine-passrecv.ts`, copy script vòng 02 đổi đích ghi sang `vong03-engine.json`, đã grep xác minh trước khi chạy) → `vong03-engine.json`:
  - totalPass 8352 (baseline 8248), totalPassFail 2634 (2551); kickDist mean 25.88m (25.63m); recvDisp mean 1.20m, median 0 (1.19m, 0); fracRecvStatic 0.604 (0.601); fracRecvTight 0.099 (0.100); moveBand stand 0.459 (0.459).
  - **Kết luận trung thực: guard GK KHÔNG đóng gap nhận bóng** — đứng yên, recvDisp, tỉ lệ tĩnh gần như không đổi, đúng như dự kiến vì thay đổi này chỉ chạm tới GK giữ bóng, không chạm tới người nhận chuyền. Giá trị của nó là gỡ cổng test, không phải sửa gap. Gap nhận bóng vẫn nguyên cho vòng 04.

## Thiết kế mang sang vòng 04

- Thử lại hành vi người nhận (jog tối thiểu trong flight, vòng 02 đã revert) — lần này cổng GK đã gỡ, test 87/87 đang giữ, nên nếu fail lại thì fail đó là fail mới, không phải fail GK cũ.
- Bổ sung theo repos vòng này: đo thêm chuyển động người nhận 3 giây TRƯỚC kick (thước Cutback) và, khi thiết kế hành vi, cho người nhận dịch về điểm nhận dự kiến trước kick (ý Unmarking/Positioning của CYRUS), không chỉ giữ effort trong flight.

## Trạng thái

- ☐ Not done (mới 3/10 vòng; chưa QC độc lập; chưa đủ bằng chứng cho green_bug_free).
- File vòng này: `vong-03.md`, `vong03-stream_gsr.py`, `vong03-stream.log`, `vong03-gsr-window.json`, `vong03-convert.py`, `vong03-timeline.json`, `vong03-real-passrecv.mjs`, `vong03-real.json`, `vong03-engine-passrecv.ts`, `vong03-engine.log`, `vong03-engine.json`. Engine đã đổi 1 điểm (guard GK, backup `engine/src/sim.ts.vong03-bak`).
- Lưu ý hồ sơ: checkbox Vong 01 trong CYCLE.md vẫn chưa tick từ trước (file `vong-01.md` đã có) — vòng này chỉ tick Vong 03, không sửa trạng thái các vòng khác.
