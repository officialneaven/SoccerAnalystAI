# Pressing sâu — Man City v Liverpool, FA Cup tứ kết 2025-26

- **PROVISIONAL** — ☐ Not done — chưa qua LAP-10X, chưa qua audit theo vòng, chưa qua QC độc lập, không ghi `green_bug_free`.
- Nguồn video duy nhất: `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628 giây, 640×360, 25fps, KHÔNG scorebug, KHÔNG đồng hồ trận đấu). Mọi timestamp đều là GIÂY VIDEO, dạng t=MM:SS, KHÔNG BAO GIỜ đổi ra phút trận. Tỉ số chung cuộc UNKNOWN, vị trí half-time UNKNOWN.
- File đoạn (nguồn cho mọi khẳng định dưới đây): `cycles/cycle-city-liv-pressing-deep-2026-11-14/segments/seg-01.md` … `seg-08.md` (8 đoạn, t=00:00–93:48) + frame 1fps trong `segments/frames-01/` … `frames-08/` (1 frame/giây video, tổng 5.628 frame) + clip 5fps quanh các tình huống lớn (xem từng file seg; riêng seg-06 đã xác minh 600 file 5fps).
- Phương pháp: chia trận thành 8 đoạn ~12 phút, mỗi đoạn 1 worker catalog mọi episode pressing ở 1fps, zoom full-res + 5fps quanh episode/bàn thắng để kiểm chứng; rest defence đo 2 số RD-(a)/RD-(b) theo P2-3; nhãn phase theo file 87 (mỗi đội đọc state từ dữ liệu chính mình, 2 đội không bao giờ cùng phase state, restart → BUILD-UP trước).
- Ground truth KHÔNG viết lại: 4 bàn đều của City ở t≈2286, 2806, 3155, 3586 (video order); Haaland scorer bàn 1, 2, 4 ở mức HIGH-by-celebration (KHÔNG frame-proven); bàn 3 scorer HIGH-by-celebration #42 SEMENYO (KHÔNG frame-proven). Mọi bàn thắng KHÁC quan sát được trong nghiên cứu này đều ghi ở §6 dạng ỨNG VIÊN MÂU THUẪN chờ ba quyết, không tự sửa ground truth.
- Tên cầu thủ: CHỈ ghi khi chữ/số đọc được trên áo trong frame (ghi rõ frame nguồn trong file seg); còn lại ghi role + "số áo không đọc được", KHÔNG đoán tên từ trí nhớ. **Cảnh báo về độ tin cậy:** các tên đọc từ lưng áo ở 360p (Szoboszlai, Gomez, Wirtz, Konaté, Ekitike, Mac Allister, Bernardo, Cherki, Salah, Haaland, Trafford, Semenyo, Mamardashvili, Gravenberch, Guehi, Rodrigo) là khẳng định đọc-frame ở mức tin cậy THẤP, không phải danh tính đã xác minh — trong file này tên chỉ dùng kèm số áo + frame nguồn, không dùng tên làm join key.
- Khoảng cách bằng mét: BLANK toàn bộ (không hiệu chuẩn được qua mốc sân ở 360p); chỉ ghi định tính (sát người / jockey / giữ khoảng) + căn cứ. Tốc độ đóng m/s: BLANK toàn bộ (không có chuỗi frame nào cho ra mét + thời gian với mốc sân). Mọi số đếm là ĐẾM THẬT từ frame, ghi rõ frame/timestamp; thiếu = BLANK, không ghi 0.
- Quy ước áo (theo seg-01 §0, nhất quán cả 8 đoạn): City = xanh nhạt (GK xanh lá, Trafford #1); Liverpool = đỏ (GK vàng, Mamardashvili #25). Hai thủ môn là hai người khác nhau, hai đội khác nhau — xem §6 M-4 đã giải quyết.
- Tái dùng, không mâu thuẫn: catalog pressing P2-4 (T1/T2/T3 có case, T4/T5/T6 = 0 case), luật phase file 87, pattern GP-3/CP-2/CP-3/PR-5/PR-7, RD-1/RD-5, SW-1, shape theo phase file 55, phán quyết pass 3 (carrier W4 #22, tên BLANK, presser KHÔNG gán Khusanov; W5 "chạy song song rồi tách ra"; cử chỉ t≈5110 là của City; possession ở t=3720 là BLANK). Mâu thuẫn mới phát hiện ghi ở §6, không tự sửa file cũ.

## 0. Tổng quan — catalog toàn trận (52 hàng live + 1 ứng viên replay)

| Đoạn | Thời gian video | Hàng catalog | T1 | T2 | T3 | T4 | T5 | T6 | Duel chưa xếp |
|---|---|---|---|---|---|---|---|---|---|
| seg-01 | 00:00–12:00 | 4 | 0 | 0 | 0 | 0 | 0 (+1 UV replay) | 0 | 4 |
| seg-02 | 12:00–24:00 | 9 | 1 | 1* | 4 | 0 (+1 ứng viên) | 0 (+1 ứng viên) | 0 | 0 |
| seg-03 | 24:00–36:00 | 3 | 0 | 0 (+1 ứng viên) | 0 (+1 gần-T3) | 0 | 0 (+1 ứng viên) | 0 | 0 |
| seg-04 | 36:00–48:00 | 8 | 0 | 1 (+1 ứng viên) | 3 | 0 | 0 (+2 ứng viên) | 0 | 2† |
| seg-05 | 48:00–60:00 | 4 | 1 | 0 (+1 ứng viên) | 2 | 0 | 0 (+1 ứng viên yếu) | 0 | 0 |
| seg-06 | 60:00–72:00 | 6 | 2 | 1 | 2 | 0 | 0 (+1 ứng viên yếu) | 0 | 0 |
| seg-07 | 72:00–84:00 | 14 | 1 (+2 ứng viên) | 2 (+1 ứng viên) | 4 | 0 | 0 (+1 ứng viên) | 0 | 3 |
| seg-08 | 84:00–93:48 | 4 | 0 | 1 (+2 ứng viên) | 0 | 0 | 0 (+2 ứng viên yếu) | 0 | 0 |
| **Tổng** | **00:00–93:48** | **52** | **5** | **6** | **15** | **0** | **0 (+10 ứng viên)** | **0** | **9†** |

\* T2 của seg-02 (EP-06) quan sát trên frame rộng — P2-4 định nghĩa T2 trên frame cận; giữ mã để ba quyết (xem §6).
† seg-04 E7 vừa là duel "chưa xếp" vừa là ứng viên T5 yếu — 1 hàng mang 2 nhãn (tính trong hàng ứng viên, không tính trong hàng duel); seg-08 E1 vừa là ứng viên T2 yếu vừa là ứng viên T5 yếu — 1 hàng mang 2 nhãn ứng viên. Tổng 52 hàng live = 26 hàng đạt chuẩn T1–T3 + 18 hàng ứng viên + 8 hàng duel chưa xếp. Số nhãn ứng viên là 20 trên các hàng live (T1 2 + T2 6 + T3 2 + T4 1 + T5 9 — trong đó 1 nhãn T5 chỉ là ghi chú mảnh f3115–f3116 của seg-05, không phải hàng episode riêng) cộng 1 ứng viên chỉ qua replay (seg-01 UV-1). Đọc đúng: 52 hàng live, trong đó 26 đạt chuẩn, còn lại là ứng viên hoặc duel chưa xếp.

**Đọc tổng quan trước khi đi vào chi tiết:** trong 93:48 video, pressing "đạt chuẩn catalog" chỉ có 26 episode, tất cả đều là hành vi 1 người giữ cự ly (T1/T2/T3). Không có một episode T4 (transition chase) hay T6 (press-out/swarm) nào đạt chuẩn trong cả trận; T5 (kẹp 2 người) = 0 đạt chuẩn, 10 ứng viên — và cả 10 đều thất bại hoặc yếu (xem §1.4). Đây là bức tranh pressing của MỘT trận mà City kiểm soát phần lớn thời gian (xem §5 về giới hạn mẫu).

---

## 1. Pressing sát + gắt là như thế nào

### 1.1 Định nghĩa vận hành trong nghiên cứu này (kế thừa P2-4)

- **T1 — approach thăm dò rồi lùi:** 1 người tiếp cận carrier từ một phía (thường phía trước/trước-trái), giữ cự ly ~1 thân người qua ≥3 frame, phần còn lại của đội giữ shape; không tắc bóng, không đoạt bóng; sau đó presser lùi về shape. (P2-4 §2.1; seg-02 EP-01, seg-05 E2, seg-06 EP-02/EP-03, seg-07 E12.)
- **T2 — bám sau lưng (back-pressure):** 1 người bám sát sau lưng/bên carrier qua ≥3 frame liên tiếp, giữ ~1 thân người; carrier thường giữ được bóng; dispossession = 0 trong hầu hết các ca. (P2-4 §2.2, chuỗi f2398–f2402; seg-04 E3 tái xác minh carrier Liverpool #22; seg-06 EP-01, seg-07 E4/E8, seg-08 E3.)
- **T3 — khép vào từ goal-side rồi xoạc:** 1 người khép dần từ phía goal-side vào carrier (khoảng cách thu hẹp dần qua 3 frame, ví dụ 2m → ~1m ở seg-07 E11), cụm đội vẫn nén goal-side; thường kết thúc bằng xoạc 1v1, bóng lỏng hoặc carrier giữ bóng. (P2-4 §2.3; seg-02 EP-03/EP-05, seg-04 E1/E8/E9, seg-05 E3/E4, seg-06 EP-05/EP-06, seg-07 E2/E3/E11/E13.)
- **T4 — transition chase:** 0 đạt chuẩn cả trận (chỉ 1 ứng viên seg-02 EP-09, thiếu điều kiện (c); W5 đã bị loại ở pass 3 — "chạy song song rồi tách ra", tái xác minh ở seg-05 t=50:00–50:05, giữ nguyên).
- **T5 — kẹp 2 người (clamp):** 0 đạt chuẩn cả trận; 10 ứng viên (xem §1.4).
- **T6 — press-out/swarm:** 0 trong cả 8 đoạn. Press-jump = 0 trong ít nhất ~3.301 frame live đã đếm rõ (seg-01 ~646, seg-02 ~628, seg-03 ~560, seg-06 476, seg-07 ~491, seg-08 ~500); seg-04/seg-05 không tách live/cutaway nên tổng live chính xác toàn trận = BLANK — nhưng cả hai đoạn đều báo T6 = 0.

### 1.2 Mấy người áp sát, khoảng cách, tốc độ đóng

- **Số người pressing:** mọi episode đạt chuẩn đều là **1 người**. Không có episode nào đạt chuẩn có 2 người cùng áp sát carrier cùng lúc (T5 = 0 đạt chuẩn). Số người tối đa quan sát được cùng lúc quanh carrier là 2 — chỉ ở các ứng viên T5, và trong mọi ứng viên đó ít nhất 1 người ở cách ~1,5–3 thân người hoặc chỉ xuất hiện 1–2 frame.
- **Khoảng cách tới bóng/carrier:** mét = BLANK toàn bộ. Mức định tính duy nhất đo được: **~1 thân người** (sát người) ở thời điểm tiếp xúc/khép cuối của T1/T2/T3; **~2–4 thân người** ở đầu chuỗi approach (seg-05 E2: f2960 ~3–4 thân người → f2962 ~2 thân người → f2963 tiếp xúc); **~0,5–1m** chỉ là ước định tính ở seg-07 E13 (f4952), không phải mét đã hiệu chuẩn — không dùng làm tham số engine.
- **Tốc độ đóng (m/s):** BLANK toàn bộ. Không có chuỗi 5fps nào cho ra mét + thời gian với mốc sân (cận cảnh không có mốc, camera lia theo bóng). Không thử đo bằng ước lượng pixel.
- **Trigger:** **BLANK cho mọi episode trong cả 52 hàng.** Không có cửa sổ nào cho thấy khoảnh khắc khởi phát (bóng không phân giải chắc ở đa số frame rộng; episode chỉ quan sát được khi presser đã ở sát carrier). Không viết "vì X nên press" ở bất cứ đâu trong file này. Hệ quả: trigger gate cho engine KHÔNG lấy được từ video này — phải đo từ tracking (xem §5).

### 1.3 Sau 5–8s không đoạt được bóng thì làm gì — RESET VỀ SHAPE, không đuổi tiếp

Đây là phát hiện nhất quán nhất của cả 8 đoạn: **trong mọi episode có cửa sổ theo dõi sau đó, presser đều dừng lại và lùi về shape trong vòng ~5–8s; không có ca nào presser tiếp tục đuổi bóng quá ~8s sau khi thất bại.**

| Episode | t=MM:SS | Hành vi sau 5–8s |
|---|---|---|
| seg-02 EP-01 (T1) | ≈12:53–12:56 | Presser lùi về shape giữa sân, không đuổi theo bóng (f0053–f0056 dàn đều) |
| seg-02 EP-04 (T3 ứng viên) | ≈16:11–16:14 | Bóng về giữa sân, Liverpool giữ shape |
| seg-02 EP-06 (T2) | ≈18:51–18:54 | Carrier đưa bóng vào giữa sân, presser không đuổi tiếp (f0407–f0410 dàn đều) |
| seg-04 E5 (T5 ứng viên, kẹp thất bại) | 41:56–41:59 | Cả hai đỏ đã lùi về goal-side shape (f0357–f0360), không tiếp tục đuổi |
| seg-05 E2 (T1 + duel biên) | ≈49:28–49:31 | Duel kết thúc, live trở lại là giữa sân dàn đều, không press |
| seg-06 EP-02 (T1) | ≈62:35–62:38 | Bóng về giữa sân, Liverpool giữ shape, không đuổi tiếp |
| seg-06 EP-03 (T1) | ≈62:56–62:58 | Live rộng giữa sân, không thấy #22 đuổi tiếp |
| seg-06 EP-05 (T3) | ≈63:42–63:43 | Live rộng giữa sân, trận đấu tiếp tục, không thấy đuổi tiếp |
| seg-07 E2/E3/E4/E11/E12/E13 | nhiều | Bóng về giữa sân sau mỗi episode; đội pressing giữ shape, không đuổi tiếp |
| seg-08 E2/E3/E4 | nhiều | Bóng về giữa sân; đội pressing giữ shape |

Ngoại lệ duy nhất về hình thức: seg-05 E2, phần duel biên giằng co kéo dài tới f2970 (~7s sau tiếp xúc) — nhưng đó là duel 1v1 đang diễn ra, không phải "đuổi bóng sau khi thất bại". Sau duel, không có đuổi tiếp. Khớp pattern GP-3 (file 86): burst 5–8s rồi reset về shape — nhưng lưu ý: **không có episode nào trong catalog này được ghi là GP-3/counter-press ngay sau mất bóng** (xem §3.4); các episode trên đều là pressing trong phase đã ổn định.

### 1.4 T5 (kẹp 2 người) — 0 đạt chuẩn, 10 ứng viên, tất cả đều thất bại hoặc yếu

| Ứng viên | t=MM:SS | Bằng chứng | Vì sao chưa đạt chuẩn |
|---|---|---|---|
| seg-01 UV-1 | s214–s219 (replay) | 2 áo xanh (#20 + #16) kẹp 1 carrier đỏ, carrier ngã | Chỉ thấy qua replay (tường đã dựng ở f0221, ~2s sau — replay của pha phạm lỗi ~s199–s205, thời gian thật BLANK); live/replay chưa phân xử |
| seg-02 EP-07 | ≈19:19.0–19:19.6 | 5fps xác minh: #8 Szoboszlai sau lưng + #2 trước mặt kẹp carrier City #11, cả hai xoạc trượt, carrier giữ bóng tới t≈1163.0; dispossession = 0 | Ứng viên MẠNH NHẤT về bằng chứng (5fps, carrier xác định), nhưng kẹp THẤT BẠI — chưa có ca T5 nào thành công |
| seg-03 E2 | s1923–1929 | #8 "SZOBOSZLAI 8" + #2 "GOMEZ 2" kẹp carrier xanh #10 qua 3 frame cận | Live/replay CHƯA xác lập (graphic "Emirates FA Cup" ở s1921 ngay trước chuỗi — cùng loại graphic mở đầu 2 replay đã xác minh trong đoạn) |
| seg-04 E5 | 41:48–41:51 | f0349–f0352: #2 "GOMEZ 2" + #8 "SZOBOSZLAI 8" kẹp 1 carrier City, f0351 cả hai cùng ~0,5–1 thân người hai phía; carrier vượt qua sang trái, giữ bóng | Ứng viên MẠNH NHẤT về độ dài chuỗi (3 frame cận, kẹp 2 phía rõ); kẹp THẤT BẠI |
| seg-04 E7 | 1 frame | 1 frame duy nhất 2 người cùng <1m | Chỉ 1 frame — dưới mọi ngưỡng đang bàn |
| seg-05 (yếu) | f3115–f3116 | 2 frame, 1 người ở ~1,5 thân người | Yếu, dưới ngưỡng |
| seg-06 EP-04 | 63:00–63:01 | #8 sau lưng + #7 Wirtz trước mặt, 2 frame cận | Carrier/bóng KHÔNG xác định chắc (bóng đang tranh chấp, ra biên ở f0182) — yếu nhất trong các ứng viên có carrier |
| seg-07 E6 | f4468–f4470 | City #27 ~1m trước + City #26 ~1m sau-trái kẹp carrier đỏ #18 trong 1 frame; 5fps xác minh kẹp chỉ kéo dài ~0,4–0,6s rồi tan, kết quả UNKNOWN (cắt cảnh) | Kẹp tồn tại chưa tới 1 giây |
| seg-08 E1 | 1 frame ×2 | 1 frame, 2 lần | Dưới ngưỡng |
| seg-08 E2 | 2 frame liên tiếp | 2 frame, người xanh thứ hai chỉ ~1,5 thân người | Dưới ngưỡng "cả hai <1m" |

Kết luận §1.4: **kẹp 2 người gần như không tồn tại như một hành vi pressing có tổ chức trong trận này** — kể cả khi 2 người cùng ở sát carrier, kẹp tan trong <1s (seg-07 E6) hoặc thất bại hoàn toàn (seg-02 EP-07, seg-04 E5). Không có ca T5 nào đoạt được bóng. Ngưỡng "mấy frame thì tính là T5" là câu hỏi mở cho ba (1 vs 2 vs 3 frame — xem §6).

### 1.5 Pressing có đoạt được bóng không — 2 ca trong 52 hàng

- **seg-01 E2, t=02:27–02:28** — hậu vệ đỏ #2 tắc bóng trực diện carrier City sát biên; s148 bóng dưới chân đỏ #2, carrier City nằm sân; Liverpool chuyển sang tấn công ngay (s156 carrier đỏ đã ở biên trái ngoài vòng cấm City). Đây là ca đoạt bóng bằng tắc bóng 1v1 rõ ràng nhất trận.
- **seg-07 E8 (T2), t≈76:33–76:34** — presser bám sau lưng, bóng về chân presser ở f4594; 5fps thu hẹp cửa sổ đổi chân xuống 4593.8–4594.2 nhưng cơ chế (tắc hay chặn) vẫn UNKNOWN. Đây là ca đoạt bóng duy nhất bằng back-pressure trong cả trận.
- Mọi episode đạt chuẩn còn lại: **dispossession = 0 hoặc BLANK** (carrier giữ bóng, chuyền đi, hoặc bóng lỏng không rõ ai lấy). Tỉ lệ đoạt bóng của pressing trong trận này: 2/52 hàng live (seg-01 E2 + seg-07 E8); tính riêng trên 26 hàng đạt chuẩn T1–T3 thì chỉ 1/26 (seg-07 E8 — seg-01 E2 là duel chưa xếp, không thuộc T1–T3). Không nâng tỉ lệ này thành tham số engine — mẫu là catalog theo ngưỡng, không phải đếm toàn bộ hành động pressing trong trận (xem §5).
- Các ca "suýt đoạt": seg-07 E9 (bóng sang chân đỏ ở f4639, cơ chế UNKNOWN — không tính là đoạt bóng bằng pressing); seg-02 EP-05 (#5 Konaté tắc #10 Cherki ngã, bóng lỏng, quyết định trọng tài UNKNOWN — không tính).

### 1.6 Scene đối chiếu — pressing sát nhưng vỡ vs pressing giữ được

- **Pressing vỡ → thủng lưới (3 scene rõ):**
  - seg-02 EP-03 (T3), t≈14:13–14:19 → bàn Liverpool t≈14:20: hậu vệ xanh xoạc trượt ở x5_071 (t≈859.0), carrier #11 Salah vượt qua, sút, bóng trong lưới t≈859.8–860.2. Presser duy nhất thất bại, không có cover thứ hai trong lane.
  - seg-06 EP-01 (T2), t≈61:48–61:49 → bàn City t≈61:51–61:52 (ứng viên M-1, §6): #2 bám sau lưng carrier #33, bị vượt qua, carrier căng ngang, Haaland #9 ghi bàn. T2 thất bại ngay trước bàn.
  - seg-05 E3/E4 (T3), t≈52:32 và t≈59:44 → bàn City 3 (t≈3155) và bàn City 4 (t≈3586): T3 khép vào ngay trước bàn nhưng không đoạt bóng, không chặn được cú sút. Ghi rõ: T3 "ngay trước bàn" không chứng minh T3 gây ra bàn — chỉ ghi pressing đã không ngăn được bàn.
- **Pressing thành công (2 scene, §1.5):** seg-01 E2 (tắc đoạt bóng → phản công ngay) và seg-07 E8 (T2 đoạt bóng ở biên).
- **Pressing không vỡ cũng không đoạt — mẫu phổ biến nhất:** mọi episode T1 còn lại (presser approach rồi lùi, carrier chuyền đi, shape giữ nguyên). Đây mới là "bình thường" của pressing PL trong trận này: giữ cự ly, không lao vào, không mất vị trí.

---

## 2. Khối đội hình duy trì ổn trong lúc pressing gắt là nhờ cái gì

### 2.1 Rest defence — 2 số RD-(a)/RD-(b) (theo P2-3)

Định nghĩa: RD-(a) = số người goal-side visible (giữa bóng và cầu môn mình, tính cả GK ghi riêng "+GK"); RD-(b) = số người trong lane sút/bọc lót. Mọi số dưới đây đều là **số ước** (bóng không phân giải chắc ở frame rộng) trừ khi ghi BLANK; ngoài frame = UNKNOWN. Set-piece ghi riêng, không trộn với RD open-play.

**RD khi Liverpool tấn công cầu môn City (City là đội đếm RD):**

| Lát cắt | RD-(a) goal-side | RD-(b) lane/bọc lót | Nguồn |
|---|---|---|---|
| seg-01 s156, t=02:36 | ~4 + GK | ~0 | seg-01 §2 |
| seg-01 s175, t=02:55 | ~3 + GK | ~2 | seg-01 §2 |
| seg-01 s495, t=08:15 | ~6–7 + GK | ~0–1 | seg-01 §2 |
| seg-01 s638, t=10:38 | ~4–5 + GK | ~1–2 | seg-01 §2 |
| seg-02 f0117, t=13:56 | ~3 + GK | ~1 | seg-02 §3 |
| seg-03 (9 snapshot) | ~4–5 + GK | ~2–3 (2 lát BLANK) | seg-03 §3 |
| seg-07 f4713, t≈78:33 | ~3 + GK | ~2 | seg-07 §3 |
| seg-07 f4952, t≈82:32 | ~3 + GK | ~1 | seg-07 §3 |
| seg-08 neg5395, t≈89:55 | ~6–7 + GK | BLANK (không có cú sút đã chứng minh) | seg-08 §3 |
| seg-08 f0485/f0545 | ~5 + GK / ~5–6 + GK | BLANK | seg-08 §3 |
| P2-3 peak 1380 (đối chiếu) | ~3 → ~3–4 | ~2 → ~2–3 | P2-3 (presence, KHÔNG phải thời điểm sút) |

**RD khi City tấn công cầu môn Liverpool (Liverpool là đội đếm RD — ghi dạng đối chiếu):**

| Lát cắt | Liverpool goal-side | Lane | Nguồn |
|---|---|---|---|
| seg-01 s284, t=04:44 | ~0–1 + GK vàng | (lane trống) | seg-01 §2 |
| seg-01 s687, t=11:27 | ~0 + GK vàng | — | seg-01 §2 |
| seg-02 f0062, t=13:01 | ~5 + GK | ~2 | seg-02 §3 |
| seg-02 f0245/f0275/f0310 | ~5 / ~5 / ~4 + GK | ~2 / ~2 / ~1 | seg-02 §3 |
| seg-03 (9 snapshot) | ~4–6 + GK | ~2–3 | seg-03 §3 |
| seg-06 f0149, t=62:28 | ~4 + GK | ~2 | seg-06 §3 |
| seg-06 f0172, t=62:51 | ~5 + GK | ~2 | seg-06 §3 |
| seg-06 f0044/f0046, t=60:43–60:45 | ~3 + GK | ~1 | seg-06 §3 |
| seg-06 x5_g4283_066, t=71:21 | ~4 + GK | ~2 | seg-06 §3 |

**RD tại thời điểm sút của mọi bàn thắng = BLANK.** Cả 7 bàn quan sát được trong nghiên cứu này (4 bàn ground truth + bàn Liverpool t≈14:20 + 2 bàn City mới t≈3651/t≈4282) đều không có frame rộng nào ở thời điểm sút — camera cận cảnh/bó sát quanh cầu môn, đúng mẫu P2-3 đã ghi cho 4 bàn City. Hai số ước gần nhất trước bàn (mức tin cậy THẤP, chỉ dùng để đọc shape, không dùng làm số chốt):
- Bàn City 4 (t≈3586): Liverpool goal-side ≈4 + GK, RD-(b) ≈1 (seg-05, lát cuối trước bàn).
- Bàn City 3 (t≈3155): Liverpool goal-side ≈2 + GK, RD-(b) ≈2 (seg-05, lát cuối trước bàn).
- Bàn City mới t≈3651: Liverpool goal-side ~3 + GK, RD-(b) ~1 (seg-06, f0044/f0046).
- Bàn City mới t≈4282: Liverpool goal-side ~4 + GK, RD-(b) ~2 (seg-06, x5_g4283_066).
- Bàn Liverpool t≈14:20: RD tại thời điểm sút = BLANK (seg-02 §5).

**Đọc RD đúng cách:** dải RD-(a) đo được trong trận này là **~3 đến ~7 + GK** cho cả hai đội (phổ biến ~3–5 + GK); RD-(b) là **~0 đến ~3** (phổ biến ~1–2). RD-(a) = 0–1 chỉ xuất hiện ở 2 lát cắt của seg-01 (t=04:44, t=11:27 — Liverpool không còn ai goal-side khi City tấn công; cả hai lát đều không dẫn tới bàn trong cửa sổ quan sát). Không có lát cắt nào đo chặt được RD tại thời điểm sút — vì vậy **không khóa RD-(a)/RD-(b) thành gate cho engine ở thời điểm sút**; các số trên chỉ là số presence (hiện diện) để đọc shape.

### 2.2 Cover shadow bịt lane nào

- Cover shadow quan sát được ở dạng **người goal-side đứng trong lane bóng → cầu môn**, không phải dạng "đứng chắn đường chuyền" có đo được: seg-01 s175 (1 xanh sát bóng trong lane + 1 biên gần lane); seg-07 f4713 (Liverpool ~2 trong lane khi City ở arc); seg-02 f0117 (~1 trong lane). Lane bị bịt nhiều nhất là **lane sút trực diện từ arc/vòng cấm vào cầu môn**; lane chuyền ngang/căng ngang gần như không có ai bịt — bằng chứng: bàn City mới t≈3651 đi qua căng ngang từ biên sau khi #33 vượt qua #2 (seg-06 EP-01), không có đỏ nào cắt lane căng ngang.
- **Không có episode nào ghi được cover shadow chặn một đường chuyền xuyên tuyến cụ thể** (bóng không phân giải chắc ở frame rộng; class chuyền file 61 = BLANK toàn trận). Đây là lỗ hổng đo, không phải bằng chứng "không có cover shadow".
- RD-1 (file 86: luôn giữ nhiều hơn đối phương 1 người) quan sát được ở dạng thô: khi đối phương để 2 người ở trên, đội phòng ngự giữ ~3 goal-side (seg-06 f0149: ~4 + GK khi City có ~5 advanced; seg-02 f0062: ~5 + GK khi City ~6 visible). Nhưng số "đối phương để lại" không đếm chặt được ở frame rộng — RD-1 vẫn ở mức quan sát, chưa đo chặt.

### 2.3 Cánh xa giữ width ra sao

- **Cánh xa (far wing) giữ width bằng cách đứng ở biên phía xa, không bó vào giữa khi bóng ở biên đối diện** — quan sát rõ nhất ở seg-07 (E2/E3/E4: cụm xanh nén goal-side nhưng cầu thủ biên vẫn ở biên trái/phải, không rời biên đuổi bóng) và seg-08 neg5395 (t≈89:55–90:05: City deep compact block giữ 11 frame, cầu thủ biên vẫn giữ biên, press-out = 0).
- **Khi pressing vỡ, cánh xa KHÔNG lao vào vá:** seg-02 EP-07 (kẹp thất bại, carrier vượt qua cả hai) — các đỏ còn lại không rời vị trí biên để vá, City vẫn giữ bóng ở 1/3 cuối Liverpool tới t≈19:30 (f0447–f0453). Tương tự seg-06 EP-01 (T2 thất bại → bàn): không có đỏ nào từ cánh xa lao vào cắt lane căng ngang.
- **Width khi tấn công:** SW-1 (overload một biên rồi switch nhanh sang biên yếu) KHÔNG quan sát được như một episode hoàn chỉnh trong trận này (không có switch-play nào được catalog với đủ frame); chỉ có các lát cắt bóng đổi biên qua giữa sân (seg-06 62:31–62:47, 63:03–63:17: bóng về giữa sân rồi lại ra final-third). SW-1 vẫn thiếu bằng chứng live từ trận này.

### 2.4 Tuyến đầu ghim hàng thủ thế nào

- **Tuyến đầu ghim bằng sự hiện diện goal-side, không bằng pressing:** khi Liverpool tấn công, các đỏ ở trên giữ vị trí cao quanh vòng cấm đối phương (seg-02 f0245/f0275: ~5–6 đỏ advanced khi City cầm bóng ở arc — nhưng đó là Liverpool đang tấn công, không phải ghim); khi City tấn công, tuyến đầu Liverpool lùi về goal-side shape chứ không ở lại ghim hàng thủ City (seg-06 §4: sau mỗi lần City vào final-third, Liverpool về (FINAL-THIRD PRESENCE, GOAL-SIDE SHAPE) — không có tiền đạo nào ở lại cao để ghim).
- **Pin (ghim hậu vệ đối phương) theo nghĩa file 86:** không có episode nào ghi được một tiền đạo ghim cụ thể 1 hậu vệ đối phương (tên/số/vị trí) trong trận này. Mẫu quan sát được là **cả tuyến đầu lùi về cùng lúc** (block di chuyển như một khối), không phải 1 người ở lại ghim.
- **Rest defence 3-2-5 (RD-5, file 86 §FF):** không quan sát được shape rest defence 3-2-5 hoàn chỉnh nào trong trận này (frame rộng không bao quát đủ chiều sâu; RD tại thời điểm sút = BLANK). RD-5 vẫn thiếu bằng chứng live từ trận này.

### 2.5 Scene đối chiếu — pressing thành công vs pressing vỡ (mức khối đội hình)

- **Khối giữ được khi pressing thất bại (mẫu phổ biến):** seg-04 E5 (kẹp thất bại 41:48–41:51) → 41:56–41:59 cả hai đỏ đã lùi về goal-side shape; seg-02 EP-07 (kẹp thất bại 19:19) → City giữ bóng ở final-third nhưng Liverpool không vỡ shape (f0447–f0453 vẫn dàn đều goal-side); seg-07 E11/E13 (T3 không đoạt bóng) → bóng về giữa sân, Liverpool giữ shape. **Cơ chế giữ khối: chỉ 1 người rời khối để press; 9–10 người còn lại không rời vị trí.** Đây là điểm khác biệt lớn nhất với engine (xem §4).
- **Khối vỡ → thủng lưới (2 scene có đủ frame):**
  - Bàn Liverpool t≈14:20: T3 duy nhất (EP-03) xoạc trượt, không có cover thứ hai trong lane; RD tại thời điểm sút = BLANK, nhưng lát cuối trước bàn (f0117, t=13:56) City RD-(a) ~3 + GK, RD-(b) ~1 — lane sút chỉ có 1 người.
  - Bàn City mới t≈3651: T2 duy nhất (EP-01) bị vượt qua; lane căng ngang trống hoàn toàn (không đỏ nào trong lane căng ngang ở f0044/f0046); RD-(b) ~1.
- **Khối giữ được nhưng vẫn thủng lưới (cảnh báo không suy nhân quả):** bàn City 3 và 4 đều có T3 ngay trước bàn (seg-05 E3/E4) nhưng T3 không phải nguyên nhân bàn thua — T3 là hành vi trong state, không phải switch; không viết "vì T3 nên thủng lưới".

---

## 3. Theo phase — pressing + shape khác nhau ra sao

Nhãn phase theo file 87 (mỗi đội đọc state từ dữ liệu chính mình; cặp state luôn bất đối xứng). Nhóm tỉ số + thời gian = BLANK cho mọi switch (tỉ số thật và phút trận đều UNKNOWN).

### 3.1 Build-up (đội cầm bóng triển khai từ sân nhà)

- **Cặp state phổ biến:** (City BUILD-UP, Liverpool MID-BLOCK CONTAINMENT) hoặc (Liverpool BUILD-UP, City MID-BLOCK CONTAINMENT). Scene: seg-02 12:00–12:44 (City triển khai giữa sân, Liverpool giữ khối goal-side); seg-02 14:31–15:23 (City BUILD-UP sau bàn Liverpool); seg-06 61:03–61:34 (Liverpool BUILD-UP sau bàn City mới, City MID-BLOCK CONTAINMENT); seg-06 71:49–71:57 (Liverpool BUILD-UP sau bàn City mới t≈4282).
- **Pressing trong build-up: gần như KHÔNG CÓ.** Liverpool giữ mid-block, không lao lên press khi City triển khai (P2-2 đã ghi: sau 4 bàn City, City không có episode press có tổ chức nào; Liverpool BUILD-UP tới 3720 vẫn ở giữa sân, không presser nào trong ~5m). City cũng không press Liverpool build-up (seg-06 61:03–61:34: City MID-BLOCK CONTAINMENT, không ai áp sát).
- **Ném biên → BUILD-UP (Luật 2, file 87):** seg-06 63:18–63:22, City #10 (Cherki) ném biên; #7 Wirtz (Liverpool) ở gần nhưng KHÔNG áp sát người ném (đi ngang qua rồi đi xa dần, f0200–f0201) — ca âm tính cho press-on-throw-in. Không có episode press-on-throw-in nào trong cả trận.
- **GK phát bóng → BUILD-UP:** Liverpool GK phân phối không quan sát được trong P2-2 (0 frame); trong nghiên cứu này GK distribution cũng không đo được (GK chỉ xuất hiện trong cầu môn hoặc cận cảnh). Luật 2 vẫn chưa có bằng chứng trực tiếp từ trận này.

### 3.2 Tấn công có tổ chức / final-third (đội cầm bóng ở 1/3 cuối)

- **Cặp state phổ biến:** (đội tấn công FINAL-THIRD PRESENCE, đội phòng ngự GOAL-SIDE SHAPE). Đây là phase có pressing nhiều nhất: **24/26 episode đạt chuẩn** nằm trong phase này (T1 ×5, T2 ×6, T3 ×13 — trừ 2 T3 ở giữa sân là seg-06 EP-05/EP-06).
- **Shape tấn công:** đội tấn công dàn ~5–7 người visible ở final-third (seg-02: City ~6; seg-06: City ~5–8); đội phòng ngự nén goal-side ~3–5 + GK, lane ~1–2 (§2.1).
- **Pressing trong phase này là T3 + T2, không phải T1:** T3 ×13, T2 ×6, T1 ×5 — nhưng T1 chủ yếu ở biên/giữa sân, còn trong vòng cấm/arc thì T3 chiếm đa số. Scene: seg-02 EP-03/EP-05 (T3 ở arc/vòng cấm, 14:13–14:19 và 17:09); seg-04 E1/E8/E9 (T3, E9 ngay trước bàn City 2, 46:43–46:45); seg-05 E3/E4 (T3 ngay trước bàn City 3/4); seg-07 E11/E13 (T3 ở arc/mép vòng cấm, 78:31 và 82:31).
- **Bàn thắng trong phase này:** cả 7 bàn quan sát được đều đến từ final-third presence (không có bàn nào từ giữa sân hay phản công dài trong cửa sổ quan sát — phản công sau đoạt bóng chỉ tới được final-third rồi dừng, seg-01 E2 → s156).

### 3.3 Phòng ngự có tổ chức (đội không cầm bóng)

- **Cặp state phổ biến:** (đội tấn công PROGRESSION/FINAL-THIRD PRESENCE, đội phòng ngự MID-BLOCK CONTAINMENT hoặc GOAL-SIDE SHAPE). Đây là phase dài nhất trong trận (phần lớn thời gian live).
- **Pressing trong phase này: chỉ T1/T2/T3 ở mức 1 người, giữ cự ly.** Không có press-out tập thể (T6 = 0), không có kẹp (T5 = 0 đạt chuẩn). Các cửa sổ âm tính dài: seg-06 S1–S7 (7 cửa sổ, ~476 frame live, press-jump = 0); seg-07 ~491 frame rộng live (press-jump = 0); seg-08 neg5395 (11 frame, City deep compact block giữ nguyên, press-out = 0); seg-02 12:00–12:44 (City triển khai, Liverpool giữ khối).
- **Shape phòng ngự:** khối goal-side nén quanh arc/vòng cấm, dịch chuyển ngang theo bóng như một khối (seg-06 S1: cụm đỏ goal-side dịch theo bóng thành khối; seg-07: cụm xanh nén goal-side dịch theo bóng). Không ai rời khối đuổi bóng.
- **Set-piece trong phase này:** phạt đền Liverpool t≈4105–4106 ĐÁ HỎNG (Salah #11, bóng ngoài cột dọc, không phải cứu thua — seg-06 §5.2); đá phạt trực tiếp Liverpool t≈66:29–67:11 (bóng vào vòng cấm City, không ghi bàn; peak 4030 giữ nguyên "không phải cú sút đã chứng minh"); phạt góc Liverpool t≈71:58–72:03 (quả đá + kết quả CHƯA XÁC NHẬN). Không có routine set-piece nào đo được shape (tường, đội hình trong vòng cấm, hướng đá — đều BLANK).

### 3.4 Transition hai chiều

- **Attacking transition (vừa đoạt bóng):** 2 ca đoạt bóng bằng pressing (seg-01 E2, seg-07 E8) đều dẫn tới tấn công ngay (seg-01 E2 → Liverpool ở final-third City trong ~30s; seg-07 E8 → bóng về chân presser, tiếp tục tấn công). Ngoài ra seg-07 E9 (bóng sang chân đỏ ở f4639, cơ chế UNKNOWN). **Không có episode nào được ghi là "chuyền/phản công trong 10s đầu sau đoạt bóng" với đủ frame để đo** (cửa sổ 10s của file 61/TR-1 vẫn thiếu bằng chứng live từ trận này — gap 5 vẫn mở).
- **Defensive transition (vừa mất bóng / counter-press):** **không có episode nào trong catalog được ghi là counter-press trong 5s đầu sau mất bóng.** Các episode T1/T2/T3 đều nằm trong phase đã ổn định, không phải ngay sau mất bóng. CP-2/CP-3 (file 86 §DD) vẫn thiếu bằng chứng live từ trận này — gap 2 vẫn mở. GP-3 (burst 5–8s rồi reset) khớp với hành vi "sau 5–8s reset về shape" ở §1.3, nhưng GP-3 là pattern counter-press sau mất bóng; trong trận này hành vi reset quan sát được là sau pressing thất bại trong phase ổn định, không phải sau mất bóng — **không dùng §1.3 làm bằng chứng cho GP-3.**
- **Lý do chuyển phase (§7 file 87):** trong toàn bộ catalog, chỉ 1 switch có lý do quan sát được là approach → retreat (P2-4, app1500: đổi vùng + press không nổ); mọi switch khác trong nghiên cứu này đều BLANK cho lý do (đổi vùng là căn cứ lãnh thổ, không phải lý do gây ra switch). Nhóm tỉ số + thời gian = BLANK cho mọi switch (không scorebug/clock).

---

## 4. Đối chiếu với engine — engine sai ở đâu, sửa thành luật gì

### 4.1 Số đo bối cảnh (từ off-ball spec §1.4/§4 — không phải số đo của nghiên cứu này)

- Cầu thủ đứng yên: thật 7,5% vs engine 45,0% (trước L5c); receiver đứng yên thật 17,1% vs engine 59,4% (sau L5c 24,6%).
- Pressing thật (tracking): ~16,0 lần/phút vs engine 17,8 lần/phút — tần suất gần bằng nhau, khác nhau ở CƠ CHẾ.
- Jockey thật: 41% số episode, tốc độ đóng trung bình 0,16 m/s.
- Quãng đường hậu vệ trong bán kính press: thật 14,8% vs engine 38% (engine gấp ~2,6 lần).
- Giữ shape ngoài 25m: thật giữ khối ngoài 25m; engine kéo hậu vệ vào bóng.
- Hậu vệ bu vào bóng: engine 19,5% frame settled vs thật (amateur, 10 phút) 1,0%.

### 4.2 Engine sai ở đâu — đối chiếu từng điểm với video PL này

| # | Engine hiện tại | Video PL này cho thấy | Kết luận |
|---|---|---|---|
| E-1 | Hậu vệ bu vào bóng 19,5% frame settled | T6 press-out/swarm = 0 trong cả trận; T5 kẹp = 0 đạt chuẩn; mọi episode đạt chuẩn đều 1 người | Engine SAI ở cơ chế: nó tạo ra hành vi (nhiều người bu vào bóng) mà video PL không hề có |
| E-2 | Đồng đội đứng xa + trôi ra (không giữ khối) | Chỉ 1 người rời khối để press; 9–10 người còn lại giữ khối goal-side và dịch theo bóng như một khối (seg-06 S1, seg-07, seg-08 neg5395) | Engine SAI ở phía ngược lại: nó để đồng đội trôi ra trong khi thật thì khối giữ chặt và dịch cùng nhau |
| E-3 | Pressing xảy ra thường xuyên (17,8 lần/phút, gần bằng thật 16,0) | 26 episode đạt chuẩn trong 93:48 video — nhưng catalog này đếm theo ngưỡng T1–T3 ở 1fps, KHÔNG phải đếm toàn bộ hành động pressing; không so được trực tiếp với 16,0 lần/phút | Tần suất KHÔNG phải vấn đề chính; vấn đề là cơ chế (E-1, E-2) và thời điểm (trigger BLANK) |
| E-4 | (Chưa xác minh trong nghiên cứu này) Cầu thủ đứng yên 45,0% vs thật 7,5% | Video này không đo được % đứng yên (1fps không đo tốc độ/di chuyển liên tục) | Không dùng video này để xác minh hay bác bỏ số đứng yên — cần tracking (xem §5) |
| E-5 | Presser (theo thiết kế cũ) lao vào rồi tiếp tục đuổi | Sau 5–8s không đoạt được bóng, presser reset về shape trong MỌI episode có cửa sổ theo dõi (§1.3); không ca nào đuổi tiếp quá ~8s | Engine thiếu luật reset — presser phải có giới hạn thời gian/cự ly rồi quay về shape |

### 4.3 CÁI NÀO ĐƯỢC PHÉP HỌC TỪ VIDEO PL NÀY — VÀ CÁI NÀO KHÔNG

**Được phép học (bằng chứng trực tiếp từ 52 hàng catalog + ~3.300 frame live đã đếm):**
- (a) Pressing PL là hành vi 1 người giữ cự ly (T1/T2/T3), không phải nhiều người bu vào bóng (T5 = 0 đạt chuẩn, T6 = 0).
- (b) Khối còn lại giữ nguyên và dịch theo bóng như một khối; chỉ 1 người rời khối.
- (c) Sau 5–8s không đoạt được bóng, presser reset về shape; không đuổi tiếp.
- (d) Pressing hiếm khi đoạt được bóng (2/52 hàng) — đoạt bóng bằng pressing là ngoại lệ, không phải chuẩn.
- (e) Trigger của pressing là BLANK trong video này — không được bịa trigger từ video này.
- (f) Rest defence presence: RD-(a) ~3–7 + GK, RD-(b) ~0–3 (phổ biến 1–2) — số presence, không phải số tại thời điểm sút.

**KHÔNG được suy từ số đo amateur 10 phút trước đó:**
- **Mốc 1,0% (hậu vệ bu vào bóng, đo trên video amateur 10 phút) là số AMATEUR, KHÔNG phải chuẩn PL, KHÔNG khóa nó làm gate.** Nghiên cứu này KHÔNG đo được tỉ lệ % tương đương cho PL (không có tracking 22 cầu thủ, không có vị trí từng frame) — vì vậy không có con số PL nào thay thế 1,0% trong file này. Mọi gate dạng "% frame hậu vệ bu vào bóng" cho PL đều cần tracking PL thật (xem §5). Ai dùng 1,0% làm gate cho engine PL là dùng sai nguồn.
- Tương tự: không suy tần suất pressing PL (lần/phút) từ catalog 26 episode — catalog đếm theo ngưỡng ở 1fps, không phải đếm toàn bộ hành động. Số 16,0 lần/phút vẫn là số tracking cũ, không được nghiên cứu này xác minh hay thay thế.
- Không suy tốc độ đóng (m/s) hay khoảng cách (m) từ video này — cả hai đều BLANK.

### 4.4 Luật rút ra cho vòng T4 (engine round — sửa awareness + di chuyển)

Các luật dưới đây là đề xuất cho bên System (engine), mức PROVISIONAL, chưa qua LAP-10X/QC, chờ ba duyệt trước khi code. Mỗi luật ghi rõ nguồn bằng chứng và mức độ chắc chắn.

**L1 — TRIGGER GATE (cổng trigger): pressing chỉ nổ khi cổng mở, không press theo mọi lần chạm bóng.**
- Nội dung: một cầu thủ chỉ rời khối để press khi một điều kiện cổng thỏa mãn (ví dụ: bóng vào vùng pressing đã định, receiver quay lưng về cầu môn mình, first touch lỗi — danh sách cổng cụ thể là BLANK, cần đo từ tracking, xem §5). Không có cổng mở → giữ shape, không press.
- Bằng chứng: trigger = BLANK cho cả 52 hàng (không cửa sổ nào cho thấy khoảnh khắc khởi phát); pressing đạt chuẩn chỉ 26 episode trong 93:48 video, trong khi bóng được chuyền/nhận hàng trăm lần (không đếm được ở 1fps) — pressing là hành vi chọn lọc, không phải phản xạ mặc định. Khớp với jockey 41% / 0,16 m/s (spec §1.4): phần lớn thời gian hậu vệ giữ khoảng, không lao vào.
- Mức: luật khung (khung bắt buộc), nội dung cổng = BLANK chờ đo.

**L2 — CONTAIN FIRST (chứa trước, tắc sau): presser đầu tiên jockey giữ cự ly, không lao vào tắc ngay.**
- Nội dung: presser tiếp cận tới ~1 thân người rồi GIỮ cự ly (T1/T2), chỉ xoạc khi carrier lộ bóng (T3) — xoạc là ngoại lệ, không phải mặc định. Tắc bóng đoạt được chỉ 2/52 hàng.
- Bằng chứng: T1 ×5 + T2 ×6 (giữ cự ly, dispossession = 0) vs T3 ×15 (khép + xoạc, đoạt bóng 0 trong các ca T3 đạt chuẩn — 2 ca đoạt bóng là E2 tắc trực diện và E8 T2, không phải T3). Tốc độ đóng thật 0,16 m/s (spec) — chậm, giữ khoảng, không phải lao vào.
- Mức: luật cứng (đủ bằng chứng trực tiếp).

**L3 — ONE MAN ONLY (chỉ 1 người press): không bao giờ 2+ người cùng bu vào 1 carrier.**
- Nội dung: tại mỗi thời điểm, tối đa 1 cầu thủ rời khối để press carrier. Người thứ hai (nếu có) chỉ cắt lane thoát (escape lane), không áp sát cùng lúc. Nếu engine sinh ra 2 người cùng áp sát 1 carrier thì đó là hành vi giả định (assumed behaviour), phải ghi nhãn như vậy — vì T5 = 0 đạt chuẩn trong trận này.
- Bằng chứng: T5 = 0 đạt chuẩn / 10 ứng viên đều thất bại hoặc yếu (§1.4); kẹp lâu nhất chỉ ~0,4–0,6s (seg-07 E6) rồi tan. Khớp PR-5 (pressing trap: để hở 1 lane rồi khép — nhưng khép ở đây vẫn là 1 người khép, không phải 2 người kẹp).
- Mức: luật cứng (đủ bằng chứng trực tiếp). Đây là luật sửa trực tiếp lỗi E-1 (engine 19,5% bu vào bóng).

**L4 — SHIFT WITH THE BALL (khối dịch theo bóng): 9–10 người còn lại giữ khối goal-side và dịch ngang theo bóng, không rời vị trí đuổi bóng.**
- Nội dung: khi 1 người press, phần còn lại của đội giữ khối nén goal-side, dịch chuyển ngang/dọc theo bóng như một khối; không ai rời khối để đuổi bóng; cánh xa giữ width (không bó vào giữa).
- Bằng chứng: seg-06 S1–S7 (7 cửa sổ âm tính, press-jump = 0); seg-07 ~491 frame live (press-jump = 0); seg-08 neg5395 (11 frame block giữ nguyên); seg-02 12:00–12:44 (Liverpool giữ khối khi City triển khai). RD-(a) ~3–7 + GK duy trì trong mọi lát cắt rộng.
- Mức: luật cứng (đủ bằng chứng trực tiếp). Đây là luật sửa trực tiếp lỗi E-2 (đồng đội đứng xa + trôi ra).

**L5 — RESET AFTER 5–8s (reset sau 5–8 giây): presser không đoạt được bóng trong ~5–8s thì lùi về shape.**
- Nội dung: mỗi episode pressing có đồng hồ 5–8s; hết giờ mà chưa đoạt bóng → presser lùi về vị trí trong shape, không đuổi tiếp. (Khớp GP-3: burst 5–8s rồi reset — nhưng lưu ý §3.4: GP-3 là counter-press sau mất bóng, còn hành vi reset quan sát được ở đây là sau pressing thất bại trong phase ổn định; hai thứ khớp về thời gian, khác về ngữ cảnh — ghi rõ khi code.)
- Bằng chứng: §1.3 — mọi episode có cửa sổ theo dõi đều reset trong ~5–8s; 0 ca đuổi tiếp quá ~8s.
- Mức: luật cứng về hành vi, số 5–8s là khoảng quan sát (không phải ngưỡng đo chặt — cần tracking để đo chính xác, xem §5).

**L6 — REST DEFENCE TWO NUMBERS (giữ 2 số rest defence): khi đối phương vào final-third, giữ RD-(a) ≥3 + GK goal-side và RD-(b) ≥1 trong lane sút.**
- Nội dung: rest defence đo bằng 2 số (P2-3): (a) số người goal-side, (b) số người trong lane sút/bọc lót. Ngưỡng tối thiểu đề xuất từ dải quan sát: (a) ≥3 + GK, (b) ≥1. Khi (a) <3 hoặc (b) = 0 thì shape đang hở (2 lát seg-01 có (a) 0–1 đều là lát nguy hiểm — dù không dẫn tới bàn trong cửa sổ quan sát).
- Bằng chứng: §2.1 — dải RD-(a) ~3–7 + GK, RD-(b) ~0–3 (phổ biến 1–2). Lưu ý: đây là số PRESENCE, không phải số tại thời điểm sút (RD tại thời điểm sút = BLANK cho cả 7 bàn) — vì vậy L6 là luật presence, không phải luật shot-time; gate shot-time cần tracking (xem §5).
- Mức: luật mềm (ngưỡng từ dải presence, chưa đo chặt tại thời điểm sút).

**L7 — PHASE-CONDITIONAL (pressing khác nhau theo phase):**
- Nội dung: build-up → gần như không press (giữ mid-block, xem §3.1); final-third → T3 + T2 là chủ yếu (§3.2); organised defence → chỉ T1/T2/T3 1 người, giữ khối (§3.3); transition → counter-press trong 5s đầu sau mất bóng CHƯA có bằng chứng live từ trận này (§3.4) — engine không được tự sinh counter-press như hành vi mặc định; nếu sinh thì ghi nhãn assumed behaviour.
- Bằng chứng: §3 toàn bộ.
- Mức: luật khung (phân bổ theo phase đã rõ; counter-press là BLANK chờ đo).

**L8 — NO SWARM GATE (cấm khóa gate bằng số amateur):**
- Nội dung: KHÔNG dùng mốc 1,0% (amateur 10 phút) làm gate cho engine PL. Không có con số PL thay thế trong file này. Gate dạng "% frame hậu vệ bu vào bóng" cho PL chỉ được đặt sau khi có tracking PL thật (§5). Trước lúc đó, kiểm tra bằng luật định tính L1–L5 (đếm episode T5/T6 trong output engine: T6 phải = 0, T5 phải = 0 hoặc gần 0, T1/T2/T3 phải chiếm đa số tuyệt đối).
- Bằng chứng: §4.3.
- Mức: luật cấm (rõ ràng, đủ bằng chứng về nguồn gốc số 1,0%).

---

## 5. Cần thêm gì (để bên System lo)

### 5.1 Tracking 22 cầu thủ cho trận này (hoặc một trận PL khác) — CẦN NHẤT

Video 360p 1fps không đo được những thứ T4 cần nhất. Cần tracking đầy đủ (vị trí từng cầu thủ từng frame + nhãn event) để đo:
- (a) Trigger gây ra pressing là gì (bóng vào vùng nào? receiver quay lưng? first touch lỗi? đối phương mất bao lâu để chạm bóng tiếp theo?) — hiện BLANK cho cả 52 hàng.
- (b) Khoảng cách presser–carrier bằng mét + tốc độ đóng m/s — hiện BLANK toàn bộ.
- (c) Tỉ lệ % frame hậu vệ bu vào bóng theo chuẩn PL (thay cho mốc amateur 1,0%) — hiện không có số PL nào.
- (d) RD-(a)/RD-(b) tại thời điểm sút thật (hiện BLANK cho cả 7 bàn).
- (e) % đứng yên / % di chuyển theo phase (hiện không đo được ở 1fps).
- (f) Tần suất pressing thật (lần/phút) theo chuẩn PL (hiện chỉ có số tracking cũ 16,0 lần/phút, chưa được nghiên cứu này xác minh).
- Nguồn tracking ứng viên (đã ghi trong hệ thống, chưa có quyền/truy cập): SoccerTrack-v2 (chỉ có trận đại học, không phải PL — không thay thế được tracking PL), SoccerNet sn-gamestate / sn-tracking (có weights, cần GPU; theo dõi Long Form GSR 2027 + PCBAS-2026). Quyết định nguồn + quyền truy cập thuộc bên System/ba.

### 5.2 Clip liên tục (không phải 1fps) để phân xử các ứng viên mâu thuẫn (§6)

- Bàn City mới t≈3651 và t≈4282 (seg-06): cần clip liên tục quanh 3640–3670 và 4270–4300 để xác nhận frame sút + scorer (đặc biệt bàn t≈4282, scorer hiện BLANK).
- Bàn Liverpool t≈14:20 (seg-02): cần replay/clip liên tục để xác nhận scorer (hiện HIGH-by-celebration Salah #11) + frame sút.
- T5: clip liên tục quanh seg-04 E5 (41:48–41:51) và seg-02 EP-07 (19:19) để quyết ngưỡng frame (1 vs 2 vs 3 frame).
- Pha phạm lỗi dẫn tới phạt đền t≈4096–4097 (seg-06): ai phạm lỗi, ai bị phạm, có phải handball không.
- Lưu ý: video hiện tại 640×360 — clip liên tục từ cùng nguồn không tăng độ phân giải; nếu cần đọc số áo/tên chắc chắn hơn thì cần nguồn video chất lượng cao hơn (bản quyền phát sóng — thuộc quyền ba quyết).

### 5.3 Một trận PL thứ hai (trận cân bằng, không phải trận một đội kiểm soát)

- **Giới hạn mẫu của nghiên cứu này:** City kiểm soát phần lớn trận (cầm bóng phần lớn thời gian ở seg-01/02/03/06; Liverpool chủ yếu giữ shape). Theo file 87 §7 nhóm 5 (đội thắng đủ số bàn thì chuyển sang control + thủ nhẹ bảo toàn quân số), một đội đang dẫn sâu sẽ press ít hơn — vì vậy **pressing quan sát được trong trận này có thể là cận dưới (lower bound), không phải mức trung bình PL.** Không dùng 26 episode/93 phút làm "chuẩn PL" cho tần suất pressing.
- Cần thêm 1 trận PL mà tỉ số cân bằng lâu (hoặc đội cửa dưới press cao cả trận) để kiểm tra xem T6 = 0 và T5 = 0 có lặp lại không, và để đo pressing khi đội pressing đang thua/cân bằng (không phải đang dẫn sâu).
- Cần thêm 1 trận có đội press cao có tổ chức (kiểu gegenpressing cả trận) để kiểm tra gap 6 (continuous high pressing) — gap này vẫn mở sau nghiên cứu này.

### 5.4 Nguồn tỉ số + đồng hồ chính thức (để phân xử ground truth)

- Để quyết M-LIV/M-1/M-2 (§6), cần nguồn độc lập có tỉ số + phút trận (báo cáo trận đấu chính thức / bản phát sóng có scorebug). Video hiện tại không có scorebug/clock nên không tự phân xử được. Bên System/ba lo nguồn này; nghiên cứu này không tự tra cứu tỉ số thật từ web (ngoài phạm vi video study).

### 5.5 Những gì KHÔNG cần thêm

- Không cần thêm frame 1fps cho trận này (đã đủ 5.628 frame, 1 frame/giây video, 0 thiếu ở seg-06; các đoạn khác không báo thiếu).
- Không cần thêm transcript (nghiên cứu này là phân tích hình ảnh, không dùng lời bình).
- Không cần đo lại các phán quyết pass 3 đã chốt (W4 #22, W5, gesture t≈5110, possession t=3720 BLANK) — đã tái xác minh, giữ nguyên, không có bằng chứng ngược.

---

## 6. Ứng viên mâu thuẫn — chờ ba quyết (KHÔNG tự lật phán quyết cũ)

### M-LIV — Bàn Liverpool t≈14:20 (Salah #11 HIGH-by-celebration) — MÂU THUẪN với ground truth "4 bàn đều của City" và "Liverpool goal NOT OBSERVED"

- Bằng chứng (seg-02 §5): chuỗi 5fps x5_goal845 (t=845–875): Liverpool tấn công cầu môn City; t=850–856 bóng từ giữa sân tiến về final-third, City lùi về goal-side, không ai lao ra press; t=858.4 carrier đỏ (#11 Salah) nhận bóng ở mép vòng cấm với 1 hậu vệ xanh sát bên (x5_068); t≈859.0 hậu vệ xanh xoạc bóng, trượt, nằm sân (x5_071 — EP-03); carrier vượt qua, sút; t≈859.8–860.0 bóng bay về phía cầu môn, GK xanh lá đổ người (x5_076–x5_077); t≈860.0–860.2 bóng trong lưới (x5_077–x5_078; 1fps f0141 t=14:20 bóng trong lưới, góc sau cầu môn). Sau đó: ăn mừng + replay (14:21–14:30), rồi City giao bóng lại → BUILD-UP (14:31–15:23).
- Scorer: Salah #11 — HIGH-by-celebration (ăn mừng rõ ở f0145–f0148), CHƯA frame-proven (frame tiếp xúc sút không tách được rõ ở 5fps).
- Đề nghị ba quyết: (i) công nhận đây là bàn của Liverpool (t≈14:20, scorer Salah #11 HIGH-by-celebration) và cập nhật ground truth, hay (ii) giữ ground truth 4 bàn City và xếp chuỗi 845–875 thành một tình huống khác (cần nêu rõ là tình huống gì), hay (iii) cần thêm clip liên tục/nguồn tỉ số chính thức để phân xử.
- Lưu ý: nếu công nhận M-LIV + M-1 + M-2 thì số bàn đã quan sát trong video là City 6 + Liverpool 1 = 7 bàn; tỉ số chung cuộc vẫn UNKNOWN (video kết thúc t=93:48 giữa cảnh touchline, không đoán full-time).

### M-1 — Bàn City t≈3651–3652 (Haaland #9 HIGH-by-celebration) — MÂU THUẪN với ground truth "4 bàn City"

- Bằng chứng (seg-06 §5.1/§8 M-1): chuỗi 5fps x5_g3653 (t=3638–3668): City tấn công cầu môn Liverpool; t=3648.0–3649.0 carrier #33 bị #2 bám sau lưng (EP-01, T2); t≈3649.4 #33 thoát ra, căng bóng về phía cầu môn, GK vàng lao ra (x5_058); t=3650.0 Haaland #9 trong vòng cấm, GK vàng đổ người (x5_061); bóng không phân giải được trong x5_061–069; t=3652.0 bóng ở gần cột dọc/lưới (x5_071); t≈3653.2 CĐV ăn mừng; t≈3654–3662 Haaland #9 ăn mừng; live rộng trở lại ở đội hình giao bóng lại từ ~3663.
- Vì sao chỉ là ứng viên: frame tiếp xúc sút không tách được rõ; scorer chỉ ở mức HIGH-by-celebration, CHƯA frame-proven.
- Vì sao KHÔNG phải replay của bàn 4 (lập luận của seg-06, ghi lại để ba xét): (a) live rộng 3624–3647 cho thấy open play đang diễn ra sau khi trận đấu trở lại; (b) sau ăn mừng, live rộng trở lại ở đội hình giao bóng lại (~3663) — nếu 3651 chỉ là replay thì bóng phải tiếp tục pha tấn công ở 3638–3647, không phải giao bóng lại; (c) pha bóng dẫn tới bàn (duel #33 vs #2 ở biên) là pha mới, không khớp chuỗi bàn 4 đã xem ở đầu đoạn (ăn mừng/replay 3600–3623).
- Đề nghị ba quyết: (i) công nhận là bàn thứ 5 của City (t≈3651, scorer Haaland #9 HIGH-by-celebration), hay (ii) giữ ground truth 4 bàn và xếp chuỗi 3648–3663 thành replay kéo dài của bàn 4 (nếu chọn (ii) thì phải giải thích được điểm (b) trên), hay (iii) cần thêm clip liên tục để phân xử.
- Lưu ý về nhãn trong seg-06: bảng §3 của seg-06 ghi bàn này là "Bàn City 1" — đó là nhãn cục bộ trong đoạn (bàn thứ nhất trong đoạn), KHÔNG phải bàn số 1 của trận. Trong file tổng hợp này gọi là "bàn City mới t≈3651" để tránh nhầm với bàn 1 ground truth (t≈2286).

### M-2 — Bàn City t≈4282 (scorer BLANK) — MÂU THUẪN với ground truth "4 bàn City"

- Bằng chứng (seg-06 §5.3/§8 M-2): chuỗi 5fps x5_g4283 (t=4268–4298): City tấn công cầu môn Liverpool; t=4278–4282.0 cầu thủ City trong vòng cấm Liverpool, GK vàng trong cầu môn (x5_066–071, bóng không phân giải chắc); t=4282.6 cận cảnh GK xanh lá TRAFFORD #1 ôm các đồng đội City ở sát biển quảng cáo sau cầu môn Liverpool (x5_074); t=4283.0–4287.8 cả nhóm City ôm nhau ăn mừng (#45, #14, #16, #27, #21 đọc được số — x5 s_04); live rộng trở lại từ ~4289; Liverpool giao bóng lại 71:49–71:57.
- Vì sao chỉ là ứng viên: không có frame nào cho thấy bóng trong lưới hay tiếp xúc sút; scorer = BLANK (không có cầu thủ nào ăn mừng riêng lẻ rõ ràng để gán HIGH-by-celebration).
- Vì sao đây là bàn thắng thật chứ không phải ăn mừng cho tình huống khác (lập luận seg-06): chuỗi live liên tục (tấn công → cận cảnh ăn mừng ngay tại cầu môn Liverpool → live rộng trở lại); GK City chạy lên tận cầu môn đối phương để ăn mừng cùng đồng đội (chỉ xảy ra khi đội mình ghi bàn ở cuối sân đó); sau đó Liverpool giao bóng lại.
- Đề nghị ba quyết: (i) công nhận là bàn City (t≈4282, scorer BLANK — cần thêm nguồn để xác định người ghi bàn), hay (ii) giữ ground truth 4 bàn và xếp chuỗi 4268–4292 thành một tình huống khác (cần nêu rõ tình huống đó là gì), hay (iii) cần thêm clip liên tục để phân xử.
- Lưu ý về nhãn trong seg-06: bảng §3 của seg-06 ghi bàn này là "Bàn City 3" — nhãn cục bộ trong đoạn (bàn thứ ba trong đoạn tính cả phạt đền? — thực chất là bàn thứ hai trong đoạn), KHÔNG phải bàn số 3 của trận. Trong file tổng hợp này gọi là "bàn City mới t≈4282".

### M-T5 — Ngưỡng T5 (kẹp 2 người): 1 vs 2 vs 3 frame — CHỜ BA QUYẾT CHUNG

- Vấn đề: P2-4 chốt "T5 = 0 case trong toàn bộ pass 1 + P2-4". Nghiên cứu này có 10 ứng viên T5 (§1.4), không ca nào đạt chuẩn theo mọi ngưỡng đang bàn. Nhưng các ứng viên phân bố theo độ dài kẹp: 3 frame cận (seg-03 E2, seg-04 E5), 2 frame (seg-06 EP-04, seg-08 E2), 1 frame (seg-04 E7, seg-07 E6*, seg-08 E1) — *seg-07 E6 kẹp ~0,4–0,6s theo 5fps, tương đương 2–3 frame 5fps nhưng chỉ 1 frame 1fps. Ba ứng viên còn lại không xếp vào nhóm frame trên: seg-02 EP-07 (5fps, cả hai xoạc trượt, carrier giữ bóng), seg-01 UV-1 (chỉ thấy qua replay), seg-05 yếu (2 frame, không đỏ nào vào <1 thân người).
- Đề nghị ba quyết chung MỘT ngưỡng cho cả 10 ứng viên + các ứng viên cũ: (i) ngưỡng 3 frame cận liên tiếp (cả hai presser đều <~1,5 thân người, carrier xác định) — thì chỉ seg-03 E2 và seg-04 E5 lọt vào (nhưng cả hai đều kẹp THẤT BẠI, và seg-03 E2 còn live/replay chưa phân xử); (ii) ngưỡng 2 frame — thêm seg-06 EP-04, seg-08 E2; (iii) ngưỡng 1 frame — thêm seg-04 E7, seg-07 E6, seg-08 E1 (ngưỡng này quá lỏng, không khuyến nghị — 1 frame không chứng minh được "phối hợp có chủ đích"); hay (iv) giữ T5 = 0 và xếp tất cả 10 ứng viên thành "chưa xếp" (duel 2v1 / tranh chấp, không phải pressing có tổ chức).
- Hệ quả cho engine: dù ba chọn ngưỡng nào, T5 vẫn là hành vi HIẾM và THẤT BẠI trong trận này (0 ca đoạt bóng) — luật L3 (ONE MAN ONLY) không đổi.

### M-T2 — Ngưỡng T2: frame cận vs frame rộng; "sát" là bao nhiêu — CHỜ BA QUYẾT

- Vấn đề 1 (loại frame): P2-4 định nghĩa T2 trên frame cận (chuỗi f2398–f2402). Trong nghiên cứu này: seg-02 EP-06 ghi T2 trên frame rộng (5 frame rộng liên tiếp); seg-06 EP-01 ghi T2 trên frame cận 5fps (khớp đúng chuẩn); seg-06 EP-03 ghi T1 trên frame cận (P2-4 định nghĩa T1 trên frame rộng — chiều ngược lại). Đề nghị ba quyết: có giữ mã T cho episode quan sát trên loại frame khác với định nghĩa gốc không, hay hạ thành ứng viên?
- Vấn đề 2 ("sát" là bao nhiêu): seg-08 E4 đạt 3 frame cận nhưng chỉ 2/3 frame ở ≤1 thân người (frame đầu còn ~1,5 thân người); seg-08 E3 đạt cả 3 frame ≤1 thân người. Đề nghị ba quyết: "sát" yêu cầu cả 3 frame ≤1 thân người, hay 2/3 frame là đủ?
- Hệ quả cho engine: ngưỡng này quyết định cách engine đếm T2 trong output của chính nó (test/validation), không đổi luật L2.

### M-REPLAY — Replay có được tính làm bằng chứng không — CHỜ BA QUYẾT

- Các ca liên quan: (a) seg-01 UV-1 (T5 qua replay s214–s219); (b) seg-03 E2 (T5, live/replay chưa phân xử vì graphic sting ở s1921); (c) seg-04: replay t=47:40–47:49 cho thấy bóng bổng vào vòng cấm, tranh chấp trên không, bóng trong lưới (f0706/f0710) — bằng chứng mới ngoài cửa sổ live của P2-3 cho bàn City 2; (d) seg-05: replay t=53:20–53:39 (GK vàng #25 không giữ được bóng bổng → bóng lỏng lăn về cầu môn → bóng trong lưới, cú chạm cuối BLANK) và replay t=56:51–56:53 (bóng bổng qua đầu GK vàng vào lưới, khớp hồ sơ bàn City 2, KHÔNG phải bàn 3 hay 1) — 2 ứng viên replay cho bàn City 2; (e) seg-04: setup phạt đền bàn City 1 ở 5fps (bóng ở chấm, không tường, GK trên vạch, chạy đà ~38:03.4) — bằng chứng mới cho loại dead-ball, vẫn POST-DEAD-BALL-UNKNOWN.
- Đề nghị ba quyết: (i) replay được tính làm bằng chứng (với điều kiện ghi rõ "qua replay", thời gian thật BLANK), hay (ii) chỉ live mới tính (replay chỉ dùng để gợi ý, không dùng để chốt). Quyết định này ảnh hưởng đồng thời tới: T5 (UV-1, E2), bàn City 2 (có frame bóng trong lưới qua replay — phán quyết "bàn 2 không có shot frame" có còn đứng không), và bàn City 1 (penalty setup — POST-DEAD-BALL-UNKNOWN có đổi không).
- Cho tới khi ba quyết: mọi ca trên giữ nguyên trạng thái ứng viên; phán quyết cũ ("bàn 2 không có shot frame", "bàn 1 POST-DEAD-BALL-UNKNOWN", "T5 = 0") vẫn đứng.

### M-4 — GK City: Trafford #1 vs Mamardashvili #25 — ĐÃ GIẢI QUYẾT Ở MỨC TỔNG HỢP (không cần ba quyết)

- Câu hỏi do seg-06 nêu: frame x5_g4283_074 đọc được "TRAFFORD #1" trên lưng áo GK xanh lá (City), trong khi seg-02 §4 ghi "cận cảnh GK Mamardashvili #25".
- Giải quyết (kiểm chứng chéo 8 file seg): quy ước áo nhất quán cả 8 đoạn (seg-01 §0): **City GK = áo xanh lá; Liverpool GK = áo vàng #25.** Mamardashvili #25 là GK áo vàng — tức GK của Liverpool (đọc được ở seg-01 f0093/f0135/f0392; seg-01 f0391–f0392 "GK vàng #25 bắt bóng"; seg-05 "GK vàng #25 không giữ được bóng bổng"). Trafford #1 là GK áo xanh lá — tức GK của City (seg-06 x5_g4283_074; seg-06 f0505/f0507 phạt đền). **Hai người khác nhau, hai đội khác nhau — KHÔNG phải mâu thuẫn.** Seg-02 §4 ghi "GK Mamardashvili #25" trong khối cutaway (không ghi màu áo trong dòng đó) — đó là GK Liverpool, không phải GK City. Không cần ba quyết; ghi lại ở đây để lần sau không nhầm.
- Lưu ý độ tin cậy: cả hai tên đều là đọc từ lưng áo ở 360p (mức tin cậy THẤP theo quy ước file này) — nhưng màu áo + số áo + đội là nhất quán qua nhiều frame độc lập, nên phân biệt "Trafford #1 = City GK / Mamardashvili #25 = Liverpool GK" được giữ ở mức quan sát.

### Không có mâu thuẫn nào khác

- Không có bằng chứng ngược cho 3 phán quyết pass 3/4 trong đoạn nào: carrier W4 #22 (tên BLANK, presser KHÔNG gán Khusanov); W5 "chạy song song rồi tách ra" (tái xác minh seg-05 t=50:00–50:05, giữ nguyên); gesture t≈5110 là của City (tái xác minh seg-08 f0071, t=85:10, áo xanh nhạt, cả hai tay giơ ở mép dưới-trái frame — giữ nguyên; nhãn cửa sổ W7 vẫn chờ ba quyết).
- Không có bằng chứng ngược cho "peak 1380/2180/4030 không phải cú sút đã chứng minh": peak 4030 rơi vào lát Liverpool final-third sau đá phạt (seg-06 f0432, t=67:11), không có frame sút nào — giữ nguyên. Peak 1380/2180 không nằm trong đoạn nào của nghiên cứu này nên không tái xác minh.
- Possession ở t=3720 vẫn BLANK; switch nằm trong cut 3695–3711.8 nên lý do chuyển phase cũng BLANK (seg-06 §4 tái xác minh, không có bằng chứng ngược).
- Thẻ vàng: seg-02 f0670 (t=23:09) trọng tài giơ thẻ, người nhận UNKNOWN (KHÔNG gán cho #38 theo P2-3); seg-08 t≈90:13–90:15 trọng tài giơ thẻ, người nhận BLANK (ứng viên mạnh: Liverpool #5 "KONATE 5", 12 frame cận ngay sau thẻ — chỉ là ứng viên, không chốt); lỗi dẫn tới thẻ = BLANK cả hai ca.
- Màn hình sân vận động seg-08 f0268–f0269 hiện đồng hồ "84:58" và tỉ số "4–0" — ghi lại dạng text-trong-frame, KHÔNG dùng để đổi ra phút trận hay chốt tỉ số chung cuộc (tỉ số chung cuộc vẫn UNKNOWN; "4–0" trên màn hình là nhất quán với 4 bàn City ground truth nhưng không phải bằng chứng độc lập — màn hình sân không phải dữ liệu trận đấu theo luật của nghiên cứu này).

---

## 7. BLANK tổng + nguồn

### 7.1 BLANK — danh sách chốt (không ghi 0, không bịa)

1. Trigger của mọi episode pressing (52 hàng) = BLANK.
2. Khoảng cách presser–carrier bằng mét = BLANK toàn trận.
3. Tốc độ đóng (m/s) = BLANK toàn trận.
4. RD-(a)/RD-(b) tại thời điểm sút của cả 7 bàn quan sát được = BLANK.
5. Từng đường chuyền: class file 61 = BLANK (bóng không phân giải chắc ở frame rộng; CROSS vẫn chờ quyết theo C1).
6. Flag file 54 cho mọi sự kiện = BLANK (video không cho expectation/xG/xGoT/denominator nào).
7. Tỉ số thật tại mỗi thời điểm, phút trận, vị trí giờ nghỉ, tỉ số chung cuộc = UNKNOWN. Lý do chuyển phase nhóm tỉ số + thời gian = BLANK cho mọi switch.
8. Tốc độ chạy / sprint / walking share = BLANK (1fps/5fps không đo tốc độ).
9. GK dive/save: không gọi dive/save thành fact ở mức 1fps/5fps cho bất cứ tình huống nào (chỉ ghi tư thế: đứng → đổ người/nằm → đứng). Riêng phạt đền t≈4105: ghi "GK đổ đúng hướng nhưng bóng ngoài khung thành" (không gọi là cứu thua).
10. Counter-press trong 5s đầu sau mất bóng (CP-2/CP-3): không có episode nào được ghi — BLANK (không phải "không tồn tại").
11. Cover shadow chặn đường chuyền xuyên tuyến cụ thể: không episode nào đo được — BLANK.
12. Switch-play SW-1 hoàn chỉnh, rest defence 3-2-5 (RD-5) hoàn chỉnh, pin cụ thể 1 tiền đạo ghim 1 hậu vệ: không quan sát được — BLANK.
13. Scorer bàn City mới t≈4282 = BLANK; scorer bàn Liverpool t≈14:20 và bàn City mới t≈3651 ở mức HIGH-by-celebration, CHƯA frame-proven.
14. Người nhận thẻ vàng (t=23:09 và t≈90:13–90:15) = BLANK; lỗi dẫn tới thẻ = BLANK.
15. Người bị phạm + người phạm lỗi ở pha phạt đền t≈4096–4097 = CHƯA XÁC NHẬN; người đá quả đá phạt trực tiếp t≈4025–4028 = CHƯA XÁC NHẬN; loại đá ở tình huống cố định t≈4140–4143 = CHƯA PHÂN XỬ; quả đá + kết quả phạt góc Liverpool t≈4298–4303 = CHƯA XÁC NHẬN.

### 7.2 Nguồn

- File đoạn: `cycles/cycle-city-liv-pressing-deep-2026-11-14/segments/seg-01.md` (128 dòng), `seg-02.md` (194 dòng), `seg-03.md` (190 dòng), `seg-04.md` (181 dòng), `seg-05.md` (196 dòng), `seg-06.md` (238 dòng), `seg-07.md` (196 dòng), `seg-08.md` (177 dòng). Frame: `segments/frames-01/` … `frames-08/` (1fps, 5.628 frame) + clip 5fps (xem từng file seg).
- Tài liệu đối chiếu: `modern-football/55-phase-shapes.md`, `modern-football/87-phase-state-law.md`, `modern-football/86-pattern-index.md` (mục G + pattern GP-3/CP-2/CP-3/PR-5/PR-7/RD-1/RD-5/SW-1), `modern-football/off-ball-movement-around-carrier-spec.md` §1.4/§4, `cycles/cycle-city-liv-pass2-2026-11-03/tactics/tactics-pass2-P2-4.md`, `cycles/cycle-city-liv-pass2-2026-11-03/tactics/tactics-pass2-P2-3.md`.
- Trạng thái file này: PROVISIONAL, ☐ Not done, chưa LAP-10X, chưa audit theo vòng, chưa QC độc lập, không ghi `green_bug_free`. Mọi pattern/luật trong file đều ở mức giả thuyết có bằng chứng frame, chờ ba duyệt (§6) và chờ tracking (§5) trước khi đưa vào engine.
