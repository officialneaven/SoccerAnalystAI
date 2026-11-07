# Chiến thuật pass 3 — C3: Gesture W7 + nhãn cửa sổ 5100–5110 (chỉ góc chiến thuật)

- ☐ Not done — chỉ hạng mục chiến thuật C3 của pass 3, chưa qua LAP-10X, chưa qua audit theo vòng, chưa qua QC độc lập, không ghi green_bug_free.
- Phạm vi: CHỈ chiến thuật. KHÔNG sửa engine, KHÔNG sửa UI, KHÔNG làm thay phần thông số của chat Hệ thống. KHÔNG sửa bất kỳ file nào khác; 4 file tactics này là file mới duy nhất trong hạng mục này.
- Nguồn video duy nhất: `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, KHÔNG scorebug, KHÔNG đồng hồ). Mọi mốc là thời gian video, KHÔNG quy phút trận. Tỉ số chung cuộc UNKNOWN.
- Nguồn bằng chứng: `../pass3-C3/pass3-C3.md` + `pass3-C3-players.md` + `pass3-C3-events.md` + `pass3-C3-params.md` và crops/frames trong cùng thư mục đó. Hạng mục tactics này KHÔNG tách frame mới — bằng chứng hệ thống đã đủ cho góc chiến thuật, nên không ghi đè hay thêm frame cycle cũ. Nếu ba cần mốc tuyệt đối tới 0.2s thì cần accurate seek (xem pass3-C3.md § đầu: fast seek dung sai ±1–3s; hai lần tách ở mốc danh nghĩa 5109.0 cho hình không giống hệt nhau).
- Quy ước màu áo: đỏ = Liverpool, xanh nhạt = City, đen = trọng tài. Tên cầu thủ: KHÔNG đoán. Số áo: chỉ ghi khi đọc chắc; trong cửa sổ này KHÔNG có số áo nào đọc chắc.
- Luật phase áp dụng: mỗi đội ghi state từ dữ liệu của chính nó, cấm suy phủ định; cặp state hai đội luôn khác nhau; restart → BUILD-UP trước rồi mới switch (không có restart trong cửa sổ này nên luật này không kích hoạt). Cutaway (HLV, CĐV, cận cảnh mặt, replay, ăn mừng) loại ra khỏi state live; stat board quảng cáo (`etisalat`, `GO FOR MORE`) không phải dữ liệu trận đấu, chỉ dùng làm mốc camera.
- Scorer bàn 3 giữ HIGH-theo-ăn-mừng (#42 SEMENYO), chưa frame-proven — không chạm tới trong file này, không dùng làm căn cứ chiến thuật cho W7.

## 1. Tóm tắt chiến thuật — đọc trước để khỏi đọc lệch

1. **Gesture t≈5110 là của City, không phải Liverpool.** Actor mặc áo xanh nhạt, quần sáng, tất xanh nhạt, ở mép phải frame, tiền cảnh, XA cụm bóng (cụm bóng quanh vòng tròn giữa sân). Đỉnh gesture 5110.0 (danh nghĩa), giang tay rõ nhất 5109.6–5110.2, bắt đầu giang khoảng 5109.0–5109.4, hạ xong trước 5110.6–5110.8. Đây là điểm ĐÃ PHÂN XỬ về đội theo bằng chứng frame (pass3-C3 §1, crop `crop_gesture_g_0011.jpg` — đã đọc lại trong hạng mục tactics này: áo xanh nhạt rõ, lưng áo không hiện số đọc chắc được). Trạng thái hồ sơ: FIXES-pass4 (F1) đã ghi dossier sửa từ "Liverpool" sang "City" theo lệnh ba "Fix và tiếp tục". File tactics này KHÔNG tự quyết sửa dossier — chỉ ghi trạng thái đó để khỏi mâu thuẫn với hồ sơ hiện hành.
2. **Gesture này, về chiến thuật, là một tín hiệu không đọc được nội dung và không gây ra hậu quả quan sát được.** Sau gesture tới ít nhất 5111.8: không ai lao lên press, cụm giữ shape quanh vòng tròn giữa sân, vùng bóng không đổi, không sút, không vào vòng cấm, không tắc bóng. Vì vậy gesture KHÔNG phải pressing trigger, KHÔNG phải điểm khởi đầu một episode, và KHÔNG đủ để kết luận lối chơi hay ý đồ đội.
3. **Nội dung gesture = UNKNOWN, không được chọn giữa hai đọc.** "Appeal với trọng tài" hay "tín hiệu cho đồng đội" đều không có bằng chứng: không thấy đối tượng nhận, không thấy hướng mặt đọc chắc ở 360p, không thấy đồng đội nào phản ứng theo một hướng nhất định sau gesture. Ghi một trong hai đọc thành kết luận sẽ là bịa.
4. **Nhãn cửa sổ W7: VẪN CHỜ BA CHỌN — một cặp cho cả cửa sổ hay hai lát cắt.** Bằng chứng vùng bóng ủng hộ điểm cắt (vùng bóng rời final-third giữa 5101.0 và 5101.5, danh nghĩa), nhưng lát cắt thứ hai chưa có tên state chứng minh được cho từng đội (Liverpool giữa sân = BLANK tên; City block = UNKNOWN vì cầu môn ngoài frame). File này trình bày cả hai phương án, KHÔNG chọn thay ba (quyết định #4 trong CLOSING-pass2 §5; xem §3).
5. **Bẫy đã loại, ghi lại để khỏi tái phạm:** tay giang ở 5102.0–5102.5 là của **trọng tài áo đen**, không phải gesture cầu thủ (crop `crop_mid_f_0005.jpg` / `crop_mid_f_0006.jpg`). Vòng 06 từng ghi một cầu thủ đỏ giơ tay quanh b_f0003 — clip liên tục pass 3 ở quanh 5102 chỉ xác nhận rõ tay trọng tài; mâu thuẫn này ghi lại để ba đối chiếu, không tự sửa vòng 06.
6. **Không có mâu thuẫn mới nào với ba điểm đã phân xử** (xem §5): kiểm chứng lại crop g_0011 trong hạng mục này không cho bằng chứng ngược về đội của gesture actor; không có bằng chứng nào trong cửa sổ này chạm tới W5 hay carrier W4, nên hai điểm đó không được mở lại ở đây.

## 2. Gesture W7 đọc theo chiến thuật

### 2.1 Actor là ai — chỉ ghi điều frame cho phép

| Mục | Ghi |
|---|---|
| Đội | City (áo xanh nhạt) — đã phân xử về đội, xem §1.1 |
| Vị trí trong frame | Mép phải frame, tiền cảnh, xa cụm bóng |
| Vai trò quan sát được | Off-ball trong toàn bộ cửa sổ quan sát tới 5111.8: không cầm bóng, không nhận bóng, không tham gia cụm bóng |
| Số áo | Không đọc được (lưng áo trong crop 640×360 không hiện chữ số đọc chắc được) |
| Tên | BLANK — không đoán, không phiên âm từ lưng áo mờ |
| Vị trí chiến thuật (DF/MF/FW, biên/trung lộ) | BLANK — position ≠ role; frame không cho dữ liệu formation, không gán nhãn vị trí FM. Chỉ ghi "mép phải frame" là vị trí trong hình, không phải vị trí chiến thuật |
| Hành động | Hai tay giang ngang, giữ ~0.6–1.0s ở mức rõ nhất, rồi hạ; sau đó đi bộ, giữ vị trí mép phải |
| Đối tượng nhận / nội dung | UNKNOWN — appeal hay tín hiệu đồng đội đều không chứng minh được |
| Bước tiếp theo quan sát được | Hạ tay → đi bộ → giữ vị trí. Không chạy, không press, không nhận bóng tới 5111.8 |

### 2.2 Vì sao gesture này không phải pressing trigger — đối chiếu catalog P2-4

Catalog pressing P2-4 phân loại HÀNH VI (T1 single-side approach, T2 back-pressure pursuit, T3 goal-side approach; T4 transition chase, T5 coordinated/clamp, T6 press-out/swarm đều = 0 ca đủ chuẩn trong mẫu đó). Gesture W7 không khớp bất kỳ loại nào:

- Không có approach: actor không di chuyển về phía carrier hay về phía cụm bóng; actor đứng ở mép phải frame, xa cụm bóng, rồi đi bộ tại chỗ.
- Không có pursuit: không có thu hẹp khoảng cách nào quan sát được sau gesture, ngược với T2 (bám sau lưng carrier) và ngược với chase (thu hẹp khoảng cách).
- Không có clamp/swarm: không có thêm cầu thủ nào cùng lao lên sau gesture; cụm giữ nguyên shape.
- Không có carrier xác định để đối chiếu: người cầm bóng từng thời điểm trong cửa sổ = BLANK (bóng 360p không đọc chắc), nên không thể nói gesture "nhắm vào" ai.

Kết luận chiến thuật: gesture là một **tín hiệu đơn lẻ không kèm hành động tiếp theo** trong cửa sổ quan sát. Trong ngôn ngữ catalog, nó không tạo ra episode — đếm nó như một episode pressing sẽ là sai loại.

### 2.3 Sáu tầng tư duy cho gesture actor (mức quan sát, không suy nội dung)

1. Perception: cầu thủ City off-ball, mép phải frame, xa cụm bóng, hai tay giang ngang giữ qua nhiều frame liên tiếp rồi hạ.
2. Game-state: tỉ số UNKNOWN, phút trận UNKNOWN, bóng trong cuộc ở giữa sân, không restart, không set-piece — mọi động cơ gắn với tỉ số đều bị cấm suy.
3. Style: BLANK — một gesture đơn lẻ không xác định được style đội.
4. Intent: UNKNOWN — đối tượng nhận và ý nghĩa đều không thấy trong clip.
5. Action: giang tay → hạ tay → đi bộ, giữ vị trí mép phải (quan sát được, không phải suy).
6. Consequence: không press, không đổi shape, không đổi vùng bóng tới 5111.8.

Điểm chiến thuật rút ra duy nhất ở mức này: **một đội có thể phát tín hiệu mà không đổi shape ngay sau đó** — vì vậy không được dùng "có gesture" làm proxy cho "sắp press" hay "đổi trạng thái". Muốn biết gesture có ý nghĩa chiến thuật gì, cần ít nhất một trong ba thứ mà cửa sổ này không có: (a) đồng đội phản ứng đo được sau gesture, (b) hướng mặt/đối tượng nhận đọc chắc, (c) chuỗi tiếp theo cho thấy cùng một mẫu gesture đi kèm cùng một hành động ở ca khác. Cả ba đều BLANK ở đây.

### 2.4 Gesture này khác gì "cầu thủ giơ tay xin bóng" thường thấy

Không kết luận được — và chính đó là điểm cần ghi rõ. Trong bóng đá, một cầu thủ off-ball giơ tay có thể là xin bóng, phàn nàn, hay ra hiệu chiến thuật, nhưng phân biệt ba đọc đó cần: bóng có tới được actor không (không — actor không nhận bóng tới 5111.8), trọng tài có phản ứng không (không quan sát được phản ứng nào gán chắc cho gesture này), đồng đội có đổi hướng di chuyển không (không — cụm giữ shape). Vì cả ba kiểm chứng đều âm hoặc BLANK, file này giữ gesture ở mức "tín hiệu chưa đọc được", không nâng thành một loại hành vi chiến thuật có tên.

## 3. Nhãn cửa sổ W7 — hai phương án trình bày cho ba chọn, KHÔNG chọn thay ba

Nhãn đang xét (dossier + vòng 06): **(Liverpool FINAL-THIRD PROBING, City COMPACT BLOCK)** — Liverpool thăm dò ở 1/3 cuối sân City, City xếp block nén quanh cầu môn mình.

### 3.1 Bảng lát cắt theo góc chiến thuật (mỗi đội từ dữ liệu của chính nó)

| Lát cắt (video t, danh nghĩa) | Vùng bóng | Liverpool — từ dữ liệu của chính Liverpool | City — từ dữ liệu của chính City | Cặp state có ghi được không? |
|---|---|---|---|---|
| 5100.0–5101.0 | Final-third: vòng cấm City ở góc phải-trên frame | Các áo đỏ áp sát vùng vòng cấm, mặt hướng về cầu môn City, nhiều người trong vòng vài mét quanh cụm bóng. Đọc ở mức shape: phù hợp ứng viên FINAL-THIRD PROBING. Từng đường chuyền / người cầm bóng: BLANK | Các áo xanh nhạt goal-side quanh mép vòng cấm, không ai lao lên tới cự ly tắc bóng ở frame nào. Đọc ở mức shape: phù hợp ứng viên COMPACT BLOCK. GK City: BLANK (cầu môn chỉ ló góc) | CÓ ở mức ứng viên: (PROBING ứng viên, COMPACT BLOCK ứng viên) — khác nhau, đúng luật phase |
| 5101.0–5101.5 | Chuyển tiếp: frame cuối còn vòng cấm (f_0003, 5101.0) → frame đầu không còn vòng cấm (f_0004, 5101.5) | Các áo đỏ vẫn ở phía phải frame, nhưng khoảng cách tới cầu môn = UNKNOWN vì cầu môn ngoài frame | Vẫn goal-side theo hướng cũ, nhưng "block quanh cầu môn" từ đây trở đi = UNKNOWN, KHÔNG được ghi là "không còn block" | Khoảng switch vùng bóng duy nhất có bằng chứng hình ảnh trong cửa sổ. Lý do switch (lần chạm gây ra) = BLANK — lần chạm không đọc chắc; nhóm lý do tỉ số + thời gian còn lại bị cấm áp dụng (video không scorebug/đồng hồ) |
| 5102.0–5110.0 (+ kiểm chứng tới 5111.8) | Giữa sân: cụm bóng quanh vòng tròn giữa sân trong mọi frame 2fps; không sút, không vào vòng cấm, không restart | Các áo đỏ dàn quanh vòng tròn giữa sân, đi bộ/chạy chậm, không có lần lao sprint tới cự ly tắc bóng nào ở frame mẫu. Shape này KHÔNG còn chứng minh được FINAL-THIRD PROBING (bóng không ở final-third), và cũng KHÔNG tự nó chứng minh một state mới — tên state = BLANK | Các áo xanh nhạt dàn quanh vòng tròn giữa sân, đi bộ/chạy chậm, không lao lên press. "COMPACT BLOCK quanh cầu môn" = UNKNOWN (cầu môn ngoài frame suốt lát cắt) — KHÔNG ghi "City bỏ block" hay "City vẫn block" | KHÔNG đủ để ghi một cặp state đầy đủ có tên: Liverpool = shape giữa sân chưa đặt tên (BLANK tên); City = shape giữa sân + block-quanh-cầu-môn UNKNOWN. Hai mô tả khác nhau và đều không suy từ đội kia, nhưng chưa phải một cặp state có tên |

### 3.2 Phương án 1 — Một cặp cho cả cửa sổ: (PROBING, COMPACT BLOCK) vẫn đúng cả 5100–5110

- Ủng hộ: shape hai đội KHÔNG switch đột ngột ở bất kỳ frame nào — không sprint press, không co/giãn đột ngột, không restart, không sút, không vào vòng cấm. Nếu nhãn được định nghĩa bằng *shape + quan hệ goal-side* chứ không bằng *vùng bóng tuyệt đối*, tính liên tục của shape từ 5100 tới 5110 là bằng chứng cho một cặp duy nhất.
- Ủng hộ (yếu): cụm bóng di chuyển từ final-third về giữa sân dần qua camera pan liên tục, không có điểm cắt hay sự kiện nào đánh dấu một phase mới rõ ràng.
- Chống lại: từ 5101.5 trở đi KHÔNG còn bằng chứng trong frame cho thành phần "FINAL-THIRD" (bóng ở giữa sân) và KHÔNG còn bằng chứng cho thành phần "COMPACT BLOCK quanh cầu môn" (cầu môn ngoài frame). Nếu nhãn yêu cầu cả hai thành phần phải quan sát được, phương án 1 thiếu bằng chứng cho ~8.5/10 giây của cửa sổ.
- Hệ quả chiến thuật nếu ba chọn phương án 1: W7 được đọc là một spell thăm dò/block kéo dài, trong đó vùng bóng lùi về giữa sân nhưng quan hệ chiến thuật hai đội không đổi. Đọc này phải ghi kèm caveat: thành phần vùng của nhãn chỉ đúng ở lát đầu.

### 3.3 Phương án 2 — Hai lát cắt: lát 1 (5100–5101) = (PROBING, COMPACT BLOCK); lát 2 (5101.5/5102–5110) = chưa có tên

- Ủng hộ: vùng bóng đổi rõ và đo được — frame cuối còn vòng cấm là 5101.0, frame đầu không còn vòng cấm là 5101.5; từ 5102.0 trở đi mọi frame đều là giữa sân. Đây là điểm cắt duy nhất trong cửa sổ có bằng chứng hình ảnh rõ, khớp với nhận định "từ 5102 bóng về giữa sân" của vòng 06 ở mức 1fps (2fps thu hẹp khoảng cắt xuống 5101.0–5101.5).
- Ủng hộ: ở lát 2, thành phần "FINAL-THIRD" bị bác bằng dữ liệu (bóng ở giữa sân), không phải bằng suy luận — nhãn cũ không thể giữ nguyên nghĩa đen cho lát 2.
- Chống lại / thận trọng: lát 2 chưa có tên state thay thế nào chứng minh được từ dữ liệu từng đội. Hai lát cắt vì vậy là "lát 1 có tên + lát 2 chưa có tên", chưa phải "hai cặp state đầy đủ". Ngoài ra, nếu ba định nghĩa COMPACT BLOCK là shape goal-side nói chung (không bắt buộc cầu môn phải trong frame), phần City của lát 2 vẫn có thể tranh luận là block — nhưng bằng chứng trong frame không đủ để chốt vì cầu môn ngoài frame.
- Hệ quả chiến thuật nếu ba chọn phương án 2: W7 không còn là một spell duy nhất; lát 2 trở thành một spell giữa sân chưa đặt tên, cần học từ trận thật kể cả state chưa có tên (luật phase: không ép quan sát vào khung cũ). Đặt tên cho lát 2 là việc riêng sau này, không làm trong file này.

### 3.4 Khuyến nghị trình bày (không phải quyết định)

Về mặt bằng chứng, phương án 2 mô tả đúng vùng bóng hơn; về mặt shape, phương án 1 mô tả đúng tính liên tục hơn. Hai phương án không mâu thuẫn nhau ở mức quan sát — chúng khác nhau ở **định nghĩa nhãn**: nhãn gắn với vùng bóng tuyệt đối thì chọn hai lát cắt; nhãn gắn với shape + quan hệ goal-side thì giữ một cặp. Vì định nghĩa đó thuộc về ba (và liên quan tới quyết định #16 ở CLOSING-pass2 §5 về ngưỡng phân loại: possession phải phân giải được từ bóng hay vùng bóng + hướng di chuyển ở mức tin cậy trung bình cũng đủ), file này DỪNG ở việc trình bày, không chọn.

## 4. Đọc chiến thuật tổng thể của cửa sổ W7

1. **W7 không phải một cửa sổ chuyển trạng thái (transition).** Không có sprint đuổi bóng, không có đổi bóng quan sát được, không có đội nào dâng line hay co line đột ngột. So với ứng viên chase W5 (đã bị loại thành "chạy song song rồi phân kỳ" ở pass3-C2) và với các đợt build-up sau thủng lưới ở P2-2 (có di chuyển vùng rõ qua nhiều tuyến), W7 là cửa sổ **giữ shape**: bóng lùi từ final-third về giữa sân nhưng cả hai đội vẫn dàn quanh bóng ở nhịp đi bộ/chạy chậm.
2. **City trong cửa sổ này không press — nhưng đó là quan sát, không phải luật đội.** Không có pressing episode nào của City trong 5100–5111.8, kể cả sau gesture của chính cầu thủ City. Điểm này khớp với quan sát P2-2 (City không có episode press có tổ chức nào trong 4 cửa sổ sau khi ghi bàn), nhưng W7 không phải cửa sổ sau bàn thắng và không đủ để nâng thành "City không press khi dẫn" hay bất kỳ luật đội nào — tỉ số UNKNOWN, phút trận UNKNOWN, và đây chỉ là một cửa sổ 10s.
3. **Liverpool trong cửa sổ này không sút, không vào vòng cấm sau lát đầu.** Từ 5102 trở đi, Liverpool ở giữa sân với shape dàn đều, không có lần lao tới cự ly tắc bóng nào ở frame mẫu. Không ghi Liverpool "mất bóng" hay "bị đẩy lùi" — sự kiện đổi bóng (nếu có) nằm trong khoảng 5101.0–5101.5 nhưng lần chạm gây ra không đọc chắc, nên cơ chế lùi vùng = BLANK.
4. **Gesture không làm thay đổi đọc chiến thuật của cửa sổ.** Dù actor là City hay Liverpool (trước khi phân xử), gesture vẫn xa cụm bóng, vẫn không kèm press, vẫn không đổi shape. Việc phân xử đội của actor quan trọng cho tính đúng đắn của hồ sơ, nhưng không đổi kết luận chiến thuật: gesture là tín hiệu chưa đọc được, không phải trigger.

## 5. Đối chiếu điểm đã phân xử — không làm lại, không sửa ngược

| Điểm đã phân xử (theo lệnh hạng mục + FIXES-pass4) | Trạng thái trong file tactics này | Có bằng chứng ngược mới không? |
|---|---|---|
| Gesture t≈5110 actor là City (áo xanh nhạt), KHÔNG phải Liverpool | Giữ nguyên. Crop g_0011 đọc lại trong hạng mục này: áo xanh nhạt rõ, số áo không đọc được — khớp, không thêm, không bớt | KHÔNG — không có frame nào trong cửa sổ này cho actor áo đỏ giang tay ở t≈5110 |
| W5 KHÔNG phải transition chase mà là chạy song song rồi phân kỳ | Không mở lại — W5 không thuộc cửa sổ W7, không có bằng chứng mới nào về W5 trong file này | KHÔNG (không chạm tới) |
| Carrier W4 chuỗi cận là #22, tên vẫn BLANK; presser KHÔNG gán Khusanov từ cutaway | Không mở lại — W4 không thuộc cửa sổ W7 | KHÔNG (không chạm tới) |
| Tay giang 5102.0–5102.5 là trọng tài áo đen | Giữ nguyên theo pass3-C3 §1.4; ghi lại để ba đối chiếu với ghi chú vòng 06 về cầu thủ đỏ giơ tay quanh b_f0003, không tự sửa vòng 06 | KHÔNG — crop_mid f_0005/f_0006 vẫn là trọng tài áo đen |

## 6. Điểm BLANK — danh sách chốt cho góc chiến thuật

1. Tên + số áo của gesture actor (số áo không đọc được ở 360p; tên không đoán).
2. Nội dung / đối tượng nhận của gesture (appeal hay tín hiệu đồng đội đều UNKNOWN).
3. Tên state lát cắt thứ hai cho từng đội (Liverpool giữa sân = BLANK tên; City block = UNKNOWN vì cầu môn ngoài frame).
4. Người cầm bóng từng thời điểm, từng đường chuyền và class của chúng trong cửa sổ (bóng không đọc chắc ở mọi frame) — vì vậy mọi class file 61 và flag file 54 trong cửa sổ = BLANK (chi tiết ở tactics-pass3-C3-events.md).
5. Lý do switch vùng bóng 5101.0–5101.5 (lần chạm gây ra không đọc chắc; nhóm lý do tỉ số + thời gian còn lại bị cấm áp dụng).
6. GK hai đội trong cửa sổ (không nhận diện được).
7. Vị trí chiến thuật / nhãn FM của bất kỳ cầu thủ nào trong cửa sổ (không có dữ liệu formation).
8. Quyết định cuối về nhãn W7 (một cặp hay hai lát cắt) và mọi quyết định còn chờ ba trong CLOSING-pass2 §5 / CLOSING 8h §4/§5 — không quyết thay trong file này.

## 7. Các quyết định vẫn chờ ba — chỉ ghi trạng thái, không quyết

- Nhãn W7: một cặp hay hai lát cắt (CLOSING-pass2 §5 #4) — VẪN CHỜ, bằng chứng cả hai phương án ở §3.
- Gesture: hồ sơ đã sửa sang City theo FIXES-pass4 F1 (lệnh ba "Fix và tiếp tục"); việc ghi chú kèm hay giữ cả hai đọc trong lịch sử dossier là việc của ba nếu ba muốn điều chỉnh thêm — file này không tự sửa thêm.
- Ngưỡng phân loại hệ thống vs chiến thuật (CLOSING-pass2 §5 #16) — quyết định này sẽ ảnh hưởng trực tiếp tới cách đọc W7 (vùng bóng + hướng di chuyển ở mức tin cậy trung bình có đủ gán state không), nên nhãn W7 không nên chốt trước khi ba phân xử ngưỡng này; file này chỉ ghi mối liên hệ đó.
- Tất cả quyết định còn lại trong CLOSING-pass2 §5 và CLOSING 8h §4/§5 (scorer bàn 3, L15 bàn 3, segment B vòng 06, CROSS, 3720, carrier W4, các bổ sung §3 CLOSING 8h, v.v.) — KHÔNG chạm tới, KHÔNG quyết thay.
