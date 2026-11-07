# DIAG-L5b — Chẩn đoán L5b: tại sao chưa giống trận đấu thật

- **Cycle:** `cycles/cycle-l5c-diag-2026-11-06/` — chẩn đoán only, KHÔNG sửa engine live, KHÔNG revert.
- **Lệnh:** ba quyết GIỮ L5b (2026-11-06 ~20:35) + "xem thử lí do chưa được như trận đấu thật" (~20:36). Yêu cầu bổ sung: **mỗi câu hỏi kết thúc bằng CƠ CHẾ** — tên cơ chế + chuỗi nhân quả sinh ra số đo; hai cơ chế cùng giải thích một số thì đo thêm để tách.
- **Đối tượng:** engine live L5b (AMEND-B + AMEND-C units fix + taper fix1 + D1 + 2 test guards). Suite fix1: 119 pass + 2 d3-gk đỏ đã biết.
- **Cấu hình đo:** MU–Arsenal, 5400s, 30 tick/s, seeds 42/1/2 — giống hệt A/B L5b.
- **Trạng thái:** ☐ Not done (chẩn đoán, không phải cổng §7). Không tuyên bố Done/green.

## 0. Phương pháp + xác minh tái tạo

Hai bản scratch instrumented (CHỈ thêm log read-only, không đổi logic, không thêm RNG):
- `scratch-l5b-diag/` — copy engine live + `instrument-diag-l5.py` (mode `l5`, từ DIAG-L5) + `instrument-diag-l5b.py` (mới: hàng stand 1s/player cho Q4).
- `scratch-pre-diag/` — engine pre-L4 (từ `cycles/cycle-l5b-units-2026-11-06/backups/`, sim.ts md5 `46e3a691…`) + cùng instrumentation.
- Diff kiểm chứng: pass.ts/offball.ts của scratch L5b = 0 dòng khác live; sim.ts chỉ thêm dòng log + 4 chỗ sửa có chủ ý của DIAG-L5; không có `rng`/`chance`/`Math.random` trong dòng thêm.
- Script đo: `diag-l5b.ts` (+ 2 follow-up trên raw: `diag-l5b-followup.ts`, `diag-l5b-followup2.ts`).

**Tái tạo: PASS — từng chữ số.** L5b vs `measure-l5b-ab.json` (19 keys × 3 seed, gồm goals/shots/passes/passFail/passPct/offsides/throwIn/notReached/clearance/clearP12/through/toGK/ownSucc/oobLead/reachDiscountCount/wallTargetClampCount/wallBackstopCount/lockedSave/saves) và PRE vs bảng DIAG-L4B — tất cả khớp. Aggregates L5b: fracRecvStatic 0.246, recvDisp median 3.8 / mean 5.27, stand 0.444 — khớp live. PRE (fresh, cùng phương pháp snapshot): stand 0.449, fracRecvStatic 0.609, recvDisp median 0 / mean 1.21, n=2511.

**Số A/B cần giải thích (3 seed):** goals 4.33 (4/5/4) vs PRE 2.4; shots 34 vs 25.6; offsides 15/16/17 vs PRE 7/4/5; throw-in 48/56/34 vs PRE 12/4/5; stand 44.4% vs PRE 44.9% (thật 7.5%); phía receiver đúng: recvStatic 24.6% (PRE 60.9%, thật 17.1%), recvDisp median 3.8m (thật 2.3m), NOT_REACHED 0, pass% 0.793, save 0.698, through-ball 131.7/trận.

**Ba hiệu chỉnh phương pháp phát hiện trong vòng này (ghi để vòng sau không lặp lại):**
1. Q4 `runKind` là STALE với cầu thủ không có bóng — `currentRun()` chỉ được gọi cho đội cầm bóng, nên runKind của hậu vệ không bao giờ bị xóa sau khi mất bóng. Bảng Q4 đầu tiên (Press:sprint-run đứng 60.2%) là artifact. Đã tính lại: runState chỉ có nghĩa khi đang có bóng.
2. Cờ việt vị được cắm ở tick ĐÁ (sim.ts:2124), không phải tick nhận bóng — join flight phải dùng kickTick. Cờ việt vị THAY THẾ đường chuyền (đá phạt gián tiếp thay vì chuyền), nên "không join được đường chuyền bị cắm cờ" là đúng kỳ vọng, không phải gap đo.
3. Chênh TRUE-vs-events ở Q2 (135 vs 141) được giải thích trọn vẹn bởi corner-cleared events (6, code path riêng, không qua shouldClear) — kiểm chứng tương tự ở PRE (21 vs 23, diff 2).

---

## Q1 — Goals 4.33 vs PRE 2.4: sút NHIỀU hơn hay sút DỄ hơn?

### Số đo
| | L5b (3 seed) | PRE (3 seed) |
|---|---|---|
| Goals | 13 (4/5/4) | 4 (0/2/2) |
| Shot launches (diag.shots) | 99 | 69 |
| Box shots | 86 | 46 |
| Box conversion | 10/86 = **0.12** | 1/46 = **0.02** |
| Conversion <16m | 10/89 = 0.11 | 2/52 = 0.04 |
| On-target rate (shot events) | **0.500** | 0.343 |
| Mean shot quality q (box) | **0.814** | 0.731 |
| Mean saveProb (GK-contest shots) | 0.60 (median 0.69) | 0.67 (median 0.70) |
| gkDist — GK tới điểm sút nhắm | **2.51m** | 0.63m |
| In-box decides | 1929 (launch 4.5%) | 1255 (launch 3.7%) |
| Long-shot-range decides | 639 (launch 7) | 648 (launch 7) |
| Shots <16m / tổng shots | 89/99 = 90% | 52/69 = 75% |
| Receiver space: nearOpp lúc nhận (SUCCESS) | 13.44m; tight <3m **6.0%** | 10.72m; tight <3m 10.4% |
| Goals sau through-ball (≤90 ticks) | **2/13** | 0/4 |
| Goals sau pass thường (≤90 ticks) | 4/13 | 0/4 |
| Goals còn lại (dribble/carry/loose/restart/nhận cũ) | 7/13 | 4/4 |
| Shots sau through-ball (≤90 ticks) | 13/99 | 1/69 |
| Pass hoàn thành/trận | 755.0 | 837.0 |

- Box roll 0.04 còn nguyên trong code; tỉ lệ sút mỗi decide trong tầm box chỉ nhích 3.7% → 4.5% — không phải roll bị đổi.
- Phân rã đóng góp (số học, box goals): PRE 1 → nếu chỉ tăng volume (86 shots × 0.02) ≈ 1.9; nếu chỉ tăng conversion (46 × 0.12) ≈ 5.3; thực tế 10. **Conversion đóng góp nhiều hơn volume.** Lưu ý small-n: PRE box conversion là 1/46 — khoảng tin cậy rộng; hướng chênh lệch rõ, độ lớn chính xác chưa chắc.
- Giả thuyết "GK bị bắt bài vì sút quá nhanh sau khi nhận" — **BỊ BÁC**: gkDist khi sút ≤90 ticks sau nhận = 2.04m vs >90 ticks = 2.31m (L5b, n=22 join) — không khác biệt. GK đứng xa điểm sút nhắm (2.51 vs 0.63m) là thật, nhưng không phải do sút nhanh. Giả thuyết còn lại (GK shading theo bóng ra biên) CHƯA ĐO — ghi là giả thuyết, không phải kết luận.

### CƠ CHẾ Q1 — "Long-lead overshoot → box-entry + shot-easiness"
Chuỗi nhân quả: lead dài (mean 6.27m, sprint-run 10.93m) kéo receiver — và cả đội tấn công — lên cao + ra biên → số decide trong tầm box tăng 1.54× (1255 → 1929) → box shots tăng 1.87× (46 → 86) **và** receiver nhận bóng với nhiều khoảng trống hơn (nearOpp 13.44 vs 10.72m, tight <3m giảm một nửa) → q cao hơn (0.814 vs 0.731), on-target cao hơn (0.500 vs 0.343), GK đứng xa điểm sút nhắm hơn (2.51 vs 0.63m) → conversion trong box tăng 6× (0.02 → 0.12).
- Tách khỏi giải thích "through-ball gây ra bàn thắng": chỉ 2/13 bàn sau through-ball ≤90 ticks; through-ball tăng (+14%) là hệ quả, không phải nguyên nhân (xem Q5).
- Tách khỏi "GK save roll tệ đi": saveProb chỉ giảm 0.67 → 0.60 — nhỏ, không giải thích được conversion 6×.
- Tách khỏi "box roll bị đổi": roll 0.04 nguyên vẹn, launch rate trong box chỉ 3.7% → 4.5%.
- Khác bóng đá thật ở đâu: sút trong box của engine chuyển hóa 12% (thật: tỉ lệ chuyển hóa cú sút trong box ở PL khoảng 10–15% — con số này tự nó không phi thực; cái phi thực là VOLUME + ĐỘ DỄ cùng tăng: 86 box shots/trận với receiver trống trải 13.4m là điều không xảy ra ở trận thật).

---

## Q2 — Throw-in 46/trận, clearance ~45/trận: cơ chế nào?

### Số đo
| | L5b | PRE |
|---|---|---|
| shouldClear TRUE | 135 | 21 |
| Clearance events | 141 | 23 |
| ClearP12 (under pressure) | 45.0/trận | 7.0/trận |
| P(defender ∧ ownThird) | 0.117 (349/2993) | 0.081 (265/3261) |
| P(shaky \| prev 4 điều kiện) | **0.587** | 0.102 |
| P(notTaker) / P(pressed) | 0.865 / 0.762 | 0.947 / 0.817 |
| Shaky (passProb<0.80) / tổng evals | 794/2993 = 26.5% | 391/3261 = 12.0% |
| passDist mean: shaky vs không shaky | **64.27m vs 23.79m** | 49.36m vs 22.03m |
| targetPressure mean: shaky vs không shaky | 0.34 vs 0.46 | 0.39 vs 0.57 |
| Evals theo nguồn restart / turnover / other | 720 / 2003 / 270 | 157 / 2912 / 192 |
| TRUE theo nguồn restart / turnover | **0** / 134 | 0 / 21 |
| TRUE theo lý do nhận bóng | failed pass 46, first touch lost 49, tackle won 12, intercepted 20, corner cleared 4 | first touch lost 10, tackle won 4, intercepted 3, failed pass 4 |
| Carrier trong 4m touchline (snapshot) | **2.0%** (321/16206) | 0.1% (24/16206) |
| Bóng trong 4m touchline (snapshot) | **6.3%** | 0.8% |
| Receiver lúc đá trong 4m touchline | 6.3% (179/2858) | 0.0% (0/3240) |
| Lead point trong 4m touchline | **8.7%** (250/2858) | 0.0% (1/3240) |
| SUCCESS flights: lead trong 4m touchline | 10.0% (226/2265) | 0.0% (0/2511) |
| mean \|leadY−34\| | 12.46m | 7.31m |
| Throw-in: event ngay trước là clearance | **135/138** (còn 3 là failed-pass-out) | 21/21 |

### CƠ CHẾ Q2 — "Long lead → far best target → shaky passProb → shouldClear → clearance ra biên → throw-in → turnover → shouldClear lại"
Chuỗi nhân quả: lead dài đẩy play ra biên (8.7% lead trong 4m touchline vs 0% PRE) và kéo mục tiêu chuyền tốt nhất ra xa (passDist của shaky 64.27m) → passProb của hậu vệ own-third rơi dưới 0.80 → shouldClear nổ (P(shaky|prev) 0.587 vs 0.102, gấp 5.75× — thừa số lớn nhất trong chuỗi joint, lớn hơn P(defender∧ownThird) chỉ 1.44×) → clearance bay thẳng ra touchline theo thiết kế (`clearanceTarget` nhắm "upfield and through nearest touchline") → throw-in (135/138 throw-in ngay sau clearance) → restart → turnover (failed pass 46 + first touch lost 49 = 70% TRUE) → shouldClear lại. Vòng lặp kín: restart evals tăng 4.6× (720 vs 157) vì throw-in nhiều, nhưng TRUE từ restart = 0 (taker bị loại bởi cNotRestart) — vòng lặp chạy qua turnover, không chạy trực tiếp qua restart.
- Tách khỏi giải thích "pressing tăng": P(pressed) GIẢM (0.762 vs 0.817); targetPressure của shaky THẤP hơn không-shaky (0.34 vs 0.46) — shaky do passDist, không do áp lực.
- Tách khỏi giải thích "defender own-third tăng là chính": P(defender∧ownThird) chỉ 1.44×, trong khi P(shaky|prev) 5.75× — shaky là thừa số quyết định.
- Khác bóng đá thật ở đâu: hậu vệ thật cũng phá bóng khi bị ép, nhưng không phá 45 lần/trận vì "đường chuyền tốt nhất quá xa"; ở trận thật, đường chuyền tốt nhất của hậu vệ own-third thường là ngắn (ra biên gần / lên tiền vệ), không phải 64m.

---

## Q3 — Offsides 48 cờ (15/16/17): cơ chế nào còn lại trên nền lead đúng?

### Số đo
- Classifier v2 (identity `dFlag = runnerMove − lineDrop − dIssue`): **độ lệch max 0.000m** — phân rã đáng tin.
- L5b 48 cờ: **JOINT_NEITHER 21, RETREAT_SLOW 18, LINE_DROP 5, JOINT_BOTH 3, ALREADY_BEYOND 1**, FLIGHT_CROSS 0, RUNNER 0. Theo role: Attack 44, Progress 4. Theo nhánh run: goalward 25, retreat 18, m2 2, Progress 3.
- L5 (tham chiếu DIAG-L5): 65 cờ — RETREAT_SLOW 30, JOINT_NEITHER 22, LINE_DROP 12, JOINT_BOTH 1. PRE: 16 cờ, toàn NO_LIVE_RUN (PRE không có run nào — cờ đến từ drift/carry thường).
- JOINT_NEITHER: dIssue **median 0.23m** (mean 0.20m); lineDrop median −0.15m; runnerMove median 0.13m; dFlag median **0.12m**. Một bước chân là 0.14–0.39m — dIssue nhỏ hơn một bước.
- RETREAT_SLOW: dIssue median **−9.96m** (runner đứng 10m TRONG vạch khi retreat được phát); lastCrossing trong lúc flight 12/18; lead của flight TRƯỚC ĐÓ vượt vạch 14/18 (onside 4, no-join 0); backstopSinceIssue = 0/18; clampedAtIssue = 9/18.
- Tường vẫn kẹp mạnh: targetClamps **159,812/trận** (L5 ~205k), backstops 3,670/trận (L5 ~4.7k). Crossings 30,658 (L5 37,359; PRE 628), trong đó duringFlight 1,347.

### CƠ CHẾ Q3 — hai lỗ hổng của tường (wall)
**(a) "Margin-less gate" — cổng phát run không có biên an toàn (JOINT_NEITHER 21/48).** AMEND-A chỉ chặn target vượt vạch, không yêu cầu runner đứng cách vạch tối thiểu bao xa khi phát run. DIssue median 0.23m < một bước chân: runner được phát run goalward khi chỉ cách vạch 23cm, bước một bước (~0.13m) + vạch nhích (~0.15m, hậu vệ dịch chuyển bình thường) = vượt vạch 0.12m. Đây là cờ việt vị 12cm — về luật thì đúng là việt vị, nhưng tần suất 48 cờ/trận (thật 2–3) là vì cổng cho phép phát run ngay sát vạch.
**(b) "Flight exemption" — nhánh flight ghi đè retreat và backstop được miễn trừ tường (RETREAT_SLOW 18/48).** Code (sim.ts ~1322): "the flight target is NEVER wall-clamped — the backstop must not fire for a flight receiver (B2 fix: through-ball survival)"; backstop chỉ chạy khi `runDecided && !flightFired && runAttackComp > 0`. Chuỗi: retreat được phát khi runner còn 10m trong vạch (dIssue −9.96m) → một đường chuyền tới runner này → nhánh flight ghi đè target retreat bằng lead point phía trước → lead vượt vạch trong 14/18 trường hợp → runner bị kéo qua vạch trong lúc flight (backstop bị miễn, 0/18 backstopSinceIssue) → đường chuyền KẾ TIẾP đá tới runner khi runner vẫn ngoài vạch → cắm cờ ở tick đá (25% catch roll). Retreat không bao giờ được thực thi trong lúc flight.
- Tách khỏi giải thích "line drop": LINE_DROP chỉ 5/48. Tách khỏi "runner chạy xuyên": RUNNER 0/48 — không còn cờ nào là chạy thẳng xuyên vạch như DIAG-L4B (Attack runs 69/114). Tường kẹp target vẫn làm việc (159,812 lần/trận) — vấn đề không phải tường yếu, mà là hai lỗ hổng: phát run sát vạch + miễn trừ flight.
- Khác bóng đá thật ở đâu: cầu thủ thật cũng có lúc việt vị 12cm, nhưng họ không đứng sát vạch rồi bước qua 16 lần/trận; và một cầu thủ đang lùi về (retreat) không bị "kéo" về phía trước bởi đường chuyền — ở trận thật, người nhận bóng tự quyết định có chạy theo bóng hay tiếp tục lùi.

---

## Q4 — Stand 44.3%: ai đứng, đứng khi nào?

### Số đo (phương pháp: cặp snapshot 1s, band stand = dịch chuyển <0.5m; 356,400 player-seconds mỗi build)
| | L5b | PRE |
|---|---|---|
| Stand tổng | 44.3% | 44.8% |
| Có bóng / không bóng | 42.1% / **46.6%** | 49.5% / 40.2% |
| MF có bóng / không bóng | **11.9%** / 52.2% | 29.0% / 38.8% |
| FW có bóng / không bóng | 18.6% / **61.0%** | 25.0% / 49.8% |
| DF có bóng / không bóng | 76.8% / 40.8% | 73.8% / 39.3% |
| GK có bóng / không bóng | 81.3% / 62.1% | 82.8% / 71.2% |
| **Có bóng, theo runState (đã hiệu chỉnh)** | jog-run **12.4%**, sprint-run **11.1%**, no-live-run **69.1%** | (không có run) 49.5% |
| Có bóng, theo role | BuildUp **91.4%**, Goalkeeper 81.3%, Attack 14.5%, Progress 19.6% | BuildUp 91.3%, GK 82.8%, Attack 27.0%, Progress 29.3% |
| Không bóng, theo role | Press **54.2%**, Mark **55.0%**, HoldLine 40.6%, Guard 17.5%, GK 62.1% | Press 41.9%, Mark 31.6%, HoldLine 39.2%, Guard 9.2%, GK 71.2% |
| Tỉ trọng stand: DF / MF / GK / FW | 48.2% / 26.3% / 14.7% / 8.2% | 45.8% / 27.5% / 15.6% / 7.6% |
| Back-line (DC/DL/DR/WBL/WBR) stand | 58.8% (có bóng 76.8%) | 56.5% (có bóng 73.8%) |

- Giả thuyết "bẫy đứng ở vạch do tường kẹp" — **BỊ BÁC là cơ chế chính**: Attack/Progress đứng có dLine median −22.36m (moving −14.93m) — người đứng ở SÂU hơn, không phải ở vạch; chỉ 17.3% mẫu đứng có |dLine|≤0.5m (moving 12.8%). Có enrichment nhỏ ở vạch (PRE: 1.6% vs 1.4%), nhưng không phải cơ chế chính.
- Không bóng, stand theo khoảng cách tới bóng: L5b <5m 20.3% (PRE 9.6%), 5–12m 22.7% (12.2%), 12–20m 21.7% (15.5%), 20–35m 35.7% (36.8%), >35m 64.9% (71.5%). **Thành phần đổi mạnh**: mẫu >35m 88,642 vs 64,793 (+37%); mẫu <5m 17,119 vs 31,143 (−45%). Press role >35m: 48,952 mẫu (PRE 33,436).
- No-live-run có bóng 69.1%: thành phần chủ yếu là BuildUp (47,094 mẫu) + GK (16,200) = 63,294/94,081 mẫu (67%). 69.1% vs PRE 49.5% là hiệu ứng thành phần (Attack/Progress đã có run nên rời khỏi pool no-run), không phải cùng cầu thủ đứng nhiều hơn — per-role: BuildUp 91.4% vs 91.3% (không đổi), GK 81.3% vs 82.8% (không đổi).

### CƠ CHẾ Q4 — hai cơ chế riêng biệt, không phải một
**(a) "Static-target back line + GK" (cấu trúc, có từ trước, L5b không đụng).** Hậu vệ + GK không có run M1/M2 theo thiết kế (scope M1 chỉ tiền vệ + tiền đạo); target của họ là điểm tĩnh — anchor hoặc offset tĩnh (comment trong code sim.ts ~1183: "a static offset point is exactly the standing trap"). BuildUp 91.4% đứng, GK 81.3% có bóng, DF có bóng 76.8% — ba số này gần như y hệt PRE (91.3% / 82.8% / 73.8%). DF+GK = 62.9% tổng số stand. Đây là sàn đứng (floor) của engine hiện tại.
**(b) "Far-ball composition" (tác dụng phụ của cơ chế 1).** Lead dài làm bóng đi xa hơn mỗi đường chuyền → bóng ở xa hậu vệ trung bình thường xuyên hơn (mẫu >35m +37%, mẫu <5m −45%) → hậu vệ rơi vào trạng thái far-ball (HoldLine/Mark/Guard với target tĩnh) → stand không bóng 46.6% vs PRE 40.2%. Trong-band stand gần bóng cũng tệ hơn ~2× (<5m 20.3% vs 9.6%) — cơ chế phụ này chưa tách được (có thể là bước jockey nhỏ hơn band 0.5m — CHƯA ĐO).
- Phía receiver đã làm đúng ở đúng chỗ của nó: cầu thủ có bóng mà CÓ live run chỉ đứng 11–12% (jog 12.4%, sprint 11.1%) — run hoạt động. Stand tổng không giảm vì (a) không được đụng tới và (b) xấu đi như tác dụng phụ của lead dài.
- Khác bóng đá thật ở đâu: hậu vệ thật trong build-up liên tục dịch chuyển (đứng 91% là không tưởng); cầu thủ không bóng thật gần như không bao giờ đứng yên 44% thời gian — họ luôn điều chỉnh vị trí theo bóng, kể cả khi bóng xa.

---

## Q5 — Kiểm chứng phía đúng: recvDisp có overshoot? Through-ball có phải nguồn gốc goals/shots?

### Số đo
| | L5b | PRE | Thật (video-compare, 35 đường chuyền) |
|---|---|---|---|
| recvDisp (exact, SUCCESS): mean / median | **6.23m / 4.42m** | 1.19m / 0m | ~4.0m / 2.3m |
| recvDisp theo runState (SUCCESS) | sprint-run 10.58m (median 8.66), jog-run 4.29m (3.96), no-live-run 1.15m (0) | no-live-run 1.19m (0) | — |
| Lead mean theo runState | sprint-run 10.93m, jog-run 4.22m, no-live-run 1.78m | 1.41m | — |
| Phân phối recvDisp (SUCCESS) | <1m 375, 1–3m 375, 3–5m 487, 5–10m 641, **>10m 387** | <1m 1569, >10m 3 | — |
| vNeed > jog / > sprint | **47.0% / 9.8%** | 8.8% / 0.9% | — |
| NOT_REACHED | 0 | 1 | — |
| reachDiscountCount (rule (c)) | 0 | 0 | — |
| Through-ball attempts / trận | 143.0 (SUCCESS 0.921) | 127.7 (0.906) | — |
| Through-ball completions / trận | 131.7 | 115.7 | — |
| Through-ball theo runState | sprint-run 249 (succ 230), jog 70, no-live 110 | toàn no-live 383 | — |
| Flight outcomes | SUCCESS 2265, KICK_FAILED 291, CONTROL_LOST 206, INTERCEPTED 71, OOB 25 | SUCCESS 2511, INTERCEPTED 167, KICK_FAILED 285, CONTROL_LOST 275 | — |

### CƠ CHẾ Q5 — "Fixed-point lead amplification overshoot"
Lead được chiếu bằng tốc độ thực thi × thời gian bay với lặp fixed-point (hệ số khuếch đại ~1.2–1.5× theo thiết kế AMEND-B). Kết quả: sprint-run lead mean 10.93m và receiver thực sự chạy hết (exactDisp 10.58m) — gấp ~2× median thật (4.42m vs 2.3m) và ~1.6× mean thật (6.23m vs ~4.0m). Phía receiver KHÔNG hỏng — nó chạy đúng tới lead; lead dài quá gấp đôi. Bán kính control 3.0m che lấp phần thiếu hụt: 9.8% flights cần tốc độ > sprint nhưng NOT_REACHED vẫn = 0 (chỉ cần tới trong 3m điểm rơi là đủ). Rule (c) discount không bao giờ nổ (0 lần) — nhất quán với việc control radius đã hấp thụ hết.
- Through-ball +14% (131.7 vs 115.7) là HỆ QUẢ của lead dài (nhiều đường chuyền đủ tiêu chuẩn "through" hơn khi lead dài), không phải nguyên nhân của goals: chỉ 2/13 bàn sau through-ball ≤90 ticks (Q1). Tách xong.

---

## Kết luận chung — 3 cơ chế gốc

| # | Cơ chế gốc | Cổng trượt nó giải thích | Bằng chứng tách khỏi giải thích khác |
|---|---|---|---|
| **1** | **Long-lead overshoot** — lead chiếu fixed-point dài gấp ~2× thật (sprint-run 10.93m; recvDisp median 4.42m vs thật 2.3m) | Goals 4.33, shots 34, throw-in 46 (qua shouldClear), stand không bóng 46.6% (qua far-ball composition) | Không phải through-ball (2/13 bàn); không phải box roll (0.04 nguyên); không phải pressing tăng (P(pressed) giảm, shaky pressure thấp hơn) |
| **2** | **Wall holes** — (a) cổng phát run không biên an toàn (dIssue median 0.23m < 1 bước); (b) nhánh flight ghi đè retreat + backstop miễn trừ flight receiver | Offsides 48 cờ (15/16/17) | Không phải line drop (5/48); không phải runner xuyên (0/48); tường vẫn kẹp 159,812 target/trận — tường không yếu, chỉ có 2 lỗ |
| **3** | **Static-target back line + GK** — hậu vệ + GK không có run model, target là điểm tĩnh ("the standing trap" trong code) | Stand 44.4% — sàn đứng; DF+GK = 62.9% tổng stand | Không đổi từ PRE (BuildUp 91.4% vs 91.3%); không phải bẫy kẹp ở vạch (người đứng ở sâu −22m, không ở vạch) |

**Cái gì KHÁC bóng đá thật nhất (xếp theo mức độ):** (1) receiver chạy 10.58m mỗi lần nhận sprint-run trong khi thật là 2.3m median — chuyển động nhận bóng quá dài; (2) hậu vệ phá bóng 45 lần/trận vì "đường chuyền tốt nhất quá xa" — ở trận thật đường chuyền tốt nhất của hậu vệ là ngắn; (3) việt vị biên 12cm với tần suất 16× thật; (4) hậu vệ build-up đứng 91% thời gian; (5) GK đứng cách điểm sút nhắm 2.51m (PRE 0.63m).

**Ánh xạ sang vòng tiếp theo (đã xếp hàng, chưa thiết kế):**
- Wall-holds-people redesign → cơ chế 2 (cả hai lỗ: biên an toàn khi phát run + backstop trong flight), và phần enrichment đứng ở vạch (17.3%).
- GRF trio (velocity states / sticky actions / accel ramp) → phía thực thi của cơ chế 1, nhưng KHÔNG tự nó sửa được độ dài lead (10.93m là bài toán chiếu fixed-point, không phải bài toán trạng thái tốc độ) — vòng sau phải tách rõ hai việc này.
- Back-line run model → cơ chế 3a — chưa xếp hàng, cần quyết định của ba (M1 scope hiện loại hậu vệ theo thiết kế).
- ShouldClear rule → hạ nguồn của cơ chế 1; sửa lead trước, shouldClear là hạ nguồn — sửa shouldClear mà không sửa lead chỉ dời triệu chứng.

## Giới hạn (ghi rõ)
- 3 seed, 1 fixture (MU–Arsenal), chẩn đoán only — không phải cổng §7, không đủ để kết luận cho mọi fixture.
- PRE box conversion 1/46 (small-n): hướng chênh lệch conversion rõ, độ lớn 6× chưa chắc.
- Vì sao GK đứng xa điểm sút nhắm (2.51 vs 0.63m): đã bác giả thuyết "sút nhanh sau nhận" (2.04 vs 2.31m); giả thuyết "GK shading theo bóng ra biên" CHƯA ĐO.
- Within-band stand gần bóng tệ hơn ~2× (<5m 20.3% vs 9.6%): cơ chế chưa tách (có thể là jockey <0.5m — chưa đo).
- Progress flags chỉ 4/48 — không phân rã sâu được; JOINT_NEITHER vs LINE_DROP phân biệt bằng ngưỡng −0.5m tùy ý (cùng một cơ chế "không biên + vạch nhích" ở hai mức độ).
- Dữ liệu thô: `diag-l5b-raw.json` (189 MB) + `diag-l5b.log` + `diag-l5b-followup.log` + `diag-l5b-followup2.log`; scripts `diag-l5b.ts`, `diag-l5b-followup.ts`, `diag-l5b-followup2.ts`, `instrument-diag-l5b.py`; scratch builds `scratch-l5b-diag/`, `scratch-pre-diag/`.
- **Engine live không đụng:** md5 sau vòng: sim.ts `608abfe5491931acc408a730355f01f2`, pass.ts `a3c5439d9666d0087b985939c1decc27`, offball.ts `e7eae3496d68662ff7febfd470484853`, throwin.ts `3bf96fbb125b01a047ccf7a1117da685` — khớp L5b live; mtime 2026-11-06 10:28–10:41 UTC (giờ L5b implement).
