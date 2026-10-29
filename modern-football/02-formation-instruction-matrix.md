# Formation / Instruction Matrix — khung, chưa điền số liệu

Mục đích: trả lời câu 1 của ba bằng một bảng duy nhất, để Gate 0 điền từng
ô và đánh dấu ☐ -> ☑ khi có fixture test. Không ô nào được điền bằng số
liệu bịa, không ô nào được ghi là "theo FM" nếu không có nguồn công bố.

## Cách đọc matrix

Mỗi ô = (formation, in/out possession, zone, phase, role, duty, class).
- Formation: sơ đồ xuất phát, ví dụ 4-4-2, 4-3-3, 4-2-3-1, 5-3-2, 3-5-2,
  3-4-3, 4-1-4-1, 5-4-1. Mỗi formation có 2 shape: khi có bóng và khi không
  bóng. Shape thực tế đo bằng team shape (file 05), không phải sơ đồ giấy.
- Zone: third (defensive / middle / final) x kênh (trái / half-space trái /
  trung tâm / half-space phải / phải) x vị trí bóng (Zone 14 và các vùng
  đặc biệt khác ghi riêng).
- Phase: xem file 03.
- Role: GK, CB, FB, WB, DM, CM, AM, Winger, ST và các role đặc biệt
  (Pressing Forward, Ball-Playing Defender, Inverted Wing-Back, Libero,
  False Nine, Raumdeuter — chỉ dùng khi đã định nghĩa hành vi, không chỉ
  đặt tên).
- Duty: defend / support / attack và biến thể theo role (ghi rõ hành vi
  khác nhau, không chỉ đổi tên).
- Class (chờ ba chốt lớp chính — dùng cả 3 lớp cho tới khi chốt):
  (a) nhóm vị trí: thủ môn / hậu vệ / tiền vệ / tiền đạo;
  (b) nhóm thuộc tính: kỹ thuật / tư duy / thể chất / thủ môn;
  (c) profile cầu thủ: theo dữ liệu .fmf sau khi parse xong ở Gate 0.

## Matrix 1 — Formation x shape

| Formation | Shape có bóng | Shape không bóng | Block height | Width | Compactness | Trạng thái |
|---|---|---|---|---|---|---|
| 4-4-2 | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ Not done |
| 4-3-3 | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ Not done |
| 4-2-3-1 | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ Not done |
| 5-3-2 | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ Not done |
| 3-5-2 | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ Not done |
| 3-4-3 | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ Not done |
| 4-1-4-1 | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ Not done |
| 5-4-1 | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ Not done |

Mỗi ô shape khi điền phải ghi: tọa độ tương đối theo zone bóng, defensive
line height, team length, và fixture test chứng minh shape đó xuất hiện
trong sim (không chỉ vẽ trên giấy).

## Matrix 2 — Role x duty x hành vi theo phase

Mẫu cho mỗi role (lặp lại cho từng role, không gộp chung):

| Role | Duty | Build-up | Progression | Final third | High press | Mid block | Low block | Transition | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|
| Pressing Forward | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ Not done |
| Ball-Playing Defender | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ Not done |
| Inverted Wing-Back | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ Not done |
| Winger | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ Not done |
| DM / CM / AM / ST / GK / CB / FB / WB | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ Not done |

Mỗi ô hành vi khi điền phải ghi: trigger, vị trí mục tiêu, góc tiếp cận,
người cần cover, điều kiện bỏ nhiệm vụ để cover/intercept, và test
chứng minh hành vi khác nhau giữa các duty (không chỉ khác tên).

## Matrix 3 — Team instruction theo zone và phase

Nhóm instruction (tên nhóm đã có trong spec, giá trị Sakura điền ở Gate 0):
build-up, progression, width, tempo/risk, press, defensive line, cover,
transition, set-piece. Mỗi nhóm x (zone, phase) là một ô, ghi tham số
Sakura (có version), không ghi tham số FM nếu không có nguồn.

## Quy tắc điền

1. Một ô chỉ chuyển sang ☑ Done khi có: tham số + fixture test + replay
   chứng minh hành vi + decision trace mẫu.
2. Role chỉ là nhãn thì chưa đủ: role phải phản ứng khác trong từng pha và
   từng vùng sân, nếu không thì xóa role đó khỏi catalog.
3. Không suy diễn "cầu thủ lười" từ một ô lệch: kiểm tra decision trace
   trước (file 04, nhóm nguyên nhân).
