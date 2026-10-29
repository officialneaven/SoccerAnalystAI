# Dùng tạm .fmf — kết quả kiểm tra thật, không phải đã parse xong

Ngày: 2026-10-29, theo lệnh ba "Vậy dùng tạm .fmf".
Trạng thái: ☐ Not done — chưa parse được .fmf, chưa có dòng dữ liệu
cầu thủ nào từ .fmf. File này ghi đúng những gì đã kiểm tra được, và
cách dùng tạm trung thực là gì.

## 1. Đã tải và kiểm kê được gì

- Nguồn: Drive folder Football, file
  `fminside_fm26_live_2026-10-29_06-20-16.zip`, 17,814,850 bytes, sửa
  lần cuối 2026-10-29 13:20 +07 (theo Drive).
- Đã tải về: `fmf/fminside_fm26_live_2026-10-29_06-20-16.zip` và giải
  nén vào `fmf/extracted/` — 10 file .fmf, tổng 17,813,534 bytes.
- File số liệu: `fmf/fmf-inventory.csv` — mỗi file có tên, chủ đề, dung
  lượng, SHA-256 (16 ký tự đầu), nội dung nếu parse được, và những gì
  nó sẽ KHÔNG cho dù parse được.

Danh sách 10 file (dung lượng):
- 01_remove_loans — 1,245,132
- 02_injuries — 850,628
- 03_club_finances — 108,690
- 04_transfers — 10,597,410 (lớn nhất)
- 05_promotions_relegations_2025-2026 — 25,502
- 06_brazilian_kit_colours — 23,322
- 07_real_club_competition_names — 3,062,277
- 08_real_agents — 810,992
- 09_real_media — 1,073,566
- 10_facilities — 16,015

## 2. Định dạng thật — vì sao chưa trích được dòng dữ liệu nào

- Cả 10 file đều là binary, không phải text, không phải JSON.
- Header chung bắt đầu bằng byte `02 01 61 66 65 2e` (ký tự "afe.").
- Entropy đo được 7.99–8.00 trên 8.00 tối đa cho cả 10 file — tức payload
  gần như ngẫu nhiên hoàn toàn, dấu hiệu của nén hoặc mã hóa, không phải
  dữ liệu thô.
- Trích chuỗi printable không thấy tên cầu thủ, tên CLB, tên giải nào
  đọc được — chỉ thấy chuỗi ngẫu nhiên ngắn.
- Thử giải nén chuẩn (zlib, bz2, lzma) trên payload ở nhiều offset đều
  thất bại. Không có bằng chứng nào cho thấy đây là zip, gzip hay
  zlib thông thường.

Kết luận: chưa có adapter nào đọc được 10 file này trên máy con. Ai nói
đã trích được cầu thủ MU hay chỉ số từ 10 file này ở bước này là nói sai.

## 3. Điều quan trọng hơn: dù parse được, 10 file này cũng KHÔNG phải
## dữ liệu trận đấu

Đây là file editor data của FM (mod), không phải database đầy đủ của game:
- Transfers: cho biết ai chuyển tới đâu, không cho chỉ số kỹ thuật/tư
  duy/thể chất của cầu thủ.
- Real names: cho tên thật của CLB/giải, không cho stat trận đấu.
- Injuries, loans, finances, agents, media, facilities, kits,
  promotions: cho ngữ cảnh CLB/cầu thủ, không cho shots, passes, xG,
  tackles, interceptions hay bất kỳ stat nào trong 39 stat StatsHub.
- Không file nào trong 10 file này chứa dữ liệu trận đấu, và cũng không
  file nào chứa bảng cầu thủ đầy đủ với thuộc tính 1–20 như schema
  Sakura cần.

Vì vậy: dùng .fmf tạm KHÔNG thay thế được StatsHub cho việc đối chiếu
stat trận đấu, và cũng KHÔNG thay thế được roster cầu thủ đầy đủ cho sim.
Dùng .fmf tạm chỉ giải quyết được phần ngữ cảnh CLB/cầu thủ, sau khi
parse được.

## 4. Cách dùng tạm trung thực — ba duyệt thì mới làm tiếp

### Tạm thời, ngay bây giờ (không cần parse .fmf)
- Giữ 10 file .fmf làm nguồn tham chiếu đã kiểm kê, có hash, có version
  ngày 2026-10-29, không phân phối lại, quyền sử dụng ghi là chưa xác
  nhận (FM proprietary).
- Dùng inventory của 10 file làm checklist ngữ cảnh cho Sakura: transfers
  -> squad membership, injuries -> availability, facilities -> stadium,
  real names -> naming, finances/agents/media -> club context.
- Dữ liệu cầu thủ cho sim và fixture vẫn dùng dữ liệu tổng hợp/synthetic
  như plan đã cho phép ở Gate 0 ("dùng synthetic data cho test nếu chưa
  parse được"), ghi rõ là synthetic, không ghi là chỉ số FM thật, không
  ghi là chỉ số MU thật.
- Đối chiếu StatsHub 39 stat vẫn giữ ở mức định nghĩa + fixture (file 09),
  không ép .fmf vào chỗ nó không có dữ liệu.

### Tiếp theo, cần ba quyết một trong hai hướng
- Hướng A (khuyến nghị của con): chấp nhận synthetic tạm + inventory
  .fmf, tiếp tục làm sim, fixture, impact matrix, không chờ parse .fmf.
  Khi nào có adapter hợp lệ thì thay synthetic bằng dữ liệu thật, chạy
  lại fixture và backtest.
- Hướng B: mở .fmf bằng FM Editor trên máy có FM26 (laptop của ba, nếu
  có FM26 + Editor), xem Editor có export được dữ liệu ra dạng đọc được
  không, rồi gửi file export đó cho con. Con không tự bẻ mã hóa của FM
  trên máy con, vì đó là dữ liệu proprietary và quyền sử dụng chưa rõ.

## 5. So sánh tạm: .fmf vs StatsHub vs Synthetic — cái nào dùng cho việc gì

| Việc cần làm | .fmf (10 file) | StatsHub (guide + site) | Synthetic |
|---|---|---|---|
| Đối chiếu định nghĩa 39 stat | Không có | Có (guide Opta) | Không |
| Dữ liệu trận đấu thật (shots, passes, xG) | Không có | Có trên site, nhưng không có export/API miễn phí | Không, chỉ là fixture |
| Roster cầu thủ đầy đủ + thuộc tính | Không có (chỉ mod) | Không có thuộc tính FM | Có, nhưng là giả lập, ghi rõ |
| Ngữ cảnh CLB (tên, sân, tài chính, chấn thương, chuyển nhượng) | Có, sau khi parse | Một phần (team stats) | Không cần |
| Chạy sim, fixture, impact matrix ngay | Chưa, chờ parse | Chưa, chờ dữ liệu | Có ngay |

## 6. Việc còn lại của Gate 0 liên quan .fmf

- [ ] Ba chốt Hướng A hay Hướng B ở mục 4.
- [ ] Nếu Hướng A: ghi vào plan là dữ liệu tạm = synthetic + inventory
  .fmf, không ghi là dữ liệu FM.
- [ ] Nếu Hướng B: ba gửi file export từ FM Editor (nếu có), con kiểm
  tra file export đó có phải dữ liệu đọc được không rồi mới đối chiếu.
- [ ] Quyền sử dụng .fmf: chưa xác nhận, không phân phối lại, không đưa
  vào repo công khai.
