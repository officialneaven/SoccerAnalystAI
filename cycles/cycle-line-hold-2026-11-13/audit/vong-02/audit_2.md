# Audit vòng 2 — Design line-hold 4-2-3-1, fix round 1 (cycle-line-hold-2026-11-13)

- **Ngày**: 13/11/2026
- **Người audit**: QC độc lập (subagent riêng, không viết design, không viết fix)
- **ref**: `CYCLE-README.md` (REQ-LH-01..LH-07) + `SHAPE-LINES-4-2-1-3.md` §1–§2
  (21-line law + phase deformations, READ-ONLY) + `MAU-AUDIT-VONG.md` (template)
  + `engine/src/sim.ts` / `team-roles.ts` / `perception.ts` / `offball.ts`
  (đối chiếu mọi trích dẫn code) + `DESIGN-P1.md` §5/§4b (P1-REC, GK depth)
- **Phạm vi**: toàn bộ `DESIGN-LINE-HOLD-4231.md` sửa sau fix round 1 (1336 dòng)
  + `LAP-10X-DESIGN.md` (vòng 11–13 + ghi chú sửa vòng 10) — verify từng claim
  của fixReport_1, finding by finding (F-01..F-15), kiểm hồi quy những gì vòng 1
  đã thấy đúng, và tìm finding mới trong phần rework (§2A, §5.7, §6.4).
- **Vòng trước**: `audit/vong-01/audit_1.md` (FAIL, 15 findings: 3 blocker,
  6 major, 6 minor) + `audit/vong-01/fixReport_1.md` (fix round 1, designer).

## Phương pháp (độc lập, không tin claim của designer hay của fix report)

- Triangle: parse 21 edge từ bảng §1.2 bằng Python, parse 10 tam giác duy nhất
  từ bảng §1.3, tính diện tích từng tam giác theo anchor fixture thật
  (`engine/fixtures-mu-vs-arsenal.json`); đối chiếu từng số trong bảng diện tích §1.3.
- Matrix: parse bảng §3.8 bằng Python (25 hàng × 6 phase), đối chiếu 78 claim
  trạng thái trong §§3.1–3.6 (gồm cả 2 hàng mirror mới).
- Code: grep + đọc trực tiếp `sim.ts` (`perceivedMate` `:605`,
  `lastPossessionTick` `:4824`, `phaseAt` `:1629`, `intentTarget` `:2056`,
  gọi tại `:2137`, `microDecide` `:2096`, stagger `:2099`, `step` `:2209`,
  `anticipation` `:1776`, `anticipationContext` `:1781`, `updateAnticipation`
  `:824`, `buildAnticipationStore` `:871`, `scorePassTargets` `:3121`,
  `anticipationHoldTicks` `:1797`, `lineShift` `:2041`, `BLANK_OPEN_CAP_M`
  `:172`, `refreshTeamRoles` `:5175`, `snapshot` `:1674`, `run()` `:5191`,
  `adjustedAnchor` `:763`, `anchorFor` `:222`, ANCHORS `:205`),
  `team-roles.ts:43-71` (`roleInPossession`), `perception.ts`
  (`scanIntervalSeconds`, `BLANK_CONFIDENCE` 0.15, `halfLifeSeconds`,
  `isBlank`, `estimatedPosition`), `offball.ts` (caps 10/3/1.5 m),
  `DESIGN-P1.md` §5 (P1-REC, cap 1.5 m, `m2EntryX/Y`) + §4b (GK depth theo danger).
- Grep: mọi câu "thành công khi", "0 defect", "Bộ đếm nội bộ 30 Hz",
  "§3.7", "defPhaseClock", "NGẮT-rest", "LineHoldInput/LineHoldPlayerView/
  LinePrediction", "tick % 6 === 0", "stand%", "thành công", "chấp nhận".
- BLANK: kiểm B-01..B-16 đủ mặt trong §7.1; quét số mới trong §2A/§5.7/§6.4.

## A. Verify fix round 1 — từng finding F-01..F-15

| ID | Fix claim (fixReport_1) | Verify độc lập | Trạng thái |
|----|------------------------|----------------|------------|
| F-01 (blocker) | §2A mới (dòng 220–398) là core mechanism 2 tầng; §5.7 viết lại P1–P5 per-player + D1–D8 chẩn đoán; §6.4 viết lại; câu "Line-hold thành công khi: triangle-break giảm… stand% → 7.5%" đã xóa | ĐÚNG. §2A có đủ: §2A.0 vòng lặp per-player, §2A.1 bảng 11 slot (nhận biết → quyết định → chuyển động), §2A.2 P-a/P-b/P-c + bảng đoán mạnh nhất theo vai trò, §2A.3 nền P1 reuse-vs-mới, §2A.4 failure taxonomy 2 tầng (6 hàng thiếu awareness + 5 hàng đoán sai kèm cái giá), §2A.5 khối = tổng 11 quyết định, §2A.6 5 giới hạn ghi rõ. `grep "Line-hold thành công khi"` → 0 hit; `grep "thành công"` toàn file → chỉ còn P1/P2 gọi là "metric thành công chính" (per-player) + 1 câu trích dẫn lịch sử ở :1085 đã ghi rõ "như bản cũ viết (câu đó đã xóa". §5.7 header + §6.4 header đều chốt khung LH-07; D1–D8 ghi rõ "KHÔNG phải tiêu chí thành công"; `grep "stand%"` → 2 hit, cả hai đều là tham chiếu/mốc hoặc câu lịch sử, không còn câu nào đặt stand% làm tiêu chí. §6.4 mục 6 "nằm trong băng = nhiễu (chấp nhận được)" là guardrail toàn vẹn trận (định nghĩa nhiễu + yêu cầu giải thích khi ra ngoài băng), không phải cổng thành công tuyệt đối — chấp nhận được trong khung LH-07. | **CLOSED** |
| F-02 (blocker) | §1.3 viết lại: bảng diện tích + luật tam giác hình học + rút lại "Không có defect"; defect được quản lý (luật mở-tam-giác + B-04/Q-03 + đếm vào P4), không thêm line vá | ĐÚNG MỘT PHẦN — phần công khai đã xong, phần cơ chế quản lý chưa xong. Kiểm bằng máy: 21 edge parse từ §1.2, 10 tam giác duy nhất, 0 lỗi topo; diện tích tính từ anchor thật khớp từng số trong bảng (GK—LCB—RCB 152, LB—LCB—LDM 116, RCB—RDM—RB 228, CAM—LW—ST 165, CAM—ST—RW 165, LDM—CAM—LW 297, RDM—CAM—RW 143, LDM—LW—LB 467, RDM—RW—RB 453; nhỏ nhất > 0 là 116); tam giác suy biến DUY NHẤT là LDM—RDM—CAM = 0. `grep "0 defect"` → 2 hit, cả hai đều là câu "không được báo '0 defect'" (§1.3, §6.4 mục 2). Defect ghi rõ là mở (§1.3, §6.4 mục 2, LAP vòng 12, fixReport mục "Chưa sửa được") — không bị giấu. NHƯNG: cơ chế "đếm vào P4" không nối được với state machine (xem N-01): `lineState()` chỉ nhận độ dài, §4.4 bước 3 chỉ tính trạng thái theo độ dài so với L0 — không có bước nào đánh giá diện tích tam giác động, nên một line ở độ dài nghỉ mà tam giác duy nhất suy biến sẽ được tính là G trong khi §1.3 yêu cầu đếm vào P4. | **PARTIALLY FIXED** (xem N-01) |
| F-03 (blocker) | `defPhaseClock` mirror `phaseClock`: §3.6, 0–240 tick; 150–240 tick = `phaseAt` đã trả `organised_defence` nhưng burst vẫn chạy; burst-end BLANK B-13; §3.5 heading 0–5s → 0–8s; §5.5(a)/(c), §6.1, §6.3 cập nhật | ĐÚNG. `grep defPhaseClock` → 8 occurrence, đủ mặt ở §3.5 (:517), §3.6 (:547, :551), §4.4 (:719), §5.5 (:943), §6.1 (:1123), §6.3 (:1194), §7.1 B-13 (:1265). §3.6 ghi đúng 0–240 tick + khoảng [150, 240] cho tick kết thúc burst (B-13); §3.5 heading là "0–8s"; §5.5(c) viết lại theo đồng hồ. (Ghi chú nhỏ: fixReport ghi "10 hit" — đếm thực tế là 8; nội dung không thiếu section nào, chỉ là con số trong báo cáo lệch.) | **CLOSED** |
| F-04 (major) | Luật rest-vs-transient chốt ở §3.8 header + §5.0 mục 0; §5.1(b)(1) + §5.4(b) đánh dấu transient | ĐÚNG. Luật có mặt ở §3.8 header ("ma trận là trạng thái NGHỈ… §5 là transient") + §5.0 mục 0. §5.1(b)(1) ghi rõ "transient: rest của hai line này ở build-up là G"; §5.4(b) ghi rõ "rest của các line này ở organised defence là G". Parse ma trận 25 hàng × 6 phase, đối chiếu 78 claim trạng thái trong §§3.1–3.6 → **0 mismatch**. | **CLOSED** |
| F-05 (major) | Q-03 giữ lựa chọn "Tách", lý do đổi thành half-space; lý do tam giác cũ rút lại có bằng chứng số | ĐÚNG. Q-03 nay chọn "Tách" vì "MID 4 chỉ có 3 người thật, half-space TG/PG hở — LD-1"; lý do cũ rút lại với số đã kiểm bằng máy: tam giác LDM—LW—LB = 467 m², RDM—RW—RB = 453 m² (khớp tính toán của QC), 2 pivot cách nhau 14 m theo x, không "chồng nhau". | **CLOSED** |
| F-06 (major) | §4.1 thêm nghĩa NGẮT thứ ba (NGẮT-rest); line ở N không tham gia tam giác; triangle-break định nghĩa lại | ĐÚNG. §4.1 đủ 3 nghĩa (phase/rest/đứt) + chốt "line ở N KHÔNG tham gia tam giác" + hệ quả CAM—LW ở organised defence chỉ còn dựa vào CAM—LW—ST + định nghĩa lại triangle-break (mất mọi tam giác HÌNH HỌC mà mọi cạnh còn lại đều đang hoạt động). §3.8 chú (2) + §3.4 "N (N-rest…)" cập nhật theo. (`grep "NGẮT-rest"` → 3 dòng :653, :660, :744 — §3.4/§3.8 dùng dạng "N (N-rest…)" nên không bắt bằng chuỗi này; nội dung đủ.) | **CLOSED** |
| F-07 (major) | §6.1 Data plumbing: perceiver = hai đầu mút, độ dài = trung bình 2 chiều perceived; "Sim tính, module pure chỉ nhận giá trị thuần"; `LineHoldInput` / `Sim.lineHold` / `LineHoldPlayerView` / `LinePrediction`; `intentTarget(p, kind, tick, lineCtx?)` | ĐÚNG. §6.1 (dòng 1122–1166) đủ cả: perceiver, đường cho private vào module pure qua `lineHoldTick`, 4 kiểu dữ liệu, field `private lineHold: LineHoldState`. §6.2: `intentTarget` thêm tham số thứ tư tùy chọn `lineCtx`, microDecide đọc `this.lineHold` + truyền `byPlayer.get(p)`. Đối chiếu code: `perceivedMate(c, m, tick)` `:605` trả `{x,y,vx,vy,blank}` đúng như trích; `lastPossessionTick` private `:4824` ✓; `phaseAt` private `:1629` ✓; `intentTarget` `:2056`, gọi tại `:2137` trong microDecide ✓. (Phần tính toán offset biến dạng neo — không thuộc F-07 — vẫn thiếu, xem N-10.) | **CLOSED** |
| F-08 (major) | §5.7 hàng nguồn thứ 3 viết lại: bộ đếm line-state là việc mới của T2, không phải hạ tầng sẵn có | ĐÚNG. `grep "Bộ đếm nội bộ 30 Hz"` → 0 hit. Hàng nguồn thứ 3 nay ghi "Bộ đếm line-state (T2 build — KHÔNG phải hạ tầng sẵn có, sửa F-08)" + ghi rõ `sim.ts` có counters đo trận nhưng 0 counter line-state; `grep -c counter engine/src/sim.ts` → 26, khớp claim. | **CLOSED** |
| F-09 (major) | §1.1 + Q-01 viết lại theo `team-roles.ts:43-71`; lựa chọn DM-lùi đứng trên anchor sâu | ĐÚNG. Đọc trực tiếp `roleInPossession`: `build_up` DM → `BuildUp`; `progression` DM → `Progress`; `organised_attack` DM/MC → `Progress`; `attacking_transition` back → `Progress`, còn lại → `Attack`. Design ghi đúng cả 4 phase; Q-01 đứng trên anchor sâu [38,34] vs [52,34] ✓. | **CLOSED** |
| F-10 (minor) | B-12 → §3.9 | ĐÚNG. `grep "§3.7"` → chỉ còn 1 hit tại :1264, chính là ghi chú "(sửa F-10: bản cũ ghi §3.7, section này không tồn tại)". | **CLOSED** |
| F-11 (minor) | §6.2 hàng `step(tick)`: `lineHoldTick()` tại `tick % 6 === 0`, sau microDecide, trước movement loop; giải thích stagger | ĐÚNG. Hàng `step(tick)` viết đúng như claim; đối chiếu code: `microDecide` def `:2096`, stagger `tick % 6 !== i % 6` tại `:2099`, gọi mỗi tick từ `step` tại `:2209` ✓. (Độ cũ state của nhóm stagger `tick % 6 === 0` là 6 tick, không phải ≤ 5 — xem N-09.) | **CLOSED** |
| F-12 (minor) | §6.4 mục 6: "nhiễu" = [min, max] của metric trên tập seed cố định của baseline | ĐÚNG. §6.4 mục 6 định nghĩa kiểm được: chạy baseline trên tập seed cố định, lấy min–max làm băng nhiễu; trong băng = nhiễu, ngoài băng = thay đổi thật phải giải thích; so sánh theo seed, không cổng tuyệt đối. (Tập seed chưa được nêu tên — xem N-06.) | **CLOSED** |
| F-13 (minor) | Thêm 2 hàng mirror vào ma trận (25 hàng); §1.4 + §4.1 + §6.4 mục 1 cập nhật số hàng | ĐÚNG. Parse ma trận → 25 hàng dữ liệu (21 + 2 phase + 2 mirror); GK—RDM / RDM—LCB = K† ở build-up, N ở 5 phase còn lại, chú thích † đầy đủ. §4.1 ghi "21 thường trực + 2 phase + 2 mirror"; §6.4 mục 1 ghi "21 line + 2 line phase (+ 2 mirror khi Q-01 chốt MC-lùi)". (Riêng §6.1 `LINE_GRAPH_4231` chỉ ghi "21 + 2 phase" — xem N-03.) | **CLOSED** |
| F-14 (minor) | §3.4 thêm câu hòa giải: "ngắn lại" tuyệt đối vs 4 cell C tương đối L0 phase | ĐÚNG. §3.4 có câu hòa giải đầy đủ, phân biệt tuyệt đối/tương đối rõ ràng; 4 cell C (CAM—LW/RW, LW—ST/ST—RW) khớp ma trận. | **CLOSED** |
| F-15 (minor) | §3.3 thêm lý do cho 6 cell C final third (line cầu nối HOLD ↔ hàng 6) | ĐÚNG. §3.3 nêu đủ tên 6 cell (LB—LDM, RB—RDM, LDM—LW, RDM—RW, LDM—CAM, RDM—CAM) + 1 lý do chung; đối chiếu ma trận: cả 6 đều = C ở final third, line nội bộ HOLD (LDM—RDM) = G, line nội bộ hàng 6 = H ✓. | **CLOSED** |

**Tổng kết phần A: 14 CLOSED, 1 PARTIALLY FIXED (F-02), 0 REOPENED.**

## B. Findings mới (rework đưa vào hoặc vòng 1 bỏ sót)

| ID | Mô tả | ref yêu cầu | Thực tế | Mức độ | Bằng chứng |
|----|-------|-------------|---------|--------|------------|
| N-01 | Luật tam giác hình học (§1.3) không có đường implement động: `lineState()` chỉ nhận độ dài, §4.4 bước 3 chỉ tính trạng thái theo độ dài so với L0 — không bước nào đánh giá diện tích tam giác trong lúc chạy, nên defect F-02 không đếm được vào P4 như §1.3 hứa | §1.3: "nếu trace cho thấy hai pivot giữ y=34 suốt một phase thì line LDM—RDM ở phase đó được ghi là không có tam giác thật (defect còn mở, đếm vào metric §5.7-P4)"; §4.1: "một line thường trực bị NGẮT-đứt ⟺ nó mất mọi tam giác HÌNH HỌC"; §6.1 contract phải đủ để implement không cần đoán (task audit) | `lineState(line, lenNow, lenPhaseStart, phase, ticksInState)` — chữ ký chỉ có độ dài, không có vị trí/diện tích. §4.4 bước 3: "Tính độ dài + góc line; so với L0[line][phase] → trạng thái ứng viên" — không có bước kiểm diện tích. Hệ quả: một line ở độ dài nghỉ mà tam giác duy nhất suy biến (LDM—RDM khi pivot giữ y=34) được flow tính là G, trong khi P4 ghi "(NGẮT-đứt, §4.1)" cho cùng trường hợp — hai định nghĩa mâu thuẫn nhau trong cùng một design. Kiểm hình học chỉ tồn tại ở test tĩnh (§6.4 mục 2, trên anchor), không có ở trace động. | major | `DESIGN-LINE-HOLD-4231.md` §6.1 (`lineState` signature), §4.4 bước 3, §5.7-P4, §1.3 đoạn "defect còn mở" |
| N-02 | Metric P1 (§5.7-P1, metric thành công chính) không đo được như viết: phân loại 4 mức "đúng hướng / chậm / sai hướng / không di chuyển" không có luật quyết định nào — không ngưỡng góc, không ngưỡng tốc độ/độ lớn, không định nghĩa "thứ hạng độ lớn" | REQ-LH-05: "Đo cũng đo theo từng cầu thủ… chỉ rõ cầu thủ/vai trò nào thiếu awareness và thiếu thế nào"; §6.4 mục 4 chấp nhận = báo cáo nêu được lệch theo từng cầu thủ | B-14 chỉ BLANK vector kỳ vọng (hướng + độ lớn), không BLANK ngưỡng phân loại. "Ở v1 báo cáo hướng + thứ hạng độ lớn" — "thứ hạng" xếp trong tập nào (11 cầu thủ? theo vai trò? theo phase?) không được định nghĩa. P1(a) tự nhận là vacuous ("phase mà cầu thủ 'tin'… luôn đúng theo định nghĩa"), nên toàn bộ P1 dồn lên (b) — mà (b) lại không có luật phân loại. Hai measurer khác nhau sẽ phân loại cùng một lần di chuyển khác nhau. | major | `DESIGN-LINE-HOLD-4231.md` §5.7-P1 (:1014–1024), §2A.1 (:276–283), §7.1 B-14 (không có ngưỡng phân loại) |
| N-10 | Offset biến dạng neo theo phase + lực kéo về GIỮ không có công thức tính: §6.2 nói "offset tính từ line-state" nhưng line-state là phân loại (G/C/H/K/N), còn vị trí theo phase ở §3 chỉ là kênh/line định tính — không có bảng vị trí nghỉ theo phase, không có BLANK nào cho nó, không có hệ số kéo | §6.2 hook `adjustedAnchor`: implementer phải tính được offset từ design; luật BLANK: không được bịa số vào code; §4.4 bước 6 + §5.7-P5 đều cần "vị trí nghỉ của phase mới" | §6.2: "anchor của mỗi slot dịch theo kênh + line của phase hiện tại (§3) — offset tính từ line-state, không phải hằng số mới". Không có công thức nào biến "LDM ở TG" hay "line CĂNG" thành vector mét; B-01 chỉ BLANK độ dài nghỉ L0, không BLANK bảng vị trí nghỉ (11 slot × 6 phase). §4.4 bước 6 "kéo về phía GIỮ các line đang CĂNG/CHÙNG quá mức" — độ lớn lực kéo không định nghĩa. §5.7-P5 đo "về vị trí nghỉ của phase mới" — vị trí nghỉ đó không tồn tại dưới dạng số ở đâu trong design. T2 muốn implement hook này buộc phải tự bịa số — đúng thứ luật BLANK cấm. | major | `DESIGN-LINE-HOLD-4231.md` §6.2 hàng `adjustedAnchor`, §4.4 bước 6, §5.7-P5, §7.1 (không có BLANK cho bảng vị trí nghỉ theo phase) |
| N-03 | §6.1 `LINE_GRAPH_4231` định nghĩa graph thiếu 2 line mirror so với §3.8/§4.1 | §3.8 là "nguồn sự thật cho implementer"; các section phải đếm khớp nhau | §6.1: "`LINE_GRAPH_4231`: hằng số graph — 21 line (§1.2) + 2 line phase (§1.4)" = 23 line, không nhắc mirror. §3.8 có 25 hàng, §4.1 ghi "21 thường trực + 2 phase + 2 mirror". Implementer build graph từ §6.1 sẽ thiếu 2 line mirror (hoặc không biết khi nào bật chúng — tính điều kiện chỉ có ở §1.4/§3.8). | minor | `DESIGN-LINE-HOLD-4231.md` :1103 vs :635, §3.8 |
| N-04 | `LinePrediction.predictedEvent` là string tự do, không có luật matching dự đoán ↔ sự kiện thật | LH-06: prediction "đo bằng gì (đoán đúng phase/bóng/chạy trước bao lâu, tỉ lệ đoán đúng)"; §5.7-P2/P3 cần tính hit rate + ghi 4 trường cho mọi lần đoán sai | `LinePrediction` có `kind: "phase" | "ball" | "run"` + `predictedEvent: string` — không có enum/format cho event (vd P-a: phase label nào? P-c: run của AI, bắt đầu tick nào?). B-15/B-16 BLANK chân trời + ngưỡng "đúng", nhưng bản thân *định danh* sự kiện (dự đoán này là về sự kiện nào) chưa được định nghĩa — T2 phải tự phát minh cách matching. | minor | `DESIGN-LINE-HOLD-4231.md` §6.1 `LinePrediction` (:1155–1161) |
| N-05 | §6.4 mục 4/5 "đầy đủ và trung thực" không có tiêu chí bao phủ — báo cáo bao nhiêu cầu thủ/phase thì tính là đủ không được định nghĩa | Acceptance criteria phải kiểm được (task audit #3) | Mục 4: "Chấp nhận = báo cáo làm được việc này đầy đủ và trung thực (kể cả khi… nhiều cầu thủ vẫn thiếu awareness)". Không có luật bao phủ (vd phải nêu đủ 11 slot × các phase xuất hiện) — một báo cáo chỉ nêu 2 cầu thủ cũng có thể tự nhận là "làm được việc này". Mục 5 tương tự cho prediction trace. | minor | `DESIGN-LINE-HOLD-4231.md` §6.4 mục 4–5 (:1219–1231) |
| N-06 | §6.4 mục 6: tập seed cố định cho băng nhiễu không được nêu tên | "Nhiễu" phải kiểm được (F-12 đã fix định nghĩa, nhưng tập seed là một nửa của định nghĩa) | Mục 6 định nghĩa nhiễu = [min, max] "trên tập seed cố định của baseline (cùng seed, cùng số trận)" — nhưng không ghi tập seed gồm seed nào, bao nhiêu trận. Hai lần chạy với tập seed khác nhau cho ra hai băng nhiễu khác nhau, nên "nằm trong băng" không tái lập được từ design. | minor | `DESIGN-LINE-HOLD-4231.md` §6.4 mục 6 (:1232–1241) |
| N-07 | §4.4 flow header ghi "MỖI TICK" trong khi contract §6.2 chạy `lineHoldTick` mỗi 6 tick | §4.4 là flow trước code (C11); nhịp của flow phải khớp contract §6.2 | §4.4 header: "MỖI TICK (mỗi đội, độc lập — nhưng flow chạy THEO TỪNG CẦU THỦ, §2A.0)". Theo §6.2, đánh giá line-state chạy ở `lineHoldTick` khi `tick % 6 === 0`, còn vòng lặp per-player chạy theo lượt stagger microDecide — không có bước nào trong flow chạy "mỗi tick". Implementer đọc header có thể implement per-tick (trái §6.2 "Không gọi mỗi tick"). | minor | `DESIGN-LINE-HOLD-4231.md` §4.4 header (:717) vs §6.2 hàng `step(tick)` |
| N-08 | Bảng diện tích §1.3 liệt kê cùng một tam giác hai lần mà không ghi chú — 11 hàng cho 10 tam giác duy nhất | Bảng bằng chứng phải chính xác, không trùng lặp gây nhầm | Hai hàng "LB—LCB—LDM | 116" và "LCB—LDM—LB | 116" là cùng một tập 3 điểm. Bảng không ghi đây là trùng lặp trình bày; người đọc đếm 11 tam giác trong khi §1.3 chỉ có 10 tam giác duy nhất (đã kiểm bằng máy). | minor | `DESIGN-LINE-HOLD-4231.md` §1.3 bảng diện tích |
| N-09 | §6.2 claim "≤ 5 tick tuổi" không bao phủ nhóm stagger `tick % 6 === 0` (index 0/6/12/18) — nhóm này đọc state cũ 6 tick vì `lineHoldTick` chạy SAU microDecide | Mọi trích dẫn số trong design phải đúng (audit engine reality check) | `lineHoldTick` chạy tại `tick % 6 === 0` sau microDecide. Nhóm index % 6 === 0 có lượt microDecide đúng tại các tick đó, nên đọc state tính ở chu kỳ trước — cũ 6 tick. Các nhóm còn lại đọc state cũ 1–5 tick (đúng như claim). Design không nêu độ cũ 6 tick của nhóm này; câu "các cầu thủ khác đọc… ≤ 5 tick tuổi" đúng nhưng không đầy đủ. (Sửa bằng cách đổi bound thành ≤ 6, hoặc dời `lineHoldTick` lên trước microDecide.) | minor | `DESIGN-LINE-HOLD-4231.md` §6.2 hàng `step(tick)` (:1175); `sim.ts:2099` (stagger), `:2209` (microDecide trước movement loop) |
| N-11 | §10 trích `anticipationContext` ở `sim.ts:1779` — field thực tế khai báo ở `:1781` (:1779 là dòng comment) | Mọi trích dẫn code phải đúng (audit engine reality check) | `sim.ts:1776` field `anticipation`; `:1779` là dòng comment "// updateAnticipation (step 6) owns this field…"; field `anticipationContext` khai báo tại `:1781`. Lệch 2 dòng, trỏ vào comment thay vì field. | minor | `engine/src/sim.ts:1779-1781` vs `DESIGN-LINE-HOLD-4231.md` §10 |

**Tổng findings mới: 11 (3 major: N-01, N-02, N-10; 8 minor: N-03..N-09, N-11).**

## C. Kiểm hồi quy (những gì vòng 1 đã thấy đúng — kiểm lại sau rework)

- **Triangle (topo):** parse lại bảng §1.2 → 21 edge; mọi line có ≥1 neighbour
  chung; 10 tam giác duy nhất đều hợp lệ; degrees khớp §1.2. ✓ Không vỡ.
- **Fixture anchors:** slot anchors trong §1.1 khớp từng dòng
  `fixtures-mu-vs-arsenal.json` (GK [5,34], DM [38,34], MC [52,34], AMC
  [65,34], AML [65,12], AMR [65,56], STC [80,34], DC [24,26]/[24,42],
  DL [25,10], DR [25,58]). ✓
- **Trích dẫn `sim.ts`/`team-roles.ts`/`perception.ts`:** re-verify bằng đọc
  trực tiếp — ANCHORS `:205`, `anchorFor` `:222`, `adjustedAnchor` `:763`,
  `perceivedMate` `:605` (signature + return `{x,y,vx,vy,blank}` đúng),
  `nearestOpponentAtPerceived` `:656`, `phaseAt` `:1629` (cửa sổ 150 tick,
  `recentRegain <= 150` áp cả hai phía ✓), `lastPossessionTick` `:4824`,
  `lineShift` `:2041` (±3 m = 0.3 × clamp ±10 ✓), `intentTarget` `:2056`
  (gọi tại `:2137` ✓), `microDecide` `:2096` + stagger `:2099` + gọi mỗi tick
  `:2209` ✓, `refreshTeamRoles` `:5175`, `snapshot` `:1674` (1 Hz), `run()`
  `:5191`, `BLANK_OPEN_CAP_M` `:172` (= 10 m), `anticipation` `:1776`,
  `updateAnticipation` `:824`, `buildAnticipationStore` `:871`,
  `scorePassTargets` `:3121`, `anticipationHoldTicks` `:1797`,
  `roleInPossession` `team-roles.ts:43-71` ✓, scan intervals
  `perception.ts` (DM/MC/AMC 1.7 s, DC 2.0 s, FB 2.25 s, winger 2.6 s,
  ST 2.85 s, GK 1.0–2.5 s theo danger ✓), `BLANK_CONFIDENCE` 0.15 ✓,
  caps offball 10/3/1.5 m ✓, DESIGN-P1 §5 (cap 1.5 m cumulative,
  `m2EntryX/Y` ✓) + §4b (GK depth tăng theo danger để cắt góc ✓).
  Ngoại lệ duy nhất: `anticipationContext` trích `:1779` nhưng field ở
  `:1781` (xem N-11).
- **BLANK discipline:** B-01..B-16 đủ mặt trong §7.1 (B-13 burst-end,
  B-14 vector kỳ vọng, B-15 chân trời prediction, B-16 ngưỡng "đúng");
  quét số mới trong §2A/§5.7/§6.4 — 0 số bịa (số duy nhất dạng ngưỡng là
  "±10 s" đã ghi rõ là lựa chọn thiết kế; "1–2 s" vẫn 0 hit).
- **Q-01..Q-06:** đủ 6 câu, mỗi câu có phương án chọn + phương án khác +
  lý do; Q-01/Q-03 đã sửa đúng (xem F-05/F-09). ✓
- **§2A.3 reuse table:** mental map, scan intervals, half-life/BLANK,
  anticipation store, `anticipationHoldTicks`, `perceivedMate` — tất cả
  khớp code đã đọc; 2 thứ MỚI (`LinePrediction`, prediction trace) ghi rõ
  là T2 build; ranh giới cứng (không sửa perception substrate /
  anticipation store) có mặt ở §6.3. ✓
- **LAP-10X:** vòng 11–13 có làm/found/sửa/còn lại; ghi chú sửa vòng 10
  có mặt và đúng (claim "0 hole/gap mở" là SAI — 15 findings vòng 1 đều
  tồn tại sau vòng 10; F-02..F-15 kiểm được từ nội dung trước vòng 10).
  LAP vòng 13 claim "0 finding mở từ audit vòng 1" là SAI theo chuẩn audit
  này: F-02 chỉ sửa một phần (xem phần A) và 11 findings mới N-01..N-11
  tồn tại trong file sau fix round 1.

## D. Ghi chú cho vòng sau (không phải finding của design — coordinator/parent sở hữu)

- **CYCLE-README.md chưa đồng bộ REQ mới** (fixReport đã nêu, designer
  không tự sửa — đúng thẩm quyền): hàng T1 liệt kê LH-01/05/06 nhưng chưa
  có LH-07; hàng T3 liệt kê LH-02/04/05 nhưng chưa có LH-06 và LH-07.
  Coordinator cập nhật trước khi trình Danny.
- **FixReport_1 đếm lệch 2 chỗ** (không ảnh hưởng design): `defPhaseClock`
  ghi "10 hit" — thực tế 8 occurrence; `NGẮT-rest` ghi có mặt ở §4.4 —
  chuỗi chính xác chỉ xuất hiện ở §4.1 + §4.4 dùng dạng "NGẮT-rest (§4.1)"
  ở :744 (có mặt, nhưng grep đếm dòng là 3). Không tính là finding của design.
- **§6.4 mục 6** ("nằm trong băng = nhiễu (chấp nhận được)") là câu
  gần với cổng số nhất còn lại — đã chấp nhận vì nó là guardrail toàn vẹn
  (định nghĩa + bắt giải thích khi ra ngoài băng), không phải tiêu chí thành
  công; fix round 2 không cần đổi, chỉ cần giữ nguyên khung này khi sửa N-06.
- **F-02 vẫn là defect mở thật** (không thêm line vá — đúng thẩm quyền
  tactics/Danny). Nếu Danny muốn loại bỏ hẳn defect: thêm 1 line hoặc quy
  định pivot tách ngang ngay từ anchor — quyết định thuộc tactics chat,
  không tự chọn ở fix round 2.

## Kết luận vòng

- **Kết quả**: **FAIL**
- **Findings mở**: **12** (1 blocker chưa đóng hẳn + 3 major mới + 8 minor mới)
  - Blocker: F-02 (PARTIALLY FIXED — công khai + luật hình học xong; cơ chế
    quản lý động chưa nối được với state machine, xem N-01).
  - Major mới: N-01 (không có bước đánh giá hình học động), N-02 (P1 không
    có luật phân loại), N-10 (offset biến dạng neo + lực kéo về GIỮ không có
    công thức).
  - Minor mới: N-03, N-04, N-05, N-06, N-07, N-08, N-09, N-11.
  - Đã đóng trong vòng này: 14/15 findings vòng 1 (F-01, F-03..F-15).
- **Ghi chú cho vòng sau**: fix round 2 phải (1) thêm bước đánh giá hình học
  động vào §4.4/§6.1 (hoặc sửa định nghĩa P4 cho khớp flow chỉ-tính-độ-dài) để
  F-02 đóng hẳn; (2) định nghĩa luật phân loại P1 (ngưỡng góc/tốc độ, định
  nghĩa "thứ hạng độ lớn") hoặc BLANK chúng có tên; (3) định nghĩa công thức
  offset biến dạng neo + lực kéo về GIỮ (bảng vị trí nghỉ theo phase dưới dạng
  BLANK, hoặc luật suy ra từ L0); (4) sửa các minor N-03..N-09, N-11. Audit
  vòng 3 sẽ verify từng fix trên file sửa + chạy lại kiểm bằng máy (triangle
  incl. diện tích, matrix 25 hàng, grep trích dẫn, §2A/§5.7/§6.4).
