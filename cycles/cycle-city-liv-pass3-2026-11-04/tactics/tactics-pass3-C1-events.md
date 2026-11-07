☐ Not done — góc chiến thuật của hạng mục pass 3 C1 (events), chưa LAP-10X, chưa audit theo vòng, chưa QC độc lập, không ghi green_bug_free.

# Tactics pass 3 — C1: Events (góc chiến thuật)

- Phạm vi: CHỈ chiến thuật, đọc lại event hệ thống C1 (`pass3-C1-events.md`). KHÔNG sửa engine, KHÔNG sửa UI, KHÔNG làm thay phần thông số.
- Định dạng: `t_video | event quan sát được | đọc chiến thuật`. Class file 61 chỉ ghi ở mức ứng viên khi đường chuyền chưa phân giải chắc; class chốt = BLANK nếu chưa quan sát được đường chuyền đó. Flag file 54 chỉ ghi khi có kỳ vọng kèm theo (expectation + outcome ≥ expectation); không có kỳ vọng thì flag = BLANK — ở đây mọi flag đều BLANK vì video không cho expectation/xG/xGoT/denominator nào.
- Tỉ số/phút trận = UNKNOWN ở mọi event. Cutaway và ăn mừng cận cảnh loại ra khỏi state live; chỉ outcome bàn thắng (qua ăn mừng) được ghi, không suy ngược shooter từ ăn mừng.
- Đọc chiến thuật ở đây nghĩa là: lãnh thổ + shape + vai trò quan sát được, và ranh giới "không kết luận được gì thêm" — không phải đếm số mới.

## BÀN 2 (hg2, City tấn công cầu môn phải-trên)

| t_video | Event quan sát được | Đọc chiến thuật |
|---|---|---|
| 2802.0–2803.8 (hg2 f01–f10) | City biên phải giữ bóng dọc biên phải, hậu vệ đỏ kèm goal-side | Tấn công biên final-third, đã ở vùng nguy hiểm ngay từ đầu cửa sổ. Hậu vệ kèm theo kiểu goal-side (chặn đường vào trong), không lao vào tắc sớm. Class từng đường chuyền: BLANK; flag: BLANK |
| 2804.0–2805.0 (hg2 f11–f16) | City biên phải tới sát biên ngang vòng cấm phải; GK set thấp rồi đứng lại | Carrier kéo tới biên ngang — điểm vào trong hẹp nhất, buộc đường tiếp theo phải là bóng vào trước cầu môn. GK set thấp rồi đứng lại là GK giữ cầu môn theo bóng, chưa phải dive. Class: BLANK; flag: BLANK; GK dive: không (set thấp ≠ dive) |
| 2805.2–2806.0 (hg2 f17–f20) | Cầu thủ City trung tâm xuất hiện trước cầu môn, tư thế thấp/di chuyển | Chạy chỗ trung tâm đón bóng biên — mẫu wide-to-central thành hình. Nhưng đường nối từ biên vào (đường chuyền nào, chạm ai) = BLANK, nên chỉ ghi "ứng viên FINAL-THIRD (into-box / cross-ứng-viên)", không chốt class. Shot-contact: BLANK |
| 2806.0–2806.6 (hg2 f21–f24) | Play trong vòng cấm, GK đứng/set, không dive, không bóng trong lưới ở frame rộng | Vòng cấm vẫn đang chơi, chưa có outcome. Đông áo đỏ goal-side ở các frame này là mô tả định tính, KHÔNG đếm thành (a) tại thời điểm sút vì chưa có shot-frame và chưa biết làn sút. Class: BLANK; flag: BLANK |
| 2806.6–2806.8 (khoảng cắt) | Cắt từ live rộng sang cận cảnh ăn mừng | Khoảng 0.2s nuốt mất cú sút (nếu có). Shot-frame: BLANK. Mọi đánh giá phòng thủ tại thời điểm sút đều dừng ở đây |
| 2806.8+ (hg2 f25–f30) | Ăn mừng bàn thắng City (cầu thủ tóc vàng buộc đuôi ngựa; lưng áo "9" theo P2-5) | Outcome: GOAL (City). Scorer: HIGH-theo-ăn-mừng, CHƯA frame-proven. Không suy ngược shooter, không suy ngược đường chuyền cuối từ ăn mừng. Flag: BLANK |
| 2802.0–2806.6 (toàn hg2 live) | L15 tại thời điểm sút | Presser: BLANK; (a): BLANK; (b): BLANK; L15: BLANK (không có shot-frame). Chiến thuật không kết luận Liverpool kèm lỏng hay chặt tại thời điểm sút |

## BÀN 3 (hg3, City tấn công cầu môn trái-trên)

| t_video | Event quan sát được | Đọc chiến thuật |
|---|---|---|
| 3149.0–3149.8 (hg3 f01–f05) | City biên trái giữ bóng, tiến vào khu vực vòng cấm Liverpool | Tấn công biên final-third, biên trái — đối xứng với bàn 2 về mẫu (wide-to-central) nhưng khác biên và khác điểm vào. Class từng đường chuyền: BLANK; flag: BLANK |
| 3150.0–3151.2 (hg3 f06–f12) | Play vào tới cầu môn trái; GK thấp người (f10); chấm trắng nhỏ trong khu vực lưới (crop f11) không phân giải chắc là bóng | Đợt biên trái → cầu môn: ứng viên FINAL-THIRD (into-box / cross-ứng-viên). Chấm f11 KHÔNG ghi là ball-in-net (không phân giải chắc + play tiếp tục sau đó) — đây là bẫy đọc chiến thuật: ghi chấm này thành bàn thắng sớm sẽ làm lệch toàn bộ chuỗi sau đó (tranh chấp f14–f17 sẽ bị đọc thành "sau bàn thắng" trong khi nó vẫn là live trước bàn). Flag: BLANK |
| 3151.4–3152.2 (hg3 f13–f17) | Tranh chấp trung tâm vòng cung City–Liverpool; rồi cầu thủ City ở mép vòng cấm đối mặt cầu môn (f17, ứng viên tư thế sút) | Điểm nghẽn chiến thuật của bàn 3: bóng từ biên vào không đi thẳng tới chân dứt điểm mà dừng ở một pha 1v1 rìa vòng cấm. Outcome tranh chấp: BLANK; shot-contact: BLANK. Không kết luận "City thắng 1v1 rồi ghi bàn" — chỉ kết luận "có 1v1 rìa vòng cấm trước bàn thắng". Class: BLANK; flag: BLANK |
| 3152.4–3153.2 (hg3 f18–f22) | Play trong vòng cấm, GK đứng giơ tay, không dive, không nằm, không bóng trong lưới ở frame rộng; hậu vệ đỏ giơ tay (f21–f22, lý do BLANK) | Vòng cấm vẫn đang chơi, chưa có outcome. GK đứng giơ tay là tư thế, không suy thành tín hiệu hay phản ứng việt vị. Class: BLANK; flag: BLANK; GK dive: chưa quan sát |
| 3153.2–3153.4 (khoảng cắt) | Cắt từ live rộng sang cận cảnh ăn mừng | Khoảng 0.2s nuốt mất cú sút (nếu có). Shot-frame: BLANK |
| 3153.4+ (hg3 f23–f30) | Ăn mừng bàn thắng City (số "42" trên quần ở f23) | Outcome: GOAL (City). Scorer: HIGH-theo-ăn-mừng (#42 SEMENYO), CHƯA frame-proven. Flag: BLANK |
| 3149.0–3153.2 (toàn hg3 live) | L15 tại thời điểm sút | Presser: BLANK; (a): BLANK; (b): BLANK; L15: BLANK (không có shot-frame; "0 cover ở frame bóng bay" của vòng 04 chưa được 5fps xác nhận — xem file chính §1/§5) |
| 3151.0–3151.2 (hg3 f11–f12) | Phân xử chấm trắng trong lưới (đối chiếu vòng 04 f0012/f0013) | Kết luận chiến thuật: KHÔNG phải bằng chứng bóng trong lưới của bàn 3 (không phân giải chắc + play tiếp tục tới 3153.2). Nếu ghi ngược lại, chuỗi chiến thuật sau đó sẽ sai mốc: tranh chấp f14–f17 và play f18–f22 sẽ bị đọc thành diễn biến sau bàn thắng. Flag: BLANK |

## TỔNG HỢP ĐẾM CHIẾN THUẬT (chỉ đếm điều đã chứng minh — khớp bảng đếm hệ thống C1)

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
| Class file 61 đã chốt | 0 (chỉ ứng viên FINAL-THIRD) | 0 (chỉ ứng viên FINAL-THIRD cho đợt biên trái; cú chạm cuối BLANK) |

## Đọc chéo hai bàn — chuỗi chiến thuật so sánh

- Điểm giống: cả hai đều là wide-to-central final-third, carrier biên giữ bóng tới gần cầu môn rồi mới có người trung tâm / play trong vòng cấm, GK set tới sát bàn thắng, hậu vệ goal-side quanh vòng cấm. Không bàn nào có bằng chứng là phản công sau giành bóng trong 5s trước hay bóng chết đã chứng minh.
- Điểm khác: bàn 2 vào từ biên phải tới sát biên ngang rồi mới có người trung tâm trước cầu môn; bàn 3 vào từ biên trái tới cầu môn sớm hơn rồi kẹt ở một pha 1v1 rìa vòng cấm trước khi play vào trong trở lại. Điểm khác này là khác về diễn biến quan sát được, không phải khác về "chiến thuật chủ đạo" — mẫu chỉ 2 bàn, không có baseline pha tấn công không thành bàn để đối chiếu.
- Khoảng giữa hg2 và hg3 (2808–3149) = chưa quan sát trong hạng mục này; không nối hai bàn thành một chuỗi nguyên nhân (không ghi "bàn 2 khiến Liverpool đổi cách phòng thủ ở bàn 3" hay ngược lại).
