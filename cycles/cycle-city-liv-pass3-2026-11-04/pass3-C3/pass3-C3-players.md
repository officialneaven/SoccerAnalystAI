# Pass 3 — C3: Players / roles visible — W7 5100–5110

- Quy ước: đỏ = Liverpool, xanh nhạt = City, đen = trọng tài. Không đoán tên cầu thủ. Số áo không đọc được thì ghi rõ "số áo không đọc được", không gán số.
- Số lượng visible chỉ tính trên frame mẫu (ngoài frame = UNKNOWN, không tính vào đa số).
- Tỉ số chung cuộc UNKNOWN, phút trận UNKNOWN.

## C3-P1 — Gesture actor (CARD CHÍNH)

- Đội: **City (áo xanh nhạt)** — xác nhận bằng màu áo trong clip liên tục, ngược với dossier cũ ghi Liverpool.
- Vị trí trong frame: mép phải frame, tiền cảnh, xa cụm bóng (cụm bóng ở giữa-trên frame).
- Thời gian: giang tay rõ nhất 5109.6–5110.2 (danh nghĩa); bắt đầu giang khoảng 5109.0–5109.4; hạ xong trước 5110.6–5110.8. Frame chốt: g_0011 (5110.0), crop `crop_gesture_g_0011.jpg`.
- Trang phục đọc được: áo xanh nhạt, quần sáng, tất xanh nhạt.
- **Số áo: không đọc được** (lưng áo trong crop 640×360 không hiện chữ số đọc chắc được).
- Tên cầu thủ: BLANK.
- Vai trò trong cửa sổ: off-ball (không cầm bóng, không nhận bóng trong cửa sổ quan sát tới 5111.8).
- Hành động + tư duy (mức quan sát): hai tay giang ngang giữ ~0.6–1.0s rồi hạ; sau đó đi bộ, giữ vị trí mép phải. Nội dung gesture (appeal hay tín hiệu đồng đội): UNKNOWN. Bước tiếp theo quan sát được: không chạy, không press, không nhận bóng. Lối chơi phục vụ: BLANK.
- Không phải pressing trigger: sau gesture không có pressing episode nào (xem pass3-C3.md §1.3).

## C3-P2 — Nhóm City visible (không kể P1)

- Đội: City, áo xanh nhạt. Số lượng visible: khoảng 5–7 người tùy frame (f_0001: ~6; f_0010: ~5; f_0020/g_0020: ~6) — khoảng, không phải đếm tuyệt đối vì có người bị che khuất một phần.
- Vị trí: đầu cửa sổ goal-side quanh vòng cấm City (góc phải-trên frame); từ 5102 trở đi dàn quanh vòng tròn giữa sân (một người sâu phía dưới vòng tròn, các người khác phía trên).
- Số áo từng người: không đọc được. Tên: BLANK.
- Hành động chung: đi bộ/chạy chậm, giữ khoảng cách, không có lần lao sprint tới cự ly tắc bóng nào ở frame mẫu. Không ai trong nhóm lao lên press ngay sau gesture của P1.
- Tư duy (mức shape, không suy cá nhân): giữ shape quanh bóng thay vì dâng press — lý do cá nhân của từng người = BLANK; bước tiếp theo quan sát được = giữ vị trí quanh giữa sân tới hết cửa sổ.

## C3-P3 — Nhóm Liverpool visible

- Đội: Liverpool, áo đỏ. Số lượng visible: khoảng 7–9 người tùy frame (f_0001: ~8; f_0010: ~7).
- Vị trí: đầu cửa sổ áp sát vùng vòng cấm City; từ 5102 trở đi dàn quanh vòng tròn giữa sân, khoảng cách giữa các cầu thủ ~5–15m theo mắt thường (không đo mét chính xác ở 360p).
- Số áo từng người: không đọc được. Tên: BLANK.
- Hành động chung: đi bộ/chạy chậm quanh cụm bóng, mặt hướng về phía cầu môn City ở đầu cửa sổ; không có lần lao sprint tới cự ly tắc bóng nào ở frame mẫu, không có cú sút nào trong cửa sổ.
- Tư duy (mức shape): ở lát đầu, shape phù hợp ứng viên probing quanh vòng cấm; ở lát sau, shape giữa sân chưa đặt tên — không suy tên state từ City, không suy "đang công" từ việc City "đang thủ".

## C3-P4 — Trọng tài

- Trang phục: áo đen, quần đen — phân biệt rõ với cả hai đội.
- Vị trí: giữa cụm bóng suốt cửa sổ (f_0001, f_0005–f_0006, f_0013, f_0020 đều thấy người áo đen ở giữa sân).
- Hành động đáng chú ý: **5102.0–5102.5 giang một tay ngang** (crop `crop_mid_f_0005.jpg`, `crop_mid_f_0006.jpg`). Đây KHÔNG phải gesture cầu thủ và KHÔNG đếm vào câu hỏi gesture của hạng mục.
- Ý nghĩa tín hiệu của trọng tài: UNKNOWN. Không có restart nào (ném biên/phạt/phát bóng) xuất hiện trong cửa sổ, nên không kích hoạt luật restart → BUILD-UP.

## C3-P5 — Thủ môn hai đội

- **BLANK — không nhận diện được trong cửa sổ.** Cầu môn City chỉ ló góc phải-trên frame ở 5100.0–5101.0 mà không thấy rõ GK; từ 5101.5 trở đi không còn cầu môn nào trong frame. GK Liverpool không xuất hiện trong frame nào của cửa sổ. Không gán áo xanh lá cho bất kỳ figure nào vì không đọc chắc được.

## C3-P6 — Người cầm bóng (carrier)

- **BLANK — danh tính không xác định được.** Bóng ở 640×360 không đọc chắc ở mọi frame; cụm bóng di chuyển từ final-third về giữa sân là quan sát được, nhưng từng lần chạm bóng thuộc về cầu thủ nào thì không chứng minh được. Không gán carrier cho bất kỳ card P1–P3 nào. Không ghi đường chuyền cụ thể nào trong cửa sổ (xem pass3-C3-events.md).
