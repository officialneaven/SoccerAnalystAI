# Chiến thuật vòng 8 — City vs Liverpool, video t=3000–3005 (W5) + t=5395–5405 (W8)

- ☐ Not done — vòng 8 chỉ, chưa qua LAP-10X, chưa qua QC độc lập, không ghi green_bug_free.
- Nguồn: video `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, KHÔNG scorebug thường trực, KHÔNG đồng hồ theo dossier).
- Frame: 17 frame 1fps, dùng chung bộ frame hệ thống vòng 08 đã tách sẵn — đoạn A: `tactics/frames-vong08/a_f0001–a_f0006.jpg` (a_f0001 ≈ t3000, a_f0006 ≈ t3005); đoạn B: `tactics/frames-vong08/b_f0001–b_f0011.jpg` (b_f0001 ≈ t5395, b_f0011 ≈ t5405); dung sai frame ±2s. Cả 17 frame đều là góc rộng live, KHÔNG có cutaway nào trong vòng này (khác vòng 06/07) — nên không có frame nào phải loại ở mục cutaway.
- Board quảng cáo: đoạn A chỉ hiện "betway"; đoạn B hiện "Emirates", "ALDAR", "Mandarin Oriental Abu Dhabi" — không có stat cầu thủ nào trên board trong 17 frame này, nên không có gì để loại ở mục đó, ghi rõ để khỏi tưởng đã bỏ sót.
- **Chỉ dùng thời gian video.** Không quy ra phút trận. Không dùng tỉ số chung cuộc (UNKNOWN).
- **Sự thật nền (không vi phạm):** hai đoạn này không chứa bàn thắng nào trong 4 bàn của City (các bàn ở t≈2286, t≈2806, t≈3155, t≈3586 đều ngoài hai đoạn). Bàn Liverpool: KHÔNG QUAN SÁT ĐƯỢC trong hai đoạn này — không phải Liverpool không ghi bàn trong trận. Vị trí giờ nghỉ: UNKNOWN. Scorer bàn 3 giữ theo vòng 4 (số 42, HIGH-theo-ăn-mừng, chưa frame-proven) — hai đoạn vòng 8 không thêm dữ liệu nào về bàn 3.
- **Luật phase áp dụng:** mỗi đội ghi state từ dữ liệu của chính nó, cấm suy phủ định; cặp state hai đội luôn khác nhau; restart → BUILD-UP trước rồi mới switch (hai đoạn này không có restart nào quan sát được, nên luật restart không được kiểm chứng thêm ở đây); state chưa có tên ghi UNNAMED / ứng viên; frame cutaway và stat trên board quảng cáo KHÔNG phải dữ liệu trận đấu.
- **Đối chiếu với file hệ thống vòng 08:** file `vong-08/vong-08.md` + `vong-08-players.md` xuất hiện trong lúc vòng chiến thuật đang xem frame, nên vòng này ĐÃ đối chiếu sau khi xem bản nháp — các điểm khớp và điểm đọc khác nhau được ghi ở §8, không tự nhận đã khớp hoàn toàn.
- **Đối chiếu với dossier W5/W8:** dossier mô tả W5 là TRANSITION CHASE (bóng ở biên phải, cầu thủ đỏ Liverpool sprint từ phía sau-trái đuổi theo cầu thủ City mang bóng) và W8 là (Liverpool FINAL-THIRD PROBING, City DEEP COMPACT BLOCK) rất cuối trận. Vòng này xem LẠI toàn bộ hai đoạn ở 1fps và cho kết quả **trái ngược nhau ở hai đoạn: W8 KHỚP định tính suốt 11 frame, W5 KHÔNG KHỚP RÕ ở cửa sổ này** — chi tiết ở §1 và §8.

## 1. Tóm tắt hai đoạn — phát hiện chính

**Kết luận chính, ghi trước để khỏi đọc lệch: vòng 8 là vòng đóng pass 1, và nó đóng pass 1 bằng một cặp đối lập — một nhãn dossier được xác nhận trọn vẹn (W8: probing vs deep block suốt 11 frame, 0 sút, 0 xuyên phá) và một nhãn dossier chỉ còn lại ứng viên (W5: có dáng đuổi bắt ở 2 frame cuối nhưng không có bóng, không có carrier, không có biên phải trong frame). Pass 1 vì vậy kết thúc với 7/8 đoạn đã phân loại được cặp state, và 1 đoạn (W5) vẫn giữ ở mức CHƯA PHÂN LOẠI ĐƯỢC — đó là kết quả trung thực, không phải thất bại của vòng.**

Những gì hai đoạn cho thấy chắc chắn:

1. **Đoạn A (3000–3005):** cả 6 frame đều là góc rộng quanh vòng tròn giữa sân, không có cầu môn nào lọt frame, không có biên dọc nào xác nhận được là "biên phải". Camera lia dần sang phải theo hướng bóng đi (vòng tròn giữa sân dịch từ giữa frame ở a_f0001 sang mép trái frame ở a_f0006) — hướng di chuyển của play là về phía phải frame, nhưng đích đến (cầu môn nào, biên nào) = UNKNOWN vì ngoài frame. Ở 2 frame cuối (a_f0005–a_f0006) có một cặp đỏ–xanh nhạt với geometry "đỏ ở sau, xanh nhạt ở trước, cùng hướng phải" + tư thế sprint — đây là ỨNG VIÊN chase, không phải episode chase đã xác nhận, vì bóng không phân giải chắc ở bất kỳ frame nào của đoạn và carrier = UNKNOWN. Dossier ghi carrier là City — frame không chứng minh được điều đó.
2. **Đoạn B (5395–5405):** cả 11 frame đều là góc rộng với cầu môn City ở góc phải-trên frame, vạch vòng cấm + arc rõ. Liverpool áo đỏ liên tục ở khu vực trước vòng cấm City (giữa-dưới frame, quanh arc), bóng được thấy ở gần chân cầu thủ đỏ ở b_f0002, b_f0004, b_f0007, b_f0009 nhưng không lần nào bóng vào trong vòng cấm một cách chắc chắn, không có sút nào trong 11 frame. City áo xanh nhạt dàn goal-side, cụm gần vòng cấm/arc suốt 11 frame, KHÔNG có lần nào cả cụm rời block để press lên cao. Đây là ca xác nhận độc lập cho DEEP COMPACT BLOCK (sâu hơn block ở vòng 06 đoạn A) và cho ranh giới probing/penetration.
3. **Không có thủ môn nào được xác nhận trong vòng này.** Đoạn A không có GK nào lọt frame. Đoạn B chỉ có một hình áo xanh lá đứng gần cầu môn phải-trên — ghi ở mức "hình nghi GK, chưa xác nhận" như vòng 06/07 (không đọc được số áo, không thấy tư thế set/dive rõ, không ghi đội chắc chắn chỉ từ màu xanh lá đơn lẻ). Mọi chỉ số GK từ vòng này = BLANK.
4. **0 sút, 0 bàn, 0 tắc bóng thắng đo chắc, 0 restart ở cả hai đoạn.** Đoạn B còn cho một ca âm tính quý cho catalog pressing trigger (pass 2 P2-4): City block giữ nguyên 11 frame dù Liverpool probing ngay trước arc — ngưỡng trigger (nếu có) đã không bị vượt trong cửa sổ này.

## 2. Cặp state từng lát cắt

Ký hiệu: viết theo đội cầm bóng (hoặc đội được mô tả) trước cho dễ đọc, nhưng mỗi state vẫn được ghi từ dữ liệu của chính đội đó. "VISIBLE" = chỉ đếm cầu thủ thấy trong frame; ngoài frame = UNKNOWN.

### Đoạn A — t=3000–3005 (W5)

| Lát cắt (video t) | Cặp state | Bằng chứng frame | Độ tin cậy |
|---|---|---|---|
| 3000–3005 (chuỗi rộng, 6 frame) | (CHƯA PHÂN LOẠI ĐƯỢC, CHƯA PHÂN LOẠI ĐƯỢC) | a_f0001–a_f0006: cả hai đội dàn quanh vòng tròn giữa sân, không cầu môn nào trong frame, bóng không phân giải chắc ở bất kỳ frame nào; tư thế giống chase chỉ ở a_f0005–a_f0006, không đủ tiêu chí episode (cần carrier + bóng + hướng đuổi đều xác định được) | Cao cho "không phân loại được" (đây là kết luận có bằng chứng, không phải thiếu quan sát); thấp cho mọi nhãn state cụ thể nào khác |
| 3004–3005 (lát con trong chuỗi trên — ứng viên, KHÔNG phải lát state riêng) | Ứng viên TRANSITION CHASE (đỏ đuổi xanh nhạt, hướng phải) — ghi ở mức ứng viên | a_f0005: cặp đỏ–xanh nhạt ở khu vực giữa-phải frame, xanh nhạt ở trước, đỏ sát sau; a_f0006: đỏ ở góc dưới-phải trong tư thế sprint sải dài, xanh nhạt ở trước-phải, cùng hướng phải với a_f0005 | Trung bình cho geometry "đỏ sau, xanh trước, cùng hướng phải" qua 2 frame liên tiếp; thấp cho vai trò đuổi/bị đuổi (bóng không thấy, carrier UNKNOWN) |

Vì sao không tách lát cắt nhỏ hơn ở đoạn A, và vì sao ứng viên chase ở a_f0005–a_f0006 không được nâng thành lát state riêng: một lát state cần một chuyển đổi quan sát được (đổi người cầm bóng, đổi vùng sân có cầu môn làm mốc, đổi hành vi tập thể). Ở đây không có điểm nào như vậy — camera chỉ lia theo play, shape hai đội vẫn quanh giữa sân, và cặp đuổi bắt (nếu đúng là chase) chỉ là một cặp cá nhân trong một shape tập thể chưa phân loại được. Nâng ứng viên cá nhân thành state đội sẽ là suy từ một cặp lên cả đội — đúng thứ luật phase cấm (ghi state đội từ dữ liệu của chính đội đó, không suy từ một cầu thủ).

Vì sao đoạn A KHÔNG KHỚP RÕ với W5 của dossier, ghi đủ ba điểm lệch (không kết luận dossier sai — xem §8):
- (1) Vị trí: dossier ghi "bóng ở biên phải" — frame vòng này chỉ có khu vực vòng tròn giữa sân, không có biên dọc hay cầu môn nào để xác nhận "biên phải". Hướng play về phía phải frame (camera lia phải) không bằng "biên phải" — phải frame là hướng màn hình, biên phải là vị trí sân.
- (2) Carrier: dossier ghi carrier là City — bóng không phân giải chắc ở bất kỳ frame nào, nên không xác định được ai cầm bóng, càng không xác định được carrier là City.
- (3) Tính liên tục: dossier mô tả chase như một diễn biến của cửa sổ — tư thế giống chase chỉ xuất hiện ở 2/6 frame (cuối đoạn), 4 frame đầu không có cặp đuổi–bị đuổi nào phân biệt được.

### Đoạn B — t=5395–5405 (W8)

| Lát cắt (video t) | Cặp state | Bằng chứng frame | Độ tin cậy |
|---|---|---|---|
| 5395–5405 (chuỗi rộng, 11 frame) | (Liverpool FINAL-THIRD PROBING, City DEEP COMPACT BLOCK) | b_f0001–b_f0011: cầu môn City ở góc phải-trên + arc rõ suốt 11 frame; áo đỏ liên tục ở khu vực trước vòng cấm (giữa-dưới frame, quanh arc), bóng thấy ở gần chân đỏ ở b_f0002, b_f0004, b_f0007, b_f0009 nhưng không vào vòng cấm chắc chắn, 0 sút; áo xanh nhạt dàn goal-side, cụm gần vòng cấm/arc suốt 11 frame, 0 lần cả cụm rời block press lên cao | Cao cho cả hai state (11 frame rộng liên tiếp, cầu môn làm mốc, 0 sút, 0 xuyên phá — đủ tiêu chí định tính của cả PROBING lẫn DEEP COMPACT BLOCK) |

Vì sao không tách lát cắt nhỏ hơn ở đoạn B: không có điểm nào trong 11 frame mà Liverpool chuyển từ probing sang penetration (không bóng vào vòng cấm chắc chắn, không sút, không qua line-cluster gần nhất) hay City chuyển từ deep block sang press/containment khác (cụm goal-side giữ nguyên, không có lần step-out tập thể nào). Bóng di chuyển ngang / dịch nhẹ giữa b_f0002 → b_f0004 → b_f0007 → b_f0009 là chuyển động trong cùng một đợt probing, không phải chuyển state — giống cách vòng 07 xử lý bóng dài trong cùng một đợt progression.

Điểm cần ghi rõ về "DEEP" ở đoạn B: block này sâu hơn block ở vòng 06 đoạn A (block ở mép arc) — ở đây cụm xanh nhạt ở sát vòng cấm/arc, giữa bóng và cầu môn, với cầu môn làm mốc phía sau lưng. Tiêu chí "deep" ở đây là vị trí tương đối (cụm ở sát vòng cấm, không phải giữa sân hay mép final-third) chứ không phải khoảng cách đo bằng mét (BLANK ở 360p/1fps). Và "COMPACT" là cụm goal-side nén quanh arc/vòng cấm, khác MID-BLOCK CONTAINMENT ở vòng 05 (cụm ở giữa sân, dàn rộng hơn, không sát cầu môn).

## 3. Diễn biến theo giây video (chỉ pha live đo được)

### Đoạn A — t=3000–3005

- **t=3000 — Mở đoạn, vòng tròn giữa sân.** a_f0001: vòng tròn giữa sân ở giữa frame, áo đỏ và áo xanh nhạt dàn xen kẽ quanh vòng tròn; một hình áo đen ở giữa sân (khả năng là trọng tài, không xác nhận vai trò từ 1 frame — ghi nhận để tránh nhầm thành cầu thủ khi đếm cụm). Bóng = BLANK (không phân giải chắc ở chân ai). Không có cặp đuổi–bị đuổi nào phân biệt được.
- **t=3001 — Cầu thủ đỏ góc dưới đang chạy, nhưng vai trò UNKNOWN.** a_f0002: bố cục gần như f0001, một cầu thủ đỏ ở góc dưới frame trong tư thế chạy (sải chân mở). Vì bóng không phân giải chắc, không gán được đây là người đuổi hay người mang bóng — đây là điểm mà một đọc vội sẽ ghi thành "chaser", nhưng đọc đúng phải giữ ở mức "cầu thủ đỏ đang chạy, vai trò UNKNOWN". Không sút.
- **t=3002 — Camera lia nhẹ, vẫn giữa sân.** a_f0003: vòng tròn giữa sân dịch sang phải frame (camera bắt đầu lia theo play), hai đội vẫn dàn ở khu vực giữa sân, không cầu môn nào lọt frame, không sút.
- **t=3003 — Bố cục dàn đều, không cặp đuổi nào phân biệt được.** a_f0004: vòng tròn giữa sân ở giữa frame trở lại (camera lia không đều), đỏ và xanh nhạt xen kẽ hai phía. Không sút, không tắc bóng nào phân giải rõ.
- **t=3004 — Ứng viên chase xuất hiện (frame đầu).** a_f0005: ở khu vực giữa-phải frame, một cầu thủ xanh nhạt ở phía trước (hướng phải) và một cầu thủ đỏ sát ngay sau — geometry khớp hướng đuổi (sau → trước, cùng hướng phải). Nhưng bóng không phân giải chắc, nên chỉ ghi "cặp có geometry giống chase", không ghi "đỏ đang đuổi xanh" như kết luận. Ở phía dưới-giữa frame còn một cầu thủ đỏ khác trong tư thế chạy chéo — có phải cùng người với cầu thủ đỏ góc dưới ở a_f0002 hay không thì UNKNOWN (tính liên tục cá nhân qua các frame rộng không chứng minh được ở 360p), nên ghi tách, không gộp.
- **t=3005 — Ứng viên chase, frame thứ hai, cùng hướng.** a_f0006: vòng tròn giữa sân đã ra mép trái frame (camera đã lia hết sang phải theo play); ở góc dưới-phải, cầu thủ đỏ trong tư thế sprint sải dài, cầu thủ xanh nhạt ở trước-phải, cùng hướng phải với a_f0005. Hai frame liên tiếp cùng geometry + cùng hướng là mạnh hơn một frame đơn lẻ — nhưng vẫn chưa đủ thành episode vì bóng vẫn không phân giải chắc và carrier vẫn UNKNOWN. Chuỗi kết thúc ở đây (hết cửa sổ), nên kết cục của cặp này (đuổi kịp / bị bỏ lại / chuyền đi) = UNKNOWN — không được suy từ việc đoạn hết.

### Đoạn B — t=5395–5405

- **t=5395 — Mở đoạn, cầu môn City trong frame.** b_f0001: cầu môn ở góc phải-trên, vạch vòng cấm + arc rõ; áo đỏ ở khu vực giữa-dưới frame đang tiến lên; áo xanh nhạt goal-side gần vòng cấm; hình áo xanh lá nhỏ gần cầu môn (mức "hình nghi GK, chưa xác nhận"). Không sút.
- **t=5396 — Bóng ở gần chân đỏ, lần đầu thấy bóng trong đoạn.** b_f0002: cầu thủ đỏ ở giữa-dưới frame gần bóng (bóng nhỏ, chỉ đọc ở mức "gần chân cầu thủ đỏ", không phân giải chắc đường bóng); xanh nhạt vẫn goal-side gần arc. Không sút.
- **t=5397 — Đỏ tiến gần arc hơn.** b_f0003: đỏ ở giữa frame, gần arc hơn f0002; xanh nhạt dàn goal-side trong/ngoài mép vòng cấm; cầu môn phải-trên vẫn trong frame. Không sút, không bóng vào vòng cấm.
- **t=5398 — Đỏ cầm bóng ở giữa-dưới, block vẫn giữ.** b_f0004: cầu thủ đỏ ở giữa-dưới frame, bóng ở gần chân (rõ hơn f0002); xanh nhạt quanh arc; hình áo xanh lá vẫn gần cầu môn phải-trên. Không xuyên line nào phân giải rõ, không sút.
- **t=5399 — Bố cục giữ nguyên, không step-out.** b_f0005: đỏ ở giữa-dưới frame; xanh nhạt vẫn cụm goal-side gần vòng cấm; không có cầu thủ xanh nào rời cụm lao lên press trong frame này. Không sút.
- **t=5400 — Giữa đoạn, probing tiếp tục.** b_f0006: đỏ ở giữa frame; xanh nhạt quanh arc và mép vòng cấm; cầu môn phải-trên vẫn trong frame. Không sút.
- **t=5401 — Bóng lại thấy ở dưới-giữa.** b_f0007: bóng nhỏ ở khu vực dưới-giữa frame gần cầu thủ đỏ; xanh nhạt vẫn goal-side. Không sút. Bóng từ f0004 (giữa-dưới) sang f0007 (dưới-giữa) là dịch nhẹ, không phải bóng vào vòng cấm.
- **t=5402 — Đỏ ở trái-dưới gần bóng.** b_f0008: đỏ ở phía trái-dưới frame gần bóng; xanh nhạt dàn quanh arc. Không sút.
- **t=5403 — Bóng ở dưới-giữa, hai đội xen kẽ trước vòng cấm.** b_f0009: bóng nhỏ ở dưới-giữa frame; đỏ và xanh nhạt xen kẽ quanh khu vực trước vòng cấm; vẫn không có bóng vào trong vòng cấm chắc chắn, không sút.
- **t=5404 — Block vẫn giữ ở cuối đoạn.** b_f0010: đỏ ở giữa-dưới frame; xanh nhạt vẫn cụm goal-side gần vòng cấm; hình áo xanh lá vẫn gần cầu môn phải-trên. Không sút.
- **t=5405 — Kết đoạn, vẫn probing, chưa thành penetration.** b_f0011: cầu môn phải-trên + arc vẫn trong frame; đỏ ở giữa-dưới frame, xanh nhạt goal-side quanh arc; chuỗi kết thúc mà không có sút, không có bóng vào vòng cấm chắc chắn. Một cầu thủ xanh nhạt ở giữa frame có tay dang ngang (xem §7 — cử chỉ ứng viên, không phân giải chắc là ra hiệu hay giữ thăng bằng, và không có hành vi press nào theo sau trong cửa sổ, nên không ghi là trigger).

## 4. Mổ từng cầu thủ visible

Chi tiết card xem `tactics-vong-08-players.md`. Tóm tắt chiến thuật:

- **Đoạn A:** không có cá nhân nào xác nhận được vai trò carrier/chaser — chỉ có nhóm (City giữa sân, Liverpool giữa sân) + một cặp ứng viên chase + một hình áo đen (khả năng trọng tài). Mọi số áo = không đọc được, không đoán tên. Điểm chiến thuật rút ra không phải từ cá nhân mà từ tập thể: shape hai đội ở giữa sân trong 6 frame, không đội nào nén sâu về cầu môn mình (không có cầu môn trong frame để làm mốc, nhưng cũng không có cụm goal-side nào) — khác hẳn đoạn B, nơi shape đã nén sâu.
- **Đoạn B:** Liverpool probing group (đỏ, trước vòng cấm, không ai đưa bóng vào vòng cấm chắc chắn); City deep block group (xanh nhạt, goal-side, 0 lần step-out tập thể); hình xanh lá gần cầu môn (chưa xác nhận GK); hình áo đen giữa sân (khả năng trọng tài); cầu thủ xanh nhạt giơ tay ở b_f0011 (cử chỉ ứng viên). Không có cá nhân nào trong đoạn B đọc được số áo, không đoán tên.
- **Điểm đối lập chiến thuật của vòng:** đoạn A là bóng sống ở giữa sân với ít nhất một cặp chạy tốc độ cao (ứng viên chase), đoạn B là bóng sống ở final-third với gần như không có sprint nào phân giải rõ — hai "nhiệt độ" trận đấu khác nhau, nhưng chỉ đoạn B mới đủ dữ liệu để ghi state đội chắc chắn. Bài học phương pháp: tốc độ cá nhân (sprint) không tự động thành state đội khi bóng và carrier không xác định được.

## 5. Mổ từng sự kiện

Chi tiết từng dòng xem `tactics-vong-08-events.md`. Các sự kiện / phi-sự kiện đáng ghi:

- **Ứng viên chase (A, t≈3004–3005):** 2 frame liên tiếp cùng geometry đỏ-sau/xanh-trước + hướng phải + tư thế sprint. Vì sao bàn thắng xảy ra — không áp dụng (không có bàn trong đoạn). Vì sao chase này (nếu đúng) chưa thành pressing episode: chưa vào cự ly tranh chấp đo được (ngưỡng 5m = BLANK ở 360p), chưa có tắc bóng, chưa có đổi quyền kiểm soát bóng quan sát được — đúng tiêu chí dossier L3 (chase là tiền trạng thái của episode, ngoài 5m thì chưa phải episode). Vòng này vì vậy là ca kiểm chứng cho L3 ở mức "tiền trạng thái có thể trông như thế này", nhưng không phải ca xác nhận episode.
- **Pressing chuyển từ containment sang press khi nào:** KHÔNG quan sát được chuyển đổi nào trong vòng này. Đoạn A: không có containment nào xác nhận được trước đó (state chưa phân loại được) nên không có điểm chuyển. Đoạn B: City KHÔNG chuyển — block giữ nguyên 11 frame dù Liverpool probing ngay trước arc (ca âm tính cho P2-4: trigger đã không bị vượt trong cửa sổ này; xem §6).
- **Rest defence ở đâu:** KHÔNG có dữ liệu rest defence mới cho City trong vòng này. Đoạn A: quyền kiểm soát bóng UNKNOWN nên không xác định được đội nào đang tấn công để mà nói rest defence của đội đó. Đoạn B: City đang phòng ngự sâu với block đã set — đó là defensive shape, KHÔNG phải rest defence (rest defence là cấu trúc của đội đang cầm bóng để chống phản công; ở đoạn B đội cầm bóng là Liverpool, và rest defence của Liverpool thì ngoài frame / không phân loại được vì shape Liverpool ngoài vùng bóng không lọt đủ vào frame rộng này). Ghi rõ phân biệt này để P2-3 không lấy nhầm block sâu của City làm rest defence.
- **Liverpool triển khai sau thủng lưới ra sao:** KHÔNG có dữ liệu mới cho P2-2 trong vòng này — hai đoạn đều không chứa bàn thắng, không chứa kickoff, không chứa restart nào. Đoạn B là Liverpool tấn công cuối trận (probing), nhưng không có mốc nào gắn nó với "sau bàn thắng cụ thể nào" (không scorebug, không tỉ số), nên không được gán đoạn B thành "Liverpool sau khi thủng lưới bàn X" — chỉ ghi là Liverpool tấn công ở cuối video (t≈5395–5405), nguyên nhân/mốc trận = UNKNOWN.
- **Set-piece + GK dive/save (P2-5):** không có set-piece nào, không có sút nào, không có dive/save nào trong vòng này — P2-5 không thay đổi (vẫn giữ trạng thái từ các vòng trước: dive chưa quan sát được ở các bàn, không ghi "không tồn tại").

## 6. Các pool pass 2 được vòng này nạp thêm

- **P2-1 (so sánh 3 bàn Haaland):** không nạp thêm — hai đoạn không có bàn thắng. Nhắc lại ranh giới từ vòng 04: nhóm "3 bàn Haaland" là bàn 1 (t≈2286), bàn 2 (t≈2806), bàn 4 (t≈3586); bàn 3 (t≈3155, số 42 HIGH-theo-ăn-mừng) đã tách khỏi nhóm này, không được gộp lại.
- **P2-2 (Liverpool BUILD-UP sau thủng lưới):** BLANK cho vòng này (không bàn, không kickoff, không restart). Đoạn B không được tính là ca P2-2 vì không gắn được với một bàn thắng cụ thể nào.
- **P2-3 (rest defence City qua 4 bàn + chance):** không nạp ca City nào mới (xem §5). Chỉ nạp một ca âm tính về phía Liverpool: ứng viên chase ở đoạn A cho thấy Liverpool có ít nhất một cầu thủ sprint bám đuổi trong bóng sống giữa sân — nhưng vì carrier UNKNOWN, ca này chỉ vào pool ở mức "transition tracking của Liverpool, chưa phải rest defence đã xác nhận".
- **P2-4 (catalog pressing trigger):** nạp 2 ca âm tính + 1 ca chưa đủ tiêu chí: (a) đoạn B: 0 lần City step-out tập thể trong 11 frame probing — trigger không bị vượt; (b) đoạn A: 0 lần tắc bóng / 0 lần kẹp 2 người trong 6 frame — không có trigger nào quan sát được; (c) cử chỉ tay ở b_f0011: không có hành vi press nào theo sau trong cửa sổ, nên giống cử chỉ giơ tay ở vòng 05 (f0007, không phải trigger) — không ghi là trigger.
- **P2-5 (set-piece + GK dive/save kiểm chứng lại):** không thay đổi.

## 7. Cử chỉ tay ở b_f0011 — ứng viên, không phải kết luận

Ở b_f0011, một cầu thủ City áo xanh nhạt ở giữa frame có một tay dang ngang. Đọc đúng mức:
- Có thể là ra hiệu/pointing cho đồng đội, có thể là giữ thăng bằng khi di chuyển, có thể là phản ứng với tình huống — ở 360p/1fps không phân biệt được ba khả năng này.
- Không có hành vi press nào theo sau trong cửa sổ (đoạn kết ở b_f0011), nên dù là ra hiệu thì nó cũng không phải trigger đã kích hoạt press trong dữ liệu này — giống cử chỉ giơ tay ở vòng 05 (f0007) và khác cử chỉ giang tay ở W7 (t≈5110, đã có tranh chấp dossier ở vòng 06).
- Ghi vào pool cử chỉ (communication gesture) cùng với hai ca trước, không ghi là "City ra hiệu press" hay "appeal trọng tài". Cần clip liên tục quanh t≈5405 để phân xử — nhưng đoạn này đã ở gần cuối video (t≈5405/5628), clip tiếp theo vẫn nằm trong video, nên pass 2 có thể kiểm chứng nếu cần.

## 8. Đối chiếu với file hệ thống vòng 08 — khớp và khác

**Khớp (4 điểm chính):**
1. Đoạn A = CHƯA PHÂN LOẠI ĐƯỢC, không ép cặp giả — hai bên cùng kết luận này, cùng lý do (bóng + carrier không phân giải chắc).
2. Đoạn B = (Liverpool FINAL-THIRD PROBING, City DEEP COMPACT BLOCK) suốt 11 frame, 0 sút, 0 penetration chắc chắn — hai bên cùng cặp state, cùng tính ổn định suốt đoạn.
3. W5 KHÔNG KHỚP RÕ ở cửa sổ 3000–3005 (vị trí giữa sân chứ không phải biên phải, carrier không xác định được) — hai bên cùng ghi độ lệch này và cùng chuyển pool kiểm chứng pass 2 bằng clip liên tục, không kết luận dossier sai.
4. GK: đoạn A không có GK, đoạn B chỉ có hình xanh lá chưa xác nhận — hai bên cùng mức, cùng BLANK cho mọi chỉ số GK.

**Khác (2 điểm đọc, đều ở mức chi tiết, không đổi kết luận state):**
1. **Cặp ứng viên chase ở đoạn A — chiến thuật đọc mạnh hơn một bậc so với hệ thống, nhưng vẫn dưới ngưỡng episode.** Hệ thống ghi a_f0005 là "đỏ nghiêng người về trước, xanh nhạt ngay sau lưng" và a_f0006 là "xanh nhạt trái-trước, đỏ phải-sau trong tư thế sprint" — tức geometry sau→trước đã khớp ở cả hai frame. Vòng chiến thuật nhấn mạnh thêm: (a) hai frame cùng hướng phải, (b) camera lia phải theo play là bằng chứng phụ cho hướng di chuyển chung, (c) a_f0002 đã có một cầu thủ đỏ chạy ở góc dưới frame (vai trò UNKNOWN, ghi tách). Nhấn mạnh này KHÔNG nâng ứng viên thành episode — bóng vẫn không thấy, carrier vẫn UNKNOWN — mà chỉ ghi rõ: nếu pass 2 kiểm chứng bằng clip liên tục và tìm thấy bóng + carrier, thì đây là ứng viên số 1 cho W5, không phải một cặp ngẫu nhiên.
2. **Cử chỉ tay ở b_f0011 — chiến thuật ghi thêm, hệ thống không ghi.** Hệ thống không nhắc cử chỉ này trong vong-08.md; vòng chiến thuật ghi ở §7 ở mức ứng viên (có thể là ra hiệu, có thể là giữ thăng bằng, không phải trigger vì không có press theo sau). Điểm này không đổi cặp state đoạn B, chỉ nạp thêm một ca vào pool cử chỉ.

**Không có mâu thuẫn mới cần báo cho ba trong vòng này** theo cổng của task (các vòng giữa chỉ ghi file, không nhắn; mâu thuẫn với thông số hiện có thì báo — ở đây hai bên khớp ở mọi kết luận state, các điểm khác chỉ là mức nhấn mạnh/chi tiết). Độ lệch W5 so với dossier đã được cả hai bên cùng ghi và cùng chuyển pool pass 2 — đó là lệch giữa frame mới và dossier cũ, không phải mâu thuẫn mới giữa hai bên trong vòng này, và dossier W5 vốn đã tự ghi "chưa rõ ai cầm bóng" (xem dossier § W5) nên độ lệch này nằm trong khoảng dossier đã để mở.

## 9. Verdict file 56 (nếu áp dụng được)

- **Verdict về kết quả trận / hệ thống chiến thuật: KHÔNG ÁP DỤNG ĐƯỢC cho vòng này.** Không có bàn thắng nào trong hai đoạn, tỉ số chung cuộc UNKNOWN, nên không có outcome nào để đối chiếu với kỳ vọng từ sức mạnh (verdict kiểu file 57 tách PROCESS với OUTCOME cũng không áp dụng được ở đây vì OUTCOME của hai đoạn = không có sự kiện quyết định).
- **Đánh giá process-only (không phải verdict hệ thống):** process phòng ngự của City ở đoạn B là ổn định và nhất quán — deep block giữ nguyên 11 frame, 0 lần vỡ shape tập thể, 0 lần step-out vội — nhưng "ổn định" không bằng "tốt" khi chưa biết tỉ số và chưa biết đoạn này có giữ được tới hết trận hay không (đoạn kết ở t≈5405, video còn tới t≈5628, kết cục sau đó = UNKNOWN). Process tấn công của Liverpool ở đoạn B là probing chưa đủ — giữ bóng trước arc nhưng không xuyên phá trong 11 frame — nhưng cũng không được ghi là "tấn công tệ" vì 11 giây probing có thể là một phần của đợt tấn công dài hơn mà đoạn này cắt ngang (attack start = BLANK, đoạn cắt vào giữa bóng sống).
- **Kết luận process cho pass 1:** vòng 8 cho thấy City có ít nhất hai dạng phòng ngự khác nhau trong cùng một trận (ứng viên transition chase ở giữa sân + deep block đã set ở cuối trận) — nhưng dạng thứ nhất chưa xác nhận, nên pass 1 chỉ khóa được một dạng (deep block) và để dạng còn lại ở pool pass 2.

## 10. Pass 1 hoàn tất — bàn giao cho pass 2 / vòng chốt

- Pass 1 (vòng 01–08) hoàn tất tại vòng này ở phía chiến thuật: 8/8 vòng đã có file chiến thuật (vòng 01–03: xem INDEX; vòng 04–08: tactics-vong-04/05/06/07/08). Phía hệ thống cũng đã đủ 8/8 vòng (vong-01–vong-08).
- Các pool pass 2 sau pass 1 (tổng hợp từ các vòng chiến thuật, không làm thay phần thông số của hệ thống):
  - P2-1: so sánh 3 bàn Haaland (bàn 1, 2, 4 — bàn 3 đã tách); câu hỏi chính: ≤1 presser trực tiếp? rest defence đâu? (vòng 01: 1 presser + 0 cover; vòng 02: 0 cover; vòng 03: frame sút không bắt được).
  - P2-2: Liverpool BUILD-UP sau thủng lưới — pool hiện toàn BLANK (không vòng nào bắt được kickoff sau bàn trong đoạn của mình: vòng 01 có kickoff → BUILD-UP tới t≈3720 là ca duy nhất có dữ liệu; các vòng 02/03/04 đều kết trước kickoff).
  - P2-3: rest defence City — chưa có ca xác nhận nào từ pass 1; vòng 08 nạp thêm ca âm tính (block sâu ≠ rest defence).
  - P2-4: catalog pressing trigger — các ca âm tính: vòng 05 (0 lần rời cụm press, giơ tay f0007 không phải trigger), vòng 06 (0 lần rời block đoạn A), vòng 08 đoạn B (0 lần step-out trong 11 frame), vòng 08 b_f0011 (cử chỉ không kèm press).
  - P2-5: set-piece + GK dive/save — vẫn "chưa quan sát", không ghi "không tồn tại"; GK các bàn: bàn 1 dive quan sát được ở mức 1 frame (đổi tư thế), bàn 2 + bàn 3 + bàn 4 dive CHƯA QUAN SÁT ĐƯỢC ở frame rộng.
- Vòng chốt (sau 17:36) sẽ viết CLOSING.md theo CYCLE.md; vòng này không viết CLOSING.md vì chưa tới giờ chốt và pass 2 vẫn có thể chạy trong khung giờ còn lại (tới ~17:36).

## 11. Giới hạn và BLANK của vòng này (ghi để không ai đọc quá)

- Khoảng cách presser–carrier tính bằng mét: BLANK (360p/1fps không đo được ngưỡng 5m).
- Tốc độ chạy / walking share / hands-on-hips (mệt mỏi cuối trận): BLANK — dáng thẳng trong frame tĩnh không bằng tốc độ đo được; dossier § W8 đã cảnh báo điều này và vòng này xác nhận lại giới hạn đó.
- Tính liên tục cá nhân qua các frame rộng: KHÔNG chứng minh được ở 360p — mọi cầu thủ trong file players đều ghi theo role + frame, không gộp thành cá nhân đã xác nhận trừ khi có bằng chứng số áo (vòng này không có ca nào như vậy, khác vòng 07).
- Attack start của cả hai đoạn: BLANK (cả hai đoạn đều cắt vào giữa bóng sống, không có restart nào trong đoạn).
- Kết cục của ứng viên chase đoạn A và kết cục của đợt probing đoạn B sau t≈5405: UNKNOWN (đoạn kết, không suy tiếp).
- Số áo mọi cầu thủ trong vòng này: không đọc được — ghi role + "số áo không đọc được", KHÔNG đoán tên.
