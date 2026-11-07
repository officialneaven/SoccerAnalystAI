# INDEX — Cycle pass 2 Man City vs Liverpool (2026-11-03)

- File chốt: `CLOSING-pass2.md` (2026-11-03 ~21:37, viết theo QUY TẮC DỪNG sau khi cả 4 hạng mục xong; cron đã tắt). Cycle vẫn ☐ Not done cho vòng lặp đầy đủ (chưa LAP-10X, chưa audit theo vòng, chưa QC độc lập).
- Kế hoạch: `CYCLE.md` (thứ tự P2-2 → P2-3 → P2-4 → P2-5 → CLOSING-pass2.md).

## Hạng mục đã xong

| Hạng mục | Thư mục | File | Ghi chú |
|---|---|---|---|
| P2-2 — Liverpool BUILD-UP sau khi thủng lưới | `pass2-P2-2/` | 4 .md + 276 .jpg (273 frame 1fps + 3 sheet) = 280 file | Làm bởi subagent 2026-11-03 ~18:36. Kickoff sau cả 3 bàn đều BLANK (replay/ăn mừng phủ kín); build-up sau bàn 3 không quan sát được chuỗi nào trong 90s; gói 3200–3218 là replay bàn 3 (tin cậy cao, không tuyệt đối). |
| P2-3 — Rest defence City qua 4 bàn + peak 1380/2180/4030 | `pass2-P2-3/` | 4 .md + 330 .jpg (323 frame 1fps + 7 sheet) = 334 file | Làm bởi subagent 2026-11-03 ~19:29 (kiểm chứng trên disk cùng vòng). Cả 3 peak đều KHÔNG phải cú sút đã chứng minh (1380: presence + thẻ vàng, người nhận UNKNOWN; 2180: presence + dừng trận; 4030: ứng viên sút/cứu chưa phân xử ở f4028 → chuyển P2-5); crowd-noise peak ≠ chance/sút, 0 cú sút mới cho mẫu GK save-prob → base 0.69 chưa có cơ sở đổi. Rest defence City tại thời điểm sút cả 4 bàn đều BLANK (camera crop vào final-third ~5–15s cuối mỗi pha, màn chắn sau bóng ngoài frame); lát cắt đo chặt duy nhất là peak 1380 (RD-(a) ~3–4, RD-(b) ~2–3, mức presence không phải shot-instant). Câu hỏi mới chuyển ba/P2-5: cửa sổ bàn 1 mở đầu bằng tình huống bóng chết (f2256–2262) — bàn 1 có tính là "bàn từ bóng chết" không. |
| P2-4 — Catalog pressing trigger | `pass2-P2-4/` | 4 .md + 118 .jpg (109 frame 1fps + 9 sheet) = 122 file | Làm bởi subagent 2026-11-03 ~20:40 (kiểm chứng trên disk cùng vòng). Catalog: 3 loại có ngưỡng đếm (T1 single-side approach 1 episode f1500–f1502; T2 back-pressure pursuit 1 episode ≥5 frame f2398–f2402; T3 goal-side approach 3 episode f904–f905/f638/f4712) + 3 loại thiếu ca (T4 transition chase đủ chuẩn 0, chỉ 1 ứng viên f3004–f3005; T5 coordinated/clamp 0 ca; T6 press-out/swarm 0 trong 90 frame rộng) + 3 loại trừ (N1 gesture, N2 presence, N3 crowd peak). Phát hiện chính: catalog này là catalog HÀNH VI, chưa phải catalog NGUYÊN NHÂN — nguyên nhân trigger = chưa quan sát cho mọi loại; engine sinh T5/T6 như phản ứng mặc định là sinh hành vi ngoài mẫu trận này. File chiến thuật P2-4 CHƯA CÓ trong tactics/ (chỉ có file P2-2) nên chưa đối chiếu được với phía chiến thuật. |
| P2-5 — Set-piece routine + GK dive/save bằng clip liên tục | `pass2-P2-5/` | 4 .md + 664 .jpg (400 frame 2fps + 160 frame 5fps + 70 crop cầu môn + 34 sheet) = 668 file | Làm bởi cron hourly 2026-11-03 ~21:22–22:00. Đáp án câu hỏi P2-3: bàn 1 KHÔNG phải bàn đá phạt trực tiếp/phạt góc đã chứng minh — là bàn sau restart bóng chết với thực thi BLANK (cận cảnh phủ 2266–2278), tag POST-DEAD-BALL-UNKNOWN. GK dive đã xác nhận 2 ca bằng clip 5fps + crop: bàn 1 dive thất bại (≈2283.6, bàn vẫn vào) và peak 4030 dive (≈4027.4–4029.4, KHÔNG bàn thắng nhưng save vẫn CHƯA XÁC NHẬN — sút cũng chưa xác nhận, bóng sau dive BLANK); dive ở bàn 2/3/4 = chưa quan sát, không phải "không dive". Phạt góc: 0 quả trong 5 cửa sổ; ném biên: 1 quả (Liverpool #6, giữ bóng trên đầu ≥11.5s, bàn 2 cách ném ≈20s, không phải bàn ném biên); restart bàn 1 giữ bóng ≥7s. File chiến thuật P2-5 CHƯA CÓ trong tactics/ (chỉ có file P2-2) nên chưa đối chiếu được với phía chiến thuật. |

## Hạng mục còn lại

- Không còn hạng mục nào. CLOSING-pass2.md đã viết; cron hourly đã tắt sau file chốt.

## Đếm file thật (find, lúc P2-2 xong)

- Tổng cycle dir: 280 file (4 .md + 276 .jpg) — chỉ tính pass2-P2-2; chưa có file tactics nào trong cycle này.
- Cập nhật lúc P2-3 xong (2026-11-03 ~19:30): pass2-P2-3 = 334 file (4 .md + 330 .jpg); tổng hai hạng mục = 614 file + CYCLE.md/INDEX.md + tactics/ (tactics-pass2-P2-2: 3 .md + 3 .jpg + frames-pass2-P2-2). Đếm bằng find trong từng thư mục.
- Cập nhật lúc P2-4 xong (2026-11-03 ~20:40): pass2-P2-4 = 122 file (4 .md + 118 .jpg: 109 frame 1fps + 9 sheet); tổng ba hạng mục = 736 file; tổng toàn cycle dir lúc này = 1134 file (đếm bằng find, gồm CYCLE.md/INDEX.md + tactics/ + frames-pass2-P2-2).
- Cập nhật lúc P2-5 xong (2026-11-03 ~22:00): pass2-P2-5 = 668 file (4 .md + 664 .jpg: 400 frame 2fps + 160 frame 5fps + 70 crop cầu môn + 34 sheet); tổng bốn hạng mục = 1404 file; tổng toàn cycle dir lúc này = 1802 file (đếm bằng find, gồm CYCLE.md/INDEX.md + tactics/ 396 file).
