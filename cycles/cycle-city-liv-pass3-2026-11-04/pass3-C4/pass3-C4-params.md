# Pass 3 — C4: Params mapping (W4 2395–2405)

- Nguồn quan sát duy nhất: clip mới 2fps + 5fps trong `pass3-C4/work/` (640×360, không scorebug, không đồng hồ).
- Quy tắc: quan sát nào không đo được thì mapping = BLANK, không bịa số, không dùng proxy. Hằng số nào là đề xuất thì ghi rõ là đề xuất, không ghi thành luật đã khóa.

## 1. Bảng mapping quan sát → khung hiện có

| Quan sát (C4) | File 29–73 / khung | L0–L7 | Flag 54 | Class 61 | Pressing 34 | Shape 55 | GK | Energy | Ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| Carrier Liverpool #22 giữ bóng dưới back-pressure qua chuỗi cận, dispossession = 0 | File 34: back-pressure pursuit (T2 theo P2-4) — episode mới, khớp định nghĩa T2 (presser bám sau lưng/bên ≥3 frame cận liên tiếp, dispossession = 0 mới ghi survival) | L0 (event thô: carry + presser bám) → L1 (episode 1v1) có; L2+ (tính theo phase/tổng hợp) = BLANK vì phase của pha này BLANK | BLANK — không có expectation kèm theo cho carrier này trong pha này (không baseline "đáng lẽ mất bóng / giữ được bóng"), nên không gắn cờ success/failed theo file 54 | BLANK — carry, không phải chuyền; không có đường chuyền nào để phân class | T2 back-pressure pursuit: 1 episode, ≥25 frame ở 5fps (f5_0001–f5_0026), presser thứ hai trong frame cận = 0, dispossession = 0 | BLANK — góc cận không thấy shape đội; không gán shape từ một góc cận | BLANK — không có thủ môn trong frame, không có tình huống GK | BLANK — không đo được mét/s hay quãng đường ở 360p góc cận; chỉ ghi định tính: carrier từ carry sang bước chậm/đứng sau 2402.2, presser mất thăng bằng 2401.2–2401.4 |
| Carrier xoay lưng, che bóng, xoay thoát (2400–2401.4) | File 34: hành vi trong episode T2 (shield + turn) — khớp khung, không cần luật mới | L0–L1 có (hành động trong episode) | BLANK (không expectation) | BLANK | Thuộc T2 (không phải T1 press-out hay T3 goal-side approach — presser xuất phát từ phía sau carrier, không phải từ ngoài cụm hay từ goal-side trong frame cận) | BLANK | BLANK | BLANK (định tính: xoay người, không đo góc độ chính xác) |
| Presser chới với / tụt lại sau (2401.2–2401.8), không lấy được bóng | File 34: kết cục episode T2 — presser thất bại trong nhịp can thiệp | L0–L1 có | BLANK — "thất bại" ở đây là mô tả quan sát (không lấy được bóng), không phải cờ file 54 (cờ cần expectation; ở đây không có expectation "presser đáng lẽ lấy được bóng" được xác lập trước) | BLANK | T2: outcome nhịp = presser beaten (mức quan sát), không phải coordinated press (presser thứ hai = 0) | BLANK | BLANK | BLANK |
| Bóng tách khỏi chân carrier ~2402.0–2402.2 rồi rời frame (2402.2–2402.8), không thấy cú chạm, không thấy người nhận | Không map vào class chuyền hay event kết thúc nào — giữ UNKNOWN | L0 có một phần (bóng rời frame) nhưng L1 (event kết thúc) = BLANK vì không phân loại được | BLANK | BLANK — cấm ép class khi không có đường chuyền quan sát được (các ứng viên transition / escape / progression / final-third đều cần hướng + người nhận + vị trí sân, tất cả đều thiếu) | BLANK — không còn presser tranh bóng trong đoạn này | BLANK | BLANK | BLANK |
| Lưng áo "22" đọc chắc ở 7 frame độc lập | File 62 (doctrine số liệu rác): thông số chỉ có nghĩa khi qua đủ test — ở đây số áo qua test "đọc chắc ≥2 frame độc lập" của hạng mục, nên được ghi; các frame mờ chỉ tính hỗ trợ, không tính chốt | L0 (định danh actor trong event) | Không áp dụng | Không áp dụng | Không áp dụng | Không áp dụng | Không áp dụng | Không áp dụng |
| Cutaway "KHUSANOV 45" + cận mặt (2403+) | Luật trung thực / quy tắc vòng 07: cutaway loại ra khỏi state | Không tính vào L0–L7 live | Không áp dụng | Không áp dụng | Không áp dụng | Không áp dụng | Không áp dụng | Không áp dụng |
| Tỉ số, phút trận | Nguồn không có (không scorebug, không đồng hồ) | UNKNOWN ở mọi tầng cần game-state | Không áp dụng | Không áp dụng | Không áp dụng | Không áp dụng | Không áp dụng | Không áp dụng |
| Phase của pha này | BLANK — góc cận không đủ để gán; file 55 (shape theo phase) và file 61 (class theo phase) đều cần phase, nên cả hai đều giữ BLANK cho pha này | BLANK | BLANK | BLANK (phase-adjusted class cũng BLANK vì phase BLANK) | BLANK (không gán loại pressing theo phase khi phase chưa biết) | BLANK | BLANK | BLANK |

## 2. Sáu tầng tư duy (perception → game-state → style → intent → action → consequence)

Áp cho 2 actor chính trong pha 1v1. Tầng nào thiếu dữ liệu thì ghi BLANK thay vì suy.

### 2.1 Carrier Liverpool #22

1. **Perception:** presser City sát sau lưng/bên; bóng ở chân; không có presser thứ hai trong frame cận; khoảng trống phía trước không đo được mét.
2. **Game-state:** đội mình giữ bóng; bản thân bị bám sát từ phía sau. Tỉ số UNKNOWN, phút trận UNKNOWN, phase BLANK — không suy thêm.
3. **Style:** giữ bóng bằng thân người dưới áp lực thay vì chuyền vội — mức hành động đơn lẻ; style cả đội = BLANK (một pha không đủ).
4. **Intent:** giữ bóng sống, không để presser chạm bóng từ phía sau, xoay tạo nhịp trống.
5. **Action:** carry sát chân → che bóng bằng thân → xoay thoát khi presser chới với.
6. **Consequence:** presser tụt lại sau; carrier có nhịp trống 2401.6–2402.2; sau đó bóng tách khỏi chân (cơ chế UNKNOWN) → bước tiếp theo thực tế = UNKNOWN.

### 2.2 Presser City (số áo không đọc được)

1. **Perception:** carrier che bóng bằng thân, bóng ở chân carrier, carrier xoay người.
2. **Game-state:** đội mình không có bóng; mình là người gần bóng nhất trong frame cận; đồng đội kẹp cùng trong frame cận = 0.
3. **Style:** bám sát từ phía sau, chờ sai lầm thay vì lao tắc ngay — mức hành động đơn lẻ.
4. **Intent:** bám đủ gần để carrier không xoay thoải mái, chờ carrier lộ bóng để can thiệp.
5. **Action:** bám sau lưng/bên qua chuỗi cận → can thiệp ở nhịp carrier xoay (2401.2) → không chạm bóng phân giải rõ.
6. **Consequence:** mất thăng bằng, tụt lại sau, dispossession gây ra = 0; bước tiếp theo sau khi tụt lại = BLANK (rời trọng tâm frame).

## 3. § Bổ sung

### B1 — Đề xuất làm rõ luật đọc số áo (chưa khóa, chỉ đề xuất từ ca này)

Ca C4 cho thấy luật "≥2 frame độc lập đọc chắc" là đủ để phân xử tranh chấp 22-vs-23 khi có clip liên tục 5fps: 7 frame lưng áo + 2 frame quần đùi hỗ trợ, chữ số thứ hai giống hệt chữ số đầu. Đề xuất ghi thêm vào luật đọc số (nếu ba duyệt): (a) frame lưng áo đọc chắc được ưu tiên hơn frame quần đùi (quần đùi nghiêng/mờ hơn); (b) tiêu chí phân biệt "2" với "3" là hình dạng chữ số thứ hai so với chữ số đầu trong cùng một font áo — giống hệt nhau thì là số lặp (22, 33…), khác nhau thì mới xét chữ số khác; (c) crop lệch khung (như crop-back-f5_0016 đầu tiên) phải loại ra và tách lại, không được dùng crop lệch để phủ nhận frame full-res. Đây là đề xuất, chưa phải luật đã khóa.

### B2 — Đề xuất ngưỡng ghi "thoát press" mà chưa phân loại outcome (chưa khóa)

Ca này tách được hai mức mà các hạng mục trước hay gộp: (a) **thoát press quan sát được** (dispossession = 0 + presser tụt lại sau + carrier còn đứng vững với bóng) và (b) **outcome cuối phân loại được** (chuyền/sút/tắc/phạm lỗi/carry tiếp — cần cú chạm + người nhận/hướng + tín hiệu). Đề xuất: khi chỉ có (a) mà thiếu (b) thì ghi "thoát press, outcome UNKNOWN" thay vì ép một nhãn — đúng như verdict §3 của report. Đề xuất này cần ba duyệt trước khi thành quy ước chung; hiện chỉ áp dụng trong file C4 này.

### B3 — Không có thông số mới nào khác được đề xuất

Ngoài B1 và B2, các quan sát còn lại đều khớp khung hiện có (file 34/55/61, flag 54, file 62). Không bịa thông số cho tốc độ, khoảng cách mét, vị trí x/z, góc xoay, hay nội dung động tác tay của cầu thủ nền khi frame không đo được.

### B4 — Lệch seek giữa hai loạt tách (ghi nhận phương pháp)

Loạt f2 và f5 lệch nhau ~0.2–0.5s ở điểm cắt cảnh (f2 cutaway từ danh nghĩa 2403.0, f5 còn 1 frame live ở danh nghĩa 2403.0). Ghi nhận này nhắc lại quy ước cũ: mốc giây danh nghĩa từ fast seek có dung sai ±1–3s; khi hai loạt lệch nhau thì neo bằng chứng vào thứ tự frame, không neo vào một con số giây duy nhất. Không phải hai sự kiện khác nhau.
