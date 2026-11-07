# Modern Football — thư mục kiến thức bổ sung cho SoccerAnalystAI

Tạo ngày 2026-10-29 theo lệnh của Danny, trong workspace dùng chung
`~/workspace/SoccerAnalystAI/`.

## Thư mục này là gì, và KHÔNG phải là gì

- LÀ: kho kiến thức bổ sung, audit khoảng trống, khung matrix, khung state
  machine, khung metrics thời gian, khung overlay team shape, và danh sách
  kênh theo dõi — để khi plan được phê duyệt, Gate 0 có tài liệu mà audit.
- KHÔNG PHẢI: spec đã phê duyệt, KHÔNG PHẢI code, KHÔNG PHẢI dữ liệu thật,
  KHÔNG PHẢI bản sao nội dung video/PDF. Mọi tóm tắt ở đây đều viết lại
  bằng lời của nhóm, kèm link nguồn, không chép transcript, không chép
  hình ảnh có bản quyền vào repo.

## Trạng thái tổng thể (xem chi tiết ở 01-audit-kien-thuc.md)

- ☐ Not done — Chưa đủ để triển khai full theo chuẩn ba hỏi ở câu 1 và 2.
  Spec v1.0 đã có khung (formation có bóng/không bóng, role ví dụ, phase
  model, state machine MVP, một số metric), nhưng CHƯA có bảng formation /
  instruction đầy đủ theo từng cầu thủ, từng zone, từng class, và CHƯA có
  định nghĩa start / progressing / stop + metrics thời gian cho từng state.
- ☑ Done — Đã tạo khung để lấp các khoảng trống đó (các file 02-06), chờ
  ba duyệt khung rồi mới điền số liệu / công thức chi tiết ở Gate 0.

## Các file trong thư mục

- `01-audit-kien-thuc.md` — Trả lời câu 1 và 2 của ba: đã đủ chưa, thiếu gì.
- `02-formation-instruction-matrix.md` — Matrix formation x role x duty
  x zone x phase, trạng thái từng ô.
- `03-phase-state-machine.md` — Phase và state: start, progressing, stop,
  hysteresis, chuyển đổi, cho cả đội và từng cầu thủ.
- `04-timing-metrics.md` — Catalog metrics thời gian / số lượng, mẫu định
  nghĩa cho từng metric, nhóm theo câu hỏi đánh giá cầu thủ.
- `05-team-shape-overlay.md` — Spec overlay kẻ khung khối đội hình.
- `06-channels-tracking.md` — Danh sách kênh theo dõi, trạng thái từng kênh.
- `07-statshub-comparison.md` — Đối chiếu 39 stat StatsHub/Opta với dữ liệu Sakura.
- `08-impact-matrix.md` — Ma trận impact 0.00–1.00, mọi yếu tố tác động tới mọi sự kiện.
- `09-statshub-deep-comparison.md` — Đối chiếu sâu v2: 5 lớp, edge case từng stat, phương pháp row-to-row.
- `10-fmf-tam.md` — Dùng tạm .fmf: đã tải, kiểm kê, chưa parse được, và cách dùng tạm trung thực.
- `11-xg-calculation.md` + `xg-estimator.py` — xG tính từ dữ liệu gì, vì sao .fmf không tính được, và công thức Sakura v0.1 tạm.
- `14-all-data-sent-audit.md` — Audit tất cả dữ liệu ba gửi: lấy được / một phần / chưa lấy được.
- `17-fm84-season-update.md` — FM84 July 26 27 Season Update: file save .fm đã đọc được bằng fmsave, export MU 82 cầu thủ.
- `18-premier-league-mu-analysis.md` — Export hết 118,076 cầu thủ, lọc 1,462 cầu thủ PL, so sánh MU vs PL và chiến thuật 3-4-2-1.
- `19-pl-season-stats-comparison.md` — ⚠️ ĐÃ BỊ ĐÍNH CHÍNH, không dùng làm kết luận (gán nhầm CLB theo đội hiện tại).
- `20-season-2025-league-corrected.md` — Tính đúng theo từng mùa, CLB thực tế: mùa 2025 giải quốc nội, MU 59 bàn đứng thứ 2, Šeško 18 bàn vua phá lưới, Tielemans 14 kiến tạo cho Aston Villa.
- `21-impact-engine-v02.md` — Engine v0.2 impact-aware: mọi sự kiện tính từ nhiều thông số, phân biệt trọng số provisional với ô impact UNKNOWN.
- `22-club-strength-and-playstyle.md` — Hai lớp: sức mạnh CLB dài hạn (rep + XI-CA + bàn/xG mùa 2025 + vị trí gần nhất) và lối chơi chỉ mùa 2025, CLB thực tế.
- `24-calibration-v04.md` — Calibrate engine v0.4 theo dữ liệu FM84 mùa 2025: 20 trận 90 phút, bàn 0.97/đội, sút 8.3/10.0, xG 1.41/1.62, chuyền 520/621, tackle 10.6/8.6. (Số này là trước anchor riêng; baseline v0.5 cho bàn 0.72/đội.)
- `25-tactic-3421-vs-4231.md` — So sánh paired-seed 20 trận: MU 3-4-2-1 hơn 4-2-3-1 +0.70 bàn, +0.40 xG, +2.8 sút, bàn thua −0.05; tốt hơn 9 seed, bằng 6, tệ hơn 5.
- `26-match-analysis-seed100.md` — Phân tích sâu 1 trận sim MU 3-4-2-1 thắng Arsenal 2–1 (seed 100): chain ghi bàn, per-player, đợt kiểm soát, sút theo 15 phút, và 5 artefact của sim (chỉ STC sút, wing-back vắng mặt, thể lực bão hoà).
- `27-groups-123-v06.md` — Bổ sung nhóm 1+2+3 lên engine v0.6: 29 thuộc tính, thủ môn thật, instruction đội, phạt góc/phạt đền/việt vị/phạm lỗi/thẻ, sút xa, tạt bóng; calibration và so sánh tactic đo lại (kết luận tactic đảo ngược so với v0.5).
- `../fmf/fmf-inventory.csv` — File số liệu 10 file .fmf (dung lượng, SHA, chủ đề, sẽ cho/không cho gì).
- `statshub-comparison-data.csv` — File số liệu 47 dòng cho đối chiếu sâu (39 StatsHub + 8 Sakura tactical).
- `sources.md` — Nguồn đã dùng, đường dẫn file ba gửi, link đã kiểm chứng.
- Bản cải thiện plan tổng hợp nằm ở `../PLAN-CAI-THIEN-2026-10-29.md` (chưa phê duyệt).

## Nguồn chính đã dùng (không sao chép nội dung gốc)

- Spec Sakura Brick v1.0 (bản rà soát, chưa phê duyệt) và PLAN_XAY_DUNG.md
  trong `../drive-context/`.
- Tài liệu Enhanced Football Intelligence (TSG, v1.0, 11.10.2022) do ba gửi
  dạng PDF — dùng để lấy khung phase và khung metric, viết lại bằng lời
  của nhóm ở file 01 và 03-04.
- Kênh Modern Football Analyst (ảnh chụp danh sách video ba gửi + kênh
  YouTube đã kiểm chứng) và kênh TopCorner — dùng để lấy chủ đề chiến thuật
  hiện đại, không dùng transcript.
- Hai link share.google ba gửi: thực chất là ảnh học thuật về phân cụm
  formation và về dự đoán vào vùng tấn công, KHÔNG phải asset overlay sẵn
  có — xem giải thích ở file 05.
- Link Gamma ba gửi: khi mở bằng text fetch chỉ thấy trạng thái Loading,
  chưa đọc được nội dung — ghi là chưa kiểm chứng ở file 06, không dùng
  làm nguồn cho tới khi đọc được thật.
