# CYCLE — Triển khai pipeline thống nhất (stats → advanced → phase-conditional)

- cycle_id: cycle-pipeline-2026-10-30
- Ngày mở: 2026-10-30. Trạng thái: ☐ Not done (chờ QC độc lập).
- Owner triển khai: Minh Triết (build). Reviewer độc lập: subagent
  QC riêng (chưa có kết quả — người build không tự ký kiểm chứng).
- Phạm vi: pipeline cấp ĐỘI, PL 2026/27 sau 8 vòng, 20 đội. Ngoài
  phạm vi: pipeline cấp cầu thủ (dùng chung module, làm sau),
  deploy production, đăng công khai (không có sản phẩm production
  ở đây — đây là báo cáo + code local, không phải G3).

## Nguồn instruction đã đọc trước khi làm (C15)

- Repo mirror local `~/workspace/instruction/`: đã đọc
  `framework/CHU-TRINH-XAY-DUNG.md` (8 vai trò, 6 giai đoạn, cổng
  G1/G2/G3, GATE-01..04, ☐ Not done bao gồm thiếu bằng chứng).
- Drive `.instruction` (folder id 1PjECFsM1gx-F94V-LBrjMGAm-4XuSOVU,
  kiểm tra 2026-10-30 10:56 qua hatch_gws_cli): liệt kê được cây
  cấp 1 — AGENTS.md, README.md, CLAUDE.md, 00-QUY-TRINH-DONG-BO,
  docs/, framework/, skills/, scripts/ — khớp cấu trúc mirror.
  Diff nội dung từng file Drive vs mirror CHƯA làm (ghi rõ là
  giới hạn, không giấu). Không phát hiện mâu thuẫn ở cấp cấu trúc.
- Kết luận: không có mâu thuẫn chặn triển khai; phần diff sâu là
  việc tồn đọng, không dùng làm lý do trì hoãn lệnh "triển khai"
  của ba, và cũng không được viện cớ để tự nhận đủ chuẩn.

## Ma trận REQ → TASK → implementation → TEST → evidence → gate

| REQ-ID | Nội dung | TASK-ID | Implementation | TEST-ID | Evidence | Gate |
|---|---|---|---|---|---|---|
| REQ-01 | Loadbalancer từng metrics, nhiều nguồn lấy trung bình | TASK-LB | player-database/loadbalancer.ts, loadbalancer-demo.ts, file 43 | TEST-LB | Chạy demo 2026-10-30: City xG 16.58, 66.5 | Chờ QC |
| REQ-02 | Ma trận lan tỏa stats→metrics→advanced | TASK-MX | player-database/propagate.ts, propagate-demo.ts, file 44 | TEST-MX | Chạy demo: Opta xG +1.0 → balanced +0.33 → xGDiff +0.33 | Chờ QC |
| REQ-03 | Phase-conditional: INIT vs thật, exposure + shrinkage | TASK-PC | player-database/phase-conditional.ts, demo, file 45 | TEST-PC | Chạy demo: prior 0.097, MU thu 0.138→shrunk 0.123 | Chờ QC |
| REQ-04 | Pipeline thống nhất 20 đội, báo cáo 46 | TASK-PL | player-database/teams-2026-27.json, pipeline.ts, file 46 | TEST-PL | Chạy pipeline 2026-10-30: tổng cân bằng 222/2182, 20/20 TESTED | Chờ QC |

## Lựa chọn định nghĩa (ghi rõ để QC soi)

- Advanced tính trên G/GA CHÍNH THỨC (OddAlerts = bảng xếp hạng,
  gồm bàn phản lưới) + Sh/SoT FBref + xG/xGA model Understat
  (OddAlerts). Lý do: cùng một định nghĩa cho cả 20 đội, khớp
  file 41. Cột OGdiff cho thấy chênh lệch với FBref scorer goals
  (tổng 10 bàn phản lưới toàn giải).
- Defensive rate trong pipeline dùng GA chính thức / shots faced,
  nên khác file 45 (dùng FBref scorer goals conceded): ví dụ MU
  0.149 thay vì 0.138, Newcastle 0.101 thay vì 0.086. Thứ tự trong
  mẫu 6 đội chung của hai file không đổi. Riêng theo bảng file 46,
  ba đội thủ tệ nhất là Bournemouth, Chelsea, MU (0.155, 0.149,
  0.149) — file 45 chỉ có mẫu 6 đội, không có Chelsea hay
  Bournemouth, nên không dùng file 45 để chứng minh cho hai đội
  này.

## QC vòng 1 — FAIL (1 finding chặn), đã sửa, chờ QC vòng 2

- QC độc lập kiểm tra 2026-10-30: tổng cân bằng 222/222/2182/
  2182 đúng; 40/40 dòng bảng khớp code; 20/20 đội khớp FBref;
  20/20 đội khớp OddAlerts; mọi lệch đều giải thích bằng OGdiff.
- B1 (chặn): kết luận "SoT% MU thấp nhất bảng" sai — thực tế
  Nottingham 21.9% mới thấp nhất, MU 25.8% thấp thứ hai. ĐÃ SỬA
  trong file 46 (điểm 1 + lịch sử sửa đầu file).
- NB2: điểm 4 đội Everton/Hull/Ipswich/Leeds đã điền từ bảng
  OddAlerts (10/10/10/11); NB3: đã thêm ghi chú cầu nối xG với
  file 43/44; NB4: câu CYCLE gây hiểu lầm đã viết lại ở trên;
  NB1 (lệch làm tròn float 0.01 ở 3 ô xG/90) giữ nguyên output
  pipeline + ghi chú làm tròn, theo khuyến nghị của QC.
- Trạng thái vẫn ☐ Not done cho tới khi QC vòng 2 duyệt đúng
  các điểm đã sửa.

## QC vòng 2 — PASS (phạm vi: đúng 5 điểm đã sửa)

- QC độc lập vòng 2 đã hoàn thành, kết luận PASS cho phạm vi
  kiểm tra 5 điểm sửa sau vòng 1. Chi tiết: B1 ĐẠT (grep file 46
  không còn chuỗi "thấp nhất"; MU đúng là thấp thứ hai ở cả SoT%
  25.8% sau Nottingham 21.9% và xG/sút 0.085 sau Tottenham 0.077);
  NB2 ĐẠT (JSON + bảng + output pipeline đều Everton 10, Hull 10,
  Ipswich 10, Leeds 11, không còn ô điểm trống); NB3 ĐẠT (City
  xGDiff +7.21 Understat-only khớp, +6.94 balanced khớp file 44);
  NB4 ĐẠT (CYCLE chỉ còn một đoạn nhắc Chelsea/Bournemouth, viết
  đúng chiều "theo bảng file 46"); bảng file 46 khớp output
  pipeline mới 40/40 dòng byte-for-byte; tổng vẫn cân bằng
  222/222/2182/2182.
- PASS này KHÔNG đồng nghĩa cycle Done hay green_bug_free:
  cycle mới ở vòng 1, chưa đủ LAP-10X 10 vòng và audit theo vòng
  theo luật core. Muốn chốt Done thì phải chạy tiếp các vòng
  LAP-10X còn lại rồi QC lại toàn diện.
- xPts chỉ là cột tham chiếu, không đưa vào advanced: xPts
  OddAlerts khác xPts TACTIX (MU 12.28 vs 10.4) do khác phương
  pháp — không trộn.
- Điểm số: đủ 20 đội từ bảng OddAlerts (Everton 10, Hull 10,
  Ipswich 10, Leeds 11 — đã điền ở NB2, QC vòng 2 xác nhận).
- Big chances: chỉ một phần từ MrFixitsTips → trống ở đa số đội.

## Vòng LAP-10X / audit

- Đây là vòng 1 của cycle này (build + tự kiểm tra + QC độc lập
  2 vòng: vòng 1 FAIL → sửa → vòng 2 PASS cho 5 điểm sửa).
  CHƯA đủ 10 vòng LAP-10X, CHƯA audit theo vòng, CHƯA
  green_bug_free. Báo cáo giữ ☐ Not done cho tới khi ba quyết
  chạy tiếp LAP-10X và QC lại toàn diện.
