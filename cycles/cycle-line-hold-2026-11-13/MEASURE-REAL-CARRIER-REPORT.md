# ĐO: Khi 1 cầu thủ có bóng, đồng đội THẬT có di chuyển như đồng đội ENGINE không?

- **Câu hỏi của ba (2026-11-14 10:02):** "Xem trận đấu thật để biết khi 1 cầu thủ có bóng thì đồng đội có di chuyển như cái cách con làm engine?"
- **Ngày đo:** 2026-11-14. Người đo: MEASURER (subagent). Chỉ đo, không sửa engine, không kết luận Done.
- **File đo:** `measure-real-carrier.py`, `measure-real-carrier-extra.py`, `MEASURE-REAL-CARRIER.json`, `MEASURE-REAL-CARRIER-EXTRA.json`, `measure-real-carrier.log` (cùng thư mục này). Ảnh video: `cityliv-600.jpg`, `cityliv-1800.jpg`, `cityliv-2700.jpg`.

## §0. Verdict — KHÔNG giống, nhưng khác theo hướng NGƯỢC với ấn tượng đầu tiên

| Mặt | Trận thật | Engine (live T2) | Kết luận |
|---|---|---|---|
| Đồng đội của carrier có bu vào bóng không? | Không. Trong settled play, 0,0% frame có 5+ đồng đội trong 10 m quanh bóng | Cũng không: 0,6% — gần như bằng thật | **Đồng đội KHÔNG phải vấn đề.** Engine KHÔNG kéo đồng đội về bóng |
| Đồng đội đứng cách bóng bao xa? | Trung bình ~25 m, trung vị 24,1 m; 33% đồng đội ở >30 m | Trung bình ~30–36 m, trung vị 29,9 m; **50% đồng đội ở >30 m** | **Khối engine GIÃN hơn, lỏng hơn** — đồng đội đứng xa bóng hơn thật ~6 m |
| Sau khi nhận bóng 3 s, đồng đội làm gì? | Giữ gần như nguyên (~−1 m), đóng vào 49–52% | **Trôi RA XA (+2,4 m trong settled)**, chỉ đóng vào 35%; giãn ra 59% | Đồng đội engine không bám theo bóng — đứng yên trong khi bóng đi xa |
| Hậu vệ đối phương có bu vào bóng không? | Gần như không trong settled: 5+ hậu vệ trong 10 m chỉ **1,0%** frame — thực chất là **1 episode duy nhất 0,76 s** cả 10 phút | **19,5%** frame settled — **92 episode, dài nhất 16 s** | **ĐÂY LÀ LỖI.** Hậu vệ engine bu vào bóng gấp ~20 lần thật |
| Hậu vệ đóng vào bóng nhanh cỡ nào (3 s sau nhận bóng)? | −1,0 m; đóng vào 53% | **−3,4 m; đóng vào 59%** | Hậu vệ engine lao vào nhanh + mạnh hơn hẳn |
| Quãng đường hậu vệ trong bán kính press | **14,8%** (DIAG-PRESS-GSR, 25 fps) | **68%** (đo lại trên timeline live, 1 Hz — xem caveat) | Cùng hướng: hậu vệ engine sống trong bán kính press |

**Đọc verdict đúng cách.** Ảnh F-A7 (9 cầu thủ 1 nút ở t=0:47) và frame t=2706 (5 cầu thủ MU chồng lên 1 điểm) nhìn qua tưởng là "đồng đội bu vào bóng". Đo ra thì ngược lại: **5 người chồng lên nhau ở t=2706 là 5 HẬU VỆ MU bu vào Saka (carrier của Arsenal), 4 người trong đó cách bóng chưa tới 2 m** — không phải đồng đội của người có bóng. Hai lỗi cùng tồn tại, cùng một gốc (thiếu awareness về slot): **đồng đội thì đứng xa + trôi ra (khối lỏng lẻo), hậu vệ thì lao vào không có trigger (bu bóng)**. Sửa T4 vì thế không phải "ngăn đồng đội chạy về bóng" — họ vốn đã không chạy về bóng — mà là **(a) gắn cổng trigger + tư thế contain cho hậu vệ, (b) kéo đồng đội về lại khoảng cách thật (trung bình ~25 m, trung vị ~24 m)**.

## §1. Phương pháp (ghi trước khi đo — theo file bên Chiến thuật)

Nguồn phương pháp: `modern-football/spacing-vs-ball-crowding-t4.md` (238 dòng, PROVISIONAL, chưa LAP-10X/QC). Áp dụng đầy đủ, không đổi câu hỏi gốc.

- **Bán kính:** r ∈ {5, 8, 10, 15} m. X chốt do phép đo quyết định, không khóa trước.
- **Hai cửa sổ, không gộp:** (a) burst counter-press = 0–8 s sau lần đổi quyền giữ bóng gần nhất (tỉ lệ cao ở đây là HỢP LỆ); (b) settled play = >8 s sau lần đổi quyền (tỉ lệ cao ở đây là LỖI bu bóng).
- **Chỉ open play:** loại 5 s sau mỗi set piece (BAS FREE KICK / THROW IN / GOAL / OUT; engine free_kick / throw_in / goal_kick / corner), loại ±10 s quanh kickoff, loại goalmouth scramble (bóng trong 16,5 m tính từ vạch cầu môn VÀ không có carrier = bóng lỏng trong vòng cấm). Lưu ý: vì loại 5 s sau restart, các lần đổi quyền theo sau restart chỉ đóng góp 5–8 s vào cửa sổ (a); đổi quyền trong open play đóng góp đủ 0–8 s.
- **Carrier thật:** máy carrier v2 từ `measure_press_gsr.py` (sticky K=6 frame, BAS-anchored — xem DIAG-PRESS-GSR §3.1 vì sao v1 nearest-thô flicker và bị loại). Carrier engine: cầu thủ gần bóng nhất ≤2,5 m; receipt = carrier đổi người VÀ giữ ≥2 s.
- **Receipt (điểm nhận bóng):** bắt đầu một đoạn carrier (thật: đoạn ≥1 s; engine: giữ ≥2 s), trong open play, còn đủ 3 s dữ liệu phía sau. Đo 10 đồng đội ngoài sân của carrier (trừ carrier, trừ GK): khoảng cách tới bóng tại t+0/+1/+2/+3 s, số người trong r tại mỗi mốc, hướng di chuyển trong 3 s (đóng vào nếu d(3)−d(0) < −1 m; giãn ra nếu > +1 m; còn lại là giữ).
- **Frame-share:** mọi frame có bóng + có carrier + open play: đếm số cầu thủ mỗi đội trong r quanh bóng; chia theo cửa sổ (a)/(b) và theo vai (đội giữ bóng / đội phòng ngự).
- **KHÔNG có mốc trận thật cho metric này trong kho kiến thức (BLANK) — phép đo này CHÍNH LÀ mốc.** Kỳ vọng định tính của bên Chiến thuật ("thấp, một chữ số phần trăm trong settled play") là kỳ vọng, KHÔNG khóa làm gate. Kết quả đo ra: thật đúng là một chữ số thấp (1,0% ở 10 m), nhưng đó là số đo, không phải số chốt trước.

## §2. Mẫu đo (nói rõ, không giấu)

| | Trận thật | Engine |
|---|---|---|
| Nguồn | SoccerTrack 117093 hiệp 1, frame 1500–16500 = phút 1:00–11:00 (10 phút, 15.001 frame @25 fps) | Timeline live T2, seed 8, MU 0–1 Arsenal, 5.401 frame @1 Hz (90 phút) |
| File | `cycles/cycle-press-gsr-2026-11-07/gsr-window-press-10min.json` + `soccertrack-data/ball-117093-1st.npz` + `bas-117093.json` | `viewer-3d/timelines/mu-ars-full-seed8-l5c.json` |
| Bóng biết vị trí | 11.315/15.001 = 75,4% | 5.401/5.401 = 100% |
| Carrier biết | 6.514/15.001 = 43,4% | 4.406/5.401 = 81,6% |
| Loại (open play) | 4.339 frame (29%): set piece+5 s 3.101, kickoff 250, goalmouth 988 | 372 frame (7%): set piece+5 s 332, kickoff 10, goalmouth 30 |
| Đổi quyền | 108 lần | 528 lần |
| Frame đếm được | burst 3.859 + settled 1.821 = 5.680 | burst 2.627 + settled 1.576 = 4.203 |
| Receipt | 72 (burst 55, settled 17) | 987 (burst 735, settled 252) |

**Điểm yếu của mẫu thật (ghi rõ):** chỉ 10 phút của MỘT trận đại học/amateur. Receipt thật chỉ 72, trong đó settled chỉ 17 — các số hướng di chuyển của thật trong settled (n=145 lượt đồng đội) là mỏng, chỉ dùng làm hướng, không dùng làm số chốt. Frame-share settled thật n=1.821 frame (73 s) thì vững hơn. Không suy ra "chuẩn Premier League" từ số amateur.

## §3. Kết quả 1 — Frame có 5+ cầu thủ một đội trong r quanh bóng (% frame)

Đếm cả carrier (carrier luôn trong ~0–2,5 m của bóng). "Poss" = đội giữ bóng, "Def" = đội phòng ngự.

### Settled play (b) — cửa sổ quyết định (tỉ lệ cao = lỗi)

| r | Thật poss ≥5 | Thật def ≥5 | Thật 1 trong 2 đội ≥5 | Engine poss ≥5 | Engine def ≥5 | Engine 1 trong 2 đội ≥5 |
|---|---|---|---|---|---|---|
| 5 m | 0,0% | 0,0% | 0,0% | 0,0% | **13,1%** (206/1.576) | 13,1% |
| 8 m | 0,0% | 0,0% | 0,0% | 0,2% | **16,6%** (262) | 16,8% |
| 10 m | 0,0% | **1,0%** (19/1.821) | 1,0% | 0,6% (9) | **19,5%** (308) | 20,0% |
| 15 m | 1,0% (18) | 11,8% (214) | 12,0% | 3,4% (53) | **36,9%** (581) | 38,2% |

Số người trung bình trong 10 m quanh bóng (settled): thật poss 1,54 / def 1,38; engine poss 1,51 / def **2,64**.

### Burst counter-press (a) — tỉ lệ cao là hợp lệ, để đối chiếu

| r | Thật poss ≥5 | Thật def ≥5 | Engine poss ≥5 | Engine def ≥5 |
|---|---|---|---|---|
| 5 m | 0,0% | 0,0% | 2,3% | 2,6% |
| 8 m | 1,9% | 0,9% | 4,3% | 4,4% |
| 10 m | 4,6% | 3,8% | 6,2% | 5,7% |
| 15 m | 27,3% | 28,0% | 15,0% | 17,1% |

**Đọc bảng:** trong burst, thật và engine gần nhau (10 m: def 3,8% vs 5,7%) — đúng như bên Chiến thuật nói, burst hợp lệ hóa việc hội tụ. Trong settled, khoảng cách nổ ra: def ≥5 ở 10 m là 1,0% vs 19,5% (gấp ~20 lần). Việc TÁCH hai cửa sổ là bắt buộc — gộp lại sẽ che lỗi (burst "cứu" tỉ lệ settled).

**Kiểm chứng thêm (không nằm trong bảng trên):** 19 frame thật settled def ≥5 ở 10 m thực chất là **1 episode duy nhất dài 0,76 s** (frame 15014–15032, cùng 5 cầu thủ LEFT quanh carrier RIGHT ở (−29,4; −11,6), tức 1/3 cuối sân của RIGHT — một pha pressing cao / tranh chấp sâu). Cả 10 phút thật chỉ có đúng 1 lần như vậy. Engine settled def ≥5 ở 10 m là **92 episode, dài nhất 16 s** (308 frame). Đây là hành vi có hệ thống, không phải vài pha lẻ.

### Theo zone (10 m, settled)

| Zone (theo hướng tấn công của đội giữ bóng) | Thật poss ≥5 | Thật def ≥5 | Engine poss ≥5 | Engine def ≥5 |
|---|---|---|---|---|
| Own third | 0,0% (n=502) | 0,0% | 0,5% (n=566) | 11,5% |
| Mid third | 0,0% (n=1.023) | 0,0% | 1,0% (n=388) | 17,0% |
| Final third | 0,0% (n=296) | 6,4% | 0,3% (n=622) | **28,5%** |

**Chú thích zone burst:** own third trong burst, thật poss ≥5 = 15,7% (n=1.059) — cao hơn engine (10,0%). Đây plausibly là build-up compact hợp lệ sau khi đoạt bóng sâu (shape 3-3-1-3 có 5 người sau bóng), không phải lỗi — không tính vào lỗi bu bóng.

### Theo phase (engine, 10 m, settled)

organised_attack def ≥5 = 20,7% (n=1.071), progression def ≥5 = 17,9% (n=476); poss ≥5 chỉ 0,4% / 0,6%. Lỗi bu bóng của hậu vệ xảy ra ngay cả khi engine đang tấn công có tổ chức — tức hậu vệ đối phương (đang phòng ngự) vẫn lao lên thay vì giữ block.

## §4. Kết quả 2 — Đồng đội của carrier trong 3 s sau khi nhận bóng

### Số đồng đội trong 10 m quanh bóng (trung bình / receipt)

| | t+0 s | t+1 s | t+2 s | t+3 s |
|---|---|---|---|---|
| Thật burst (n=55) | 0,91 | 1,04 | 1,15 | 1,16 |
| Thật settled (n=17) | 0,59 | 0,53 | 0,65 | 0,81 |
| Engine burst (n=735) | 0,89 | 0,85 | 1,06 | 1,24 |
| Engine settled (n=252) | 0,55 | 0,50 | 0,77 | 0,91 |

Trong 5 m: thật burst 0,15 → 0,59; engine burst 0,39 → 0,66. **Số đồng đội quanh bóng lúc nhận và 3 s sau gần như giống nhau giữa thật và engine** — không có chuyện đồng đội engine bu vào nhiều hơn.

### Khoảng cách trung bình của đồng đội tới bóng (m)

| | t+0 s | t+1 s | t+2 s | t+3 s |
|---|---|---|---|---|
| Thật burst | 24,81 | 24,37 | 23,90 | 24,18 |
| Thật settled | 27,93 | 28,06 | 27,65 | 26,74 |
| Engine burst | 30,31 | 30,73 | 30,15 | 30,21 |
| Engine settled | 35,45 | 36,53 | 37,35 | **37,88** |

Đồng đội thật giữ khoảng cách gần như nguyên (thậm chí khép nhẹ ~1 m trong settled). Đồng đội engine trong settled **trôi ra xa thêm 2,4 m trong 3 s** — bóng đi, người đứng lại.

### Hướng di chuyển của đồng đội trong 3 s sau nhận bóng (% lượt đồng đội)

| | Đóng vào | Giữ | Giãn ra |
|---|---|---|---|
| Thật burst (n=460) | 51,5% | 7,6% | 40,9% |
| Thật settled (n=145 — mẫu mỏng) | 49,0% | 12,4% | 38,6% |
| Engine burst (n=6.625) | 44,6% | 6,2% | 49,2% |
| Engine settled (n=2.268) | 35,3% | 6,2% | **58,5%** |

### Phân phối khoảng cách đồng đội–bóng lúc nhận bóng

Trung vị: thật 24,11 m vs engine **29,86 m**. Đồng đội ở >25 m: thật 45,6% vs engine 62,0%. Đồng đội ở >30 m: thật 32,8% vs engine **49,9%** — một nửa đồng đội engine đứng cách bóng hơn 30 m, so với một phần ba ở trận thật.

## §5. Kết quả 3 — Hậu vệ đối phương trong 3 s sau khi đối thủ nhận bóng

Khoảng cách trung bình của hậu vệ tới bóng: thật 23,08 → 22,09 m (−1,0 m); engine 29,58 → 26,15 m (**−3,4 m**). Hướng di chuyển: thật đóng vào 52,9% / giãn ra 38,7% / giữ 8,4% (n=790); engine đóng vào **59,0%** / giãn ra 33,6% / giữ 7,4% (n=10.420). Hậu vệ engine đóng vào từ xa hơn VÀ nhanh hơn hẳn — đúng cơ chế "hút về bóng" (pressDist 38% pre-L5; đo lại trên timeline live: **68,0%** — xem caveat §7).

## §6. Đối chiếu frame t=2706 (frame ba verdict + T3 finding 2)

Bóng (−30,8; −7,5), carrier ARS_10 Saka, phase organised_attack (Arsenal tấn công).
Trong 5 m quanh bóng: **MU 5 người** — de Ligt (0,65 m), Shaw (0,64 m), Baleba (1,73 m), Mainoo (1,80 m), Fernandes — và chỉ mình Saka của Arsenal. Trong 10 m: thêm Havertz (ARS). Trong 15 m: thêm Yoro (MU), Eze (ARS). **5 người MU chồng lên 1 điểm là 5 hậu vệ bu vào carrier đối phương, không phải đồng đội của người có bóng.** Đo này khớp T3 (LB—LCB 0,0 m; LDM—RDM 0,1 m) và khớp metric frame-share (§3): lỗi nằm ở phía phòng ngự.

## §7. Video City–Liverpool (trận thật, kiểm chứng bằng mắt)

File: `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5.628 s, 502 MB). Đã mở và xem 5 frame; 3 frame dùng được:

- **t=600 s (10:00):** wide shot giữa sân — cầu thủ City (xanh nhạt) và Liverpool (đỏ) giãn đều khắp mặt sân, không có nút nào quanh bóng; người gần bóng nhất chỉ có 1–2 cầu thủ đối phương áp sát, còn lại giữ vị trí.
- **t=1800 s (30:00):** City tấn công gần vòng cấm — Liverpool lùi thành block compact trước vòng cấm (nhiều người trong khu vực, nhưng xếp thành hàng ngang phòng ngự, không dồn lên 1 điểm quanh bóng); City giãn rộng hai cánh.
- **t=2700 s (45:00):** open play giữa sân — một cầu thủ Liverpool có bóng gần đỉnh vòng cấm đối phương, 1 cầu thủ City áp sát, còn lại cả hai đội giữ shape giãn ra; cánh xa giữ width.
- t=3600 s là ăn mừng bàn thắng (Haaland) và t=4200 s là cận cảnh cầu thủ — không dùng được để đọc spacing, ghi rõ để không ai tưởng đó là dữ liệu.

Ba frame dùng được đều cho cùng một hình: **không đội nào dồn 5+ người lên 1 điểm quanh bóng trong open play** — khớp số đo tracking (§3–§4).

## §8. X chốt cho metric 5+ (do phép đo quyết định)

| r | Thật settled (either) | Engine settled (either) | Đánh giá |
|---|---|---|---|
| 5 m | 0,0% | 13,1% | Phân biệt được (phía phòng ngự), nhưng là ngưỡng duel — đo "lao vào tận chân" hơn là đo shape |
| 8 m | 0,0% | 16,8% | Phân biệt tốt, biến thể chặt của 10 m |
| **10 m** | **1,0%** | **20,0%** | **Ứng viên chính: baseline thật ~0, gap 20×** |
| 15 m | 12,0% | 38,2% | Yếu nhất — baseline thật đã 12% (mid-block compact hợp lệ cũng lọt), đúng như bên Chiến thuật cảnh báo |

**Chốt: X = 10 m là chính, 8 m là biến thể chặt.** Một điểm đo này sửa cả kỳ vọng của bên Chiến thuật: file đó nói 5 m "gần như không bao giờ xảy ra cả ở trận thật lẫn engine, metric mất tác dụng phân biệt" — đo ra thì engine có 13,1% frame settled với 5+ hậu vệ trong 5 m (206 frame), trong khi thật là 0,0%. 5 m vẫn phân biệt được (phía phòng ngự), chỉ là nó đo hành vi lao vào tận chân chứ không đo shape.

**Mốc baseline (phép đo này là mốc, vì trước đó BLANK):** settled play, r=10 m: thật poss ≥5 = 0,0%, def ≥5 = 1,0% (1 episode 0,76 s / 10 phút). Kỳ vọng "một chữ số phần trăm" của bên Chiến thuật là tương thích với số đo, nhưng số đo mới là mốc — không khóa kỳ vọng thành gate.

## §9. Kết luận cho T4 (để nghiệm thu)

1. **Đừng sửa "đồng đội bu vào bóng" — họ không bu.** Metric nghiệm thu phía tấn công không phải là giảm poss ≥5 (đã ~0), mà là **kéo khoảng cách đồng đội–bóng về lại số thật: trung bình ~25 m (trung vị ~24 m), đồng đội >30 m khoảng 1/3 thay vì 1/2; sau nhận bóng 3 s, đồng đội không trôi ra (+2,4 m → ~0 m)**. Nghĩa là khối phải DỊCH THEO bóng (shift/compact), không phải đứng yên nhìn bóng đi xa.
2. **Sửa phía phòng ngự: cổng trigger + tư thế contain (L7).** Metric nghiệm thu chính: **def ≥5 trong 10 m ở settled play: engine 19,5% → về gần mốc thật 1,0%** (X=10 m, tách burst/settled). Kèm theo: hậu vệ đóng vào sau nhận bóng −3,4 m/3 s → ~−1,0 m; pressDist 68% (live, 1 Hz) → ~15% với cùng bán kính đo.
3. **Nguyên tắc đối chiếu (bên Chiến thuật): GIỮ SHAPE LÀ MẶC ĐỊNH, PRESSING LÀ NGOẠI LỆ** — chỉ 1–2 người gần bóng nhất được áp sát (người gần nhất jockey/press, người thứ hai cắt đường thoát); lõi rest defence (2 CB + pivot xa bóng) không bao giờ lên bóng; cánh xa giữ width; tuyến đầu giữ cao ghim hàng thủ. Số đo §3–§5 cho thấy engine đang vi phạm cả bốn điểm: 5 hậu vệ lên bóng (t=2706), cánh xa không dịch theo bóng (đồng đội >30 m một nửa), tuyến đầu đứng yên 45–50% khi tấn công (T3), và pressing không trigger (19,5% settled vs 5,7% burst — ngược với thật: settled 1,0% < burst 3,8%).

## §10. Giới hạn + caveat (không giấu)

- Trận thật là bóng đá đại học/amateur (SoccerTrack-v2), KHÔNG phải Premier League. Không suy ra chuẩn PL. Video City–Liverpool chỉ là kiểm chứng mắt (3 frame), không phải số đo.
- Mẫu thật mỏng ở receipt settled (n=17 receipt, 145 lượt đồng đội) — các số hướng di chuyển của thật trong settled chỉ là hướng, không phải số chốt. Frame-share (n=1.821 frame settled) vững hơn.
- 25 fps (thật) vs 1 Hz (engine): frame-share là tỉ lệ thời gian nên so được; pressDist live 68% tính trên đoạn thẳng 1 s nên đánh giá thấp quãng đường thật (cả tử và mẫu) — tỉ lệ chỉ so tương đối, KHÔNG đồng nhất với số 25 fps; số 38% pre-L5 cũng là engine khác (pre-L5, chưa có P1/orbit/line-hold). Cả ba số pressDist đều ghi rõ nguồn, không gộp.
- Loại set piece là conservative (5 s sau restart); burst vì thế đóng góp 5–8 s sau các lần đổi quyền theo sau restart, đủ 0–8 s sau các lần đổi quyền trong open play.
- Script phụ (extra) dùng receipt KHÔNG loại open play (thật 84 vs chính 72; engine 1.042 vs chính 987) — các số hướng di chuyển hậu vệ + phân phối khoảng cách dùng tập này; kết luận không phụ thuộc vào chênh lệch đó.
- Ball status 1/2/3 chưa có tài liệu (mọi nonzero = có vị trí) — kế thừa từ DIAG-PRESS-GSR.
- Không có mốc trận thật cho metric này trước phép đo (BLANK) — phép đo này là mốc đầu tiên; cần cửa sổ thứ hai (hiệp 2 / trận khác) để kiểm chứng độ ổn định trước khi khóa gate.
