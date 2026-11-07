# Chiến thuật pass 3 — C5: Params — mapping quan sát → khung phân tích (góc chiến thuật)

- ☐ Not done — chỉ hạng mục chiến thuật C5, chưa qua LAP-10X, chưa qua audit theo vòng, chưa qua QC độc lập, không ghi green_bug_free.
- Bảng này chỉ map những gì clip này quan sát được (hoặc chứng minh là BLANK) sang các khung được nêu trong lệnh hạng mục. Không bịa định nghĩa khung, không gán số khi không đo được. KHÔNG làm thay phần thông số của chat Hệ thống — mọi tầng tính toán đều BLANK ở đây, phần tính toán thuộc về chat Hệ thống.
- Tỉ số chung cuộc UNKNOWN, phút trận UNKNOWN — mọi mapping liên quan động cơ theo tỉ số đều BLANK.

## 1. Mapping quan sát → file 29–73 / L0–L7 / flag 54 / class 61 / pressing 34 / shape 55 / GK / energy

| Quan sát trong clip | Map tới khung | Trạng thái / Giá trị (góc chiến thuật) |
|---|---|---|
| L1–L3: đỏ dàn cao, xanh nhạt goal-side quanh vòng cấm phải (3676–3694,8) | Shape theo phase (file 55): shape tấn công vs shape phòng thủ goal-side | Ghi được ở mức shape mô tả: đỏ = phía tấn công cầu môn phải, xanh nhạt = phía phòng thủ cầu môn phải. Tên shape chi tiết (đội hình số, độ cao block, 3-2-5 / 2-2-6 / 4-4-2…): BLANK (không đủ cầu thủ trong frame + 360p). Đây là shape, chưa phải phase label đã chốt — phase cần possession, mà possession ở L1–L3 cũng không phân giải chắc ở đa số frame |
| L4: hai đội dàn đều giữa sân, không pressing sprint (3712–3722) | Shape theo phase (file 55) + pressing (file 34) | Shape: midfield spread (cả hai đội, mức mô tả). Pressing: không quan sát được hành vi pressing trong frame 3720,0 → pressing count = BLANK (không phải 0 — ngoài frame có thể có; trong frame không có presser lao ra). Không gán T1/T2/T3 hay bất kỳ loại pressing nào của catalog P2-4 — không có episode nào đủ chuẩn trong cửa sổ |
| Bóng lỏng ở arc 3687,5 (E03) | Class chuyền (file 61) | BLANK — không phân giải được đây là chuyền đang bay hay bóng bật ra sau tranh chấp → không gán class nào (transition / escape / build-up / circulation / progression / final-third đều không đủ bằng chứng). Riêng CROSS (đang chờ ba quyết có phải class chuyền hay action riêng): không có đường đưa bóng cuối nào phân giải được trong cửa sổ nên C5 không đóng góp gì thêm cho quyết này |
| Mọi đường bóng khác trong cửa sổ | Class chuyền (file 61) | BLANK — không có đường chuyền nào phân giải được start/end ở 360p. Lưu ý phân loại theo phase (T1 đã quyết 2026-10-31): chuyền ngang final-third dưới áp lực thì class phase-adjusted = escape — nhưng ở C5 không có đường chuyền nào phân giải được để áp mapping này, nên không áp |
| Mọi event trong cửa sổ | Flag kỳ vọng (file 54) | BLANK toàn bộ — không có event nào kèm kỳ vọng (expectation) đo được trong clip; cờ trần bị cấm nên không tạo flag. Không có cờ success/failed nào cho action nào trong cửa sổ (không có action hoàn chỉnh nào phân giải được outcome so với expectation) |
| Cutaway 3695,0–3711,8 | Luật phase: cutaway loại ra khỏi live state | Áp dụng: live state hai đội trong khoảng cắt = BLANK; cắt broadcast không phải switch; khán đài không suy ra bàn thắng hay lý do phase |
| Thay đổi final-third → giữa sân qua khoảng cắt | Lý do chuyển phase (file 87 §7) | BLANK — không có lý do quan sát được; nhóm lý do tỉ số + thời gian còn lại bị cấm áp dụng (tỉ số/phút trận UNKNOWN; ví dụ 4-0 hiệp hai / 3-0 phút 80 của ba là ví dụ, không phải ngưỡng cứng, và không gán vào trận này) |
| Restart → BUILD-UP trước (luật phase) | Áp dụng cho kickoff ~3630 (trước cửa sổ) | Kế thừa từ vòng 01/P2-2, không xác minh lại trong cửa sổ này (không có restart nào trong 3676–3720). Lưu ý: luật này cho ra BUILD-UP ngay sau restart, nhưng không tự động kéo dài BUILD-UP tới 3720 qua một khoảng cắt 17s không quan sát được — tính liên tục bị cắt đứt thì attribution cũng đứt theo |
| GK xanh lá ở vạch cầu môn phải (L3) | GK | Quan sát: đứng ở vạch cầu môn, không dive, không bóng trong lưới trong các frame 3693,5–3694,8. Dive / cứu thua: BLANK (không có sút nào phân giải được). Không đóng góp gì cho GK save-prob (mẫu vẫn 4 bàn, 0 cứu thua đã chứng minh — phần số liệu thuộc chat Hệ thống) |
| Chạy / thể lực cầu thủ | Energy / thể lực | BLANK — không có đo tốc độ, quãng đường, hay sprint nào đo chắc được từ clip 360p này; không ghi "hiệp 2 yếu" hay bất kỳ nhận xét thể lực nào (phút trận UNKNOWN nên cũng không biết đang ở hiệp nào) |
| L0–L7 (các tầng số liệu) | Tầng số liệu | Clip này chỉ cung cấp đầu vào tầng quan sát thô (vị trí tương đối, lãnh thổ, shape, bóng có/không phân giải được). Mọi tầng tính toán: BLANK — không có event đủ trường (thời gian/phase/đội/cầu thủ/hành động/x/z/kỳ vọng/kết quả) để tính, đặc biệt thiếu carrier tại 3720 và thiếu outcome pha L1–L3. Phần tính toán thuộc chat Hệ thống, không làm thay ở đây |
| File 29–73 nói chung | Các module khác (player DB, team performance, v.v.) | Không có quan sát nào trong cửa sổ này đủ để map sang số liệu cầu thủ/đội cụ thể (không tên, không số áo chắc, không event hoàn chỉnh) → BLANK, không đưa output sim vào DB thật |

## 2. Sáu tầng tư duy (perception → game-state → style → intent → action → consequence)

Game-state ở mọi tầng đều ghi UNKNOWN cho tỉ số + phút trận. Các tầng dưới là đọc tư duy từ shape quan sát được, không phải đọc suy nghĩ thật của cầu thủ.

### 2a. Đỏ dàn cao về cầu môn phải (L1–L3)

1. **Perception:** thấy cầu môn phải, hàng thủ xanh nhạt goal-side, khoảng trống quanh arc/vòng cấm.
2. **Game-state:** đang ở pha tấn công final-third sau triển khai (theo dossier, sau kickoff ~3630); tỉ số UNKNOWN, phút trận UNKNOWN → không suy "đang cần gỡ" hay "đang bảo toàn".
3. **Style:** tấn công có tổ chức, đưa người vào vòng cấm thay vì pressing đối thủ ở giữa sân.
4. **Intent:** tạo đường bóng cuối vào vòng cấm (chuyền/căng ngang/sút — loại BLANK).
5. **Action:** dàn cao + giữ vị trí quanh vòng cấm suốt 3676–3694,8 (quan sát được).
6. **Consequence:** ép xanh nhạt lùi goal-side; outcome cuối pha BLANK (bị cắt ở 3694,8).

### 2b. Xanh nhạt giữ shape goal-side, không lao ra (L1–L3)

1. **Perception:** thấy đỏ dàn cao, cầu môn sau lưng, GK ở vạch cầu môn.
2. **Game-state:** đang phòng thủ cầu môn phải trước pha final-third của đỏ; tỉ số/phút trận UNKNOWN.
3. **Style:** phòng thủ shape, không pressing mạo hiểm khi đã lùi sâu (mô tả shape, không phải tên block).
4. **Intent:** giữ cầu môn được che chắn, chờ bóng lỏng / chuyền hỏng.
5. **Action:** giữ vị trí goal-side trong/vanh vòng cấm, một cầu thủ tư thế thấp gần bóng lỏng ở 3687,5.
6. **Consequence:** không để đỏ có duel trống trước cầu môn trong các frame quan sát được; pha có bị phá hay không = BLANK (bị cắt).

### 2c. Hai đội dàn đều giữa sân, không duel sát người (L4, chốt 3720,0)

1. **Perception:** thấy vòng tròn giữa sân, không cầu môn, không vòng cấm, đối thủ cách vài mét.
2. **Game-state:** open play giữa sân; đội cầm bóng = BLANK (bóng không phân giải chắc); tỉ số UNKNOWN, phút trận UNKNOWN → cấm suy "đang dẫn nên control" hay "đang thua nên vội".
3. **Style:** không suy được style riêng cho đội nào vì possession BLANK — chỉ ghi được style chung của lát: giữ cự ly, không pressing sprint.
4. **Intent:** (đội cầm bóng, nếu xác định được) triển khai từ giữa sân — hiện tại là giả thuyết theo dossier, không phải intent quan sát được.
5. **Action:** dàn đều, giữ khoảng cách, không lao vào tranh chấp trong frame 3720,0.
6. **Consequence:** state giữa sân giữ nguyên qua 3720,0 tới ít nhất 3722,0; không có final-third entry, không có restart, không có switch quan sát được trong lát này.

## 3. Bài học đo lường của hạng mục này (góc chiến thuật)

- Ở 360p, "bóng không phân giải được" là kết quả đo lường hợp lệ, không phải lỗi đọc — nó đủ để chặn nhãn possession-phase (BUILD-UP) ở mức frame-proven, nhưng không đủ để chặn nhãn lãnh thổ (giữa sân vs final-third), vì lãnh thổ đọc được từ vạch sân và cầu môn trong frame, không cần thấy bóng. Phân biệt hai mức này là điểm mấu chốt để ba quyết nhãn 3720: chấp nhận dossier về possession thì chốt BUILD-UP; không chấp nhận thì giữ 3720 là "midfield phase, carrier BLANK".
- **Bài học riêng cho phía chiến thuật:** ngưỡng "vùng bóng + hướng di chuyển ở mức trung bình" từng dùng ở tactics pass 2 chỉ làm việc khi live liên tục nối các đoạn. Khi một cutaway 17s cắt đúng chỗ cần nối (như C5), vùng bóng sau cắt không kế thừa được attribution trước cắt — ngưỡng chiến thuật cũng phải trả về BLANK cho possession, giống phía hệ thống. Đây là trường hợp ngưỡng hai bên hội tụ về cùng một BLANK, dù vì lý do khác nhau một phần (hệ thống: bóng không phân giải; chiến thuật: tính liên tục bị cắt đứt + bóng không phân giải).
- **Cần thêm để đóng hoàn toàn (cho ba quyết có làm tiếp không):** (a) frame 3720 ở độ phân giải cao hơn hoặc nguồn khác phân giải được người cầm bóng (trích lại cùng video 360p, kể cả 5fps quanh 3719–3721 đã có, vẫn không phân giải được bóng → cần nguồn khác); (b) timeline trận đấu có mốc restart/outcome của pha L1–L3 để chốt lý do switch S3; (c) nguồn ghi chú gốc của nhãn PROGRESSION tại 3720 để kiểm tra có phải ghi nhầm mốc từ L1–L3 hay không (xem `tactics-pass3-C5.md` §4).
- **Không đưa vào DB thật:** mọi output của hạng mục này là bằng chứng clip + đọc chiến thuật, không phải số liệu tracking thật; không ghi đè dữ liệu vòng 01 hay P2-2; không sửa dossier (việc sửa dossier thuộc về ba).
