# Cầu thủ / role — vòng 6, video t=900–905 (W2) + t=5100–5110 (W7)

- ☐ Not done — vòng 6 chỉ, chưa qua LAP-10X, chưa qua QC độc lập.
- Quy tắc ghi: số áo không đọc được → ghi role + "số áo không đọc được", KHÔNG đoán tên. Không có cầu thủ nào đọc được số áo chắc chắn trong hai đoạn này ở 360p — toàn bộ card dưới đây đều không có số áo, không có tên. Vệt số mờ trên một vài lưng áo (ví dụ áo đỏ ở góc dưới-trái a_f0006) không được ghi thành số, vì không đọc chắc.
- Màu áo: City = xanh nhạt, Liverpool = đỏ, thủ môn City ở đoạn A = xanh lá, trọng tài = áo đen. Cầu môn hai đội không cùng lúc trong frame ở đoạn nào — vị trí chỉ ghi tương đối trong frame (trên frame = phía biên xa, dưới frame = phía gần camera, trái/phải frame = theo hướng camera, không phải cánh trái/phải thật của sân).
- Frame tham chiếu: đoạn A `tactics/frames-vong06/a_fNNNN.jpg` (a_f0001 ≈ t900, a_f0006 ≈ t905); đoạn B `tactics/frames-vong06/b_fNNNN.jpg` (b_f0001 ≈ t5100, b_f0011 ≈ t5110); dung sai ±2s. Không có frame cutaway / cận cảnh / graphic nào trong hai đoạn — mọi card dưới đây đều là cầu thủ trong frame rộng live.
- **Quy tắc không gộp card:** 1fps + 360p không xác định chắc được một cầu thủ ở frame này có phải cùng người với một cầu thủ ở vị trí khác ở frame sau hay không, trừ khi vị trí + màu áo + hướng di chuyển khớp liên tục. Các card dưới đây ghi theo ROLE / VỊ TRÍ TRONG FRAME, không ghi theo danh tính cá nhân — cùng một cầu thủ thật có thể xuất hiện trong hai card role khác nhau ở hai thời điểm, và điều đó được ghi rõ thay vì gộp bừa. Ngoại lệ duy nhất được ghi là "cùng người" ở mức khớp liên tục: cầu thủ City giơ tay ở b_f0010–b_f0011 (cùng màu áo, cùng vị trí phía phải frame, cùng dáng tay qua 2 frame liên tiếp).

## A. Đoạn A (900–905) — Liverpool cầm bóng, City block

### LIV-CARRIER BIÊN TRÁI PHÍA GẦN CAMERA — vai trò: carrier mở đoạn, số áo không đọc được
- Vị trí: phía dưới-trái frame ở t≈900 (a_f0001), bóng ở chân — frame duy nhất của đoạn A thấy rõ bóng ở chân một carrier.
- Số áo: không đọc được.
- Hành động: giữ bóng ở biên trái phía gần camera, trước mặt có một cầu thủ City áo xanh nhạt đứng goal-side nhưng không vào cự ly tắc bóng. Sau a_f0001, vùng bóng dịch vào trong (a_f0002 trở đi) — có phải cùng carrier này đã đưa bóng vào trong hay bóng đã đổi chân = BLANK (đường chuyền / carry nối tiếp không đọc chắc ở 360p).
- Vai trò theo phase: FINAL-THIRD PROBING — carrier ở final-third nhưng chưa xuyên line, chưa vào vòng cấm.

### LIV-CÁC CẦU THỦ QUANH MÉP VÒNG CẤM — vai trò: nhóm probing, số áo không đọc được
- Vị trí: quanh mép vòng cấm / vòng cung phía trên frame ở a_f0003–a_f0006; một người trong nhóm đứng sát một cầu thủ xanh ở mép vòng cấm ở a_f0004 (xem card City dưới đây).
- Số áo: không đọc được; không card riêng từng người.
- Hành động: giữ vị trí quanh vòng cấm, không có carry xuyên vào vòng cấm, không có sút, không có tranh chấp thắng/thua nào đo chắc được. Từng lần chạm bóng, từng đường chuyền của nhóm này = BLANK.
- Vai trò theo phase: FINAL-THIRD PROBING suốt đoạn A, không chuyển sang PENETRATION trong đoạn.

### LIV-CÁC CẦU THỦ Ở PHÍA PHẢI FRAME (XA CẦU MÔN HƠN) — vai trò: người hỗ trợ phía sau vùng bóng, số áo không đọc được
- Vị trí: phía phải frame ở a_f0001–a_f0006 (xa cầu môn City ở góc trái-trên hơn so với nhóm quanh vòng cấm).
- Số áo: không đọc được; không card riêng từng người.
- Hành động: giữ vị trí / dịch theo vùng bóng, không có chạy chỗ xuyên line, không có sút nào đo được. Ai trong số họ là "người ở lại phía sau" (rest defence) và ai là "người đang di chuyển lên hỗ trợ" = BLANK — không phân biệt được ở 360p, không gán rest defence count cho nhóm này.
- Vai trò theo phase: FINAL-THIRD PROBING (phần hỗ trợ của đợt probing), không phải là một state riêng.

### CITY-HÀNG BLOCK QUANH VÒNG CẤM — vai trò: nhóm block, số áo không đọc được
- Vị trí: goal-side quanh vòng cấm / mép vòng cấm ở a_f0001–a_f0006, xếp thành hàng ngang trước vòng cấm rõ nhất ở a_f0005–a_f0006.
- Số áo: không đọc được; không card riêng từng người.
- Hành động: giữ vị trí goal-side, dịch ngang theo vùng bóng Liverpool, không lao lên áp sát carrier tới cự ly tắc bóng, không kẹp 2 người trong cả 6 frame. Lần gần nhất là ở a_f0004: một cầu thủ trong nhóm ở tư thế thấp sát đất quanh mép vòng cấm, một cầu thủ đỏ đứng sát phía sau (xem crop `check-vong06-a04-arc.jpg`) — nguyên nhân tư thế thấp = UNKNOWN, outcome của lần tiếp cận này = BLANK (không phân giải được là xoạc bóng, ngã sau va chạm hay đứng kèm ở tư thế thấp).
- Vai trò theo phase: COMPACT BLOCK suốt đoạn A, không chuyển sang press trong đoạn.

### CITY-THỦ MÔN — vai trò: thủ môn City, áo xanh lá
- Vị trí: trong cầu môn City ở góc trái-trên frame, thấy rõ ở a_f0002–a_f0005; ở a_f0001 và a_f0006 cầu môn đã ra ngoài / chỉ còn một phần ở góc frame nên thủ môn không quan sát được ở hai frame đó.
- Số áo: không đọc được.
- Hành động: đứng trong cầu môn, không có sút nào tới cầu môn trong đoạn A nên không có save, không có dive, không có phát bóng nào quan sát được. Không ghi "thủ môn không dive" — không có sút thì không có dive để mà quan sát.
- Vai trò theo phase: COMPACT BLOCK (phần cầu môn của block) — thủ môn là một thành viên của shape block, không phải là một state riêng.

### LIV-THỦ MÔN — vai trò: thủ môn Liverpool
- Vị trí: ngoài frame trong suốt đoạn A (cầu môn Liverpool không vào frame).
- Số áo: không đọc được; màu áo thủ môn Liverpool trong đoạn này cũng không quan sát được (không được lấy màu áo ở các vòng bàn thắng gán sang đoạn này như dữ liệu của đoạn này, chỉ ghi là ngoài frame).
- Hành động: BLANK.

## B. Đoạn B (5100–5110) — Liverpool probing rồi recycle về giữa sân, City goal-side shape

### LIV-NHÓM ÁP SÁT VÙNG VÒNG CẤM Ở ĐẦU ĐOẠN — vai trò: nhóm probing đầu đoạn, số áo không đọc được
- Vị trí: áp sát vùng vòng cấm City ở góc phải-trên frame ở b_f0001; ở b_f0002 vẫn ở phía phải frame (hướng về cầu môn City).
- Số áo: không đọc được; không card riêng từng người.
- Hành động: giữ bóng / áp sát vùng final-third trong 1–2 giây đầu đoạn, sau đó vùng bóng rời final-third (xem card tiếp theo). Từng đường chuyền của nhóm này = BLANK.
- Vai trò theo phase: FINAL-THIRD PROBING ở 5100–5101, sau đó chuyển sang POSSESSION RECYCLE (ứng viên) cùng với phần còn lại của đội khi vùng bóng về giữa sân — không phải hai nhóm người khác nhau, mà là cùng một đợt giữ bóng đổi vùng, ghi rõ để khỏi tưởng là hai đợt khác nhau.

### LIV-NHÓM DÀN RỘNG QUANH VÒNG TRÒN GIỮA SÂN — vai trò: nhóm recycle, số áo không đọc được
- Vị trí: dàn rộng quanh vòng tròn giữa sân ở b_f0003–b_f0011 (vòng tròn giữa sân là mốc, vào frame từ b_f0003).
- Số áo: không đọc được; không card riêng từng người.
- Hành động: giữ bóng ở giữa sân, dịch ngang / giữ vị trí quanh vòng tròn, không có carry xuyên line, không có chuyền xuyên tuyến, không có sút nào đo chắc được. Bóng ở đâu trong từng frame = BLANK ở hầu hết frame B — chỉ ghi possession ở mức đội (các áo đỏ chiếm đa số visible quanh vùng bóng) kèm độ tin cậy trung bình, không ghi carrier cụ thể nào.
- Vai trò theo phase: POSSESSION RECYCLE (ứng viên, xem tactics-vong-06.md §2) ở 5102–5110 — giữ bóng ở giữa sân sau một lần probing không xuyên được, chưa phải BUILD-UP mới, chưa phải PROGRESSION.

### LIV-CẦU THỦ ĐỎ GIƠ TAY Ở GIỮA SÂN — vai trò: người giơ tay ra hiệu (ứng viên), số áo không đọc được
- Vị trí: giữa-phải frame ở b_f0003 (t≈5102), trong nhóm recycle của Liverpool.
- Số áo: không đọc được.
- Hành động: giơ một tay sang ngang trong 1 frame rõ. Đối tượng nhận (đồng đội hay trọng tài) = UNKNOWN; ý nghĩa (ra hiệu vị trí, appeal, hay chỉ tay chỉ hướng) = UNKNOWN.
- Vai trò theo phase: vẫn là một thành viên của nhóm recycle — cử chỉ này không đi kèm với đợt press nào sau đó (b_f0004–b_f0011 vẫn không có press), nên không ghi thành "người kích hoạt press". Quan trọng: **đây là cử chỉ đỏ ở t≈5102, KHÔNG phải cử chỉ ở t=5110** — không được gộp hai cử chỉ này thành một, và không được dùng cử chỉ này để xác nhận claim dossier "Liverpool giang tay ở t=5110" (xem card City giơ tay dưới đây và tactics-vong-06.md §8.1).

### CITY-NHÓM GOAL-SIDE QUANH VÒNG CẤM Ở ĐẦU ĐOẠN — vai trò: nhóm block đầu đoạn, số áo không đọc được
- Vị trí: goal-side quanh vùng vòng cấm City ở góc phải-trên frame ở b_f0001; ở b_f0002 vẫn ở phía phải frame.
- Số áo: không đọc được; không card riêng từng người.
- Hành động: giữ vị trí goal-side quanh vòng cấm trong 1–2 giây đầu đoạn. Từ b_f0003 trở đi, nhóm này (và cầu môn City) ra ngoài frame phải = UNKNOWN — không được kéo dài card này sang cả đoạn B.
- Vai trò theo phase: COMPACT BLOCK ở 5100–5101, sau đó = UNKNOWN (ngoài frame), không phải "vẫn block suốt đoạn".

### CITY-CÁC CẦU THỦ VISIBLE Ở GIỮA SÂN — vai trò: nhóm goal-side shape visible, số áo không đọc được
- Vị trí: phía phải vòng tròn giữa sân (phía cầu môn City) và rải quanh giữa sân ở b_f0003–b_f0011; số visible là 2–4 người (khoảng visible, không phải số toàn đội).
- Số áo: không đọc được; không card riêng từng người.
- Hành động: giữ vị trí goal-side / dàn quanh giữa sân, không lao lên áp sát carrier đỏ nào tới cự ly tranh chấp trong cả 9 frame của lát này. Từng lần chạm bóng, từng đường chuyền của nhóm này = BLANK (City không phải đội cầm bóng trong đoạn B ở mức đo chắc).
- Vai trò theo phase: GOAL-SIDE SHAPE (chỉ phần visible) ở 5102–5110 — không đặt tên state đầy đủ cho City ở lát này, vì phần block sát cầu môn ngoài frame = UNKNOWN.

### CITY-CẦU THỦ GIƠ TAY Ở PHÍA PHẢI FRAME — vai trò: người giơ tay ra hiệu (ứng viên), số áo không đọc được
- Vị trí: phía phải frame, đứng một mình, ở b_f0010 (t≈5109) và b_f0011 (t≈5110) — cùng màu áo (xanh nhạt), cùng vị trí, cùng dáng tay qua 2 frame liên tiếp nên ghi là cùng một người ở mức khớp liên tục.
- Số áo: không đọc được.
- Hành động: giơ một tay sang ngang (tay phải duỗi ngang, xem crop `crop-vong06-b11-right.jpg`); không có cầu thủ đối phương nào ở gần để mà appeal một pha tranh chấp cụ thể. Đối tượng nhận + ý nghĩa = UNKNOWN.
- Vai trò theo phase: vẫn là một thành viên của nhóm goal-side shape visible của City — cử chỉ này không đi kèm với đợt press nào sau đó (đoạn kết ở b_f0011 khi hai đội vẫn dàn quanh giữa sân), nên không ghi thành "người kích hoạt press" hay "người appeal penalty".
- **Điểm tranh chấp với dossier:** đây là cầu thủ giơ tay rõ nhất ở t≈5110, và cầu thủ này mặc áo xanh (City), không phải áo đỏ (Liverpool). Dossier ghi "cầu thủ Liverpool giang tay ở t=5110" — bằng chứng frame này không xác nhận claim đó ở mức màu áo. Vòng này không khẳng định dossier sai hoàn toàn (có thể có một cầu thủ đỏ khác giơ tay ở vị trí khác trong frame mà 360p không phân giải chắc), nhưng ghi rõ: claim "Liverpool giang tay ở t=5110" = CHƯA ĐƯỢC XÁC NHẬN, có bằng chứng ngược ở mức màu áo. Xem tactics-vong-06.md §8.1.

### CITY-THỦ MÔN — vai trò: thủ môn City
- Vị trí: cầu môn City ngoài frame từ b_f0002 trở đi trong suốt đoạn B (chỉ b_f0001 có vùng vòng cấm trong frame, nhưng thủ môn không phân giải chắc được ngay cả ở b_f0001).
- Số áo: không đọc được; màu áo thủ môn City trong đoạn B cũng không quan sát được chắc chắn (không được lấy màu xanh lá ở đoạn A gán sang đoạn B như dữ liệu của đoạn B, chỉ ghi là ngoài frame / không phân giải được).
- Hành động: BLANK — không có frame nào cho thấy thủ môn City chạm bóng, phát bóng hay đứng ở vị trí nào trong đoạn B.

### LIV-THỦ MÔN — vai trò: thủ môn Liverpool
- Vị trí: ngoài frame trong suốt đoạn B (cầu môn Liverpool không vào frame).
- Số áo: không đọc được; màu áo cũng không quan sát được trong đoạn này.
- Hành động: BLANK.

## C. Trọng tài và những gì KHÔNG có trong hai đoạn

### TRỌNG TÀI — vai trò: trọng tài, áo đen
- Vị trí: giữa frame ở đoạn A (a_f0003–a_f0006, quanh mép vòng cấm) và giữa frame ở đoạn B (b_f0003–b_f0009, quanh vòng tròn giữa sân).
- Hành động: di chuyển theo vùng bóng, không có quyết định nào quan sát được trong hai đoạn (không thổi phạt, không chỉ tay vào chấm phạt đền, không rút thẻ nào thấy được ở 360p). Quyết định trọng tài (nếu có) = UNKNOWN — không suy từ cử chỉ giơ tay của cầu thủ rằng trọng tài đã quyết định gì.

### Những cầu thủ / vai trò KHÔNG có trong hai đoạn (ghi để khỏi tưởng là đã bỏ sót)
- Người sút / người dứt điểm: KHÔNG CÓ — không có cú sút nào đo chắc được ở đoạn A hay đoạn B.
- Người tắc bóng / người cắt bóng thành công: KHÔNG CÓ đo chắc — chỉ có một lần tiếp cận sát ở a_f0004 với outcome = BLANK.
- Người ăn mừng bàn thắng: KHÔNG CÓ — không có bàn thắng nào trong hai đoạn.
- Người thực hiện set-piece (đá phạt / phạt góc / ném biên có tổ chức): KHÔNG CÓ — cả hai đoạn đều là bóng sống, không có restart nào quan sát được.
- Người nhận bóng xuyên tuyến / người chạy chỗ xuyên line: KHÔNG CÓ đo chắc — không có đường chuyền xuyên tuyến nào đọc chắc được ở 360p trong hai đoạn.
