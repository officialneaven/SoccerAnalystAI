# Audit — tất cả dữ liệu ba gửi, có lấy được không?

Ngày: 2026-10-29 18:31, theo lệnh ba "Tất cả dữ liệu bố gửi. Con xem
có lấy đc ko".
Quy ước: LẤY ĐƯỢC = đã tải / đã đọc và dùng được ngay. MỘT PHẦN = lấy
được một phần, phần còn lại bị chặn bởi định dạng, quyền, login, trả
phí, hoặc cần game. CHƯA LẤY ĐƯỢC = chưa lấy được gì dùng được, hoặc
đang chờ kết quả.

## Bảng tổng kết

| # | Dữ liệu ba gửi | Kết quả | Dùng cho việc gì |
|---|---|---|---|
| 1 | Drive Football: PLAN_XAY_DUNG.md | LẤY ĐƯỢC | Plan, đã tải về drive-context, Kilo đã đọc |
| 2 | Drive Football: 11v11_Football_Spec_v1.0_Review.md | LẤY ĐƯỢC | Spec, đã tải về drive-context, Kilo đã đọc |
| 3 | Drive Football: Alcyone README.md | LẤY ĐƯỢC | Tham chiếu Alcyone, đã tải về drive-context |
| 4 | Drive Football: Alcyone (apps, docs, services, data, .git, preview) | MỘT PHẦN | Chỉ liệt kê folder, chưa tải code/data bên trong |
| 5 | Drive Football: zip fminside_fm26_live (10 file .fmf) | MỘT PHẦN | Đã tải + kiểm kê, chưa parse được (binary, entropy 8.00) |
| 6 | Drive Source: Stadium (2 file .glb + 2 file .rar) | MỘT PHẦN | Liệt kê được, chưa tải về máy con — tải được qua Drive khi cần |
| 7 | Drive Source: Repos (20 folder) | MỘT PHẦN | Liệt kê tên folder, chưa mở từng repo |
| 8 | Drive Source: 1 ảnh screenshot PNG | CHƯA KIỂM TRA KỸ | Chỉ biết có file, chưa phân tích nội dung |
| 9 | PDF Enhanced Football Intelligence (TSG) | LẤY ĐƯỢC | Khung possession/phase/metric, đã tóm tắt, không chép nguyên văn |
| 10 | 2 ảnh kênh Modern Football Analyst | LẤY ĐƯỢC | Chủ đề kênh, đã đọc và ghi vào tracking |
| 11 | 2 link share.google | MỘT PHẦN | Mở được, nhưng là ảnh học thuật (Nature, PLOS), không phải asset overlay, không tải về repo vì bản quyền |
| 12 | Link YouTube Modern Football Analyst + TopCorner + 1 video | LẤY ĐƯỢC | Kiến thức chiến thuật, đã kiểm chứng kênh/video |
| 13 | Link Gamma (Outsource Football Performance Analysis) | CHƯA LẤY ĐƯỢC | Fetch text chỉ thấy Loading, chưa đọc được nội dung |
| 14 | Ba nói 50 kênh | MỘT PHẦN | Chỉ gửi 4 link, 46 mục còn trống, chờ ba gửi thêm |
| 15 | StatsHub stats-explained | LẤY ĐƯỢC | 39 stat, định nghĩa Opta, đã đối chiếu |
| 16 | StatsHub site (player/team stats) | MỘT PHẦN | Xem được cấu trúc, không có nút export, API chỉ là Odds API trả phí, không có Terms of Service |
| 17 | MediaFire Filters & Views (5 file) | MỘT PHẦN | Đã tải 3 file về máy con ngày 2026-10-29 18:33 (xem file 15): All Outfield Attributes 1,285 bytes, All Data Search 7,673,868 bytes, FM26PlayerExport v5.1.rar 29,541,251 bytes. 2 file .fmf cùng định dạng binary "afe." như 10 file .fmf trước, không đọc được trực tiếp. File .rar chưa liệt kê được nội dung vì máy con không có tool unrar, chưa chạy gì |
| 18 | fminside.net | LẤY ĐƯỢC (tra cứu) | Database FM26 online, tra cứu mẫu nhỏ được, KHÔNG cào bulk (Terms chỉ cho phần nhỏ, mục đích cá nhân) |
| 19 | FMScout FMST 26 | MỘT PHẦN | Biết là tool Windows .exe miễn phí, xuất CSV, chưa tải, cần FM26 + save trên Windows mới có dữ liệu |

## Kết luận tổng

- LẤY ĐƯỢC hoàn toàn: 6 nguồn (plan, spec, Alcyone README, PDF EFI,
  ảnh kênh, YouTube đã kiểm chứng, StatsHub guide).
- MỘT PHẦN: 9 nguồn — phần lớn là lấy được danh sách / cấu trúc /
  định nghĩa, nhưng chưa lấy được dữ liệu dòng (cầu thủ, trận đấu) vì
  định dạng binary, không có export, hoặc cần game.
- CHƯA LẤY ĐƯỢC: 2 nguồn (Gamma chưa đọc được, ảnh screenshot Source
  chưa phân tích kỹ).
- Điểm mấu chốt cho thông tin cầu thủ: KHÔNG có nguồn nào ba gửi tới nay
  tự nó cho sẵn một bảng cầu thủ đầy đủ, tải về là dùng ngay. Nguồn gần
  nhất là FMST 26 (export CSV từ save FM26) và FMInside (tra cứu mẫu
  nhỏ). Cả hai đều cần bước tiếp theo ở phía ba hoặc phía game, không
  phải con tải một lần là xong.

## Bước tiếp theo để lấy được phần còn lại, theo thứ tự ưu tiên

1. FMST 26: ba chạy FM26 + FMST trên Windows, export CSV cầu thủ, gửi
   CSV cho con — đây là bước duy nhất cho dữ liệu cầu thủ thật, đầy đủ.
2. MediaFire: chờ kết quả kiểm tra 3 file (FM26PlayerExport + 2 .fmf),
   xem công cụ export đó có thay thế FMST được không.
3. Drive Stadium + Repos: con tải về khi ba cần dùng sân 3D hoặc code
   repo nào cụ thể — tải hết 20 repo một lúc là lãng phí và chưa cần.
4. Gamma: ba gửi lại dưới dạng PDF / text / link khác nếu muốn dùng,
   vì link hiện tại chỉ load được Loading.
5. 46 kênh còn lại: ba gửi thêm link khi có, con không tự bịa kênh.
