# Chiến thuật pass 3 — C3: Params — W7 5100–5110 (chỉ góc chiến thuật)

- ☐ Not done — chỉ hạng mục chiến thuật C3 của pass 3, chưa qua LAP-10X, chưa qua audit theo vòng, chưa qua QC độc lập, không ghi green_bug_free.
- Phạm vi: CHỈ thông số chiến thuật đọc được từ cửa sổ W7 (shape, nhịp, khoảng cách ước lượng bằng mắt, trigger). KHÔNG làm thay phần thông số của chat Hệ thống; bảng mapping hệ file 29–73 đầy đủ nằm ở `../pass3-C3/pass3-C3-params.md` và không sao chép lại nguyên văn ở đây.
- Nguồn: video `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, KHÔNG scorebug, KHÔNG đồng hồ). Mọi mốc là thời gian video, danh nghĩa. Tỉ số chung cuộc UNKNOWN, phút trận UNKNOWN.

## 1. Thông số chiến thuật đọc được — và giới hạn của từng thông số

| Thông số chiến thuật | Giá trị đọc được trong W7 | Giới hạn / cách đọc đúng |
|---|---|---|
| Thời lượng cửa sổ | 10s danh nghĩa (5100–5110) + kiểm chứng sau gesture tới 5111.8 | Mốc danh nghĩa, dung sai fast seek ±1–3s; chỉ thứ tự và khoảng tương đối là đáng tin |
| Thời lượng gesture rõ nhất | ~0.6–1.0s (5109.6–5110.2); giang từ ~5109.0–5109.4, hạ xong trước 5110.6–5110.8 | Khoảng, không phải số chính xác tới 0.1s |
| Thời lượng lát final-third có tên | ~1.0s (5100.0–5101.0) | Chỉ 3 frame 2fps (f_0001–f_0003) còn vòng cấm trong frame — lát này ngắn, không được phóng đại thành "cả cửa sổ thăm dò" |
| Khoảng switch vùng bóng | Giữa 5101.0 và 5101.5 (0.5s giữa hai frame mẫu) | Đây là khoảng giữa hai frame mẫu, không phải thời điểm switch chính xác; giây switch chính xác = BLANK |
| Thời lượng spell giữa sân | Từ 5101.5/5102 tới hết cửa sổ quan sát (ít nhất tới 5111.8) — ~9–10s | Spell chưa có tên state; thời lượng này là thời lượng quan sát, không phải thời lượng một state đã chốt |
| Khoảng cách giữa các cầu thủ ở lát giữa sân | ~5–15m theo mắt thường | Ước lượng mắt thường ở 360p, KHÔNG phải đo mét chính xác; không dùng để tính mật độ block hay ngưỡng pressing |
| Số cầu thủ visible | City ~5–7, Liverpool ~7–9 tùy frame | Khoảng, không phải đếm tuyệt đối (có người bị che khuất một phần); ngoài frame = UNKNOWN, không tính vào đa số |
| Số pressing episode | 0 ở frame mẫu (cả trước và sau gesture) | Bằng chứng âm ở mức frame mẫu 2fps/5fps, không phải khẳng định toàn trận |
| Số cú sút / vào vòng cấm sau lát đầu | 0 đo chắc được | "Không đo chắc được" khác "không xảy ra" ở ngoài frame — nhưng trong frame mẫu thì là 0 quan sát được |
| Số đường chuyền cụ thể | BLANK (không đếm) | Bóng 360p không đọc chắc ở mọi frame; đếm chuyền ở đây sẽ là bịa, không ghi 0 |
| Tốc độ di chuyển | Định tính: đi bộ/chạy chậm, không sprint ở frame mẫu | Không ghi m/s, không ghi % năng lượng, không kết luận thể lực hiệp 1/hiệp 2 (phút trận UNKNOWN) |
| Pressing trigger | 0 trigger quan sát được; gesture đã loại trừ khỏi trigger | Nguyên nhân trigger (nếu có) ở các spell khác vẫn BLANK theo P2-4; W7 không bổ sung trigger mới nào |
| Shape số (3-2-5, 2-2-6, 4-4-2...) | UNKNOWN | Chỉ ghi dàn rộng / goal-side ở mức mô tả visible; không đếm shape số toàn đội ở 360p |

## 2. Ngưỡng chiến thuật nào được kiểm chứng / không được kiểm chứng trong W7

| Ngưỡng / quy tắc | Trạng thái sau W7 |
|---|---|
| Gesture = pressing trigger | BÁC ở mức quan sát cho ca này: 1 gesture + 0 pressing episode tiếp theo tới 5111.8. Không nâng thành luật "gesture không bao giờ là trigger" — chỉ là một điểm âm |
| Chase cần 3 điều kiện S1 (carrier xác định + cùng hướng + thu hẹp khoảng cách) | KHÔNG ÁP ĐƯỢC ở đây: không có carrier xác định, không có thu hẹp khoảng cách — W7 không phải ca chase, cũng không phải ca kiểm chứng S1 (ca kiểm chứng S1 là W5 ở pass3-C2) |
| Ngưỡng 5m của file 34 (pressing) | KHÔNG ĐO ĐƯỢC ở đây: khoảng cách chỉ ước lượng mắt thường ~5–15m, không đo mét chính xác; không dùng W7 để giữ hay đổi ngưỡng 5m — câu hỏi đó vẫn chờ ba (CLOSING-pass2 §5 #15) |
| Cặp state hai đội luôn khác nhau (luật phase) | GIỮ ĐƯỢC: lát đầu (PROBING ứng viên, COMPACT BLOCK ứng viên) khác nhau; lát sau hai mô tả (Liverpool shape giữa sân chưa đặt tên, City shape giữa sân + block UNKNOWN) cũng khác nhau và đều không suy từ đội kia |
| Cấm suy phủ định | ĐÃ ÁP: không suy "City không block → Liverpool đang công", không suy "Liverpool không ở final-third → City đang công" |
| Restart → BUILD-UP trước | KHÔNG KÍCH HOẠT: không có restart trong cửa sổ |
| T1 phân loại lại class (chuyền ngang final-third dưới áp lực → escape) | KHÔNG ÁP ĐƯỢC: không có đường chuyền cụ thể nào để xét class, nên không có class nào bị phân loại lại trong W7 |
| Shape theo phase (file 55): vùng bóng đổi thì shape có đổi không? | CÂU HỎI MỞ, chính là mâu thuẫn hai phương án nhãn: vùng bóng đổi (5101.0–5101.5) nhưng shape không switch đột ngột — W7 là một ca kiểm chứng cho câu hỏi này, nhưng không tự trả lời (xem tactics-pass3-C3.md §3.4) |
| Ngưỡng phân loại hệ thống vs chiến thuật (CLOSING-pass2 §5 #16) | CHƯA PHÂN XỬ: W7 cho thấy hai ngưỡng cho hai đọc khác nhau (vùng bóng tuyệt đối → hai lát cắt; shape + goal-side → một cặp), nhưng chọn ngưỡng nào là việc của ba |

## 3. Sáu tầng tư duy cho từng quan sát chính (góc chiến thuật, tóm tắt)

### Gesture City (E5)

1. Perception: City off-ball, mép phải frame, xa cụm bóng, hai tay giang ngang giữ qua nhiều frame.
2. Game-state: tỉ số UNKNOWN, phút trận UNKNOWN, bóng trong cuộc ở giữa sân, không restart.
3. Style: BLANK — một gesture không xác định được style đội.
4. Intent: UNKNOWN — đối tượng nhận và ý nghĩa đều không thấy.
5. Action: giang tay → hạ tay → đi bộ, giữ vị trí mép phải.
6. Consequence: không press, không đổi shape, không đổi vùng bóng tới 5111.8.

### Vùng bóng rời final-third (E2)

1. Perception: vòng cấm City ra ngoài frame giữa f_0003 (5101.0) và f_0004 (5101.5); cụm bóng từ đó ở quanh vòng tròn giữa sân.
2. Game-state: bóng trong cuộc, không restart; tỉ số/phút trận UNKNOWN.
3. Style: BLANK — không biết đội nào chủ động đưa bóng ra giữa sân.
4. Intent: BLANK — không suy ý đồ (giữ bóng, giải tỏa, hay bị ép ra) khi không thấy lần chạm.
5. Action: cụm bóng dịch về giữa sân qua camera pan liên tục (không có điểm cắt).
6. Consequence: nhãn final-third mất bằng chứng vùng; shape hai đội không switch đột ngột; cửa sổ bước vào lát giữa sân chưa có tên state.

### Spell giữ shape giữa sân + không press sau gesture (E4, E6)

1. Perception: hai đội dàn quanh vòng tròn, đi bộ/chạy chậm, khoảng cách không thu hẹp đột ngột.
2. Game-state: giữa sân, bóng trong cuộc, không có pressing trigger quan sát được (gesture đã loại trừ).
3. Style: phù hợp mô tả "giữ shape là mặc định" ở mức quan sát, nhưng chỉ là một cửa sổ — không khóa thành luật đội.
4. Intent: BLANK ở mức cá nhân; ở mức đội chỉ ghi "không lao lên" (quan sát), không ghi "chủ động không press" (suy động cơ).
5. Action: giữ vị trí, dịch chuyển chậm theo cụm bóng.
6. Consequence: không có episode, không có sút, không có vào vòng cấm — spell giữa sân kéo dài tới hết cửa sổ quan sát.

## 4. Điểm BLANK về thông số — danh sách chốt

1. Mọi class file 61 và flag file 54 trong cửa sổ (không có chuyền cụ thể, không có expectation).
2. Mọi số mét chính xác, vận tốc, % năng lượng, tỉ lệ chuyền, tỉ lệ pressing (không đo được từ clip 2fps/5fps 360p).
3. Giây switch vùng bóng chính xác, lý do switch, cơ chế đổi bóng trong khoảng 5101.0–5101.5.
4. Tên state lát cắt thứ hai cho từng đội; tên + số áo + nội dung gesture actor.
5. GK hai đội; carrier từng thời điểm; vị trí chiến thuật / nhãn FM của bất kỳ cầu thủ nào.
6. Mốc tuyệt đối tới 0.2s (cần accurate seek nếu ba muốn).
7. Mọi quyết định còn chờ ba trong CLOSING-pass2 §5 / CLOSING 8h §4/§5 — không quyết thay, đặc biệt nhãn W7 (một cặp hay hai lát cắt) và ngưỡng phân loại #16.
