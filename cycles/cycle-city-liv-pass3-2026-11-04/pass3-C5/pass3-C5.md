# Pass 3 — C5: Sau bàn 4, 3676–3720 — phân xử mâu thuẫn 3720 (BUILD-UP vs PROGRESSION)

- Trạng thái: ☐ Not done (chưa LAP-10X, chưa audit theo vòng, chưa QC độc lập).
- Nguồn: video `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4`
  (5628s, 640×360, KHÔNG scorebug, KHÔNG đồng hồ). Mọi mốc là **thời gian video** (giây danh nghĩa).
  Tỉ số chung cuộc UNKNOWN, phút trận UNKNOWN — cấm suy động cơ từ tỉ số giả định.
- Vai trò của file này: **chỉ ghi bằng chứng, KHÔNG tự chọn nhãn thắng**.
  Quyết cuối về nhãn 3720 thuộc về ba. File này không quyết scorer bàn 3, CROSS, gesture,
  nhãn W7, carrier số áo, hay bất kỳ mục nào khác trong 16 quyết định của CLOSING-pass2.
- Phương pháp: ffmpeg tách mới trong thư mục này:
  - 2fps toàn cửa sổ 3676–3720: `frames/f_0001.jpg` … `frames/f_0088.jpg` (88 frame;
    f_n ≈ 3676 + (n−1)×0,5s; frame cuối mẫu 2fps là 3719,5).
  - 5fps quanh các điểm chốt: `frames5/cutout_*` (3693–3696), `frames5/cutin_*` (3710–3713),
    `frames5/end_*` (3719–3723; frame đúng 3720,0 là `end_006.jpg`).
  - Sheet tổng hợp `tiles/tile_01.jpg` … `tiles/tile_11.jpg` + `tiles/cutout_tile_*`,
    `tiles/cutin_tile_*`, `tiles/end_tile_*`; đọc full-res các frame chốt; crop kiểm tra bóng
    (`crop_f0024_centre.jpg`, `crop_end006_mid.jpg`, `crop_cutout010_box.jpg`).
  - Dung sai: mốc danh nghĩa theo timestamp trích (fast seek + lấy mẫu 0,5s/0,2s) → **±1s**
    cho các mốc tuyệt đối; các **biên cắt** được bracket chặt bằng 5fps (xem §2).
  - Frame cutaway (khán đài, cận mặt CĐV) loại ra khỏi live state; không có replay sân cỏ nào
    tách biệt được trong cửa sổ này (xem §2, lát CUT); board quảng cáo (Revolut, Emirates,
    Asahi, Puma) KHÔNG phải dữ liệu trận đấu, chỉ dùng làm mốc khung hình.
- Bối cảnh kế thừa (không tự xác minh lại trong hạng mục này): vòng 01 cycle 8h ghi Liverpool
  BUILD-UP từ kickoff ~3630 tới 3720; P2-2 dùng lại dữ liệu đó, không tách lại frame bàn 4.
  Vòng 01 cũng đã tự ghi rõ: ở still 3720, ở 360p không phân giải chắc người cầm bóng là áo đỏ
  hay áo xanh nhạt, nên identity người cầm bóng giữ theo dossier là Liverpool, không phải xác
  minh độc lập. Kết quả dưới đây kiểm tra lại đúng điểm đó bằng clip liên tục.

## 1. Kết quả tóm tắt (đọc trước)

1. **Trong cửa sổ này KHÔNG quan sát được switch state nào trong live.**
   Live gồm hai đoạn rời nhau (3676–3694,8 và 3712,0–3720+), giữa chúng là **17s cutaway khán đài
   không có bóng đá** (3695,0–3711,8). Mọi thay đổi state từ final-third sang giữa sân (nếu có)
   đều nằm trong khoảng không quan sát được đó → **giây switch + vị trí bóng lúc switch = VẪN BLANK**.
2. **Tại đúng 3720,0 (frame `end_006.jpg`): bóng/pha bóng ở GIỮA SÂN, không phải final-third.**
   Vòng tròn giữa sân hiện ở mép trái frame, không có cầu môn, không có vòng cấm trong frame,
   hai đội dàn đều giữa sân, không thấy presser nào lao ra áp sát chặt trong frame.
   → Về **lãnh thổ + shape**, bằng chứng ủng hộ BUILD-UP (midfield) mạnh hơn PROGRESSION
   (final-third) tại chính thời điểm 3720.
3. **Nhưng nhãn BUILD-UP tại 3720 vẫn chưa frame-proven hoàn toàn**, vì ở 360p bóng **không phân
   giải chắc** trong frame 3720,0 (không thấy bóng ở chân cầu thủ nào một cách chắc chắn) và do đó
   **identity người cầm bóng tại 3720 = BLANK trong clip này** — đúng như vòng 01 đã tự ghi.
   Nhãn BUILD-UP tại 3720 vì vậy vẫn phụ thuộc vào attribution của dossier (Liverpool cầm bóng),
   không phải xác minh độc lập từ clip này. Vì điểm phụ thuộc duy nhất đó, **mâu thuẫn chưa đóng
   hoàn toàn — quyết cuối thuộc về ba**.
4. **Nguồn gốc plausible của nhãn PROGRESSION (chỉ là giả thuyết có bằng chứng, không phải kết luận):**
   trong cùng cửa sổ, đoạn live đầu (3676–3694,8) thực sự là **pha bóng ở final-third / trong và
   quanh vòng cấm** (cầu môn phía phải frame, cụm cầu thủ trong vòng cấm ở 3690,5–3694,8).
   Một nhãn PROGRESSION gắn với đoạn đó, nếu bị ghi nhầm sang mốc 3720, sẽ tạo ra đúng mâu thuẫn
   đang mở. Clip này chứng minh PROGRESSION **có tồn tại trong cửa sổ**, nhưng **không tồn tại
   tại 3720**. Việc nhãn đó thực sự bị ghi nhầm hay có cơ sở khác thì clip này không chứng minh
   được → ghi là giả thuyết, không phải kết luận.

## 2. Bảng từng lát cắt (state từng đội ghi từ dữ liệu của chính đội đó; cặp state luôn khác nhau)

Quy ước: "đỏ" = Liverpool (áo đỏ), "xanh nhạt" = City (áo xanh nhạt), "xanh lá" = GK ở cầu môn
phía phải frame, "đen" = trọng tài. Số áo: không đọc chắc ở 360p → ghi role + "số áo không đọc được"
(chi tiết ở `pass3-C5-players.md`). "Bóng phân giải được" chỉ ghi CÓ khi thấy chấm bóng hoặc bóng ở
chân một cách chắc chắn; còn lại ghi KHÔNG (không suy thành "không có bóng").

| Lát cắt (video) | Vùng bóng / khung hình | Liverpool (đỏ) — từ dữ liệu của chính Liverpool | City (xanh nhạt) — từ dữ liệu của chính City | Bằng chứng frame |
|---|---|---|---|---|
| **L1 — 3676,0–3683,5** (mở cửa sổ, đã ở trong pha bóng) | Nửa sân tấn công phía phải frame: vòng tròn giữa sân ở mép trái (f_0001, f_0004), vòng cấm ở mép phải; cầu môn chưa vào frame tới ~3680 rồi hiện ở góc trên-phải (f_0008) | Dàn cao: nhiều áo đỏ ở nửa trên frame, hướng về cầu môn phải; không thấy pha pressing nào của Liverpool trong lát này (Liverpool là phía dàn cao, không phải phía áp sát) | Dàn goal-side quanh vòng cấm phải: áo xanh nhạt đứng giữa bóng và cầu môn, không thấy presser nào lao ra khỏi cụm để áp sát có tổ chức | f_0001 (3676,0), f_0004 (3677,5), f_0008 (3679,5), f_0012 (3681,5). Bóng: KHÔNG phân giải chắc trong các frame này |
| **L2 — 3684,0–3690,0** | Final-third: vòng cấm phải chiếm phần lớn nửa phải frame; cầu môn góc trên-phải (f_0016, f_0020, f_0024, f_0028) | Tiếp tục dàn cao quanh vòng cấm; tranh chấp ở khu vực arc: ở 3687,5 bóng ở khoảng trống (xem dưới), không ở chân cầu thủ nào chắc chắn | Vẫn goal-side trong/vanh quanh vòng cấm; một áo xanh nhạt ở tư thế thấp gần bóng ở 3687,5 (không chốt là tắc bóng thành công hay trượt ngã — chỉ ghi tư thế) | f_0016 (3683,5), f_0020 (3685,5), f_0024 (3687,5) + crop centre, f_0028 (3689,5). **Bóng: CÓ phân giải ở 3687,5 — chấm bóng trắng trong khoảng trống giữa một áo đỏ và một áo xanh nhạt, không ở chân ai** |
| **L3 — 3690,5–3694,8** (live cuối trước cắt) | Trong và quanh vòng cấm phải: cầu môn + GK xanh lá ở vạch cầu môn hiện rõ (f_0032, f_0036, cutout_010) | Cụm áo đỏ trong/vanh vòng cấm, sát cầu môn phải; không thấy cầu thủ đỏ nào ăn mừng (tay giơ, chạy ăn mừng) trong frame | Cụm áo xanh nhạt trong/vanh vòng cấm, goal-side; GK xanh lá đứng ở vạch cầu môn phía phải, không thấy dive, không thấy bóng trong lưới | f_0032 (3691,5), f_0036 (3693,5), cutout_008 (3694,4), cutout_010 (3694,8 — live cuối). Bóng: KHÔNG phân giải chắc; không thấy bóng trong lưới, không thấy ăn mừng trên sân |
| **CUT — 3695,0–3711,8** (cutaway, LOẠI khỏi live state) | Không có sân cỏ: toàn khán đài (f_0039/cutout_011 trở đi tới cutin_010). Từ ~3705 trở đi có CĐV áo xanh nhạt ôm nhau, giơ tay — đó là hình khán đài, KHÔNG phải dữ liệu live state, không dùng để suy ra bàn thắng hay switch | **State = BLANK (không quan sát được)** — không ghi "Liverpool không làm gì" | **State = BLANK (không quan sát được)** | cutout_011 (3695,0) = khán đài đầu tiên; cutin_010 (3711,8) = khán đài cuối; biên cắt bracket: live→khán đài giữa 3694,8 và 3695,0; khán đài→live giữa 3711,8 và 3712,0 |
| **L4 — 3712,0–3720,0+** (live trở lại, kéo dài qua 3720) | **Giữa sân**: vòng tròn giữa sân đi từ mép phải frame (3712,0) sang mép trái frame (3719,5–3720,0) theo pan camera; không có cầu môn, không có vòng cấm trong bất kỳ frame nào của lát này; kiểm tra tiếp tới 3722,0 vẫn giữa sân | Dàn đều giữa sân, không thấy pha pressing sprint nào, không thấy cầu thủ đỏ nào ở final-third trong frame; **possession: BLANK trong clip này** (bóng không phân giải chắc ở 3720,0; xem §4) | Dàn đều giữa sân, không thấy presser nào lao ra áp sát trong frame; **goal-side: BLANK** (cầu môn ngoài frame, hướng tấn công không xác định được từ frame này); tên block (low/compact/containment): BLANK (độ nén không đo chắc ở 360p) | cutin_011 (3712,0), f_0080 (3715,5), f_0088 (3719,5), **end_006 (3720,0)**, end_011 (3721,0), end_tile_2 tới 3722,0. Bóng tại 3720,0: KHÔNG phân giải chắc (kể cả sau crop `crop_end006_mid.jpg`) |

Đọc thêm về L1–L3 (hướng tấn công): cầu môn ở phía phải frame trong suốt L1–L3, cụm phòng thủ
xanh nhạt luôn ở phía cầu môn đó, cụm đỏ luôn ở phía xa cầu môn hơn và hướng vào cầu môn.
Shape đó tương thích với "đỏ tấn công cầu môn phải, xanh nhạt phòng thủ cầu môn phải".
Đây là đọc shape, không phải đọc tên cầu thủ hay số áo. Đội của GK xanh lá ở cầu môn phải:
theo shape là đội phòng thủ cầu môn đó (tương thích City), nhưng áo GK không đọc được logo/đội
→ trong file players ghi ở mức "suy từ shape", không chốt bằng đọc trực tiếp.

## 3. § Switch (giây, vị trí bóng, lý do + bằng chứng hoặc BLANK)

| # | Switch ứng viên | Kết quả |
|---|---|---|
| S0 | Vào cửa sổ 3676,0: BUILD-UP → PROGRESSION? | **Không quan sát được.** Cửa sổ mở ra đã ở trong pha final-third (L1). Thời điểm bóng vào final-third trước 3676 nằm ngoài cửa sổ → giây + vị trí = BLANK. Không ghi switch tại 3676. |
| S1 | Trong live L1→L2→L3 (3676–3694,8): có switch nào không? | **Không quan sát được switch.** Cả ba lát đều ở cùng lãnh thổ (final-third / vòng cấm phải), cùng shape (đỏ cao, xanh nhạt goal-side). Không có restart, không có bóng đổi nửa sân, không có đổi shape của đối thủ quan sát được trong live này. Nếu có chuyển pha con (ví dụ circulation → final-third progression) thì ở 360p + bóng không phân giải chắc ở đa số frame, không đủ bằng chứng để ghi switch → BLANK, không tự đặt tên switch. |
| S2 | Live → cutaway tại ~3695,0 | **Đây là cắt broadcast, KHÔNG phải switch state.** Live state sau 3694,8 không quan sát được. Không ghi đây là switch, không ghi lý do phase cho một lần cắt hình. |
| S3 | **Thay đổi quan sát được duy nhất: final-third (3694,8) → giữa sân (3712,0)** | **VẪN BLANK về switch.** Hai trạng thái quan sát được ở hai đầu của khoảng cắt, nhưng khoảng giữa (3695,0–3711,8) không có live. Do đó: (a) giây switch = BLANK (chỉ biết nằm trong khoảng 3694,8–3712,0, rộng ~17s, không chốt được giây nào); (b) vị trí bóng lúc switch = BLANK (khu vực sân + gần cầu môn nào đều không quan sát được; bóng có phân giải được không: KHÔNG — vì không có frame live nào tại thời điểm switch); (c) lý do chuyển phase = BLANK (xem §3.1). Không được ghi switch tại 3712,0 (đó chỉ là frame live đầu tiên sau cắt, không phải thời điểm switch). |
| S4 | Trong live L4 (3712,0–3722,0): có switch nào không? | **Không quan sát được switch.** Toàn lát ở giữa sân, shape hai đội không đổi dạng quan sát được, không có restart, không có bóng vào vùng mới (không vào final-third, không tới cầu môn nào trong frame). State giữ nguyên qua 3720,0 và tiếp tới ít nhất 3722,0. |

### 3.1 Lý do chuyển phase (luật file 87 §7: mỗi switch phải có lý do + bằng chứng, không switch trần)

- Vì **không có switch nào được quan sát trực tiếp** (S3 chỉ là thay đổi qua khoảng cắt), nên
  **không có lý do chuyển phase nào được ghi** — lý do = BLANK cho S3 và cho mọi switch ứng viên khác.
- Các lý do KHÔNG được dùng ở hạng mục này, và vì sao:
  - **Nhóm "tỉ số + thời gian còn lại" (đội dẫn đủ bàn → control/recycle, thủ nhẹ): CẤM ÁP DỤNG.**
    Video không có scorebug/đồng hồ, tỉ số và phút trận đều UNKNOWN. Không có bằng chứng nào trong
    clip cho thấy đội nào đang dẫn/thua hay còn bao nhiêu phút. Mọi câu dạng "vì đang dẫn nên…"
    đều bị loại khỏi hạng mục này.
  - **Bàn thắng trong lúc cắt / kickoff sau bàn / bóng ra ngoài / phá bóng / recycle chủ động:**
    tất cả đều là khả năng, nhưng **không quan sát được** trong clip (live không có, khán đài không
    chứng minh được pha bóng nào). Khả năng ≠ bằng chứng → không ghi làm lý do.
  - **Đối thủ đổi shape / bóng vào vùng mới:** trong live L4 không quan sát được đổi shape hay bóng
    vào vùng mới; trong khoảng cắt thì không quan sát được gì. → BLANK.
- Hệ quả cho ba: muốn chốt lý do cho S3 thì cần dữ liệu ngoài cửa sổ này (live trước 3695 hoặc
  sau 3712 ở độ phân giải cao hơn, hoặc timeline trận đấu có mốc restart) — clip 3676–3720 ở 360p
  không cung cấp được.

## 4. § 3720 — bằng chứng cho cả hai nhãn

### 4.1 Frame chốt: `frames5/end_006.jpg` (3720,0 danh nghĩa, ±1s)

- Khung hình: vòng tròn giữa sân ở mép trái, không cầu môn, không vòng cấm, không vạch 16m50.
  Hai đội dàn đều giữa sân: áo đỏ và áo xanh nhạt rải khắp frame, không cụm nào ở final-third.
- Cầu thủ tiền cảnh: một áo đỏ (chữ số đơn trên lưng nhìn như 8 nhưng **không đọc chắc ở 360p**
  → không chốt số áo) đứng quay lưng, một áo xanh nhạt đứng cách đó vài mét, không có duel sát
  người, không có sprint áp sát nào trong frame.
- Bóng: **KHÔNG phân giải chắc** — không thấy bóng ở chân cầu thủ nào một cách chắc chắn, kể cả
  sau crop phóng to `crop_end006_mid.jpg`. (Vòng 01 đã ghi đúng điểm này ở still 3720; clip liên
  tục này xác nhận lại: không phải do chọn nhầm 1 frame, mà bóng thực sự không phân giải được
  ở 3720,0 và các frame lân cận 3719,5–3720,4.)
- Tính liên tục: state giữa sân này không phải flicker 1 frame — đã hiện từ frame live đầu sau cắt
  (3712,0) và giữ nguyên qua 3715,5 / 3719,5 / 3720,0 / 3721,0 / tới 3722,0.

### 4.2 Bằng chứng cho BUILD-UP tại 3720

| Điểm tựa | Bằng chứng |
|---|---|
| Lãnh thổ giữa sân | Frame 3720,0 + toàn lát L4 (3712–3722) đều ở giữa sân, không final-third, không cầu môn. Đây là lãnh thổ của build-up, không phải của final-third progression. |
| Shape không pressing | Không thấy presser City nào lao ra áp sát trong frame 3720,0; các cầu thủ City dàn đều, giữ khoảng cách. Tương thích với mô tả vòng 01 ("không presser City nào trong ~5m nhìn thấy được") — nhưng lưu ý: ở 3720,0 không xác định được người cầm bóng nên khoảng cách "tới người cầm bóng" không đo được; chỉ ghi được "không có duel sát người / sprint áp sát trong frame". |
| Tính liên tục từ kickoff (dossier) | Vòng 01 + P2-2 ghi Liverpool BUILD-UP từ kickoff ~3630; lát L4 không chứa bằng chứng nào phủ định chuỗi đó (không có restart, không có bóng ở final-third, không có đổi possession quan sát được). Đây là điểm tựa gián tiếp, không phải bằng chứng trực tiếp tại 3720. |
| **Điểm yếu duy nhất nhưng quyết định** | **Carrier tại 3720 = BLANK trong clip này** (bóng không phân giải chắc). BUILD-UP là nhãn possession-phase: nếu người cầm bóng không phải Liverpool thì nhãn này sụp. Clip này chứng minh được lãnh thổ + shape, **không chứng minh được possession**. |

### 4.3 Bằng chứng cho PROGRESSION tại 3720

| Điểm tựa | Đánh giá bằng clip này |
|---|---|
| PROGRESSION có thật trong cửa sổ | CÓ — nhưng ở **L1–L3 (3676–3694,8)**, không phải ở 3720. Cầu môn phải, cụm trong vòng cấm, GK ở vạch cầu môn là bằng chứng trực tiếp cho một pha final-third trong cửa sổ. |
| PROGRESSION tại đúng 3720,0 | **KHÔNG có bằng chứng trực tiếp nào.** Frame 3720,0 không có cầu môn, không có vòng cấm, không có bóng đang tiến về cầu môn, không có cụm tấn công ở final-third. Một nhãn PROGRESSION hiểu theo nghĩa lãnh thổ (tiến vào final-third) **bị frame 3720,0 phủ định về lãnh thổ**. |
| PROGRESSION hiểu theo nghĩa khác (ví dụ: một đường chuyền tiến lên ở giữa sân)? | **BLANK.** Không có đường chuyền nào phân giải được start/end ở 3720,0 (bóng không phân giải chắc), nên không gán được class chuyền nào, kể cả progression. Không dùng nghĩa mở rộng này để cứu nhãn PROGRESSION tại 3720 khi không có bằng chứng chuyền. |
| Khả năng nhãn bị ghi nhầm mốc (PROGRESSION của L1–L3 gắn sang 3720) | **Giả thuyết có bằng chứng gián tiếp, không phải kết luận.** Nó giải thích được vì sao hai nhãn cùng xuất hiện cho một cửa sổ, nhưng clip này không chứng minh được quá trình ghi nhãn trước đó. Ghi để ba kiểm tra nguồn ghi chú gốc, không ghi thành sự thật. |

### 4.4 So sánh (không phải tuyên bố thắng)

- Về **lãnh thổ + shape tại đúng 3720,0**: BUILD-UP được ủng hộ mạnh hơn rõ rệt; PROGRESSION
  (hiểu theo lãnh thổ final-third) không có điểm tựa trực tiếp nào tại 3720,0.
- Về **possession tại 3720,0**: cả hai nhãn đều thiếu điểm tựa trực tiếp, vì carrier = BLANK.
  BUILD-UP chỉ đứng được nếu chấp nhận attribution của dossier (Liverpool cầm bóng).
- Vì vậy: **phân xử được phần lãnh thổ (3720 không phải final-third), chưa phân xử được phần
  possession — và do đó chưa đủ chắc để tuyên bố "3720 là BUILD-UP, mâu thuẫn đã xong".**
  Quyết cuối thuộc về ba: hoặc ba chấp nhận attribution dossier + bằng chứng lãnh thổ này để chốt
  BUILD-UP, hoặc ba giữ 3720 ở trạng thái "midfield phase, carrier BLANK" cho tới khi có frame
  phân giải được người cầm bóng.

## 5. § City tại 3720 — từ dữ liệu của chính City (câu hỏi 4)

- Điều thấy trong frame 3720,0 (`end_006.jpg`) và lát L4:
  - Ít nhất 4 áo xanh nhạt visible, dàn đều giữa sân (trái, giữa, phải frame), không cụm lại,
    không có cầu thủ nào sprint lao ra khỏi shape để áp sát trong frame.
  - Không có duel sát người nào của City trong frame; không thấy City pressing có tổ chức.
- Điều KHÔNG thấy / BLANK:
  - **Goal-side: BLANK** — cầu môn ngoài frame, hướng tấn công không xác định được từ frame này,
    nên không ghi "City goal-side" từ clip này (mô tả goal-side của vòng 01 là từ dossier/still,
    không được clip này xác minh độc lập tại 3720,0).
  - **Tên block (low block / compact block / containment): BLANK** — độ nén, khoảng cách giữa các
    tuyến, vị trí tương đối với cầu môn đều không đo chắc ở 360p khi cầu môn ngoài frame.
  - **Pressing (file 34): không quan sát được hành vi pressing** — không phải "City không pressing"
    (ngoài frame có thể có), chỉ là trong frame 3720,0 không có presser lao ra.
- Nhãn chính xác nhất cho City tại 3720 từ dữ liệu của chính City:
  **"MIDFIELD SHAPE, KHÔNG PRESSING QUAN SÁT ĐƯỢC; goal-side + tên block = BLANK"** —
  không gán containment hay pressing khi thiếu goal-side và thiếu duel.

## 6. Tư duy cầu thủ (mỗi hành động + lý do/tư duy + bước tiếp theo + lối chơi phục vụ)

Game-state UNKNOWN ghi rõ ở mọi dòng: tỉ số UNKNOWN, phút trận UNKNOWN → không suy động cơ từ tỉ số.
Các dòng dưới là đọc tư duy từ shape quan sát được, không phải đọc suy nghĩ thật của cầu thủ.

| Hành động quan sát được | Lý do / tư duy (đọc từ shape) | Bước tiếp theo nó chuẩn bị | Lối chơi nó phục vụ |
|---|---|---|---|
| Đỏ dàn cao về cầu môn phải suốt L1–L3 (3676–3694,8) | Đưa bóng và người vào khu vực nguy hiểm, ép hàng thủ xanh nhạt lùi về goal-side thay vì bước ra | Một đường bóng cuối vào vòng cấm (chuyền/căng ngang/sút — loại cuối BLANK vì bóng không phân giải chắc ở đa số frame) | Tấn công có tổ chức vào final-third sau khi triển khai từ giữa sân |
| Xanh nhạt giữ shape goal-side quanh vòng cấm phải suốt L1–L3, không lao ra | Giữ cầu môn được che chắn, không để khoảng trống sau lưng khi đối thủ đã dàn cao | Chờ bóng lỏng / đường chuyền hỏng để phá hoặc phản công (outcome cuối pha = BLANK vì pha bị cắt ở 3694,8) | Phòng thủ shape, không pressing mạo hiểm khi đã lùi sâu |
| Áo xanh nhạt tư thế thấp gần bóng ở 3687,5 (f_0024 + crop) | Tiếp cận bóng lỏng / cố cắt đường bóng ở arc — chỉ ghi tư thế, không chốt là tắc bóng | Tranh bóng lỏng hoặc làm chậm pha tấn công đỏ | Phòng thủ 1v1 ở rìa vòng cấm |
| Hai đội dàn đều giữa sân suốt L4 (3712–3722), không duel sát người ở 3720 | Giữ cự ly, chờ thời điểm / khoảng trống thay vì lao vào tranh chấp ngay; tương thích với triển khai từ giữa sân hoặc giữ shape chờ đối thủ | Một đường chuyền triển khai tiếp theo (hướng + loại chuyền = BLANK vì bóng không phân giải chắc) | Triển khai / kiểm soát nhịp ở giữa sân (đội cầm bóng = BLANK nên không gán lối chơi cho riêng Liverpool hay City ở đây) |
| Khán đài CĐV áo xanh nhạt ăn mừng từ ~3705 trong lúc cắt | Đây là phản ứng khán đài, KHÔNG phải hành động cầu thủ → không suy ra tư duy cầu thủ, không suy ra bàn thắng | — | — |

## 7. Kết luận phân xử + BLANK còn lại

**Đã phân xử:**
- Lãnh thổ tại 3720,0: giữa sân, không phải final-third (frame `end_006.jpg` + lát L4 liên tục).
- Shape tại 3720,0: hai đội dàn đều giữa sân, không pressing sprint / duel sát người quan sát được.
- Đoạn live đầu cửa sổ (3676–3694,8) là final-third / vòng cấm phải — đây là điểm tựa thực sự duy
  nhất của nhãn PROGRESSION trong cửa sổ, nhưng nó nằm ở đầu cửa sổ, không phải ở 3720.
- Biên cắt broadcast: live→khán đài giữa 3694,8–3695,0; khán đài→live giữa 3711,8–3712,0.
- City tại 3720 (từ dữ liệu chính City): midfield shape, không pressing quan sát được.

**Vẫn BLANK (không phân xử được bằng clip này):**
1. Giây switch từ final-third sang giữa sân (chỉ biết trong khoảng 3694,8–3712,0).
2. Vị trí bóng chính xác lúc switch (khu vực sân + gần cầu môn nào + bóng có phân giải được không: KHÔNG).
3. Lý do chuyển phase cho switch đó (file 87 §7) — mọi lý do ứng viên đều không quan sát được;
   nhóm lý do tỉ số + thời gian còn lại bị cấm áp dụng vì tỉ số/phút trận UNKNOWN.
4. Carrier / possession tại 3720,0 (bóng không phân giải chắc ở 360p) → BUILD-UP tại 3720 vẫn phụ
   thuộc attribution dossier, chưa frame-proven độc lập.
5. Goal-side + tên block của City tại 3720,0 (cầu môn ngoài frame, độ nén không đo chắc).
6. Outcome cuối của pha final-third L1–L3 (sút / chuyền cuối / phá bóng / ra ngoài — pha bị cắt ở
   3694,8 trước khi outcome quan sát được; khán đài sau đó không chứng minh được outcome).
7. Mọi thứ trong khoảng cắt 3695,0–3711,8 (live state hai đội = BLANK, không suy thành "không diễn ra").

**Không tuyên bố:** file này KHÔNG tuyên bố "3720 là BUILD-UP, mâu thuẫn đã xong".
Nhãn được bằng chứng lãnh thổ/shape ủng hộ mạnh hơn tại 3720 là BUILD-UP, nhưng quyết cuối thuộc
về ba vì carrier tại 3720 vẫn BLANK.
