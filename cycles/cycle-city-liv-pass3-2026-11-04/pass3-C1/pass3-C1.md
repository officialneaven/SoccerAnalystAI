☐ Not done — hạng mục pass 3, chưa LAP-10X, chưa audit theo vòng, chưa QC độc lập, không ghi green_bug_free.

# Pass 3 – C1: Phân xử L15 bàn 2 + bàn 3 bằng clip 5fps của P2-5 (KHÔNG tự quyết)

- Nguồn: video `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4`
  (5628s, 640×360, KHÔNG scorebug, KHÔNG đồng hồ). Mọi mốc đều là **thời gian video**, KHÔNG quy phút trận.
- Tỉ số chung cuộc = UNKNOWN. Phút trận = UNKNOWN. Mọi suy động cơ từ tỉ số giả định đều bị cấm.
- Clip đọc lại (KHÔNG tách lại): `pass2-P2-5/frames-hi/hg2/` (30 frame, 2802.0–2807.8, bước 0.2s:
  f_n = 2802.0 + (n−1)×0.2) và `pass2-P2-5/frames-hi/hg3/` (30 frame, 3149.0–3154.8, bước 0.2s:
  f_n = 3149.0 + (n−1)×0.2), kèm `sheets-hi/sheet-hg2-01/02.jpg`, `sheet-hg3-01/02.jpg`.
- Phương pháp: đọc sheet tổng hợp trước cho toàn bộ 60 frame, rồi đọc full-res các frame chốt
  (frame ứng viên sút, frame bóng gần lưới, frame live cuối, frame ăn mừng) + crop bổ sung vùng cầu môn
  (phóng 3×, lưu trong `pass3-C1/crops/` — chỉ crop từ frame 5fps đã có, không tách clip mới).
- Frame cutaway (HLV, khán đài, cận mặt, ăn mừng cận cảnh) loại ra khỏi live state.
  Không có gói replay nào trong hg2/hg3 (các frame ăn mừng sau bàn là live celebration, không phải replay).
  Stat board quảng cáo (Emirates / Aldar / Nexen / "FLY BETTER") KHÔNG phải dữ liệu trận đấu.
- Quy tắc shot-frame (đã chốt từ vòng 03, nhắc lại): shot-frame = frame thấy **tiếp xúc sút** hoặc bóng
  **vừa rời chân sút thủ**. Không bắt được frame đó thì shot-frame = BLANK và presser/cover tại thời
  điểm sút = BLANK — **không lấy số của frame trước/sau thay thế**.

## 0. Kết luận chốt — đọc trước

1. **Bàn 2: shot-frame = BLANK → L15 = BLANK toàn bộ.** Frame live rộng cuối cùng là hg2 f24 (2806.6,
   GK vẫn đứng/set, không dive rõ); frame kế tiếp hg2 f25 (2806.8) đã là cận cảnh ăn mừng.
   Không một frame 5fps nào trong hg2 cho thấy tiếp xúc sút, bóng vừa rời chân, hay bóng trong lưới
   ở frame rộng. Vì vậy presser trực tiếp tại thời điểm sút, goal-side cover count (a) và lane/cover
   count (b) tại thời điểm sút đều = BLANK. Kết quả này **khẳng định lại** vòng 03 (1fps: f0017 trước
   sút → f0018 ăn mừng) và P2-5 (5fps: tới 2806.6 GK vẫn đứng/set) — 5fps không cứu được L15 bàn 2.
2. **Bàn 3: shot-frame = BLANK → L15 = BLANK toàn bộ, và tranh chấp vòng 04 VẪN CHƯA phân xử xong
   theo hướng "đã kiểm chứng một phần".** Trong hg3 không có frame tiếp xúc sút nào phân giải chắc,
   không có frame bóng bay nào phân giải chắc, không có frame bóng trong lưới nào phân giải chắc
   ở frame rộng. Đọc "0 cover ở frame bóng bay" của hệ thống (vòng 04, f0012/f0013 ở 1fps) **không
   được 5fps xác nhận**: ở hg3 f10–f12 (3150.8–3151.2) có một chấm trắng nhỏ trong khu vực lưới nhưng
   không phân giải chắc là bóng, và — quyết định hơn — bóng vẫn sống liên tục tới hg3 f22 (3153.2)
   rồi mới cắt sang ăn mừng ở f23 (3153.4). Nếu chấm ở f11 đã là bóng trong lưới của bàn thắng thì
   trận đấu đã dừng ở đó; nó đã không dừng. Vì vậy chấm f11 **không phải bằng chứng bóng trong lưới
   của bàn 3**, và "frame bóng bay" của vòng 04 không được dùng làm shot-frame thay thế.
   Cách đọc "THIẾU" của chiến thuật (không phân giải chắc được bóng ở cả hai frame) vẫn đứng vững
   ở mức 5fps; cách đọc "kiểm chứng một phần" của hệ thống vẫn ở trạng thái **chưa được xác nhận**,
   không phải đã bị bác bỏ hoàn toàn (vì 1fps và 5fps lấy mẫu ở thời điểm khác nhau, và một sự kiện
   khác — ví dụ bóng chạm lưới bên / bóng chết khác — vẫn chưa loại trừ được; xem §3.3).
   Quyết định cuối về L15 bàn 3 vẫn thuộc về ba, nhưng bằng chứng 5fps hiện tại **không cho ba
   cơ sở nào để chốt L15 bàn 3 khác BLANK**.
3. **Scorer bàn 3 giữ nguyên HIGH-theo-ăn-mừng (#42 SEMENYO), CHƯA frame-proven.** Clip 5fps cho thêm
   góc ăn mừng (hg3 f23 thấy rõ số "42" trên quần của cầu thủ ăn mừng) nhưng đó vẫn chỉ là bằng
   chứng ăn mừng, không phải bằng chứng tiếp xúc sút. Không nâng cấp.
4. **Đường đưa bóng cuối vào vòng cấm: cả hai bàn chỉ ghi được ỨNG VIÊN class, không chốt class nào.**
   Bàn 2: ứng viên mạnh nhất là FINAL-THIRD (subtype into-box-ứng-viên / cross-ứng-viên, hình học
   từ biên phải vào trước cầu môn). Bàn 3: ứng viên là FINAL-THIRD (subtype into-box-ứng-viên cho
   đợt từ biên trái vào, và final-third chung cho chuỗi tranh chấp trong vòng cấm); cross-ứng-viên
   chỉ gắn với đợt biên trái, không gắn với cú chạm cuối (cú chạm cuối BLANK).
   **CROSS là pass hay action riêng vẫn là quyết định mở của ba — file này không chọn.**
   Trong file 61, cross hiện là subtype của FINAL-THIRD; quyết định của ba là có giữ nó trong họ
   pass hay tách thành action riêng — bằng chứng ở đây không tự trả lời câu đó.
5. **GK dive ở cả hai bàn: chưa quan sát (không ghi "GK không đổ người").** Bàn 2: GK đứng/set tới
   2806.6. Bàn 3: GK đứng, giơ tay, tới 3153.2, không nằm ở frame rộng nào. Camera rộng 360p + cắt
   cảnh ăn mừng có thể đã giấu dive trong khoảng 0.2s giữa frame live cuối và frame ăn mừng đầu.

## 1. Bàn 2 (t≈2806): đọc theo giây video

| Video t (hg2 frame) | Diễn biến thấy trong frame | Loại frame |
|---|---|---|
| 2802.0 (f01) – 2803.8 (f10) | City áo xanh nhạt cầm bóng ở biên phải (phía phải khung, ngoài/mép vòng cấm), hậu vệ Liverpool áo đỏ kèm gần, goal-side. Bóng là chấm nhỏ, từng đường chuyền = BLANK ở 360p | Live rộng |
| 2804.0 (f11) – 2804.4 (f13) | Cầu thủ City biên phải tiến sát đường biên ngang, trong/mép vòng cấm phía phải; hậu vệ đỏ đứng goal-side, gần. Crop f13: GK áo vàng thấp người gần cột trái cầu môn (tư thế set thấp, chưa phải dive ngang — không đếm thành dive) | Live rộng + crop cầu môn |
| 2804.6 (f14) – 2805.0 (f16) | Cầu thủ City biên phải vẫn ở khu vực biên ngang/vòng cấm phải, hậu vệ đỏ kèm sát goal-side. Crop f16: GK đứng lại trong cầu môn, set | Live rộng + crop cầu môn |
| 2805.2 (f17) – 2805.8 (f20) | Một cầu thủ City áo xanh nhạt xuất hiện ở khu vực trước cầu môn (trung tâm, gần chấm 6-yard), tư thế thấp/di chuyển; hậu vệ đỏ quanh đó. **Không thấy chân chạm bóng tạo sút, không thấy bóng rời chân** — tư thế này không đủ chuẩn shot-frame | Live rộng + crop cầu môn (f17, f18) |
| 2806.0 (f21) – 2806.6 (f24) | Play vẫn trong vòng cấm. Crop f21–f24: GK áo vàng đứng/set trong cầu môn suốt, không đổ người ngang, không nằm. Cầu thủ City trung tâm di chuyển ra khỏi khu vực cầu môn. **Không thấy bóng trong lưới ở frame rộng nào** | Live rộng + crop cầu môn |
| 2806.8 (f25) – 2807.8 (f30) | Cận cảnh ăn mừng: cầu thủ City tóc vàng buộc đuôi ngựa chạy ăn mừng (f25–f30; mặt trước ở f28, không đọc được số áo ở frame mặt trước này). Theo P2-5, lưng áo "9" đọc được ở các frame ăn mừng sau đó — đó là card ăn mừng, không phải bằng chứng sút | Ăn mừng cận cảnh — loại khỏi live state |

- **Khoảng trống quyết định:** giữa f24 (2806.6, live, GK set) và f25 (2806.8, ăn mừng) chỉ có 0.2s.
  Cú sút (tiếp xúc + bóng bay + bóng vào lưới) — nếu có — nằm trọn trong khoảng 0.2s đó hoặc đã
  xảy ra trước đó mà không phân giải được ở 360p. Cả hai khả năng đều cho cùng một kết luận theo
  luật: shot-frame = BLANK.
- **Không có frame ứng viên sút nào đủ chuẩn:** f17–f20 là ứng viên duy nhất về mặt tư thế (cầu thủ
  City ở trước cầu môn), nhưng ở cả frame rộng lẫn crop cầu môn đều không phân giải được chân–bóng:
  không thấy tiếp xúc, không thấy bóng vừa rời chân, không thấy vệt bóng bay. Ghi f17 là "tư thế
  trước cầu môn" chứ không ghi là "frame sút".

### 1.1 Bảng L15 bàn 2

| Hạng mục | Giá trị | Cơ sở |
|---|---|---|
| Shot-frame | **BLANK** | Không frame nào thấy tiếp xúc sút / bóng vừa rời chân (hg2 f01–f24 live; f25+ là ăn mừng) |
| Presser trực tiếp tại thời điểm sút | **BLANK** | Hệ quả của shot-frame BLANK — không suy từ f24 hay f17 |
| (a) Goal-side cover count tại thời điểm sút | **BLANK** | Hệ quả của shot-frame BLANK |
| (b) Lane/cover count tại thời điểm sút (người ở làn sút) | **BLANK** | Hệ quả của shot-frame BLANK — và theo bài học pass 2, (a) cao không suy ra (b) > 0 |
| L15 (≤1 presser trực tiếp) kiểm chứng? | **KHÔNG — BLANK** | Không có shot-frame thì không có L15 |
| GK dive tại bàn 2 | Chưa quan sát | GK đứng/set tới 2806.6; dive (nếu có) nằm trong khoảng cắt cảnh 2806.6–2806.8 hoặc không phân giải được |
| Scorer bàn 2 | HIGH-theo-ăn-mừng (cầu thủ tóc vàng buộc đuôi ngựa; lưng áo "9" theo P2-5), CHƯA frame-proven | Card ăn mừng, không phải bằng chứng tiếp xúc sút |

- **Lưu ý về (a) vs (b):** ở các frame live cuối (f21–f24) có thể thấy nhiều áo đỏ ở phía goal-side
  của bóng (mô tả định tính, không đếm thành số L15), nhưng không có frame sút nên không thể xác
  định làn sút thật — vì vậy không thể đếm (b), và cũng không được lấy (a) của frame live cuối
  làm (a) tại thời điểm sút. Đây đúng là bẫy mà bài học pass 2 cảnh báo: (a) cao trong khi (b) = 0
  là hoàn toàn có thể, và ở đây cả hai đều BLANK chứ không phải (b) = 0.

### 1.2 Đường đưa bóng cuối vào vòng cấm — bàn 2 (chỉ ứng viên)

- Chuỗi quan sát được: cầu thủ City biên phải giữ bóng từ 2802.0 → tiến tới khu vực biên ngang
  vòng cấm phải 2804.4–2805.0 (hậu vệ đỏ kèm goal-side) → cầu thủ City trung tâm xuất hiện trước
  cầu môn 2805.2–2806.0 → play trong vòng cấm tới 2806.6 → ăn mừng 2806.8.
- **Ứng viên class file 61: FINAL-THIRD** (bóng đã ở final-third, hướng vào khu vực cầu môn).
  Subtype ứng viên: **into-box** (bóng đi vào vòng cấm) và **cross** (hình học: từ biên phải đưa
  ngang/vào trước cầu môn). Cả hai subtype đều chỉ ở mức ứng viên vì **quỹ đạo bóng không phân
  giải được từng frame**: không thấy bóng bay thành vệt từ chân cầu thủ biên phải tới chân cầu thủ
  trung tâm, nên không loại trừ được bóng đi qua chân trung gian, bị chạm đổi hướng, hay cầu thủ
  trung tâm nhận bóng từ một đường khác.
- Không phải ứng viên: PROGRESSION (bóng không tiến từ tuyến giữa lên — nó đã ở final-third và đi
  ngang/vào), BUILD-UP (không phải từ sân nhà), TRANSITION (không có bằng chứng vừa giành bóng
  trong 5s trước — cửa sổ hg2 mở đầu đã là City cầm bóng ở biên phải), CIRCULATION (hướng vào
  cầu môn, không phải giữ bóng), ESCAPE (không phải sống sót ở sân nhà dưới pressing).
- **Không chốt:** class chính thức = BLANK cho tới khi ba quyết, đặc biệt quyết CROSS (xem §4).

## 2. Bàn 3 (t≈3155): đọc theo giây video

| Video t (hg3 frame) | Diễn biến thấy trong frame | Loại frame |
|---|---|---|
| 3149.0 (f01) – 3149.8 (f05) | City áo xanh nhạt cầm bóng ở biên trái (phía trái khung, ngoài vòng cấm), tiến vào khu vực vòng cấm Liverpool (cầu môn trái-trên). Bóng là chấm nhỏ, từng đường chuyền = BLANK | Live rộng |
| 3150.0 (f06) – 3150.8 (f10) | Play vào tới khu vực cầu môn trái. Crop f10: GK áo vàng ở tư thế thấp/lunge gần cầu môn (chưa phải dive ngang rõ — không đếm thành dive); một cầu thủ City ở phía trái cầu môn, hậu vệ đỏ ở trung tâm vòng cấm | Live rộng + crop cầu môn |
| 3151.0 (f11) – 3151.2 (f12) | Crop f11/f12: có một chấm trắng nhỏ trong khu vực lưới (gần cột phải của cầu môn trong khung crop). **Chấm này không phân giải chắc là bóng** (kích thước 2–3px, không thấy chuyển động bay vào, không thấy lưới rung). Play vẫn tiếp tục ngay sau đó (f13+) nên chấm này **không được ghi là bóng trong lưới của bàn 3** | Live rộng + crop cầu môn |
| 3151.4 (f13) – 3152.2 (f17) | Tranh chấp trung tâm: một cặp City–Liverpool ở khu vực vòng cung/trước vòng cấm (f14–f16), rồi một cầu thủ City ở mép dưới vòng cấm (f17, tư thế đối mặt cầu môn, hậu vệ đỏ gần sau lưng). **Không thấy tiếp xúc sút, không thấy bóng rời chân** ở bất kỳ frame nào trong đoạn này | Live rộng |
| 3152.4 (f18) – 3153.2 (f22) | Play vẫn trong vòng cấm. Crop f18/f20/f21/f22: GK áo vàng **đứng trong cầu môn, giơ một tay lên**, không đổ người, không nằm. Một cầu thủ City ở khu vực vòng cung (phía phải khung crop) di chuyển chậm; một hậu vệ đỏ giơ tay (f21–f22). **Không thấy bóng trong lưới ở frame rộng nào** | Live rộng + crop cầu môn |
| 3153.4 (f23) – 3154.8 (f30) | Cận cảnh ăn mừng: cầu thủ City áo xanh nhạt chạy ăn mừng; **f23 thấy rõ số "42" trên quần** của cầu thủ ăn mừng. Đây là bằng chứng ăn mừng bổ sung (khớp HIGH-theo-ăn-mừng #42 của vòng 04), không phải bằng chứng sút | Ăn mừng cận cảnh — loại khỏi live state |

- **Khoảng trống quyết định:** giữa f22 (3153.2, live, GK đứng giơ tay) và f23 (3153.4, ăn mừng)
  chỉ có 0.2s — giống bàn 2. Cú sút thật (nếu có) nằm trong khoảng đó hoặc không phân giải được
  trước đó. Shot-frame = BLANK.
- **Không có frame ứng viên sút nào đủ chuẩn:** f17 là ứng viên duy nhất về mặt tư thế (cầu thủ City
  ở mép vòng cấm đối mặt cầu môn), nhưng chân–bóng không phân giải được; f14–f16 là tranh chấp,
  không phải tư thế sút rõ. Không ghi frame nào trong số đó là "frame sút".

### 2.1 Bảng L15 bàn 3

| Hạng mục | Giá trị | Cơ sở |
|---|---|---|
| Shot-frame | **BLANK** | Không frame nào thấy tiếp xúc sút / bóng vừa rời chân (hg3 f01–f22 live; f23+ là ăn mừng) |
| Presser trực tiếp tại thời điểm sút | **BLANK** | Hệ quả của shot-frame BLANK |
| (a) Goal-side cover count tại thời điểm sút | **BLANK** | Hệ quả của shot-frame BLANK |
| (b) Lane/cover count tại thời điểm sút | **BLANK** | Hệ quả của shot-frame BLANK — (a) ở frame live cuối không suy ra (b) |
| L15 (≤1 presser trực tiếp) kiểm chứng? | **KHÔNG — BLANK** | Không có shot-frame thì không có L15 |
| GK dive tại bàn 3 | Chưa quan sát | GK đứng, giơ tay, tới 3153.2; không nằm ở frame rộng nào |
| Scorer bàn 3 | **HIGH-theo-ăn-mừng (#42 SEMENYO), CHƯA frame-proven** | Ăn mừng f23 (số 42 trên quần) + vòng 04 (tên "SEMENYO" đọc dạng ở 360p); không có bằng chứng tiếp xúc sút — **không nâng cấp** |

### 2.2 Phân xử tranh chấp vòng 04 (hệ thống "kiểm chứng một phần" vs chiến thuật "THIẾU")

- Vòng 04 (1fps, cửa sổ 3140–3180) hệ thống đọc: f0012 = bóng bay trước cầu môn, f0013 = bóng
  trong lưới → L15 "kiểm chứng một phần (0 cover ở frame bóng bay, presser tại thời điểm sút BLANK)".
  Chiến thuật phóng to lại vùng cầu môn không phân giải chắc được bóng ở cả hai frame → giữ L15 = THIẾU.
- **5fps hg3 nói gì:** trong toàn bộ 30 frame 5fps, không có frame nào cho thấy bóng bay thành vệt
  trước cầu môn hay bóng trong lưới một cách phân giải chắc. Chấm trắng ở crop f11 là ứng viên duy
  nhất, nhưng (i) không phân giải chắc là bóng, và (ii) play tiếp tục liên tục tới 3153.2 — nếu đó
  đã là bàn thắng thì đã không có f12–f22 live tiếp theo. Hai điểm này cùng đứng về phía cách đọc
  "không phân giải chắc" của chiến thuật.
- **Phán quyết của C1 (phân xử bằng chứng, không quyết thay ba):**
  - "0 cover ở frame bóng bay" — **KHÔNG được 5fps xác nhận**, vì không xác định được frame bóng
    bay nào trong hg3. Con số 0 cover đó, nếu giữ, chỉ còn là con số gắn với frame 1fps f0012 mà
    bản thân frame đó chưa được xác nhận — không được đưa vào L15 như một số đã kiểm chứng.
  - L15 bàn 3 ở mức shot-frame — **VẪN BLANK** (cả presser lẫn cover). Đây là điểm mà hai phía
    thực ra đã đồng ý một nửa (cả hai đều ghi presser tại thời điểm sút = BLANK); phần còn tranh
    ("0 cover ở frame bóng bay") không qua được kiểm chứng 5fps.
  - Hệ thống không bị "bác bỏ" hoàn toàn: 1fps và 5fps lấy mẫu ở thời điểm khác nhau (bước 1.0s so
    với 0.2s, và mốc tuyệt đối dung sai ±1s), nên không loại trừ được khả năng f0012/f0013 ở 1fps
    ghi lại một sự kiện khác (ví dụ một cú sút bị chặn, bóng chạm lưới bên, hoặc một chấm tương tự
    chấm f11) mà 5fps không bắt gặp ở cùng thời điểm. Muốn phân xử dứt điểm cần replay hoặc clip
    tốc độ cao hơn, không phải đọc lại cùng một clip 5fps lần nữa.
  - Kết luận cho ba: **L15 bàn 3 vẫn là câu hỏi mở; bằng chứng 5fps không cho phép chốt L15 bàn 3
    khác BLANK.**

### 2.3 Đường đưa bóng cuối vào vòng cấm — bàn 3 (chỉ ứng viên)

- Chuỗi quan sát được: City biên trái cầm bóng 3149.8 → play vào khu vực cầu môn 3150.8–3151.2
  (GK thấp người, chấm lưới chưa phân giải) → tranh chấp trung tâm vòng cung 3151.6–3152.2 →
  cầu thủ City ở mép vòng cấm 3152.2 → play trong vòng cấm tới 3153.2 → ăn mừng 3153.4.
- **Ứng viên class file 61:**
  - Cho đợt biên trái → cầu môn (3149.8 → 3150.8): **FINAL-THIRD**, subtype ứng viên
    **into-box** và **cross** (hình học từ biên trái đưa vào trước cầu môn). Mức ứng viên vì quỹ đạo
    bóng không phân giải từng frame.
  - Cho cú chạm cuối trước bàn (giữa f22 và f23, hoặc f17–f22): **class = BLANK** — không quan sát
    được đường chuyền cuối nào, nên không gắn subtype nào cho nó. Ghi "final-third chung" cho toàn
    bộ chuỗi trong vòng cấm chỉ ở mức mô tả vùng, không phải class của một đường chuyền cụ thể.
- Không phải ứng viên cho đợt biên trái: PROGRESSION/BUILD-UP (bóng đã ở final-third), TRANSITION
  (không có bằng chứng giành bóng trong 5s trước trong cửa sổ hg3 — cửa sổ mở đầu đã là City cầm
  bóng), ESCAPE/CIRCULATION (hướng vào cầu môn).
- **Không chốt:** như bàn 2, CROSS vẫn chờ quyết của ba (§4).

## 3. Những gì 5fps làm được và không làm được (giới hạn đọc)

1. 5fps (bước 0.2s) thu hẹp khoảng trống từ 1.0s (1fps) xuống 0.2s, nhưng **không bắt được cú sút**:
   cả hai bàn đều có khoảng trống 0.2s duy nhất giữa frame live cuối và frame ăn mừng đầu, và cú
   sút nằm trong hoặc quanh khoảng đó mà không để lại frame tiếp xúc/bóng bay phân giải được.
2. Ở 640×360, bóng trong vòng cấm là chấm 2–4px. Một chấm trắng trong lưới (hg3 f11) không đủ
   chuẩn "bóng trong lưới" khi không có chuyển động bay vào + lưới rung + dừng trận đi kèm.
3. Số áo chỉ đọc được ở frame ăn mừng cận cảnh (hg3 f23: "42" trên quần), không đọc được ở frame
   rộng live — vì vậy mọi cầu thủ trong live state đều ghi role + "số áo không đọc được", trừ
   trường hợp ăn mừng (xem file players).
4. Tốc độ, quãng đường, xG, xGoT, expectation = BLANK (không có dữ liệu đo từ video này).
5. Khoảng giữa hg2 và hg3 (2808–3149) = chưa quan sát trong hạng mục này; không nối hai bàn thành
   một chuỗi nguyên nhân.

## 4. Các quyết định vẫn thuộc về ba (C1 không quyết)

| # | Quyết định | Trạng thái sau C1 |
|---|---|---|
| 1 | Scorer bàn 3 (#42 SEMENYO) — chốt hay vẫn HIGH? | Vẫn HIGH-theo-ăn-mừng, CHƯA frame-proven (thêm góc ăn mừng f23, không thêm bằng chứng sút) |
| 2 | L15 bàn 3 — chốt BLANK hay chấp nhận "0 cover ở frame bóng bay"? | Bằng chứng 5fps ủng hộ BLANK; "0 cover ở frame bóng bay" chưa được xác nhận — chờ ba |
| 3 | L15 bàn 2 | BLANK (5fps khẳng định lại vòng 03) |
| 4 | CROSS là pass (subtype của FINAL-THIRD theo file 61) hay action riêng? | Mở — C1 chỉ ghi cross-ứng-viên theo hình học, không chọn |
| 5 | Class chính thức của đường đưa bóng cuối ở cả hai bàn | BLANK — chỉ có ứng viên FINAL-THIRD (xem §1.2, §2.3) |

## 5. Bằng chứng / file tham chiếu

- Clip gốc đọc lại: `pass2-P2-5/frames-hi/hg2/` (f01–f30), `pass2-P2-5/frames-hi/hg3/` (f01–f30);
  `pass2-P2-5/sheets-hi/sheet-hg2-01.jpg`, `sheet-hg2-02.jpg`, `sheet-hg3-01.jpg`, `sheet-hg3-02.jpg`.
- Crop bổ sung của C1 (phóng 3× vùng cầu môn, từ frame 5fps đã có): `pass3-C1/crops/crop-hg2-f*.jpg`,
  `pass3-C1/crops/crop-hg3-f*.jpg` — dùng để đọc GK set/dive và chấm lưới f11.
- Tham chiếu vòng trước: `pass2-P2-5/pass2-P2-5.md` (§2 bàn 2, §3 bàn 3, §4.3 catalog GK);
  cycle 8h `CLOSING.md` §4/§5 (L15 bàn 2 không kiểm chứng được; tranh chấp L15 bàn 3 vòng 04).
- Các file còn lại của hạng mục: `pass3-C1-players.md`, `pass3-C1-events.md`, `pass3-C1-params.md`.
