# Shape lines — 4-2-1-3 (đọc từ ảnh ba gửi 13/11 08:49)

Nguồn: ảnh "THE SHAPE 4-2-1-3, BALANCED · CREATIVE" ba gửi trong chat SmartAnalysis
13/11 08:49. Bản vẽ: `~/workspace/your_files/shape-4-2-1-3-lines.html`.

## Line graph — 19 links

- Tuyến sau (nét liền): LB—LCB—RCB—RB
- Tuyến trên (nét liền): LW—ST—RW
- GK: GK—LCB, GK—RCB
- Hậu vệ → pivot: LB—LDM, LCB—LDM, RCB—RDM, RB—RDM, LDM—RDM
- Pivot → số 10: LDM—CAM, RDM—CAM
- Biên: LB—LW, RB—RW
- Số 10 → tuyến trên: CAM—LW, CAM—ST, CAM—RW

## Ý của line (luật shape, để đưa vào engine)

- Đội hình là MỘT mạng lưới, không phải 11 chấm đứng riêng lẻ. Mỗi cầu thủ giữ
  các line của mình với đồng đội (khoảng cách + góc tới từng link).
- Khi đội di chuyển theo phase (build-up / progression / final third / phòng ngự /
  transition), cả mạng lưới dịch chuyển + biến dạng nhưng KHÔNG đứt: line nào
  căng quá hoặc chùng quá là shape lỏng — đúng lỗi ba chỉ ("khối đội hình sai,
  lỏng lẻo").
- Cầu thủ "có awareness về phase of play" = biết phase hiện tại + vai trò của
  mình trong mạng lưới ở phase đó: giữ line nào, kéo giãn hay co lại, khi nào
  di chuyển có mục đích thay vì đứng yên vô tri / di chuyển ngu ngơ.
- Tam giác là đơn vị nhỏ nhất của shape: mọi link đều nằm trong ít nhất một
  tam giác (vd LB—LCB—LDM, LDM—RDM—CAM, CAM—LW—ST). Không có tam giác = không
  có phương án chuyền an toàn = cầu thủ đứng chờ.

## Lưu ý đọc ảnh

- Ảnh gốc chụp phối cảnh nên vị trí từng cầu thủ đọc được là tương đối; graph
  trên là bản đọc + hoàn thiện theo chuẩn tam giác. Line nào sai, ba nói, sửa.
- Số áo trong bản vẽ chỉ minh họa theo vị trí, vai trò mới là thứ giữ nguyên.
- Đội hình hiện tại của engine là 4-2-3-1 (MU vs Arsenal), không phải 4-2-1-3.
  Chưa đổi fixture — chờ ba chốt có dùng 4-2-1-3 này làm shape mẫu hay chỉ lấy
  nguyên tắc line.

## 1. Kiểm tra chiến thuật — graph 19 line (chat Chiến thuật, 13/11)

Kết luận: **19 line ba vẽ đều ĐÚNG, giữ nguyên toàn bộ. Thiếu 2 line vĩnh
viễn + 4 line theo phase** — sửa dưới đây, lý do ghi rõ từng line.

### 1.1 Lỗ thật: 2 line biên không nằm trong tam giác nào

Luật của chính spec: mọi link phải nằm trong ít nhất một tam giác. Kiểm tra
19 line: **LB—LW và RB—RW vi phạm** — LB chỉ nối LCB/LDM/LW, LW chỉ nối
ST/CAM/LB, không có neighbour chung; tương tự phía phải. Hậu quả chiến thuật:
cặp biên không có phương án chuyền an toàn thứ ba — đúng kiểu cầu thủ "đứng
chờ" mà ba chỉ ra (chỉ có đường dọc biên, không có tam giác để một-hai hay
chồng biên).

**THÊM 2 line vĩnh viễn (graph 19 → 21):**
- **LDM—LW** — pivot trái dịch sang hỗ trợ biên trái, tạo tam giác
  LB—LW—LDM. Nguồn: pattern WT-1 (file 125, tam giác biên) + carrier spec §2
  (support triangle: 1 người gần 5–10m).
- **RDM—RW** — đối xứng, tam giác RB—RW—RDM.
- Sau khi thêm: kiểm tra lại toàn bộ 21 line, **mọi line đều nằm trong ít nhất
  một tam giác** (vd LB—LW ∈ LB—LW—LDM; LDM—LW ∈ cùng tam giác; các line còn
  lại đã có tam giác từ trước: GK—LCB—RCB, LDM—RDM—CAM, CAM—LW—ST…).
- Hệ quả: CAM là hub lớn nhất (5 line: LDM, RDM, LW, ST, RW); pivot mỗi người
  5 line; GK ít nhất (2 line) — đúng bản chất: GK chỉ neo vào 2 trung vệ, còn
  pivot và số 10 mới là người giữ mạng lưới.

### 1.2 Line theo phase (không vẽ thường trực — chỉ kích hoạt khi phase đó tới)

- **Build-up — LDM—RCB (hoặc đối xứng RDM—LCB):** khi một pivot lùi xuống
  giữa 2 trung vệ thành back 3, pivot lùi phải nối cả 2 trung vệ (chuỗi
  LCB—LDM—RCB). Line còn lại của pivot kia giữ nguyên. Nguồn: A2 (file 73,
  số 6 lùi thành back 4) + file 55 (DM1 lùi về DEF ở build-up 4-2-3-1).
- **Build-up — GK—LDM (hoặc GK—RDM):** GK nối thẳng pivot lùi — đường chuyền
  mở pressing khi 2 trung vệ bị kèm. Nguồn: A1 (file 74, GK là cầu thủ thứ 11).
- **Phòng ngự có tổ chức — LW—LDM và RW—RDM:** khi 2 tiền đạo cánh lùi về
  thành hàng tiền vệ 4 người, mỗi cánh phải nối với pivot cùng phía (chuỗi
  ngang MID). Không có 2 line này thì hàng MID 4 người đứt thành 2 cặp rời.
- **KHÔNG thêm:** GK—LB / GK—RB (đường chuyền ra biên của GK là phương án
  chuyền, không phải line giữ shape — FB neo shape vào CB + pivot, không neo
  vào GK); LCB—RDM chéo xa ngoài build-up (đã có đường LCB—LDM—RDM);
  ST—LDM/RDM thường trực (ST lùi làm tường là tình huống B5, không phải line
  đứng — ghi là link tình huống, không vẽ cố định).

### 1.3 Line nào đúng — xác nhận nhanh

- Tuyến sau LB—LCB—RCB—RB: đúng, line ngang phòng ngự phải liền mạch.
- Tuyến trên LW—ST—RW: đúng khi có bóng; khi mất bóng 2 cánh lùi (xem §2).
- GK—LCB, GK—RCB: đúng, cả 2 trung vệ đều là phương án build-up của GK.
- LB—LDM, LCB—LDM, RCB—RDM, RB—RDM: đúng — tam giác biên + pivot mỗi phía.
- LDM—RDM: đúng, double pivot phải nối nhau.
- LDM—CAM, RDM—CAM: đúng, 2 pivot nuôi số 10.
- CAM—LW, CAM—ST, CAM—RW: đúng, số 10 là hub của tuyến trên.

## 2. Shape biến dạng theo phase — viết cho giao diện vẽ được

Luật nền (file 55): formation là hàm của phase, Shape(phase). Mạng lưới 21
line KHÔNG đứt khi đổi phase — chỉ có 4 trạng thái line: **GIỮ** (giữ khoảng
cách + góc), **CĂNG** (dài ra — vẽ nhạt/mảnh hơn), **CHÙNG** (ngắn lại — vẽ
đậm hơn), **KÍCH HOẠT / NGẮT** (line theo phase ở §1.2 bật/tắt). Cầu thủ "có
awareness về phase" = biết phase hiện tại + line nào của mình đang ở trạng
thái nào. Kênh: T = trái, TG = trái-giữa, G = giữa, PG = phải-giữa, P = phải.
Line: GK / DEF / MID / CAM / ATT. Vị trí ghi theo kênh + line, KHÔNG ghi mét
cụ thể (số mét là BLANK — cần đo từ tracking thật, không bịa).

### 2.1 Build-up — có bóng, 1/3 sân nhà → shape 3-3-1-3

- Vị trí: DEF: LCB (TG), LDM lùi xuống (G, giữa 2 trung vệ), RCB (PG); MID:
  LB (T, dâng lên), RDM (PG, pivot duy nhất), RB (P, dâng lên); CAM (G);
  ATT: LW (T), ST (G), RW (P) — giữ cao ghim hàng thủ đối phương.
  (Mirror: RDM lùi thay LDM thì đổi vai trò 2 pivot.)
- Line: KÍCH HOẠT GK—LDM + LDM—RCB (chuỗi back 3 LCB—LDM—RCB); CĂNG:
  LB—LW, RB—RW (FB dâng lên, tiền đạo cánh giữ cao — kênh biên dài ra);
  GIỮ: GK—LCB, GK—RCB, LCB—RCB, LDM—RDM, LDM—CAM, RDM—CAM,
  CAM—LW/ST/RW.
- Người sau bóng: GK + 3 DEF + RDM = 5; đối thủ để lại 2 tiền đạo → đúng luật
  plus-one RD-1 (file 125): luôn hơn đối phương 1 người.
- Vẽ: back 3 + GK thành khối liền (line đậm), 2 FB dâng cao tách khỏi DEF
  (line LB—LCB / RB—RCB căng, nhạt).

### 2.2 Progression — có bóng, giữa sân → shape 2-4-1-3

- Vị trí: DEF: LCB (TG), RCB (PG); MID: LB (T), LDM (TG), RDM (PG), RB (P);
  CAM (G, giữa các tuyến); ATT: LW (T), ST (G), RW (P). Cả mạng lưới dịch
  lên ~1/3 sân; LDM/RDM so le (một cao một thấp) thay vì ngang nhau.
- Line: CĂNG: GK—LCB, GK—RCB (GK ở lại, 2 CB dâng lên — sweeper-keeper,
  pattern SK-1 file 126), LCB—LDM, RCB—RDM (khoảng DEF—MID dài ra); CHÙNG:
  LB—LW, RB—RW (FB bắt kịp tiền đạo cánh); GIỮ: LDM—RDM, LDM—CAM, RDM—CAM,
  CAM—LW/ST/RW (cự ly MID—ATT nén lại).
- Vẽ: toàn bộ mạng lưới dịch lên, khoảng trống lớn nhất nằm giữa GK và DEF
  (GK cao dần — vẽ GK tách khỏi DEF, line GK—CB căng rõ).

### 2.3 Tấn công có tổ chức — 1/3 cuối sân → shape 2-2-6

- Vị trí: DEF: LCB (TG), RCB (PG); HOLD: LDM (TG), RDM (PG); hàng 6:
  LB (T), RB (P), LW (T), CAM (G), RW (P), ST (G). Đây là cùng hàng 6 của
  file 55 — phân rã thành đúng 4 class: **2-2-2** (3 cặp theo kênh: LB+LW,
  CAM+ST, RB+RW — tấn công biên), **3-3** (LW+ST+RW ghim, LB+CAM+RB hỗ trợ
  — tấn công tổng lực), **4-2** (LW+CAM+RW+ST dứt điểm, LB+RB giữ width +
  bóng hai), **2-4** (ST+CAM mũi nhọn, 4 người bao quanh — chơi qua trung lộ).
  Class đổi theo từng đợt tấn công, không cố định cả phase.
- Line: CĂNG: GK—LCB, GK—RCB (GK cao nhất, làm lớp cuối), LCB—LDM,
  RCB—RDM (khoảng rest defence — hàng 6 dài ra); CHÙNG: mọi line trong hàng
  6 (chuyền phối hợp cự ly ngắn); GIỮ: LDM—RDM (nền của rest defence).
- Rest defence: **4 người (2 CB + 2 pivot)** — box phẳng, KHÁC RD-3 (file
  133: 2 CB + FB bó vào + DM). Đo rest defence bằng 2 số theo P2-3:
  RD-(a) số người goal-side, RD-(b) số người trong lane sút / cover — ghi cả
  2 số, không gộp.
- Vẽ: hàng 6 vẽ thành cụm (line trong cụm đậm), rest defence 4 người vẽ
  thành box riêng phía sau, GK vẽ cao gần vòng tròn giữa sân.

### 2.4 Phòng ngự có tổ chức — mất bóng, đã về shape → shape 4-4-2

- Vị trí: DEF: LB (T), LCB (TG), RCB (PG), RB (P); MID: LW (T), LDM (TG),
  RDM (PG), RW (P); ATT: CAM (G, thành tiền đạo thứ hai), ST (G). Đây là
  shape nghỉ của 4-2-1-3, giống file 55 (4-2-3-1 về 4-4-2: LW/RW lùi MID,
  số 10 đổi vai trò trong cùng line ATT thành tiền đạo thứ hai).
- Line: KÍCH HOẠT LW—LDM, RW—RDM (chuỗi ngang MID 4 người); NGẮT/CHÙNG
  MẠNH: LDM—CAM, RDM—CAM (CAM đã là tiền đạo, xa pivot — line này chùng tới
  mức gần như ngắt, chỉ nối lại khi phản công); GIỮ: chuỗi back 4, LDM—RDM,
  CAM—ST (cặp tiền đạo, cự ly ngắn); LB—LW / RB—RW thành line dọc DEF—MID
  (ngắn lại).
- Compact: mọi line ngắn lại; line ngang (back 4, MID 4) là quan trọng nhất
  — giãn ra là lọt half-space (pattern LD-1, file 111: block thấp bảo vệ
  half-space bằng nhân đôi/nhân ba).
- Vẽ: 3 khối ngang (DEF 4 — MID 4 — ATT 2) xếp khít, khoảng cách giữa các
  khối nhỏ và đều; line ngang đậm, line dọc nhạt.

### 2.5 Chuyển đổi phòng ngự — vừa mất bóng, 0–5s → counter-press

- Vị trí: 3–4 người gần bóng nhất ập vào bóng (links tới bóng ngắn lại rất
  nhanh); rest defence giữ: 2 CB + pivot xa bóng (3 người sau bóng); 2 FB
  bó vào trong.
- Line: GIỮ: LCB—RCB, LDM—RDM (lõi rest defence không được đứt); CĂNG:
  line từ nhóm pressing tới rest defence (khoảng hở rủi ro — nếu pressing
  vỡ, đối phương khai thác đúng khoảng này); burst 5–8s rồi reset về shape
  (GP-3, file 123); quá 5–8s không đoạt lại → rớt về 4-4-2 (§2.4).
- CAM: pressing đầu tiên nếu mất bóng ở cao, cover nếu mất bóng ở thấp.
- Vẽ: nhóm pressing vẽ cụm quanh bóng (line đậm, ngắn), rest defence vẽ
  box riêng phía sau, line nối 2 cụm vẽ căng (nhạt, dài) để thấy rủi ro.

### 2.6 Chuyển đổi tấn công — vừa đoạt bóng, 0–10s → bung ra

- Vị trí: hàng 3 bung lên sau lưng hàng thủ (TR-2, file 122: pressing →
  đoạt bóng → chuyền thẳng lên ngay); CAM là người chuyển đổi (chuyền đầu
  tiên lên trước); 2 pivot dạt rộng làm phương án chuyển hướng (SW-1,
  file 125); back 4 giữ nguyên cho tới khi đợt tấn công đã hình thành.
- Line: CĂNG: CAM—LW, CAM—ST, CAM—RW (người chạy đi xa), LDM—RDM (mở
  rộng làm phương án switch); GIỮ: chuỗi back 4, GK—LCB, GK—RCB.
- Cửa sổ đo: 10 giây đầu sau đoạt bóng (TR-1/TR-2; lỗ hổng 5 vẫn mở — chưa
  có tỉ lệ thành công đo được, không bịa).
- Vẽ: 3 mũi tên chạy của hàng 3 + CAM, line CAM—hàng 3 vẽ dài/căng; back 4
  vẽ đứng yên (line giữ nguyên) để thấy đội chưa dâng hết.

### 2.7 Ngoài phạm vi

- Set piece (phạt góc, phạt trực tiếp, ném biên tấn công): shape riêng,
  chưa đưa vào hệ phase này — BLANK (gap mở của file 55, §Gap 3).
- Mọi cự ly bằng mét, tốc độ, ngưỡng trigger (khi nào FB dâng, khi nào pivot
  lùi): BLANK — cần đo từ tracking thật (SoccerTrack / trận thật), không bịa
  số vào spec này.

## 3. Câu hỏi mở — fixture 4-2-3-1 hay 4-2-1-3? (KHÔNG tự quyết — chờ ba)

**Ý kiến chiến thuật của chat Chiến thuật (để ba chốt, không phải quyết định):**
- 4-2-1-3 và 4-2-3-1 chỉ khác nhau ở MỘT line trong hầu hết các phase: 3
  người sau tiền đạo cắm là phẳng (LW—CAM—RW, 4-2-3-1) hay 1+2 (CAM trung
  tâm + LW/RW là tiền đạo, 4-2-1-3). Khi có bóng cả hai đều về 2-2-6; khi mất
  bóng cả hai đều về 4-4-2. Luật mạng lưới line (§1–§2) áp được cho CẢ HAI
  gần như nguyên vẹn — chỉ đổi nhãn slot (LW/RW là MID hay ATT).
- Khác biệt thật duy nhất: ở 4-2-1-3, 2 cánh là TIỀN ĐẠO (đứng cao hơn,
  hẹp hơn, ghim hàng thủ, ít nhiệm vụ phòng ngự hơn) và CAM là số 10 thuần
  với 2 pivot sau lưng — đúng chữ "BALANCED · CREATIVE" trên ảnh ba gửi.
  Ở 4-2-3-1, 2 cánh là tiền vệ, phải lùi về phòng ngự.
- Fixture hiện tại là MU 4-2-3-1 vs Arsenal 4-2-3-1 — và MU thời Carrick
  ngoài đời cũng đá 4-2-3-1 (file 37, đã xác minh). Đổi fixture giữa chừng
  chu trình P1 sẽ làm mất baseline đo perception (seed, số đo đã chạy).
- **Đề xuất:** GIỮ fixture 4-2-3-1, áp luật mạng lưới line + biến dạng theo
  phase (§1–§2) lên chính fixture đó trước — vì luật này không phụ thuộc
  nhãn 4-2-1-3. Sau đó, nếu ba muốn, chạy 4-2-1-3 làm fixture thứ hai để so
  sánh (cùng luật line, khác nhãn slot) — ba chốt thì mới làm.
- Trạng thái: ☐ Not done (chưa LAP-10X, chưa QC độc lập, chưa ba duyệt).
  Bản vẽ HTML `shape-4-2-1-3-lines.html` vẫn vẽ 19 line gốc — cần vẽ thêm
  2 line LDM—LW, RDM—RW (bên System vẽ, chat này không đụng file vẽ).
