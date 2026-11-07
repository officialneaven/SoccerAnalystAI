# Atlas hành động nguyên tử — REACT / ACT / FINISH

Ngày: 2026-10-31. Thuộc dự án viewer-3d (SoccerAnalystAI).
Mục đích: mỗi hành động của cầu thủ phải đọc được tới mức nguyên tử —
kích hoạt ra sao, làm như thế nào (từng bộ phận), kết thúc ra sao
(thành công lẫn thất bại) — vì model cầu thủ còn yếu (một rig Mixamo
chung, không mặt, không chi tiết áo), nên atlas này là căn cứ để demo
bù bằng nhãn + pha + kết quả + bóng + đối thủ trong khung hình.

## Căn cứ đã đọc trước khi viết (không viết từ trí nhớ)

- File 34 (`modern-football/34-pressing-effectiveness.md`): định nghĩa
  episode pressing, effective/bypassed, phối hợp (presser khác trong 5m),
  đơn độc; mẫu sim MU effective 5.4%, đơn độc 82%.
- File 54 (`modern-football/54-action-flags.md`): luật cờ — cờ = outcome
  đạt expectation trở lên; cờ trần (success mà không ghi expectation)
  là cờ không kiểm chứng được, CẤM dùng; cờ thành phần giữ lại bên
  cạnh cờ chính; chuyền xuyên tuyến cần lineBroken + keypass; sút xa
  ≥25m kỳ vọng = xG, cờ = xGoT ≥ xG (ghi bàn là cờ outcome riêng);
  tạt sớm kỳ vọng = tới được đồng đội trong box; cờ cho tackle,
  press escape, tranh chấp tay đôi CHƯA định nghĩa chính thức (gap).
- File 61 (`modern-football/61-pass-classes.md`): một chuyền = đúng một
  class chính, ưu tiên TRANSITION (cửa sổ 150 tick/5s PROVISIONAL +
  advancing) > ESCAPE (pressing + nửa sân nhà + không advancing) >
  FINAL-THIRD > BUILD-UP (advancing + vùng own) > PROGRESSION
  (advancing vùng mid) > CIRCULATION; underPressure = đối thủ gần
  nhất ≤3m; advancing = tiến ≥10m hoặc lineBroken; pressEscape là
  FLAG, không phải class.
- File 67 (energy gauge): ngưỡng Tràn đầy 75-100, Bình thường 50-75,
  Đuối sức 25-50, Kiệt sức 0-25; fatigue tuyến tính
  0.55 + 0.45 × energy/100; kiệt sức = vùng kiểm tra chấn thương.
- 24 clip FBX đã kiểm chứng tải + chạy đủ (2026-10-31): mỗi clip
  51/53 track gắn được, 2 track bỏ qua, posScale 0.01 (cm → m).
  Clip Tackle và Tackle (1) đã kiểm chứng bằng 8 khung hình rải đều
  (xem mục tackle).
- Timeline mẫu `timelines/mu-bou-sample-buildup-10s.json` (101 frame,
  10 fps, SAMPLE_ONLY_NOT_REAL_DATA): 6 đoạn hành động, xem mục
  "Demo mapping" ở cuối file.
- Audit bóng-chân và góc tiếp cận trên chính timeline mẫu (số thật
  từ file, không đoán): xem mục "Bóng đồng bộ + 360°" ở cuối file.

## LUẬT CỨNG 1 — Kỷ luật clip (từ video Geografifa, ba lệnh áp dụng ngay)

Một hành động chỉ được map đúng clip khớp tư thế của nó.
Không khớp thì ghi THIẾU trong atlas này, CẤM lấy clip gần giống
thay thế. Đây là luật cứng của demo, không phải gợi ý.
Danh sách cấm cụ thể (vi phạm là sai, không phải "tạm được"):

- CẤM lấy Soccer Tackle / Soccer Tackle (1) làm trượt đất (slide
  tackle). Cả hai đã kiểm chứng là xoạc chồm (đứng), không có pha
  nào chân duỗi thẳng xuống đất.
- CẤM lấy RUN FOWARD / WALK FOWARD làm di chuyển trong sim. Hai
  clip này tự chạy gốc (root di chuyển), không dùng thẳng cho sim
  được; di chuyển trong sim chỉ dùng bản IN PLACE.
- CẤM lấy Soccer Penalty Kick làm "sút chung". Nó chỉ là sút kiểu
  penalty (đà ngắn, bóng chết, đối mặt thủ môn).
- CẤM lấy Stall Soccerball làm "nhận bóng trong trận". Stall là kỹ
  thuật giữ bóng/tâng bóng cá nhân, không phải first touch từ đường
  chuyền của đồng đội.
- CẤM lấy RUN IN PLACE tốc độ phát cao mạo nhận là "clip sprint
  riêng". Sprint trong demo là kỹ thuật tăng tốc độ phát clip chạy;
  clip sprint chuyên biệt (sải chân dài, tần suất cao) là THIẾU.

## LUẬT CỨNG 2 — Trung thực về mức kiểm chứng

Mỗi mục ghi rõ một trong hai mức, không trộn:

- ĐÃ KIỂM CHỨNG KHUNG HÌNH: tư thế đã nhìn thấy trực tiếp trên
  ảnh chụp nhiều khung hình rải đều khắp vòng lặp clip.
  (Hiện tại chỉ có: Soccer Tackle, Soccer Tackle (1), và Soccer
  Pass sau khi kiểm chứng kèm theo atlas này.)
- MÔ TẢ THEO LOẠI CLIP: tư thế mô tả theo đúng loại động tác mà
  clip đó mang tên (ví dụ clip tên Dribble thì mô tả dẫn bóng),
  CHƯA kiểm chứng từng khung hình. Những chi tiết vi mô (chân nào
  chạm, mấy chạm, góc chính xác) KHÔNG được ghi như sự thật đã thấy
  khi chưa kiểm chứng — ghi là "cần kiểm chứng khung hình" nếu cần.

Model GLB nghèo biểu cảm nên mọi mô tả mặt mũi, cảm xúc, chi tiết
áo đều là KHÔNG CÓ — atlas không mô tả những thứ đó. Demo bù bằng:
nhãn động tác + pha hiện tại (REACT/ACT/FINISH) + kết quả
(thành công/thất bại) dưới tên cầu thủ, kèm bóng và đối thủ trong
khung hình để thành công/thất bại đọc được.

## Cách đọc mỗi mục

- REACT (phản ứng): điều gì kích hoạt hành động (điều kiện nhìn
  thấy được: khoảng cách, vị trí bóng, đối thủ), cầu thủ quay đầu /
  đổi hướng / tăng tốc ra sao. Đây là khoảnh khắc quyết định, phải
  nhìn thấy được.
- ACT (thực hiện): tư thế và động tác lúc làm — từng bộ phận:
  chân trụ, chân tác động, tay, thân người, đầu, hướng di chuyển.
- FINISH (kết thúc): kết quả + hồi phục. Mỗi hành động có ít nhất
  2 biến thể: THÀNH CÔNG và THẤT BẠI, mỗi biến thể ghi rõ nhìn như
  thế nào + sau đó cầu thủ làm gì.
- Cờ (expectation → outcome): theo luật file 54. Chỗ nào file 54
  chưa định nghĩa thì ghi PROVISIONAL, không mạo nhận là luật chốt.
- Clip: file FBX tương ứng, hoặc THIẾU.

## Bảng tổng hợp: 24 clip → hành động

| Clip (thời lượng) | Map cho hành động | Trạng thái |
|---|---|---|
| Soccer Pass.fbx (3.4s) | Chuyền | KHỚP (đã kiểm chứng khung hình, xem mục chuyền) |
| Soccer Pass (1).fbx (3.6s) | Chuyền (biến thể) | MỘT PHẦN — tải + chạy được, CHƯA kiểm chứng khung hình nên chưa phân biệt được khác Pass ở điểm nào |
| Dribble.fbx (3.5s) | Dẫn bóng | KHỚP theo loại clip, chưa kiểm chứng khung hình |
| Soccer Tackle.fbx (1.8s) | Xoạc chồm (đứng) | KHỚP (đã kiểm chứng 8 khung hình) |
| Soccer Tackle (1).fbx (4.6s) | Xoạc chồm (đứng), nhiều chu kỳ hơn | KHỚP (đã kiểm chứng 8 khung hình) — KHÔNG phải trượt đất |
| (không có clip) | Xoạc trượt đất | THIẾU — trong 24 clip không có clip nào là trượt đất thật |
| Soccer Penalty Kick.fbx (3.0s) | Sút kiểu penalty | MỘT PHẦN — chỉ cho sút bóng chết, đà ngắn |
| Chip.fbx (3.3s) | Bấm bóng qua đầu | KHỚP theo loại clip |
| Scissor Kick.fbx (3.0s) | Xe đạp chổng ngược | KHỚP theo loại clip — chỉ cho bóng bổng acrobatique, không phải sút thường |
| (không có clip) | Sút căng trong chạy, sút một chạm, volley thường | THIẾU |
| Header.fbx (2.9s), Header (1).fbx (3.1s), Header Soccerball.fbx (3.8s), Header Soccerball (1).fbx (8.4s), Soccer Header.fbx (4.7s) | Đánh đầu | KHỚP theo loại clip — chưa phân biệt được clip nào là đánh đầu tấn công / phòng ngự / chuyền |
| Receive Soccerball.fbx (5.1s) | Nhận bóng trước mặt | KHỚP theo loại clip |
| Stall Soccerball.fbx (6.5s), Stall Soccerball (1).fbx (4.6s) | Giữ bóng / tâng bóng cá nhân | KHÔNG map cho nhận bóng trong trận (xem luật cấm) |
| (không có clip) | Nhận bóng hông / sau lưng, khống chế quay lưng | THIẾU |
| RUN IN PLACE.fbx (1.4s) | Chạy (dùng cho sim) | KHỚP |
| RUN FOWARD.fbx (1.4s) | — | CẤM dùng cho sim (tự chạy gốc) |
| WALK IN PLACE.fbx (5.6s) | Đi bộ (dùng cho sim) | KHỚP |
| WALK FOWARD.fbx (5.6s) | — | CẤM dùng cho sim (tự chạy gốc) |
| (không có clip) | Sprint chuyên biệt | THIẾU (tạm dùng RUN IN PLACE tăng tốc độ phát, ghi rõ là kỹ thuật thay thế) |
| Idle.fbx (6.5s), Soccer Idle.fbx (13.7s), GLB sk.idle.anim | Đứng vị trí / giữ đội hình | KHỚP |
| (không có clip) | Thủ môn bay người | THIẾU |
| (không có clip) | Tư thế kìm kẹp / containment khi pressing (side-on, cắt đường chuyền) | THIẾU — pressing chỉ có tiếp cận (RUN) + tranh cướp cuối (Tackle) |
| (không có clip) | Quay đầu quan sát (scanning) chuyên biệt | THIẾU |
| Soccer Spin.fbx (2.5s) | Xoay người | ỨNG VIÊN cho xoay người thoát pressing — chưa kiểm chứng khung hình, chưa map chính thức |
| Soccer Trip.fbx (1.7s) | Vấp / ngã | ỨNG VIÊN cho ngã sau va chạm — chưa kiểm chứng khung hình, chưa map chính thức |

---

## 1. Pressing (ưu tiên 1 — đủ cả thành công lẫn thất bại)

### REACT — điều gì kích hoạt, nhìn thấy ra sao

- Trigger (điều kiện nhìn thấy được): đối thủ vừa nhận bóng trong
  bán kính pressing; hoặc đối thủ chuyền về; hoặc đối thủ chạm
  bóng hỏng. (Gap file 34: sim hiện chưa có trigger pressing —
  trong demo, trigger phải đọc từ event/frame, không tự đoán.)
- Dấu hiệu nhìn thấy được: cầu thủ quay đầu về phía người cầm
  bóng, đổi hướng chạy về phía bóng, tăng tốc từ đi bộ/đứng yên
  sang chạy (WALK → RUN). Tốc độ tiếp cận giảm khi energy thấp
  (file 67: kiệt sức → tốc độ pressing giảm, dễ phạm lỗi).
- Phân loại ngay từ REACT (file 34): có presser khác trong 5m
  lúc episode bắt đầu = phối hợp (coordinated); không có ai
  trong 5m = đơn độc (solo). Trong trận mẫu sim, đơn độc chiếm
  đa số (MU 82%, Arsenal 74%) — tức phần lớn pressing trong sim
  là dạng không hiệu quả ngay từ đầu.

### ACT — làm như thế nào

- Tiếp cận: chạy áp sát người cầm bóng — clip RUN IN PLACE.
- Kìm kẹp: thân người hơi nghiêng, chắn đường chuyền (cover
  shadow), ép đối thủ về một phía (thường là ra biên — bẫy biên).
  **Clip chuyên biệt cho tư thế kìm kẹp: THIẾU.** Không có clip
  side-on containment/jockeying trong 24 clip. Demo hiện chỉ
  diễn được tiếp cận (RUN) + cú tranh cướp cuối (Tackle), còn
  đoạn kìm kẹp giữa hai đoạn đó là khoảng trống chưa có clip.
- Tranh cướp cuối episode: xoạc chồm (Soccer Tackle) hoặc chọc
  chân. Lưu ý: Tackle ở đây là cú tranh cướp cuối, không phải
  toàn bộ pressing — đừng gọi cả episode là "xoạc".

### FINISH — THÀNH CÔNG

- Định nghĩa (file 34, PROVISIONAL làm cờ vì file 54 chưa định
  nghĩa cờ pressing): episode kết thúc bằng việc đội pressing
  giành lại bóng, VÀ người giành bóng chính là cầu thủ đang
  pressing đó (new carrier). Đếm 1 cho đúng người giành bóng,
  không đếm cho cả đội pressing.
- Các dạng thành công nhìn thấy được:
  - Counterpress ngay sau mất bóng (5 giây đầu): nhiều presser
    trong 5m, bóng ở gần vị trí mất bóng, giành lại ngay.
  - Phối hợp cắt đường chuyền: 2+ presser, một áp sát, một cắt
    đường chuyền về/ngang; đối phương không chuyền được, phải
    phá bóng dài hoặc mất bóng.
  - Bẫy biên: dồn đối thủ ra biên rồi khóa bằng 2–3 người; bóng
    ra biên hoặc bị giành lại gần biên.
- Đọc được trên sân: bóng đổi chủ về đội pressing (presser
  thành người cầm bóng mới), hoặc bóng đi về phía sân đối thủ /
  ra ngoài biên gần nhất.
- Sau đó: presser chuyển sang giữ bóng/triển khai; đồng đội dâng
  lên giữ cự ly đội hình ngắn.

### FINISH — THẤT BẠI

- Định nghĩa (file 34): bị qua mặt (bypassed) — đối phương chuyền
  thành công trong khi cầu thủ đang pressing; đếm 1 cho presser
  GẦN NHẤT (không đếm cho mọi presser).
- Đọc được trên sân: bóng vượt qua presser tới đồng đội đối
  thủ; presser bị bỏ lại sau lưng bóng; người cầm bóng mới của
  đối thủ có khoảng trống trước mặt.
- Sau đó: presser phải quay đầu chạy về bù vị trí / tái tổ chức;
  hàng thủ lùi lại; nếu pressing dâng cao mà không có bọc lót thì
  đội bị phản công ngay (dạng "không có rest defence" của file 34).
- Các dạng thất bại khác (file 34): đơn độc (1 người đuổi, không
  ai theo cùng); rời rạc (tuyến trên pressing, tuyến dưới không
  dâng, hở khoảng giữa tuyến); thẳng/flat (mọi người chạy thẳng
  vào người cầm bóng, không ai cắt đường chuyền); muộn (tới nơi
  sau khi bóng đã đi); kiệt sức (tốc độ giảm, dễ phạm lỗi).
- Số mẫu sim để nhớ tỉ lệ: MU effective 72/1340 episode (5.4%),
  bypassed 539 — thất bại là thường, thành công là hiếm. Demo
  không được vẽ pressing nào cũng thành công.

### Clip

- Tiếp cận: RUN IN PLACE.fbx. Tranh cướp cuối: Soccer Tackle.fbx.
- THIẾU: clip kìm kẹp/containment chuyên biệt.
- Demo: timeline mẫu KHÔNG có pressing → demo hiện không thể
  hiện được pressing cả 2 biến thể (xem mục "Demo mapping").

---

## 2. Chuyền (ưu tiên 2 — trọng tâm là tư thế chuyền)

### REACT — điều gì kích hoạt, nhìn thấy ra sao

- Điều kiện nhìn thấy được: đồng đội di chuyển vào vị trí nhận
  (khoảng trống mở ra ở hướng chuyền); người chuyền ngẩng đầu
  quan sát (đọc qua hướng đầu + thân vì GLB không có mặt);
  xoay thân mở góc chuyền về phía mục tiêu; chân di chuyển về
  vị trí đặt chân trụ.
- Áp lực: đối thủ gần nhất ≤3m lúc chuyền = underPressure
  (chuẩn file 61). Pressing + nửa sân nhà + không tiến triển =
  chuyền ESCAPE (chỉ sống sót, không phải build-up) — đừng gọi
  mọi chuyền thoát pressing là build-up giỏi.

### ACT — tư thế chuyền (ĐÃ KIỂM CHỨNG KHUNG HÌNH: 4 khung rải đều clip Soccer Pass 3.4s, t=0 / 0.85 / 1.7 / 2.55, góc cận cảnh)

- Chuẩn bị (t=0 → 0.85): từ tư thế đứng yên, bước một chân tới,
  thân xoay mở hướng chuyền, hai tay dang nhẹ giữ thăng bằng.
- Vung chân (khung giữa, t≈1.7): một chân làm trụ đứng trên đất,
  chân còn lại vung từ sau ra trước, duỗi về phía trước; thân hơi
  chúi theo hướng vung; tay vung ngược chiều giữ thăng bằng.
- Follow-through + hồi phục (t≈2.55): chân vung thu về sau khi
  vung hết đà, người trở lại tư thế đứng, sẵn sàng di chuyển tiếp.
- Giới hạn kiểm chứng (ghi rõ, không suy diễn): clip KHÔNG CÓ
  BÓNG nên không nhìn thấy được điểm chạm chân-bóng (mu trong /
  mu ngoài / đầu mũi) và khoảng cách chân trụ-bóng. Hai chi tiết
  này chỉ xác định được khi demo đặt bóng đúng khung tiếp xúc
  (contact_t) — đừng ghi điểm chạm cụ thể như sự thật đã thấy
  khi chưa có bóng trong khung hình.

### FINISH — THÀNH CÔNG

- Bóng tới đúng chân đồng đội ở trạng thái dễ đỡ: đúng chân
  thuận, tốc độ vừa, không nảy cao, đồng đội không phải với
  người hay chỉnh bóng.
- Cờ thành phần (file 54): lineBroken (có xuyên tuyến không?) +
  keypass (đồng đội nhận xong có dứt điểm được không?). Với
  chuyền xuyên tuyến tạo keypass, cờ chính = cả hai; xuyên tuyến
  nhưng đồng đội không dứt điểm được = FAILED ở cờ chính dù
  lineBroken vẫn true — phải giữ cả hai cờ, không giấu cờ thành
  phần.
- Class (file 61, một chuyền = đúng một class): TRANSITION
  (cửa sổ 150 tick/5s PROVISIONAL + advancing) / BUILD-UP /
  PROGRESSION / FINAL-THIRD (subtype keypass/cross/into-box) /
  ESCAPE / CIRCULATION. Đừng xếp hạng cầu thủ bằng tổng số
  chuyền hay accuracy tổng — file 61 đã chứng minh bẫy đó
  (cầu thủ 100 chuyền accuracy 92% nhưng effectiveShare chỉ 15%
  vẫn kém cầu thủ 60 chuyền effectiveShare 65%).
- Sau đó: người chuyền di chuyển tiếp (tái vị trí / chạy chỗ);
  người nhận xử lý tiếp (chuyền/dẫn/sút).

### FINISH — THẤT BẠI

- Bóng bị cắt (đối thủ chạm trước); bóng ra ngoài; bóng tới
  sau lưng / khó đỡ (đồng đội phải với, chỉnh, hoặc để mất).
- Đọc được trên sân: bóng không tới mục tiêu; nhịp tấn công
  gãy; đội mất bóng hoặc phải đuổi bóng.
- Sau đó: người chuyền quay về bù vị trí / pressing lại ngay
  (counterpress 5 giây đầu nếu gần bóng).
- Lưu ý cờ: chuyền hỏng vẫn mang class ngữ cảnh của nó (mẫu số
  successRate theo class GỒM cả chuyền hỏng) — đừng xóa chuyền
  hỏng khỏi thống kê class.

### Clip

- Soccer Pass.fbx (3.4s), Soccer Pass (1).fbx (3.6s).
- Soccer Pass (1) mới chỉ tải + chạy được, CHƯA kiểm chứng khung
  hình nên chưa phân biệt được khác Pass ở điểm nào (chuyền dài?
  chuyền xoáy? lực khác?) — chưa được map riêng cho loại chuyền
  nào.
- Demo: 4 đoạn chuyền trong mẫu đều SUCCESS theo luật demo
  (chuỗi mắt xích); biến thể THẤT BẠI không có trong mẫu.

---

## 3. Dribble (dẫn bóng)

### REACT

- Nhận bóng ở chân; quan sát đối thủ trước mặt; hạ trọng tâm;
  chạm đầu tiên hướng bóng vào khoảng trống (không chạm vào
  chân đối thủ).

### ACT (MÔ TẢ THEO LOẠI CLIP — chưa kiểm chứng khung hình)

- Các chạm nhỏ liên tục, thân người hơi cúi về trước, bóng luôn
  trong tầm chân (≤1m thì mới gọi là đang kiểm soát); đổi hướng
  bằng má trong/má ngoài; mắt nhìn bóng xen kẽ nhìn đối thủ.
- KHÔNG ghi số chạm cụ thể, không ghi chân nào chạm — những chi
  tiết đó cần kiểm chứng khung hình mới được ghi.

### FINISH — THÀNH CÔNG

- Vượt qua đối thủ (đối thủ bị bỏ lại sau lưng bóng); giữ được
  bóng và chuyền tiếp / sút; bóng vẫn trong tầm chân sau khi qua
  người.
- Sau đó: chuyền vào / sút / tiếp tục dẫn tùy tình huống.

### FINISH — THẤT BẠI

- Mất bóng: đối thủ chọc chân trúng, tắc bóng trúng, hoặc bóng
  văng ra ngoài tầm kiểm soát (>1m khỏi chân, phải đuổi).
- Đọc được: bóng đổi chủ hoặc văng xa; người dẫn mất đà.
- Sau đó: quay lại tranh bóng ngay (counterpress) hoặc lùi về
  vị trí nếu đã bị vượt qua.

### Clip

- Dribble.fbx (3.5s). KHỚP theo loại clip.
- Demo: LW dẫn 6.1–7.9 SUCCESS (giữ bóng rồi chuyền 9.1);
  biến thể thất bại không có trong mẫu.

---

## 4. Sút (shot)

### REACT

- Bóng tới tầm sút (khoảng cách + góc sút mở); quan sát khung
  thành + vị trí thủ môn; lấy đà 1–3 bước; đặt chân trụ cạnh
  bóng, mũi chân hướng mục tiêu.

### ACT (MÔ TẢ THEO LOẠI CLIP — chưa kiểm chứng khung hình)

- Chân trụ đặt cạnh bóng; vung chân sút từ sau ra trước; điểm
  chạm: mu chính diện (sút căng) / mu trong (cứa lòng) / đầu mũi
  (chích mũi) / bấm bóng (chip); follow-through hướng mục tiêu;
  thân người ngả theo hướng sút; tay vung ngược giữ thăng bằng.
- Phân biệt clip (quan trọng, theo luật kỷ luật clip):
  - Soccer Penalty Kick.fbx (3.0s): CHỈ là sút kiểu penalty —
    đà ngắn, bóng chết, đối mặt thủ môn. Không map cho sút
    trong chạy hay sút một chạm.
  - Chip.fbx (3.3s): bấm bóng qua đầu (lob) — dùng cho chip
    qua thủ môn hoặc bấm bóng qua hàng thủ, không phải sút căng.
  - Scissor Kick.fbx (3.0s): xe đạp chổng ngược — chỉ cho bóng
    bổng acrobatique, không phải sút thường.
  - THIẾU: sút căng trong chạy, sút một chạm từ chuyền ngang,
    sút volley thường, sút xoáy má ngoài.

### FINISH — THÀNH CÔNG

- Theo file 54, sút có HAI cờ riêng, đừng trộn:
  - Cờ chất lượng: xGoT ≥ xG = SUCCESS về chất lượng — kể cả
    bị thủ môn cản vẫn SUCCESS nếu chất lượng sút xứng với mô
    hình (ví dụ sút xa xG 0.03, xGoT 0.25 nhưng không vào vẫn
    SUCCESS về chất lượng).
  - Cờ outcome: ghi bàn / không ghi bàn.
- Đọc được: bóng vào lưới; hoặc thủ môn phải cản phá (bóng
  trúng đích, đủ lực); bóng đi chệch khung thành = không trúng
  đích (xem thất bại).
- Sau đó: ăn mừng nếu vào; nếu không vào thì quay về vị trí /
  pressing lại; đội chuyển trạng thái tùy bóng bật ra đâu.

### FINISH — THẤT BẠI

- Sút không trúng đích (vọt xà, ra ngoài); sút quá nhẹ (thủ môn
  bắt gọn không khó); bị block (hậu vệ chắn trước khi sút);
  sút trúng cột/xà mà không vào = outcome failed (dù chất lượng
  có thể cao — giữ riêng hai cờ).
- Sau đó: quay về vị trí; nếu mất bóng thì đội chuyển sang
  phòng ngự / chống phản công.

### Clip

- Xem phân biệt ở ACT. Demo: timeline mẫu KHÔNG có shot → demo
  hiện không thể hiện được sút.

---

## 5. Tackle — xoạc đứng và xoạc trượt (ghi rõ trượt đất hiện CHƯA có clip thật)

### 5a. Xoạc chồm / xoạc đứng (standing tackle) — ĐÃ KIỂM CHỨNG KHUNG HÌNH

#### REACT

- Áp sát người cầm bóng (WALK/RUN); hạ trọng tâm; chân bước tới
  chặn hướng đi của đối thủ; chọn thời điểm khi đối thủ chạm
  bóng dài (bóng rời chân đối thủ >0.5m thì mới có cửa chọc).

#### ACT (đã nhìn thấy trên 8 khung hình rải đều, cả 2 clip)

- Người chồm về trước, hạ thấp (không xuống đất); chân trước
  GẬP GỐI bước tới chọc bóng (không duỗi thẳng); chân sau làm
  trụ; tay vung giữ thăng bằng; đầu hướng về phía bóng.
- Soccer Tackle.fbx (1.8s): một chu kỳ chồm — đứng → chồm tới
  → hạ thấp → thu về.
- Soccer Tackle (1).fbx (4.6s): nhiều chu kỳ chồm lặp lại trong
  một vòng, nhưng cùng bản chất: người luôn đứng, chân luôn
  gập, không có pha nào xuống đất.
- Bài học mô tả (ba bắt lỗi 2026-10-31): "thấp + chân trước"
  KHÔNG bằng "trượt chân duỗi" — mô tả phải đúng chi tiết nhìn
  thấy, không suy diễn thêm.

#### FINISH — THÀNH CÔNG

- Bóng bật ra khỏi chân đối thủ về phía đồng đội, hoặc giành
  lại được ngay (tackler thành new carrier).
- Đọc được: bóng đổi hướng khỏi chân đối thủ; đối thủ mất đà.
- Sau đó: tackler giữ bóng/triển khai hoặc chuyền ngay.

#### FINISH — THẤT BẠI

- Chọc trượt (bóng vẫn ở chân đối thủ); phạm lỗi (đá vào chân
  đối thủ thay vì bóng); bị qua mặt (đối thủ đi tiếp qua).
- Đọc được: đối thủ đi tiếp qua người xoạc; người xoạc mất đà,
  nằm/ngồi lại phía sau bóng (với xoạc đứng thì chỉ là mất đà
  đứng, không phải nằm đất).
- Sau đó: quay đầu chạy về bù vị trí; đồng đội bọc lót.
- Cờ PROVISIONAL (file 54 chưa định nghĩa cờ tackle): success =
  giành bóng sạch (bóng về đội mình, không phạm lỗi); failed =
  chọc trượt / phạm lỗi / bị qua mặt.

#### Clip

- Soccer Tackle.fbx, Soccer Tackle (1).fbx. Cả hai đều là xoạc
  chồm, không phải trượt đất.

### 5b. Xoạc trượt đất (slide tackle) — THIẾU CLIP, CẤM GÁN BỪA

#### REACT (luật bóng đá, chưa có clip để đối chiếu)

- Áp sát từ khoảng cách xa hơn xoạc đứng; lấy đà 2–3 bước;
  chọn thời điểm đối thủ chạm bóng dài; góc tiếp cận từ bên
  hông hoặc trước mặt (không xoạc từ sau lưng — dễ phạm lỗi).

#### ACT (luật bóng đá, CHƯA CÓ CLIP — không được mạo nhận là đã thấy)

- Thân người đổ xuống đất; chân duỗi THẲNG quét bóng; chân còn
  lại gập làm trụ trượt; tay chống đất giữ thăng bằng; người
  trượt trên mặt sân theo đà.
- Trong 24 clip hiện có, KHÔNG CÓ clip nào diễn được tư thế này
  (cả Tackle và Tackle (1) đều đã kiểm chứng là đứng).
- CẤM lấy Tackle / Tackle (1) làm trượt đất (luật cứng 1).

#### FINISH — THÀNH CÔNG / THẤT BẠI (luật bóng đá, chưa có clip)

- Thành công: quét trúng bóng sạch, bóng về đồng đội hoặc ra
  biên an toàn; người trượt đứng dậy ngay tiếp tục thi đấu.
- Thất bại: quét trượt (đối thủ nhảy qua / đi tiếp); phạm lỗi
  (quét vào chân đối thủ); bị qua mặt + nằm lại sau bóng, đội
  thiếu người chống phản công trong vài giây.
- Demo hiện KHÔNG thể hiện được trượt đất. Cần tìm clip khác
  (nguồn Mixamo khác hoặc clip trượt đất thật) rồi kiểm chứng
  bằng 8 khung hình trước khi map.

---

## 6. Header (đánh đầu)

### REACT

- Quan sát bóng bổng tới (hướng + điểm rơi); di chuyển vào điểm
  rơi; lấy đà nhảy 1–2 bước (nếu tranh chấp trên không); tay
  vung lấy đà.

### ACT (MÔ TẢ THEO LOẠI CLIP — chưa kiểm chứng khung hình từng clip)

- Bật nhảy; ưỡn thân về sau rồi gập bụng; TRÁN chạm bóng (không
  phải đỉnh đầu); mắt mở nhìn bóng lúc chạm; tay giữ thăng bằng
  trên không.
- 5 clip đều tồn tại nhưng CHƯA phân biệt được: clip nào là
  đánh đầu tấn công / phòng ngự / chuyền, clip nào có bóng trong
  động tác (các clip tên "Soccerball" ngụ ý có bóng, nhưng
  viewer bóng là vật thể riêng nên không tự khớp được).
  Muốn map chính xác cho từng loại đánh đầu thì phải kiểm chứng
  khung hình từng clip trước.

### FINISH — THÀNH CÔNG

- Bóng đi đúng hướng mục tiêu: vào lưới (tấn công); về chân
  đồng đội (chuyền); phá ra xa an toàn (phòng ngự).
- Sau đó: tiếp đất, quay về vị trí.

### FINISH — THẤT BẠI

- Bóng đi chệch / không đủ lực / bị đối thủ thắng không chiến
  (đối thủ nhảy cao hơn, chạm bóng trước).
- Sau đó: tiếp đất, quay về vị trí / chống phản công nếu mất
  bóng bổng.

### Clip

- Header.fbx (2.9s), Header (1).fbx (3.1s), Header Soccerball.fbx
  (3.8s), Header Soccerball (1).fbx (8.4s), Soccer Header.fbx
  (4.7s).
- Demo: không có header trong mẫu.

---

## 7. Nhận bóng / khống chế (first touch)

### REACT

- Quan sát bóng tới (hướng + tốc độ + độ nảy); di chuyển vào
  đường bóng; xoay thân mở góc xử lý tiếp (hướng chuyền/dẫn
  tiếp theo).

### ACT (MÔ TẢ THEO LOẠI CLIP — chưa kiểm chứng khung hình)

- Chạm đầu tiên hãm bóng: mu trong / lòng bàn chân (bóng sệt);
  đùi / ngực (bóng bổng vừa); thân hơi cúi; bóng dừng trong tầm
  chân (≤1m) thì mới gọi là khống chế được.
- Phân biệt (luật kỷ luật clip): Receive Soccerball.fbx (5.1s)
  là nhận bóng trước mặt; Stall Soccerball.fbx (6.5s) và
  Stall Soccerball (1).fbx (4.6s) là giữ bóng/tâng bóng cá nhân,
  KHÔNG map cho nhận bóng trong trận.

### FINISH — THÀNH CÔNG

- Bóng nằm gọn trong tầm chân, sẵn sàng chuyền/dẫn/sút tiếp;
  nhịp tấn công không gãy.
- Sau đó: chuyền/dẫn/sút ngay.

### FINISH — THẤT BẠI

- Bóng nảy xa khỏi chân (>1m), phải đuổi bóng, mất nhịp; bóng
  bật ra tới chân đối thủ.
- Sau đó: đuổi bóng / pressing lại ngay.

### 360° — giới hạn cứng (xem thêm mục cuối file)

- Chỉ có clip nhận bóng TRƯỚC MẶT. Nhận bóng hông / sau lưng,
  khống chế quay lưng = THIẾU clip. Đừng mạo nhận xoay người
  rồi khống chế là "xử lý 360°" — đó là hai bước (xoay rồi mới
  khống chế), không phải khống chế 360°.

### Clip

- Receive Soccerball.fbx. Demo: không có segment nhận bóng
  riêng trong mẫu (các pha nhận nằm trong khoảng REACT của
  chuyền, không tách được thành segment).

---

## 8. Chạy / chạy nhanh (locomotion)

### REACT

- Nhận tín hiệu: bóng đổi chủ / đồng đội ra hiệu / khoảng trống
  mở; quay đầu về hướng chạy; tăng tốc từ đứng yên/đi bộ.

### ACT

- Chạy: RUN IN PLACE.fbx (1.4s) — chạy tại chỗ, dùng cho sim di
  chuyển; tay vung nhịp nhàng; thân hơi chúi trước khi tăng tốc.
- Chạy nhanh (sprint): KHÔNG có clip sprint riêng — trong demo,
  sprint = RUN IN PLACE ở tốc độ phát cao hơn. Ghi rõ đây là kỹ
  thuật thay thế, không phải động tác sprint khác biệt (sải chân
  dài hơn, tần suất cao hơn là thứ clip sprint thật mới có).
- Đi bộ: WALK IN PLACE.fbx (5.6s).
- CẤM: RUN FOWARD / WALK FOWARD làm di chuyển sim (tự chạy gốc).

### FINISH

- Tới vị trí → dừng lại (Idle) hoặc chuyển sang hành động khác
  (chuyền/dẫn/xoạc); kiệt sức → tốc độ giảm theo fatigue
  (file 67), dễ sai lầm khi tranh chấp.
- Không có biến thể thành công/thất bại kiểu hành động bóng —
  "kết quả" của chạy là tới đúng vị trí đúng lúc, hoặc tới muộn
  (xem pressing muộn ở mục 1).

### Clip

- RUN IN PLACE.fbx, WALK IN PLACE.fbx. Demo: WALK 675 frame +
  RUN 30 frame trong mẫu — là nền cho REACT của các hành động.

---

## 9. Đứng vị trí / giữ đội hình (positioning)

### REACT

- Bóng di chuyển → cả khối dịch chuyển theo (shift); giữ cự ly
  đội hình; quan sát (quay đầu) — clip quét đầu chuyên biệt:
  THIẾU.

### ACT

- Đứng giữ vị trí: Idle.fbx (6.5s), Soccer Idle.fbx (13.7s), GLB
  sk.idle.anim (pose gốc được ba khen, không đổi); bước nhỏ
  điều chỉnh: WALK IN PLACE tốc độ thấp; thân thả lỏng.
- Đội hình là hàm của phase (file 55): Shape(phase) — 4-2-3-1
  chỉ là nhãn xuất phát, không phải shape cố định mọi phase.

### FINISH — "kết quả" ở tầng đội hình (không phải cờ cá nhân)

- Giữ được shape: cự ly đội hình ngắn, không bị xuyên tuyến,
  không hở khoảng giữa tuyến → đọc được qua vị trí tương đối
  của cả khối, không qua một cầu thủ.
- Vỡ shape: bị kéo lệch, hở khoảng giữa tuyến, đối thủ chuyền
  xuyên qua → đọc được qua khoảng trống giữa các tuyến.
- Sau đó: dịch chuyển tiếp theo bóng / tái tổ chức shape.

### Clip

- Idle.fbx, Soccer Idle.fbx, sk.idle.anim. Demo: phần lớn frame
  mẫu là Idle/WALK — là nền.

---

## Demo mapping — timeline mẫu thể hiện được gì, không thể hiện được gì

File: `timelines/mu-bou-sample-buildup-10s.json` (SAMPLE_ONLY_NOT_REAL_DATA).
Demo: `demo-timeline.html` + `demo-timeline.js` (mỗi cầu thủ chạy
clip riêng theo frame của mình; nhãn dưới tên gồm: động tác + pha
REACT/ACT/FINISH + kết quả + icon gauge V3).

### 6 đoạn hành động trong mẫu (đo từ file, không đoán)

| Đoạn | Pha | Kết quả (luật demo) | Ghi chú |
|---|---|---|---|
| MU_CB1 chuyền 0.0–0.9 | ACT từ t=0; REACT không có dữ liệu (timeline bắt đầu ngay ở động tác) | SUCCESS (chuỗi mắt xích tiếp theo: DM chuyền 1.6) | Bóng bắt đầu ở chân CB1 (0.00m) rồi trôi tới 5.74m cuối đoạn |
| MU_DM chuyền 1.6–3.4 | REACT 0.6–1.5 (WALK 1.49 m/s tiếp cận) → ACT → FINISH 3.5–4.0 | SUCCESS (CM1 chuyền 4.1) | Bóng KHÔNG ở chân DM trong cả đoạn (8.09m → 2.15m) — lệch đồng bộ, xem dưới |
| MU_CM1 chuyền 4.1–5.9 | REACT 3.1–4.0 (WALK 2.11 m/s) → ACT → FINISH 6.0 | SUCCESS (LW dẫn 6.1) | Bóng cách CM1 8.41–10.07m trong cả đoạn — lệch đồng bộ |
| MU_LW dẫn 6.1–7.9 | REACT 5.1–6.0 (RUN 3.33 rồi WALK 1.8) → ACT → FINISH 8.0–8.9 | SUCCESS (giữ bóng rồi chuyền 9.1) | Bóng cách LW 8.41–17.28m trong cả đoạn — lệch đồng bộ nặng nhất |
| MU_LW chuyền 9.1–10.0 | REACT 8.1–9.0 (WALK 1.8) → ACT tới khung cuối (FINISH không còn khung nào) | SUCCESS (bóng trùng đúng vị trí ST ở t=10.0) | Pha cuối duy nhất bóng tới đúng chân người nhận |
| BOU_DM xoạc 8.1–9.9 | REACT 7.1–8.0 (WALK 1.12) → ACT → FINISH khung 10.0 | FAILED (ghi chú event "không cướp được" + bóng vẫn ở LW, LW chuyền 9.1) | Bóng cách DM 9.42–26.22m trong cả đoạn — xoạc cách bóng tối thiểu 9m |

Luật pha của demo (ghi trong code, không phải luật trận thật):
REACT = 1s (10 frame) trước đoạn, chỉ khi cầu thủ đang WALK/RUN;
ACT = chính đoạn clip; FINISH = 1s (10 frame) sau đoạn.
Luật kết quả của demo (không phải cờ file 54): chuyền = mắt xích
đồng đội tiếp theo diễn ra hoặc bóng tới đúng chân đồng đội ở
khung cuối; dẫn bóng = chính cầu thủ đó giữ bóng rồi hành động
tiếp; xoạc = ghi chú event nói không cướp được → FAILED; còn
lại = CHƯA RÕ.

### Những gì demo CHƯA thể hiện được (ghi rõ, không giấu)

- Pressing cả 2 biến thể: mẫu không có segment pressing nào.
- Biến thể THẤT BẠI của chuyền và dẫn bóng: 4 chuyền + 1 dẫn
  trong mẫu đều SUCCESS theo luật demo.
- Biến thể THÀNH CÔNG của xoạc: mẫu chỉ có 1 xoạc và nó FAILED.
- REACT của CB1: timeline bắt đầu ngay ở động tác (t=0).
- FINISH của LW chuyền cuối: đoạn kết thúc đúng khung cuối
  timeline (t=10.0) nên không còn khung hồi phục nào.
- Trượt đất, sút, đánh đầu, nhận bóng riêng: mẫu không có.
- Xử lý bóng hông/sau (360°): xem mục dưới.

### Timeline cần bổ sung để thể hiện đủ (đề xuất, không tự bịa)

1. Trường event: `contact_t` (thời điểm/khung chân chạm bóng)
   và `receiver` (id người nhận) cho mỗi event chuyền/dẫn/sút.
2. Bóng trong frame: trước contact phải ở chân người diễn
   (≤0.5m); sau contact đi về phía người nhận; ở khung tiếp
   nhận, bóng phải ở chân người nhận (≤0.5m) — hiện tại mẫu vi
   phạm cả ba (xem số audit dưới).
3. Trường outcome riêng cho mỗi event (theo contract file 54:
   expectation + outcome), thay vì để demo suy từ chuỗi mắt
   xích / ghi chú.
4. Segment pressing (tiếp cận + kìm kẹp + tranh cướp) kèm outcome
   effective/bypassed theo file 34.
5. Ít nhất 1 chuyền hỏng, 1 dẫn hỏng, 1 xoạc thành công (để đủ
   cả 2 biến thể mỗi hành động).
6. Cửa sổ sau mỗi đoạn ≥1s (để FINISH hiển thị được, không bị
   cụt như LW chuyền cuối).

---

## Bóng đồng bộ với chân trong pha ACT + kiểm tra 360° (số audit từ timeline mẫu)

### Bóng lệch khỏi chân — số đo thật

Khoảng cách Euclid bóng ↔ cầu thủ đang ACT (xem bảng demo
mapping ở trên). Tóm tắt: chỉ CB1 lúc bắt đầu (0.00m) và ST lúc
kết thúc (0.00m) là bóng ở chân; còn lại bóng cách chân tác động
từ 2.15m tới 26.22m trong suốt đoạn ACT. Nặng nhất: LW dẫn bóng
mà bóng cách 8.41–17.28m; BOU_DM xoạc mà bóng cách tối thiểu 9m.

Đây chính là lỗi video Geografifa nêu: "chuyền không đến chân
đồng đội ở trạng thái dễ đỡ". Demo xử lý đúng lệnh: KHÔNG tự
kéo bóng về chân cầu thủ (đó là bịa đường bóng). Thay vào đó,
demo hiển thị chỉ báo lệch đồng bộ nhìn thấy được: đường đứt đỏ
nối bóng với cầu thủ đang ACT khi cách nhau >1.5m + dòng HUD
"⚠ Bóng lệch khỏi chân … — dữ liệu mẫu chưa đồng bộ bóng-chân".
Lỗi lộ ra thì mới sửa được dữ liệu; giấu lỗi bằng cách kéo bóng
về chân thì demo đẹp giả, dữ liệu vẫn sai.

### Kiểm tra 360° — kết quả: demo hiện KHÔNG làm được

Góc tiếp cận đo theo quy ước: góc giữa hướng mặt người nhận và
hướng từ người nhận tới bóng (0° = bóng trước mặt, 90° = bên
hông, 180° = sau lưng). Kết quả trên mẫu:

| Người nhận | Thời điểm | Góc | Phân loại | Bóng cách người nhận |
|---|---|---|---|---|
| MU_DM nhận từ CB1 | t=1.6 | 140.5° | PHÍA SAU | 8.09m |
| MU_CM1 nhận từ DM | t=4.1 | 148.3° | PHÍA SAU | 10.07m |
| MU_LW nhận từ CM1 | t=6.1 | 128.4° | BÊN HÔNG | 17.28m |
| MU_ST nhận từ LW | t=10.0 | — (bóng trùng vị trí) | Không có hướng tiếp cận | 0.00m |

Kết luận hai tầng, đều THIẾU:

- Tầng timeline: không có pha nhận bóng nào mà bóng thực sự tới
  chân từ bất kỳ hướng nào (trừ điểm cuối script sẵn, nơi bóng
  trùng vị trí nên không có hướng tiếp cận). Các góc 128–148°
  chỉ mô tả đường bóng script lỏng lẻo, không phải hình học tiếp
  nhận thật. Mẫu này không kiểm tra được 360°.
- Tầng clip: chỉ có clip nhận bóng trước mặt (Receive/Stall).
  Không có clip nhận bóng hông / sau lưng / khống chế quay lưng.
- Muốn kiểm tra thật cần: (i) timeline có pha bóng tới chân
  (≤0.5m) từ hông (>45°) và sau lưng (>135°), với heading người
  nhận ghi đúng; (ii) clip trap hông / khống chế quay lưng, hoặc
  ít nhất quy tắc "xoay người đối diện bóng trước rồi mới khống
  chế" được ghi rõ là cách xử lý thay thế — chứ không được mạo
  nhận xoay rồi khống chế là xử lý 360°.

---

## Gap mở (chưa có clip / chưa có dữ liệu — không bịa)

- Xoạc trượt đất: THIẾU clip (cần tìm clip khác + kiểm chứng 8
  khung hình trước khi map).
- Thủ môn bay người: THIẾU clip.
- Kìm kẹp pressing (containment side-on): THIẾU clip.
- Quét đầu quan sát (scanning): THIẾU clip.
- Sprint chuyên biệt: THIẾU clip (tạm dùng RUN IN PLACE tăng tốc
  độ phát, ghi rõ).
- Sút trong chạy / sút một chạm / volley thường: THIẾU clip.
- Nhận bóng hông / sau lưng: THIẾU clip.
- Cờ pressing / cờ tackle / cờ tranh chấp tay đôi: file 54 chưa
  định nghĩa chính thức — atlas dùng định nghĩa PROVISIONAL từ
  file 34, ghi rõ.
- Timeline mẫu: thiếu contact_t, receiver, outcome riêng,
  pressing segments, biến thể thất bại/thành công còn thiếu, cửa
  sổ FINISH ≥1s (xem mục "Timeline cần bổ sung").
- Baseline giải thật cho từng loại action (file 54 gap 1): chưa
  có — cờ trong atlas này là cờ theo kỳ vọng của từng action,
  chưa so được với baseline giải.

---

## Phụ lục đối chiếu 2026-10-31 — Atlas vs checklist role×state open-football (`player_state_transitions.dot`)

Phụ lục này CHỈ thêm vào cuối file, không sửa bất kỳ mục nào phía
trên. Nguồn đối chiếu: file `.dot` đọc nguyên văn (node `label`
+ edge `tooltip`); file này không có glossary/định nghĩa cho từng
state, nên mọi phân biệt ngữ nghĩa không có trong `.dot` đều được
đánh dấu UNVERIFIED thay vì đoán.

### Nguyên tắc xếp loại (đọc trước khi dùng bảng)

- COVERED: atlas mô tả đúng hành vi đó — thành hành động riêng,
  thành pha của một hành động, hoặc thành subtype/variant đã nêu
  tên (ví dụ Crossing là subtype của Chuyền ở mục 2,
  DistanceShooting là variant của Sút ở mục 4).
- ĐÃ THIẾU SẴN (atlas đã ghi THIẾU): state khớp đúng một mục
  THIẾU đã có trong atlas — không tính là gap mới, nhưng vẫn
  chưa có nội dung.
- GAP MỚI: state không có hành động, không có pha, và không có
  mục THIẾU nào trong atlas nhắc tới. Đây mới là danh sách gap
  của phụ lục này.
- Một từ xuất hiện thoáng qua trong outcome của hành động khác
  (ví dụ "phá ra xa" trong FINISH phòng ngự của Header) KHÔNG
  tính là coverage cho một state độc lập (ví dụ Clearing).
- Ngược lại, một hành động/pha trong atlas mà `.dot` không có
  state tương ứng được liệt kê riêng ở mục (c), không tính vào
  gap của `.dot`.

### (a) Số lượng state đã đếm trực tiếp từ file `.dot`

Đếm theo node `label` đã định nghĩa (không đếm theo dải ID, vì
dải ID có lỗ hổng — xem ghi chú dưới):

| Nhóm | Số state |
|---|---|
| Goalkeeper | 16 |
| Defender | 21 |
| Midfielder | 19 |
| Forward | 19 |
| Shared: Injured | 1 |
| **Tổng** | **76** |

Ghi chú về con số cũ: ước lượng trước đây nói Defender 22 là
SAI theo file này — dải ID Defender chạy s200–s221 (22 số) nhưng
không có node nào mang label s203, nên chỉ có 21 state thật.
Tương tự: Goalkeeper thiếu s101, s113, s115, s116 (dải s100–s119
nhưng chỉ 16 node); Midfielder thiếu s301, s313 (dải s300–s320
nhưng chỉ 19 node); Forward đủ cả dải s400–s418 (19 node).
Không được bịa state cho các ID trống.

Bảng tổng hợp đối chiếu (31 COVERED + 1 ĐÃ THIẾU SẴN + 44 GAP MỚI = 76):

| Nhóm | State | COVERED | ĐÃ THIẾU SẴN | GAP MỚI |
|---|---|---|---|---|
| Goalkeeper | 16 | 2 | 1 | 13 |
| Defender | 21 | 9 | 0 | 12 |
| Midfielder | 19 | 10 | 0 | 9 |
| Forward | 19 | 10 | 0 | 9 |
| Shared (Injured) | 1 | 0 | 0 | 1 |
| Tổng | 76 | 31 | 1 | 44 |

Các state COVERED (để kiểm tra lại, tên copy nguyên văn từ `.dot`):

- Goalkeeper: "Goalkeeper: Standing" (mục 9), "Goalkeeper: Walking" (mục 8).
- Defender: "Defender: Standing" (mục 9), "Defender: Passing" (mục 2),
  "Defender: Running" (mục 8), "Defender: Heading" (mục 6),
  "Defender: Tackling" (mục 5a, xoạc đứng),
  "Defender: Pressing" (mục 1), "Defender: Walking" (mục 8),
  "Defender: Shooting" (mục 4), "Defender: Crossing" (subtype của
  mục 2 — xem caveat dưới).
- Midfielder: "Midfielder: Standing" (mục 9),
  "Midfielder: Dribbling" (mục 3), "Midfielder: Crossing" (subtype
  của mục 2), "Midfielder: Passing" (mục 2),
  "Midfielder: Running" (mục 8), "Midfielder: DistanceShooting"
  (variant của mục 4; luật sút xa ≥25m đã nêu ở mục 4/file 54),
  "Midfielder: Pressing" (mục 1), "Midfielder: Tackling" (mục 5a),
  "Midfielder: Shooting" (mục 4), "Midfielder: Heading" (mục 6).
- Forward: "Forward: Standing" (mục 9), "Forward: Walking" (mục 8),
  "Forward: Passing" (mục 2), "Forward: Dribbling" (mục 3),
  "Forward: Shooting" (mục 4), "Forward: Heading" (mục 6),
  "Forward: Running" (mục 8), "Forward: Pressing" (mục 1),
  "Forward: Crossing" (subtype của mục 2),
  "Forward: Tackling" (mục 5a).

Caveat cho Crossing và DistanceShooting: chỉ tính là COVERED ở
mức "đã nêu tên là subtype/variant" — kỹ thuật ACT riêng cho
tạt bóng (từ biên, bóng vào box) và cho sút xa (đà/lực) chưa có
mục riêng trong atlas. Caveat này không đẩy chúng sang gap mới,
nhưng không được đọc là "đã đủ kỹ thuật".

### (b) Danh sách gap mới — mọi ROLE×STATE không có coverage trong atlas

Mỗi dòng ghi đúng một loại nội dung atlas cần bổ sung:
hành động mới / pha mới / biến thể outcome mới / mục state mới.

#### Goalkeeper — 13 gap mới

- "Goalkeeper: Jumping" — hành động mới (nhảy cứu thua của thủ
  môn; cú nhảy trong mục Header là đánh đầu, không phải nhảy
  cứu thua nên không tính).
- "Goalkeeper: Catching" — hành động mới (bắt bóng).
- "Goalkeeper: Punching" — hành động mới (đấm bóng).
- "Goalkeeper: Kicking" — hành động mới (phát bóng bằng chân;
  mục Sút chỉ mô tả sút của cầu thủ ngoài, không phải phát bóng
  thủ môn).
- "Goalkeeper: Clearing" — hành động mới (phá bóng của thủ môn;
  "phá ra xa" trong FINISH của Header không phải action Clearing).
- "Goalkeeper: Holding Ball" — hành động mới (giữ bóng trong tay
  thủ môn; khác Stall/tâng bóng, vốn đã bị loại khỏi map).
- "Goalkeeper: Throwing" — hành động mới (ném phát bóng).
- "Goalkeeper: Picking Up Ball" — hành động mới (nhặt/cúi lấy
  bóng của thủ môn; khác Take Ball bóng lỏng của cầu thủ ngoài).
- "Goalkeeper: Distributing" — hành động mới (phát động tấn công
  của thủ môn; cần quyết trước khi viết: đây là hành động tổng
  hợp gom Throwing/Kicking, hay chỉ là pha chuyển tiếp — xem
  UNVERIFIED).
- "Goalkeeper: Coming Out" — hành động mới (băng ra khỏi khung
  thành; chạy ở mục 8 chỉ là di chuyển chung, không mô tả quyết
  định/vị trí băng ra của thủ môn).
- "Goalkeeper: Returning to Goal" — pha mới (quay về khung thành
  của thủ môn; khác Returning chung của cầu thủ ngoài).
- "Goalkeeper: Preparing for Save" — pha mới (tư thế sẵn sàng
  cứu thua, đứng trước Diving/Catching; mục 9 Idle chỉ là đứng
  giữ vị trí chung, không phải tư thế set của thủ môn).
- "Goalkeeper: Take Ball" — hành động mới (lấy bóng lỏng; xem
  ghi chú chung về Take Ball dưới bảng Forward).

#### Defender — 12 gap mới

- "Defender: Covering" — pha mới của positioning phòng ngự (bọc
  lót; atlas chỉ nhắc "đồng đội bọc lót" trong FINISH của Tackle,
  chưa mô tả bọc lót là pha gì).
- "Defender: Pushing Up" — pha mới của positioning (dâng hàng
  thủ lên; shift khối ở mục 9 chỉ là dịch chuyển theo bóng, không
  phải dâng tuyến có chủ đích).
- "Defender: Intercepting" — hành động mới (cắt đường chuyền;
  "cắt đường chuyền" trong FINISH phối hợp của Pressing là kết
  quả của episode pressing, không phải hành động Intercepting
  độc lập; "bóng bị cắt" trong FINISH thất bại của Chuyền cũng
  chỉ là outcome phía người chuyền).
- "Defender: Marking" — pha mới (kèm người; khác containment
  pressing ở mục 1, vốn là kèm bóng/người cầm bóng).
- "Defender: Clearing" — hành động mới (phá bóng; xem ghi chú ở
  Goalkeeper: Clearing).
- "Defender: Tracking Back" — pha mới của locomotion/positioning
  (chạy về bù vị trí khi đội mất bóng; "quay đầu chạy về" trong
  FINISH của Pressing/Tackle chỉ là câu hậu quả, chưa phải pha
  Tracking Back).
- "Defender: Holding Line" — pha mới của positioning (giữ hàng
  ngang/bẫy việt vị; mục 9 nói giữ shape chung, chưa mô tả giữ
  line là gì).
- "Defender: Returning" — pha mới của locomotion/positioning
  (trở về vị trí sau khi tham gia hành động; khác Tracking Back
  ở tính chất — xem UNVERIFIED).
- "Defender: Take Ball" — hành động mới (lấy bóng lỏng; xem ghi
  chú chung dưới bảng Forward).
- "Defender: Guarding" — pha mới (guard không gian/đối thủ; xem
  UNVERIFIED về phân biệt với Covering/Marking).
- "Defender: Attacking Corner" — pha mới (dâng lên tham gia phạt
  góc tấn công; atlas hoàn toàn không có nội dung set-piece).
- "Defender: Overlapping" — pha mới của locomotion (chạy chồng
  biên vượt đồng đội; atlas không có pha chạy không bóng nào
  ngoài shift khối ở mục 9).

#### Midfielder — 9 gap mới

- "Midfielder: Supporting Attack" — pha mới của positioning (hỗ
  trợ tấn công không bóng; REACT của Chuyền chỉ nhắc đồng đội di
  chuyển vào vị trí nhận, chưa phải pha Supporting Attack).
- "Midfielder: Switching Play" — biến thể mới của Chuyền (chuyển
  hướng tấn công; các class ở file 61 không có switching play).
- "Midfielder: Returning" — pha mới (như Defender: Returning).
- "Midfielder: Resting" — pha mới của positioning († UNVERIFIED:
  chưa phân biệt được Resting với Standing/Idle ở mục 9 — xem
  mục (d)).
- "Midfielder: Take Ball" — hành động mới (như Defender).
- "Midfielder: Intercepting" — hành động mới (như Defender).
- "Midfielder: Creating Space" — pha mới của locomotion/
  positioning (di chuyển tạo khoảng trống cho đồng đội; khác
  Supporting Attack ở mục đích — xem UNVERIFIED).
- "Midfielder: Guarding" — pha mới (như Defender: Guarding).
- "Midfielder: Holding Width" — pha mới của positioning (giữ
  chiều rộng tấn công; mục 9 nói giữ shape chung, chưa mô tả
  giữ width).

#### Forward — 9 gap mới

- "Forward: Running In Behind" — pha mới của locomotion (chạy
  xé sau lưng hàng thủ; mục 8 chỉ có chạy chung, không có pha
  chạy in-behind).
- "Forward: Finishing" — biến thể outcome mới của Sút (†
  UNVERIFIED: chưa phân biệt được Finishing với Shooting — xem
  mục (d); nếu chỉ là sút cự ly gần thì là variant, nếu là pha
  chạm cuối trong box gồm cả đệm bóng/đánh đầu thì cần tách
  riêng).
- "Forward: Creating Space" — pha mới (như Midfielder).
- "Forward: Cross Receiving" — pha mới của Nhận bóng (nhận tạt
  trong box: chạy đón + chạm cuối; mục 7 chỉ có nhận trước mặt
  từ chuyền thường, không có nhận tạt).
- "Forward: Assisting" — biến thể outcome mới của Chuyền (chuyền
  thành bàn — kiến tạo; cờ keypass ở mục 2 chỉ yêu cầu đồng đội
  nhận xong dứt điểm được, chưa yêu cầu thành bàn, nên chưa phải
  assist).
- "Forward: Take Ball" — hành động mới (như Defender).
- "Forward: Intercepting" — hành động mới (như Defender).
- "Forward: Returning" — pha mới (như Defender: Returning).
- "Forward: Resting" — pha mới († UNVERIFIED như Midfielder:
  Resting).

#### Shared — 1 gap mới

- "Injured" — mục state mới (trạng thái chấn thương/nằm sân +
  hồi phục; không phải một hành động bóng). Atlas chỉ có ứng
  viên Soccer Trip cho "ngã sau va chạm" (chưa map chính thức),
  và vùng kiểm tra chấn thương khi kiệt sức (file 67) — cả hai
  đều không phải state Injured. Lưu ý từ `.dot`: Injured có edge
  về "Forward: Standing" và "Midfielder: Standing" (trở lại vị
  trí sau chấn thương), và edge vào từ "Forward: Running" và
  "Midfielder: Holding Width" — nhưng đó chỉ là edge, không phải
  định nghĩa chấn thương.

Ghi chú chung về Take Ball (cả 4 role): trong `.dot`, Take Ball
là đích của rất nhiều edge mang tooltip "loose_ball_override"
(từ Covering, Pressing, Guarding, Intercepting, Running,
Returning, Creating Space, v.v.). Điều đó ủng hộ cách đọc Take
Ball = lấy bóng lỏng khi bóng không thuộc về ai, khác với Tackle
(tranh bóng với người cầm bóng) và khác với Receive (nhận bóng
từ chuyền đồng đội). Nhưng ranh giới chính xác Take Ball vs
Intercepting (cắt chuyền thì bóng có tính là "lỏng" không?) vẫn
UNVERIFIED — xem mục (d). Vì vậy Take Ball được xếp là hành
động mới, không gộp vào Tackle hay Receive.

### Đối chiếu với danh sách THIẾU đã có trong atlas (không phải gap mới)

- "Goalkeeper: Diving" — KHỚP ĐÚNG mục THIẾU đã có: "Thủ môn bay
  người: THIẾU". Đây là state `.dot` duy nhất khớp trực tiếp một
  mục THIẾU của atlas. GK vẫn là nhóm thiếu nặng nhất (13 gap
  mới + Diving đã thiếu sẵn = 14/16 state GK chưa có nội dung).
- Tackling, slide variant: các state Tackling đã COVERED qua mục
  5a (xoạc đứng); trượt đất ở mục 5b vẫn là sub-gap về clip, không
  phải state gap mới, vì `.dot` không tách standing/slide.
- Kìm kẹp pressing (mục 1, THIẾU clip containment side-on):
  KHÔNG có state `.dot` nào tên Containment/Jockeying. Ứng viên
  gần nhất là "Defender: Guarding" / "Midfielder: Guarding" và
  "Defender: Covering" — nhưng mapping này UNVERIFIED (xem mục
  (d)), nên containment vẫn là gap riêng của atlas, đồng thời
  Guarding/Covering vẫn đứng riêng trong danh sách gap mới.
- Các mục THIẾU còn lại của atlas (scanning, sprint chuyên biệt,
  sút trong chạy/một chạm/volley, nhận bóng hông/sau lưng) không
  có state `.dot` tương ứng — chúng thuộc mục (c), không phải
  gap của `.dot`.

### (c) Chiều ngược — hành động/pha trong atlas KHÔNG có state tương ứng trong `.dot`

- Toàn bộ mục 7 Nhận bóng / khống chế (nhận trước mặt, first
  touch ≤1m, và cả phần THIẾU nhận hông/sau lưng/360°): `.dot`
  không có state Receive hay Control nào. Gần nhất chỉ là Take
  Ball (bóng lỏng, xem trên) và "Forward: Cross Receiving" (chỉ
  cho tiền đạo, chỉ cho nhận tạt).
- Sprint / jog / walk theo tầng effort ở mục 8 + gauge fatigue
  file 67: `.dot` chỉ có Running và Walking, không có Sprint,
  không có Jog, không có tầng tốc độ/mệt nào.
- Shape(phase) của đội hình ở mục 9 (4-2-3-1 chỉ là nhãn xuất
  phát, khối shift, vỡ shape): `.dot` là máy trạng thái từng cầu
  thủ, không có state đội hình nào.
- Quét đầu quan sát (scanning, mục 9 THIẾU): không có state
  Scanning nào trong `.dot`.
- Kìm kẹp/containment side-on của Pressing (mục 1 THIẾU): không
  có state Containment/Jockeying nào (xem đối chiếu ở trên).
- Xoạc trượt đất ở mục 5b: `.dot` chỉ có Tackling chung, không
  tách slide.
- Ứng viên Soccer Spin (xoay người thoát pressing) và Soccer
  Trip (ngã sau va chạm): không có state Spin/Trip nào trong
  `.dot` (Trip gần Injured nhất nhưng ngã ≠ chấn thương).
- Stall/tâng bóng cá nhân: atlas đã loại khỏi map, và `.dot`
  cũng không có state tương ứng — hai bên đồng thuận là không
  tính.
- Chi tiết episode/outcome trong atlas mà `.dot` chỉ có một
  state trơn: Pressing effective/bypassed, phối hợp/đơn độc,
  counterpress 5s (chỉ có Pressing); các class chuyền file 61
  (chỉ có Passing); cờ kép của Sút xGoT vs outcome, và các
  subtype penalty/chip/scissor kick (chỉ có Shooting, cộng
  DistanceShooting cho tiền vệ); các loại đánh đầu tấn công/
  phòng ngự/chuyền (chỉ có Heading).

### (d) UNVERIFIED — tên state chưa diễn giải chắc chắn, không đoán

File `.dot` chỉ cho label + edge, không cho định nghĩa. Những
điểm sau KHÔNG được dùng để gộp/tách state khi viết atlas, cho
tới khi có định nghĩa từ nguồn của `.dot` hoặc từ luật bóng đá
được chốt riêng:

- Covering vs Marking vs Guarding: ba state phòng ngự không bóng
  cùng tồn tại ở Defender (Guarding còn có ở Midfielder) nhưng
  `.dot` không nói khác nhau ở điểm nào (kèm người? kèm không
  gian? bọc lót đồng đội?). Atlas hiện chỉ có manh mối: kèm bóng
  (pressing containment) ≠ kèm người (Marking) là suy luận, chưa
  phải định nghĩa — ghi là UNVERIFIED.
- Finishing vs Shooting (Forward): không rõ Finishing là sút cự
  ly gần, là chạm cuối mọi loại (sút/đánh đầu/đệm), hay là pha
  sau Shooting.
- Resting vs Standing (Midfielder, Forward): không rõ Resting là
  tư thế đứng nghỉ, là vị trí nghỉ không tham gia bóng, hay là
  trạng thái hồi sức; Idle ở mục 9 có thể đã bao phủ một phần —
  chưa kết luận được.
- Take Ball vs Intercepting vs Tackling: ranh giới bóng lỏng /
  cắt chuyền / tranh bóng chưa có định nghĩa (xem ghi chú Take
  Ball ở mục (b)).
- Distributing vs Throwing/Kicking (Goalkeeper): chưa rõ
  Distributing là hành động riêng hay chỉ là tên gom của
  Throwing + Kicking (+ Clearing).
- Returning vs Tracking Back vs "Goalkeeper: Returning to Goal":
  ba "trở về" khác nhau ở trigger nào (sau hành động / khi mất
  bóng / về khung thành) chưa có định nghĩa; edge trong `.dot`
  cho thấy chúng nối tới các state khác nhau nhưng không giải
  thích.
- Supporting Attack vs Creating Space vs Holding Width: ba pha
  không bóng tấn công chưa có ranh giới (hỗ trợ? tạo khoảng
  trống cho ai? giữ width ở đâu?).
- Pushing Up vs Holding Line: hai state hàng thủ chưa rõ quan hệ
  (dâng lên rồi giữ line mới, hay hai chế độ khác nhau).
- Clearing: chưa rõ Clearing là hành động phá bóng bằng chân,
  hay mọi đường bóng phá ra xa (kể cả đánh đầu phá, đấm phá của
  thủ môn) đều tính là Clearing.
- Assisting vs keypass: chưa rõ Assisting trong `.dot` có yêu cầu
  thành bàn hay chỉ cần tạo cơ hội (atlas mới định nghĩa keypass
  = nhận xong dứt điểm được).
- Cross Receiving vs Finishing vs Heading (Forward): nhận tạt
  xong dứt điểm thì tính vào state nào chưa rõ.
- "Goalkeeper: Jumping": chưa rõ là nhảy cứu thua, nhảy bắt bóng
  bổng, hay cả hai (edge nối tới Punching và Preparing for Save
  gợi ý cả hai, nhưng đó chỉ là suy từ edge, không phải định
  nghĩa).
- "Midfielder: DistanceShooting": đã xếp COVERED theo tên, nhưng
  ngưỡng "distance" (bao xa thì tính) không có trong `.dot` —
  atlas đang mượn ngưỡng ≥25m từ file 54, ghi rõ là mượn, chưa
  phải định nghĩa của `.dot`.

Kết luận nhanh của phụ lục: atlas bao phủ tốt các hành động có
bóng của cầu thủ ngoài (chuyền, dẫn, sút, đánh đầu, xoạc đứng,
pressing) nhưng gần như trống ở hai mảng: (1) toàn bộ thủ môn
trừ đứng/đi bộ (14/16 state chưa có nội dung), và (2) các pha
không bóng / phòng ngự vị trí (Covering, Marking, Guarding,
Holding Line, Tracking Back, Returning, Creating Space, Holding
Width, Supporting Attack, Running In Behind, Overlapping) cùng
với hai hành động bóng lỏng/cắt bóng (Take Ball, Intercepting)
ở cả ba tuyến ngoài.
