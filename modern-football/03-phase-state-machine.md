# Phase / State Machine — start, progressing, stop

Nguyên tắc chung cho mọi state trong file này:
- Mỗi state có: START trigger, PROGRESSING condition, STOP trigger,
  hysteresis (số frame liên tiếp tối thiểu và thời gian tối thiểu để
  tránh nhấp nháy), exit transitions (đi tới state nào, vì event nào),
  và dữ liệu cần ghi vào event log để tính metric ở file 04.
- State của ĐỘI và state của CẦU THỦ là 2 lớp riêng, chạy song song:
  đội đang high press không có nghĩa mọi cầu thủ đều đang press — có
  người press, có người cover, có người mark, có người giữ rest defence.
- Không có state nào được suy diễn từ một frame đơn lẻ. Phase được xác
  định từ chuỗi frame liên tiếp đủ dài, giống cách EFI xác định phase từ
  chuỗi frame (viết lại khái niệm, không chép thuật toán gốc).

## A. Trạng thái kiểm soát bóng (đội)

| State | START | PROGRESSING | STOP | Ghi chú |
|---|---|---|---|---|
| Team A possession | Event kiểm soát chắc chắn của đội A | Đội A giữ kiểm soát qua các event liên tiếp | Mất kiểm soát, bóng ra ngoài, hoặc vào In Contest | Đo bằng event, không đo bằng cảm giác |
| Team B possession | Tương tự, đội B | Tương tự | Tương tự | |
| In Contest | Duel trên không, block chuyền, tranh chấp mà không đội nào kiểm soát chắc chắn | Bóng lỏng, nhiều cầu thủ tranh chấp | Một đội kiểm soát chắc chắn hoặc bóng ra ngoài | Đây là state hay bị bỏ sót khi chỉ tính % kiểm soát kiểu TV |
| Out of Play | Bóng ra ngoài, phạm lỗi dừng trận, bàn thắng | Trận dừng | Bóng vào lại cuộc | Không tính vào ball-in-play time |

## B. Phase khi có bóng (đội)

| Phase | START | PROGRESSING | STOP |
|---|---|---|---|
| Build-up unopposed | Đội bắt đầu triển khai từ phía sau, đối thủ ít áp sát | Chuyền ngắn, di chuyển ngang, tiến dần lên | Vào progression, hoặc bị áp sát chuyển sang opposed, hoặc mất bóng |
| Build-up opposed | Build-up nhưng đối thủ áp sát người cầm bóng / áp sát tuyến | Vẫn triển khai nhưng dưới áp lực | Vào progression, hoặc mất bóng, hoặc lùi về unopposed khi đối thủ rút |
| Progression | Bóng vượt tuyến đầu tiên bằng chuyền xuyên tuyến hoặc carry | Tiến vào final third hoặc tạo khoảng trống sau tuyến | Vào final third, hoặc mất bóng, hoặc quay về build-up |
| Long ball | Chuyền dài vượt tuyến có chủ đích | Bóng trên không / tranh chấp điểm rơi | Nhận bóng, mất bóng, hoặc vào final third |
| Final third | Nhận bóng thành công trong final third | Tấn công khung thành, tạo cơ hội | Sút, mất bóng, bóng ra ngoài, hoặc quay về progression |
| Counter-attack | Giành lại bóng và tấn công ngay với tốc độ cao | Khai thác khoảng trống sau tuyến đối thủ | Sút, mất bóng, hoặc tốc độ tấn công chậm lại thành settled attack |
| Attacking transition | Vừa giành bóng, đội đang chuyển từ phòng ngự sang tấn công | Tổ chức lại shape tấn công | Ổn định thành build-up/progression hoặc mất bóng ngay |

## C. Phase khi không bóng (đội)

| Phase | START | PROGRESSING | STOP |
|---|---|---|---|
| High press / High block | Đội dâng cao, áp sát tuyến trên của đối thủ | Presser + cover + khóa receiver, line shift theo bóng | Đối thủ vượt press, hoặc đội rút về mid block, hoặc giành lại bóng |
| Mid press / Mid block | Đội giữ shape ở middle third, compact, hẹp | Giữ kết nối giữa các tuyến, chờ trigger | Đối thủ vào final third, hoặc đội dâng press, hoặc giành bóng |
| Low press / Low block | Đội giữ shape ở defensive third, compact, bảo vệ vòng cấm | Giữ shape, ngăn xuyên tuyến vào vòng cấm | Đối thủ sút, hoặc đội giành bóng và chuyển sang counter, hoặc dâng lên |
| Counterpress | Vừa mất bóng, đội áp sát ngay để giành lại | Áp sát quyết liệt người vừa giành bóng | Giành lại bóng, hoặc đối thủ thoát press và chuyển sang recovery |
| Recovery | Đội vừa mất bóng và đối thủ đang phản công, đội chạy về | Chạy về goal, tái lập shape phòng ngự | Về đủ shape (chuyển sang block), hoặc đối thủ sút, hoặc giành bóng |
| Defensive transition | Khoảnh khắc vừa mất bóng, trước khi ổn định thành block hay counterpress | Quyết định counterpress hay retreat theo trigger | Ổn định thành counterpress, recovery, hoặc block |

## D. Phase cố định

Corner, Free kick, Throw-in, Penalty — mỗi phase có START là event cố
định, STOP là khi bóng vào cuộc và ổn định thành phase mở, hoặc bàn
thắng / bóng ra ngoài. Không gộp set-piece vào phase mở.

## E. State của cầu thủ (chạy trong phase của đội)

hold position, support, press, mark/cover, duel, receive, pass,
carry/dribble, shoot, recover, transition. Mỗi state cầu thủ cũng cần
START / PROGRESSING / STOP riêng, ví dụ:
- Press (cầu thủ): START khi trigger (đối thủ nhận bóng ở zone đã định,
  hướng chuyền bị khóa, đủ người cover) — PROGRESSING khi thu hẹp khoảng
  cách và góc ép bóng — STOP khi giành bóng, đối thủ chuyền thoát, hoặc
  hết người cover và phải rút về.
- Cover (cầu thủ): START khi đồng đội press — PROGRESSING khi giữ lane /
  khóa receiver — STOP khi press kết thúc hoặc chuyển sang mark/duel.
- Recover (cầu thủ): START khi đội mất bóng và cầu thủ ở phía trên bóng
  — PROGRESSING khi chạy về vị trí phòng ngự — STOP khi về đủ shape hoặc
  tham gia duel/press mới.

## F. Hysteresis và chống nhấp nháy (bắt buộc khi code)

- Phase/state chỉ đổi khi điều kiện mới giữ liên tiếp đủ số frame (con số
  cụ thể chốt ở Gate 0, không đoán ở đây) và đủ thời gian tối thiểu.
- Khi phase đổi, ghi event đổi phase vào log với timestamp, trigger, và
  phase trước/sau — để replay và metric thời gian ở file 04 tính được.
- Test bắt buộc: fixture high press / mid-block / low-block phải cho hành
  vi khác nhau quan sát được, không phải chỉ khác tên phase.
