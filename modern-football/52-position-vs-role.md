# Position khác Role — hai trục độc lập, không phải loại con

Ngày: 2026-10-30. Code: `player-database/roles.ts` +
`roles-demo.ts` (đã chạy). Cycle:
`cycles/cycle-roles-2026-10-30/CYCLE.md`.
Trạng thái: đã qua QC độc lập 2 vòng (vòng 1 FAIL vì B1 câu
chuyện bản cũ + hàm cũ không còn trong code → đã sửa → vòng 2
PASS cho 5 điểm sửa; quan sát không chặn duy nhất là shots mean
0.693 làm tròn thành 0.70, đã ghi chú). Chưa đủ LAP-10X nên
chưa ghi green_bug_free.

## Ba sửa thiết kế của con — và ba đúng

Bản đầu con định tách "archetype" như loại con của vị trí: CDM
chia thành CDM-kiểu-Baleba, CDM-kiểu-Mainoo. Ba sửa: position
là khác, role là khác. Đúng như vậy, và sửa này thay đổi cả
kiến trúc:

- **Position = ĐỨNG Ở ĐÂU.** Slot không gian trong đội hình:
  DM, MC, AMC, DC... FM đo bằng natural_positions + proficiency
  từng vị trí (Baleba dm 20, Mainoo dm 19, Ugarte dm 18 — cả ba
  đều đứng được ở DM).
- **Role = LÀM GÌ.** Nhiệm vụ hành vi khi đá ở slot đó: Anchor,
  Ball Winning Midfielder, Deep Lying Playmaker, Box to Box,
  Regista... FM có sẵn hệ role này, mỗi role kèm bộ chỉ thị
  (pressing, dâng cao, giữ vị trí, chuyền mạo hiểm...).
- **Ví dụ của ba, nói đúng bản chất:** position CDM nhưng role
  box-to-box. Cùng một slot DM, cầu thủ mang role BBM sẽ chạy
  hai đầu sân, lên box muộn dứt điểm, tranh chấp cả hai 1/3 sân
  — profile hoàn toàn khác một DM mang role DLP đứng điều tiết
  ở tuyến dưới, dù cả hai cùng "đá CDM" trên sơ đồ.

Hệ quả: "based stats của CDM" là base của POSITION (chung cho
mọi người đứng DM), còn "boost vài metric khác" là của ROLE
(riêng từng nhiệm vụ). Công thức kỳ vọng của một cầu thủ:

**expected = position base + role boost**

Và delta quan sát được tách thành hai phần:

**delta quan sát = role boost (kỳ vọng sẵn theo role) + residual**

Chỉ phần residual mới được dùng để kết luận cầu thủ giỏi lên
hay kém đi. So delta với position base mà không trừ role boost
thì sẽ khen nhầm cầu thủ chỉ vì role của anh ta vốn boost sẵn
metric đó — đúng lỗi L6 v1. L6 v2 vì vậy phải là percentile
trong pool **Position × Role**, không phải pool position thô.

## CDM base — của POSITION, n=107

Pool: proficiency dm ≥15, ≥450 phút, FM 2025. Trung bình:
tackles 0.95/90, interceptions 2.12/90, defensive actions
4.01/90, pressures 4.94/90 (thành công 25.5%), progressive
4.85/90, pass accuracy 91.3%, key 0.93/90, distance 9.71
km/90, aerial thắng 50.8%, phạm lỗi 0.63/90, possession net
+2.73/90. Attributes: tackling 13.3, positioning 13.3,
anticipation 13.7, passing 14.0, vision 13.3, stamina 14.7,
strength 12.7, teamwork 15.0, work rate 15.2, first touch
13.7, technique 13.8, composure 13.9, marking 11.9.

## Case study — cùng đứng DM, ba role khác nhau

### Baleba — position DM, role BWM (Ball Winning Midfielder)

Delta vs CDM base: tackles +42%, pressing thành công +52%,
aerial +23%, progressive +45%, possession net +219%, key
−22%. Attributes: strength +3.3, pace +2.1, tackling +1.7.
Traits: dives_into_tackles, gets_forward_whenever_possible,
runs_with_ball_through_centre. Affinity: BWM 76.9, BBM 67.4
thứ hai (kẻ phá bóng nhưng cũng chở bóng — blend BWM+BBM),
Anchor 52.1, DLP 51.9.

### Mainoo — position DM/MC, role DLP (Deep Lying Playmaker)

Delta vs CDM base: progressive +45%, defensive actions +34%,
interceptions +24%, phạm lỗi −60%, possession net +193%,
pass accuracy 93.0%, key +10%. Attributes: first touch +2.3,
technique +2.2, composure +2.1, passing +2.0, tackling −0.3.
Traits: comes_deep_to_get_ball, tries_killer_balls_often.
Affinity: DLP 79.4, BBM 62.9 thứ hai (kiến thiết có máy chạy),
Anchor 47.7, BWM 39.9.

### Ugarte — position DM, role BWM thuần

Delta vs CDM base: tackles +34%, interceptions +26%,
defensive actions +26%, pressing thành công +22%, progressive
−12%, key −62%, phạm lỗi +84%. Attributes: tackling +4.7,
anticipation +2.3, marking +2.1, composure −3.9, passing −2.0.
Traits: dives_into_tackles. Affinity: BWM 76.4, Anchor 65.2
thứ hai, BBM 56.4, DLP 21.3 (thấp nhất — đúng: không phải
kiến thiết).

### Ví dụ cấu trúc — position DM, role BBM (không gắn cầu thủ cụ thể)

Boost kỳ vọng của BBM từ DM: stamina, distance, sprints,
shots/90 (lên box muộn), defensive actions cả hai đầu,
progressive. Khác BWM ở chỗ BBM dâng cao và dứt điểm thay vì
chỉ phá bóng; khác DLP ở chỗ BBM chạy và tranh chấp thay vì
đứng điều tiết. Cell này trong lưới Position × Role hiện chưa
có ví dụ cầu thủ làm việc nào được xác minh — con không gắn
tên bừa, để trống chờ dữ liệu hoặc ba chỉ định.

## Bài học kỹ thuật — bản suy role đầu tiên đã sai, và vì sao
(đã sửa theo QC vòng 1 — bản kể đầu tiên ghi sai cơ chế)

Bản suy role đầu tiên chấm điểm bằng trung bình delta % của
các metric boost. Nó sai theo hai cách, cả hai đều tái tạo
được bằng số, không phải kể lại bằng lời:

1. **Loại lặng lẽ khi thiếu base.** CDM_BASE ban đầu thiếu
   sprints và shots nên hai boost của BBM không có base đã bị
   loại khỏi phép tính mà không báo. Kết quả: BBM của Mainoo
   chỉ tính trên 4/6 boost và đạt 25.4, vượt DLP 18.2 tính đủ
   6 boost — Mainoo bị suy thành BBM vì mẫu số không bằng
   nhau, không phải vì Mainoo giống BBM hơn.
2. **Trộn thang đo.** Ngay cả khi base đầy đủ (sprints 10.30,
   shots 0.70 — làm tròn từ 0.693), cùng phương pháp đó vẫn lật Baleba thành BBM
   (khoảng 26) trên BWM 23.7, vì rate metric nhảy % lớn
   (progressive +45%) lấn attribute (passing +2 điểm = +14%).
   Tức phương pháp sai cả khi dữ liệu đủ, không chỉ khi thiếu.

Bản sửa chấm bằng **percentile trong pool position**: percentile
không có đơn vị nên không thang đo nào lấn thang nào, và mọi
boost đều có mẫu số là pool đầy đủ. Kết quả sửa: Baleba BWM
76.9, Mainoo DLP 79.4, Ugarte BWM 76.4 — khớp cả ba với traits
và attributes. Hàm cũ KHÔNG còn trong code — chỉ còn ghi chú
bài học này trong code, không có code cũ để đối chiếu, và file
này ghi rõ như vậy thay vì nói quá là "giữ lại code cũ".

## Giới hạn phải ghi rõ

1. **Role suy ra từ số là provisional.** Role thật là chỉ thị
   của HLV từng trận; một cầu thủ có thể đá BWM trận này, DLP
   trận khác. Affinity ở đây là xu hướng qua một mùa, không
   phải căn cước vĩnh viễn của cầu thủ.
2. **Duty chưa mô hình hóa.** FM mỗi role còn có duty
   (defend/support/attack) làm thay đổi boost — ví dụ BWM
   defend khác BWM support. Duty là tầng tiếp theo, chưa build.
3. **L6 v2 và phần tách residual chưa build.** Percentile
   trong pool Position × Role cần đủ cầu thủ mỗi cell; cell
   DM×BBM hiện chưa có mẫu làm việc. Và công thức tách delta
   thành role boost + residual hiện mới là thiết kế trong file
   này — demo chỉ in delta tổng và affinity, chưa tính residual
   cho cầu thủ nào.
4. **Role thay đổi theo trận.** Vì vậy data engine sau này
   phải nhận role theo từng trận (từ HLV hoặc suy luận
   per-match), không gắn role cố định vào hồ sơ cầu thủ.
