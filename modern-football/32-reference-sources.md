# 6 nguồn tham khảo ba gửi — đối chiếu với hệ Sakura

Ngày: 2026-10-30. Ba gửi 6 link, con đọc cả 6, tóm tắt đúng
nội dung, đối chiếu với 100 chỉ số (file 31) và CSDL cầu thủ,
ghi rõ cái nào Sakura đã có, cái nào là lớp tiếp theo, cái nào
không làm được từ FM84. Không copy mô hình độc quyền của các
bên này — Sakura tự đặt thông số version của mình.

## 1. Game Models — MBAPPE rating

Link: gamemodelsfootball.com/about/about-mbappe-ratings
- MBAPPE không phải tên cầu thủ Kylian Mbappé. Đây là viết tắt:
  Multi-League, Bayesian, Adjusted and Penalized Plus-Minus
  Estimate.
- Là chỉ số tác động tổng hợp (all-in-one): ước tính tác động
  của cầu thủ lên hiệu số bàn thắng không penalty mỗi 90 phút
  (npGD/90), chỉ tính mùa giải hiện tại, không phải kỹ năng tổng
  thể. Tác giả tự cảnh báo không coi là chân lý tuyệt đối.
- Cách xây: RAPM (Regularized Adjusted Plus-Minus) nhiều mùa
  (2017–2022) làm prior, rồi SPM (Statistical Plus-Minus) dùng
  event data để dự đoán RAPM, có tách tấn công / phòng ngự.
  Đơn vị cơ bản là "splint" — khoảng thời gian giữa hai lần thay
  người hoặc bàn thắng. Giải bằng Ridge penalty để giảm cộng
  tuyến. Kiểm chứng: dự đoán hiệu số mùa sau, RMSE 0.505, tốt
  hơn các chỉ số đơn lẻ khác trong bài so sánh của họ.
- Đối chiếu Sakura: đây là lớp rating theo KẾT QUẢ (on-pitch
  impact), khác với suitability theo thuộc tính (file 30) và
  stats/90 theo số đếm (file 29). FM84 KHÔNG tính được MBAPPE
  kiểu này vì không có đội hình từng splint từng trận. Engine
  sim THÌ tính được: sim có snapshot mỗi giây, đội hình, bàn
  thắng theo splint, event log đầy đủ — nên MBAPPE kiểu Sakura
  là lớp rating tiếp theo, chạy trên dữ liệu sim, không phải
  trên FM84. Chưa làm trong đợt này.

## 2. Medium — Data Meets Football (Krisa Wahyu Kurniawan)

Link: medium.com/@krisawahyukurniawan_82470/data-meets-football
- 7 nhóm: (1) per 90 — so sánh phải chia cho phút thi đấu,
  ví dụ Duran 1.05 bàn/90 cao hơn Palmer 0.69 dù tổng bàn ít
  hơn; (2) xG — xác suất sút thành bàn theo khoảng cách, góc,
  bộ phận sút, nguồn cơ hội, hậu vệ chắn; (3) xGOT — xG sau khi
  sút trúng đích, theo vị trí bóng vào khung thành (ví dụ cú
  xe đạp của Garnacho: xG 0.08 → xGOT 0.44); (4) non-penalty
  goals — loại penalty vì penalty không phản ánh khả năng tạo
  cơ hội; (5) xA — xG của cú sút mà đường chuyền tạo ra, tách
  sáng tạo khỏi dứt điểm của đồng đội (De Bruyne 0.52 xA/90);
  (6) PPDA — số chuyền đối thủ được phép thực hiện ở 60% sân
  đối phương trước một hành động phòng ngự, thấp = pressing
  mạnh (Tottenham 8.36, Arsenal 8.52, Everton 15.21); (7)
  sequences (chuỗi kiểm soát tới khi bị cắt/sút/dừng) và
  possessions (nhiều sequence nối nhau tới khi mất bóng thật).
- Đối chiếu Sakura: per 90, xG, xA, non-penalty xG đã có trong
  file 29/31 (M71–M88). PPDA đã có trong 100 chỉ số (M27) nhưng
  là tracking-only với FM, engine tính được từ event log.
  Sequences/possessions: engine đã có possessions và pass chains,
  chưa tách thành chỉ số riêng — ứng viên bổ sung. xGOT chưa có:
  cần vị trí sút vào khung thành, FM không có, engine hiện chỉ
  có shot quality, chưa có placement.

## 3. WIRIS — Math behind football stats

Link: wiris.com/en/blog/math-behind-football-stats
- xG bằng logistic regression: z = β0 + Σβi·xi, rồi xG =
  1/(1+e^(−z)), luôn trong 0–1. Penalty ~0.76, sút xa <0.05.
  So goals − xG theo thời gian để phân biệt dứt điểm hay và
  may mắn (Messi, Kane, Lewandowski, Ronaldo, Haaland được nêu).
- xA = tổng xG của các cú sút mà đường chuyền tạo ra (ví dụ
  0.35+0.20+0.15+0.40 = 1.10 xA).
- Packing: số hậu vệ bị loại khỏi tình huống bởi một hành động,
  có trọng số theo vị trí (WP = Σ wi·Di). Ví dụ 3 hậu vệ ở giữa
  sân trọng số 1.2 = 3.6, 3 hậu vệ gần vòng cấm trọng số 2.5 =
  7.5. Packing ~5/trận là đóng góp đáng kể, >10 là rất ảnh hưởng.
  Các tiền vệ Xavi, Kroos, Busquets, Modrić, Iniesta được nêu.
- Possession Value: VA = P(Goal|Action) − P(Goal|Previous State).
  Ví dụ chuyền phá 2 tuyến nâng xác suất ghi bàn từ 0.04 lên
  0.18 thì VA = 0.14.
- VAR/offside: hình học 3D, triangulation từ nhiều camera,
  offside = xa − xd (vị trí body part hợp lệ xa nhất của tiền
  đạo trừ hậu vệ thứ hai từ cuối).
- Đối chiếu Sakura: công thức xG logistic của Sakura (file 11,
  shot_quality_est) cùng họ với WIRIS nhưng hệ số provisional,
  không copy hệ số của họ. Packing và PV là ứng viên mạnh nhất
  cho engine: sim có vị trí mọi cầu thủ lúc chuyền, nên đếm
  được hậu vệ bị bypass và tính VA theo zone value của Sakura
  (chưa có zone value model — cần xây riêng, không lấy số của
  WIRIS). Offside geometry của sim hiện chỉ là 1 điểm anchor,
  không phải body parts 3D — ghi rõ là đơn giản hóa.

## 4. LinkedIn / Soccerment (xvalue) — Top 10 advanced metrics

Link: linkedin.com/pulse/top-10-advanced-football-metrics-unveiling-europes-o9chf
- 10 (+1) chỉ số: (1) npxG P90 (Lewandowski 0.85, Dembélé 0.84,
  Haaland 0.69); (2) open-play xA P90 (Cherki 0.47, Conceição
  0.36, De Bruyne 0.35); (3) xOVA P90 = xG + xA − xA nhận được
  (Dembélé 0.77, Lookman 0.63, Salah 0.54); (4) xT từ chuyền
  (Cherki 0.22, De Bruyne 0.20, Alexander-Arnold 0.18); (5) xT từ
  rê bóng (Doku 0.18, Dembélé 0.16); (6) one-twos mở (Hakimi 1.42,
  Saka 0.99); (7) one-twos đóng (Berisha 1.35, De Bruyne 1.07);
  (8) Offensive AERO — Elo tranh chấp trên không tấn công
  (Tarkowski 83.3, de Ligt 83.0); (9) Counterpressures P1000 —
  số lần counterpressing mỗi 1,000 lần chạm bóng đối phương
  (Casadó 4.53, Bentancur 4.26); (10) xG blocked % — % xG đối
  phương bị chặn (Lukeba 9.82%, Danso 8.84%); (11) Defensive
  AERO (Milenkovic 88.4, Tarkowski 86.9).
- Đối chiếu Sakura: npxG và opxA đã có dạng tương đương trong
  file 29 (npxG/90, xa/90; opxA cần tách set-piece, FM có kind
  nhưng chưa tách — ghi là gap). xT, xOVA, one-twos, AERO,
  counterpressures P1000, xG blocked % CHƯA có trong 100 chỉ
  số — là lớp mở rộng tiếp theo, trong đó xT và one-twos và
  counterpressures đo được bằng engine (có vị trí + event log),
  AERO cần lịch sử duel theo Elo (FM có aerial wins nhưng chưa
  có Elo), xG blocked % cần xG của từng cú sút bị chặn (engine
  có shot quality, đo được; FM không có xG từng cú sút).

## 5. Stats Perform — Opta Vision

Link: statsperform.com/products/opta-vision
- Opta Vision gộp tracking + event data: XY của cả 22 cầu thủ
  liên tục từ đầu tới cuối trận, hơn 2 triệu điểm dữ liệu mỗi
  trận, 80+ giải đấu. Tracking từ video, AI diffusion model bù
  cầu thủ ngoài khung hình, đồng bộ với event data có QA người.
- Sản phẩm: raw tracking, phases of play (chia possession thành
  phase theo luật), off-ball runs (tự động phát hiện + phân
  loại chạy không bóng tấn công/phòng ngự), shape analysis
  (hình dạng thật của đội khi có/không bóng, thay đổi theo thời
  gian), pressure intensity (gán mức pressing cho 3 hậu vệ gần
  người giữ bóng nhất), line-breaking passes (chuyền phá tuyến
  dùng vị trí), pass predictions (chuyền nào đe dọa, chuyền khó,
  ai hay di chuyển đón bóng), fitness data 25 khung hình/giây
  theo ngưỡng FIFA.
- Đối chiếu Sakura: đây là định nghĩa của "tracking data" mà
  file 31 ghi là tracking-only. Điểm quan trọng: ENGINE SIM
  CỦA SAKURA CHÍNH LÀ MỘT HỆ TRACKING TỔNG HỢP — sim xuất XY
  22 cầu thủ mỗi tick (30 Hz, tương đương 25 fps của Opta),
  đồng bộ với event log, nên các chỉ số engine (M04–M06,
  M19–M22, M31–M39, M60–M63) là phiên bản sim của Opta Vision,
  cho trận sim, không phải trận thật. Đừng bao giờ ghi số sim
  thành số Opta thật. Line-breaking passes, shape analysis,
  phases of play, pressure intensity theo 3 hậu vệ gần nhất là
  ứng viên đo tiếp theo bằng engine (đã có vị trí + snapshot).

## 6. FootyMetrics — Player trends

Link: footymetrics.com/trends/player-all
- Đây là trang trends phục vụ betting, không phải bài phương
  pháp luận: trend chỉ hiện khi đã qua ngưỡng nhất quán (hit
  rate tối thiểu, số trận vượt ngưỡng tối thiểu), lọc theo sân
  nhà/sân khách (any venue vs venue-specific), lọc all
  competitions vs same league only, mũi tên momentum (trung
  bình các trận gần nhất so với trước đó, xanh = đang lên).
- Đối chiếu Sakura: KHÔNG lấy odds hay "edge" cá cược. Chỉ lấy
  1 ý tưởng có giá trị cho lớp tiếp theo: độ tin cậy của một
  chỉ số phải đo bằng tính nhất quán qua nhiều trận gần nhất,
  không phải một trận bùng nổ; và phải tách sân nhà/sân khách,
  tách giải đấu. Ý tưởng này nối trực tiếp với công thức điểm
  rơi phong độ ba sẽ đưa sau: phong độ có thể định nghĩa bằng
  hit rate + momentum qua N trận gần nhất, thay vì grade tĩnh.
  Chưa làm trong đợt này, chờ công thức của ba.

## Kết luận đối chiếu

- Đã có trong hệ Sakura: per 90, xG, npxG, xA, key passes,
  progressive, pressing counts, duels, fouls, suitability,
  và 100 chỉ số M01–M100 với nguồn fm/proxy/engine/tracking
  ghi rõ.
- Lớp tiếp theo (chưa làm, theo thứ tự ba có thể chốt):
  1) Packing + Possession Value / xT bằng engine (có vị trí);
  2) One-twos + counterpressures P1000 + line-breaking passes
  bằng engine (có event log);
  3) MBAPPE kiểu Sakura bằng sim (splint + Ridge);
  4) xGOT + AERO Elo + xOVA (cần thêm dữ liệu từng cú sút /
  từng duel);
  5) Consistency/momentum cho phong độ (nối với công thức
  điểm rơi ba sẽ đưa).
- Không làm từ FM84: xGOT thật, tracking thật, Opta Vision thật,
  MBAPPE thật từ dữ liệu thật — các số này cần event/tracking
  data bản quyền hoặc dữ liệu trận thật, FM84 không có.
