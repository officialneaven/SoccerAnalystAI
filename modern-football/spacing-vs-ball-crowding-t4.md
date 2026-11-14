# Spacing thật vs bu vào bóng — trả lời cho vòng T4 (awareness + di chuyển)

Ngày: 2026-11-14. Hỏi từ: chat System (SmartAnalysis_Engine), phục vụ vòng T4
sửa awareness + di chuyển của engine. Trạng thái: ☐ Not done, PROVISIONAL,
chưa LAP-10X, chưa QC độc lập. Chỉ là kiến thức bóng đá — không code, không
đụng engine, không đụng viewer.

## Triệu chứng cần sửa (theo báo cáo bên Engine, trận T2 MU 0–1 ARS, 14/11)

- Ba xem live trên Find N5, verdict "Tệ quá". Ảnh: 9 cầu thủ 2 đội dồn 1 nút
  quanh vòng tròn giữa sân ở t=0:47; t=0:23 cũng chụm quanh bóng; hầu hết đều
  "Chạy" về phía bóng.
- Engine đo được: cả đội đứng yên 24–26% (trận thật 7,5%), tuyến đầu đứng
  yên 45–50% khi tấn công, 5 người bu vào bóng.
- Chẩn đoán chiến thuật của bên này: đây KHÔNG phải lỗi "thiếu pressing".
  Tần suất pressing thật 16,0 lần/phút vs engine 17,8 — gần nhau (spec §1.4).
  Lỗi là CƠ CHẾ: engine kéo mọi người về phía bóng thay vì giữ mạng lưới
  (thật chỉ 14,8% quãng đường hậu vệ ở trong bán kính press, engine 38% —
  gấp 2,6 lần). Tuyến đầu đứng yên rồi khi bóng tới gần thì tất cả cùng chạy
  về bóng: hai mặt của cùng một lỗi — không có awareness về slot của mình.

## 1. Spacing thật: 1 cầu thủ có bóng ở giữa sân, đồng đội làm gì?

### Ai được phép áp sát / chạy về bóng

- **Chỉ 1–2 người gần bóng nhất.** Người gần nhất: jockey hoặc pressing
  (xem §2). Người thứ hai: cắt đường thoát (carrier spec §4: second man
  cuts the escape), KHÔNG lao vào cùng một điểm với người thứ nhất.
- **Người hỗ trợ gần:** 1 người ở khoảng 5–10m tạo tam giác hỗ trợ cùng
  carrier (carrier spec §1 — con số 5–10m là mô tả, chưa phải ngưỡng đo).
  Tam giác hỗ trợ chuẩn: 1 người gần (5–10m), 1 người phía trước để chơi
  xuyên tuyến, 1 người giữ width để chuyển hướng (SW-1); KHÔNG BAO GIỜ
  cả 3 người trên cùng một line.
- **Jockey là mặc định, không phải lao vào:** thật jockey 41% episode, vận
  tốc đóng trung bình 0,16 m/s (đo tracking, blank-numbers S-02). Tiếp cận
  kiềm chế từ ~3m, giữ ~1m (movement-mu-bou OP-1 — chỉ 1 episode, chưa
  phải ngưỡng chốt).

### Ai phải giữ slot / giãn ra — và giữ cái gì

- **Lõi rest defence KHÔNG BAO GIỜ lên bóng:** 2 trung vệ + pivot xa bóng
  ở lại (RD-1 plus-one: luôn hơn đối phương 1 người sau bóng; RD-6: một
  pivot luôn ở lại, không bao giờ cả hai pivot cùng rời vị trí).
- **Cánh xa giữ width để chuyển hướng:** cầu thủ cánh phía xa bóng phải ở
  rộng — đó là phương án switch (SW-1: quá tải một phía rồi chuyển nhanh
  sang phía yếu). Cả đội bu về một phía thì switch giết chết đội đó.
- **Tiền đạo giữ cao ghim hàng thủ:** tuyến đầu đứng cao + rộng để pin
  (RD-7: pinning cho phép rest defence cao hơn). Tiền đạo lùi về bóng là
  mất depth — chỉ làm khi có trigger rõ (B5: tiền đạo lùi làm tường, tiền
  vệ chạy vượt lên — và đó là tình huống, không phải mặc định).
- **Ngoài 25m giữ shape:** đội thật giữ shape ngoài 25m (spec §1.4, V12 —
  ngưỡng chốt BLANK, cần đo thêm). Cầu thủ cách bóng >25m mà chạy về bóng
  là sai slot, trừ khi có trigger counter-press (xem §2).

### Quy tắc khoảng cách tối thiểu — nói thẳng: KHÔNG CÓ số đo

- **Khoảng cách tối thiểu đồng đội–đồng đội: BLANK.** Không dossier nào đo
  được. Không bịa số.
- **Khoảng cách tối thiểu cầu thủ–bóng: BLANK.** Không dossier nào đo được.
- Những gì CÓ trong kho:
  - 5m là ĐỊNH NGHĨA coordinated press của file 34, KHÔNG phải số đo trận
    thật — không được dùng làm ngưỡng "được phép áp sát".
  - Bán kính press (mét) vẫn BLANK; khoảng 15–35m đã bị loại vì quá lỏng
    (gần như episode nào cũng "phối hợp" nếu tính theo bán kính đó).
  - Tỉ lệ quãng đường hậu vệ trong bán kính press: thật 14,8% vs engine
    38% — nhưng tỉ lệ này chỉ có nghĩa với bán kính đã dùng khi đo, mà
    bán kính đó không được nêu trong spec.
- Quy tắc thật là CẤU TRÚC, không phải số mét cố định: tam giác (mọi link
  trong ít nhất một tam giác — shape 4-2-1-3 §1), width + depth, rest
  defence plus-one. Bên Engine đang đo lại từ SoccerTrack: việc cần làm là
  đo phân phối khoảng cách đồng đội gần nhất + khoảng cách tới bóng theo
  phase, rồi mới khóa ngưỡng — không khóa ngưỡng từ video.

## 2. Khi nào 2–3 người cùng áp sát bóng là đúng, khi nào cả đội bu vào là sai?

### Đúng — 2–3 người áp sát khi CÓ TRIGGER

| Tình huống | Trigger | Số người + cửa sổ | Nguồn |
|---|---|---|---|
| Counter-press sau mất bóng | Vừa mất bóng, nhất là ở 1/3 cuối sân; đối phương ít hậu vệ sau bóng | 3–4 người hội tụ trong 2–3s đầu, burst 5–8s rồi reset về shape | GP-3 (file 123), CP-2 (file 143), CP-3 (file 145) |
| Bẫy pressing | Bóng đi vào lane đã cố tình để hở | 3–4 người khép lại khi bóng tới | PR-5 (file 123) |
| Pressing phát bóng lên | Đối phương phát bóng lên | Kèm người (man-marking) chỉ trong pha này | D4 (file 79) |
| Pressing cao có tổ chức vs build-up | Đối phương build-up single pivot / thủ môn có bóng | 2 tiền đạo áp 2 trung vệ + bịt lane, khóa lynchpin | PR-7 (file 128), HP-1 (file 145) |
| Hybrid press | Chuyền lỏng / nhận bóng chuyền về / thủ môn có bóng | Theo điều kiện định trước (zonal ↔ man-to-man) | HP-1 (file 145) |

### Sai — cả đội bu vào khi KHÔNG CÓ TRIGGER

- Bóng ở giữa sân trong open play, không có turnover trong 5–8s vừa qua,
  không có bẫy nào được giăng, không phải phát bóng lên → không có lý do
  gì để 5 người cùng chạy về bóng. Ảnh T2 t=0:47 là đúng trường hợp này:
  sau kickoff, đội phải bung ra thành shape build-up (kickoff → BUILD-UP,
  file 87), không phải dồn lại thành nút.
- Pressing không có cover: tiền vệ pressing thủ môn mà không kiểm tra đồng
  đội → hở lane trung lộ (W-2, file 124 — cảnh báo).
- Pressing bỏ rest defence: vi phạm RD-1/RD-6.
- Pressing mở lane trung tâm: phải cover-shadow lane trung tâm trước, tăng
  tốc khi bóng đi ngang, đồng đội phía sau lấp chỗ trống (PR-6, file 124).

### Dấu hiệu cho cầu thủ biết nên GIỮ SHAPE thay vì chạy về bóng

Checklist (một dấu hiệu đủ để giữ — không cần đủ cả 7):

1. Tôi KHÔNG thuộc 2 người gần bóng nhất.
2. Slot của tôi là rest defence / cover (RD-1, RD-6).
3. Bóng ở cánh xa — nhiệm vụ của tôi là giữ width cho switch (SW-1).
4. Không có trigger nào vừa nổ (không turnover 5–8s, không vào bẫy,
   không phát bóng lên).
5. Tôi pressing thì lane trung lộ mở ra (PR-6: cover-shadow trước).
6. Phase là phòng ngự có tổ chức (4-4-2): compact là nhiệm vụ — line ngang
   giãn ra là lọt half-space (LD-1).
7. Người pressing đã có cover: việc của tôi là cắt đường thoát, không phải
   lao vào cùng điểm (carrier spec §4).

### Nguyên tắc bao trùm: GIỮ SHAPE LÀ MẶC ĐỊNH, PRESSING LÀ NGOẠI LỆ

- City–Liverpool, W1: Liverpool containment thuần 11 giây, 0 lần tiếp cận
  — dữ liệu âm cho thấy giữ shape không pressing là trạng thái bình thường.
- P2-4 catalog: chỉ 3 hành vi có case, tất cả đều là "giữ khoảng cách"
  (T1 tiếp cận một phía rồi lùi về; T2 bám sau lưng carrier; T3 khép từ
  phía cầu môn trong khi cụm vẫn compact). T4/T5/T6 = 0 case đủ điều kiện.
- Tức là: một cầu thủ "đứng yên vô tri" và một cầu thủ "chạy về bóng vô
  tri" đều sai như nhau — đúng là DI CHUYỂN CÓ MỤC ĐÍCH trong slot của mình:
  giữ tam giác, giữ width, giữ rest defence, hoặc pressing khi trigger nổ.

## 3. Metric đề xuất: "frame có 5+ cầu thủ một đội trong X mét quanh bóng"

### Nói thẳng trước: KHÔNG CÓ mốc trận thật trong kho chiến thuật

- Không dossier nào, không pattern nào đo tỉ lệ này. **BLANK — phải đo từ
  SoccerTrack, không được bịa mốc.**
- Bên Engine đang đo song song là đúng việc. Dưới đây là phương pháp đề
  xuất + kỳ vọng định tính (KHÔNG phải số chốt).

### Phương pháp đo đề xuất

- Tính phân phối số đồng đội trong bán kính r quanh bóng với
  r ∈ {5, 8, 10, 15}m, tách theo phase, CHỈ open play (loại set piece,
  loại ±10s quanh kickoff, loại goalmouth scramble).
- Báo cáo tỉ lệ frame có ≥5 cầu thủ một đội trong r, tách riêng 2 cửa sổ:
  (a) 5–8s sau mất bóng (counter-press burst — tỉ lệ cao ở đây là HỢP LỆ),
  (b) settled play (không turnover gần — tỉ lệ cao ở đây là LỖI bu bóng).
- Không gộp (a) và (b): gộp lại sẽ che lỗi — burst counter-press hợp lệ
  sẽ "cứu" tỉ lệ của lỗi bu bóng.

### X bao nhiêu thì hợp lý — lập luận (chưa phải số đo)

- **X = 5m: quá nhỏ.** Chỉ vừa duel trực tiếp + cover — 5 người trong 5m
  gần như không bao giờ xảy ra cả ở trận thật lẫn engine, metric mất tác
  dụng phân biệt.
- **X = 15m: quá lỏng.** Một mid-block compact hợp lệ cũng có 5 người
  trong 15m quanh bóng khi bóng ở giữa sân — sẽ báo lỗi giả (cùng lý do
  khoảng 15–35m đã bị loại ở file 34).
- **X = 10m: ứng viên chính; X = 8m: biến thể chặt.** Lập luận: burst
  counter-press GP-3 đưa 3–4 người vào ~10m quanh bóng; để có 5 người
  trong 10m cần thêm cả người hỗ trợ của carrier — ở trận thật điều đó
  hiếm trong settled play, còn ở engine lỗi thì thường xuyên (ảnh T2: 5
  người bu vào bóng). **X chốt phải do đo SoccerTrack quyết định** (chọn
  r mà tỉ lệ trận thật tách rõ nhất khỏi tỉ lệ engine lỗi).
- **Tỉ lệ frame ở trận thật: kỳ vọng ĐỊNH TÍNH là thấp, một chữ số phần
  trăm trong settled play** — đây là kỳ vọng, KHÔNG phải số đo, KHÔNG được
  khóa làm gate cho tới khi đo xong. Nếu đo ra trận thật cũng cao thì
  metric sai định nghĩa, sửa metric chứ không sửa trận thật.

### Metric bạn đã có — dùng kèm, đừng thay

- Tỉ lệ quãng đường hậu vệ trong bán kính press: thật 14,8% vs engine
  38% (mục tiêu: kéo engine về ~14,8% với cùng bán kính đo). Metric 5+
  này bổ sung cho nó: cái kia đo "hậu vệ bị hút", cái này đo "cả đội bu".

## 4. Spacing theo phase — từng tuyến giữ ra sao

### Build-up (có bóng, 1/3 sân nhà) → shape 3-3-1-3

- **Cặp pivot: so le, không phẳng.** Một pivot lùi xuống giữa 2 trung vệ
  thành back 3 (A2), pivot còn lại ở lại làm pivot duy nhất (RD-6: không
  bao giờ cả hai cùng rời). Pivot lùi nối GK + cả 2 CB (line GK—pivot lùi,
  pivot lùi—CB xa — shape 4-2-1-3 §1.2).
- **2 FB dâng lên giữ width; tuyến đầu giữ cao ghim hàng thủ** (không lùi
  về bóng). GK là cầu thủ thứ 11 trong mạng lưới (A1).
- Người sau bóng: GK + 3 DEF + 1 pivot = 5 (đúng plus-one RD-1).

### Tấn công có tổ chức (1/3 cuối sân) → shape 2-2-6

- **Cặp pivot: LÀ rest defence, không dâng.** 2 CB + 2 pivot = box phẳng
  4 người sau bóng (khác RD-3: 2 CB + FB bó vào + DM). Cả hai pivot ở lại
  — đây là phase pivot "đứng yên" là ĐÚNG (đứng yên có slot khác với đứng
  yên vô tri: họ giữ box + sẵn sàng chặn phản công + chuyền switch).
- **Tuyến đầu: width + depth, KHÔNG BAO GIỜ phẳng.** Hàng 6 phân rã đúng
  4 class (file 55): 2-2-2 (3 cặp theo kênh), 3-3, 4-2, 2-4. 6 người phẳng
  không cụm nào là trạng thái chưa phân rã, không phải class — và đó chính
  là lỗi "tuyến đầu đứng yên 45–50%": họ đứng phẳng, không vào cụm, không
  chạy depth (C3: chạy depth khi eye contact, chạy chéo tránh việt vị),
  không pin (RD-7: tiền đạo ghim FB đối phương cao + rộng để rest defence
  được dâng cao).
- **Chạy của tuyến đầu:** depth run (C3), blind-side + far-post (C4),
  số 9 ảo lùi kéo CB (B4 — 5 nguồn độc lập), tiền đạo lùi làm tường chỉ
  khi có đồng đội chạy vượt lên (B5). Tất cả đều là chạy CÓ ĐIỂM ĐẾN
  (khoảng trống / sau lưng hàng thủ), không phải chạy VỀ PHÍA BÓNG.

### Phòng ngự có tổ chức (mất bóng, đã về shape) → shape 4-4-2

- **Cặp pivot: kề nhau, bịt lane trung lộ.** Cover-shadow trước (PR-6),
  không lao lên pressing khi chưa có trigger; pivot cùng phía FB dâng lên
  trượt sang che khoảng trống (RD-6).
- **Tuyến đầu: 2 tiền đạo (CAM + ST) chặn pivot đối phương, KHÔNG đuổi
  theo trung vệ.** Đuổi CB mà không có cover là mở lane (W-2, chiều ngược).
- **Compact:** mọi line ngắn lại; line ngang (back 4, MID 4) là quan trọng
  nhất — giãn ra là lọt half-space (LD-1: block thấp bảo vệ half-space
  bằng nhân đôi/nhân ba).

### Transition (nối 2 phase trên)

- **Mất bóng 0–5s:** 3–4 người gần bóng nhất counter-press (GP-3/CP-2/
  CP-3), rest defence 2 CB + pivot xa bóng GIỮ NGUYÊN. Quá 5–8s không
  đoạt lại → rớt về 4-4-2 (§4 phòng ngự).
- **Đoạt bóng 0–10s:** hàng 3 bung lên sau lưng hàng thủ (TR-2), CAM là
  người chuyển đổi, 2 pivot dạt rộng làm phương án switch (SW-1), back 4
  giữ nguyên cho tới khi đợt tấn công đã hình thành.

## Cái T4 nên đo (để nghiệm thu)

1. Đứng yên % theo phase (đã có: cả đội 24–26% vs thật 7,5%; tuyến đầu
   tấn công 45–50% — tách riêng tuyến đầu build-up / tấn công / phòng ngự).
2. Frame 5+ cầu thủ trong 10m quanh bóng, tách burst 5–8s sau mất bóng vs
   settled play (metric mới §3 — cần baseline SoccerTrack trước khi khóa).
3. Quãng đường hậu vệ trong bán kính press: mục tiêu ~14,8% (đã có).
4. Jockey %: mục tiêu ~41%, vận tốc đóng ~0,16 m/s (đã có).
5. Rest defence lúc sút: 2 số RD-(a) goal-side + RD-(b) trong lane sút
   (P2-3) — đo cả 2 số, không gộp.

## Còn BLANK (không bịa — chờ đo SoccerTrack)

- Khoảng cách tối thiểu đồng đội–đồng đội và cầu thủ–bóng (§1).
- Bán kính press bằng mét (§1, §3) — X chốt của metric 5+ (§3).
- Tỉ lệ frame 5+ trong 10m ở trận thật, tách burst vs settled (§3).
- Ngưỡng "giữ shape ngoài 25m" — mô tả từ đo tracking, chưa phải ngưỡng
  chốt (spec V12).
- Tốc độ lùi theo của hậu vệ khi jockey (chỉ có vận tốc đóng 0,16 m/s).
