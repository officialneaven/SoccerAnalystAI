# File 71 — Basic rules thành luật bắt buộc của engine

Ba chốt 2026-10-31 11:04: game bóng đá thì phải theo rules bóng đá, đó là basic rules.
Nghĩa là: file 69 không chỉ là tài liệu tham khảo, mà là checklist bắt buộc khi code sim.
Thứ tự làm: basic rules trước, tune số sau. Tune số mà luật còn sai thì số đẹp cũng là số sai luật.

## Đính chính quan trọng trước khi sửa (đọc code 2026-10-31, không tin báo cáo cũ)
- GK ĐÃ được nối vào trận ở sút open play: `sim.ts` gọi `gkSaveProb` lúc đến (resolveShotFlight), gọi `gkCatchProb` khi cứu, gọi `isOneOnOne` khi xác định Coming Out. Báo cáo video 2/3 trước đó nói "sim chỉ import mà không gọi" là SAI với code hiện tại — có thể báo cáo đó đọc code cũ hơn, hoặc grep thiếu. Gap GK thật còn lại là: thủ môn 8 giây chưa có, phát bóng chưa thành event riêng, sút pre-roll ở khâu chọn on-target (không phải ở khâu cứu).
- Jockeying ĐÃ có: `sim.ts` gán `defState = "Jockeying"` khi hậu vệ ở gần và ở phía cầu môn. Blocking ĐÃ có: shot block trong 2,5m, counter `blocks` tăng thật, test defending.test.ts kiểm chứng.
- Gap thật còn lại, theo thứ tự basic trước:
  1. Restart không phân biệt: bóng ra biên dọc/biên ngang đều thành `changePossession` chung, không có throw-in / goal kick / corner riêng cho từng trường hợp.
  2. Thủ môn 8 giây chưa có.
  3. Đá phạt trực tiếp không sút thật, chỉ đổi quyền.
  4. Phạt đền và phạt góc giải quyết tức thời, không có flight/tranh chấp vị trí.
  5. Kickoff reset teleport về anchor, không phải giao bóng tranh chấp.
  6. Bóng rơi chưa có.
  7. Handball, DOGSO/SPA, thẻ đỏ trực tiếp, thay người, 10v11, hiệp phụ/luân lưu chưa có.

## Slice 1 — đang làm (không đổi vật lý, chỉ đổi taxonomy restart + luật 8 giây)
- Bóng ra biên dọc (y < 0 hoặc y > 68) từ đường chuyền: emit `throw_in` cho đội đối phương của người chuyền cuối, rồi mới đổi quyền. Ghi rõ: vị trí ném biên và người ném là bước tiếp theo, slice 1 chỉ khóa đúng loại restart và đúng đội được hưởng.
- Bóng ra biên ngang (x < 0 hoặc x > 110) từ đường chuyền: nếu người chuyền đang tấn công cầu môn đó thì đối phương được `goal_kick`, nếu người chuyền đang phòng ngự cầu môn đó thì đối phương được `corner`.
- Sút không trúng đích: emit `goal_kick` cho đội phòng ngự, rồi mới đổi quyền (hiện tại chỉ là "shot off target" + đổi quyền chung).
- Thủ môn giữ bóng: khi GK ở trạng thái Holding Ball, nếu tick - receiptTick > 240 tick (8 giây x 30 tick/giây) mà GK chưa phát bóng thì đối phương được `corner` ở phía gần nhất, theo Luật 12 + 17 năm 2025/26. Bình thường GK quyết định mỗi 90 tick (3 giây) nên luật này hiếm khi nổ — đúng như thật, luật này ngoài đời cũng hiếm khi nổ, nhưng code phải có đường đi này và test được.
- Đá phạt sau foul từ xoạc: ghi rõ là `free_kick_direct` (foul va chạm thuộc nhóm trực tiếp), chưa có indirect trong slice này.

## Slice 2 — sau slice 1, cần ba duyệt số đo slice 1 trước khi làm tiếp
- Ném biên / phát bóng thành hành động riêng: người ném/phát chọn mục tiêu, bóng bay tới mục tiêu, nhận bóng trực tiếp từ restart này thì KHÔNG việt vị (Luật 11 ngoại lệ), và không được ghi bàn trực tiếp từ ném biên.
- Đá phạt trực tiếp sút thật: dùng flight + GK arrival contest như sút open play, không đổi quyền chung.
- Phạt đền thành chế độ riêng: vị trí cầu thủ khác ngoài khu phạt đền, thủ môn trên vạch, sút về phía trước, đá lại khi vi phạm.
- Phạt góc thành flight + tranh chấp vị trí, không giải quyết tức thời.

## Slice 3 — sau slice 2
- Kickoff không teleport: cầu thủ đi bộ/chạy về vị trí giao bóng trong một khoảng thời gian, hoặc ít nhất không reset tức thời cả 22 người trong cùng một tick mà không có event di chuyển.
- Bóng rơi: khi trận dừng không có lý do khác thì thả bóng cho đội cuối cùng chạm bóng, hoặc cho thủ môn nếu dừng trong khu phạt đền.
- Handball cơ bản: ghi bàn trực tiếp từ tay dù vô tình thì không tính, tay làm cơ thể to bất tự nhiên thì phạt — cần mô hình tay, nên làm sau cùng, không làm trước khi restart xong.

## Kiểm chứng slice 1 — ĐÃ CHẠY 2026-10-31
- Backup trước khi sửa: `engine-backup-2026-10-31-basic-rules/`.
- Test gốc baseline (chưa sửa code, chỉ thêm file test mới chưa nằm trong glob lúc chạy): 46 pass, 1 fail sẵn có ở `sim.test.ts:86` — cửa sổ 600s seed 42 không có sút (hoặc không có chuyền), nên assert passes>0 && shots>0 rớt. Đây là fail sẵn có, không phải do slice 1, và không được đổ cho slice 1.
- Test slice 1 mới (`test/basic-rules.test.ts`): 3/3 pass. Trong đó: shot off target ra goal_kick đúng, header off target ra goal_kick cho đội phòng ngự đúng (sửa luôn bug cũ: trước đây header off target lại đổi quyền cho đội tấn công).
- Phát hiện trong lúc chạy slice 1, ghi rõ không giấu:
  - GK 8 giây KHÔNG hề dormant như dự đoán ban đầu: GK catch xong có thể chọn "carry" (giữ bóng tại chỗ) nhiều lần liên tiếp, nên ở seed 42 có 3 lần giữ quá 8 giây trong một trận (catch 70395, carry 70470, carry 70560, nổ luật 70636). Luật 8 giây vì vậy sửa được một lỗ hổng thật, không phải code trang trí.
  - Throw-in path là dead path trong thực tế: 5 x 90 phút không có đường chuyền nào bay ra ngoài trước khi đến (mục tiêu luôn trong sân), nên throw_in = 0 trong mọi seed đo. Code phân loại throw_in đã có, nhưng chưa bao giờ chạy — slice 2 phải làm ném biên thành hành động riêng, không thể chờ đường chuyền hỏng tự ra biên.
  - Sửa header off target: trước đây đổi quyền cho đội tấn công là sai luật, nay giao bóng cho thủ môn đội phòng ngự.
- Đo 5 seed [42,1,2,3,4], fixture `fixtures-mu-vs-arsenal.json`, script `measure-slice1.ts`:
  - seed 42: 2-3, sút 29, chuyền 75,6%, việt vị 0, vàng 4, goal_kick 10, corner 3, gk_8s 1
  - seed 1: 0-0, sút 26, chuyền 76,0%, việt vị 0, vàng 4, goal_kick 14, corner 2, gk_8s 0
  - seed 2: 1-1, sút 37, chuyền 78,2%, việt vị 2, vàng 3, goal_kick 18, corner 4, gk_8s 1
  - seed 3: 1-0, sút 26, chuyền 75,6%, việt vị 6, vàng 3, goal_kick 11, corner 3, gk_8s 0
  - seed 4: 4-3, sút 28, chuyền 77,0%, việt vị 2, vàng 3, goal_kick 8, corner 3, gk_8s 0
  - Trung bình: bàn 3,00/trận (mục tiêu 2,5-3,0, ĐẠT), sút 29,2 (mục tiêu 22-28, còn cao nhưng thấp hơn 32,0 của study), chuyền ~76,5% (mục tiêu 80-85%, còn thấp nhưng cao hơn 74,5% của study), việt vị 2,0 (mục tiêu 2-3, ĐẠT trên bộ đo này), vàng 3,4 (mục tiêu 3-4, ĐẠT).
  - Cảnh báo so sánh: study không ghi rõ fixture nào trong bảng 3.4, nên con không khẳng định việt vị "giảm từ 6,6 xuống 2,0" là do slice 1 — có thể do fixture khác, hoặc do header off target sửa possession. Chỉ khẳng định số đo hiện tại trên fixture và script đã ghi rõ là như trên.
- Slice 1 chưa làm: ném biên/phát bóng thành hành động riêng, đá phạt trực tiếp sút thật, phạt đền/phạt góc flight, kickoff không teleport, bóng rơi, handball, DOGSO/SPA, thay người, 10v11. Đó là slice 2/3, không được ghi là đã xong.
- Đính chính sau khi chạy full suite (2026-10-31 11:25): test `sim.test.ts:160` rớt sau slice 1 KHÔNG phải do slice 1, mà do chat Hệ thống đã đưa Stage G vào `sim.ts` song song, sau backup slice 1 (backup 11:07 còn kickoff teleport cũ, file hiện tại 11:25 đã là kickoff contest Stage G: bóng ở giữa sân, carrier null, Take Ball quyết định ai thắng, kickoff event player = null). Test cũ đòi kickoff player != null là test cho kickoff teleport cũ, đã lỗi thời. Con đã cập nhật test đó cho đúng Stage G: kickoff player = null và phải có take_ball sau đó. Sau cập nhật, `sim.test.ts` pass 11/11 (cả test 86 cũ cũng pass trở lại, vì Stage G + slice 1 làm cửa sổ 600s seed 42 có sút). Full suite sau slice 1 + Stage G đang chạy lại, chưa có số cuối.
- Lưu ý xung đột song song: Stage G trong file hiện tại còn ghi "direct free kick that actually shoots" — tức chat Hệ thống có thể đang làm luôn phần đá phạt trực tiếp sút thật thuộc slice 2 của file này. Trước khi làm slice 2, phải đọc lại code Stage G hiện tại và đối chiếu với chat Hệ thống, không làm trùng, không ghi đè.
- Full suite sau slice 1 + Stage G (2026-10-31, file /tmp/full-test-after-slice1.txt): 52 test, 52 pass, 0 fail. So với baseline 47 test (46 pass, 1 fail sẵn có ở sim.test.ts:86), số test tăng 5 (3 test basic-rules mới + 2 test từ Stage G / các file khác trong lúc chạy song song), và fail sẵn có đã hết. Đây là kết quả cuối slice 1, chưa phải green_bug_free (chưa qua QC độc lập, chưa đủ LAP-10X).
