# Cầu thủ / role — vòng 5, video t=300–310 (W1)

- ☐ Not done — vòng 5 chỉ, chưa qua LAP-10X, chưa qua QC độc lập.
- Quy tắc ghi: số áo không đọc được → ghi role + "số áo không đọc được", KHÔNG đoán tên. Không có cầu thủ nào đọc được số áo trong đoạn này ở 360p — toàn bộ card dưới đây đều không có số áo, không có tên.
- Màu áo: City = xanh nhạt, Liverpool = đỏ, trọng tài = áo đen. Cả hai cầu môn đều ngoài frame trong suốt đoạn — không gán vị trí cầu môn, không gán cánh trái/phải thật của sân; vị trí chỉ ghi tương đối trong frame (trên frame = phía biên xa, dưới frame = phía gần camera, phải/giữa frame = vùng bóng dịch chuyển).
- Frame tham chiếu: `tactics/frames-vong05/fNNNN.jpg` (f0001 ≈ t300, f0011 ≈ t310, dung sai ±2s). Không có frame cutaway / cận cảnh / graphic nào trong đoạn — mọi card dưới đây đều là cầu thủ trong frame rộng live.
- **Quy tắc không gộp card:** 1fps + 360p không xác định chắc được một cầu thủ ở frame này có phải cùng người với một cầu thủ ở vị trí khác ở frame sau hay không, trừ khi vị trí + hướng di chuyển khớp liên tục. Các card dưới đây ghi theo ROLE / VỊ TRÍ TRONG FRAME, không ghi theo danh tính cá nhân — cùng một cầu thủ thật có thể xuất hiện trong hai card role khác nhau ở hai thời điểm, và điều đó được ghi rõ thay vì gộp bừa.

## A. City — đội cầm bóng (BUILD-UP)

### CITY-NGƯỜI GIỮ BÓNG Ở SÂN NHÀ / GIỮA SÂN — vai trò: carrier / người giữ bóng, số áo không đọc được
- Vị trí: vùng bóng ở sân nhà / giữa sân của City, dịch từ phải frame sang giữa frame trong t=300–310 (camera pan theo vùng bóng).
- Số áo: không đọc được ở frame rộng (640×360).
- Hành động: giữ bóng trong shape dàn rộng của City; không có carry xuyên line, không có sút, không có tranh chấp nào đo được. Từng lần chạm bóng, từng đường chuyền của người này = BLANK (bóng không đọc chắc ở 360p).
- Vai trò theo phase: BUILD-UP suốt đoạn, không chuyển sang PROGRESSION hay PENETRATION trong đoạn.
- Thiếu: có phải cùng một carrier suốt 11 giây hay bóng đã đổi chân qua nhiều người = BLANK — không gộp thành "một carrier duy nhất", không tách thành "nhiều carrier" khi chưa đọc chắc được đường chuyền.

### CITY-NGƯỜI LÙI SÂU GẦN VÒNG TRÒN GIỮA SÂN — vai trò: người lùi sâu nhận bóng, số áo không đọc được
- Vị trí: gần vòng tròn giữa sân, phía dưới frame, rõ nhất ở t=310 (f0011); vòng tròn giữa sân vào frame từ f0010.
- Số áo: không đọc được.
- Hành động: đứng ở vị trí lùi sâu, hướng về phía vùng bóng — khớp mô tả dossier "1 người lùi sâu nhận bóng". Có nhận được bóng trong đoạn hay chỉ đứng chờ nhận = BLANK (đường chuyền tới người này không đọc chắc ở 360p).
- Vai trò theo phase: BUILD-UP — người lùi sâu là một lựa chọn chuyền về / giữ nhịp, không phải là người phát động xuyên tuyến trong đoạn.
- Điểm chiến thuật: người này lùi sâu nhưng Liverpool vẫn không áp sát (xem tactics-vong-05.md §5) — vị trí lùi sâu này đã KHÔNG kích hoạt press trong ngữ cảnh W1.

### CITY-CÁC CẦU THỦ DÀN RỘNG HAI BIÊN — vai trò: người dàn rộng giữ chiều rộng, số áo không đọc được
- Vị trí: rải ở phía biên xa (trên frame, gần board quảng cáo) và phía gần camera (dưới frame) trong suốt t=300–310; không card riêng từng người.
- Số áo: không đọc được.
- Hành động: giữ vị trí dàn rộng, dịch ngang theo vùng bóng; không có chạy chỗ xuyên line, không có chồng biên, không có sút nào đo được. Di chuyển cụ thể từng người (chạy bao nhiêu mét, tốc độ) = BLANK.
- Vai trò theo phase: BUILD-UP — chiều rộng là điều kiện để giữ bóng, không phải là hành động tấn công cụ thể trong đoạn.
- Thiếu: ai trong số họ là hậu vệ biên hay tiền vệ cánh = BLANK (không xác định được từ frame rộng 360p, không có formation tracking).

### CITY-THỦ MÔN — vai trò: thủ môn City
- Vị trí: ngoài frame trong suốt đoạn (cầu môn City không vào frame).
- Số áo: không đọc được; màu áo thủ môn City trong đoạn này cũng không quan sát được.
- Hành động: BLANK — không có frame nào cho thấy thủ môn City chạm bóng, phát bóng hay đứng ở vị trí nào. Không suy thủ môn City tham gia BUILD-UP chỉ vì City đang BUILD-UP — đó là suy từ state đội, không phải dữ liệu của cầu thủ này.

## B. Liverpool — đội không cầm bóng (MID-BLOCK CONTAINMENT)

### LIV-NHÓM GIỮA SÂN GOAL-SIDE — vai trò: nhóm containment, số áo không đọc được
- Vị trí: giữa sân, goal-side so với vùng bóng City, dàn theo chiều ngang trong suốt t=300–310; không card riêng từng người.
- Số áo: không đọc được.
- Hành động: giữ shape, dịch ngang theo bóng (từ phải frame sang giữa frame cùng hướng với vùng bóng), không lao lên áp sát, không tắc bóng, không kẹp 2 người trong cả 11 frame. Đây là bằng chứng chính cho MID-BLOCK CONTAINMENT (ứng viên).
- Vai trò theo phase: MID-BLOCK CONTAINMENT suốt đoạn, không chuyển sang press, không chuyển sang COMPACT BLOCK (block sâu gần cầu môn không quan sát được vì cầu môn ngoài frame).
- Thiếu: số đếm chính xác nhóm này (ngoài frame + rìa frame = UNKNOWN), ai là tiền vệ hay hậu vệ trong nhóm = BLANK, khoảng cách chính xác tới carrier tính bằng mét = BLANK (chỉ đo chắc được "không vào cự ly tranh chấp").

### LIV-CẦU THỦ GIƠ TAY Ở GIỮA FRAME — vai trò: người giơ tay ra hiệu (ứng viên), số áo không đọc được
- Vị trí: giữa frame ở t≈306 (f0007), trong nhóm containment của Liverpool.
- Số áo: không đọc được.
- Hành động: giơ một tay lên trong 1 frame rõ. Đối tượng nhận (đồng đội hay trọng tài) = UNKNOWN; ý nghĩa (ra hiệu vị trí, appeal, hay chỉ tay chỉ hướng) = UNKNOWN.
- Vai trò theo phase: vẫn là một thành viên của nhóm containment — cử chỉ này không đi kèm với đợt press nào sau đó, nên không ghi thành "người kích hoạt press" hay "người ra lệnh press".
- Thiếu: có phải cùng người với một thành viên nhóm containment ở các frame khác hay không = BLANK (không gộp bừa).

### LIV-THỦ MÔN — vai trò: thủ môn Liverpool
- Vị trí: ngoài frame trong suốt đoạn (cầu môn Liverpool không vào frame).
- Số áo: không đọc được; màu áo thủ môn Liverpool trong đoạn này cũng không quan sát được (khác các vòng bàn thắng, nơi GK Liverpool mặc áo vàng — không được lấy màu áo ở các vòng khác gán sang đoạn này như dữ liệu của đoạn này, chỉ ghi là ngoài frame).
- Hành động: BLANK — không có frame nào cho thấy thủ môn Liverpool chạm bóng hay đứng ở vị trí nào trong đoạn này.

## C. Trọng tài và những gì KHÔNG có trong đoạn

### TRỌNG TÀI — vai trò: trọng tài, áo đen
- Vị trí: giữa frame trong các frame đầu đoạn (f0001–f0002 rõ nhất), sau đó di chuyển theo vùng bóng.
- Hành động: không có quyết định nào quan sát được trong đoạn (không thẻ, không thổi phạt, không chỉ tay trong frame). Không suy từ vị trí trọng tài rằng pha bóng là đá phạt hay bóng sống.

### KHÔNG CÓ TRONG ĐOẠN (ghi để khỏi tưởng đã kiểm tra hết)
- Cầu thủ đọc được số áo / tên: KHÔNG CÓ — toàn bộ đoạn ở 360p frame rộng, không frame cận cảnh nào.
- Cutaway (HLV, CĐV, cận cảnh mặt): KHÔNG CÓ trong đoạn này — khác vòng 4 (mở đoạn bằng cutaway khán đài, kết bằng graphic).
- Cầu thủ chấn thương / nằm sân / va chạm: KHÔNG QUAN SÁT ĐƯỢC — không có cầu thủ nào nằm sân hay va chạm đo được trong 11 frame.
- Cầu thủ sprint / chạy nước rút: KHÔNG QUAN SÁT ĐƯỢC — không có cầu thủ nào tăng tốc rõ rệt đo được ở 1fps + 360p; các di chuyển trong đoạn đều là dịch chuyển giữ shape ở tốc độ không đo chắc.
