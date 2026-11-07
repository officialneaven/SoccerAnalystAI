# Chiến thuật pass 3 — C3: Players / roles — W7 5100–5110 (chỉ góc chiến thuật)

- ☐ Not done — chỉ hạng mục chiến thuật C3 của pass 3, chưa qua LAP-10X, chưa qua audit theo vòng, chưa qua QC độc lập, không ghi green_bug_free.
- Nguồn: video `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, KHÔNG scorebug, KHÔNG đồng hồ). Mọi mốc là thời gian video, KHÔNG quy phút trận. Tỉ số chung cuộc UNKNOWN.
- Bằng chứng gốc: `../pass3-C3/pass3-C3-players.md` + crops/frames trong `../pass3-C3/`. Hạng mục tactics này không tách frame mới.
- Quy ước: đỏ = Liverpool, xanh nhạt = City, đen = trọng tài. Không đoán tên. Số áo không đọc được thì ghi rõ "số áo không đọc được", không gán số. Số lượng visible chỉ tính trên frame mẫu; ngoài frame = UNKNOWN, không tính vào đa số. Position ≠ role: "mép phải frame" là vị trí trong hình, không phải nhãn vị trí chiến thuật (DF/MF/FW, biên/trung lộ) — nhãn đó cần dữ liệu formation và ở đây = BLANK cho mọi cầu thủ.

## C3-T1 — Gesture actor (CARD CHÍNH, góc chiến thuật)

- Đội: **City (áo xanh nhạt)** — đã phân xử về đội (pass3-C3 §1; FIXES-pass4 F1 đã ghi dossier sửa sang City). Số áo: không đọc được. Tên: BLANK.
- Vị trí trong frame: mép phải frame, tiền cảnh, xa cụm bóng (cụm bóng ở giữa-trên frame, quanh vòng tròn giữa sân).
- Thời gian: giang tay rõ nhất 5109.6–5110.2 (danh nghĩa); bắt đầu giang khoảng 5109.0–5109.4; hạ xong trước 5110.6–5110.8. Frame chốt: g_0011 (5110.0), crop `crop_gesture_g_0011.jpg` (đọc lại trong hạng mục này: áo xanh nhạt rõ, lưng áo không hiện số đọc chắc được).
- Vai trò quan sát được: **off-ball** — không cầm bóng, không nhận bóng, không tham gia cụm bóng trong toàn bộ cửa sổ quan sát tới 5111.8. Không gán role sâu hơn (ví dụ "tiền vệ biên", "hậu vệ dâng cao", "người xin bóng") vì không có dữ liệu formation, không có lần chạm bóng, và không có phản ứng đồng đội đo được.
- Hành động: hai tay giang ngang giữ ~0.6–1.0s rồi hạ; sau đó đi bộ, giữ vị trí mép phải. Không chạy, không press, không nhận bóng tới 5111.8.
- Đọc chiến thuật: tín hiệu đơn lẻ không kèm hành động tiếp theo. Nội dung (appeal với trọng tài hay tín hiệu cho đồng đội) = UNKNOWN. Không phải pressing trigger (sau gesture không có pressing episode nào — xem tactics-pass3-C3.md §2.2 đối chiếu catalog P2-4).
- Sáu tầng tư duy (mức quan sát): perception — City off-ball, mép phải frame, xa cụm bóng, hai tay giang ngang giữ qua nhiều frame; game-state — tỉ số UNKNOWN, phút trận UNKNOWN, bóng trong cuộc ở giữa sân, không restart; style — BLANK; intent — UNKNOWN; action — giang tay → hạ tay → đi bộ, giữ vị trí; consequence — không press, không đổi shape, không đổi vùng bóng.

## C3-T2 — Nhóm City visible (không kể T1)

- Đội: City, áo xanh nhạt. Số lượng visible: khoảng 5–7 người tùy frame (f_0001: ~6; f_0010: ~5; f_0020/g_0020: ~6) — khoảng, không phải đếm tuyệt đối vì có người bị che khuất một phần.
- Vị trí: đầu cửa sổ goal-side quanh vòng cấm City (góc phải-trên frame); từ 5102 trở đi dàn quanh vòng tròn giữa sân (một người sâu ở phía dưới vòng tròn, các người khác ở phía trên).
- Số áo từng người: không đọc được. Tên: BLANK. Nhãn vị trí FM: BLANK.
- Hành động chung: đi bộ/chạy chậm, giữ khoảng cách, không có lần lao sprint tới cự ly tắc bóng nào ở frame mẫu. Không ai trong nhóm lao lên press ngay sau gesture của T1.
- Đọc chiến thuật ở mức shape (không suy cá nhân): nhóm giữ shape quanh bóng thay vì dâng press. Lý do cá nhân của từng người = BLANK; bước tiếp theo quan sát được = giữ vị trí quanh giữa sân tới hết cửa sổ. Ở lát đầu, shape phù hợp ứng viên COMPACT BLOCK (goal-side quanh mép vòng cấm, không lao lên); ở lát sau, "block quanh cầu môn" = UNKNOWN vì cầu môn ngoài frame — không ghi nhóm "bỏ block" hay "vẫn block".
- Quan hệ với T1: T1 đứng tách khỏi nhóm (mép phải frame, tiền cảnh, xa cụm bóng) trong khi nhóm ở quanh vòng tròn giữa sân. Khoảng tách này là quan sát hình ảnh, không đủ để suy T1 thuộc tuyến nào hay có nhiệm vụ riêng gì — nhiệm vụ riêng = BLANK.

## C3-T3 — Nhóm Liverpool visible

- Đội: Liverpool, áo đỏ. Số lượng visible: khoảng 7–9 người tùy frame (f_0001: ~8; f_0010: ~7).
- Vị trí: đầu cửa sổ áp sát vùng vòng cấm City; từ 5102 trở đi dàn quanh vòng tròn giữa sân, khoảng cách giữa các cầu thủ ~5–15m theo mắt thường (không đo mét chính xác ở 360p).
- Số áo từng người: không đọc được. Tên: BLANK. Nhãn vị trí FM: BLANK.
- Hành động chung: đi bộ/chạy chậm quanh cụm bóng, mặt hướng về phía cầu môn City ở đầu cửa sổ; không có lần lao sprint tới cự ly tắc bóng nào ở frame mẫu, không có cú sút nào trong cửa sổ.
- Đọc chiến thuật ở mức shape: ở lát đầu, shape phù hợp ứng viên FINAL-THIRD PROBING (áp sát vòng cấm, mặt hướng cầu môn); ở lát sau, shape giữa sân chưa đặt tên — không suy tên state từ City, không suy "đang công" từ việc City "đang thủ". Không ghi Liverpool "mất bóng" hay "bị đẩy lùi": sự kiện đổi bóng trong khoảng 5101.0–5101.5 không đọc chắc được lần chạm gây ra.
- Quan hệ với T1: không có cầu thủ Liverpool nào trong frame di chuyển về phía T1 hay phản ứng đo được với gesture của T1. Vì vậy không có cơ sở để đọc gesture của T1 là tín hiệu nhắm vào Liverpool (ví dụ khiếu nại một pha bóng với đối thủ) — đối tượng nhận vẫn UNKNOWN.

## C3-T4 — Trọng tài (không phải cầu thủ, ghi để tránh nhầm)

- Trang phục: áo đen, quần đen — phân biệt rõ với cả hai đội.
- Vị trí: giữa cụm bóng suốt cửa sổ (f_0001, f_0005–f_0006, f_0013, f_0020 đều thấy người áo đen ở giữa sân).
- Hành động đáng chú ý: **5102.0–5102.5 giang một tay ngang** (crop `crop_mid_f_0005.jpg`, `crop_mid_f_0006.jpg`). Đây KHÔNG phải gesture cầu thủ và KHÔNG đếm vào câu hỏi gesture của hạng mục, KHÔNG gán cho T1 hay bất kỳ cầu thủ nào.
- Ý nghĩa tín hiệu của trọng tài: UNKNOWN. Không có restart nào (ném biên/phạt góc/phát bóng) xuất hiện sau tín hiệu này trong cửa sổ, nên không kích hoạt luật restart → BUILD-UP và không suy tín hiệu là chỉ hướng/advantage/phạt.

## C3-T5 — Thủ môn hai đội

- **BLANK — không nhận diện được trong cửa sổ.** Cầu môn City chỉ ló góc phải-trên frame ở 5100.0–5101.0 mà không thấy rõ GK; từ 5101.5 trở đi không còn cầu môn nào trong frame. GK Liverpool không xuất hiện trong frame nào của cửa sổ. Không gán áo xanh lá cho bất kỳ figure nào vì không đọc chắc được.
- Hệ quả chiến thuật: không ghi GK nào "đứng sau block", "dâng cao", hay "tham gia phân phối bóng" trong cửa sổ này — mọi đọc về GK đều BLANK.

## C3-T6 — Người cầm bóng (carrier)

- **BLANK — danh tính không xác định được.** Bóng ở 640×360 không đọc chắc ở mọi frame; cụm bóng di chuyển từ final-third về giữa sân là quan sát được, nhưng từng lần chạm bóng thuộc về cầu thủ nào thì không chứng minh được. Không gán carrier cho bất kỳ card T1–T3 nào.
- Hệ quả chiến thuật: không ghi đường chuyền cụ thể nào, không ghi ai "đưa bóng ra giữa sân", không ghi ai "bị lấy bóng" trong khoảng 5101.0–5101.5. Cơ chế lùi vùng = BLANK (xem tactics-pass3-C3-events.md E2).

## Bảng đối chiếu nhanh — ai làm gì trong cửa sổ (chỉ điều thấy)

| Card | Đội / vai trò thấy được | Làm gì (quan sát) | Không làm gì (bằng chứng âm / BLANK) |
|---|---|---|---|
| T1 gesture actor | City, off-ball, mép phải frame | Giang hai tay 5109.6–5110.2, hạ tay, đi bộ giữ vị trí | Không press, không nhận bóng, không vào cụm bóng tới 5111.8 |
| T2 nhóm City | City, quanh bóng / goal-side (lát đầu) | Giữ shape, đi bộ/chạy chậm quanh vòng tròn giữa sân | Không lao lên press ở frame mẫu nào, kể cả sau gesture T1 |
| T3 nhóm Liverpool | Liverpool, quanh bóng / áp sát (lát đầu) | Giữ shape, đi bộ/chạy chậm quanh vòng tròn giữa sân | Không sút, không vào vòng cấm sau lát đầu, không lao sprint tới cự ly tắc bóng ở frame mẫu |
| T4 trọng tài | Áo đen, giữa cụm bóng | Giang một tay 5102.0–5102.5 | Không có restart nào tiếp theo trong cửa sổ |
| T5 GK hai đội | BLANK | — | Không nhận diện được; không ghi hành động GK nào |
| T6 carrier | BLANK | Cụm bóng dịch từ final-third về giữa sân | Không xác định được từng lần chạm thuộc về ai |
