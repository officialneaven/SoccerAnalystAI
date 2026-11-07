# Đánh giá trận 3 phút — engine v0.3.1 (seed 7, MU vs Arsenal)

Ngày: 2026-10-29. Lệnh ba: "Thử tạo 1 trận đấu 3 phút xem thử
engine đã ổn chưa". Kết luận ngắn: **chạy được, chưa ổn để
trình diễn chiến thuật.**

## Trận đấu

- Tỉ số: MU 4 – 5 Arsenal, 180 s, 5,400 tick, 182 snapshot,
  152 event, chạy lại cùng seed cho trace giống hệt (deterministic).
- MU: sút 10, xG 6.37, chuyền 2/11 (18%).
- Arsenal: sút 12, xG 8.30, chuyền 7/18 (39%).
- Đổi quyền kiểm soát: 57. Tackle: 24. Không cầu thủ nào ra
  ngoài sân. Test: 6/6 pass.

Timeline bàn thắng:
- 00:09 Arsenal — Havertz
- 01:27 Arsenal — Havertz
- 01:30 MU — Šeško
- 01:39 Arsenal — Havertz
- 01:42 MU — Šeško
- 01:45 Arsenal — Havertz
- 01:48 MU — Šeško
- 02:33 MU — Šeško
- 03:00 Arsenal — Havertz

## Cái chưa ổn (bằng chứng, không phải cảm giác)

1. **Cụm bàn thắng:** 6 bàn trong 21 giây (01:27–01:48), mỗi bàn
   cách nhau đúng 3 giây = đúng chu kỳ quyết định (90 tick).
   Đây là vòng lặp cấu trúc, không phải ngẫu nhiên một trận.
2. **Chỉ tiền đạo cắm ghi bàn:** Havertz 5, Šeško 4, không cầu
   thủ nào khác ghi bàn. Người giữ bóng sau giao bóng thường là
   STC, STC rê thẳng tới khung thành rồi sút.
3. **Tỉ số và xG quá cao:** 9 bàn và xG 6.37/8.30 trong 180 giây
   bóng đá. Dù là trận demo 3 phút, tỉ lệ này vẫn cao hơn bóng
   đá thật nhiều lần.
4. **Chuyền quá ít và quá kém:** MU chuyền thành công 18%,
   Arsenal 39%, trong khi bóng đá thật khoảng 85%. Có cả đường
   chuyền khoảng cách 0 m (Eze chuyền cho Havertz ở 02:57) — cầu
   thủ chồng vị trí lên nhau.
5. **Nguyên nhân gốc:**
   - Tốc độ rê bóng ~9 m/s, tới vùng sút trong đúng 1 chu kỳ
     quyết định (3 giây).
   - Quyết định mỗi 3 giây, xác suất ghi bàn mỗi cú sút tới 0.44.
   - Mục tiêu chuyền luôn là đồng đội tiến cao nhất, không có
     triển khai, không có chiều rộng, không có vai trò.
   - Không có mô hình thủ môn thật (chỉ proxy CA), không có
     shape phòng ngự, không việt vị, không đá phạt.

## Đã sửa trong v0.3.1 nhưng chưa chữa được cụm bàn

- Kickoff giờ reset mọi cầu thủ về vị trí đội hình (trước đó cầu
  thủ đứng đâu thì giao bóng ở đó, tiền đạo có thể đứng sẵn gần
  khung thành). Sửa này đúng, nhưng chạy lại seed 7 vẫn ra cùng
  tỉ số 4–5 và cùng cụm bàn 01:27–01:48, chỉ xG Arsenal đổi
  8.82 → 8.30. Tức cụm bàn không phải do vị trí giao bóng, mà do
  tốc độ rê + chu kỳ quyết định + xác suất sút như mục 5.
- Vì vậy con không tuyên bố "đã fix xong cụm bàn" — chưa xong.

## Bước tiếp theo cần ba chốt (chưa làm vội)

- Giảm tốc độ rê / tăng chu kỳ quyết định / hạ xác suất sút và
  tăng tỉ lệ chuyền thành công, calibrate theo tỉ lệ bàn/phút và
  tỉ lệ chuyền của dữ liệu thật — nhưng đây là thay đổi thiết kế
  sim, không phải sửa một bug lẻ, nên cần ba chốt hướng trước khi
  con chỉnh tiếp.
- Hoặc giữ nguyên làm demo arcade (chạy được, xem được, không
  dùng để kết luận chiến thuật), và chỉ calibrate sau khi ba
  duyệt tactic 3-4-2-1.
