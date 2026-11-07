# Pass 3 — C5: Params — mapping quan sát → khung phân tích

- Bảng này chỉ map những gì clip này quan sát được (hoặc chứng minh là BLANK) sang các khung
  được nêu trong lệnh hạng mục. Không bịa định nghĩa khung, không gán số khi không đo được.
- Tỉ số chung cuộc UNKNOWN, phút trận UNKNOWN — mọi mapping liên quan động cơ theo tỉ số đều BLANK.

## 1. Mapping quan sát → file 29–73 / L0–L7 / flag 54 / class 61 / pressing 34 / shape 55 / GK / energy

| Quan sát trong clip | Map tới khung | Trạng thái / Giá trị |
|---|---|---|
| L1–L3: đỏ dàn cao, xanh nhạt goal-side quanh vòng cấm phải (3676–3694,8) | Shape theo phase (file 55): shape tấn công vs shape phòng thủ goal-side | Ghi được ở mức shape: đỏ = phía tấn công cầu môn phải, xanh nhạt = phía phòng thủ cầu môn phải. Tên shape chi tiết (đội hình số, độ cao block): BLANK (không đủ cầu thủ trong frame + 360p) |
| L4: hai đội dàn đều giữa sân, không pressing sprint (3712–3722) | Shape theo phase (file 55) + pressing (file 34) | Shape: midfield spread (cả hai đội). Pressing: không quan sát được hành vi pressing trong frame 3720,0 → pressing count = BLANK (không phải 0 — ngoài frame có thể có; trong frame không có presser lao ra) |
| Bóng lỏng ở arc 3687,5 (E03) | Class chuyền (file 61) | BLANK — không phân giải được đây là chuyền đang bay hay bóng bật ra sau tranh chấp → không gán class nào (transition / escape / build-up / circulation / progression / final-third đều không đủ bằng chứng) |
| Mọi đường bóng khác trong cửa sổ | Class chuyền (file 61) | BLANK — không có đường chuyền nào phân giải được start/end ở 360p |
| Mọi event trong cửa sổ | Flag kỳ vọng (file 54) | BLANK toàn bộ — không có event nào kèm kỳ vọng (expectation) đo được trong clip; cờ trần bị cấm nên không tạo flag |
| Cutaway 3695,0–3711,8 | Luật phase: cutaway loại ra khỏi live state | Áp dụng: live state hai đội trong khoảng cắt = BLANK; cắt broadcast không phải switch |
| Thay đổi final-third → giữa sân qua khoảng cắt | Lý do chuyển phase (file 87 §7) | BLANK — không có lý do quan sát được; nhóm lý do tỉ số + thời gian còn lại bị cấm áp dụng (tỉ số/phút trận UNKNOWN) |
| Restart → BUILD-UP trước (luật phase) | Áp dụng cho kickoff ~3630 (trước cửa sổ) | Kế thừa từ vòng 01/P2-2, không xác minh lại trong cửa sổ này (không có restart nào trong 3676–3720) |
| GK xanh lá ở vạch cầu môn phải (L3) | GK | Quan sát: đứng ở vạch cầu môn, không dive, không bóng trong lưới trong các frame 3693,5–3694,8. Dive / cứu thua: BLANK (không có sút nào phân giải được) |
| Chạy / thể lực cầu thủ | Energy / thể lực | BLANK — không có đo tốc độ, quãng đường, hay sprint nào đo chắc được từ clip 360p này; không ghi "hiệp 2 yếu" hay bất kỳ nhận xét thể lực nào (phút trận UNKNOWN nên cũng không biết đang ở hiệp nào) |
| L0–L7 (các tầng số liệu) | Tầng số liệu | Clip này chỉ cung cấp đầu vào tầng quan sát thô (vị trí tương đối, lãnh thổ, shape, bóng có/không phân giải được). Mọi tầng tính toán (xG, xPts, chỉ số đội, v.v.): BLANK — không có event đủ trường (thời gian/phase/đội/cầu thủ/hành động/x/z/kỳ vọng/kết quả) để tính, đặc biệt thiếu carrier tại 3720 và thiếu outcome pha L1–L3 |
| File 29–73 nói chung | Các module khác (player DB, team performance, v.v.) | Không có quan sát nào trong cửa sổ này đủ để map sang số liệu cầu thủ/đội cụ thể (không tên, không số áo chắc, không event hoàn chỉnh) → BLANK, không đưa output sim vào DB thật |

## 2. Sáu tầng tư duy (perception → game-state → style → intent → action → consequence)

Áp cho 3 hành động/shape chính. Game-state ở mọi tầng đều ghi UNKNOWN cho tỉ số + phút trận.

### 2a. Đỏ dàn cao về cầu môn phải (L1–L3)

1. **Perception:** thấy cầu môn phải, hàng thủ xanh nhạt goal-side, khoảng trống quanh arc/vòng cấm.
2. **Game-state:** đang ở pha tấn công final-third sau triển khai (theo dossier, sau kickoff ~3630);
   tỉ số UNKNOWN, phút trận UNKNOWN → không suy "đang cần gỡ" hay "đang bảo toàn".
3. **Style:** tấn công có tổ chức, đưa người vào vòng cấm thay vì pressing đối thủ ở giữa sân.
4. **Intent:** tạo đường bóng cuối vào vòng cấm (chuyền/căng ngang/sút — loại BLANK).
5. **Action:** dàn cao + giữ vị trí quanh vòng cấm suốt 3676–3694,8 (quan sát được).
6. **Consequence:** ép xanh nhạt lùi goal-side; outcome cuối pha BLANK (bị cắt ở 3694,8).

### 2b. Xanh nhạt giữ shape goal-side, không lao ra (L1–L3)

1. **Perception:** thấy đỏ dàn cao, cầu môn sau lưng, GK ở vạch cầu môn.
2. **Game-state:** đang phòng thủ cầu môn phải trước pha final-third của đỏ; tỉ số/phút trận UNKNOWN.
3. **Style:** phòng thủ shape, không pressing mạo hiểm khi đã lùi sâu.
4. **Intent:** giữ cầu môn được che chắn, chờ bóng lỏng / chuyền hỏng.
5. **Action:** giữ vị trí goal-side trong/vanh vòng cấm, một cầu thủ tư thế thấp gần bóng lỏng ở 3687,5.
6. **Consequence:** không để đỏ có duel trống trước cầu môn trong các frame quan sát được;
   pha có bị phá hay không = BLANK (bị cắt).

### 2c. Hai đội dàn đều giữa sân, không duel sát người (L4, chốt 3720,0)

1. **Perception:** thấy vòng tròn giữa sân, không cầu môn, không vòng cấm, đối thủ cách vài mét.
2. **Game-state:** open play giữa sân; đội cầm bóng = BLANK (bóng không phân giải chắc);
   tỉ số UNKNOWN, phút trận UNKNOWN → cấm suy "đang dẫn nên control" hay "đang thua nên vội".
3. **Style:** không suy được style riêng cho đội nào vì possession BLANK — chỉ ghi được style
   chung của lát: giữ cự ly, không pressing sprint.
4. **Intent:** (đội cầm bóng, nếu xác định được) triển khai từ giữa sân — hiện tại là giả thuyết
   theo dossier, không phải intent quan sát được.
5. **Action:** dàn đều, giữ khoảng cách, không lao vào tranh chấp trong frame 3720,0.
6. **Consequence:** state giữa sân giữ nguyên qua 3720,0 tới ít nhất 3722,0; không có final-third
   entry, không có restart, không có switch quan sát được trong lát này.

## 3. § Bổ sung

- **Bài học đo lường của hạng mục này:** ở 360p, "bóng không phân giải được" là kết quả đo lường
  hợp lệ, không phải lỗi đọc — nó đủ để chặn nhãn possession-phase (BUILD-UP) ở mức frame-proven,
  nhưng không đủ để chặn nhãn lãnh thổ (giữa sân vs final-third), vì lãnh thổ đọc được từ vạch sân
  và cầu môn trong frame, không cần thấy bóng. Phân biệt hai mức này là điểm mấu chốt để ba quyết
  nhãn 3720: chấp nhận dossier về possession thì chốt BUILD-UP; không chấp nhận thì giữ 3720 là
  "midfield phase, carrier BLANK".
- **Cần thêm để đóng hoàn toàn (cho ba quyết có làm tiếp không):** (a) frame 3720 ở độ phân giải
  cao hơn hoặc clip 5fps quanh 3719–3721 đã có nhưng vẫn không phân giải được bóng → cần nguồn
  khác (không phải trích lại cùng video 360p); (b) timeline trận đấu có mốc restart/outcome của
  pha L1–L3 để chốt lý do switch S3; (c) nguồn ghi chú gốc của nhãn PROGRESSION tại 3720 để kiểm
  tra có phải ghi nhầm mốc từ L1–L3 hay không.
- **Không đưa vào DB thật:** mọi output của hạng mục này là bằng chứng clip, không phải số liệu
  tracking thật; không ghi đè dữ liệu vòng 01 hay P2-2.
