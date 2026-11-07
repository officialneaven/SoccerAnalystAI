# Team Shape Overlay — kẻ khung khối đội hình

Mục đích theo lệnh ba (mục 4): trên viewer 3D / 2D của Sakura, người xem
phải thấy được KHỐI đội hình, không chỉ thấy 11 chấm cầu thủ rời rạc.

## Overlay phải vẽ gì (spec mở rộng, chưa code)

1. Khung khối đội hình (team shape hull):
   - Đường nối các cầu thủ theo tuyến: tuyến hậu vệ, tuyến tiền vệ, tuyến
     tấn công — vẽ riêng từng tuyến, không nối tất cả thành một đa giác
     duy nhất gây khó đọc.
   - Khung bao ngoài (convex hull) của đội, bật/tắt riêng, màu khác nhau
     cho đội có bóng và đội không bóng.
   - Defensive line: đường ngang qua cầu thủ sâu nhất của tuyến hậu vệ
     (trừ thủ môn khi tính team length, theo định nghĩa EFI đã tóm tắt).
   - Team length: đoạn thẳng từ cầu thủ sâu nhất tới cầu thủ cao nhất,
     hiển thị số mét (khi có dữ liệu sim, không ghi số bịa).
   - Width và depth: chiều rộng và chiều sâu của khối tại thời điểm đó.
2. Press và cover:
   - Press vector: mũi tên từ presser tới ball carrier, ghi khoảng cách
     và góc tiếp cận.
   - Cover shadow: vùng che lane của cầu thủ cover, vẽ mờ, bật/tắt riêng.
   - Pass lane: đường chuyền tiềm năng, đường đã bị khóa vẽ khác màu.
3. Vùng và trail:
   - Player trail: vệt di chuyển ngắn của cầu thủ vừa di chuyển.
   - Zone coverage: vùng mỗi tuyến đang phủ, đặc biệt khi block.
   - Ball-side overload: tô mờ phía bóng khi đội dồn người về phía bóng.
4. Thông tin theo thời gian:
   - Phase hiện tại, possession state, thời gian phase đã chạy (tính từ
     event đổi phase, xem file 03).
   - Khi click một cầu thủ: panel role/instruction, state hiện tại,
     event gần nhất (đã có trong spec, giữ nguyên).

## Khi nào vẽ, khi nào không

- Live match, replay, và Tactics Lab preview shape theo ball zone/phase:
  đều dùng cùng một overlay, cùng một nguồn dữ liệu là sim state theo
  frame, không vẽ overlay từ video.
- Mặc định: chỉ bật khung tuyến + defensive line. Các lớp press vector,
  cover shadow, pass lane, trail, zone coverage là toggle riêng, để người
  xem không bị rối.
- Overlay không được quyết định kết quả trận đấu: renderer chỉ hiển thị
  state của sim, không sửa state.

## Hai link share.google ba gửi — giải thích thẳng

Ba gửi 2 link với ý "overlay kẻ khung khối đội hình", nhưng khi con mở
thật, 2 link đó KHÔNG phải asset overlay của Sakura, mà là:
- Link 1: ảnh kết quả Google Images cho một hình trong bài báo khoa học
  về thuật toán phân cụm formation trong trận đấu (Nature, Scientific
  Reports). Giá trị cho Sakura: tham khảo cách phân cụm shape thực tế
  thành các formation, không phải để copy hình vào game.
- Link 2: ảnh kết quả Google Images cho một hình trong bài báo về pipeline
  học máy dự đoán việc vào vùng tấn công (PLOS ONE). Giá trị cho Sakura:
  tham khảo cách xác định thời điểm tấn công vào vùng nguy hiểm, không
  phải asset overlay.
- Kết luận: con KHÔNG tải 2 hình đó về repo, không ghi là overlay mẫu,
  chỉ ghi link và mô tả ở đây để tránh hiểu nhầm sau này. Overlay thật
  của Sakura phải vẽ từ sim state theo spec ở trên, ở Gate 1 trở đi.

## Test bắt buộc cho overlay (khi code tới Gate 1)

- Shape hiển thị phải khớp với shape sim tại cùng frame (so sánh tọa độ,
  không so bằng mắt suông).
- Khi phase đổi, overlay đổi theo phase, không giữ khung cũ.
- Khi tắt toggle, lớp đó biến mất hoàn toàn, không để lại vệt.
- High press / mid-block / low-block phải cho khung khác nhau quan sát được.
