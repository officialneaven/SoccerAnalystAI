# Pass 3 — C5: Events (3676–3720)

- 1 dòng/event. Class chuyền (file 61) và flag (file 54) chỉ ghi khi có đủ bằng chứng;
  thiếu kỳ vọng kèm theo hoặc thiếu start/end thì ghi BLANK, không tự gán.
- Không có event bàn thắng, sút, hay chuyền hoàn chỉnh nào phân giải được trong cửa sổ này ở 360p.
- Tỉ số chung cuộc UNKNOWN, phút trận UNKNOWN.

| # | Thời gian video (danh nghĩa, ±1s) | Event (chỉ điều thấy) | Class / Flag / Thông số |
|---|---|---|---|
| E01 | 3676,0 | Cửa sổ mở ra trong pha final-third: vòng tròn giữa sân ở mép trái frame, vòng cấm phải ở mép phải; đỏ dàn cao, xanh nhạt goal-side | Class chuyền: BLANK (không có đường chuyền nào phân giải được start/end). Flag: BLANK (không có kỳ vọng kèm theo) |
| E02 | 3679,5–3683,5 | Cầu môn phía phải vào frame (góc trên-phải); play vẫn ở final-third, đỏ tiếp tục dàn cao | Class: BLANK. Flag: BLANK. Vùng bóng: final-third / rìa vòng cấm phải (cầu môn phải) |
| E03 | 3687,5 | **Bóng lỏng phân giải được**: chấm bóng trắng trong khoảng trống giữa một áo đỏ và một áo xanh nhạt ở khu vực arc, không ở chân cầu thủ nào; một áo xanh nhạt ở tư thế thấp gần bóng | Class: BLANK (không phân giải được đây là đường chuyền đang bay, bóng bật ra sau tranh chấp, hay bóng lỏng — không gán). Flag: BLANK. Bóng: CÓ phân giải (vị trí: arc / rìa vòng cấm phải) |
| E04 | 3690,5–3694,8 | Cụm cầu thủ hai đội trong/vanh vòng cấm phải; GK xanh lá ở vạch cầu môn phải; không thấy bóng trong lưới, không thấy ăn mừng trên sân, không thấy dive của GK | Class: BLANK. Flag: BLANK. Outcome cuối pha: BLANK (pha bị cắt trước khi outcome quan sát được) |
| E05 | 3694,8 → 3695,0 | **Cắt broadcast**: frame live cuối (cutout_010, 3694,8) → frame khán đài đầu (cutout_011, 3695,0) | Không phải event bóng đá, không gán class/flag. Live state sau điểm này = BLANK |
| E06 | 3695,0–3711,8 | Cutaway khán đài liên tục (~17s): khán đài đứng, từ ~3705 có CĐV áo xanh nhạt ôm nhau/giơ tay | Không phải event bóng đá, không gán class/flag, không suy ra bàn thắng hay switch từ khán đài |
| E07 | 3711,8 → 3712,0 | **Trở lại live**: frame khán đài cuối (cutin_010, 3711,8) → frame live đầu (cutin_011, 3712,0), giữa sân, hai đội dàn đều | Không phải switch state quan sát được (chỉ là trở lại live sau cắt); class/flag: BLANK. Vùng bóng: giữa sân (bóng không phân giải chắc) |
| E08 | 3712,0–3722,0 | Live giữa sân liên tục: vòng tròn giữa sân đi từ mép phải sang mép trái frame theo pan camera; không cầu môn, không vòng cấm, không duel sát người, không pressing sprint quan sát được | Class: BLANK (không có đường chuyền nào phân giải được start/end). Flag: BLANK. Vùng bóng: giữa sân |
| E09 | **3720,0** | **Mốc phân xử**: frame end_006 — giữa sân, hai đội dàn đều, không pressing sprint, không duel sát người; bóng không phân giải chắc | Class tại 3720: BLANK. Flag: BLANK. Carrier tại 3720: BLANK. Nhãn phase tại 3720: không chốt trong file này (xem pass3-C5.md §4 — lãnh thổ/shape ủng hộ BUILD-UP hơn PROGRESSION, quyết cuối thuộc về ba) |

## Ghi chú về các event KHÔNG có trong cửa sổ

- Không có kickoff, ném biên, phát bóng, phạt góc, sút, hay bàn thắng nào quan sát được trong
  3676–3720 (kickoff ~3630 nằm trước cửa sổ; restart tiếp theo — nếu có trong lúc cắt — không
  quan sát được).
- Không có event pressing nào đủ chuẩn ghi (không có presser lao ra + thu hẹp khoảng cách đo được
  trong frame; chỉ có "không pressing quan sát được" ở L4).
