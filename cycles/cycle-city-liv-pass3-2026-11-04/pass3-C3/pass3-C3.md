# Pass 3 — C3: W7 5100–5110 — gesture + nhãn cửa sổ (chỉ phân xử bằng chứng, KHÔNG chốt)

- Video nguồn: `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, KHÔNG scorebug, KHÔNG đồng hồ).
- Mọi mốc dưới đây là **thời gian video, danh nghĩa**. Tách bằng fast seek (`-ss` trước `-i`) nên dung sai tuyệt đối ±1–3s theo lệnh hạng mục; thứ tự tương đối giữa các frame trong cùng một lần tách giữ nguyên. Bằng chứng thực nghiệm cho dung sai này: hai lần tách ở cùng mốc danh nghĩa 5109.0 (f_0019 của loạt 2fps và g_0006 của loạt 5fps) cho hình không hoàn toàn giống nhau — vì vậy báo cáo này KHÔNG chốt tuyệt đối tới 0.2s, chỉ chốt khoảng và thứ tự.
- Tỉ số chung cuộc: UNKNOWN. Phút trận: UNKNOWN. Mọi suy động cơ từ tỉ số giả định đều bị cấm; game-state nào không thấy thì ghi UNKNOWN/BLANK.
- Quy ước màu áo: đỏ = Liverpool, xanh nhạt = City, đen = trọng tài, xanh lá (GK) không nhận diện được trong cửa sổ này. Tên cầu thủ: KHÔNG đoán. Số áo: chỉ ghi khi đọc chắc — trong cửa sổ này KHÔNG có số áo nào đọc chắc.
- Frame cutaway: KHÔNG có frame cutaway nào trong hai loạt tách (toàn bộ là live wide). Replay: KHÔNG có replay trong cửa sổ. Board quảng cáo (`etisalat`, `GO FOR MORE`) KHÔNG phải dữ liệu trận đấu, chỉ dùng làm mốc camera, không dùng làm stat.
- Frame đã tách: `frames_2fps/` 20 frame, 5100.0–5109.5, bước 0.5s (f_0001 = 5100.0); `frames_5fps/` 20 frame, 5108.0–5111.8, bước 0.2s (g_0001 = 5108.0). Loạt 5fps vượt ra ngoài cửa sổ W7 tới 5111.8 chỉ để kiểm chứng diễn biến SAU gesture, không mở rộng nhãn W7. Sheet tổng hợp: `tile_2fps.jpg`, `tile_5fps.jpg`. Crop kiểm chứng: `crop_gesture_g_0011.jpg`, `crop_gesture_g_0012.jpg`, `crop_gesture_g_0013.jpg`, `crop_mid_f_0005.jpg`, `crop_mid_f_0006.jpg`, `crop_signal_f_0005.jpg`, `crop_signal_f_0006.jpg` (hai crop_signal cuối là crop sai vùng, không dùng làm bằng chứng — xem §1.4).
- Đối chiếu cũ (chỉ để biết mâu thuẫn cần phân xử, không lấy làm kết luận): dossier cũ ghi cầu thủ Liverpool giang tay; vòng 06 cycle 8h ghi frame cho thấy người giang tay mặc áo xanh nhạt = City, và nhãn (Liverpool FINAL-THIRD PROBING, City COMPACT BLOCK) chỉ đúng t≈5100–5101, từ 5102 bóng về giữa sân.

## 1. GESTURE t≈5110 — actor là ai?

### 1.1 Trả lời ngắn

- (a) CÓ một gesture giơ/giang tay rõ trong cửa sổ, và chỉ có một gesture cầu thủ rõ như vậy trong 5100–5110. Khoảng rõ nhất (danh nghĩa): **5109.6–5110.2**; cánh tay đã bắt đầu giang từ khoảng 5109.0–5109.4 (mức đọc thấp ở frame nhỏ) và hạ xuống xong trước 5110.6–5110.8.
- (b) Actor mặc **áo xanh nhạt = City**, quần sáng, tất xanh nhạt (crop g_0011). **Số áo: KHÔNG đọc được** (ở 640×360, lưng áo trong crop không hiện chữ số đọc chắc được). Tên cầu thủ: BLANK.
- (c) Sau gesture: **KHÔNG có ai lao lên press**. Cụm hai đội vẫn giữ shape quanh vòng tròn giữa sân, bóng vẫn quanh giữa sân tới ít nhất 5111.8. Gesture KHÔNG được tính là pressing trigger (quy tắc đã chốt). Nội dung gesture (appeal với trọng tài hay tín hiệu cho đồng đội): **UNKNOWN** — clip không cho biết đối tượng nhận hay ý nghĩa.

### 1.2 Bằng chứng theo frame (loạt 5fps, 5108–5112)

| Mốc danh nghĩa | Frame | Thấy gì |
|---|---|---|
| 5108.0 | g_0001 | Cầu thủ City ở mép phải frame, tay xuôi. Chưa có gesture. |
| 5109.0 | f_0019 / g_0006 | Mép phải frame xuất hiện cầu thủ City với cánh tay bắt đầu giang (mức đọc thấp; hai lần tách ở cùng mốc danh nghĩa không giống hệt nhau — xem đầu file). |
| 5109.4 | g_0008 | Cầu thủ City mép phải, hai tay đã giang ngang, mức đọc trung bình. |
| 5109.6 | g_0009 | Hai tay giang ngang rõ. |
| 5109.8 | g_0010 | Hai tay giang ngang rõ. |
| **5110.0** | **g_0011** | **Đỉnh gesture: hai tay giang ngang, áo xanh nhạt rõ nhất.** Crop `crop_gesture_g_0011.jpg`: áo xanh nhạt, quần sáng, tất xanh nhạt; không đọc được số áo. Vị trí: mép phải frame, tiền cảnh, XA cụm bóng (cụm bóng ở giữa-trên frame, quanh vòng tròn giữa sân). Đây là frame khớp với "t≈5110" của dossier về thời điểm, nhưng KHÔNG khớp về đội. |
| 5110.2 | g_0012 | Hai tay vẫn giang, hơi hạ thấp. Crop `crop_gesture_g_0012.jpg` xác nhận cùng một cầu thủ, cùng màu áo. |
| 5110.4 | g_0013 | Tay đang hạ. |
| 5110.6 | g_0014 | Tay đã xuôi. Gesture kết thúc. |
| 5110.8–5111.8 | g_0015–g_0020 | Cầu thủ này đi bộ ở mép phải frame, tay xuôi. Không ai từ cụm bóng lao về phía anh ta hay lao lên phía trước. |

### 1.3 Diễn biến sau gesture (câu (c), kiểm chứng tới 5111.8)

- 5110.6 (g_0014): cụm bóng vẫn ở giữa-trên frame, quanh vòng tròn giữa sân; các cầu thủ đỏ và xanh nhạt đứng/dịch chuyển chậm quanh đó, không có thân người nào ở tư thế sprint hướng về phía carrier.
- 5111.0 (g_0016) và 5111.8 (g_0020): cùng một hình ảnh — hai đội dàn quanh vòng tròn giữa sân, khoảng cách giữa các cầu thủ không thu hẹp đột ngột, không có pha tắc bóng, không có cú sút, không có bóng vào vòng cấm. Shape được GIỮ, không bị phá.
- Kết luận phần (c): sau gesture, **cụm giữ shape; không có pressing episode nào bắt đầu từ gesture**. Đây là bằng chứng âm cho quy tắc "gesture không phải pressing trigger": gesture có, press tiếp theo không có.

### 1.4 Cái gì KHÔNG phải gesture cầu thủ — tránh nhầm

- **5102.0–5102.5 (f_0005, f_0006):** ở giữa-phải frame có một người giang một tay ngang. Crop `crop_mid_f_0005.jpg` / `crop_mid_f_0006.jpg` cho thấy đó là **trọng tài áo đen**, đứng cạnh một cầu thủ City áo xanh nhạt và một cầu thủ Liverpool áo đỏ (cả hai đều tay xuôi). Đây KHÔNG phải gesture cầu thủ, KHÔNG đếm vào câu (a), và ý nghĩa tín hiệu của trọng tài = UNKNOWN (không suy là chỉ hướng/advantage/phạt).
- **Các frame 2fps còn lại (5100–5109.5):** quét tile + đọc full-res các frame chốt (f_0001–f_0011, f_0013–f_0016, f_0019–f_0020) không thấy thêm gesture giang tay rõ nào của cầu thủ đỏ hay cầu thủ xanh nhạt. Các cánh tay vung theo nhịp chạy được loại ra — chỉ tính tư thế hai tay giang ngang giữ qua nhiều frame liên tiếp (như ở 5109.6–5110.2).
- Lưu ý đối chiếu: vòng 06 cycle 8h từng ghi "b_f0003 còn có một cầu thủ đỏ giơ tay ở giữa sân". Trong clip liên tục lần này, ở quanh 5102 (tương đương b_f0003 theo mốc danh nghĩa ±2s của vòng 06), cánh tay giang rõ nhất thuộc về trọng tài áo đen (xem trên), không xác nhận được một gesture đỏ độc lập ở cùng thời điểm. Mâu thuẫn này ghi lại để ba đối chiếu, không tự sửa vòng 06 hay dossier.

### 1.5 Luật tư duy cầu thủ cho gesture (ghi ở mức quan sát, không suy nội dung)

- Perception (cái thấy được): cầu thủ City off-ball, ở mép phải frame, xa cụm bóng, mặt hướng về phía sân (hướng chính xác của mặt = BLANK ở 360p), hai tay giang ngang giữ ~0.6–1.0s rồi hạ.
- Game-state: tỉ số UNKNOWN, phút trận UNKNOWN → không suy động cơ từ tỉ số.
- Style / intent / bước tiếp theo nó chuẩn bị: **UNKNOWN** — clip không cho biết gesture hướng tới ai hay chuẩn bị cho hành động nào. Bước tiếp theo QUAN SÁT ĐƯỢC (không phải suy): hạ tay, đi bộ, giữ vị trí mép phải; không chạy, không press, không nhận bóng trong cửa sổ quan sát tới 5111.8.
- Lối chơi nó phục vụ: BLANK (một gesture đơn lẻ không đủ kết luận lối chơi).
- Consequence: không có pressing episode, không có đổi shape, không có đổi vùng bóng ngay sau gesture.

## 2. NHÃN CỬA SỔ — một cặp hay hai lát cắt?

Nhãn đang xét (theo dossier + vòng 06): **(Liverpool FINAL-THIRD PROBING, City COMPACT BLOCK)** — tức Liverpool thăm dò ở 1/3 cuối sân City, City xếp block nén quanh cầu môn mình.

### 2.1 Bảng từng giây/lát cắt (2fps, đọc full-res frame chốt + tile cho frame còn lại)

Hướng sân: cầu môn City xuất hiện ở góc phải-trên frame ở đầu cửa sổ; về sau cầu môn ra ngoài frame. "Goal-side" dưới đây chỉ tính theo hướng cầu môn đó khi còn trong frame; khi cầu môn đã ra ngoài frame, goal-side = UNKNOWN, không suy.

| Lát cắt (danh nghĩa) | Vùng bóng | Liverpool — từ dữ liệu của chính Liverpool | City — từ dữ liệu của chính City | Restart? | Switch? |
|---|---|---|---|---|---|
| **5100.0–5101.0** (f_0001–f_0003) | Final-third: mép/vòng cấm City ở góc phải-trên frame (f_0001: góc vòng cấm phải-trên; f_0002: cung vòng cấm phải-trên; f_0003: mép vòng cấm ở mép phải frame). Cụm bóng ở quanh đó. | Các áo đỏ áp sát vùng vòng cấm, mặt hướng về cầu môn City, nhiều người trong vòng vài mét quanh cụm bóng. Đọc ở mức shape: phù hợp ứng viên FINAL-THIRD PROBING. Từng đường chuyền / người cầm bóng cụ thể: BLANK (bóng không đọc chắc ở mọi frame 360p). | Các áo xanh nhạt goal-side quanh vòng cấm (giữa cụm bóng và cầu môn), xếp quanh mép vòng cấm, không ai lao lên tới cự ly tắc bóng ở frame nào. Đọc ở mức shape: phù hợp ứng viên COMPACT BLOCK. GK City: BLANK (cầu môn chỉ ló góc, không nhận diện được GK). | Không — bóng trong cuộc, camera liên tục. | Không trong lát cắt này. |
| **5101.5** (f_0004) | Chuyển tiếp: KHÔNG còn vòng cấm nào trong frame; vòng tròn giữa sân đã vào frame trái; cụm bóng ở giữa-phải frame. Vùng bóng không còn chứng minh được là final-third. | Các áo đỏ vẫn ở phía phải frame (hướng về phía cầu môn City đã ra ngoài frame), nhưng khoảng cách tới cầu môn = UNKNOWN vì cầu môn ngoài frame. | Các áo xanh nhạt vẫn goal-side theo hướng cũ, nhưng vì cầu môn ngoài frame nên "block quanh cầu môn" = UNKNOWN từ frame này trở đi, KHÔNG được ghi là "không còn block". | Không. | **Khoảng switch vùng bóng: giữa 5101.0 (frame cuối còn vòng cấm) và 5101.5 (frame đầu không còn vòng cấm).** Đây là khoảng thu hẹp hơn mốc "từ 5102" của vòng 06 — vòng 06 tách 1fps nên frame mẫu đầu tiên ở giữa sân của họ là ~5102; clip 2fps lần này bắt được frame chuyển tiếp 5101.5. |
| **5102.0–5110.0** (f_0005–f_0020, g_0001–g_0011) | Giữa sân: KHÔNG có vòng cấm nào trong bất kỳ frame 2fps nào; cụm bóng quanh vòng tròn giữa sân / đường giữa sân trong mọi frame (f_0005, f_0007, f_0010, f_0013, f_0016, f_0019 đều cho cùng một hình: cụm bóng giữa-trên frame, vòng tròn giữa sân chiếm phần lớn frame). Không có cú sút, không có bóng vào vòng cấm nào đo chắc được. | Các áo đỏ dàn quanh vòng tròn giữa sân, khoảng cách giữa các cầu thủ ~5–15m theo mắt thường (không đo mét chính xác ở 360p), đi bộ/chạy chậm, không có lần lao sprint tới cự ly tắc bóng nào ở frame mẫu. Shape này KHÔNG còn chứng minh được FINAL-THIRD PROBING (vì bóng không ở final-third), và cũng KHÔNG tự nó chứng minh một state mới — tên state cho lát cắt này = BLANK nếu chỉ dùng dữ liệu của chính Liverpool (không suy từ City). | Các áo xanh nhạt dàn quanh vòng tròn giữa sân (một người sâu ở phía dưới vòng tròn, các người khác ở phía trên), đi bộ/chạy chậm, không lao lên press. "COMPACT BLOCK quanh cầu môn" = UNKNOWN (cầu môn ngoài frame suốt lát cắt), KHÔNG được ghi là "City bỏ block" hay "City vẫn block" — cả hai đều không có bằng chứng trong frame. | Không — không có ném biên/phạt góc/phát bóng nào xuất hiện; luật restart → BUILD-UP trước rồi mới switch không kích hoạt vì không có restart trong cửa sổ. | Không có switch shape đột ngột nào quan sát được: không sprint, không co cụm đột ngột, không giãn đội hình đột ngột. Gesture 5109.6–5110.2 không gây switch (xem §1.3). |
| **5110.0–5110.0+ (chỉ để ghi, ngoài nhãn W7 nếu ba tính cửa sổ đúng 5100–5110)** | Giữa sân (như trên). | Như lát cắt trên. | Như lát cắt trên + gesture actor City ở mép phải (xem §1). | Không. | Không. |

### 2.2 Cặp state hai đội — kiểm tra luật phase

- Mọi lát cắt đều giữ cặp state khác nhau (không bao giờ ghi hai đội cùng một state). Ở lát cắt đầu, cặp là (PROBING ứng viên, COMPACT BLOCK ứng viên) — khác nhau. Ở lát cắt sau, nếu ghi tên state thì mỗi đội phải ghi từ dữ liệu của chính mình: Liverpool = shape giữa sân chưa đặt tên (BLANK tên), City = shape giữa sân + block-quanh-cầu-môn UNKNOWN — hai mô tả này khác nhau và đều không suy từ đội kia.
- Cấm suy phủ định đã được áp dụng: KHÔNG suy "City không block → Liverpool đang công", KHÔNG suy "Liverpool không ở final-third → City đang công". Người cầm bóng từng thời điểm = BLANK (bóng 360p không đọc chắc ở mọi frame); vì vậy không đội nào được gán "đang tấn công" chỉ vì đội kia "đang thủ".

### 2.3 Bằng chứng cho CẢ HAI phương án — KHÔNG chọn

**Phương án 1 — Một cặp cho cả cửa sổ 5100–5110: (PROBING, COMPACT BLOCK) vẫn đúng cả cửa sổ.**

- Ủng hộ: shape hai đội KHÔNG switch đột ngột ở bất kỳ frame nào (không sprint press, không co/giãn đột ngột, không restart, không sút, không vào vòng cấm). Nếu nhãn được định nghĩa bằng *shape + quan hệ goal-side của hai đội* chứ không bằng *vùng bóng tuyệt đối*, thì tính liên tục của shape từ 5100 tới 5110 là bằng chứng cho một cặp duy nhất.
- Ủng hộ (yếu): cụm bóng di chuyển từ final-third về giữa sân là di chuyển dần qua các frame (camera pan liên tục theo bóng), không có điểm cắt hay sự kiện nào đánh dấu một phase mới rõ ràng.
- Chống lại: từ 5101.5 trở đi KHÔNG còn bằng chứng trong frame cho thành phần "FINAL-THIRD" (bóng không ở final-third) và KHÔNG còn bằng chứng cho thành phần "COMPACT BLOCK quanh cầu môn" (cầu môn ngoài frame). Nếu nhãn yêu cầu cả hai thành phần này phải quan sát được, phương án 1 thiếu bằng chứng cho ~8.5/10 giây của cửa sổ.

**Phương án 2 — Hai lát cắt: lát 1 (5100–5101) = (PROBING, COMPACT BLOCK); lát 2 (5101.5/5102–5110) = tên khác / BLANK.**

- Ủng hộ: vùng bóng đổi rõ và đo được — frame cuối còn vòng cấm là 5101.0 (f_0003), frame đầu không còn vòng cấm là 5101.5 (f_0004); từ 5102.0 (f_0005) trở đi mọi frame đều là giữa sân quanh vòng tròn giữa sân. Đây là điểm cắt duy nhất trong cửa sổ có bằng chứng hình ảnh rõ (vòng cấm vào/ra frame), khớp với nhận định "từ 5102 bóng về giữa sân" của vòng 06 ở mức 1fps (2fps lần này thu hẹp khoảng cắt xuống 5101.0–5101.5).
- Ủng hộ: ở lát 2, thành phần "FINAL-THIRD" bị bác bằng dữ liệu (bóng ở giữa sân), không phải bằng suy luận — vì vậy nhãn cũ không thể giữ nguyên nghĩa đen cho lát 2.
- Chống lại / thận trọng: lát 2 chưa có tên state thay thế nào được chứng minh từ dữ liệu của từng đội (Liverpool giữa sân = BLANK tên; City block = UNKNOWN vì cầu môn ngoài frame). Hai lát cắt vì vậy là "lát 1 có tên + lát 2 chưa có tên", chưa phải "hai cặp state đầy đủ". Ngoài ra, nếu ba định nghĩa COMPACT BLOCK là shape goal-side nói chung (không bắt buộc cầu môn phải trong frame), thì phần City của lát 2 vẫn có thể tranh luận là block — nhưng bằng chứng trong frame không đủ để chốt vì cầu môn ngoài frame.

**Quyết thuộc về ba.** Báo cáo này không sửa dossier, không chốt nhãn W7, không chọn phương án 1 hay 2.

## 3. Kết luận phân xử

### ĐÃ PHÂN XỬ

1. **Gesture t≈5110: actor là City (áo xanh nhạt), KHÔNG phải Liverpool.** Bằng chứng mạnh nhất: g_0011 (5110.0) + crop, cùng g_0008–g_0012 cho thấy cùng một cầu thủ áo xanh nhạt ở mép phải frame giang tay qua nhiều frame liên tiếp. Dossier cũ ghi Liverpool ở điểm này là KHÔNG khớp màu áo trong clip liên tục.
2. **Gesture chỉ có một, khoảng rõ nhất 5109.6–5110.2** (bắt đầu giang khoảng 5109.0–5109.4, hạ xong trước 5110.6–5110.8 — đọc theo mốc danh nghĩa; xem dung sai ở đầu file).
3. **Sau gesture không có press; cụm giữ shape tới ít nhất 5111.8.** Gesture không phải pressing trigger — có bằng chứng âm trực tiếp.
4. **Vùng bóng rời final-third giữa 5101.0 và 5101.5 (danh nghĩa), và ở giữa sân suốt từ đó tới hết cửa sổ.** Đây là bằng chứng cho phương án hai lát cắt ở mức vùng bóng.
5. **Cánh tay giang ở 5102.0–5102.5 là của trọng tài áo đen, không phải gesture cầu thủ.**

### VẪN BLANK / CHƯA PHÂN XỬ ĐƯỢC

- Tên + số áo của gesture actor (số áo không đọc được ở 360p; tên không đoán).
- Nội dung/đối tượng của gesture (appeal hay tín hiệu đồng đội đều UNKNOWN).
- Người cầm bóng từng thời điểm, từng đường chuyền và class của chúng trong cửa sổ (bóng không đọc chắc ở mọi frame).
- Tên state của lát cắt thứ hai cho từng đội (Liverpool giữa sân = BLANK tên; City block = UNKNOWN vì cầu môn ngoài frame).
- GK hai đội trong cửa sổ (không nhận diện được).
- Tỉ số, phút trận, và mọi động cơ suy từ tỉ số.
- Quyết định cuối: chọn phương án 1 hay 2 cho nhãn W7; sửa dossier hay không — thuộc về ba, không làm trong hạng mục này.

### Không quyết thay ba (ghi rõ)

Không sửa dossier, không chốt nhãn W7, không chốt scorer bàn 3, không chốt CROSS / 3720 / carrier — đúng phạm vi C3.
