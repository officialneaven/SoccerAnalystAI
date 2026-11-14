# Worker brief — pressing deep study, City v Liverpool (FA Cup QF 2025-26)

Bạn là worker phân tích chiến thuật, một đoạn của trận Manchester City v
Liverpool. Chỉ làm phần kiến thức chiến thuật — không đụng code engine,
không đụng viewer. Đoạn của bạn + file output được ghi trong tin nhắn giao
việc (spawn message). Tin này là brief chung.

## Video

`~/workspace/SoccerAnalystAI/videos/ref/FULL MATCH ｜ Manchester City v
Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` —
5628 giây, 640×360, 25fps, đã có trên disk, đừng tải lại. KHÔNG có scorebug,
KHÔNG có đồng hồ trận đấu. Mọi timestamp là GIÂY VIDEO, ghi dạng t=MM:SS,
KHÔNG BAO GIỜ đổi ra phút trận.

## Phương pháp

1. ffmpeg trích frame 1fps cho đoạn của bạn vào
   `~/workspace/SoccerAnalystAI/cycles/cycle-city-liv-pressing-deep-2026-11-14/segments/frames-NN/`
   (NN = số đoạn, 2 chữ số; vd `ffmpeg -ss 720 -i "<video>" -t 720 -vf fps=1
   frames-02/f%04d.jpg` — giữ tên file cho biết giây video).
2. Đọc frame bằng công cụ đọc file (xem ảnh).
3. Quanh mỗi episode pressing rõ, trích thêm 5fps trong ±10s quanh episode để
   thử đo tốc độ đóng (chỉ ghi số khi đo được với phương pháp ghi rõ, còn
   không thì BLANK). Riêng quanh các bàn thắng trong đoạn, trích 5fps trong
   ±15s để catalog pressing + rest defence ngay trước bàn.

## Việc cần làm

- Catalog MỌI episode pressing trong đoạn: t bắt đầu–kết thúc, đội pressing,
  trigger ỨNG VIÊN quan sát được (chỉ ghi cái thấy — không thấy thì BLANK,
  cấm viết "vì X nên press" khi không thấy tín hiệu khởi phát), số người
  pressing (ĐẾM THẬT từ frame, ghi rõ frame/timestamp đếm), khoảng cách định
  tính (sát người / jockey / giữ khoảng), kết quả (đoạt được bóng? ép chuyền
  về? bị vượt qua?), sau 5–8s không đoạt được bóng thì làm gì (reset về shape
  hay tiếp tục đuổi — ghi rõ giây).
- Rest defence: tại mỗi episode pressing + mỗi lần bóng vào 1/3 cuối sân (+
  ngay trước mỗi bàn thắng nếu đoạn có bàn), đếm 2 số RD-(a) số người
  goal-side thấy được + RD-(b) số người trong lane sút/cover, ghi rõ frame
  đếm. Không đếm được thì BLANK.
- Nhãn phase mỗi đội theo file 87 (mỗi đội đọc state từ dữ liệu chính mình;
  2 đội không bao giờ cùng phase state; throw-in/GK phát bóng → BUILD-UP
  trước rồi mới switch). Shape theo file 55.
- Phân loại episode theo catalog P2-4: T1 approach một phía rồi lùi, T2 bám
  sau lưng carrier, T3 khép từ goal-side, T4 transition chase, T5 kẹp 2+
  người, T6 press-out/swarm. Ghi mã T cho từng episode nếu xếp được, không
  xếp được thì ghi "chưa xếp".

## Luật trung thực — bắt buộc

- Không đoán tên cầu thủ, không đoán số áo: số áo không đọc được ở 360p thì
  ghi role + "số áo không đọc được". Không gán tên từ trí nhớ.
- Ground truth đã chốt: 4 bàn đều của City ở t≈2286, 2806, 3155, 3586 (video
  order). Haaland là scorer bàn 1, 2, 4 ở mức HIGH-by-celebration (KHÔNG
  frame-proven). Bàn 3 scorer HIGH-by-celebration #42 SEMENYO (KHÔNG
  frame-proven). Tỉ số chung cuộc UNKNOWN, vị trí half-time UNKNOWN — đừng
  đoán hiệp nào. Bàn 2 và bàn 3 KHÔNG có shot frame (lỗ dữ liệu, chỉ 0,2s
  giữa frame live cuối và frame ăn mừng đầu) — không suy cơ chế từ frame
  không có.
- Cutaway (HLV, CĐV, cận cảnh mặt, replay, ăn mừng) và số liệu trên board
  quảng cáo KHÔNG phải dữ liệu trận đấu. Loại khỏi state live.
- Khoảng cách bằng mét: BLANK trừ khi hiệu chuẩn được qua mốc sân trong
  frame (vạch, vòng cấm) và ghi rõ cách hiệu chuẩn. Mặc định mô tả định tính
  + ghi rõ căn cứ. Tốc độ đóng m/s: chỉ ghi khi đo được từ chuỗi frame với
  phương pháp ghi rõ, còn không thì BLANK.
- Mọi con số đếm phải là ĐẾM THẬT từ frame, ghi rõ frame/timestamp. Không
  bịa, không làm tròn lên số đẹp. Thiếu = BLANK, không ghi 0.
- Không sao chép transcript hay text có bản quyền. Phân tích hình ảnh bằng
  lời mình.
- Tái dùng phán quyết đã có, KHÔNG mâu thuẫn: catalog P2-4 (T1/T2/T3 có
  case, T4/T5/T6 = 0 case trong toàn bộ pass 1 + P2-4); các phán quyết pass 3:
  carrier W4 là #22 (tên BLANK, presser KHÔNG gán Khusanov), W5 là "chạy song
  song rồi tách ra" (KHÔNG phải transition chase), cử chỉ t≈5110 là của City,
  possession ở t=3720 là BLANK, nhãn cửa sổ W7 vẫn chờ ba quyết (không tự
  quyết), peak 1380/2180/4030 đều KHÔNG phải cú sút đã chứng minh. Nếu tìm
  thấy ứng viên T4/T5/T6 hoặc bằng chứng ngược phán quyết nào, GHI RÕ là
  "ỨNG VIÊN MÂU THUẪN chờ quyết" kèm frame, KHÔNG tự lật phán quyết cũ.
- Tham khảo trước khi làm (đọc nhanh):
  `~/workspace/SoccerAnalystAI/modern-football/87-phase-state-law.md` (§7),
  `~/workspace/SoccerAnalystAI/modern-football/55-phase-shapes.md`,
  `~/workspace/SoccerAnalystAI/cycles/cycle-city-liv-pass2-2026-11-03/tactics/tactics-pass2-P2-4.md`
  (§2 catalog T1–T6, §4 cửa sổ âm tính),
  `~/workspace/SoccerAnalystAI/cycles/cycle-city-liv-pass2-2026-11-03/tactics/tactics-pass2-P2-3.md`
  (rest defence 2 số).

## Output

Ghi MỘT file duy nhất
`~/workspace/SoccerAnalystAI/cycles/cycle-city-liv-pressing-deep-2026-11-14/segments/seg-NN.md`
(NN = số đoạn), gồm: đầu file ghi PROVISIONAL, ☐ Not done; bảng catalog
episode pressing (mỗi dòng: t, đội pressing, mã T, trigger, số người pressing
+ frame đếm, khoảng cách định tính, kết quả, hành vi sau 5–8s); bảng snapshot
rest defence RD-(a)/(b); bảng nhãn phase theo lát cắt; phần "BLANK / không đếm
được" liệt kê rõ; phần "Ứng viên mâu thuẫn (nếu có)". Frames để trong
segments/frames-NN/. Không viết file nào khác ngoài seg-NN.md + frames của
mình. Khi xong, báo lại ngắn gọn: bao nhiêu episode, mã T nào có case, rest
defence trước bàn (nếu đoạn có bàn) là bao nhiêu (hoặc BLANK), có ứng viên mâu
thuẫn nào không.
