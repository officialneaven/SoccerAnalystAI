# Vòng 10 — Xem video mới + tổng kết 10 lần + 1 trận full sau cải thiện (2026-11-03 sáng)

## 1. Xem video mới (MU–Bournemouth, phút 20–30, chưa phân tích sâu trước đây)

- Phương pháp RMS-first (AGENTS.md): decode audio đoạn video 1476–2076s ra PCM mono 16kHz (`vong10-mu-bou-min20-30.pcm`), RMS từng giây → cửa sổ 10s/30s.
- Peak 10s: video 1576s (trận 21:40, rms 2217) và đoạn 1776–1896s (trận 25:00–26:40, rms 1499–1871). Đã kiểm chứng bằng frame — **peak 21:40 KHÔNG phải bàn thắng**: frame 21:42–21:50 cho thấy tranh chấp giữa sân (Bournemouth #5 giữ bóng, MU #8 áp sát sau lưng + 1 đỏ tiếp cận) rồi cắt sang trọng tài (cutaway, không phải dữ liệu trận đấu). Peak = duel + stoppage, chưa xác minh là cơ hội.
- Frame 25:04–25:09: Bournemouth triển khai từ sân nhà, 1 cầu thủ trắng xoạc bóng giữa sân, MU đỏ pressing quanh; 5s sau bóng đã lên gần vòng cấm MU. Tất cả cầu thủ ngoài sân trong các frame đều ở tư thế đang chạy (chân dang, đang sải bước) — **không thấy ai đứng yên chân chụm trong open play**.
- Quan sát video vòng 10 (chỉ ghi điều thấy trong frame, không suy diễn chuyển động):
  - V1: Cầu thủ thật gần như không đứng yên khi bóng sống (khớp số GSR: đứng yên 7.5% tích lũy).
  - V2: Pressing thật kèm sát ngay (1 presser trực tiếp + 1 tiếp cận ở 21:46) — khác engine (chỉ 9.6% lúc nhận có đối thủ <3m).
  - V3: Cả khối đội dịch chuyển theo phía bóng (frame 25:04: khối Bournemouth dồn phía bóng).
  - V4: Cutaway (trọng tài, cận mặt cầu thủ) không mang dữ liệu trận đấu — đã loại khỏi phân tích.
- Frame: `vong10-frames/f-{1578,1582,1586,1780,1785,1790,1880}.jpg`.

## 2. Engine sau cải thiện — đo lại 10 seeds (42,1–9), trạng thái = vòng 08

Thay đổi giữ lại qua đêm: vòng 03 (GK không roll dribble-only) + vòng 04 (jog cho người nhận trong flight) + vòng 08 (tiền vệ đội giữ bóng dịch target theo carrier 25%/cap 6m). Vòng 02/06/09 đã revert. Test suite buổi sáng: fail 0, cancelled 0, skipped 0 (dòng pass-count không nằm trong tail output; QC kiểm tra lại con số tuyệt đối).

| Chỉ số / trận | Baseline tiền-cycle (C2b + vòng 01) | Vòng 10 | Mục tiêu D5 | Kết luận |
|---|---|---|---|---|
| Goals | 2.7 | 2.4 | 2.5–3.0 | hơi dưới, trong nhiễu |
| Shots | 25.5 | 25.6 | 22–28 (11–14/đội) | ✓ giữ |
| Pass % | 76.4% | 77.2% | 80–85% | vẫn dưới |
| Locked save rate | 69.3% | 68.8% | ~70–72% | ✓ giữ |
| Fouls / Yellows | 12.5 / 4.4 | 12.7 / 2.9 | ~ / 3–4 | ✓ |
| Offsides | 3.4 | 3.9 | 2–3 | vẫn trên |
| Pens | 0.5 | 0.4 | ~0.3 | ✓ |
| Corners | 1.9 | 1.5 | (không đặt) | thấp, ghi nhận, không đuổi |
| **Đứng yên (stand)** | **45.9%** | **45.0%** | ~7.5% thật | **chưa đóng, chỉ −0.9pp** |
| **Người nhận tĩnh (recvDisp <1m)** | **60.1%** | **59.4%** | 17.1% thật (6/35) | **chưa đóng, chỉ −0.7pp** |
| recvDisp median | 0m | 0m | 2.3m thật (median, n=31 vòng 07) | **chưa đóng** |
| Nhận bị kèm <3m | 10.0% | 9.6% | — | không đổi |

- Thật tích lũy 9 window (vòng 09): đứng yên 7.5%, người nhận tĩnh 6/35 (17.1%).
- File số: `vong10-engine.json` (script `vong10-engine-final.ts`).

## 3. Một trận sim thực tế sau cải thiện (deliverable)

- Tiêu chí chọn seed (đặt trước khi xem kết quả): goals 2–4 + shots 20–30, gần nhất với (3 bàn, 26 sút). Seed 8 thỏa: 3 bàn, 26 sút, pass 75.4%.
- File: `viewer-3d/timelines/mu-ars-full-seed8.json` (19.291.373 bytes, 5401 frame 1fps, 3900 events, 0 ball-null).
- Kết quả: **MU 2–1 Arsenal** — Šeško 22:21, Saka 66:30, Šeško 82:51.
- Meta exporter đã sửa ngày + trạng thái engine (từ "run 2026-11-02, post-C2b" → "run 2026-11-03, post-cycle-video-compare") trước khi export; không sửa engine src.
- Chưa deploy lên Cloudflare (link cũ vẫn là seed 3 post-C2b) — deploy bản mới cần ba quyết.

## 4. Kết luận vòng 10 — nói thẳng

- LAP-10X: 10/10 vòng đã có file (vòng 01–10). Headline calibration GIỮ ĐƯỢC qua đêm (goals/shots/save/pass không vỡ).
- **Gap ba chỉ ra (đứng yên + nhận bóng tĩnh) CHƯA ĐÓNG.** 4 giả thuyết đã thử và loại: jog cho người nhận (hiệu ứng nhỏ), guard GK (vướng oracle test, không phải cơ chế), dịch target tiền vệ (hiệu ứng nhỏ), dịch target tiền đạo (phá restarts → revert).
- Gốc còn lại, đã xác định nhưng chưa sửa: hệ anchor-target — target của người nhận và đồng đội là điểm tĩnh, nên cầu thủ đứng chờ thay vì chạy chỗ. Sửa đúng cần thiết kế target di chuyển / chạy đón bóng (theo V1–V3 video), không phải vặn thêm tham số.
- Đề xuất bước tiếp (CHƯA làm, chờ ba quyết): thiết kế off-ball runs — người nhận chạy đón bóng theo lead point + đồng đội dịch khối theo bóng — rồi mới đo lại. Không tự mở cycle mới.

## 5. QC độc lập cuối — PASS (2026-11-03 sáng, subagent QC verify-only)

- Test suite chạy lại: **87 pass, 0 fail, 2 suites, exit 0** (lấp đúng chỗ trống pass-count mà báo cáo vòng 10 tự thừa nhận).
- Tất cả số headline §2 tính lại từ vong10-engine.json đều khớp (goals 2.4, shots 25.6, pass 77.23%, save 68.83%, stand 0.45, tĩnh 0.594, median 0, kèm 0.096).
- File trận seed 8 khớp toàn bộ (5401 frame, 3900 events, 0 ball-null, 2-1, 3 bàn đúng giờ); seed 8 là seed duy nhất có khoảng cách 0 tới tiêu chí (3 bàn, 26 sút).
- Spot-check frame f-1582/f-1780: V2, V3, V1 đúng, không phóng đại.
- Số thật tích lũy tính lại độc lập: 35 chuyền, tĩnh 6 → 17.1%; stand gia quyền 7.47% → 7.5% ✓.
- 3 finding minor đã sửa (không cần đo lại): F1 — tiêu đề cột baseline sửa thành "Baseline tiền-cycle (C2b + vòng 01)" vì vong-01 không có goals/shots/thẻ; F2 — baseline yellows 4.0 (giá trị post-D3) sửa thành 4.4 (C2b yellow-shown 44/10); F3 — mục tiêu shots sửa thành 22–28/trận (11–14/đội) thay vì "~25.5".

## 6. Còn mở sau cycle

- QC cuối (đang chạy, subagent độc lập) + QC giữa (chưa thực hiện).
- Câu hỏi oracle GK (vòng 06/07): test hẹp, không phải lỗi cơ chế — chờ QC xác nhận.
- Pass% 77.2% vs 80–85%; offsides 3.9 vs 2–3; corners 1.5/trận thấp.
- Drive `.instruction` chưa đọc lại trong cycle này (cờ mở từ đầu).
- Trạng thái cycle: ☐ Not done (QC cuối PASS nhưng QC giữa chưa thực hiện — không ghi green_bug_free khi còn mục mở).
