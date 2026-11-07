# Schema thông tin cầu thủ Sakura — triển khai theo lệnh ba 2026-10-29

Mục đích duy nhất của đợt triển khai này: THÔNG TIN CẦU THỦ.
Không làm UI, không làm sim chạy, không làm xG thật, không deploy.
Mọi nguồn dữ liệu chỉ dùng để lấp đầy schema dưới đây, và mỗi trường
đều ghi rõ nguồn, trạng thái và version.

## 1. Bảng players — thông tin nhận dạng và ngữ cảnh

| Trường Sakura | Nguồn FM (nếu có) | Nguồn StatsHub | Trạng thái hiện tại |
|---|---|---|---|
| player_id | FM export (chờ FM26PlayerExport) | Không có ID chung | ☐ Chưa có dữ liệu |
| name | FM export / real names .fmf (sau parse) | Player Stats (tên) | ☐ Chưa có dữ liệu |
| club_id, club name | Transfers .fmf / FM export | Player Stats (team) | ☐ Chưa có dữ liệu |
| position, role_preferred | All Outfield Attributes view (cột) / FM export | Player Stats (POS) | ☐ Chưa có dữ liệu |
| foot | FM export | Không có | ☐ Chưa có dữ liệu |
| age, nationality | FM export | Không có | ☐ Chưa có dữ liệu |
| injury_status, availability | Injuries .fmf (sau parse) | Không có | ☐ Chưa có dữ liệu |
| loan status | Remove loans .fmf (sau parse) | Không có | ☐ Chưa có dữ liệu |

## 2. Bảng attributes — thuộc tính để sim dùng (không phải stat trận đấu)

Nhóm kỹ thuật: passing, first_touch, technique, dribbling, crossing,
finishing, tackling, heading.
Nhóm tư duy: anticipation, decisions, vision, concentration, composure,
positioning, teamwork, work_rate, off_the_ball, flair, aggression, bravery.
Nhóm thể chất: acceleration, pace, agility, balance, stamina, strength,
jumping_reach.
Thủ môn: gk_positioning, gk_reflexes, gk_handling, gk_one_on_ones,
gk_aerial_command, gk_distribution.

- Nguồn duy nhất có thể cho các trường này là FM export từ game FM26
  (qua FM26PlayerExport hoặc FM Editor), KHÔNG phải 10 file .fmf mod,
  KHÔNG phải StatsHub (StatsHub cho stat trận đấu, không cho thuộc tính
  FM 1–20).
- Trạng thái: ☐ Chưa có dữ liệu. File All Outfield Attributes.fmf chỉ
  là view (danh sách cột), không phải dữ liệu. Khi nào có file export
  thật thì mới điền, và phải ghi rõ: export từ FM26 phiên bản nào, ngày
  nào, bằng công cụ nào, có bao nhiêu cầu thủ, bao nhiêu trường trống.

## 3. Bảng player_stats — stat trận đấu (để đối chiếu, không phải để
## thay thế attributes)

Các trường đã có trong schema Sakura (từ plan): minutes, passes,
pass_completion, key_passes, shots, shots_on_target, xG, xA, tackles,
interceptions, pressures, successful_presses, regains, distance_covered,
sprints, duels_won, aerials_won, rating.
- Nguồn: StatsHub Player Stats (tổng hợp theo cầu thủ, theo giải, theo
  khoảng trận, Total / Per 90) — dùng để đối chiếu và calibrate, không
  dùng để suy ra attributes.
- Trạng thái: ☐ Chưa có dữ liệu dòng nào được tải về. Các con số ví dụ
  đã thấy trên site (ví dụ xG tổng của một cầu thủ) chỉ là snapshot
  minh họa cấu trúc, không phải dữ liệu đã nhập vào Sakura.

## 4. Bảng derived — tính từ 2 bảng trên, có version

- role_fit_score (Sakura, versioned): từ attributes + role_preferred.
- pass_completion_est, shot_quality_est, pressing_effectiveness_est:
  từ attributes và từ stat trận đấu, có công thức + fixture + version.
- shot_quality_est v0.1 đã có script tạm ở `xg-estimator.py`, hệ số
  provisional, chưa calibrate — không gọi là Opta xG.

## 5. Quy trình triển khai thông tin cầu thủ (đang chạy)

1. Tải và kiểm tra FM26PlayerExport + 2 file .fmf từ MediaFire — chỉ
   liệt kê nội dung archive, chưa chạy gì (đang chờ kết quả trình duyệt).
2. Nếu archive chứa công cụ export (không phải dữ liệu), thì bước tiếp
   theo là: kiểm tra công cụ đó cần FM26 + Editor hay không, chạy được
   trên máy nào (máy con Linux không có FM26, laptop Windows của ba
   mới có thể có), và ba có muốn chạy export đó không.
3. Khi có file export thật (csv / html / xml từ FM), nhập vào schema
   trên, kiểm tra: số cầu thủ, số trường trống, phạm vi thuộc tính,
   trùng ID, và đối chiếu tên + đội với StatsHub ở mức mẫu nhỏ.
4. Mọi trường chưa có dữ liệu vẫn giữ là UNKNOWN / ☐, không điền số
   bịa, không lấy số từ video, không lấy thuộc tính từ StatsHub.

## 6. Nguồn mới: FMInside.net (khám phá 2026-10-29 18:25–18:26)

- FMInside.net là cộng đồng fan Football Manager độc lập từ 2004,
  ghi rõ không liên kết với Sports Interactive hay SEGA.
- Database FM26 trên trang chủ: 547,770 cầu thủ, 96,358 CLB, 178,218
  nhân viên, 3,087 giải đấu. Các phiên bản database có thể chọn: FM26
  (26.2.0), FM24, FM23, FM22, FM21.
- Mục Players là database trực tuyến, lọc được theo tên, Unique ID,
  CLB, quốc tịch, giải, vị trí, tuổi, giá trị, lương, điều khoản giải
  phóng, Current/Potential Ability, và thuộc tính Technical / Mental /
  Physical / Goalkeeper — đúng các nhóm thuộc tính trong schema ở mục 2.
  Đây là nguồn tham chiếu thông tin cầu thủ tốt nhất tìm được tới nay,
  vì nó cho thuộc tính, không chỉ stat trận đấu như StatsHub.
- The FM Update: bản cập nhật chuyển nhượng hàng tháng cho FM26 (ví dụ
  bản September 2026 sau kỳ chuyển nhượng hè, cập nhật đội hình, hợp
  đồng, CA/PA, tài chính, cơ sở vật chất). Downloads FM26 có 15 mục:
  FM Update, Editor data (Real Name Fix, Real Media Pack, Agents Pack),
  và tool FMMLoader26.
- Miễn phí: trang About ghi nội dung và downloads miễn phí cho mọi
  người. Riêng Live Update ghi MEMBERS ONLY, cần tài khoản miễn phí,
  không phải trả phí. Không thấy gói trả phí nào.
- GIỚI HẠN QUAN TRỌNG: Terms of Use chỉ cho sao chép một phần nhỏ kèm
  backlink, và chỉ xem/in/lưu cho mục đích cá nhân, không được sao
  chép/xuất bản lại nội dung ngoài mục đích đó. Vì vậy KHÔNG được cào
  bulk toàn bộ database FMInside vào repo Sakura. Dùng được cho thông
  tin cầu thủ ở mức: tra cứu mẫu nhỏ, đối chiếu thuộc tính, và ghi rõ
  nguồn + phiên bản database cho từng cầu thủ mẫu.
- Zip `fminside_fm26_live_2026-10-29` trong Drive Football rất có thể
  chính là bản FM Update live từ trang này — khớp tên và chủ đề, nhưng
  chưa kiểm chứng bằng metadata, nên ghi là có thể, không ghi là chắc chắn.

## 7. Nguồn mới: FMST 26 — FM Scouting Tool 26 (ba gửi link FMScout 18:27)

- Link ba gửi chuyển hướng tới trang FMST 26 trên fmscout.com, cộng
  đồng FM từ 2004.
- Đây là CÔNG CỤ, không phải database: ứng dụng Windows miễn phí chạy
  độc lập (.exe), tác giả papa21, phiên bản v2.1.0 cập nhật 2026-10-14
  (bản gốc v1.0.0 ngày 2026-06-10), dung lượng 83.1 MB, 13,495 lượt tải.
- Cách hoạt động: chỉ đọc (read-only), kết nối vào game/save FM đang
  chạy, quét hơn 50,000 cầu thủ trong vài giây, hiển thị stats thi đấu,
  attributes, CA/PA, hợp đồng, giá trị, lương, dữ liệu CLB và giải đấu,
  kèm biểu đồ scatter, heatmap phần trăm, lọc nâng cao và XUẤT CSV.
  Trang nêu rõ công cụ không sửa đổi file save.
- Hỗ trợ: FM26 v26.3.2 bản Steam, hỗ trợ thêm Game Pass từ v2.1.0, và
  FM24 v24.4.2.
- Ý nghĩa cho Sakura: đây là cầu nối trực tiếp nhất tới thông tin cầu
  thủ — nếu ba chạy FM26 trên laptop Windows + FMST, export CSV cầu thủ
  ra, con nhập CSV đó vào schema ở mục 1–3, ghi rõ phiên bản FM, phiên
  bản FMST, ngày export và save nào. CSV export này mới là dữ liệu cầu
  thủ thật, khác với view .fmf và khác với database tra cứu trên web.
- Giới hạn: Windows only, cần FM26 đang chạy + save game, không chạy
  được trên máy con Linux, không có dữ liệu nếu không có save. Chưa tải
  file .exe về, chưa chạy gì.

## 8. Nguồn mới: FM26 Scout Reporter (ba gửi link Vercel 18:34)

- Web app miễn phí, mã nguồn mở, phát triển bởi Sebastian Foder, chạy
  hoàn toàn trong trình duyệt trên Vercel, không cần cài đặt, không cần
  đăng nhập, không cần thanh toán. CSV được xử lý tại máy người dùng
  qua trình chọn file, không mô tả bước gửi lên máy chủ.
- Ba chế độ: Attribute Mode (chấm điểm theo thuộc tính, tùy chỉnh
  trọng số), Moneyball Mode (xây baseline percentiles từ file thống kê,
  so sánh theo nhóm vai trò có trọng số), Mustermann Mode (file xuất
  kiểu Mustermann với Best Pos và Asking Price, thẻ điểm control /
  excitement / effort, tùy chọn Opta leagues).
- Input: file CSV xuất từ FM26, phân tách bằng dấu chấm phẩy. Để có
  CSV này, người dùng phải cài trong game: BepInEx, plugin FM26 Player
  CSV Export, và các file view .FMF (trang có nút tải Attribute View /
  Moneyball View / Mustermann View). Trong FM26, chọn view, chọn cầu
  thủ, nhấn F9 để xuất CSV từ thư mục Documents của FM26.
- Liên hệ quan trọng: 2 file .fmf từ MediaFire rất có thể chính là
  loại file view này — dùng để chọn cột export trong FM, không phải dữ
  liệu cầu thủ. Điều này giải thích vì sao 2 file .fmf đó nhỏ và không
  đọc được trực tiếp: chúng là view, không phải database.
- Output: bảng xếp hạng / báo cáo so sánh trực quan trên trang, không
  thấy đề cập xuất file kết quả.
- Giới hạn: không tìm thấy trang Privacy / Terms / cookie trên các
  trang đã xem (trang chủ, How to Use, 3 chế độ). Chưa tải lên file
  nào, chưa chạy gì.

## 9. Nguồn mới: fmsave 0.7.0 (ba gửi link rhiever.github.io 18:35)

- Thư viện Python mã nguồn mở, tác giả Randy Olson, bản quyền 2026,
  đọc trực tiếp file save FM26 (.fm) từ ổ đĩa.
- Chỉ đọc, không sửa save, không tạo kết nối mạng, không đọc bộ nhớ
  game — theo tài liệu chính thức.
- 29 readers bao quát người, CLB, quốc gia, giải đấu, chấn thương,
  thống kê mùa giải và dữ liệu CLB ba quản lý, kèm cơ chế coverage và
  kiểm tra độ tin cậy trường (verified / unconfirmed).
- Input: file save .fm, ví dụ career.fm. Windows thường ở
  Documents\Sports Interactive\Football Manager 26\games\, macOS ở
  Application Support tương ứng. Lưu ý trong tài liệu: nếu game đang
  chạy thì copy save rồi đọc bản copy.
- Output: Python records, pandas DataFrame, CSV, JSON. Lệnh mẫu trong
  tài liệu: export players của CLB quản lý ra squad.csv, cùng lệnh
  info và validate.
- Chạy được cả hai cách: bản trình duyệt (thả file save lên trang, không
  cần cài, theo tài liệu thì đọc ngay trên máy và không tải file lên)
  và cài cục bộ (Python 3.12 trở lên, pip install fmsave hoặc chạy thử
  bằng uvx).
- Ý nghĩa cho Sakura — QUAN TRỌNG NHẤT trong các tool tới nay: máy con
  có Python 3.12.3, nên nếu ba gửi cho con một bản copy file save .fm,
  con có thể chạy fmsave ngay trên máy con để export squad CSV, không
  cần FM26 đang chạy, không cần Windows. Đây là đường ngắn nhất tới dữ
  liệu cầu thủ thật cho schema ở mục 1–3.
- Giới hạn: chưa tải, chưa cài, chưa chạy gì. Trang không có trang
  Terms / Privacy riêng, chỉ có ghi chú trong tài liệu là không tải
  file lên và không tạo kết nối mạng.

## 10. Những gì đợt này KHÔNG làm

- Không chạy tool chưa kiểm tra nội dung.
- Không cài tool CLF (91 MB / 100 MB) khi chưa biết nó là gì.
- Không dùng .fmf mod làm dữ liệu cầu thủ.
- Không tính xG thật từ .fmf hay từ StatsHub tổng hợp.
- Không phê duyệt plan, không viết code sim — chỉ triển khai phần
  thông tin cầu thủ như ba lệnh.
