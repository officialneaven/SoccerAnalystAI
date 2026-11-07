# Chiến thuật pass 3 — C4: Params (góc chiến thuật, W4 2395–2405)

- ☐ Not done — chưa LAP-10X, chưa audit theo vòng, chưa QC độc lập, không ghi green_bug_free.
- Nguồn và mốc như file chính `tactics-pass3-C4.md`. File này chỉ ghi góc chiến thuật của mapping thông số; KHÔNG làm thay phần thông số của chat Hệ thống, KHÔNG sửa engine, KHÔNG sửa UI.
- Quy tắc: quan sát nào không đo được thì mapping = BLANK, không bịa số, không dùng proxy. Hằng số nào là đề xuất thì ghi rõ là đề xuất, chưa khóa, chờ ba duyệt.

## 1. Bảng mapping chiến thuật — cái gì đếm được, cái gì BLANK

| Quan sát chiến thuật (C4) | Đếm được / đo được | BLANK và vì sao | Hệ quả chiến thuật |
|---|---|---|---|
| Carrier #22 giữ bóng dưới back-pressure, dispossession = 0 | Dispossession = 0 tới frame live cuối 2403.0; chuỗi cận giữ bóng liên tiếp ≥ 25 frame ở 5fps (f5_0001–f5_0026); presser thứ hai trong frame cận = 0 | Tốc độ, quãng đường, khoảng cách presser–carrier (mét) = BLANK (không đo được ở 640×360, góc cận) | Đủ để ghi "thoát press ở mức quan sát", không đủ để ghi "presser cách bao nhiêu mét" hay "carrier chạy nhanh bao nhiêu" |
| Carrier xoay lưng, che bóng, xoay thoát (2400–2401.4) | Số nhịp: che bóng (2400.0–2401.0) → xoay thoát (2401.2–2401.4) → nhịp trống (2401.6–2402.2), đếm bằng frame, không bằng giây tuyệt đối | Góc xoay chính xác (độ) = BLANK; hướng thân chính xác = BLANK (chỉ ghi định tính: lưng về máy quay, rồi xoay thoát) | Đủ để mô tả kỹ thuật giữ bóng, không đủ để đưa vào engine dưới dạng góc xoay số |
| Presser chới với / tụt lại sau (2401.2–2401.8), không lấy được bóng | Tắc bóng thành công quan sát được = 0; dispossession gây ra = 0 | "Presser ngã" tuyệt đối = không ghi (chỉ cúi/gục, không thấy toàn thân chạm đất rõ) | Presser được ghi là "thua nhịp can thiệp" ở mức quan sát, không phải "bị qua người bằng tốc độ" hay "phạm lỗi" |
| Bóng tách khỏi chân carrier ~2402.0–2402.2 rồi rời frame (2402.2–2402.8) | Bóng ở chân carrier lần cuối phân giải rõ ≈ 2402.0–2402.2 (f5_0021); người nhận trong frame = 0; động tác chuyền rõ = 0; động tác sút rõ = 0; tín hiệu trọng tài trong frame = 0 | Cú chạm tách bóng = BLANK (không lọt frame); hướng bóng sau khi rời frame = BLANK; người nhận = BLANK | Không map vào class chuyền hay event kết thúc nào — giữ UNKNOWN |
| Lưng áo "22" đọc chắc ở 7 frame độc lập | 7 frame lưng áo (f5_0011, 0013, 0015, 0016, 0021, 0023, 0026) + quần đùi dạng "22" hỗ trợ (f5_0002, 0003, 0006) | Tên carrier = BLANK (chữ tên trên lưng mờ, không phiên âm); số áo góc rộng 2395–2397 = không đọc được, không gán 22 | Số áo chỉ có giá trị định danh trong chuỗi cận; cấm dùng làm khóa nối sang moment khác |
| Cutaway "KHUSANOV 45" + cận mặt (2403+) | Ghi nhận chữ duy nhất: "KHUSANOV 45" trong cutaway | Mọi mapping từ cutaway sang live state = BLANK (loại ra) | Presser chuỗi cận giữ: số áo không đọc được, tên BLANK |
| Phase của pha này | Không có nhãn phase nào đếm được | Phase cả hai đội = BLANK; tên block City = BLANK; goal-side City = BLANK (cầu môn ngoài frame) | Không ghi cặp state; không gán class theo phase (phase-adjusted class cũng BLANK) |
| Tỉ số, phút trận | Không có | UNKNOWN ở mọi tầng cần game-state (không scorebug, không đồng hồ) | Cấm suy động cơ từ tỉ số giả định; mọi "lý do" chỉ suy từ vị trí/bóng/đối thủ trong frame |
| Shape đội, vị trí x/z | Không có | BLANK toàn bộ (góc cận không thấy shape đội; không có dữ liệu tracking trong hạng mục này) | Không ghi sơ đồ, không ghi vị trí sân chính xác của carrier ngoài "giữa sân" ở góc rộng và "chuỗi cận" ở phần còn lại |

## 2. Mapping vào khung hiện có — góc chiến thuật

| Khung | Áp cho C4 ra sao | Ghi chú chiến thuật |
|---|---|---|
| File 34 — pressing, T2 back-pressure pursuit | 1 episode T2 mới: presser bám sau lưng/bên ≥3 frame cận liên tiếp, dispossession = 0, carrier sống sót, kết cục nhịp = presser beaten (mức quan sát) | Khác T1 (approach rồi lùi về goal-side) và T3 (khép từ goal-side/trong cụm) ở điểm xuất phát của presser: từ phía sau carrier. Không phải T5/T6 (presser thứ hai trong frame cận = 0) |
| File 34 — nguyên nhân trigger | BLANK cho episode này (không có khoảnh khắc trigger quan sát được) | Giống mọi loại pressing ở P2-4: catalog hành vi đếm được, tầng nguyên nhân vẫn BLANK |
| File 55 — shape theo phase | BLANK (phase BLANK, góc cận không thấy shape) | Không gán shape từ một góc cận; không suy shape đội từ một pha 1v1 |
| File 61 — class chuyền | BLANK toàn pha (không có đường chuyền quan sát chắc) | Các ứng viên transition / escape / progression / final-third đều cần hướng + người nhận + vị trí sân — tất cả đều thiếu; phase-adjusted class cũng BLANK vì phase BLANK |
| File 61 — CROSS | Không áp (không có đường chuyền nào, càng không có cross) | Quyết định CROSS = class hay action riêng (CLOSING-pass2 §5 #9) vẫn mở, C4 không đóng góp |
| File 54 — flag success/failed | BLANK toàn pha (không có expectation kèm theo cho carrier hay presser trong pha này) | "Thoát press" và "presser thua nhịp" ở đây là mô tả quan sát, KHÔNG phải cờ file 54 — cờ cần expectation xác lập trước ("đáng lẽ mất bóng / giữ được bóng"), và expectation đó chưa có cho pha này |
| File 62 — doctrine số liệu rác | Số áo 22 qua test "đọc chắc ≥2 frame độc lập" của hạng mục nên được ghi; các frame mờ chỉ tính hỗ trợ | Các thông số không qua test (mét, tốc độ, góc xoay, x/z) giữ BLANK thay vì 0/proxy — đúng doctrine: thiếu = BLANK |
| File 52 — position ≠ role | Carrier #22: position trong frame cận không xác định được chính xác (góc cận), role = back-pressure carrier (làm gì) | Không suy position từ role, không suy role cả trận từ một pha; role ở đây chỉ là role trong pha |
| L0–L7 | L0 (event thô: carry + presser bám) → L1 (episode 1v1) có; L2+ (tính theo phase/tổng hợp) = BLANK vì phase BLANK; L1 (event kết thúc) = BLANK vì outcome UNKNOWN | Một episode 1v1 hoàn chỉnh ở mức hành động nhưng chưa hoàn chỉnh ở mức kết quả — đây chính là điểm khiến pha này không đóng góp được vào mẫu progression hay mẫu thắng bóng |

## 3. Sáu tầng tư duy — tóm tắt chiến thuật cho 2 actor chính

Áp cho 2 actor chính trong pha 1v1. Tầng nào thiếu dữ liệu thì ghi BLANK thay vì suy. (Chi tiết đầy đủ ở file hệ thống `pass3-C4-params.md` §2 và file chính `tactics-pass3-C4.md` §2; dưới đây là bản chiến thuật rút gọn.)

### 3.1 Carrier Liverpool #22

1. **Perception:** presser City sát sau lưng/bên; bóng ở chân; không có presser thứ hai trong frame cận; khoảng trống phía trước không đo được mét.
2. **Game-state:** đội mình giữ bóng; bản thân bị bám sát từ phía sau. Tỉ số UNKNOWN, phút trận UNKNOWN, phase BLANK — không suy thêm.
3. **Style:** giữ bóng bằng thân người dưới áp lực thay vì chuyền vội — mức hành động đơn lẻ; style cả đội = BLANK.
4. **Intent:** giữ bóng sống, không để presser chạm bóng từ phía sau, xoay tạo nhịp trống.
5. **Action:** carry sát chân → che bóng bằng thân → xoay thoát khi presser chới với.
6. **Consequence:** presser tụt lại sau; carrier có nhịp trống 2401.6–2402.2; sau đó bóng tách khỏi chân (cơ chế UNKNOWN) → bước tiếp theo thực tế = UNKNOWN.

### 3.2 Presser City (số áo không đọc được)

1. **Perception:** carrier che bóng bằng thân, bóng ở chân carrier, carrier xoay người.
2. **Game-state:** đội mình không có bóng; mình là người gần bóng nhất trong frame cận; đồng đội kẹp cùng trong frame cận = 0.
3. **Style:** bám sát từ phía sau, chờ sai lầm thay vì lao tắc ngay — mức hành động đơn lẻ.
4. **Intent:** bám đủ gần để carrier không xoay thoải mái, chờ carrier lộ bóng để can thiệp.
5. **Action:** bám sau lưng/bên qua chuỗi cận → can thiệp ở nhịp carrier xoay (2401.2) → không chạm bóng phân giải rõ.
6. **Consequence:** mất thăng bằng, tụt lại sau, dispossession gây ra = 0; bước tiếp theo sau khi tụt lại = BLANK.

## 4. Đề xuất chiến thuật (chưa khóa, chỉ đề xuất, chờ ba duyệt)

Hai đề xuất dưới đây kế thừa từ file hệ thống `pass3-C4-params.md` §3 (B1, B2), diễn đạt lại ở góc chiến thuật; cả hai đều **chưa phải luật đã khóa**:

- **P1 — Ghi "thoát press, outcome UNKNOWN" thay vì ép nhãn.** Khi chỉ có (a) thoát press quan sát được (dispossession = 0 + presser tụt lại sau + carrier còn đứng vững với bóng) mà thiếu (b) outcome cuối phân loại được (cần cú chạm + người nhận/hướng + tín hiệu), thì ghi đúng hai mức đó, không gộp thành một nhãn duy nhất như "chuyền đi" hay "carry tiếp". C4 là ca mẫu cho quy ước này.
- **P2 — Không dùng một episode 1v1 để suy hệ thống pressing hay style đội.** C4 cho thấy City press bằng một người trong frame cận và thua nhịp — nhưng một episode không đủ để kết luận City "press đơn lẻ" hay "press yếu" cả trận, cũng như một pha giữ bóng không đủ để kết luận Liverpool "giữ bóng tốt" cả trận. Mọi suy luận cấp đội từ C4 đều phải dừng ở mức "trong pha này", và cần mẫu nhiều episode mới nâng lên cấp đội.
- **Không có thông số mới nào khác được đề xuất.** Ngoài P1/P2, các quan sát còn lại đều khớp khung hiện có (file 34/55/61, flag 54, file 62). Không bịa thông số cho tốc độ, khoảng cách mét, vị trí x/z, góc xoay, hay nội dung động tác tay của cầu thủ nền khi frame không đo được.

## 5. Lệch seek giữa hai loạt tách — ghi nhận phương pháp (giữ từ file hệ thống)

Loạt f2 và f5 lệch nhau ~0.2–0.5s ở điểm cắt cảnh (f2 cutaway từ danh nghĩa 2403.0, f5 còn 1 frame live ở danh nghĩa 2403.0). Mốc giây danh nghĩa từ fast seek có dung sai ±1–3s; khi hai loạt lệch nhau thì neo bằng chứng vào thứ tự frame, không neo vào một con số giây duy nhất. Không phải hai sự kiện khác nhau. File chiến thuật này vì vậy ghi event theo thứ tự frame và khoảng danh nghĩa, không khẳng định mốc tuyệt đối tới 0.2s.
