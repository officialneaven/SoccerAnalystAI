# Fix report vòng 10 — sửa DESIGN-T4-DELTA.md theo audit_10.md (QC thiết kế độc lập)

- **Vòng QC:** `audit/vong-10/audit_10.md` — verdict **FAIL: 4 Chặn, 7 Cần sửa,
  4 Khuyến nghị** (Q10-01…Q10-15). Delta không được implement ngay.
- **Vòng sửa này:** fixReport_10 (coordinator sửa delta; không tự approve —
  QC độc lập vòng 11 kiểm lại trước khi giao implementer).
- **Ngày:** 2026-11-14.
- **File sửa duy nhất:** `DESIGN-T4-DELTA.md` (delta, không sửa design T1,
  không sửa code, không commit/push/deploy).
- **File này:** `audit/vong-10/fixReport_10.md`.

## §0. Verify trước khi sửa — claim QC kiểm lại trên disk

Mọi claim Chặn/Cần sửa của QC10 đã verify lại bằng đọc code/file thật trước
khi sửa (không sửa theo lời QC mà chưa kiểm). Kết quả:

| Claim QC | Verify | Kết quả |
|---|---|---|
| Q10-01: `scored` không có lead; `lead` chỉ cho target; M2_TOP_K=3 | `sim.ts:3448-3470` (return type), `:3625-3628` (`lead = mLead` khi best score), `:3543` (`mLead` tính trong vòng lặp), `offball.ts:23` | **ĐÚNG** — 2/3 store member không có lead point |
| Q10-02: resolver ghi đè `note` (:489); `LinePrediction` chỉ có `note` là text tự do | `line-hold.ts:382-397` (type), `:471-495` (resolver), `bearingDiff` tại `:422` (QC ghi :449-452 — sai số dòng, không sai substance) | **ĐÚNG** (sai số dòng `bearingDiff` ghi nhận, không ảnh hưởng fix) |
| Q10-03: identity check `:476`; chỉ `resolvePhasePrediction` được gọi trong `sim.ts`; 6 site `closeRunEntry` | grep `resolveRunPrediction\|resolveBallPrediction\|resolvePhasePrediction\|ballArrivalPoint` trong `sim.ts` (chỉ import `:167` + gọi `:2489`); `closeRunEntry(` tại `:898, :935, :980, :985, :1007, :2560` | **ĐÚNG** |
| Q10-04: `(rx, ry)` sau reflect tại site; HOLD → `[p.x, p.y]`; `currentRun` không có tham số `tick` | `sim.ts:1017-1043` (issue closure, `reflectAtEdge` `:1021`, `appendRunEntry` dùng `this.tick` `:1043`), `:2138-2146` (HOLD), `:927` (chữ ký `currentRun`) | **ĐÚNG** |
| Q10-05: site `resolvePassFlight` `:4324`, gọi tại `:4265`; nhánh ra ngoài `:4239-4241` | đọc `sim.ts:4324-4445` (5 đường ra + success); `changePossession` callers (9 site + def `:5434`) | **ĐÚNG** (số dòng nhánh xem §3 LAP F-R1 — QC lệch 1–6 dòng, đã sửa) |
| Q10-06: ab script `:84` chỉ truyền gain khi ≠ 0; recal `>4` chưa commit | `measure-line-hold-ab.ts:84` (`...(gain !== 0 ? { lineHoldGPull: gain } : {})`); `git status` (`engine/test/restarts.test.ts` M) | **ĐÚNG** |
| Q10-08: §3.4 "Khoảng tách là BLANK" | DESIGN `:562` | **ĐÚNG** |
| Q10-09: veto loop `sim.ts:2397-2406`, veto `:2401`; `lineState` chỉ nhận `triOtherEdgesActive` | đọc cả hai đoạn | **ĐÚNG** |
| Q10-10: cell `*` + cell N trong ma trận §3.8; quy ước `*` của T3 | DESIGN `:622-668` (ma trận, `*` = phụ thuộc vai trò); MEASURE `:339` ("cell `*` … được tính khớp với mọi trạng thái…") | **ĐÚNG** |
| Q10-11: hàng LH-04 vẫn ghi aspiration thành cổng | đọc §9 delta (bản trước sửa) | **ĐÚNG** |
| Q10-12: T1 §2A.2 P-c gồm đối thủ | DESIGN `:361` ("Nước đi tiếp theo của đồng đội / đối thủ…") | **ĐÚNG** |
| Q10-14: `LineHoldState` không có field snapshot | `line-hold.ts:547-561` (fields: byLine/byPlayer/predictions/phaseStartLen/lastPhase/clocks) | **ĐÚNG** |
| Q10-15: recal phụ thuộc | `git status` (xem Q10-06) + fixReport_7 | **ĐÚNG** |

**Số liệu allowance §1 (Q10-06) tính lại bằng script** từ
`ab-baseline.json` (g=0, 10 seed) + `b21-fixed-sign.json` (gains × seeds
42/1/2): SD per-seed ở g=0 (goals 1,17; shots 2,96; offsides 2,94; fouls
2,43; passes 20,55; passFailed 17,49; corners 0,46; saves 1,27); paired
delta g=0.25−g=0 (goals [0,−2,−1]; shots [3,−1,−5]; offsides [−3,−1,−3];
fouls [−1,−5,1]; passes [72,−27,−15]; passFailed [−4,−32,43]; corners
[0,0,−1]; saves [2,2,0]). Allowance = [min − ceil(SD), max + ceil(SD)].
Script tính: `/tmp/paired3.py` (đã chạy, không lưu — tính lại được từ 2 file
JSON trên).

## §1. Fix từng finding (Q10-01…Q10-15)

| ID | Mức | Quyết + sửa trong delta |
|---|---|---|
| Q10-01 | Chặn | **Chọn (a):** mở rộng kiểu trả về của `scorePassTargets` thành `scored: {m, score, lead: {x, y}}[]` với `lead = mLead` (đã tính sẵn trong vòng lặp `:3543`). Chỉ đổi kiểu trả về — không đổi logic scoring, không đổi cap, không thêm `perceivedMate` call (cổng §9.4 giữ nguyên vì số call không đổi). §5 intro + scope §2A.3 sửa theo đúng một chỗ này. Phương án (b) (chỉ đo target) bị loại: mất 2/3 store. |
| Q10-02 | Chặn | **Chọn (a):** thêm field `predictedBearing: number | null` vào `LinePrediction` (`createLinePrediction` thêm tham số); resolver đọc field này để tính sai số góc, không ghi đè nó. "Không đổi resolver" bị bỏ — thay bằng "đổi đúng 2 chỗ trong `resolveRunPrediction`" (xem Q10-03). |
| Q10-03 | Chặn | **Chọn (a):** predictor = neighbour (giữ luật "runner KHÔNG tự dự đoán"); resolver match theo `predictedEvent` (`run:<tên runner>`) + `playerSide` thay vì `playerName`. Wiring: vòng sweep trong `lineHoldTick` sau vòng phase-resolution (quét ngược `runLog`, dừng khi `startTick < predictedAtTick`, match `startTick === predictedAtTick` + tên + side) — không hook 6 site `closeRunEntry`. |
| Q10-04 | Chặn | Đổi nguồn bearing: bearing của hướng run ĐƯỢC LỆNH `(rx, ry)` sau `reflectAtEdge`, quy home frame bằng `bearingBetween(mirrorToHome(...))` (hai hàm đã có). P-c không còn gọi `intentTarget` / đọc `offBallIntent` — trường hợp HOLD suy biến biến mất. `pcMissingTarget` định nghĩa lại: đếm `(rx, ry)` suy biến (phải = 0 theo thiết kế; > 0 = bug). Câu lệnh mẫu dùng `this.tick` (không còn biến `tick` trần). |
| Q10-05 | Cần sửa | Bảng mapping 6 đường ra của `resolvePassFlight` (`:4324`) + nhánh ra ngoài (`:4239-4241`) — mỗi đường resolve P-b của target với note lỗi + cờ, `correct` null; shot/corner flight loại ra. Pre-kick → `resolveBallPredictionOnPossessionLoss` (correct: false) hook tại `:3294` "tackle won" (site pre-kick duy nhất trong 9 caller `changePossession`). "Hủy": GIỮ trong trace với note "hủy: ra store tick N"; tỉ lệ hủy = #note "hủy:" / #P-b sinh. (Số dòng nhánh sửa theo LAP F-R1 — xem §3.) |
| Q10-06 | Cần sửa | (a) Script A/B `:84` phải truyền `lineHoldGPull` tường minh CẢ KHI gain = 0 — sửa TRƯỚC khi flip. (b) Probe truyền gain tường minh theo mục đích đo. (c) Tiêu chí A/B thành paired-delta theo seed + bảng allowance (tính từ B-21 + SD g=0 — xem §0). (d) D9 thành so sánh chiều (pooled 0.25 ≤ 0.05; per-seed ≥ 8/10 giảm — cho phép ≤ 2 tăng nhiễu, cùng tỉ lệ B-21 2/12; pooled (b) 0.25 ≤ 0.05) — bỏ dung sai ±0,05 m / +1pp. A/B chạy gains {0, 0.05, 0.25} × 10 seed. (e) Sửa câu tóm tắt §1 (probe T3 là user của default). |
| Q10-07 | Cần sửa | "Gần 0" = flicker ≤ 5% (quy ước thiết kế: ≈ 1/8 baseline 42,1%, 1/4 cổng cứng 21%). Tập ứng viên N CỐ ĐỊNH: p50/p75/p90/p95 thời gian flip-back, làm tròn lên chu kỳ nguyên + N=1. Fallback: không N nào thỏa cả hai điều kiện → DỪNG + báo cáo. Dwell: trung vị thời gian ở committed state từ probe rerun ở N, toàn bộ (line, phase); baseline N=1 từ `t3-probe-seed8.json`. `suppressedFlips` schema: `{ total, perLine, perPhase }`; kiểm total trong [0,5×, 2×] của (flip-back v1 − flip-back sau N). |
| Q10-08 | Cần sửa | **Không đổi số — chỉ đổi lời:** cột "Suy ra từ" thành "QUY ƯỚC thiết kế tạm" + cách đọc khác đã loại cho từng ô (trung điểm = điểm đối xứng duy nhất không thêm tham số tự do; "giữa" có thể là bất cứ điểm nào trên đoạn; "dâng lên" có thể là bất cứ x nào 25–65). Ghi thêm: 7 ô đổi độ dài nghỉ suy ra (LB—LW 40,0→20,0 m; LDM—RDM defence 14,0→21,3 m); nhất quán B-23 chưa kiểm được (B-23 BLANK); ma trận chưa rà lại. |
| Q10-09 | Cần sửa | (a) "Phạm vi" §4 sửa thành vòng `triOtherEdgesActive` (`sim.ts:2397-2406`, veto `:2401`); `lineState` chỉ nhận đầu vào. (b) Diff đơn điệu CHỈ chạy ở g=0 (probe gain tường minh 0); ở g=0.25 chỉ báo, không kết tội. (c) §8 B-17: 160 m² là diện tích NGHỈ; live t=2706 chỉ 0,3 m²; B-17 giữ BLANK. |
| Q10-10 | Cần sửa | Nhận quy ước `*` của T3 (khớp mọi trạng thái không-NGẮT) vào §6. Mapping N: permanent lines N ↔ NGẮT-rest (2 cell LDM—CAM/RDM—CAM organised_defence); phase/mirror N ↔ NGẮT-phase (đã loại khỏi D7). "Final third" ↔ `organised_attack`. S: tick `lastPhase` đổi trong `lineHoldTick`, export qua recorder (`lastSwitchTick`). Baseline ngẫu nhiên: tỉ lệ transition về-ma-trận toàn trận, cùng loại trừ (permanent only, loại frozen); "≈" = vượt baseline quá 5pp mới tính là nhân quả (quy ước thiết kế). |
| Q10-11 | Cần sửa | Hàng LH-04 sửa thành: flicker ≤ 50% tỉ lệ v1 (cổng cứng §2), aspiration < 10% (báo số); LDM—RDM < 20% là mục tiêu đo (cổng cứng là test unit §4). Grep "< 10%"/"< 20%" sau sửa: chỉ còn chỗ ghi aspiration (xem §2). |
| Q10-12 | Khuyến nghị | Thêm dòng §5.2 + hàng §7: P-c đối thủ (xuyên tuyến/đổi cánh) ngoài T4, ghi mở cho vòng sau. |
| Q10-13 | Khuyến nghị | Thống nhất mức gộp theo trận: §5.1 fail "P-b = 0 trên BẤT CỨ seed nào trong 10"; §5.2 tương tự. §9 "> 0/trận" ghi rõ là SMOKE TEST (bằng chứng chính là phân phối + counter). Counter `pbGenerated` vs `pbMemberEntries` phải bằng nhau; `pcMissingTarget = pcMissingEntry = 0`. |
| Q10-14 | Khuyến nghị | Xóa câu snapshot khỏi §5.1 (hook đọc membership cũ/mới ngay tại chỗ, không cần snapshot bền). |
| Q10-15 | Khuyến nghị | Thêm dòng §1 + §9: cổng suite đo với trạng thái recal `>4` hiện tại (working-tree, chưa commit); recal đổi thì đo lại baseline "3 fail cũ" trước khi áp cổng. |

## §2. Verify sau sửa (grep trên delta đã sửa)

- `grep "5 ô"` = 0; `grep "Không đổi resolver"` = 0;
  `grep "intentTarget(runner"` = 0; `grep "KHÔNG sửa .scorePassTargets"` = 0.
- `grep "< 10%"` / `"< 20%"`: 4 chỗ — tất cả ghi aspiration/mục tiêu đo,
  không chỗ nào trình bày thành cổng (§2 dòng 174; §9 dòng 646–647, 668–669).
- `grep "snapshot"`: chỉ còn §2 (re-snapshot lenPhaseStart — đúng nghĩa khác)
  + §5.1 câu XÓA (ghi rõ là di sản bị xóa).
- `grep "±0,05"`: 1 chỗ — trong câu "dung sai ±0,05 m cũ vô căn cứ" (nói về
  dung sai CŨ đã bỏ, không phải cổng hiện tại).

## §3. LAP focused trên §5 đã sửa (theo khuyến nghị QC10 §5.3 — chạy lại LAP trên §5)

Ba vòng focused, mỗi vòng đọc lại §5 đã sửa + code thật.

### F-R1 — §5.1 đối chiếu từng site/nhánh với code

**Kiểm:** (a) 2 call site `updateAnticipation` + destructure `scored` —
`:2272` `{ target, scored }`, `:3833` `{ target, lead, scored, targetEst }`
— sau mở rộng kiểu, `scored` mang `lead` từng mate: khớp, không hole.
(b) 9 caller `changePossession`: chỉ `:3294` "tackle won" là pre-kick;
4 caller trong `resolvePassFlight`, 1 trong `resolveCornerFlight`, 3 restart
— khớp phân loại trong delta, không hole.
(c) **Hole F-R1-1 (số dòng nhánh trong bảng mapping — QC lệch 1–6 dòng):**
`!f.kickSuccess` thực tế `:4330` (QC ghi :4331); intercept `:4351` (QC ghi
:4350); `recvDist > CONTROL_RADIUS_M` `:4356` (QC ghi :4359); first-touch
nhánh `:4383` (`changePossession` trong nhánh `:4389`); success
`carrier = target` `:4393` (delta cũ không ghi số). **SỬA:** bảng mapping
§5.1 đã sửa đúng 5 số dòng này (grep `resolvePassFlight` + đọc
`sim.ts:4324-4445`).

### F-R2 — §5.2 đối chiếu site sinh + sweep + resolver

**Kiểm:** (a) site `issue()` `:1017-1043`: `(rx, ry)` tại `:1021` (sau
`reflectAtEdge`), `appendRunEntry` dùng `this.tick` tại `:1043` — khớp,
không hole. (b) `bearingBetween` / `mirrorToHome` / `bearingDiff` (`:422`)
đều có trong `line-hold.ts` — khớp, không hole. (c) Quét ngược có chặn:
`appendRunEntry` chỉ 1 site (`:1043`), log append theo startTick tăng dần
— điều kiện dừng đúng, không hole. (d) Tên runner duy nhất theo side
(comment `RunLogEntry` `:323-327`) — match theo `predictedEvent` không
nhầm, không hole. (e) **Ghi nhận (không phải hole, không sửa):** resolver
hiện có đặt `eventTick = entry.startTick` và `leadTicks = startTick −
predictedAtTick` (= 0 với P-c vì prediction sinh tại run-open) — ngữ nghĩa
T1, T4 không dùng leadTicks của P-c làm bằng chứng (bằng chứng là sai số
góc); ghi lại để QC11 thấy đã xét, không đổi ngữ nghĩa T1 trong vòng này.

### F-R3 — Bằng chứng §5 có tính được từ trace không

**Kiểm:** (a) `runLog` export trong `MatchResult` (`types.ts:327`, đủ
start/end) — script recompute bearing thực được: khớp, không hole.
(b) **Hole F-R3-1 (counter không có nhà/export):** delta nêu 4 counter
(`pbMemberEntries`, `pbGenerated`, `pcMissingTarget`, `pcMissingEntry`)
mà không nêu chúng sống ở đâu và script đọc bằng đường nào.
**SỬA:** thêm §5.4 — 4 counter là field của `LineHoldState` (khởi tạo 0);
export qua `counters` trong object `lineHold` (`sim.ts:5599`) + khai báo
shape `types.ts:317`.
(c) **Hole F-R3-2 (shape khai báo thiếu field):** runtime export
`predictions: this.lineHold.predictions` (`sim.ts:5601`) mang đủ field,
nhưng shape khai báo ở `types.ts:323` chỉ liệt kê tới `note` — thiếu
`đónPosition` (đã thiếu từ T1) và sẽ thiếu `predictedBearing` mới.
**SỬA:** §5.4 yêu cầu thêm cả hai field vào shape khai báo `types.ts:323`
(để script đo đọc type-safe); không đổi runtime export.

## §4. Đổi số vòng QC (do design QC FAIL)

Kế hoạch gốc: design QC `audit/vong-10/` → implement → implementation QC
`audit/vong-11/`. Vì design QC vòng 10 FAIL và vòng này là fix + LAP lại,
cần QC độc lập kiểm lại design ĐÃ SỬA trước khi implement — vòng đó là
**audit/vong-11/** (design re-QC). Implementation QC dời thành
**audit/vong-12/**. CYCLE-README hàng T4 cập nhật theo (xem dưới).
Không ghi đè vòng cũ: audit_10.md giữ nguyên, fixReport_10.md nằm cùng
`audit/vong-10/` (fix report của vòng đó, đúng quy trình audit theo vòng).

## §5. Còn mở / chờ QC vòng 11

- P-a hoãn (B-24) — QC10 chấp nhận, không sửa.
- F-05 hiệu năng — vẫn mở, chờ Danny (không thuộc vòng này).
- 5pp (D7 "≈") và 5% (flicker "gần 0") là quy ước thiết kế, đã ghi rõ là quy
  ước (không phải số đo) — QC11 phán xem có chấp nhận không.
- Allowance paired-delta §1 suy từ 3 seed B-21 — QC11 kiểm lại phép tính
  (file + phương pháp ghi trong §0).
- Không ghi `☑ Done`, không ghi `green_bug_free` — vòng này ☐ Not done cho
  tới khi QC11 PASS.
