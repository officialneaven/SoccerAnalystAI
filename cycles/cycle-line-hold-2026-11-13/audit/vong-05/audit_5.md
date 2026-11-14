# Audit vòng 5 — Design line-hold 4-2-3-1, fix round 4 (cycle-line-hold-2026-11-13)

- **Ngày**: 13/11/2026
- **Người audit**: QC độc lập (subagent riêng, không viết design, không viết fix)
- **ref**: `CYCLE-README.md` (REQ-LH-01..LH-07; cổng T1 "independent QC PASS
  (0 Chặn)") + `SHAPE-LINES-4-2-1-3.md` §1–§2 (21-line law + phase
  deformations, READ-ONLY) + `MAU-AUDIT-VONG.md` (template) +
  `engine/src/sim.ts` / `engine/src/gk.ts` / `engine/src/offball.ts` /
  `engine/measure-goals-seeds.ts` (đối chiếu mọi trích dẫn code) +
  instruction mirror 2026-10-16 (C15)
- **Phạm vi**: toàn bộ `DESIGN-LINE-HOLD-4231.md` sửa sau fix round 4 (1793 dòng)
  + `LAP-10X-DESIGN.md` (vòng 20–22 + "GHI CHÚ SỬA VÒNG 19" + chốt sau
  fix round 4) — verify từng claim của fixReport_4, finding by finding
  (R3-01/R3-02/R3-05 phần còn lại + R4-01..R4-06), kiểm hồi quy những gì
  vòng 1–4 đã thấy đúng, và tìm finding mới trong phần rework (§2A.1,
  §4.1, §4.4 bước 3, §5.7-P4b, §6.1 kind `"ball"`/`"run"`, §6.4 mục 9).
- **Vòng trước**: `audit/vong-04/audit_4.md` (FAIL theo bar 0 blocker + 0 major
  + 0 open minor: 8/11 findings vòng 3 CLOSED, 3 PARTIALLY FIXED (R3-01,
  R3-02, R3-05), 6 findings mới R4-01..R4-06: 1 major, 5 minor) +
  `audit/vong-04/fixReport_4.md` (fix round 4, designer).
- **Bar áp cho verdict vòng này (theo task giao)**: PASS = 0 blocker, 0 major,
  AND 0 open minor findings — tức đồng thời thỏa (i) cổng cycle "0 Chặn" và
  (ii) định nghĩa done của instruction (vòng audit cuối 0 finding mở).
  Bar này CHẶT HƠN bar audit vòng 3 chỉ áp ("0 Chặn").

## Phương pháp (độc lập, không tin claim của designer hay của fix report)

- Grep: mọi chuỗi fixReport_4 claim đã sửa (`sim.ts:967`, `sim.ts:961`,
  `P4b`, `§6.4 mục 9`, `B-14 VÀ B-18`, `TRƯỚC KHI restart cùng tick`,
  `cờ = true ở chu kỳ đầu`, `Hook đóng riêng`, `1754-1755`, `3903-3904`,
  `3938`, `3992`, `6 tick đầu`, `điểm bóng dừng`, `0 finding mở từ audit
  vòng 4`).
- Code: đọc trực tiếp bằng `awk` có in số dòng — `sim.ts` (guard cap
  `:924`, các điểm gán `runKind = null` `:859/:892/:931/:934/:2234`,
  `return` `:937`, `issue()` `:942` + gán `runKind` `:970`,
  `headingCurr = atan2` `:961`, `runStartX` `:967`, `kickoff` `:1725+` +
  gán bóng `:1754-1755`, `anticipationContext` `:1781`, `advanceFlight`
  `:3883+` + clamp `:3903-3904` + `flight = null` `:3914/:3951/:3974`,
  `resolvePassFlight` `:3997+` + `flight = null` `:4000`,
  `resolveShotFlight` `:4119+` + `flight = null` `:4122` + `kickoff`
  `:4164/:4231`, `gkCatchSave` `:4863+` + gán bóng về GK `:4869-4870`,
  `startRestart` `:4996+` + `:5012-5013`, `PITCH_LENGTH/WIDTH`
  `:165-166`, `anchorFor` `:230`, `carrier` `:502`), `gk.ts`
  (`gkReachM`, reach ~1.3–3.9 m, fixture GKs 3.26 m), `offball.ts:14-15`
  (cap run 10 m / 3 m), `measure-goals-seeds.ts:12` (10 seed).
- Python: parse bảng diện tích §1.3 (10 tam giác duy nhất), parse ma trận
  §3.8 (25 hàng), đếm B-01..B-23 trong §7.1.

## A. Verify fix round 4 — từng finding R3-01/R3-02/R3-05 (phần còn lại) + R4-01..R4-06

| ID | Fix claim (fixReport_4) | Verify độc lập | Trạng thái |
|----|------------------------|----------------|------------|
| R3-01 remainder (minor) | (b) Đóng qua R4-01 (citation `:967` → `:961`). (c) Đóng qua R4-02 (hook đóng riêng cho run hết cap, thay cho việc liệt kê `:924` như chỗ gán null) | Cả hai sub-item đều có bằng chứng đọc trực tiếp `sim.ts` (xem R4-01, R4-02 dưới đây). Không còn chỗ nào liệt kê `:924` như chỗ gán null — grep `:924` trong DESIGN chỉ còn 1 đoạn giải thích ở §6.1 (:1538-1546) nêu rõ `:924` là guard, không gán null. | **CLOSED** |
| R3-02 remainder (minor) | Đóng qua R4-03 (qualifier "tại thời điểm `flight` → null, TRƯỚC KHI restart cùng tick dời bóng" + điểm đúng theo thời điểm sự kiện) | Qualifier + 4 điểm sự kiện đều có mặt ở §6.1 kind `"ball"` (:1458-1479); trích dẫn kickoff/clamp đã hiệu đính đúng (`:1754-1755`, `:3903-3904` — xem R4-03). | **CLOSED** |
| R3-05 remainder (minor) | Đóng qua R4-04 (§5.7-P4b định nghĩa field/format + §6.4 mục 9 bắt T3 báo cáo) | P4b + mục 9 đều có mặt, đủ field + tiêu chí chấp nhận/không chấp nhận (xem R4-04). Mọi chỗ viện dẫn "báo cáo cảnh báo ở P4" cũ đều đã đổi thành "cảnh báo P4b" — grep `cảnh báo ở P4` còn 0 hit ngoài câu ghi chú lịch sử ở §4.1 (:728, ghi rõ là bản cũ). | **CLOSED** |
| R4-01 (minor) | Citation `headingCurr` `:967` → `:961` + ghi rõ `:967` là `p.runStartX = p.x;` | ĐÚNG. `awk 'NR==961\|\|NR==967' sim.ts` → `:961: p.headingCurr = Math.atan2(ry, rx);`, `:967: p.runStartX = p.x;` (đọc trực tiếp, khớp fixReport). `grep -c "sim.ts:967" DESIGN` → 0; `grep -n "sim.ts:961"` → 1 hit (:1491); `:967` còn đúng 1 lần nhắc trong DESIGN (:1492, câu ghi chú nêu rõ đó là `runStartX`, không phải `headingCurr`). Nội dung quy ước bearing không đổi. | **CLOSED** |
| R4-02 (major) | Hook đóng riêng cho run hết cap: T2 chèn hook ngay sau khối guard `:924`, TRƯỚC khi code bên dưới (`:940+`) có thể gọi `issue()` phát run mới trong cùng lượt `currentRun`; điều kiện `runKind !== null` VÀ `dist >= runCapM`; `endReason = "cap"`; đóng lần hai là no-op | ĐÚNG VÀ ĐỦ — kiểm bằng đọc trực tiếp `sim.ts:920-942`: (i) `grep -n "runKind = null"` toàn file → đúng 5 chỗ (`:859/:892/:931/:934/:2234`), không có `:924` ✓; (ii) `:924` là guard `if (p.runKind !== null && dist(...) < p.runCapM)` ✓, khối guard đóng ở `:939`, `return` tiếp tục run ở `:937` ✓ — hook đặt sau `:939` nên chỉ tới được khi guard rơi khỏi nhánh vì hết cap (run tiếp tục đã `return` ở `:937`; `runKind` đã null do `:931/:934` thì điều kiện hook sai → no-op) ✓; (iii) `issue` chỉ được định nghĩa ở `:942` và mọi lần gán `runKind` mới (`:970`) đều qua `issue()` — hook trước `:940` nên đóng-trước-phát-mới trong cùng lượt `currentRun` được đảm bảo theo thứ tự code, không phụ thuộc giả định nào khác ✓; (iv) "đóng lần hai là no-op" bao được trường hợp `runKind` giữ stale sau cap rồi bị gán null ở `:892`/`:2234` ở tick sau (entry đã đóng ở hook cap không bị đóng lại) ✓; (v) trường hợp carrier null giữa run cũng đã có điểm đóng `:891-892` (invalidation `runCarrier !== carrier` nulls `runKind`) nên hook không cần bao trường hợp đó ✓. Không còn chỗ nào trong spec liệt kê `:924` như điểm gán null. | **CLOSED** |
| R4-03 (minor) | Head rule kind `"ball"` nay ghi vị trí bóng tại THỜI ĐIỂM `flight` → null, TRƯỚC KHI restart cùng tick dời bóng; điểm đúng theo thời điểm sự kiện (clamp biên / vị trí GK / điểm cắt vạch cầu môn / vị trí dừng); T2 đọc ngay khi `flight` → null, không đọc cuối tick; sửa câu nói quá "receiver/goal/GK theo cùng hàm" | ĐÚNG PHẦN LỚN — qualifier có mặt ở :1458 ("tại THỜI ĐIỂM `flight` → null, TRƯỚC KHI restart cùng tick dời bóng") ✓; 4 điểm sự kiện đều có mặt ✓; `grep "TRƯỚC KHI restart cùng tick"` → :1458 ✓. Hiệu đính số dòng của audit_4 ĐÚNG: `awk` trực tiếp → kickoff gán bóng `:1754-1755` (`ballX = cx; ballY = cy;`, `cx = PITCH_LENGTH / 2`, `cy = PITCH_WIDTH / 2` tại `:1729-1730` = (55, 34); `:1753` là `possession = side`) ✓; clamp biên `:3903-3904` (`:3905-3906` là `passer`/`oppSide`) ✓; `startRestart` đặt bóng về điểm restart `:5012-5013` ✓; design không còn trích dẫn cũ `:1753-1754` / `:3905-3906` (grep → 0) ✓. Thứ tự code khớp luật đọc: ra ngoài — clamp `:3903-3904` → `flight = null` `:3914` → restart (`takeThrowIn`/`takeGoalKick`/`takeCorner`) dời bóng sau đó, nên đọc tại `flight` → null ra đúng điểm clamp ✓; vào lưới — clamp `:3990-3991` → `resolveShotFlight` `:3992`, `flight = null` `:4122` trước `kickoff` `:4164/:4231`, nên đọc tại `flight` → null ra đúng điểm cắt vạch cầu môn (x đã clamp về 0/110) ✓; receiver — `ballX/ballY = target` tại `:4074-4075` trong `resolvePassFlight` ✓. Câu nói quá đã sửa: design ghi "receiver/goal/GK resolve ở hai hàm riêng được `advanceFlight` gọi (`:3938`, `:3992`)" — đọc trực tiếp: `:3938` gọi `resolvePassFlight`, `:3992` gọi `resolveShotFlight` ✓. NHƯNG: trường hợp thủ môn bắt gọn còn một điểm chưa khớp giữa head rule và gloss — xem finding mới R5-01 (đây là điểm mới, hẹp hơn R4-03: R4-03 yêu cầu qualifier + điểm sự kiện — đã đủ; R5-01 là mâu thuẫn tọa độ còn lại trong đúng trường hợp GK bắt). | **CLOSED** (với 1 finding mới R5-01 cho trường hợp GK bắt) |
| R4-04 (minor) | Cho mitigation một chỗ đứng thật, hai đầu: (1) §5.7 thêm P4b — cảnh báo hình học line phase/mirror đang KÍCH HOẠT (line + tick + phase + diện tích từng tam giác, ngưỡng ≤ B-17, không đếm vào P4, không được báo 0 khi có suy biến); (2) §6.4 thêm mục 9 bắt T3 báo cáo P4b + tiêu chí chấp nhận/không chấp nhận; mọi chỗ "báo cáo ở P4" đổi thành "cảnh báo P4b" | ĐÚNG. `grep -c "P4b" DESIGN` → 10, phân bố đúng như fixReport claim (§4.1 ×2, §4.4 ×1, §5.7 ×3, §6.1 ×1, §6.4 ×3) ✓; `grep -n "§6.4 mục 9"` → 5 hit, mọi chỗ viện dẫn đều trỏ đúng mục mới ✓; P4b ở §5.7 (:1211-1227) đủ field (line + tick + phase + diện tích từng tam giác, đọc từ trace §4.4 bước 5), ngưỡng suy biến ≤ B-17 (cùng ngưỡng luật hình học, bù đúng với `area > B-17` của `lineState()`), quy tắc báo cáo (tổng theo line + danh sách đầy đủ, phụ lục khi nhiều), và câu chặn "build-up mà tam giác GK—LDM—LCB suy biến suốt phase phải cho P4b > 0 dù P4 = 0" ✓; §6.4 mục 9 (:1688-1694) đủ tiêu chí hai phía (chấp nhận = mục có mặt đủ field cho mọi lần suy biến trong lúc KÍCH HOẠT; không chấp nhận = P4 = 0 mà không nêu P4b nào trong khi trace cho thấy tam giác line phase suy biến) ✓; §4.1 (:727, :755), §4.4 bước 3 (:873), §6.1 `lineState` (:1372-1373) đều viết "cảnh báo P4b (§5.7, bắt buộc ở §6.4 mục 9)" ✓. | **CLOSED** |
| R4-05 (minor) | Định nghĩa khởi tạo + field đọc: chu kỳ đầu cờ mặc định **true** (lý do: không bằng chứng đứt thì không kết luận đứt; false gây deadlock NGẮT-đứt); cờ đọc từ field **`state`**, không đọc `candidate`; line không có entry đã lưu coi như `state` đang hoạt động | ĐÚNG. §4.4 bước 3 (:852-870, nguồn normative) ghi đủ: cờ mặc định **true** ở chu kỳ đầu + lý do deadlock (chu kỳ đầu toàn ứng viên NGẮT → trạng thái lưu sau đó toàn N → cờ sau cũng false, kẹt vĩnh viễn) + điều kiện diện tích (> B-17) vẫn bắt được tam giác suy biến ngay từ chu kỳ đầu dù cờ true ✓; field đọc là `state` của entry đã lưu trong `lineHold.byLine`, KHÔNG lấy `candidate` (candidate là ứng viên chờ hysteresis, chưa chính thức) ✓; line không có entry đã lưu (chỉ ở chu kỳ đầu) coi như `state` đang hoạt động, tức cờ true ✓. Pointer ở §6.1 `lineState` (:1365-1366) + `geom` (:1412-1414) đều ghi đúng "cờ = true ở chu kỳ đầu; đọc field `state`, không đọc `candidate`" — `grep -n "cờ = true ở chu kỳ đầu"` → 2 hit (đúng 2 pointer §6.1 như fixReport claim) ✓. Không đặt số mới, không thêm BLANK mới ✓. | **CLOSED** |
| R4-06 (minor) | Claim thành "khi B-14 VÀ B-18 được đo xong"; "không còn bậc tự do nào … ngoài v_exp (B-14) và chính ba ngưỡng B-18"; ghi chú sửa nêu rõ vì sao bản cũ sai | ĐÚNG. §2A.1 (:331-340, đọc trực tiếp): "hai người đo cùng một trace sẽ cho cùng một nhãn khi B-14 VÀ B-18 được đo xong" (:333) ✓; "không còn bậc tự do nào để hai measurer phân loại khác nhau ngoài v_exp (B-14: vector kỳ vọng — hướng + độ lớn) và chính ba ngưỡng B-18" ✓; ghi chú sửa nêu rõ bản cũ chỉ ghi "khi B-18 được đo xong" là sai vì hai measurer đã có B-18 nhưng dùng `v_exp` đoán khác nhau vẫn phân loại khác nhau ✓; claim nay khớp đoạn "Thứ hạng độ lớn" ngay dưới (thừa nhận B-14 chưa đo được số tuyệt đối) ✓; không còn câu khẳng định "khi B-18 được đo xong" nào ở dạng live (grep cụm này → 0 hit cho câu khẳng định — lần duy nhất xuất hiện là trong chính ghi chú sửa, trích lại bản cũ trong ngoặc kép, xem ghi chú §E về cách grep bị ngắt dòng). | **CLOSED** |

**Tổng kết phần A: 3/3 phần còn lại của vòng 3 CLOSED (R3-01, R3-02, R3-05),
6/6 findings vòng 4 CLOSED (R4-01..R4-06, gồm 1 major R4-02), 0 REOPENED.**

## B. Findings mới (rework vòng 4 đưa vào hoặc vòng 1–4 bỏ sót)

| ID | Mô tả | ref yêu cầu | Thực tế | Mức độ | Bằng chứng |
|----|-------|-------------|---------|--------|------------|
| R5-01 | Luật "điểm bóng tới" kind `"ball"`: head rule (b) và gloss cho hai tọa độ khác nhau trong đúng trường hợp thủ môn bắt gọn. Head rule (b) định nghĩa "vị trí bóng (`ballX`, `ballY`) tại THỜI ĐIỂM `flight` → null" — nhưng trong `resolveShotFlight`, tại `flight` → null (`sim.ts:4122`) thì `ballX/ballY` vẫn là điểm đích đã clamp (`:3990-3991` trong `advanceFlight`), còn thủ môn đang ở `(gk.x, gk.y)`, cách điểm đích một khoảng `gkDist`. Gloss cùng section lại ghi "thủ môn bắt gọn → vị trí thủ môn tại tick bắt". Bóng chỉ về tới vị trí thủ môn SAU ĐÓ, trong `gkCatchSave` (`:4869-4870`: `ballX = gk.x; ballY = gk.y;`) — tức sau thời điểm head rule quy định đọc. Hai cách đọc cho hai đáp án lệch nhau đúng `gkDist`: reach thủ môn theo `gk.ts` (`gkReachM`) là ~1.3–3.9 m (hai GK của fixture đều 3.26 m), và save vẫn có thể xảy ra ngoài reach với xác suất giảm (`beyond = max(0, gkDist − reachM)`), nên lệch có thể vượt 3.26 m. B-16 (ngưỡng "đoán đúng") còn BLANK nên không thể viện dung sai. Design cũng không nói GK bắt có tính là "receiver nhận" theo (a) (carrier mới = GK — đọc đó cho ra vị trí GK, khớp gloss) hay rơi vào (b) (đọc đó cho ra điểm đích đã clamp) — T2 phải đoán. Câu "head rule nay khớp chúng" (§6.1 kind `"ball"`) vì vậy là SAI ở đúng trường hợp này: với GK bắt, head rule đọc theo biến (`ballX/ballY` tại `flight` → null) không khớp gloss (vị trí GK). Cần một câu chốt: GK bắt gọn là trường hợp (a) — receiver = GK, điểm = vị trí GK tại tick bắt — hoặc ngược lại, điểm = điểm đích đã clamp đọc tại `flight` → null; bỏ câu còn lại. Cùng một điểm chưa chốt áp cho penalty được GK cứu (chung đường `flight` → null ở `:4122` rồi `resolvePenaltyFlight`). Các trường hợp khác đã kiểm và KHÔNG mâu thuẫn: ra ngoài (clamp `:3903-3904` → null `:3914`), vào lưới (clamp `:3990-3991` → null `:4122`, x đã clamp về 0/110 = điểm cắt vạch cầu môn), bóng lỏng/parry/block (vị trí bóng tại `flight` → null = vị trí dừng, không có gloss nào cho tọa độ khác) | Luật matching phải cho một đáp án duy nhất cho cùng một trace (R3-01/R3-02; R4-03 đã sửa mâu thuẫn thời điểm, còn lại mâu thuẫn tọa độ này trong 1 trường hợp con); mọi điểm đo phải đọc được từ trace mà không cần đoán | §6.1 kind `"ball"` (:1458-1479): head rule (b) "vị trí bóng tại THỜI ĐIỂM `flight` → null" vs gloss "thủ môn bắt gọn → vị trí thủ môn tại tick bắt" vs câu "head rule nay khớp chúng"; `sim.ts:3990-3991` (clamp), `:4122` (`flight = null`), `:4869-4870` (bóng về vị trí GK, sau `flight` → null), `gk.ts` reach ~1.3–3.9 m | minor | DESIGN §6.1 kind `"ball"`; `sim.ts:3990-3991, 4122, 4863-4870`; `gk.ts` `gkReachM` |

**Tổng findings mới: 1 (0 blocker, 0 major, 1 minor: R5-01).**

## C. Kiểm hồi quy (những gì vòng 1–4 đã thấy đúng — kiểm lại sau rework)

- **Triangle (topo + hình học):** parse bảng §1.3 bằng Python: **10 tam giác
  duy nhất**, diện tích khớp tính toán từ anchor thật từng số (152/116/228/
  165/165/297/143/467/453/0), nhỏ nhất > 0 là 116; defect LDM—RDM—CAM = 0
  vẫn ghi rõ, không bị sửa lặng. Degrees + neighbour chung từng line khớp
  audit vòng 4. ✓ Không vỡ.
- **Ma trận §3.8:** parse riêng section §3.8 → **25 hàng dữ liệu** (21 thường
  trực + 2 phase + 2 mirror), không đổi so với vòng 4. ✓ Không vỡ.
- **§1.2 graph:** 21 line duy nhất, khớp spec §1 (19 + LDM—LW/RDM—RW).
  Đối chiếu `SHAPE-LINES-4-2-1-3.md` §1–§2 đã đọc lại: luật 21 line +
  biến dạng phase của design vẫn là chuyển nguyên topology từ spec, chỉ đổi
  nhãn slot cho 4-2-3-1; không có line nào thêm/bớt trong rework vòng 4. ✓
- **Fixture anchors / §2A model / P1 reuse:** rework vòng 4 không chạm §1.1,
  §2A.0–§2A.6, §2A.3 reuse table (`perception.ts`, `anticipation` `:1776`,
  `anticipationContext` `:1781`, `updateAnticipation` `:824`,
  `buildAnticipationStore` `:871`, `scorePassTargets` `:3121`). ✓ Không vỡ.
- **Trích dẫn code (re-verify bằng đọc trực tiếp):** `anticipationContext`
  `:1781` ✓ (3 hit; `:1779` chỉ còn 1 hit là câu ghi chú bản cũ trong §10);
  `PITCH_LENGTH/WIDTH` `:165-166` ✓; `anchorFor` `:230` ✓; `carrier`
  `:502` ✓; `issue()` `:942` + gán `runKind` `:970` ✓; `microDecide`
  `:2096` + stagger `:2099` + `step` `:2209` không đổi; `phaseAt` `:1629`,
  `lastPossessionTick` `:4824`, `adjustedAnchor` `:763`,
  `perceivedMate` `:605`, `intentTarget` `:2056`, `lineShift` `:2041`,
  `refreshTeamRoles` `:5175`, `run()` `:5191` không đổi; seed set
  `measure-goals-seeds.ts:12` đúng `[42, 1, 2, 3, 4, 5, 6, 7, 8, 9]` ✓
  khớp §6.4 mục 6 (ghi trong DESIGN :1669-1670, ngắt dòng giữa list);
  `defPhaseClock` vẫn 8 occurrence ✓; `RUN_CAP_M1_M/M2_M` 10 m / 3 m
  (`offball.ts:14-15`) ✓; `grep "6 tick đầu"` → 0 ✓;
  `grep "điểm bóng dừng"` → 1 hit duy nhất là câu meta "không còn 'điểm
  bóng dừng' mơ hồ" (:1479) ✓; `grep "CHO MỖI ĐỘI"` → 1 (§6.4 mục 4) ✓;
  §6.4 đủ mục 1–9 ✓. **Ngoại lệ duy nhất: R5-01 (GK bắt — xem §B).**
- **BLANK discipline:** B-01..B-23 đủ mặt trong §7.1 (23 ID, parse bằng
  máy). Quét số mới trong phần rework: 0 số đo bịa thêm — các số mới đều là
  (a) số đã có trong engine (`:924/:931/:934/:937/:940+`, `:961/:967`,
  `:1754-1755`, `:3903-3904`, `:5012-5013`, `:3938/:3992`, reach GK
  ~1.3–3.9 m là số PROVISIONAL đã có trong `gk.ts`, không phải ngưỡng mới
  của design), (b) quy ước định nghĩa (khởi tạo cờ true, field `state`,
  format P4b), (c) BLANK đã có (B-17 cho P4b, B-14/B-18 cho R4-06).
  `g_pull`: 2 dòng / 4 lần nhắc (§6.2 công thức + B-21 §7.1), không đổi
  nội dung so với vòng 4.
- **§5.7-P4/P4b/P5 + §6.4 mục 9:** P4 không bị rework chạm tới ngoài việc
  thêm P4b tách riêng (P4b KHÔNG đếm vào P4 — ghi rõ ở cả §5.7 và §6.4
  mục 9); không có double-counting mới. ✓
- **LAP-10X:** vòng 20–22 có làm/found/sửa/còn lại, đúng nội dung fix round 4;
  "GHI CHÚ SỬA VÒNG 19" có mặt và đúng (dòng verify vòng 19 thiếu phạm vi
  file — grep trên DESIGN = 0, trên LAP = 2 hit meta); chốt mới sau fix
  round 4 KHÔNG ghi claim "0 finding mở từ audit vòng 4" — chỉ ghi
  "CHỜ QC độc lập vòng 5 verify; designer không tự tuyên bố findings đã
  đóng" ✓ (`grep "0 finding mở từ audit vòng 4"` → 0 hit ở cả DESIGN và
  LAP). Các con số verify trong LAP vòng 20–22 đối chiếu lại đều đúng:
  `P4b` → 10, `§6.4 mục 9` → 5 hit, `cờ = true ở chu kỳ đầu` → 2 hit
  (pointer §6.1), `B-14 VÀ B-18` → :333, `TRƯỚC KHI restart cùng tick` →
  :1458, `sim.ts:967` → 0.
- **Q-01..Q-06 / F-02 gốc:** không bị rework chạm tới; defect LDM—RDM ở
  anchor nghỉ vẫn mở theo thẩm quyền tactics/Danny như audit vòng 4 §D. ✓

## D. Đánh giá lựa chọn judgement mà fixReport_4 gửi cho vòng 5

- **R4-02 — hook cap đặt ngay sau khối guard `:924`, trước `:940+`:
  CHẤP NHẬN.** Vị trí hook là duy nhất đúng theo thứ tự code: khối guard
  đóng ở `:939`, `issue()` chỉ được định nghĩa từ `:942`, mọi lần phát run
  mới đều qua `issue()` → hook ở giữa hai điểm đó đóng entry cũ trước mọi
  lần phát mới trong cùng lượt `currentRun`. Điều kiện hook (`runKind !==
  null` VÀ `dist >= runCapM`) là phần bù chính xác của điều kiện guard,
  và luật "đóng lần hai là no-op" bao được `runKind` stale ở các tick sau.
  Không lập finding cho lựa chọn này.
- **R4-04 — P4b tách riêng, không đếm vào P4: CHẤP NHẬN.** Tách riêng là
  đúng vì miễn R3-05 đã chốt "không đếm vào triangle-break"; P4b có ngưỡng
  (≤ B-17) bù đúng với điều kiện active (`> B-17`) của `lineState()` nên
  không có vùng xám giữa "suy biến" và "đang hoạt động". Câu chặn "P4 = 0
  mà không nêu P4b nào trong khi trace cho thấy suy biến = không đạt" làm
  cho mitigation có răng thật ở cổng acceptance.
- **R4-05 — cờ mặc định true ở chu kỳ đầu: CHẤP NHẬN.** Lập luận deadlock
  đứng theo code của chính cơ chế: cờ false ở chu kỳ đầu → mọi line ứng
  viên NGẮT-đứt → `byLine` lưu toàn N → cờ các chu kỳ sau cũng false.
  Cờ true không làm mất khả năng bắt tam giác suy biến vì điều kiện diện
  tích (> B-17) vẫn áp dụng độc lập với cờ. Đọc field `state` thay vì
  `candidate` khớp luật hysteresis (§4.3: `candidate` chưa chính thức).

## E. Ghi chú cho vòng sau (không phải finding của design — coordinator/parent sở hữu)

- **fixReport_4 có 1 dòng verify ghi số chưa chính xác (ghi nhận, không lập
  finding — nội dung thực chất đúng):** hàng R4-06 ghi `grep -n "B-18 được
  đo xong" DESIGN → 0 hit ngoài câu trích lịch sử trong chính ghi chú sửa
  (:338, ghi rõ là bản cũ sai)`. Kiểm lại: cụm "B-18 được đo xong" bị ngắt
  dòng trong DESIGN — dòng :337 kết bằng `...bản cũ chỉ ghi "khi B-18 được`
  và dòng :338 bắt đầu bằng `đo xong" và ...` — nên grep nguyên cụm cho 0
  hit, không phải "0 + 1 hit ở :338". Kết luận của fix report (không còn
  câu khẳng định live nào) vẫn đúng: lần duy nhất cụm này xuất hiện là
  trong ghi chú sửa, trích lại bản cũ trong ngoặc kép. Bài học cho vòng
  sau: verify bằng grep trên cụm dài phải kiểm cả trường hợp cụm bị ngắt
  dòng (grep từng mảnh hoặc dùng `tr '\n' ' '` trước khi grep).
- **fixReport_4 đã hiệu đính đúng 2 trích dẫn của audit_4** (kickoff
  `:1753-1754` → `:1754-1755`; clamp `:3905-3906` → `:3903-3904`) — đã
  verify bằng `awk` trực tiếp ở vòng này; QC vòng sau dùng số đã hiệu
  đính, không dùng số audit cũ. (Ghi nhận: đây là lần thứ 3 cùng họ lỗi
  lệch 1–2 dòng trong trích dẫn code — xem audit_4 §E; bài học "đối chiếu
  bằng grep/awk có in số dòng" đã được fix round 4 áp dụng đúng.)
- **CYCLE-README.md chưa đồng bộ REQ mới** (đã nêu ở fixReport_1/2/3/4 +
  audit vòng 4 §E; designer không tự sửa — đúng thẩm quyền): hàng T1 liệt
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
- **Findings mở**: **1** (0 blocker, 0 major, 1 minor: R5-01)
  - Đã đóng trong vòng này: 3/3 phần còn lại của vòng 3 (R3-01, R3-02,
    R3-05) + 6/6 findings vòng 4 (R4-01..R4-06, gồm 1 major R4-02),
    0 REOPENED.
  - Mới trong vòng này: 1 finding — 1 minor (R5-01: luật "điểm bóng tới"
    kind `"ball"` cho hai tọa độ khác nhau trong trường hợp thủ môn bắt
    gọn — head rule (b) đọc `ballX/ballY` tại `flight` → null ra điểm
    đích đã clamp, gloss đọc vị trí thủ môn ra vị trí GK, lệch nhau
    `gkDist` tới ~3.3 m với B-16 còn BLANK; cần một câu chốt chọn một
    tọa độ cho trường hợp này).
  - Hồi quy: không vỡ (triangle 10 tam giác, matrix 25 hàng, B-01..B-23,
    seed set, `defPhaseClock` 8, `:1781`, `:961` — xem §C).
- **T1 có đóng không? KHÔNG — chưa đóng theo định nghĩa done của
  instruction (vòng audit cuối 0 finding mở): vòng này còn 1 finding mở
  (R5-01, minor).** Theo cổng cycle "0 Chặn" thì đạt (0 blocker), nhưng
  theo bar đầy đủ (0 blocker + 0 major + 0 open minor) thì CHƯA đạt.
  Design chưa `green_bug_free`, chưa `☑ Done`.
- **Ghi chú cho vòng sau**: fix round 5 sửa 1 finding R5-01 (một câu chốt
  trong §6.1 kind `"ball"`: GK bắt gọn tính là trường hợp (a) với
  receiver = GK hay rơi vào (b) với điểm đích đã clamp — chọn một, bỏ
  câu còn lại; áp luôn cho penalty được GK cứu); audit vòng 6 verify
  câu chốt đó + chạy lại kiểm bằng máy (grep trích dẫn code có in số
  dòng, parse triangle/matrix/BLANK).
