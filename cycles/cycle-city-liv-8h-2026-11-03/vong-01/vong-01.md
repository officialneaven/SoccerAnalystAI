# Vòng 01 — Goal window t=3576–3720 (bàn City t≈3586 + kickoff → Liverpool BUILD-UP)

- Nguồn: video City–Liverpool, dossier vòng 1 (`analysis/learning-full-match-city-liv.md`), frames `videos/learning-city-liv/goal-pin-t3585.jpg`, `goal-pin-t3587.jpg`, `goal-window-t3720.jpg` (con tự xem lại 3 frame này trong vòng 1).
- Luật ghi: thời gian video (không có scorebug/đồng hồ); cặp state luôn khác nhau; restart → BUILD-UP trước; chỉ ghi điều thấy trong frame.

## Diễn biến theo giây video

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 3576–3584 | City mang bóng từ biên trái vòng cấm vào mép vòng cấm; GK Liverpool (áo vàng) đứng set trong cầu môn | Dossier |
| 3585 | Người sút City ở mép vòng cấm, 1 hậu vệ đỏ áp sát (xem frame t3585: hậu vệ đỏ ở phía trái-ngang người sút, cách ~2–3m ước lượng từ frame, không có hậu vệ thứ hai bọc lót trong frame) | Dossier + con xem frame |
| 3586 | Sút | Dossier |
| 3587 | Bóng trong cầu môn (con xem frame t3587: khung thành + GK vàng + cầu thủ hội về phía cầu môn; ở 360p con không tự phân giải rõ quả bóng trong lưới nên mốc này giữ theo dossier, không tự nhận frame-proven) | Dossier |
| 3590–3610 | Ăn mừng xoay quanh Haaland (số 9 + Revolut ở t=3610) | Dossier |
| 3630 | Bóng lăn lại giữa sân (kickoff sau bàn thua) | Dossier |
| 3720 | Liverpool triển khai (con xem frame t3720: hai đội dàn đều khu giữa sân; ở 360p con không tự phân giải rõ người cầm bóng là áo đỏ hay áo xanh nhạt trong still này nên identity người cầm bóng giữ theo dossier là Liverpool, không tự nhận xác minh độc lập) | Dossier + con xem frame |

## Cặp state từng lát cắt

- **Lúc sút (3585–3586): (City FINAL-THIRD PENETRATION, Liverpool GOAL-SIDE REACTION).** City: bóng đi thẳng vào cầu môn (penetration, khác probing ở W2 — bóng thăm dò ngang, chưa xuyên). Liverpool: 1 hậu vệ áp sát + GK set trong cầu môn; cầu thủ Liverpool còn lại ngoài frame = UNKNOWN (không suy).
- **Sau kickoff (3630→3720): (Liverpool BUILD-UP, City UNKNOWN-từ-frame-này).** Liverpool BUILD-UP theo luật restart (ném biên/phát bóng/kickoff → BUILD-UP trước). State của City ở 3720: dossier không ghi; frame still t3720 của con không đủ để gán state cho City (không thấy presser nào trong 5m của người cầm bóng trong still, nhưng 1 still không đủ kết luận containment hay press) → ghi UNKNOWN, chuyển sang pass 2 (P2-2: xem clip liên tục 3630–3720 mới gán được state City).
- **Không có cặp trùng** trong các lát cắt đã xem — ủng hộ luật phase (L7).

## Kết luận vòng 1

1. Bàn này khớp mẫu L15: người sút chỉ đối mặt ≤1 presser trực tiếp trong frame sút + không có bọc lót thứ hai trong frame. Rest defence (hậu vệ thứ hai) không về kịp trong frame — câu hỏi cho engine: thời gian bọc lót về tới vùng sút có đủ nhanh không (xem § bổ sung ở vong-01-params.md).
2. GK dive KHÔNG QUAN SÁT ĐƯỢC ở sampling 1 giây (L6): GK đứng set ở 3584–3585, bóng trong lưới ở 3587 — dive có thể xảy ra giữa 2 frame. Muốn học GK dive phải xem clip liên tục quanh cú sút (pass 2 hoặc clip riêng), không dùng frame rời.
3. Shape từ broadcast chỉ đếm được cầu thủ VISIBLE (L8): vòng này không dùng số đếm broadcast làm formation; formation chỉ tin cậy khi đủ 22 vị trí (tracking).
4. Scorer: Haaland, độ tin cậy CAO (celebration focus #9), KHÔNG frame-proven (số áo người sút ở frame sút không đọc được). Giữ nguyên, không nâng cấp thành proven.
