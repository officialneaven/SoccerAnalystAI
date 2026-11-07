# Phân rã 1v1 — MU vs Bournemouth (batch 1)

## Nguồn và phương pháp

- **Video nguồn:** `videos/Manchester_United_vs_AFC_Bournemouth.mp4` (1.727.437.272 byte,
  6468,6 giây = 107,8 phút, 1280×720, 25 fps). File local, không tải lại.
- **Trận đấu:** MU 0–3 Bournemouth, Old Trafford, Premier League 2026/27 (ngày 25/10 theo
  hồ sơ file 38). Áo đỏ = MU, áo trắng = Bournemouth.
- **Cách tìm bàn thắng:** trích crop bảng tỉ số mỗi 30 giây video, đọc bảng → 3 bước chuyển
  0-0→0-1, 0-1→0-2, 0-2→0-3; sau đó trích dày (0,5–4 fps) quanh từng bước chuyển để phân rã
  chuỗi 1v1 dẫn tới bàn. Các pha open-play: trích 0,5 fps ở 4 cửa sổ rải khắp trận rồi zoom
  4 fps vào pha đấu rõ nhất.
- **Ánh xạ giờ video → phút trận (đo từ bảng tỉ số, sai số seek ±1–2 giây):**
  hiệp 1: phút trận = video − 276 giây; hiệp 2: phút trận = video − 552 giây.
  Hiệp giữa bị cắt gọn nhiều trong bản ghi này (không đủ 15 phút nghỉ).
- **Đính chính so với nhận diện trước:** lần nhận diện trước ghi "0-3 ở phút 90+5" — SAI.
  Bàn thứ 3 diễn ra ở phút 70:24; khung hình 90+5 chỉ hiển thị tỉ số chung cuộc, không phải
  thời điểm ghi bàn.

## Lưu ý trung thực (đọc trước khi dùng file này)

- Đây là **phim truyền hình (broadcast camera: lia, cắt, cận cảnh, replay)**, KHÔNG phải
  dữ liệu tracking. Không có tọa độ cầu thủ, không có tốc độ đo bằng mét/giây, không có
  góc tiếp cận đo chính xác — mọi thông số motion dưới đây là **ước lượng bằng mắt từ khung
  hình**, và chỗ nào không nhìn rõ đều ghi UNKNOWN, không bịa.
- **Tên cầu thủ chỉ ghi khi đọc được trên áo trong khung hình.** Số áo đọc được thì ghi số;
  tên suy từ số áo chỉ dùng khi cùng một số áo đã đọc được tên ở một khung hình khác
  TRONG CÙNG TRẬN (ghi rõ nguồn), còn lại ghi "chưa xác định".
- Các số áo + tên đã đọc được trong trận này (dùng cho batch sau):
  MU: 2 DALOT, 5 MAGUIRE, 7 MOUNT, 10 CUNHA, 15 YORO, 26 HEAVEN, 31 LACEY.
  Bournemouth: 5 HILL, 9 EVANILSON, 11 GANNON-DOAK, 14 ANTÓNIO S., 16 TAVERNIER, 37 RAYAN.
  MU 6/17/18/20 và BOU 3/4/12/19: chỉ thấy số, chưa đọc được tên.

## Chuỗi bàn thắng

### G1-A — Xoạc trượt phạm lỗi dẫn tới đá phạt (bàn 1 bắt đầu từ đây)

- **Thời điểm:** video 2491,0 giây; **phút trận 36:55** (bảng tỉ số đọc được 36:55, tỉ số 0-0).
- **Loại duel:** tackle-vs-carrier (slide tackle) → phạm lỗi.
- **Cầu thủ:** MU (áo đỏ, tóc dài buộc sau, số áo KHÔNG đọc được — lưng quay về camera)
  xoạc bóng của cầu thủ Bournemouth (áo trắng; số 12 và 37 đứng gần đó, người bị xoạc
  không xác định rõ trong khung hình).
- **Kết quả:** phạm lỗi, trọng tài cho Bournemouth đá phạt (chuỗi dừng bóng, cầu thủ tụ lại
  ở 2492–2500, đá phạt được sắp xếp từ 2510).
- **Motion (nhìn thấy được):** tackler chạy nước rút rồi đổ người xuống đất, hông chạm đất,
  chân trước duỗi thẳng về phía bóng, chân sau gập, một tay chống sau giữ thăng bằng;
  bóng nằm ngay trước mũi chân trước, sắp chạm hoặc vừa chạm. Hướng xoạc: từ phía
  bên/hơi sau so với hướng chạy của người cầm bóng, cắt ngang đường chạy.
  Tốc độ trước xoạc: nước rút.
- **Bằng chứng:** `videos/decomp-1v1/g1-tackle-foul/` (before = 2490,5; contact = 2491,0;
  after = 2491,5).
- **Ghi chú cho motion layer:** đây là **xoạc trượt đất THẬT** — khác hẳn 2 clip
  Soccer Tackle / Soccer Tackle (1) của Mixamo (chỉ là xoạc chồm đứng, đã xác minh).
  Slide thật vẫn là clip THIẾU trong atlas.

### G1-B — Đá phạt thành bàn (bàn 1, 0-1)

- **Thời điểm:** video 2534,0–2535,5 giây; **phút trận 37:39–37:40** (bóng vào lưới ~2535,0).
- **Loại duel:** đá phạt trực tiếp vs hàng rào + thủ môn.
- **Cầu thủ:** người đá phạt Bournemouth: **37 RAYAN (PROVISIONAL)** — 37 đứng một mình
  ở vị trí đá phạt lúc sắp xếp (khung 2524,5); nhưng lúc 2509,5 có HAI cầu thủ trắng (19 +
  một người) đứng trên bóng, và khung hình lúc sút không đủ rõ để khẳng định ai là người
  sút cuối cùng. Hàng rào MU: các áo đỏ 2, 5, 15, 16, 17, 18, 20, 26 đứng thành hàng.
  Thủ môn MU: áo tối, số không đọc được.
- **Kết quả:** BÀN THẮNG, 0-1.
- **Motion:** bóng đi theo đường cong cao từ cánh trái vào vòng cấm, rơi xuống khu vực
  cầu môn; nhóm cầu thủ hai đội nhảy tranh chấp ở chấm phạt đền nhưng **không nhìn thấy
  cú đánh đầu chạm bóng nào trong góc quay trực tiếp**; bóng đi thẳng vào lưới ở
  2535,0. Thủ môn đứng gần vạch vôi, phản ứng muộn, đổ người xuống đất sau khi bóng
  đã qua vạch. Đường bóng sau tiếp xúc: cung liên tục, không thấy đổi hướng rõ.
- **UNKNOWN:** đá phạt này là sút thẳng vào lưới hay có một cú chạm đầu làm đổi hướng
  (flick-on) trong nhóm nhảy — góc quay trực tiếp không phân giải được; replay quay chậm
  từ góc sau cầu môn cũng không cho thấy điểm chạm rõ. Ghi là UNKNOWN, không chọn một
  trong hai.
- **Bằng chứng:** `videos/decomp-1v1/g1-fk-goal/` (before = 2534,0; contact ≈ 2534,75;
  after = 2535,5).
- **Ghi chú cho motion layer:** cần clip đá phạt (delivery + hàng rào nhảy + thủ môn
  chọn vị trí) — không có trong 24 clip; clip Penalty Kick KHÔNG được dùng thay thế
  (theo luật cấm của atlas).

### G2-A — Cầm bóng vượt qua hậu vệ (dẫn tới bàn 2)

- **Thời điểm:** video 2797,0 giây; **phút trận 42:01** (bảng tỉ số đọc được 42:01, tỉ số 0-1).
- **Loại duel:** dribble-vs-defender (carry vào vòng cấm).
- **Cầu thủ:** cầu thủ Bournemouth (áo trắng, số KHÔNG đọc được) cầm bóng từ ngoài
  vòng cấm đi vào; hậu vệ MU (áo đỏ, số KHÔNG đọc được) đối mặt rồi gập người, mất
  thăng bằng, bị vượt qua.
- **Kết quả:** attacker thắng — người cầm bóng vượt qua và tiếp tục đi vào vòng cấm.
- **Motion:** người cầm bóng chạy nước rút, bóng sát chân, kiểm soát gần; hậu vệ tiếp cận
  trực diện hơi chéo (~30–45° so với hướng chạy), sau đó gập thân về trước, chân không
  còn theo kịp — tư thế "bị lỡ đà" rõ ràng. Khoảng cách lúc đối mặt: ~1–2 m.
- **Bằng chứng:** `videos/decomp-1v1/g2-carry-beat/` (before = 2796,5; contact = 2797,0;
  after = 2797,5).
- **Ghi chú trung thực:** hồ sơ file 38 ghi "Yoro lỗi ở bàn thứ 2". Khung hình này KHÔNG
  đọc được số áo hậu vệ nên KHÔNG xác nhận được đó có phải Yoro (15) hay không.
  Không dùng nhận định ngoài video để gán tên.

### G2-B — Sút thắng thủ môn (bàn 2, 0-2)

- **Thời điểm:** video 2799,0–2802,0 giây; **phút trận 42:03–42:06**.
- **Loại duel:** shot-vs-save.
- **Cầu thủ:** cùng cầu thủ Bournemouth ở G2-A (số không đọc được) sút; thủ môn MU
  (áo tối, số không đọc được).
- **Kết quả:** BÀN THẮNG, 0-2.
- **Motion:** cú sút từ trong vòng cấm (phía phải vòng cấm, khoảng chấm phạt đền),
  bóng đi thấp về phía trái cầu môn (theo hướng nhìn của thủ môn); thủ môn đổ người
  sang phải, tay duỗi, rơi xuống đất trong khu vực cầu môn nhưng không chạm được bóng;
  bóng vào lưới ở 2802,0. Chân sút (trái/phải) không phân giải được ở độ phân giải này
  → UNKNOWN.
- **Bằng chứng:** `videos/decomp-1v1/g2-shot-gk/` (before = 2798,5; contact = 2799,0;
  after = 2802,0 — bóng trong lưới, thủ môn nằm đất).
- **Ghi chú cho motion layer:** đây là mẫu **GK dive THẬT** (đổ người ngang, tay duỗi,
  tiếp đất) — loại clip THIẾU trong 24 clip Mixamo (không có clip GK dive nào).

### G3-A — Sút thắng thủ môn đã dâng cao (bàn 3, 0-3)

- **Thời điểm:** video 4773,0–4775,0 giây; **phút trận 70:22–70:24** (bóng vào lưới ~4775,0).
- **Loại duel:** shot-vs-save (thủ môn dâng cao + hậu vệ chắn vạch vôi).
- **Cầu thủ:** Bournemouth **16 TAVERNIER** (số 16 đọc rõ ở khung zoom; tên TAVERNIER
  đọc được trên áo số 16 ở một khung hình khác trong cùng trận) sút; thủ môn MU
  (áo tối, số 1) đã dâng ra ngoài vòng cấm và đang lùi về không kịp; MU 5 MAGUIRE
  đứng chắn trên vạch vôi nhưng không cản được.
- **Kết quả:** BÀN THẮNG, 0-3.
- **Motion:** Tavernier sút từ phía trái vòng cấm (khoảng 15–18 m), thân hướng về cầu môn,
  tay dang ra ở pha follow-through; bóng đi thẳng vào lưới, **không thấy chạm thứ hai
  nào** trong các khung hình đã lấy mẫu; thủ môn không kịp đổ người (chỉ đi bộ/lùi về);
  Maguire trên vạch vôi không với tới bóng.
- **Bằng chứng:** `videos/decomp-1v1/g3-shot-gk/` (before = 4772,5; contact = 4773,0;
  after = 4775,0 — bóng trong lưới).
- **Ghi chú cho motion layer:** mẫu "thủ môn dâng cao bị lỡ" — GK subsystem cần trạng
  thái Coming Out / Returning to Goal (theo checklist open-football), không chỉ đứng
  chờ trong khung thành.

## Pha 1v1 open-play

### OP-1 — Nhận bóng bổng dưới áp lực, Maguire áp sát (phút 12:30)

- **Thời điểm:** video 1025,5 giây; **phút trận 12:30** (bảng tỉ số đọc được 12:30, tỉ số 0-0).
  Đây là góc replay của pha bóng ngay trước đó (replay sau logo Premier League).
- **Loại duel:** receive-under-pressure.
- **Cầu thủ:** Bournemouth 16 (số 16 đọc trên quần; tên Tavernier suy từ áo 16 cùng trận)
  nhận bóng; MU 5 MAGUIRE (tên đọc rõ trên áo) áp sát trực diện.
- **Kết quả:** người nhận GIỮ ĐƯỢC BÓNG qua cửa sổ đã lấy mẫu; Maguire không tắc bóng
  trong các khung hình này (chỉ áp sát, chưa xoạc).
- **Motion:** bóng là đường chuyền bổng, tới chân phải người nhận khi bóng còn cách mặt đất
  ~0,3 m (bóng nhòe vì đang bay); người nhận duỗi chân phải ra trước–xuống để đệm bóng,
  chân trái trụ, thân chúi về trước, mắt nhìn bóng; Maguire tiếp cận trực diện từ khoảng
  3 m, tay hơi dang giữ thăng bằng, thân vuông góc với người nhận. Tốc độ: người nhận
  chạy chậm, Maguire chạy chậm áp sát.
- **Bằng chứng:** `videos/decomp-1v1/op1-receive-press/` (before = 1025,0; contact = 1025,5;
  after = 1026,0).
- **Ghi chú cho motion layer:** mẫu nhận bóng bổng có áp lực trực diện — clip Receive
  Soccerball (trước mặt, không áp lực) chỉ phủ một phần; vẫn cần clip nhận bóng khi
  có áp lực thật.

### OP-2 — Tì đè giữ bóng (Gannon-Doak vs hậu vệ MU, phút ~63:43)

- **Thời điểm:** video 4374,0–4375,5 giây; **phút trận ~63:42–63:44** (tỉ số 0-2).
- **Loại duel:** physical duel (shielding / tì đè giữ bóng).
- **Cầu thủ:** Bournemouth **11 GANNON-DOAK** (tên đọc rõ trên áo ở khung hình sau đó
  trong cùng cửa sổ) giữ bóng; hậu vệ MU (áo đỏ, số KHÔNG đọc được ở 320 px) tì sát.
- **Kết quả:** attacker GIỮ ĐƯỢC BÓNG — Gannon-Doak xoay người thoát khỏi áp lực và
  tiếp tục đi bóng.
- **Motion:** người cầm bóng đặt thân giữa bóng và hậu vệ (che bóng bằng hông/vai),
  bóng sát chân; hậu vệ áp sát vai-kề-vai, chạy theo; không có xoạc trong cửa sổ.
  Tiếp cận: từ phía sau–bên (~90° so với hướng chạy của người cầm bóng).
  Tốc độ: chạy chậm đến chạy nhanh.
- **Bằng chứng:** `videos/decomp-1v1/op2-shield/` (before = 4374,0; contact = 4374,5;
  after = 4375,5).
- **Ghi chú cho motion layer:** tì đè vai-kề-vai khi rê bóng — không có clip chuyên biệt
  trong 24 clip (clip Dribble là rê một mình, không có đối thủ tì đè) — THIẾU hoặc
  phải blend Dribble + va chạm thân.

### OP-3 — Tranh chấp ở đường biên, bóng ra ngoài (phút ~78:31)

- **Thời điểm:** video 5262,0–5264,5 giây; **phút trận ~78:30–78:33** (tỉ số 0-3).
- **Loại duel:** press-vs-carrier / physical duel ở đường biên.
- **Cầu thủ:** Bournemouth 5 (số đọc trong chuỗi; tên HILL suy từ khung ăn mừng bàn 1
  cùng trận) bị MU 17 (số đọc được, tên chưa đọc) và MU 10 CUNHA (tên đọc rõ ở khung
  hình khác cùng trận) áp sát gần cột cờ góc.
- **Kết quả:** bóng RA NGOÀI gần góc sân; trận đấu dừng lại để đá lại. Cách đá lại chính
  xác (ném biên hay phạt góc) KHÔNG xác định được từ các khung hình này (chỉ thấy một
  cầu thủ trắng giơ tay khiếu nại).
- **Motion:** ba cầu thủ tụ lại sát đường biên, vai chạm vai, bóng lăn giữa họ; không có
  xoạc rõ ràng trong cửa sổ; tốc độ chạy chậm đến chạy nhanh.
- **Bằng chứng:** `videos/decomp-1v1/op3-touchline/` (before = 5262,0; contact = 5263,0;
  after = 5264,5).
- **Ghi chú cho motion layer:** mẫu tranh chấp tay đôi ở biên hẹp — pressing ở đây là
  "kẹp" 2 người (pressing đôi), khác pressing 1v1; file 34 cần mẫu này cho biến thể
  pressing có hỗ trợ.

### OP-4 — Dalot nhận bóng, đối thủ áp sát sau lưng (phút 69:44)

- **Thời điểm:** video 4736,0 giây; **phút trận 69:44** (bảng tỉ số đọc được 69:44,
  tỉ số 0-2; màn hình sân cũng hiển thị 69:44).
- **Loại duel:** receive-under-pressure (áp lực từ sau lưng).
- **Cầu thủ:** MU **2 DALOT** (số 2 đọc rõ; tên DALOT đọc được ở khung hình khác
  cùng trận) nhận/kiểm soát bóng; cầu thủ Bournemouth áp sát từ phía sau (chỉ thấy
  một phần thân sau lưng Dalot, số không đọc được).
- **Kết quả:** Dalot GIỮ ĐƯỢC BÓNG (chuỗi tiếp theo Dalot vẫn cầm bóng đi tiếp).
- **Motion:** Dalot kiểm soát bóng bằng chân phải, thân nghiêng sang một bên để che bóng
  khỏi đối thủ sau lưng, bóng sát chân; đối thủ áp sát từ phía sau (~180° so với hướng
  mặt của Dalot). Tốc độ: đi bộ/chạy chậm (xử lý trong không gian hẹp gần khu vực
  phòng ngự MU).
- **Bằng chứng:** `videos/decomp-1v1/op4-dalot-receive/` (before = 4735,5;
  contact = 4736,0; after = 4736,5).
- **Ghi chú cho motion layer:** đây CHÍNH LÀ trường hợp nhận bóng từ phía sau/hông mà
  atlas đã ghi là THIẾU (chỉ có clip nhận bóng trước mặt). Mẫu này chứng minh nhu cầu
  clip nhận bóng sau lưng hoặc luật "xoay người đón bóng trước rồi mới kiểm soát".

### OP-5 — Xoạc trượt không chặn được đợt tấn công (phút 36:45)

- **Thời điểm:** video 2480,5 giây; **phút trận 36:45** (bảng tỉ số đọc được 36:45, tỉ số 0-0).
- **Loại duel:** tackle-vs-carrier (slide tackle) → attacker thắng (tấn công tiếp tục).
- **Cầu thủ:** MU (áo đỏ, số không đọc được) xoạc; cầu thủ Bournemouth (áo trắng, số
  trên áo nhìn như 7 nhưng KHÔNG chắc) di chuyển sang trái, thoát khỏi pha xoạc.
- **Kết quả:** pha xoạc KHÔNG chặn được đợt tấn công — bóng lộ ra ở chân người xoạc
  nhưng đợt tấn công Bournemouth tiếp tục trong các giây sau (cầu thủ trắng số 9 cầm
  bóng ở 2481,0). Ai là người chạm bóng cuối cùng tại khung contact thì KHÔNG phân
  giải được (bóng nằm giữa chân người xoạc và đường chạy của cầu thủ trắng).
- **Motion:** tackler đổ người hoàn toàn xuống đất, hai chân hướng về bóng, thân trượt
  theo quán tính; cầu thủ trắng giơ tay giữ thăng bằng khi thoát sang trái. Tốc độ
  trước xoạc: nước rút.
- **Bằng chứng:** `videos/decomp-1v1/op5-slide-nostop/` (before = 2480,0;
  contact = 2480,5; after = 2481,0).
- **Ghi chú cho motion layer:** mẫu xoạc trượt THỨ HAI trong trận (cùng với G1-A) — cả
  hai đều là xoạc đất thật, củng cố kết luận slide là motion riêng biệt, không thể lấy
  clip xoạc chồm đứng thay thế.

## Tổng kết batch 1

### Loại motion nào đã có mẫu

| Loại motion | Pha | Trạng thái mẫu |
|---|---|---|
| Xoạc trượt đất thật | G1-A (phạm lỗi), OP-5 (không chặn được) | 2 mẫu rõ, đủ làm ref |
| Đá phạt thành bàn | G1-B | 1 mẫu, cơ chế trực tiếp-vs-chạm đầu UNKNOWN |
| Cầm bóng vượt hậu vệ | G2-A | 1 mẫu (hậu vệ mất thăng bằng) |
| Sút thắng thủ môn (GK dive bị đánh bại) | G2-B | 1 mẫu, GK đổ người thật |
| Sút thắng thủ môn dâng cao | G3-A | 1 mẫu, GK stranded + hậu vệ chắn vạch vôi |
| Nhận bóng dưới áp lực trực diện | OP-1 | 1 mẫu, bóng bổng, Maguire áp sát |
| Tì đè giữ bóng vai-kề-vai | OP-2 | 1 mẫu (Gannon-Doak) |
| Tranh chấp biên, pressing kẹp 2 người | OP-3 | 1 mẫu, cách đá lại UNKNOWN |
| Nhận bóng dưới áp lực sau lưng | OP-4 | 1 mẫu (Dalot) — đúng trường hợp atlas ghi THIẾU |

### Vẫn THIẾU cho motion layer (đối chiếu với các gap đã biết)

1. **GK dive CỨU ĐƯỢC bóng (save)** — batch này chỉ có GK dive BỊ ĐÁNH BẠI (G2-B)
   và GK stranded (G3-A). Một pha cứu thua thành công (đổ người đúng, đẩy/ôm được bóng)
   là mẫu quan trọng nhất còn thiếu cho GK subsystem.
2. **Xoạc đứng thắng bóng sạch (standing tackle wins ball)** — batch này có 2 xoạc
   trượt (1 phạm lỗi, 1 không chặn được) nhưng không có pha tắc bóng đứng nào thắng
   bóng sạch để đối chiếu với clip Soccer Tackle.
3. **Đánh đầu tranh chấp (header duel)** — nhóm nhảy ở G1-B không cho thấy điểm chạm
   đầu rõ; cần một pha không chiến mà đầu chạm bóng nhìn thấy được.
4. **Pressing ép chuyền hỏng (press-effective)** — OP-1/OP-4 đều là người nhận giữ
   được bóng; chưa có mẫu pressing khiến người cầm bóng chuyền hỏng hoặc mất bóng
   (biến thể effective của file 34).
5. **Rê qua người 1v1 ở open-play (beat by skill)** — G2-A là cầm bóng vượt qua hậu
   vệ đã mất thăng bằng, chưa phải một pha đảo chân/qua người kỹ thuật rõ ràng.
6. **Nhận bóng từ hông (>45°) thành công** — OP-4 là áp lực sau lưng; góc hông vẫn
   chưa có mẫu.
7. **Clip đá phạt / set-piece delivery** — G1-B cho thấy toàn bộ setup nhưng không có
   clip motion tương ứng trong 24 clip.

### Batch 2 nên nhắm tới

- Một pha **GK cứu thua thành công** (ưu tiên cao nhất — clip GK dive vẫn là gap lớn
  nhất cho trụ 1).
- Một pha **tắc bóng đứng thắng bóng sạch** (đối chiếu clip Soccer Tackle).
- Một pha **không chiến có điểm chạm đầu rõ** (đánh đầu chuyền hoặc đánh đầu phá).
- Một pha **pressing ép hỏng** (người cầm bóng mất bóng hoặc chuyền hỏng dưới áp lực).
- Một pha **rê qua người kỹ thuật** ở open-play.
- Nếu có thể: một pha **nhận bóng từ hông** thành công.
- Cách tìm: quét các cửa sổ chưa xem (hiệp 1 phút 15–35, hiệp 2 phút 50–70 và 80–90),
  ưu tiên các tình huống: MU sút (tìm save của thủ môn Bournemouth), phạt góc
  (tìm header duel), và các pha pressing gần đường biên của MU.

## Khung hình bằng chứng

Mỗi pha có 3 ảnh JPG (before / contact / after, full 1280×720) tại
`videos/decomp-1v1/<duel-id>/`:

- `g1-tackle-foul/`, `g1-fk-goal/`, `g2-carry-beat/`, `g2-shot-gk/`, `g3-shot-gk/`,
  `op1-receive-press/`, `op2-shield/`, `op3-touchline/`, `op4-dalot-receive/`,
  `op5-slide-nostop/` (tổng 30 ảnh, 2,2 MB).
