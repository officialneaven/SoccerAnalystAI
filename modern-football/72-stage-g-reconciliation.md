# File 72 — Đối chiếu Stage G (chat Hệ thống) với slice 2 (chat Chiến thuật)

Ngày đối chiếu: 2026-10-31, đọc code `engine/src/sim.ts` hiện tại, không sửa engine.
Mục đích: tránh làm trùng với chat Hệ thống, và tránh ghi đè code Stage G.

## Stage G đã có thật trong code
- Kickoff contest: bóng ở giữa sân, carrier null, Take Ball quyết định ai thắng, nominal side đứng gần hơn 1m. Không còn teleport reset như bản cũ. Kickoff event player = null theo thiết kế.
- Đá phạt trực tiếp trong 30m: `takeFreeKick` sút thật kiểu instant-style (không phải flight có Magnus), taker = long_shots cao nhất (free_kick_taking là BLANK, ghi rõ là proxy), GK contest tại vị trí hiện tại, parry thành loose ball, off target thành goal_kick. Ngoài 30m: không có routine, carrier giữ bóng và decide() bình thường.
- Phạt góc instant-style: đã có từ trước, không phải Stage G mới, nhưng vẫn là instant header, không flight.
- Phạt đền instant-style: roll theo penalty_taking 0,55-0,85, không flight/vị trí/đá lại.

## Stage G hứa trong comment nhưng chưa có function
- `takeGoalKick`: chỉ xuất hiện trong comment ở resolveShotFlight ("Stage G replaces the instant possession flip below with a real GK distribution (takeGoalKick)"), grep toàn bộ `src/` không thấy function này. Phát bóng hiện tại vẫn là possession flip (trừ header off target mà slice 1 đã sửa thành giao bóng cho thủ môn đội phòng ngự).
- Ném biên: không có `takeThrowIn`, không có function nào. Throw_in chỉ là event type trong types.ts, slice 1 mới emit nó khi chuyền ra biên dọc, nhưng đường đó là dead path trong thực tế.
- Bóng rơi: không có `dropped` / `dropBall` function nào.

## Slice 2 còn lại sau khi trừ Stage G
1. Phát bóng thành hành động riêng: thủ môn phát bóng từ khu vực cầu môn, đối phương ngoài khu phạt đền cho tới khi bóng vào cuộc, nhận bóng trực tiếp thì không việt vị. Đây là phần Stage G hứa mà chưa làm — làm phần này là tiếp nối Stage G, không phải làm trùng.
2. Ném biên thành hành động riêng: người ném, hai tay qua đầu, nhận bóng trực tiếp thì không việt vị, không ghi bàn trực tiếp từ ném biên.
3. Phạt góc thành flight + tranh chấp vị trí, thay instant header.
4. Phạt đền thành chế độ riêng: vị trí cầu thủ khác, thủ môn trên vạch, sút về phía trước, đá lại khi vi phạm.
5. Đá phạt trực tiếp thành flight có Magnus (Stage G hiện tại là instant-style, đã ghi rõ là bước tương lai, không được ghi là đã xong flight).
6. Đá phạt gián tiếp: chưa có loại nào, chưa phân biệt với trực tiếp ngoài detail text ở slice 1.
7. Bóng rơi: chưa có.

## Quyết định cần ba chọn (đang chờ, không tự làm tiếp)
- Làm tiếp slice 2 theo danh sách trên, hay dừng ở slice 1 + Stage G?
- Nếu làm tiếp, thứ tự đề xuất: phát bóng trước (vì Stage G đã hứa), rồi ném biên, rồi phạt góc flight, rồi phạt đền chế độ riêng, cuối cùng mới là đá phạt flight và bóng rơi.
- Không sửa engine trong đợt đối chiếu này, chỉ ghi file này để lần sau không làm trùng.
