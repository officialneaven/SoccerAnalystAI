# Chiến thuật vòng 1 — City vs Liverpool, video t=3576–3720

- ☐ Not done — vòng 1 chỉ, chưa qua LAP-10X, chưa qua QC độc lập, không ghi green_bug_free.
- Nguồn: video `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, KHÔNG scorebug, KHÔNG đồng hồ).
- Frame: dossier `videos/learning-city-liv/` (goal-pin, goal-window) + 145 frame 1fps tự tách trong vòng này tại `tactics/frames-vong01/f0001–f0145.jpg` và 8 sheet tổng quan `tactics/sheet-*.jpg`.
- **Chỉ dùng thời gian video.** Không quy ra phút trận. Không dùng tỉ số chung cuộc (UNKNOWN).
- **Dung sai frame:** frame 1fps tự tách lệch tối đa khoảng ±3s so với anchor của dossier (đối chiếu: frame dossier t=3630 và t=3720 gần trùng với frame tự tách cuối đoạn, không trùng pixel hoàn toàn). Mọi mốc dưới đây là video t, kèm dung sai này.
- **Sự thật nền (theo CYCLE.md, không vi phạm):** 4 bàn đều của City; bàn ở đoạn này là bàn thứ 4, video t≈3586, scorer Haaland HIGH (celebration focus #9), KHÔNG frame-proven ở frame sút live. Bàn Liverpool: KHÔNG QUAN SÁT ĐƯỢC, không phải Liverpool không ghi bàn. Tỉ số chung cuộc: UNKNOWN.
- **Luật phase áp dụng:** mỗi đội ghi state từ dữ liệu của chính nó, cấm suy phủ định; cặp state hai đội luôn khác nhau; restart → BUILD-UP trước rồi mới switch; state chưa có tên ghi UNNAMED; frame cutaway (HLV, CĐV, cận cảnh mặt, ăn mừng cận cảnh) và replay KHÔNG phải live state; stat trên board quảng cáo KHÔNG phải dữ liệu trận đấu.

## 1. Tóm tắt đoạn

Đoạn này chỉ có MỘT pha bóng live thật sự đo được: carry chéo của City từ giữa sân bên trái vào vòng cấm Liverpool, sút, bàn ở t≈3586. Phần còn lại của đoạn là ăn mừng, replay, khán đài và một đợt Liverpool cầm bóng sau kickoff mà live bị cắt nhiều lần, nên switch sau restart không xác định được chính xác.

Kết luận ngắn, ghi trước để khỏi đọc lệch:

1. Bàn thắng không đến từ một pha phối hợp nhiều người hay một đường chuyền xuyên tuyến. Nó đến từ một pha carry cá nhân đi chéo vào trong, trong đó Liverpool không bao giờ có một cầu thủ nào đứng goal-side của người mang bóng trước khi sút.
2. Pressing của Liverpool trong pha này KHÔNG chuyển từ containment sang press có tổ chức. Nó chỉ chuyển từ TRANSITION CHASE (đuổi từ sau, ngoài cự ly tranh chấp) sang SINGLE-SIDE APPROACH (tiếp cận từ một phía ở mép vòng cấm), rồi dừng ở đó. Không có kẹp 2 người, không có presser thứ hai bọc lót.
3. Rest defence của Liverpool tại thời điểm sút, tính theo cầu thủ VISIBLE trong frame: 1 presser đuổi sau lưng + thủ môn. Không có hậu vệ thứ hai nào ở giữa người sút và cầu môn ngoài thủ môn, không có ai bước ra chặn sút trong frame. Đó là lý do trực tiếp nhất khiến cú sút được thực hiện trong tư thế không bị chặn.
4. Sau bàn, Liverpool kickoff khoảng t≈3630 (frame dossier goal-window-t3630) và được ghi là BUILD-UP theo luật restart. Nhưng live sau đó bị cắt bởi replay, ăn mừng cận cảnh và khán đài trong nhiều khoảng, nên thời điểm Liverpool switch từ BUILD-UP sang state khác là BLANK. Tại t=3720 (frame dossier goal-window-t3720 + frame tự tách f0145, gần trùng), Liverpool vẫn cầm bóng ở khu giữa sân, shape dàn rộng, City goal-side, không có presser City nào trong khoảng 5m nhìn thấy được — ghi là Liverpool BUILD-UP theo nhãn của CYCLE, không nâng lên PROGRESSION.

## 2. Cặp state từng lát cắt

Ký hiệu: (state_City, state_Liverpool). "VISIBLE" = chỉ đếm cầu thủ thấy trong frame. Mọi state dưới đây đều là state của đội đó, đo từ dữ liệu của chính đội đó.

| Lát cắt (video t) | Cặp state | Bằng chứng frame | Độ tin cậy |
|---|---|---|---|
| 3576–3580 | (City PROGRESSION, Liverpool TRANSITION CHASE) | f0001–f0005: City áo xanh nhạt mang bóng từ giữa sân phía trái đi lên; 1 cầu thủ đỏ đuổi từ sau, chưa vào cự ly tranh chấp; các cầu thủ đỏ còn lại dàn đều, không ai lao lên kẹp | Trung bình — bóng ở 360p khó đọc, nhưng hướng di chuyển và vị trí tương đối của chaser rõ |
| 3581–3584 | (City FINAL-THIRD PENETRATION, Liverpool SINGLE-SIDE APPROACH) | f0006–f0009: carrier xanh nhạt cắt vào trong, vào vòng cấm phía trái; 1 cầu thủ đỏ tiếp cận từ phía sau-bên, vẫn không goal-side; thủ môn áo vàng set trong cầu môn | Cao cho hướng và vị trí; thấp cho số áo |
| 3585–3586 | (City FINAL-THIRD PENETRATION / SHOT, Liverpool SINGLE-SIDE APPROACH, không bọc lót) | f0010–f0011: carrier ở mép trái vòng cấm, bóng ở chân; 1 cầu thủ đỏ áp sát từ bên phải carrier; không có hậu vệ đỏ thứ hai nào giữa carrier và cầu môn ngoài thủ môn | Cao cho cấu trúc 1 presser + GK; thấp cho chi tiết chân sút |
| 3587 | (City GOAL, Liverpool GOAL-SIDE REACTION) | f0012 + goal-pin-t3587: bóng trong cầu môn (theo dossier); thủ môn áo vàng trong cầu môn; các cầu thủ đỏ còn lại ngoài frame hoặc không kịp về | Cao cho kết quả bàn thắng; thấp cho vị trí chính xác của bóng trong lưới ở 1fps |
| 3588–3625 | (City CELEBRATION — không phải state trận đấu, Liverpool REACTION — không đo được) | f0013 trở đi + sheet-21-40: cận cảnh ăn mừng, #9 ở trung tâm, #20/#11/#33/#45/#16 (Rodrigo) chỉ thấy ở ăn mừng; cầu thủ Liverpool chỉ thấy thoáng qua, dáng đi bộ/thất vọng | Không dùng làm state — đây là cutaway/celebration, loại ra khỏi dữ liệu live |
| ~3626–3640 | (City KICKOFF FORMATION — không đo chi tiết, Liverpool BUILD-UP sau restart) | sheet-41-60 hàng 2–4 (wide) + frame dossier goal-window-t3630: hai đội dàn đều quanh giữa sân, bóng lăn lại giữa sân; Liverpool cầm bóng triển khai | Trung bình — frame dossier t=3630 là anchor; frame tự tách lệch vài giây |
| ~3641–3675 | LIVE UNKNOWN (replay + ăn mừng cận cảnh + graphic FA Cup) | sheet-61-80 hàng 3–4 (replay góc sau cầu môn, cận cảnh #9 sút, thủ môn bay người — là replay, không phải live) + sheet-81-100 hàng 1–2 (ăn mừng cận cảnh) | Không ghi state live trong khoảng này — replay không phải live, dù replay hỗ trợ xác nhận scorer (xem §5) |
| 3676–3695 | (City GOAL-SIDE SHAPE — không đặt tên state phòng ngự chi tiết, Liverpool POSSESSION, middle third) | sheet-101-120 + f0105 (t~3680), f0115 (t~3690): Liverpool áo đỏ cầm bóng ở khu giữa sân, di chuyển về phía cầu môn City (hướng phải của frame); City áo xanh nhạt goal-side, không có presser nào trong khoảng 5m nhìn thấy được | Trung bình — hướng di chuyển rõ, nhưng độ sâu của bóng và việc có qua line đầu tiên hay không không đo được ở 360p |
| 3696–3715 | LIVE UNKNOWN phần lớn (khán đài) + live trở lại cuối khoảng | f0130, f0136: khán đài CĐV (cutaway, loại ra); f0140 (t~3715): wide live trở lại, Liverpool áo đỏ ở khu giữa sân/phía phải frame, City goal-side | Thấp cho khoảng 3696–3710 (cutaway); trung bình cho 3715 |
| 3720 | (City GOAL-SIDE SHAPE, Liverpool BUILD-UP) | Frame dossier goal-window-t3720 + f0145 (gần trùng): Liverpool cầm bóng ở khu giữa sân, shape dàn rộng; City goal-side, không presser trong khoảng 5m nhìn thấy được | Trung bình — theo nhãn BUILD-UP của CYCLE; xem mâu thuẫn ở §6 về PROGRESSION |

## 3. Diễn biến theo giây video (chỉ pha live đo được)

- **t=3576–3580 — City đi lên, Liverpool đuổi sau.** Carrier City áo xanh nhạt nhận bóng ở khu giữa sân phía trái (theo hướng tấn công của City là về phía cầu môn bên trái frame). Một cầu thủ Liverpool áo đỏ đuổi từ phía sau carrier, chưa vào cự ly tắc bóng. Các cầu thủ Liverpool khác dàn đều, không ai lao lên từ phía trước để kẹp. Đây là TRANSITION CHASE, không phải containment có tổ chức và không phải press có tổ chức.
- **t=3581–3584 — Carrier cắt vào trong.** Carrier không đi xuống biên để tạt. Carrier đi chéo vào trong, hướng vào vòng cấm phía trái. Chaser đỏ vẫn ở phía sau-bên carrier, không vượt lên đứng goal-side. Một cầu thủ đỏ khác ở gần mép vòng cấm nhưng không bước ra chặn đường cắt vào. Thủ môn Liverpool áo vàng set trong cầu môn, không lao ra.
- **t=3585 — Mép vòng cấm, 1 presser.** Carrier ở mép trái vòng cấm, bóng ở chân, tư thế sẵn sàng sút. Presser đỏ duy nhất áp sát từ bên phải carrier (single-side approach). Không có hậu vệ đỏ thứ hai nào bước vào giữa carrier và cầu môn. Các cầu thủ City khác trong/quanh vòng cấm có mặt (xem file players), nhưng không có đường chuyền cuối nào được thực hiện trong frame — pha này kết thúc bằng sút, không phải bằng chuyền.
- **t=3586 — Sút.** Carrier sút từ phía trái vòng cấm. Frame 1fps không bắt được khoảnh khắc chân chạm bóng chính xác; frame f0011 cho thấy tư thế sau sút/chuẩn bị sút của carrier và thủ môn áo vàng ở thấp trong cầu môn. Dive của thủ môn KHÔNG QUAN SÁT ĐƯỢC ở sampling 1 giây — dive có thể xảy ra giữa 2 frame, không ghi "thủ môn không dive".
- **t=3587 — Bàn.** Bóng trong cầu môn theo dossier (goal-pin-t3587). Không có pha cản phá nào trong frame.
- **t=3588–3625 — Ăn mừng (loại khỏi live).** Cận cảnh #9 ở trung tâm, các cầu thủ City ôm nhau, CĐV, HLV trên khán đài (Guardiola — cutaway). Không dùng bất kỳ frame nào trong khoảng này để suy state, shape hay pressing.
- **t≈3630 — Kickoff.** Frame dossier goal-window-t3630: hai đội dàn đều quanh giữa sân, bóng lăn lại. Liverpool cầm bóng triển khai. Theo luật restart, state đầu tiên sau kickoff là Liverpool BUILD-UP.
- **t≈3641–3675 — Replay + ăn mừng (live UNKNOWN).** Broadcast chiếu lại bàn thắng từ góc sau cầu môn (thấy #9 sút, thủ môn bay người) và ăn mừng cận cảnh, xen graphic FA Cup. Live trong khoảng này không quan sát được; không ghi Liverpool hay City đang ở state nào.
- **t=3676–3695 — Liverpool cầm bóng, City goal-side.** Liverpool áo đỏ cầm bóng ở khu giữa sân, di chuyển về phía cầu môn City. City áo xanh nhạt lùi về goal-side, không có presser nào lao lên trong khoảng 5m nhìn thấy được. Đây là possession có hướng tiến lên, nhưng ở 360p không đo được bóng đã qua line đầu tiên của City hay chưa, nên không nâng state này lên PROGRESSION một cách chắc chắn — ghi là possession, middle third, với switch BLANK (xem §6).
- **t=3696–3710 — Khán đài (live UNKNOWN).** Frame f0130, f0136 toàn CĐV. Loại ra.
- **t=3715–3720 — Liverpool vẫn cầm bóng.** Wide live trở lại. Liverpool dàn rộng ở khu giữa sân, City goal-side. Ghi Liverpool BUILD-UP tại 3720 theo nhãn của CYCLE, với mâu thuẫn cần báo ở §6.

## 4. Vì sao bàn thắng xảy ra — 3 lý do, theo thứ tự quan trọng

1. **Không ai đứng goal-side của carrier trước khi sút.** Từ t=3576 tới t=3586, presser đỏ duy nhất luôn ở phía sau hoặc phía bên của carrier, không bao giờ vượt lên chắn giữa carrier và cầu môn. Carrier vì thế luôn có đường sút mở về phía cầu môn bên trái frame. Đây là lỗi vị trí của pressing, không phải lỗi tốc độ — chaser chạy kịp carrier nhưng không bao giờ chiếm được vị trí goal-side.
2. **Không có bọc lót thứ hai, không có block.** Tại t=3585–3586, trong frame chỉ có thủ môn ở giữa carrier và cầu môn. Các hậu vệ đỏ khác đang goal-side của các cầu thủ City khác trong vòng cấm, không rời người để chặn sút. Nói theo file 53, đây là một trường hợp liberation theo tình huống, chỉ ghi ở mức tình huống: các cầu thủ City trong vòng cấm đã giữ chân các hậu vệ đỏ, khiến không ai rảnh để chặn sút. Không cộng dồn thành điểm, không ghi thành "City có rest defence tốt" hay "Liverpool rest defence = 0".
3. **Thủ môn bị đánh bại trong tư thế set, không có dive quan sát được.** Thủ môn áo vàng đứng set trong cầu môn ở t=3584–3585. Ở sampling 1 giây, không thấy dive. Có hai khả năng đều không loại trừ được: (a) sút quá nhanh/góc tốt nên dive không kịp vào frame, (b) dive xảy ra giữa 2 frame. Vì vậy không kết luận thủ môn phản ứng chậm hay đứng sai vị trí — chỉ kết luận thủ môn không cản được cú sút này trong frame quan sát được.

Điều bàn thắng KHÔNG cho thấy (để khỏi suy quá):

- Không cho thấy Liverpool đã ở containment trước đó rồi chuyển sang press — trong đoạn này Liverpool không ở containment có tổ chức, họ ở trạng thái đuổi sau + tiếp cận một phía.
- Không cho thấy City đã phá low block — Liverpool không xếp low block trong pha này; họ đang ở trạng thái mở, dàn đều ở giữa sân và quanh vòng cấm, không phải khối thấp nén sâu.
- Không cho thấy một mẫu phối hợp cố định nào của City — pha này là carry cá nhân + sút, không có đường chuyền cuối, không có chồng biên, không có tạt.

## 5. Pressing: chuyển từ containment sang press khi nào?

**Trả lời thẳng: trong đoạn này, không quan sát được chuyển đó.**

- Trước bàn, Liverpool không ở MID-BLOCK CONTAINMENT như W1 (t=300–310). Ở W1, Liverpool đứng goal-side, giữa sân, không presser trong 5m, thái độ chờ. Ở đoạn này, Liverpool có một chaser chủ động đuổi carrier từ giữa sân — đó là hành vi khác containment.
- Chuyển duy nhất quan sát được trong pha bàn là: **TRANSITION CHASE → SINGLE-SIDE APPROACH**, xảy ra trong khoảng t=3581–3584, khi chaser từ phía sau carrier chuyển sang tiếp cận từ phía sau-bên ở mép vòng cấm. Chuyển này KHÔNG tạo ra press có tổ chức: vẫn chỉ 1 presser, vẫn không goal-side, không có presser thứ hai kẹp.
- Sau bàn, ở đợt Liverpool cầm bóng 3676–3695 và 3715–3720, City cũng không chuyển sang press có tổ chức trong frame quan sát được: City goal-side, không presser trong 5m. Nếu có một trigger pressing của City sau khi thủng lưới, nó không nằm trong các frame wide này — ghi BLANK, không đoán trigger.
- Kết luận cho catalog pressing trigger (pass 2, P2-4): đoạn này là một **counter-example** cho giả thuyết "đội bị dẫn sẽ press ngay" — Liverpool sau khi thủng lưới không press ngay trong frame, City sau khi ghi bàn không press ngay trong frame. Trigger pressing, nếu có, phải tìm ở đoạn khác, không phải đoạn này.

## 6. Rest defence ở đâu?

- **Rest defence của Liverpool tại thời điểm sút (t=3585–3586):** đếm VISIBLE trong frame: 1 presser (chaser) + thủ môn. Không có hậu vệ thứ hai nào ở giữa carrier và cầu môn, không có ai ở vị trí bọc lót sau presser. Các hậu vệ đỏ còn lại trong frame đang ở vị trí goal-side của các cầu thủ City khác, không phải ở vị trí bọc lót cho presser. Vì vậy rest defence của Liverpool trong pha này, theo dữ liệu visible, là **1 + GK, không có cover**. Cầu thủ Liverpool ngoài frame = UNKNOWN, không suy là "không có ai về kịp" cho toàn đội — chỉ ghi là trong frame không thấy cover.
- **Rest defence của City trong lúc tấn công (t=3576–3586):** các cầu thủ City phía sau bóng trong frame ít, chủ yếu là các cầu thủ đã dâng lên hoặc ở giữa sân (xem file players). Không đủ dữ liệu để đếm rest defence của City, vì camera chỉ theo bóng và phần lớn cầu thủ City phía sau bóng ngoài frame hoặc ở rìa frame. Ghi BLANK cho số đếm rest defence của City, không suy từ shape tấn công.
- **Rest defence của City sau khi ghi bàn (t=3676–3720):** City goal-side, dàn đều, không presser lao lên. Đây là shape phòng ngự sau khi dẫn bàn trong frame, nhưng không đủ dữ liệu để gọi là COMPACT BLOCK hay DEEP COMPACT BLOCK — độ nén và độ sâu không đo được chắc chắn ở 360p với camera thay góc. Ghi là "goal-side shape, tên block BLANK".
- **Rest defence của Liverpool sau khi thủng lưới (t=3676–3720):** Liverpool cầm bóng, shape dàn rộng, không có dữ liệu về số cầu thủ Liverpool ở phía sau bóng khi họ tấn công, vì camera theo bóng. Ghi BLANK.

## 7. Liverpool triển khai sau khi thủng lưới ra sao?

- **Kickoff → BUILD-UP (luật restart, không phải suy đoán):** sau kickoff khoảng t≈3630, Liverpool cầm bóng triển khai từ giữa sân. State đầu tiên là BUILD-UP, theo luật restart → BUILD-UP trước rồi mới switch.
- **Hướng triển khai:** Liverpool di chuyển bóng về phía cầu môn City (hướng phải của frame), qua khu giữa sân, trong các frame wide 3676–3695 và 3715–3720. Không có đường chuyền xuyên tuyến nào đo được chắc chắn ở 360p, không có pha vào final-third nào được ghi trong đoạn này (không có frame nào cho thấy Liverpool vào vòng cấm City trong 3676–3720).
- **Phản ứng của City:** City lùi về goal-side, không presser lao lên trong frame. Không có pha tranh chấp nào đo được trong đợt này ở các frame wide — không có tackle, không có interception nào nhìn thấy rõ.
- **Switch BUILD-UP → state khác:** BLANK. Lý do: (a) live bị cắt bởi replay/khán đài trong nhiều khoảng, (b) ở 360p không đo được bóng đã qua line đầu tiên của City hay chưa, (c) tại 3720 frame lại cho thấy possession ở khu giữa sân, không phải final-third. Vì vậy không ghi switch tại một giây cụ thể nào.

## 8. Mâu thuẫn và điểm BLANK cần báo

1. **Mâu thuẫn 3720: BUILD-UP hay PROGRESSION?** Nhãn của CYCLE cho đoạn này là "Liverpool BUILD-UP 3720". Một ghi chú giờ 1 của cycle 8h trước đó đọc t=3720 là Liverpool PROGRESSION (mang bóng lên biên phải, đã qua giữa sân). Từ frame dossier t=3720 + frame tự tách f0145, con không xác nhận được bóng ở biên phải hay đã qua giữa sân một cách chắc chắn (camera thay góc, bóng ở 360p khó đọc). Quyết định trong vòng này: giữ BUILD-UP theo nhãn CYCLE, ghi PROGRESSION là claim chưa xác nhận, switch là BLANK. Cần một lần xem clip liên tục quanh 3676–3720 (không phải frame rời) để đóng mâu thuẫn này, không giải quyết bằng cách chọn một bên.
2. **Shooter có phải Haaland không?** Live frame sút (f0010–f0011) không đọc được số áo người sút. Celebration focus #9 và replay góc sau cầu môn (sheet-61, thấy #9 sút, thủ môn bay người) hỗ trợ scorer Haaland ở mức HIGH, nhưng replay là broadcast re-presentation, không phải live frame. Vì vậy scorer giữ HIGH, không frame-proven. Không ghi "Haaland sút" như sự thật đã frame-proven.
3. **GK dive:** KHÔNG QUAN SÁT ĐƯỢC ở 1fps. Replay cho thấy thủ môn bay người, nhưng replay không cho biết dive bắt đầu khi nào so với sút. Không kết luận về timing dive.
4. **Số đếm rest defence:** chỉ đếm VISIBLE. Toàn đội = UNKNOWN.
5. **Trigger pressing:** BLANK cho cả hai đội trong đoạn này (xem §5).
6. **Pass trước carry:** đường chuyền nào đưa bóng tới carrier City ở t=3576 là BLANK — đoạn bắt đầu giữa chừng, không có frame trước 3576 trong vòng này. Không suy là chuyền dài hay chuyền ngắn.
7. **Outcome của đợt Liverpool 3676–3720:** đoạn kết thúc ở 3720 khi Liverpool vẫn cầm bóng, không có sút, không có mất bóng nào quan sát được trong frame. Outcome = UNKNOWN (đoạn cắt, không phải kết thúc pha bóng).
8. **State chưa có tên (UNNAMED):** không gặp state mới trong đoạn này. Các state thấy được đều khớp khung đã có (PROGRESSION, PENETRATION, TRANSITION CHASE, SINGLE-SIDE APPROACH, BUILD-UP, GOAL-SIDE SHAPE) hoặc là cutaway/replay loại ra. Ghi rõ "chưa gặp", không phải "không tồn tại".

## 9. Học cho vòng sau (không phải kết luận chung)

- Pha bàn này củng cố learning L15 của dossier (người sút chỉ đối mặt ≤1 presser trực tiếp) — nhưng ở mức 1 pha, không nâng thành luật chung. Cần so sánh 3 bàn Haaland còn lại (pass 2, P2-1) xem có cùng mẫu 1 presser + không cover hay không.
- Mẫu "chaser không bao giờ chiếm goal-side" là một mẫu pressing thất bại cần đối chiếu với engine: presser đuổi sau có được bonus che bóng của carrier hay không, và presser có cơ chế vượt lên goal-side hay không — đây là việc của chat Hệ thống, vòng này chỉ ghi quan sát.
- Phương pháp: đoạn sau bàn cho thấy frame rời 1fps không đủ khi broadcast cắt liên tục (ăn mừng, replay, khán đài). Vòng sau cần clip liên tục quanh kickoff và đợt triển khai, không chỉ frame rời, nếu muốn đóng switch BUILD-UP → PROGRESSION.
