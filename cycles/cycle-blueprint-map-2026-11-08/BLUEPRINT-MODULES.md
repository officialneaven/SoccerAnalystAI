# Blueprint ChatGPT "Football Interaction Engine" — trích lục module

Nguồn: đoạn chat ChatGPT đã chia sẻ tại https://chatgpt.com/share/6aef6d81-0f08-83ec-892c-e8d4382b97ff
(tiêu đề "Nhánh · Viết giả lập bóng đá 2D", 4 lượt, tiếng Việt).
Ngày trích: 2026-11-08. Người dùng trong đoạn chat gửi link dự án
https://soccer-sim-viewer.dannytran-onthego.work và yêu cầu làm sim giống trận thật.

## ⚠️ TÌNH TRẠNG NGUỒN — ĐỌC KỸ TRƯỚC KHI DÙNG FILE NÀY

- **Toàn văn nguyên văn CHƯA lấy được.** Trang chia sẻ ChatGPT render bằng
  JavaScript; `browser.open` (text fetch) chỉ trả về tiêu đề, không có nội dung.
  Subagent không có quyền mở browser task. File này được trích từ **bản đọc đầy
  đủ của parent agent bằng browser task trực tiếp** (handoff 01:28 +07, đã đọc
  toàn bộ 4 lượt, không cần đăng nhập) — tức là nguồn cấp 2, không phải nguyên văn.
- **Hậu quả:** danh sách module dưới đây là ĐÚNG theo bản đọc đó, nhưng chi tiết
  contract từng module (tên trường, công thức, ngưỡng số) là **BLANK** cho tới khi
  có toàn văn. Mọi chỗ ghi "BLANK — chờ toàn văn" là chưa xác minh được, không
  được dùng làm căn cứ thiết kế.
- **Việc cần làm (parent):** chạy một browser task dump toàn văn đoạn chat vào
  `chatgpt-blueprint-2d-full.md` trong cycle dir này, rồi cập nhật file này.
  Ngoài ra driver "ChatGPT làm não" đang hỏi sâu thêm theo từng vòng và lưu vào
  `chatgpt-brain/round-NN-*.md` — các file đó là nguồn bổ sung, xem MAPPING.md §7.

## Lược đồ 4 lượt

### Lượt 1 — Chẩn đoán + kiến trúc 12 lớp + lộ trình G1–G6
- Người dùng: sim hiện tại chưa giống thật + link viewer live.
- ChatGPT chẩn đoán nguyên nhân thường gặp: cầu thủ không có "ý định", chuyền
  bóng theo script, thiếu pressing/marking, di chuyển không có vật lý, thủ môn
  và trọng tài đơn giản.
- Đề xuất kiến trúc **12 lớp**: trí tuệ cầu thủ, chiến thuật đội, không gian
  (pitch control, Voronoi, passing lanes), vật lý di chuyển, vật lý bóng,
  vòng lặp mô phỏng, vai trò cầu thủ, phân tích và backtest.
- Kèm "realism factor" (tốc độ, chuyền, pressing, xG, số lần chạm bóng, kiểm
  soát bóng...), nguồn nghiên cứu, lộ trình **6 giai đoạn (G1–G6)**.
- Nguyên tắc: **"Simulation First, Visualization Second"**.

### Lượt 2 — Football Interaction Simulation, 8 hệ thống lõi
- Người dùng nhấn mạnh: chỉ nói về mặt tương tác (di chuyển/hành động chưa
  giống trận thật), không nói đồ họa/model 3D.
- ChatGPT trình bày 8 hệ thống lõi: nhận bóng, chuyền, hỗ trợ, pressing,
  tranh chấp, di chuyển không bóng, thủ môn, trọng tài. Thêm khái niệm tương
  tác theo ngữ cảnh, thư viện tình huống, quan hệ nhân quả, 3 cấp độ
  scripted / reactive / emergent.
- Người dùng được yêu cầu chọn phạm vi: Full 11v11 / Tactical Interaction /
  Hybrid — **đã chọn Hybrid**; độ ưu tiên: **toàn bộ tương tác**.

### Lượt 3 — Technical Specification v1.0
- Người dùng chọn "Hybrid 11v11 ưu tiên tương tác chiến thuật", ưu tiên
  "toàn bộ tương tác", yêu cầu đặc tả engine thật chi tiết.
- ChatGPT đưa **Technical Specification v1.0 – Football Interaction Engine**:
  **13 phần / 33 mục / 24 module** (liệt kê ở § "Danh sách module" dưới đây),
  **5 quyết định kiến trúc cố định** (nội dung chi tiết BLANK — chờ toàn văn),
  các quy tắc "không được phá vỡ" (nội dung BLANK — chờ toàn văn),
  **6 kịch bản kiểm thử** (nội dung BLANK — chờ toàn văn).

### Lượt 4 — Implementation Blueprint v1.0 (sau lệnh "Go")
- ChatGPT đưa **Implementation Blueprint v1.0**, baseline **TypeScript**:
  sơ đồ phụ thuộc module, code contract (cấu trúc project, primitives,
  player/ball/team/world/interaction/event), các thuật toán (lập kế hoạch,
  giải quyết xung đột, chuyền bóng, pressing, third-man), scheduler
  **fixed timestep 30Hz**, test fixture **SCN-001 đến SCN-006**, regression
  test, backtest API (**POST/GET /api/simulations**), backlog **Sprint 0–7**,
  phân công agent, release gate **G0–G5**, **4 quyết định cần chốt trước
  khi code** (nội dung BLANK — chờ toàn văn).
- Thứ tự code đầu tiên: **Sprint 0 → 1**, cột mốc là trận 2D với 22 cầu thủ.
- Cuối bài ChatGPT yêu cầu cung cấp repository/source hiện tại của Soccer Sim
  Viewer để đối chiếu từng module theo **KEEP / REFACTOR / REPLACE / MISSING**,
  lập migration plan thay vì viết engine mới song song; gợi ý 3 bước tiếp theo:
  mô tả bước triển khai module, kế hoạch test cho SCN-002, giải thích
  interaction conflict resolution.

## Danh sách module (24 module theo Spec v1.0)

Đánh số B1–B24 để mapping. 21 module có tên trong bản đọc; 3 module còn lại
chưa rõ tên (bản đọc không liệt kê hết) → ghi BLANK.

| # | Module (tên theo bản đọc) | Thuộc lượt | Ghi chú từ bản đọc |
|---|---|---|---|
| B1 | World State | Spec | Trạng thái thế giới trận đấu |
| B2 | Agent (player) | Spec | Thực thể cầu thủ |
| B3 | Perception — tầm nhìn, quét/scan | Spec | Nhận thức: tầm nhìn + scan |
| B4 | Decision — utility/AI | Spec | Ra quyết định dạng utility |
| B5 | Team Tactics — chiến thuật đội | Spec | Chiến thuật cấp đội |
| B6 | Space — pitch control, Voronoi, passing lanes | Spec / L1 | Không gian: kiểm soát sân, Voronoi, lane chuyền |
| B7 | Interaction Conflict Resolution — xử lý xung đột tương tác | Spec / BP | Giải quyết xung đột khi nhiều actor cùng muốn một thứ |
| B8 | Ball Possession — sở hữu bóng | Spec | Ai cầm bóng, đổi quyền sở hữu |
| B9 | Passing — chuyền | Spec / L2 | Chuyền bóng |
| B10 | Receiving — nhận bóng | Spec / L2 | Nhận bóng / first touch |
| B11 | Dribbling — rê bóng | Spec | Rê bóng |
| B12 | Shooting — sút | Spec | Sút bóng |
| B13 | Pressing | Spec / L2 | Pressing |
| B14 | Marking | Spec / L2 | Kèm người |
| B15 | 1v1 Duels — tranh chấp tay đôi | Spec / L2 | Tranh chấp 1v1 |
| B16 | Movement Intent + Physics — ý định di chuyển + vật lý | Spec | Ý định di chuyển và vật lý di chuyển |
| B17 | Goalkeeper — thủ môn | Spec / L2 | Thủ môn |
| B18 | Referee — trọng tài | Spec / L2 | Trọng tài |
| B19 | Sim Loop 30Hz — vòng lặp mô phỏng | Spec | Fixed timestep 30Hz |
| B20 | Backtest | Spec / L1 | Backtest (kèm API POST/GET /api/simulations ở Blueprint) |
| B21 | QA — kiểm thử / regression | Spec | QA, regression test, fixture SCN-001→006 |
| B22 | (chưa rõ tên) | Spec | BLANK — chờ toàn văn |
| B23 | (chưa rõ tên) | Spec | BLANK — chờ toàn văn |
| B24 | (chưa rõ tên) | Spec | BLANK — chờ toàn văn |

## Các thành phần khác của blueprint (ngoài 24 module)

| Thành phần | Nội dung theo bản đọc | Trạng thái chi tiết |
|---|---|---|
| Kiến trúc 12 lớp (lượt 1) | Trí tuệ cầu thủ, chiến thuật đội, không gian, vật lý di chuyển, vật lý bóng, vòng lặp, vai trò, phân tích + backtest | Tên lớp có; chi tiết từng lớp BLANK |
| 8 hệ thống lõi tương tác (lượt 2) | Nhận bóng, chuyền, hỗ trợ, pressing, tranh chấp, di chuyển không bóng, thủ môn, trọng tài | Tên có; "hỗ trợ" (support runs) không có module riêng trong 24 module → xem B16/B9 |
| 3 cấp độ tương tác (lượt 2) | scripted / reactive / emergent | Tên có; định nghĩa BLANK |
| 5 quyết định kiến trúc cố định (Spec) | BLANK — chờ toàn văn | Chưa biết → KHÔNG được chấp nhận mù |
| Quy tắc "không được phá vỡ" (Spec) | BLANK — chờ toàn văn | Chưa biết |
| 6 kịch bản kiểm thử (Spec) | BLANK — chờ toàn văn | Chưa biết (khác với SCN-001→006 của Blueprint hay cùng? BLANK) |
| Thuật toán (Blueprint) | Lập kế hoạch (planning), giải quyết xung đột, chuyền bóng, pressing, third-man | Tên có; công thức BLANK |
| Fixture SCN-001→006 (Blueprint) | 6 fixture test | Nội dung từng SCN BLANK |
| Backlog Sprint 0–7 (Blueprint) | 8 sprint; Sprint 0→1 đầu tiên; mốc: trận 2D 22 cầu thủ | Chi tiết từng sprint BLANK |
| Release gate G0–G5 (Blueprint) | 6 cổng | Tiêu chí từng cổng BLANK |
| 4 quyết định cần chốt trước khi code (Blueprint) | BLANK — chờ toàn văn | Chưa biết → KHÔNG code trước khi đọc |
| Code contract (Blueprint) | Cấu trúc project, primitives, player/ball/team/world/interaction/event | Tên có; trường cụ thể BLANK |
| Realism factor (lượt 1) | Tốc độ, chuyền, pressing, xG, số lần chạm bóng, kiểm soát bóng... | Danh sách mở, không ngưỡng |
| Nguồn tham khảo | Vector-agent football model; Self-propelled player model; Football tactical analytics research; Football Pitch Control (Medium); How to Analyze Football Movement; Space-control efficiency model; Space & Movement Analysis in Football; Football Pitch Control; Player Movement Analysis Framework; The Story of xG; dataset Metrica, StatsBomb Open Data, SkillCorner; Game Loop Pattern, Game Loop Theory, "The Game Loop: The Heart of the Game Engine" | Chỉ tên/bài viết, không link trích trong bản đọc |
| Không có file đính kèm | Đoạn chat không có file tải lên | — |

## Phạm vi người dùng đã chọn trong đoạn chat (quan trọng cho mapping)

- **Hybrid 11v11 ưu tiên tương tác chiến thuật** (không phải Full 11v11 thuần,
  không phải Tactical Interaction thuần).
- **Ưu tiên: toàn bộ tương tác.**
- **Chỉ tương tác, không đồ họa/model 3D** (lượt 2 nhấn mạnh).
- ChatGPT cuối lượt 4 xin repo để làm migration plan **thay vì viết engine mới
  song song** — điểm này KHỚP luật một-engine của ba.
