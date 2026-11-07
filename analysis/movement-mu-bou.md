# Phân tích chuyển động cầu thủ — MU vs Bournemouth

## Nguồn và phương pháp

- **Video nguồn:** `videos/Manchester_United_vs_AFC_Bournemouth.mp4` (6468,6 giây,
  1280×720, 25 fps). Trận MU 0–3 Bournemouth, Old Trafford, Premier League 2026/27.
- **Nền tảng (không làm lại):** `analysis/decomp-1v1-mu-bou.md` (batch 1: 10 pha 1v1,
  kết quả + frame before/contact/after trong `videos/decomp-1v1/`) và
  `viewer-3d/action-atlas-atomic.md` (9 hành động, REACT/ACT/FINISH, luật kỷ luật clip).
  File này chỉ làm phần CHUYỂN ĐỘNG: cơ thể làm gì trong từng pha, và các mẫu chuyển
  động rải khắp trận — không viết lại kết quả duel hay luật cờ.
- **Cách lấy frame:** Layer 1 trích 4 fps quanh mỗi pha batch 1 (cửa sổ 3–5 giây);
  Layer 2 quét 1 frame/20 giây ở các cửa sổ batch 1 chưa phủ (hiệp 1 phút 15–35,
  hiệp 2 phút 50–70 và 80–90, giờ video theo ánh xạ hiệp 1 = video − 276s,
  hiệp 2 = video − 552s), rồi trích 4 fps quanh các mẫu rõ nhất.
- **Ánh xạ giờ video → phút trận** lấy từ batch 1 (sai số seek ±1–2 giây).
- **Một lần chọn sai được ghi rõ:** cửa sổ đặt tên ban đầu là `p-gk-box` (~18:10)
  thực tế quay Dalot cầm bóng + một pha xoạc trượt — không có thủ môn trong khung.
  File này đổi tên nó thành `p-dalot-hurdle` và KHÔNG mạo nhận là mẫu thủ môn.

## Lưu ý trung thực (đọc trước khi dùng file này)

- Đây là **phim truyền hình**, KHÔNG phải dữ liệu tracking. Không có tọa độ, không có
  mét/giây, không có góc đo chính xác — tốc độ chỉ là cảm nhận (đi bộ/chạy chậm/
  chạy nhanh/nước rút), góc chỉ là ước lượng bằng mắt.
- **Mức chi tiết khác nhau theo cỡ cảnh, ghi rõ từng mục:**
  - CẬN: camera cận cảnh, thấy rõ chân/tay/thân → mô tả được chân trụ, chân vung,
    tay, hông, hướng đầu.
  - RỘNG: camera toàn cảnh, cầu thủ nhỏ → chỉ mô tả được tư thế tổng thể, hướng
    thân, trạng thái tiếp đất (đứng/chạy/nằm), KHÔNG mô tả được chân nào trụ/vung.
  - YẾU: mờ do lia máy nhanh hoặc quá xa → chỉ ghi nhận ở mức đội hình, không
    mô tả chi tiết cơ thể.
- **Thấy được vs suy ra:** mỗi mục ghi rõ chi tiết nào NHÌN THẤY, chi tiết nào là
  SUY RA từ chuỗi khung hình (ví dụ: chân trụ suy từ tư thế, không thấy rõ từng
  ngón chân). Chỗ nào không thấy thì ghi UNKNOWN, không bịa.
- **Tên cầu thủ** chỉ ghi khi đọc được trên áo (theo danh sách shirt-read của batch 1:
  MU 2 DALOT, 5 MAGUIRE, 10 CUNHA, 16 AMAD; BOU 5 HILL, 11 GANNON-DOAK, 16 TAVERNIER,
  37 RAYAN...); còn lại ghi đội + vai trò + "không xác định".

---

## LAYER 1 — Chuyển động cơ thể trong 10 pha batch 1

### G1-A — Xoạc trượt phạm lỗi, phút 36:55 (MỨC: CẬN)

- **Cầu thủ:** MU (áo đỏ, số không đọc được) xoạc; cầu thủ Bournemouth bị xoạc
  không xác định rõ. Bằng chứng: `videos/movement/g1-tackle-foul/`.
- **Before (nước rút tiếp cận):** NHÌN THẤY — tackler chạy nước rút từ phía bên/hơi
  sau so với hướng chạy của người cầm bóng, thân chúi về trước, tay vung nhịp
  chạy, mắt hướng về bóng. Chân bước dài, gót ít chạm đất (chạy mũi chân).
- **Plant → đổ người (0,25–0,5 giây trước contact):** NHÌN THẤY — tackler hạ trọng
  tâm đột ngột: chân trước đạp mạnh xuống đất làm trụ phóng, hông xoay ngang,
  thân đổ về phía bóng; tay sau vung ra sau giữ thăng bằng. Đây là bước plant
  quyết định: từ chạy thẳng chuyển sang đổ ngang.
- **Contact (chân chạm bóng):** NHÌN THẤY — hông chạm đất trước, chân trước DUỖI
  THẲNG về phía bóng (khác hẳn clip Tackle chồm đứng: chân luôn gập), chân sau
  gập, một tay chống đất phía sau giữ thăng bằng, đầu hướng về bóng, bóng nằm
  ngay trước mũi chân trước. Toàn thân trượt theo quán tính trên mặt sân.
- **After (trượt + nằm lại):** NHÌN THẤY — tackler trượt thêm trên mặt sân, người
  nằm nghiêng, tay chống đất, chân duỗi; sau đó ngồi dậy bằng tay chống, chưa
  đứng lên ngay trong cửa sổ. Trọng lượng dồn từ chân → hông → tay chống.
- **Quan hệ hướng thân – hướng chạy:** thân xoay ~90° so với hướng chạy ban đầu
  (từ chạy dọc sân sang đổ ngang cắt đường bóng). SUY RA: góc tiếp cận từ
  bên/hơi sau, cắt ngang đường chạy của đối thủ.
- **Ý nghĩa cho engine/motion layer:** slide cần CHUỖI TRẠNG THÁI riêng, không
  phải một clip đơn: sprint → plant → đổ ngang → trượt đất (hông tiếp đất,
  chân duỗi) → nằm → chống tay ngồi dậy → đứng lên. Clip Tackle chồm đứng
  không có bất kỳ trạng thái nào trong chuỗi này ngoài tư thế hạ thấp.

### G1-B — Đá phạt thành bàn, phút 37:39–37:40 (MỨC: RỘNG)

- **Cầu thủ:** người đá phạt Bournemouth PROVISIONAL 37 RAYAN; hàng rào MU; thủ môn
  MU; nhóm nhảy tranh chấp trong box. Bằng chứng: `videos/movement/g1-fk-goal/`.
- **Before (setup):** NHÌN THẤY ở mức đội hình — hàng rào đứng thành hàng, bước
  nhỏ điều chỉnh vị trí (side-shuffle), quay đầu nhìn người đá; nhóm trong box
  chen nhau giành vị trí, tay vịn/đẩy nhẹ, bước nhỏ xoay người.
- **Delivery + nhảy tranh chấp:** NHÌN THẤY ở mức tổng thể — bóng đi cong cao
  vào box; nhóm cầu thủ bật nhảy: hai chân đạp đất, tay vung lên lấy đà, thân
  ưỡn về sau rồi gập về trước; thủ môn đứng gần vạch vôi, bước nhỏ điều chỉnh,
  phản ứng muộn rồi đổ người xuống đất sau khi bóng đã qua vạch. KHÔNG phân
  giải được ở mức này: chân đá của người sút, điểm chạm đầu (nếu có) — giữ
  UNKNOWN như batch 1.
- **After:** NHÌN THẤY — nhóm nhảy tiếp đất (hai chân, gối gập hấp thụ), quay
  đầu nhìn bóng vào lưới; thủ môn nằm đất, chống tay ngồi dậy.
- **Ý nghĩa cho engine/motion layer:** set-piece cần 3 chuyển động chưa có clip:
  (i) wall shuffle — bước nhỏ ngang + quay đầu quan sát; (ii) nhảy tranh chấp
  tập thể — đạp đất, tay vung, ưỡn/gập thân trên không, tiếp đất gập gối;
  (iii) thủ môn chọn vị trí — bước nhỏ điều chỉnh + đổ người muộn. Clip
  Penalty Kick KHÔNG thay thế được (đà ngắn, bóng chết, không có wall/box).

### G2-A — Cầm bóng vượt hậu vệ, phút 42:01 (MỨC: RỘNG)

- **Cầu thủ:** cầu thủ Bournemouth (không đọc được số) cầm bóng; hậu vệ MU
  (không đọc được số — KHÔNG xác nhận là Yoro). Bằng chứng:
  `videos/movement/g2-carry-beat/`.
- **Before:** NHÌN THẤY — người cầm bóng chạy nước rút, thân hơi chúi trước,
  bóng sát chân, tay vung nhịp chạy; hậu vệ đối mặt hơi chéo (~30–45° so với
  hướng chạy, ước lượng mắt), chạy chậm dần, hạ trọng tâm, chuẩn bị plant.
- **Contact (vượt qua):** NHÌN THẤY ở mức tổng thể — hậu vệ gập thân về trước,
  chân không theo kịp nhịp (bước chân ngắn lại, loạng choạng), thân đổ về
  trước theo quán tính — tư thế "lỡ đà" rõ ràng; người cầm bóng giữ thân
  thẳng, đổi hướng nhẹ, tiếp tục chạy. KHÔNG thấy rõ chân nào plant/vung ở
  mức này.
- **After:** NHÌN THẤY — hậu vệ mất 1–2 nhịp mới quay người lại được (quay đầu
  + xoay hông chậm), người cầm bóng tăng tốc vào vòng cấm.
- **Ý nghĩa cho engine/motion layer:** "bị lỡ đà" là một trạng thái chuyển động
  riêng cần có trong engine: defender plant sai thời điểm → thân chúi trước,
  chân bước hụt → 1–2 nhịp hồi phục (quay hông chậm) trước khi đuổi lại được.
  Engine hiện tại không có trạng thái "mất thăng bằng/hồi phục" này — cầu thủ
  đổi hướng tức thì sẽ trông giả.

### G2-B — Sút thắng thủ môn, phút 42:03–42:06 (MỨC: RỘNG)

- **Cầu thủ:** cùng cầu thủ Bournemouth ở G2-A sút; thủ môn MU (áo tối).
  Bằng chứng: `videos/movement/g2-shot-gk/`.
- **Before (đà sút):** NHÌN THẤY ở mức tổng thể — người sút chạy đà 2–3 bước vào
  bóng, thân mở hướng khung thành, tay dang nhẹ; thủ môn đứng tư thế sẵn sàng
  (set): hai chân rộng bằng vai, gối hơi gập, thân hơi chúi trước, tay hơi dang.
- **Contact + GK dive:** NHÌN THẤY — người sút vung chân (chân nào: UNKNOWN ở
  mức này); thủ môn đạp chân trụ, đổ người ngang sang phải: thân xoay ngang,
  tay duỗi về phía bóng, chân đạp duỗi; trên không người thủ môn gần như nằm
  ngang, tay vươn hết cỡ. Đây là chuỗi dive đầy đủ: set → đạp trụ → bay ngang
  (tay duỗi) → tiếp đất.
- **After (tiếp đất):** NHÌN THẤY — thủ môn tiếp đất bằng hông/vai trong khu vực
  cầu môn, tay vẫn duỗi, nằm lại trên sân (không cuộn người đứng dậy ngay);
  người sút chạy đà tiếp 1–2 bước rồi chuyển sang ăn mừng (chạy thẳng, tay
  dang — xem frame ăn mừng ở cuối cửa sổ).
- **Ý nghĩa cho engine/motion layer:** GK dive là chuỗi BẮT BUỘC cho trụ 1:
  set (gối gập, tay dang) → đạp trụ → bay ngang tay duỗi → tiếp đất nằm →
  chống tay dậy. Không có clip nào trong 24 clip làm được chuỗi này; và engine
  cần trạng thái "thủ môn đang bay" (không thể đổi hướng giữa chừng) thay vì
  trượt thủ môn tới vị trí bóng.

### G3-A — Sút thắng thủ môn dâng cao, phút 70:22–70:24 (MỨC: RỘNG)

- **Cầu thủ:** BOU 16 TAVERNIER sút; thủ môn MU (áo tối, số 1) dâng cao; MU 5
  MAGUIRE chắn vạch vôi. Bằng chứng: `videos/movement/g3-shot-gk/`.
- **Before:** NHÌN THẤY — Tavernier chạy đà từ phía trái vòng cấm, thân hướng
  về cầu môn; thủ môn đã dâng ra ngoài vòng cấm, đang LÙI VỀ: chạy lùi
  (backpedal) — thân vẫn hướng về phía bóng, bước ngắn nhanh, tay hơi dang
  giữ thăng bằng, đầu nhìn bóng (không quay lưng chạy). Maguire đứng chắn
  trên vạch vôi, thân side-on, gối hơi gập, mắt nhìn bóng.
- **Contact:** NHÌN THẤY ở mức tổng thể — Tavernier vung chân, tay dang ở pha
  follow-through; thủ môn vẫn đang lùi, KHÔNG kịp chuyển sang tư thế dive
  (không có bước plant để đạp ngang); Maguire không với tới bóng.
- **After:** NHÌN THẤY — bóng vào lưới; thủ môn dừng lùi, quay người; Maguire
  đứng nguyên vị trí, tay buông.
- **Ý nghĩa cho engine/motion layer:** đây là mẫu "Returning to Goal THẤT BẠI":
  thủ môn dâng cao → backpedal về (thân hướng bóng, bước ngắn) → không kịp
  plant để dive. Engine cần phân biệt rõ: backpedal (lùi, mặt hướng bóng,
  tốc độ chậm, không dive được ngay) vs quay lưng chạy (nhanh nhưng mất quan
  sát) vs set (đứng sẵn sàng dive). G3-A chứng minh thủ môn chọn backpedal
  và trả giá vì không kịp plant.

### OP-1 — Nhận bóng bổng dưới áp lực trực diện, phút 12:30 (MỨC: CẬN)

- **Cầu thủ:** BOU 16 nhận bóng; MU 5 MAGUIRE áp sát trực diện.
  Bằng chứng: `videos/movement/op1-receive-press/`.
- **Before:** NHÌN THẤY — người nhận chạy chậm vào điểm rơi, mắt nhìn bóng
  (đầu ngửa theo đường bóng bổng), thân hơi ngả sau; Maguire chạy chậm áp sát
  từ khoảng 3m, thân vuông góc với người nhận, tay hơi dang giữ thăng bằng.
- **Contact (đệm bóng):** NHÌN THẤY — người nhận duỗi chân phải ra trước–xuống
  để đệm bóng khi bóng còn cách đất ~0,3m, chân trái làm trụ (gối gập, bàn chân
  bám đất), thân chúi về trước, HAI TAY DANG RỘNG sang hai bên giữ thăng bằng
  (rõ nhất ở khung contact), mắt vẫn nhìn bóng. Maguire tiếp tục áp sát nhưng
  KHÔNG xoạc trong cửa sổ — chỉ giảm tốc, hạ trọng tâm, giữ khoảng cách ~1m.
- **After:** NHÌN THẤY — người nhận hạ chân phải xuống, bóng nằm gọn trước chân,
  thân trở về tư thế chạy, chuyển sang dẫn/chuyền; Maguire dừng áp sát, chuyển
  sang kèm (side-on, bước nhỏ).
- **Ý nghĩa cho engine/motion layer:** nhận bóng bổng có 3 chi tiết clip
  Receive hiện tại không có: (i) chân đệm duỗi ra trước–xuống đón bóng trên
  không (không phải bóng sệt trước mặt); (ii) hai tay dang rộng giữ thăng bằng
  trong lúc đệm; (iii) presser giảm tốc + hạ trọng tâm khi tới gần (không chạy
  thẳng vào người nhận). Engine cần "deceleration khi áp sát" — presser không
  giữ nguyên tốc độ tới lúc chạm người.

### OP-2 — Tì đè giữ bóng vai-kề-vai, phút ~63:43 (MỨC: CẬN)

- **Cầu thủ:** BOU 11 GANNON-DOAK giữ bóng; hậu vệ MU (không đọc được số) tì sát.
  Bằng chứng: `videos/movement/op2-shield/`.
- **Before:** NHÌN THẤY — người cầm bóng đặt thân giữa bóng và hậu vệ: thân
  xoay ngang (side-on), hông/vai hướng về hậu vệ, bóng ở chân xa hậu vệ, bước
  ngắn giữ bóng sát chân; hậu vệ áp sát vai-kề-vai, chạy cùng nhịp, tay hơi
  dang, thân nghiêng vào người cầm bóng.
- **Contact (tì + xoay thoát):** NHÌN THẤY — vai chạm vai liên tục, người cầm
  bóng dùng hông làm điểm tựa (không đẩy tay — tay chỉ dang giữ thăng bằng);
  rồi XOAY NGƯỜI thoát: chân trụ plant, HÔNG XOAY TRƯỚC (hip-led turn), thân
  xoay theo, chân còn lại bước ra hướng mới, tăng tốc. Hậu vệ bị bỏ lại nửa
  nhịp, tay với theo nhưng không chạm được bóng.
- **After:** NHÌN THẤY — người cầm bóng tăng tốc khỏi áp lực, thân trở lại
  hướng chạy thẳng, tay vung nhịp chạy; hậu vệ quay hông đuổi theo.
- **Ý nghĩa cho engine/motion layer:** có 2 chuyển động chưa có clip: (i) tì đè
  side-on — thân ngang, hông làm lá chắn, bước ngắn, bóng ở chân xa; (ii) xoay
  thoát hip-led — hông xoay trước thân, plant rồi mới tăng tốc (không phải
  quay cả người tức thì như engine hiện tại cho phép). Clip Spin (2.5s) là
  ỨNG VIÊN cho xoay thoát nhưng CHƯA kiểm chứng khung hình — chưa được map.

### OP-3 — Tranh chấp biên, pressing kẹp 2 người, phút ~78:31 (MỨC: CẬN)

- **Cầu thủ:** BOU 5 bị MU 17 (tên chưa đọc) và MU 10 CUNHA áp sát gần cột cờ góc.
  Bằng chứng: `videos/movement/op3-touchline/`.
- **Before:** NHÌN THẤY — BOU 5 chạy dọc biên, thân side-on với đường biên;
  MU 17 áp sát từ phía trước, Cunha từ phía sau–bên; cả hai presser đều GIẢM
  TỐC khi tới gần (bước ngắn lại, hạ trọng tâm) thay vì lao thẳng vào.
- **Contact (kẹp):** NHÌN THẤY — ba cầu thủ tụ lại sát biên, vai chạm vai; BOU 5
  xoay người tìm lối thoát nhưng hai presser đã khóa hai phía (một chắn hướng
  vào trong, một chắn dọc biên); bóng lăn giữa họ, không ai xoạc rõ ràng trong
  cửa sổ; BOU 5 loạng choạng nhẹ, tay dang giữ thăng bằng.
- **After:** NHÌN THẤY — bóng ra ngoài gần góc sân; BOU 5 giơ tay khiếu nại;
  các presser dừng lại, quay người về vị trí.
- **Ý nghĩa cho engine/motion layer:** pressing kẹp là mẫu cho "coordinated
  pressing" của file 34 ở mức chuyển động: presser thứ hai KHÔNG chạy thẳng
  vào bóng mà chạy cắt hướng thoát, rồi cả hai cùng giảm tốc + hạ trọng tâm
  vào tư thế side-on containment. Engine hiện tại chỉ có "chạy về phía bóng"
  cho mọi presser — cần thêm "chạy cắt hướng" + "giảm tốc vào containment".

### OP-4 — Dalot nhận bóng, áp lực sau lưng, phút 69:44 (MỨC: CẬN)

- **Cầu thủ:** MU 2 DALOT nhận/kiểm soát bóng; cầu thủ Bournemouth áp sát từ
  phía sau (chỉ thấy một phần thân sau lưng Dalot, số không đọc được).
  Bằng chứng: `videos/movement/op4-dalot-receive/`.
- **Before:** NHÌN THẤY — Dalot đứng side-on, thân nghiêng sang một bên để che
  bóng khỏi đối thủ sau lưng, bóng sát chân; đối thủ áp sát từ phía sau (~180°
  so với hướng mặt của Dalot, ước lượng mắt).
- **Contact (khống chế):** NHÌN THẤY — Dalot kiểm soát bóng bằng chân phải
  (chân xa đối thủ), gối gập, thân thấp, tay hơi dang giữ thăng bằng; đầu QUAY
  sang quan sát (scanning) trong lúc khống chế — đầu quay độc lập với thân
  (thân vẫn side-on che bóng, đầu quay nhìn phía sau/tìm đồng đội). Đối thủ
  sau lưng không với được bóng vì thân Dalot chắn giữa.
- **After:** NHÌN THẤY — Dalot giữ bóng, bước nhỏ di chuyển tiếp, vẫn side-on;
  đối thủ sau lưng giảm áp lực, lùi nửa nhịp.
- **Ý nghĩa cho engine/motion layer:** đây là mẫu QUAN TRỌNG NHẤT cho bài toán
  360°: nhận bóng sau lưng KHÔNG phải "xoay người đối diện bóng rồi khống chế"
  mà là khống chế side-on (thân chắn bóng, chân xa khống chế) + đầu quay quét
  độc lập với thân. Engine cần tách riêng: hướng thân (che bóng) vs hướng đầu
  (quan sát) vs hướng di chuyển — ba hướng này khác nhau trong cùng một khung
  hình. Clip quét đầu chuyên biệt (scanning) là THIẾU — và đây là bằng chứng
  nó cần thiết.

### OP-5 — Xoạc trượt không chặn được, phút 36:45 (MỨC: RỘNG)

- **Cầu thủ:** MU (không đọc được số) xoạc; cầu thủ Bournemouth (số nhìn như 7
  nhưng KHÔNG chắc) thoát sang trái. Bằng chứng: `videos/movement/op5-slide-nostop/`.
- **Before:** NHÌN THẤY — tackler chạy nước rút từ phía sau–bên, thân chúi trước,
  tay vung; cầu thủ trắng chạy cùng hướng, bóng trước chân.
- **Contact:** NHÌN THẤY ở mức tổng thể — tackler đổ người hoàn toàn xuống đất,
  hai chân hướng về bóng, thân trượt theo quán tính, tay dang giữ thăng bằng;
  cầu thủ trắng GIƠ TAY giữ thăng bằng khi thoát sang trái (né xoạc bằng cách
  đổi hướng + bước dài sang bên), bóng lộ ra ở chân người xoạc nhưng đợt tấn
  công tiếp tục. Ai chạm bóng cuối tại khung contact: UNKNOWN (bóng nằm giữa
  chân người xoạc và đường chạy của cầu thủ trắng).
- **After:** NHÌN THẤY — tackler ngồi trên đất, chống tay đẩy người đứng dậy
  (ngồi → chống tay → đứng, mất 2–3 nhịp); cầu thủ trắng tiếp tục đi bóng.
- **Ý nghĩa cho engine/motion layer:** hai chuyển động cần có: (i) né xoạc bằng
  đổi hướng + bước dài sang bên (carrier không nhảy qua mà "lách" khỏi đường
  trượt); (ii) hồi phục sau xoạc thất bại — ngồi → chống tay → đứng, trong
  thời gian đó đội thiếu người (đúng như atlas nói: xoạc trượt thất bại để lại
  khoảng trống vài giây). Engine hiện tại cho cầu thủ đứng dậy tức thì — sai.

---

## LAYER 2 — Mẫu chuyển động rải khắp trận

Mỗi mẫu ghi: phút trận, diễn biến, bằng chứng, và một dòng ý nghĩa cho
engine/motion layer. Các mẫu lấy từ cửa sổ batch 1 chưa phủ; 2 lần bắt hụt
được ghi rõ ở cuối mục (không giấu).

### L2-1 — Carrier nhảy qua xoạc trượt (hurdle), phút ~18:08

- **Diễn biến:** MU 2 DALOT cầm bóng chạy dọc biên phải; cầu thủ Bournemouth
  (áo trắng, số không đọc được) áp sát từ phía trước–bên rồi LAO VÀO XOẠC
  TRƯỢT: thân đổ ngang, hai chân duỗi về phía bóng, tay dang. Dalot NHẢY QUA:
  hai chân rời đất cùng lúc, gối gập, tay dang giữ thăng bằng, tiếp đất bằng
  hai chân (gối gập hấp thụ) rồi chạy tiếp. Bằng chứng:
  `videos/movement/p-dalot-hurdle/`.
- **Ý nghĩa cho engine/motion layer:** né xoạc có HAI dạng khác nhau, engine
  phải phân biệt: (a) lách sang bên (OP-5) và (b) nhảy qua (hurdle: hai chân
  rời đất, gối gập, tiếp đất gập gối). Clip Trip (vấp/ngã) KHÔNG phải hurdle —
  chưa có clip nhảy qua xoạc.

### L2-2 — Xoạc trượt ở góc sân + carrier nhảy qua, phút ~22:07

- **Diễn biến:** BOU 3 cầm bóng sát cột cờ góc; cầu thủ MU (áo đỏ, số không đọc
  được) xoạc trượt từ phía sau–bên: thân đổ thấp, chân duỗi quét bóng. BOU 3
  nhảy qua xoạc (hai chân rời đất, tay dang), tiếp đất rồi đi tiếp; người xoạc
  nằm lại trên sân, chống tay ngồi dậy. MU 16 AMAD đứng gần quan sát (không
  tham gia tranh cướp). Bằng chứng: `videos/movement/p-foul-corner/`.
- **Ý nghĩa cho engine/motion layer:** xoạc ở biên hẹp có thêm ràng buộc: đường
  trượt bị giới hạn bởi đường biên, carrier chỉ có 2 lối thoát (nhảy qua hoặc
  lách vào trong). Engine cần xử lý biên như một "presser thứ hai" — đúng như
  bẫy biên của file 34, nhưng ở mức chuyển động.

### L2-3 — Thủ môn shuffle ngang dọc vạch vôi, phút ~83:05

- **Diễn biến:** thủ môn MU (áo vàng) đứng gần vạch vôi trong một pha tấn công
  của Bournemouth ở rìa vòng cấm: thủ môn di chuyển NGANG dọc vạch vôi bằng
  các bước nhỏ (lateral shuffle) — chân bước ngang, thân luôn hướng về phía
  bóng, gối hơi gập, tay hơi dang; vị trí dịch trái–phải theo hướng bóng di
  chuyển ngoài vòng cấm. Không có dive trong cửa sổ. Bằng chứng:
  `videos/movement/p-gk-lateral-83/`.
- **Ý nghĩa cho engine/motion layer:** GK shuffle là trạng thái di chuyển riêng
  của thủ môn (bước ngang, mặt hướng bóng, không quay lưng), khác hoàn toàn
  với chạy thường. Engine cần GK state "shuffle" — và đây là trạng thái thủ môn
  ở trong phần lớn thời gian, không phải dive (dive chỉ là khoảnh khắc).

### L2-4 — Hàng rào đá phạt: bước nhỏ + quay đầu quan sát, phút ~53:18

- **Diễn biến:** hàng rào MU + cầu thủ Bournemouth chen nhau trước một quả đá
  phạt: các cầu thủ trong hàng rào di chuyển bằng BƯỚC NHỎ NGANG (side-shuffle)
  để giữ hàng, quay đầu nhìn người đá, tay chống hông hoặc dang nhẹ; có cầu thủ
  bước ra rồi bước lại vào hàng; không ai chạy. Bằng chứng:
  `videos/movement/p-wall-53/`.
- **Ý nghĩa cho engine/motion layer:** dead-ball có chuyển động riêng: wall
  shuffle + head turn (quay đầu quan sát) + tay chống hông. Đây là bằng chứng
  thứ hai (cùng OP-4) cho nhu cầu clip quét đầu chuyên biệt — cầu thủ đứng yên
  nhưng đầu vẫn quay liên tục.

### L2-5 — Đứng dậy sau phạm lỗi + chạy về bù vị trí, phút ~64:38

- **Diễn biến (mức đội hình):** một cầu thủ Bournemouth nằm trên sân sau pha
  phạm lỗi ở giữa sân, rồi đứng dậy (ngồi → chống tay → đứng) và chạy chậm về
  vị trí; các tiền vệ hai đội chạy chậm về giữ shape (tracking back: chạy
  hướng về sân nhà, thân hướng về phía bóng, tốc độ chạy chậm, không nước rút).
  Bằng chứng: `videos/movement/p-foulrec-64/`.
- **Ý nghĩa cho engine/motion layer:** tracking back là một kiểu chạy riêng
  (hướng về sân nhà, tốc độ vừa, mắt nhìn bóng) — khác với pressing (hướng về
  bóng, tốc độ cao) và khác với chạy chỗ tấn công. Engine cần phân biệt hướng
  chạy + tốc độ theo mục đích, không chỉ "chạy tới điểm X".

### L2-6 — Tư thế nghỉ tay chống hông (recovery posture), phút ~59:58

- **Diễn biến:** cận cảnh một cầu thủ MU (râu, áo đỏ) đứng yên sau một pha bóng:
  HAI TAY CHỐNG HÔNG, ngực phập phồng, đầu quay quan sát, bước chậm tại chỗ.
  Đây là tư thế nghỉ/hồi sức giữa các pha, không phải Idle đứng thẳng của
  clip. Bằng chứng: `videos/movement/p-rest-60/`.
- **Ý nghĩa cho engine/motion layer:** cầu thủ mệt có tư thế nghỉ riêng (tay
  chống hông, thở, bước chậm) — liên hệ trực tiếp với gauge năng lượng file 67:
  khi energy xuống vùng Đuối sức/Kiệt sức, idle phải đổi sang tư thế này thay
  vì đứng thẳng. Clip Idle hiện tại không diễn được trạng thái mệt.

### L2-7 — Shape cuối trận: đi bộ + chạy chậm giữa các pha, phút ~88–89

- **Diễn biến (mức đội hình):** ở phút 88–89, các pha bóng chết và chuyển trạng
  thái diễn ra với phần lớn cầu thủ ĐI BỘ hoặc chạy chậm về vị trí; ít pha nước
  rút; khoảng cách đội hình giãn ra; cầu thủ vào thay người đi bộ/jog vào sân.
  Bằng chứng: `videos/movement/p-late-shape-88/` (3 khung toàn cảnh).
- **Ý nghĩa cho engine/motion layer:** fatigue cuối trận phải đọc được qua
  locomotion: tỉ lệ đi bộ tăng, nước rút giảm, shape giãn. Engine có fatigue
  factor tuyến tính (file 67) nhưng chưa có biểu hiện chuyển động tương ứng —
  viewer sẽ không "thấy" được mệt nếu mọi cầu thủ vẫn chạy cùng tốc độ.

### L2-8 — Tiếp cận containment ở giữa sân, phút ~34:48 (MỨC: YẾU)

- **Diễn biến (chỉ mức đội hình):** một cầu thủ Bournemouth chạy về phía người
  cầm bóng MU ở giữa sân rồi giảm tốc, chuyển sang kèm; nhưng ở cỡ cảnh toàn
  cảnh, KHÔNG mô tả được chân/tay/thân. Bằng chứng:
  `videos/movement/p-contain-weak/` (2 khung).
- **Ý nghĩa cho engine/motion layer:** containment side-on vẫn CHƯA có mẫu cận
  cảnh đủ tốt trong trận này ngoài OP-3 (kẹp biên). Mẫu cận cảnh cho containment
  1v1 ở giữa sân vẫn cần tìm ở trận khác hoặc cửa sổ khác.

### Lần bắt hụt (ghi rõ, không giấu)

- **Pha va chạm giữa sân ~28:30 (`p-collision-fail`):** camera lia nhanh theo
  bóng, khung hình nhòe nặng — KHÔNG mô tả được chuyển động va chạm. Bài học:
  va chạm tốc độ cao ở giữa sân cần góc replay hoặc fps cao hơn, không lấy
  được từ khung hình lia mờ.
- **Pha không chiến ~60:00 (`q-header-60` thực tế là `p-rest-60`):** cửa sổ 4 fps
  trúng cận cảnh cầu thủ nghỉ tay chống hông, KHÔNG trúng pha nhảy đánh đầu
  thấy ở khung quét. Không chiến có điểm chạm đầu rõ VẪN THIẾU mẫu (đúng như
  batch 2 của decomp đã nêu).
- **Thủ môn dâng cao ~29:45 (`p-gk-high`):** cửa sổ trúng pha bóng ở giữa sân,
  thủ môn không vào khung. Bài học: thủ môn chỉ vào khung khi bóng ở gần cầu
  môn — muốn mẫu GK phải trích quanh các pha cầu môn, không trích theo phút
  trận mù.

---

## Tổng kết

### Phân loại chuyển động tìm được (taxonomy)

**Trạng thái di chuyển (locomotion states):**
- Đứng yên / đứng chờ (idle) — có, clip Idle khớp.
- Đi bộ, chạy chậm (jog), chạy, nước rút (sprint) — có, clip WALK/RUN IN PLACE
  khớp ở mức cơ bản; sprint chuyên biệt (sải dài, tần suất cao) THIẾU.
- Chạy lùi (backpedal, mặt hướng bóng) — thấy ở G3-A (thủ môn lùi về); KHÔNG có
  clip, engine chưa có trạng thái này.
- Bước ngang (lateral shuffle) — thấy ở GK dọc vạch vôi (L2-3), hàng rào
  (L2-4), containment (OP-3); KHÔNG có clip.
- Bước nhỏ điều chỉnh (adjustment steps) — thấy ở hàng rào, box cluster,
  Dalot khống chế; là biến thể của shuffle ở tốc độ thấp.
- Nằm/ngồi trên đất, đứng dậy (ngồi → chống tay → đứng) — thấy ở mọi pha xoạc
  trượt và sau phạm lỗi; KHÔNG có clip (Trip chỉ là vấp/ngã, chưa kiểm chứng).
- Tay chống hông nghỉ (recovery posture) — thấy ở L2-6; KHÔNG có clip.

**Kiểu xoay / đổi hướng (turn types):**
- Xoay thoát hip-led (hông xoay trước thân) — OP-2; clip Spin là ỨNG VIÊN,
  chưa kiểm chứng.
- Xoay thân che bóng (side-on shield turn) — OP-4, OP-2; chưa có clip.
- Quay hông đuổi theo sau khi bị qua mặt — G2-A, OP-2; là "hồi phục" sau lỡ đà.
- Quay đầu quét độc lập với thân (head scanning) — OP-4, L2-4; clip THIẾU.

**Kiểu chạy không bóng (off-ball run types):**
- Chạy về bù vị trí (tracking back) — L2-5, mức đội hình; chưa có pha cận cảnh.
- Chạy cắt hướng thoát (cut-off run, presser thứ hai) — OP-3; chưa có clip.
- Chạy vào box / chen vị trí ở set-piece — G1-B, L2-4, mức đội hình.
- Chạy chồng biên (overlap) / chạy dưới (underlap): KHÔNG tách được mẫu rõ
  trong các cửa sổ đã quét — ghi là CHƯA CÓ, không mạo nhận từ shape chung.
- Chạy xuyên sau lưng hàng thủ (run in behind): KHÔNG tách được mẫu rõ trong
  các cửa sổ đã quét — ghi là CHƯA CÓ.

**Kiểu tiếp cận pressing (press approach types):**
- Tiếp cận trực diện + giảm tốc (front-on, decelerate) — OP-1 (Maguire).
- Tiếp cận từ bên/hơi sau + xoạc (side/behind approach → slide) — G1-A, OP-5.
- Kẹp 2 người (double press, khóa 2 hướng) — OP-3.
- Tiếp cận side-on containment (kèm không xoạc) — OP-3 (biên); giữa sân chỉ
  có mẫu YẾU (L2-8).

**Kiểu chuyển động thủ môn (GK movement types):**
- Tư thế sẵn sàng (set: gối gập, tay dang) — G2-B; chưa có clip set chuyên biệt.
- Shuffle ngang dọc vạch vôi — L2-3; chưa có clip.
- Dâng cao (Coming Out) — G3-A (thủ môn dâng ra ngoài vòng cấm); chưa có clip.
- Lùi về (Returning to Goal, backpedal) — G3-A; chưa có clip.
- Bay người cứu thua (dive: đạp trụ → bay ngang tay duỗi → tiếp đất nằm) —
  G2-B (bị đánh bại); chưa có clip, và mẫu dive CỨU ĐƯỢC vẫn thiếu.
- Nằm lại sau dive / chống tay dậy — G2-B; chưa có clip.

### Đối chiếu: engine + 24 clip đã phủ được gì, còn THIẾU gì

**Engine (sim hiện tại) đã có:** vị trí + hướng di chuyển + vx/vy mỗi cầu thủ;
trạng thái đi bộ/chạy/nước rút theo tốc độ; energy/fatigue tuyến tính; ball
flight; arrival contest. **Engine CHƯA có (theo file này):** trạng thái plant /
đổ người / trượt / nằm / đứng dậy; trạng thái mất thăng bằng + hồi phục 1–2
nhịp; deceleration khi áp sát; hướng thân tách khỏi hướng di chuyển và hướng
đầu (3 hướng độc lập); backpedal; lateral shuffle; GK dive/shuffle/retreat;
biểu hiện fatigue qua locomotion (tỉ lệ đi bộ tăng cuối trận); va chạm
vai-kề-vai (tì đè) như một trạng thái tiếp xúc liên tục.

**24 clip Mixamo đã phủ:** Idle, WALK/RUN IN PLACE, Soccer Pass (đã kiểm chứng),
Dribble (solo), Tackle chồm đứng (đã kiểm chứng), Header ×5 (chưa phân biệt
loại), Receive trước mặt, Penalty Kick, Chip, Scissor Kick, Spin (ứng viên),
Trip (ứng viên). **Clip THIẾU (đối chiếu file này + atlas):** xoạc trượt đất;
GK dive; GK set/shuffle/retreat; nhận bóng hông/sau lưng; containment side-on;
tì đè vai-kề-vai; nhảy qua xoạc (hurdle); wall shuffle; tay chống hông nghỉ;
đứng dậy sau ngã; sprint chuyên biệt; sút trong chạy / một chạm / volley
thường; quét đầu (scanning).

### Phân tích tiếp theo nên làm

1. **Không chiến có điểm chạm đầu rõ** — ưu tiên cao nhất còn thiếu cho cả
   decomp batch 2 và file này (quét quanh các quả phạt góc/phạt trực tiếp,
   ưu tiên góc replay).
2. **GK cứu thua thành công** — dive đúng + ôm/đẩy được bóng (mẫu dive bị đánh
   bại đã có ở G2-B, mẫu cứu được vẫn thiếu).
3. **Tắc bóng đứng thắng bóng sạch** — đối chiếu clip Tackle chồm đứng.
4. **Pressing ép hỏng** — người cầm bóng mất bóng/chuyền hỏng dưới áp lực
   (biến thể effective của file 34; các mẫu pressing ở đây đều là người cầm
   bóng giữ được bóng hoặc bóng ra ngoài).
5. **Containment 1v1 cận cảnh ở giữa sân** — mẫu kẹp biên đã có (OP-3), mẫu
   giữa sân còn yếu (L2-8).
6. **Overlap/underlap và run in behind tách riêng** — cần cửa sổ theo dõi một
   cầu thủ chạy không bóng liên tục, không quét mù theo phút.
7. **Sprint cận cảnh** — sải chân, tần suất, tư thế thân khi nước rút (phục vụ
   clip sprint chuyên biệt và hiệu chuẩn tốc độ 9–10 m/s của engine).

## Khung hình bằng chứng

Mỗi thư mục trong `videos/movement/` có 2–3 ảnh JPG (640×360, trích 4 fps
hoặc khung đơn): `g1-tackle-foul/`, `g1-fk-goal/`, `g2-carry-beat/`,
`g2-shot-gk/`, `g3-shot-gk/`, `op1-receive-press/`, `op2-shield/`,
`op3-touchline/`, `op4-dalot-receive/`, `op5-slide-nostop/` (Layer 1),
`p-dalot-hurdle/`, `p-foul-corner/`, `p-gk-lateral-83/`, `p-wall-53/`,
`p-foulrec-64/`, `p-rest-60/`, `p-late-shape-88/`, `p-contain-weak/`,
`p-collision-fail/` (Layer 2; 2 thư mục cuối là mẫu yếu/hỏng, ghi rõ trong
mục tương ứng). Tổng 55 ảnh, 1,4 MB.
