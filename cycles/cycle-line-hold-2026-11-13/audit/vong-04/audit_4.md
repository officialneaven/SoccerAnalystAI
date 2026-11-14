# Audit vòng 4 — Design line-hold 4-2-3-1, fix round 3 (cycle-line-hold-2026-11-13)

- **Ngày**: 13/11/2026
- **Người audit**: QC độc lập (subagent riêng, không viết design, không viết fix)
- **ref**: `CYCLE-README.md` (REQ-LH-01..LH-07; cổng T1 "independent QC PASS
  (0 Chặn)") + `SHAPE-LINES-4-2-1-3.md` §1–§2 (21-line law + phase
  deformations, READ-ONLY) + `MAU-AUDIT-VONG.md` (template) +
  `engine/src/sim.ts` / `team-roles.ts` / `perception.ts` / `offball.ts` /
  `measure-goals-seeds.ts` (đối chiếu mọi trích dẫn code) + `DESIGN-P1.md` §5
  + instruction mirror 2026-10-16 (C15)
- **Phạm vi**: toàn bộ `DESIGN-LINE-HOLD-4231.md` sửa sau fix round 3 (1700 dòng)
  + `LAP-10X-DESIGN.md` (vòng 17–19 + "GHI CHÚ SỬA VÒNG 14–16" + chốt sau
  fix round 3) — verify từng claim của fixReport_3, finding by finding
  (R3-01..R3-11), kiểm hồi quy những gì vòng 1–3 đã thấy đúng, và tìm
  finding mới trong phần rework (§1.4, §2, §2A.1, §4.1, §4.4 bước 3/5/6,
  §5.7-D9, §6.1 `LinePrediction`/`lineState`/`REST_POS`, §6.2, §6.4 mục 4,
  §7.1 B-21..B-23).
- **Vòng trước**: `audit/vong-03/audit_3.md` (PASS theo cổng "0 Chặn", 12/12
  findings vòng 2 CLOSED, 11 findings mới R3-01..R3-11: 0 blocker, 0 major,
  11 minor) + `audit/vong-03/fixReport_3.md` (fix round 3, designer).
- **Bar áp cho verdict vòng này (theo task giao)**: PASS = 0 blocker, 0 major,
  AND 0 open minor findings — tức đồng thời thỏa (i) cổng cycle "0 Chặn" và
  (ii) định nghĩa done của instruction (vòng audit cuối 0 finding mở).
  Bar này CHẶT HƠN bar audit vòng 3 chỉ áp ("0 Chặn").

## Phương pháp (độc lập, không tin claim của designer hay của fix report)

- Grep: mọi chuỗi fixReport_3 claim đã sửa/xóa (`6 tick đầu`, `điểm bóng dừng`,
  `|e_ℓ| / 2`, `một nửa phần lệch`, `g_pull`, `otherEdgesActive`,
  `T3 chốt cửa sổ`, `CHO MỖI ĐỘI`, `REST_POS[slot(p)][phase] + `,
  `adjustedAnchor(p) + Σ`, `0 finding mở từ audit vòng 3`, `một trong hai phép`,
  `REST_POS + Σ`, `defPhaseClock`, `:1779`/`:1781`).
- Code: đọc trực tiếp `sim.ts` (`runKind`/`runStartX/Y` `:349-351`, episode
  keys `:387-390`, `Flight.startTick` `:417`, `carrier` `:502`,
  `perceivedMate` `:605`, `anchorFor` `:222-230`, `issue()` `:942` + gán
  `runKind` `:970`, mọi chỗ gán `runKind = null` `:859/:892/:931/:934/:2234`,
  guard cap `:924`, `headingCurr = atan2` `:961`, `PITCH_LENGTH/WIDTH`
  `:165-166`, `anticipationContext` `:1781`, `advanceFlight` `:3883+`,
  `resolvePassFlight` `:3997+`, `resolveShotFlight` `:4119+`,
  `gkCatchSave` `:4863+`, `kickoff` `:1725+`, `startRestart`/`takeGoalKick`/
  `takeThrowIn`/`takeCorner`), `offball.ts:14-15` (cap run 10 m / 3 m),
  `measure-goals-seeds.ts:12` (10 seed).
- Python: parse bảng diện tích §1.3 (9 hàng số + 1 hàng in đậm suy biến),
  tính lại diện tích từng tam giác theo anchor fixture thật; parse ma trận
  §3.8 (25 hàng × 7 cột); đếm B-01..B-23 trong §7.1.
- Đối chiếu neighbour chung cho 2 tam giác mirror mới (§1.4).

## A. Verify fix round 3 — từng finding R3-01..R3-11

| ID | Fix claim (fixReport_3) | Verify độc lập | Trạng thái |
|----|------------------------|----------------|------------|
| R3-01 (minor) | (a) Bỏ "6 tick đầu", hướng thực tế = dịch chuyển ròng cả run (runStartX/Y → vị trí lúc run kết thúc; cap 10 m M1 / 3 m M2 hoặc cắt sớm); run cắt ngay (ròng < D_MIN B-18) không tính là sự kiện; run chưa kết thúc khi trận hết → `correct: null`. (b) Bearing đầy đủ: home frame, 0° = +x, CCW về +y, `atan2(dy,dx)` [0,360), hiệu vòng tròn [0,180], cùng quy ước `headingCurr` (`sim.ts:967`). (c) `runLog` là instrumentation mới của T2: ghi tại `issue()` (`:942`, gán `runKind` tại `:970`); đóng tại mỗi chỗ gán `runKind = null` (`:858-859/:891-892/:924/:926-934/:2234`); tối đa 1 entry mở mỗi cầu thủ | (a) ĐÚNG: `grep -c "6 tick đầu"` → 0; hướng ròng + cap 10 m/3 m (`offball.ts:14-15` ✓) + D_MIN tái dùng + `correct: null` cho run chưa kết thúc đều có mặt ở §6.1 kind `"run"`. (b) ĐÚNG VỀ NỘI DUNG, SAI SỐ DÒNG: quy ước bearing đầy đủ như claim; `anchorFor` mirror `:230` ✓ (`return ... [PITCH_LENGTH - a[0], PITCH_WIDTH - a[1]]` đúng tại `:230`); NHƯNG `headingCurr = Math.atan2(ry, rx)` nằm ở **`sim.ts:961`, không phải `:967`** — `:967` là `p.runStartX = p.x;`. FixReport_3 ghi đã verify ":967 (atan2 heading)" là verify SAI (xem R4-01). (c) SAI Ở MỘT ĐIỂM ĐÓNG: `issue()` `:942` ✓, gán `runKind` `:970` ✓, các điểm đóng `:858-859` ✓ (anticipation-entry), `:891-892` ✓ (đổi possession/carrier), `:926-934` ✓ (`:931` store-drop, `:934` m2-block), `:2234` ✓ (became-carrier) — NHƯNG **`:924` KHÔNG PHẢI chỗ gán `runKind = null`**: `:924` là guard `if (p.runKind !== null && dist(...) < p.runCapM)`; khi run hết cap, control chỉ "rơi khỏi nhánh tiếp tục", `runKind` KHÔNG bị gán null ở đó — grep toàn `sim.ts` chỉ có 5 chỗ gán null (`:859/:892/:931/:934/:2234`), không có `:924`. Hệ quả: run kết thúc do hết cap (cách kết thúc thường gặp nhất của M1 — chạy đủ 10 m) không có hook đóng nào theo đúng luật "đóng tại mỗi chỗ gán `runKind = null`" của spec; entry rò rỉ, và `issue()` lần sau append entry mới trong khi entry cũ còn mở — vi phạm chính quy tắc "tối đa 1 entry mở" của spec (xem R4-02). | **PARTIALLY FIXED** (R4-01 minor + R4-02 major) |
| R3-02 (minor) | Carrier = `Sim.carrier` (`sim.ts:502`) tại `predictedAtTick`; chỉ ghi prediction khi carrier ≠ null; mất bóng trước kick → SAI ngay tại tick mất bóng, kick của người khác không phải sự kiện; "điểm bóng tới" một luật bao hết theo cách flight kết thúc (`advanceFlight` `:3883+`): receiver nhận / bóng tại tick flight kết thúc — ra ngoài = điểm clamp biên; GK bắt = vị trí GK; vào lưới = điểm cắt vạch cầu môn; bóng lỏng = vị trí dừng | ĐÚNG PHẦN LỚN — carrier + mất bóng + 2 nhánh có mặt ở §6.1 kind `"ball"`; `grep "điểm bóng dừng"` → 1 hit duy nhất là câu ghi chú bản cũ (:1417) ✓; `carrier` `:502` ✓; out → clamp biên + `flight = null` trong `advanceFlight` (`:3905-3906`) ✓; receiver nhận → `ballX/ballY = target` + `carrier = target` trong `resolvePassFlight` (`:4078-4083`) ✓. NHƯNG luật đầu (head rule) và các gloss mâu thuẫn nhau ở cùng một tick: head rule viết "(b) không ai nhận → vị trí bóng (`ballX`, `ballY`) tại tick flight kết thúc (`flight` → null)" — trong khi **cùng tick đó engine chạy tiếp các action restart dời bóng**: ghi bàn → `kickoff()` (`:1725+`) đặt `ballX/ballY` về giữa sân (55, 34) (`:1753-1754`); ra ngoài → `takeThrowIn`/`takeGoalKick`/`takeCorner` → `startRestart` đặt bóng về điểm restart; sút bị parry ra sau → `takeCorner` dời bóng về góc. Đọc `ballX/ballY` cuối tick cho bàn thắng ra ĐIỂM GIỮA SÂN, không phải "điểm cắt vạch cầu môn" như gloss viết. Head rule thiếu qualifier "trước khi restart cùng tick dời bóng" — hai measurer đọc hai thời điểm trong cùng tick cho hai đáp án khác nhau tới hàng chục mét (xem R4-03). (Ghi nhận thêm: claim fixReport "receiver/goal/GK theo cùng hàm" là nói quá — receiver/goal/GK resolve ở `resolvePassFlight`/`resolveShotFlight`, hàm riêng được `advanceFlight` gọi, không phải cùng hàm.) | **PARTIALLY FIXED** (R4-03 minor) |
| R3-03 (minor) | /2 thành BLANK mới B-21 (`g_pull`, không thứ nguyên); giá trị 0,5 cũ rút lại thành giả thuyết chưa đo; kiểm chứng T3 = chẩn đoán mới D9 (sai số còn lại sau 1 chu kỳ, tỉ lệ line có \|e\| tăng, bucket BLANK riêng); một đầu mút BLANK → `c_ℓ = 0` cho CẢ HAI đầu, phần lệch ghi trace kèm cờ blank, đếm riêng ở D9 | ĐÚNG. `grep "e_ℓ| / 2"` → 0; `grep "một nửa phần lệch"` → 0 (cụm "đầu kia cũng chịu một nửa" chỉ còn trong câu ghi chú lịch sử giải thích vì sao lý do cũ sai, §6.2 :1502 — không phải công thức sống); `grep -c "g_pull"` → 2 (§6.2 công thức + B-21 §7.1, đúng như fixReport claim); công thức `c_ℓ = −sign(e_ℓ) × g_pull × |e_ℓ| × û_ℓ` + mục tiêu cuối `adjustedAnchor(p) + Σ_ℓ c_ℓ` ở §6.2 :1502; D9 đủ 3 mục (a)/(b)/(c) ở §5.7 :1230 + nhắc ở §6.4 mục 6 (:1594 "D1–D9"); B-21 có kế hoạch đo A/B theo D9 (§7.1 :1629); luật BLANK → không kéo ở §2 + §4.4 bước 6 + §6.2. | **CLOSED** |
| R3-04 (minor) | (a) `triOtherEdgesActive` đọc từ trạng thái đã lưu của chu kỳ `lineHoldTick` TRƯỚC (`lineHold.byLine`, 6 tick tuổi), không tính trong cùng chu kỳ. (b) Recorder ghi cờ từng tam giác. (c) Đỉnh thứ ba = trung bình của A-nhìn-C và B-nhìn-C; một chiều BLANK → chiều còn lại + cờ blank; cả hai BLANK → role prior của C + cờ blank | ĐÚNG. `grep -c "otherEdgesActive"` → 5 (§4.4 bước 3 nguồn cờ + bước 5 recorder + §6.1 `lineState` + `geom` + `LineTraceRecorder`, đúng 5 chỗ như fixReport claim); §4.4 bước 3 (:838-844) ghi rõ nguồn cờ chu kỳ trước + lý do (phụ thuộc thứ tự duyệt); bước 5 (:857) + recorder (:1486) ghi cờ; đỉnh thứ ba (:832-838) đủ 3 nhánh (trung bình 2 chiều / 1 chiều + cờ / prior + cờ). (Điểm chưa chặt còn lại — giá trị cờ ở chu kỳ ĐẦU TIÊN và đọc field `state` hay `candidate` trong `byLine` — xem R4-05; đó là gap mới của chính text mới, không thuộc 3 điểm R3-04 yêu cầu.) | **CLOSED** (với 1 finding mới R4-05 cho phần khởi tạo) |
| R3-05 (minor) | Line phase/mirror đang KÍCH HOẠT được MIỄN khỏi luật hình học; diện tích vẫn ghi trace + báo cáo cảnh báo ở P4, không đếm vào triangle-break; `lineState()` gọi cho cả 25 line (thường trực theo §1.3, phase/mirror theo §1.4); tam giác mirror liệt kê tường minh; §4.1 NGẮT-đứt chỉ áp cho line thường trực | ĐÚNG PHẦN LỚN — miễn KÍCH HOẠT có mặt khớp nhau ở §4.1 (:717-722), §4.4 bước 3 (:847-849), §6.1 luật (c) (:1327-1329); `lineState()` cho cả 25 line (§4.4 bước 3 :827 "với mỗi line trong cả 25 line"); tam giác mirror §1.4: GK—RDM: [GK—RDM—RCB], RDM—LCB: [RDM—LCB—RCB, RDM—LCB—LDM] — kiểm neighbour chung bằng tay: GK chỉ nối LCB/RCB, RDM nối RCB/RB/LDM/CAM/RW → GK—RDM chỉ chung RCB ✓; LCB nối GK/LB/RCB/LDM → RDM—LCB chung RCB + LDM ✓; đúng ảnh gương của LDM—RCB. §4.1 hàng NGẮT + định nghĩa triangle-break ghi rõ chỉ áp line thường trực (:747-749). NHƯNG vế "báo cáo như cảnh báo hình học ở P4" không có chỗ đứng thật: §5.7-P4 (:1182-1185) định nghĩa CHỈ triangle-break của line thường trực (kèm line/tick/phase/cầu thủ) — không có field/format nào cho cảnh báo hình học của line phase; §6.4 không có acceptance item nào bắt T3 phải báo cáo cảnh báo này (xem R4-04). Miễn thì đã chốt, nhưng mitigation "báo cáo cảnh báo" chưa được enforce. | **PARTIALLY FIXED** (R4-04 minor) |
| R3-06 (minor) | Kênh có biên mét dưới dạng BLANK mới B-22 (4 mốc y trên trục rộng 68 m); claim "kiểm được" sửa thành chỉ kiểm được bằng mét SAU KHI B-22 đo xong, trước đó là kiểm định tính theo nhãn §3 | ĐÚNG. `grep -c "B-22"` → 6 (§2, §6.1 `REST_POS`, §7.1 + nhắc lại); câu đã sửa ở §6.1 (:1290): "ràng buộc này **chỉ kiểm được bằng mét sau khi B-22 đo xong**"; B-22 (§7.1): 4 mốc y, home frame, trục rộng 68 m — `PITCH_WIDTH = 68` đối chiếu đúng `sim.ts:166` ✓; "biên không phụ thuộc phase" có ghi; không bịa biên số nào. | **CLOSED** |
| R3-07 (minor) | Quy tắc B-01↔B-19 thành băng cho phép BLANK mới B-23 + bỏ kết luận "lệch thì đo sai"; B-01/B-19 giữ nguyên định nghĩa | ĐÚNG. `grep -c "B-23"` → 4 (§6.1 `REST_POS` + §7.1 + nhắc); `grep "một trong hai phép"` → 2 hit, cả hai đều là phủ định (§6.1 :1305 "KHÔNG tự kết luận…" + hàng B-23 :1631 "không kết luận…") ✓ đúng như fixReport claim — không còn chỗ nào khẳng định "lệch thì đo sai"; băng B-23 + kế hoạch đo (cùng mẫu tracking, độ trải quan sát được) ở §7.1. | **CLOSED** |
| R3-08 (minor) | Cửa sổ đánh giá P1 chốt trong design: một lượt microDecide — 6 tick; D_MIN theo cửa sổ đó; B-18 cập nhật; D_MIN tái dùng làm ngưỡng "run có hướng đo được" ở kind `"run"` | ĐÚNG. `grep -c "T3 chốt cửa sổ"` → 0; §2A.1 (:316-318): "một lượt microDecide của cầu thủ — 6 tick, từ lượt stagger này tới lượt stagger tiếp theo"; B-18 (§7.1) định nghĩa D_MIN "trong một lượt microDecide — 6 tick, cửa sổ đã chốt"; tái dùng D_MIN ở kind `"run"` có mặt. (Claim đi kèm "không còn bậc tự do nào … ngoài chính ba ngưỡng B-18" vẫn quá mạnh vì v_exp còn là BLANK B-14 — xem R4-06; đó là lỗi của câu claim, không phải của cửa sổ đã chốt.) | **CLOSED** (với 1 finding mới R4-06 cho câu claim) |
| R3-09 (minor) | §6.4 mục 4 thêm "CHO MỖI ĐỘI" (22 slot) | ĐÚNG. `grep -c "CHO MỖI ĐỘI"` → 1 (§6.4 mục 4 :1557); câu đầy đủ "11 slot × mọi phase đã xuất hiện, CHO MỖI ĐỘI" + "tổng cộng **22 slot: 11 nhà + 11 khách**" (:1561). | **CLOSED** |
| R3-10 (minor) | Errata có ngày "GHI CHÚ SỬA VÒNG 14–16" vào LAP, không sửa nội dung cũ; chốt mới sau fix round 3 KHÔNG ghi "0 finding mở từ audit vòng 3" — chỉ "CHỜ QC độc lập vòng 4 verify" | ĐÚNG. Errata có mặt `LAP-10X-DESIGN.md` :544 (ngày 13/11/2026, cùng mẫu vòng 13, nêu đúng 11 minor R3-01..R3-11 + bài học lặp lại lần 2); nội dung vòng 14–16 và chốt vòng 2 giữ nguyên văn (không sửa lặng — đối chiếu với audit vòng 3 trích :370/:420, nội dung khớp); `grep -c "0 finding mở từ audit vòng 3"` → 2 hit trong LAP, cả hai đều meta (dòng verify vòng 19 :535 + câu "KHÔNG ghi claim…" ở chốt mới :558), đúng như fixReport claim; `grep` cùng chuỗi trong DESIGN → 0; chốt mới (:566-578) chỉ ghi "11 minor … đã sửa … — **CHỜ QC độc lập vòng 4 verify**" + `grep -c "CHỜ QC độc lập vòng 4"` → 1. | **CLOSED** |
| R3-11 (minor) | Một công thức duy nhất: mục tiêu cuối = `adjustedAnchor(p) + Σ_ℓ c_ℓ` (§6.2 + §4.4 bước 6); v1 = anchor (offset 0); chữ và công thức cùng cơ số | ĐÚNG. `grep -c "REST_POS\[slot(p)\]\[phase\] + "` → 0; `grep -c "adjustedAnchor(p) + Σ"` → 1 (§6.2 :1502, "Mục tiêu cuối = `adjustedAnchor(p) + Σ_ℓ c_ℓ`"); `grep -c "REST_POS + Σ"` → 2, cả hai đều là câu ghi chú lịch sử (bản cũ) ở §4.4 bước 6 (:872) và §6.2 (:1502), không phải công thức sống; §4.4 bước 6 viết cùng cơ số bằng lời ("nay cơ số là `adjustedAnchor(p)`"); `adjustedAnchor` hàng trên định nghĩa v1 offset = 0 khi B-19 null. | **CLOSED** |

**Tổng kết phần A: 8/11 CLOSED (R3-03, R3-04, R3-06, R3-07, R3-08, R3-09,
R3-10, R3-11), 3 PARTIALLY FIXED (R3-01, R3-02, R3-05), 0 REOPENED.**

## B. Findings mới (rework vòng 3 đưa vào hoặc vòng 1–3 bỏ sót)

| ID | Mô tả | ref yêu cầu | Thực tế | Mức độ | Bằng chứng |
|----|-------|-------------|---------|--------|------------|
| R4-01 | Trích dẫn `headingCurr` sai số dòng: design §6.1 kind `"run"` ghi quy ước bearing "cùng quy ước với `headingCurr` của engine (`sim.ts:967`)" — nhưng `sim.ts:967` là `p.runStartX = p.x;`. `Math.atan2(ry, rx)` gán cho `headingCurr` nằm ở **`sim.ts:961`** (`p.headingCurr = Math.atan2(ry, rx);`). Nội dung quy ước (0° = +x, CCW, atan2) vẫn đúng theo code — chỉ số dòng sai. FixReport_3 ghi đã verify ":967 (atan2 heading)" nên con dấu verify của fix report ở dòng này là sai | Mọi trích dẫn code phải đúng số dòng (task audit; tiền lệ N-11 vòng 2) | §6.1 kind `"run"`; `sim.ts:961` vs `:967` (đọc trực tiếp) | minor | DESIGN §6.1; `sim.ts:961,967` |
| R4-02 | Spec `runLog` (R3-01c) không đóng được entry cho run hết cap — cách kết thúc thường gặp nhất của M1. Spec viết "Đóng entry tại mỗi chỗ gán `runKind = null` …: cap hết (`sim.ts:924` …)" — nhưng `:924` là guard `if (p.runKind !== null && dist(p.x, p.y, p.runStartX, p.runStartY) < p.runCapM)`, không gán null ở đó; grep toàn `sim.ts` chỉ có 5 chỗ gán `runKind = null` (`:859/:892/:931/:934/:2234`), không có `:924`. Khi hết cap, control chỉ rơi khỏi nhánh tiếp tục và `runKind` giữ nguyên giá trị cũ (stale) cho tới khi possession/carrier/store/carrier thay đổi — không có tick đóng nào cho entry đó theo đúng luật của spec. Hệ quả: (i) `endTick`/`endReason="cap"`/`endX`/`endY` của run hết cap không xác định; (ii) `issue()` lần sau append entry mới trong khi entry cũ còn mở — vi phạm quy tắc "tối đa 1 entry mở mỗi cầu thủ" của chính spec; (iii) hướng ròng của entry rò rỉ (tính từ `startX/Y` cũ tới vị trí hiện tại) sẽ sai. Cần hook riêng cho fall-through ở `:924` (đóng entry TRƯỚC khi `issue()` có thể phát run mới trong cùng lượt `currentRun`), không phải liệt kê `:924` như một chỗ gán null | R3-01c yêu cầu spec log run "chính xác" tới từng điểm ghi/đóng; luật matching run dùng `endX/endY` của entry để tính hướng ròng — entry không đóng được thì matching không tính được | §6.1 kind `"run"` (đoạn `runLog`); `sim.ts:924` (guard, không gán), grep `runKind = null` toàn file (5 chỗ) | major | DESIGN §6.1; `sim.ts:859,892,924,931,934,2234` |
| R4-03 | Luật "điểm bóng tới" kind `"ball"` (R3-02): head rule và các gloss cho hai đáp án khác nhau ở cùng một tick vì engine dời bóng bằng restart cùng tick. Head rule: "(b) không ai nhận → vị trí bóng (`ballX`, `ballY`) tại tick flight kết thúc (`flight` → null)". Nhưng trong cùng tick đó: bàn thắng → `kickoff()` đặt `ballX/ballY` về giữa sân (55, 34) (`sim.ts:1753-1754`); ra ngoài → `takeThrowIn`/`takeGoalKick`/`takeCorner` → `startRestart` đặt bóng về điểm restart; sút bị parry ra sau → `takeCorner` dời bóng về góc. Đọc `ballX/ballY` cuối tick cho bàn thắng ra ĐIỂM GIỮA SÂN, không phải "điểm bóng cắt vạch cầu môn" như gloss viết; cho bóng ra ngoài ra điểm restart, không phải điểm clamp biên. Thiếu qualifier "tại thời điểm `flight` → null, TRƯỚC khi restart cùng tick dời bóng" thì hai measurer đọc hai thời điểm trong cùng tick cho đáp án lệch hàng chục mét — vượt mọi B-16 có thể (B-16 còn BLANK nên không thể viện dung sai). Các gloss (clamp / vị trí GK / điểm cắt vạch cầu môn) thực ra là các điểm đúng theo thời điểm sự kiện — head rule mới là câu cần sửa | Luật matching phải cho một đáp án duy nhất cho cùng một trace (R3-01/R3-02); mọi điểm đo phải đọc được từ trace mà không cần đoán thời điểm trong tick | §6.1 kind `"ball"`; `sim.ts:1725+` (`kickoff` đặt bóng về giữa sân), `:3905-3906` (clamp), `startRestart` (đặt bóng về điểm restart) | minor | DESIGN §6.1; `sim.ts:1753-1754, 3905-3906` |
| R4-04 | Mitigation của miễn R3-05 ("diện tích tam giác của line phase đang KÍCH HOẠT … báo cáo như cảnh báo hình học ở P4") không có chỗ đứng thật trong §5.7/§6.4. §5.7-P4 (:1182-1185) định nghĩa CHỈ triangle-break của line thường trực (kèm line/tick/phase/cầu thủ) — không có field, format hay mục nào cho cảnh báo hình học của line phase; §6.4 không có acceptance item nào bắt T3 phải báo cáo cảnh báo này. Vế "ghi vào trace" thì có (recorder ghi diện tích cho cả 25 line), nhưng vế "báo cáo" thì không — nên trong thực tế cảnh báo có thể lặng lẽ không bao giờ xuất hiện trong báo cáo T3, và một build-up mà tam giác GK—LDM—LCB suy biến suốt phase vẫn cho P4 = 0. Cần thêm vào P4 (hoặc một mục chẩn đoán riêng) + §6.4: T3 phải báo cáo số lần + line + tick mà tam giác của line phase KÍCH HOẠT suy biến (diện tích ≤ B-17) | Mọi mitigation được viện dẫn để chấp nhận một lựa chọn thiết kế phải có hook đo/báo cáo thật (task audit #3); R3-05 verify bullet ghi rõ "area still traced as P4 warning" | §4.1 (:721-722), §6.1 luật (c) (:1327-1329) nói "báo cáo như cảnh báo ở P4"; §5.7-P4 (:1182-1185) không có mục cảnh báo; §6.4 mục 1–8 không nhắc cảnh báo line phase | minor | DESIGN §4.1, §5.7-P4, §6.4 |
| R4-05 | Giá trị khởi tạo của `triOtherEdgesActive` ở chu kỳ `lineHoldTick` ĐẦU TIÊN không được định nghĩa, và không rõ cờ đọc từ field nào trong `lineHold.byLine`. Design chỉ nói cờ "đọc từ trạng thái đã lưu của chu kỳ TRƯỚC" — nhưng ở chu kỳ đầu tiên không có chu kỳ trước nào (`byLine` rỗng, không có giá trị khởi tạo nào được ghi ở đâu trong design; grep `khởi`/`init` toàn file → 0 hit cho `lineHold`). Đồng thời `byLine` lưu cả `state` lẫn `candidate` (`candidate` ≠ `state` trong thời gian hysteresis) mà design không nói cờ lấy từ field nào. Hai lựa chọn khởi tạo cho hai đáp án khác nhau triệt để: nếu mặc định cờ = false ở chu kỳ đầu, mọi line đều ứng viên NGẮT-đứt, và vì trạng thái đã lưu sau đó toàn N nên cờ các chu kỳ sau cũng false — cơ chế hình học kẹt vĩnh viễn ở NGẮT-đứt (deadlock); nếu mặc định true thì chu kỳ đầu chạy bình thường. T2 buộc phải đoán một giá trị mà đáp án đúng/sai của cả cơ chế phụ thuộc vào nó | §6.1 contract phải đủ để implement không cần đoán (task audit); luật hysteresis (§4.3) + `byLine` 2 field làm "trạng thái đã lưu" mơ hồ đúng ở điểm khởi tạo | §4.4 bước 3 (:838-844), §6.1 `LineHoldInput.geom`/`LineHoldState`; grep khởi tạo → 0 | minor | DESIGN §4.4, §6.1 |
| R4-06 | Claim "hai người đo cùng một trace sẽ cho cùng một nhãn khi B-18 được đo xong" (§2A.1) vẫn SAI — lần này không phải vì cửa sổ (cửa sổ đã chốt, R3-08 đúng) mà vì `v_exp` còn là BLANK B-14. Phân loại P1 cần cả `v_exp` (B-14: vector kỳ vọng) lẫn ba ngưỡng (B-18): hai measurer đã có B-18 nhưng dùng `v_exp` đoán khác nhau vẫn phân loại cùng một lần di chuyển khác nhau. Câu ngay sau đó càng khẳng định sai: "không còn bậc tự do nào để hai measurer phân loại khác nhau ngoài chính ba ngưỡng B-18" — bậc tự do B-14 vẫn còn đó, và chính đoạn "Thứ hạng độ lớn" ngay dưới thừa nhận "khi B-14 chưa đo được số tuyệt đối". Điều kiện đúng phải là "khi B-14 VÀ B-18 được đo xong" | Mọi khẳng định "cùng một nhãn" phải đúng với mọi BLANK còn mở (R3-08: claim chỉ đứng khi không còn bậc tự do ngoài ngưỡng đã nêu) | §2A.1 (:331-336: "khi B-18 được đo xong … không còn bậc tự do nào … ngoài chính ba ngưỡng B-18") vs định nghĩa `v_exp` (B-14) cùng section | minor | DESIGN §2A.1 |

**Tổng findings mới: 6 (0 blocker, 1 major, 5 minor: R4-01..R4-06).**

## C. Kiểm hồi quy (những gì vòng 1–3 đã thấy đúng — kiểm lại sau rework)

- **Triangle (topo + hình học):** parse bảng §1.3 bằng Python: 9 hàng số +
  1 hàng in đậm `LDM—RDM—CAM | 0 — SUY BIẾN` = 10 tam giác duy nhất, diện
  tích khớp tính toán từ anchor thật từng số (152/116/228/165/165/297/143/
  467/453/0), nhỏ nhất > 0 là 116. Degrees + neighbour chung từng line khớp
  audit vòng 3 (CAM/LDM/RDM 5, GK 2). ✓ Không vỡ.
- **Ma trận §3.8:** parse lại → 25 hàng dữ liệu × 7 cột, không đổi so với
  vòng 3; 4 cell C organised defence (F-14) vẫn khớp; 12 cell C final third
  (6 cell cầu nối F-15 là tập con trong đó). ✓ Không vỡ.
- **Fixture anchors / §2A model / P1 reuse:** §1.1 anchors không bị rework
  chạm tới; §2A.0–§2A.6 đủ 2 tầng per-player; §2A.3 reuse table còn nguyên
  (`perception.ts`, `anticipation` `:1776`, `anticipationContext` `:1781`,
  `updateAnticipation` `:824`, `buildAnticipationStore` `:871`,
  `scorePassTargets` `:3121`). ✓ Không vỡ.
- **Trích dẫn code (re-verify bằng đọc trực tiếp):** `anticipationContext`
  `:1781` ✓ (3 hit; `:1779` chỉ còn 1 hit là câu ghi chú bản cũ trong §10);
  `microDecide` `:2096` + stagger `:2099` + `step` `:2209` không đổi (vòng 3
  đã kiểm, rework không chạm §6.2 hàng này ngoài bound `≤ 6 tick tuổi` —
  grep → 1 hit ✓); `PhaseLabel` 6 label / `EventType` pass/shot/clearance
  không đổi; seed set `measure-goals-seeds.ts:12` đúng
  `[42, 1, 2, 3, 4, 5, 6, 7, 8, 9]` ✓ khớp §6.4 mục 6; `defPhaseClock`
  vẫn 8 occurrence ✓; `PITCH_WIDTH = 68` (`sim.ts:166`) ✓;
  `RUN_CAP_M1_M/M2_M` 10 m / 3 m (`offball.ts:14-15`) ✓; header §4.4
  "MỖI CHU KỲ 6 TICK" ✓ (grep → 1); `grep "0 defect"` → 2 hit, cả hai đều
  là câu "không được báo '0 defect'" ✓; `grep "P1(a)"` → 1 hit là đoạn ghi
  bỏ ✓; `grep "MỖI TICK"` → 1 hit là câu ghi chú bản cũ trong header đã
  sửa ✓. **Ngoại lệ duy nhất: `headingCurr` `:967` → thực tế `:961`
  (R4-01).**
- **BLANK discipline:** B-01..B-23 đủ mặt trong §7.1 (23 hàng, parse bằng
  máy — B-21/B-22/B-23 mới, có nguồn đo + kế hoạch đo: B-21 thực nghiệm A/B
  theo D9, B-22 phân phối vị trí y, B-23 cùng mẫu tracking). Quét số mới
  trong phần rework: 0 số đo bịa thêm — các số mới đều là (a) số đã có trong
  engine (stagger 6 tick, cap run 10 m/3 m, `PITCH_WIDTH` 68, `atan2`),
  (b) quy ước định nghĩa (0° = +x, [0,360), hiệu vòng tròn [0,180],
  "1 chữ số thập phân" cho `ball:<x>,<y>`), (c) BLANK mới B-21..B-23.
  Số "6 tick" trong cửa sổ P1 (R3-08) là nhịp stagger đã có trong engine,
  nay chốt làm cửa sổ đánh giá — không phải ngưỡng đo mới.
- **§6.4 mục 6 / D1–D9:** D9 có mặt ở §5.7 + §6.4 mục 6 ("D1–D9") ✓;
  tập seed + fixture + băng nhiễu không đổi. ✓
- **LAP-10X:** vòng 17–19 có làm/found/sửa/còn lại, đúng nội dung fix round 3;
  errata vòng 14–16 có mặt và đúng (xem R3-10); chốt mới không tuyên bố
  findings đã đóng. LAP vòng 19 có một dòng verify ghi
  `` `grep -n "0 finding mở từ audit vòng 3"` → 0 `` — con số này đúng
  khi grep trên DESIGN (0 hit), nhưng grep trên chính LAP cho 2 hit meta
  (dòng verify đó + câu ở chốt mới); dòng này không nêu rõ file nên đọc
  được hai nghĩa — ghi nhận là ambiguity nhỏ trong LAP, không lập finding
  riêng (nội dung thực chất — không có claim khẳng định nào — đã đúng).
- **Q-01..Q-06 / F-02 gốc:** không bị rework chạm tới; defect LDM—RDM ở
  anchor nghỉ vẫn mở theo thẩm quyền tactics/Danny như audit vòng 3 §D. ✓

## D. Đánh giá hai lựa chọn judgement mà fixReport_3 gửi cho vòng 4

- **(a) R3-01(a) — hướng ròng cả run thay vì cửa sổ đầu run: CHẤP NHẬN.**
  Lựa chọn này khớp ngữ nghĩa của prediction P-c ("đón run — nơi runner
  thực sự đi tới", §2A.2), không khớp ngữ nghĩa "hướng phát ban đầu".
  Hướng phát (`runDirX/Y`) có thể bị cắt/phản xạ giữa run (phản xạ biên
  `reflectAtEdge` ở `issue()`), nên đo hướng phát sẽ chấm sai những run
  bị bẻ hướng sau khi phát. Rủi ro còn lại — hướng ròng của run bị cắt
  sớm thì nhiễu — đã được chặn bởi ngưỡng D_MIN tái dùng (run ròng <
  D_MIN không tính là sự kiện) và bởi `endReason` trong log (T3 có thể
  tách hit rate theo cap/cắt). Không lập finding cho lựa chọn này; chỉ
  lưu ý T3 nên báo cáo hit rate run tách theo `endReason` khi R4-02 được
  sửa xong.
- **(b) R3-05 — miễn line phase/mirror đang KÍCH HOẠT khỏi luật hình học:
  CHẤP NHẬN VỀ NGUYÊN TẮC, mitigation chưa đủ.** Lý do của designer đứng:
  KÍCH HOẠT ghi một sự thật theo phase (pivot đã lùi), không phải khẳng
  định về tam giác chuyền; ghi đè thành NGẮT-đứt sẽ xóa tín hiệu kích
  hoạt và đếm trùng một lỗi hình học vào line chỉ tồn tại theo phase.
  Nhưng mitigation "báo cáo cảnh báo ở P4" chưa có hook thật (R4-04) —
  miễn chỉ an toàn khi cảnh báo thực sự tới được báo cáo T3. Khi R4-04
  được sửa (thêm mục báo cáo + acceptance), lựa chọn này đóng hoàn toàn.

## E. Ghi chú cho vòng sau (không phải finding của design — coordinator/parent sở hữu)

- **fixReport_3 có 2 điểm verify sai cần rút kinh nghiệm cho vòng sau:**
  (i) ":967 (atan2 heading)" — thực tế `:961` (R4-01); (ii) liệt kê `:924`
  như một chỗ gán `runKind = null` trong khi đó là guard không gán (R4-02).
  Cả hai đều là claim "đã đối chiếu trực tiếp" nhưng sai khi đọc lại code —
  vòng fix sau nên đối chiếu bằng `grep`/`awk` có in số dòng thay vì đọc
  theo trí nhớ vị trí dòng.
- **CYCLE-README.md chưa đồng bộ REQ mới** (đã nêu ở fixReport_1/2/3 +
  audit vòng 3 §D; designer không tự sửa — đúng thẩm quyền): hàng T1 liệt
  kê LH-01/05/06 nhưng chưa có LH-07; hàng T3 liệt kê LH-02/04/05 nhưng
  chưa có LH-06 và LH-07. Coordinator cập nhật trước khi trình Danny.
- **F-02 (phần gốc — defect hình học ở anchor nghỉ):** tam giác duy nhất của
  LDM—RDM (LDM—RDM—CAM) vẫn suy biến diện tích 0 ở trạng thái nghỉ. Việc
  loại bỏ hẳn defect vẫn thuộc tactics chat / Danny, không phải của design
  này.
- **Cổng áp dụng cho verdict:** task giao vòng này chốt bar PASS = 0 blocker,
  0 major, AND 0 open minor (đồng thời cổng cycle "0 Chặn" + định nghĩa
  done của instruction). Verdict dưới đây áp đúng bar đó.

## Kết luận vòng

- **Kết quả**: **FAIL** (theo bar 0 blocker + 0 major + 0 open minor)
- **Findings mở**: **6** (0 blocker, 1 major, 5 minor: R4-01..R4-06)
  - Đã đóng trong vòng này: 8/11 findings vòng 3 (R3-03, R3-04, R3-06,
    R3-07, R3-08, R3-09, R3-10, R3-11), 3 PARTIALLY FIXED (R3-01, R3-02,
    R3-05), 0 REOPENED.
  - Mới trong vòng này: 6 findings — 1 major (R4-02: spec `runLog` không
    đóng được entry cho run hết cap, `:924` không phải chỗ gán null) và
    5 minor (R4-01: trích dẫn `headingCurr` `:967` sai, thực tế `:961`;
    R4-03: head rule "điểm bóng tới" thiếu qualifier trước restart cùng
    tick; R4-04: cảnh báo hình học line phase không có hook báo cáo ở
    P4/§6.4; R4-05: giá trị khởi tạo cờ `triOtherEdgesActive` ở chu kỳ đầu
    + field `state`/`candidate` chưa định nghĩa; R4-06: claim "cùng nhãn
    khi B-18 đo xong" quên B-14).
  - Hồi quy: không vỡ (triangle 10 tam giác, matrix 25 hàng, B-01..B-23,
    seed set, `defPhaseClock` 8, `:1781` — xem §C).
- **T1 có đóng không? KHÔNG — chưa đóng theo cả hai bar.** Theo cổng cycle
  "0 Chặn" thì đạt (0 blocker), nhưng theo định nghĩa done của instruction
  (vòng audit cuối 0 finding mở) thì CHƯA đạt: vòng này còn 6 findings mở
  (1 major + 5 minor). Design chưa `green_bug_free`, chưa `☑ Done`.
- **Ghi chú cho vòng sau**: fix round 4 sửa 6 findings R4-01..R4-06 (đặc
  biệt R4-02 là major — hook đóng entry cho run hết cap; R4-03/R4-04/R4-05
  là những chỗ T2 sẽ phải đoán nếu không sửa — thời điểm đọc bóng trong
  tick, nơi báo cáo cảnh báo line phase, giá trị cờ chu kỳ đầu); audit
  vòng 5 verify từng fix trên file sửa + chạy lại kiểm bằng máy (grep
  trích dẫn code có in số dòng, parse triangle/matrix/BLANK).
