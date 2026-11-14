# LAP-10X — Design line-hold 4-2-3-1 (T1 + T1b)

- **ref**: `SHAPE-LINES-4-2-1-3.md` §1–§2 (tactics chat, READ-ONLY) + `CYCLE-README.md`
  task matrix (REQ-LH-01..04) + instruction mirror 2026-10-16
- **Bắt đầu**: 13/11 2026
- **Người làm**: DESIGNER subagent (cycle-line-hold-2026-11-13)
- **Đối tượng**: `DESIGN-LINE-HOLD-4231.md` (v1 viết trước vòng 1, sửa dần qua các vòng)

---

## Vòng 1
- **Làm**: Viết design v1 đầy đủ §0–§10; kiểm tam giác bằng máy trên graph 21 line
  (Python liệt kê neighbour chung); đọc `sim.ts` (ANCHORS, phaseAt, perceivedMate,
  lineShift, intentTarget, microDecide, refreshTeamRoles), `team-roles.ts`,
  `offball.ts`, `fixtures-mu-vs-arsenal.json`.
- **Holes** (thiếu so với ref):
  - H1-1: §3 chỉ nêu trạng thái line theo nhóm (C/G/H) — nhiều line không được
    nêu trạng thái ở từng phase (vd 4 line DEF—PIV ở build-up). Ref yêu cầu
    "state of each line per phase".
  - H1-2: §5.7 chưa có metric phân biệt co/giãn chủ động vs bị động (§5.0 quy
    tắc 3 nêu luật nhưng không có cách đo).
- **Gaps** (lệch so với ref):
  - G1-1: §3.1 ghi LDM—RDM = GIỮ, nhưng §5.1 nói nó căng đầu tiên trong khối
    giữa khi bóng sang biên xa — mâu thuẫn nội bộ.
  - G1-2: §3.1 ghi LCB—RCB = GIỮ, nhưng khi LDM lùi xuống giữa thì khoảng trực
    tiếp LCB—RCB dài ra — phải là CĂNG.
  - G1-3: §3.2 ghi LDM—CAM / RDM—CAM = GIỮ, nhưng §5.2(b)(3) nói MID—ATT nén
    lại khi CAM lùi nối — phải là CHÙNG.
- **Sửa**: Thêm §3.8 ma trận trạng thái đầy đủ 23 line × 6 phase (nguồn sự thật
  cho implementer); sửa §3.1 (LDM—RDM → C, LCB—RCB → C, bổ sung LDM—CAM /
  LDM—LW vào C); sửa §3.2 (LDM—CAM / RDM—CAM → H).
- **Còn lại**: H1-2 (metric chủ động/bị động) hẹn vòng 5; kiểm tra lại toàn bộ
  trích dẫn số dòng `sim.ts` hẹn vòng 4.

## Vòng 2
- **Làm**: Đối chiếu §3.1–§3.6 (lời văn) với ma trận §3.8 từng cell; đối chiếu
  §1.4 (line phase) với ma trận (GK—LDM / LDM—RCB = K chỉ ở build-up, N ở
  5 phase còn lại).
- **Holes**:
  - H2-1: Ma trận cột transition chưa nói rõ cell `*` tính thế nào — implementer
    có thể hard-code trạng thái tĩnh cho cell phụ thuộc vai trò.
- **Gaps**:
  - G2-1: §3.4 ghi LDM—CAM / RDM—CAM "N/H mạnh" — mơ hồ giữa N và H; ma trận
    ghi N. Cần chốt một ký hiệu + giải thích N ở đây không đếm vào
    triangle-break (vì là trạng thái theo phase, không phải đứt).
- **Sửa**: Thêm chú thích (2) và (3) dưới ma trận §3.8: N ở organised defence
  là trạng thái dự kiến theo phase (không đếm triangle-break); cell `*` cấm
  hard-code, trạng thái tính theo vai trò pressing/burst tại tick đó.
- **Còn lại**: 0 hole/gap mở từ vòng 2. Chuyển sang kiểm state machine (vòng 3).

## Vòng 3
- **Làm**: Audit state machine §4 theo C11 (flow trước code): đủ happy path +
  nhánh lỗi? Mọi trigger có định nghĩa? Kiểm §4.1–§4.4.
- **Holes**:
  - H3-1: §4.1 ghi GIỮ là "góc lệch nhỏ" nhưng không có luật nào dùng góc để
    chuyển trạng thái — góc là điều kiện treo, không thực thi được.
- **Gaps**: Không có.
- **Sửa**: Thêm đoạn làm rõ vào §4.1: góc line ở v1 là tín hiệu đo (shear,
  §5.7 mục 2), không phải trigger chuyển trạng thái; trạng thái v1 chỉ tính
  theo độ dài. Đưa góc vào trigger là việc v2, sau khi có phân phối góc thật.
- **Còn lại**: 0 hole/gap mở từ vòng 3. Chuyển sang kiểm implementation contract (vòng 4).

## Vòng 4
- **Làm**: Verify từng trích dẫn file + số dòng trong §6.2 và §10 bằng grep trên
  `engine/src/sim.ts` (không tin trí nhớ).
- **Holes**: Không có.
- **Gaps**:
  - G4-1: `microDecide` ghi `:2086` — thực tế hàm ở `:2096` (`:2086` là comment
    block phía trên).
  - G4-2: `nearestOpponentAtPerceived` ghi `:647` — thực tế ở `:656`.
  - G4-3: `run()` ghi `sim.ts:5195+` — thực tế ở `:5191`.
  - Các trích dẫn khác đúng: ANCHORS `:205`, `anchorFor` `:222`,
    `adjustedAnchor` `:763`, `perceivedMate` `:605`, `phaseAt` `:1629`,
    `lineShift` `:2041`, `intentTarget` `:2056`, `refreshTeamRoles` `:5175`,
    `snapshot` `:1674`.
- **Sửa**: Sửa 3 số dòng sai (§6.2 bảng hook + §10 nguồn tham chiếu).
- **Còn lại**: 0 hole/gap mở từ vòng 4. Chuyển sang audit T1b §5 (vòng 5).

## Vòng 5
- **Làm**: Audit §5 (T1b) theo REQ-LH-04: mỗi phase đủ 5 mục (a) dịch chuyển,
  (b) thứ tự căng/chùng, (c) trigger, (d) tái lập, (e) failure mode? Measurement
  plan có đo được thứ tự không?
- **Holes**:
  - H5-1 (từ vòng 1, H1-2): §5.0 quy tắc 3 (chủ động vs bị động) chưa có metric.
  - H5-2: §5.7 chưa nói cửa sổ ±10 s quanh đổi phase là số đo hay lựa chọn —
    implementer có thể coi là ngưỡng cứng.
- **Gaps**: Không có.
- **Sửa**: Thêm metric 8 vào §5.7 (chủ động = đổi trạng thái trong W tick sau
  trigger của chính nó; W BLANK; báo cáo tỉ lệ chủ động theo phase); thêm
  chú thích cửa sổ ±10 s là lựa chọn thiết kế (5 s transition + 5 s ổn định),
  mở rộng nếu trace cho thấy tái lập dài hơn.
- **Còn lại**: 0 hole/gap mở từ vòng 5. Chuyển sang audit BLANK/số bịa (vòng 6).

## Vòng 6
- **Làm**: Quét toàn bộ design tìm số bịa (mọi mét/giây/ngưỡng không có nguồn):
  grep `s đầu`, `giây`, số dòng sai; đối chiếu từng số với §7.1/§7.2.
- **Holes**: Không có.
- **Gaps**:
  - G6-1: §5.5(b)(1) ghi cụm pressing co lại "trong 1–2 s đầu" — số này KHÔNG
    có nguồn (không phải spec, không phải engine, không phải tracking). Là số
    bịa lọt vào design.
  - Các số khác đều có nguồn: 150 tick / 5 s (phaseAt), 300 tick / 10 s (spec
    TR-1/TR-2, tính từ 10 s × 30 Hz), 5–8 s (spec GP-3), 3–4 presser (spec),
    ±3 m / 25% cap 6 m / 10 m / 3 m / 1.5 m / 10 m (engine PROVISIONAL đã có),
    5 Hz / 6 tick / 1 Hz (hạ tầng đã có).
- **Sửa**: Xóa "trong 1–2 s đầu" ở §5.5(b)(1), thay bằng "tốc độ co là BLANK,
  B-09". Grep lại sau sửa: không còn "1–2 s" trong file.
- **Còn lại**: 0 hole/gap mở từ vòng 6. Chuyển sang kiểm edge case (vòng 7).

## Vòng 7
- **Làm**: Kiểm edge case: mirror away (anchorFor mirror cả x lẫn y — slot
  label giữ nguyên theo frame tấn công của từng đội, mapping §1.1 đứng);
  pivot mapping sai (nếu DM thực ra là pivot phải?); hub mất.
- **Holes**:
  - H7-1: Design không nói gì khi CAM vắng mặt (chấn thương/thẻ đỏ) — graph
    giả định 11v11 với CAM là hub. Không phải lỗi logic, nhưng là giới hạn
    chưa ghi.
- **Gaps**: Không có.
- **Sửa**: Thêm vào §3.9 (Ngoài phạm vi): mất hub ngoài phạm vi v1, chưa thiết
  kế nối lại graph; ghi rõ thẻ đỏ trong engine hiện chỉ RECORDED ONLY.
- **Còn lại**: 0 hole/gap mở từ vòng 7. Chuyển sang kiểm REQ/instruction coverage (vòng 8).

## Vòng 8
- **Làm**: Đối chiếu task (a)–(f) + CYCLE-README + INSTRUCTION-CHECK:
  (a) graph + triangle ✓ (§1, kiểm bằng máy); (b) biến dạng theo phase ✓ (§3 +
  §3.8); (c) state machine C11 ✓ (§4, flow chữ + bảng chuyển + hysteresis);
  (d) T1b ✓ (§5, 6 phase × 5 mục + §5.7); (e) contract ✓ (§6, hook theo tên
  hàm + must-not-touch + acceptance); (f) BLANK ✓ (§7, 12 BLANK + 8 PROVISIONAL
  reuse). C15: mirror date 2026-10-16 ghi ở header + INSTRUCTION-CHECK.
  Không code, không branch, không commit, không sửa spec tactics ✓.
- **Holes**: Không có.
- **Gaps**:
  - G8-1: §9 traceability ghi LH-03 là "— (viewer: UI Game chat)" — đúng nhưng
    cần ghi rõ design này không chứa yêu cầu viewer nào (để QC khỏi tìm).
    Đã rõ trong bảng — không cần sửa, ghi nhận.
- **Sửa**: Không sửa file ở vòng này (G8-1 chỉ là ghi nhận, bảng đã đủ rõ).
- **Còn lại**: 0 hole/gap mở. Chuyển sang vòng "ác ý" (vòng 9).

## Vòng 9 (vòng "ác ý" — cố tình phá)
- **Làm**: Tấn công các khẳng định mạnh nhất của design:
  1. *Phá triangle check:* parse lại graph TRỰC TIẾP từ bảng §1.2 trong file
     (không dùng list riêng) rồi chạy kiểm tam giác — kết quả: 21 line parse
     được, 21/21 có tam giác, 0 exception. Khẳng định đứng.
  2. *Phá pivot stagger:* DM [38,34] vs MC [52,34] — đúng là cùng y=34, khác
     x=14 → LDM—RDM dọc, khẳng định đứng. (Anchor lấy từ fixture JSON thật.)
  3. *Phá "LW—LDM đã thường trực":* spec §1.1 thêm 2 line LDM—LW/RDM—RW vào
     graph 21 — đúng; hệ quả "chỉ còn 2 line phase-activated" đứng.
  4. *Phá mốc tương đối v1:* độ dài đầu phase có thể đã căng sẵn (vào
     progression khi GK—CB đang căng) → trạng thái tương đối thiên lệch.
     **Tìm ra hole thật:**
  - H9-1: §6.1 nói v1 chạy bằng thứ hạng tương đối so với đầu phase nhưng
    không cảnh báo mốc thiên lệch, và không yêu cầu ghi độ dài tuyệt đối —
    T3 có thể trình bày trạng thái tương đối như trạng thái thật.
- **Gaps**: Không có thêm.
- **Sửa**: Thêm caveat vào §6.1: v1 phải ghi cả độ dài tuyệt đối vào trace (để
  fit L0 sau này); trạng thái tương đối chỉ là tạm, không được trình bày như
  trạng thái thật trong báo cáo T3.
- **Còn lại**: 0 hole/gap mở từ vòng 9. Chuyển sang vòng chốt (vòng 10).

## Vòng 10 (chốt)
- **Làm**: Đọc lại toàn bộ design sau 9 vòng sửa; kiểm lần cuối: grep số bịa
  ("1–2 s", số dòng sai `:2086`/`:647`/`5195+`) — 0 kết quả; parse lại graph
  từ §1.2 — 21/21 tam giác; đếm BLANK (12 mục B-01..B-12) + câu hỏi mở
  (Q-01..Q-06, mỗi câu có phương án chọn + phương án khác); kiểm §3 vs §3.8
  nhất quán (LDM—RDM = C build-up, LDM—CAM/RDM—CAM = H progression).
- **Holes**: 0.
- **Gaps**: 0.
- **Sửa**: Không sửa gì thêm.
- **Còn lại**: 0 hole mở, 0 gap mở. Các mục CHỜ (không phải hole của design):
  6 câu hỏi §8 chờ Danny/QC chốt (Q-01..Q-06); 12 BLANK chờ đo từ tracking
  thật (B-01..B-12); QC độc lập (subagent riêng) chưa chạy.

---

## Vòng 11 (fix round 1 — F-01 + REQ-LH-05/06/07: per-player model hai tầng)
- **Làm**: Đọc audit vòng 1 (F-01 blocker) + REQ-LH-05 (09:41) / LH-06
  (09:45) / LH-07 (09:46) trong CYCLE-README + DESIGN-P1 §5 (P1-REC) +
  `perception.ts` (mental map, anticipation store) + `sim.ts` (anticipation
  fields `:1776/:1779/:824/:871/:3121`).
- **Holes** (thiếu so với ref mới):
  - H11-1: Không có model per-player nào (F-01) — awareness chỉ 1 câu §2,
    §4.4 chạy theo đội + line, §5.7/§6.4 lấy aggregate làm tiêu chí thành công.
  - H11-2: Không có tầng prediction (LH-06) — không định nghĩa đoán trước,
    không đo độ sớm/hit rate, không có cái giá của đoán sai.
  - H11-3: Không có tiêu chí bao trùm (LH-07) — không khung "giống trận thật".
- **Gaps**:
  - G11-1: §5.7 kết "Line-hold thành công khi: triangle-break giảm…
    stand% đi về phía 7.5%" + §6.4 mục 4 lặp lại — đúng thứ LH-05 cấm.
  - G11-2: §5.7 mục 8 tự nhận là "số đo trực tiếp nhất cho awareness" trong
    khi nó chỉ là tỉ lệ line-level — không đo được từng cầu thủ.
- **Sửa**: Thêm §2A (model hai tầng: §2A.0 vòng lặp per-player, §2A.1
  awareness bảng 11 slot, §2A.2 prediction P-a/P-b/P-c + bảng theo vai trò,
  §2A.3 nền P1 reuse-vs-mới, §2A.4 failure taxonomy 2 tầng, §2A.5 khối =
  tổng 11 quyết định, §2A.6 giới hạn so với cầu thủ thật); viết lại §5.7
  (metric chính P1–P5 per-player + chẩn đoán D1–D8, mốc video thật làm tham
  chiếu không phải cổng); viết lại §6.4 (8 mục, khung LH-07); thêm §0 hàng
  tiêu chí bao trùm LH-07; thêm BLANK B-14/B-15/B-16; cập nhật §9 (hàng
  LH-05/06/07).
- **Còn lại**: B-14/15/16 BLANK chờ tracking thật; Q-01..Q-06 vẫn mở
  (không phải hole của fix round).

## Vòng 12 (fix round 1 — F-02..F-06: hình học, đồng hồ, rest/transient, N, Q-03)
- **Làm**: Tính diện tích mọi tam giác theo anchor fixture thật bằng máy;
  đối chiếu `phaseAt` (`sim.ts:1629-1642`) cho cả hai phía; đối chiếu §3.8
  với §5.1(b)(1)/§5.4(b); kiểm N-state đối với tam giác.
- **Holes**:
  - H12-1 (F-03): Không có đồng hồ defensive transition — burst 5–8 s vượt
    cửa sổ 150 tick của `phaseAt`, §5.5(c) không implement được.
  - H12-2 (F-06): N-state của line thường trực chưa định nghĩa đối với
    tam giác — metric triangle-break không tính được.
- **Gaps**:
  - G12-1 (F-02): §1.3 kết luận "0 defect" trong khi tam giác duy nhất của
    LDM—RDM suy biến (diện tích 0) — kiểm tam giác chỉ làm ở mức topo.
  - G12-2 (F-04): §3.8 vs §5 mâu thuẫn trên cùng line/cùng phase (GK—CB
    build-up, MID/back xa + CAM—ST organised defence) — không có luật
    rest-vs-transient.
  - G12-3 (F-05): Q-03 bác "giữ cả hai pivot ở G" bằng lý do tam giác sai
    hình học (tam giác LDM—LW—LB 467 m², RDM—RW—RB 453 m² tồn tại ngay cả
    khi 2 pivot cùng y=34).
- **Sửa**: §1.3 — bảng diện tích + luật tam giác hình học + rút lại kết luận
  "Không có defect" (1 defect thật, quản lý bằng luật mở-tam-giác + B-04/
  Q-03); §3.6 + §5.5 — `defPhaseClock` 0–240 tick mirror `phaseClock`,
  heading §5.5 0–5s → 0–8s, §5.5(c) viết lại theo đồng hồ; §3.8 — luật
  rest-vs-transient + sửa §5.0 (mục 0), §5.1(b)(1), §5.4(b) đánh dấu
  transient; §4.1 — ba nghĩa NGẮT (phase/rest/đứt) + line ở N không tham
  gia tam giác + định nghĩa lại triangle-break; §3.4 — hòa giải "mọi line
  ngắn lại" (tuyệt đối) vs 4 cell C (tương đối L0 phase); Q-03 — lý do
  tách đổi thành half-space, lý do tam giác cũ rút lại có bằng chứng số.
- **Còn lại**: Defect LDM—RDM ở trạng thái nghỉ được QUẢN LÝ, không được
  LOẠI BỎ (không thêm line — việc của tactics chat / Danny); B-04 (khoảng
  tách pivot) + B-13 (tick kết thúc burst) BLANK.

## Vòng 13 (fix round 1 — F-07..F-15: data plumbing + sửa trích dẫn/số + minors + verify)
- **Làm**: Đọc `sim.ts` (`perceivedMate` `:605`, `lastPossessionTick`
  `:4824`, `phaseAt` `:1629`, `microDecide` `:2096-2099`, `step` `:2209`,
  `intentTarget` `:2056`) + `team-roles.ts:43-71` + grep `counter` (26 hit,
  0 line-state counter) + đối chiếu ma trận §3.8 với §1.4/§3.3/§3.4.
- **Holes**:
  - H13-1 (F-07): §6 thiếu data plumbing — không perceiver, không nơi lưu
    line-state, không chữ ký mang line-state vào microDecide/intentTarget,
    không đường cho private `lastPossessionTick`/`phaseAt` vào module pure.
  - H13-2 (F-13): 2 line mirror build-up (GK—RDM, RDM—LCB) không có trong
    ma trận §3.8.
  - H13-3 (F-15): 6 cell C final third không có lý do trong lời văn §3.3.
- **Gaps**:
  - G13-1 (F-08): §5.7 ghi "Bộ đếm nội bộ 30 Hz (counters trong sim)" như
    hạ tầng sẵn có — thực tế không có line-state counter nào.
  - G13-2 (F-09): §1.1 + Q-01 dựa trên "DM có BuildUp ở mọi phase tấn
    công" — sai 3/4 phase tấn công (`team-roles.ts:43-71`).
  - G13-3 (F-10): B-12 trích §3.7 — section không tồn tại (set piece ở §3.9).
  - G13-4 (F-11): §6.2 "một lần mỗi 6 tick (cùng nhịp microDecide)" sai
    nhịp — microDecide chạy mỗi tick, stagger per-player.
  - G13-5 (F-12): §6.4 mục 4 "ngoài nhiễu" — "nhiễu" không định nghĩa.
  - G13-6 (F-14): §3.4 "mọi line ngắn lại" vs 4 cell C ở organised defence
    — không có câu hòa giải.
- **Sửa**: §6.1 — `LineHoldInput`/`LineHoldState`/`LineHoldPlayerView`/
  `LinePrediction` + field `Sim.lineHold` + quy tắc "Sim tính, module pure
  chỉ nhận giá trị thuần" + `defPhaseClock`; §6.2 — `intentTarget(p, kind,
  tick, lineCtx?)`, `lineHoldTick` tại `tick % 6 === 0` sau microDecide,
  microDecide đọc `this.lineHold`; §1.1 + Q-01 — role DM đúng theo
  `team-roles.ts:43-71`, lựa chọn đứng trên anchor sâu; §5.7 — hàng nguồn
  thứ 3 viết lại thành việc mới của T2; B-12 → §3.9; §6.4 mục 6 — "nhiễu"
  = [min, max] của metric trên tập seed baseline cố định; §3.8 — thêm 2
  hàng mirror (25 hàng) + chú thích †; §3.3 — lý do 6 cell C (line cầu nối
  HOLD ↔ hàng 6); §4.1 — "21 + 2 phase" → "21 + 2 phase + 2 mirror".
- **Verify** (chạy lại bằng máy sau sửa): parse ma trận → 25 hàng dữ liệu
  (21 + 2 phase + 2 mirror); diện tích tam giác: LDM—RDM—CAM = 0 (defect
  duy nhất), LDM—LW—LB = 467, RDM—RW—RB = 453, LDM—CAM—LW = 297,
  RDM—CAM—RW = 143, GK—LCB—RCB = 152, LB—LCB—LDM = 116; grep "Bộ đếm nội
  bộ 30 Hz" / "BuildUp… mọi phase tấn công" / "Line-hold thành công khi:
  triangle-break giảm" → 0 kết quả (chỉ còn câu trích dẫn lịch sử trong
  §5.7 đã ghi rõ là bản cũ); grep "§3.7" → chỉ còn ghi chú sửa F-10.
- **Còn lại**: 0 finding mở từ audit vòng 1. Chờ QC audit vòng 2 verify
  độc lập (triangle incl. diện tích, matrix 25 hàng, grep trích dẫn, §2A
  đủ 2 tầng per-player, §5.7/§6.4 khung LH-07).

---

## Vòng 14 (fix round 2 — N-01/F-02: đường implement động cho luật tam giác + N-08 + N-11)
- **Làm**: Đọc audit vòng 2 (F-02 PARTIALLY FIXED + N-01 major); đối chiếu
  `lineState()` (§6.1) + §4.4 bước 3 + §5.7-P4 — xác nhận không bước nào
  đánh giá diện tích động; đọc trực tiếp `sim.ts:1774-1782` cho N-11;
  parse lại bảng diện tích §1.3 bằng máy.
- **Holes**:
  - H14-1 (N-01): Luật tam giác hình học không có đường implement động —
    `lineState()` chỉ nhận độ dài, §4.4 bước 3 chỉ tính trạng thái theo độ
    dài so với L0; defect F-02 không đếm được vào P4 như §1.3 hứa; P4
    "(NGẮT-đứt, §4.1)" mâu thuẫn flow chỉ-tính-độ-dài.
  - H14-2 (N-08): Bảng diện tích §1.3 liệt kê cùng một tam giác hai lần
    (LB—LCB—LDM vs LCB—LDM—LB) — 11 hàng cho 10 tam giác duy nhất.
- **Gaps**:
  - G14-1 (N-11): `anticipationContext` trích `:1779` — thực tế field ở
    `:1781`, `:1779` là dòng comment.
- **Sửa**: §6.1 — hàm thuần `triangleArea(a,b,c)` (shoelace) + `lineState()`
  thêm 2 tham số `triAreas`/`triOtherEdgesActive` (luật: hết tam giác đang
  hoạt động — diện tích > B-17 + mọi cạnh còn lại đang hoạt động — thì trả
  NGẮT-đứt, ghi đè trạng thái theo độ dài); `LineHoldInput` thêm field
  `geom`; `LineTraceRecorder` ghi diện tích vào trace; §4.4 bước 3 tính
  diện tích động từ vị trí perceived, bước 5 ghi diện tích; §4.1 viết lại
  hàng NGẮT + định nghĩa triangle-break (độ dài vượt B-02 chỉ là tín hiệu
  nghi ngờ, hình học quyết định NGẮT-đứt); §1.3 thêm đoạn "đánh giá ĐỘNG";
  §6.4 mục 2 thêm kiểm động; §1.3 xóa hàng trùng, bảng còn 10 tam giác duy
  nhất; §2A.3 + §10 `:1779` → `:1781`; §7.1 thêm BLANK B-17 (diện tích tối
  thiểu tính là mở lúc chạy).
- **Verify**: Python parse bảng §1.3 sau sửa — 10 hàng, 10 tam giác duy
  nhất, diện tích khớp anchor thật từng số, chỉ LDM—RDM—CAM = 0;
  `awk 'NR>=1774 && NR<=1782' engine/src/sim.ts` — field ở `:1781`.
- **Còn lại**: Defect gốc ở anchor nghỉ (LDM—RDM—CAM = 0) vẫn mở theo thẩm
  quyền tactics/Danny (không thêm line); B-17 BLANK chờ tracking thật.

## Vòng 15 (fix round 2 — N-02: luật phân loại P1 + N-04: định danh prediction + N-05: bao phủ)
- **Làm**: Đọc audit vòng 2 (N-02 major, N-04/N-05 minor); kiểm §2A.1 +
  §5.7-P1 + §6.1 `LinePrediction` + §6.4 mục 4/5 — xác nhận không có luật
  phân loại, không có định danh sự kiện, không có tiêu chí bao phủ.
- **Holes**:
  - H15-1 (N-02): P1 không có luật quyết định cho 4 mức phân loại; "thứ
    hạng độ lớn" không định nghĩa tập xếp hạng; P1(a) vacuous.
  - H15-2 (N-04): `predictedEvent` là string tự do — không có luật matching
    dự đoán ↔ sự kiện thật cho P2/P3 hit rate.
- **Gaps**:
  - G15-1 (N-05): §6.4 mục 4/5 "đầy đủ và trung thực" không có tiêu chí
    bao phủ — báo cáo 2 cầu thủ cũng tự nhận là đủ.
- **Sửa**: §2A.1 — BỎ P1(a) làm mục đo (ghi rõ là vacuous); luật phân loại
  P1: thứ tự kiểm tra D_MIN → θ_OK → r_OK (θ = góc v_act/v_exp,
  r = |v_act|/|v_exp|), một nhãn duy nhất; "thứ hạng độ lớn" = hạng của
  |v_act| trong tập 11 cầu thủ cùng đội, cùng phase; §6.1 `LinePrediction`
  — định danh sự kiện theo kind (`phase:<PhaseLabel>`,
  `ball:<x>,<y>`, `run:<slot>:<bearing>`) + luật matching từng kind +
  quy tắc hết chân trời B-15; §6.4 mục 4 — bao phủ = 11 slot × mọi phase
  đã xuất hiện; mục 5 — mọi prediction hạch toán, mọi lần đoán sai đủ
  4 trường; §7.1 thêm BLANK B-18 (θ_OK / r_OK / D_MIN).
- **Verify**: Đọc §2A.1 sau sửa — đủ luật phân loại + định nghĩa tập xếp
  hạng + đoạn bỏ P1(a); `grep -n "P1(a)"` → chỉ còn đoạn ghi bỏ; đọc
  §6.1 `LinePrediction` — đủ 3 format + matching.
- **Còn lại**: B-18 BLANK chờ tracking thật; "6 tick đầu" trong luật
  matching run lấy từ nhịp stagger — ghi nhận để audit vòng 3 kiểm.

## Vòng 16 (fix round 2 — N-10: offset + lực kéo + N-03/N-06/N-07/N-09: minors)
- **Làm**: Đọc audit vòng 2 (N-10 major, N-03/N-06/N-07/N-09 minor); kiểm
  §6.2 `adjustedAnchor`/`intentTarget` + §4.4 bước 6 + §5.7-P5 — xác nhận
  không có bảng vị trí nghỉ, không có công thức offset/lực kéo; đối chiếu
  tập seed trong `engine/measure-goals-seeds.ts:12` + `:14-22` cho N-06;
  đối chiếu stagger `sim.ts:2099` + `:2209` cho N-09.
- **Holes**:
  - H16-1 (N-10): Không có bảng vị trí nghỉ theo phase (11 slot × 6 phase),
    không có công thức biến kênh/line định tính thành offset mét, không có
    hệ số kéo về GIỮ; §5.7-P5 không đo được.
- **Gaps**:
  - G16-1 (N-03): §6.1 `LINE_GRAPH_4231` ghi "21 + 2 phase" = 23, thiếu
    2 line mirror so với ma trận 25 hàng.
  - G16-2 (N-06): §6.4 mục 6 không nêu tên tập seed cho băng nhiễu.
  - G16-3 (N-07): §4.4 header "MỖI TICK" sai nhịp (§6.2 chạy mỗi 6 tick).
  - G16-4 (N-09): §6.2 "≤ 5 tick tuổi" thiếu nhóm stagger `tick % 6 === 0`
    (đọc state cũ 6 tick).
- **Sửa**: §6.1 — bảng `REST_POS[slot][phase]` toàn bộ BLANK (B-19 mới),
  mỗi ô phải thỏa mô tả kênh/line §3; quy tắc nhất quán B-01↔B-19
  (L0 = khoảng cách giữa hai ô REST_POS); §6.2 `adjustedAnchor` — offset
  = `REST_POS[slot][phase] − anchor[slot]`, tra bảng, v1 null → offset 0;
  §6.2 `intentTarget` + §4.4 bước 6 — công thức lực kéo
  `c_ℓ = −sign(e_ℓ)·(|e_ℓ|/2)·û_ℓ`, mục tiêu = `REST_POS + Σ_ℓ c_ℓ`;
  §5.7-P5 — "đã về" = cách REST_POS ≤ B-20 mét (BLANK mới); §6.1
  `LINE_GRAPH_4231` → 25 line (21 + 2 phase + 2 mirror); §6.4 mục 6 —
  tập seed cố định [42, 1, 2, 3, 4, 5, 6, 7, 8, 9] × 1 trận 5400 s;
  §4.4 header → "MỖI CHU KỲ 6 TICK + MỖI LƯỢT STAGGER PER-PLAYER";
  §6.2 `step(tick)` → "≤ 6 tick tuổi" (chọn đổi bound, giữ nguyên thứ tự
  `lineHoldTick` sau microDecide).
- **Verify**: Đối chiếu `engine/measure-goals-seeds.ts:12` (10 seed) +
  `:14-22` (5400 s); `grep -n "REST_POS"` → §4.4/§5.7/§6.1/§6.2;
  `grep -c defPhaseClock` → 8 (không đụng); ma trận vẫn 25 hàng.
- **Còn lại**: B-19/B-20 BLANK chờ tracking thật; 0 finding mở từ audit
  vòng 2 (F-02 phần còn lại + N-01..N-11 đã sửa trong fix round 2, vòng
  14–16). Chờ QC audit vòng 3 verify độc lập.

---

## GHI CHÚ SỬA VÒNG 13 (bắt buộc — audit vòng 2 kết luận, 13/11/2026)

- Claim vòng 13 **"0 finding mở từ audit vòng 1" là SAI** — F-02 chỉ sửa
  một phần (phần công khai + luật hình học xong, cơ chế quản lý động chưa
  nối được với state machine — xem N-01) và 11 findings mới N-01..N-11 tồn
  tại trong file sau fix round 1. Bài học: "0 finding mở" chỉ được ghi khi
  QC độc lập đã verify — designer không tự tuyên bố findings đã đóng dựa
  trên fix của chính mình; vòng fix phải kiểm lại claim đóng của vòng trước
  bằng chính tiêu chí của audit (đối chiếu flow/state machine, không chỉ
  đọc lại section đã sửa).
- ☐ Not done - 1 finding vòng 1 còn mở một phần (F-02) + 11 findings mới
  (N-01..N-11) — đã sửa hết trong fix round 2, vòng 14–16, chờ QC vòng 3.

## Chốt (cập nhật sau fix round 1, 13/11 2026)

- **GHI CHÚ SỬA VÒNG 10 (bắt buộc — audit vòng 1 kết luận):** claim vòng 10
  "0 hole mở, 0 gap mở" là **SAI** — 15 findings audit vòng 1 đều tồn tại
  trong file sau vòng 10. Trong đó F-01 là yêu cầu mới (REQ-LH-05, 13/11
  09:41, sau khi LAP-10X đóng) nhưng **F-02..F-15 đều kiểm được từ nội
  dung design đã có trước vòng 10**: LAP R9 tự parse graph nhưng chỉ kiểm
  topo, bỏ qua suy biến hình học (F-02); LAP R4 kiểm số dòng nhưng không
  kiểm ngữ nghĩa role/nhịp microDecide (F-09/F-11); không vòng nào đối
  chiếu §3.8 với §5 ở mức transient (F-04) hay kiểm data plumbing của §6
  (F-07). Bài học: vòng "ác ý" (R9) phải phá cả ngữ nghĩa, không chỉ parse
  lại cấu trúc; vòng chốt (R10) phải đối chiếu chéo section, không chỉ
  grep số bịa + parse graph.
- ☐ Not done - 0 hole mở từ audit vòng 1 (15/15 đã sửa trong fix round 1,
  vòng 11–13)
- ☐ Not done - 0 gap mở từ audit vòng 1
- **Kết luận**: design xong 10 vòng LAP-10X + 3 vòng fix (11–13) theo audit
  vòng 1. "Not done" giữ nguyên vì QC độc lập vòng 2 chưa chạy và chưa có
  verdict PASS; design chưa được tuyên bố xong cho tới khi QC vòng 2 PASS
  (0 Chặn) theo CYCLE-README. Các mục CHỜ (không phải hole của design):
  6 câu hỏi §8 chờ Danny/QC chốt (Q-01..Q-06); 16 BLANK chờ đo từ tracking
  thật (B-01..B-16); QC độc lập vòng 2 chưa chạy.

---

## Chốt (cập nhật sau fix round 2, 13/11 2026 — GHI CHÚ SỬA PHẦN CHỐT VÒNG 1, không sửa nội dung cũ)

- **Sửa claim "0 hole mở từ audit vòng 1 (15/15 đã sửa)": SAI theo audit
  vòng 2.** F-02 chỉ sửa một phần (cơ chế động chưa nối được — N-01) và
  11 findings mới N-01..N-11 tồn tại trong file sau fix round 1. Chi tiết
  xem "GHI CHÚ SỬA VÒNG 13" ở trên.
- ☐ Not done - 0 finding mở từ audit vòng 2 (F-02 phần còn lại + N-01..N-11
  đã sửa trong fix round 2, vòng 14–16)
- **Kết luận**: design xong 10 vòng LAP-10X + 6 vòng fix (11–16) theo audit
  vòng 1 + vòng 2. "Not done" giữ nguyên vì QC độc lập vòng 3 chưa chạy và
  chưa có verdict PASS; design chưa được tuyên bố xong cho tới khi QC vòng 3
  PASS (0 Chặn) theo CYCLE-README. Các mục CHỜ (không phải hole của design):
  6 câu hỏi §8 chờ Danny/QC chốt (Q-01..Q-06); 20 BLANK chờ đo từ tracking
  thật (B-01..B-20, thêm B-17..B-20 ở fix round 2); QC độc lập vòng 3 chưa
  chạy.

---

## Vòng 17 (fix round 3 — R3-01/R3-02: luật matching prediction)
- **Làm**: Đọc audit vòng 3 (R3-01/R3-02 minor); đối chiếu `sim.ts`
  (`runKind`/`runStartX/Y` `:349-351`, episode keys `:387-390`,
  `Flight.startTick` `:417`, `carrier` `:502`, `advanceFlight` `:3883+`,
  `currentRun`/`issue()` `:942/:970`, các điểm cắt run
  `:858-859/:891-892/:924/:926-934/:2234`, `headingCurr = atan2` `:967`,
  `PITCH_LENGTH/WIDTH` `:165-166`, `anchorFor` `:230`) +
  `offball.ts:14-15` (cap run 10 m / 3 m).
- **Holes**:
  - H17-1 (R3-01a): "6 tick đầu" là số bịa đội lốt nhịp stagger — không có
    nguồn đo, không phải BLANK, không phải luật có lý do.
  - H17-2 (R3-01b): Quy ước bearing không định nghĩa — 0° là hướng nào,
    quay chiều nào, frame nào.
  - H17-3 (R3-01c): Nguồn tick bắt đầu run không tồn tại — engine không có
    log run nào có tick.
  - H17-4 (R3-02): "Carrier" không xác định (carrier tại tick nào); mất
    bóng giữa chừng thì kick của người khác có tính là sự kiện không;
    "điểm bóng dừng" không định nghĩa.
- **Gaps**: Không có.
- **Sửa**: §6.1 kind `"run"` — bỏ cửa sổ 6 tick, hướng thực tế = dịch chuyển
  ròng của cả run (từ `runStartX/Y` tới vị trí lúc run kết thúc — cửa sổ đo
  chính là run đó đã kéo dài bao lâu); bearing chốt đầy đủ (home frame,
  0° = +x hướng tấn công, tăng ngược chiều kim đồng hồ, `atan2(dy, dx)`,
  [0, 360), hiệu vòng tròn [0, 180] — cùng quy ước `headingCurr` của
  engine); log run thành instrumentation mới của T2 với spec chính xác
  (field `runLog`, điểm ghi tại `issue()` `:942/:970`, điểm đóng tại mỗi
  chỗ gán `runKind = null`); run bị cắt ngay (dịch chuyển ròng < D_MIN
  của B-18) không tính là sự kiện. §6.1 kind `"ball"` — carrier = cầu
  thủ giữ bóng tại `predictedAtTick` (chỉ ghi prediction khi carrier ≠
  null); mất bóng trước khi kick → quyết SAI ngay tại tick mất bóng, kick
  của người khác không phải sự kiện; "điểm bóng tới thực tế" định nghĩa
  một luật bao hết (receiver nhận / vị trí bóng tại tick flight kết thúc
  — ra ngoài = điểm clamp trên biên, GK bắt = vị trí GK, vào lưới = điểm
  cắt vạch cầu môn, bóng lỏng = vị trí dừng).
- **Verify**: `grep -c "6 tick đầu"` → 0; `grep -n "điểm bóng dừng"` → chỉ
  còn 1 hit là câu ghi chú bản cũ trong đoạn đã sửa; đối chiếu trực tiếp
  các số dòng `sim.ts` nêu trên.
- **Còn lại**: Log run là việc mới của T2 (instrumentation, chưa có trong
  engine) — spec đã chốt, chưa implement.

## Vòng 18 (fix round 3 — R3-03/R3-11: lực kéo + R3-06/R3-07: bảng REST_POS)
- **Làm**: Đọc audit vòng 3 (R3-03/R3-06/R3-07/R3-11 minor); kiểm §4.4 bước
  6 + §6.2 `intentTarget` + §6.1 `REST_POS` + §7.1.
- **Holes**:
  - H18-1 (R3-03): Hệ số chia đôi là gain đã chọn, không có BLANK riêng,
    không có kiểm chứng ở T3, không có hành vi khi một đầu mút BLANK.
  - H18-2 (R3-06): Kênh không có biên mét — claim "ràng buộc kiểm được"
    là sai.
  - H18-3 (R3-11): Công thức lực kéo lấy `REST_POS` (null ở v1) làm cơ
    số — chữ và công thức mâu thuẫn nhau.
- **Gaps**:
  - G18-1 (R3-07): Quy tắc nhất quán B-01↔B-19 sai về mặt thống kê (trung
    vị của khoảng cách ≠ khoảng cách của các trung vị), không có dung sai.
- **Sửa**: §6.2 + §4.4 bước 6 — công thức kéo thành
  `c_ℓ = −sign(e_ℓ) × g_pull × |e_ℓ| × û_ℓ`, `g_pull` là BLANK mới B-21
  (kế hoạch đo: thực nghiệm A/B của T2 theo D9); mục tiêu cuối thành
  `adjustedAnchor(p) + Σ_ℓ c_ℓ` (v1 = anchor, offset = 0) — một cơ số
  duy nhất, tính được ở mọi trạng thái BLANK; line có đầu mút BLANK
  không đóng góp lực kéo (`c_ℓ = 0` cho cả hai đầu), phần lệch ghi trace
  kèm cờ blank, đếm riêng ở D9. §5.7 — chẩn đoán mới D9 (sai số còn lại
  sau lực kéo: |e| trung bình sau một chu kỳ, tỉ lệ line có |e| tăng,
  bucket BLANK riêng). §6.1 `REST_POS` + §2 — kênh có biên mét dưới dạng
  BLANK mới B-22 (4 mốc y trên trục rộng 68 m); claim "kiểm được" sửa
  thành kiểm được bằng mét chỉ sau khi B-22 đo xong, trước đó là kiểm
  định tính theo nhãn §3. §6.1 + §7.1 — quy tắc nhất quán B-01↔B-19
  thành băng cho phép BLANK mới B-23; bỏ kết luận "lệch thì một trong hai
  phép đo sai"; B-01/B-19 giữ nguyên định nghĩa. §7.1 thêm B-21/B-22/B-23.
- **Verify**: `grep -c "|e_ℓ| / 2"` → 0; `grep -c "một nửa phần lệch"` → 0;
  `grep -c "REST_POS\[slot(p)\]\[phase\] + "` → 0; `grep -c "g_pull"` → 2;
  B-01..B-23 đủ mặt trong §7.1 (parse bằng máy).
- **Còn lại**: B-21/B-22/B-23 BLANK chờ đo/thực nghiệm; 0 số bịa thêm trong
  vòng này.

## Vòng 19 (fix round 3 — R3-04/R3-05: hình học động + R3-08/R3-09 + R3-10 LAP)
- **Làm**: Đọc audit vòng 3 (R3-04/R3-05/R3-08/R3-09/R3-10 minor); kiểm
  §4.1/§4.4/§6.1/§6.4 + `LAP-10X-DESIGN.md` (:370, :420 vs :378-382).
- **Holes**:
  - H19-1 (R3-04a): Nguồn/thời điểm của `triOtherEdgesActive` không quy
    định — đáp án NGẮT-đứt phụ thuộc thứ tự duyệt line.
  - H19-2 (R3-04b): Recorder không ghi cờ `otherEdgesActive` — verdict
    không tái suy ra được từ trace.
  - H19-3 (R3-04c): Vị trí đỉnh thứ ba chưa định nghĩa.
  - H19-4 (R3-05): Phạm vi luật hình học cho line phase/mirror không quy
    định; §4.1 viết NGẮT-đứt chỉ cho line thường trực.
  - H19-5 (R3-08): Cửa sổ đánh giá P1 để T3 tự chốt — D_MIN không xác
    định được, claim hai measurer cùng nhãn là sai.
  - H19-6 (R3-09): Tiêu chí bao phủ không ghi chiều "mỗi đội".
  - H19-7 (R3-10): LAP lặp lại mẫu tự tuyên bố "0 finding mở" (vòng 14–16).
- **Gaps**: Không có.
- **Sửa**: §4.4 bước 3 + §6.1 — cờ `triOtherEdgesActive` đọc từ trạng thái
  đã lưu của chu kỳ trước (6 tick tuổi), không tính trong cùng chu kỳ;
  đỉnh thứ ba = trung bình của A-nhìn-C và B-nhìn-C (một chiều BLANK →
  dùng chiều còn lại, cả hai BLANK → role prior của C); §4.4 bước 5 +
  `LineTraceRecorder` ghi cờ `otherEdgesActive` từng tam giác. §1.4 —
  tam giác mirror liệt kê tường minh (GK—RDM: [GK—RDM—RCB]; RDM—LCB:
  [RDM—LCB—RCB, RDM—LCB—LDM]); §4.1 + §6.1 luật (c) — line phase/mirror
  đang KÍCH HOẠT được MIỄN khỏi luật hình học (diện tích vẫn ghi trace,
  báo cáo cảnh báo ở P4, không đếm vào triangle-break); NGẮT-đứt chỉ áp
  cho line thường trực. §2A.1 + B-18 — cửa sổ đánh giá P1 chốt trong
  design: một lượt microDecide (6 tick). §6.4 mục 4 — bao phủ "CHO MỖI
  ĐỘI" (22 slot tổng cộng). LAP — ghi chú sửa vòng 14–16 (xem dưới),
  không sửa nội dung cũ.
- **Verify**: `grep -c "otherEdgesActive"` → 5; `grep -c "CHO MỖI ĐỘI"` → 1;
  `grep -c "T3 chốt cửa sổ"` → 0; `grep -n "0 finding mở từ audit vòng 3"`
  → 0; parse lại ma trận §3.8 → 25 hàng, bảng diện tích → 10 tam giác duy
  nhất, diện tích khớp anchor thật.
- **Còn lại**: 11 minor R3-01..R3-11 đã sửa trong fix round 3, vòng 17–19.
  Chờ QC độc lập vòng 4 verify — designer KHÔNG tự tuyên bố findings đã
  đóng (R3-10).

---

## GHI CHÚ SỬA VÒNG 14–16 (bắt buộc — audit vòng 3 kết luận, 13/11/2026)

- Claim vòng 14–16 **"0 finding mở từ audit vòng 2" là SAI** — 11 findings
  mới R3-01..R3-11 tồn tại trong file sau fix round 2 (tất cả đều nằm trong
  chi tiết của phần rework vòng 2: luật matching prediction R3-01/R3-02;
  công thức kéo R3-03/R3-11; đường hình học động R3-04/R3-05; bảng
  REST_POS R3-06/R3-07; cửa sổ đánh giá P1 R3-08; bao phủ báo cáo R3-09;
  LAP tự tuyên bố R3-10). Đây là lần thứ hai cùng mẫu sai lặp lại (vòng 13
  đã ghi bài học này một lần — xem "GHI CHÚ SỬA VÒNG 13" — và vòng 14–16
  vẫn tuyên bố "0 finding mở" trước khi QC vòng 3 chạy). Bài học (nhắc
  lại, lần 2): "0 finding mở" chỉ được ghi khi QC độc lập đã verify —
  designer không tự tuyên bố findings đã đóng dựa trên fix của chính mình;
  **một fix round sửa xong không đồng nghĩa findings đã đóng — chỉ QC vòng
  sau mới tuyên bố được điều đó**. Chốt sau fix round 3 (dưới đây) KHÔNG
  ghi claim "0 finding mở từ audit vòng 3" — chỉ ghi đã sửa + chờ QC vòng 4.
- ☐ Not done - 11 findings mới từ audit vòng 3 (R3-01..R3-11) — đã sửa hết
  trong fix round 3, vòng 17–19, chờ QC vòng 4.

## Chốt (cập nhật sau fix round 3, 13/11 2026 — KHÔNG sửa nội dung cũ)

- **GHI CHÚ SỬA VÒNG 14–16 (bắt buộc — audit vòng 3 kết luận):** claim vòng
  14–16 "0 finding mở từ audit vòng 2" là **SAI** theo audit vòng 3
  (11 minor R3-01..R3-11). Chi tiết xem "GHI CHÚ SỬA VÒNG 14–16" ở trên.
  Đây là lần thứ hai cùng mẫu sai lặp lại sau bài học vòng 13.
- ☐ Not done - 11 minor R3-01..R3-11 từ audit vòng 3 đã sửa trong fix round
  3, vòng 17–19 — **CHỜ QC độc lập vòng 4 verify; designer không tự tuyên
  bố findings đã đóng (R3-10).**
- **Kết luận**: design xong 10 vòng LAP-10X + 9 vòng fix (11–19) theo audit
  vòng 1 + vòng 2 + vòng 3. "Not done" giữ nguyên vì QC độc lập vòng 4 chưa
  chạy và chưa có verdict; design chưa được tuyên bố xong (chưa
  `green_bug_free`, chưa `☑ Done`) cho tới khi QC vòng 4 đóng hết 11 minor
  này theo CYCLE-README. Các mục CHỜ (không phải hole của design):
  6 câu hỏi §8 chờ Danny/QC chốt (Q-01..Q-06); 23 BLANK chờ đo từ tracking
  thật / thực nghiệm A/B (B-01..B-23, thêm B-21..B-23 ở fix round 3); QC độc
  lập vòng 4 chưa chạy.

---

## Vòng 20 (fix round 4 — R4-02 major + R4-01: runLog cap hook + bearing citation)
- **Làm**: Đọc audit vòng 4 (R4-02 major, R4-01 minor); đọc trực tiếp
  `sim.ts` bằng `awk` có in số dòng (`:924` guard, `:931/:934/:937`,
  `:961/:967`, `grep -n "runKind = null"` toàn file).
- **Holes**:
  - H20-1 (R4-02): Spec `runLog` không đóng được entry cho run hết cap
    — cách kết thúc thường gặp nhất của M1 (chạy đủ 10 m); `:924` là
    guard không gán null, grep toàn file chỉ có 5 chỗ gán null.
  - H20-2 (R4-01): Citation `headingCurr` sai số dòng — `:967` thực tế
    là `p.runStartX = p.x;`, gán `atan2` nằm ở `:961`.
- **Gaps**:
  - G20-1: fixReport_3 ghi verify ":967 (atan2 heading)" và liệt kê
    ":924" như chỗ gán `runKind = null` — cả hai đều là claim "đã đối
    chiếu trực tiếp" nhưng sai khi đọc lại code.
- **Sửa**: §6.1 `runLog` — bỏ `:924` khỏi danh sách chỗ gán null; thêm
  hook đóng riêng ngay sau khối guard `:924`, TRƯỚC khi code bên dưới
  (`:940+`) có thể gọi `issue()` phát run mới trong cùng lượt
  `currentRun` (điều kiện `runKind !== null` VÀ `dist >= runCapM`;
  `endReason = "cap"`; đóng lần hai là no-op). §6.1 kind `"run"` —
  citation `:967` → `:961` + ghi rõ `:967` là `p.runStartX = p.x;`.
- **Verify**: `grep -n "runKind = null" sim.ts` → 5 chỗ
  (`:859/:892/:931/:934/:2234`); `awk 'NR==924'` → guard, không gán;
  `awk 'NR==961||NR==967'` → atan2 ở `:961`, runStartX ở `:967`;
  `grep -c "sim.ts:967" DESIGN` → 0.
- **Còn lại**: Hook cap là instrumentation mới của T2 (chưa implement) —
  spec đã chốt, chưa có code.

## Vòng 21 (fix round 4 — R4-03 + R4-06: ball head rule + claim B-14/B-18)
- **Làm**: Đọc audit vòng 4 (R4-03, R4-06 minor); đọc trực tiếp `sim.ts`
  (`kickoff` `:1725-1755`, `startRestart` `:4996-5013`, clamp
  `advanceFlight` `:3903-3904`, `resolvePassFlight` `:3997+` /
  `resolveShotFlight` `:4119+`).
- **Holes**:
  - H21-1 (R4-03): Head rule "điểm bóng tới" đọc `ballX/ballY` cuối tick
    — restart cùng tick đã dời bóng (bàn thắng → giữa sân (55, 34);
    ra ngoài → điểm restart; parry-behind → góc).
  - H21-2 (R4-06): Claim cùng nhãn "khi B-18 được đo xong" quên `v_exp`
    còn là BLANK B-14.
- **Gaps**:
  - G21-1: Audit_4 cũng lệch 1–2 dòng ở 2 trích dẫn (kickoff
    ":1753-1754" → thực tế `:1754-1755`; clamp ":3905-3906" → thực tế
    `:3903-3904`) — đã hiệu đính trong design, cùng class lỗi R4-01.
- **Sửa**: §6.1 kind `"ball"` — qualifier "tại thời điểm `flight` →
  null, TRƯỚC KHI restart cùng tick dời bóng" + điểm đúng theo thời
  điểm sự kiện (clamp biên / vị trí GK / điểm cắt vạch cầu môn / vị trí
  dừng tại thời điểm `flight` → null) + T2 đọc vị trí ngay khi `flight`
  → null, không đọc cuối tick; ghi chú fixReport_3 nói "receiver/goal/
  GK theo cùng hàm" là nói quá (hai hàm riêng `:3938`/`:3992`). §2A.1 —
  claim thành "khi B-14 VÀ B-18 được đo xong", bậc tự do còn lại là
  `v_exp` (B-14) + ba ngưỡng B-18.
- **Verify**: `awk 'NR==1754||NR==1755'` → bóng về (55, 34);
  `awk 'NR==3903||NR==3904'` → clamp biên; `awk 'NR==5012||NR==5013'`
  → `startRestart` đặt bóng về điểm restart; `grep -n "TRƯỚC KHI
  restart cùng tick" DESIGN` → :1458; `grep -n "B-14 VÀ B-18" DESIGN`
  → :333.
- **Còn lại**: 0.

## Vòng 22 (fix round 4 — R4-04 + R4-05: P4b + khởi tạo cờ)
- **Làm**: Đọc audit vòng 4 (R4-04, R4-05 minor); kiểm §5.7-P4, §6.4,
  §4.4 bước 3, §6.1 `lineState`/`geom`.
- **Holes**:
  - H22-1 (R4-04): Mitigation miễn R3-05 ("báo cáo cảnh báo ở P4") không
    có hook thật — P4 không có field/format cho cảnh báo line phase,
    §6.4 không có acceptance item bắt T3 báo cáo.
  - H22-2 (R4-05): Giá trị khởi tạo `triOtherEdgesActive` ở chu kỳ đầu
    + field `state`/`candidate` chưa định nghĩa; mặc định false sẽ
    deadlock toàn bộ cơ chế hình học ở NGẮT-đứt.
- **Gaps**: Không có.
- **Sửa**: §5.7 thêm **P4b** (cảnh báo hình học line phase/mirror đang
  KÍCH HOẠT: line + tick + phase + diện tích từng tam giác; ngưỡng
  suy biến ≤ B-17; không đếm vào P4; build-up mà tam giác GK—LDM—LCB
  suy biến suốt phase phải cho P4b > 0 dù P4 = 0); §6.4 thêm **mục 9**
  (T3 bắt buộc báo cáo P4b + tiêu chí chấp nhận/không chấp nhận);
  §4.1/§4.4/§6.1 đổi "cảnh báo ở P4" → "cảnh báo P4b (§5.7, bắt buộc ở
  §6.4 mục 9)". §4.4 bước 3 thêm luật khởi tạo: chu kỳ đầu cờ = true
  (lý do: không bằng chứng đứt thì không kết luận đứt; false gây
  deadlock) + đọc field `state`, không đọc `candidate`; pointer ở §6.1
  `lineState` + `geom`.
- **Verify**: `grep -c "P4b" DESIGN` → 10 (§4.1 ×2, §4.4 ×1, §5.7 ×3,
  §6.1 ×1, §6.4 ×3); `grep -n "§6.4 mục 9" DESIGN` → 5 hit;
  `grep -n "cờ = true ở chu kỳ đầu" DESIGN` → 2 hit (pointer §6.1).
- **Còn lại**: 3 phần còn lại của vòng 3 (R3-01/02/05) + 6 findings mới
  R4-01..R4-06 đã sửa trong fix round 4, vòng 20–22. Chờ QC độc lập
  vòng 5 verify — designer KHÔNG tự tuyên bố findings đã đóng (R3-10).

---

## GHI CHÚ SỬA VÒNG 19 (bắt buộc — audit vòng 4 §C ghi nhận, 13/11/2026)

- Dòng verify ở vòng 19 ghi `` `grep -n "0 finding mở từ audit vòng 3"` → 0 ``
  mà không nêu rõ file — con số 0 đúng khi grep trên DESIGN (0 hit),
  nhưng grep trên chính LAP cho 2 hit meta (dòng verify đó + câu ở chốt
  mới). Nội dung thực chất — không có claim khẳng định nào — đã đúng, nên
  audit vòng 4 không lập finding riêng; ghi chú này làm rõ phạm vi grep
  là DESIGN để lần sau không đọc hai nghĩa. Bài học (lần 3 cùng họ lỗi
  tuyên bố/verify): mọi con số verify trong LAP phải nêu rõ file phạm vi.

## Chốt (cập nhật sau fix round 4, 13/11 2026 — KHÔNG sửa nội dung cũ)

- **GHI CHÚ SỬA VÒNG 19 (bắt buộc — audit vòng 4 kết luận):** dòng verify
  vòng 19 thiếu phạm vi file (grep trên DESIGN = 0, trên LAP = 2 hit
  meta). Chi tiết xem "GHI CHÚ SỬA VÒNG 19" ở trên.
- ☐ Not done - 8/11 findings vòng 3 CLOSED + 3 PARTIALLY FIXED (R3-01,
  R3-02, R3-05 — phần còn lại đóng qua R4-01/R4-02/R4-03/R4-04) + 6
  findings mới R4-01..R4-06 (1 major, 5 minor) đã sửa trong fix round 4,
  vòng 20–22 — **CHỜ QC độc lập vòng 5 verify; designer không tự tuyên
  bố findings đã đóng.**
- **Kết luận**: design xong 10 vòng LAP-10X + 12 vòng fix (11–22) theo audit
  vòng 1 + vòng 2 + vòng 3 + vòng 4. "Not done" giữ nguyên vì QC độc lập
  vòng 5 chưa chạy và chưa có verdict; design chưa được tuyên bố xong (chưa
  `green_bug_free`, chưa `☑ Done`) cho tới khi QC vòng 5 đóng hết findings
  theo CYCLE-README. Các mục CHỜ (không phải hole của design):
  6 câu hỏi §8 chờ Danny/QC chốt (Q-01..Q-06); 23 BLANK chờ đo từ tracking
  thật / thực nghiệm A/B (B-01..B-23); QC độc lập vòng 5 chưa chạy.

---

## Vòng 23 (fix round 5 — R5-01: GK bắt gọn thuộc (a) hay (b))
- **Làm**: Đọc audit vòng 5 (R5-01 minor — finding mới duy nhất; 3/3 phần
  còn lại vòng 3 + 6/6 findings vòng 4 đã CLOSED, 0 REOPENED); đọc trực
  tiếp `sim.ts` bằng `awk` có in số dòng (clamp `:3990-3991`,
  `flight = null` `:4122`, `gkCatchSave` `:4863+` / `:4869-4870` /
  `:4872-4873`, catch open-play `:4250`, `resolvePenaltyFlight` `:4394+`
  / catch penalty `:4437`) + `gk.ts` (`gkReachM` ~1.3–3.9 m, fixture GKs
  3.26 m).
- **Holes**:
  - H23-1 (R5-01): Head rule (b) và gloss cho hai tọa độ khác nhau trong
    đúng trường hợp GK bắt gọn — tại `flight` → null (`:4122`)
    `ballX/ballY` vẫn là điểm đích đã clamp, còn GK ở `(gk.x, gk.y)`
    cách đó `gkDist`; bóng chỉ về vị trí GK SAU ĐÓ trong `gkCatchSave`
    (`:4869-4870`). Design cũng không nói GK bắt tính là "receiver
    nhận" theo (a) hay rơi vào (b).
- **Gaps**: Không có.
- **Sửa**: §6.1 kind `"ball"` — **CHỌN (A): GK bắt gọn là trường hợp (a),
  receiver = GK, điểm = vị trí GK tại tick bắt** (lý do: `gkCatchSave`
  đặt `carrier = gk` — GK trở thành carrier mới, đúng định nghĩa nhánh
  (a); chọn (B) sẽ cho "điểm bóng tới" mà bóng không bao giờ tới, lệch
  `gkDist`, và mâu thuẫn với `carrier = gk`); head rule (b) thu hẹp
  thành "không ai nhận (và thủ môn không bắt gọn)"; gloss GK bắt rút
  khỏi danh sách điểm theo (b), thay bằng ghi chú sửa nêu rõ vì sao vị
  trí cũ sai; câu cũ "head rule nay khớp chúng" BỎ (ghi rõ là SAI ở đúng
  trường hợp này); T2 đọc vị trí GK tại tick bắt (`ballX/ballY` sau
  `gkCatchSave`, hoặc `gk.receiptX/Y` `:4872-4873`); cùng lựa chọn áp
  tường minh cho penalty được GK cứu (cứu bắt gọn → `gkCatchSave`
  `:4437`, thuộc (a); parry → bóng lỏng, thuộc (b)). Đồng thời thêm ghi
  chú ERRATA có ngày ở cuối `audit/vong-04/fixReport_4.md` cho dòng
  verify R4-06 ghi số chưa chính xác (cụm "B-18 được đo xong" bị ngắt
  dòng :337–:338 nên grep nguyên cụm cho 0 hit tổng cộng, không phải
  "0 + 1 hit ở :338") — không sửa lặng nội dung cũ; kết luận thực chất
  của R4-06 vẫn đúng.
- **Verify**: `awk 'NR==3990||NR==3991'` → clamp; `awk 'NR==4122'` →
  `flight = null`; `awk 'NR>=4867 && NR<=4873'` → `carrier = gk`
  (`:4867`), bóng về GK (`:4869-4870`), `receiptX/Y` (`:4872-4873`);
  `awk 'NR==4250'` → catch open-play; `awk 'NR==4394'` /
  `awk 'NR==4437'` → penalty catch; `grep -n "head rule nay khớp
  chúng" DESIGN` → chỉ còn 1 hit là câu trích lịch sử trong chính ghi
  chú sửa R5-01 (ghi rõ là bản cũ SAI); `grep -n "thủ môn bắt gọn"
  DESIGN` → 2 hit, cả hai trong đoạn sửa R5-01; `grep -c "B-18 được đo
  xong" DESIGN` → 0.
- **Còn lại**: 1 minor R5-01 từ audit vòng 5 đã sửa trong fix round 5,
  vòng 23. Chờ QC độc lập vòng 6 verify — designer KHÔNG tự tuyên bố
  findings đã đóng (R3-10).

## Chốt (cập nhật sau fix round 5, 13/11 2026 — KHÔNG sửa nội dung cũ)

- ☐ Not done - 1 minor R5-01 từ audit vòng 5 đã sửa trong fix round 5,
  vòng 23 — **CHỜ QC độc lập vòng 6 verify; designer không tự tuyên bố
  findings đã đóng.**
- **Kết luận**: design xong 10 vòng LAP-10X + 13 vòng fix (11–23) theo audit
  vòng 1 + vòng 2 + vòng 3 + vòng 4 + vòng 5. "Not done" giữ nguyên vì QC
  độc lập vòng 6 chưa chạy và chưa có verdict; design chưa được tuyên bố
  xong (chưa `green_bug_free`, chưa `☑ Done`) cho tới khi QC vòng 6 đóng
  hết findings theo CYCLE-README. Các mục CHỜ (không phải hole của design):
  6 câu hỏi §8 chờ Danny/QC chốt (Q-01..Q-06); 23 BLANK chờ đo từ tracking
  thật / thực nghiệm A/B (B-01..B-23); QC độc lập vòng 6 chưa chạy.
