# CYCLE — So video vs engine, 10 lần nhận bóng, cải thiện liên tục 8 tiếng

- **Lệnh ba (2026-11-02 23:20 +07):** "So sánh đối chiếu vị trí các cầu thủ trong video để thấy engine sim của con chưa tốt. Cải thiện liên tục trong 8 tiếng. Đọc và so sánh vị trí nhận bóng chuyền liên tục 10 lần, lưu vào .md. Làm 1 trận engine sim thực tế. Cầu thủ di chuyển liên tục, phase of play như thế nào. Hầu như trên sân cầu thủ ko bao giờ đứng yên mà di chuyển ko ngừng nghỉ. Dựa vào video mà làm cho chính xác. Cần thì tìm thêm repos github mà triển khai."
- **Thời gian:** 2026-11-02 23:20 → 2026-11-03 ~07:20 (+07). Trạng thái tổng: ☐ Not done (chưa LAP-10X đủ, chưa QC độc lập cuối).
- **C15:** instruction mirror local sync 2026-10-07, đọc lại 2026-11-01 (CHU-TRINH-XAY-DUNG + LAP-10X). Drive `.instruction` chưa đọc lại trong cycle này — cờ mở (giống cycle real-speed).
- **Phạm vi chat này:** ENGINE + SỐ LIỆU. Không đụng viewer-3d canonical (chat UI Game), không đụng kiến thức chiến thuật (chat Chiến thuật).

## Định nghĩa (chain: entities → definitions → conditions → actions → validation → status)

- **Vị trí nhận bóng (1 lần):** 1 đường chuyền thật từ dữ liệu tracking (SoccerTrack GSR + BAS) với đủ: vị trí người chuyền lúc chuyền, vị trí người nhận lúc chuyền, vị trí người nhận lúc nhận, quãng người nhận di chuyển trong lúc bóng bay, khoảng cách tới đối thủ gần nhất lúc nhận, tốc độ người nhận, phase cặp (file 55) tại thời điểm đó.
- **So sánh:** cùng 1 bộ chỉ số đo trên engine (snapshot 1s + events) và trên thật. Chênh lệch = gap, ghi số, không ghi cảm tính.
- **1 lần = 1 vòng:** mỗi vòng (vong-NN.md) xử lý ≥1 đường chuyền thật mới + so với engine + 1 quyết định sửa engine (sửa, hoặc KHÔNG sửa kèm lý do). Đủ 10 vòng = LAP-10X.
- **Đứng yên:** cầu thủ có tốc độ <0.5 m/s trong 1 giây (ngưỡng từ demo timeline: Idle <0.5). "Hầu như không bao giờ đứng yên" của ba = kiểm chứng bằng tỉ lệ đứng yên trên thật vs engine, không phải cảm giác.
- **1 trận sim thực tế:** trận full 90 phút chạy bằng engine SAU cải thiện, đo cùng bộ chỉ số, so với baseline pre-cycle (goals 2.7, shots 25.5, pass 76.4%, save 69.3% — cycle real-speed) + bộ chỉ số nhận bóng mới.

## Nguồn thật (theo thứ tự ưu tiên)

1. **SoccerTrack GSR + BAS (tọa độ thật, ưu tiên cao nhất):** window sẵn có match 117093 hiệp 1, frame 1589–1975 (15.4s, 2 đường chuyền). Các vòng sau STREAM THÊM window mới từ GSR (script `soccertrack-data/stream_gsr.py` đã có; file GSR full ~2.7GB/hiệp KHÔNG tải, chỉ stream window cần).
2. **Video MU–Bournemouth (107.8 phút, file đã có):** kiểm chứng định tính chuyển động liên tục, phase, pressing — không đo tọa độ chính xác từ broadcast (không có homography), chỉ dùng để xác nhận/xung đột với số GSR.
3. **Video City–Liverpool (dossier đã có):** học tăng cường đã rút L1–L19, dùng làm ref chéo, không đo lại.

## Vòng làm việc

- **Vong 01 (làm ngay đêm 02/11):** phương pháp + baseline engine (10 seeds, post-C2b) + 2 đường chuyền thật trong window sẵn có + gap đầu tiên.
- **Vong 02–09:** mỗi vòng stream 1 window GSR mới (≥1 đường chuyền), đo, so, sửa 1 điểm engine (hoặc ghi rõ không sửa vì sao). Vòng 03: rà repos GitHub về off-ball movement / pass-receive nếu gap cần (3 repos đã học: openfootmanager, open-football, League-Soccer; tìm thêm chỉ khi gap chưa có lời giải).
- **Vong 10:** tổng kết 10 lần + chạy 1 trận full bằng engine sau cải thiện + đo toàn bộ + QC độc lập cuối.
- **QC:** subagent QC độc lập kiểm tra lại vòng 05 (giữa) và vòng 10 (cuối) — người build không tự approve. Chưa đủ vòng/bằng chứng thì giữ ☐ Not done, không ghi green_bug_free.

## Luật

- Mọi số phải đo lại từ source (events/snapshots/GSR), không lấy từ trí nhớ. Số thiếu = BLANK, không 0/proxy.
- Mỗi lần sửa engine: backup trước (cp, xác nhận, rồi mới edit — bài học QC-C2), test suite phải 87/87 trở lên trước khi đo, đo lại trên cùng 10 seeds.
- Không sửa 1 tham số để đẹp 1 chỉ số mà phá chỉ số khác (bài học cycle real-speed: cấm single tweak).
- Không đưa output sim vào DB thật, không hiển thị như tracking thật.

## Tiến trình

- [x] Vong 01 — phương pháp + baseline + 2 chuyền thật (xong 2026-11-02 đêm, file vong-01.md; checkbox trước đây bị sót chưa tick)
- [x] Vong 02 — window GSR mới #1 (xong 2026-11-03 ~00:55 +07: window 4100–4600, 7 chuyền thật, gap đứng yên lặp lại 45.9% vs 4.5%; thử jog cho người nhận → test GK 86/87 do oracle thiếu nghiệm gk_8s_corner hợp lệ → đã REVERT, engine = baseline, diff identical; chi tiết vong-02.md)
- [x] Vong 03 — window GSR mới #2 + rà repos (xong 2026-11-03 ~01:35 +07: window 7500–8000, 5 chuyền thật, gap đứng yên lặp lại 45.9% vs 4.2%; rà repos CYRUS/Pyrus + Cutback, không copy code; sửa đúng 1 điểm engine: GK không roll dribble-only trong decide() → test 87/87, đo lại 10 seeds, gap nhận bóng chưa đóng; chi tiết vong-03.md)
- [x] Vong 04 — window GSR mới #3 (xong 2026-11-03 ~03:05 +07: window 11000–11500, 1 chuyền thật tĩnh 0.0m kiểu 1-2 đá phạt, stand thật 11.0% cao nhất 4 window nhưng vẫn thấp hơn engine 46.3% hơn 4 lần; thử lại jog cho người nhận trong flight → test 87/87, recvDisp 1.20→1.30m, stand gần như không đổi → giả thuyết receiver-flight bị bác ở mức headline, giữ thay đổi vì không phá metric nào; chi tiết vong-04.md)
- [x] Vong 05 — window GSR mới #4 + QC giữa (xong 2026-11-03 ~03:55 +07: window 11500–12000, 5 chuyền thật, stand thật 5.2% vs engine 46.3%, effort walk 60.6% chẩn đoán target tĩnh là gốc; KHÔNG sửa engine vì tweak effort vô hiệu với cầu thủ đã ở anchor — sửa đúng cần thiết kế target di chuyển, mang sang vòng 06; QC giữa CHƯA thực hiện, còn chờ QC độc lập; chi tiết vong-05.md)
- [x] Vong 06 — window GSR mới #5 (xong 2026-11-03 ~05:15 +07: window 12000–12500, 5 chuyền thật, stand thật 6.9% vs engine 46.3%; thử target dịch theo bóng cho BuildUp phía đội giữ bóng → test 86/87 fail test GK phân phối sau bắt bóng, guard GK-carrier không gỡ được → đã REVERT toàn bộ, test sau revert 87/87, engine = vòng 04/05 không đổi; chi tiết vong-06.md)
- [x] Vong 07 — window GSR mới #6 (xong 2026-11-03 ~06:15 +07: window 12500–13000, 6 chuyền thật, stand thật 9.7% vs engine 46.3%; chẩn đoán gốc lỗi GK vòng 06: tái hiện ball-shift → test GK fail đúng tick 48538 do phân phối của Raya bị bắt việt vị @+62 tick, KHÔNG phải GK giữ bóng — oracle hẹp, không phải lỗi cơ chế GK; KHÔNG sửa engine, đã revert, test 87/87, engine = vòng 04/05/06 không đổi; câu hỏi oracle GK chờ QC độc lập; chi tiết vong-07.md)
- [x] Vong 08 — window GSR mới #7 (xong 2026-11-03 ~07:05 +07: window 13000–13500, 3 chuyền thật, stand thật 6.8% vs engine 45.0% sau sửa; sửa đúng 1 điểm engine: tiền vệ đội giữ bóng dịch target theo carrier 25%/cap 6m → test 87/87, stand 46.3%→45.0%, walk 60.6%→57.4%, không phá chỉ số nào, GIỮ LẠI; chi tiết vong-08.md)
- [x] Vong 09 — window GSR mới #8 (xong 2026-11-03 sáng +07: window 13500–14000, 1 chuyền thật tĩnh 0.7m của đội RIGHT, stand thật 10.4% vs engine 45.0%; thử mở rộng dịch-theo-bóng sang tiền đạo → test 84/87 fail 3 test restarts (throw-in chết đường) → đã REVERT toàn bộ, test sau revert 87/87, engine = vòng 08 không đổi; chi tiết vong-09.md)
- [x] Vong 10 — tổng kết + 1 trận full sau cải thiện (file vong-10.md xong 2026-11-03 sáng; QC cuối PASS, 3 finding minor đã sửa; cycle vẫn ☐ Not done vì QC giữa chưa thực hiện)
