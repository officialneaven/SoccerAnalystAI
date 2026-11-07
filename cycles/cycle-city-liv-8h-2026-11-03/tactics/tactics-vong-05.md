# Chiến thuật vòng 5 — City vs Liverpool, video t=300–310 (W1)

- ☐ Not done — vòng 5 chỉ, chưa qua LAP-10X, chưa qua QC độc lập, không ghi green_bug_free.
- Nguồn: video `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, KHÔNG scorebug thường trực, KHÔNG đồng hồ theo dossier).
- Frame: 11 frame 1fps trong `tactics/frames-vong05/f0001–f0011.jpg` (f0001 ≈ t300, f0011 ≈ t310; trùng bộ frame hệ thống đã tách sẵn trong `vong-05/frames/` cho đoạn này) + 1 sheet tổng quan `tactics/sheet-vong05-1.jpg`. Toàn bộ 11 frame đều là frame rộng live — KHÔNG có cutaway, KHÔNG có cận cảnh mặt, KHÔNG có graphic, KHÔNG có replay trong đoạn này.
- **Chỉ dùng thời gian video.** Không quy ra phút trận. Không dùng tỉ số chung cuộc (UNKNOWN). Đoạn này đầu trận theo dossier (W1), nhưng không có đồng hồ hay scorebug trong frame để xác nhận phút trận — ghi "đầu trận theo dossier", không ghi phút cụ thể.
- **Sự thật nền (không vi phạm):** đoạn này không chứa bàn thắng nào trong 4 bàn của City (các bàn ở t≈2286, t≈2806, t≈3155, t≈3586 đều ngoài đoạn). Bàn Liverpool: KHÔNG QUAN SÁT ĐƯỢC trong đoạn này — không phải Liverpool không ghi bàn trong trận. Vị trí giờ nghỉ: UNKNOWN.
- **Luật phase áp dụng:** mỗi đội ghi state từ dữ liệu của chính nó, cấm suy phủ định; cặp state hai đội luôn khác nhau; restart → BUILD-UP trước rồi mới switch (đoạn này không có restart nào quan sát được, nên luật restart không được kiểm chứng thêm ở đây); state chưa có tên ghi UNNAMED / ứng viên; frame cutaway và stat trên board quảng cáo KHÔNG phải dữ liệu trận đấu — trong đoạn này board quảng cáo chỉ hiện tên nhà tài trợ (ETIHAD, OKX), không có stat cầu thủ nào, nên không có gì để loại ở mục đó, ghi rõ để khỏi tưởng đã bỏ sót.
- **Đối chiếu với dossier W1:** dossier đã mô tả W1 từ 3 frame mẫu: (City BUILD-UP, Liverpool MID-BLOCK CONTAINMENT), bóng từ phải sang giữa, Liverpool không presser trong ~5m. Vòng này xem LẠI toàn bộ đoạn ở 1fps (11 frame liên tiếp, không phải 3 frame mẫu) và KHỚP với dossier ở mọi điểm kiểm chứng được — nhưng nâng mức bằng chứng lên một bậc: containment không còn là "ảnh chụp 3 thời điểm" mà là "giữ liên tục suốt 11 giây, qua cả lần bóng đổi vùng và lần City có người lùi sâu nhận bóng". Không có mâu thuẫn nào với dossier hay với vòng hệ thống trong vòng này (vòng hệ thống 05 lúc viết file này mới chỉ có frames, chưa có file .md để đối chiếu — ghi rõ, không tự nhận đã đối chiếu file hệ thống).

## 1. Tóm tắt đoạn — phát hiện chính

**Kết luận chính, ghi trước để khỏi đọc lệch: đây là đoạn containment thuần túy nhất trong cycle tới nay — 11 giây liên tiếp, Liverpool không một lần chuyển sang press, không một lần tắc bóng, không một lần kẹp 2 người, và City cũng không một lần xuyên phá.** Khác vòng 4 (có 1 lần tiếp cận lẻ rồi tắt) và khác vòng 3 (có lần tiếp cận từ phía bên ở giữa sân), đoạn này có **0 lần tiếp cận** đo được: không cầu thủ đỏ nào lao về phía người cầm bóng City tới cự ly tranh chấp trong cả 11 frame. Vì vậy vòng này không phải là "đoạn trước khi press" hay "đoạn press thất bại" — nó là một đoạn mà press **không được kích hoạt**, và đó chính là dữ liệu quý nhất của nó cho catalog pressing trigger (pass 2, P2-4): trigger đã KHÔNG nổ trong suốt 11 giây dù bóng đã di chuyển ngang sân và City đã có người lùi sâu.

Những gì đoạn này cho thấy chắc chắn:

1. City giữ bóng ở sân nhà / giữa sân, shape dàn rộng, bóng di chuyển từ vùng phải frame sang vùng giữa frame trong 10 giây (theo dossier; ở 1fps, camera pan theo bóng từ phải sang giữa, tới f0010–f0011 thì vòng tròn giữa sân đã vào frame rõ).
2. Liverpool giữ shape ở giữa sân, goal-side so với vùng bóng City, dịch ngang theo bóng nhưng không tiến lên áp sát. Không có presser nào vào cự ly tranh chấp với người cầm bóng trong cả 11 frame.
3. Không có cú sút, không có chance, không có tranh chấp tay đôi nào đo được, không có restart nào (không ném biên, không phát bóng, không đá phạt) quan sát được trong đoạn. Outcome của đợt BUILD-UP này = UNKNOWN (đoạn cắt ở t=310 khi City vẫn đang giữ bóng — không phải City mất bóng, không phải City dứt điểm).
4. Không có cầu thủ nào đọc được số áo ở 360p trong frame rộng — toàn bộ card cầu thủ trong vòng này ghi role + "số áo không đọc được", không đoán tên.

## 2. Cặp state từng lát cắt

Ký hiệu: (state_City, state_Liverpool). "VISIBLE" = chỉ đếm cầu thủ thấy trong frame. Cặp state **không đổi trong cả đoạn** — đó không phải là lười phân lát, mà là phát hiện: 11 frame liên tiếp không có điểm chuyển state nào.

| Lát cắt (video t) | Cặp state | Bằng chứng frame | Độ tin cậy |
|---|---|---|---|
| 300–310 (toàn đoạn) | (City BUILD-UP, Liverpool MID-BLOCK CONTAINMENT) | f0001–f0011: City áo xanh nhạt giữ bóng, shape dàn rộng ở sân nhà / giữa sân; các áo đỏ ở giữa sân, goal-side so với vùng bóng, dịch ngang theo bóng, không ai vào cự ly tranh chấp | Cao cho cặp state (11 frame liên tiếp, không frame nào phá cặp này); trung bình cho từng đường chuyền (bóng không đọc chắc ở 360p) |

Vì sao không tách lát cắt nhỏ hơn:

- Không có điểm nào trong 11 frame mà một cầu thủ đỏ chuyển từ "đứng goal-side" sang "lao lên áp sát", cũng không có điểm nào City chuyển từ "giữ bóng dàn rộng" sang "xuyên tuyến" hay "thăm dò final-third". Bóng vẫn ở sân nhà / giữa sân của City trong cả đoạn (vòng tròn giữa sân chỉ vào frame ở f0010–f0011, cầu môn hai đội đều ngoài frame).
- Nếu tách lát cắt theo từng giây mà không có thay đổi state, bảng sẽ chỉ lặp lại cùng một cặp state 11 lần — đó là nhiễu, không phải thông tin. Ghi một lát cắt duy nhất 300–310 kèm diễn biến theo giây ở §3 là trung thực hơn.

Điểm cần ghi rõ về "MID-BLOCK CONTAINMENT" — state này vẫn là **ứng viên** (candidate), không phải luật đã khóa:

- Dossier đã đề xuất nó vào catalog ứng viên (mục 4, state số 1) với tiêu chí: đội không cầm bóng, shape giữa sân, goal-side, không presser trong ~5m của carrier. Đoạn này thỏa cả 4 tiêu chí trong 11 frame liên tiếp, nên nó là bằng chứng **ủng hộ** việc đưa containment vào catalog — nhưng một đoạn 11 giây, một trận duy nhất, chưa đủ để khóa nó thành luật riêng tách khỏi "defensive organization" chung. Vòng này giữ mức ứng viên, không nâng thành luật.
- Khoảng "~5m" là ước lượng theo dossier, không đo chắc bằng mét từ broadcast 360p (góc camera chéo, không có vạch đo tuyệt đối trong frame). Điều đo chắc được là: không cầu thủ đỏ nào vào cự ly tranh chấp / tắc bóng với carrier trong cả 11 frame — đó là tiêu chí định tính, không phải số mét chính xác.

## 3. Diễn biến theo giây video (chỉ pha live đo được)

- **t=300–301 — Mở đoạn, City giữ bóng, Liverpool đã dàn sẵn.** f0001–f0002: góc rộng, City áo xanh nhạt rải khắp nửa trên frame (vùng sân nhà / giữa sân), các áo đỏ rải ở giữa sân, goal-side so với vùng bóng. Trọng tài áo đen ở giữa frame. Không có cầu thủ đỏ nào ở gần carrier tới mức có thể tắc bóng. Không xác định được đợt BUILD-UP này bắt đầu từ lúc nào trước t=300 — attack start theo nghĩa chặt = BLANK (đoạn cắt vào giữa một đợt giữ bóng đang diễn ra, không phải từ restart).
- **t=302–305 — Bóng dịch từ phải sang giữa, Liverpool dịch ngang theo, không tiến lên.** f0003–f0006: camera pan theo bóng; các áo đỏ dịch chuyển ngang cùng hướng với bóng nhưng giữ khoảng cách — không ai rút ngắn khoảng cách về phía carrier, không ai tăng tốc lao lên. City giữ shape dàn rộng: có cầu thủ ở sát biên xa (phía trên frame, gần board quảng cáo) và có cầu thủ ở phía gần camera hơn, tạo chiều rộng. Từng đường chuyền trong các frame này = BLANK (bóng và chân chuyền không đọc chắc ở 360p) — chỉ ghi possession + hướng dịch của vùng bóng + shape hai đội, không liệt kê đường chuyền nào.
- **t=306 — Dấu hiệu giao tiếp lẻ, không phải trigger press.** f0007: một cầu thủ Liverpool áo đỏ ở giữa frame giơ một tay lên (có thể là ra hiệu cho đồng đội hoặc trọng tài — đối tượng nhận không xác định được từ frame). Đây là ứng viên "communication gesture" giống W7 (t=5110, dossier mục 4 state số 7), nhưng ở 360p và chỉ 1 frame rõ, không đủ để ghi thành gesture đã xác nhận — ghi là "cử chỉ giơ tay, đối tượng + ý nghĩa = UNKNOWN". Quan trọng: ngay sau cử chỉ này, Liverpool vẫn không press — cử chỉ này (nếu là ra hiệu) không đi kèm với một đợt press có tổ chức nào trong các frame tiếp theo, nên không được ghi thành "tín hiệu kích hoạt press".
- **t=307–309 — Liverpool vẫn containment, City vẫn dàn rộng, không ai phá shape.** f0008–f0010: vòng tròn giữa sân bắt đầu vào frame (f0010, phía dưới-trái), cho thấy vùng bóng đã về gần giữa sân; các áo đỏ vẫn ở giữa sân, goal-side, không lao lên; các áo xanh nhạt vẫn dàn rộng hai biên. Không có pha tranh chấp, không có pha bóng bổng, không có cầu thủ nào nằm sân hay va chạm đo được.
- **t=310 — Đoạn cắt khi City vẫn giữ bóng, có người lùi sâu.** f0011: vòng tròn giữa sân rõ ở phía dưới-trái frame; một cầu thủ City áo xanh nhạt ở gần vòng tròn giữa sân, phía dưới frame (vị trí lùi sâu, khớp mô tả dossier "1 người lùi sâu nhận bóng"); các áo đỏ vẫn ở giữa sân, goal-side, không áp sát người này. Đoạn kết ở đây — outcome sau t=310 = UNKNOWN (không biết đợt BUILD-UP này kết thúc bằng chuyền xuyên tuyến, mất bóng hay chuyển hướng, vì nằm ngoài đoạn).

## 4. Vì sao không có bàn thắng / chance nào trong đoạn — và vì sao điều đó không phải là "thất bại" của đội nào

Đoạn này không có bàn, không có sút, không có chance — và không được đọc thành "City tấn công kém" hay "Liverpool phòng ngự hay" theo nghĩa kết quả, vì:

1. **City không tìm cách xuyên phá trong đoạn này.** City giữ bóng dàn rộng ở sân nhà / giữa sân, không đưa bóng vào final-third, không có carry xuyên line nào đo được. Đây là BUILD-UP theo đúng nghĩa: giữ bóng, dàn rộng, chờ — không phải một đợt tấn công đã "thất bại" vì không sút được. Đánh giá City ở đây bằng số sút hay số chance sẽ là sai thước đo (sai phase).
2. **Liverpool không "phá" đợt tấn công nào, vì không có đợt tấn công nào để phá.** Liverpool giữ containment — đó là lựa chọn chiến thuật (đứng goal-side, giữ shape giữa sân, không lao lên), không phải là phản ứng thất bại trước một pha xuyên phá. Không có pha tắc bóng nào để mà "thành công" hay "thất bại".
3. **Cặp state này là trạng thái cân bằng tạm thời, không phải kết quả.** Cả hai đội đều đang ở state "chờ / giữ" của riêng mình: City chờ khoảng trống để lên bóng, Liverpool chờ City mắc sai lầm hoặc đưa bóng vào vùng mà họ muốn press. Đoạn cắt ở t=310 trước khi trạng thái cân bằng này bị phá vỡ — nên vòng này không kết luận đội nào "thắng" trong 11 giây này, chỉ kết luận cặp state đã giữ ổn định suốt 11 giây.

## 5. Pressing: chuyển từ containment sang press khi nào?

**Trả lời thẳng: trong đoạn này, chuyển đó KHÔNG xảy ra — và chính sự không xảy ra đó là dữ liệu cho P2-4.**

- Liverpool ở containment suốt 300–310. Không có lần tiếp cận nào (0 lần, khác vòng 4 có 1 lần tiếp cận lẻ, khác vòng 3 có 1 lần tiếp cận từ phía bên). Không có kẹp 2 người, không có sprint áp sát, không có cầu thủ đỏ nào rời khỏi shape để đuổi theo carrier.
- **Trigger đã không nổ dù có ít nhất hai "ứng viên kích hoạt" đã xuất hiện trong đoạn:** (a) bóng di chuyển ngang sân từ phải sang giữa — nếu trigger là "bóng đổi vùng thì press", nó đã phải nổ, nhưng không; (b) City có người lùi sâu nhận bóng gần vòng tròn giữa sân ở f0011 — nếu trigger là "người nhận quay lưng / lùi sâu thì press", nó cũng đã phải nổ, nhưng không. Vì vậy hai ứng viên trigger này bị **loại trừ** (ít nhất trong ngữ cảnh này: đầu trận, City giữ bóng ở sân nhà / giữa sân, Liverpool đã dàn containment từ trước).
- **Điều này không có nghĩa Liverpool "không bao giờ press"** — các vòng khác cho thấy Liverpool có lần tiếp cận lẻ (vòng 4) và có lần tiếp cận từ phía bên (vòng 3, W3). Nó chỉ có nghĩa: trong ngữ cảnh W1 (đầu trận, bóng ở sân nhà City, Liverpool containment đã ổn định), ngưỡng kích hoạt press cao hơn "bóng đổi vùng" hay "có người lùi sâu". Ngưỡng thật là gì — khoảng cách carrier tới cầu môn Liverpool? hướng mặt của carrier? số cầu thủ City đã dâng lên? — tất cả đều BLANK từ đoạn này, vì đoạn này không chứa điểm chuyển để đo ngưỡng. P2-4 phải ghi W1 là "điểm âm" (negative data point): containment giữ qua các ứng viên trigger trên, không phải là "trigger = X".
- **So sánh với các vòng trước (cho P2-4):** vòng 1 (bàn 4): Liverpool có 1 presser áp sát người sút + GK, nhưng không có cover — press đã xảy ra ở final-third, gần cầu môn. Vòng 4 (bàn 3): Liverpool có 1 lần tiếp cận lẻ ở rìa vòng cấm rồi tắt — press manh nha ở final-third rồi tắt. Vòng 5 (W1): Liverpool có 0 lần tiếp cận ở giữa sân / sân nhà City. Mẫu chung nổi lên (chưa phải luật): **Liverpool càng gần cầu môn mình thì càng có khả năng xuất hiện ít nhất một lần tiếp cận, càng xa cầu môn (sân nhà City) thì càng giữ containment thuần túy.** Mẫu này cần kiểm chứng thêm ở vòng 6–8 (W2/W3/W7/W8) trước khi ghi thành luật — vòng này chỉ ghi mẫu ứng viên, không khóa.

## 6. Rest defence ở đâu?

- **Rest defence của Liverpool trong đoạn này CHÍNH LÀ shape containment của họ:** các áo đỏ ở giữa sân, goal-side so với vùng bóng, dàn theo chiều ngang, không ai lao lên khỏi shape. Đây không phải là "rest defence phía sau đợt press" (vì không có đợt press nào) — mà là toàn bộ đội hình không bóng đang ở trạng thái giữ shape. Số đếm chính xác toàn đội = UNKNOWN (ngoài frame = UNKNOWN, cầu thủ ở rìa frame không đếm chắc ở 360p). Không ghi số đếm cụ thể nào làm rest defence count cho đoạn này.
- **Rest defence của City trong lúc BUILD-UP:** BLANK. Camera theo vùng bóng ở sân nhà / giữa sân, các cầu thủ City phía sau bóng (gần cầu môn City hơn) ngoài frame hoặc ở rìa frame không phân biệt được. Không suy từ shape tấn công rằng City có bao nhiêu người ở lại phía sau.
- **Rest defence của Liverpool nếu City xuyên phá:** BLANK — đợt xuyên phá không xảy ra trong đoạn, nên không có dữ liệu về việc shape containment này có chuyển thành block sâu hay press ngược khi bị xuyên hay không. Không lấy shape ở W2/W7/W8 (COMPACT BLOCK) gán ngược sang W1 — đó là các đoạn khác, các thời điểm khác.
- **Điểm phương pháp:** ở W1, "rest defence" và "defensive shape" là một — vì đội không bóng không press, nên không có lớp "người press" và lớp "người ở lại" tách riêng để đếm. Module nào tách rest defence thành "số người ở lại phía sau đợt press" sẽ cho ra số 0 hoặc số vô nghĩa ở W1 nếu không xử lý trường hợp containment thuần túy — đây là ghi chú cho chat Hệ thống (không làm thay việc mapping), xem file events § ghi chú.

## 7. Liverpool triển khai sau khi thủng lưới ra sao?

- **Không áp dụng được trong vòng này — đoạn này không có bàn thắng.** Không có bàn thắng nào ở t=300–310, nên không có "sau thủng lưới" nào để quan sát. P2-2 (Liverpool BUILD-UP sau thủng lưới) không nhận thêm dữ liệu nào từ vòng 5.
- **Điều duy nhất liên quan tới P2-2 mà vòng này cho:** nó cho thấy Liverpool ở trạng thái containment khi City giữ bóng ở sân nhà — nhưng đó là containment trong bóng sống đầu trận, không phải BUILD-UP sau bàn thắng. Hai thứ này khác nhau (một bên là đội không bóng giữ shape, một bên là đội vừa thủng lưới cầm bóng triển khai lại từ restart), không được gán lẫn nhau. P2-2 vẫn chỉ có dữ liệu từ bàn 4 (t≈3630–3720) và BLANK cho bàn 1, bàn 2, bàn 3 — vòng 5 không thay đổi pool P2-2.

## 8. Mâu thuẫn và điểm BLANK cần báo

1. **Mâu thuẫn: KHÔNG CÓ mâu thuẫn mới trong vòng này.** Dossier W1 khớp với 11 frame 1fps ở mọi điểm kiểm chứng được (cặp state, bóng phải → giữa, không presser trong cự ly tranh chấp, 1 người lùi sâu). Không có mâu thuẫn nào với vòng hệ thống (chưa có file hệ thống 05 để đối chiếu) và không có mâu thuẫn nào với các vòng chiến thuật 01–04. Vì vậy theo cổng của task, vòng này **không nhắn cho ba** — chỉ ghi file.
2. **Từng đường chuyền trong đợt BUILD-UP: BLANK.** Bóng không đọc chắc ở 360p trong frame rộng; không liệt kê đường chuyền nào, không gán class file 61 cho đường chuyền nào trong đoạn này.
3. **Số mét chính xác của "không presser trong ~5m": BLANK ở mức đo chắc.** Đo chắc được là "không ai vào cự ly tranh chấp", không phải "cách đúng X mét". Mọi số mét trong vòng này đều là ước lượng theo dossier, ghi rõ như vậy.
4. **Số đếm cầu thủ visible chính xác từng đội: KHÔNG GHI số cụ thể.** Ở 360p, cầu thủ ở rìa frame và cầu thủ trùng nhau theo chiều sâu không đếm chắc; ghi số đếm cụ thể sẽ là bịa độ chính xác. Chỉ ghi shape + vị trí tương đối + ngoài frame = UNKNOWN.
5. **Attack start của đợt BUILD-UP: BLANK.** Đoạn cắt vào giữa một đợt giữ bóng đang diễn ra; không có restart nào trong đoạn để lấy làm điểm bắt đầu.
6. **Outcome của đợt BUILD-UP sau t=310: UNKNOWN.** Đoạn cắt khi City vẫn giữ bóng; không suy City sẽ xuyên tuyến hay mất bóng.
7. **Cử chỉ giơ tay của cầu thủ Liverpool ở f0007: đối tượng + ý nghĩa = UNKNOWN.** Chỉ ghi là ứng viên communication gesture, không ghi là tín hiệu press hay appeal cho trọng tài.
8. **Ngưỡng kích hoạt press (trigger) của Liverpool: BLANK.** Chỉ biết hai ứng viên trigger đã không nổ (bóng đổi vùng, người lùi sâu nhận bóng) — ngưỡng thật chưa đo được vì đoạn không chứa điểm chuyển.
9. **State chưa có tên (UNNAMED / ứng viên):** MID-BLOCK CONTAINMENT vẫn giữ ở mức ứng viên (xem §2) — đoạn này ủng hộ nó nhưng chưa khóa. Không có state hoàn toàn mới nào xuất hiện trong đoạn này ngoài các state đã có trong catalog (BUILD-UP, MID-BLOCK CONTAINMENT ứng viên) và ứng viên communication gesture đã có từ W7.
10. **Cầu môn hai đội, hướng sân tuyệt đối, cánh trái/phải thật: BLANK.** Cả hai cầu môn đều ngoài frame trong suốt đoạn; không gán cánh trái/phải thật của sân, chỉ ghi vị trí tương đối trong frame (phải frame → giữa frame, trên frame = phía biên xa, dưới frame = phía gần camera).

## 9. Verdict file 56 (CÓ / THIẾU / SAI / GIAI_QUYET) — áp dụng được ở mức claim

File 56 áp cho từng claim có phase, không áp cho cả trận. File 57 KHÔNG áp dụng được cho một lát cắt BUILD-UP không có bàn thắng, không có xPts, không có kì vọng từ sức mạnh cho một pha giữ bóng — nên vòng này không ghi verdict file 57, không ép số.

| Claim (kèm phase) | Verdict file 56 | Lý do |
|---|---|---|
| Cặp state hai đội luôn khác nhau (luật phase) | CÓ | (BUILD-UP, MID-BLOCK CONTAINMENT) suốt 300–310, không có cặp trùng trong 11 frame |
| Shape từ broadcast chỉ đếm được VISIBLE (L8) | CÓ | Không ghi số đếm toàn đội; ngoài frame = UNKNOWN; cầu thủ rìa frame không đếm chắc ở 360p |
| MID-BLOCK CONTAINMENT là state riêng, khác "không press" và khác COMPACT BLOCK | CÓ ở mức ứng viên được củng cố, THIẾU ở mức luật đã khóa | Thỏa 4 tiêu chí dossier trong 11 frame liên tiếp (giữa sân + goal-side + không presser vào cự ly tranh chấp + thái độ chờ); nhưng một đoạn 11 giây chưa đủ khóa thành luật riêng — cần vòng 6–8 và các trận khác kiểm chứng |
| Pressing chỉ có hai trạng thái bật/tắt theo bán kính 5m (module pressing-from-trajectory cũ) | SAI (nếu ai ghi như vậy) | Liverpool ở gần vùng bóng nhưng giữ containment suốt 11 giây mà không vào cự ly tranh chấp — containment là hành vi có chủ đích, không phải "không pressing". Đây là xác nhận trực tiếp cho mâu thuẫn C2 của dossier: module chỉ đếm episode từ 5m sẽ làm containment tàng hình |
| Bóng đổi vùng (phải → giữa) kích hoạt press của Liverpool | SAI trong ngữ cảnh này | Bóng đã đổi vùng trong đoạn, Liverpool vẫn containment — ứng viên trigger này bị loại trừ cho ngữ cảnh W1 (đầu trận, bóng ở sân nhà City) |
| Người lùi sâu nhận bóng kích hoạt press của Liverpool | SAI trong ngữ cảnh này | f0011 có người City lùi sâu gần vòng tròn giữa sân, Liverpool vẫn không áp sát — ứng viên trigger này cũng bị loại trừ cho ngữ cảnh W1 |
| Ngưỡng kích hoạt press thật của Liverpool (khoảng cách / hướng mặt / số người dâng lên) | THIẾU | Đoạn không chứa điểm chuyển press nào nên không đo được ngưỡng; chỉ có hai điểm âm (trigger không nổ) |
| Communication gesture (giơ tay) ở f0007 là tín hiệu kích hoạt press | THIẾU | Chỉ 1 frame rõ, đối tượng + ý nghĩa UNKNOWN; và sau cử chỉ đó không có đợt press nào — không đủ bằng chứng để gán vai trò kích hoạt |
| City BUILD-UP ở W1 là đợt tấn công thất bại (vì không sút) | SAI (nếu ai ghi như vậy) | Sai thước đo theo phase: BUILD-UP không đánh giá bằng sút/chance; đoạn cắt khi City vẫn giữ bóng, outcome = UNKNOWN |
| Liverpool containment ở W1 là phòng ngự thụ động / không có tổ chức | SAI (nếu ai ghi như vậy) | Shape giữ ổn định, dịch ngang theo bóng, goal-side suốt 11 giây — đó là tổ chức có chủ đích, không phải đứng yên vô tổ chức |
| SAI (mâu thuẫn với mô hình) | Không có claim SAI nào khác được xác lập | Không có mâu thuẫn dữ liệu mới trong vòng này (xem §8.1) |
| GIAI_QUYET | Không có | Không có mâu thuẫn nào cần ba quyết trong vòng này; MID-BLOCK CONTAINMENT vẫn chờ thêm bằng chứng ở vòng 6–8 trước khi đề xuất khóa thành luật |

## 10. Học cho vòng sau (không phải kết luận chung)

- Phương pháp: W1 cho thấy giá trị của việc xem **liên tục 1fps thay vì frame mẫu** — dossier từ 3 frame mẫu đã đúng, nhưng chỉ 11 frame liên tiếp mới chứng minh được containment **giữ** qua cả lần bóng đổi vùng và lần có người lùi sâu. Vòng 6–8 (các window chỉ 5–10 giây) cũng nên xem đủ 1fps như vòng này, không rút xuống frame mẫu, vì điểm chuyển state (nếu có) có thể nằm ở bất kỳ giây nào trong window.
- Phương pháp: đoạn không có điểm chuyển state vẫn là một vòng đầy đủ — không được "tìm" một điểm chuyển cho có, và không được ghi số đếm / số mét giả chính xác để lấp chỗ trống. BLANK có chủ đích ở §8 là một phần của kết quả, không phải là thiếu sót cần vá bằng suy đoán.
- Cho P2-4 (catalog pressing trigger): vòng 5 đóng góp **hai điểm âm** (bóng đổi vùng không kích hoạt, người lùi sâu không kích hoạt) và một **mẫu ứng viên** (càng gần cầu môn Liverpool càng dễ xuất hiện ít nhất một lần tiếp cận — W1: 0 lần ở giữa sân; vòng 4: 1 lần ở rìa vòng cấm; vòng 1: 1 presser ở final-third). Mẫu này phải được kiểm chứng ở vòng 6 (W2/W7: COMPACT BLOCK — Liverpool/City ở final-third có press hay chỉ block?) và vòng 7 (W3: SINGLE-SIDE PRESS APPROACH ở giữa sân — có phá mẫu "giữa sân = 0 tiếp cận" không?) trước khi ghi thành luật. Đặc biệt vòng 7 W3 là counter-example tiềm năng cho mẫu này — nếu W3 có tiếp cận ở giữa sân thì mẫu "khoảng cách tới cầu môn" phải sửa thành mẫu phức tạp hơn (có thể phụ thuộc vào hướng mặt carrier hoặc vị trí bóng theo chiều ngang, không chỉ độ sâu).
- Cho P2-3 (rest defence City): vòng 5 không đóng góp dữ liệu rest defence của City (BLANK, xem §6) — P2-3 vẫn chỉ dựa vào các bàn thắng và các chance, không lấy shape BUILD-UP của City ở W1 làm rest defence.
- Cho chat Hệ thống (không làm thay việc mapping): module pressing cần đếm **containment spells** song song với pressing episodes (dossier C2) — vòng này là bằng chứng 11 giây liên tiếp cho một containment spell hoàn chỉnh, không phải một khoảng trống giữa hai episode. Nếu module chỉ đếm episode, spell này sẽ biến mất khỏi dữ liệu.
