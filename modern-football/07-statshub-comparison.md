# StatsHub — đối chiếu với dữ liệu hiện tại của Sakura

Ngày đọc: 2026-10-29. Nguồn: trang Football Stats Explained của StatsHub.
Cách đọc: trình duyệt mở đủ các mục accordion trên một trang duy nhất,
theo nhịp độ bình thường, không đăng nhập, không thanh toán, không tải
database cầu thủ. Vì vậy phần này đối chiếu ĐỊNH NGHĨA stat, không phải
đối chiếu từng dòng dữ liệu cầu thủ — dữ liệu cầu thủ của StatsHub chưa
được tải, và dữ liệu .fmf của Sakura cũng chưa parse xong ở Gate 0, nên
chưa thể so row-to-row. Ai nói đã so row-to-row ở bước này là nói sai.

## Kết quả đọc — tóm tắt, không chép nội dung gốc

- Trang ghi là dựa trên định nghĩa Opta, và ghi rõ mọi định nghĩa lấy từ
  tài liệu Opta. Link nguồn: trang stats-explained của StatsHub (xem file
  sources.md để lấy URL đầy đủ).
- Trang quảng cáo "60+ Football Stats", nhưng khi mở thật chỉ thấy 39 mục
  accordion. Con số 39 là số đếm được, không phải số quảng cáo. Chênh lệch
  này ghi lại để không ai trích dẫn "60+" như số đã kiểm chứng.
- Toàn bộ guide nằm trên một trang duy nhất, không có trang riêng cho từng
  stat. Phần FAQ cuối trang chưa mở đọc, không thuộc phạm vi lần này.

## Danh sách 39 stat theo nhóm (chỉ tên stat, không chép định nghĩa gốc)

- Goals & Shots (10): Goal, Shot On Target, Shot Off Target, Blocked Shot,
  Shot Conversion, Shooting Accuracy, Big Chances, Expected Goals (xG),
  Goal/Shot Location, Pattern of Play.
- Passing & Assists (6): Goal Assist, Fantasy Assist, Pass, Pass Completion,
  Cross, Expected Assists (xA).
- Sequences & Possession (2): Possessions, Direct Attacks.
- Ball Control & Movement (5): Touches, Touch/Unsuccessful Touch,
  Dribble/Take-on, Carry, Progressive Carries.
- Defending (5): Tackle, Missed Tackle, Interception, Block, PPDA.
- Duels & Physical (2): Tackle – Unsuccessful Take-on/Dispossessed,
  Successful Take-on – Challenge Lost.
- Fouls & Discipline (5): Foul Won, Foul Conceded, Foul Won/Conceded,
  Penalty – Won/Conceded/Taken, Cards.
- Set Pieces (2): Corner – Won/Lost/Taken, Offside.
- Miscellaneous (2): Hit Woodwork, Error Leading to Goal/Shot.

## Đối chiếu với dữ liệu hiện tại của Sakura

Dữ liệu hiện tại của Sakura (từ PLAN, chưa parse .fmf):
- 20 trường cầu thủ/trận: player_id, match_id, minutes, passes,
  pass_completion, key_passes, shots, shots_on_target, xG, xA, tackles,
  interceptions, pressures, successful_presses, regains, distance_covered,
  sprints, duels_won, aerials_won, rating.
- Metric spec §8.2: pressing distance, approach angle, pressing
  coordination, regain time, line compactness/spacing, space exposure,
  role compliance, chance quality/xG, PPDA-like, match outcomes.

### Trùng khớp (đã có, chỉ cần chốt định nghĩa Sakura theo Opta hay không)

- Shots, shots on target, xG, xA, passes, pass completion, tackles,
  interceptions, PPDA-like — Sakura đã có tên trường, nhưng định nghĩa
  Sakura chưa chốt bằng văn bản cho từng trường (ví dụ: sút bị chặn tính
  vào đâu, tạt bóng có tính vào pass completion không, PPDA-like đếm vùng
  nào). StatsHub/Opta cho khung định nghĩa để Gate 0 chốt, không phải để
  copy nguyên văn định nghĩa vào code mà không ghi nguồn.
- Pressures / successful_presses của Sakura gần với khái niệm pressure
  trong EFI và PPDA, nhưng chưa có định nghĩa moderate/heavy theo khoảng
  cách/góc/số người như EFI đã nêu.

### Thiếu trong dữ liệu hiện tại (StatsHub có, Sakura chưa có trường)

- Shot Off Target, Blocked Shot, Shot Conversion, Shooting Accuracy,
  Big Chances, Goal/Shot Location, Pattern of Play.
- Goal Assist vs Fantasy Assist (phân biệt assist truyền thống và assist
  mở rộng), Cross (riêng khỏi Pass).
- Possessions, Direct Attacks (chuỗi kiểm soát và tấn công trực tiếp).
- Touches, Unsuccessful Touch, Dribble/Take-on chi tiết, Carry,
  Progressive Carries (Sakura có duels_won chung chung, chưa tách các
  loại này).
- Missed Tackle, Block (chặn sút, khác với Block trong team shape),
  Challenge Lost, Dispossessed.
- Foul Won/Conceded, Penalty Won/Conceded/Taken, Cards, Corner
  Won/Lost/Taken, Offside, Hit Woodwork, Error Leading to Goal/Shot.
- Aerials: Sakura có aerials_won, nhưng chưa có aerial lost / challenge
  lost tương ứng để đối chiếu.

### Sakura có, StatsHub guide này không nhấn mạnh

- Pressing distance/angle, line compactness, space exposure, role
  compliance, team shape, line breaks, receptions behind lines, final
  third entries theo kênh — đây là metric chiến thuật của Sakura/EFI,
  không phải stat event cơ bản của Opta guide. Hai hệ metric này bổ sung
  cho nhau, không thay thế nhau: Opta guide cho event definition chuẩn,
  Sakura/EFI cho tactical metric.

## Kết luận đối chiếu

- ☐ Not done — Chưa đủ để chốt schema dữ liệu cuối cùng. Gate 0 phải làm:
  (1) chốt định nghĩa cho từng trường Sakura, ghi rõ theo Opta hay theo
  Sakura, có version; (2) thêm các trường thiếu ở trên vào schema, hoặc
  ghi rõ lý do không thêm; (3) parse .fmf xong mới so row-to-row được.
- Không tải database cầu thủ StatsHub ở bước này, vì đó là dữ liệu lớn,
  cần kiểm tra điều khoản sử dụng và API trước khi tải hàng loạt. Nếu ba
  muốn tải dữ liệu cầu thủ/đội thật, đó là một việc riêng, cần ba chốt
  phạm vi (giải nào, mùa nào, bao nhiêu cầu thủ) trước.
