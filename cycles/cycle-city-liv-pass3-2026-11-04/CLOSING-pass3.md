# CLOSING-pass3 — Mổ xẻ Man City vs Liverpool, pass 3: clip liên tục phân xử các mốc còn mở (2026-11-04)

- ☐ Not done cho vòng lặp đầy đủ — pass 3 không có LAP-10X, không audit theo vòng, không QC độc lập, không ghi green_bug_free.
- Nguồn: video `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, KHÔNG scorebug, KHÔNG đồng hồ). Mọi mốc là thời gian video. Tỉ số chung cuộc UNKNOWN. Scorer bàn 3 HIGH-theo-ăn-mừng (#42 SEMENYO), CHƯA frame-proven.
- Nguyên tắc pass 3 (theo CYCLE.md): chỉ sản xuất bằng chứng clip để ba quyết, không quyết thay ba mục nào trong 16 quyết định ở CLOSING-pass2 §5. Mọi verdict "ĐÃ PHÂN XỬ" dưới đây là về bằng chứng, không phải quyết định cuối về hồ sơ (dossier/CYCLE) — việc cập nhật hồ sơ vẫn thuộc về ba.

## 1. Hạng mục đã xong — đếm file thật (find, 2026-11-04)

| Hạng mục | Thư mục | File | Phương pháp |
|---|---|---|---|
| C1 — L15 bàn 2 + bàn 3, ứng viên class đường đưa bóng cuối | `pass3-C1/` | 4 .md + 60 crop cầu môn 3× = 64 | Đọc lại hg2/hg3 5fps của P2-5, không tách lại clip. |
| C2 — Ứng viên transition chase W5 3000–3005 | `pass3-C2/` | 4 .md + 49 ảnh (22 frame 2fps + 15 frame 5fps + 10 crop + 2 tile) = 53 | Clip mới 2fps 2997–3008 + 5fps 3003–3006. |
| C3 — Gesture W7 + nhãn cửa sổ 5100–5110 | `pass3-C3/` | 4 .md + 50 ảnh (20 frame 2fps + 20 frame 5fps + 8 crop + 2 tile) = 54 | Clip mới 2fps 5100–5110 + 5fps 5108–5111.8. |
| C4 — Carrier W4 "2x" + outcome pha 1v1, 2395–2405 | `pass3-C4/` | 4 .md + 73 file work (22 frame 2fps + 35 frame 5fps + 14 crop + 2 sheet) = 77 | Clip mới 2fps + 5fps + crop lưng áo/quần đùi 4×. |
| C5 — Mâu thuẫn 3720, sau bàn 4, 3676–3720 | `pass3-C5/` | 4 .md + 160 ảnh (88 frame 2fps + 50 frame 5fps + 18 tile + 4 crop) = 164 | Clip mới 2fps toàn cửa sổ + 5fps quanh cắt ra/cắt vào/mốc cuối. |
| **Tổng** | cycle dir | **415 file** (412 hạng mục + CYCLE.md + INDEX.md + CLOSING-pass3.md) | Đếm bằng find (415, đã kiểm chứng 2026-11-04 — bản trước ghi 414 do chưa cộng chính file CLOSING). |

## 2. Phát hiện theo hạng mục — cái nào đã phân xử xong, cái nào vẫn BLANK

### 2.1 C1 — L15 bàn 2 + bàn 3: VẪN BLANK (shot-frame không bắt được dù ở 5fps)

- **Bàn 2:** frame live rộng cuối hg2 f24 (2806.6, GK đứng/set, không dive); frame kế f25 (2806.8) đã là ăn mừng. Không frame nào thấy tiếp xúc sút, bóng vừa rời chân, hay bóng trong lưới ở frame rộng → presser trực tiếp, (a) goal-side cover count, (b) lane/cover count tại thời điểm sút đều = BLANK. Khẳng định lại vòng 03 và P2-5; 5fps không cứu được L15 bàn 2.
- **Bàn 3:** tương tự — bóng sống liên tục tới hg3 f22 (3153.2), cắt ăn mừng f23 (3153.4). Điểm mới: **chấm trắng ở crop f11 (3151.0) KHÔNG phải bóng trong lưới** — nếu đã là bóng trong lưới thì trận đấu đã dừng ở đó, nhưng bóng vẫn sống tới f22. Vì vậy đọc "0 cover ở frame bóng bay" của vòng 04 **vẫn chưa được 5fps xác nhận** (nhưng cũng không bị bác hoàn toàn, do 1fps và 5fps lấy mẫu ở thời điểm khác nhau). L15 bàn 3 vẫn là câu hỏi mở cho ba.
- **Scorer bàn 3:** giữ HIGH-theo-ăn-mừng (#42, thêm góc ăn mừng thấy rõ "42" trên quần) — không nâng cấp thành proven.
- **Đường đưa bóng cuối (chỉ ứng viên, không chốt):** cả 2 bàn đều FINAL-THIRD (into-box / cross-ứng-viên theo hình học: bàn 2 biên phải → trước cầu môn; bàn 3 biên trái → cầu môn). Cú chạm cuối bàn 3 = BLANK. **CROSS là pass hay action riêng vẫn mở.**
- **GK dive cả 2 bàn = chưa quan sát** (bàn 2 GK set tới 2806.6; bàn 3 GK đứng giơ tay tới 3153.2) — không ghi "GK không đổ người". Catalog D3/D4 của P2-5 giữ nguyên.
- **Lỗ hổng cấu trúc (phát hiện phương pháp):** cả 2 bàn đều có đúng 0.2s giữa frame live cuối và frame ăn mừng đầu nuốt mất cú sút. Đọc lại cùng clip 5fps lần nữa sẽ không lấp được — cần replay hoặc nguồn khác nếu ba muốn L15 bàn 2/3 khác BLANK.

### 2.2 C2 — Ứng viên chase W5: BỊ LOẠI bằng bằng chứng ngược (không chỉ thiếu bằng chứng)

- Cả 3 điều kiện vòng 08 S1 đều không đạt: (a) carrier không xác định được — bóng giữa sân ở 3004.0 là chấm trắng trơ, không ở chân ai; tới 3005.0 cầu thủ đỏ giữa sân cũng chỉ sải bước tới bóng rời, chưa phân giải là khống chế bóng. (b) cặp tiền cảnh chạy cùng hướng phải màn hình qua ≥2 frame nhưng chỉ là chạy song song, không có carrier để đối chiếu. (c) khoảng cách **GIÃN RA**, ngược với chase — cặp sát nhau nhất ở 3004.0, rồi đỏ tăng tốc vượt lên trước-phải ở 3004.5 và bỏ xa ở 3005.0 (xanh tụt hẳn sau-trái); phần nới 3005.5–3007.5 đỏ sprint một mình tới mép phải khung hình.
- **Nhãn đúng: "chạy song song rồi phân kỳ (parallel run → separation)"**, không phải chase, không phải pressing episode.
- **Đối chiếu dossier W5:** đúng một nửa (có cầu thủ đỏ sprint), sai hai điểm — bóng ở giữa sân quanh vòng tròn giữa sân (không phải biên phải; biên phải/vòng cấm chỉ bắt đầu lọt khung ở phần nới 3007.5) và đỏ không đuổi City (đỏ vượt lên trước rồi bỏ xa). P2-4 đã ghi NOT CLEARLY MATCHING; clip này nâng mức phân giải bằng chứng lên mức bác bỏ hai điểm cụ thể đó (không tuyên bố dossier cũ bịa; việc sửa dossier thuộc về ba).

### 2.3 C3 — Gesture W7: actor ĐÃ PHÂN XỬ về đội (City); nhãn cửa sổ VẪN CHỜ BA CHỌN

- **Gesture t≈5110:** có đúng một gesture giang tay rõ trong cửa sổ, đỉnh 5110.0 (bắt đầu giang ~5109.0–5109.4, hạ xong trước 5110.6–5108). Crop xác nhận actor mặc **áo xanh nhạt = City**, mép phải frame, xa cụm bóng — ngược với dossier cũ ghi Liverpool. Số áo, tên, nội dung gesture (appeal hay tín hiệu đồng đội) = BLANK.
- **Sau gesture (kiểm chứng tới 5111.8): không ai lao lên press, cụm giữ shape** quanh vòng tròn giữa sân. Gesture không phải pressing trigger.
- **Bẫy đã loại:** tay giang ở 5102.0–5102.5 là của **trọng tài áo đen**, không phải gesture cầu thủ. (Vòng 06 từng ghi một cầu thủ đỏ giơ tay quanh b_f0003 — clip lần này ở quanh 5102 chỉ xác nhận rõ tay trọng tài; ghi lại để ba đối chiếu, không tự sửa vòng 06.)
- **Nhãn cửa sổ:** vùng bóng rời final-third **giữa 5101.0 và 5101.5** (sớm hơn mốc "từ 5102" của vòng 06 do 1fps); từ đó tới hết cửa sổ mọi frame 2fps đều là giữa sân quanh vòng tròn giữa sân, không sút, không vào vòng cấm, không restart. Bằng chứng trình bày cho **cả hai phương án** — một cặp cả cửa sổ (shape không switch đột ngột) vs hai lát cắt (vùng bóng đổi có bằng chứng hình ảnh) — nhưng lát thứ hai chưa có tên state chứng minh được (Liverpool giữa sân = BLANK tên; City block = UNKNOWN vì cầu môn ngoài frame). **Quyết thuộc về ba.**
- **Caveat phương pháp:** hai lần tách ở cùng mốc danh nghĩa 5109.0 cho hình không giống hệt nhau (fast seek ±1–3s) — mốc tuyệt đối cần accurate seek nếu ba muốn chính xác tới 0.2s.

### 2.4 C4 — Carrier W4: số áo ĐÃ PHÂN XỬ là 22; outcome phân loại VẪN BLANK

- **Số áo = 22 (không phải 23):** lưng áo đọc chắc "22" ở **7 frame độc lập, khoảnh khắc khác nhau** (f5_0011 ≈2400.0, f5_0013 ≈2400.4, f5_0015 ≈2400.8, f5_0016 ≈2401.0, f5_0021 ≈2402.0, f5_0023 ≈2402.4, f5_0026 ≈2403.0 frame live cuối). Chữ số thứ hai giống hệt chữ số đầu (cong trên + chéo + gạch ngang dưới), không phải dạng hai vòng của "3". Quần đùi dạng "22" ở 3 frame nữa chỉ tính hỗ trợ. Hai crop đầu bị lệch/cắt đã tách lại bản rộng và ghi rõ, không dùng crop lệch để kết luận. Không frame rõ nào trong clip này tái hiện cách đọc "23" cũ (vì sao frame b_f0008 cycle 8h từng đọc thành "23" vẫn chưa giải thích được — clip này không tái hiện được cách đọc đó).
- **Tên carrier vẫn BLANK** (chữ tên trên lưng mờ ở 360p, không phiên âm).
- **Outcome phân loại VẪN BLANK (UNKNOWN):** quan sát được — carrier thoát press mà **không bị lấy bóng** (dispossession = 0 tới frame live cuối), presser chới với/tụt lại sau ở 2401.2–2401.8, carrier còn giữ bóng tới ~2402.0–2402.2, sau đó bóng tách khỏi chân và rời khỏi frame về phía tiền cảnh (2402.2–2402.8) trong khi carrier bước chậm/đứng lại. Nhưng **cú chạm tách bóng không lọt frame nào**, không thấy người nhận, sút, tắc thành công, hay lỗi/trọng tài → không chốt chuyền/sút/tắc/phạm lỗi/carry tiếp. Cutaway từ 2403 (lưng "KHUSANOV 45" + cận mặt) đã loại ra — **presser không được gán là Khusanov**; số áo presser trong chuỗi cận = BLANK.

### 2.5 C5 — Mâu thuẫn 3720: lãnh thổ/shape ủng hộ BUILD-UP, nhưng possession BLANK nên chưa đóng hoàn toàn

- **Live gồm hai đoạn rời nhau:** 3676–3694.8 là pha final-third / vòng cấm phía phải frame (đỏ dàn cao, xanh nhạt goal-side, GK xanh lá ở vạch cầu môn), rồi **cutaway khán đài ~17s (3695.0–3711.8, không có bóng đá)**, rồi live trở lại 3712.0–3722.0 toàn giữa sân.
- **Tại đúng 3720.0 (frame end_006):** vòng tròn giữa sân ở mép trái, **không cầu môn, không vòng cấm**, hai đội dàn đều giữa sân, không pressing sprint / duel sát người nào trong frame. State giữa sân này giữ nguyên từ 3712.0 tới ít nhất 3722.0 — không phải flicker 1 frame.
- **Về lãnh thổ + shape tại đúng 3720, BUILD-UP được ủng hộ mạnh hơn PROGRESSION rõ rệt;** PROGRESSION hiểu theo lãnh thổ final-third không có điểm tựa trực tiếp nào tại 3720.0.
- **Điểm chặn duy nhất:** bóng **không phân giải chắc ở 3720.0** (kể cả sau crop phóng to) nên **carrier / possession tại 3720 = BLANK trong clip này** — đúng như vòng 01 đã tự ghi. BUILD-UP là nhãn possession-phase nên vẫn phụ thuộc attribution của dossier (Liverpool cầm bóng), chưa frame-proven độc lập. Vì vậy **không tuyên bố "3720 là BUILD-UP, mâu thuẫn đã xong"**.
- **Giả thuyết có bằng chứng (không phải kết luận):** PROGRESSION có thật trong cửa sổ, nhưng ở **đầu cửa sổ (3676–3694.8)**, không phải ở 3720 — nhãn đó nếu bị ghi nhầm mốc sang 3720 sẽ tạo ra đúng mâu thuẫn đang mở. Cần kiểm tra nguồn ghi chú gốc để xác nhận.
- **Switch:** VẪN BLANK — không quan sát được switch nào trong live; thay đổi duy nhất (final-third → giữa sân) nằm trong khoảng cắt không quan sát được (chỉ biết trong khoảng 3694.8–3712.0; giây switch, khu vực sân, bóng phân giải được không đều BLANK; 3712.0 chỉ là frame live đầu sau cắt, không phải thời điểm switch).
- **Lý do chuyển phase (file 87 §7):** VẪN BLANK — không có switch quan sát trực tiếp nên không có lý do nào được ghi; mọi lý do ứng viên (bàn thắng trong lúc cắt, kickoff, phá bóng, recycle, đối thủ đổi shape, bóng vào vùng mới) đều không quan sát được; nhóm lý do tỉ số + thời gian còn lại **bị cấm áp dụng** (video không scorebug/đồng hồ).
- **State của City tại 3720 từ dữ liệu của chính City:** dàn đều giữa sân, không presser lao ra áp sát trong frame (ĐÃ PHÂN XỬ MỘT PHẦN); goal-side = BLANK (cầu môn ngoài frame); tên block (low/compact/containment) = BLANK. Nhãn chính xác nhất: "MIDFIELD SHAPE, KHÔNG PRESSING QUAN SÁT ĐƯỢC".
- **BLANK khác trong cửa sổ:** outcome cuối pha final-third L1–L3 (sút / chuyền cuối / phá bóng / ra ngoài — pha bị cắt ở 3694.8 trước khi outcome quan sát được); mọi live state trong khoảng cắt 3695.0–3711.8; mọi class chuyền (file 61) và flag (file 54) trong cửa sổ.

## 3. Bảng tổng kết phân xử — 16 quyết định CLOSING-pass2 §5 sau pass 3

| # | Quyết định chờ ba | Trạng thái sau pass 3 |
|---|---|---|
| 1 | Scorer bàn 3: HIGH hay UNKNOWN? | KHÔNG ĐỔI — vẫn HIGH-theo-ăn-mừng (#42), chưa frame-proven (C1 thêm góc ăn mừng nhưng không nâng cấp). |
| 2 | L15 bàn 3: "kiểm chứng một phần" vs "THIẾU"? | VẪN MỞ — shot-frame BLANK ở cả 1fps lẫn 5fps (C1); đọc "0 cover ở frame bóng bay" vẫn chưa được xác nhận (nhưng không bị bác hoàn toàn). |
| 3 | Gesture t≈5110: sửa dossier? | BẰNG CHỨNG ĐÃ ĐỦ ĐỂ BA QUYẾT — actor áo xanh nhạt = City (C3), ngược dossier ghi Liverpool; số áo/tên/nội dung vẫn BLANK. Việc sửa dossier thuộc về ba. |
| 4 | Nhãn W7: một cặp hay hai lát cắt? | VẪN CHỜ BA CHỌN — bằng chứng cả hai phương án đã trình bày (C3); vùng bóng rời final-third giữa 5101.0–5101.5; lát 2 chưa có tên state chứng minh được. |
| 5 | Segment B vòng 06: UNCLASSIFIED vs POSSESSION RECYCLE? | KHÔNG ĐỔI — pass 3 không mổ lại segment này; tranh chấp ngưỡng vẫn mở. |
| 6 | Carrier W4: giữ "2x" hay chốt số? | BẰNG CHỨNG ĐÃ ĐỦ ĐỂ BA QUYẾT — clip đọc chắc "22" ở 7 frame độc lập (C4); tên vẫn BLANK. Việc cập nhật hồ sơ từ "2x" sang "22" thuộc về ba. |
| 7 | Cửa sổ W5: NOT CLEARLY MATCHING hay sao? | NÂNG MỨC — chase bị LOẠI bằng bằng chứng ngược (C2: bóng giữa sân, đỏ không đuổi, khoảng cách giãn ra); hai điểm cụ thể của dossier W5 (biên phải, đỏ sprint đuổi) đã bị bác bỏ; việc sửa dossier thuộc về ba. |
| 8 | Mâu thuẫn 3720 (BUILD-UP vs PROGRESSION)? | CHƯA ĐÓNG HOÀN TOÀN — lãnh thổ/shape tại 3720 ủng hộ BUILD-UP mạnh hơn (C5), nhưng possession tại 3720 = BLANK nên nhãn vẫn phụ thuộc attribution dossier; switch + lý do chuyển phase cũng BLANK (nằm trong khoảng cắt 3694.8–3712.0). Giả thuyết cần kiểm tra: PROGRESSION thuộc đầu cửa sổ (3676–3694.8), có thể bị ghi nhầm mốc. |
| 9 | CROSS = class chuyền hay action riêng? | VẪN MỞ — C1 chỉ ghi ứng viên FINAL-THIRD (into-box / cross-ứng-viên) cho đường đưa bóng cuối cả 2 bàn, không chốt. |
| 10 | Có chạy các clip liên tục đã xác định không? | ĐÃ CHẠY cho W5, W7, W4, sau-bàn-4 (C2–C5) + đọc lại hg2/hg3 (C1). Còn lại: clip bàn 2 ~2805–2808 ở dạng khác ngoài hg2 đã đọc (không còn gì mới để đọc — cùng một 0.2s lỗ hổng); clip sau-bàn-4 đã chạy nhưng switch nằm trong khoảng cắt nên không bắt được. |
| 11 | Có áp các bổ sung §3 CLOSING 8h không? | KHÔNG ĐỔI trong pass 3 (pass 3 chỉ phân xử mốc, không áp bổ sung vào khung). Tách presser count thành 2 số đã áp từ P2-3; GK save prob có điều kiện đã đối chiếu âm ở P2-3/P2-5; arrival time vẫn BLANK; các state ứng viên vẫn là ứng viên. |
| 12 | Graphic trong replay f2320–f2322 làm bằng chứng phụ cho mốc bàn 1? | KHÔNG ĐỔI — pass 3 không mổ lại; giữ UNKNOWN. |
| 13 | Bàn 1 có tính là "bàn từ bóng chết" không? | KHÔNG ĐỔI — P2-5 đã đáp theo chuẩn chứng minh là KHÔNG (tag POST-DEAD-BALL-UNKNOWN); pass 3 không mổ lại. |
| 14 | Có chấp nhận "presence + dừng trận" làm giải thích cho crowd-noise peak không? | KHÔNG ĐỔI — pass 3 không mổ lại peak; giữ nguyên câu hỏi. |
| 15 | P2-4 Q1/Q2/Q3 (clip tìm nguyên nhân trigger? T5/T6 dạng giả định? ngưỡng 5m?) | KHÔNG ĐỔI — pass 3 không mổ lại; C2 loại chase W5 nhưng không tìm được nguyên nhân trigger nào mới. |
| 16 | Khác biệt hệ thống vs chiến thuật ở P2-2 (ngưỡng possession)? | KHÔNG ĐỔI — pass 3 không phân xử lại ngưỡng; C5 là một trường hợp nữa cho thấy ngưỡng này quyết định được nhãn hay không (possession BLANK → nhãn phụ thuộc dossier). |

## 4. Việc còn BLANK sau pass 3 (tổng hợp)

- Shot-frame + L15 bàn 2 và bàn 3 (lỗ hổng 0.2s cấu trúc — cần replay hoặc nguồn khác, đọc lại 5fps không lấp được).
- Scorer bàn 2 và bàn 3 ở mức frame-proven; shooter frame-proven cả 2 bàn; class chốt đường đưa bóng cuối cả 2 bàn; CROSS classification.
- Số áo/tên presser W4; tên carrier #22; outcome phân loại pha 1v1 W4 (cơ chế tách bóng sau ~2402.2).
- Tên state lát cắt thứ hai W7; tên + số áo + nội dung gesture actor; lý do switch vùng bóng 5101.0–5101.5.
- Giây switch + vị trí bóng + lý do chuyển phase cho thay đổi final-third → giữa sân sau bàn 4; carrier/possession tại 3720; goal-side + tên block của City tại 3720; outcome pha final-third đầu cửa sổ C5.
- Mọi live state trong khoảng cắt 3695.0–3711.8 (C5) và mọi khoảng giữa các cửa sổ.
- File chiến thuật cho P2-3/P2-4/P2-5 và pass 3 (tactics/ chỉ có file P2-2) — chưa đối chiếu hai bên cho các hạng mục sau P2-2.
- Mốc tuyệt đối tới 0.2s (fast seek ±1–3s; C3 ghi nhận hai lần tách cùng mốc danh nghĩa cho hình không giống hệt nhau — cần accurate seek nếu muốn mốc tuyệt đối).

## 5. Ghi chú phương pháp cho các lần mổ sau

- **Lỗ hổng 0.2s (C1):** khi frame live cuối và frame ăn mừng đầu chỉ cách nhau 0.2s, cú sút nằm đúng trong khe đó — 5fps không đủ dày; muốn L15 thì cần replay (thường quay chậm, nhiều góc) hoặc nguồn khác, không phải đọc lại cùng clip.
- **Chase cần cả 3 điều kiện S1 (C2):** "cùng hướng" không đủ — phải có carrier xác định được + thu hẹp khoảng cách quan sát được; chạy song song rồi phân kỳ là nhãn riêng, không phải chase yếu.
- **Gesture cần tách actor khỏi tín hiệu (C3):** tay giang của trọng tài là bẫy nhầm có thật trong cùng cửa sổ; actor phải xác định bằng màu áo trong clip, không theo dossier.
- **Số áo cần ≥2 frame độc lập + crop rộng dự phòng (C4):** crop lệch khung là lỗi có thật (2 crop đầu C4) — tách lại bản rộng và ghi rõ, không dùng crop lệch để kết luận.
- **Khoảng cắt che switch (C5):** khi thay đổi state nằm trong cutaway, giây switch + lý do switch mãi BLANK cho tới khi có nguồn khác — không được lấy frame live đầu sau cắt làm thời điểm switch.
