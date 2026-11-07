# Vòng 7 — Chẩn đoán calibration (CHỈ ĐO, không đổi behaviour, 2026-11-01)

- Post-D3, 10 seed (42,1–9). Script: calib-diagnose.ts (+ log), calib-decide-count (scratch copy có counter, engine thật không đụng), calib-fk-dist (1 script inline, log riêng).

## 1. Phân rã sút: 39.4/trận = box-decide 26.8 + long 4.3 + FK 6.6 + pen 1.3 + header 0.4

- Theo team: 19.7/team vs target D5 11–14/team → thừa ~6–9/team = box (+4–7) + FK (+~2) + pen (+0.5); long và header ổn.
- Bàn: 33 (1.65/team) vs target 1.25–1.5. Phân rã bàn: open 19, FK 4, pen 8 (0.40/team = 24% tổng bàn, thật ~11%), header 2.
- Save rate khóa: 79.1% (saves 125 / (125 + 33)) — về gần baseline 80.7% sau khi pen giảm từ 23 → 13 (D2 là 68.9% vì pen chaos). KHÔNG cần tuning save riêng; nó sẽ nhích theo pen fix.

## 2. Bí ẩn đã giải: vì sao decide-shots thật (311) gấp đôi ước lượng từ snapshot (147)

- Ước lượng cũ sai ở 2 chỗ, đều đã chứng minh bằng counter trong scratch copy (engine thật không đụng):
  - (a) Decision tick có carrier tới 93% (1682/1800), không phải 58% như tỉ lệ carrier-seconds từ snapshot: flight được launch TẠI decision tick nên 3s sau đó không có carrier, nhưng tới decision tick tiếp theo flight (1–2s) đã resolve xong và có carrier mới. Lấy time-share snapshot làm proxy cho decision-tick presence là sai về cấu trúc.
  - (b) Vị trí carrier tại decision tick skew về trước: box share 23.3% (392/1682) vs 17.3% của carrier-seconds — vì decision tick rơi ngay sau khi chuyền tới (vị trí nhận bóng tiến hơn trung bình).
- Số thật: boxDec 392/trận × 7% ≈ 27 (thực tế 26.8; effective roll 6.84% — tempo skip + noDirectShot giải thích phần thiếu); longDec 215 × 2% = 4.3 (thực tế 43/10, khớp tuyệt đối). Shot events = launches đúng 1–1 (268+43+13+66+4 = 394).
- Bài học: KHÔNG bao giờ ước lượng số decision từ snapshot time-share — phải đếm decision trực tiếp. Giả thuyết "range-entry" như con khung trước đây (carrier-seconds → decision) là sai khung, dù kết luận "carrier vào box nhiều" vẫn đúng theo nghĩa decision-tick.

## 3. FK thừa: 66 sút từ 189 FK event; 79 foul trong 30m (48% tổng foul)

- FK sút theo khoảng cách: 0–5m: 17, 5–10: 4, 10–15: 11, 15–20: 11, 20–25: 5, 25–30: 18. Cắt ngưỡng sút FK 30m → 22m chỉ bớt 19 sút (còn 47 = 4.7/trận, vẫn cao so với thật ~1.5–2). Ngưỡng KHÔNG phải root.
- Foul theo khoảng cách tới cầu môn fouler (carrier-based): <18m: 53, 18–25: 9, 25–30: 17, >30: 87. Foul cụm ở 2 đầu: trong box (53) và sâu (87), giữa hiếm (26).

## 4. Pen thừa: box foul 5.3/trận × roll 25% = 1.3 pen/trận

- Implied box→pen từ đo: 13/53 = 24.5% ≈ roll code 25% (code dùng vị trí fouler, đo dùng vị trí carrier — lệch biên nhỏ, không đổi kết luận).
- Kết luận quan trọng: **ĐỪNG đụng roll 25%.** Nếu box foul về mức thật (~1.2/trận) thì cùng roll 25% đã cho ~0.3 pen/trận đúng thật. Vấn đề là box foul 5.3/trận, không phải roll.
- Hệ quả kèm: 75% box foul còn lại thành FK, trong đó có 17 cú FK sút từ 0–5m — phi bóng đá (foul sát cầu môn phải là pen, không phải FK sút 2m). Cùng một root với pen.

## 5. Root chung duy nhất: hậu vệ phạm lỗi quá nhiều gần cầu môn nhà

- Cơ chế hiện tại: failed tackle → 15% thành foul, không có deterrence theo vị trí. Tackle volume trong box cao + 15% phẳng = 5.3 box foul/trận → pen 1.3 + FK sút ~3.5 từ box foul → nhà máy sút set-piece. Đồng thời box decisions 392/trận (carrier vào box ở 23% decision tick) nuôi box shots 26.8.
- Hướng tuning (vòng 8, CHƯA làm): (i) cơ chế caution trong box: giảm tỉ lệ foul (và/hoặc tỉ lệ tackle) khi pha bóng ở trong box/vùng sút — deterrence kiểu bóng đá thật, thay vì chỉnh roll; (ii) box-shot roll 7% → ~5% (cân chung với (i) để bàn về target, vì cắt sút cũng cắt bàn: open goals 19 → ~14 + pen goals 8 → ~4 ≈ tổng ~24–28); (iii) đo lại toàn bộ rồi mới kết luận. KHÔNG đụng: roll pen 25%, ngưỡng FK 30m (một mình), save rate, accuracy/GK riêng lẻ (cấm tuning đơn lẻ đã ghi từ diagnostic).

## Quan sát phụ (không phải driver calibration)

- Snapshot có thể double-push ở tick bội 30 (event-site snapshot + main-loop snapshot cùng tick) — phồng ~2% số frame timeline, không ảnh hưởng số engine. Ghi backlog viewer/exporter, không sửa trong vòng calibration.
- Comment intent cũ + ngưỡng 37/73 + comment types.ts + comment ban D3 ("9 outfield") vẫn chờ batch sửa comment sau — gộp vào lần sửa code tuning đầu tiên.
- FK detail ghi khoảng cách làm tròn mét ("free kick from Xm") nên bucket ±1m, không đổi kết luận.
