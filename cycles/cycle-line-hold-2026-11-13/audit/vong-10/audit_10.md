# Audit vòng 10 — QC thiết kế độc lập DESIGN-T4-DELTA.md (cycle-line-hold-2026-11-13)

## §0. Thông tin vòng

- **Cycle:** `cycles/cycle-line-hold-2026-11-13/`
- **Đối tượng QC chính:** `DESIGN-T4-DELTA.md` (delta trên DESIGN T1, §§0–10).
- **Đối chiếu:** `LAP-10X-T4.md` (10 vòng, 17 hole) — kiểm lại từng sửa bằng grep/đọc/tính lại, không tin lời LAP;
  `DESIGN-LINE-HOLD-4231.md` (T1, 1850 dòng); `MEASURE-LINE-HOLD.md` (T3);
  `audit/vong-07/fixReport_7.md`; `INSTRUCTION-CHECK-T4.md`;
  code chỉ đọc: `engine/src/line-hold.ts` (827 dòng), `engine/src/sim.ts`
  (`lineHoldTick` :2296, `intentTarget` :2138, `phaseAt` :1702, `updateAnticipation` :862,
  `appendRunEntry` call site :1043, `scorePassTargets` :3448, `resolvePassFlight` :4324).
- **QC vòng này:** độc lập, KHÔNG viết design, KHÔNG sửa design, KHÔNG implement, KHÔNG commit/push/deploy.
  Chỉ viết file này.
- **Ngày kiểm chứng:** 2026-11-14 (giờ +07).
- **Phương pháp:** đọc file thật + grep + tính lại bằng tay/máy (shoelace, midpoint, pooled D9),
  không tin số của delta, của LAP, hay của parent.

### C15 — hai nguồn instruction

- Mirror Drive `.instruction`: `~/workspace/instruction/AGENTS.md`,
  md5 `a97ea92186d5745812e84744b34c8b77` (tự tính lại trên disk — khớp INSTRUCTION-CHECK-T4.md), ngày mirror 2026-10-16.
- Repo `officialneaven/instructions`: `~/workspace/instructions-repo/AGENTS.md`,
  md5 `98de8ce905c281787ebf7922cecdebeb` (tự tính lại trên disk — khớp).
- Hai file khác md5 vì là hai tài liệu khác nhau (repo = văn bản gốc 13 dòng, mirror = gốc + bài học C7–C15).
  **Không mâu thuẫn** về bất cứ điểm nào liên quan tới vòng này. Không chọn một bên.

## §1. Verdict — **FAIL: 4 Chặn, 7 Cần sửa, 4 Khuyến nghị (Q10-01 … Q10-15)**

Delta **KHÔNG được implement ngay**. §5 (sinh prediction — một nửa của mục tiêu REQ-LH-07)
có 4 lỗi Chặn: P-b không có `đónPosition` cho 2/3 thành viên store trong ranh giới delta tự đặt;
P-c có 3 lỗi độc lập nhau (không có chỗ lưu bearing đoán + resolver ghi đè note;
mâu thuẫn identity khiến prediction không bao giờ resolve; nguồn bearing sai).
§1/§2/§3/§4/§6/§9 có 7 lỗi Cần sửa — sửa được, nhưng phải sửa rồi **QC lại** trước khi implement.
P-a hoãn (§5.3) được **chấp nhận** (xem §4) — không phải lý do FAIL.

| ID | Mức | Mục delta | Tóm tắt |
|----|-----|-----------|---------|
| Q10-01 | **Chặn** | §5.1 P-b | `đónPosition` không tồn tại cho thành viên store không phải target — `scored` không có lead point; `scorePassTargets` chỉ trả lead của target; sửa nó thì vi phạm ranh giới cứng §2A.3 |
| Q10-02 | **Chặn** | §5.2 P-c | Bearing đoán không có chỗ lưu: ghi vào `note`, nhưng `resolveRunPrediction` ghi đè `note` bằng bearing thực — sai số góc không tính được; "Không đổi resolver" chặn luôn cách sửa |
| Q10-03 | **Chặn** | §5.2 P-c | Mâu thuẫn identity: resolver đòi `playerName` = runner, thiết kế đòi predictor = neighbour; vòng resolution trong `lineHoldTick` chỉ xử lý kind `phase`; không có wiring tới 6 site `closeRunEntry` — P-c không bao giờ resolve |
| Q10-04 | **Chặn** | §5.2 P-c | Nguồn bearing sai: bearing tới `intentTarget` ≠ hướng run; kind `HOLD` cho bearing suy biến; hướng run thật `(rx, ry)` có sẵn tại site; `tick` không có trong scope tại `sim.ts:1043` |
| Q10-05 | Cần sửa | §5.1 P-b | Resolution không nêu tên site (site thật là `resolvePassFlight` :4324 + các nhánh); mapping nhánh mơ hồ (intercept vs mất bóng vs không ai nhận); resolver mất bóng không có caller; "log hủy riêng" mâu thuẫn, không có cấu trúc |
| Q10-06 | Cần sửa | §1 flip g_pull | A/B gain=0 bị nhiễm sau flip (`measure-line-hold-ab.ts` chỉ truyền gain khi ≠ 0) — mất control g=0, cổng A/B không kiểm được; tiêu chí fail dùng lệch 3-seed áp cho 10 seed; dung sai D9 ±0,05 m không có cơ sở; cổng band cứng nhầm variance seed với hiệu ứng pull |
| Q10-07 | Cần sửa | §2 hysteresis | Quy trình chọn N còn chỗ cảm tính ("gần 0" không số; phân vị/điểm gãy nào không quy định; không fallback khi không N nào thỏa cả hai điều kiện); dwell baseline N=1 chưa định nghĩa cách đo; `suppressedFlips` chưa định nghĩa schema export |
| Q10-08 | Cần sửa | §3 REST_POS | "Suy ra"/"đọc theo nghĩa đen là trung điểm" trình bày lựa chọn như suy diễn; §3.4 tự ghi "Khoảng tách là BLANK" và §7.1 B-19 chỉ cho nguồn tracking — 7 ô là quy ước thiết kế tạm thì phải ghi đúng là quy ước |
| Q10-09 | Cần sửa | §4 | (b) ghi sai vị trí implement (luật veto nằm ở vòng `otherActive` trong `sim.ts`, không phải `lineState`); tiêu chí diff đơn điệu chỉ đúng ở g=0 — delta không ghi điều kiện; diện tích 160 m² là hình học nghỉ, không phải live → câu §8 B-17 sai với live |
| Q10-10 | Cần sửa | §6 D7-causal | Tử số chưa định nghĩa cho cell `*` (đúng các cột transition mà D7 đo) và cell N; nguồn/độ phân giải của tick switch S chưa định nghĩa; "≈ tỉ lệ ngẫu nhiên" không có dung sai/kiểm định; tỉ lệ ngẫu nhiên baseline chưa định nghĩa cách tính |
| Q10-11 | Cần sửa | §9 traceability | Hàng LH-04 ghi "flicker < 10%, LDM—RDM < 20%" như cổng trong khi §2/§4/§9-bullet nói đó là aspiration/mục tiêu đo — LAP R10 chỉ sửa bullet, sót hàng traceability |
| Q10-12 | Khuyến nghị | §5.2 | T1 §2A.2 định nghĩa P-c gồm cả đoán ĐỐI THỦ; delta chỉ làm đồng đội mà không ghi thu hẹp phạm vi |
| Q10-13 | Khuyến nghị | §9 vs §5 | "P-b+P-c > 0/trận" (§9) vs "P-b = 0 trên 10 seed" (§5.1) khác mức gộp; "> 0/trận" quá yếu làm cổng |
| Q10-14 | Khuyến nghị | §5.1 | Field snapshot membership trong `LineHoldState` không có tên field; ở hook tại call site thì không cần snapshot bền — phần này là di sản của thiết kế diff ở `lineHoldTick` (LAP v5) đã bị vòng 9 thay thế |
| Q10-15 | Khuyến nghị | §1/§9 suite | "3 fail cũ" phụ thuộc recal goal-kick `>4` chưa commit trong working tree (fixReport_7 ghi rõ) — delta không nhắc phụ thuộc này |

## §2. Findings chi tiết

### Q10-01 — Chặn — §5.1 P-b: `đónPosition` không tồn tại cho thành viên store không phải target

**Mô tả:** Delta §5.1 viết: "`đónPosition`: lead point của receiver đó từ `scorePassTargets`
(điểm đến mà carrier nhắm tới — đúng định nghĩa P-b 'điểm đến của bóng')".
Câu này sai với code ở cả hai call site mà chính delta nêu tên.

**Bằng chứng (đọc code thật):**

- `scorePassTargets` (`engine/src/sim.ts:3448-3470`) trả về
  `{ target: SimPlayer | null; lead: {x, y}; scored: { m: SimPlayer; score: number }[]; targetEst }`.
  `scored` chỉ có `{m, score}` — **không có lead point cho từng thành viên**.
- `lead` chỉ được gán cho target tốt nhất: `sim.ts:3625-3628`
  (`if (score > bestScore) { ... lead = mLead; }`). Lead point của từng mate (`mLead`)
  được tính trong vòng lặp rồi **bỏ đi** (chỉ dùng để tính openness).
- Store có `M2_TOP_K = 3` (`engine/src/offball.ts:23`) — tức mỗi lần vào store có tới
  **2 thành viên không phải target**, và với đúng 2 người đó không có lead point nào trong scope
  ở cả hai site (`:2272` chỉ destructure `{ target, scored }`, `:3833` destructure
  `{ target, lead, scored, targetEst }` — `lead` ở :3833 cũng chỉ là lead của target).
- Delta tự đặt ranh giới cứng: "KHÔNG sửa `scorePassTargets` — chỉ ĐỌC chúng (ranh giới cứng §2A.3)"
  và §9 cổng 4 "không thêm `perceivedMate` call nào vào hot path".
  Muốn có lead point cho từng thành viên thì chỉ có 2 cách, cả hai đều vi phạm ranh giới delta tự đặt:
  (a) sửa `scorePassTargets` để trả lead từng mate (vi phạm "không sửa");
  (b) tính lại `computeLeadPoint` cho từng mate tại hook (tính lại này gọi `perceivedMate`
  cho từng mate — thêm call vào hot path, vi phạm cổng 4 — và là tính toán mới, không phải "chỉ ĐỌC").

**Hệ quả:** P-b như viết chỉ implement được cho đúng 1 người trong store (target), hoặc cho 0 người
nếu implementer tuân thủ ranh giới. Tiêu chí fail §5.1 ("P-b sinh ra = 0 trên 10 seed") và bằng chứng
("phân phối khoảng cách lỗi") đều không thực thi được như thiết kế.

**Yêu cầu sửa:** Chọn một trong hai, ghi rõ vào delta, và sửa các cổng liên quan cho khớp:
(a) nới ranh giới §2A.3 cho phép `scorePassTargets` trả thêm lead từng mate (ghi rõ đây là thay đổi
kiểu trả về, không đổi logic scoring; cập nhật §9 cổng 4 nếu số `perceivedMate` call đổi); hoặc
(b) thu hẹp P-b: chỉ sinh prediction cho target (ghi rõ 2/3 store không được đo, và sửa tiêu chí
fail/bằng chứng cho khớp — số P-b/trận kỳ vọng lúc đó chỉ bằng số lần target vào store).
Không được giữ đồng thời "chỉ ĐỌC" và "`đónPosition` từ `scorePassTargets` cho mọi receiver".

### Q10-02 — Chặn — §5.2 P-c: bearing đoán không có chỗ lưu, sai số góc không tính được

**Mô tả:** Delta §5.2 viết: "Ghi bearing này (độ, 1 chữ số thập phân) vào `note` lúc sinh",
và bằng chứng verify đòi "phân phối sai số góc (độ)". Hai câu này không thể cùng đúng với
resolver hiện có mà delta cấm đổi.

**Bằng chứng (đọc code thật):**

- `LinePrediction` (`engine/src/line-hold.ts:398-420`) có đúng một trường text tự do là
  `note: string | null`. Không có trường nào cho bearing đoán. `đónPosition` của P-c theo delta
  là vị trí runner lúc run mở (điểm neo) — không phải bearing.
- `resolveRunPrediction` (`line-hold.ts:471`, ghi đè `note` tại :489): khi run kết thúc, nó **ghi đè**
  `pred.note = \`hướng thực ${bearingBetween(...).toFixed(1)}°\``. Bearing đoán ghi trong `note`
  lúc sinh bị xóa ngay tại lúc resolve — sau resolve, trace chỉ còn bearing thực.
- Không có bước nào trong delta tính `bearingDiff` (hàm đã có sẵn, `line-hold.ts:449-452`):
  không phải resolver (cấm đổi), không phải vòng resolution trong `lineHoldTick` (chỉ xử lý
  kind `phase`, xem Q10-03), không phải script đo (không còn dữ liệu để tính — bearing đoán đã mất).
- `correct` giữ null (B-16 BLANK) nên cũng không có chỗ nào khác ghi sai số.

**Hệ quả:** Bằng chứng verify §5.2 ("phân phối sai số góc") **không tính được từ trace** như thiết kế.
Mọi P-c resolve xong đều mất bearing đoán.

**Yêu cầu sửa:** Thêm một chỗ lưu bearing đoán không bị ghi đè — một trong hai:
(a) thêm field vào `LinePrediction` (vd `predictedBearing: number | null`) và ghi vào đó lúc sinh,
kèm bước tính sai số góc (ở resolver hoặc ở script đo, ghi rõ chỗ); hoặc
(b) đổi `resolveRunPrediction` để append thay vì ghi đè `note` (và lúc đó "Không đổi resolver"
phải được sửa thành "đổi đúng dòng ghi `note`"). Kèm theo: test unit assert bearing đoán còn đọc
được sau resolve.

### Q10-03 — Chặn — §5.2 P-c: mâu thuẫn identity + không có wiring resolution

**Mô tả:** P-c như viết không thể resolve được — vì hai lý do độc lập, mỗi lý do một mình
đã đủ làm P-c chết.

**Bằng chứng:**

1. **Mâu thuẫn identity trong resolver.** `resolveRunPrediction`
   (`line-hold.ts:471`, check identity tại :476):
   `if (entry.playerName !== pred.playerName || entry.playerSide !== pred.playerSide) return "not-a-run-entry";`
   `entry` là `RunLogEntry` của **runner**. Muốn resolve, `pred.playerName` bắt buộc phải là runner.
   Nhưng delta §5.2 viết: "Runner KHÔNG tự dự đoán run của mình (runner đang chạy — prediction là
   cho NGƯỜI KHÁC đón run)" và "Mỗi (runner, run) sinh tối đa 1 prediction cho mỗi neighbour"
   — tức predictor là neighbour, `playerName` phải là neighbour.
   - Nếu `playerName` = neighbour → resolver trả `"not-a-run-entry"` **mãi mãi**, P-c không bao giờ resolve.
   - Nếu `playerName` = runner → vi phạm luật delta tự viết, và mọi prediction của các neighbour
     khác nhau cho cùng một run trở thành các bản sao không phân biệt được (cùng `playerName`,
     cùng `predictedEvent` = `run:<tên runner>`, cùng `predictedAtTick`) — dedup
     "mỗi neighbour 1 prediction" không kiểm được, và `LineHoldPlayerView.prediction`
     (per-player, `line-hold.ts:534`) không còn ý nghĩa cho neighbour.
   Delta không nhắc tới check identity này ở đâu — LAP vòng 6/9 cũng không kiểm.
2. **Không có wiring.** Vòng resolution trong `lineHoldTick` (`sim.ts:2486-2491`) chỉ xử lý
   `pred.kind === "phase"` (qua `resolvePhasePrediction`). Không có dòng nào gọi
   `resolveRunPrediction` hay `resolveBallPredictionOnPossessionLoss` trong toàn bộ `sim.ts`
   (grep: chỉ `resolvePhasePrediction` được gọi, tại :2489; `ballArrivalPoint` không có caller nào
   trong `sim.ts`). `closeRunEntry` có 6 call site (`sim.ts:898` — trong `updateAnticipation` — `, 935, 980, 985, 1007, 2560`)
   — delta không nêu tên site nào để nối resolver.
   Câu "resolver `resolveRunPrediction` đã có. Không đổi resolver." là đúng về sự tồn tại của hàm,
   sai về khả năng chạy: hàm tồn tại nhưng không ai gọi, và khi được gọi thì check identity chặn.

**Yêu cầu sửa:** Quyết một trong hai mô hình identity và viết lại §5.2 + resolver cho khớp:
(a) predictor = neighbour, thì phải đổi `resolveRunPrediction` để match theo
`predictedEvent` (`run:<tên runner>`) thay vì `playerName`, và nêu tên site wiring
(hook tại các site `closeRunEntry` hoặc một vòng resolution trong `lineHoldTick` quét
`runLog` đã đóng); hoặc (b) predictor = runner, thì phải bỏ luật "runner KHÔNG tự dự đoán"
và định nghĩa lại P-c cho khớp (lúc đó nó không còn là "người khác đón run" theo §2A.2).
Kèm test unit: run đóng → prediction resolve (không còn `"not-a-run-entry"`).

### Q10-04 — Chặn — §5.2 P-c: nguồn bearing sai + `tick` không có trong scope

**Mô tả:** Ngay cả khi Q10-02/Q10-03 được sửa, bearing đoán như định nghĩa trong delta vẫn
không phải là dự đoán về hướng run — và câu lệnh mẫu trong delta không biên dịch được tại site
nó chỉ định.

**Bằng chứng:**

1. **Bearing tới intent target ≠ hướng run.** Delta: "Hướng đoán: bearing từ vị trí neighbour
   tới intent target của runner TẠI LÚC run mở — `intentTarget(runner, runner.offBallIntent.kind, tick)`".
   Bearing này phụ thuộc vị trí neighbour (cùng một intent target, mỗi neighbour cho một bearing khác nhau),
   trong khi hướng thực của run là **một** giá trị duy nhất: bearing của net displacement
   (`resolveRunPrediction` so bearing thực này với bearing đoán). So sánh một bearing-phụ-thuộc-vị-trí
   với một hướng-duy-nhất là so sánh sai đại lượng. Ngược lại, **hướng run thật có sẵn ngay tại site**:
   `issue(dirX, dirY, ...)` (`sim.ts:1017-1043`) nhận hướng run rồi reflect thành `(rx, ry)`
   (`reflectAtEdge`, :1021) — bearing của `(rx, ry)` chính là hướng run được lệnh, không cần qua intent.
2. **Kind `HOLD` cho bearing suy biến.** `intentTarget` (`sim.ts:2138-2146`): nếu kind là `"HOLD"`
   thì trả `[p.x, p.y]` — vị trí hiện tại của runner. Bearing từ neighbour tới vị trí hiện tại
   của runner không phải là dự đoán hướng chạy — nó là hướng tới chỗ runner đang đứng.
   Delta chỉ fallback khi `offBallIntent` null (`pcMissingTarget`); trường hợp kind = `HOLD`
   (P1-REC cấp khi cap anticipation hết — đúng trường hợp receiver đang đón bóng, tức trường hợp
   P-c/P-b giao nhau nhiều nhất) không được xử lý.
3. **`tick` không có trong scope tại site.** Site run-open là `issue()` closure trong
   `currentRun(p, ax, ay)` (`sim.ts:927` — chữ ký không có `tick`; trong hàm dùng `this.tick`,
   vd :980, :1007, :1043 `appendRunEntry(..., this.tick, ...)`).
   Câu lệnh mẫu của delta — `intentTarget(runner, runner.offBallIntent.kind, tick)` — dùng biến
   `tick` trần, **không tồn tại tại site này**; đúng phải là `this.tick` (và `this.intentTarget(...)`).

**Yêu cầu sửa:** Đổi nguồn bearing đoán thành bearing của hướng run được lệnh `(rx, ry)` sau reflect
tại chính site `issue()` (ghi rõ lấy trước hay sau `reflectAtEdge` — sau, vì đó là hướng thực thi);
quy định rõ trường hợp kind `HOLD` (skip như `pcMissingTarget` hay dùng hướng run — chọn một,
ghi rõ); sửa câu lệnh mẫu thành `this.intentTarget`/`this.tick` đúng scope (hoặc bỏ hẳn nếu đổi
sang `(rx, ry)` thì không cần gọi `intentTarget` nữa — lúc đó §5.2 không còn phụ thuộc
`offBallIntent`, và `pcMissingTarget` phải được định nghĩa lại).

### Q10-05 — Cần sửa — §5.1 P-b: resolution thiếu site, thiếu mapping nhánh, "log hủy" mâu thuẫn

**Mô tả:** Nửa resolution của P-b được viết bằng cách chỉ tay ("implementer NỐI site",
"implementer xác định đúng site, không đoán site từ memory") thay vì nêu site và luật.
Ba chỗ thiếu/mâu thuẫn:

**Bằng chứng:**

1. **Site tồn tại nhưng delta không nêu tên.** Site flight-resolution thật là
   `resolvePassFlight(tick)` (`sim.ts:4324`, được gọi tại :4265 khi bóng tới/settle/timeout)
   + nhánh bóng ra ngoài tại :4239-4241 (`flight = null` + `pass_failed`, không qua
   `resolvePassFlight`). Ngoài ra còn `resolveShotFlight` và `resolveCornerFlight` cho các loại
   flight khác. Delta không nêu tên hàm nào — implementer phải tự tìm, đúng điều delta cấm
   ("không đoán site từ memory") nhưng lại bắt implementer làm.
2. **Mapping nhánh mơ hồ.** `resolvePassFlight` có 5+ đường ra, mỗi đường một ý nghĩa khác nhau
   cho prediction: kick hỏng (`!f.kickSuccess`); bị intercept (đối thủ gần hơn 1,5 m);
   receiver không tới được điểm rơi (`recvDist > CONTROL_RADIUS_M`); first-touch mất bóng;
   nhận thành công (`carrier = target`). Delta §5.1 chỉ có 2 luật: "mất bóng trước kick →
   `resolveBallPredictionOnPossessionLoss` (correct: false)" và "bóng tới mà không ai nhận →
   resolve với note = khoảng cách lỗi + cờ 'không ai nhận'". **Bị intercept là cả hai:**
   vừa là mất bóng, vừa là bóng tới mà receiver không nhận — hai luật cho hai kết cục khác nhau
   (`correct: false` vs resolve với note lỗi, `correct` null). Delta không quyết trường hợp nào
   thuộc luật nào. Tương tự first-touch mất bóng và receiver-không-tới-điểm-rơi.
   Ngoài ra `resolveBallPredictionOnPossessionLoss` hiện **không có caller nào** trong `sim.ts`
   (grep §Q10-03) — delta không nói hook vào `changePossession` hay chỗ nào.
3. **"Log hủy riêng" mâu thuẫn và không có cấu trúc.** Delta: "Ra khỏi store mà chưa có kick →
   prediction hủy (không resolve, không đếm vào trace — ghi vào log hủy riêng để QC thấy tỉ lệ hủy)."
   Nhưng prediction đã nằm trong `state.predictions` — mảng này **chính là trace**
   (export qua `MatchResult.lineHold`). "Không đếm vào trace" trong khi object nằm trong trace
   là mâu thuẫn; nếu hook xóa object khỏi mảng thì tỉ lệ hủy không còn tính được từ trace;
   nếu giữ lại với note thì nó vẫn là một phần tử trace. Không có tên field, không có cấu trúc
   export, không có định nghĩa "tỉ lệ hủy" = hủy / (hủy + resolve + ...?) nào được nêu.

**Yêu cầu sửa:** Nêu tên site (`resolvePassFlight` :4324 + nhánh out-of-bounds :4239-4241, và
quyết có bao gồm shot/corner flight không); cho bảng mapping từng đường ra của
`resolvePassFlight` → kết cục prediction (resolve với note lỗi / `correct: false` / hủy);
nêu tên hook cho `resolveBallPredictionOnPossessionLoss` (vd tại `changePossession`);
định nghĩa "log hủy": giữ prediction trong trace với `note` = "hủy: ra store tick N"
(không resolve) HAY tách mảng/counter riêng — chọn một, ghi tên field + công thức tỉ lệ hủy.

### Q10-06 — Cần sửa — §1 flip g_pull: A/B gain=0 bị nhiễm + tiêu chí fail không chặt

**Mô tả:** Checklist LAP R7 được delta khoe là đã grep, nhưng grep đó bỏ sót đúng chỗ
làm hỏng phép đo — và tiêu chí fail §1 dùng số 3-seed áp cho 10 seed với dung sai không có cơ sở.

**Bằng chứng:**

1. **Mất control g=0.** `measure-line-hold-ab.ts:84`:
   `...(gain !== 0 ? { lineHoldGPull: gain } : {}),`
   — script chỉ truyền gain tường minh khi gain ≠ 0; khi gain = 0 nó **dựa vào default**.
   Sau flip, mọi hàng gain=0 của A/B đều chạy ở 0.25. Hệ quả:
   - Không còn cách nào chạy control g=0 bằng script hiện có (cả A/B 10 seed §1/§9 và
     so sánh paired g=0 vs g=0.25 đều không thực hiện được như viết).
   - Delta §1 chỉ xét probe T3 ("`probe-t3-perline.ts` KHÔNG truyền — sau flip chạy ở 0.25,
     tức đo đúng config shipped, đó là ý định") mà **không xét nhánh gain=0 của script A/B**.
   - Câu tóm tắt §1 "Mọi chỗ truyền `lineHoldGPull` tường minh (B-21, probe T3) giữ nguyên"
     còn sai chữ: probe T3 **không** truyền tường minh (config `new Sim(...)` tại
     `probe-t3-perline.ts:25-32` không có `lineHoldGPull`) — nó là user của default, giống
     script A/B ở gain=0. Đoạn exception phía dưới viết đúng, câu tóm tắt viết sai — hai chỗ
     trong cùng một mục mâu thuẫn nhau.
2. **Tiêu chí fail dùng lệch 3-seed áp cho 10 seed.** "Lệch duy nhất được chấp nhận là các lệch
   đã ghi ở B-21 cho g=0.25 (passes seed 42 +2% và 1 trận 0-0)" — B-21 chỉ chạy seeds 42/1/2.
   Trên 7 seed chưa từng chạy ở g=0.25 (3–9), một lệch cùng độ lớn không còn là "lệch đã ghi"
   mà là lệch mới — tiêu chí không phân biệt được. Ví dụ trong §1: "(vd shots >17, corners >1,
   offsides >18 trên seed mới) = fail" — nhưng band baseline là min–max trên 10 seed g=0;
   một seed ở g=0.25 vượt band 1 đơn vị có thể là hiệu ứng pull, cũng có thể là variance
   của chính seed đó khi so paired (g=0.25 − g=0 cùng seed). Tiêu chí đúng phải là **paired delta**
   theo seed, với allowance theo từng metric — delta không định nghĩa.
3. **Dung sai D9 ±0,05 m không có cơ sở.** "meanAbsEAfterPull phải ≤ 4,569 m trong sai số chạy lại
   (±0,05 m); %|e| tăng phải ≤ 69,1% + 1pp". Tự tính lại từ `b21-fixed-sign.json`:
   D9(a) g=0.25 theo seed là 4,527 / 4,531 / 4,650 — **spread 0,123 m**, pooled 4,570
   (delta ghi 4,569 — lệch làm tròn 0,001, không đáng kể). Một pooled 10-seed hoàn toàn có thể
   nằm ngoài 4,569 ± 0,05 chỉ vì seed 3–9 giống seed 2 (4,650) — tiêu chí sẽ fail một cơ chế đúng.
   Không có lập luận nào cho ±0,05 m hay +1pp trong delta.

**Yêu cầu sửa:** Trước khi flip, sửa checklist §1 thành: (a) `measure-line-hold-ab.ts` phải truyền
`lineHoldGPull` tường minh **cả khi gain = 0** (sửa dòng :84 — ghi rõ đây là sửa script đo,
không phải sửa engine); (b) probe T3: hoặc truyền gain tường minh theo mục đích đo, hoặc ghi rõ
nó là đo shipped-config và MEASURE-T4 không dùng nó làm control g=0; (c) viết lại tiêu chí fail
A/B thành paired-delta theo seed (allowance từng metric suy từ B-21, ghi số); (d) thay dung sai D9
bằng khoảng suy từ spread per-seed đã đo (vd dựa trên spread 0,123 m) hoặc bỏ dung sai tuyệt đối,
chỉ giữ so sánh chiều (D9(a) 10-seed ≤ D9(a) g=0.05 10-seed); (e) sửa câu tóm tắt §1 cho khớp
đoạn exception (probe T3 là user của default, không phải chỗ truyền tường minh).

### Q10-07 — Cần sửa — §2 hysteresis: quy trình chọn N còn chỗ cảm tính

**Mô tả:** Delta §2 nói "KHÔNG chọn N theo cảm tính" — nhưng quy trình chọn N như viết vẫn để
lại ba quyết định không có luật, đúng điều task QC yêu cầu kiểm.

**Bằng chứng:**

1. **"Gần 0" không có số.** "Chọn N nhỏ nhất mà flicker rate giảm về gần 0 mà không làm trễ
   transition thật (dwell time trung vị không tăng quá 2× so với N=1)". "Gần 0" là bao nhiêu —
   1%? 5%? 10%? Trong khi cổng cứng §2 là > 21% fail. Một N cho flicker 15% vừa "không gần 0"
   (theo một người đọc) vừa pass cổng (theo người khác) — implementer/QC không có cùng một đáp án.
2. **Ứng viên N không quy định.** "Chạy A/B với các ứng viên N lấy từ phân phối (điểm gãy /
   các phân vị)" — phân vị nào (p50/p90/p95/p99?), bao nhiêu ứng viên, điểm gãy xác định bằng
   cách nào (mắt nhìn đồ thị? thuật toán?). Hai người chạy quy trình này có thể thử hai tập N
   khác nhau và chọn hai N khác nhau — đó chính là "chọn theo cảm tính" mà delta cấm.
3. **Không có fallback khi không N nào thỏa cả hai điều kiện.** Trường hợp "phân phối không có
   điểm gãy rõ" thì delta nói dừng — nhưng trường hợp có điểm gãy mà mọi N hoặc flicker chưa
   "gần 0" hoặc dwell tăng > 2× thì không có luật (chọn N thỏa một điều? dừng? báo parent?).
4. **Dwell baseline chưa định nghĩa cách đo.** "Dwell time trung vị ... so với N=1" — dwell đo
   từ đâu (transitions trong `t3-probe-seed8.json`? committed state sau hysteresis?),
   trung vị trên tập nào (mọi line? mọi phase?), N=1 là v1 (candidate applies immediately)
   hay là chạy lại với N=1 trong code mới — delta không nói.
5. **`suppressedFlips` chưa định nghĩa schema.** "Recorder thêm bộ đếm `suppressedFlips` ...
   Export trong `LineTraceRecorder.export()` + summary" — không có tên field trong export,
   không có dạng (per line? per phase? tổng?), không có công thức kiểm
   ("cùng bậc với số flip-back đã mất" — cùng bậc là trong khoảng nào, ×0,5–×2?).

**Yêu cầu sửa:** Định nghĩa số cho "gần 0" (ghi rõ, vd ≤ 5% hoặc ≤ 10% — chọn một, ghi lý do);
liệt kê tập ứng viên N cố định suy từ phân phối bằng luật viết sẵn (vd các phân vị p50/p75/p90/p95
của thời gian flip-back, làm tròn lên chu kỳ); thêm luật fallback khi không N nào thỏa cả hai
điều kiện (dừng + báo cáo, giống luật no-breakpoint); định nghĩa cách đo dwell (nguồn, tập,
trung vị); định nghĩa schema `suppressedFlips` (tên field, dạng, công thức kiểm "cùng bậc").

### Q10-08 — Cần sửa — §3 REST_POS: lựa chọn được trình bày như suy diễn

**Mô tả:** 7 ô số học đều đúng (kiểm lại dưới đây), nhưng lời biện minh trình bày một **lựa chọn**
như một **suy diễn từ chữ** — và lựa chọn đó lấp một BLANK mà design chỉ cho nguồn tracking.

**Bằng chứng (số học — đã kiểm, đều đúng):**

- Trung điểm LCB [24,26]–RCB [24,42] = [24,34] ✓; trung điểm LB [25,10]–LW [65,12] = [45,11] ✓;
  RB [25,58]–RW [65,56] = [45,57] ✓. Test vector §3 khớp:
  LDM build_up [−14,0], LDM defence [0,−8], RDM defence [0,+8], LB [+20,+1], RB [+20,−1] ✓.
  Tam giác §4 = 160 m² (tính lại bằng shoelace) ✓. Grep "5 ô" trong delta = 0 — LAP supplement
  đã sửa đủ 3 chỗ sót ✓. Đây là phần delta làm đúng, ghi nhận.
- Nhưng: DESIGN §3.1 chỉ viết "LDM lùi xuống (G, **giữa 2 trung vệ**)" — "giữa" không có nghĩa đen
  là trung điểm; mọi điểm trên đoạn LCB–RCB đều "giữa". DESIGN §3.4 viết rõ:
  "**Khoảng tách là BLANK (§7)**" — tức chính design thừa nhận khoảng tách chưa có số.
  DESIGN §7.1 hàng B-19: nguồn duy nhất là "**Tracking thật**: vị trí trung vị của từng slot
  trong từng phase" — không có lựa chọn "thực nghiệm A/B" như B-03/B-21.
  Delta lấp khoảng tách BLANK đó bằng đúng 16 m (y = 26 vs 42, lấy từ y của 2 CB) và lấp
  "dâng lên" của FB bằng đúng trung điểm — hai con số này là **quy ước**, không phải suy ra.
- Nhãn "PROVISIONAL cấu trúc — B-19 vẫn BLANK" trong delta là trung thực và là điểm cứu vãn:
  delta không nói dối rằng 7 ô là số đo. Nhưng câu "suy ra từ chữ của DESIGN §3" và
  "'giữa' đọc theo nghĩa đen là trung điểm" thì quá đà — QC không chấp nhận cách viết đó,
  vì vòng sau sẽ đọc nó thành "design đã suy ra" và quên mất đó là quy ước.
- Chưa nhắc B-23: 7 ô đổi độ dài nghỉ suy ra giữa các cặp (vd LB—LW: anchor 40,0 m → REST_POS
  20,0 m; LDM—RDM ở defence: 14,0 m → 21,3 m). DESIGN §7.1 B-19 đòi các ô "nhất quán với B-01
  trong băng cho phép B-23" — B-23 đang BLANK nên không kiểm được; delta không nhắc tới
  sự không-nhất-quán-tiềm-ẩn này với ma trận §3.8/L0.

**Yêu cầu sửa (không đổi số — chỉ đổi lời và ghi thêm):** Viết lại cột "Suy ra từ" thành
"Quy ước thiết kế tạm (PROVISIONAL)": nêu lý do chọn trung điểm là **điểm đối xứng duy nhất
không thêm tham số tự do** (bất cứ điểm nào khác trên đoạn đều cần thêm một tham số chọn vị trí —
tức bịa thêm một số), và ghi rõ các cách đọc khác đã loại ("giữa" có thể là bất cứ điểm nào
trên đoạn; "dâng lên" có thể là bất cứ x nào từ 25 tới 65). Ghi thêm một dòng: 7 ô làm đổi
độ dài nghỉ suy ra giữa các cặp và tính nhất quán B-23 chưa kiểm được (B-23 BLANK) — ma trận §3.8
chưa được rà lại theo hình học mới. B-19 giữ BLANK như delta đã ghi — phần này đúng, giữ nguyên.

### Q10-09 — Cần sửa — §4: sai vị trí implement, điều kiện đơn điệu thiếu, 160 m² là hình học nghỉ

**Mô tả:** Ba lỗi độc lập trong cùng một mục — một lỗi vị trí code, một lỗi điều kiện kiểm,
một lỗi diễn đạt về diện tích.

**Bằng chứng:**

1. **Sai vị trí implement.** Delta §4 "Phạm vi: `lineState` (`line-hold.ts:213-259`) +
   `LINE_GRAPH_4231`". Nhưng luật veto nằm ở **vòng tính `triOtherEdgesActive` trong
   `lineHoldTick`** (`engine/src/sim.ts:2397-2406`, câu veto tại :2401:
   `if (prev && (prev.state === "NGẮT-đứt" || prev.state === "NGẮT-phase" || prev.state === "NGẮT-rest"))`).
   `lineState` chỉ **nhận** `triOtherEdgesActive: boolean[]` làm đầu vào
   (hàm thật tại `line-hold.ts:219`, tham số tại :226) — sửa `lineState` một mình không thể implement (b);
   phải sửa vòng tính ở `sim.ts`. Implementer làm đúng theo "Phạm vi" như viết sẽ sửa sai chỗ.
2. **Tiêu chí diff đơn điệu chỉ đúng ở g=0.** LAP R2 + delta §4: "(b) chỉ mở rộng tập
   'other edges active' nên chỉ có thể BỚT NGẮT-đứt — diff trạng thái trên probe T3 trước/sau:
   bất cứ line nào TĂNG NGẮT-đứt = implementer sai luật." Điều này đúng **trong một chu kỳ
   với cùng đầu vào**, và đúng trên probe T3 **ở g=0** (pull = 0, vị trí không bị line-hold đổi).
   Nhưng ở g=0.25 (config shipped sau §1), một line thoát NGẮT-đứt sẽ thành CĂNG/CHÙNG và
   **nhận pull** — vị trí các cầu thủ rẽ sang quỹ đạo khác, và ở chu kỳ sau một line khác
   hoàn toàn có thể tăng NGẮT-đứt do phản hồi động lực, dù implementer làm đúng luật (b).
   Delta không ghi điều kiện "diff này chạy ở g=0" — tiêu chí như viết sẽ kết tội sai
   implementer khi đo ở config shipped.
3. **160 m² là hình học nghỉ, không phải live.** §4(a) viết tam giác LDM—RDM—CAM "có diện tích thật"
   từ 2 ô REST_POS; §8 hàng B-17 viết "§4(a) cho tam giác ... diện tích thật 160 m² nên ngưỡng 0
   không còn là vấn đề ở line này". 160 m² là diện tích của **3 điểm nghỉ** (tính lại đúng).
   Diện tích **live** phụ thuộc vị trí cảm nhận thực tế, và T3 đo đúng frame ba xem
   (t=2706): tam giác LDM—RDM—CAM live chỉ **0,3 m²** (MEASURE §2; LDM—RDM 0,1 m).
   REST_POS chỉ đổi **mốc kéo**, không dịch chuyển cầu thủ tức thời — với g=0.25 và cap tốc độ,
   live area > 0 không được bảo đảm bởi 2 ô REST_POS. Câu §8 B-17 sai với live play.

**Yêu cầu sửa:** (a) Sửa "Phạm vi" §4 thành vòng `triOtherEdgesActive` trong `sim.ts`
(`:2397-2406`) + `lineState` chỉ là nơi nhận đầu vào; (b) ghi rõ tiêu chí diff đơn điệu
chỉ chạy ở **g=0** (probe T3 rerun với gain tường minh 0 — xem Q10-06), và ở g=0.25 chỉ báo
diff chứ không kết tội; (c) sửa câu §8 B-17: "160 m² là diện tích nghỉ; diện tích live vẫn
đo được và có thể ≈ 0 khi cầu thủ chồng nhau — ngưỡng 0 vẫn là vấn đề ở live play, B-17 giữ BLANK".

### Q10-10 — Cần sửa — §6 D7-causal: tử số chưa định nghĩa cho cell `*`/N, tick S chưa định nghĩa, cổng "≈" không có số

**Mô tả:** Định nghĩa mới đúng hướng (loại phase/mirror lines, cửa sổ 150 tick của `phaseAt`
đã kiểm: `recentRegain = tick - lastPossessionTick <= 150`, `sim.ts:1706`), nhưng 4 chỗ
chưa định nghĩa làm D7-causal không tính được như viết — và chỗ thiếu nặng nhất rơi đúng
vào các phase mà D7 đo.

**Bằng chứng:**

1. **Cell `*` không có luật.** Ma trận §3.8 (DESIGN :622-668) có cell `*` = "phụ thuộc vai trò
   trong phase (presser hay không) — không có trạng thái tĩnh duy nhất". Tử số D7-causal đòi
   "`to` BẰNG đúng ô ma trận §3.8" — với cell `*` thì "bằng" nghĩa là gì? Các cell `*` tập trung
   ở đúng hai cột transition (defensive_transition: LB—LDM `C*`, RB—RDM `C*`, LB—LW `H*`,
   LDM—LW `H*/C*`, ...; attacking_transition: LDM—RDM `C`, ...). T3 từng dùng quy ước
   "`*` khớp với mọi trạng thái không-NGẮT" (MEASURE §7) — nhưng đó là quy ước đo của T3,
   delta §6 **không nhắc tới, không nhận, không thay**. Implementer không có luật để tính tử số
   cho các transition rơi vào cell `*`.
2. **Cell N không có mapping.** Với permanent lines, N = NGẮT-rest (chỉ 2 cell: LDM—CAM/RDM—CAM
   ở organised_defence). Delta không viết N ↔ NGẮT-rest; một người đọc có thể map N ↔ NGẮT-phase
   (vì ma trận ghi chung "N = NGẮT"). Cần một câu.
3. **Tick switch S: nguồn và độ phân giải chưa định nghĩa.** S lấy từ đâu — summaries 1 Hz
   (sai số tới 1 s trên cửa sổ 5 s = 20%) hay từ `lastPhase` đổi trong `lineHoldTick` (tick-chính xác,
   nhưng không export)? `LineTraceRecorder` có `lastSwitchTick` nội bộ nhưng không export.
   Delta chỉ nói "bảng D7-causal per-switch (S, P, tử, mẫu, tỉ lệ) trên probe seed 8 + A/B 10 seed"
   mà không nêu script nào tính, S lấy từ nguồn nào.
4. **Cổng "≈ tỉ lệ ngẫu nhiên" không có số.** "D7-causal ≈ tỉ lệ ngẫu nhiên (tử/mẫu ≈ tỉ lệ
   transition về-ma-trận trong toàn trận — tức switch không gây ra gì hơn nhiễu nền)" — "≈"
   là bao nhiêu (trong 5pp? 10pp? kiểm định nào?), và "tỉ lệ transition về-ma-trận trong toàn trận"
   tính thế nào (gộp mọi line/phase? per-line? có loại phase/mirror/frozen như tử số không?).
   Không có hai số này thì cổng fail không áp dụng được — implementer và QC sẽ cãi nhau
   bằng cảm tính, đúng điều delta §2 cấm.
   (Phụ: cột ma trận ghi "Final third" trong khi phase label là `organised_attack` — mapping
   này hiển nhiên với người đọc design nhưng delta §6 không ghi; thêm một dòng cho chặt.)

**Yêu cầu sửa:** Nhận hoặc thay quy ước `*` của T3 (ghi rõ vào §6); ghi mapping N ↔ NGẮT-rest
cho permanent lines; nêu nguồn + độ phân giải của S (khuyến nghị: tick `lastPhase` đổi trong
`lineHoldTick`, export qua recorder/summary); định nghĩa tỉ lệ ngẫu nhiên baseline (công thức
tính, có loại phase/mirror/frozen không) + ngưỡng "≈" bằng số (vd chênh < 5pp, hoặc kiểm định
ghi rõ); ghi mapping cột "Final third" ↔ `organised_attack`.

### Q10-11 — Cần sửa — §9 traceability: hàng LH-04 vẫn ghi aspiration thành cổng

**Mô tả:** LAP vòng 10 (Hole 16) phát hiện §2 và §9 mâu thuẫn về cổng flicker và sửa —
nhưng chỉ sửa **một** trong hai chỗ §9 nói về flicker. Chỗ còn lại vẫn mâu thuẫn.

**Bằng chứng:**

- §2 (sau sửa R10): cổng cứng là flicker > 50% tỉ lệ v1 (> 21% fail); "< 10% là aspiration".
- §9 mục "Đo T3 tái đo" (sau sửa R10): "cổng cứng §2 là ≤ 50% tỉ lệ v1 (> 21% fail); mục tiêu
  aspiration < 10% — đo trên probe T3, báo cả hai số" — đã khớp.
- Nhưng §9 **hàng traceability LH-04** vẫn viết: "LH-04 → §3+§6 → MEASURE-T4 → **flicker < 10%,
  LDM—RDM < 20%**." — trình bày < 10% và < 20% như kết quả cổng của hàng này, trong khi
  §2 nói < 10% chỉ là aspiration và §4 nói < 20% là "mục tiêu đo, không phải cổng cứng:
  cổng cứng là test unit". Một implementer đọc bảng traceability sẽ tưởng flicker < 10% là cổng
  bắt buộc — đúng mâu thuẫn mà LAP R10 tuyên bố đã sửa.
- LAP-10X-T4.md vòng 10 chỉ kiểm "§2 khớp §9" ở mục "Đo T3 tái đo" mà không quét hàng
  traceability — cùng lỗi quét không hết như LAP tự nhận ở phần bổ sung ("5 ô").

**Yêu cầu sửa:** Sửa hàng LH-04 thành: "flicker ≤ 50% tỉ lệ v1 (cổng cứng §2); aspiration < 10%
(báo số); LDM—RDM < 20% là mục tiêu đo (cổng cứng là test unit §4)". Sau sửa, grep toàn file
các chuỗi "< 10%" và "< 20%" để chắc không còn chỗ nào trình bày aspiration thành cổng.

### Q10-12 — Khuyến nghị — §5.2: P-c thu hẹp phạm vi mà không ghi

T1 §2A.2 định nghĩa P-c là "Nước đi tiếp theo của **đồng đội / đối thủ** — đồng đội sắp chạy chỗ
đâu, **đối thủ sắp xuyên tuyến / đổi cánh** đâu", và bảng theo vai trò ghi LB/RB đoán P-c
"cánh đối phương sắp đổi cánh". Delta §5.2 chỉ sinh P-c từ run của đồng đội (neighbour qua
`LINE_GRAPH_4231` — line nội bộ đội). Phần đoán đối thủ biến mất khỏi T4 mà không có một dòng
nào ghi thu hẹp phạm vi (không như P-a, được hoãn công khai với B-24 mới).
**Yêu cầu:** Thêm một dòng vào §5.2 hoặc §7: "P-c đối thủ (đoán xuyên tuyến/đổi cánh) ngoài T4 —
chưa có tín hiệu run của đối thủ trong tầm đo này; ghi mở cho vòng sau."

### Q10-13 — Khuyến nghị — §9 vs §5: hai mức gộp khác nhau, một cổng quá yếu

§5.1 tiêu chí fail: "prediction P-b sinh ra = 0 **trên 10 seed**" (gộp 10 trận).
§9 đo T3 tái đo: "Predictions: P-b + P-c > 0 **/ trận**" (từng trận).
Hai mức gộp khác nhau: P-b = 0 trên 9 seed nhưng > 0 trên 1 seed thì pass §5.1 mà fail §9
ở 9 trận. Ngoài ra "> 0/trận" là cổng quá yếu — 1 prediction trong cả trận cũng pass,
trong khi store refresh hàng trăm lần/trận thì số kỳ vọng phải lớn hơn 0 rất nhiều.
**Yêu cầu:** Thống nhất mức gộp (khuyến nghị: cổng theo trận như §9, vì đó là mức đo);
đặt sàn tối thiểu có ý nghĩa thay vì > 0 (vd P-b/trận ≥ số lần store refresh có target mới —
hoặc ít nhất ghi rõ "> 0 chỉ là smoke test, phân phối mới là bằng chứng chính").

### Q10-14 — Khuyến nghị — §5.1: snapshot membership là di sản của thiết kế đã bị thay

Delta §5.1 viết: "snapshot membership (khóa `name|side`, trong `LineHoldState`) cập nhật sau
mỗi lần diff ở call site". Ba vấn đề nhỏ: (a) không có tên field — `LineHoldState`
(`line-hold.ts:547-561`) hiện có `byLine/byPlayer/predictions/phaseStartLen/lastPhase/clocks`,
không có field snapshot nào; (b) ở hook tại call site, snapshot bền là **không cần thiết**:
hook đọc membership cũ (từ `this.anticipation` trước khi gọi) và mới (sau khi gọi) ngay tại chỗ —
không cần lưu qua các lần gọi; (c) snapshot là di sản của LAP vòng 5 (thiết kế diff ở
`lineHoldTick`), đã bị vòng 9 thay bằng hook tại call site — delta giữ lại câu này mà không
dọn. **Yêu cầu:** Hoặc xóa câu snapshot khỏi §5.1, hoặc định nghĩa tên field + lý do cần nó
(trường hợp nào hook không đọc được membership cũ trực tiếp?).

### Q10-15 — Khuyến nghị — "3 fail cũ" phụ thuộc recal chưa commit

Delta §1/§9 dùng cổng "không fail mới ngoài 3 fail cũ (2 d3-gk + `sim.test.ts:117`)".
fixReport_7 ghi rõ: "Goal-kick test PASS — **chỉ nhờ recal `>4` chưa commit trong working tree**
(`engine/test/restarts.test.ts`, không phải của vòng này, không commit ở đây)".
Baseline suite của delta vì vậy phụ thuộc vào một thay đổi test **chưa commit** — nếu recal đó
bị revert hoặc sửa khác đi trước khi T4 chạy suite, tập "fail cũ" đổi (goal-kick fail trở lại)
và cổng §1/§9 sẽ đọc sai (tưởng fail mới, hoặc ngược lại). Delta không nhắc phụ thuộc này.
**Yêu cầu:** Thêm một dòng vào §1/§9: cổng suite được đo với trạng thái recal `>4` nào
(commit nào / working tree nào); nếu recal đổi thì baseline "3 fail cũ" phải đo lại trước khi
áp cổng.

## §3. Những gì đã kiểm và ĐÚNG (ghi lại để vòng sửa không phá)

- **§1 vị trí flip:** `sim.ts:2297` `const gPull = this.config.lineHoldGPull ?? 0;` ✓.
  Grep `lineHoldGPull` trên `engine/src` + `engine/test`: chỉ `types.ts:103`,
  `sim.ts:2297`, comment `line-hold.ts:32` — không có chỗ truyền tường minh nào khác trong engine ✓.
  Hai call site `updateAnticipation` đúng là `:2272` và `:3833` (grep toàn `engine/src`, trừ file
  `.orbit-bak`) ✓; `:2272` destructure `{ target, scored }`, `:3833` destructure
  `{ target, lead, scored, targetEst }` ✓ (nhưng xem Q10-01: có `scored`/`target` trong scope
  không đồng nghĩa có lead point từng receiver).
- **§3 số học:** 7 ô, midpoint, test vector, shoelace 160 m², tam giác LDM—LW—CAM 297 m²
  (LAP R2) — tính lại đều đúng ✓. Grep "5 ô" trong delta = 0 — LAP supplement đã sửa đủ ✓.
  Anchor fixture khớp `SLOT_ANCHOR` (`line-hold.ts:71-81`): LCB [24,26], RCB [24,42],
  LB [25,10], LW [65,12], RB [25,58], RW [65,56] ✓.
- **§4(a) diện tích nghỉ:** shoelace LDM [38,26], RDM [52,42], CAM [65,34] = **160,0 m²** ✓.
- **§6 cửa sổ 150:** `phaseAt` đúng là `recentRegain = tick - lastPossessionTick <= 150`
  (`sim.ts:1706`); sau 150 tick trả phase ổn định ✓. Ma trận §3.8 đúng 25 line × 6 phase ✓.
- **B-21 số liệu:** pooled D9(a) g=0.25 tính lại từ `b21-fixed-sign.json` = 4,570 m
  (delta ghi 4,569 — lệch làm tròn 0,001, không đáng kể); (b) pooled 69,1% ✓;
  per-seed 4,527 / 4,531 / 4,650 ✓; bảng play g=0.25 trong fixReport_7 khớp file ✓.
  Băng baseline IMPLEMENT §6.1 (goals [1,4], shots [7,17], offsides [8,18], fouls [8,15],
  passes [634,691], passFailed [381,441], corners [0,1], saves [0,5]) khớp fixReport_7 ✓.
- **C15:** md5 hai nguồn tự tính lại trên disk khớp INSTRUCTION-CHECK-T4.md ✓ (xem §0).
- **Bối cảnh §0:** QC8 FAIL 0 Chặn / 0 Cần sửa / 2 Khuyến nghị (chỉ trình bày) ✓ (`audit_8.md` §1);
  QC9 PASS 0/0/0 ✓ (`audit_9.md` §1); suite fix round 7: 210/213, 3 fail cũ ✓ (fixReport_7);
  T3 flicker 42,1% (49.236/116.911), LDM—RDM đứt 89% thời gian phòng ngự, đứng yên 24–26%
  vs thật 7,5% ✓ (MEASURE §§4/7/9).
- **LAP-10X-T4 — 17 hole, đã kiểm từng sửa có thật trong delta không:**
  R1 (FB trung điểm + 7 ô + vector) ✓; R2 (đơn điệu + phạm vi) ✓ (nhưng xem Q10-09 về điều kiện g=0);
  R3 (reset timer + sample = committed) ✓; R4 (warning committed→committed + D9) ✓;
  R5 (snapshot + blind spot — **đã bị R9 thay thế**, delta §5.1 ghi "Caveat LAP R5 được giải quyết" ✓);
  R6 (neighbour permanent-only + runner tự loại) ✓; R7 (check-list §1) ✓ (nhưng xem Q10-06:
  checklist bỏ sót nhánh gain=0 của script A/B); R8 (giải thích 150 + permanent-only) ✓;
  R9 (dời trigger khỏi `lineHoldTick`) ✓ về vị trí site (nhưng xem Q10-01/Q10-04: LAP chỉ kiểm
  `scored`/`target` trong scope, không kiểm lead point từng receiver và không kiểm scope của `tick`);
  R10 (khớp cổng flicker + vector + LH-06 partial) ✓ một phần — **sót hàng traceability** (xem Q10-11).
  Kết luận LAP "17/17 đã sửa" là **chưa đủ**: R10 sót 1 chỗ, R7 sót 1 nhánh, R9 kiểm thiếu 2 điểm.

## §4. Phán về §5.3 P-a hoãn (B-24 mới) — CHẤP NHẬN ĐƯỢC

P-a hoãn trong T4 là **chấp nhận được, không phải lý do FAIL**. Lý do:

- Delta nói đúng về engine hiện tại: không có tín hiệu precursor nào cho "đợt tấn công sắp hỏng /
  sắp đoạt bóng". `scorePassTargets` chỉ xếp hạng receiver (trả `scored` + `target`, không có
  xác suất mất bóng — đã đọc `sim.ts:3448-3470`); phase clocks chỉ đếm thời gian.
  Mọi trigger P-a đặt ra trong T4 đều phải bịa một ngưỡng (vd "best score < X") — bịa ngưỡng
  là vi phạm BLANK discipline của nhà. Hoãn + mở BLANK mới B-24 là cách làm đúng luật nhà.
- Delta ghi rõ hoãn, ghi rõ lý do, ghi rõ điều kiện mở (tracking hoặc tín hiệu P1-side mới),
  có điều khoản leo thang ("nếu design QC thấy P-a bắt buộc thì vòng DỪNG ở P-a, báo parent —
  không bịa trigger"), và §9 ghi rõ LH-06 chỉ COVER MỘT PHẦN ở T4.
- **Nhưng phán rõ về mục tiêu:** vì P-a là loại đoán mà §2A.2 ghi là đoán mạnh nhất của
  LCB/RCB/LDM/RDM/CAM (đúng các vị trí T4 đang sửa), và vì LH-06 chỉ cover một phần,
  **T4 không đóng được REQ-LH-07** ("trận sim đá như trận thật, từng cầu thủ — awareness +
  prediction theo phase + line") một mình. REQ-LH-07 chỉ đóng khi P-a có trigger thật ở vòng sau
  (B-24 được điền) + P-b/P-c đã sửa xong các lỗi Chặn trên. Delta không được tuyên bố T4
  "xong REQ-LH-07" ở bất cứ đâu — hiện tại delta không tuyên bố như vậy, giữ nguyên như vậy.

## §5. Kết luận — delta PHẢI SỬA RỒI QC LẠI, không implement ngay

1. **4 Chặn (Q10-01 … Q10-04)** đều nằm ở §5 — nửa prediction của T4. Trong đó Q10-01 và
   Q10-02/Q10-03 là lỗi **không implement được như viết** (thiếu dữ liệu / mâu thuẫn nội bộ),
   không phải lỗi diễn đạt. Sửa chúng sẽ đổi thiết kế §5 (ranh giới §2A.3, trường mới trong
   `LinePrediction`, hoặc mô hình identity của P-c) — đó là việc của design, không phải của
   implementer, và không được để implementer tự chọn trong lúc code.
2. **7 Cần sửa (Q10-05 … Q10-11)** — §1, §2, §4, §6, §9 đều có chỗ phải viết lại cho chặt
   trước khi implement (đặc biệt Q10-06: checklist flip phải sửa script đo trước khi flip,
   nếu không cổng A/B của chính §1 không kiểm được).
3. **Thứ tự sửa khuyến nghị:** §5 trước (§5.1 đónPosition + §5.2 bearing/resolver/identity là
   một cụm — sửa xong phải chạy lại LAP ít nhất 1 vòng trên §5, vì sửa identity P-c có thể
   đổi cả trigger và bằng chứng); sau đó §1 (Q10-06) + §6 (Q10-10) + §2 (Q10-07) +
   §4 (Q10-09) + §3 (Q10-08, chỉ đổi lời) + §9 (Q10-11, một dòng).
4. Sau sửa, **QC độc lập vòng 11** kiểm lại toàn bộ delta (đặc biệt 4 Chặn + Q10-06/Q10-10),
   rồi mới giao implementer. Không ghi `☑ Done`, không ghi `green_bug_free` — vòng này
   ☐ Not done.

## §6. Evidence index (file đã đọc — verify trên disk)

| File | Đã dùng để kiểm |
|------|-----------------|
| `DESIGN-T4-DELTA.md` | Đối tượng QC chính, §§0–10 |
| `LAP-10X-T4.md` | 17 hole — kiểm lại từng sửa (§3) |
| `DESIGN-LINE-HOLD-4231.md` | §1.1 anchors, §2A.2/§2A.3, §3.1–§3.4, §3.8 (25×6), §4.1–§4.4, §5.7-D7/D9, §6.1–§6.2, §7.1 (B-03/B-15/B-16/B-19/B-22/B-23), §7.2 |
| `MEASURE-LINE-HOLD.md` | T3: flicker 42,1%, LDM—RDM 89%, frame t=2706 (0,0 m / 0,1 m / 0,3 m²), đứng yên 24–26% |
| `audit/vong-07/fixReport_7.md` | B-21 (D9 4,569 m / 69,1%, gain 0.25), suite 210/213, recal goal-kick `>4` chưa commit |
| `audit/vong-08/audit_8.md` §1 | QC8 FAIL 0/0/2 (chỉ trình bày) |
| `audit/vong-09/audit_9.md` §1 | QC9 PASS 0/0/0 |
| `INSTRUCTION-CHECK-T4.md` | C15 — md5 tự tính lại khớp |
| `engine/src/line-hold.ts` | `SLOT_ANCHOR` :66, `LINE_GRAPH_4231` :103, `REST_POS` :184, `lineState` :219, `linePull` :279, `phaseDeformationOffset` :312, `appendRunEntry` :339, `createLinePrediction` :398, `bearingDiff` :422, `resolveRunPrediction` :471 (check identity :476, ghi đè `note` :489), `resolveBallPredictionOnPossessionLoss` :447, `ballArrivalPoint` :502, `LineHoldState` :547, `d9LiteralFromSamples` :771 |
| `engine/src/sim.ts` | `updateAnticipation` :862, `currentRun` :927 + `issue()` :1017, `intentTarget` :2138, `lineHoldTick` :2296 (gPull :2297, otherActive :2397-2406, resolution loop :2486-2491), call site :2534 (`tick % 6`), `scorePassTargets` :3448 (lead chỉ cho target :3625-3628), decide :3833, flight out-of-bounds :4239-4241, `resolvePassFlight` :4324 (caller :4265), `phaseAt` :1702 (`recentRegain <= 150` :1706), `adjustedAnchor` :792 |
| `engine/src/offball.ts:23` | `M2_TOP_K = 3` |
| `engine/src/types.ts:103` | `lineHoldGPull?` |
| `cycles/.../measure-line-hold-ab.ts:84` | Chỉ truyền gain khi ≠ 0 |
| `cycles/.../probe-t3-perline.ts:25-32` | Không truyền gain (dùng default) |
| `cycles/.../b21-fixed-sign.json` | D9(a) pooled tính lại 4,570 m; per-seed 4,527/4,531/4,650 |
| `cycles/.../ab-baseline.json` | Băng baseline 10 seed |

*— QC thiết kế độc lập vòng 10, 2026-11-14. Không sửa file nào khác, không commit/push/deploy.*
