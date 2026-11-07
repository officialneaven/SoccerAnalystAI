# Plan cải thiện — SoccerAnalystAI / Sakura Brick

Ngày: 2026-10-29. Loại tài liệu: BẢN CẢI THIỆN, chưa phải bản phê duyệt.
Bản gốc vẫn là `drive-context/PLAN_XAY_DUNG.md` và
`drive-context/11v11_Football_Spec_v1.0_Review.md`.
Bản cải thiện này KHÔNG thay thế bản gốc, KHÔNG phê duyệt plan, KHÔNG
bắt đầu code. Ba duyệt bản cải thiện này rồi mới gộp vào bản gốc ở Gate 0.

## Những gì đã bổ sung ngày 2026-10-29 (theo lệnh ba)

### 1. Kiến thức Modern Football (thư mục modern-football/)

- Audit khoảng trống: spec có khung nhưng chưa đủ bảng formation /
  instruction đầy đủ và chưa đủ state machine + metrics thời gian.
  Chi tiết: `modern-football/01-audit-kien-thuc.md`.
- Matrix formation/instruction: `modern-football/02-formation-instruction-matrix.md`.
- State machine start/progressing/stop: `modern-football/03-phase-state-machine.md`.
- Catalog timing metrics: `modern-football/04-timing-metrics.md`.
- Overlay team shape: `modern-football/05-team-shape-overlay.md`.
- Tracking kênh: `modern-football/06-channels-tracking.md` (4 link đã kiểm
  chứng, 46 mục còn trống — ba nói 50 kênh nhưng chỉ gửi 4 link).

### 2. Kiến thức StatsHub / Opta (mới)

- Đã đọc trang Football Stats Explained của StatsHub, theo nhịp độ bình
  thường, không đăng nhập, không thanh toán, không tải database cầu thủ.
- Kết quả đếm được: 39 stat theo 9 nhóm (xem danh sách tên stat ở
  `modern-football/07-statshub-comparison.md`). Trang quảng cáo "60+",
  nhưng số đếm được là 39 — ghi rõ chênh lệch này, không trích dẫn "60+"
  như số đã kiểm chứng.
- Trang ghi là dựa trên định nghĩa Opta. Dùng Opta làm khung định nghĩa
  tham khảo cho Gate 0, không copy nguyên văn định nghĩa vào code.
- Đối chiếu: Sakura đã có 20 trường + metric spec §8.2; StatsHub bổ sung
  các trường thiếu (shot off target, blocked shot, big chances, cross
  riêng, possessions, direct attacks, touches, carry, progressive carries,
  missed tackle, block, challenge lost, dispossessed, fouls, penalty,
  cards, corner, offside, hit woodwork, error leading to goal/shot...).
  Chi tiết đối chiếu từng nhóm ở file 07.
- Chưa làm: tải dữ liệu cầu thủ/đội StatsHub hàng loạt, và so row-to-row
  với .fmf — vì .fmf chưa parse xong và dữ liệu hàng loạt cần kiểm tra
  điều khoản/API trước. Đây là việc riêng tiếp theo, cần ba chốt phạm vi
  (giải, mùa, số cầu thủ) trước khi làm.

### 3. Impact Matrix 0.00–1.00 (mới, theo tư duy analyst của ba)

- Khung đầy đủ ở `modern-football/08-impact-matrix.md`.
- Định nghĩa: impact từ 0.00 tới 1.00, bước 0.01 (100 nấc), luôn gắn với
  cặp (yếu tố -> sự kiện) và ngữ cảnh (zone, phase, đối thủ, tỉ số, thời
  gian). 0.00 = đã đo và không có tác động đáng kể. UNKNOWN = chưa đo,
  khác hoàn toàn với 0.00.
- Ma trận siêu lớn nhưng thưa (sparse): chỉ điền ô có bằng chứng từ
  ablation trong sim, backtest, hoặc fixture nhiều seed. Không điền tay
  hết, không đoán số, không lấy số từ video.
- Tác động lan truyền: hành động thành công thay đổi shape/áp lực, làm
  tăng impact của hành động tiếp theo, và giảm dần theo thời gian và số
  event chen vào. Mỗi ô cần ghi thời gian hiệu lực và điều kiện hết hiệu
  lực.
- Ví dụ chuỗi đã mô tả hướng tác động (chưa ghi số): qua người thành
  công, tạt bóng thành công, sút xa tốt, chuyền bổng xuyên tuyến phá vỡ
  lớp phòng ngự, đánh hơi bàn thắng, chiếm vị trí/pinning — kể cả cầu
  thủ không chạm bóng vẫn có impact qua việc giữ hậu vệ và mở khoảng trống.
- Dùng impact để làm gì: Tactics Lab (đổi instruction thì thấy tác động
  tới sự kiện nào, ở đâu), đánh giá cầu thủ (từ metric tổng -> phase ->
  cầu thủ -> decision trace -> impact chain), backtest (so tactic bằng
  ma trận impact, không chỉ so tỉ số).

## Thay đổi vào roadmap Gate 0 (đề xuất, chờ ba duyệt)

Gate 0 cũ đã có: parse .fmf, chốt stack, inventory repo/data, chốt roster MU.
Gate 0 cải thiện thêm:
- [ ] Chốt định nghĩa cho từng trường Sakura, ghi rõ theo Opta hay theo
  Sakura, có version (dựa vào file 07).
- [ ] Thêm các trường thiếu từ StatsHub vào schema, hoặc ghi rõ lý do
  không thêm từng trường.
- [ ] Chốt định nghĩa class (nhóm vị trí / nhóm thuộc tính / profile)
  trước khi điền matrix file 02.
- [ ] Chốt khung impact matrix file 08: chiều yếu tố, chiều sự kiện,
  chiều ngữ cảnh, cách đo (ablation/backtest/fixture), và quy tắc
  UNKNOWN vs 0.00.
- [ ] Điền mẫu impact chain cho 6 ví dụ của ba (qua người, tạt, sút xa,
  chuyền bổng xuyên tuyến, đánh hơi bàn thắng, chiếm vị trí) bằng
  fixture, chưa ghi số trước khi có bằng chứng.
- [ ] Quyết định phạm vi tải dữ liệu StatsHub hàng loạt (nếu ba muốn):
  giải, mùa, số cầu thủ, và kiểm tra điều khoản/API trước khi tải.

## Cập nhật sâu ngày 2026-10-29 (ba nói plan chưa đủ sâu, chưa duyệt được)

Ba nói đúng: bản cải thiện trước chỉ đối chiếu ở mức tên nhóm, chưa có
file số liệu từng đầu thông tin, chưa có edge case từng stat, chưa có
cách so từng dòng dữ liệu — vi phạm luật đối chiếu của ba (2026-10-10)
ở mức chi tiết. Bản sâu v2 sửa đúng điểm đó:
- File số liệu: `modern-football/statshub-comparison-data.csv` (47 dòng).
- Đối chiếu sâu: `modern-football/09-statshub-deep-comparison.md` — 5 lớp
  (tên, định nghĩa/input, edge case, đơn vị/mẫu số/thời gian, so
  row-to-row), và phương pháp row-to-row để sẵn (chuẩn hóa ID/thời gian,
  fixture edge case trước, tolerance, calibration).
- Thành thật về giới hạn: so row-to-row chưa làm được ở bước này vì
  StatsHub mới đọc guide định nghĩa (chưa tải database) và Sakura chưa
  có dữ liệu trận (sim chưa chạy, .fmf chưa parse). Bất kỳ bảng nào ghi
  đã so row-to-row ở bước này đều là giả — bản này không ghi như vậy.
- Cấu trúc site StatsHub (player/team/match, filter, API/terms) đang
  được khám phá thêm bằng trình duyệt, sẽ bổ sung vào mục 6 của file 09
  khi có bằng chứng trang thật, không viết lại file mới.

## Trạng thái sau cải thiện

- ☐ Not done — Plan vẫn CHƯA phê duyệt, CHƯA viết code. Bản cải thiện
  này chỉ làm rõ hơn những gì còn thiếu và khung để lấp thiếu, không tự
  biến plan thành đã phê duyệt.
- Việc tiếp theo cần ba quyết (tối đa 3 câu như luật nhà, nhưng ở đây
  liệt kê đủ để ba chọn):
  1. Ba duyệt khung impact matrix và khung matrix formation/state ở
     modern-football chưa, hay cần sửa khung trước?
  2. Ba chốt định nghĩa class là gì?
  3. Ba có muốn tải dữ liệu cầu thủ/đội StatsHub hàng loạt không, và
     phạm vi là gì (nếu có)? Nếu không, con chỉ dùng định nghĩa stat
     như hiện tại.
