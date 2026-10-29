# Đối chiếu sâu với StatsHub — vì sao plan cũ còn nông, và cách đối chiếu đúng

Ngày: 2026-10-29. Trạng thái: bản đối chiếu sâu v2, vẫn CHƯA phê duyệt,
CHƯA code. File số liệu đi kèm:
`statshub-comparison-data.csv` (47 dòng: 39 stat StatsHub + 8 metric
chiến thuật Sakura), mỗi dòng có: nhóm, tên stat, trường Sakura, trạng
thái, đơn vị, input cần có, edge case tóm tắt, khác biệt với Sakura,
fixture cần làm, và nguồn tham chiếu. Bảng trong file này là bản đọc của
file CSV đó, không phải bảng viết tay riêng lẻ — nếu CSV và bảng này
lệch nhau thì CSV là chuẩn để sửa.

## 1. Vì sao plan cũ còn nông — con nhận thẳng

Plan cải thiện trước đó chỉ làm được 3 việc nông:
1. Liệt kê tên 39 stat theo nhóm.
2. Nói chung chung "Sakura đã có / thiếu" ở mức nhóm.
3. Chưa có file số liệu từng đầu thông tin, chưa có edge case từng stat,
   chưa có cách so từng dòng dữ liệu.

Theo luật nhà ba đặt 2026-10-10, mọi đối chiếu phải có file số liệu +
bảng + tài liệu tham chiếu chi tiết tới từng đầu thông tin. Bản cũ vi
phạm chính luật đó ở mức độ chi tiết, dù ý định đúng. Bản này sửa đúng
điểm đó: mỗi stat là một dòng dữ liệu, không còn đối chiếu ở mức nhóm
chung chung.

## 2. Cách đối chiếu đúng — 5 lớp, không chỉ so tên

Một stat chỉ được coi là "đã đối chiếu" khi qua đủ 5 lớp:

### Lớp 1 — Tên và nhóm
Tên stat có khớp với trường Sakura không, hay chỉ nghe giống nhau?
Ví dụ: "Block" trong StatsHub là hậu vệ chặn cú sút, khác hoàn toàn
"Block" trong team shape của Sakura là khối phòng ngự (high/mid/low
block). So tên mà không so định nghĩa sẽ gộp nhầm 2 khái niệm này.

### Lớp 2 — Định nghĩa và input
Stat cần input gì mới tính được? Ví dụ: Pass Completion cần biết đường
chuyền nào bị loại (thường loại tạt bóng), chuyền thành công là bóng tới
thẳng đồng đội mà đối thủ không chạm. Nếu Sakura không ghi input và loại
trừ, thì 2 hệ tính ra 2 con số khác nhau dù cùng tên.

### Lớp 3 — Edge case (đây là lớp plan cũ thiếu nhiều nhất)
Mỗi stat có các trường hợp biên làm thay đổi kết quả đếm. File CSV ghi
edge case tóm tắt cho từng stat, ví dụ:
- Sút chạm xà/cột mà không vào lưới: vẫn là off target, không phải on target.
- Phá bóng ngay trên vạch cầu môn: tính là on target, không phải blocked.
- Sút bị chặn: không tính là off target.
- Kiến tạo: không có assist cho bàn phản lưới, đá phạt trực tiếp, phạt
  góc trực tiếp (trừ trường hợp đá penalty chuyền).
- PPDA: vùng tính và danh sách hành động phòng ngự được đếm phải giống
  nhau, nếu không thì chỉ được gọi là PPDA-like, không được so trực tiếp
  với PPDA của nhà cung cấp — spec §8.2 đã cảnh báo đúng điểm này.
- Foul: việt vị không tính là foul; trọng tài cho lợi thế rồi phạt thẻ
  sau mà không có quả đá phạt thì không cộng foul.
- Corner won/lost và corner taken có thể khác nhau vì tiêu chí thu thập
  khác nhau, không được ép bằng nhau.
- Hit woodwork: một cú sút chạm khung nhiều lần chỉ tính một lần, và
  chỉ thu thập cho đội tấn công.

Nếu một stat chưa viết được edge case của nó, thì stat đó chưa đối chiếu
xong, dù đã có tên trong bảng.

### Lớp 4 — Đơn vị, mẫu số và thời gian
- Count, ratio, probability (xG/xA từ 0 tới 1), metres, seconds — mỗi loại
  phải ghi đơn vị, không được so count với ratio.
- Ratio phải ghi mẫu số: Shot Conversion = goals / shots (shots gồm
  những loại nào?), Shooting Accuracy = on target / shots (loại trừ
  blocked và own goal hay không?).
- Metric thời gian phải ghi START và STOP (xem file 03, 04), không được
  so "regain time" của Sakura với "ball recovery time" của EFI nếu START/
  STOP khác nhau.

### Lớp 5 — So từng dòng dữ liệu (row-to-row) — chưa làm được ở bước này,
### và vì sao chưa làm được là trung thực, không phải lười

So row-to-row cần cả 2 phía đều có dòng dữ liệu cùng một trận / cùng
một cầu thủ / cùng một khoảng thời gian, với cùng ID cầu thủ, đội, trận.
Hiện tại:
- Phía StatsHub: lần này chỉ đọc guide định nghĩa, chưa tải database
  cầu thủ/đội hàng loạt (cần kiểm tra điều khoản/API, cần ba chốt phạm
  vi giải/mùa/số cầu thủ).
- Phía Sakura: sim chưa chạy, .fmf chưa parse xong (Gate 0), nên chưa có
  dòng dữ liệu trận nào để so. Dữ liệu hiện tại của Sakura là schema
  (20 trường + metric spec), không phải dữ liệu trận thật.
- Kết luận: so row-to-row ở bước này là KHÔNG THỂ làm thật, và bất kỳ
  bảng nào ghi đã so row-to-row ở bước này đều là giả. Việc đúng là xây
  sẵn phương pháp và fixture ở mục 3 dưới đây, để khi có dữ liệu 2 phía
  thì chạy là ra kết quả, không phải xây lại từ đầu.

## 3. Phương pháp đối chiếu row-to-row khi có dữ liệu (để sẵn, chưa chạy)

### Bước A — Chuẩn hóa ID và thời gian
- Mapping cầu thủ: StatsHub player ID <-> Sakura player_id <-> FM source_id.
  Cầu thủ không mapping được thì ghi là unmapped, không ép ghép theo tên.
- Mapping trận: cùng trận, cùng phút, cùng event timestamp (hoặc tick
  sim tương ứng). Event không có timestamp thì ghi là no-timestamp, không
  đoán phút.
- Mapping đội: cùng đội, cùng giải/mùa nếu so dữ liệu thật.

### Bước B — Chạy fixture edge case trước, rồi mới chạy dữ liệu thật
- Fixture set bắt buộc cho mỗi stat (ghi trong CSV, cột fixture_needed):
  ví dụ bộ fixture shot on/off/blocked phải có đủ: bàn thắng, sút bị thủ
  môn cản, phá bóng trên vạch, sút chạm xà không vào, sút bị chặn.
- Fixture phải pass trước khi so dữ liệu thật. Nếu fixture fail, lỗi
  thuộc về định nghĩa Sakura, không thuộc về dữ liệu StatsHub.

### Bước C — So sánh và tolerance
- Count: so tuyệt đối, lệch 1 cũng phải giải thích bằng edge case, không
  làm tròn cho qua.
- Ratio: so với tolerance đã chốt trước (ví dụ ±0.01 cho pass completion,
  con số tolerance chốt ở Gate 0, không chốt ở đây theo cảm giác).
- Probability (xG/xA): không so điểm đơn lẻ, so phân phối và calibration
  (tổng xG so với tổng bàn thắng thực tế trên nhiều trận, theo bin).
- Thời gian: so START/STOP trước, rồi mới so số giây. START/STOP khác
  nhau thì dừng so, sửa định nghĩa trước.
- Kết quả mỗi dòng: match / mismatch-explained (lệch nhưng giải thích
  được bằng edge case đã ghi) / mismatch-unexplained (phải điều tra) /
  not_available (thiếu input) / not_supported (ngoài scope).

### Bước D — Calibration và impact
- Khi một stat Sakura lệch có hệ thống với StatsHub/Opta, không được sửa
  số liệu Sakura cho khớp bằng tay. Phải sửa định nghĩa hoặc công thức,
  chạy lại fixture, rồi chạy lại backtest paired seeds (spec §9).
- Impact matrix (file 08) chỉ được điền số sau khi so sánh này pass ở
  mức fixture, vì impact đo từ metric sai sẽ sai theo.

## 4. Kết quả đối chiếu sâu v2 — tóm tắt theo nhóm

Đọc chi tiết từng dòng ở file CSV. Tóm tắt ở mức nhóm, không thay thế
file CSV:

- Goals & Shots: Sakura có shots và shots_on_target, thiếu off target,
  blocked, conversion, accuracy, big chances, location rule, pattern
  mapping. xG của Sakura là estimate chưa calibrate — không được gọi là
  Opta xG.
- Passing & Assists: Sakura có passes, pass_completion, xA, nhưng thiếu
  cross riêng, thiếu phân biệt Goal Assist và Fantasy Assist, và thiếu
  quy tắc loại trừ của Pass.
- Sequences & Possession: Sakura có possession state (gồm In Contest),
  nhưng chưa mapping sang Possessions và Direct Attacks (ngưỡng 50%
  di chuyển về phía trước, điều kiện kết thúc).
- Ball Control & Movement: Sakura có duels_won và distance_covered
  chung chung, thiếu touches, unsuccessful touch, take-on split, carry
  và progressive carries.
- Defending: Sakura có tackles và interceptions, thiếu missed tackle,
  block (chặn sút), PPDA area rule đã cảnh báo.
- Duels & Physical: Sakura thiếu split dispossessed vs unsuccessful
  take-on và challenge lost.
- Fouls & Discipline: Sakura chưa có trường foul/penalty/cards nào trong
  schema — đây là nhóm thiếu hoàn toàn, không phải thiếu một phần.
- Set Pieces: Sakura có phase set-piece, thiếu attribution corner
  won/lost/taken và offside (kể cả offside provoked).
- Miscellaneous: Sakura thiếu hit woodwork và error leading to goal/shot
  (error này gần với tactical violation của spec, nhưng chưa mapping).
- Sakura tactical (không có trong guide StatsHub): pressing distance,
  coordination, regain time, line compactness, space exposure, role
  compliance, team shape, final third entries theo kênh — đây là lợi thế
  riêng của Sakura, không được bỏ để chạy theo StatsHub, và cũng không
  được ghi là stat Opta.

## 5. Việc còn thiếu để plan đủ sâu — checklist cho ba duyệt

- [ ] Ba duyệt file CSV này là chuẩn đối chiếu (47 dòng) hay cần thêm
  dòng nào (ví dụ: thủ môn riêng, set-piece chi tiết hơn)?
- [ ] Ba chốt tolerance cho ratio và calibration cho xG/xA ở Gate 0
  (không chốt số ở đây).
- [ ] Ba chốt phạm vi tải dữ liệu StatsHub hàng loạt (giải, mùa, số cầu
  thủ/đội) và kiểm tra điều khoản/API trước khi tải, để bước row-to-row
  ở mục 3 có dữ liệu thật mà chạy.
- [ ] Ba chốt .fmf parse xong trước hay song song với việc chốt định
  nghĩa stat? Con đề xuất: chốt định nghĩa trước, parse sau, vì parse
  xong mà định nghĩa chưa chốt thì dữ liệu parse ra cũng không so được.
- [ ] Cấu trúc dữ liệu StatsHub (player/team/match pages, filter, league)
  đang được khám phá thêm bằng trình duyệt — khi có kết quả, con sẽ bổ
  sung vào file này ở mục 6, không viết lại file mới.

## 6. Cấu trúc StatsHub (đã khám phá bằng trình duyệt, 2026-10-29 16:57–17:02)

Khám phá công khai, không đăng nhập, không thanh toán, không tải bulk
database. Kết quả tóm tắt, không chép nguyên văn trang:

- Fixtures / Live scores (trang chủ): lịch và kết quả live của hơn 120
  giải, lọc theo ngày và theo giải (danh sách A–Z), mỗi trận có tỉ số,
  trọng tài và đội hình.
- League pages: ví dụ Premier League có tab Standing và Player Stats,
  bộ chọn mùa giải (hiện tại 2026/2027), bảng xếp hạng và fixtures theo
  vòng đấu.
- Player Stats (theo từng giải): lọc Game Range (ví dụ Last 20 Games),
  Position (All / Forward / Midfielder / Defender / Goalkeeper), Preset
  (Attacking / Defending / Passing / Goalkeeping), Scale (Total / Per 90),
  thêm cột và tìm kiếm. Premier League có 618 cầu thủ, phân trang khoảng
  50/trang, mọi cột đều sắp xếp được.
  - Ví dụ view Attacking, Total, Last 20 Games: cột cầu thủ (tên, vị trí,
    đội, số trận, phút), cột chuyền (assists, big chances, key passes),
    cột sút (shots, SOT, goals, xG, npxG), cột khác (touches, xA). Đơn vị:
    số đếm nguyên và số thập phân cho xG/xA.
  - Ví dụ snapshot cùng thời điểm (không phải dữ liệu Sakura, chỉ để
    minh họa cấu trúc): một tiền đạo Man City có 18 trận, 1565 phút,
    74 sút, 38 SOT, 19 bàn, xG 12.53, npxG 12.52, 0 assist, xA 1.60.
- Team Statistics: các sub-tab của league page — Overview, Betting
  Trends, Goals, Corners, Cards, Possession, Passes, Tackles, Shots,
  Duels, Defensive, Attacking, Goalkeeper, Set Pieces.
  - Ví dụ bảng Overview 20 đội: cột trận, thắng, hòa, thua, bàn thắng,
    bàn thua, hiệu số, điểm, xG, xGA, form 5 trận gần nhất.
  - Ví dụ snapshot cùng thời điểm: Man City 8 trận, 7 thắng, 0 hòa,
    1 thua, 20–9, 21 điểm, xG 16.87, xGA 10.46.
- Công cụ khác, đều mở công khai: Prop Hunter (lọc kèo cầu thủ theo
  ngày, chỉ số, giải, hit rate, line, số trận, vị trí, sân, đội hình,
  phút tối thiểu, odds), Prop Screener (lọc prop theo tỉ lệ hit L10,
  odds, nhà cái, market), Player Trends (thẻ xu hướng theo market, hit
  rate, chuỗi 3–40 trận, per-90, trung bình, odds).
- API / download / terms — KẾT LUẬN QUAN TRỌNG cho việc đối chiếu:
  - API tìm được là Sportsbook Odds API, TRẢ PHÍ (gói từ £49/tháng tới
    £229/tháng, Enterprise riêng), trả JSON qua REST, bao phủ odds và
    player props — KHÔNG phải API dữ liệu thống kê cầu thủ miễn phí.
  - KHÔNG tìm thấy nút tải dữ liệu (CSV/download) cho player/team stats.
    Trang tính năng chỉ quảng cáo Historical Data cho phân tích xu
    hướng, không có nút export.
  - KHÔNG tìm thấy trang Terms of Service; chỉ có Privacy Policy
    (cập nhật 26/02/2026) về thu thập email/tên hiển thị khi tạo tài
    khoản, analytics, IP/cookies, và quyền GDPR/CCPA.
  - Hệ quả: không được giả định là được phép cào bulk dữ liệu StatsHub.
    Đối chiếu row-to-row nếu làm, chỉ làm trên mẫu nhỏ thu thập thủ công
    từ trang công khai, hoặc dùng nguồn dữ liệu khác có quyền rõ ràng,
    và phải ghi rõ nguồn + thời điểm snapshot cho từng dòng so sánh.
  - Không có mục công khai nào bị chặn trong phạm vi khảo sát, không gặp
    CAPTCHA/bot-check. Chức năng cần đăng nhập (Saved Picks/Favourites)
    chưa thử, ngoài phạm vi.
