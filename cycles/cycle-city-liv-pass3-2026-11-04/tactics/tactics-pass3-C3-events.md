# Chiến thuật pass 3 — C3: Events — W7 5100–5110 (chỉ góc chiến thuật)

- ☐ Not done — chỉ hạng mục chiến thuật C3 của pass 3, chưa qua LAP-10X, chưa qua audit theo vòng, chưa qua QC độc lập, không ghi green_bug_free.
- Nguồn: video `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, KHÔNG scorebug, KHÔNG đồng hồ). Mọi mốc là thời gian video, danh nghĩa (dung sai fast seek ±1–3s; thứ tự tương đối giữ nguyên). Tỉ số chung cuộc UNKNOWN, phút trận UNKNOWN.
- Bằng chứng gốc: `../pass3-C3/pass3-C3-events.md`. Hạng mục tactics này không tách frame mới, không thêm event mới ngoài việc đọc lại các event đó theo góc chiến thuật.
- Quy tắc ghi: 1 dòng/event. Class file 61 chỉ ghi khi có một đường chuyền cụ thể đã chứng minh được; flag file 54 chỉ ghi khi có kỳ vọng (expectation) kèm theo — không có kỳ vọng thì flag = BLANK, không bịa cờ. Thiếu = BLANK, không phải 0/proxy (file 62). Event shape (spell) không được đếm như pressing episode hay đường chuyền.

| # | Thời gian (danh nghĩa) | Event (góc chiến thuật) | Đội / actor | Vùng bóng | Class file 61 | Flag file 54 | Thông số quan sát được |
|---|---|---|---|---|---|---|---|
| E1 | 5100.0–5101.0 | Spell thăm dò / block ở final-third: Liverpool áp sát vòng cấm City, City goal-side quanh mép vòng cấm | Liverpool + City (shape hai đội) | Final-third (vòng cấm City ở góc phải-trên frame) | BLANK — không có đường chuyền cụ thể nào chứng minh được ở 360p | BLANK — không có kỳ vọng ghi kèm | Vòng cấm còn trong frame ở f_0001–f_0003; 0 cú sút, 0 bóng vào sâu vòng cấm đo chắc được |
| E2 | 5101.0–5101.5 | Vùng bóng rời final-third: frame cuối còn vòng cấm → frame đầu không còn vòng cấm. Đây là điểm cắt vùng duy nhất có bằng chứng hình ảnh trong cửa sổ | BLANK (người thực hiện lần chạm đưa bóng ra = không xác định) | Final-third → giữa sân (chuyển tiếp) | BLANK — lần chạm/chuyền gây ra không đọc chắc được | BLANK | Khoảng switch vùng bóng; lý do switch = BLANK (lần chạm không đọc chắc; nhóm lý do tỉ số + thời gian còn lại bị cấm áp dụng) |
| E3 | 5102.0–5102.5 | Trọng tài áo đen giang một tay ngang giữa cụm bóng — KHÔNG phải gesture cầu thủ, KHÔNG phải event chiến thuật của đội nào | Trọng tài (không phải cầu thủ) | Giữa sân | BLANK — không phải chuyền | BLANK — ý nghĩa tín hiệu UNKNOWN | Crop `crop_mid_f_0005.jpg`, `crop_mid_f_0006.jpg`; KHÔNG đếm là gesture cầu thủ; không có restart tiếp theo |
| E4 | 5102.0–5109.4 | Spell giữ shape ở giữa sân: hai đội dàn quanh vòng tròn giữa sân, đi bộ/chạy chậm, không sprint press, không sút, không vào vòng cấm | Liverpool + City | Giữa sân (vòng tròn giữa sân) | BLANK — không ghi chuyền cụ thể nào | BLANK — không có expectation cho shape giữ | Mọi frame 2fps f_0005–f_0019 đều là giữa sân; 0 pressing episode ở frame mẫu |
| E5 | 5109.6–5110.2 (giang từ ~5109.0–5109.4, hạ xong trước 5110.6–5110.8) | GESTURE: cầu thủ City mép phải frame giang hai tay ngang, giữ rồi hạ; actor off-ball, xa cụm bóng | City, off-ball, số áo không đọc được (card C3-T1) | Giữa sân (actor xa cụm bóng; cụm bóng quanh vòng tròn giữa sân) | BLANK — gesture không phải chuyền | BLANK — gesture KHÔNG phải pressing trigger theo quy tắc đã chốt; không gắn cờ kỳ vọng nào | Frame chốt g_0011 (5110.0) + crop; giữ ~0.6–1.0s ở mức rõ nhất |
| E6 | 5110.6–5111.8 | Sau gesture: không có press, cụm giữ shape quanh giữa sân — bằng chứng âm trực tiếp cho "gesture không trigger press" | Liverpool + City | Giữa sân | BLANK | BLANK — bằng chứng âm cho "gesture không trigger press", không phải một cờ kỳ vọng | g_0014–g_0020: khoảng cách không thu hẹp đột ngột, 0 tắc bóng, 0 sút |
| E7 | Toàn cửa sổ 5100–5110 | KHÔNG có restart (ném biên/phạt góc/phạt/phát bóng) — luật restart → BUILD-UP trước rồi mới switch không kích hoạt | BLANK | — | BLANK | BLANK | Camera liên tục, không có set-piece setup |

## Ghi chú chống bịa (góc chiến thuật)

- Không có event chuyền/sút/tắc bóng/phạm lỗi nào được ghi trong cửa sổ này vì không có lần chạm cụ thể nào đọc chắc được ở 640×360. Ghi một event chuyền với class circulation/build-up/progression ở đây sẽ là bịa — để BLANK theo file 62.
- E4/E6 là event shape (spell), không phải event chạm bóng — không được đếm chúng như pressing episode hay chuyền, và không được dùng chúng để tính tỉ lệ pressing hay tỉ lệ chuyền.
- E5 là event tín hiệu, không phải event chiến thuật có hậu quả: không có event nào trong bảng này bắt đầu TỪ E5. Nếu một bảng event sau này ghi "E5 → pressing episode" thì đó là sai với bằng chứng E6.
- E2 là event vùng, không phải event đổi bóng đã chứng minh: vùng bóng đổi là quan sát được, nhưng ai đổi bóng và bằng cách nào (chuyền, phá bóng, cắt bóng, carry) đều BLANK. Không ghi E2 thành "Liverpool recycle" hay "City giải tỏa" — cả hai đều cần lần chạm chứng minh được.
- Không có event nào trong cửa sổ này đủ căn cứ để gán class file 61 theo luật phase T1 (chuyền ngang final-third dưới áp lực đổi class thành escape): luật đó cần một đường chuyền cụ thể + áp lực quan sát được, cả hai đều không có ở đây. Vì vậy T1 không áp dụng cho W7, không phải vì W7 bác T1 mà vì W7 không có chuyền cụ thể để xét.

## Chuỗi event theo góc chiến thuật (đọc liền mạch)

E1 (thăm dò/block ở final-third, lát có tên duy nhất) → E2 (vùng bóng lùi về giữa sân, cơ chế BLANK) → E3 (tín hiệu trọng tài, không phải event đội) → E4 (spell giữ shape giữa sân, chưa có tên state) → E5 (gesture City, tín hiệu chưa đọc được) → E6 (không có hậu quả quan sát được sau gesture) → E7 (không restart xuyên suốt, nên không có điểm reset nào để chia lại spell).

Chuỗi này KHÔNG phải một chuỗi tấn công/phòng ngự hoàn chỉnh: nó bắt đầu ở final-third nhưng không có sút, không có vào vòng cấm sau lát đầu, và kết thúc ở giữa sân mà không có outcome (ghi bàn, sút, mất bóng đã chứng minh, set-piece). Outcome của cửa sổ = UNKNOWN, không ghi "thăm dò thất bại" hay "block thành công".
