# Pass 3 — C3: Events — W7 5100–5110

- 1 dòng/event. Class file 61 chỉ ghi khi có một đường chuyền cụ thể đã chứng minh được; flag file 54 chỉ ghi khi có kỳ vọng (expectation) kèm theo — không có kỳ vọng thì flag = BLANK, không bịa cờ.
- Thời gian là thời gian video, danh nghĩa (dung sai fast seek ±1–3s; thứ tự tương đối giữ nguyên).
- Tỉ số UNKNOWN, phút trận UNKNOWN.

| # | Thời gian (danh nghĩa) | Event | Đội / actor | Vùng bóng | Class file 61 | Flag file 54 | Thông số quan sát được |
|---|---|---|---|---|---|---|---|
| E1 | 5100.0–5101.0 | Cụm bóng ở quanh vòng cấm City; Liverpool áp sát, City goal-side quanh mép vòng cấm | Liverpool + City (shape hai đội) | Final-third (vòng cấm City ở góc phải-trên frame) | BLANK — không có đường chuyền cụ thể nào chứng minh được ở 360p | BLANK — không có kỳ vọng ghi kèm | Vòng cấm còn trong frame ở f_0001–f_0003; 0 cú sút, 0 bóng vào sâu vòng cấm đo chắc được |
| E2 | 5101.0–5101.5 | Vùng bóng rời final-third: frame cuối còn vòng cấm → frame đầu không còn vòng cấm | BLANK (người thực hiện lần chạm đưa bóng ra = không xác định) | Final-third → giữa sân (chuyển tiếp) | BLANK — lần chạm/chuyền gây ra di chuyển này không đọc chắc được | BLANK | Khoảng switch vùng bóng duy nhất có bằng chứng hình ảnh trong cửa sổ |
| E3 | 5102.0–5102.5 | Trọng tài áo đen giang một tay ngang giữa cụm bóng | Trọng tài (không phải cầu thủ) | Giữa sân | BLANK — không phải chuyền | BLANK — ý nghĩa tín hiệu UNKNOWN | Crop `crop_mid_f_0005.jpg`, `crop_mid_f_0006.jpg`; KHÔNG đếm là gesture cầu thủ; không có restart tiếp theo |
| E4 | 5102.0–5109.4 | Hai đội giữ shape quanh vòng tròn giữa sân, đi bộ/chạy chậm, không sprint press, không sút, không vào vòng cấm | Liverpool + City | Giữa sân (vòng tròn giữa sân) | BLANK — không ghi chuyền cụ thể nào | BLANK — không có expectation cho shape giữ | Mọi frame 2fps f_0005–f_0019 đều là giữa sân; 0 pressing episode ở frame mẫu |
| E5 | 5109.6–5110.2 (giang từ ~5109.0–5109.4, hạ xong trước 5110.6–5110.8) | GESTURE: cầu thủ City mép phải frame giang hai tay ngang, giữ rồi hạ | City, off-ball, số áo không đọc được (card C3-P1) | Giữa sân (actor xa cụm bóng; cụm bóng quanh vòng tròn giữa sân) | BLANK — gesture không phải chuyền | BLANK — gesture KHÔNG phải pressing trigger theo quy tắc đã chốt; không gắn cờ kỳ vọng nào | Frame chốt g_0011 (5110.0) + crop; giữ ~0.6–1.0s ở mức rõ nhất |
| E6 | 5110.6–5111.8 | Sau gesture: không có press, cụm giữ shape quanh giữa sân | Liverpool + City | Giữa sân | BLANK | BLANK — bằng chứng âm cho "gesture không trigger press", không phải một cờ kỳ vọng | g_0014–g_0020: khoảng cách không thu hẹp đột ngột, 0 tắc bóng, 0 sút |
| E7 | Toàn cửa sổ 5100–5110 | KHÔNG có restart (ném biên/phạt góc/phạt/phát bóng) | BLANK | — | BLANK | BLANK | Camera liên tục, không có set-piece setup; luật restart → BUILD-UP không kích hoạt |

## Ghi chú chống bịa

- Không có event chuyền/sút/tắc bóng/phạm lỗi nào được ghi trong cửa sổ này vì không có lần chạm cụ thể nào đọc chắc được ở 640×360. Ghi một event chuyền với class circulation/build-up/progression ở đây sẽ là bịa — để BLANK theo file 62 (thiếu = BLANK, không phải 0/proxy).
- E4/E6 là event shape (spell), không phải event chạm bóng — không được đếm chúng như pressing episode hay chuyền.
