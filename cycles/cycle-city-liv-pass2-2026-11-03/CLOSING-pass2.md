# CLOSING-pass2 — Mổ xẻ Man City vs Liverpool, pass 2 (2026-11-03)

- ☐ Not done cho vòng lặp đầy đủ — pass 2 không có LAP-10X, không audit theo vòng, không QC độc lập. File này là bản chốt hạng mục, không phải green_bug_free.
- Nguồn: video `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, KHÔNG scorebug live, KHÔNG đồng hồ). Mọi mốc là thời gian video, KHÔNG quy phút trận. Tỉ số chung cuộc UNKNOWN. Bàn Liverpool KHÔNG QUAN SÁT ĐƯỢC ≠ Liverpool không ghi bàn.
- Sự thật nền giữ nguyên từ cycle 8h: 4 bàn City t≈2286, t≈2806, t≈3155, t≈3586. Scorer bàn 3 HIGH-theo-ăn-mừng (#42 SEMENYO) nhưng CHƯA frame-proven. Mọi quyết định ở CLOSING cycle 8h §4/§5 vẫn thuộc về ba — file này KHÔNG tự quyết thay.

## 1. Hạng mục đã xong — đếm file thật (find, 2026-11-03 ~21:37)

| Hạng mục | Thư mục | File | Nội dung chính |
|---|---|---|---|
| P2-2 — Liverpool BUILD-UP sau khi thủng lưới | `pass2-P2-2/` | 4 .md + 276 .jpg = 280 | Hệ thống: 3 cửa sổ 1fps (2320–2410, 2830–2920, 3180–3270) + bàn 4 dùng lại vòng 01. Chiến thuật: `tactics/` 3 .md + 3 sheet + 390 frame (cửa sổ rộng hơn: tới 2449, 2959, 3309). |
| P2-3 — Rest defence City qua 4 bàn + peak 1380/2180/4030 | `pass2-P2-3/` | 4 .md + 330 .jpg = 334 | 7 cửa sổ 1fps, bảng rest defence 2 số RD-(a)/RD-(b), tầng tư duy §5. |
| P2-4 — Catalog pressing trigger | `pass2-P2-4/` | 4 .md + 118 .jpg = 122 | 9 cửa sổ 1fps (109 frame + 9 sheet), catalog T1–T6 + N1–N3, tầng tư duy §5. |
| P2-5 — Set-piece + GK dive/save bằng clip liên tục | `pass2-P2-5/` | 4 .md + 664 .jpg = 668 | 5 cửa sổ 2fps (400 frame) + 5 cửa sổ 5fps (160 frame) + 70 crop cầu môn + 34 sheet, catalog dive D1–D6, tầng tư duy §5. |
| **Tổng** | cycle dir | **1802 file** (1404 hạng mục + 396 tactics + CYCLE.md + INDEX.md) | Đếm bằng find, khớp INDEX.md. |

## 2. Phát hiện quan trọng nhất — theo phase / cầu thủ / event

### 2.1 P2-2 — Build-up sau thủng lưới KHÔNG đồng nhất, và City không press sau khi ghi bàn

- **4 đợt không giống nhau:** bàn 1 tới vùng cầu môn City sau ~10–20s rồi recycle; bàn 2 tới nửa sân City sau ~75s rồi recycle, không vào vòng cấm; bàn 3 (theo phía chiến thuật, cửa sổ rộng tới 3309) tới vùng cầu môn City sau ~50s và ở lại tới cuối cửa sổ; bàn 4 không rời giữa sân trong 90s. Không đợt nào có cú sút trong cửa sổ. Outcome cuối cả 4 đợt = UNKNOWN.
- **City KHÔNG có episode press có tổ chức nào trong cả 4 cửa sổ sau khi ghi bàn** (phía chiến thuật, mức quan sát) — counter-example cho giả thuyết "đội vừa ghi bàn sẽ press ngay", ít nhất trong các cửa sổ này.
- **Câu hỏi P2-2 ("khác build-up thường ra sao") KHÔNG trả lời được:** pass 1 không có baseline build-up thường của Liverpool từ sân nhà để đối chiếu. Đây là BLANK, không phải "không khác".
- **Gói replay bàn 3 (3200–3218) là REPLAY, không phải bàn thứ 5** (tin cậy cao, không tuyệt đối): cùng #42 + ăn mừng, cấu trúc gói giống replay bàn 2, dossier toàn trận chỉ ghi 4 bàn. Không đổi tỉ số, không nâng scorer bàn 3 thành proven.
- **Quy tắc replay trễ (ứng viên):** replay lên sóng ~35–54s sau bàn, SAU một khoảng live — vì vậy kickoff sau bàn thường bị replay/cutaway phủ, đừng kỳ vọng bắt được kickoff trong 60–90s đầu sau bàn ở 1fps.

### 2.2 P2-3 — Rest defence tại thời điểm sút = BLANK toàn bộ; 3 peak đều KHÔNG phải cú sút

- **Rest defence của City tại thời điểm sút cả 4 bàn = BLANK** (không phải "City không có rest defence"): camera broadcast crop vào final-third trong ~5–15s cuối mỗi pha, màn chắn sau bóng ngoài frame. Lát cắt đo chặt duy nhất là peak 1380 (Liverpool presence: RD-(a) ~3–4, RD-(b) ~2–3, mức presence không phải shot-instant).
- **Cả 3 peak 1380/2180/4030 đều KHÔNG phải cú sút đã chứng minh:** 1380 = Liverpool presence + thẻ vàng (người nhận UNKNOWN); 2180 = City presence + dừng trận (thẻ = chưa quan sát); 4030 = ứng viên sút/cứu ở f4028 (chuyển P2-5). **Crowd-noise peak ≠ chance/sút** — dùng peak làm mẫu sút sẽ nhiễm mẫu GK save-prob.
- **Hệ quả cho engine:** mẫu sút vẫn là 4 bàn, 0 cứu thua đã chứng minh → base GK save 0.69 CHƯA có cơ sở đổi. Rest-defence arrival time vẫn BLANK toàn hạng mục.
- **Câu hỏi mới (chuyển ba):** có chấp nhận "presence + dừng trận" làm giải thích cho crowd-noise peak không?

### 2.3 P2-4 — Catalog pressing là catalog HÀNH VI, chưa phải catalog NGUYÊN NHÂN

- **3 loại có ngưỡng đếm:** T1 single-side approach (1 episode f1500–f1502, rồi lùi về goal-side — approach là bước thăm dò, không phải cam kết press); T2 back-pressure pursuit (1 episode ≥5 frame f2398–f2402, dispossession = 0 — back-pressure KHÔNG tự thắng bóng, ca thứ ba cho L4); T3 goal-side approach (3 episode f904–f905, f638, f4712 — khép từ trong cụm, khác T1 ở điểm xuất phát).
- **3 loại thiếu ca dương:** T4 transition chase đủ chuẩn = 0 (1 ứng viên tư thế f3004–f3005, chỉ đủ 1/3 điều kiện); T5 coordinated/clamp = 0 trong toàn bộ pass 1 + P2-4; T6 press-out/swarm = 0 trong 90 frame rộng P2-4 + mọi cửa sổ âm tính pass 1.
- **Nguyên nhân trigger = chưa quan sát cho MỌI loại** (bóng 360p/1fps không phân giải chắc, khoảnh khắc bắt đầu press rơi giữa 2 frame). Khoảng cách mét, class 61, flag 54 = BLANK toàn hạng mục.
- **Hệ quả cho engine:** module pressing phải tách 2 tầng — tầng hành vi đếm được (T1/T2/T3) và tầng nguyên nhân trigger (hiện BLANK). Engine sinh T5/T6 như phản ứng mặc định khi mất bóng sẽ sinh hành vi KHÔNG có trong mẫu trận này — phải ghi rõ là hành vi GIẢ ĐỊNH nếu dùng.
- **3 câu hỏi mới (chuyển ba):** (1) có mở clip liên tục để tìm nguyên nhân trigger không (quanh f1500, f2398, một cửa sổ âm tính dài)? (2) T5/T6 có đưa vào engine dưới dạng hành vi giả định không? (3) ngưỡng 5m của file 34 giữ như định nghĩa lý thuyết hay đổi sang ngưỡng định tính (frame + người + hướng)?

### 2.4 P2-5 — Bàn 1 KHÔNG phải bàn bóng chết đã chứng minh; dive ≠ save

- **Bàn 1 = POST-DEAD-BALL-UNKNOWN, không phải bàn đá phạt trực tiếp, không phải bàn phạt góc:** có restart bóng chết trước bàn ~22s (giữ bóng ≥7s dưới sự kiểm soát của trọng tài), nhưng thực thi + đường bóng trung gian BLANK (cận cảnh phủ 2266–2278). Quy tắc đề xuất: bàn chỉ tag SET-PIECE-GOAL khi delivery + sút/đánh đầu nằm trong cùng một chuỗi wide liên tục quan sát được; còn lại loại khỏi cả mẫu "bàn bóng chết" lẫn mẫu "bàn bóng sống".
- **GK dive đã xác nhận 2 ca (clip 5fps + crop cầu môn):** D1 bàn 1 dive ngang thấp ≈2283.6, THẤT BẠI (bàn vẫn vào; hướng dive vs hướng sút = BLANK); D2 peak 4030 dive ≈4027.4–4029.4, KHÔNG bàn thắng nhưng SAVE vẫn CHƯA XÁC NHẬN (không thấy tiếp xúc sút, bóng bay, bóng chạm GK hay đổi hướng; bóng sau dive = BLANK). **Dive đã xác nhận không cứu được mẫu sút** — mẫu vẫn 4 bàn, 0 cứu thua.
- **Bàn 2 KHÔNG phải bàn ném biên:** ném biên Liverpool #6 (giữ bóng trên đầu ≥11.5s) → bóng sống ~13s → City ghi bàn cách ném ≈20s, sự kiện đổi bóng BLANK. Bàn 3: restart = chưa quan sát (cutaway đầu cửa sổ). Bàn 4: bóng sống thuần túy trong cửa sổ. **Phạt góc: 0 quả trong 5 cửa sổ** (≠ 0 quả trong trận). Dive ở bàn 2/3/4 = chưa quan sát, không phải "không dive".
- **Người sút cả 4 bàn = CHƯA frame-proven ở mức tiếp xúc sút** (chỉ có ăn mừng: bàn 1/2/4 lưng áo "9", bàn 3 lưng áo "42").

### 2.5 Tầng tư duy cầu thủ (luật ba 2026-11-03) — đã áp từ P2-3 trở đi

- P2-3 §5, P2-4 §5, P2-5 §5 đều ghi đủ 6 tầng perception → game-state → style → intent → action → consequence, với phần UNKNOWN của game-state (tỉ số, phút trận) ghi rõ, cấm suy động cơ từ tỉ số giả định.
- Ví dụ tư duy nhiều bước đã ghi: T1 approach → retreat (approach là bước đo, retreat là bước 2); back-pressure bám sau lưng để chờ carrier lộ bóng (không phải để thắng bóng ngay); GK dive 4030 đứng lại trong cầu môn sau dive, bước tiếp theo (ôm bóng/đẩy bóng/tái set) = BLANK vì bóng sau dive không thấy.

## 3. Khác biệt hệ thống vs chiến thuật — CHƯA phân xử, ghi cả hai bên

Nguyên nhân gốc: **ngưỡng bằng chứng khác nhau.** Phía hệ thống đòi possession phân giải được từ bóng (bóng không đọc chắc ở 360p/frame rộng → BLANK → cặp state CHƯA PHÂN LOẠI ĐƯỢC). Phía chiến thuật chấp nhận vùng bóng + hướng di chuyển ở mức tin cậy trung bình để gán BUILD-UP/PROGRESSION. Cộng thêm cửa sổ chiến thuật rộng hơn (130 frame/cửa sổ vs 91 frame/cửa sổ hệ thống).

| Điểm | Phía hệ thống (pass2-P2-2) | Phía chiến thuật (tactics-pass2-P2-2) | Trạng thái |
|---|---|---|---|
| Kickoff sau bàn 1 | BLANK — frame rộng đầu tiên 2353 đã là open play dàn đều, không thấy bóng ở chấm giữa + hai nửa đội hình | "Kickoff formation" 2353–2355, tin cậy trung bình — hai đội dàn quanh vòng tròn giữa sân, Liverpool triển khai theo luật restart; khoảnh khắc bóng lăn khỏi điểm giữa sân không bắt được từng giây | CHƯA phân xử — cùng frame, khác ngưỡng phân loại |
| Build-up sau bàn 3 | KHÔNG quan sát được chuỗi nào trong 90s (3180–3270): live cho thấy City cầm bóng/trước chân (3181–3195), còn lại là replay + bóng ở nửa sân Liverpool + 1 frame Liverpool tấn công (3270) | Build-up có bằng chứng ~80s (3224–3304): sân nhà → giữa sân → vùng cầu môn City, kết thúc khi Liverpool vẫn ở vùng cầu môn City | CHƯA phân xử — một phần do cửa sổ khác nhau (chiến thuật tới 3309, hệ thống tới 3270), một phần do ngưỡng possession (3230–3240: hệ thống BLANK, chiến thuật BUILD-UP) |
| Kickoff sau bàn 2 / bàn 3 | BLANK (ăn mừng/cutaway phủ tới 2835 / 3180) | Khoanh khoảng: bàn 2 ∈ (2834, 2839], bàn 3 ∈ (3214, 3224] | Khớp về bản chất (không bắt được instant) — chỉ khác cách khoanh khoảng |
| File chiến thuật P2-3 / P2-4 / P2-5 | — | CHƯA CÓ (tactics/ chỉ có file P2-2) | Chưa đối chiếu được phía chiến thuật cho 3 hạng mục sau |

## 4. Việc còn dở — BLANK vẫn BLANK sau pass 2

- Kickoff instant sau bàn 2/3 (chỉ khoanh khoảng); chuỗi chuyền Liverpool sau bàn 1/2/3 (số chuyền, tuyến, nhịp); Liverpool mất bóng ngay sau kickoff bàn 3 hay City pressing lấy lại bóng (cần clip liên tục 3180–3200).
- Switch sau BUILD-UP bàn 4 (sau 3720) + state City tại 3720 (mâu thuẫn 3720 vẫn mở).
- L15 bàn 3 + scorer bàn 3 frame-proven (cần clip liên tục 3151–3154).
- CROSS classification (file 61): vẫn BLANK, vẫn chờ quyết của ba.
- Nguyên nhân trigger của mọi loại pressing (P2-4); rest defence tại thời điểm sút (P2-3); rest-defence arrival time; GK save-prob có điều kiện (mẫu vẫn 4 bàn, 0 save).
- Set-piece routines có shape (hàng rào, đội hình trong vòng cấm lúc đá, hướng delivery) = BLANK toàn bộ.
- Baseline "build-up thường" của Liverpool = BLANK (chưa đo trong pass 1).
- File chiến thuật cho P2-3/P2-4/P2-5 chưa có → 3 hạng mục sau chưa đối chiếu hai bên.

## 5. Quyết định vẫn chờ ba — toàn bộ, không tự quyết mục nào

**Từ CLOSING cycle 8h §4/§5 (giữ nguyên):**
1. Scorer bàn 3: cập nhật CYCLE.md thành "HIGH (ăn mừng: #42 SEMENYO), chưa frame-proven" hay giữ UNKNOWN?
2. L15 bàn 3: hệ thống "kiểm chứng một phần" vs chiến thuật "THIẾU" — cần clip liên tục ~3151–3154.
3. Gesture t≈5110: dossier ghi Liverpool, frame ghi City (áo xanh) — P2-4 §3.6 xác nhận lại actor theo màu áo frame là City; sửa dossier, giữ kèm ghi chú, hay ghi cả hai?
4. Nhãn W7: (PROBING, COMPACT BLOCK) chỉ đúng t≈5100–5101, từ 5102 bóng về giữa sân — giữ hai lát cắt, không một cặp cho cả cửa sổ?
5. Segment B vòng 06: hệ thống UNCLASSIFIED vs chiến thuật POSSESSION RECYCLE (ứng viên, tranh chấp ngưỡng) — P2-4 §3.6 giữ UNCLASSIFIED, tranh chấp vẫn mở.
6. Carrier W4: giữ "2x" hay chờ clip liên tục? P2-4 f2400 đọc dạng "22" ở 1 frame nhưng từ chối chốt — vẫn "2x".
7. Cửa sổ W5: dossier nói biên phải + đỏ sprint đuổi, frame chỉ thấy vòng tròn giữa sân, bóng/carrier không phân giải được → NOT CLEARLY MATCHING, chờ clip liên tục (P2-4 ứng viên chase f3004–f3005 chưa đủ chuẩn, không thay clip).
8. Mâu thuẫn 3720 (BUILD-UP vs PROGRESSION) — switch + vị trí bóng chính xác BLANK, cần clip 3676–3720.
9. CROSS = class chuyền (file 61) hay action riêng?
10. Có chạy các clip liên tục đã xác định không (bàn 2 ~2805–2808, bàn 3 ~3151–3154, W5 3000–3005, W7 5100–5110, W4 2395–2405, sau bàn 4 3676–3720)? P2-5 đã chạy clip liên tục cho 4 bàn + peak 4030, nhưng 4 clip W5/W7/W4/sau-bàn-4 vẫn chưa chạy ở dạng clip liên tục.
11. Có áp các bổ sung §3 CLOSING 8h không (tách presser count thành 2 số, GK save prob có điều kiện, rest-defence arrival time, các state ứng viên STATIC GOAL-SIDE HOLD / MID-BLOCK CONTAINMENT / COMPACT BLOCK / DEEP COMPACT BLOCK / FINAL-THIRD PROBING / POSSESSION RECYCLE / GOAL-SIDE RETREAT / SINGLE-SIDE TRACKING)? Tình hình sau pass 2: tách 2 số đã áp ở P2-3 (RD-(a)/(b)); GK save prob có điều kiện đã đối chiếu xong và kết quả ÂM (mẫu không tăng); arrival time vẫn BLANK; các state ứng viên vẫn là ứng viên.

**Mới từ pass 2:**
12. Graphic trong replay f2320–f2322 ("MANCHESTER CITY 0 / 38:01 / 0"): có chấp nhận làm bằng chứng phụ cho mốc bàn 1 (~38:00) hay giữ chuẩn "chỉ frame live mới tính"? File này giữ UNKNOWN.
13. Bàn 1 có tính là "bàn từ bóng chết" không? P2-5 đáp: theo chuẩn chứng minh thì KHÔNG (tag POST-DEAD-BALL-UNKNOWN) — ba quyết có đếm nó vào tỉ lệ set-piece không.
14. Có chấp nhận "presence + dừng trận" làm giải thích cho crowd-noise peak không (P2-3 Q1)?
15. P2-4 Q1/Q2/Q3: có mở clip liên tục tìm nguyên nhân trigger không? T5/T6 có đưa vào engine dạng hành vi giả định không? Ngưỡng 5m của file 34 giữ hay đổi sang ngưỡng định tính?
16. Khác biệt hệ thống vs chiến thuật ở §3: phân xử theo ngưỡng nào — possession phải phân giải được từ bóng, hay vùng bóng + hướng di chuyển ở mức tin cậy trung bình cũng đủ gán BUILD-UP?
