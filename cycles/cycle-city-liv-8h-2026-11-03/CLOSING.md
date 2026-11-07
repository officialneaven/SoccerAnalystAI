# CLOSING — Cycle mổ xẻ Man City vs Liverpool 8 tiếng (2026-11-03)

- ☐ Not done — file chốt chỉ, chưa qua LAP-10X, chưa qua audit theo vòng, chưa qua QC độc lập, KHÔNG ghi green_bug_free. Mọi vòng trong cycle cũng tự ghi ☐ Not done với cùng lý do.
- Khung giờ cycle: 09:36 → ~17:36 +07 ngày 2026-11-03 (lệnh ba 2026-11-03 09:36). File chốt này viết lúc 17:38, sau mốc 17:36 — theo QUY TẮC DỪNG trong lệnh cron, KHÔNG bắt đầu vòng mới nào sau 17:36.
- Nguồn: video `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, KHÔNG scorebug live, KHÔNG đồng hồ). Mọi mốc đều là thời gian video, KHÔNG quy phút trận.
- Sự thật nền giữ nguyên theo CYCLE.md: 4 bàn đều của City (t≈2286, t≈2806, t≈3155, t≈3586); tỉ số chung cuộc UNKNOWN; bàn Liverpool KHÔNG QUAN SÁT ĐƯỢC ≠ Liverpool không ghi bàn; vị trí giờ nghỉ UNKNOWN. Tất cả 4 scorer đều CHƯA frame-proven ở frame sút live (Haaland HIGH qua celebration ở bàn 1/2/4; bàn 3 số 42 HIGH-theo-ăn-mừng, xem §4).
- Phạm vi file chốt này: toàn cycle (cả phía hệ thống và phía chiến thuật). Không sửa engine, không sửa UI, không làm thay quyết định của ba. Việc tắt cron `soccer-city-liv-8h-hourly` thuộc về người quản lý sau khi nhận file này — lần chạy chốt này KHÔNG tự tắt cron (theo đúng lệnh: "Người quản lý sẽ tắt job sau khi nhận CLOSING.md").

## 1. Các vòng đã xong

### Pass 1 — 8/8 vòng (hệ thống 4 file/vòng + chiến thuật 3 file/vòng)

| Vòng | Đoạn video | Nội dung | Phát hiện chính (tóm tắt, chi tiết trong file vòng) |
|---|---|---|---|
| 01 | 3576–3720 | Bàn 4 t≈3586 + kickoff → Liverpool BUILD-UP tới 3720 | L15 khớp (1 presser ngang + 0 cover); GK dive không quan sát được ở live 1fps; state City sau kickoff UNKNOWN |
| 02 | 2270–2320 | Bàn 1 t≈2286 | Frame sút 0 goal-side cover (lane mở, sạch hơn vòng 01); GK đổi tư thế đứng → nằm giữa 2 frame, dive quan sát được ở mức 1 frame; attack start BLANK (10s đầu chỉ có cận cảnh); kickoff sau bàn 1 CHƯA QUAN SÁT |
| 03 | 2790–2830 | Bàn 2 t≈2806 | KHÔNG bắt được frame sút ở 1fps (f0017 trước sút → f0018 ăn mừng) → L15 không kiểm chứng được cho bàn 2; GK dive CHƯA QUAN SÁT ĐƯỢC; đường đưa bóng cuối vào vòng cấm không phân loại được → class file 61 BLANK (ca kiểm chứng cho quyết định CROSS); kickoff sau bàn 2 CHƯA QUAN SÁT |
| 04 | 3140–3180 | Bàn 3 t≈3155 | Bắt được frame bóng bay (f0012) + bóng trong lưới (f0013) nhưng tiếp xúc sút không phân giải chắc → L15 chỉ kiểm chứng một phần (0 cover ở frame bóng bay, presser tại thời điểm sút BLANK); GK mức thứ tư (đứng qua frame bóng bay, giơ tay sau bàn, không nằm ở frame rộng nào); scorer thu hẹp UNKNOWN → City số 42 HIGH-theo-ăn-mừng (tên đọc dạng "SEMENYO" ở 360p, chưa xác nhận chính thức); mốc frame bàn thắng ~3152, chênh 2–3 giây so với mốc dossier t≈3155; kickoff sau bàn 3 CHƯA QUAN SÁT |
| 05 | 300–310 | W1: City BUILD-UP vs Liverpool MID-BLOCK CONTAINMENT | Vòng đầu tiên KHÔNG có bàn/sút/cutaway (11/11 frame góc rộng live); cặp state giữ nguyên suốt 10 giây; Liverpool 0 lần rời cụm press trong 11 frame — ca âm tính cho catalog pressing trigger (P2-4); cầu thủ đỏ giơ tay f0007 không tính là trigger (không có press theo sau); GK hai đội CHƯA QUAN SÁT |
| 06 | 900–905 + 5100–5110 | W2 + W7: final-third PROBING vs COMPACT BLOCK (2 đầu sân) | Đoạn A KHỚP W2 định tính (probing tới mép arc, không xuyên line, không sút; City COMPACT BLOCK goal-side, 0 lần rời block press) — ca xác nhận độc lập thứ hai cho L12/L14. Đoạn B KHÔNG KHỚP W7 trong cửa sổ này (11 frame chỉ thấy vòng tròn giữa sân, bóng không phân giải chắc → cặp state CHƯA PHÂN LOẠI ĐƯỢC phía hệ thống; phía chiến thuật ghi POSSESSION RECYCLE ứng viên từ t≈5102, có tranh chấp về ngưỡng — xem §4); cử chỉ giơ tay ~5109–5110 thuộc cầu thủ ÁO XANH NHẠT, mâu thuẫn actor với dossier § W7 (ghi Liverpool giang tay) |
| 07 | 1500–1510 + 2395–2405 | W3 progression + W4 back-pressure carry | Đoạn A KHỚP W3 định tính (City PROGRESSION tới mép arc, Liverpool single-side approach, 0 lần clamp; dừng trước penetration). Đoạn B KHỚP cơ chế W4 (carrier giữ bóng qua 5 frame cận dưới back-pressure, dispossession = 0, kết cục cuối UNKNOWN do cắt cảnh) nhưng MÂU THUẪN số áo: dossier ghi Liverpool #11, frame cận đọc số hai chữ số đầu 2 (chiến thuật "22", hệ thống "23" ở cùng frame b_f0008 → ghi "2x, chữ số thứ hai chưa phân xử"); hậu vệ đoạn B nâng lên City #45 KHUSANOV nhờ frame 2fps |
| 08 | 3000–3005 + 5395–5405 | W5 transition chase + W8 deep block cuối trận | Đoạn A KHÔNG KHỚP RÕ W5 (chỉ có tư thế giống chase ở a_f0005–a_f0006, carrier + bóng không phân giải chắc, vị trí giữa sân chứ không phải biên phải như dossier → CHƯA PHÂN LOẠI ĐƯỢC). Đoạn B KHỚP W8 định tính (Liverpool FINAL-THIRD PROBING + City DEEP COMPACT BLOCK giữ nguyên 11 frame, 0 sút, 0 penetration chắc chắn) — ca xác nhận độc lập cho L14; fatigue-visible vẫn BLANK (dáng thẳng ≠ tốc độ đo được) |

### Pass 2 — 1/5 hạng mục xong

| Hạng mục pass 2 | Trạng thái lúc chốt |
|---|---|
| P2-1: So sánh 3 bàn Haaland | ĐÃ XONG — file `tactics/tactics-pass2-P2-1.md` (làm từ file vòng cũ, không tách frame mới), ☐ Not done. Kết quả ở §2.1. Bàn 3 đã tách nhóm từ vòng 04, không gộp |
| P2-2: Liverpool BUILD-UP sau khi thủng lưới | CHƯA LÀM — chỉ có dữ liệu bàn 4 (kickoff t≈3630 → BUILD-UP tới 3720, switch sau đó BLANK); sau bàn 1, 2, 3 = BLANK (không kickoff trong đoạn) |
| P2-3: Rest defence của City qua cả 4 bàn + các chance (peak 1380, 2180, 4030) | CHƯA LÀM — chưa có ca xác nhận nào từ pass 1; các peak chưa được mổ trong cycle này |
| P2-4: Catalog pressing trigger | CHƯA LÀM thành catalog — chỉ có nguyên liệu: các điểm âm và tiền trạng thái (xem §3.7) |
| P2-5: Set-piece routine + GK dive/save kiểm chứng lại bằng clip liên tục | CHƯA LÀM — vẫn giữ "chưa quan sát", không ghi "không tồn tại" |

## 2. Phát hiện quan trọng nhất

### 2.1 Theo phase — đội không cầm bóng có thể giữ shape mà KHÔNG press suốt một window

- Pattern xuyên suốt pass 1 (ứng viên, chưa phải luật): Liverpool containment ở W1 (0 lần tiếp cận trong 11 frame), City block ở W2 (0 pressing episode trong 6 giây), City block 11 frame ở W8 (0 lần step-out tập thể). Press không phải phản ứng mặc định khi đối phương cầm bóng, dù đối phương đã vào tới mép vòng cấm.
- Cặp state được củng cố bằng nhiều frame liên tiếp (không còn chỉ là mẫu 3 frame): (City BUILD-UP, Liverpool MID-BLOCK CONTAINMENT) ở W1; (Liverpool FINAL-THIRD PROBING, City COMPACT BLOCK) ở W2; (Liverpool FINAL-THIRD PROBING, City DEEP COMPACT BLOCK) ở W8 — phân biệt DEEP vs COMPACT bằng độ sâu (sát vòng cấm), không chỉ bằng số cầu thủ.
- Ranh giới probing/penetration được giữ nghiêm: progression tới mép arc rồi chững (W3) KHÔNG tính là penetration khi không có bóng vào vòng cấm hay sút; penetration mẫu là bàn 4 (bóng tiến vào vòng cấm + hướng cầu môn).
- Luật phase được tuân thủ ở mọi vòng: mỗi đội ghi state từ dữ liệu của chính nó (cấm suy phủ định), cặp state luôn khác nhau, restart → BUILD-UP trước (chỉ quan sát được sau bàn 4), cutaway và stat board quảng cáo loại ra khỏi dữ liệu.

### 2.2 Theo bàn thắng — 2 cơ chế thất bại đã xác lập, 2 bàn là lỗ hổng frame

| Bàn | Frame sút live 1fps | Presser / cover tại thời điểm sút | Cơ chế thất bại của Liverpool | GK |
|---|---|---|---|---|
| Bàn 1, t≈2286 (vòng 02) | CÓ (f0015) | 0 presser trực tiếp; 0 người ở làn sút dù ≥8 áo đỏ visible + GK goal-side | STATIC GOAL-SIDE HOLD (ứng viên): giữ vị trí goal-side, KHÔNG ai bước ra áp sát người sút trong ~5 giây trước sút | Set tới sát sút, ngả ngang SAU sút — dive quan sát được TRONG REPLAY, không phải live |
| Bàn 2, t≈2806 (vòng 03) | KHÔNG (f0017 trước sút → f0018 ăn mừng) | BLANK tại thời điểm sút | UNKNOWN — lỗ hổng dữ liệu, KHÔNG phải cơ chế thứ ba | Đứng/set tới f0017; dive CHƯA QUAN SÁT ĐƯỢC |
| Bàn 3, t≈3155 (vòng 04) | KHÔNG (tiếp xúc sút không phân giải chắc; có frame bóng bay f0012 + bóng trong lưới f0013) | 0 cover ở frame bóng bay; presser tại thời điểm sút BLANK | UNKNOWN ở mức đầy đủ — L15 chỉ kiểm chứng một phần | Đứng qua frame bóng bay, giơ tay sau bàn, không nằm ở frame rộng nào; dive CHƯA QUAN SÁT ĐƯỢC |
| Bàn 4, t≈3586 (vòng 01) | CÓ (f0010–f0011) | 1 presser + GK; 0 cover ở làn sút | TRANSITION CHASE → SINGLE-SIDE APPROACH: chaser đuổi từ sau, tiếp cận từ một phía ở mép vòng cấm, không bao giờ chiếm goal-side; không presser thứ hai bọc lót | Đứng/set tới t≈3584–3585; dive KHÔNG QUAN SÁT ĐƯỢC ở live 1fps |

- Kết luận P2-1: L15 (≤1 presser trực tiếp) kiểm chứng được ở 2/3 bàn Haaland (bàn 1: 0, bàn 4: 1), bàn 2 KHÔNG kiểm chứng được. Điểm chung thật sự của 3 bàn Haaland không phải số presser mà là: 0 tắc bóng thắng / 0 chặn sút / 0 kẹp 2 người nào đo được trong pha bóng, và GK đều không cản được cú sút.
- Bài học đo lường từ bàn 1, áp cho cả nhóm: rest defence phải ghi HAI số — (a) số người goal-side visible, (b) số người ở làn sút / bọc lót. Bàn 1 chứng minh (a) nhiều có thể đi cùng (b) = 0; bàn 4 chứng minh (a) ít cũng đi cùng (b) = 0; bàn 2 và bàn 3 chứng minh (b) tại thời điểm sút có thể BLANK ngay cả khi (a) trước sút đo được.

### 2.3 Theo cầu thủ / event — những ca đáng nhớ nhất

- **Carrier W4 (vòng 07):** giữ bóng qua 5 frame cận live dưới back-pressure, dispossession = 0 — ca đo được cho L4 (presser sau lưng không tự thắng bóng). Danh tính carrier là mâu thuẫn mở: dossier #11 vs số hai chữ số đầu 2 (xem §4).
- **Hậu vệ City #45 KHUSANOV (vòng 07):** nâng từ "số áo không đọc được" (hệ thống 1fps) lên #45 nhờ frame 2fps b2_007 (quần 45) khớp lưng áo cutaway ngay sau — ví dụ frame rate cao hơn đổi được mức tin cậy, không đổi dữ liệu gốc.
- **Cử chỉ giơ tay (vòng 05, 06, 08):** giơ tay / chắp tay không tính là trigger và không suy ra nội dung (appeal, tín hiệu đồng đội đều = UNKNOWN). Ba vòng đều ghi gesture ở mức behaviour, không chuyển thành số — và vòng 06 cho thấy actor của gesture phải ghi theo màu áo frame, không theo dossier.
- **GK qua 4 bàn:** 4 mức quan sát khác nhau, không được gộp thành "có/không dive": (a) đổi tư thế quan sát được ở mức 1 frame (bàn 1, live) + dive trong replay; (b) không quan sát được vì cắt sang ăn mừng (bàn 2); (c) đứng qua frame bóng bay, giơ tay sau bàn (bàn 3); (d) không quan sát được vì bóng đã trong lưới giữa 2 frame (bàn 4, live). Cộng thêm mức thứ năm ở vòng 06/08: "nghi GK nhưng không xác nhận được" (hình áo xanh lá gần cầu môn).
- **Cầu thủ nằm sân gần arc (vòng 06 đoạn A, a_f0004):** nguyên nhân UNKNOWN — không mapping sang phạm lỗi / chấn thương / diving; cùng kỷ luật với peak 1030 trong dossier (1 frame không đủ kết luận).
- **Mảnh graphic ở frame chuyển cảnh (vòng 02, f0051):** KHÔNG phải scorebug live, KHÔNG dùng làm tỉ số — tỉ số chung cuộc vẫn UNKNOWN.

## 3. Thông số bổ sung đã đề xuất (tất cả đều ghi rõ nguồn + cách đo trong file vong-NN-params.md, chưa có cái nào thành luật)

### 3.1 Thông số / cách đếm mới (đề xuất, chưa quyết)

- **Rest-defence arrival time (vòng 01 S1):** thời gian từ lúc shot-threat xuất hiện tới lúc hậu vệ thứ hai về tới vùng sút; không ai về kịp thì ghi BLANK, không ghi 0.
- **Tách presser count thành 2 số (vòng 02 S1, củng cố ở P2-1):** (a) goal-side cover count, (b) off-lane presser (+ khoảng cách nếu đo được, không đo chắc thì BLANK). Nếu module chỉ ghi một số chung thì bàn 1 và bàn 4 (đều 0 cover nhưng presser khác nhau) bị gộp thành một số.
- **GK save prob có điều kiện theo lane + vị trí sút (vòng 01 S2 → vòng 02 S2):** base 0.69 hiện tại không điều kiện theo presser/góc/vị trí sút — vẫn là câu hỏi đo, chưa phải quyết định đổi số; cần đối chiếu cả 4 bàn + các chance peak 1380/2180/4030 (P2-3) trước khi đổi.
- **Tiêu chí penetration cho L12 (vòng 01 S3):** penetration = bóng tiến vào vòng cấm HOẶC qua line-cluster gần nhất theo hướng cầu môn; probing = còn lại.
- **Hướng presser cho file 34 (vòng 01 S4):** trước mặt / ngang / sau lưng là 3 trường hợp khác nhau; module pressing-from-trajectory phải ghi hướng approach, không chỉ solo/coordinated.
- **Đếm press-jump (vòng 05 S2, thang đo cho file 34, áp cho P2-4):** số lần cầu thủ phòng ngự rời cụm shape để lao lên áp sát người cầm bóng; vòng 05: 0/11 frame; đo bằng hành vi, không đo bằng cử chỉ.
- **Thang đo back-pressure survival cho 1v1 carry (vòng 07 S2):** số frame cận liên tiếp carrier giữ bóng dưới back-pressure; vòng 07: ≥5 frame, kết cục cuối UNKNOWN (chuỗi kết thúc do cắt cảnh, không do mất bóng).
- **Tiêu chí transition chase episode (vòng 08 S1):** đủ cả 3 điều kiện mới ghi episode — (a) carrier xác định được (bóng phân giải chắc gần chân), (b) chaser phía sau cùng hướng qua ≥2 frame, (c) chaser đang thu hẹp khoảng cách (mét BLANK thì ghi ở mức định tính). Tư thế giống chase ở 1–2 frame mà bóng không phân giải chắc chỉ là "chase-like posture (ứng viên)".

### 3.2 Quy tắc đo / quy tắc ghi (đã áp dụng trong cycle, chưa thành luật chung)

- **Shot frame bắt được là điều kiện tiên quyết (vòng 03 S1):** không có frame sút thì cover/presser tại thời điểm sút đều BLANK; không lấy số của frame trước sút thay thế.
- **Thang 4 mức bằng chứng bàn thắng ở 1fps (vòng 04 S1):** (1) frame sút đầy đủ (vòng 01, 02); (2) bóng bay + bóng trong lưới, thiếu tiếp xúc sút (vòng 04); (3) không có frame sút/bóng bay nào, chỉ có ăn mừng sau cắt cảnh (vòng 03). Mức (2) đủ xác nhận outcome = goal, KHÔNG đủ đo cover/presser tại thời điểm sút.
- **Thang GK dive (vòng 03 S2 → vòng 04 S2 → vòng 06):** 4 mức live + 1 mức "nghi nhưng không xác nhận" — xem §2.3, không gộp thành có/không.
- **Quy tắc mốc giờ kép (vòng 04 S3):** mỗi bàn ghi cả mốc dossier và mốc frame (frame đầu tiên cho thấy bàn thắng) kèm chênh lệch — vòng 04 chênh 2–3 giây, vượt dung sai ±1–2 giây từng giả định.
- **Tách state đội khỏi class chuyền (vòng 05 S1):** đoạn có thể mang state BUILD-UP ở mức đội trong khi mọi đường chuyền riêng lẻ đều BLANK; cấm suy ngược class từ state.
- **Quy tắc đoạn không-sút (vòng 05 S3):** vòng không có sút phải ghi rõ L15/GK/xG = BLANK và nêu giá trị riêng của nó (ca âm tính, mẫu containment), không coi là vòng "không có phát hiện".
- **Quy tắc kiểm chứng cửa sổ (vòng 06 S1):** cửa sổ pass 1 không khớp nhãn dossier thì ghi "nhãn chưa xác nhận trong cửa sổ này" và chuyển sang pool kiểm chứng bằng clip liên tục — không ép nhãn theo dossier, không kết luận dossier sai.
- **Actor của gesture ghi theo màu áo frame (vòng 06 S2):** không gộp gesture frame với gesture dossier khi actor khác màu áo.
- **Quy tắc mâu thuẫn số áo (vòng 07 S1):** ghi cả hai giá trị + frame nguồn + mức tin cậy, KHÔNG ghi đè dossier, KHÔNG đổi tên cầu thủ, chuyển pool kiểm chứng pass 2.
- **Phân biệt cận live 1v1 với cutaway (vòng 07 S3, tinh chỉnh L17):** cận live = còn bóng + ≥2 đấu sĩ + mặt sân → dữ liệu; cutaway = chỉ một cầu thủ, không bóng, không đối thủ → loại ra. Kiểm tra 3 yếu tố (bóng, ≥2 đấu sĩ, mặt sân/vạch).
- **Nhãn REPLAY bắt buộc trong event log (vòng 02 S4):** replay góc sau cầu môn trông giống live wide nếu xem rời từng frame — không gắn nhãn sẽ đếm trùng shot/goal hoặc tưởng live sau kickoff đã trở lại.
- **Quy tắc attack start khi đoạn bắt đầu bằng cutaway (vòng 02 S3):** frame rộng đầu tiên đã thấy bóng ở final-third thì attack start = BLANK, không lấy frame rộng đầu tiên làm mốc bắt đầu.
- **Giới hạn fatigue-visible ở frame tĩnh (vòng 08 S2, xác nhận dossier § W8):** dáng thẳng trong frame tĩnh không bằng tốc độ đo được; muốn tính walking/sprint share phải có clip liên tục + displacement qua nhiều frame. Mọi chỉ số energy từ vòng 08 = BLANK.
- **State ứng viên mới / được củng cố (tất cả chưa khóa thành luật):** STATIC GOAL-SIDE HOLD (bàn 1), MID-BLOCK CONTAINMENT (W1), COMPACT BLOCK (W2), DEEP COMPACT BLOCK (W8), FINAL-THIRD PROBING (W2/W8), POSSESSION RECYCLE (W7 lát 5102–5110, ứng viên có tranh chấp về ngưỡng), GOAL-SIDE RETREAT (vòng 03/04, chỉ là ứng viên mô tả chuyển động lùi), SINGLE-SIDE TRACKING (W4 lát rộng, nhãn mô tả phân biệt tracking với approach).

## 4. Mâu thuẫn với dossier / giữa hai bên — cần ba quyết (không vòng nào tự quyết thay)

1. **Scorer bàn 3 — dossier UNKNOWN vs frame ăn mừng số 42 SEMENYO (vòng 04).** Frame ăn mừng full-res đọc được số 42 trên quần (f0014) và lưng áo (f0017, f0027, f0033, f0035), tên sau lưng đọc được là SEMENYO ở f0027 (rõ nhất). Xử lý đã thống nhất: mức ĂN MỪNG = HIGH (cầu thủ số 42), mức NGƯỜI SÚT TRONG FRAME LIVE = BLANK, chưa frame-proven. Hệ quả: bàn 3 TÁCH KHỎI nhóm "3 bàn Haaland" của P2-1. Đề xuất cho ba: cập nhật CYCLE.md từ "scorer UNKNOWN" thành "scorer HIGH (celebration: #42 SEMENYO), chưa frame-proven" — hoặc giữ UNKNOWN nếu ba muốn chuẩn cao hơn (chỉ chấp nhận frame sút). Tới khi ba quyết, file này ghi cả hai mức.
2. **L15 bàn 3 — hệ thống đọc kiểm chứng một phần vs chiến thuật đọc THIẾU (vòng 04 §11, giữ nguyên tranh chấp).** Hệ thống đọc f0012 là bóng bay + f0013 là bóng trong lưới → L15 kiểm chứng một phần (0 cover ở frame bóng bay, presser tại thời điểm sút BLANK). Chiến thuật phóng to lại vùng cầu môn không phân giải chắc được bóng ở cả hai frame nên giữ L15 = THIẾU và ghi cách đọc hệ thống là "chưa được xác nhận", không phải đã bác bỏ. Cần clip liên tục quanh 3151–3154 hoặc replay mới phân xử.
3. **Cử chỉ giơ tay t≈5110, W7 — dossier ghi Liverpool vs frame cho thấy City (vòng 06).** Dossier ghi cầu thủ Liverpool giang tay ở t=5110; frame b_f0011 (t≈5110) cho thấy cầu thủ giơ tay rõ nhất là cầu thủ City áo xanh nhạt ở phía phải frame (cùng dáng tay đã có ở b_f0010; cử chỉ đỏ ở b_f0003 là t≈5102, vị trí khác). Cả hai bên độc lập cùng đọc ra màu áo xanh. Kết luận giữ nguyên: claim "Liverpool giang tay ở t=5110" = CHƯA ĐƯỢC XÁC NHẬN, có bằng chứng ngược ở mức màu áo. Cần ba quyết cách xử lý dossier (sửa thành City, giữ Liverpool kèm ghi chú "chưa phân xử", hay ghi cả hai cử chỉ).
4. **Phạm vi nhãn W7 (vòng 06).** Nhãn (PROBING, COMPACT BLOCK) chỉ đúng cho thời điểm mẫu t≈5100–5101; từ t≈5102 vùng bóng đã về giữa sân và block sát cầu môn của City ra ngoài frame. Giữ nhãn cho cả window 5100–5110 là mở rộng quá dữ liệu — giữ cách ghi hai lát cắt, không ghi một cặp state duy nhất cho cả window.
5. **State đoạn B vòng 06 — hệ thống CHƯA PHÂN LOẠI ĐƯỢC vs chiến thuật POSSESSION RECYCLE (ứng viên, tranh chấp về ngưỡng).** Hai bên đồng ý dữ liệu gốc (bóng không phân giải chắc, không sút, không cầu môn hoàn chỉnh trong frame từ b_f0002 trở đi). Khác nhau ở ngưỡng suy luận: hệ thống dừng ở BLANK khi bóng không đọc được; chiến thuật cho phép ứng viên state ở mức tin cậy trung bình, suy từ áo đỏ chiếm đa số visible quanh vùng bóng + hướng di chuyển của vùng bóng từ final-third về giữa sân + dossier. Vì vậy POSSESSION RECYCLE phải được đọc là ứng viên có tranh chấp về ngưỡng, không phải consensus hai bên. Điểm phụ: crop b01 cho thấy vạch vòng cấm + vòng cung ở góc phải-trên b_f0001 (không có cột gôn trong frame) — mép vòng cấm CÓ trong frame ở b_f0001.
6. **Số áo carrier W4 — dossier #11 vs frame cận số hai chữ số đầu 2 (vòng 07).** Điểm CHẮC: số có hai chữ số, bắt đầu bằng 2 — mâu thuẫn với #11 ở mức số chữ số + chữ số đầu, bất kể chữ số thứ hai là 2 hay 3. Điểm CHƯA GIẢI: chữ số thứ hai là 2 hay 3 — ở 360p là MƠ HỒ, không chọn một bên (chiến thuật đọc "22" ở quần b_f0004 + lưng b_f0008; hệ thống đọc "23" ở cùng frame b_f0008). Mọi chỗ dùng carrier này phải ghi "Liverpool carrier tóc vàng, số hai chữ số đầu 2 (2x, chữ số thứ hai chưa phân xử)", không ghi "#11", không ghi "22" hay "23" như số đã chốt. Learning L4/L9 dùng W4 (cơ chế back-pressure) KHÔNG bị ảnh hưởng — chỉ những chỗ dùng "#11" làm khóa nối mới phải dừng lại.
7. **W5 — dossier vs cửa sổ 3000–3005 (vòng 08).** Dossier ghi bóng ở biên phải, cầu thủ đỏ sprint từ phía sau-trái đuổi theo cầu thủ City mang bóng. Frame vòng 08 chỉ có khu vực vòng tròn giữa sân, không biên dọc hay cầu môn nào để xác nhận "biên phải"; bóng + carrier không phân giải chắc ở bất kỳ frame nào; tư thế giống chase chỉ ở 2/6 frame cuối. Vì vậy W5 ở cửa sổ này = KHÔNG KHỚP RÕ, chuyển pool kiểm chứng bằng clip liên tục — không kết luận dossier sai (dossier W5 vốn đã tự ghi "chưa rõ ai cầm bóng").
8. **Mâu thuẫn 3720 (vòng 01 §6, vẫn mở).** Nhãn CYCLE giữ Liverpool BUILD-UP tại t=3720, một ghi chú giờ 1 trước đó đọc là PROGRESSION — switch và vị trí bóng chính xác vẫn BLANK, cần clip liên tục quanh 3676–3720 để phân xử, không chọn một bên ở đây.
9. **Các mâu thuẫn đã được gỡ TRONG vòng (không còn mở, ghi lại để khỏi đào lại):** (a) vòng 03: bản nháp chiến thuật đọc GK set thấp thành dive + dứt điểm cột xa — đã rút lại sau crop thủ môn, bản chính thức ghi bàn 2 là lỗ hổng dữ liệu; (b) vòng 03: bản nháp đọc #42/DOKU ở frame ăn mừng bàn 2 — đã rút lại vì không đủ chắc ở 360p, không áp dụng lại cho vòng 04 (vòng 04 đạt chuẩn đọc nhiều frame full-res); (c) vòng 06: hệ thống ghi hình áo xanh lá gần cầu môn đoạn A là "chưa xác nhận là GK" — chiến thuật sửa theo hướng hệ thống ở a_f0004 (cầu thủ thấp sát đất, nguyên nhân UNKNOWN).

## 5. Việc còn dở — chuyển cho ba quyết hoặc cho cycle / lần chạy mới do ba ra lệnh

- **P2-2, P2-3, P2-4, P2-5 chưa làm** (bảng §1). Đặc biệt P2-2 cần mở rộng đoạn ra sau 2320 / 2830 / 3180 bằng clip liên tục; P2-3 cần mổ các peak 1380 / 2180 / 4030; P2-5 cần clip liên tục quanh các bàn và quanh 2260–2285 (câu hỏi set-piece vs bóng sống ở bàn 1).
- **Clip liên tục cần mở (đã xác định trong cycle, chưa chạy):** bàn 2 quanh t≈2805–2808 (frame sút + loại sút + GK dive + loại hình đưa bóng cuối); bàn 3 quanh t≈3151–3154 (tiếp xúc sút + presser tại thời điểm sút, phân xử L15 bàn 3); W5 quanh t=3000–3005; W7 quanh t=5100–5110 (phân xử actor cử chỉ + nhãn window); W4 quanh t=2395–2405 (phân xử chữ số thứ hai của carrier); đợt sau bàn 4 quanh 3676–3720 (phân xử mâu thuẫn 3720 + switch sau BUILD-UP).
- **Các quyết định đang chờ ba (không vòng nào tự quyết thay):** (1) scorer bàn 3 cập nhật CYCLE.md hay giữ UNKNOWN; (2) CROSS là chuyền (class file 61) hay action riêng — bàn 2 và bàn 3 đều giữ class = BLANK có chủ đích cho tới khi quyết; (3) cử chỉ t=5110 xử lý dossier ra sao; (4) số áo carrier W4 ghi 2x hay chờ clip phân xử; (5) POSSESSION RECYCLE và STATIC GOAL-SIDE HOLD có đưa vào catalog không; (6) nhãn W7 thu hẹp thành thời điểm mẫu hay tách hai lát cắt; (7) có mở clip liên tục cho các mốc ở trên hay không; (8) các thông số bổ sung ở §3 có đưa vào engine / khung đo hay không (đặc biệt: tách presser count thành 2 số, GK save prob có điều kiện, rest-defence arrival time).
- **C15 mở từ đầu cycle (ghi trong CYCLE.md, chưa đóng):** instruction mirror sync 2026-10-07; Drive `.instruction` chưa đọc lại trong cycle này.
- **Không tự nối dài trong im lặng:** mọi việc còn mở ở trên chuyển cho ba quyết hoặc cho một cycle / lần chạy mới do ba ra lệnh. Không có vòng mới nào được làm sau 17:36 trong lần chạy chốt này.

## 6. Đếm file thật trong cycle dir (đếm bằng `find`, lúc 17:38, không bịa số 1000)

- **Tổng cộng sau khi lưu file chốt này: 708 file** trong `~/workspace/SoccerAnalystAI/cycles/cycle-city-liv-8h-2026-11-03/` — gồm **61 file .md + 647 file .jpg**. (Đếm trước khi viết file chốt: 707 file / 60 file .md; file chốt này là file thứ 708.) Không đạt 1000 file, và file này không ghi 1000 — "hơn 1000 lần 1000 file" trong lệnh gốc được CYCLE.md hiểu là "làm tới cùng không dừng sớm", không phải chỉ tiêu số file đã đạt.
- **Phía hệ thống (vong-01 → vong-08): 232 file** — 32 file .md (8 vòng × 4: vong-NN.md, -players.md, -events.md, -params.md) + 200 frame .jpg 1fps (vòng 01: 0 frame riêng, dùng dossier; vòng 02: 51; vòng 03: 41; vòng 04: 41; vòng 05: 11; vòng 06: 17; vòng 07: 22; vòng 08: 17).
- **Phía chiến thuật (tactics/): 473 file** — 26 file .md (8 vòng × 3 + 1 file P2-1 + 1 file tactics-closing) + 447 file .jpg (389 frame trong tactics/frames-vong* + 58 sheet/crop/check).
- **Root cycle: 3 file .md** — CYCLE.md, INDEX.md, và file CLOSING.md này. (Tổng đối chiếu sau file chốt: 232 hệ thống + 473 chiến thuật + 3 root = 708, khớp đếm `find`.)
- Lưu ý đếm: dòng "Tổng file deliverable .md … 32" trong INDEX.md chỉ tính phía hệ thống, chưa tính 26 file chiến thuật + CYCLE.md + INDEX.md + file chốt — con số đầy đủ là 61 file .md sau file chốt này (32 hệ thống + 26 chiến thuật + 3 root).

## 7. Cổng và trạng thái deliverable

- ☐ Not done — toàn bộ cycle này. Lý do đủ cả ba: chưa đủ LAP-10X (mỗi vòng mới 1 lần làm, chưa có vòng lặp đối chiếu ref nào được ghi thành file vòng lặp), chưa có audit theo vòng (không có cặp audit_N → fixReport_N nào), chưa có QC độc lập (người viết vòng cũng là người chốt, không có vai trò QC riêng ký duyệt). Không ghi green_bug_free ở bất kỳ đâu trong file này.
- Không thanh toán, không đăng công khai, không gửi tin ra ngoài, không xóa vĩnh viễn, không deploy production trong lần chốt này. Không sửa engine, không sửa UI.
- Không có vòng mới nào được làm sau 17:36. Mọi việc còn mở ở §4, §5 chuyển cho ba quyết hoặc cho một cycle / lần chạy mới do ba ra lệnh.

## 8. File tham chiếu

- Kế hoạch cycle: `~/workspace/SoccerAnalystAI/cycles/cycle-city-liv-8h-2026-11-03/CYCLE.md` (tiến trình trong file này đã được cập nhật ở lần chốt để khớp INDEX.md — trước đó CYCLE.md vẫn ghi tới vòng 03).
- Index cycle: `~/workspace/SoccerAnalystAI/cycles/cycle-city-liv-8h-2026-11-03/INDEX.md` (đã cập nhật tới vòng 08 + P2-1 + dòng chốt này).
- File vòng hệ thống: `vong-0{1..8}/vong-0{1..8}.md`, `-players.md`, `-events.md`, `-params.md` trong cùng thư mục cycle.
- File vòng chiến thuật: `tactics/tactics-vong-0{1..8}.md`, `-players.md`, `-events.md`, `tactics/tactics-pass2-P2-1.md`, `tactics/tactics-closing-2026-11-03.md` trong cùng thư mục cycle.
- Frame: `vong-0{2..8}/frames/` (hệ thống) và `tactics/frames-vong*/` + `tactics/frames-vong07-hi/` + sheet/crop/check trong `tactics/`.
