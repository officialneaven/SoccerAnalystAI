# R-T3 — Rà soát cơ chế bằng chứng mỏng (thin evidence) cho bộ offball-100

☐ Not done. PROVISIONAL. Chưa qua LAP-10X, chưa qua QC độc lập, chưa được ba duyệt.

- Ngày viết: 2026-11-07.
- Yêu cầu: R-T3 trong `cycles/cycle-carrier-100-2026-11-07/REQUESTS-TO-OTHER-CHATS.md` mục 1 (bên engine gửi chat Chiến thuật; ba lệnh bổ sung 2026-11-07 12:02).
- Nguồn đặc tả: `modern-football/off-ball-movement-around-carrier-spec.md` §3 (cơ chế bằng chứng mỏng) và §7 BLANK; `modern-football/86-pattern-index.md` (mục A–U).
- Phạm vi rà soát của file này: CHỈ rà soát 8 cơ chế liệt kê ở §1–§8 dưới đây. Không viết code engine, không sửa dossier cũ, không sửa file 86, không sửa spec carrier.

## 0. Phương pháp rà soát (để engine kiểm chứng lại được)

- **Dossier đã lục:** toàn bộ 48 dossier file 73–120 trong `modern-football/` (file 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120 — file 86 là chỉ mục pattern, không phải dossier). Đọc mục pattern (§10) và mục nguồn của từng dossier; đọc toàn văn 5 dossier gốc của các cơ chế (file 97, 116, 117, 119, 120).
- **File tactics City–Liverpool đã lục:** pass2 `tactics-pass2-P2-2.md`, `tactics-pass2-P2-3.md` (+ events/params), `tactics-pass2-P2-4.md` (+ events/params, §5.5, §7, §8), `tactics-pass2-P2-5.md`; pass3 `tactics-pass3-C1.md` đến `tactics-pass3-C5.md` (+ events/params/players).
- **Từ khóa đã quét (toàn văn 48 dossier + file tactics):** tiếng Anh — `chase`, `clamp`, `swarm`, `press-out`, `press out`, `coordinated press`, `transition chase`; tiếng Việt — `kẹp`, `đuổi theo`, `truy đuổi`, `bám đuổi`, `nhân đôi`, `nhân ba`, `kèm đôi`, `1v1`, `lane`, `xoay vị trí`, `rotation`, `đổi trục`, `switch play`, `đảo cánh`, `chuyển hướng`, `phản công`, `counter-attack`, `transition`.
- **Kết quả quét từ khóa:** `chase` / `clamp` / `swarm` / `press-out` / `coordinated press` / `transition chase` = **0 kết quả** trong toàn bộ 48 dossier file 73–120 (các từ này chỉ xuất hiện trong file tactics City–Liverpool và trong spec carrier, không xuất hiện trong bất kỳ dossier nào). Từ `kẹp` = 0 kết quả trong 48 dossier.
- **Quy tắc chấm (theo file 86, giữ nguyên trong file này):**
  - Một ghi nhận chỉ được tính là "bằng chứng bổ sung" cho một cơ chế khi nó mô tả **cùng cơ chế** (cùng trigger + cùng shape/role + cùng diễn biến), không phải chỉ cùng chủ đề.
  - Ghi nhận ở mức nguyên tắc, đề xuất, bài tập (đối phương là hình nộm/đối tác tập), clip không lời, hoặc mức mô tả/chương chưa đọc transcript — đều KHÔNG nâng trạng thái.
  - Tham chiếu cùng kênh lặp lại luận điểm của chính mình KHÔNG tính là nguồn độc lập thứ hai.
  - Pattern xuất hiện một lần không được nâng thành luật chung.
  - "Ghi nhận liên quan" (cùng chủ đề, khác cơ chế) được liệt kê riêng ở từng mục để khỏi mất dấu, và ghi rõ **không nâng trạng thái**.
- **Kết luận tổng quát trước khi vào từng mục:** trong 8 cơ chế, **7 cơ chế xác nhận "không có bằng chứng" bổ sung** (T4, T5, T6, CA-1, LB-4, LB-5, file 117) và **1 cơ chế có ghi nhận liên quan nhưng KHÔNG nâng trạng thái** (LB-3 — xem §5). Không có cơ chế nào trong 8 cơ chế được nâng trạng thái nhờ đợt rà soát này.

---

## 1. T4 — Transition chase (đuổi từ sau trong chuyển trạng thái)

### 1.1 Cơ chế theo spec §3

- Định nghĩa chuẩn (P2-4 §2, vòng 08 S1): transition chase đủ chuẩn khi đủ cả 3 điều kiện — (a) carrier xác định được (bóng phân giải chắc gần chân), (b) chaser cùng hướng với carrier qua ≥2 frame, (c) chaser đang thu hẹp khoảng cách với carrier.
- Trạng thái trước rà soát: **0 ca đủ chuẩn** trong frame P2-4; chỉ 1 ứng viên tư thế ở f3004–f3005 (chase3000, chỉ đủ (b) ở mức tư thế; bóng + carrier không phân giải chắc, khoảng cách mét = BLANK). W5 đã bị loại khỏi catalog transition chase — phân xử FIXES-pass4 F2: W5 là chạy song song rồi phân kỳ, không phải chase (cả 3 điều kiện S1 đều trượt; bóng giữa sân, không phải biên phải; đỏ không đuổi). Pass3-C2 xác nhận lại: toàn cửa sổ 3000–3005 **không có event transition chase nào đạt chuẩn S1** và **không có pressing episode nào** (C2-events E6; C2-params: neo carrier KHÔNG CÓ, vector khoảng cách là SEPARATION, ngược với chase).
- P2-3 bổ sung thêm ca âm tính: "Episode transition chase / hậu vệ City chạy về vùng sút: 0 — rest-defence arrival time = BLANK" (P2-3-events); "Không có episode nào cho thấy hậu vệ City chạy về kịp/không kịp vùng sút… Không có transition chase nào của City để học cách City hồi vị" (P2-3 §3).

### 1.2 Đã lục những dossier nào

Toàn bộ 48 dossier file 73–120 (xem §0). Quét `chase`, `transition chase`, `đuổi theo`, `truy đuổi`, `bám đuổi`, `1v1`.

### 1.3 Kết quả: KHÔNG CÓ BẰNG CHỨNG bổ sung

**Xác nhận: không có bằng chứng.** Không dossier nào trong 48 dossier file 73–120 mô tả một episode transition chase đủ chuẩn S1 (carrier xác định + chaser cùng hướng ≥2 frame + thu hẹp khoảng cách trong chuyển trạng thái). Không dossier nào nhắc tới khái niệm transition chase.

### 1.4 Ghi nhận gần nhất (KHÔNG tính là bằng chứng cho T4 — ghi rõ vì sao)

| Ghi nhận | Nguồn | Vì sao KHÔNG tính là bằng chứng T4 |
|---|---|---|
| Tiền đạo hiện đại đuổi theo trung vệ và thủ môn đối phương, gây ra đường chuyền lỗi ở cao trên sân mà không cần chạm bóng | File 83 (§3, trigger pressing) | Đây là pressing cao có tổ chức (striker pressing CB/GK), không phải chase trong chuyển trạng thái; không có carrier đang di chuyển để đuổi từ sau, không có hướng/khoảng cách đo được, chỉ là ví dụ minh họa, không phải danh sách trigger đầy đủ |
| Mainoo truy đuổi, tranh chấp và thu hồi bóng sau khi mất bóng (hành động cá nhân) | File 104 (§chuyển đổi phòng ngự) | Chỉ mô tả hành động cá nhân, BLANK về shape có hệ thống, không nêu carrier bị đuổi, không nêu ai ép bóng đầu tiên hay số người tham gia; không đủ 3 điều kiện S1 |
| Openda: bóng dài/bóng phá lên cho tiền đạo, "đuổi theo và kéo đội lên cao" | File 84 (chuyển đổi tấn công, role Openda) | Tiền đạo đuổi theo BÓNG DÀI về phía trước, không phải đuổi theo một carrier từ phía sau; không có carrier–chaser, không có thu hẹp khoảng cách |
| Chỉ đạo sửa sai: Ray KHÔNG nên đuổi theo suốt quãng đường dài, thay vào đó áp sát ngay người có bóng còn Victor đoán trước đường chuyền chéo | File 79 (ví dụ sửa sai trận gặp Glenroy) | Đây là chỉ đạo huấn luyện (nói KHÔNG nên đuổi dài), không phải một episode chase quan sát được; chưa phải thông số pressing đã đo |
| C2 (quyết định 1v1) — carrier đọc tư thế hậu vệ rồi chọn hướng | File 77 | Đây là quyết định của CARRIER khi đối mặt 1v1, không phải hành vi của chaser đuổi theo carrier; khác vai trò, khác cơ chế |

### 1.5 Gợi ý bổ sung sau

- Mở clip liên tục City–Liverpool quanh cửa sổ chase3000 (f3000–f3005) và các cửa sổ chuyển trạng thái khác ở tốc độ khung hình cao hơn 1fps, để tìm ca chase đủ chuẩn S1 (đây là câu hỏi Q1 trong spec §8, chờ ba quyết — file này không tự quyết).
- Dossier queue: ưu tiên dossier về transition sau đoạt bóng / hồi vị phòng ngự (chủ đề lỗ hổng 5 file 86) có timeline trận thật, trong đó carrier và chaser đều phân giải được qua ≥2 frame liên tiếp.
- Cho tới khi có ca dương: engine sinh T4 thì ghi rõ là **hành vi giả định** (simulation), không phải hành vi học từ trận thật — theo P2-4 §5.5 và spec §3.

---

## 2. T5 — Coordinated press / clamp (2+ presser cùng kẹp một carrier)

### 2.1 Cơ chế theo spec §3

- Định nghĩa: 2 hậu vệ cùng áp sát một carrier trong cùng frame/frame kề; file 34 định nghĩa coordinated = 2+ presser trong 5 m — nhưng ngưỡng 5 m KHÔNG đo được ở 360p/1fps, nên P2-4 giữ ở mức định tính "2 người cùng kẹp" cho tới khi có nguồn đo mét.
- Trạng thái trước rà soát: **0 ca** trong toàn bộ pass 1 + P2-4. Mọi lần đếm clamp đều = 0 (P2-4 §2; P2-4-params M05: "mọi pha 1v1/duel đều chỉ có tối đa 1 presser gần carrier; không có frame nào 2 hậu vệ cùng kẹp 1 carrier"). P2-4-events E06 ghi rõ clamp = 0 ngay cả trong episode approach T1 (f1500–f1502).

### 2.2 Đã lục những dossier nào

Toàn bộ 48 dossier file 73–120 (xem §0). Quét `clamp`, `coordinated press`, `kẹp`, `nhân đôi`, `nhân ba`, `kèm đôi`, `hai người.*áp`, `áp sát.*cùng`.

### 2.3 Kết quả: KHÔNG CÓ BẰNG CHỨNG bổ sung

**Xác nhận: không có bằng chứng.** Không dossier nào trong 48 dossier file 73–120 mô tả 2+ presser cùng kẹp một carrier (không có episode nào có 2 hậu vệ cùng áp sát một carrier xác định, ở bất kỳ trận nào, bài tập nào). Từ `clamp` và từ `kẹp` đều = 0 kết quả trong toàn bộ 48 dossier.

### 2.4 Ghi nhận gần nhất (KHÔNG tính là bằng chứng cho T5 — ghi rõ vì sao)

| Ghi nhận | Nguồn | Vì sao KHÔNG tính là bằng chứng T5 |
|---|---|---|
| Low block bảo vệ half-space: bất kỳ cầu thủ đối phương nào ở half-space cũng lập tức bị nhân đôi, thậm chí nhân ba (LD-1) | File 111 (§tóm tắt, §vai trò; ví dụ Anh–Ghana, Bỉ–Iran, Uzbekistan–Bồ Đào Nha, Tây Ban Nha–Ả Rập Xê Út, World Cup 2026) | Đây là nhân đôi/nhân ba theo KHU VỰC (half-space) trong khối phòng ngự tổ chức lùi sâu, không phải 2 presser cùng lao vào kẹp một CARRIER đang có bóng; trigger là chuyền ngược về trung vệ / đối phương dâng lên, không phải carrier lộ bóng; vẫn thiếu số người chính thức và cự ly bằng mét (file 86 §P, §U) |
| Cầu thủ chạy cánh Arsenal lùi sâu kèm đôi cầu thủ chạy cánh PSG; PSG "lập tức bị kèm đôi ngay lập tức, ít không gian" | File 92 (§phòng ngự Arsenal, §kỳ vọng/kết quả) | Kèm đôi ở BIÊN trong low block tổ chức (2v1 trên cầu thủ chạy cánh, không nhất thiết là carrier đang có bóng); là bằng chứng phía phòng ngự giữ được block, không phải episode clamp lên một carrier; file 86 ghi rõ file 92 không đặt tên mẫu, không đưa vào chỉ mục |
| Pressing 6 người định hướng theo khoảng trống (GP-1): tiền đạo theo pivot đối phương, cánh theo hậu vệ biên, tiền vệ dâng cao, tiền vệ trung tâm ập vào | File 89 (§shape pressing, pattern GP-1) | Pressing theo KHÔNG GIAN, mỗi presser kèm một đối phương khác nhau — không phải 2 presser cùng kẹp 1 carrier; thiếu cự ly và cửa sổ thời gian đo được (file 86 lỗ hổng 2 vẫn mở) |
| Pressing cao kèm người từ phát bóng lên (PR-2): tiền đạo + CAM kèm 2 CB, 2 cánh kèm 2 FB, 2 trụ kèm nhau, CB dâng kèm số 10 | File 88 (pattern PR-2) | Kèm người 1–1 trên toàn sân từ phát bóng lên, không phải 2–1 kẹp một carrier; chỉ cho pha phát bóng lên, không phải pressing tầm cao liên tục (file 86 lỗ hổng 6 vẫn mở) |
| Hậu vệ biên dâng cao + pivot bị kéo về phía bóng → chỉ còn 1 pivot trước hàng thủ (W-1, pattern cảnh báo) | File 89 (pattern W-1) | Đây là cấu trúc cần TRÁNH (thủng lưới từ trả ngược), không phải một episode clamp; không có 2 presser nào kẹp carrier |

### 2.5 Gợi ý bổ sung sau

- Nguồn đo mét: cần một timeline trận thật ở góc rộng/tactical cam (không phải broadcast 360p/1fps) để đo được "2+ presser trong 5 m" theo đúng định nghĩa file 34 — hiện tại ngưỡng 5 m vẫn BLANK (spec §7.1; đây là câu hỏi Q3 trong spec §8, chờ ba quyết).
- Dossier queue: ưu tiên dossier về pressing phối hợp / gegenpressing có sơ đồ + tên cầu thủ + cự ly (chủ đề lỗ hổng 2 và lỗ hổng 6 file 86); dossier về low block có kèm đôi ở biên (kiểu file 92) chỉ bổ sung cho T5 nếu ghi rõ carrier bị kẹp + 2 presser cùng áp sát trong cùng một episode.
- Cho tới khi có ca dương: engine sinh T5 thì ghi rõ là **hành vi giả định** (simulation) — theo P2-4 §5.5 và spec §3; KHÔNG sinh clamp như phản ứng mặc định khi mất bóng (spec §4.2).

---

## 3. T6 — Press-out / swarm (rời cụm lao lên press cao)

### 3.1 Cơ chế theo spec §3

- Định nghĩa: 1 cầu thủ rời khỏi cụm/block của đội mình để lao lên áp sát carrier (press-jump), hoặc nhiều presser cùng lúc lao vào vùng bóng (swarm).
- Trạng thái trước rà soát: **0 ca** trong 90 frame rộng P2-4 + mọi cửa sổ âm tính pass 1 (vòng 05: 0/11; vòng 06A: 0/6; vòng 06B: 0/11; vòng 08B: 0/11; P2-3: 0 swarm trong 7 cửa sổ). P2-4 §8 verdict file 56: claim "đội không cầm bóng press bằng cách rời cụm lao lên" = THIẾU (counter-example ở mức quan sát) — nhưng "không bao giờ press-out" ở mức toàn trận thì chưa chứng minh được, chỉ ghi "không quan sát được trong các cửa sổ này". P2-3 bổ sung: "không thấy pressing swarm của City trong bất kỳ frame rộng nào" (M06, 7 cửa sổ); "không có bước lao ra tắc bóng tập thể nào" ở peak 1380.

### 3.2 Đã lục những dossier nào

Toàn bộ 48 dossier file 73–120 (xem §0). Quét `swarm`, `press-out`, `press out`, `lao lên`, `rời khối`, `dâng lên.*press`.

### 3.3 Kết quả: KHÔNG CÓ BẰNG CHỨNG bổ sung

**Xác nhận: không có bằng chứng.** Không dossier nào trong 48 dossier file 73–120 mô tả một episode press-out/swarm đủ chuẩn (một cầu thủ rời khỏi cụm shape của đội mình giữa một phase tổ chức để lao lên áp sát carrier, hoặc nhiều presser cùng lúc lao vào vùng bóng từ shape tổ chức). Từ `swarm` và `press-out` đều = 0 kết quả trong toàn bộ 48 dossier.

### 3.4 Ghi nhận gần nhất (KHÔNG tính là bằng chứng cho T6 — ghi rõ vì sao)

| Ghi nhận | Nguồn | Vì sao KHÔNG tính là bằng chứng T6 |
|---|---|---|
| Điều kiện dâng lên của hàng thủ 4 người: chỉ dâng khi đã có áp lực lên bóng và tiền vệ đã dồn sang; chuyền ngược không phải lúc nào cũng là tín hiệu dâng; cảnh báo dâng lên khi không có áp lực lên bóng là nguy hiểm | File 113 (§nguyên tắc phòng ngự hàng thủ 4 người) | Đây là NGUYÊN TẮC huấn luyện về điều kiện dâng lên, không phải một episode press-out quan sát được; không có số người/cự ly/thông số, không đặt tên pattern; file 113 tự ghi "KHÔNG lấp lỗ hổng 6 (pressing chỉ được nhắc như khoảnh khắc dâng lên/thu hẹp sân có điều kiện)" |
| Pressing cao kèm người từ phát bóng lên (PR-2) — đội pressing bắt đầu ở vị trí cao ngay từ phát bóng lên | File 88 (pattern PR-2) | Đội pressing ĐÃ Ở vị trí cao từ đầu (restart), không phải rời khỏi cụm/block giữa phase để lao lên; khi đối thủ thoát pressing thì lùi về 4-4-2 (PR-4) — chính quy tắc lùi về này cho thấy đa số đội không duy trì kèm người toàn sân cả trận (file 86 §H) |
| Gegenpressing 6 người sau mất bóng (GP-1): trigger = đối thủ chuyền ngược về sau, hoặc tiền đạo ép trung vệ chuyền ngang | File 89 (pattern GP-1) | Đây là counter-pressing SAU MẤT BÓNG (chuyển trạng thái), không phải press-out từ shape phòng ngự tổ chức; thiếu cự ly và cửa sổ thời gian đo được; file 86 lỗ hổng 2 vẫn mở |
| Pressing ngược ngay sau mất bóng trong từng đợt tập phá low block (file 94: mất bóng → pressing ngay; đối phương cố thoát khỏi khối thấp → pressing để tạo cơ hội sút) | File 94 (§tóm tắt, §lấp lỗ hổng) | Chỉ có trigger trong BÀI TẬP (đối phương là đội tập, không phải trận đấu), thiếu số người và cự ly; file 86 ghi rõ "chỉ là bài tập, nên lỗ hổng 2 vẫn mở" |
| Pressing 4-1-4-1 phối hợp của City (Haaland chạy pressing cong, Cherki + Enzo gây sức ép lên pivot), "cuối cùng ép Sunderland mắc lỗi" | File 120 (giả thuyết H-120c, mức mô tả) | Mức MÔ TẢ, chưa đọc transcript; trigger pressing, cường độ và khoảng cách đều BLANK; không nói pressing cao được duy trì cả trận; không mô tả ai rời cụm để lao lên — chỉ nói cấu trúc pressing phối hợp trong một trận |
| Thử cấu trúc pressing kim cương ở tuyến giữa, đặt tiền vệ phá bóng ở vị trí kim cương để nhảy lên cướp bóng ở khu vực số 6 đối phương | File 106 (§đề xuất thử nghiệm) | Đây là ĐỀ XUẤT thử nghiệm (chưa làm), không phải episode quan sát được; không có trigger chính thức, số người hay cự ly |
| Cấu trúc pressing kim cương yếu trước 10 người (MU trước Man City 10 người); pressing tuyến trên ở các khoảnh khắc | File 102; file 105 | Chỉ là chẩn đoán lỗi / pressing ở các khoảnh khắc, không phải press-out/swarm có episode; file 86 ghi rõ không video nào có pressing cao duy trì cả trận (mục O.6) |

### 3.5 Gợi ý bổ sung sau

- Mở clip liên tục City–Liverpool (P2-4 §10 Q1, spec §8 Q1) để tìm tín hiệu khởi phát press — 1fps/360p đủ đếm hành vi, không đủ thấy tín hiệu khởi phát; hoặc dùng một trận khác có góc tactical cam rộng, đo press-jump count theo vòng 05 S2.
- Dossier queue: ưu tiên dossier về pressing tầm cao liên tục cả trận (lỗ hổng 6 file 86 — hiện chỉ có D4/PR-2 ở pha phát bóng lên) và về counter-pressing có đủ trigger + số người + cự ly (lỗ hổng 2).
- Cho tới khi có ca dương: engine sinh T6 thì ghi rõ là **hành vi giả định** (simulation) — theo P2-4 §5.5 và spec §3, §5.3 ràng buộc 6; tiêu chí V11 trong spec §6 đếm số lần engine sinh T5/T6 trong một trận để đối chiếu với 0 ca trong trận City–Liverpool.

---

## 4. CA-1 — Phản công từ khối chặt chẽ sau khi mời đối thủ dâng lên (file 116)

### 4.1 Cơ chế theo spec §3

- Nguồn duy nhất: file 116 (@TheCoachesVoice, David Webb — Coaching Clinic, ví dụ Georgia thắng Portugal 2-0 ở Euro 2024).
- Nội dung ở mức mô tả: đội phòng ngự chủ động mời đối thủ dâng lên (chương 23:15 "Inviting the opposition on"), rồi phản công từ khối chặt chẽ (chương 25:02 "Countering from a compact shape"); nền 3-5-2, chuyển sang 4-3-3 tùy kiểu đối thủ; pressing bật/tắt theo đối thủ.
- Trạng thái: PROVISIONAL, mức mô tả. Chưa có số người, cự ly, trigger chính xác, cửa sổ 10 giây; chưa đọc transcript. File 86 §T: CA-1 KHÔNG lấp lỗ hổng 5.

### 4.2 Đã lục những dossier nào

Toàn bộ 48 dossier file 73–120 (xem §0). Quét `phản công`, `counter-attack`, `counter attack`, `transition`, `fast break`, `mời.*dâng`, `khối chặt`.

### 4.3 Kết quả: KHÔNG CÓ BẰNG CHỨNG bổ sung

**Xác nhận: không có bằng chứng.** Không dossier nào khác trong 48 dossier mô tả cùng cơ chế CA-1 (mời đối thủ dâng lên từ khối chặt chẽ rồi phản công). Không có nguồn độc lập thứ hai cho CA-1. Số người tham gia phản công, cự ly giữa các tuyến khi phản công, trigger phản công chính xác, tốc độ và số đường chuyền trong pha phản công — tất cả vẫn BLANK như file 116 §9 đã ghi.

### 4.4 Ghi nhận liên quan (KHÔNG tính là bằng chứng cho CA-1 — ghi rõ vì sao)

| Ghi nhận | Nguồn | Vì sao KHÔNG tính là bằng chứng CA-1 |
|---|---|---|
| Pháp dẫn đầu giải về fast break, ghi nhiều bàn nhất từ fast break; 50% bàn thắng của Pháp đến trong vòng 3 đường chuyền sau khi giành lại bóng | File 97 (§tóm tắt, giả thuyết 3) | Đây là tốc độ chuyển đổi SAU KHI GIÀNH BÓNG của Pháp (transition nhanh), không phải cơ chế "mời đối thủ dâng lên từ khối chặt chẽ"; mẫu số là bàn thắng chứ không phải số lần đoạt bóng, không có quy tắc 10 giây; file 86 ghi rõ chỉ là ghi nhận cạnh TR-1, không thay thế TR-1 |
| Tấn công trực diện ngay sau đoạt bóng cao, tiền vệ băng lên (TR-1, một phần) | File 89 (pattern TR-1) | Trigger là ĐOẠT BÓNG CAO (đặc biệt sau gegenpressing), không phải mời đối thủ dâng lên từ khối chặt; chỉ có tỉ lệ bàn thắng từ đợt cầm bóng dưới 10 giây (mẫu số là bàn thắng), không có quy tắc 10 giây sau đoạt bóng; file 86 lỗ hổng 5 vẫn mở |
| Săn bóng hai sau bóng dài của trung vệ, rồi pressing đoạt bóng cao và tấn công nhanh (GP-2) | File 89 (pattern GP-2) | Trigger là trung vệ đối phương PHÁT BÓNG DÀI lên trên, không phải mời đối thủ dâng lên; là săn bóng hai ở tuyến giữa, không phải phản công từ khối chặt chẽ |
| Clip 1:06 không lời, nhãn counter-pressing ở ném biên (UTR 0-0 TWE phút 39) | File 99 (toàn bộ dossier) | Chỉ là ví dụ hình ảnh gắn nhãn counter-pressing, toàn bộ checklist BLANK, không xác định được đội thực hiện; file 86 ghi rõ "không bổ sung yếu tố nào cho lỗ hổng 2 và không đặt được giả thuyết test được nào" |
| Hậu vệ biên dâng cao để lại khoảng trống phía sau cho phản công (MU trước Man City 10 người) | File 102 (§rest defence) | Đây là ĐIỂM YẾU bị khai thác (khoảng trống sau lưng hậu vệ dâng cao), không phải một cơ chế phản công có tổ chức từ khối chặt chẽ; không có shape, số người hay trigger phản công |
| Newcastle: khi đoạt bóng thì phản công nhanh, có chủ đích; khối 4-5-1 chặt, bịt trung lộ | File 89 (§phòng ngự tổ chức) | Mô tả chung "phản công nhanh" sau đoạt bóng, không có cơ chế mời đối thủ dâng lên, không có số người/cự ly/trigger; là mô tả hệ thống, không phải episode CA-1 |

### 4.5 Gợi ý bổ sung sau

- Đọc transcript file 116 (video David Webb, @TheCoachesVoice): transcript chưa đọc được ngày 07/11 do bảng transcript của YouTube kẹt trong trình duyệt (file 86 §T — cả 5 video ngày 07/11 đều kẹt, không 429, không tường đăng nhập). Khi đọc được, cần lấy: số người tham gia phản công, vị trí đoạt bóng, khoảng trống sau lưng hàng thủ đối phương, tốc độ/số đường chuyền trong pha phản công, shape pressing theo từng đối thủ (giả thuyết H-116a/b/c trong file 116 §9).
- Clip liên tục: timeline thật trận Georgia–Portugal 2-0 (Euro 2024) — đo shape lúc đoạt bóng và số người tham gia phản công (cách test H-116a đã ghi trong file 116).
- Dossier queue: ưu tiên dossier về transition 10 giây đầu sau đoạt bóng (lỗ hổng 5 file 86) có số lần đoạt bóng làm mẫu số, không chỉ tỉ lệ bàn thắng.
- Cho tới khi có transcript: engine sinh CA-1 thì ghi rõ là **hành vi giả định ở mức mô tả** (chưa có số người/cự ly/trigger), không dùng làm tham số — theo spec §7.4.

---

## 5. LB-3 — Phá lane sớm + xoay vị trí lấp lane (file 97)

### 5.1 Cơ chế theo spec §3

- Nguồn duy nhất: file 97 (@ModernSoccerCoachTV, Pháp — Deschamps).
- Nội dung: phá các lane của block càng sớm càng tốt — tiền vệ và tiền đạo phối hợp một-hai chạm trong không gian hẹp, chuyền tịnh tiến vào số 10/số 9 (kể cả những đường chuyền vào số 10 và số 9 mà đa số đội tránh), cầu thủ có bóng di chuyển sau chuyền tới khoảng trống khác, cầu thủ không bóng lấp lane bị bỏ trống, mối quan hệ ba cầu thủ tạo overlap/underlap, di chuyển cả từ thấp lên cao lẫn từ cao xuống thấp; khi block co lại thì half-space và overload ở biên mở ra.
- Trạng thái: PROVISIONAL, một phần. Thiếu shape số theo phase, tên đối thủ, kết quả trận cụ thể. File 86 §L: LB-3 KHÔNG lấp lỗ hổng 3.

### 5.2 Đã lục những dossier nào

Toàn bộ 48 dossier file 73–120 (xem §0). Quét `lane`, `xoay vị trí`, `rotation`, `phá lane`, `số 10`, `giữa hai tuyến`, `low block`, `phá block`.

### 5.3 Kết quả: CÓ GHI NHẬN LIÊN QUAN, NHƯNG KHÔNG NÂNG TRẠNG THÁI

**Kết luận: tìm thêm được ghi nhận liên quan, nhưng KHÔNG có bằng chứng bổ sung đủ chuẩn — LB-3 giữ nguyên trạng thái PROVISIONAL, một phần, single-source.** Không dossier nào khác mô tả cùng cơ chế LB-3 (chuyền tịnh tiến vào số 10/số 9 + xoay vị trí lấp lane bị bỏ trống trước low block zonal). Các ghi nhận dưới đây cùng chủ đề "phá block" nhưng khác cơ chế, khác đội, khác bối cảnh — ghi rõ để khỏi mất dấu, không tính là nguồn lặp lại cho LB-3.

### 5.4 Ghi nhận liên quan (KHÔNG nâng trạng thái — ghi rõ vì sao)

| Ghi nhận | Nguồn | Vì sao KHÔNG nâng LB-3 |
|---|---|---|
| Kim cương chiếm trung lộ + hậu vệ trái bó vào lấp khoảng trống + chạy ngược đà khai thác | File 108 (@atomicanalyst, Flick — kim cương Barcelona trước Athletic; video sơ đồ không lời bình) | Gần LB-3 ở ý "lấp khoảng trống trung lộ", nhưng khác cấu trúc (kim cương, không phải chuyền tịnh tiến vào số 10/số 9 + xoay vị trí lấp lane) và khác vai trò (hậu vệ trái lấp khoảng trống, không phải cầu thủ không bóng lấp lane); tên cầu thủ và đường chuyền cụ thể đều BLANK, tỉ số và tần suất lặp lại không được nêu — file 86 ghi rõ "chưa đủ thành mã mới" |
| Dồn biên mở trung lộ, rồi chính người nhận bóng giữa các tuyến đổi thành người chạy chồng biên (2 tình huống, Real Madrid–Leipzig) | File 107 (§tình huống bàn thứ nhất; giả thuyết (a)) | Gần LB-2 (chồng biên làm mồi nhử) và LB-3 (phá vào trong block) nhưng đi qua biên trước khi vào trung lộ, và người chạy là chính người nhận bóng vừa chuyền đi; chỉ trong 2 tình huống của một trận, không có số người/cự ly/tần suất lặp lại — file 86 ghi rõ "chưa đủ thành mã mới" |
| Chuyển hướng kéo khối dịch chuyển + cầu thủ chạy cánh nhận bóng gần vòng cấm, kéo hậu vệ rồi trả bóng lại + kim cương quanh vòng cấm kết thúc bằng trả ngược có chủ đích (3 tình huống, Arsenal–Lille 3-0) | File 109 (§tóm tắt, §ghi nhận bổ sung) | Gần ghi nhận kim cương ở file 108 nhưng khác vị trí (quanh vòng cấm thay vì trung lộ) và khác chức năng (tìm đường trả ngược thay vì lấp khoảng trống trung lộ); chỉ trong 3 tình huống của một trận, tên cầu thủ làm cầu nối còn PROVISIONAL — file 86 ghi rõ "chưa đủ thành mã mới" và "KHÔNG tính là nguồn lặp lại cho LB-1/LB-2/LB-3" |
| Bài tập Brentford B: chuyển hướng ít nhất một lần → số 10 nhận bóng giữa hai tuyến ở tư thế nửa xoay → chọc khe cho hậu vệ biên → tạt vào cột gần (trung phong kéo hậu vệ) và cột xa (số 10/hậu vệ biên phía đối diện); quá tải biên 3 người; luân chuyển tiền vệ | File 93 (§3 mẫu tấn công, §giả thuyết 1); file 94 (đoạn trích, đảo cánh liên tục + quá tải biên) | Có chung yếu tố "số 10 nhận bóng giữa hai tuyến", nhưng đây là BÀI TẬP (đối phương là hình nộm/đối tác tập, không có kết quả trận đấu), chuỗi khác LB-3 (chọc khe ra biên rồi tạt, không phải chuyền tịnh tiến vào số 10/số 9 + xoay vị trí lấp lane), đội khác (Brentford B, không phải Pháp); file 86 ghi rõ "không đưa vào chỉ mục và không tính là đã lấp lỗ hổng 3" |
| Điều chỉnh tấn công 3-1 sang 2-1 (Mendes dâng cao) khi đối thủ không pressing quyết liệt; giữ đội hình chặt, không bám người theo chuyển động xoay vị trí, ép bóng ra biên, cầu thủ chạy cánh lùi sâu kèm đôi (PSG–Arsenal) | File 92 (§ghi nhận bổ sung, giả thuyết 1–3) | Đây là phía PHÒNG NGỰ low block giữ được (Arsenal) + điều chỉnh theo tình huống trong một trận, không phải cơ chế phá lane của bên tấn công; file 86 ghi rõ "không đặt tên mẫu, nên không đưa vào chỉ mục" |

### 5.5 Gợi ý bổ sung sau

- Cần một video/trận thứ hai độc lập mô tả CÙNG cơ chế (chuyền tịnh tiến vào số 10/số 9 giữa hai tuyến + cầu thủ không bóng lấp lane bị bỏ trống, trước low block zonal) kèm shape số theo phase, tên đối thủ và kết quả trận — hiện tại vẫn thiếu cả ba (file 97 §10, file 86 §L).
- Dossier queue: ưu tiên dossier về phá low block có kết quả trận thật, mẫu phá thành công lặp lại trước low block mạnh (lỗ hổng 3 file 86, mục U.3).
- Cho tới khi có nguồn thứ hai: LB-3 giữ nguyên PROVISIONAL, một phần, single-source; engine không nâng thành luật chung, không dùng làm tham số chốt (spec §7.4).

---

## 6. LB-4 — Thói quen tấn công biên lặp lại, rèn qua tập luyện (file 119)

### 6.1 Cơ chế theo spec §3

- Nguồn duy nhất: file 119 (@atomicanalyst, Arteta — Arsenal).
- Nội dung ở mức CLAIM trong mô tả: Arsenal dùng các ý tưởng tấn công biên được định nghĩa rõ ràng và lặp lại được để phá "mọi low block của đối thủ"; các thói quen được rèn vào một nhóm cầu thủ qua việc lặp lại nghiêm ngặt trên sân tập trong nhiều năm.
- Trạng thái: PROVISIONAL, mức claim trong mô tả. CHƯA có cơ chế cụ thể — di chuyển / chuyền / vị trí / thứ tự đều BLANK hoàn toàn (spec §7.4: "engine KHÔNG được tự suy cơ chế cho LB-4").

### 6.2 Đã lục những dossier nào

Toàn bộ 48 dossier file 73–120 (xem §0). Quét `wide`, `tấn công biên`, `thói quen`, `lặp lại`, `tập luyện`, `low block`, `phá block`.

### 6.3 Kết quả: KHÔNG CÓ BẰNG CHỨNG bổ sung

**Xác nhận: không có bằng chứng.** Không dossier nào khác trong 48 dossier mô tả các ý tưởng tấn công biên cụ thể của Arteta/Arsenal, cũng không dossier nào xác minh claim "phá mọi low block" hay tính lặp lại được của các thói quen đó. Cơ chế cụ thể của LB-4 (di chuyển nào, chuyền nào, vị trí nào, thứ tự ra sao, nhóm cầu thủ nào, ví dụ trận nào) vẫn BLANK hoàn toàn.

### 6.4 Ghi nhận liên quan (KHÔNG tính là bằng chứng cho LB-4 — ghi rõ vì sao)

| Ghi nhận | Nguồn | Vì sao KHÔNG tính là bằng chứng LB-4 |
|---|---|---|
| Hiệp một Arsenal đánh biên phải bằng cầu thủ chạy cánh sát biên đấu tay đôi và tạt vào vòng cấm, nhưng Lille đã chuẩn bị sẵn — 5 cầu thủ phòng ngự khu vực đó, bịt các đường chuyền và xử lý các quả tạt — nên kiểm soát bóng không chuyển thành cơ hội rõ rệt ổn định; hiệp hai Arsenal ĐỔI cách tiếp cận (đưa bóng sang cánh trái để kéo khối dịch chuyển rồi chuyển hướng nhanh sang phải) | File 109 (§tóm tắt, §tình huống bàn thứ nhất) | Đây là MỘT trận (Arsenal–Lille 3-0) trước MID-block 4-1-4-1, không phải low block; và cách đánh biên phải ở hiệp một THẤT BẠI (phải đổi cách tiếp cận ở hiệp hai) — ngược với claim "thói quen lặp lại được phá mọi low block" của LB-4; file 86 ghi rõ "KHÔNG tính là nguồn lặp lại cho LB-1/LB-2/LB-3" và không đóng góp pattern mới |
| Dồn phối hợp sang một biên rồi chuyển hướng nhanh sang biên đối diện, khoảng trống trung lộ mở ra cho người nhận bóng giữa các tuyến (Real Madrid–Leipzig, 2 tình huống) | File 107 (giả thuyết (a)) | Cơ chế là "dồn biên MỞ TRUNG LỘ", không phải "tấn công biên lặp lại được phá low block"; đội khác (Real Madrid), chỉ 2 tình huống một trận, không có tính lặp lại qua tập luyện |
| Nguyên tắc phá low block: giãn rộng tối đa, chuyển bóng nhanh và liên tục từ biên này sang biên kia, dụ pressing bằng cách lùi bóng sâu, cánh thuận chân thay vì cắt vào trong | File 111 (§tấn công tổ chức của đội tấn công) | Chỉ là NGUYÊN TẮC, video tự nói "không đơn giản" và "nhiều lúc chỉ còn trông vào sáng tạo cá nhân" — không phải thói quen cụ thể đã rèn, không có di chuyển/chuyền/vị trí/thứ tự; file 86 ghi rõ "chỉ là nguyên tắc… nên không thành mã phá low block mới" |
| Bài tập Brentford B: quá tải biên 3 người (hậu vệ biên + số 10 + tiền vệ trung tâm), chuyển hướng → số 10 giữa tuyến → chọc khe biên → tạt cột gần/cột xa | File 93 (§3 mẫu tấn công); file 94 (§tóm tắt) | Đây là cơ chế biên CỤ THỂ trong bài tập, nhưng của Brentford B (không phải Arteta/Arsenal), đối phương là hình nộm/đối tác tập, không có kết quả trận đấu; không xác minh được thói quen của Arsenal; file 86 ghi rõ không đưa vào chỉ mục |
| Cánh trái Shaw–Rashford "ghim biên và đi bóng mở khóa" trước Everton | File 103 (§nhãn giả thuyết) | Chỉ là GIẢ THUYẾT một trận, không kiểm chứng bằng nhiều trận/xPts/sức mạnh đối thủ; Everton không được trình bày như khối thấp thuần túy; file 86 ghi rõ "không củng cố LB-1/LB-2 và không lấp lỗ hổng 3" |

### 6.5 Gợi ý bổ sung sau

- Đọc transcript file 119 (video Arteta, @atomicanalyst): transcript chưa đọc được ngày 07/11 do bảng transcript của YouTube kẹt trong trình duyệt (file 86 §T). Khi đọc được, cần lấy: các ý tưởng biên cụ thể là gì (di chuyển, chuyền, vị trí, thứ tự), nhóm cầu thủ nào thực hiện, ví dụ trận đấu cụ thể nào, bằng chứng nào cho claim "mọi low block" (giả thuyết H-119a/b trong file 119 §9).
- Dossier queue: ưu tiên dossier về Arsenal/Arteta trước low block có nhiều trận (đo độ ổn định của cùng một mẫu tấn công biên qua nhiều trận — cách test H-119b đã ghi trong file 119 §9).
- Cho tới khi có transcript: LB-4 vẫn là mức claim, BLANK hoàn toàn về cơ chế; engine KHÔNG implement thành rule (spec §2.3, §7.4).

---

## 7. LB-5 — Đổi trục sang biên khi trung lộ bị chặn (file 120)

### 7.1 Cơ chế theo spec §3

- Nguồn duy nhất: file 120 (@A9_sportss, Man City gặp Sunderland 4-4-2 chặt chẽ).
- Nội dung ở mức mô tả: khi Sunderland chặn trung lộ, City đổi cách tiếp cận — dùng xoay vị trí (rotations) và tấn công biên để tạo cơ hội tạt bóng; nền build-up 3-1; vai trò inverted của hậu vệ biên (Gvardiol), di chuyển của tiền vệ tấn công (Cherki), vị trí của tiền vệ trung tâm (Enzo Fernández).
- Trạng thái: PROVISIONAL, mức mô tả. Cần transcript xác minh (pha xoay nào, tạt từ đâu, hiệu quả ra sao). Không tỉ số, không thông số — file 86 §T: LB-5 KHÔNG lấp hoàn toàn lỗ hổng 3 (một trận duy nhất, single-source, chưa có chi tiết lặp lại được và chưa có bằng chứng hiệu quả).

### 7.2 Đã lục những dossier nào

Toàn bộ 48 dossier file 73–120 (xem §0). Quét `xoay vị trí`, `rotation`, `đổi trục`, `switch play`, `chuyển hướng`, `đảo cánh`, `tấn công biên`, `tạt`, `4-4-2`, `trung lộ.*chặn`.

### 7.3 Kết quả: KHÔNG CÓ BẰNG CHỨNG bổ sung

**Xác nhận: không có bằng chứng.** Không dossier nào khác trong 48 dossier mô tả cùng cơ chế LB-5 (trung lộ bị chặn bởi khối 4-4-2 chặt chẽ → xoay vị trí + tấn công biên tạo cơ hội tạt, trên nền build-up 3-1). Không có nguồn độc lập thứ hai cho LB-5. Pha xoay nào, tạt từ đâu, hiệu quả ra sao, tỉ số trận đấu — tất cả vẫn BLANK như file 120 §9 đã ghi.

### 7.4 Ghi nhận liên quan (KHÔNG tính là bằng chứng cho LB-5 — ghi rõ vì sao)

| Ghi nhận | Nguồn | Vì sao KHÔNG tính là bằng chứng LB-5 |
|---|---|---|
| Đưa bóng sang cánh trái để kéo khối Lille dịch chuyển rồi chuyển hướng nhanh sang phải, cầu thủ chạy cánh nhận bóng gần vòng cấm hơn, kéo hậu vệ theo rồi trả bóng lại (Arsenal–Lille 3-0, 3 tình huống) | File 109 (§tóm tắt, §tình huống bàn thứ nhất) | Cùng họ "chuyển hướng kéo khối", nhưng khác cơ chế: đối phương là MID-block 4-1-4-1 (không phải 4-4-2 chặt chẽ chặn trung lộ), không có xoay vị trí (rotations), kết thúc bằng TRẢ NGƯỢC có chủ đích chứ không phải tạt tạo cơ hội; chỉ 3 tình huống một trận, tên cầu thủ làm cầu nối còn PROVISIONAL — file 86 ghi rõ "chưa đủ thành mã mới" |
| Dồn phối hợp sang một biên rồi chuyển hướng nhanh sang biên đối diện, khoảng trống trung lộ mở ra cho người nhận bóng giữa các tuyến (Real Madrid–Leipzig) | File 107 (giả thuyết (a)) | Cùng họ "chuyển hướng", nhưng mục đích là MỞ TRUNG LỘ (ngược với LB-5: bỏ trung lộ sang biên tạo cơ hội tạt); chỉ 2 tình huống một trận, không có số người/cự ly/tần suất lặp lại |
| PSG xoay vị trí liên tục, dồn ra biên và rời xa trung lộ; chuyển cánh nhanh để cô lập cầu thủ chạy cánh 1v1 ở phía đối diện — nhưng PSG vẫn bị kèm đôi ngay lập tức, ít không gian | File 92 (§PSG tấn công tổ chức, §kỳ vọng/kết quả) | Có xoay vị trí + chuyển cánh trước low block (Arsenal), nhưng phía PHÁ THẤT BẠI (kèm đôi ngay lập tức, ít không gian), không tạo được cơ hội tạt như LB-5 claim; verdict INCONCLUSIVE; file 86 ghi rõ "không đặt tên mẫu" và "không tính là đã lấp lỗ hổng 3" |
| Nguyên tắc: chuyển bóng nhanh và liên tục từ biên này sang biên kia; chuyền chuyển biên nhanh loại bỏ cầu thủ then chốt ở half-space | File 111 (§tấn công tổ chức, §đường chuyền chuyển biên nhanh) | Chỉ là NGUYÊN TẮC chuyển biên, không phải cơ chế "đổi trục khi trung lộ bị chặn" với rotations + tạt; không có đội/trận/pha cụ thể |
| Bài tập Brentford B: yêu cầu ít nhất một lần chuyển hướng trước khi chuyền lên; đảo cánh liên tục để kéo giãn khối thấp và tạo quá tải | File 93 (§giả thuyết 1, §tổ hợp bài tập 1); file 94 (P1 — đảo cánh 1:42–1:51) | Chuyển hướng là YÊU CẦU BÀI TẬP (đối phương hình nộm/đối tác tập), không phải phương án đổi trục trong trận khi trung lộ bị chặn; chuỗi tiếp theo là chọc khe cho hậu vệ biên rồi tạt — gần LB-5 ở bước cuối (tạt) nhưng khác trigger và khác đội; file 86 ghi rõ không đưa vào chỉ mục |
| Pressing 4-1-4-1 phối hợp của City trong cùng trận (Haaland chạy pressing cong, Cherki + Enzo gây sức ép lên pivot) | File 120 (giả thuyết H-120c, mức mô tả) | Đây là ghi nhận PHÒNG NGỰ trong cùng một dossier, không phải bằng chứng bổ sung cho LB-5 (phía tấn công); vẫn ở mức mô tả, trigger/cự ly BLANK; không tính là nguồn thứ hai cho chính LB-5 |

### 7.5 Gợi ý bổ sung sau

- Đọc transcript file 120 (video Man City–Sunderland, @A9_sportss): transcript chưa đọc được ngày 07/11 do bảng transcript của YouTube kẹt trong trình duyệt (file 86 §T). Khi đọc được, cần lấy: pha xoay nào (ai xoay với ai), tạt từ đâu (biên nào, vị trí nào), người tạt và người nhận trong vòng cấm, hiệu quả ra sao (tỉ số, số cơ hội tạo ra) — giả thuyết H-120a/b trong file 120 §9.
- Clip liên tục: timeline thật trận Man City–Sunderland — đo shape tấn công trước/sau khi trung lộ bị chặn (cách test H-120a đã ghi trong file 120 §9).
- Dossier queue: ưu tiên dossier về đổi trục / switch play trước khối 4-4-2 chặt chẽ có nhiều trận (đo tính lặp lại của phương án đổi trục, không chỉ một trận).
- Cho tới khi có transcript: LB-5 giữ nguyên PROVISIONAL, mức mô tả, single-source; engine không dùng làm tham số chốt (spec §7.4).

---

## 8. File 117 — Nagelsmann / Paraguay low block (tham chiếu cùng kênh cho LD-1; hai chương breakthrough/fix chưa đọc transcript)

### 8.1 Nội dung file 117 theo dossier gốc

- Nguồn: file 117 (@FootballMeta, "Why Nagelsmann's Tactics Couldn't Break Down Paraguay", 8:30; Paraguay loại Đức ở vòng knock-out đầu tiên World Cup).
- Các chương đã xác minh qua đọc trang: 00:00 The Low Block Dominance; 00:52 The Defensive Setup; 02:14 Protect the centre; 03:07 Stop The Half Space; 04:14 Saideline (quảng cáo); 04:59 Finding The Breakthrough; 05:55 Nagelsmann's Tactical Fix; 07:26 Seeing the game out.
- Trạng thái dossier: viết từ mô tả + chương video; transcript CHƯA đọc được (bảng transcript kẹt trong trình duyệt ngày 07/11, không 429, không tường đăng nhập); ngày đăng/lượt xem chưa xác minh được. Mọi mục phụ thuộc transcript đều BLANK.
- File 117 §10: KHÔNG đóng góp pattern mới hoàn chỉnh nào. Chỉ cho thêm một tham chiếu CÙNG NGUỒN cho LD-1 (chương "Protect the centre" + "Stop The Half Space", trận Paraguay–Đức) — KHÔNG tính là nguồn độc lập thứ hai, vì cùng kênh @FootballMeta lặp lại luận điểm của chính mình (file 111). LD-1 giữ nguyên trạng thái PROVISIONAL, một nguồn độc lập.

### 8.2 Đã lục những dossier nào

Toàn bộ 48 dossier file 73–120 (xem §0), trọng tâm: file 111 (nguồn gốc LD-1), file 92 (low block giữ được nhờ kèm đôi ở biên), file 93/94 (bài tập phá low block), file 107/108/109 (phá block/mid-block), file 118 (Klopp block-breaking — mô tả chỉ một dòng, toàn bộ checklist BLANK).

### 8.3 Kết quả: KHÔNG CÓ BẰNG CHỨNG bổ sung

**Xác nhận: không có bằng chứng.** Không dossier nào khác trong 48 dossier cung cấp nguồn độc lập thứ hai cho LD-1 (low block bảo vệ half-space bằng nhân đôi/nhân ba + trigger chuyền ngược về trung vệ). File 117 vẫn chỉ là tham chiếu cùng kênh @FootballMeta — ghi rõ KHÔNG tính nguồn độc lập, không nâng trạng thái LD-1.

**Xác nhận thêm: hai chương "Finding The Breakthrough" (04:59) và "Nagelsmann's Tactical Fix" (05:55) vẫn chưa đọc được nội dung.** Không dossier nào trong 48 dossier đọc được nội dung hai chương này (file 117 §6, §9, §10 đều ghi BLANK; file 86 §T ghi "nội dung chi tiết BLANK vì chưa đọc transcript — không ghi thành pattern"). Không được suy nội dung hai chương này thành cơ chế phá low block.

### 8.4 Ghi nhận liên quan (KHÔNG tính là nguồn độc lập cho LD-1 — ghi rõ vì sao)

| Ghi nhận | Nguồn | Vì sao KHÔNG tính là nguồn độc lập cho LD-1 |
|---|---|---|
| Low block bảo vệ half-space bằng nhân đôi/nhân ba + trigger chuyền ngược về trung vệ (LD-1, nguồn gốc) | File 111 (ví dụ Anh–Ghana, Bỉ–Iran, Uzbekistan–Bồ Đào Nha, Tây Ban Nha–Ả Rập Xê Út, World Cup 2026) | Đây là NGUỒN GỐC duy nhất của LD-1 (cùng kênh @FootballMeta với file 117); file 117 chỉ lặp lại luận điểm này ở trận Paraguay–Đức — cùng một kênh, không phải xác nhận độc lập |
| Arsenal giữ low block nhờ đội hình chặt + cầu thủ chạy cánh lùi sâu kèm đôi + ép bóng ra biên (PSG–Arsenal) | File 92 (§ghi nhận bổ sung, giả thuyết 2) | Kèm đôi ở BIÊN (cầu thủ chạy cánh), không phải nhân đôi/nhân ba ở HALF-SPACE; là điều chỉnh theo tình huống trong một trận, không đặt tên mẫu; khác cơ chế LD-1 (khác khu vực, khác trigger) |
| Mô tả chỉ một dòng "My analysis of how Klopp's Germany break defensive blocks", không có chương, toàn bộ checklist BLANK; "Klopp's Germany" chưa xác định được là đội thật, kịch bản giả định hay mô phỏng (Klopp chưa từng dẫn dắt tuyển Đức) | File 118 (toàn bộ dossier) | Không có cơ chế nào đọc được; không khóa đội–HLV–cơ chế nào vào CSDL (file 86 §T); không liên quan tới LD-1 hay tới hai chương breakthrough/fix của file 117 |
| Giả thuyết H-117a/b/c trong file 117 §9 (low block bảo vệ trung lộ + chặn half-space vô hiệu hóa đội kiểm soát bóng; bên tấn công cần "tactical fix" trong trận; "seeing the game out" quản lý tỉ số cuối trận) | File 117 §9 | Đây là GIẢ THUYẾT test được ở mức mô tả, không phải bằng chứng; H-117a nhất quán với LD-1 nhưng nhất quán không phải là xác nhận độc lập; H-117b (tactical fix) có nội dung BLANK — chính là thứ cần transcript |

### 8.5 Gợi ý bổ sung sau

- Đọc transcript file 117 (video Paraguay–Đức, @FootballMeta): transcript chưa đọc được ngày 07/11 do bảng transcript của YouTube kẹt trong trình duyệt (file 86 §T). Khi đọc được, cần lấy: (a) sơ đồ low block cụ thể của Paraguay (số người, cự ly); (b) nội dung hai chương 04:59 "Finding The Breakthrough" và 05:55 "Nagelsmann's Tactical Fix" — nếu hai chương này chứa cơ chế phá low block thì ghi thành pattern mới (hoặc ghi nhận bổ sung cho LB-1/LB-2/LB-3/LB-5) kèm nguồn transcript, không suy từ tên chương; (c) tỉ số trận đấu.
- Dossier queue: ưu tiên dossier về low block từ KÊNH KHÁC @FootballMeta (nguồn độc lập) mô tả cùng cơ chế bảo vệ half-space bằng nhân đôi/nhân ba — chỉ khi đó LD-1 mới có nguồn độc lập thứ hai; dossier cùng kênh @FootballMeta lặp lại luận điểm không được tính.
- Cho tới khi có transcript + nguồn độc lập: LD-1 giữ nguyên PROVISIONAL, một nguồn độc lập; file 117 giữ nguyên vai trò tham chiếu cùng nguồn, không nâng trạng thái.

---

## 9. Bảng tổng kết

| # | Cơ chế | Nguồn gốc | Kết quả rà soát 73–120 | Trạng thái sau rà soát |
|---|---|---|---|---|
| 1 | T4 — transition chase | P2-4 (0 ca đủ chuẩn; W5 đã loại); pass3-C2 xác nhận lại | **Không có bằng chứng** — 0 dossier mô tả episode chase đủ chuẩn S1 | Giữ nguyên: 0 ca; engine sinh ra thì ghi là hành vi giả định |
| 2 | T5 — coordinated press / clamp | P2-4 + pass 1 (0 ca) | **Không có bằng chứng** — 0 dossier mô tả 2+ presser kẹp một carrier; `clamp`/`kẹp` = 0 kết quả toàn bộ 48 dossier | Giữ nguyên: 0 ca; engine sinh ra thì ghi là hành vi giả định; không sinh làm mặc định |
| 3 | T6 — press-out / swarm | P2-4 (0 ca trong 90 frame) + mọi cửa sổ âm tính pass 1; P2-3 (0 swarm trong 7 cửa sổ) | **Không có bằng chứng** — 0 dossier mô tả episode press-out/swarm đủ chuẩn; `swarm`/`press-out` = 0 kết quả toàn bộ 48 dossier | Giữ nguyên: 0 ca; engine sinh ra thì ghi là hành vi giả định |
| 4 | CA-1 — phản công từ khối chặt chẽ sau khi mời đối thủ dâng lên | File 116 (mức mô tả) | **Không có bằng chứng** — không có nguồn độc lập thứ hai; số người/cự ly/trigger vẫn BLANK | Giữ nguyên: PROVISIONAL, mức mô tả, single-source |
| 5 | LB-3 — phá lane sớm + xoay vị trí lấp lane | File 97 (một phần) | **Tìm thêm được ghi nhận liên quan, KHÔNG nâng trạng thái** — file 107, 108, 109, 92, 93/94 cùng chủ đề phá block nhưng khác cơ chế (xem §5.4) | Giữ nguyên: PROVISIONAL, một phần, single-source |
| 6 | LB-4 — thói quen tấn công biên lặp lại, rèn qua tập luyện | File 119 (mức claim trong mô tả) | **Không có bằng chứng** — cơ chế cụ thể (di chuyển/chuyền/vị trí/thứ tự) vẫn BLANK hoàn toàn | Giữ nguyên: PROVISIONAL, mức claim; engine KHÔNG implement thành rule |
| 7 | LB-5 — đổi trục sang biên khi trung lộ bị chặn | File 120 (mức mô tả) | **Không có bằng chứng** — không có nguồn độc lập thứ hai; pha xoay nào/tạt từ đâu/hiệu quả ra sao vẫn BLANK | Giữ nguyên: PROVISIONAL, mức mô tả, single-source |
| 8 | File 117 — Nagelsmann/Paraguay low block | File 117 (mức mô tả/chương) | **Không có bằng chứng** — chỉ là tham chiếu CÙNG KÊNH @FootballMeta cho LD-1, KHÔNG tính nguồn độc lập thứ hai; hai chương breakthrough/fix vẫn chưa đọc transcript | Giữ nguyên: LD-1 PROVISIONAL, một nguồn độc lập; file 117 là tham chiếu cùng nguồn |

**Tổng kết đếm:** xác nhận "không có bằng chứng" cho **7/8 cơ chế** (T4, T5, T6, CA-1, LB-4, LB-5, file 117). Tìm thêm được ghi nhận liên quan nhưng **không nâng trạng thái** cho **1/8 cơ chế** (LB-3). **0/8 cơ chế được nâng trạng thái** nhờ đợt rà soát này.

## 10. Ghi chú cho engine (đọc cùng spec §3, §7)

- T4/T5/T6: nếu engine cần sinh ra chúng thì đó là hành vi GIẢ ĐỊNH (simulation), phải ghi rõ là giả định, không phải hành vi học từ trận thật — theo P2-4 §5.5 và spec §3, §5.3 ràng buộc 6, tiêu chí V11 (§6). Đặc biệt T5: không sinh clamp như phản ứng mặc định khi mất bóng (spec §4.2).
- CA-1/LB-3/LB-4/LB-5: giữ nguyên PROVISIONAL, single-source, mức mô tả/một phần; tham số BLANK theo spec §7.4 không được thay bằng số bịa để cho test chạy qua — test thiếu tham số thì ghi BLANK, không ghi pass bằng số giả (spec §8).
- File 117: không dùng làm nguồn độc lập thứ hai cho LD-1; không suy nội dung hai chương breakthrough/fix từ tên chương.
- Việc cần làm tiếp (không thuộc file này, ghi để ba/engine xếp hàng đợi): đọc transcript file 116/117/119/120 khi bảng transcript YouTube mở được; mở clip liên tục City–Liverpool tìm ca dương T4/T5/T6 (spec §8 Q1, chờ ba quyết); dossier intake tiếp theo ưu tiên các chủ đề R-T4 (third-man, overload, switch-play, decoy, rest defence) và các lỗ hổng 2, 3, 5, 6 của file 86.

## Nguồn

- `modern-football/off-ball-movement-around-carrier-spec.md` §3, §7, §8.
- `modern-football/86-pattern-index.md` mục H–U (cập nhật ngày 01/11–07/11).
- Dossier file 73–120 trong `modern-football/` (đọc mục pattern §10 và mục nguồn từng dossier; đọc toàn văn file 97, 116, 117, 119, 120).
- `cycles/cycle-city-liv-pass2-2026-11-03/tactics/tactics-pass2-P2-2.md`, `tactics-pass2-P2-3.md` (+ events/params), `tactics-pass2-P2-4.md` (+ events/params), `tactics-pass2-P2-5.md`.
- `cycles/cycle-city-liv-pass3-2026-11-04/tactics/tactics-pass3-C1.md` đến `tactics-pass3-C5.md` (+ events/params/players).
