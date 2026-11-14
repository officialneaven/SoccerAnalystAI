# VIDEO STUDY — Man City v Liverpool, FA Cup QF 2025-26 (xem lại toàn trận)

**Trạng thái:** ☐ Not done (nghiên cứu xem video — không phải deliverable code; chưa LAP-10X, chưa QC độc lập)
**Ngày:** 2026-11-14. **Người xem:** agent video-study (xem từng frame, ghi tay).
**Lệnh:** ba (10:20 14/11) — xem lại video thật full match đã có trên disk, vì lần check trước (5 frame, 3 dùng được) quá mỏng; ba sửa lại: **pressing Ngoại Hạng rất sát và gắt, VÀ khối đội hình duy trì rất ổn.**

## 1. File + phương pháp

- **File:** `~/workspace/SoccerAnalystAI/videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4`
- **ffprobe:** 501.988.921 B (~502 MB), 640×360, h264, 25 fps, **5628,05 s (~93,8 phút)**, audio aac. Tồn tại, đọc được.
- **Mẫu đều:** 47 điểm, mỗi 120 s (t=0, 120, …, 5520) — trích bằng `ffmpeg -vf fps=1/120` (không `-ss`, timestamp CHÍNH XÁC), lưu `video-study-cityliv/frames/u_01.jpg … u_47.jpg`. **Đã mở và xem hết 47 frame.**
- **Frame phụ:** ~25 frame quanh các bàn thắng + các cụm crowd-noise peak (từ bộ frame 1 fps của cycle song song `cycle-city-liv-pressing-deep-2026-11-14/segments/frames-0X/` — cùng file video; **xem trực tiếp từng frame, không lấy kết luận của người khác**). Ghi chú xem chi tiết: `video-study-cityliv/NOTES-viewing.md`.
- **Đếm press:** số cầu thủ trong ~5 m / ~10 m quanh bóng, ước lượng bằng mắt từ frame rộng. City = xanh nhạt, Liverpool = đỏ.
- **Tổng cộng đã xem: 47 frame mẫu đều + 49 frame phụ = 96 frame.** Không frame nào được tính mà chưa mở.

### Kết quả đếm mẫu đều (47 điểm)

| Loại | Số frame |
|---|---|
| Dùng được, open play (rộng) | **37** |
| Set piece (phạt góc u_35) | 1 |
| Không dùng được (close-up / ăn mừng / coach / bench / replay overlay) | 9 |

**Trong 37 frame open play dùng được:**
- **0/37 frame có 5+ cầu thủ cùng đội trong ~5 m quanh bóng. 0/37 trong ~10 m.**
- Press điển hình: **1 người trong ~5 m, 2–3 người trong ~10 m.** Chặt nhất trong mẫu chính xác: **2 người trong ~5 m** (u_10, t=1080). Chặt nhất toàn bộ (kể cả frame phụ, t≈): 2–3 trong ~5 m, 4–5 trong ~10 m (f08-0241, t≈5280).
- Mọi frame final-third (12 frame) đều có đội phòng ngự dàn goal-side thành line/block + thủ môn; hàng công cao + rộng + có chiều sâu.

### Bàn thắng (ground truth — cycle pressing-deep song song, WORKER-BRIEF.md)

**4 bàn, đều của City, ở video t≈2286, 2806, 3155, 3586.** Scorer HIGH-by-celebration: Haaland (bàn 1, 2, 4), #42 Semenyo (bàn 3). Tự kiểm chứng bằng frame chính xác của con: u_20 (t=2280, Haaland ăn mừng) ~ bàn 1; u_31 (t=3600, Haaland #9 ôm đồng đội) ~ bàn 4; u_25 (t=2880, open play) sau bàn 2; peak-t2830/2840 (công việc trước: ăn mừng → Liverpool cầm bóng sân nhà) sau bàn 2.
Các cụm crowd-noise peak còn lại đã phân loại (xem §4): 1020–1120 = cơ hội của Cherki (không phải bàn); 1380 = City tấn công/cơ hội; 1880 = cú sút của Semenyo (bảng hiện "shot speed: 38mph"); 2090 = cơ hội lớn, replay ~2160; 2270–2340 = BÀN 1; 3140–3180 = BÀN 3; 3700 = đuôi tiếng ồn sau bàn 4; 4030 = Liverpool tấn công/cơ hội.

## 2. Bảng scene (mẫu đều 47 điểm — t = GIÂY VIDEO, xem §5 về giờ trận)

| Frame | t | Dùng? | Vùng bóng / phase | Press ≤5m / ≤10m | Ghi chú |
|---|---|---|---|---|---|
| u_01 | 0 | CÓ | Giữa sân, City cầm bóng | 1 / 2 | Hai đội dàn rộng, không cụm. |
| u_02 | 120 | CÓ | City tấn công khung Liverpool | 1 / 3 | Liverpool block goal-side dạng vòng cung — nhiều người trong vòng cấm nhưng xếp thành block, KHÔNG phải nút thắt trên bóng. |
| u_03 | 240 | CÓ | Giữa sân, Liverpool cầm bóng | 1 / 2 | Hai đội dàn rộng, không hội tụ về bóng. |
| u_04 | 360 | CÓ | Vòng tròn giữa, Liverpool cầm bóng | 1 / 2 | City 2 trái/2 giữa/2 phải giữ slot. |
| u_05 | 480 | CÓ | Giữa sân trái, City cầm bóng, 1 Liverpool áp | 1 / 2 | Press = đấu 1v1, còn lại giữ shape. |
| u_06 | 600 | KHÔNG | Close-up 1 cầu thủ Liverpool | — | Không thấy sân. |
| u_07 | 720 | CÓ | Liverpool tấn công khung City, bóng ở vòng cấm | 2 / 4 | Liverpool dàn quanh vòng cấm (trái/giữa/phải); City goal-side thành line + GK. |
| u_08 | 840 | CÓ | Đấu tay đôi ở biên trái | 1 / 2 | Đấu 1v1, hai đội giữ slot. |
| u_09 | 960 | CÓ | Giữa sân, Liverpool cầm bóng | 1 / 2 | Dàn rộng, không cụm. |
| u_10 | 1080 | CÓ | Vòng tròn giữa, Liverpool cầm bóng, **2 City áp** | **2 / 3–4** | **Press chặt nhất trong mẫu chính xác.** Còn lại hai đội vẫn dàn rộng giữ shape. |
| u_11 | 1200 | CÓ | Giữa sân, City cầm bóng | 1 / 2 | Đấu 1v1, giữ slot. |
| u_12 | 1320 | CÓ | City tấn công biên trái | 1 / 2 | City 3–4 người trái-giữa thành hình chuyền LỎNG (cách nhau 5–10 m, không phải nút thắt). |
| u_13 | 1440 | CÓ | Vòng tròn giữa, City cầm bóng | 1 / 2 | Shape giữa sân mẫu mực: hai đội giữ slot khắp chiều rộng. |
| u_14 | 1560 | CÓ | Liverpool tấn công khung City (nhìn từ sau gôn) | 1–2 / 3 | City goal-side giữa bóng và gôn + GK; Liverpool dàn rộng. |
| u_15 | 1680 | CÓ | Giữa sân, City cầm bóng | 1 / 2 | Đấu 1v1, giữ slot. |
| u_16 | 1800 | CÓ | Giữa sân dưới, City cầm bóng, đấu 1v1 chặt | 1–2 / 2–3 | Press 1v1 chặt; còn lại dàn rộng. |
| u_17 | 1920 | CÓ | Giữa sân, City cầm bóng | 1 / 2 | Dàn rộng, đấu 1v1. |
| u_18 | 2040 | CÓ | City tấn công phải, Liverpool goal-side | 1 / 2 | Block Liverpool giữ shape. |
| u_19 | 2160 | KHÔNG | Goalmouth + replay overlay (2 lớp hình chồng) | — | Cơ hội + replay, không đọc được spacing. Peak 2090 = cơ hội lớn, replay ~2160. |
| u_20 | 2280 | KHÔNG | Ăn mừng close-up (Haaland, tay dang) | — | **BÀN 1 (t≈2286, Haaland).** |
| u_21 | 2400 | CÓ | Vòng tròn giữa, City cầm bóng | 1 / 2 | Dàn rộng, đấu 1v1. |
| u_22 | 2520 | CÓ | City tấn công khung Liverpool, bóng ở vòng cấm | 1–2 / 3 | Liverpool block goal-side (2 trái/2 giữa/2 phải); City dàn rộng. |
| u_23 | 2640 | CÓ | City tấn công, bóng gần vòng cấm | 1–2 / 3 | Liverpool goal-side; City dàn rộng. |
| u_24 | 2760 | KHÔNG | Ăn mừng close-up (Haaland ôm đồng đội) | — | Ăn mừng ~46 s TRƯỚC bàn 2 (t≈2806) — khả năng cao là replay bàn 1 chiếu lại trong lúc bóng chết (không phải bàn thứ 5; ground truth = 4 bàn). Ghi là câu hỏi mở, không tính. |
| u_25 | 2880 | CÓ | Giữa sân, Liverpool cầm bóng | 1 / 2 | Open play ~74 s sau bàn 2. |
| u_26 | 3000 | CÓ | Vòng tròn giữa, City cầm bóng | 1 / 2 | Dàn rộng, đấu 1v1. |
| u_27 | 3120 | KHÔNG | Close-up cầu thủ City (tóc dreadlocks, đang chạy/phản ứng) | — | Trong cửa sổ bàn 3 (t≈3155, scorer #42 Semenyo theo ground truth). Vẫn ảnh hay ăn mừng live — không xác định được từ 1 frame tĩnh. |
| u_28 | 3240 | CÓ | City tấn công khung Liverpool | 1–2 / 3 | Liverpool block goal-side; City dàn rộng. |
| u_29 | 3360 | KHÔNG | Close-up thủ môn Liverpool #1 (xanh lá, từ sau) | — | Sau 1 pha cứu thua / bóng chết. |
| u_30 | 3480 | CÓ | Giữa sân, đấu tay đôi | 1–2 / 3 | Dàn rộng, press cục bộ. |
| u_31 | 3600 | KHÔNG | Ăn mừng (Haaland #9 ôm đồng đội, CĐV hò reo) | — | **BÀN 4 (t≈3586) — ăn mừng ~14 s sau.** |
| u_32 | 3720 | CÓ | Liverpool tấn công sau giao bóng bàn 4 | 1 / 2 | Liverpool dàn rộng (progression); City block goal-side. Khớp luật restart → BUILD-UP. |
| u_33 | 3840 | KHÔNG | Close-up cầu thủ City nói chuyện với trọng tài | — | Bóng chết (tranh cãi sau lỗi). |
| u_34 | 3960 | KHÔNG | Close-up Salah (Liverpool) | — | Bóng chết. |
| u_35 | 4080 | SET PIECE | Phạt góc City ở khung Liverpool | — | Nhiều người trong vòng cấm nhưng xếp theo cặp kèm / zone, không phải 1 nút thắt trên bóng. |
| u_36 | 4200 | CÓ | Giữa sân, Liverpool cầm bóng | 1–2 / 3 | Dàn rộng, press cục bộ. |
| u_37 | 4320 | CÓ | Liverpool tấn công khung City | 1–2 / 3 | City block goal-side + GK; Liverpool dàn rộng. (Cặp với frame chặt f07-4320: 2 Liverpool kẹp 1 City carrier ở biên + block phía sau.) |
| u_38 | 4440 | CÓ | Giữa sân, đấu tay đôi | 1–2 / 3 | Dàn rộng, press cục bộ. |
| u_39 | 4560 | CÓ | Phản công nhanh, chỉ ~6 người trong khung hình | 1 / 2 | Cầu thủ kéo giãn có chiều sâu, không phải nút thắt. |
| u_40 | 4680 | CÓ | Giữa sân trái, Liverpool cầm bóng | 1–2 / 3 | Dàn rộng, press cục bộ. |
| u_41 | 4800 | CÓ | Liverpool tấn công khung City, bóng ở góc phải | 1–2 / 3 | City block goal-side + GK; Liverpool dàn rộng. |
| u_42 | 4920 | CÓ | Giữa sân, Liverpool cầm bóng | 1–2 / 3 | Dàn rộng, press cục bộ. |
| u_43 | 5040 | CÓ | Giữa sân, City cầm bóng | 1–2 / 3 | Dàn rộng, press cục bộ. |
| u_44 | 5160 | CÓ | Liverpool triển khai từ sân nhà, bóng dưới-trái | **0–1 / 1** | **Press LỎNG nhất:** City gần nhất cách carrier ~10–15 m — đội thủ giữ shape, cho carrier cầm bóng. Press là lựa chọn, không phải phản xạ. |
| u_45 | 5280 | CÓ | Giữa sân trái, Liverpool cầm bóng | 1–2 / 3 | Dàn rộng, press cục bộ. |
| u_46 | 5400 | CÓ | Giữa sân, City cầm bóng | 1–2 / 3 | Dàn rộng, press cục bộ. |
| u_47 | 5520 | CÓ | Liverpool tấn công khung City (frame cuối video) | 1–2 / 3 | City block goal-side + GK; Liverpool dàn rộng. Block vẫn giữ tới cuối. |

## 3. Trả lời ba

### (a) Pressing có thật sự sát và gắt không? — CÓ, nhưng gắt = đấu tay đôi sát rạt + 2 người kẹp, không phải cả đội ùa lên

- **Sát:** trong hầu hết frame, presser gần nhất đứng **sát rạt carrier (1–3 m), thân kề thân** — u_16 (t=1800, đấu 1v1 chặt ở biên), f04-481 (close-up pha tắc bóng của van Dijk #4 với 1 City), f07-4320 (2 Liverpool kẹp 1 City carrier ở biên, 1 tắc từ sau + #17 ập tới). Presser không đứng nhìn từ xa — lao vào ngay.
- **Gắt (2 người):** khi có trigger (carrier quay lưng về gôn nhà / kẹt ở biên / ở giữa sân đối mặt), người thứ hai **cắt đường thoát** chứ không lao vào cùng 1 điểm — u_10 (t=1080, 2 City áp carrier Liverpool ở vòng tròn giữa, còn lại giữ nguyên shape), f07-4320 (t≈4320, 2 Liverpool kẹp carrier City ở biên).
- **Nhưng số lượng có trần:** trong 37 frame open play, **không frame nào có quá 2 người trong ~5 m quanh bóng**; tối đa toàn bộ (kể cả frame phụ) là 2–3 người (f08-0241, t≈5280, ở vòng cấm — 2–3 trong 5 m, 4–5 trong 10 m, vẫn xếp thành line/vòng cung chứ không phải nút thắt). Đội thủ **không bao giờ gửi 5 người lên bóng**.
- **Press không phải lúc nào cũng bật:** u_44 (t=5160) — Liverpool triển khai từ sân nhà, City gần nhất cách ~10–15 m, cả đội giữ nguyên block. Không trigger → không press. Đúng luật "giữ shape là mặc định, pressing là ngoại lệ".
- **Sau 5–8 s không lấy được bóng thì sao?** Frame tĩnh cách nhau 2 phút không quay trực tiếp được chuỗi 5–8 s — con nói thẳng giới hạn này. Bằng chứng gián tiếp mạnh: **mọi frame settled sau 1 pha press đều cho thấy block nguyên vẹn** — ví dụ u_10 (2 người press ở t=1080) → u_11 (t=1200, 2 phút sau: giữa sân dàn rộng, đấu 1v1); f07-4320 (2 người kẹp ở t≈4320) → u_38 (t=4440: giữa sân dàn rộng). Không frame nào cho thấy đội press hụt rồi cả đội kẹt ở trên, không ai về. Press hụt → **tái lập block, không đuổi tiếp**.

### (b) Khối đội hình có thật sự duy trì khi pressing gắt không? — CÓ. Cái giữ nó là 3 thứ, thấy rõ trong mọi frame final-third

1. **Rest defence không bao giờ lên bóng:** trong mọi frame tấn công (u_02, u_07, u_14, u_22, u_23, u_28, u_37, u_41, u_47), phía sau luôn có **2 CB + pivot/DM goal-side, đứng tách nhau** (không bao giờ chồng lên 1 điểm), cộng thủ môn. Khi City tấn công, Liverpool giữ line; khi Liverpool tấn công, City giữ line. Không frame nào thiếu rest defence.
2. **Cánh xa giữ chiều rộng:** winger xa bóng luôn đứng rộng để chờ chuyển cánh — thấy rõ ở u_02 (t=120), u_07 (t=720), u_22 (t=2520), u_28 (t=3240), u_37 (t=4320), u_41 (t=4800), u_47 (t=5520). Không ai từ cánh xa chạy vào giữa để "giúp" press.
3. **Đội thủ luôn goal-side:** mọi cầu thủ phòng ngự đứng **giữa bóng và gôn nhà**, xếp thành line/vòng cung — kể cả khi bị ép sâu (u_02, u_07) và kể cả ở phạt góc (u_35: nhiều người trong vòng cấm nhưng theo cặp kèm/zone, không phải 1 nút thắt).
- **Hàng công cũng có kỷ luật ngược:** khi tấn công, front line đứng **cao + rộng + có chiều sâu** (tiền đạo + 2 cánh ở độ cao khác nhau, không bao giờ phẳng, không bao giờ dồn về bóng) — u_22 (t=2520), u_28 (t=3240), u_37 (t=4320), u_47 (t=5520). Cả đội **dịch chuyển theo bóng** (block shift), không đứng yên xem bóng đi (u_13 t=1440, u_21 t=2400, u_30 t=3480, u_43 t=5040: đồng đội carrier luôn ở cự ly chuyền 5–15 m, tạo tam giác).

## 4. So với engine (timeline live seed 8 + T3 MEASURE-LINE-HOLD.md + đo carrier thật 14/11)

Engine hiện tại: defenders 5+ trong 10 m ở **19,5%** frame settled (thật 1,0%); teammates drift ra xa **+2,4 m** sau 3 s (thật ~0 m); front line đứng **45–50%** ở organised attack; LDM—RDM vỡ 401 lần/trận; 5+ cầu thủ bu quanh bóng ở 5,2% frame.

1. **Engine gửi 5 hậu vệ lên bóng; video gửi tối đa 2.** Bằng chứng: u_10 (t=1080) — press chặt nhất trong mẫu chính xác: 2 City áp carrier Liverpool ở vòng tròn giữa, 8 cầu thủ còn lại của City giữ nguyên vị trí dàn rộng. Engine ở cùng tình huống sẽ có 5 hậu vệ trong 10 m (19,5% frame settled). **Fix = trigger gate + contain (L7), không phải tăng lực kéo line.**
2. **Engine: đồng đội drift ra xa bóng (+2,4 m/3 s), 49,9% đứng >30 m. Video: đồng đội dịch THEO bóng, ở cự ly chuyền.** Bằng chứng: u_44 (t=5160) — Liverpool triển khai, đồng đội carrier ở 5–15 m tạo tam giác, cả block dịch sang phía bóng; u_13 (t=1440) — giữa sân dàn đều, không ai đứng >30 m xem bóng. Engine đứng yên xem bóng đi; video **shift cả khối theo bóng**.
3. **Engine: front line đứng 45–50% khi tấn công. Video: front line cao + rộng + có chiều sâu, không bao giờ phẳng.** Bằng chứng: u_28 (t=3240) và u_47 (t=5520) — tiền đạo + 2 cánh ở 3 độ cao khác nhau, ghim hàng thủ đối phương; không ai đứng xem, không ai dồn về bóng.
4. **Engine: 2 pivot sụp thành 1 đường thẳng, cách nhau 0,5 m (T3). Video: rest-defence box phẳng 4 người (2 CB + 2 pivot) tách nhau, không bao giờ chồng điểm.** Bằng chứng: u_02 (t=120) và u_41 (t=4800) — 2 pivot đứng tách 2 bên trung tâm, goal-side, trong khi đội nhà tấn công. LDM—RDM vỡ 401 lần/trận trong engine; trong video không frame nào thấy 2 pivot chồng lên nhau.
5. **Engine: 5 người bu quanh bóng ở 5,2% frame (knot ở t=0:47 live). Video: chỗ đông nhất là PHẠT GÓC — và ngay cả đó cũng không phải nút thắt.** Bằng chứng: u_35 (t=4080, phạt góc) — nhiều người trong vòng cấm nhưng xếp theo cặp kèm/zone, mỗi người 1 nhiệm vụ; open play không frame nào có >2 người trong 5 m. **Knot của engine là lỗi intent (cả đội chạy về bóng), không phải lỗi vẽ.**

## 5. Caveat (đọc trước khi dùng số này làm gate)

- **MỘT trận duy nhất** (Man City–Liverpool, FA Cup QF 2025-26, sân Etihad; 4 bàn, đều của City — không phát hiện bàn nào của Liverpool trong các cụm peak đã phân loại, tỉ số suy ra 4–0). Mô tả những gì đã thấy; **không khái quát thành "mọi trận Ngoại Hạng đều thế"**. Cần cửa sổ thứ hai (hiệp 2 / trận khác) trước khi khóa gate nào.
- **t = GIÂY VIDEO, không phải phút trận.** File 5628 s cho trận ~90 phút: bản cut đã lược dead time/halftime nên video-time ≠ match-clock. Giờ trận thật là BLANK (không đọc được score bug ở 640×360).
- **Press count là ước lượng bằng mắt** từ frame 640×360 (sai số ~±1 người ở ngưỡng 5 m / 10 m). Không phải đo từ tracking. Nhưng kết luận "không bao giờ 5+" không phụ thuộc sai số ±1: khoảng cách từ tối đa quan sát được (2–3) tới 5 là quá xa.
- **Frame tĩnh cách 2 phút không quay được chuỗi 5–8 s sau 1 pha press.** Kết luận về "press hụt → tái lập block" là suy từ các frame settled liên tiếp, không phải từ 1 chuỗi liên tục. Muốn chứng minh trực tiếp cần mẫu dày 1 fps quanh 1 pha press (bộ frame 1 fps của cycle pressing-deep đã có sẵn).
- **Frame X chưa giải quyết:** 1 frame (trọng tài close-up + cầu thủ City ăn mừng phía sau) xuất hiện dưới 2 tên file khác nhau — frames-04/f0011 (≈2170) và frames-05/f2880 (≈2880) — giống nhau từng pixel (mean abs diff 0,08/255). Frame chính xác u_25 (t=2880) = open play, nên nhãn f05-2880 là SAI. Thời gian thật của frame X chưa xác định — **không dùng frame này làm bằng chứng cho bất kỳ bàn thắng nào**.
- **Frame -ss có offset:** các frame phụ trích bằng `-ss` lệch tới ~15 s so với tên file (đủ đổi phase: f03-361 ≠ u_16 ở t=1800; f05-3240 ≠ u_28 ở t=3240). Thời gian của frame phụ ghi là t≈. Mẫu đều u_ (fps filter, không -ss) là chính xác và là cơ sở cho mọi con số trong báo cáo này.
- **Bàn thắng:** thời gian + scorer lấy từ ground truth của cycle pressing-deep song song (WORKER-BRIEF.md: 4 bàn City t≈2286/2806/3155/3586; Haaland bàn 1/2/4, #42 Semenyo bàn 3 — HIGH-by-celebration, chưa frame-proven). Con tự kiểm chứng bàn 1 (u_20) và bàn 4 (u_31); bàn 2 qua peak-t2830/2840 + u_25; bàn 3 qua frame ăn mừng ~3120–3155. u_24 (ăn mừng ở t=2760, trước bàn 2) nhiều khả năng là replay bàn 1 trong lúc bóng chết — ghi là câu hỏi mở, không tính là bàn thứ 5.

## 6. Evidence

- Báo cáo này: `cycles/cycle-line-hold-2026-11-13/VIDEO-STUDY-CITYLIV.md`
- Ghi chú xem từng frame: `cycles/cycle-line-hold-2026-11-13/video-study-cityliv/NOTES-viewing.md`
- Contact sheet 8 frame chính: `cycles/cycle-line-hold-2026-11-13/video-study-cityliv/contact-sheet-key-frames.jpg` (u_02 block, u_10 press chặt nhất, u_13 giữa sân, u_20 bàn 1, u_31 bàn 4, u_35 phạt góc, u_44 press lỏng, f08-0241 press chặt nhất toàn bộ)
- Frame mẫu đều: `video-study-cityliv/frames/u_01.jpg … u_47.jpg` (47 frame, fps=1/120, chính xác)
- Frame phụ: `cycles/cycle-city-liv-pressing-deep-2026-11-14/segments/frames-0X/` (bộ 1 fps của cycle song song) + `videos/learning-city-liv/peaks/` (frame crowd-noise peak, công việc trước) + `segments/frames-04/g1-5fps/` (cửa sổ 5 fps quanh bàn 1)
- Video gốc: `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (502 MB, 5628 s, ffprobe đã xác minh)
