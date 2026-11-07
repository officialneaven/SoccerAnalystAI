# Vòng 04 — Window GSR mới #3 + thử lại jog cho người nhận, cổng GK đã gỡ (2026-11-03 ~02:24–03:05 +07)

## Window thật mới (khác vòng 01, 02, 03)

- **SoccerTrack GSR match 117093 hiệp 1, frame 11000–11500** (~20.0s, gameTime 1 - 7:20 → 1 - 7:40; mở đầu bằng THROW IN, rồi OUT, FREE KICK, 1 PASS; build-up xuyên suốt, không có CROSS).
- Stream: script `vong04-stream_gsr.py` (bản copy của `vong03-stream_gsr.py`, đổi WIN 11000–11500, đã grep xác minh trước khi chạy) — **thành công ngay lần 1, không cần thử lại: 501/501 frame, monotonic image_id = True, 11022 object records, 481.689.600 bytes streamed**, log `vong04-stream.log`.
- Convert: `vong04-convert.py` (cùng quy ước vòng 01/02/03: centre-origin metric, x=GSR x, z=GSR y, tốc độ cửa sổ ±12 frame 0.96s, resample 10fps, không nội suy; phase build_up xuyên suốt vì window mở bằng THROW IN 11019 → build-up theo luật phase, không có mốc chuyển final-third) → `vong04-timeline.json` (201 frame, 22 cầu thủ, 7 BAS hiệp 1).
- Đo: `vong04-real-passrecv.mjs` (đúng phương pháp vòng 01: người nhận = actor BAS tiếp theo cùng đội, band stand <0.5 / low 0.5–2 / mid 2–5 / high >5 m/s) → `vong04-real.json`.

## 1 đường chuyền thật (window mỏng — ghi rõ, không bù số)

| # | Chuyền (BAS) | kickDist | recvDisp | flight | recvSpeed | nearOpp | recvSpeedAtRecv |
|---|---|---|---|---|---|---|---|
| 1 | LEFT_49 → LEFT_18 (11428→11451) | 6.3m | **0.0m** | 0.92s | 0 m/s | 8.8m | 0 |

- Window này chỉ có đúng 1 PASS nằm trọn trong window (các BAS còn lại là THROW IN 11019, DRIVE 11046/11086, OUT 11211, FREE KICK 11408; PASS tiếp theo 11511 nằm ngoài window, recv 11536 cũng ngoài → loại trừ, ghi trong `vong04-real.json`).
- **Kiểm chứng recvDisp 0 (không kết luận vội từ 1 số):** vị trí LEFT_18 trên timeline là (-26.25, -19.72) ở mọi frame kiểm tra từ idx 169 đến 182 (từ trước kick tới sau recv). Đây là đường chuyền ngắn trong tình huống đá phạt (FREE KICK LEFT_18 ở 11408 → PASS LEFT_49 ở 11428 → DRIVE LEFT_18 ở 11451): người nhận đứng chờ bóng trả lại, kiểu 1-2 cố định. Caveat lưới lượng tử vẫn đứng: recvDisp 0 trên lưới ~1.05×0.68m nghĩa là di chuyển < độ phân giải lưới, không phải đúng 0 tuyệt đối — nhưng dù vậy đây là chuyền tĩnh thứ 2 trong cycle (sau chuyền 0.7m vòng 03), và là chuyền tĩnh đầu tiên có recvDisp đọc đúng 0.
- ballNull 117/201 frame (58%): bóng không xác định ở hơn nửa số frame window này (che khuất/không track được) — đo vị trí cầu thủ không bị ảnh hưởng, nhưng mọi suy luận về bóng trong window này phải kèm caveat này.

## Di chuyển liên tục — gap vẫn đứng, nhưng stand thật cao hơn các window trước

| Band | Thật vòng 04 (4422 mẫu, build-up + dead-ball) | Thật vòng 03 (4422 mẫu) | Thật vòng 02 (4422 mẫu) | Thật vòng 01 (3410 mẫu) | Engine vòng 04 (1.188.000 mẫu) |
|---|---|---|---|---|---|
| stand <0.5 | **11.0%** | 4.2% | 4.5% | 8.9% | **46.3%** |
| low 0.5–2 | 55.2% | 32.3% | 37.9% | 38.0% | 22.7% |
| mid 2–5 | 31.8% | 60.6% | 55.1% | 47.9% | 28.5% |
| high >5 | 2.1% | 2.9% | 2.6% | 5.2% | 2.5% |

- Stand thật vòng này 11.0% — cao nhất 4 window, vẫn thấp hơn engine hơn 4 lần (46.3% vs 11.0%). Lý do hợp lý, ghi dạng giả thuyết có căn cứ (không khẳng định): window chứa nhiều dead-ball (throw-in đầu window, free kick cuối window) — cầu thủ chờ bóng chết đứng nhiều hơn đoạn bóng sống. Dù vậy, ngay cả window "đứng nhiều nhất" của thật vẫn cách xa engine: **gap đứng yên không phải artefact của 1 window hay 1 phase**.
- Hệ quả cho nhận định vòng 02/03: tỉ lệ đứng yên thật dao động theo tính chất window (4.2–11.0%), nhưng luôn ở một bậc thấp hơn engine (45.9–46.3%). So sánh đúng là theo khoảng, không phải 1 số cố định.

## So sánh tổng hợp (thật tích lũy vs engine vòng 04)

| Chỉ số | Thật tích lũy (n=15: vòng 01+02+03+04, đo lại từ 4 file real.json) | Engine vòng 04 (n=8388, `vong04-engine.json`) | Engine vòng 03 (n=8352) |
|---|---|---|---|
| kickDist trung bình | 14.71m | 25.99m | 25.88m |
| recvDisp trung bình | 2.71m | 1.30m, median 0 | 1.20m, 0 |
| Người nhận tĩnh (disp <1m) | **2/15 (13.3%)** | **59.7%** | 60.4% |
| nearOpp trung bình | 7.71m | 10.96m | 11.02m |
| Tỉ lệ nhận bóng có đối thủ <3m | 3/15 (20.0%) | 9.3% | 9.9% |
| Pass fail | — | 2515/10903 (23.1% của tổng event pass) | 2634/10986 (24.0%) |

- Caveat vòng 02 vẫn đứng: số tĩnh 59.7% của engine bị phóng đại bởi lượng tử hóa snapshot 1s — số tĩnh thật của engine thấp hơn, chưa đo được bằng snapshot 1s. Gap đứng yên 46.3% vs 11.0% thì không bị caveat này (cùng thước ~1s hai phía).

## Thay đổi engine vòng 04 — ĐÚNG 1 ĐIỂM: jog tối thiểu cho người nhận trong flight (thử lại từ vòng 02)

- **Phạm vi:** `engine/src/sim.ts`, hàm `assignEffort()`, ngay trước nhánh fallback anchor cuối cùng: nếu `flight.kind === "pass"` và `flight.targetPlayer === p` thì `p.effort = "jog"`. Các nhánh ưu tiên cao hơn (shot-GK, loose ball, restart, corner, carrier, pressing) giữ nguyên vì chúng `continue` trước.
- **Lý do (nối vòng 02 → vòng 03 → vòng 04):** vòng 02 thử thay đổi này nhưng revert vì cổng test GK fail; vòng 03 gỡ gốc bằng guard GK trong `decide()` (test về 87/87); vòng 04 thử lại thay đổi hành vi, lần này cổng GK không còn chặn.
- **Backup trước khi sửa:** `src/sim.ts.vong04-bak`, md5 khớp `6cdbcb9c1a9dff9400f1c01a5f8454c9` trước khi edit (không cp + edit cùng batch). File hiện tại khác `sim.ts.vong03-bak` đúng 1 điểm guard GK vòng 03 (đã diff xác nhận trước khi sửa).
- **Test sau sửa: 87/87 — ĐẠT CỔNG** (`node --test test/*.test.ts` từ `engine/`, fail 0). Cổng GK lần này không fail — giả thuyết vòng 03 (guard GK gỡ chặn) được xác nhận bằng thực nghiệm.
- **Đo lại engine trên cùng 10 seeds 42,1–9** (`vong04-engine-passrecv.ts`, copy script vòng 03 đổi đích ghi, đã grep xác minh) → `vong04-engine.json`. So với vòng 03:
  - totalPass 8352 → 8388; totalPassFail 2634 → 2515 (tỉ lệ fail 24.0% → 23.1%).
  - recvDisp mean 1.20 → **1.30m** (+0.10m), median vẫn 0; fracRecvStatic 0.604 → 0.597; fracRecvTight 0.099 → 0.093.
  - moveBand stand 0.459 → **0.463** (tăng nhẹ, cùng bậc với nhiễu lệch quỹ đạo — phase counts cũng dịch: attacking_transition 15671 → 15522).
  - kickDist 25.88 → 25.99m; nearOpp 11.02 → 10.96m.
- **Kết luận trung thực: thay đổi jog cho người nhận KHÔNG đóng gap.** Nó cải thiện nhẹ recvDisp (+0.10m) và tỉ lệ pass thành công, không phá chỉ số nào rõ rệt, nên được GIỮ (không revert — khác vòng 02, lần này test qua cổng và không có metric nào xấu đi vượt nhiễu). Nhưng gap headline (đứng yên 46.3% vs 11.0%, tĩnh nhận bóng ~60% vs 13.3%) gần như nguyên vẹn. **Giả thuyết "người nhận chậm vì rơi về anchor-walk trong flight" coi như đã kiểm chứng xong và bị bác ở mức headline: vấn đề không nằm ở effort của người nhận trong flight, mà ở chuyển động không bóng chung của toàn đội** (nhánh anchor-walk áp cho mọi cầu thủ không thuộc nhánh ưu tiên, cả khi không có bóng bay tới). Đó là hướng vòng 05: đo xem bao nhiêu % thời gian cầu thủ engine rơi vào nhánh fallback anchor-walk, trước khi sửa.

## Thiết kế mang sang vòng 05

- Không sửa thêm hành vi người nhận kiểu jog nữa — đã thử 2 vòng, hiệu ứng headline ~0.
- Đo cơ chế fallback: tỉ lệ tick mà cầu thủ engine (đặc biệt đội có bóng, không phải carrier/người nhận/pressing) rơi vào nhánh anchor-walk, đối chiếu với tỉ lệ stand thật 4.2–11.0% theo window.
- Vòng 05 theo CYCLE còn có QC giữa — QC độc lập kiểm tra lại vòng 05, không tự approve.

## Trạng thái

- ☐ Not done (mới 4/10 vòng; chưa QC độc lập; chưa đủ bằng chứng cho green_bug_free).
- File vòng này: `vong-04.md`, `vong04-stream_gsr.py`, `vong04-stream.log`, `vong04-gsr-window.json`, `vong04-convert.py`, `vong04-timeline.json`, `vong04-real-passrecv.mjs`, `vong04-real.json`, `vong04-engine-passrecv.ts`, `vong04-engine.log`, `vong04-engine.json`. Engine đã đổi 1 điểm so với vòng 03 (receiver jog trong flight, backup `engine/src/sim.ts.vong04-bak`).
