☐ Not done — góc chiến thuật của hạng mục pass 3 C1, chưa LAP-10X, chưa audit theo vòng, chưa QC độc lập, không ghi green_bug_free.

# Tactics pass 3 — C1: góc chiến thuật của L15 bàn 2 / bàn 3 và CROSS

- Phạm vi: CHỈ chiến thuật. KHÔNG sửa engine, KHÔNG sửa UI, KHÔNG làm thay phần thông số của chat Hệ thống. File này đọc lại bằng chứng hệ thống của C1 và rút ra điều chiến thuật được phép kết luận — không tạo thêm số liệu, không chốt quyết định thuộc về ba.
- Nguồn video duy nhất: `~/workspace/SoccerAnalystAI/videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, KHÔNG scorebug, KHÔNG đồng hồ). Mọi mốc là thời gian video, KHÔNG quy phút trận. Tỉ số chung cuộc = UNKNOWN, phút trận = UNKNOWN.
- Bằng chứng đọc lại (không tách clip mới trong file chiến thuật này): `pass3-C1/pass3-C1.md`, `pass3-C1-players.md`, `pass3-C1-events.md`, `pass3-C1-params.md`, trên nền clip 5fps của P2-5 (`pass2-P2-5/frames-hi/hg2/` 2802.0–2807.8 và `pass2-P2-5/frames-hi/hg3/` 3149.0–3154.8, bước 0.2s) và crop cầu môn 3× trong `pass3-C1/crops/`.
- Luật đọc: chỉ ghi điều thấy trong frame live rộng. Cutaway (HLV, CĐV, cận cảnh mặt, replay, ăn mừng cận cảnh) loại ra khỏi state live. Stat board quảng cáo (Emirates / Aldar / Nexen / "FLY BETTER") không phải dữ liệu trận đấu.
- Luật phase: mỗi đội ghi state từ dữ liệu của chính nó, cấm suy phủ định (không vì City tấn công mà tự gán Liverpool một state đối nghịch sẵn), cặp state hai đội luôn khác nhau, restart → BUILD-UP trước. Trong C1, state phase chính thức của từng đội tại thời điểm bàn = BLANK (xem §4) — file này chỉ mô tả lãnh thổ/shape quan sát được, không gán nhãn phase chốt.
- Scorer bàn 3 giữ HIGH-theo-ăn-mừng (#42 SEMENYO), CHƯA frame-proven. Scorer bàn 2 giữ HIGH-theo-ăn-mừng (lưng áo "9" theo P2-5), CHƯA frame-proven. Không nâng cấp từ bằng chứng ăn mừng.
- Không tách frame mới: C1 hệ thống đã đọc lại toàn bộ 60 frame 5fps + crop cầu môn; đọc lại cùng clip không lấp được lỗ hổng 0.2s (xem §1). Vì vậy thư mục tactics này không có frame mới, không ghi đè frame cycle cũ. Muốn bằng chứng mới cho L15 thì cần replay hoặc nguồn khác — đó là quyết định của ba (CLOSING-pass2 §5 #10), không phải việc file này tự mở.

## 0. Kết luận chiến thuật — đọc trước

1. **L15 bàn 2 và bàn 3 đều BLANK vì không có shot-frame, không phải vì Liverpool phòng thủ tốt hay tệ.** Cả hai bàn đều có đúng 0.2s giữa frame live rộng cuối và frame ăn mừng đầu (bàn 2: 2806.6 → 2806.8; bàn 3: 3153.2 → 3153.4) nuốt mất cú sút. Không thấy tiếp xúc sút, không thấy bóng vừa rời chân, không thấy bóng trong lưới ở frame rộng. Theo luật shot-frame (vòng 03), không có shot-frame thì presser trực tiếp, (a) goal-side cover count và (b) lane/cover count tại thời điểm sút đều BLANK. Chiến thuật vì vậy KHÔNG được kết luận "Liverpool để sút trống" hay "Liverpool kèm chặt mà vẫn thua" cho hai bàn này.
2. **Điều chiến thuật chắc chắn nhất ở cả hai bàn là mẫu tấn công, không phải mẫu phòng thủ:** City đưa bóng từ biên vào trước cầu môn — bàn 2 từ biên phải tới sát biên ngang vòng cấm phải, rồi cầu thủ trung tâm xuất hiện trước cầu môn; bàn 3 từ biên trái vào khu vực cầu môn trái, rồi tranh chấp rìa vòng cấm và play trong vòng cấm. Đây là mẫu wide-to-central ở final-third, quan sát được ở mức lãnh thổ + quỹ đạo di chuyển, dù đường chuyền cuối cụ thể vẫn BLANK.
3. **Liverpool ở cả hai bàn chỉ mô tả được ở mức: có hậu vệ goal-side quanh vòng cấm, GK ở tư thế set.** Đông goal-side ở frame live cuối KHÔNG suy ra có người ở làn sút (bài học pass 2: (a) cao trong khi (b) = 0 là hoàn toàn có thể). GK đứng/set tới frame live cuối (bàn 2 tới 2806.6, bàn 3 đứng giơ tay tới 3153.2) KHÔNG ghi thành "GK không đổ người" — dive (nếu có) có thể nằm trong 0.2s cắt cảnh. Vì vậy không có kết luận chiến thuật nào về lỗi vị trí GK hay lỗi kèm người cho hai bàn này.
4. **CROSS giữ trạng thái CHỜ BA QUYẾT, không tự quyết.** Bằng chứng hình học ở cả hai bàn ủng hộ cross-ứng-viên (biên → trước cầu môn), nhưng quỹ đạo bóng không phân giải được từng frame, và cú chạm cuối bàn 3 = BLANK. File này ghi cả hai phía của câu hỏi (xem §3), không chọn "CROSS là chuyền" hay "CROSS là action riêng".
5. **Tranh chấp L15 bàn 3 (hệ thống "kiểm chứng một phần" vs chiến thuật "THIẾU") vẫn mở, và bằng chứng 5fps đứng về phía giữ BLANK.** Chấm trắng ở crop hg3 f11 (3151.0) không phân giải chắc là bóng, và play tiếp tục liên tục tới 3153.2 — nếu đó đã là bóng trong lưới của bàn 3 thì trận đấu đã dừng ở đó. "0 cover ở frame bóng bay" của vòng 04 vì vậy chưa được 5fps xác nhận, nhưng cũng không bị bác hoàn toàn (1fps và 5fps lấy mẫu ở thời điểm khác nhau). Quyết cuối thuộc về ba; chiến thuật không tự sửa ngược, không tự chốt L15 bàn 3 khác BLANK.

## 1. Vì sao L15 còn BLANK — giải thích chiến thuật, không phải chỉ liệt kê BLANK

| Bàn | Frame live rộng cuối | Frame ăn mừng đầu | Cái mất trong 0.2s | Hệ quả chiến thuật |
|---|---|---|---|---|
| Bàn 2 (t≈2806) | hg2 f24, 2806.6 — GK đứng/set, play trong vòng cấm, không bóng trong lưới ở frame rộng | hg2 f25, 2806.8 — cận cảnh ăn mừng | Tiếp xúc sút + bóng bay + bóng vào lưới (nếu có) | Không biết sút diễn ra dưới mấy presser, làn sút có người hay không, GK có dive hay không → không đánh giá được chất lượng phòng thủ Liverpool tại thời điểm sút, cũng không đánh giá được chất lượng dứt điểm (sút trống / sút dưới áp lực) |
| Bàn 3 (t≈3155) | hg3 f22, 3153.2 — GK đứng giơ tay, play trong vòng cấm, không bóng trong lưới ở frame rộng | hg3 f23, 3153.4 — cận cảnh ăn mừng, số "42" trên quần | Như trên | Như trên. Thêm một bẫy riêng: chấm trắng hg3 f11 (3151.0) trong khu vực lưới KHÔNG được ghi là bóng trong lưới, vì play tiếp tục tới 3153.2 |

- Ứng viên tư thế sút duy nhất mỗi bàn đều không đủ chuẩn shot-frame: bàn 2 là cầu thủ City trung tâm trước cầu môn ở f17–f20 (tư thế thấp/di chuyển, không thấy chân chạm bóng); bàn 3 là cầu thủ City ở mép vòng cấm ở f17 (đối mặt cầu môn, hậu vệ đỏ gần sau lưng, không thấy tiếp xúc sút). Ghi hai cầu thủ này là "ứng viên tư thế", không ghi là shooter — gán họ thành shooter sẽ là suy ngược từ vị trí, vi phạm luật "số áo không đọc được thì ghi role, không đoán tên" mở rộng ra: vị trí đẹp không đoán thành người sút.
- Lỗ hổng này là lỗ hổng có cấu trúc, không phải do đọc ẩu: 5fps đã thu hẹp khoảng trống từ 1.0s (1fps) xuống 0.2s mà vẫn không bắt được sút. Đọc lại cùng clip lần nữa không lấp được. Chiến thuật ghi rõ điểm này để ba không giao thêm vòng đọc lại cùng clip cho cùng một câu hỏi.

## 2. Điều chiến thuật ĐƯỢC kết luận từ C1 — và điều KHÔNG được kết luận

### Được kết luận (mức quan sát, không cần shot-frame)

- **Mẫu tấn công chung của hai bàn: wide-to-central ở final-third.** Bàn 2: carrier biên phải giữ bóng dọc biên 2802.0–2805.0, tới sát biên ngang vòng cấm phải, hậu vệ đỏ kèm goal-side; sau đó cầu thủ trung tâm xuất hiện trước cầu môn 2805.2–2806.0. Bàn 3: carrier biên trái giữ bóng 3149.0–3150.8 vào khu vực cầu môn trái; sau đó tranh chấp trung tâm vòng cung 3151.4–3152.2 và play trong vòng cấm tới 3153.2. Cả hai đều không phải mẫu: tấn công trung lộ từ tuyến giữa lên (bóng đã ở final-third khi cửa sổ mở), phản công sau giành bóng trong 5s trước (không có bằng chứng giành bóng trong cửa sổ), hay bóng chết đã chứng minh (không có delivery + sút/đánh đầu trong cùng một chuỗi wide liên tục quan sát được).
- **Liverpool phòng thủ theo kiểu goal-side, không lao vào cướp sớm — ở mức mô tả hành vi, không phải đánh giá hiệu quả.** Hậu vệ kèm carrier biên phải bàn 2 giữ vị trí giữa carrier và cầu môn suốt f01–f16; các hậu vệ đỏ còn lại ở phía goal-side của bóng trong vòng cấm cả hai bàn. Không đo được tắc bóng thắng / chặn sút nào trong hg2/hg3 (0 / 0 cả hai bàn, theo bảng đếm của C1-events) — nhưng "0 đo được" ở đây nghĩa là không phân giải được hành động đó, không phải "Liverpool không tắc bóng".
- **GK Liverpool giữ cầu môn ở tư thế set tới sát bàn thắng.** Bàn 2: set thấp ở crop f13, đứng/set ở f16 và f21–f24. Bàn 3: thấp người/lunge ở crop f10 (chưa đủ chuẩn dive), đứng giơ tay ở f18–f22. Tư thế giơ tay bàn 3 (và hậu vệ đỏ giơ tay f21–f22) có lý do BLANK — không suy thành phản ứng việt vị, kêu gọi hay tín hiệu đồng đội.

### KHÔNG được kết luận (vì thiếu shot-frame / thiếu quỹ đạo bóng / thiếu shape cả đội)

- Liverpool có compact hay không tại thời điểm sút; làn sút có bịt hay hở; presser trực tiếp là ai, mấy người; GK có lỗi vị trí hay phản xạ chậm không — tất cả BLANK.
- Đường chuyền cuối là đường nào, qua chân ai, có bị chạm đổi hướng không — BLANK cả hai bàn (bàn 2: đường nối giữa carrier biên phải và cầu thủ trung tâm = BLANK; bàn 3: cú chạm cuối = BLANK, outcome tranh chấp vòng cung = BLANK).
- Phase state chính thức của từng đội tại thời điểm bàn — BLANK (frame rộng 360p không đủ shape cả đội; cầu môn ngoài frame ở một số lát cắt thì goal-side cũng BLANK). Mô tả "City tấn công final-third / Liverpool phòng thủ cầu môn" trong file này là mô tả lãnh thổ + vai trò quan sát được, không phải nhãn phase chốt, và không dùng để suy ngược state của đội còn lại.
- Mọi suy luận từ tỉ số/phút trận — cấm, vì cả hai đều UNKNOWN. Không ghi "City dẫn nên đá chậm lại" hay "Liverpool gỡ nên dâng cao" cho hai bàn này.

## 3. CROSS: giữ trạng thái chờ ba — hai phía của câu hỏi, trình bày đủ

- **Hiện trạng theo file 61:** cross hiện là subtype của FINAL-THIRD (cùng họ với keypass / into-box / general), một chuyền đúng một class chính. C1 hệ thống ghi cross-ứng-viên theo hình học cho cả hai bàn (biên → trước cầu môn), class chốt = BLANK.
- **Phía "CROSS là một loại chuyền" (giữ trong file 61):** đường đưa bóng từ biên vào trước cầu môn vẫn là một đường chuyền — có người chuyền, có vùng nhận, có thể phân class theo vùng (final-third) như mọi đường chuyền khác. Theo phía này, chuỗi tấn công bàn 2/bàn 3 vẫn là chuỗi chuyền, chỉ khác là đường cuối đi từ biên vào thay vì từ trung lộ lên.
- **Phía "CROSS là action riêng" (tách khỏi họ pass):** đường tạt có kỳ vọng khác đường chuyền thường — kỳ vọng không phải "đồng đội kiểm soát bóng" mà là "bóng tới được vùng nguy hiểm trước cầu môn / có người chạm được", và người nhận thường không kiểm soát mà dứt điểm một chạm. Theo phía này, đếm đường tạt như một đường chuyền sẽ trộn hai loại kỳ vọng khác nhau, và flag file 54 (outcome ≥ expectation) cũng phải tính khác. Bằng chứng C1 không tự trả lời được phía nào đúng, vì quỹ đạo bóng không phân giải được — không biết đường cuối có phải là một đường tạt bay hay là bóng sệt / bóng bật ra từ tranh chấp.
- **Điểm ba cần quyết thêm (C1 đặt câu hỏi, không tự trả lời):** cross có cần quỹ đạo bay phân giải được mới được tag CROSS không, hay hình học (biên → trước cầu môn) + vị trí là đủ? Và nếu tách CROSS thành action riêng, các đường biên → cầu môn đã ghi là "cross-ứng-viên" ở C1 có được đếm ngược lại thành action riêng không, hay chỉ áp cho dữ liệu mới? Cả hai câu đều chờ ba.
- **Hệ quả nếu ba chưa quyết:** mọi bảng chiến thuật cho hai bàn này ghi đường cuối là "FINAL-THIRD-ứng-viên (into-box / cross-ứng-viên)" kèm ghi chú "class chốt BLANK, CROSS chờ quyết" — không ghi gọn thành "cross" như một class đã chốt, không ghi gọn thành "pass" như một class đã chốt.

## 4. Đối chiếu với các quyết định đang chờ ba — C1 chiến thuật không quyết mục nào

| # (theo CLOSING-pass2 §5 / CLOSING 8h §4/§5) | Nội dung | Trạng thái sau file chiến thuật này |
|---|---|---|
| 1 | Scorer bàn 3: HIGH hay UNKNOWN? | Giữ HIGH-theo-ăn-mừng (#42 SEMENYO), chưa frame-proven. Không nâng cấp. |
| 2 | L15 bàn 3: "kiểm chứng một phần" vs "THIẾU"? | Vẫn mở. Bằng chứng 5fps ủng hộ giữ BLANK; "0 cover ở frame bóng bay" chưa được xác nhận. Chờ ba. |
| 3 | Gesture t≈5110: sửa dossier? | ĐÃ PHÂN XỬ VỀ BẰNG CHỨNG (pass3-C3 + FIXES-pass4 F1): actor là City (áo xanh nhạt), không phải Liverpool. File chiến thuật C1 KHÔNG làm lại, KHÔNG sửa ngược điểm này; chỉ ghi nhận trạng thái đã phân xử. Không có mâu thuẫn mới từ C1 cho điểm này (C1 không tách frame quanh 5110). |
| 4 | Nhãn W7: một cặp hay hai lát cắt? | Vẫn chờ ba chọn (pass3-C3). C1 không liên quan trực tiếp, không quyết thay. |
| 5 | Segment B vòng 06: UNCLASSIFIED vs POSSESSION RECYCLE? | Không đổi — pass 3 không mổ lại segment này. |
| 6 | Carrier W4: giữ "2x" hay chốt số? | ĐÃ PHÂN XỬ VỀ BẰNG CHỨNG (pass3-C4 + FIXES-pass4 F3): cận = #22, tên vẫn BLANK, presser KHÔNG gán Khusanov từ cutaway. File C1 KHÔNG làm lại, KHÔNG sửa ngược. Không có mâu thuẫn mới từ C1 cho điểm này (C1 không tách frame quanh 2400). |
| 7 | Cửa sổ W5: NOT CLEARLY MATCHING hay sao? | ĐÃ PHÂN XỬ VỀ BẰNG CHỨNG (pass3-C2 + FIXES-pass4 F2): chạy song song rồi phân kỳ, KHÔNG phải transition chase; bóng giữa sân, không phải biên phải. File C1 KHÔNG làm lại, KHÔNG sửa ngược. Không có mâu thuẫn mới từ C1 cho điểm này (C1 không tách frame quanh 3004). |
| 8 | Mâu thuẫn 3720 (BUILD-UP vs PROGRESSION)? | Chưa đóng hoàn toàn (pass3-C5). C1 không liên quan trực tiếp, không quyết thay. |
| 9 | CROSS = class chuyền hay action riêng? | Vẫn mở — xem §3. File này trình bày hai phía, không chọn. |
| 10 | Có chạy các clip liên tục đã xác định không? | Đã chạy cho W5/W7/W4/sau-bàn-4 (C2–C5) + đọc lại hg2/hg3 (C1). Còn lại cho L15 bàn 2/3: cần replay hoặc nguồn khác, không phải đọc lại cùng clip — chờ ba. |
| 11–16 | Các quyết định còn lại (bổ sung §3 CLOSING 8h, graphic replay bàn 1, bàn 1 có tính là bàn bóng chết không, "presence + dừng trận" cho peak, P2-4 Q1/Q2/Q3, ngưỡng possession hệ thống vs chiến thuật) | Không đổi trong file chiến thuật C1. Riêng ngưỡng possession: C1 là một trường hợp nữa cho thấy ngưỡng quyết định được nhãn hay không — nhưng file này không phân xử lại ngưỡng, chỉ ghi rằng ở C1 cả hai phía đều đồng ý presser tại thời điểm sút = BLANK, phần tranh nhau chỉ là "0 cover ở frame bóng bay". |

## 5. Mâu thuẫn mới — không có từ góc chiến thuật C1

- Không phát hiện mâu thuẫn mới nào trong phạm vi C1: không tách frame mới, không đọc ngược lại ba điểm đã phân xử (gesture City, W5 song song-phân kỳ, carrier W4 #22), không thấy bằng chứng ngược nào trong các file C1 hệ thống đã đọc lại.
- Nếu ba mở clip replay cho bàn 2/bàn 3 sau này, các điểm cần kiểm chứng trước tiên là: shot-frame (tiếp xúc sút), làn sút và (b)/(a) tại đúng frame đó, quỹ đạo đường cuối (bay hay sệt, có chạm trung gian không), và dive của GK — theo đúng thứ tự đó, vì shot-frame là tiên quyết cho mọi số còn lại.

## 6. Tài liệu tham chiếu

- Hệ thống C1: `pass3-C1/pass3-C1.md`, `pass3-C1-players.md`, `pass3-C1-events.md`, `pass3-C1-params.md`.
- Các file còn lại của góc chiến thuật C1: `tactics/tactics-pass3-C1-players.md`, `tactics/tactics-pass3-C1-events.md`, `tactics/tactics-pass3-C1-params.md` (cùng thư mục với file này).
- Đóng vòng: `CLOSING-pass2.md` §4/§5, `CLOSING-pass3.md` §2.1 + §3 (hàng #2, #9), `cycles/cycle-city-liv-pass4-2026-11-04/FIXES-pass4.md` (F1–F3, các điểm đã phân xử không làm lại).
