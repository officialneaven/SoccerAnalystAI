# Lấy chỉ số ngoài file save — có, nhưng không có cách nào vừa đầy đủ,
# vừa bulk, vừa miễn phí, vừa không cần game

Ngày: 2026-10-29 20:53, trả lời câu hỏi của ba: "Ko có cách nào lấy
chỉ số ngoài file save à?"

## Trả lời ngắn

Có cách ngoài file save, nhưng phải phân biệt chỉ số nào:

- Chỉ số FM (attributes 1–20, CA/PA, hidden): ngoài save vẫn lấy được,
  nhưng hoặc là tra từng cầu thủ trên web, hoặc là đọc từ game đang
  chạy bằng tool live. Không có API bulk miễn phí chính thức nào cho
  toàn bộ database FM.
- Chỉ số trận đấu thật (shots, xG, passes...): lấy được ngoài save,
  từ StatsHub/Opta, nhưng đó không phải chỉ số FM.
- Chỉ số FM đã export sẵn thành CSV: có, nhưng CSV đó vẫn bắt nguồn
  từ save hoặc game của người khác, và phiên bản / phạm vi có thể khác
  với save của ba.

## Các cách ngoài file save, theo mức độ

### 1. Tra cứu từng cầu thủ trên database web — không cần save, không cần game

- FMInside.net: database FM26 online, lọc theo thuộc tính, CA/PA,
  vị trí, CLB, quốc tịch. Dùng được ngay cho mẫu nhỏ.
- Giới hạn: Terms chỉ cho sao chép phần nhỏ kèm backlink, mục đích cá
  nhân — không cào bulk toàn bộ database vào repo.
- Sortitoutsi FM26 Database: cũng là database web theo quốc gia, giải,
  đội, cầu thủ, phản ánh database FM26 chính thức (theo trang đó).
  Dùng để tra cứu, không phải file tải bulk.

### 2. Đọc từ game đang chạy (live), không cần mở file save

- FMST 26: đọc trực tiếp từ bộ nhớ game đang chạy, quét 50,000+ cầu
  thủ, cho attributes, CA/PA, hợp đồng, giá trị, lương, và xuất CSV.
- Touchline Forge 26 / Footy Analyzer / Genie Scout / FMRTE / In-Game
  Editor: cùng nguyên tắc — đọc hoặc sửa dữ liệu trong game đang chạy.
- Giới hạn: vẫn cần có FM26 + save đang chạy trên Windows, chỉ khác là
  không cần đưa file .fm cho con. Nếu ba không có game đang chạy thì
  cách này cũng không dùng được.

### 3. CSV đã export sẵn từ người khác

- fmsave có kèm sample_output: ví dụ CSV đội hình và wonderkids đã
  export từ save mẫu — dùng để hiểu cấu trúc CSV, không phải dữ liệu
  đầy đủ cho Sakura.
- Các file export cộng đồng khác (nếu ba gửi thêm): phải kiểm tra
  phiên bản FM, ngày export, phạm vi cầu thủ, và quyền sử dụng trước
  khi nhập vào Sakura. CSV không ghi rõ nguồn thì không được ghi là
  dữ liệu FM chính thức.

### 4. Database gốc trước khi bắt đầu game (Pre-Game Editor)

- Sports Interactive có Pre-Game Editor miễn phí trong Steam/Epic,
  sửa database trước khi bắt đầu save mới.
- Giới hạn: vẫn cần sở hữu game, vẫn là dữ liệu proprietary của FM,
  và database gốc là mùa 2025/26, không phải mùa hiện tại nếu không có
  data update cộng đồng.

## Cách nào phù hợp nhất cho Sakura, nếu ba không muốn gửi file save?

Thứ tự khuyến nghị của con:
1. Nếu ba chỉ cần vài cầu thủ / vài đội mẫu: tra FMInside hoặc
   Sortitoutsi, ghi rõ nguồn + phiên bản database cho từng cầu thủ.
2. Nếu ba cần cả đội hình MU đầy đủ: chạy FM26 + FMST hoặc Scout
   Reporter, export CSV, gửi CSV cho con — không cần gửi file save.
3. Nếu ba cần toàn bộ database: hiện tại không có cách hợp lệ và miễn
   phí nào cho bulk toàn bộ, vì FM không cung cấp API bulk, và các
   trang web đều giới hạn sao chép. Cách duy nhất gần nhất là dùng
   database của chính game (qua Editor hoặc qua tool live) với game
   ba sở hữu.
