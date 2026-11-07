# Tactics pass 3 — C2: Góc chiến thuật của nhãn mới "chạy song song rồi phân kỳ", cửa sổ W5 3000–3005

- **Trạng thái:** ☐ Not done — file chiến thuật hạng mục, chưa LAP-10X, chưa audit theo vòng, chưa QC độc lập, không ghi green_bug_free.
- **Phạm vi:** CHỈ góc chiến thuật của C2 (chase W5). KHÔNG sửa engine, KHÔNG sửa UI, KHÔNG làm thay phần thông số của chat Hệ thống, KHÔNG sửa file nào khác ngoài 4 file trong thư mục `tactics/` này.
- **Nguồn duy nhất:** video `~/workspace/SoccerAnalystAI/videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, KHÔNG scorebug, KHÔNG đồng hồ). Mọi mốc là thời gian video (danh nghĩa, dung sai seek ±1–3s theo pass3-C2), KHÔNG quy phút trận. Tỉ số chung cuộc: UNKNOWN. Phút trận: UNKNOWN.
- **Bằng chứng nền:** `pass3-C2/pass3-C2.md` + `pass3-C2-players.md` + `pass3-C2-events.md` + `pass3-C2-params.md` (clip 2fps 2997–3008 + 5fps 3003–3006 + crop). File chiến thuật này không đọc lại clip từ đầu thay cho phía hệ thống; nó chỉ ghi góc chiến thuật rút ra từ bằng chứng đó.
- **Kiểm chứng spot-check của riêng file này (không tách frame mới, không ghi đè frame cycle cũ):** đã mở lại 2 frame hệ thống sẵn có — `pass3-C2/frames_2fps/f_0015.png` (3004.0) và `f_0017.png` (3005.0). Cả hai khớp mô tả hệ thống: 3004.0 cặp tiền cảnh chạy sát nhau, bóng là chấm trắng trơ giữa sân không ở chân ai; 3005.0 đỏ tiền cảnh đã ở hẳn trước-phải, xanh da trời tụt hẳn sau-trái, đỏ giữa sân ở gần bóng rời. **Không phát hiện mâu thuẫn mới** với 3 điểm đã phân xử (xem §7). Vì clip hệ thống đã liên tục và spot-check đã khớp, hạng mục chiến thuật này không tách thêm frame mới.
- **Luật ghi:** chỉ ghi điều thấy trong frame. Cutaway (HLV, CĐV, cận cảnh mặt, replay, ăn mừng) loại ra khỏi state live — trong cửa sổ 2997–3008 không có frame cutaway nào (theo pass3-C2 §1). Board quảng cáo "betway" không phải dữ liệu trận đấu. Số áo chỉ ghi khi đọc chắc — trong cửa sổ này mọi số áo đều không đọc được, nên chỉ ghi role + "số áo không đọc được", KHÔNG đoán tên.
- **Luật phase:** mỗi đội ghi state từ dữ liệu của chính nó, cấm suy phủ định (không suy phase đội này từ đội kia), cặp state hai đội luôn khác nhau, restart → BUILD-UP trước. Trong cửa sổ W5 không quan sát được restart nào, nên luật restart không kích hoạt ở đây — và phase state từng đội vẫn là BLANK (xem §5).

## 1. Nhãn mới, nói cho đúng một câu

**W5 không phải một pha đuổi bóng (transition chase). Nó là một cặp chạy song song không bóng trong khoảng 1 giây, rồi phân kỳ: đỏ tăng tốc vượt lên trước, xanh da trời tụt lại sau — trong khi bóng nằm trơ giữa sân, không ở chân ai trong cặp đó.**

Ba thành phần của câu này đều cần giữ cùng nhau, bỏ một thành phần là nhãn sai:

1. **Song song, không bóng:** 3003.0–3004.0 cặp tiền cảnh (đỏ + xanh da trời) cùng hướng phải màn hình, tới sát nhau nhất ở 3004.0 (vai kề vai), nhưng mặt cỏ quanh chân cả hai đều trống — không có bóng ở chân cặp này trong bất kỳ frame nào 3003–3005.
2. **Phân kỳ, không thu hẹp:** 3004.5 đỏ vượt lên trước-phải, 3005.0 đỏ ở hẳn trước-phải, xanh da trời ở hẳn sau-trái, khoảng cách giãn rõ (ước lượng thị giác, không phải số mét ở 360p). Phần nới 3005.5–3007.5 đỏ sprint một mình tới mép phải khung hình — phân kỳ tiếp diễn, không đảo chiều.
3. **Bóng ở chỗ khác:** bóng trong 3000–3005 ở vùng giữa sân quanh vòng tròn giữa sân rồi trôi dần phải màn hình, không phải biên phải; biên phải / vòng cấm chỉ bắt đầu lọt khung ở phần nới 3007.5. Bóng giữa sân và cặp tiền cảnh là hai làn diễn biến tách biệt, không được gộp thành một pha "đỏ đuổi người giữ bóng".

## 2. Vì sao nhãn cũ "transition chase" sai về mặt chiến thuật, không chỉ sai về mặt đo đếm

Nhãn chase mang theo một câu chuyện chiến thuật hoàn chỉnh mà frame không hề có: một đội mất bóng → chuyển trạng thái → một cầu thủ đuổi theo người giữ bóng để lấy lại bóng hoặc chặn phản công. Mỗi mắt xích của câu chuyện đó đều trượt ở W5:

| Mắt xích của câu chuyện chase | W5 có gì |
|---|---|
| Có một carrier để đuổi theo | KHÔNG — bóng giữa sân 3004.0 là chấm trắng trơ, không ở chân ai; tới 3005.0 đỏ giữa sân cũng chỉ sải bước tới bóng rời, chưa phân giải là khống chế bóng. Không có carrier thì không có "người bị đuổi". |
| Chaser ở phía sau carrier, cùng hướng, thu hẹp dần | KHÔNG — cặp tiền cảnh không có carrier; và hướng chuyển động tương đối của cặp là giãn ra, ngược với thu hẹp. Người phía sau (xanh da trời) không đuổi kịp người phía trước; người phía trước (đỏ) bỏ xa người phía sau. |
| Kết thúc bằng áp sát / tranh chấp / lấy bóng / phạm lỗi chiến thuật | KHÔNG — trong cửa sổ chính không có tắc bóng, phạm lỗi, sút hay pressing episode nào. Episode kết thúc bằng đỏ sprint một mình, không có duel. |
| Là một episode pressing / phản ứng sau mất bóng | KHÔNG — không có bằng chứng mất bóng nào ngay trước cửa sổ trong frame đã đọc, không có cụm áp sát, không có clamp. Ghi W5 thành pressing episode sẽ làm phình số pressing của trận này bằng một episode không tồn tại. |

Hệ quả trực tiếp cho catalog chiến thuật: **W5 bị xóa khỏi catalog transition chase và khỏi catalog pressing.** Số ca transition chase đủ chuẩn trong trận này vẫn là 0 tính tới pass 3 (P2-4 đã ghi T4 = 0, ứng viên duy nhất f3004–f3005 nay bị loại; không có ứng viên thay thế nào trong cửa sổ này). Đây là kết quả âm có giá trị: nó chặn việc engine / phân tích sau này sinh ra "pressing sau mất bóng" như phản ứng mặc định rồi viện W5 làm bằng chứng.

## 3. Vậy diễn biến này là gì về mặt chiến thuật? — đọc đúng mức, không nâng cấp

### 3.1. Đỏ tiền cảnh: một pha chạy chỗ không bóng về phía trước (off-ball run), chưa đủ để gọi là tấn công

- Điều thấy: sprint phải màn hình 3003–3007.5, tăng tốc rõ ở 3004.5, bỏ xa xanh da trời ở 3005.0, làn trước mặt trống, khối bóng trôi cùng hướng.
- Đọc chiến thuật ở mức cho phép: đây là **chạy trước tới vị trí mới ở phải màn hình trước/trong khi bóng tới đó** — dạng chạy chỗ đón bóng / chiếm không gian trước, không phải chạy đuổi người. Nó khác chase ở điểm quyết định: mục tiêu của bước chạy là **không gian phía trước**, không phải **con người phía trước** (vì không có carrier nào ở đó để đuổi).
- Những gì KHÔNG được gọi từ pha này: không gọi là phản công (không có bằng chứng chuyển trạng thái sau mất bóng, không có bóng tới chân anh ta trong cửa sổ); không gọi là overlap / xâm nhập (không thấy hành lang biên, không thấy bóng tới biên trong cửa sổ chính); không gọi là "vượt mặt hậu vệ" hay "đánh bại 1v1" (không có bóng, không có duel — vượt lên trong một cuộc chạy song song không bóng không phải là thắng 1v1); không gọi là pressing (không có mục tiêu tranh chấp).
- Outcome chiến thuật của pha chạy này = BLANK: anh ta làm gì sau 3007.5, có nhận được bóng ở phải màn hình hay không, pha chạy có tạo ra cơ hội hay không — đều ngoài cửa sổ / chưa quan sát. Một pha chạy chỗ chỉ thành "chạy chỗ có ý nghĩa tấn công" khi bóng tới hoặc khi nó kéo người kèm đi — cả hai đều chưa thấy ở đây.

### 3.2. Xanh da trời tiền cảnh: tụt lại — nhưng "tụt lại" không tự động là "thua tranh chấp" hay "phòng ngự lỗi"

- Điều thấy: cùng hướng với đỏ tới 3004.0, rồi tốc độ thấp hơn, tụt lại sau-trái ở 3004.5–3005.0, sau 3005.5 không còn sát cặp.
- Đọc chiến thuật ở mức cho phép: trong làn tiền cảnh này, xanh da trời **không duy trì cự ly bám sát** với đỏ sau 3004.0. Đó là mô tả chuyển động, không phải phán xét phòng ngự.
- Những gì KHÔNG được suy: không suy anh ta "không muốn đuổi" (ý đồ không đọc được từ tốc độ tương đối — có thể là không đuổi kịp, có thể là giữ vị trí, có thể là tiết kiệm sức; cả ba đều BLANK); không suy anh ta "bị bỏ lại trong phòng ngự" (không có khung thành trong shot để xác định goal-side, không có bóng trong làn để xác định anh ta là người kèm ai); không suy City "phòng ngự lỏng" từ một cặp chạy đơn lẻ — một cặp không bóng không đủ để gán lối chơi đội.
- Điểm chiến thuật đáng ghi nhất ở đây là **sự vắng mặt**: không có phản ứng áp sát nào từ xanh da trời khi đỏ tăng tốc. Trong một trận đấu mà pressing được kỳ vọng là phản ứng mặc định, sự vắng mặt này — cùng với kết luận P2-2 "City không press sau khi ghi bàn" — là một dữ kiện nữa cho thấy phản ứng sau mất bóng / sau chuyển trạng thái trong trận này không phải lúc nào cũng là press ngay. Nhưng đây mới chỉ là dữ kiện cộng dồn, chưa phải kết luận về lối chơi City (mẫu vẫn là một cửa sổ 8 giây).

### 3.3. Đỏ giữa sân tiếp cận bóng rời: một hành động riêng, không được gộp vào cặp tiền cảnh

- Điều thấy: 3004.0 ở bên phải bóng rời, 3004.5 gần bóng hơn, 3005.0 sải bước ngay bên phải bóng, không ai đuổi sau lưng anh ta thu hẹp khoảng cách.
- Đây là **bẫy gộp làn** mà nhãn cũ dễ mắc phải: vì cùng màu áo đỏ, dễ đọc thành "đỏ đuổi bóng" nối liền với "đỏ sprint tiền cảnh" thành một câu chuyện. Thực tế là hai cầu thủ đỏ ở hai làn khác nhau, hai hành động khác nhau, không có bằng chứng nào nối chúng thành một pha phối hợp:
  - Đỏ tiền cảnh: chạy không bóng, không chạm bóng trong cửa sổ.
  - Đỏ giữa sân: tiếp cận bóng rời, chưa khống chế bóng trong cửa sổ.
- Đọc chiến thuật: tiếp cận bóng rời là hành động **thu hồi / xử lý bóng rời (loose-ball approach)**, chưa phải chuyền, chưa phải carry, chưa phải tranh chấp (không có đối thủ tranh bóng đó trong frame). Outcome của nó (khống chế / chuyền / để mất) = BLANK — chưa xảy ra trong cửa sổ chính. Không ghi nó thành "Liverpool lấy lại bóng" hay "Liverpool triển khai" khi bóng chưa phân giải ở chân anh ta.

### 3.4. Khối còn lại: một khối giữa sân trôi phải màn hình, không phải một khối pressing, không phải một khối tấn công có hình

- Điều thấy toàn shot: các cầu thủ hai đội đứng/chạy nhẹ quanh vòng tròn giữa sân, toàn khối trôi phải màn hình theo camera pan; không có cụm áp sát, không có hàng pressing dâng lên, không có khối lùi sâu co cụm trước vòng cấm (vòng cấm ngoài frame trong cửa sổ chính).
- Đọc chiến thuật: hình ảnh này **không có dấu hiệu của một pha tấn công có tổ chức vào final-third** (không vào vòng cấm, không sút, không có đường chuyền cuối quan sát được) và **không có dấu hiệu của một pha pressing có tổ chức** (không có người áp sát thu hẹp, không có clamp từ hai phía). Nó giống một đoạn **trung chuyển giữa sân (midfield drift)** hơn — nhưng đây chỉ là mô tả hình ảnh, không phải tên phase state (xem §5: phase BLANK).

## 4. Phân biệt chiến thuật: "song song rồi phân kỳ" khác gì với các nhãn lân cận

Bảng này là công cụ để lần sau không gán nhầm nữa. Một nhãn chỉ được dùng khi đủ mọi điều kiện trong cột của nó.

| Nhãn | Cần có | W5 có không |
|---|---|---|
| Transition chase | Carrier xác định + chaser phía sau cùng hướng ≥2 frame + thu hẹp khoảng cách + mục tiêu lấy bóng/chặn phản công | KHÔNG — thiếu cả 3 điều kiện S1 theo nghĩa chase |
| Chạy song song rồi phân kỳ (nhãn W5) | Hai cầu thủ cùng hướng, sát nhau một khoảnh khắc, rồi một người tăng tốc bỏ xa người kia, **không có bóng trong làn chạy đó** | CÓ — đúng diễn biến 3003–3005 + phần nới tới 3007.5 |
| Pressing episode (T1/T2/T3 theo P2-4) | Carrier hoặc mục tiêu áp sát + người áp sát thu hẹp hoặc khép goal-side | KHÔNG — không có carrier, không có thu hẹp |
| Chạy chỗ đón bóng (receiving run) | Người chạy tới không gian + **bóng sau đó tới không gian đó / tới chân người chạy** | CHƯA ĐỦ — mới có nửa đầu (chạy tới không gian), bóng tới hay không = BLANK ngoài cửa sổ |
| Thắng 1v1 / vượt mặt | Có bóng + có đối thủ trực tiếp + người giữ bóng thoát khỏi đối thủ đó | KHÔNG — không có bóng, không có duel |
| Phản công | Mất bóng / lấy bóng + chuyển nhanh lên trước + bóng tới chân người chạy lên | KHÔNG — không có bằng chứng mất bóng/lấy bóng, bóng không tới chân đỏ tiền cảnh |
| Thu hồi bóng rời | Bóng rời + người tiếp cận + **khống chế / xử lý thành công quan sát được** | CHƯA ĐỦ — mới có tiếp cận (đỏ giữa sân 3005.0), khống chế = BLANK |

Quy tắc rút ra cho lần mổ sau: **"cùng hướng + sát nhau" không bao giờ đủ để gọi là chase.** Phải có neo là carrier (bóng ở chân ai đó) và vector thu hẹp bền vững hướng tới carrier đó. Đoạn thu hẹp 3003.0→3004.0 của cặp tiền cảnh là ví dụ cảnh báo: nếu chỉ trích đoạn đó mà bỏ đoạn phân kỳ ngay sau, sẽ ghi ngược hoàn toàn bản chất episode — chống cherry-pick là yêu cầu bắt buộc, không phải lưu ý phụ.

## 5. Phase state — BLANK cho cả hai đội, và vì sao BLANK này là đúng

- **Liverpool trong cửa sổ W5:** phase state = BLANK. Có một pha chạy chỗ không bóng về trước và một pha tiếp cận bóng rời, nhưng không có chuỗi chuyền phân giải được, không có carrier, không có vùng bóng cuối (final-third hay sân nhà) xác định được từ bóng — nên không đủ căn cứ gán BUILD-UP, PROGRESSION hay bất kỳ state nào khác. Không suy Liverpool đang tấn công chỉ vì đỏ chạy về phía trước màn hình (hướng phải màn hình chưa được gán thành hướng khung thành đội nào trong shot này).
- **Man City trong cửa sổ W5:** phase state = BLANK, từ dữ liệu của chính City: không có presser lao ra, không có khối co cụm trước cầu môn quan sát được (cầu môn ngoài frame), không có carrier City nào phân giải được. Không suy City đang phòng ngự chỉ vì Liverpool có người chạy lên — luật phase cấm suy phủ định.
- **Cặp state:** vì cả hai đều BLANK nên không có cặp state nào được ghi cho W5, và cũng không vi phạm luật "cặp state hai đội luôn khác nhau" (luật này áp cho cặp đã gán, không phải lý do để bịa một cặp cho đủ). Restart → BUILD-UP không áp dụng ở đây vì không quan sát được restart nào trong cửa sổ.
- **Hệ quả:** W5 không được dùng làm bằng chứng cho bất kỳ tuyên bố phase nào (ví dụ "Liverpool chuyển trạng thái tấn công ở W5" hay "City lùi về block ở W5"). Ai muốn dùng W5 cho phase phải có thêm bằng chứng ngoài cửa sổ này (chuỗi chuyền trước/sau, vị trí cầu môn, restart) — hiện chưa có.

## 6. Hệ quả chiến thuật cho các hạng mục khác (ghi để đối chiếu, không quyết thay)

- **Catalog pressing (P2-4):** T4 transition chase vẫn 0 ca đủ chuẩn; W5 không còn là ứng viên. T1/T2/T3 không bị ảnh hưởng (chúng là các episode khác, đã đếm riêng). Câu hỏi P2-4 về nguyên nhân trigger vẫn mở — C2 loại chase W5 nhưng không tìm được nguyên nhân trigger nào mới, nên không có gì để ghi thêm vào catalog nguyên nhân.
- **Dossier W5:** theo FIXES-pass4 (F2), dossier đã sửa theo hướng "bóng giữa sân; chạy song song rồi phân kỳ, đỏ không đuổi". File chiến thuật này khớp hướng đó và không sửa thêm dossier — việc cập nhật hồ sơ cuối cùng vẫn thuộc về ba.
- **Engine (chỉ ghi ranh giới, không sửa engine):** nếu engine sinh pressing / chase từ tín hiệu "hai cầu thủ cùng hướng + sát nhau", W5 là counter-example trực tiếp: tín hiệu đó ở đây sinh ra phân kỳ không bóng, không phải chase. Tín hiệu chase trong engine phải yêu cầu thêm neo carrier + thu hẹp bền vững — nhưng thiết kế engine cụ thể là việc của chat Hệ thống, file này chỉ ghi yêu cầu chiến thuật.
- **Tầng tư duy cầu thủ (luật ba 2026-11-03):** xem file `tactics-pass3-C2-players.md` — mỗi card ghi lý do quan sát được + bước tiếp theo nó chuẩn bị + lối chơi nó phục vụ (BLANK khi không đủ căn cứ), game-state UNKNOWN ghi rõ.

## 7. Điểm đã phân xử — đối chiếu, không làm lại, không tự sửa ngược

| Điểm đã phân xử | Trạng thái trong file này |
|---|---|
| Gesture t≈5110 actor là City (áo xanh nhạt), KHÔNG phải Liverpool | Không thuộc C2, không mổ lại. Ghi nhận đúng như FIXES-pass4 F1; không có phát hiện nào trong cửa sổ W5 làm thay đổi điểm này. |
| W5 KHÔNG phải transition chase mà là chạy song song rồi phân kỳ | **Khớp.** Spot-check f_0015/f_0017 + toàn bộ bằng chứng pass3-C2 đều ủng hộ nhãn này. Không có bằng chứng ngược nào trong lần kiểm chứng này. |
| Carrier W4 chuỗi cận là #22, tên vẫn BLANK, presser KHÔNG gán Khusanov từ cutaway | Không thuộc C2, không mổ lại. Ghi nhận đúng như FIXES-pass4 F3; cửa sổ W5 không liên quan tới carrier W4 hay presser W4. |

**Mâu thuẫn mới phát hiện trong hạng mục chiến thuật này: KHÔNG CÓ.** Spot-check 2 frame không cho bằng chứng ngược nào với 3 điểm trên. Nếu lần mổ sau thấy frame ngược (ví dụ một frame trong cửa sổ cho thấy bóng rõ ở chân đỏ tiền cảnh kèm thu hẹp bền vững), phải ghi rõ frame đó + đọc ra sao vào file mới, báo ba — không tự sửa ngược dossier trong file này.

## 8. Quyết định vẫn chờ ba — ghi trạng thái, không tự quyết

Toàn bộ 16 quyết định ở CLOSING-pass2 §5 và các quyết định ở CLOSING 8h §4/§5 vẫn giữ nguyên trạng thái sau pass 3 (xem CLOSING-pass3 §3). Riêng những mục liên quan trực tiếp tới C2:

- **Quyết định 7 (cửa sổ W5):** bằng chứng đã đủ để ba quyết — chase bị loại bằng bằng chứng ngược (C2), hai điểm cụ thể của dossier cũ (biên phải, đỏ sprint đuổi) đã bị bác bỏ; việc sửa dossier thuộc về ba (FIXES-pass4 đã ghi hướng sửa F2, file này không sửa thêm).
- **Các quyết định còn lại (scorer bàn 3, L15 bàn 3, gesture, nhãn W7, segment B vòng 06, carrier W4, mâu thuẫn 3720, CROSS, clip liên tục, bổ sung §3 CLOSING 8h, graphic replay, bàn 1 bóng chết, "presence + dừng trận", P2-4 Q1/Q2/Q3, ngưỡng possession hệ thống vs chiến thuật):** KHÔNG ĐỔI bởi hạng mục chiến thuật C2 này — không có bằng chứng mới nào trong cửa sổ W5 làm thay đổi chúng, và file này không tự quyết mục nào.

## 9. BLANK còn lại của góc chiến thuật C2

1. Phase state từng đội trong cửa sổ W5 (BLANK — xem §5).
2. Số áo và tên mọi cầu thủ trong cửa sổ (không đọc được ở 640×360).
3. Tốc độ / quãng đường bằng số (km/h, mét) của pha sprint tiền cảnh và của khối trôi phải màn hình (360p chỉ cho tương đối).
4. Ý đồ của xanh da trời tiền cảnh khi tụt lại ("không muốn đuổi" vs "không đuổi kịp" vs "giữ vị trí" — đều BLANK).
5. Outcome pha chạy chỗ của đỏ tiền cảnh sau 3007.5 và outcome tiếp cận bóng rời của đỏ giữa sân sau 3005.0.
6. Class file 61 / flag file 54 cho mọi event trong cửa sổ: BLANK toàn cửa sổ (không có đường chuyền phân class nào quan sát được, không có kỳ vọng kèm theo để sinh flag — cấm cờ trần). Chi tiết xem `tactics-pass3-C2-events.md`.
7. Động cơ từ tỉ số / phút trận cho bất kỳ cầu thủ nào (UNKNOWN, cấm suy).
8. Lối chơi đội của Liverpool hay City suy từ cửa sổ 8 giây này (BLANK — một episode không bóng không đủ để gán style đội).
