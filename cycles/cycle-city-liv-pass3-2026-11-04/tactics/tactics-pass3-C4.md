# Chiến thuật pass 3 — C4: carrier W4 dưới back-pressure (2395–2405)

- ☐ Not done — file chiến thuật này chưa LAP-10X, chưa audit theo vòng, chưa QC độc lập, không ghi green_bug_free.
- Nguồn video duy nhất: `~/workspace/SoccerAnalystAI/videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, KHÔNG scorebug, KHÔNG đồng hồ). Mọi mốc là thời gian video danh nghĩa (fast seek, dung sai ±1–3s như file hệ thống); thứ tự frame mới là neo chắc. KHÔNG quy phút trận.
- Cơ sở: 4 file hệ thống `pass3-C4/` (report, players, events, params) và frame trong `pass3-C4/work/` (2fps 2395–2405, 5fps 2398–2404, crop lưng áo/quần đùi). File chiến thuật này KHÔNG tách frame mới: không có điểm chiến thuật nào dưới đây cần thêm frame ngoài bằng chứng hệ thống đã có, và không có lần đọc lại nào trong phạm vi file này cho kết quả ngược với 3 điểm đã phân xử (xem §5).
- Phạm vi: CHỈ góc chiến thuật của C4. KHÔNG sửa engine, KHÔNG sửa UI, KHÔNG làm thay phần thông số của chat Hệ thống, KHÔNG quyết thay ba mục nào đang chờ (xem §6).
- Luật áp dụng: chỉ ghi điều thấy trong frame; cutaway loại ra khỏi state live; stat board quảng cáo không phải dữ liệu trận đấu; mỗi đội ghi state từ dữ liệu của chính nó, cấm suy phủ định; cặp state hai đội luôn khác nhau; restart → BUILD-UP trước (không có restart nào quan sát được trong cửa sổ này nên luật restart không kích hoạt ở đây).

## 1. Phát hiện chiến thuật chính — giữ bóng bằng thân người, thắng nhịp 1v1, nhưng chưa tạo ra được gì đo được

Pha này, ở mức chiến thuật, là một **pha giữ bóng sống dưới back-pressure**, không phải một pha vượt qua đối thủ để tiến lên, cũng không phải một pha thoát pressing bằng đường chuyền đã chứng minh:

1. **Carrier Liverpool #22 (chuỗi cận) thắng nhịp 1v1 ở mức quan sát.** Từ 2398.0 tới 2401.0 carrier mang bóng sát chân trong khi presser City bám sau lưng/bên; tới 2401.2–2401.4 carrier xoay thoát, presser chới với/mất thăng bằng và tụt lại sau; dispossession = 0 tới frame live cuối 2403.0. Vũ khí chiến thuật ở đây là **che bóng bằng thân + xoay người**, không phải tốc độ bứt phá trong không gian mở (carrier không chạy vượt presser trên một quãng dài trong frame) và không phải chuyền thoát press (không thấy người nhận, không thấy cú chạm chuyền).
2. **Nhịp trống sau khi thoát press là có thật, nhưng cách dùng nó thì UNKNOWN.** Từ khoảng 2401.6–2402.2 carrier đứng thẳng, giữ bóng, presser đã ở sau lưng — đó là một nhịp trống chiến thuật (một nhịp xử lý không còn áp lực trực tiếp trong frame). Nhưng bóng tách khỏi chân carrier khoảng 2402.0–2402.2 rồi rời frame về phía tiền cảnh trong khi carrier bước chậm/đứng lại, và cú chạm tách bóng không lọt frame nào. Vì vậy **không được kết luận** nhịp trống này đã thành progression, escape, chuyền lên, hay bóng chết — mọi hướng dùng nhịp trống đều BLANK.
3. **City, trong frame cận, chỉ press bằng một người.** Presser thứ hai trong frame cận = 0 suốt chuỗi. Đây là một episode back-pressure pursuit (T2 theo catalog P2-4), không phải coordinated press/clamp (T5) hay press-out/swarm (T6) — hai loại này vẫn = 0 trong hạng mục này, đúng như P2-4 đã ghi cho toàn bộ mẫu của nó. Presser can thiệp ở đúng nhịp carrier xoay (2401.2) nhưng không chạm được bóng phân giải rõ, rồi mất thăng bằng. Ở mức một nhịp đấu: presser **chờ sai lầm thay vì tắc ngay** khi carrier còn che bóng tốt, và khi can thiệp thì thua nhịp xoay.
4. **Không có cấu trúc đội nào để đọc từ góc cận.** Góc cận không thấy shape đội, không thấy cầu môn, không thấy vạch biên, không thấy đồng đội nhận bóng. Vì vậy mọi kết luận dạng "Liverpool overload", "City block thấp/cao", "Liverpool đang build-up/progression" đều bị cấm ở pha này — phase của pha này = BLANK (file hệ thống §3, §5), và file chiến thuật này giữ nguyên BLANK đó.

Nói gọn một câu chiến thuật: **#22 giữ được bóng trước một presser đơn lẻ bằng thân người và nhịp xoay, tạo ra một nhịp trống — nhưng pha bóng dừng ở đó trong dữ liệu quan sát được, chưa thành bất kỳ hành động tấn công tiếp theo nào có thể ghi tên.**

## 2. Đọc theo từng nhịp (gắn frame hệ thống)

| Nhịp (danh nghĩa) | Điều thấy | Đọc chiến thuật | Điều đọc này KHÔNG chứng minh |
|---|---|---|---|
| 2395.0–2397.0 (f2_0001–f2_0005, góc rộng) | Đội đỏ giữ bóng quanh giữa sân, cầu thủ nhỏ, không đọc được số áo ai | Bối cảnh duy nhất ở góc rộng: bóng thuộc phía đỏ ở giữa sân trước khi cắt cận | Không chứng minh carrier góc rộng = #22 chuỗi cận bằng tracking liền mạch — từ góc rộng sang cận là một lần cắt máy, việc nối hai đoạn dựa trên áo đỏ + tóc vàng + bóng ở chân theo định danh hạng mục (P2-4 vòng 07), không phải chuỗi frame không đứt |
| 2397.5 (f2_0006, cắt sang cận) | Carrier tóc vàng áo đỏ xuất hiện, bóng trước chân, một cầu thủ City áo xanh nhạt bên trái dang tay | Bắt đầu chuỗi 1v1 cận; City có người ở phía trước-bên carrier ngay từ đầu chuỗi | Không chứng minh cầu thủ City bên trái ở đầu chuỗi = presser bám sau lưng ở 2400–2401 (vị trí tương đối đổi khi carrier xoay; file hệ thống giữ hai card riêng) |
| 2398.0–2401.0 (f5_0001–f5_0016) | Carrier mang bóng, presser bám sau lưng/bên, không presser thứ hai trong frame cận, bóng luôn ở chân carrier | Back-pressure pursuit đơn lẻ (T2): một presser bám, không kẹp hai phía trong frame | Không chứng minh toàn sân không có cầu thủ City thứ hai — chỉ chứng minh trong frame cận = 0 |
| 2400.0–2401.0 (f5_0011–f5_0016) | Carrier xoay lưng về máy quay, che bóng bằng thân, lưng áo "22" đọc chắc | Kỹ thuật giữ bóng: dùng thân làm khiên, ép presser phải vòng qua người mới chạm được bóng | Không chứng minh carrier cố tình "câu" presser hay "chờ" đồng đội — ý đồ chờ ai là suy đoán khi không thấy đồng đội trong frame |
| 2401.2–2401.4 (f5_0017–f5_0018) | Carrier xoay thoát; presser chới với, tay vung, rồi cúi/gục bên trái | Nhịp quyết định của pha 1v1: presser thua nhịp xoay, không phải thua tốc độ đường dài | Không ghi "presser ngã" tuyệt đối — frame chỉ cho cúi/gục, không thấy toàn thân chạm đất rõ |
| 2401.6–2402.2 (f5_0019–f5_0021) | Presser đã sau lưng/bên trái; carrier đứng thẳng giữa frame, lưng "22"; bóng lớn ở tiền cảnh rồi chỉ còn ở mép dưới | Nhịp trống: carrier có một nhịp xử lý không còn áp lực trực tiếp trong frame | Không chứng minh carrier "chuẩn bị chuyền/sút" — không thấy động tác chuẩn bị rõ, không thấy người nhận |
| 2402.2–2402.8 (f5_0022–f5_0025) | Bóng rời frame; carrier bước chậm/đứng, không vung chân chuyền, không chạy đuổi bóng, không thấy người nhận, không thấy trọng tài/vạch biên | Pha 1v1 khép lại ở mức "thoát press"; phần sau đó là khoảng trống dữ liệu, không phải một hành động mới | Không kết luận chuyền, sút, tắc, phạm lỗi, bóng ra ngoài, hay carry tiếp — tất cả đều cần bằng chứng không có trong frame |
| 2403.0 (f5_0026, frame live cuối) | Carrier lưng "22" đứng; một cầu thủ City khác phía phải frame; bóng không còn trong frame | Điểm cuối live quan sát được; cầu thủ City phía phải chỉ là nền cuối pha, không tham gia tranh bóng trong frame | Không gán role presser/cover cho cầu thủ phía phải; không suy ý nghĩa động tác tay của cầu thủ này |
| 2403 trở đi (f5_0027+, f2_0017+) | Cận lưng áo "KHUSANOV 45" + cận mặt | CUTAWAY — loại ra khỏi state live | Cấm mọi suy luận từ cutaway: không gán presser = Khusanov, không suy outcome từ gương mặt/cảm xúc |

## 3. Đọc theo luật phase — state từng đội ghi từ dữ liệu của chính đội đó

- **Liverpool (từ dữ liệu của Liverpool trong frame):** có bóng ở chân carrier #22 trong chuỗi cận; carrier giữ bóng → xoay thoát → đứng với nhịp trống. Đây là mô tả hành động, **không phải nhãn phase**. Nhãn phase (BUILD-UP / PROGRESSION / khác) = BLANK vì góc cận không đủ để gán, và góc rộng trước đó chỉ cho vị trí giữa sân.
- **City (từ dữ liệu của City trong frame):** một presser bám sau lưng carrier (back-pressure), không presser thứ hai trong frame cận, không shape block nào quan sát được (cầu môn ngoài frame), goal-side = BLANK. Nhãn phase/block của City = BLANK. **Cấm suy** "vì Liverpool giữ bóng nên City đang ở trạng thái phòng ngự X" — state City chỉ được ghi từ những gì City làm trong frame.
- **Cặp state:** vì cả hai nhãn phase đều BLANK, file này không ghi một cặp state hoàn chỉnh nào cho pha này, và không vi phạm luật "cặp state luôn khác nhau" bằng cách bịa một cặp. Khi nào phase được xác lập từ dữ liệu đủ, cặp state mới được ghi và phải khác nhau.
- **Không có restart nào trong cửa sổ** nên luật "restart → BUILD-UP trước" không áp dụng ở đây; không dùng luật này để gán BUILD-UP cho pha cận.

## 4. Đối chiếu với catalog pressing (P2-4) và các hạng mục liên quan

- **T2 back-pressure pursuit: có thêm 1 episode.** Episode C4 khớp định nghĩa T2 (presser bám sau lưng/bên qua nhiều frame cận liên tiếp, dispossession = 0, carrier sống sót). Điểm khác với episode T2 ở P2-4 (f2398–f2402, 1fps): C4 là cùng một pha nhưng ở 5fps với chuỗi cận chi tiết hơn, và kết cục nhịp đã rõ hơn (presser chới với ở 2401.2, carrier có nhịp trống) — nhưng outcome cuối pha vẫn UNKNOWN, giống như P2-4 không chốt dispossession thành bàn thắng hay mất bóng.
- **T1 single-side approach:** không áp — presser C4 không approach rồi lùi về goal-side như T1; presser bám liên tục rồi thua nhịp xoay.
- **T3 goal-side approach:** không áp — presser xuất phát từ phía sau carrier trong frame cận, không phải khép từ trong cụm hay từ goal-side quan sát được.
- **T5 coordinated/clamp và T6 press-out/swarm:** vẫn = 0 trong hạng mục này (presser thứ hai trong frame cận = 0). C4 **không** cung cấp bằng chứng cho T5/T6, và không được dùng để biện minh cho việc engine sinh T5/T6 như phản ứng mặc định khi mất bóng (cảnh báo đã có từ P2-4 §2.3).
- **So với W5 (pass3-C2):** W5 đã bị loại khỏi chase (chạy song song rồi phân kỳ, khoảng cách giãn ra). C4 khác W5 ở điểm cốt lõi: C4 có carrier xác định được (#22, bóng ở chân qua ≥25 frame 5fps) và có tiếp xúc áp lực thật (presser bám sát), trong khi W5 không có carrier xác định được. Vì vậy C4 là một episode pressing thật, W5 không phải — hai nhãn này không được đánh đồng.
- **So với gesture W7 (pass3-C3):** gesture t≈5110 không phải pressing trigger (sau gesture không ai lao lên press). C4 cũng không có gesture hay tín hiệu nào được ghi là trigger: presser bám từ đầu chuỗi cận mà không có khoảnh khắc trigger quan sát được. Nguyên nhân trigger của episode C4 = BLANK, giống mọi loại pressing ở P2-4.

## 5. Ba điểm đã phân xử — file chiến thuật này giữ nguyên, không làm lại, không sửa ngược

1. **Gesture t≈5110 actor là City (áo xanh nhạt), KHÔNG phải Liverpool** (pass3-C3; FIXES-pass4 F1). Không liên quan trực tiếp tới pha C4, nhưng file này không dùng dossier cũ (ghi Liverpool) ở bất kỳ chỗ nào.
2. **W5 KHÔNG phải transition chase mà là chạy song song rồi phân kỳ** (pass3-C2; FIXES-pass4 F2). File này giữ phân biệt C4 (episode T2 thật) với W5 (không phải chase) như §4.
3. **Carrier W4 chuỗi cận là #22, tên vẫn BLANK, presser KHÔNG gán Khusanov từ cutaway** (pass3-C4; FIXES-pass4 F3). File này ghi đúng như vậy ở mọi chỗ: chuỗi cận = #22; góc rộng 2395–2397 = số áo không đọc được, **không** tự gán 22 cho góc rộng (FIXES-pass4 F3 ghi wide t=2395 gỡ số); presser chuỗi cận = số áo không đọc được, tên BLANK; cutaway "KHUSANOV 45" chỉ là ghi nhận chữ trong cutaway, không phải định danh presser.
- **Mâu thuẫn mới trong phạm vi C4: KHÔNG CÓ.** Không có lần đọc nào trong file này (dựa trên bằng chứng hệ thống pass3-C4) cho kết quả ngược với ba điểm trên. Lưu ý duy nhất còn mở từ file hệ thống, không phải mâu thuẫn mới: vì sao frame b_f0008 cycle 8h từng đọc thành "23" vẫn chưa giải thích được — clip C4 không tái hiện được cách đọc đó, và file này không suy nguyên nhân.

## 6. Quyết định vẫn chờ ba — chỉ ghi trạng thái, không tự quyết

- **CLOSING-pass2 §5 #6 (carrier W4):** CLOSING-pass3 §3 ghi bằng chứng đã đủ để ba quyết (7 frame lưng áo đọc chắc "22"); FIXES-pass4 F3 ghi dossier đã sửa theo hướng cận = #22, wide t=2395 gỡ số. File chiến thuật này ghi nhận cả hai ghi nhận đó, không tự quyết thêm, không sửa ngược.
- **CLOSING-pass2 §5 #9 (CROSS = class chuyền hay action riêng):** vẫn mở; C4 không có đường chuyền nào quan sát chắc nên không đóng góp thêm cho quyết định này.
- **CLOSING-pass2 §5 #11 (các bổ sung §3 CLOSING 8h, gồm các state ứng viên):** vẫn là ứng viên; C4 không nâng state ứng viên nào thành luật (phase pha này BLANK nên không gán tên state nào).
- **CLOSING-pass2 §5 #15 (P2-4 Q1/Q2/Q3: clip tìm nguyên nhân trigger? T5/T6 dạng giả định? ngưỡng 5m?):** vẫn mở; C4 không tìm được nguyên nhân trigger mới, không cung cấp ca T5/T6, không đo được mét nên không đóng góp cho ngưỡng 5m.
- **CLOSING-pass2 §5 #16 (ngưỡng phân loại hệ thống vs chiến thuật):** vẫn mở; C4 là một trường hợp mà ngưỡng này không gây tranh cãi (cả hai bên đều có thể ghi carry + back-pressure ở mức hành động; tranh cãi chỉ nảy sinh ở nhãn phase, và cả hai bên đều phải giữ BLANK ở đó vì góc cận).
- Các quyết định còn lại trong CLOSING-pass2 §5 và CLOSING 8h §4/§5 (scorer bàn 3, L15 bàn 3, nhãn W7, segment B vòng 06, mâu thuẫn 3720, graphic replay bàn 1, bàn 1 có tính là bàn bóng chết không, "presence + dừng trận" cho crowd-noise peak): **không thuộc phạm vi C4**, giữ nguyên trạng thái chờ, file này không chạm tới.

## 7. BLANK chiến thuật còn lại của C4 (đầy đủ)

1. Tên carrier #22 — BLANK (chữ tên trên lưng mờ ở 360p).
2. Số áo + tên presser chuỗi cận — BLANK; cấm gán Khusanov từ cutaway.
3. Outcome phân loại cuối pha 1v1 (chuyền / sút / tắc / phạm lỗi / carry tiếp) — UNKNOWN; chỉ có "thoát press" ở mức quan sát.
4. Cơ chế tách bóng sau ~2402.2 và người nhận (nếu có chuyền) — BLANK.
5. Phase của pha này cho cả hai đội — BLANK; tên block City, goal-side City — BLANK.
6. Nguyên nhân trigger của episode back-pressure này — BLANK.
7. Live sau cutaway (sau 2403) — BLANK trong cửa sổ này; muốn biết phải mở cửa sổ sau 2405 (ngoài phạm vi C4).
8. Tốc độ, khoảng cách mét, vị trí x/z, góc xoay chính xác — BLANK (không đo được ở 640×360, góc cận).
9. Tỉ số, phút trận — UNKNOWN (nguồn không có scorebug/đồng hồ); cấm suy động cơ từ tỉ số giả định.
10. Style cả đội của Liverpool hay City — BLANK (một pha đơn lẻ không đủ để suy style đội).
