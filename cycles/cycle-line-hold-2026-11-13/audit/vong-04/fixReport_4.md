# Fix report vòng 4 — Design line-hold 4-2-3-1 (cycle-line-hold-2026-11-13)

- **Ngày**: 13/11/2026
- **Người sửa**: DESIGNER subagent (fix round 4)
- **Ứng với**: `audit/vong-04/audit_4.md` (QC độc lập vòng 4 — FAIL theo bar
  0 blocker + 0 major + 0 open minor: 8/11 findings vòng 3 CLOSED, 3
  PARTIALLY FIXED (R3-01, R3-02, R3-05), 6 findings mới R4-01..R4-06:
  1 major, 5 minor)
- **Phạm vi sửa**: `DESIGN-LINE-HOLD-4231.md` (1700 → 1793 dòng) +
  `LAP-10X-DESIGN.md` (vòng 20–22 + ghi chú sửa vòng 19 + chốt sau fix
  round 4). Không sửa spec tactics, không chạm engine code, không
  commit/push/deploy.
- **Instruction mirror đã đọc**: `~/workspace/instruction/` đồng bộ 2026-10-16
  (ghi theo C15).
- **Engine đối chiếu**: `engine/src/sim.ts` — mọi trích dẫn code dưới đây
  đều đọc trực tiếp bằng `awk` in số dòng (bài học từ 2 lần verify sai
  của fix round 3 — xem R4-01/R4-02), không đọc theo trí nhớ vị trí dòng.

## Chi tiết sửa

| Finding | Nguyên nhân gốc | Cách sửa | File đã đổi | Verify (lệnh / bằng chứng) | Trạng thái |
|---------|----------------|----------|-------------|-----------------------------|------------|
| R3-01 remainder (minor) | Hai sub-item còn mở sau fix round 3: (b) trích dẫn bearing sai số dòng; (c) spec `runLog` liệt kê `:924` như một chỗ gán `runKind = null` — không đóng được entry cho run hết cap | (b) Đóng qua R4-01 dưới đây (citation `:967` → `:961`). (c) Đóng qua R4-02 dưới đây (hook đóng riêng cho run hết cap, thay cho việc liệt kê `:924` như chỗ gán null) | `DESIGN-LINE-HOLD-4231.md` §6.1 kind `"run"` | Xem verify của R4-01 và R4-02 dưới đây — cả hai sub-item đều có bằng chứng đọc trực tiếp `sim.ts` | đã sửa |
| R3-02 remainder (minor) | Head rule "điểm bóng tới" và các gloss cho hai đáp án khác nhau ở cùng một tick vì engine dời bóng bằng restart cùng tick | Đóng qua R4-03 dưới đây (qualifier "tại thời điểm `flight` → null, TRƯỚC KHI restart cùng tick dời bóng" + điểm đúng theo thời điểm sự kiện) | `DESIGN-LINE-HOLD-4231.md` §6.1 kind `"ball"` | Xem verify của R4-03 dưới đây | đã sửa |
| R3-05 remainder (minor) | Mitigation "báo cáo cảnh báo hình học ở P4" không có chỗ đứng thật: §5.7-P4 không có field/format cho cảnh báo line phase; §6.4 không có acceptance item bắt T3 báo cáo | Đóng qua R4-04 dưới đây (§5.7-P4b định nghĩa field/format + §6.4 mục 9 bắt T3 báo cáo) | `DESIGN-LINE-HOLD-4231.md` §4.1, §4.4 bước 3, §5.7 (P4b), §6.1 `lineState`, §6.4 mục 9 | Xem verify của R4-04 dưới đây | đã sửa |
| R4-01 (minor) | Trích dẫn `headingCurr` sai số dòng: design ghi `sim.ts:967`, thực tế `:967` là `p.runStartX = p.x;`. **Ghi nhận: fixReport_3 ghi đã verify ":967 (atan2 heading)" là verify SAI** — đọc theo trí nhớ vị trí dòng thay vì đọc trực tiếp có in số dòng (cùng class lỗi với R4-02) | Sửa citation thành `sim.ts:961` + ghi rõ trong design `:967` là `p.runStartX = p.x;` để lần sau không nhầm lại. Nội dung quy ước bearing (0° = +x, CCW, atan2) không đổi — chỉ số dòng sai | `DESIGN-LINE-HOLD-4231.md` §6.1 kind `"run"` (:1491) | `awk 'NR==961\|\|NR==967' engine/src/sim.ts` → `:961: p.headingCurr = Math.atan2(ry, rx);`, `:967: p.runStartX = p.x;`; `grep -c "sim.ts:967" DESIGN` → 0; `grep -n "sim.ts:961" DESIGN` → 1 hit (:1491) | đã sửa |
| R4-02 (major) | Spec `runLog` không đóng được entry cho run hết cap — cách kết thúc thường gặp nhất của M1 (chạy đủ 10 m). `:924` là guard `if (p.runKind !== null && dist(...) < p.runCapM)`, không gán null; grep toàn `sim.ts` chỉ có 5 chỗ gán null. Khi hết cap, `runKind` giữ stale, entry rò rỉ, `issue()` lần sau append entry mới trong khi entry cũ còn mở — vi phạm chính quy tắc "tối đa 1 entry mở" của spec | **Hook đóng riêng cho run hết cap (không liệt kê `:924` như chỗ gán null nữa):** T2 chèn hook ngay sau khối guard `:924`, TRƯỚC khi code bên dưới (`:940+`) có thể gọi `issue()` phát run mới trong cùng lượt `currentRun`: nếu tại điểm đó `p.runKind !== null` VÀ `dist(p.x, p.y, p.runStartX, p.runStartY) >= p.runCapM` thì đóng entry đang mở với `endTick` = tick hiện tại, `endX/Y` = vị trí hiện tại, `endReason = "cap"`. Hook bắt đúng trường hợp guard rơi khỏi nhánh vì hết cap (trường hợp còn lại — `runKind` đã null do `:931/:934` trong guard, hoặc run tiếp tục và hàm đã `return` ở `:937` — không tới được hook). Mọi điểm đóng chỉ đóng khi còn entry mở (đóng lần hai là no-op) nên entry đã đóng ở hook cap không bị đóng lại ở điểm gán null sau đó | `DESIGN-LINE-HOLD-4231.md` §6.1 kind `"run"` (đoạn `runLog`, :1537-1562) | `grep -n "runKind = null" engine/src/sim.ts` → đúng 5 chỗ (`:859/:892/:931/:934/:2234`), không có `:924`; `awk 'NR==924' sim.ts` → guard, không gán; `awk 'NR==937' sim.ts` → `return { dirX: p.runDirX, dirY: p.runDirY };` (run tiếp tục thì return trước hook); `grep -n "Hook đóng riêng cho run hết cap" DESIGN` → :1537 | đã sửa |
| R4-03 (minor) | Head rule kind `"ball"` thiếu qualifier thời điểm trong tick: ghi bàn → `kickoff()` đặt bóng về giữa sân (55, 34); ra ngoài → `startRestart` đặt bóng về điểm restart; parry-behind → `takeCorner` dời bóng về góc. Đọc `ballX/ballY` cuối tick cho bàn thắng ra điểm giữa sân, lệch hàng chục mét so với gloss "điểm cắt vạch cầu môn" | Head rule nay ghi: vị trí bóng tại **THỜI ĐIỂM `flight` → null, TRƯỚC KHI restart cùng tick dời bóng**. Điểm đúng theo thời điểm sự kiện: ra ngoài → điểm clamp biên tại `advanceFlight`; GK bắt → vị trí GK tại tick bắt; vào lưới → điểm cắt vạch cầu môn; bóng lỏng → vị trí bóng dừng tại thời điểm `flight` → null. T2 đọc vị trí ngay khi `flight` → null trong `advanceFlight` / `resolvePassFlight` / `resolveShotFlight` — không đọc `ballX/ballY` cuối tick. Đồng thời sửa câu nói quá của fixReport_3 ("receiver/goal/GK theo cùng hàm"): receiver/goal/GK resolve ở hai hàm riêng `resolvePassFlight` / `resolveShotFlight` được `advanceFlight` gọi, không phải cùng một hàm (design không chứa câu này nên không cần sửa design — ghi nhận ở đây) | `DESIGN-LINE-HOLD-4231.md` §6.1 kind `"ball"` (:1458-1475) | `awk 'NR==1754\|\|NR==1755' sim.ts` → `ballX = cx; ballY = cy;` với `cx = PITCH_LENGTH / 2`, `cy = PITCH_WIDTH / 2` (:1729-1730) = (55, 34); `awk 'NR==5012\|\|NR==5013' sim.ts` → `startRestart` đặt bóng về điểm restart; `awk 'NR==3903\|\|NR==3904' sim.ts` → clamp biên trong `advanceFlight`; `grep -n "TRƯỚC KHI restart cùng tick" DESIGN` → :1458. **Hiệu đính số dòng của audit_4 (đọc trực tiếp, cùng class lỗi R4-01):** audit ghi kickoff ":1753-1754" — thực tế `:1753` là `possession = side`, gán bóng là **:1754-1755**; audit ghi clamp ":3905-3906" — thực tế `:3905-3906` là `passer`/`oppSide`, clamp là **:3903-3904**. Design nay trích đúng hai số này; QC vòng 5 dùng số đã hiệu đính | đã sửa |
| R4-04 (minor) | Mitigation của miễn R3-05 ("báo cáo cảnh báo ở P4") không có hook thật: §5.7-P4 chỉ định nghĩa triangle-break của line thường trực; §6.4 không có acceptance item nào bắt T3 báo cáo cảnh báo line phase | **Cho mitigation một chỗ đứng thật, hai đầu:** (1) §5.7 thêm **P4b — cảnh báo hình học của line phase/mirror đang KÍCH HOẠT**: mỗi chu kỳ `lineHoldTick` mà một line phase/mirror đang KÍCH HOẠT có MỌI tam giác topo suy biến (diện tích ≤ B-17 — cùng ngưỡng B-17), T3 ghi một cảnh báo với đủ field line + tick + phase + diện tích từng tam giác (đọc từ trace §4.4 bước 5); báo cáo nêu tổng số cảnh báo theo từng line + danh sách line/tick/phase (số lượng lớn thì danh sách đầy đủ trong phụ lục trace + tóm tắt theo line trong báo cáo chính). Cảnh báo KHÔNG đếm vào P4, nhưng KHÔNG được báo cáo là 0 khi có suy biến (vd build-up mà GK—LDM—LCB suy biến suốt phase phải cho P4b > 0 dù P4 = 0). (2) §6.4 thêm **mục 9** bắt T3 phải có mục cảnh báo này, với tiêu chí chấp nhận/không chấp nhận rõ (P4 = 0 mà trace cho thấy tam giác line phase suy biến + không có P4b = không đạt). Các chỗ §4.1/§4.4/§6.1 nói "báo cáo như cảnh báo ở P4" đổi thành "cảnh báo P4b (§5.7, bắt buộc ở §6.4 mục 9)" | `DESIGN-LINE-HOLD-4231.md` §4.1 (:727, :755), §4.4 bước 3 (:873), §5.7 P4b (:1211-1227), §6.1 `lineState` (:1372-1373), §6.4 mục 9 (:1688-1694) | `grep -c "P4b" DESIGN` → 10; `grep -n "P4b" DESIGN` → §4.1 ×2, §4.4 ×1, §5.7 ×3, §6.1 ×1, §6.4 ×3; `grep -n "§6.4 mục 9" DESIGN` → 5 hit (mọi chỗ viện dẫn đều trỏ đúng mục mới) | đã sửa |
| R4-05 (minor) | Giá trị khởi tạo của `triOtherEdgesActive` ở chu kỳ `lineHoldTick` ĐẦU TIÊN không định nghĩa, và không rõ cờ đọc từ field `state` hay `candidate` trong `byLine`. Mặc định false sẽ deadlock toàn bộ cơ chế hình học ở NGẮT-đứt (chu kỳ đầu toàn ứng viên NGẮT, trạng thái lưu sau đó toàn N, cờ sau cũng false) | **Định nghĩa khởi tạo + field đọc, đặt ở §4.4 bước 3 (nguồn normative) + pointer ở §6.1:** (1) Chu kỳ đầu tiên (`lineHold.byLine` còn rỗng) cờ mặc định là **true** — lý do: không có bằng chứng cạnh nào đã đứt thì không được kết luận đứt; cờ false mặc định gây deadlock NGẮT-đứt vĩnh viễn như audit phân tích; cờ true thì chu kỳ đầu chạy bình thường và điều kiện diện tích (> B-17) vẫn bắt được tam giác suy biến ngay từ chu kỳ đầu (diện tích ≤ B-17 vẫn không tính là đang hoạt động dù cờ true). (2) Cờ đọc từ field **`state`** của entry đã lưu — KHÔNG đọc `candidate`: `candidate` là trạng thái ứng viên đang chờ hysteresis (chưa chính thức), còn "cạnh đang hoạt động" phải là trạng thái chính thức đã chốt của chu kỳ trước. Line không có entry đã lưu (chỉ xảy ra ở chu kỳ đầu) được coi như `state` đang hoạt động, tức cờ true | `DESIGN-LINE-HOLD-4231.md` §4.4 bước 3 (:852-870), §6.1 `lineState` (:1365-1366) + `geom` (:1412-1414) | Đọc §4.4 bước 3 sau sửa — đủ khởi tạo true + lý do deadlock + field `state` vs `candidate`; `grep -n "cờ = true ở chu kỳ đầu" DESIGN` → 2 hit (pointer §6.1 ×2); `grep -n "R4-05" DESIGN` → 3 hit (§4.4 + §6.1 ×2). Không đặt số mới, không thêm BLANK mới — đây là luật khởi tạo, không phải ngưỡng đo | đã sửa |
| R4-06 (minor) | Claim "hai người đo cùng một trace sẽ cho cùng một nhãn khi B-18 được đo xong" (§2A.1) vẫn SAI — `v_exp` còn là BLANK B-14. Hai measurer đã có B-18 nhưng dùng `v_exp` đoán khác nhau vẫn phân loại khác nhau; câu "không còn bậc tự do nào … ngoài chính ba ngưỡng B-18" khẳng định sai bậc tự do B-14 | Sửa claim thành điều kiện đúng: cùng một nhãn **khi B-14 VÀ B-18 được đo xong**; "không còn bậc tự do nào … ngoài v_exp (B-14) và chính ba ngưỡng B-18" + ghi chú sửa nêu rõ vì sao bản cũ sai. Không đổi luật phân loại, cửa sổ 6 tick, hay định nghĩa B-14/B-18 — chỉ sửa claim | `DESIGN-LINE-HOLD-4231.md` §2A.1 (:331-340) | `grep -n "B-14 VÀ B-18" DESIGN` → :333; `grep -n "B-18 được đo xong" DESIGN` → 0 hit ngoài câu trích lịch sử trong chính ghi chú sửa (:338, ghi rõ là bản cũ sai); đọc §2A.1 sau sửa — claim khớp đoạn "Thứ hạng độ lớn" ngay dưới (thừa nhận B-14 chưa đo được số tuyệt đối) | đã sửa |

## Kiểm hồi quy (không mở lại finding vòng 1–3)

- **Trích dẫn code cũ còn đúng:** `grep -c "sim.ts:967" DESIGN` → 0 (chỉ còn
  trong ghi chú sửa R4-01 nêu rõ `:967` là `p.runStartX`); `anchorFor`
  `:230`, `carrier` `:502`, `issue()` `:942` + gán `runKind` `:970`,
  `PITCH_LENGTH/WIDTH` `:165-166`, `anticipationContext` `:1781` không bị
  rework chạm tới.
- **Triangle / ma trận / BLANK:** rework không chạm §1.3, §3.8, §7.1 —
  `grep -c "B-21\|B-22\|B-23"` → 13 (dòng nhắc, không đổi); `grep -c "CHO
  MỖI ĐỘI"` → 1 (§6.4 mục 4, không đổi); B-01..B-23 không thêm/bớt, không
  có số bịa mới (các số mới trong rework đều là số đã có trong engine:
  `:924/:931/:934/:937/:940+`, `:961/:967`, `:1754-1755`, `:3903-3904`,
  `:5012-5013`, hoặc quy ước định nghĩa — khởi tạo cờ true, field `state`,
  format P4b).
- **Các finding vòng 3 đã CLOSED (R3-03, R3-04, R3-06, R3-07, R3-08,
  R3-09, R3-10, R3-11):** không section nào của chúng bị sửa ngược —
  R3-04 chỉ chặt thêm khởi tạo/field đọc (R4-05), R3-08 chỉ sửa claim
  (R4-06), R3-05 chỉ thêm hook báo cáo (R4-04); công thức kéo, cửa sổ P1,
  B-21/B-22/B-23, bao phủ "CHO MỖI ĐỘI" giữ nguyên.
- **Bài học verify (ghi cho vòng sau):** fix round 3 có 2 claim "đã đối
  chiếu trực tiếp" nhưng sai số dòng (":967 atan2", ":924 gán null") —
  vòng này mọi trích dẫn code đều đọc bằng `awk`/`grep` có in số dòng
  (xem cột Verify từng hàng). Trong lúc verify còn phát hiện audit_4
  cũng lệch 1–2 dòng ở 2 trích dẫn (kickoff :1753-1754 → :1754-1755;
  clamp :3905-3906 → :3903-3904) — đã hiệu đính trong design + ghi ở
  hàng R4-03; QC vòng 5 dùng số đã hiệu đính, không dùng số audit cũ.

## Chưa sửa được
- **Không có finding R4 nào chưa sửa.** 3 phần còn lại của vòng 3 (R3-01,
  R3-02, R3-05) + 6 findings mới R4-01..R4-06 đều đã sửa trong fix round 4.
- **Còn mở ngoài phạm vi fix round (không phải finding vòng 4): F-02 (phần
  gốc — defect hình học ở anchor nghỉ):** tam giác duy nhất của LDM—RDM
  (LDM—RDM—CAM) vẫn suy biến diện tích 0 ở trạng thái nghỉ — việc loại bỏ
  hẳn defect vẫn thuộc tactics chat / Danny, không phải của design này
  (đã ghi từ fixReport_1/2/3 + audit vòng 4 §D).

## Đề nghị cho audit_5
- Verify từng fix trên file sửa, finding by finding (R3-01/R3-02/R3-05 phần
  còn lại + R4-01..R4-06), theo cùng phương pháp audit vòng 4: grep các
  chuỗi đã sửa (`sim.ts:967` → 0; `P4b`; `B-14 VÀ B-18`; `Hook đóng riêng`;
  `TRƯỚC KHI restart cùng tick`; `cờ = true ở chu kỳ đầu`) + đọc trực
  tiếp `sim.ts` bằng `awk` có in số dòng cho mọi trích dẫn mới
  (`:924` guard, `:931/:934/:937`, `:961/:967`, `:1754-1755`,
  `:3903-3904`, `:5012-5013`, `:3938/:3992`).
- Verify R4-02: hook cap có bắt đúng trường hợp duy nhất rơi khỏi guard vì
  hết cap không (runKind đã null do `:931/:934` hoặc `return` ở `:937`
  thì không tới hook); kiểm chứng "đóng lần hai là no-op" không làm mất
  entry của run kế tiếp (entry mới append sau hook đóng thì có `startTick`
  khác).
- Verify R4-04: P4b có đủ field/format để T3 báo cáo không (line + tick +
  phase + diện tích từng tam giác); §6.4 mục 9 có bắt được trường hợp
  "P4 = 0 nhưng tam giác line phase suy biến" không.
- Verify R4-05: cờ true mặc định ở chu kỳ đầu có gây ra NGẮT-đứt bị bỏ sót
  không (tam giác suy biến diện tích ≤ B-17 vẫn không hoạt động dù cờ
  true — kiểm luật (b) của `lineState()`); field `state` vs `candidate`
  có khớp định nghĩa hysteresis §4.3 không.
- Kiểm hồi quy: ma trận 25 hàng, bảng diện tích 10 tam giác duy nhất,
  BLANK B-01..B-23 đủ mặt trong §7.1, `defPhaseClock` 8 occurrence,
  `anticipationContext` `:1781`.
- LAP-10X: verify vòng 20–22 + ghi chú sửa vòng 19 + chốt sau fix round 4
  KHÔNG chứa claim "0 finding mở từ audit vòng 4".

## Follow-up cho coordinator (KHÔNG thuộc fix round — parent/coordinator sở hữu)
- **CYCLE-README.md — T1/T3 row** vẫn chưa đồng bộ REQ-LH-06/07 (đã nêu ở
  fixReport_1/2/3 + audit vòng 4 §E; designer không tự sửa — đúng thẩm quyền).
- **F-02 (phần gốc)** vẫn mở theo thẩm quyền tactics/Danny (xem "Chưa sửa
  được").

---

## ERRATA (ghi chú sửa, thêm 13/11/2026 — fix round 5, theo audit vòng 5 §E; KHÔNG sửa nội dung cũ ở trên)

- Hàng R4-06, cột Verify, ghi "`grep -n \"B-18 được đo xong\" DESIGN` → 0 hit
  ngoài câu trích lịch sử trong chính ghi chú sửa (:338, ghi rõ là bản cũ
  sai)" là **ghi số chưa chính xác**: cụm "B-18 được đo xong" bị ngắt dòng
  trong DESIGN — dòng :337 kết bằng `...bản cũ chỉ ghi "khi B-18 được` và
  dòng :338 bắt đầu bằng `đo xong" và ...` — nên grep nguyên cụm cho **0 hit
  tổng cộng**, không phải "0 + 1 hit ở :338". (Kiểm lại 13/11/2026:
  `grep -c "B-18 được đo xong" DESIGN` → 0; `grep -n "B-18 được"` → :333
  và :337.)
- Kết luận thực chất của hàng R4-06 **vẫn đúng**: không còn câu khẳng định
  live nào "khi B-18 được đo xong" — lần duy nhất cụm này xuất hiện là
  trong ghi chú sửa §2A.1, trích lại bản cũ trong ngoặc kép. Chỉ con số
  verify (cách đếm hit) là sai, không phải nội dung sửa.
- Bài học (lần 4 cùng họ lỗi tuyên bố/verify — xem ghi chú sửa vòng 13,
  vòng 14–16, vòng 19): verify bằng grep trên cụm dài phải kiểm cả trường
  hợp cụm bị ngắt dòng (grep từng mảnh, hoặc `tr '\n' ' '` trước khi grep).
