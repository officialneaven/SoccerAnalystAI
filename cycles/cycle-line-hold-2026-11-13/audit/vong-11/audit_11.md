# Audit vòng 11 — QC thiết kế độc lập, kiểm lại DESIGN-T4-DELTA.md ĐÃ SỬA sau QC vòng 10 FAIL (cycle-line-hold-2026-11-13)

## §0. Thông tin vòng

- **Cycle:** `cycles/cycle-line-hold-2026-11-13/`
- **Đối tượng QC chính:** `DESIGN-T4-DELTA.md` (delta T4 đã sửa theo fixReport_10 + LAP focused F-R1/F-R2/F-R3).
- **Đối chiếu:** `audit/vong-10/audit_10.md` (Q10-01…Q10-15, verdict FAIL) — kiểm từng finding;
  `audit/vong-10/fixReport_10.md` — kiểm lại từng claim bằng đọc code/file thật, không tin lời fix report;
  `LAP-10X-T4.md` (10 vòng gốc, 17 hole); `DESIGN-LINE-HOLD-4231.md` (T1);
  `MEASURE-LINE-HOLD.md` (T3); `audit/vong-07/fixReport_7.md`; `INSTRUCTION-CHECK-T4.md`;
  code chỉ đọc: `engine/src/line-hold.ts`, `engine/src/sim.ts`, `engine/src/types.ts`,
  `engine/src/offball.ts`; script `measure-line-hold-ab.ts`;
  dữ liệu `ab-baseline.json`, `b21-fixed-sign.json`, `t3-probe-seed8.json`.
- **QC vòng này:** độc lập, KHÔNG viết design, KHÔNG sửa design, KHÔNG implement, KHÔNG commit/push/deploy.
  Chỉ viết file này.
- **Ngày kiểm chứng:** 2026-11-14 (giờ +07).
- **Phương pháp:** đọc file thật + grep + tính lại bằng tay/máy (shoelace, midpoint, SD quần thể/mẫu,
  pooled D9, paired delta), không tin số của delta, của LAP, của fix report, hay của QC vòng 10.

### C15 — hai nguồn instruction (tự tính lại trên disk)

- Mirror Drive `.instruction`: `~/workspace/instruction/AGENTS.md`,
  md5 `a97ea92186d5745812e84744b34c8b77` — khớp INSTRUCTION-CHECK-T4.md.
- Repo `officialneaven/instructions`: `~/workspace/instructions-repo/AGENTS.md`,
  md5 `98de8ce905c281787ebf7922cecdebeb` — khớp INSTRUCTION-CHECK-T4.md.
- Hai file khác md5 vì là hai tài liệu khác nhau (repo = văn bản gốc 13 dòng, mirror = gốc + bài học C7–C15).
  **Không mâu thuẫn** về bất cứ điểm nào liên quan tới vòng này. Không chọn một bên.

## §1. Verdict — **FAIL: 1 Chặn, 7 Cần sửa, 3 Khuyến nghị (Q11-01 … Q11-11)**

Delta đã sửa đúng phần lớn QC10 — 13/15 finding được sửa thật và kiểm lại đúng
(xem §3), trong đó cả 4 Chặn cũ đều có cách sửa đúng hướng. Nhưng vòng sửa để lại
**1 lỗi Chặn mới ở đúng trigger cốt lõi của §5.1** (hook diff thiếu khóa ngữ cảnh —
prediction P-b bị gán sai có hệ thống trong trường hợp thường gặp, mỗi lần đổi carrier),
và **7 lỗi Cần sửa** ở §1/§2/§3/§5.2/§6/§8 — trong đó Q11-03 (nguồn tick S của D7)
là fix chưa đủ của Q10-10, và Q11-06 là một số liệu trích dẫn sai kế thừa từ chính QC10
(con tự nhận và sửa ở đây: 0,3 m² không phải của tam giác LDM—RDM—CAM).

Delta **KHÔNG được implement ngay**. Phải sửa rồi **QC thiết kế lại** trước khi implement.

| ID | Mức | Mục delta | Tóm tắt |
|----|-----|-----------|---------|
| Q11-01 | **Chặn** | §5.1 P-b | Hook diff chỉ so tập tên, không có khóa carrier/possession — member ở lại store sau khi đổi carrier giữ prediction cũ (lead point + predictedAtTick của carrier cũ) rồi resolve sai vào flight của carrier mới; không có luật cho prediction cũ khi re-entry; phía hủy của diff không được giao cho hook |
| Q11-02 | **Cần sửa** | §5.2 P-c | Không có trạng thái kết thúc cho `no-direction` (prediction kẹt mở vĩnh viễn, sweep gọi lại mỗi chu kỳ, không counter); tiêu chí "không resolve sau 1 chu kỳ" không kiểm được từ trace (eventTick = startTick, không có resolvedAtTick/counter trễ) |
| Q11-03 | **Cần sửa** | §6 D7 | Nguồn tick S không đưa được danh sách switch tick-chính-xác: `lastSwitchTick` của recorder chỉ giữ switch CUỐI CÙNG; lịch sử switch duy nhất đang có (probe) suy từ summaries 1 Hz (mọi tick đều chia hết cho 30) |
| Q11-04 | **Cần sửa** | §1 | Allowance đúng với SD quần thể nhưng delta không ghi loại SD (SD mẫu cho 4 metric khác); "pooled" D9 không định nghĩa cách gộp; D9(b) không ghi lấy từ `d9` hay `d9proxy` (hai chuỗi số khác nhau); ≤ 2 lần tăng per-seed không có chặn biên độ; kế hoạch chạy A/B (3 lần gọi ab mode + bước gộp D9) không được nêu |
| Q11-05 | **Cần sửa** | §2 | "Làm tròn LÊN thành số chu kỳ nguyên" không ghi phép đổi tick → chu kỳ (÷6); dwell trung vị "trên toàn bộ (line, phase)" không tính được từ transitions (không có field phase) |
| Q11-06 | **Cần sửa** | §8 B-17 | "T3 đo ở t=2706 chỉ 0,3 m²" sai tam giác: 0,3 m² là LDM—CAM—LW; LDM—RDM—CAM live = 0,0 m² (tính lại từ vị trí MEASURE §2) |
| Q11-07 | **Cần sửa** | §3 | Cột vẫn mang tiêu đề "Suy ra từ", mở đầu + §8 vẫn viết "suy ra từ §3" — QC10-08 yêu cầu viết lại thành quy ước thì mới sửa được nửa (cell đã ghi QUY ƯỚC, khung vẫn trình bày như suy diễn) |
| Q11-08 | **Cần sửa** | §5.2 P-c | Không nêu cách lấy slot của runner (`slotForPlayer`) và cách map slot neighbour → cầu thủ, không có luật khi slot null |
| Q11-09 | **Khuyến nghị** | nhiều mục | Trôi số dòng/trích dẫn nhỏ: reflect `:1021` → thực tế `:1019`, issue bắt đầu `:1011` (không phải `:1017`), `LineHoldState :547` → `:548`, shape predictions `:323` → `:324`, `:5049` xếp nhầm vào nhóm restart, "9 metric play" trong khi bảng chỉ có 8 |
| Q11-10 | **Khuyến nghị** | §5.1/§5.2 | `pcMissingEntry` đếm số lần sweep-miss (tăng mỗi chu kỳ), không phải số entry thiếu — cần ghi rõ ngữ nghĩa; scope lặp của hook pre-kick `:3294` (resolve những prediction nào) không được nêu tường minh |
| Q11-11 | **Khuyến nghị** | §2 | Khoảng kiểm `suppressedFlips` [0,5×, 2×] thực thi được nhưng chặn trên 2× không có cơ sở (suppressed đếm cả candidate bị thay bằng giá trị thứ ba, không phải flip-back); chưa định nghĩa hệ quả khi total ngoài khoảng nhưng > 0 |

## §2. Findings chi tiết

### Q11-01 — Chặn — §5.1 P-b: hook diff thiếu khóa ngữ cảnh, prediction cũ sống qua đổi carrier rồi resolve sai

**Mô tả:** Trigger P-b như viết chỉ diff **tập tên** member (cũ vs mới) tại 2 call site.
Nhưng store được thay toàn bộ mỗi lần đổi carrier/possession — engine tự coi đó là
store mới hoàn toàn — trong khi hook coi member còn tên trong cả hai store là "không mới".
Hệ quả: sau mỗi lần chuyền bóng thành công, 1–2/3 member cũ ở lại store mới nhưng giữ
prediction của carrier cũ (đónPosition + predictedAtTick cũ), rồi resolve sai vào flight
của carrier mới. Đây là trường hợp thường gặp (xảy ra sau mỗi đường chuyền), không phải
trường hợp biên, và không có counter nào bắt được (pbGenerated vẫn bằng pbMemberEntries).

**Bằng chứng (đọc code thật):**

- `updateAnticipation` (`engine/src/sim.ts:862-900`): khi đổi context thì
  `oldPlayers = []` (dòng `const oldPlayers = !ctxChanged && this.anticipation ? ... : []`)
  và reset `m2Entry*` cho mọi cầu thủ — tức engine coi mọi member là mới sau đổi carrier/
  possession. Hook của delta (§5.1: "đọc membership cũ (từ `this.anticipation` trước khi gọi),
  ... diff → member mới") chỉ so sánh tập tên — đi ngược ngữ nghĩa context của chính hàm
  nó hook vào. Delta không nhắc tới carrier/possession ở bất cứ đâu trong §5.1.
- Sau một đường chuyền thành công, `this.carrier = target` (`sim.ts:4393`); store rebuild
  cho carrier mới tại `:2272` (micro-tick) / `:3833` (decide). Store mới = top-3 receiver
  của carrier mới (`buildAnticipationStore`, `sim.ts:911-923`: sort theo score, slice top 3,
  loại GK). Hai top-3 liên tiếp của hai carrier kề nhau trùng nhau 1–2 người là chuyện
  thường (cùng nhóm cầu thủ tuyến trên hấp dẫn cả hai carrier) — member trùng giữ
  prediction cũ: `đónPosition` là lead point tính từ vị trí carrier CŨ, `predictedAtTick`
  từ thời điểm vào store cũ.
- Prediction cũ đó sau đó resolve theo bảng §5.1 ("resolve prediction P-b đang mở của TARGET"):
  `leadTicks` = tick resolve − predictedAtTick cũ (phình to, kéo dài qua cả một đường
  chuyền + thời gian giữ bóng), khoảng cách lỗi đo vị trí bóng lúc resolve so với
  đónPosition của carrier cũ — cả hai phân phối bằng chứng (§5.1: phân phối leadTicks +
  khoảng cách lỗi) đều nhiễm.
- Không có luật cho prediction cũ khi member re-entry: nếu hook (sau khi sửa) sinh prediction
  mới cho member trùng tên, prediction cũ vẫn mở với cùng `predictedEvent` = `ball:<tên>`.
  Bảng resolution nói "resolve prediction P-b đang mở của TARGET" (số ít) — có 2 prediction
  mở cùng receiver thì resolve cái nào, không có luật.
- Phía hủy của diff không được giao: đoạn trigger chỉ mô tả entry ("diff → member mới sinh
  1 prediction"). Câu hủy ("Ra khỏi store mà chưa có kick → ghi note 'hủy: ra store tick N'")
  không nói ai ghi, ghi ở đâu — implementer phải tự suy ra cùng hook diff cũng xử lý exit.
  Với cùng một lỗ hổng ngữ nghĩa, exit cũng cần khóa context (member "ra" vì đổi carrier
  khác member "ra" vì rớt top-3 — nhưng cả hai đều là hủy của prediction cũ, delta không phân biệt).

**Yêu cầu sửa:** Định nghĩa đầy đủ ngữ nghĩa diff của hook, ghi vào §5.1:
(a) khóa diff gồm cả context — vd khóa `name|side|carrier|possession` (hoặc so sánh
định danh store), và đổi carrier/possession thì mọi member tính là vào mới;
(b) số phận prediction cũ khi re-entry — vd đánh hủy ngay (note "hủy: đổi carrier tick N",
`eventTick`/`leadTicks` giữ null) trước khi sinh prediction mới, để không bao giờ có 2
prediction mở cùng `predictedEvent` cho cùng receiver;
(c) giao tường minh phía exit cho cùng hook (diff hai chiều: entry sinh, exit hủy, cùng một
khóa context). Kèm test unit: carrier đổi, member trùng tên ở lại store → prediction cũ bị
hủy + prediction mới sinh với đónPosition từ carrier mới.

### Q11-02 — Cần sửa — §5.2 P-c: `no-direction` kẹt mở vĩnh viễn + tiêu chí trễ 1 chu kỳ không kiểm được

**Mô tả:** Hai chỗ trong resolution P-c không có trạng thái kết thúc / không có đường đo,
trong khi delta tuyên bố một cổng fail dựa đúng vào đó.

**Bằng chứng:**

1. **`no-direction` không có trạng thái kết thúc.** `resolveRunPrediction`
   (`line-hold.ts:471-495`): nhánh `net === 0` trả `"no-direction"` mà KHÔNG set
   `eventTick`, KHÔNG set `note`. Delta §5.2 giữ nguyên nhánh này ("Không đổi các nhánh
   `unfinished` / `no-direction` / `already-resolved`"). Sweep chỉ gọi resolver khi
   `endTick !== null` — với entry đã đóng mà net = 0, sweep gọi resolver mỗi chu kỳ,
   mỗi lần nhận `"no-direction"`, prediction ở mãi `eventTick === null`. Không có counter
   nào đếm trường hợp này (`pcMissingTarget`/`pcMissingEntry` đều không bao phủ nó).
   Trường hợp này không hiếm như tên gọi: run bị đóng ngay trong tick nó mở mà cầu thủ
   chưa kịp di chuyển (vd run mở rồi cùng tick trở thành carrier — close site
   `sim.ts:2560` "became-carrier" — start = end → net = 0), và mọi run còn mở lúc hết trận
   (B-21 seed 42: `openAtEnd: 14`) cũng không bao giờ qua được sweep (sweep đòi
   `endTick !== null`) nên không bao giờ nhận note "run chưa kết thúc" — câu note đó trong
   resolver (`line-hold.ts`, nhánh `unfinished`) không tới được prediction nào qua sweep.
2. **Tiêu chí trễ không kiểm được.** §5.2: "run đóng mà prediction không resolve sau 1 chu
   kỳ lineHoldTick (sweep không chạy)" là một cổng fail — nhưng trace không chứa thông tin
   để kiểm nó. Resolver set `eventTick = entry.startTick` và
   `leadTicks = entry.startTick − predictedAtTick` (= 0 với P-c vì prediction sinh tại
   run-open — fixReport_10 §3 F-R2(e) đã ghi nhận). Từ trace, một prediction đã resolve
   không cho biết nó resolve ở chu kỳ nào — `eventTick` là tick BẮT ĐẦU run, không phải tick
   resolve. Không có field `resolvedAtTick`, không có counter trễ. Cổng này như viết chỉ
   kiểm được bằng cách đọc code sweep, không kiểm được bằng dữ liệu.

**Phán về F-R2(e) (theo yêu cầu task QC):** con **chấp nhận để nguyên ngữ nghĩa T1**
(`eventTick = startTick`, `leadTicks = 0` với P-c) — hai field này không phải bằng chứng
của P-c (bằng chứng là sai số góc từ `predictedBearing` + `runLog` recompute), giữ nguyên
không hại gì. Nhưng chính vì giữ nguyên mà delta **không được** giữ tiêu chí trễ 1 chu kỳ
dưới dạng hiện tại.

**Yêu cầu sửa:** (a) Thêm xử lý kết thúc cho `no-direction` — vd khi sweep gặp entry đã
đóng mà resolver trả `"no-direction"` thì ghi `note` = "không có hướng (net=0)" và đếm
counter mới (vd `pcNoDirection`, khai báo nhà/export như §5.4) hoặc resolve prediction
với `eventTick` = tick sweep để nó không còn mở; (b) thêm xử lý cuối trận cho prediction
P-c còn mở (hết trận mà run chưa đóng → note "run chưa kết thúc", vì sweep không bao giờ
gọi nhánh `unfinished`); (c) làm tiêu chí trễ kiểm được — vd thêm counter `pcLateResolve`,
tăng khi sweep resolve một entry có `tick − endTick > 6`, cổng fail là `pcLateResolve > 0` —
hoặc bỏ tiêu chí trễ và chỉ giữ `pcMissingEntry`. Không được giữ cổng fail mà trace không
kiểm được.

### Q11-03 — Cần sửa — §6 D7: nguồn tick S không đưa được danh sách switch tick-chính-xác

**Mô tả:** Q10-10 yêu cầu định nghĩa nguồn + độ phân giải của S. Delta trả lời
"tick `lastPhase[side]` đổi trong `lineHoldTick` (tick-chính-xác...); export qua recorder
(thêm `lastSwitchTick` vào export/summary)". Câu trả lời này không đưa được thứ bằng chứng
§6 cần (bảng per-switch với S cho MỌI lần switch), vì hai lý do độc lập:

**Bằng chứng:**

1. **`lastSwitchTick` chỉ giữ switch cuối cùng.** `LineTraceRecorder`
   (`line-hold.ts:639`): `private lastSwitchTick: Record<TeamSide, number>`,
   set tại `:696` trong `noteCycle` mỗi khi `lastPhase` đổi — ghi đè mỗi lần switch.
   `export()` (`line-hold.ts:733-746`) hiện trả transitions/samples/summaries/phaseWarnings/
   restDefenceWarnings/summaryByPhase — không có lịch sử switch. Thêm `lastSwitchTick`
   vào export chỉ cho ra **2 số** (switch cuối của mỗi đội), không cho ra danh sách
   ~1000 switch/trận mà bảng "D7-causal per-switch (S, P, tử, mẫu, tỉ lệ)" cần.
2. **Lịch sử switch duy nhất đang có là 1 Hz, không phải tick-chính-xác.**
   `t3-probe-seed8.json` có `switches: {home: 1021, away: 999}` — nhưng
   `probe-t3-perline.ts:8` ghi rõ "switches: per-team phase-switch ticks from summaries"
   (suy từ summaries, `:69-78`). Kiểm bằng máy: **mọi tick switch đều chia hết cho 30**
   (180, 270, 390, 540, …) — đúng độ phân giải summaries 1 Hz (`LineSummary` mỗi 30 tick,
   `line-hold.ts:724`), sai số tới 1 s trên cửa sổ 5 s = 20% — đúng sai số QC10 đã cảnh báo.
   "Tick-chính-xác, không phải summaries 1 Hz" như delta viết hiện không có đường nào đưa được.

**Yêu cầu sửa:** Chỉ định một export lịch sử switch, vd recorder giữ
`phaseSwitches: Array<{tick, team, from, to}>`, append trong `noteCycle` khi `lastPhase`
đổi (cùng chỗ set `lastSwitchTick` `:696`), export qua `export()` + khai báo vào shape
`lineHold` ở `types.ts:317` (như §5.4 làm cho counters); S trong §6 lấy từ đó, độ phân
giải 6 tick (chu kỳ lineHoldTick). Hoặc nếu giữ summaries 1 Hz thì hạ tuyên bố
"tick-chính-xác" xuống và ghi rõ ngân sách sai số (±30 tick) cùng ảnh hưởng lên cửa sổ
150 tick. Không được giữ đồng thời tuyên bố tick-chính-xác và một export chỉ có switch cuối.

### Q11-04 — Cần sửa — §1: loại SD không ghi, "pooled" D9 không định nghĩa, thiếu chặn biên độ tăng, thiếu kế hoạch chạy

**Mô tả:** Bảng allowance thì đúng số (tính lại dưới đây), nhưng 4 chỗ trong tiêu chí
fail §1 vẫn thiếu định nghĩa khiến implementer/QC khác nhau tính ra đáp án khác nhau.

**Bằng chứng (tính lại bằng máy từ `ab-baseline.json` + `b21-fixed-sign.json`):**

- SD per-seed ở g=0 (10 seed): goals 1,17; shots 2,96; offsides 2,94; fouls 2,43;
  passes 20,55; passFailed 17,49; corners 0,46; saves 1,27 — đây là **SD quần thể**
  (chia n). SD mẫu (chia n−1) là goals 1,23; shots 3,12; offsides 3,10; fouls 2,56;
  passes 21,66; passFailed 18,44; corners 0,48; saves 1,34.
- Paired delta g=0.25−g=0 (seed 42/1/2): goals [0,−2,−1]; shots [3,−1,−5];
  offsides [−3,−1,−3]; fouls [−1,−5,1]; passes [72,−27,−15]; passFailed [−4,−32,43];
  corners [0,0,−1]; saves [2,2,0] — khớp fixReport_10 §0.
- Allowance = [min − ceil(SD), max + ceil(SD)] với **SD quần thể** cho đúng bảng delta:
  goals [−4,+2]; shots [−8,+6]; offsides [−6,+2]; fouls [−8,+4]; passes [−48,+93];
  passFailed [−50,+61]; corners [−2,+1]; saves [−2,+4] — **khớp toàn bộ**.
  Với **SD mẫu**, 4 metric đổi: shots [−9,+7], offsides [−7,+3], passes [−49,+94],
  passFailed [−51,+62]. Delta chỉ viết "SD per-seed" — người kiểm lại bằng SD mẫu
  (mặc định của hầu hết tooling) sẽ kết luận bảng delta sai. Script `/tmp/paired3.py`
  của fix report "đã chạy, không lưu" — không chạy lại được để đối chiếu.
- **"Pooled" không định nghĩa.** Tính lại D9(a): g=0.05 → gộp theo cặp (pair-weighted)
  4,818; g=0.25 → 4,570. Trung bình không trọng số của 3 giá trị per-seed cho 4,569
  (số delta ghi) — chênh 0,001, không đáng kể ở đây, nhưng với 10 seed hai cách gộp có
  thể chênh hơn và cổng "≤" có thể đổi chiều ở biên. Script `measure-line-hold-ab.ts`
  ở chế độ b21 dùng trung bình các giá trị per-seed (`summary.d9ByGain`, `:158-160`),
  không phải pair-weighted. Delta không chọn cách nào.
- **D9(b) không ghi nguồn.** Hai chuỗi số khác nhau cùng tên "(b) %|e| tăng":
  `d9.pctIncreased` (chỉ các cặp đã pull): g=0.05 pooled 70,4% → g=0.25 69,1%
  (số fixReport_7 dùng); `d9proxy.pctIncreased` (mọi cặp): 68,2% → 67,3%.
  Tiêu chí "pooled D9(b) ở g=0.25 ≤ ở g=0.05" không nói lấy chuỗi nào.
- **Tăng per-seed không có chặn biên độ.** "Per-seed D9(a) ở g=0.25 ≤ ở g=0.05 trên
  ≥ 8/10 seed (cho phép ≤ 2 lần tăng nhiễu — cùng tỉ lệ nhiễu như B-21: 2/12 bước
  per-seed tăng ≤ 1,0%)". Gốc "2/12" là 4 bước liên-gain (0.05→0.1→0.25→0.5→1) × 3 seed
  (MEASURE §124: seed 1 tăng 2 lần, +0,4% và +1,0%) — không phải phép so 0.05→0.25
  trên 10 seed. Ánh xạ 2/12 (≈17%) sang 2/10 (20%) đã là xấp xỉ; tệ hơn, tiêu chí
  như viết cho phép 2 seed tăng **bất cứ biên độ nào** (tăng 50% vẫn tính là 1 trong 2),
  trong khi bằng chứng B-21 chỉ bao hàm tăng ≤ 1,0%.
- **Kế hoạch chạy không nêu.** "A/B chạy gains {0, 0.05, 0.25} × 10 seed với
  `measure-line-hold-ab.ts`" — nhưng script ở mode `ab` nhận **một** gain mỗi lần gọi
  (argv[4] `gPull`, `:139-142`: một vòng seeds với gain đó); mode `b21` chạy 6 gain
  [0, 0.05, 0.1, 0.25, 0.5, 1.0] × seeds [42,1,2] (`:137-140`). Không có mode nào chạy
  đúng {0, 0.05, 0.25} × 10 seed trong một lần gọi. Bằng chứng "ab-t4-step0.json
  (10 seed, 9 metric play + D9)" ghi **một** file — nhưng 3 gain cần 3 file (hoặc một
  bước gộp). Bước gộp D9 cũng không được nêu: `row.d9` có trong từng row ở cả hai mode
  (`:116`, tính không điều kiện khi có `r.lineHold`), nhưng `summary.d9ByGain` chỉ tính
  ở mode b21 (`:153-160`) — ở mode ab, pooled D9 phải tính bằng bước riêng, delta không
  đặt tên bước đó.

**Yêu cầu sửa:** (a) Ghi rõ "SD quần thể (chia n, không phải n−1)" vào định nghĩa allowance;
(b) định nghĩa "pooled" — chọn một: trung bình các giá trị per-seed (như script b21) hoặc
gộp theo cặp — và áp cùng định nghĩa cho (a) và (b); (c) ghi rõ D9(b) lấy từ
`d9.pctIncreased` (cặp đã pull), không phải `d9proxy`; (d) thêm chặn biên độ cho ≤ 2 lần
tăng được phép — vd mỗi lần tăng ≤ 1,0% như B-21, hoặc ghi rõ lý do nếu chọn chặn khác —
và ghi rõ gốc "2/12" là bước liên-gain × 3 seed; (e) nêu kế hoạch chạy tường minh: 3 lần
gọi mode `ab` (mỗi gain một file) + bước gộp (tên file/tên script tính pooled D9 và
paired delta từ 3 file), và sửa "9 metric play" thành 8 (goals/shots/offsides/fouls/
passes/passFailed/corners/saves — xem Q11-09).

### Q11-05 — Cần sửa — §2: phép đổi tick → chu kỳ của N và quần thể dwell chưa định nghĩa

**Mô tả:** Quy trình chọn N đã chặt hơn QC10-07 nhiều (tập ứng viên cố định, fallback đủ
hai nhánh), nhưng còn hai chỗ thiếu định nghĩa khiến hai người chạy quy trình này tính ra
N khác nhau hoặc dwell khác nhau.

**Bằng chứng:**

1. **Đổi tick → chu kỳ không ghi.** "Các phân vị p50/p75/p90/p95 của thời gian flip-back
   (từ phân phối bước 1), làm tròn LÊN thành số chu kỳ nguyên". Thời gian flip-back đo
   từ transitions — transitions mang `tick` (mẫu: `{'tick': 12, 'team': 'home',
   'line': 'LDM—CAM', 'from': 'GIỮ', 'to': 'CĂNG', ...}`) — tức phân vị tính bằng **tick**.
   N đếm bằng **chu kỳ** (mỗi chu kỳ 6 tick; điều kiện commit là `tick − candidateSinceTick
   >= N * 6`). Delta không ghi phép đổi. Đọc theo chữ ("làm tròn phân vị tick lên thành số
   chu kỳ nguyên") cho N = phân vị tick (vd p50 = 37 tick → N = 37 chu kỳ = 222 tick) —
   gấp 6 lần ý định, dwell sẽ nổ và fallback DỪNG sẽ kích hoạt oan. Ý định hiển nhiên là
   N = ceil(phân vị_tick / 6), nhưng delta phải viết ra.
2. **Dwell "trên toàn bộ (line, phase)" không tính được từ transitions.** "Dwell time
   trung vị: trung vị thời gian ở committed state, đo từ probe chạy lại với hysteresis ở N
   (transitions log), trên toàn bộ (line, phase); baseline N=1 = ... đo từ
   `t3-probe-seed8.json` transitions." Transitions **không có field phase** (mẫu trên) —
   dwell theo cặp (line, phase) không tính được từ transitions log một mình. Muốn gán phase
   cho một dwell thì phải dùng summaries 1 Hz (phase mỗi 30 tick) — đúng artifact MEASURE §7
   đã cảnh báo (sample tính ngay trước khi đổi phase có thể bị gán nhầm phase mới, tới ~1 s).

**Yêu cầu sửa:** (a) Ghi công thức `N = ceil(phân vị_thời_gian_flip-back_theo_tick / 6)`;
(b) định nghĩa quần thể dwell — hoặc bỏ "(line, phase)" thành dwell trung vị theo line
(tính từ khoảng cách giữa 2 transition liên tiếp cùng (team, line), không cần phase),
hoặc giữ "(line, phase)" kèm luật gán phase (vd phase từ summaries 1 Hz gần nhất, ghi rõ
sai số gán ~1 s theo MEASURE §7).

### Q11-06 — Cần sửa — §8 B-17: "0,3 m²" trích sai tam giác (lỗi kế thừa từ QC10, con tự sửa ở đây)

**Mô tả:** Câu §8 B-17 viết "diện tích LIVE phụ thuộc vị trí thật và T3 đo ở t=2706 chỉ
0,3 m²". Số 0,3 m² đó không phải của tam giác LDM—RDM—CAM.

**Bằng chứng (tính lại từ MEASURE §2):**

- Vị trí MU tại t=2706 (MEASURE §2, bảng vị trí): LDM Baleba (25,9; 26,0),
  RDM Mainoo (25,9; 26,0), CAM Fernandes (26,2; 25,9).
- Shoelace LDM—RDM—CAM: |25,9×(26,0−25,9) + 25,9×(25,9−26,0) + 26,2×(26,0−26,0)| / 2
  = |2,59 − 2,59 + 0| / 2 = **0,0 m²**.
- Số 0,3 m² trong MEASURE §2 dòng 106 là của tam giác **LDM—CAM—LW** ("LDM—CAM—LW
  **0,3 m²** (nghỉ 297)"). QC10 §2 Q10-09 đã gán nhầm 0,3 m² cho LDM—RDM—CAM
  ("tam giác LDM—RDM—CAM live chỉ 0,3 m² (MEASURE §2; LDM—RDM 0,1 m)") và delta kế thừa
  số này vào §8. (LDM—RDM live 0,1 m thì đúng — MEASURE §2 dòng 104.)
- Điểm định tính của câu vẫn đúng — thậm chí số thật (0,0 m²) còn mạnh hơn: diện tích
  live của tam giác LDM—RDM—CAM tại frame ba xem là đúng 0. Nhưng số trích dẫn sai thì
  phải sửa, không được giữ.

**Yêu cầu sửa:** Sửa câu §8 B-17 thành "T3 đo ở t=2706: diện tích live LDM—RDM—CAM
= 0,0 m² (tính bằng shoelace từ vị trí MEASURE §2: LDM/RDM cùng (25,9; 26,0), CAM
(26,2; 25,9))" — và rà lại mọi chỗ khác trong delta trích "0,3 m²" cho tam giác này
(§9 dòng 671 đã ghi đúng 0,0 m² cho LB—LCB—LDM, giữ nguyên).

### Q11-07 — Cần sửa — §3: tiêu đề cột + mở đầu + §8 vẫn trình bày quy ước như suy diễn

**Mô tả:** QC10-08 yêu cầu viết lại cột "Suy ra từ" thành "Quy ước thiết kế tạm
(PROVISIONAL)". Delta sửa được nội dung các cell (mỗi ô nay ghi "QUY ƯỚC: …" + cách đọc
khác đã loại — kiểm lại đúng), nhưng khung trình bày vẫn nói "suy ra":

**Bằng chứng (grep trên delta đã sửa):**

- Dòng 208, tiêu đề bảng: `| Ô | Giá trị (home frame, m) | Suy ra từ |` — vẫn là "Suy ra từ".
- Dòng 200, mở đầu §3: "Đây là bảng PROVISIONAL CẤU TRÚC — suy ra từ chữ của DESIGN §3
  + anchor fixture đã có" — vẫn "suy ra từ chữ".
- Dòng 639, §8 hàng B-19: "ghi rõ 7 ô là suy ra từ §3, không phải đo" — vẫn "suy ra từ §3".
- Dòng 221: "khoảng cách tới cánh (20 m) suy ra từ anchor" — câu này thì đúng (20 m là
  hệ quả số học của trung điểm, không phải quy ước mới), giữ nguyên được.

**Yêu cầu sửa (không đổi số — chỉ đổi lời):** Đổi tiêu đề cột thành
"Quy ước (PROVISIONAL — câu §3 nó dựa vào + lý do chọn)"; sửa dòng 200 thành
"là lớp phủ tạm theo quy ước thiết kế, dựa trên chữ của DESIGN §3 + anchor fixture";
sửa dòng 639 thành "7 ô là quy ước thiết kế tạm dựa trên §3, không phải đo". Sau sửa,
grep "suy ra từ" toàn file — chỉ còn dòng 221 (hệ quả số học, giữ được) và các chỗ
diễn đạt tương đương đã được QC chấp nhận.

### Q11-08 — Cần sửa — §5.2 P-c: không nêu cách lấy slot runner và map neighbour → cầu thủ

**Mô tả:** "Tập neighbour: chỉ neighbour qua PERMANENT lines của runner (theo
LINE_GRAPH_4231…)" — nhưng tại site sinh (`sim.ts:1043`, trong `currentRun`), runner là
một `SimPlayer`, còn graph nói bằng **slot**. Delta không nêu hàm map nào, không nêu
cách tìm cầu thủ của slot neighbour, không có luật khi slot là null.

**Bằng chứng (code đã có sẵn, delta không trích):**

- `slotForPlayer(position, anchor)` (`line-hold.ts:288-308`, import tại `sim.ts:168`)
  map vị trí → slot và bao đủ 11 vị trí fixture (GK/DL/DR/DC/DM/MC/AMC/AML/AMR/STC —
  kiểm fixture `engine/fixtures-mu-vs-arsenal.json`: đúng 11 vị trí này; DC phân biệt
  LCB/RCB bằng anchor y < 34). Đây là hàm delta cần trích nhưng không trích.
- Map ngược slot → cầu thủ không có hàm sẵn: implementer phải quét `this.players`
  (cùng side) và `slotForPlayer` từng người. Với fixture 11 người/11 slot thì 1–1,
  nhưng delta không ghi luật quét này, cũng không ghi trường hợp runner có slot null
  (`slotForPlayer` trả null với vị trí lạ — vd WBL/WBR không có trong switch) thì
  sinh 0 prediction hay đếm vào `pcMissingTarget`.
- Tương tự, runner là GK (slot GK): các line permanent của GK trong LINE_GRAPH_4231 là
  những line nào — delta không nói GK có neighbour permanent không, và run của GK
  (hiếm nhưng có thể) sinh P-c cho ai.

**Yêu cầu sửa:** Thêm vào §5.2: slot runner lấy bằng `slotForPlayer(p.input.position,
p.input.anchor)`; neighbour slot lấy từ LINE_GRAPH_4231 (chỉ line permanent chứa slot
runner); cầu thủ neighbour tìm bằng quét `this.players` cùng side có slot đó; slot null
→ không sinh P-c (ghi rõ có đếm vào counter nào không); nêu rõ GK xử lý thế nào (có/không
có neighbour permanent). Đây là chi tiết wiring, không đổi thiết kế — nhưng theo đúng
chuẩn QC10 đã áp cho Q10-05 ("implementer phải tự tìm" là lỗi), nó phải được viết ra.

### Q11-09 — Khuyến nghị — Trôi số dòng / trích dẫn nhỏ (không đổi thiết kế)

- `sim.ts:1021` (hướng `(rx, ry)` sau reflect): thực tế `reflectAtEdge` được gọi tại
  **`:1019`** (`const [rx, ry] = reflectAtEdge(...)`); closure `issue()` bắt đầu tại
  **`:1011`**, không phải `:1017` như delta §5.2 viết ("`sim.ts:1017-1043`").
  `appendRunEntry` tại `:1043` thì đúng.
- `line-hold.ts:547` (field của `LineHoldState`): thực tế interface bắt đầu tại **`:548`**.
- `types.ts:323` (shape predictions): thực tế dòng predictions tại **`:324`**
  (`lineHold?:` tại `:317` thì đúng).
- §5.1 liệt kê "các site restart (`:5049`, `:5082`, `:5102`, `:5144`)": `:5049`
  ("corner cleared") nằm **trong `resolveCornerFlight`** (`sim.ts:4953-...`), không phải
  site restart. Chỉ thị thực thi (không hook `:5049` bằng resolver pre-kick) vẫn đúng —
  chỉ sai nhãn phân loại. Restart sites thật là `:5082` (throw_in), `:5102` (indirect
  free kick), `:5144` (goal kick).
- §1 "Bằng chứng verify": "`ab-t4-step0.json` (10 seed, **9 metric** play + D9)" —
  bảng allowance và script chỉ có **8** metric play (goals/shots/offsides/fouls/passes/
  passFailed/corners/saves). Sửa thành 8.

### Q11-10 — Khuyến nghị — Ngữ nghĩa counter + scope hook chưa ghi rõ

- **`pcMissingEntry` đếm sweep-miss, không phải entry thiếu.** §5.2: "Không tìm được
  entry nào → đếm `pcMissingEntry`". Sweep chạy mỗi chu kỳ; một entry đã thiếu thì
  không bao giờ xuất hiện sau đó (log append-only theo startTick tăng dần, 1 site append
  `:1043`, không có reset — đã grep, không có `runLog =`/`splice` nào) — nên cùng một
  prediction thiếu sẽ bị đếm lại mỗi chu kỳ cho tới hết trận. Cổng fail (`> 0`) vẫn đúng
  cả hai cách đếm, nhưng con số trong báo cáo sẽ là "số lần sweep trượt", không phải
  "số entry thiếu". Ghi rõ một trong hai: hoặc đếm 1 lần/prediction (đánh dấu đã đếm),
  hoặc ghi rõ counter này đếm sweep-miss.
- **Scope lặp của hook pre-kick `:3294` không nêu.** §5.1 nói hook tại `:3294` dùng
  `resolveBallPredictionOnPossessionLoss` — nhưng không nói lặp qua những prediction nào
  (mọi prediction `kind:"ball"` đang mở? chỉ của phía mất bóng?). Trên thực tế tại thời
  điểm đó chỉ prediction của store thuộc carrier cũ mới có thể mở (store là duy nhất cho
  carrier hiện tại; carrier mới chưa build store) — nhưng delta nên viết ra một câu để
  implementer không phải tự suy luận, và để QC vòng sau kiểm được.

### Q11-11 — Khuyến nghị — Khoảng kiểm `suppressedFlips` [0,5×, 2×] thực thi được nhưng chặn trên không có cơ sở

- Schema đã đủ (`{ total, perLine, perPhase }`, export qua `LineTraceRecorder.export()`
  + summary — Q10-07 đã sửa đúng). Phép kiểm cũng tính được: flip-back v1 và sau N đều
  đếm được từ transitions log trên cùng probe.
- Nhưng chặn trên 2× không có cơ sở: `suppressedFlips` đếm **mọi** candidate bị hủy —
  cả candidate quay về committed state (đúng 1 suppressed cho 1 flip-back bị loại) lẫn
  candidate bị thay bằng giá trị thứ ba (vd thô A→B→C: B bị hủy = 1 suppressed, nhưng
  v1 có 0 flip-back ở đó — A→B, B→C không phải flip-back — nên hiệu flip-back không đổi).
  Trong dữ liệu churn nhiều trạng thái, total/(hiệu flip-back) vượt 2× là chuyện thường,
  không phải bằng chứng hysteresis sai. Chặn dưới 0,5× thì hợp lý hơn (mỗi flip-back bị
  loại đóng góp ≈ 1 suppressed).
- Chưa định nghĩa hệ quả khi total ngoài khoảng nhưng > 0: hiện chỉ có câu "nếu total ≈ 0
  mà flicker vẫn giảm thì hysteresis không phải nguyên nhân — báo cáo sai". Total = 3× hiệu
  flip-back thì sao — pass, fail, hay giải thích? Ghi rõ.

## §3. Những gì QC10 đã sửa ĐÚNG (kiểm lại trên disk — ghi lại để vòng sửa sau không phá)

- **Q10-01 (Chặn) — SỬA ĐÚNG.** `mLead` tính trong vòng lặp `scorePassTargets`
  (`sim.ts:3543`, `computeLeadPoint(...)`) cho **mọi** mate đi tới `scored.push`
  (`:3624`): vòng lặp chỉ có đúng một `continue` (GK ở final third, sau khi `mLead`
  đã tính — kiểm bằng awk trên `:3493-3635`), nên mọi entry `scored` đều có `mLead`.
  Mở rộng kiểu trả về thành `scored: {m, score, lead}[]` không đổi logic scoring, không
  thêm `perceivedMate` call nào (`perc` đã tính sẵn cho mọi mate) — **cổng §9.4 còn đứng**.
  `buildAnticipationStore` (`sim.ts:911-923`, filter GK + sort + slice top-3) nhận
  `scored` mở rộng mà không cần sửa (structural typing). Destructure ở cả hai site
  (`:2272` `{ target, scored }`, `:3833` `{ target, lead, scored, targetEst }`) đều có
  `scored` trong scope.
- **Q10-02 (Chặn) — SỬA ĐÚNG.** Field mới `predictedBearing: number | null` + resolver
  đổi đúng 2 chỗ (match theo `predictedEvent`, ghi sai số góc bằng `bearingDiff` tại
  `line-hold.ts:422`) là thiết kế khả thi; `createLinePrediction` (`:398`) thêm tham số
  là đủ (hiện chưa có caller nào trong `sim.ts` tạo prediction — v1 không sinh prediction
  nào). Resolver không ghi đè field mới.
- **Q10-03 (Chặn) — SỬA ĐÚNG VỀ CƠ CHẾ, còn 2 gap đo (xem Q11-02).** Match theo
  `predictedEvent` + `playerSide`: tên runner duy nhất theo side (comment `RunLogEntry`,
  `line-hold.ts:323-327`: "Names are unique per side in a match XI") nên không nhầm.
  Sweep: `appendRunEntry` chỉ 1 site (`sim.ts:1043`, đã grep toàn `engine/src`); log
  append-only theo startTick tăng dần, không reset (grep `runLog =`/`splice` = 0 kết quả);
  điều kiện dừng `startTick < predictedAtTick` đúng; `startTick === predictedAtTick`
  đúng theo cấu tạo (prediction sinh cùng tick với append, cùng `this.tick`).
  `closeRunEntry` đúng 6 site (`:898, :935, :980, :985, :1007, :2560`).
- **Q10-04 (Chặn) — SỬA ĐÚNG.** Công thức bearing home-frame
  `bearingBetween(mirrorToHome(p.x, p.y, side), mirrorToHome(p.x + rx, p.y + ry, side))`
  đúng quy ước R3-01b (cùng phép biến đổi resolver dùng cho bearing thực — hai phía so
  sánh cùng frame). `reflectAtEdge` (`offball.ts:273-292`) chỉ đổi dấu thành phần khác 0
  (có guard `!== 0`) nên từ input khác (0,0) không bao giờ trả (0,0) — `pcMissingTarget`
  = 0 theo thiết kế là đúng. `issue()` trả null khi hướng lệnh bằng (0,0) trước reflect
  (`sim.ts:1018`).
- **Q10-05 (Cần sửa) — SỬA ĐÚNG (trừ nhãn `:5049`, xem Q11-09).** Bảng mapping 6 đường ra:
  `!f.kickSuccess` **`:4330`** ✓, intercept **`:4351`** ✓, `recvDist > CONTROL_RADIUS_M`
  **`:4356`** ✓, first-touch nhánh **`:4383`** + `changePossession` **`:4389`** ✓,
  success `carrier = target` **`:4393`** ✓, ra ngoài **`:4239-4241`** (emit `:4239`,
  `flight = null` `:4241`) ✓, gọi `resolvePassFlight` tại **`:4265`** ✓.
  Hook pre-kick `:3294` ("tackle won") là site duy nhất mất bóng pre-kick: 9 caller
  `changePossession` đã đối chiếu đủ (4 trong `resolvePassFlight` `:4342/:4353/:4359/:4389`,
  1 trong `resolveCornerFlight` `:5049`, 3 restart `:5082/:5102/:5144`, 1 tackle `:3294`).
  Tính duy nhất còn được củng cố bởi `launchFlight` set `this.carrier = null` (`sim.ts:4164`)
  — tackle block (`:3267-3294`, điều kiện `this.carrier && tick % 900 === 0`, không có
  guard flight vì không cần) không thể nổ giữa flight. Định nghĩa "hủy" đã nhất quán
  (giữ trong trace + công thức tỉ lệ).
- **Q10-06 (Cần sửa) — SỬA ĐÚNG PHẦN LỚN (trừ Q11-04).** Script `:84` bắt buộc sửa
  trước flip ✓; probe truyền gain tường minh theo mục đích đo ✓; câu tóm tắt §1 đã sửa
  (probe là user của default, không còn gọi là chỗ truyền tường minh) ✓; paired-delta +
  allowance tính lại **khớp toàn bộ với SD quần thể** (xem Q11-04); D9 bỏ dung sai tuyệt
  đối, giữ so sánh chiều ✓; D9(a) pooled g=0.25 (4,570 pair-weighted / 4,569 mean-of-rows)
  ≤ g=0.05 (4,818) và per-seed 0.25 < 0.05 trên 3/3 seed B-21 ✓; D9(b) `d9.pctIncreased`
  70,4% → 69,1% ✓ (xem Q11-04 về việc ghi nguồn).
- **Q10-07 (Cần sửa) — SỬA ĐÚNG PHẦN LỚN (trừ Q11-05, Q11-11).** "Gần 0" = flicker ≤ 5%
  có lý do số: 5% ≈ 1/8 baseline 42,1% (5,26%) và ≈ 1/4 cổng cứng 21% (5,25%) ✓;
  tập ứng viên N cố định p50/p75/p90/p95 + N=1 ✓; fallback đủ hai nhánh (không điểm gãy
  và không ứng viên thỏa cả hai điều kiện đều DỪNG) ✓; schema `suppressedFlips` đủ ✓.
- **Q10-08 (Cần sửa) — SỐ ĐÚNG, LỜI SỬA MỘT NỬA (xem Q11-07).** Số học kiểm lại đều
  đúng: trung điểm LCB–RCB [24,34] ✓, LB–LW [45,11] ✓, RB–RW [45,57] ✓; test vector
  LDM build_up [−14,0], LDM defence [0,−8], RDM defence [0,+8], LB/RB [+20,±1] ✓;
  shoelace LDM—RDM—CAM = 160 m² ✓; LB—LW 40,0→20,0 m (40,05→20,02) ✓;
  LDM—RDM defence 14,0→21,3 m (21,26) ✓; ghi chú B-23 (nhất quán chưa kiểm được,
  B-23 BLANK) đã thêm ✓. Chỉ còn khung lời "suy ra".
- **Q10-09 (Cần sửa) — SỬA ĐÚNG (trừ số 0,3 m², xem Q11-06).** Phạm vi §4 nay ghi đúng
  vòng `triOtherEdgesActive` (`sim.ts:2397-2406`, câu veto tại **`:2401`** — kiểm lại
  đúng dòng) ✓; `lineState` chỉ nhận đầu vào ✓; điều kiện diff đơn điệu chỉ ở g=0 ✓;
  §8 B-17 đã sửa diễn đạt (160 m² là diện tích nghỉ, live vẫn có thể ≈ 0) ✓ — chỉ sai
  số trích dẫn.
- **Q10-10 (Cần sửa) — SỬA ĐÚNG 4/5 ĐIỂM (trừ nguồn S, xem Q11-03).** Quy ước `*` khớp
  MEASURE §7 ("cell `*` … được tính khớp với mọi trạng thái không-NGẮT") ✓; mapping N
  (permanent ↔ NGẮT-rest, 2 cell; phase/mirror ↔ NGẮT-phase) nhất quán với MEASURE §7
  ("cell N khớp cả NGẮT-phase lẫn NGẮT-rest" + "line N-rest log NGẮT-rest 84–91%") ✓;
  "Final third" ↔ `organised_attack` ✓; "≈" = 5pp + công thức baseline ngẫu nhiên ✓.
- **Q10-11 (Cần sửa) — SỬA ĐÚNG.** Hàng LH-04 nay ghi "flicker ≤ 50% tỉ lệ v1 (cổng cứng
  §2), aspiration < 10% (báo số); LDM—RDM < 20% là mục tiêu đo (cổng cứng là test unit
  §4)" ✓. Grep "< 10%"/"< 20%" toàn delta chỉ còn 4 chỗ (dòng 174, 665–666, 687–688),
  tất cả đều ghi aspiration/mục tiêu đo, không chỗ nào trình bày thành cổng ✓.
- **Q10-12 (Khuyến nghị) — SỬA ĐÚNG.** P-c đối thủ ghi mở ở §5.2 ("Phạm vi thu hẹp — ghi
  rõ") + hàng §7 ✓.
- **Q10-13 (Khuyến nghị) — SỬA ĐÚNG.** Fail P-b/P-c thống nhất theo trận ("= 0 trên BẤT
  CỨ seed nào") ✓; §9 "> 0/trận" ghi rõ là SMOKE TEST ✓.
- **Q10-14 (Khuyến nghị) — SỬA ĐÚNG.** Câu snapshot đã xóa; grep "snapshot" chỉ còn §2
  (re-snapshot lenPhaseStart — nghĩa khác, đúng) + §5.1 câu XÓA ✓.
- **Q10-15 (Khuyến nghị) — SỬA ĐÚNG.** Dòng recal `>4` đã có ở §1 + §9 ✓; `git status`
  14/11 vẫn cho `M engine/test/restarts.test.ts` — recal vẫn chưa commit, phụ thuộc vẫn
  còn sống, delta ghi đúng trạng thái ✓.
- **LAP F-R1/F-R2/F-R3 (fixReport_10 §3) — kiểm lại:** F-R1: 5 số dòng nhánh đã sửa đúng
  toàn bộ (xem Q10-05) ✓; F-R2: site sinh + sweep + resolver đối chiếu đúng ✓,
  tên runner duy nhất theo side ✓, 1 site append ✓ — riêng ghi nhận F-R2(e):
  **chấp nhận để nguyên ngữ nghĩa T1** (`eventTick = startTick`, `leadTicks = 0` với P-c)
  vì hai field này không phải bằng chứng P-c, nhưng hệ quả của nó (tiêu chí trễ không
  kiểm được + `no-direction` kẹt mở) phải sửa theo Q11-02; F-R3: §5.4 nhà/export của
  4 counter rõ (`LineHoldState` + `counters` ở `sim.ts:5599` + shape `types.ts:317`) ✓;
  shape `types.ts:324` (delta ghi :323) **đúng là thiếu** `đónPosition` (dù runtime export
  `sim.ts:5601` mang đủ field — export thô, không map lại) và thiếu `predictedBearing` mới
  — fix report nói đúng ✓.
- **P-a hoãn (B-24) — QC10 đã chấp nhận, vòng này giữ nguyên phán đó.** Delta không tuyên
  bố T4 "xong REQ-LH-07" ở đâu (grep "xong REQ-LH-07"/"đóng REQ-LH-07" = 0); hàng LH-06
  ghi "COVER MỘT PHẦN ở T4 (P-a hoãn, B-24)" ✓; điều khoản leo thang ở §5.3 còn nguyên ✓.

## §4. Kết luận — delta PHẢI SỬA RỒI QC THIẾT KẾ LẠI, không implement ngay

1. **1 Chặn (Q11-01)** nằm ở trigger P-b — nửa prediction của T4. Hook diff như viết
   implement được, nhưng đo sai có hệ thống trong trường hợp thường gặp (đổi carrier sau
   mỗi đường chuyền): prediction cũ mang lead point + predictedAtTick của carrier cũ rồi
   resolve vào flight của carrier mới, và không có luật nào xử lý prediction cũ khi
   re-entry. Sửa nó đòi quyết định thiết kế (khóa diff gồm context + số phận prediction cũ),
   không phải việc implementer tự chọn lúc code.
2. **7 Cần sửa (Q11-02 … Q11-08)** — §1, §2, §3, §5.2, §6, §8 đều còn chỗ phải viết lại
   cho chặt trước khi implement. Trong đó Q11-03 (nguồn S của D7) và Q11-04 (tiêu chí §1)
   là hai cổng đo của chính delta: cổng D7 hiện không có đường export nào đưa được dữ liệu
   nó cần, cổng §1 hiện cho hai đáp án khác nhau tùy người tính (SD mẫu vs quần thể).
3. **Thứ tự sửa khuyến nghị:** §5.1 trước (Q11-01 — cụm trigger/hủy/re-entry là một khối,
   sửa xong chạy lại LAP focused trên §5.1 vì sửa khóa diff đổi cả dedup, counter
   `pbMemberEntries`/`pbGenerated` và bằng chứng leadTicks/lỗi); sau đó §5.2 (Q11-02,
   Q11-08, Q11-10) + §6 (Q11-03) + §1 (Q11-04) + §2 (Q11-05, Q11-11) + §3/§8 (Q11-06,
   Q11-07, chỉ đổi lời/số trích dẫn) + Q11-09 (sửa các trích dẫn trôi).
4. **Về vòng sau — nói rõ theo lệnh task:** vì design còn FAIL, **vòng 12 KHÔNG thể là
   implementation QC**. Vòng tiếp theo phải là **QC thiết kế độc lập lần nữa trên delta đã
   sửa** (design re-QC). Chỉ khi design re-QC đó PASS thì mới giao implementer, và QC
   implementation dời sang vòng sau đó. Không ghi `☑ Done`, không ghi `green_bug_free` —
   vòng này ☐ Not done.

## §5. Evidence index (file đã đọc — verify trên disk)

| File | Đã dùng để kiểm |
|------|-----------------|
| `DESIGN-T4-DELTA.md` | Đối tượng QC chính, §§0–10 (đọc toàn bộ, 2 lượt) |
| `audit/vong-10/audit_10.md` | Q10-01…Q10-15 — kiểm từng finding |
| `audit/vong-10/fixReport_10.md` | Từng claim sửa + LAP F-R1/F-R2/F-R3 — kiểm lại bằng code/file thật |
| `LAP-10X-T4.md` | 10 vòng gốc, 17 hole — đối chiếu các vòng R7/R9/R10 |
| `DESIGN-LINE-HOLD-4231.md` | Design T1 (nguồn sự thật cho mục không đổi) |
| `MEASURE-LINE-HOLD.md` | T3: §2 (vị trí + tam giác t=2706), §7 (quy ước `*`/N, artifact 1 Hz), §124 (B-21 2/12 bước) |
| `audit/vong-07/fixReport_7.md` | B-21, gain, F-02/F-05 mở |
| `INSTRUCTION-CHECK-T4.md` | C15 — md5 tự tính lại khớp cả hai nguồn |
| `engine/src/sim.ts` | `scorePassTargets` :3448/:3543/:3625-3628, `updateAnticipation` :862-900, call site :2272/:3833, `issue()` :1011-1050, `reflectAtEdge` call :1019, `appendRunEntry` :1043, `closeRunEntry` 6 site, `resolvePassFlight` :4324-4445, `resolveCornerFlight` :4953, `changePossession` 9 caller, `launchFlight` :4164 (`carrier = null`), tackle block :3267-3294, `lineHoldTick` :2296-2500, veto :2401, phase loop :2486-2491, export :5599-5601, `slotForPlayer` import :168 |
| `engine/src/line-hold.ts` | `LinePrediction` :382, `createLinePrediction` :398, `bearingBetween` :418, `bearingDiff` :422, `resolvePhasePrediction` :430, `resolveBallPredictionOnPossessionLoss` :447, `resolveRunPrediction` :471-495, `LineHoldState` :548, `LineTraceRecorder` :639 (`lastSwitchTick`), `export()` :733-746, `slotForPlayer` :288-308, `RunLogEntry` :323-327 |
| `engine/src/types.ts` | `lineHoldGPull` :103, shape `lineHold` :317, predictions :324, `runLog` :327 |
| `engine/src/offball.ts` | `M2_TOP_K = 3` :23, `reflectAtEdge` :273-292 |
| `measure-line-hold-ab.ts` | `:84` (gain≠0 mới truyền), `:116` (`row.d9` không điều kiện), `:137-142` (mode ab 1 gain/lần gọi), `:153-160` (`summary.d9ByGain` chỉ mode b21) |
| `ab-baseline.json` + `b21-fixed-sign.json` | Tính lại SD (quần thể/mẫu), paired delta, pooled D9(a)/(b) — xem Q11-04 |
| `t3-probe-seed8.json` | Transitions (không có field phase), switches (1021+999, mọi tick chia hết cho 30) |
| `probe-t3-perline.ts` | Không truyền `lineHoldGPull` (user của default); switches suy từ summaries (`:8`, `:69-78`) |
| `git status` | `M engine/test/restarts.test.ts` — recal `>4` vẫn chưa commit |
