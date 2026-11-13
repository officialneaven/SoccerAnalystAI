# QC độc lập vòng 3 — Mapping Blueprint ChatGPT × Engine Sakura (QC-MAPPING-3)

- **Đối tượng kiểm (HẸP — chỉ phần mới thêm sau QC-2 PASS):** `cycles/cycle-blueprint-map-2026-11-08/MAPPING.md`
  các phần mới: 3 mục B22/B23/B24, bảng tổng hợp số lượng, 3 hàng mới
  trong §4, 2 hàng sửa trong §5, xung đột #3 trong §6, toàn bộ §8 viết
  lại (8.1–8.9), mục 1 "Đề xuất bước tiếp theo", changelog "Changelog
  điền B22–B24 + §8 từ toàn văn". Không QC lại B1–B21 / §4 cũ / §6
  Top 5 / §7 (đã PASS ở QC-2).
- **QC:** subagent độc lập, verify-only, **không sửa bất kỳ file nào**
  (chỉ ghi file QC này).
- **Ngày:** 2026-11-08 (~01:52 +07). **Chuẩn đối chiếu:** code thật tại
  `engine/src/` + `analysis-modules/` + `chains/` + `engine/test/` +
  `cycles/FC27-MECHANISMS-QUEUE.md` (queue §2.12) + toàn văn
  `chatgpt-blueprint-2d-full.md` (2.205 dòng), working tree lúc QC-3.
- **md5 lúc QC-3:** `sim.ts` `a3c0faf3f45339f656311a645419d3a3`,
  `pass.ts` `cdc8186cb1447c8ecf10c2709905f153` — **khớp header mapping**,
  số dòng trích vẫn theo đúng working tree này. Mọi trích dẫn dưới đây
  là số đo của QC-3, không copy từ mapping.
- **VERDICT CHUNG: ❌ FAIL (hẹp — chỉ phần mới)** — phần lớn nội dung
  mới kiểm đúng, đếm verdict khớp, §8 đối chiếu toàn văn đúng; nhưng có
  **2 finding Cần sửa (F-N7, F-N8)** trong phần mới: B24 bỏ sót một test
  determinism đã có, và cách đếm "3 quy tắc chưa đạt" không khớp danh
  sách 4 số. Cả hai đều sửa nhỏ, không đổi verdict B22/B23/B24, không
  đổi tổng số, không đổi §4. Không tuyên bố `green_bug_free` (đó là cổng
  của parent/ba).

## 1. Bảng kiểm từng mục mới

### B22 — Fatigue & Performance Engine → REFACTOR

| Trích dẫn trong mapping | Kết quả QC-3 (tự đo) |
|---|---|
| `energy` 100 lúc tươi (`sim.ts:234,461`) | ✅ Đúng. `sim.ts:234` khai báo field ("100 fresh, falls with effort / stamina"); `sim.ts:461` init `energy: 100`. |
| Hao theo effort/stamina (`sim.ts:1038-1067`, energy cuối trận 61,7, mục tiêu 50–65) | ✅ Đúng. Comment `sim.ts:1055`: "avg energy at FT 61.7 (was 98.1; target range 50-65)"; code drain sprint −0,0022 / jog −0,0008 / walk +0,0001 (`sim.ts:1063-1067`). |
| `energyFactor` 0,55–1,00, chấn thương halved (`sim.ts:508-509`, định nghĩa một lần ở `atomic.ts:60` `fatigueFactor`) | ✅ Đúng. `sim.ts:508-509` wrapper gọi `atomicFatigueFactor` (import `sim.ts:40`: `fatigueFactor as atomicFatigueFactor`); `atomic.ts:60`: `base = 0.55 + 0.45 * (energy/100)`, injured thì `* 0.5`. |
| Nối vào tốc độ (`sim.ts:866-872` `baseSpeed`, `pass.ts:49,57`, dùng ở `sim.ts:2417-2418`) | ✅ Đúng. `sim.ts:870-872`: `baseSpeed = (0.073 + pace/20*0.102) * energyFactor(p)`; `vTop = baseSpeed * 1.8 * 30` (`sim.ts:877`) — sprint cap cũng mang energyFactor. `pass.ts:49` `jogSpeedMS(pace, energy, injured)`, `pass.ts:57` `sprintSpeedMS` (= jog × 1,8); `sim.ts:2417-2418` dùng hai hàm này theo `runSpeed`. |
| Chất lượng sút (`sim.ts:2215,2252,2314`) | ✅ Đúng. `sim.ts:2215` `const energy = this.energyFactor(c)`; box `q * 0.75 * fin * energy * chain` (`sim.ts:2252`); long shot cùng hạng energy (`sim.ts:2314`). |
| Chấm điểm tackle (`sim.ts:2029` qua `atomic.ts`) | ✅ Đúng (với lưu ý nhỏ: đó là energyFactor của **hậu vệ tắc bóng** `near.player`, không phải carrier — mapping không nói sai, chỉ không ghi rõ bên nào). |
| Chấn thương khi energy < 25 (`sim.ts:1924-1933`) | ✅ Đúng. Comment `sim.ts:1924-1925` + `sim.ts:1928`: `p.energy >= 25` thì bỏ qua; risk tăng khi energy giảm (`sim.ts:1930`). |
| Script đo `engine/measure-fatigue.ts` | ✅ Có thật (đường dẫn đúng `engine/`, không phải `engine/src/`). |
| KHÔNG nối vào tần suất press — khối press (`sim.ts:996-1034`) không đọc `energy` | ✅ Đúng. Grep `energy` trong `sim.ts:996-1034` = rỗng; press chỉ dùng bán kính `15 + pressIntensity × 20`. |
| KHÔNG nối vào tỉ lệ lỗi — `unforcedErrors` (`sim.ts:2780,3063`), không hạng energy | ✅ Đúng. `sim.ts:2780`: `if (nearDist > 8) c.unforcedErrors += 1` (lỗi chuyền hỏng, chỉ theo khoảng cách + pressure qua `failureOffset`); `sim.ts:3063`: `if (tp < 0.3) target.unforcedErrors += 1`. `controlProb` (`sim.ts:3052-3060`) chỉ gồm first_touch/technique + pressure + `receiverReadiness` (tốc độ/lateral, `pass.ts:403-410`) — không hạng energy nào. |
| H2 press fade chỉ −1,7% (queue §2.12) | ✅ Đúng. `FC27-MECHANISMS-QUEUE.md:32`: "H2 press fade chỉ −1,7%". |
| KHÔNG có test riêng fatigue/energy | ✅ Đúng. `ls engine/test/ \| grep -i fatigue\|energy` = rỗng. |
| Lưu ý queue §2.12 mục (b) "tốc độ sprint" — code ĐÃ nối, cần parent/QC xác nhận trước khi gạch (b) | ✅ Đúng và thận trọng đúng chỗ. (b) trong queue (`...:32`): "Nối energyFactor vào (a) tần suất press, (b) tốc độ sprint, (c) lỗi sai". Code đã nối thật (xem hàng tốc độ ở trên: cả `movePlayer` lẫn `jog/sprintSpeedMS` đều nhân energyFactor) — mapping **không tự gạch (b)**, chỉ ghi cần xác nhận. QC-3 xác nhận: (b) đã nối trong code; việc gạch (b) khỏi queue là quyết định của parent, không phải của mapping. |
| **Verdict REFACTOR** | ✅ Xứng đáng. Nền dày (energy/drain/factor/nối tốc độ/sút/tackle/chấn thương/script đo) + 3 gap đúng tầm spec (press, lỗi sai, test) + đã xếp hàng §2.12. |

### B23 — Match Analytics Engine → REFACTOR

| Trích dẫn trong mapping | Kết quả QC-3 (tự đo) |
|---|---|
| `analytics.ts` — `analyse()` chỉ đếm 7 chỉ số (goals, shots, passes, passesFailed, passCompletion, xgSum, possessionChanges; `analytics.ts:5-15`) | ✅ Đúng về nội dung, trích dẫn hơi hẹp (xem ghi chú). File `analytics.ts` 38 dòng: interface `TeamAnalytics` 7 trường (`analytics.ts:5-14`), `analyse()` bắt đầu `analytics.ts:15`, vòng đếm event `~17-35` — đúng 7 chỉ số, không metric tương tác nào. Trích `5-15` chỉ phủ interface + đầu hàm, không phủ vòng đếm; nội dung khẳng định vẫn đúng toàn file. Không lập finding — ghi nhận để lần sau trích `analytics.ts:5-38` hoặc ghi rõ "interface 5-14 + analyse() 15-38". |
| `stats-pipeline.ts` L0–L7 (`buildStatsReport`, per-phase passes/shots/xG/goals/tackles/fouls/offsides/corners/saves + pass class + flag calibration, `stats-pipeline.ts:133-206`) | ✅ Đúng. `stats-pipeline.ts:133` = `StatsReport` (l0/byPhase/totals/l2/passClasses/flags), `:206` = `buildStatsReport`; `emptyPhase` đủ 11 trường kể trên; `classifyPass` + flags trong khoảng trích. Header file (`:1-40`) mô tả đúng L0/L1/L2 + BLANK (xGoT, PPDA…). |
| Counters trong sim (`progPass`, `lineBreakPass`, `keyPass`, `pressEffective`, `pressBypassed`, `sim.ts:461`) | ✅ Đúng. Init tại `sim.ts:461` (cùng dòng init dài); tăng ở `sim.ts:3081-3082` (prog/lineBreak), `sim.ts:3104` (pressBypassed), `sim.ts:3134` (keyPass). |
| `shape-from-positions.js` tính shape từ timeline, không phải module engine | ✅ Đúng. File có thật; header: "reads ONLY frame positions", width/depth/compactness/rest-defence, median theo (phase, team). `analysis-modules/README.md:28` ghi input là Frames (x, z, phase, team, ball) — phân tích trên dữ liệu frame, không phải module của engine. Phân biệt này đúng như B3/chains. |
| grep `third-man\|thirdMan\|supportAvailab` trong `engine/src/` + `analysis-modules/` + `chains/` = **0** | ✅ Đúng. Grep 3 thư mục = 0 kết quả (exit 1). |
| Các mục §29 khác vắng (rest defence quality, transition reaction, tactical compliance, decision quality, receiving quality, pressure resistance) | ✅ Đúng với toàn văn. §29 (`chatgpt-blueprint-2d-full.md:1226-1231`): Collective có "Support availability; Rest defence quality; Transition reaction; Tactical compliance"; Individual có "Decision quality; … Receiving quality; Pressure resistance". Mapping liệt kê đúng 6 mục này; không đâu trong engine tính chúng (grep third-man/support = 0; rest defence chỉ có ở analysis-modules trên frame). |
| **Verdict REFACTOR** | ✅ Xứng đáng. Nền đếm event + pipeline L0–L7 đã có, thiếu toàn bộ metric tương tác §29; gộp BACKTEST-HARNESS hợp lý (metric §29 là đầu ra của harness), không mở bucket mới. |

### B24 — Simulation Replay & Debug Engine → REFACTOR

| Trích dẫn trong mapping | Kết quả QC-3 (tự đo) |
|---|---|
| `replay.ts` (30 dòng) — `snapshotAt` / `eventsUpTo` / `replayAt` | ⚠️ **Sai số dòng nhỏ: file 29 dòng, không phải 30** (`wc -l` = 29; đếm tay: comment 1–3, import 4, `snapshotAt` 6–13, `eventsUpTo` 15–17, `replayAt` 19–29). 3 hàm thì đúng. → **F-R5**. |
| Snapshot mỗi 30 tick (`sim.ts:37-38`) | ✅ Đúng. Comment `sim.ts:37-38`: "Snapshots every 30 ticks for replay seek". |
| Có test (`sim.test.ts:56` "replay seek returns the recorded snapshot, without re-running AI") | ✅ Đúng. `sim.test.ts:56` đúng tên test đó. |
| grep `stateHash\|StateHash` trong `engine/src/` = **0** | ✅ Đúng. Grep = 0 kết quả. Nên §18 yêu cầu "Initial state hash / Final state hash" (`chatgpt-blueprint-2d-full.md`, §18, sau SCN-006) vẫn chưa đáp ứng — gap thật. |
| Không có interaction sequence (engine chỉ có events, không có đối tượng Interaction) | ✅ Đúng. Grep `interface Interaction` / `type Interaction` trong `engine/src/` = 0; §18 toàn văn yêu cầu "Interaction sequence" riêng ngoài "Event sequence". |
| **"không có test determinism full-match (các hit 'deterministic' trong test chỉ là shape/assignment: `pass.test.ts:99`, `team-roles.test.ts:48`)"** | ❌ **SAI — bỏ sót một test determinism đã có → F-N7.** `engine/test/sim.test.ts:35-42`: test "same seed + config + version gives identical event trace" — chạy 2 lần cùng seed 123, `assert.deepEqual(a.events, b.events)` + `assert.deepEqual(a.snapshots, b.snapshots)` + score bằng nhau. Đây là test determinism thật trên một run đầy đủ (180 s, 5.400 tick), không phải shape/assignment. Mapping chỉ grep từ "deterministic" nên bỏ sót (test này không chứa từ đó trong tên). Hai hit mapping nêu thì mô tả đúng: `pass.test.ts:99` "deterministic shape" (hướng của `failureOffset` với cùng rand01); `team-roles.test.ts:48` assignment deterministic. Nhưng kết luận "không có test determinism" là sai. |
| Không có tooling debug (step-through, state inspector) | ✅ Đúng. Grep `inspector|step-through|stepThrough|StepThrough` trong `engine/src/` = 0. |
| **Verdict REFACTOR** | ✅ Vẫn xứng đáng sau khi sửa F-N7. Gap thật còn lại: state hash (§18), interaction sequence, determinism test full 90 phút (test hiện có chỉ 180 s), debug tooling. Gộp BACKTEST-HARNESS hợp lý; không đụng B21 KEEP. |

### §8 — Đã điền từ toàn văn

| Mục | Kết quả QC-3 (đối chiếu từng mục với toàn văn) |
|---|---|
| 8.1. Tên B22–B24 (§2, dòng 988–990) | ✅ Đúng. `grep -n`: dòng 988 Fatigue & Performance Engine, 989 Match Analytics Engine, 990 Simulation Replay & Debug Engine. Tổng số mới 5/15/0/4/0 = 24 khớp §2 dưới đây. |
| 8.2. 5 quyết định §19 | ✅ Đúng từng mục. Toàn văn `:1300-1309`: Hybrid AI / Intent-based interaction / Event-driven replanning / Shared world state / Emergent outcomes, kèm lý do đúng như mapping paraphrase ("Tránh điều khiển cầu thủ bằng tọa độ cứng", "Không dựng sẵn các pha bóng"…). Đối chiếu luật nhà từng hàng là đánh giá hợp lý (KHỚP HƯỚNG cho 3 hàng còn mỏng, KHỚP cho shared state + emergent). |
| 8.3. 4 pre-code mục C | ✅ Đúng từng mục. Toàn văn `~2158-2166` (mục C, "Có 4 quyết định kỹ thuật đặc biệt quan trọng"): Independent decisions, coordinated commit / Central interaction resolver / Tactical phase + event-triggered replanning / "Không, chỉ nhận simulation snapshots" — khớp bảng mapping từng ô. Đối chiếu (KHỚP HƯỚNG / CHƯA CÓ — B7 MISSING / KHỚP) đúng. |
| 8.4. 12 quy tắc §33 | ✅ Đúng nội dung + thứ tự. Toàn văn `:1271-1282` liệt kê đúng 12 quy tắc theo đúng thứ tự mapping đánh số #1–#12. Đối chiếu từng quy tắc: #1 KHỚP; #2 KHỚP HƯỚNG (role-aware scoring B4 đã có nhưng nearest logic còn ở decide `sim.ts:2210` + interception `sim.ts:3025-3028` + marking `sim.ts:1585-1593`); **#3 CHƯA ĐẠT — đúng, bảng ANCHORS cố định theo role (`sim.ts:167`, dùng ở `:188`)**; **#4 CHƯA ĐẠT — đúng, `decide()` đọc thẳng state đầy đủ (carrier, `nearestOpponent`, instructions), không có lớp perception nào (chính là B3 MISSING)**; #5–#10 KHỚP (kiểm mẫu: #7 — các lần gán trực tiếp x/y chỉ là kickoff placement `sim.ts:1333-1334` với comment "kickoff is a placement, not motion", wall clamp `sim.ts:1859`, restart placement; không có tactical-controller teleport); #11 CHƯA ĐẠT HẲN (replay có, thiếu state hash + interaction sequence — xem B24); #12 CHƯA ĐẠT HẲN (suite 139/141; fatigue không test riêng — B22). **Ngoại trừ cách đếm ở kết luận (xem F-N8), nội dung từng hàng đúng.** |
| Kết luận §8.2–8.4: "không có xung đột cứng nào với luật nhà" | ✅ Đứng được trong phạm vi §8.2–8.4. 5 quyết định + 4 pre-code + 12 quy tắc không mâu thuẫn luật một-engine / UI-chỉ-đọc / BLANK-file-62 / cờ-file-54 / QC-độc-lập. Xung đột về khung "viết engine mới" (Sprint 0–7) nằm ngoài 3 bảng này và đã được ghi riêng ở §6 #1 — không bị giấu. |
| 8.5. 6 scenario §20 = SCN-001→006 | ✅ Đúng. §20 (`:1312-1323`): 3v2 Overload, Third-man Combination, Pressing Trap, Counterattack, Defensive Shifting, Second-ball Contest. Mục 17 (`:2033-2048`): SCN-001→006 cùng 6 tên, cùng mục đích kiểm (vd. SCN-006 "Landing prediction; Player arrival time; Contest priority"). Một bộ duy nhất, không hai bộ. |
| 8.6. Công thức §9–§13 | ✅ Đúng. §9 (`:1819-1831`): `evaluateInteraction` = tactical 0,30 + spatial 0,25 + expectedSuccess 0,20 + urgency 0,15 − risk 0,10; dòng 1831: "The weights above are placeholders for calibration, not universal football constants." §10 (`:1840-1847`): đúng 7 bước theo thứ tự mapping paraphrase (claims → role → priority → primary occupant → redirect → recalc lanes → commit). §11 (`:1853-1868`): đúng 9 bước đánh giá ứng viên. §12 (`:1880-1896`): đúng 10 bước (trigger → presser → direction → cover-shadow → secondary → cover → lane trung lộ → line → monitor → re-evaluate). §13 (`:1898-1913`): luồng A→B, C chạy vào khoảng trống, defenders phản ứng từng interaction độc lập, **không có công thức số** — đúng như mapping. |
| 8.7. Sprint 0–7 + G0–G5 | ✅ Đúng. Sprint (`:2116-2123`): 0 Architecture, 1 Interaction Foundation, 2 Movement & Decision, 3 Tactical Intelligence, 4 Advanced Interactions, 5 Spatial Intelligence, 6 Full Match, 7 Validation & Backtesting — khớp từng tên. G0–G5 (Part IX, `~2150-2157`): G0 Contract Approved, G1 Interaction Foundation, G2 Tactical Behaviour, G3 Complete Match, G4 Backtesting, G5 Production Integration; "No gate passes by visual inspection alone. Each gate requires machine-readable test results, scenario replay, defect report and Architect approval." — khớp mô tả mapping. Lưu ý phân biệt G-blueprint với cổng G1/G2/G3 nhà đã ghi đúng. |
| 8.8. Contract Part B §§1–8 | ✅ Đúng. Headers: §1 project structure (`:1384`), §2 primitives (`:1497`), §3 player (`:1546`), §4 ball (`:1625`), §5 team (`:1656`), §6 world state (`:1702`), §7 interaction (`:1723`), §8 event (`:1772`); thư mục `replay/` đề xuất có ReplayRecorder/ReplayPlayer/StateHash (`:1472-1475`). Cảnh báo tương thích file 66 giữ nguyên từ xung đột #2 là đúng (contract blueprint có Interaction/WorldState riêng). |
| 8.9. Brain-round — ĐANG MỞ | ✅ Đúng trạng thái (chờ `chatgpt-brain/round-NN-*.md`; không có nội dung mới để kiểm). |
| B22 spec cite: §2 dòng 988; Phase 5 mục 31 "Fatigue" (§32); §15 Fatigue Test | ✅ Đúng. §32 Phase 5 (`:1268`): "31. Fatigue"; bảng test (`:650`): "Fatigue Test \| Thể lực ảnh hưởng vận động". |
| B23 spec cite: §2 dòng 989; §29; §10 Match Analytics; §28 backtesting | ✅ Đúng. §29 `:1226`; §10 Match Analytics `:422`; §28 trong Phase 5 (`:1267` "28. Referee…" — kiểm: §28 là mục trong Development Order; mapping chỉ nhắc tên, không trích nội dung sai). |
| B24 spec cite: §2 dòng 990; §18 regression; Part VI endpoint replay; thư mục `replay/` | ✅ Đúng. §18 (`:2052-2055`): "Initial state hash; … Final state hash; Event sequence; Interaction sequence; Metric output" + "Same seed, same build; Same seed, repeated run…". Part VI endpoint replay: mapping không trích số dòng, QC-3 không xác minh riêng endpoint — không phải khẳng định sai, chỉ là cite thiếu dòng; ghi nhận, không lập finding. |

### §4 — 3 hàng mới (B22→§2.12, B23/B24→BACKTEST-HARNESS)

| Hàng | Kết quả |
|---|---|
| B22 → §2.12 (đã có) | ✅ Đúng slot + đúng lưu ý (b) cần xác nhận (xem B22). |
| B23 → gộp BACKTEST-HARNESS | ✅ Hợp lý, khớp lý do B23 (metric §29 là đầu ra harness). |
| B24 → gộp BACKTEST-HARNESS | ✅ Hợp lý, khớp §18; câu "Replay playback + 1 test đã có" đúng (test `sim.test.ts:56`). Lưu ý: sau khi sửa F-N7, hàng này nên ghi thêm test determinism `sim.test.ts:35` đã có (180 s) để khỏi đọc nhầm là chưa có test determinism nào. |

### §5 — 2 hàng sửa

| Hàng | Kết quả |
|---|---|
| Slider — grep "slider" trong toàn văn = 0 | ✅ Đúng. `grep -c -i slider` toàn văn = 0. Đóng mục đúng. |
| "Số chưa đọc" → ĐÃ ĐỌC, trỏ §8 | ✅ Đúng nội dung ô kết luận. Nhãn hàng vẫn giữ cụm cũ "chưa đọc được trong toàn văn" (xem F-R6 — chỉ là nhãn, ô kết luận đã rõ ĐÃ ĐỌC). |

### §6 — Xung đột #3

| Nội dung | Kết quả |
|---|---|
| #3 đổi thành ĐÃ ĐỌC + kết quả đối chiếu, "không có xung đột cứng" + 3 quy tắc chưa đạt | ⚠️ Nội dung đối chiếu đúng, **cách đếm sai (xem F-N8)**: liệt kê (a)(b)(c) = #4, #3, #11, nhưng §8.4 còn đánh #12 CHƯA ĐẠT HẲN — tổng là 4 quy tắc chưa đạt hẳn/partial, không phải 3. |

### Đề xuất bước tiếp theo — mục 1

| Nội dung | Kết quả |
|---|---|
| "Toàn văn đã lấy xong; B22–B24 + §8 đã điền, chờ QC-3 hẹp phần bổ sung trước khi chốt §4. Không còn BLANK nào trong mapping ngoài brain-round (§7)." | ✅ Đúng trạng thái (trừ 2 fix F-N7/F-N8 đang chờ — không làm sai mục 1, vì QC-3 chính là bước này). |

### Changelog "Changelog điền B22–B24 + §8 từ toàn văn"

| Nội dung | Kết quả |
|---|---|
| 8 bullet mô tả phần điền | ✅ Khớp thay đổi thực trong thân file từng bullet (B22/B23/B24 verdict + §8 viết lại + §5 slider + §6 #3 + tổng số mới + "không động vào các mục đã QC PASS"). Ngoại trừ 1 câu trong bullet §8 lặp lại cách đếm sai của F-N8 ("3 quy tắc chưa đạt (#3 anchors, #4 perfect info, #11/#12 partial)") — sửa cùng F-N8. |

## 2. Đếm lại verdict (đếm tay từ header `### B…`, lấy verdict sau dấu `→` — không đếm substring trong ngoặc)

24 header `### B…`:

- **KEEP 5:** B1, B2, B8, B19, B21.
- **REFACTOR 15:** B4, B5, B9, B10, B11, B12, B13, B14, B15, B16, B17, B18, B22, B23, B24.
- **REPLACE 0.**
- **MISSING 4:** B3, B6, B7, B20.
- **BLANK 0.**
- **Tổng 24.** ✅ Khớp bảng tổng hợp của mapping (5/15/0/4/0 = 24), khớp
  §8.1, khớp changelog mới ("Tổng số mới: KEEP 5 / REFACTOR 15 /
  REPLACE 0 / MISSING 4 / BLANK 0 = 24").
- Lưu ý phương pháp: grep thô `KEEP`/`REPLACE` trên header sẽ đếm thừa
  (B10 chứa "(đổi từ KEEP…)", B4 chứa "(hạ từ REPLACE…)") — đếm đúng
  phải lấy token verdict sau `→`. Thay đổi so với QC-2 (5/12/0/4/3)
  đúng bằng 3 mục BLANK → REFACTOR (B22/B23/B24), không có verdict nào
  khác đổi.

## 3. Quét tàn dư

Grep toàn file MAPPING.md:

- **"B22–B24 BLANK / chưa rõ tên / chờ toàn văn" như khẳng định hiện
  tại:** không còn. Lần duy nhất "BLANK 3" xuất hiện là dòng 680 trong
  changelog QC-1 ("Tổng số sau fix: … BLANK 3 = 24") — ghi chú lịch sử,
  đúng (đó là tổng số lúc QC-1). Dòng 415 ghi "(B22–B24 đã điền từ toàn
  văn 2026-11-08 — không còn BLANK)" — khẳng định hiện tại đúng.
- **"5 quyết định BLANK" / "chưa đọc toàn văn" như khẳng định hiện
  tại:** không còn. Các lần xuất hiện đều là (a) tiêu đề §8 cũ "Mục mở /
  BLANK — ĐÃ ĐIỀN" (dòng 542, đã ghi rõ ĐÃ ĐIỀN), (b) nhãn hàng §5
  "Mọi con số/thuật toán chưa đọc được trong toàn văn (…)" (dòng 457)
  — đây là **tên mục cũ**, ô kết luận cùng hàng đã ghi rõ "**ĐÃ ĐỌC —
  xem §8**"; không phải khẳng định hiện tại, nhưng nhãn dễ đọc nhầm
  (xem F-R6), (c) các BLANK khác (B12 "pGoal của EA (BLANK)", B17
  "`communication` BLANK", B18 "VAR BLANK", §6 #2 "Contract … còn BLANK
  chi tiết") đều là BLANK đúng phạm vi hẹp đã có từ trước, không liên
  quan B22–B24/§8.
- **"19 file test" / "8 role" / "FK không wall" / "game-state = L9" /
  "L11/L12/L13":** không xuất hiện lại ngoài ghi chú lịch sử đã PASS ở
  QC-2 (không kiểm lại).

## 4. Findings mới (tiếp nối QC-1/QC-2: F-N7, F-N8, F-R5, F-R6)

### Cần sửa

| Mã | Mô tả | Bằng chứng | Cách sửa đề xuất |
|---|---|---|---|
| F-N7 | B24 khẳng định sai: "không có test determinism full-match (các hit 'deterministic' trong test chỉ là shape/assignment: `pass.test.ts:99`, `team-roles.test.ts:48")". Thực tế **đã có test determinism same-seed**: `sim.test.ts:35-42` "same seed + config + version gives identical event trace" — 2 run seed 123, `deepEqual` events + snapshots + score, trên run 180 s / 5.400 tick. Mapping bỏ sót vì chỉ grep từ "deterministic" (test này không chứa từ đó). | `engine/test/sim.test.ts:35-42` (đọc trực tiếp). Hai hit mapping nêu thì mô tả đúng (`pass.test.ts:99` deterministic shape của `failureOffset`; `team-roles.test.ts:48` assignment deterministic) — sai ở kết luận bao quát. | Sửa câu B24 thành: đã có test determinism same-seed 180 s (`sim.test.ts:35`); **còn thiếu** là state hash (§18), interaction sequence, test determinism full 90 phút, debug tooling. Sửa luôn §8.4 hàng #12 ("B24 thiếu determinism test" → "B24 thiếu determinism test full 90 phút + check bằng state hash; test same-seed 180 s đã có") và §4 hàng B24 (ghi thêm test `sim.test.ts:35` đã có). Verdict B24 REFACTOR **không đổi**. |
| F-N8 | Cách đếm "3 quy tắc chưa đạt" không khớp danh sách 4 số (#3, #4, #11, #12). §6 #3 nói "3 quy tắc … CHƯA ĐẠT" rồi liệt kê (a)(b)(c) = #4, #3, #11, bỏ #12; §8.4 kết luận và changelog bullet §8 đều viết "3 quy tắc chưa đạt (#3, #4, #11 + #12 partial)" — vừa nói 3 vừa liệt kê 4. Bảng §8.4 thực tế đánh **4 quy tắc** chưa đạt hẳn/partial (#3 CHƯA ĐẠT, #4 CHƯA ĐẠT, #11 CHƯA ĐẠT HẲN, #12 CHƯA ĐẠT HẲN). | `MAPPING.md` §6 #3 (dòng ~492), §8.4 kết luận (dòng ~590), changelog bullet §8 (dòng ~697-698) vs bảng §8.4 (dòng ~575-588). Toàn văn §33 `:1271-1282` đúng 12 quy tắc (QC-3 đã đếm). | Thống nhất một cách đếm ở cả 3 chỗ: "3 quy tắc chưa đạt hẳn (#3, #4, #11) + #12 partial" **hoặc** "4 quy tắc chưa đạt hẳn/partial (#3, #4, #11, #12)". Khuyến nghị cách đầu (giữ số 3 cho "chưa đạt hẳn", tách #12 partial ra) vì khớp §6 #3 hiện tại nhất. Không đổi nội dung từng hàng §8.4. |

### Khuyến nghị

| Mã | Mô tả | Bằng chứng | Ghi chú |
|---|---|---|---|
| F-R5 | B24 ghi "`replay.ts` (30 dòng)" — file thực tế **29 dòng** (`wc -l` = 29; đếm tay 1–29). | `engine/src/replay.ts`, `wc -l` = 29. | Sửa "30 dòng" → "29 dòng". Không ảnh hưởng verdict hay gap nào. |
| F-R6 | §5 hàng "số chưa đọc": nhãn hàng vẫn giữ cụm "Mọi con số/thuật toán **chưa đọc được trong toàn văn** (…)" — ô kết luận cùng hàng đã ghi rõ ĐÃ ĐỌC nên không phải khẳng định sai hiện tại, nhưng nhãn đọc như một claim "chưa đọc" nếu chỉ lướt tiêu đề. | `MAPPING.md:457`. | Đổi nhãn thành "Mọi con số/thuật toán trong toàn văn (5 quyết định kiến trúc, 4 quyết định pre-code, …)". Polish, không chặn. |

Không có finding Chặn mới. Không phát hiện lỗi số dòng mới nào khác
trong các trích dẫn đã kiểm (mọi số dòng QC-3 đo lại đều khớp mapping
trừ F-R5; md5 `sim.ts`/`pass.ts` lúc QC-3 khớp md5 mapping ghi).

## Kết luận

- **B22 ✅ PASS toàn bộ trích dẫn** (energy/drain/factor/tốc độ/sút/
  tackle/chấn thương/press/lỗi/test + lưu ý (b) §2.12 đúng và thận
  trọng); verdict REFACTOR xứng đáng.
- **B23 ✅ PASS toàn bộ trích dẫn** (analytics 7 số, pipeline L0–L7,
  grep third-man = 0, shape-from-positions là phân tích frame không
  phải engine, 6 mục §29 vắng); verdict REFACTOR xứng đáng. Một lưu ý
  trích dẫn hẹp (`analytics.ts:5-15` chỉ phủ interface) — không lập
  finding.
- **B24 ⚠️ 1 sai (F-N7) + 1 sai số dòng (F-R5):** state hash = 0,
  interaction sequence vắng, debug tooling vắng đều đúng; nhưng đã có
  test determinism same-seed (`sim.test.ts:35`) mà mapping khẳng định
  là không có. Verdict REFACTOR vẫn đúng sau khi sửa câu.
- **§8 ✅ PASS nội dung** (5 quyết định §19, 4 pre-code mục C, 12 quy
  tắc §33, 6 scenario = SCN-001→006, công thức §9–§13, Sprint 0–7 +
  G0–G5, contract Part B — tất cả đối chiếu đúng toàn văn từng mục;
  claim "không có xung đột cứng" đứng được trong phạm vi §8.2–8.4;
  rule #3 anchors và rule #4 perfect info xác minh đúng là CHƯA ĐẠT
  trong code thật); **chỉ sai cách đếm (F-N8)**.
- **§5 ✅** (slider grep = 0 đúng); **§4 ✅** (3 hàng mới đúng slot);
  **đếm verdict ✅** (5/15/0/4/0 = 24 khớp bảng tổng hợp + §8.1 +
  changelog); **quét tàn dư ✅** (không còn khẳng định "B22–B24 BLANK /
  chưa đọc toàn văn" như kết luận hiện tại, ngoài nhãn hàng §5 — F-R6).
- **Verdict chung: ❌ FAIL (hẹp — chỉ phần mới).** 2 Cần sửa (F-N7,
  F-N8) + 2 Khuyến nghị (F-R5, F-R6). Sửa xong 2 câu (B24 + cách đếm
  "3 quy tắc") thì phần mới đủ điều kiện để parent/ba dùng §4 chốt
  hàng; không cần QC lại B1–B21 hay §8 toàn bộ — chỉ cần QC-4 hẹp
  verify 2 fix F-N7/F-N8.
