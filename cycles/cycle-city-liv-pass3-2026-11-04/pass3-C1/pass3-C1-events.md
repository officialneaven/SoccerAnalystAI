# Pass 3 – C1: Events (1 dòng/event)

- Định dạng: `t_video | event | class/flag/thông số`. Flag file 54 chỉ ghi khi có kỳ vọng kèm theo
  (expectation + outcome ≥ expectation); không có kỳ vọng thì flag = BLANK — ở đây mọi flag đều BLANK
  vì video không cho expectation/xG/xGoT/denominator nào.
- Class file 61 chỉ ghi ở mức ứng viên khi đường chuyền chưa phân giải chắc; class chốt = BLANK nếu
  chưa quan sát được đường chuyền đó. Không có event nào ở đây được ghi class chốt.
- Tỉ số/phút trận = UNKNOWN ở mọi event.

## BÀN 2 (hg2)

| t_video | Event | Class / flag / thông số |
|---|---|---|
| 2802.0–2803.8 (hg2 f01–f10) | City biên phải giữ bóng dọc biên phải, hậu vệ đỏ kèm goal-side | class: BLANK (từng đường chuyền không phân giải); flag: BLANK; presser kèm: có (định tính, không đếm L15) |
| 2804.0–2805.0 (hg2 f11–f16) | City biên phải tới sát biên ngang vòng cấm phải; GK set thấp rồi đứng lại | class: BLANK; flag: BLANK; GK dive: không (set thấp ≠ dive) |
| 2805.2–2806.0 (hg2 f17–f20) | Cầu thủ City trung tâm xuất hiện trước cầu môn, tư thế thấp/di chuyển | class: BLANK (đường vào từ biên: ứng viên FINAL-THIRD, subtype into-box/cross-ứng-viên — xem pass3-C1.md §1.2); flag: BLANK; shot-contact: BLANK |
| 2806.0–2806.6 (hg2 f21–f24) | Play trong vòng cấm, GK đứng/set, không dive, không bóng trong lưới ở frame rộng | class: BLANK; flag: BLANK; GK dive: chưa quan sát |
| 2806.6–2806.8 (khoảng cắt) | Cắt từ live rộng sang cận cảnh ăn mừng | class: —; flag: BLANK; shot-frame: BLANK (cú sút, nếu có, nằm trong khoảng này hoặc không phân giải được trước đó) |
| 2806.8+ (hg2 f25–f30) | Ăn mừng bàn thắng City (cầu thủ tóc vàng buộc đuôi ngựa; lưng áo "9" theo P2-5) | outcome: GOAL (City); scorer: HIGH-theo-ăn-mừng, CHƯA frame-proven; flag: BLANK |
| 2802.0–2806.6 (toàn hg2 live) | L15 tại thời điểm sút (presser trực tiếp + (a) goal-side + (b) lane cover) | presser: BLANK; (a): BLANK; (b): BLANK; L15: BLANK (không có shot-frame) |

## BÀN 3 (hg3)

| t_video | Event | Class / flag / thông số |
|---|---|---|
| 3149.0–3149.8 (hg3 f01–f05) | City biên trái giữ bóng, tiến vào khu vực vòng cấm Liverpool | class: BLANK (từng đường chuyền không phân giải); flag: BLANK |
| 3150.0–3151.2 (hg3 f06–f12) | Play vào tới cầu môn trái; GK thấp người (f10); chấm trắng nhỏ trong khu vực lưới (crop f11) không phân giải chắc là bóng | class: BLANK (đợt biên trái → cầu môn: ứng viên FINAL-THIRD, subtype into-box/cross-ứng-viên — xem pass3-C1.md §2.3); flag: BLANK; ball-in-net: BLANK (chấm f11 không đủ chuẩn, play tiếp tục sau đó) |
| 3151.4–3152.2 (hg3 f13–f17) | Tranh chấp trung tâm vòng cung City–Liverpool; rồi cầu thủ City ở mép vòng cấm đối mặt cầu môn (f17, ứng viên tư thế sút) | class: BLANK; flag: BLANK; outcome tranh chấp: BLANK; shot-contact: BLANK |
| 3152.4–3153.2 (hg3 f18–f22) | Play trong vòng cấm, GK đứng giơ tay, không dive, không nằm, không bóng trong lưới ở frame rộng; hậu vệ đỏ giơ tay (f21–f22, lý do BLANK) | class: BLANK; flag: BLANK; GK dive: chưa quan sát |
| 3153.2–3153.4 (khoảng cắt) | Cắt từ live rộng sang cận cảnh ăn mừng | class: —; flag: BLANK; shot-frame: BLANK |
| 3153.4+ (hg3 f23–f30) | Ăn mừng bàn thắng City (số "42" trên quần ở f23) | outcome: GOAL (City); scorer: HIGH-theo-ăn-mừng (#42 SEMENYO), CHƯA frame-proven; flag: BLANK |
| 3149.0–3153.2 (toàn hg3 live) | L15 tại thời điểm sút (presser trực tiếp + (a) goal-side + (b) lane cover) | presser: BLANK; (a): BLANK; (b): BLANK; L15: BLANK (không có shot-frame; "0 cover ở frame bóng bay" của vòng 04 chưa được 5fps xác nhận) |
| 3151.0–3151.2 (hg3 f11–f12) | Phân xử chấm trắng trong lưới (đối chiếu vòng 04 f0012/f0013) | kết luận: KHÔNG phải bằng chứng bóng trong lưới của bàn 3 (không phân giải chắc + play tiếp tục tới 3153.2); flag: BLANK |

## TỔNG HỢP ĐẾM (chỉ đếm điều đã chứng minh)

| Chỉ số | Bàn 2 | Bàn 3 |
|---|---|---|
| Shot-frame đã chứng minh | 0 | 0 |
| Frame bóng bay đã chứng minh | 0 | 0 |
| Frame bóng trong lưới (live rộng) đã chứng minh | 0 | 0 |
| GK dive đã chứng minh trong cửa sổ | 0 | 0 |
| Tắc bóng thắng / chặn sút đo được | 0 / 0 | 0 / 0 |
| Bàn thắng (outcome, qua ăn mừng) | 1 | 1 |
| Scorer frame-proven | 0 | 0 |
| Flag file 54 đã ghi | 0 (toàn BLANK) | 0 (toàn BLANK) |
