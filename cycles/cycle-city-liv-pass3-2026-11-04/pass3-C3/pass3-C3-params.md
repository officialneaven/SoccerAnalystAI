# Pass 3 — C3: Params mapping — W7 5100–5110

## 1. Bảng mapping quan sát → hệ file 29–73 / L0–L7 / flag 54 / class 61 / pressing 34 / shape 55 / GK / energy

| Quan sát (C3) | Mapping | Ghi chú / giới hạn |
|---|---|---|
| Gesture City giang tay 5109.6–5110.2, mép phải frame, off-ball | File 54 (action flags): KHÔNG gắn cờ — gesture không phải pressing trigger theo quy tắc đã chốt, và không có expectation kèm theo nên flag = BLANK. File 66 (event contract): ghi được event gesture với đủ trường thời gian/đội/vai trò/vùng, nhưng trường cầu thủ = role City off-ball (không tên, không số áo), trường kết quả = không có press tiếp theo. | Không map sang file 36 (errors) hay file 69 (laws): một tư thế tay không đủ kết luận lỗi hay luật. |
| Sau gesture không có press (5110.6–5111.8) | File 34 (pressing effectiveness): đóng góp một điểm âm — 1 gesture + 0 pressing episode tiếp theo. Không đếm thành episode, không tính effective %. File 57 (system eval): tách PROCESS (shape giữ) với OUTCOME (không press) — outcome ở đây là "không xảy ra", không phải kết quả tốt/xấu. | Không suy "City không muốn press" thành luật — chỉ là một quan sát. |
| Vùng bóng final-third → giữa sân giữa 5101.0–5101.5 | File 55 (phase shapes): shape theo phase — vùng bóng là điều kiện để xét shape, nhưng shape không tự đổi chỉ vì vùng bóng đổi; báo cáo ghi vùng đổi + shape không switch đột ngột, để ba quyết nhãn. File 87 (phase-state law) §7: switch vùng bóng lần này KHÔNG kèm lý do quan sát được (lần chạm gây ra không đọc chắc) → lý do switch = BLANK, không bịa lý do tỉ số/thời gian (tỉ số, phút trận đều UNKNOWN; ví dụ 4-0/3-0 phút 80 trong file 87 là ví dụ, không áp vào trận này). | Không áp luật "ném biên/phát bóng → BUILD-UP trước" vì không có restart. |
| Liverpool shape đầu cửa sổ quanh vòng cấm; City goal-side quanh mép vòng cấm | File 55: ứng viên PROBING (Liverpool) + COMPACT BLOCK (City) ở lát 5100–5101, mức ứng viên (chỉ tính cầu thủ visible; ngoài frame = UNKNOWN). File 03 (phase-state machine): cặp state hai đội luôn khác nhau — đã kiểm tra, không có cặp trùng. | COMPACT BLOCK ở đây là ứng viên theo tiêu chí visible (gần vòng cấm mình, goal-side, nén hẹp, không lao lên), chưa khóa thành luật. |
| Liverpool/City shape giữa sân 5102–5110 | File 55: shape giữa sân chưa đặt tên — ghi BLANK tên, không ép vào khung cũ (luật phase: học từ trận thật kể cả state chưa có tên). File 52 (position ≠ role): không gán nhãn vị trí FM (DF/MF/FW, biên) cho bất kỳ cầu thủ nào vì tracking/frame không cho dữ liệu formation — chỉ ghi role quan sát được (off-ball, quanh bóng, goal-side khi cầu môn còn trong frame). | City block ở lát 2 = UNKNOWN (cầu môn ngoài frame), không phải "không còn block" — theo đúng cảnh báo của vòng 06. |
| Không có đường chuyền cụ thể nào đọc chắc được | File 61 (pass classes): class = BLANK cho toàn cửa sổ. Một chuyền đúng một class — vì không có chuyền nào chứng minh được nên không ghi class nào, không ghi pressEscape (pressEscape là FLAG, không phải class, và cũng cần chuyền + pressing kèm theo mới xét). File 62 (junk stats): thiếu = BLANK, không phải 0/proxy — không ghi accuracy, không ghi số chuyền. | Không dùng tỉ lệ chuyền hay possession làm bằng chứng cho nhãn. |
| Không có GK nhận diện được | File 29 (player database) + GK module: GK = BLANK cho cả hai đội trong cửa sổ; không map figure nào thành GK. | Không suy GK City "đứng sau block" khi GK ngoài frame. |
| Tốc độ di chuyển: đi bộ/chạy chậm, không sprint | File 67 (energy gauge): chỉ ghi ở mức định tính (walk/jog, không sprint ở frame mẫu) — không ghi số mét, không ghi % năng lượng, vì không có đo quãng đường/tốc độ từ clip 2fps/5fps 360p. File 31 (100 metrics): sprint distance/effort = BLANK. | Không kết luận thể lực hiệp 1/hiệp 2 (phút trận UNKNOWN). |
| L0–L7 | L0 (tư thế/vị trí thô): CÓ — vị trí tương đối, tư thế giang tay, shape quanh vòng tròn. L1 (event thô): CÓ ở mức zone/gesture/shape, KHÔNG ở mức chạm bóng. L2–L3 (class/ý nghĩa chuyền, pressing episode): BLANK — không có chuyền/episode chứng minh được. L4 (micro: bóng hai, ngăn chặn từ xa, phán đoán): BLANK. L5–L6 (đánh giá đội/cầu thủ theo kỳ vọng): BLANK — expectation chưa có nên không có cờ file 54, không có residual. L7 (hệ thống/trận): BLANK — một cửa sổ 10s không đủ kết luận hệ thống. | Mọi tầng trên L1 đều BLANK là kết quả đúng luật, không phải thiếu sót cần lấp bằng suy đoán. |

## 2. Sáu tầng tư duy cho từng quan sát chính

### Gesture City (E5)

1. Perception: cầu thủ City off-ball, mép phải frame, xa cụm bóng, hai tay giang ngang giữ qua nhiều frame.
2. Game-state: tỉ số UNKNOWN, phút trận UNKNOWN, bóng đang ở giữa sân, không có restart, không có tình huống cố định — mọi động cơ gắn với tỉ số đều bị cấm suy.
3. Style: BLANK — một gesture không xác định được style đội.
4. Intent: UNKNOWN — đối tượng nhận và ý nghĩa (appeal/tín hiệu) đều không thấy trong clip.
5. Action: giang tay → hạ tay → đi bộ, giữ vị trí mép phải.
6. Consequence: không press, không đổi shape, không đổi vùng bóng (tới 5111.8).

### Vùng bóng rời final-third (E2)

1. Perception: vòng cấm City ra ngoài frame giữa f_0003 (5101.0) và f_0004 (5101.5); cụm bóng từ đó ở quanh vòng tròn giữa sân.
2. Game-state: bóng trong cuộc, không restart; tỉ số/phút trận UNKNOWN.
3. Style: BLANK — không biết đội nào chủ động đưa bóng ra giữa sân (lần chạm không đọc chắc).
4. Intent: BLANK — không suy ý đồ (giữ bóng, giải tỏa, hay bị ép ra) khi không thấy lần chạm.
5. Action: cụm bóng dịch về giữa sân qua camera pan liên tục (không có điểm cắt).
6. Consequence: nhãn final-third mất bằng chứng vùng; shape hai đội không switch đột ngột; cửa sổ bước vào lát giữa sân chưa có tên state.

### Shape giữ quanh giữa sân + không press sau gesture (E4, E6)

1. Perception: hai đội dàn quanh vòng tròn, đi bộ/chạy chậm, khoảng cách không thu hẹp đột ngột.
2. Game-state: giữa sân, bóng trong cuộc, không có pressing trigger quan sát được (gesture đã loại trừ).
3. Style: phù hợp mô tả "giữ shape là mặc định" ở mức quan sát, nhưng chỉ là một cửa sổ — không khóa thành luật đội.
4. Intent: BLANK ở mức cá nhân; ở mức đội chỉ ghi "không lao lên" (quan sát), không ghi "chủ động không press" (suy động cơ).
5. Action: giữ vị trí, dịch chuyển chậm theo cụm bóng.
6. Consequence: không có episode, không có sút, không có vào vòng cấm — spell giữa sân kéo dài tới hết cửa sổ quan sát.

## 3. § Bổ sung

- **Sai lệch giữa hai lần tách ở cùng mốc danh nghĩa:** f_0019 và g_0006 đều danh nghĩa 5109.0 nhưng hình không giống hệt nhau. Hệ quả: mọi mốc tuyệt đối trong báo cáo này đều là danh nghĩa với dung sai fast seek; chỉ thứ tự và khoảng tương đối là đáng tin. Nếu ba cần mốc tuyệt đối tới 0.2s, cần tách lại bằng accurate seek (decode từ đầu) — không làm trong hạng mục này vì lệnh chỉ định tách mới theo phương pháp đã ghi.
- **Crop sai vùng đã loại:** `crop_signal_f_0005.jpg` / `crop_signal_f_0006.jpg` crop nhầm vùng (chỉ thấy một phần cầu thủ ở góc dưới) và KHÔNG dùng làm bằng chứng; bằng chứng cho vùng giữa sân 5102 là `crop_mid_f_0005.jpg` / `crop_mid_f_0006.jpg` (trọng tài áo đen giang tay).
- **Đối chiếu vòng 06 chưa khớp hoàn toàn:** vòng 06 ghi một cầu thủ đỏ giơ tay quanh b_f0003; clip liên tục lần này ở quanh 5102 chỉ xác nhận rõ cánh tay của trọng tài áo đen. Ghi lại để ba đối chiếu, không tự sửa vòng 06.
- **Không có dữ liệu mới cho các quyết định khác của ba:** scorer bàn 3, CROSS, 3720, carrier W4 — không chạm tới trong C3, không suy từ cửa sổ này.
