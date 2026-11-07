# Đo trực tiếp từ video: MU 0–3 Bournemouth — chạy chỗ, sẵn sàng, thực tế, hiệu quả

**Video:** `~/workspace/SoccerAnalystAI/videos/Manchester_United_vs_AFC_Bournemouth.mp4`
(1280×720, 6468.6 giây, có scorebug). Trận: MU 0–3 Bournemouth, Old Trafford, PL 2026/27.
**Ngày đo:** 2026-11-03. **Người đo:** subagent đo lường (không sửa thiết kế, không viết code engine).

## 0. Phương pháp

### 0.1. Quét crowd-noise RMS trước khi xem

- Decode 1 lần toàn bộ âm thanh ra PCM mono 16kHz vào workspace (KHÔNG ghi /tmp):
  `cycles/cycle-offball-runs-2026-11-03/mu-bou-full.pcm` (206,994,482 bytes).
- RMS từng giây lưu tại `mu-bou-rms.npy` (numpy). Trung bình cửa sổ 10s/30s.
- **Kiểm chứng bằng bàn thắng đã biết:** đỉnh RMS trùng đúng bàn thắng —
  bàn 1 (video 2535s): đỉnh +1s (2678, trung bình 60s trước đó 812);
  bàn 2 (video 2800s): đỉnh +0s (3185, trước đó 1197);
  bàn 3 (video 4774s): đỉnh +0s (3029, trước đó 1074).
  Đỉnh trễ 0–1s sau bàn thắng trong trận này (khung 0–10s của phương pháp vẫn giữ cho sự kiện khác).
- **Các đỉnh 30s mạnh nhất (đã loại cửa sổ <276s vì đó là trước giờ bóng lăn):**

| Cửa sổ bắt đầu (video s) | RMS TB 30s | Dùng làm gì |
|---|---|---|
| 2663 | 2328 | Xem → toàn phạm lỗi + thẻ vàng (ứng viên D, LOẠI vì không phải phase sạch) |
| 5087 | 2316 | Đoạn F → S2 progression |
| 4963 | 2118 | Đoạn G → S6 nhận bóng dưới áp lực |
| 4763 | 2113 | Sát bàn 3 (4774), không dùng lại |
| 2792 | 2094 | Sát bàn 2 (2800), không dùng lại |
| 5137 | 2039 | Gần F, không dùng thêm |
| 694 | 1955 | Không dùng (trùng nhịp với A, đã đủ mẫu H1 sớm) |
| 6406 | 1945 | Cuối trận, không dùng |
| 3067 | 1942 | Cuối H1, không dùng |
| 4125 | 1878 | Đoạn E → xem rồi LOẠI khỏi slot build-up (xem §0.3) |
| 2562 | 1855 | Gần bàn 1, không dùng |
| 2449 | 2272 (cửa sổ 10s) | Đoạn C → S3 final-third |

- Lưu ý: các cửa sổ 86s, 136s, 199s có RMS cao nhưng là TRƯỚC giờ bóng lăn
  (giao bóng H1 ở video 276s) — đã loại, không phải dữ liệu trận đấu.

### 0.2. Cách chọn 6 đoạn và cách xem

- 6 đoạn mới hoàn toàn, mỗi đoạn 13–20 giây bóng lăn, phủ 6 yêu cầu:
  build-up, progression, final-third, chuyển đổi tấn công, phòng ngự có tổ chức, nhận bóng dưới áp lực.
- Phút 20–30 (video 1476–2076) đã có người xem ở cycle video-compare vòng 10
  (V1: không đứng chôn chân; V2: pressing sát; V3: cả block dịch theo bóng) —
  lấy làm **mẫu tham chiếu**, KHÔNG đo lại, KHÔNG tính vào 6 đoạn.
- Frame: ffmpeg 1fps cho toàn bộ đoạn ứng viên, xem TỪNG frame qua sheet 6 frame
  (640×360). Đoạn nhanh và khoảnh khắc quyết định xem thêm frame full-res 1280×720
  ở 2fps (key windows, xem §0.4).
- Phase ghi theo **cặp bất đối xứng**: mỗi đội nhận diện từ dữ liệu của chính đội đó
  (vị trí, hướng chạy, cự ly đội hình), cấm suy "đội này tấn công chỉ vì đội kia phòng ngự".
- Hướng sân: ghi theo màn hình (trái/phải) + theo khung thành bị tấn công, không ghi
  tên khán đài. MU áo đỏ, Bournemouth áo trắng, trọng tài áo xanh lơ.

### 0.3. Lựa chọn bị loại (ghi rõ để không ai tưởng chưa xem)

- Ứng viên A đầu tiên tưởng là build-up: xem xong là BOU tấn công + MU phòng ngự
  → chuyển thành S5 (phòng ngự có tổ chức), không ép thành build-up.
- Ứng viên E (video 4100, phút 59): tưởng là MU build-up từ sân nhà, xem full-res
  mới thấy là MU đưa bóng từ giữa sân trái lên final-third rồi mất bóng
  → LOẠI khỏi slot build-up, thay bằng đoạn J (giao bóng sau bàn thua).
- Ứng viên D (video 2640, phút 39): toàn phạm lỗi + thẻ vàng Tielemans → LOẠI.
- Ứng viên I (video 5700, phút 85): toàn cutaway thay người → LOẠI.
- Ứng viên H (video 3320, phút 46): MU tấn công biên trái, không phải build-up sâu → không dùng.

### 0.4. Key windows full-res 2fps đã xem (ngoài sheet 1fps)

| Đoạn | Video (s) | Giờ trận | Nội dung |
|---|---|---|---|
| S1 | 4822–4828 | 71:10–71:16 | Chuyền sang phải + pha xoạc 71:15 |
| S2 | 5096–5101 | 75:44–75:49 | Chuyền chuyển hướng sang biên phải |
| S3 | 2440–2445 | 36:04–36:09 | Đường chuyền xuyên tuyến + cờ việt vị 36:07 |
| S4 | 1206–1211 | 15:30–15:35 | Chuyền ngay sau cướp bóng |
| S5 | 619–623 | 05:43–05:47 | Pha 1v1 #37 vs Maguire + GK cứu thua |
| S6 | 4972–4978 | 73:40–73:46 | Nhận bóng khi kèm sau lưng 73:45 |

- Sửa sai trong lúc đo (ghi thật): lần đầu trích key S6 nhầm thành video 4996
  (trận 74:04, toàn cutaway thay người) do cộng nhầm 73:44 → 4996 thay vì 4976.
  Đã trích lại đúng video 4972 và chỉ dùng frame đúng. Các key window khác đã đối
  chiếu lại giờ trận trên scorebug, đúng hết.

### 0.5. Quy ước đọc bảng

- "Không đọc được" = số áo/tên không đọc được từ frame, KHÔNG đoán.
- Quãng đường (m) và tốc độ (m/s) đều là **ước lượng từ mốc sân trên hình**
  (vòng tròn giữa sân đường kính 18.3m, vạch kẻ, nhịp cỏ) và thời gian giữa các frame —
  KHÔNG phải tracking, sai số khoảng ±30%.
- "Không quan sát được" = góc quay rộng không phân giải được chi tiết đó (mũi chân,
  quay đầu, v.v.), không phải "không xảy ra".
- Tốc độ phân loại: đứng <0.5 / đi bộ 0.5–2 / chạy chậm 2–5 / chạy nhanh >5 m/s
  (cùng ngưỡng với demo timeline Idle/Walk/Run, chỉ dùng để xếp loại, không phải đo GPS).

---

## S1. Build-up — MU triển khai từ giao bóng sau bàn thua

- **Video:** 4815–4824 (giờ trận 71:03–71:12; diễn biến tiếp tới 71:15 ghi ở cuối).
  **Tỉ số scorebug:** MUN 0–3 BOU. **Bóng lăn:** 9 giây đo chính + 3 giây diễn biến tiếp.
- **Phase (cặp bất đối xứng):** MU = build-up (cầm bóng từ điểm giao bóng, chuyền ngắn,
  dàn rộng hai biên, tốc độ chậm). BOU = phòng ngự có tổ chức (lùi thành block giữa sân,
  không dâng pressing đồng loạt — nhận diện từ vị trí block trắng co cụm, không suy từ MU).
- **Diễn biến:** giao bóng 71:03 → MU chuyền ngắn quanh vòng tròn giữa sân → 71:11
  carrier đỏ có bóng gần vòng tròn → chuyền sang phải 71:11→71:13 → receiver đỏ chạy
  đón bóng → mất bóng ~71:14 (cơ chế mất không rõ ở 2fps) → BOU phản công về khung
  thành MU (phải màn hình) → thủ môn MU áo tối xoạc bóng 71:15, bóng bật ra.

| Cầu thủ theo dõi | Hình thức di chuyển | Sẵn sàng trước hành động chính | Thực tế (ước) | Lúc nhận bóng | Hiệu quả |
|---|---|---|---|---|---|
| Carrier (đỏ, giữa sân trái, số không đọc được) | Đi bộ/chạy chậm giữ bóng 71:03–71:11; đổi hướng 1 lần (quay phải để chuyền) | Không quan sát được shoulder check từ góc rộng; đầu hướng về phía chuyền | Chuyền ~15–20m sang phải (71:11→71:13) | (người chuyền) | Chuyền tới được đồng đội đang chạy → tiến triển sang phải; nhưng pha sau mất bóng |
| Receiver (đỏ, phải giữa sân, số không đọc được) | Chạy nhanh về phía bóng 71:11→71:13; đổi hướng 0 lần (chạy thẳng tới điểm rơi) | **Bắt đầu di chuyển TRƯỚC/CÙNG lúc chuyền** — ở frame 71:11 đã ở vị trí rộng phải, tiến về phía bóng trong khi bóng đang lăn; thân xoay ngang khi đón | Di chuyển ~5–10m trong ~2s → ~4–6 m/s (chạy nhanh) | Thân xoay ngang, đón bóng ngang người, bóng tiếp tục lăn về trước (đỡ bước một không phân giải rõ) | Nhận thành công, đưa bóng vào hướng tấn công phải; nhưng mất bóng ngay sau đó dưới áp lực |
| Đối thủ gần nhất (trắng, giữa sân, số không đọc được) | Chạy chậm → chạy nhanh áp sát carrier 71:11→71:13 (~5m); sau đó quay về đuổi receiver | Áp sát từ phía trước carrier, không cắt được đường chuyền | ~5m trong ~2s → ~2–3 m/s | (người pressing) | Không chặn được chuyền; chậm 1 nhịp so với bóng |
| Chạy không bóng khác (đỏ, biên trái, số không đọc được) | Chạy chậm lên theo bóng ~5m trong 10s, giữ chiều rộng biên trái | Đứng ở biên, không chạy đón bóng | ~5m / 10s → đi bộ–chạy chậm | Không nhận bóng trong đoạn | Kéo giãn biên trái (chỉ ghi vị trí, KHÔNG kết luận ý đồ decoy vì không chứng minh được) |

- **Cutaway loại ra:** 70:49–71:02 toàn close-up (thủ môn MU áo tối, cầu thủ BOU ăn mừng,
  HLV Carrick) — không phải dữ liệu trận đấu, không đo.

## S2. Progression — BOU qua giữa sân + chuyển hướng sang biên phải

- **Video:** 5086–5106 (giờ trận 75:34–75:54). **Tỉ số:** MUN 0–3 BOU.
- **Phase:** BOU = progression (cầm bóng đi từ trái sang phải qua giữa sân, 2–3 chạm
  rồi chuyển hướng). MU = phòng ngự lùi (đỏ lùi về phía khung thành mình, không pressing
  đồng loạt — nhận diện từ hướng chạy lùi của đỏ, không suy từ BOU).
- **Diễn biến:** trắng có bóng biên trái 75:34 → chuyền ngắn giữa sân 75:44–75:47
  (receiver trái-giữa chạy đón) → chuyền chuyển hướng dài sang biên phải 75:47→75:49
  (bóng đi ~30m ước trong ~2s, tức ~15 m/s — tốc độ BÓNG, không phải người) →
  receiver biên phải nhận bóng, tiếp tục lên final-third phải 75:53–75:58.

| Cầu thủ theo dõi | Hình thức di chuyển | Sẵn sàng trước hành động chính | Thực tế (ước) | Lúc nhận bóng | Hiệu quả |
|---|---|---|---|---|---|
| Carrier 1 (trắng, trái giữa sân, số không đọc được) | Chạy chậm, chuyền ngắn rồi di chuyển ~5m sau chuyền | Đã di chuyển sau khi chuyền (không đứng chờ) | Chuyền ngắn ~10m; tự chạy ~5m | (người chuyền) | Giữ nhịp progression, không mất bóng |
| Receiver 1 (trắng, trái-giữa, số không đọc được) | Chạy chậm ~5m đón bóng 75:45→75:47, thân xoay ngang | Bắt đầu di chuyển TRƯỚC khi bóng tới (tiến về phía bóng trong khi bóng lăn) | ~5m trong ~2s → ~2–3 m/s | Thân xoay ngang, đón bóng ngang người, bóng sát chân (~0.5m) | Nhận thành công, chuyền tiếp ngay → giữ progression |
| Receiver 2 (trắng, biên phải, số không đọc được) | **Đứng sẵn rộng biên TRƯỚC khi chuyền chuyển hướng** — gần như không chạy đón (vị trí chiến thuật, không phải "đứng yên vì lười") | Đã đứng đúng vị trí outlet từ trước 75:45 (thấy ở cả frame 75:45 và 75:49, cùng khu vực biên phải) | Di chuyển <2m trong 4s | Đối diện bóng, nhận bóng khi bóng tới, giữ được | Nhận thành công → chuyển hướng thành công, đưa bóng vào final-third phải |
| Đối thủ gần nhất (đỏ #17, giữa sân — số đọc được từ frame 75:45–75:49) | Chạy chậm lùi về phía khung thành mình suốt đoạn | Không áp sát quyết liệt; khoảng cách với người cầm bóng luôn >5m ước | Lùi ~10m trong 4s → ~2–3 m/s | (người phòng ngự) | Không cắt được đường chuyền chuyển hướng |
| Chạy không bóng khác (trắng, giữa sân phải, số không đọc được) | Chạy chậm theo bóng sang phải ~10m trong 4s | Di chuyển cùng nhịp với bóng | ~10m / 4s → ~2–3 m/s | Không nhận bóng trong đoạn | Tạo lựa chọn chuyền ngắn bên phải |

- **Ghi chú bối cảnh (chỉ quan sát):** MU đang thua 0–3 phút 75, pressing lỏng
  (đỏ lùi, không sprint áp sát). Ghi vậy thôi, không suy ra thể lực hay ý đồ.

## S3. Final-third — MU tấn công → chuyền xuyên tuyến → việt vị

- **Video:** 2431–2444 (giờ trận 35:55–36:08). **Tỉ số:** MUN 0–0 BOU.
- **Phase:** MU = tấn công có tổ chức (dàn đội hình lên final-third phải màn hình,
  chuyền xuyên tuyến). BOU = phòng ngự có tổ chức (trắng giữ line, lùi đều —
  chính line này bắt việt vị MU, nhận diện từ vị trí line trắng, không suy từ MU).
- **Diễn biến:** đỏ tấn công 35:55–36:04 (bóng từ giữa sân ra biên phải) → 36:05
  runner đỏ đã sprint → đường chuyền xuyên tuyến tới runner → trọng tài biên phất cờ
  việt vị 36:07 (frame close-up: cờ vàng giơ cao, runner đỏ vẫn đang sprint đuổi bóng)
  → 36:09 hai đội đi bộ về giữa sân, đá phạt việt vị.

| Cầu thủ theo dõi | Hình thức di chuyển | Sẵn sàng trước hành động chính | Thực tế (ước) | Lúc nhận bóng | Hiệu quả |
|---|---|---|---|---|---|
| Carrier (đỏ, giữa sân phải, số không đọc được) | Chạy chậm giữ bóng rồi chuyền xuyên tuyến 36:04–36:06 | Chuyền khi runner đã chạy (đọc run, không phải chuyền rồi runner mới chạy) | Chuyền ~20–25m về phía biên phải | (người chuyền) | Chuyền tới được runner, nhưng việt vị → hiệu quả 0 |
| Runner/Receiver (đỏ, biên phải, số không đọc được) | **Chạy nhanh (sprint, sải dài, người đổ về trước)** từ ~36:05, tức TRƯỚC khi bóng được chuyền; hướng chéo lên phía khung thành đối phương; đổi hướng 0 lần | **Bắt đầu chạy TRƯỚC chuyền ~1–2s**; đầu hướng thẳng về trước trong frame 36:07 — **không thấy quay đầu kiểm tra line** (không kết luận "không kiểm tra", chỉ ghi không thấy từ góc này) | Sprint ~15m ước trong ~2s → ~7 m/s | Bóng tới chân khi đang sprint, nhưng cờ đã lên — không tính là nhận bóng thành công trong luật | **0 — việt vị.** Chạy nhanh nhưng sai thời điểm so với line |
| Đối thủ gần nhất (trắng, hậu vệ phải, số không đọc được) | Chạy chậm lùi theo runner, luôn chậm ~1–2m | Giữ line cùng đồng đội (không dâng, không lùi sâu riêng lẻ) | Lùi ~10m trong 2s | (người giữ line) | Không cần tắc bóng — line bắt việt vị thay cho tắc bóng |
| Chạy không bóng khác (đỏ, giữa sân, số không đọc được) | Chạy chậm lên theo bóng, dừng khi cờ lên 36:07 | Di chuyển cùng nhịp tấn công | ~10m trong ~10s | Không nhận bóng | Không ảnh hưởng kết quả pha bóng |

- **Bài học đo được:** sprint trước chuyền là CÓ THẬT (runner chạy trước 1–2s),
  nhưng việt vị là lỗi THỜI ĐIỂM (chạy sớm so với line), không phải lỗi "không chạy".
  Engine chỉ có "chạy đón bóng" mà không có timing run vs thời điểm chuyền + line
  thì sẽ tái tạo được chuyển động mà vẫn sai luật chơi.

## S4. Chuyển đổi tấn công — MU cướp bóng → chuyền ngay → phản công

- **Video:** 1205–1225 (giờ trận 15:29–15:49). **Tỉ số:** MUN 0–0 BOU.
- **Phase:** MU = chuyển đổi tấn công (vừa giành bóng ~15:29, chuyền ngay lên trong
  ~2s, cả khối dâng lên). BOU = chuyển đổi phòng ngự (trắng quay đầu chạy về phía
  khung thành mình, đội hình chưa kịp xếp — nhận diện từ hướng chạy về của trắng).
- **Diễn biến:** trắng có bóng giữa sân 15:25–15:28 → đỏ giành bóng ~15:29
  (cơ chế giành KHÔNG rõ ở 1fps: không thấy pha tắc bóng sạch, có thể là tranh chấp
  hoặc cắt đường chuyền — ghi vậy, không đoán) → đỏ chuyền ngay 15:31 sang trái
  (~15–20m ước) → receiver đỏ đón bóng 15:33 → đỏ đưa bóng lên final-third trái
  tới 15:49, đồng thời đỏ biên phải sprint lên tạo chiều rộng.

| Cầu thủ theo dõi | Hình thức di chuyển | Sẵn sàng trước hành động chính | Thực tế (ước) | Lúc nhận bóng | Hiệu quả |
|---|---|---|---|---|---|
| Carrier (đỏ, giữa sân trái, số không đọc được) | Vừa giành bóng, chạy chậm 1–2 nhịp rồi chuyền ngay 15:31; thân xoay ngang khi chuyền | Chuyền trong ~2s sau khi giành bóng (không giữ bóng lâu, không chờ đồng đội xếp hình) | Chuyền ~15–20m sang trái | (người chuyền) | Phản công khởi động trong 2s → bóng lên nhanh |
| Receiver (đỏ, trái dưới, số không đọc được) | Chạy chậm ~5–10m đón bóng 15:31→15:33; đổi hướng 1 lần (quay lên) | Bắt đầu di chuyển TRƯỚC khi bóng tới (vị trí thay đổi rõ giữa frame 15:31 và 15:33) | ~5–10m trong ~2s → ~3–5 m/s | Thân xoay ngang, đón bóng ngang người, giữ được, tiếp tục đưa lên | Nhận thành công → phản công tiến tiếp |
| Đối thủ gần nhất (trắng, giữa sân, số không đọc được) | Chạy nhanh đuổi theo carrier rồi chuyển sang receiver, luôn chậm 1 nhịp | Áp sát từ phía sau carrier, không cắt được chuyền | Đuổi ~10m trong 2s → ~5 m/s | (người pressing) | Không cắt được chuyền; bị qua mặt bởi tốc độ chuyển đổi |
| Chạy không bóng khác (đỏ, biên phải, số không đọc được) | **Sprint lên biên phải** 15:31→15:35 (~10–15m ước), tạo chiều rộng phản công | Bắt đầu sprint CÙNG lúc với đường chuyền đầu tiên (không chờ bóng tới mới chạy) | ~10–15m trong ~4s → ~3–4 m/s (chạy nhanh, chưa hết tốc) | Không nhận bóng trong đoạn | Kéo giãn hàng thủ BOU sang phải, mở khoảng trống trái |

- **Hiệu quả đoạn:** phản công tiến ~40m lên sân trong ~20s (từ vòng tròn giữa sân
  tới final-third trái). Không có sút trong đoạn đo.

## S5. Phòng ngự có tổ chức — MU không bóng vs BOU tấn công

- **Video:** 607–622 (giờ trận 05:31–05:46). **Tỉ số:** MUN 0–0 BOU.
- **Phase:** BOU = tấn công có tổ chức (trắng đưa bóng từ giữa sân trái vào vòng cấm,
  có người chạy vào box). MU = phòng ngự có tổ chức (đỏ lùi goal-side, giữ cự ly,
  không dâng pressing đồng loạt — nhận diện từ vị trí đỏ co về quanh vòng cấm).
- **Diễn biến:** trắng tấn công 05:31–05:42 (bóng từ giữa sân vào gần vòng cấm trái
  màn hình) → 05:43 carrier trắng #37 rê bóng, Maguire áp sát → 05:44 Maguire còn
  cách ~1m, carrier đẩy bóng dài ~1m qua người → 05:45 (đổi góc máy sau khung thành)
  bóng đã thành cú sút, thủ môn MU đổ người cản → 05:46 bóng lỏng trước khung thành,
  nguy hiểm qua đi.

| Cầu thủ theo dõi | Hình thức di chuyển | Sẵn sàng trước hành động chính | Thực tế (ước) | Lúc nhận bóng / chạm bóng | Hiệu quả |
|---|---|---|---|---|---|
| Carrier (trắng #37 — số đọc được từ close-up 05:43, "37" trên quần) | Rê bóng chạy nhanh từ giữa sân vào vòng cấm 05:31→05:44 (~30–40m tổng); đổi hướng 1 lần (lách qua Maguire 05:44) | Trước 1v1: thân đối diện hướng chạy, đầu ngẩng, bóng sát chân (~0.5m) ở 05:43; KHÔNG thấy shoulder check (góc close-up chỉ thấy mặt trước) | ~30–40m trong ~13s (có lúc chạy chậm giữ nhịp) | 05:44 đẩy bóng dài ~1m để qua người; sau đó sút (cú sút xảy ra trong khoảng đổi góc máy 05:44→05:45, không thấy frame sút) | Tạo được sút trúng đích từ pha đi bóng — pressing 1v1 không chặn được |
| Đối thủ gần nhất (đỏ #5 MAGUIRE — đọc được từ close-up 05:44, "MAGUIRE 5" sau lưng) | 05:43→05:44 áp sát từ ~3m xuống ~1m, chạy nhanh; thân xoay ngang, tay dang giữ thăng bằng | Áp sát từ phía trước-ngang carrier, KHÔNG xoạc trong frame quan sát (chỉ áp sát) | ~2m trong ~1s → ~2 m/s lúc tiếp cận (đã ở gần sẵn) | (người pressing) | **Không chặn được sút** — áp sát 1m vẫn để carrier sút qua |
| Receiver dự kiến (trắng, trong vòng cấm, số không đọc được) | Chạy vào vòng cấm theo bóng ~10m (05:37→05:44) | Chạy vào box trước khi carrier sút | ~10m trong ~7s → ~1–2 m/s (chạy chậm) | Không nhận được bóng (carrier chọn sút) | Không ảnh hưởng kết quả pha bóng |
| Chạy không bóng khác (đỏ, hậu vệ MU, số không đọc được) | Lùi về phía khung thành theo bóng, giữ vị trí goal-side, không dâng lên | Lùi cùng nhịp với bóng | ~10m lùi trong ~10s | Không nhận bóng | Giữ shape phòng ngự, không bị kéo ra khỏi vị trí |
| Thủ môn (MU áo tối #1 LAMMENS — đọc được 05:46, "LAMMENS 1" sau lưng) | 05:45 đổ người sang trái cản cú sút; 05:46 đứng dậy quan sát | Đứng ở vị trí gần vạch vôi trước khi sút (không đo được khoảng cách chính xác từ góc sau khung thành) | Đổ người ~2m ngang | Bóng bật ra trước khung thành ~3–4m (không bắt dính) | **Cứu thua thành công, nhưng bóng lỏng** — pha bóng chưa chết hẳn sau cứu thua |

- **Cutaway loại ra:** 05:25–05:30 close-up tranh cãi + logo PL; 05:47 logo PL;
  05:48–05:51 close-up cầu thủ sau pha bóng — đều không phải dữ liệu trận đấu.

## S6. Nhận bóng dưới áp lực — kèm sau lưng, che chắn, giữ được bóng

- **Video:** 4973–4984 (giờ trận 73:41–73:52). **Tỉ số:** MUN 0–3 BOU
  (có graphic thay người "11 Zirkzee" 73:41–73:44, vẫn là bóng lăn).
- **Phase (tại 73:45):** BOU = cầm bóng dưới áp lực (trắng nhận bóng khi đỏ kèm
  sát sau lưng). MU = pressing (đỏ áp sát từ phía sau receiver — nhận diện từ vị
  trí đỏ ngay sau lưng trắng, không suy từ BOU).
- **Diễn biến:** đỏ có bóng phải giữa sân 73:41, trắng áp sát từ ~4m → đỏ chuyền
  sang phải 73:43 → bóng đổi chủ 73:43→73:45 (cơ chế đổi chủ KHÔNG rõ ở 2fps:
  không kết luận là tắc bóng hay bóng lỏng) → 73:45 trắng nhận bóng, đỏ kèm ngay
  sau lưng ~1.5m ước → trắng che chắn giữ bóng.

| Cầu thủ theo dõi | Hình thức di chuyển | Sẵn sàng trước hành động chính | Thực tế (ước) | Lúc nhận bóng | Hiệu quả |
|---|---|---|---|---|---|
| Carrier trước đổi chủ (đỏ, phải giữa sân, số không đọc được) | Chạy chậm giữ bóng 73:41–73:43, chuyền sang phải | Trắng áp sát từ ~4m (73:41→73:43) | Chuyền ngắn ~10m | (người chuyền) | Mất bóng sau chuyền (cơ chế không rõ) |
| Receiver dưới áp lực (trắng, giữa sân, số không đọc được) | Chạy chậm ~3–5m đón bóng; khi nhận: thân xoay ngang, đầu gối chùng, dùng thân che bóng | **Nhận bóng khi kèm đã ở sau lưng ~1.5m** — không có khoảng trống trước khi nhận; không chạy thoát trước, mà che chắn tại chỗ | Di chuyển ~3–5m đón bóng; sau nhận giữ bóng tại chỗ | Thân xoay ngang, bóng sát chân phải (~0.5m), **giữ được bóng, không bị qua mặt** | **Thoát pressing 1v1 bằng che chắn, không cần chạy nhanh** — mẫu ngược với S3 (chạy nhanh nhưng việt vị) |
| Đối thủ gần nhất (đỏ, sau lưng receiver, số không đọc được) | Áp sát từ phía sau tới ~1.5m, tay dang | Áp sát sau lưng (góc khó cướp nhất — đối diện lưng receiver) | Áp sát ~3m trong ~2s | (người pressing) | Không cướp được — kèm sau lưng + receiver che chắn = pressing thất bại trong pha này; KHÔNG xoạc trong frame quan sát |
| Chạy không bóng khác (trắng, trái giữa sân, số không đọc được) | **Sprint ngang sân** 73:41→73:43 để hỗ trợ/cover | Bắt đầu sprint cùng lúc với pha pressing của đồng đội | ~15m trong ~2s → ~7 m/s (chạy nhanh nhất trong đoạn) | Không nhận bóng trong đoạn | Tạo lựa chọn chuyền thoát pressing (không dùng tới trong đoạn) |

- **Cutaway loại ra:** 73:29–73:32 khán đài + băng rôn; 73:33–73:34 góc sau khung
  thành (thủ môn cầm bóng, chỉ 2s, không đo chuyển động đội hình); 73:53–74:09
  đường biên + thay người — đều không phải dữ liệu trận đấu trong đoạn.

---

## Bảng tổng hợp theo phase

| Phase | Đoạn | Mẫu sẵn sàng điển hình | Di chuyển thực tế (ước) | Hiệu quả nhận bóng |
|---|---|---|---|---|
| Build-up (MU) | S1 71:03–71:12 | Receiver chạy đón TRƯỚC/CÙNG lúc chuyền; carrier chuyền sau khi quan sát | Receiver ~5–10m / ~2s; chuyền ~15–20m | Nhận thành công → tiến triển, nhưng mất bóng ngay sau đó |
| Progression (BOU) | S2 75:34–75:54 | Receiver trái-giữa chạy đón trước bóng; receiver biên phải ĐỨNG SẴN từ trước (outlet, không cần chạy) | Chạy đón ~5m; chuyền chuyển hướng ~30m / ~2s (bóng ~15 m/s) | Cả hai nhận thành công → vào final-third |
| Final-third (MU) | S3 35:55–36:08 | Runner SPRINT trước chuyền 1–2s, không thấy kiểm tra line | Sprint ~15m / ~2s (~7 m/s) | Bóng tới chân nhưng VIỆT VỊ → hiệu quả 0 |
| Chuyển đổi tấn công (MU) | S4 15:29–15:49 | Receiver chạy đón trước bóng; cầu thủ biên phải sprint CÙNG lúc chuyền đầu | Chạy đón ~5–10m; sprint biên ~10–15m / ~4s | Nhận thành công → phản công tiến ~40m / ~20s |
| Phòng ngự có tổ chức (MU không bóng) | S5 05:31–05:46 | Hậu vệ lùi goal-side, không dâng; Maguire áp sát 3m→1m nhưng không xoạc | Carrier rê ~30–40m; Maguire áp sát ~2m / ~1s | BOU tạo được sút trúng đích; MU chỉ cứu thua (bóng lỏng) |
| Nhận bóng dưới áp lực (BOU) | S6 73:41–73:52 | Receiver nhận khi kèm đã ở sau lưng 1.5m — không chạy thoát, CHE CHẮN tại chỗ | Chạy đón ~3–5m; bóng sát chân ~0.5m khi nhận | Giữ được bóng, thoát pressing 1v1 không cần tốc độ |

**Mẫu chung qua 6 đoạn (chỉ trong mẫu này, không khái quát cả trận):**
- Không cầu thủ nào đứng yên hoàn toàn trong bóng lăn ở 6 đoạn (kể cả receiver
  "đứng sẵn" ở S2 cũng là vị trí chiến thuật đã chọn trước, không phải đứng chết).
- Nhận bóng thành công đi kèm với di chuyển TRƯỚC/CÙNG lúc chuyền trong 5/6 đoạn
  (S1, S2-receiver-1, S3, S4, S6 đều có chạy đón; S2-receiver-2 là ngoại lệ có chủ đích:
  đứng sẵn làm outlet cho chuyền chuyển hướng).
- Chạy nhanh KHÔNG đảm bảo hiệu quả: S3 sprint 7 m/s nhưng việt vị; S6 không chạy
  nhanh nhưng giữ được bóng bằng che chắn.
- Pressing 1v1 thất bại trong cả 2 mẫu đo được: S5 (áp sát 1m, vẫn bị sút qua),
  S6 (kèm sau lưng, bị che chắn qua mặt).

## Cần bổ sung cho engine (chỉ từ số đo này, không đề xuất số tuning)

1. **Timing chạy vs thời điểm chuyền + kiểm tra line.** S3 chứng minh runner chạy
   trước chuyền 1–2s nhưng vẫn việt vị; S1/S4 chứng minh chạy đón đúng lúc thì nhận
   được. Engine cần mô hình "khi nào bắt đầu chạy" so với "khi nào bóng rời chân"
   và vị trí line tại thời điểm đó — hiện tại engine không có mô hình thời điểm chạy.
2. **Hai loại receiver khác nhau.** S2-receiver-2 (đứng sẵn làm outlet) vs các receiver
   chạy đón (S1/S4/S6). Engine cần phân biệt: receiver chạy đón vs receiver giữ vị trí
   chiến thuật — không phải mọi receiver đều phải chạy.
3. **Đỡ bước một có hướng và khoảng bóng văng.** S5: đẩy bóng dài ~1m để qua người.
   S6: bóng sát chân ~0.5m để che chắn. Cùng là "nhận bóng thành công" nhưng đỡ bước
   một khác nhau hoàn toàn và dẫn tới kết quả khác nhau (sút vs giữ bóng). Engine cần
   mô hình đỡ bước một theo hướng + khoảng văng, không chỉ "nhận được/không".
4. **Pressing theo khoảng cách và góc, không chỉ "trong bán kính".** S5: áp sát tới 1m
   vẫn không chặn được sút. S6: kèm sau lưng 1.5m không cướp được vì receiver che chắn.
   Engine cần pressing có góc tiếp cận (trước mặt / ngang / sau lưng) và quyết định
   xoạc hay không — hiện tại pressing trong engine là vai trò + bán kính, chưa có góc.
5. **Thủ môn cứu thua → bóng lỏng.** S5: Lammens cản được sút nhưng bóng bật ra
   3–4m trước khung thành, pha bóng chưa chết. Engine cần trạng thái bóng lỏng sau
   cứu thua, không chỉ save thành công/thủng lưới.
6. **Shoulder check / quan sát trước nhận: KHÔNG ĐO ĐƯỢC.** Trong cả 6 đoạn, góc quay
   rộng không phân giải được đầu cầu thủ có quay lại quan sát hay không (chỉ thấy đầu
   hướng về trước ở close-up S3/S5). Đây là điểm mù của dữ liệu video này, không phải
   bằng chứng "cầu thủ không quan sát". Engine muốn mô hình này thì cần dữ liệu khác
   (góc quay gần hơn hoặc tracking có hướng đầu) — không kết luận từ mẫu này.
7. **Chuyển hướng nhanh qua sân (switch).** S2: bóng đi ~30m trong ~2s sang biên đối
   diện, receiver đã đứng sẵn. Engine cần chuyền chuyển hướng tới outlet đứng sẵn,
   không phải mọi chuyền dài đều cần receiver chạy đón.

## Mục trung thực — ước lượng, không chắc, cutaway đã loại

- **Ước lượng (sai số ~±30%, từ mốc sân + thời gian frame):** mọi quãng đường mét,
  mọi tốc độ m/s, mọi khoảng cách áp sát (1m, 1.5m, 3m, 4m, 5m) trong file này.
  Tốc độ bóng ~15 m/s ở S2 là tốc độ BÓNG, không phải tốc độ cầu thủ.
- **Không chắc, ghi rõ trong bảng:** cơ chế giành bóng S4 (~15:29); cơ chế mất bóng
  S1 (~71:14) và đổi chủ S6 (73:43→73:45); danh tính cầu thủ xoạc ở S1-71:15
  (chỉ ghi "thủ môn MU áo tối", số không đọc được); tính liên tục của cặp biên phải
  ở S2 (nhận định từ vị trí liên tục, không chắc 100% là cùng người).
- **Không đọc được số áo/tên:** tất cả cầu thủ ghi "số không đọc được" trong bảng.
  Chỉ 4 trường hợp đọc được từ close-up: trắng #37 (S5), MAGUIRE #5 (S5),
  LAMMENS #1 (S5), đỏ #17 (S2). Không dùng tên cầu thủ nào khác.
- **Cutaway đã loại (không phải dữ liệu trận đấu):** S1: 70:49–71:02 (close-up + HLV);
  S5: 05:25–05:30, 05:47, 05:48–05:51 (close-up + logo PL); S3: 36:19–36:24 (tranh cãi
  với trọng tài); S6: 73:29–73:34 (khán đài + góc sau khung thành 2s), 73:53–74:09
  (đường biên + thay người); đoạn D/I/H ứng viên bị loại toàn bộ hoặc phần lớn
  vì cutaway/phạm lỗi (xem §0.3).
- **Không kết luận vượt mẫu:** 6 đoạn = ~100 giây bóng lăn trong trận 107 phút.
  Mọi "mẫu chung" ở bảng tổng hợp chỉ đúng trong 6 đoạn này. Đặc biệt: 2/6 đoạn ở
  thế trận MU thua 0–3 cuối trận (S2, S6) và 1 đoạn sau bàn thua (S1) — pressing lỏng
  ở đó có thể do tỉ số/thời điểm, không khái quát thành "MU pressing kém".
- **Không copy số từ design doc:** mọi số trong file này đo từ frame/RMS của trận này.
  Các số GSR (7.5%, 17.1%) và số engine (45.0%, 59.4%) KHÔNG dùng làm số đo ở đây.
- **File đo duy nhất:** file này. Frame evidence: `measure-frames/cand_*` (sheet 1fps),
  `measure-frames/key_S*` (full-res 2fps), PCM + RMS: `mu-bou-full.pcm`,
  `mu-bou-rms.npy` — cùng thư mục cycle.
