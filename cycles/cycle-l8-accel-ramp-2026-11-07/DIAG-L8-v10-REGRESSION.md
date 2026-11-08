# DIAG-L8-v10-REGRESSION — Chẩn đoán hồi quy sau implement DRAFT-L8 v10 (ablation) — ☐ Not done

- Ngày: 2026-11-08. Chẩn đoán viên: subagent (session 2e589ecf).
- Phạm vi: **CHỈ ĐO, KHÔNG SỬA** — không sửa `engine/src/`, không sửa `DRAFT-L8.md`, không sửa test, không sửa script đo gốc, không deploy.
- Đối chiếu: báo cáo implement `IMPLEMENT-L8-v10.md` (§7–§9), draft `DRAFT-L8.md` v10 (md5 `67d801448570dc0a5a410e81906beaf8`).
- Trạng thái: ☐ Not done. Không ghi Done / green_bug_free.

## 0. Verdict tóm tắt (chi tiết + số ở các § dưới)

| Nghi phạm / cổng | Verdict | Bằng chứng gọn nhất |
|---|---|---|
| Run-boundary snap (REQ-L8-12) là nguyên nhân hồi quy | **BÁC BỎ là nguyên nhân chính; XÁC NHẬN đóng góp một phần** | Bỏ run snap chỉ khôi phục stand 10% (46,2% → 44,4%, L5c 28,8%); nhưng offside khôi phục 63%, through-ball 51%, wall-backstop 64% |
| Close-range pivot (REQ-L8-11) là nguyên nhân hồi quy | **BÁC BỎ — pivot là cứu cánh (load-bearing), không phải thủ phạm** | Bỏ pivot: stand 46,2% → **77,2%**, shots 14 → 7, passes 557 → 196/trận — trận gần chết |
| Ramp L8 v1–v8 (vAllow / TAU_DEC / turn-cap / snap-reset) là nguồn hồi quy chính | **XÁC NHẬN** (ablation D, ngoài phạm vi task nhưng cùng phương pháp) | Pre-v10 (ramp-only, đúng backup `backups-l8-v10/`, md5 sim `a3c0faf3…`): stand **79,3%**, shots 3,33, passes 151/trận — trận gần chết ngay cả khi chưa có pivot/run-snap |
| G-L8-4 (t 4,5→2,5 p50 = 2,17 s vs cổng [0,25, 0,65]) | **Giải thích được bằng số: metric đo thời gian chờ decision-layer, không phải ramp** | Trong 5.728 episode: 81,8% arm ở effort sprint (p50 2,53 s); 53,7% episode tới walk trước khi fire; arm→walk p50 **3,13 s**, walk→fire p50 **0,30 s** (≈ dự báo ramp thuần 0,41 s — ramp ĐẠT) |
| G-L8-4b (median gộp 1,986 vs [2,0, 4,2]; các ô jog/sprint thấp hơn dự báo ~0,1–0,3) | **Giải thích được bằng số: KHÔNG phải vAllow bind mạnh hơn — là hiệu chuẩn bảng kỳ vọng sai (hằng số chân tươi + pace trung vị) ** | Residual vs mô hình 1-D: −0,166 (hằng số bảng) → **+0,002 khi dùng cap theo từng cầu thủ** (pace + energyFactor tại tick ghi, EF trung bình 0,917); median residual per-player = **0,000** ở mọi episodeKind |

## 1. Phương pháp

- **Ablation trên bản copy, engine thật không động vào.** Copy toàn bộ `engine/` sang `scratch-diag-v10/` (3 bản: `engine-nosnap`, `engine-nopivot`, `engine-preV10`, `engine-diag`). Sau khi đo xong: `engine/src/sim.ts` vẫn md5 `d91d11b6b410e4e96d8c7f3628b3dd67` (= v10), `DRAFT-L8.md` vẫn md5 `67d80144…` — đã verify lại cuối vòng.
  - **B (v10 − run snap, giữ pivot):** comment đúng khối snap heading trong `issue()` (`sim.ts:627–630` bản v10) — `runDir/runStart/runCap` không đổi. Diff vs v10: chỉ khối đó.
  - **C (v10 − pivot, giữ run snap):** điều kiện nhánh xoay về đúng luật pre-v10 `p.vCurr < 0.5` (bỏ `|| distToTarget <= D_PIVOT`), tắt push log pivot. Diff vs backup pre-v10 (`backups-l8-v10/sim.ts`): **chỉ** các phần thêm của v10 (hằng `D_PIVOT`, khối run snap, field `snapTicks`) — logic xoay còn lại byte-identical với pre-v10.
  - **D (pre-v10 = ramp L8-only, không pivot, không run snap — thêm ngoài task, cùng phương pháp):** `engine-preV10/src/*.ts` = đúng 22/22 file backup `backups-l8-v10/` (md5 sim `a3c0faf3f45339f656311a645419d3a3` khớp backup). D hoàn thiện bảng 2×2 (ramp × pivot × run-snap) nên mới thấy được nguồn hồi quy thật.
  - **engine-diag (instrumented, chỉ phục vụ §6):** bản copy v10 + thêm 4 field debug-only vào `arrivalRecords` (`pace`, `acc`, `distAtRecord`, `energy`) — không đổi hành vi (diff chỉ 2 chỗ đó; số `arrivalRecords` 21.131 khớp đúng v10: 6.806/7.485/6.840 theo seed).
- **Script đo:** copy `measure-l8-ab-headline.ts` + `measure-l8-ab-lead.ts` sang scratch, chỉ đổi import/OUT sang bản copy tương ứng; script gốc trong cycle dir chỉ đọc. Chạy trên 3 seed cố định 42/1/2, 5.400 s/trận.
- **Kiểm chứng tính xác định:** lead reproduction **digit-for-digit 3/3 seed** ở cả 3 ablation (B, C, D) — chuỗi đo tin cậy. Script diag dec45 tái tạo đúng `measure-l8-ab.json`: n = 5.728, mean 4,024, p50 2,167, p90 10,6, p99 25,567, max 58,9 — khớp từng chữ số.
- **Định nghĩa "khôi phục %":** (v10 − ablation) / (v10 − L5c) × 100%. > 0% = ablation kéo metric về phía L5c; 100% = về đúng L5c. Chỉ có ý nghĩa khi khoảng cách v10–L5c đủ lớn; pass% không hồi quy nên không tính (mọi biến thể đều PASS ≥ 75,6%).

## 2. Bảng số ablation (3 seed 42/1/2, trung bình/trận)

| Metric | L5c | v10 | B: v10 − run snap | C: v10 − pivot | D: pre-v10 (ramp-only) |
|---|---|---|---|---|---|
| stand | 28,8% | 46,2% | **44,4%** (+10%) | **77,2%** (−178%) | **79,3%** (−190%) |
| shots | 24,0 | 14,0 | **16,0** (+20%) | **7,0** (−70%) | **3,33** (−107%) |
| goals | 3,67 | 2,0 | **3,0** (+60%) | **0,67** (−80%) | **1,33** (−40%) |
| offsides | 14,33 | 19,67 | **16,33** (+63%) | **5,0** * | **4,0** * |
| save (locked) | 63,3% | 50,0% | **50,0%** (0%) | **77,8%** * | **42,9%** |
| mean lead | 6,31 m | 6,61 m | **6,50 m** (+37%) | **7,25 m** † | **6,80 m** † |
| through-ball | 102,7 | 83,0 | **93,0** (+51%) | **24,7** (−296%) | **17,7** (−331%) |
| pass% | 77,6% | 78,3% | 76,5% (PASS) | 80,8% (PASS) | 76,7% (PASS) |
| throw-in | 59,0 | 26,67 | 29,33 (PASS) | 7,0 | 6,0 |
| NOT_REACHED | 10,0 | 6,67 | 10,67 (PASS ≤ 12) | 4,0 | 3,33 |
| passes (attempts) | 753 | 557 | 548 | **196** | **151** |
| clearance | 53,7 | 22,3 | 27,0 (+15%) | 4,3 | 6,0 |
| energyEndMean | 42,1 | 55,7 | 52,1 (+26%) | 93,7 | 89,2 |
| wallBackstop | 2.734 | 7.977 | 4.613 (+64%) | 3.137 * | 1.249 * |
| sprintTickShare | 0,096 | 0,086 | 0,092 | 0,059 | 0,059 |
| recvStatic | 20,7% | 17,4% | 16,2% | 18,3% | 16,4% |

Số trong ngoặc = % khôi phục về phía L5c (xem §1). Dấu * = số này ở C/D là **hệ quả của trận chết** (ít tấn công → ít việt vị/backstop; save 77,8% trên chỉ 9 shot/trận), không phải cải thiện. † = mean lead ở C/D tính trên rất ít đường chuyền thành công (C: 196, D: 151 attempts/trận; D chỉ 39/148/265 passes theo seed) nên nhiễu lớn.

Per-seed B (run snap có vai trò hay không — xem độ nhiễu): goals 3/4/2, shots 23/17/8, through-ball **143**/82/54 (seed 42 là outlier), offsides 23/15/11, pass% 0,751/0,757/0,803. Per-seed C: goals 1/1/0, shots 5/13/3, passes 128/319/142. **Cảnh báo nhiễu:** các metric đếm sự kiện (goals/shots/through-ball) dao động mạnh theo seed (shots B: 8–23/trận); stand (356.400 mẫu) và pass% là ổn định nhất. Kết luận về run snap ở §3 dựa chủ yếu vào stand + offside + wall-backstop (mẫu lớn / nhất quán cả 3 seed), còn goals/through-ball chỉ là bằng chứng phụ.

## 3. Verdict từng nghi phạm

### 3.1 Run-boundary snap (REQ-L8-12) — BÁC BỎ là nguyên nhân chính; XÁC NHẬN đóng góp một phần

- Bỏ run snap **không** đưa stand về L5c: 46,2% → 44,4%, chỉ khôi phục **10%** khoảng cách hồi quy (17,4 pp). Hồi quy stand lớn nhất vẫn còn nguyên (44,4% vs 28,8%).
- Nhưng run snap **có** đóng góp thật vào các hồi quy khác (nhất quán, không phải nhiễu 1 seed):
  - offsides 19,67 → 16,33/trận (khôi phục 63% khoảng cách; per-seed B: 23/15/11 vs v10: 15/19/25 — giảm ở seed 1 và 2, tăng ở seed 42 — xem cảnh báo nhiễu §2);
  - through-ball 83 → 93/trận (khôi phục 51%; nhưng seed 42 đóng góp 143 — nhiễu lớn, chỉ tin ở mức "có hướng cải thiện");
  - wallBackstop 7.977 → 4.613/trận (khôi phục 64%);
  - goals 2,0 → 3,0/trận (khôi phục 60%; per-seed 3/4/2 vs v10 3/0/3 — seed 1 từ 0 lên 4 là phần lớn của hiệu ứng);
  - shots 14 → 16/trận (khôi phục 20%); mean lead 6,61 → 6,50 m (khôi phục 37%); energyEndMean 55,7 → 52,1 (khôi phục 26%); clearance 22,3 → 27,0 (khôi phục 15%).
  - Không đổi: save 50,0% → 50,0% (0% — run snap không dính tới save); pass% 78,3% → 76,5% (vẫn PASS); NOT_REACHED 6,67 → 10,67 (vẫn PASS ≤ 12, về đúng mức L5c 10,0).
- Cơ chế phù hợp với số đo (chưa chứng minh nhân quả trực tiếp, nhưng nhất quán): run snap đổi hướng chạy tức thì ở mọi lần re-issue → run cắt vạch việt vị khác trước + đường chạy tới lead đổi → offside tăng, through-ball giảm, wall-backstop tăng. Bỏ snap thì 3 metric này cùng nhích về phía L5c.
- **Kết luận:** run snap là **đồng phạm phần**, không phải thủ phạm chính. Bỏ nó trong v11 sẽ cải thiện offside/through-ball/goals một phần nhưng **không** cứu được stand (vẫn ~44%).

### 3.2 Close-range pivot (REQ-L8-11) — BÁC BỎ là nguyên nhân hồi quy

- Bỏ pivot làm **mọi thứ tệ hơn rất nhiều**, không có metric nào cải thiện thật:
  - stand 46,2% → **77,2%**; shots 14 → 7; goals 2,0 → 0,67; passes 557 → **196**/trận; through-ball 83 → 24,7; throw-in 26,67 → 7; clearance 22,3 → 4,3; energyEndMean 55,7 → **93,7** (cầu thủ gần như không tốn sức vì gần như không di chuyển); sprintTickShare 0,086 → 0,059.
  - Các số "tốt lên" ở C (offsides 5,0; wallBackstop 3.137; save 77,8%) đều là hệ quả của trận chết (ít tấn công → ít việt vị; 9 shot/trận → save% nhiễu), không phải cải thiện.
- Pivot **cứu** trận đấu khỏi trạng thái chết mà ramp L8 gây ra (xem §3.3): có pivot, restart taker tới được bóng (T-L8-03c pickup 60 tick, IMPLEMENT-L8-v10 §4); không pivot, số đường chuyền sụp từ 557 xuống 196/trận.
- **Kết luận:** pivot KHÔNG gây hồi quy. Ngược lại, nó là thành phần load-bearing của stack v10 — bỏ pivot trong v11 sẽ làm hồi quy nặng thêm, không sửa được gì.

### 3.3 Ramp L8 v1–v8 (nguồn hồi quy chính) — XÁC NHẬN bằng ablation D

- Pre-v10 (ramp-only: vAllow + TAU_DEC + turn-cap + snap-reset §4.5, không pivot, không run snap — đúng backup `backups-l8-v10/`): stand **79,3%**, shots **3,33**, goals 1,33, passes **151**/trận, through-ball 17,7, energyEndMean 89,2. Seed 42 gần như đóng băng: passes 39, shots 2, offsides 0, throw-in 3.
- So sánh chuỗi: L5c (không ramp) stand 28,8% → D (ramp-only) 79,3% → C (ramp + run snap) 77,2% → v10 (ramp + run snap + pivot) 46,2% → B (ramp + pivot) 44,4%. **Hồi quy đã tồn tại đầy đủ trước v10**; pivot chỉ cứu được ~31 pp (từ 77,2% về 46,2%), run snap chỉ thêm/bớt ~2 pp.
- **Kết luận:** nguồn hồi quy chính là **các thay đổi v1–v8 của chu trình L8 (ramp)**, không phải hai tính năng v10. Implementer nghi pivot/run-snap vì chúng là thay đổi duy nhất trong diff v10 — nhưng diff v10 chỉ là lớp trên cùng; ablation D cho thấy tầng dưới (ramp) mới là tầng gây chết trận.
- **BLANK (chưa tách được):** trong ramp, cơ chế con nào gây chết trận — vAllow (phanh tới đích) vs TAU_DEC vs turn-cap vs snap-reset §4.5 — **chưa đo**. Giả thuyết chưa kiểm chứng (ghi rõ là giả thuyết, không phải kết luận): cầu thủ tới đích ở tốc độ > 0,5 m/s nhưng heading lệch mục tiêu thì turn-cap (~60–70°/s ở tốc độ cao, bán kính quay ~5 m) không cho cua kịp trong khi `stepLen` bị cap bởi `distToTarget` → quẩn quanh mục tiêu thay vì tới nơi; pivot (snap heading tức thì trong 3 m) phá được vòng quẩn này — khớp với việc pivot cứu được restart taker. Cần ablation tiếp theo mới xác nhận (xem §7, phương án 3).

## 4. Chẩn đoán G-L8-4: t 4,5→2,5 mid-flight p50 = 2,17 s (cổng [0,25, 0,65] s)

Script: `scratch-diag-v10/diag-dec45-v10.ts` — bước tick-by-tick trên engine v10 thật (chỉ đọc), arm ở **tick cuối** speed ≥ 4,5 m/s (đúng định nghĩa draft), fire ở tick đầu ≤ 2,5 m/s, kèm effort từng tick. Tái tạo đúng `measure-l8-ab.json` (n = 5.728, p50 2,167, p90 10,6, max 58,9).

| Phân rã episode dec45 (n = 5.728) | Số đo |
|---|---|
| p50 / mean / p90 / max toàn bộ | **2,167 s / 4,024 s / 10,6 s / 58,9 s** |
| Arm ở effort sprint | 4.687 episode (**81,8%**), p50 **2,53 s** |
| Arm ở effort jog | 1.029 episode (18,0%), p50 **0,53 s** |
| Arm ở effort walk | 12 episode (0,2%), p50 1,83 s |
| Đổi effort giữa arm và fire | **68,8%** episode |
| Episode arm jog/sprint mà **tới walk trước khi fire** | **53,7%** (3.070/5.716) |
| Trong số đó: arm → walk lần đầu (p50 / mean) | **3,13 s / 4,41 s** |
| Trong số đó: walk → fire (p50 / mean / p90) | **0,30 s / 0,99 s / 0,47 s** |
| Tốc độ trung bình trong episode (arm jog/sprint) | **3,56 m/s**; **65,1%** số tick episode chạy trong dải 3,5–4,5 m/s ("cruising") |

**Giải thích:** p50 2,17 s **không phải** thời gian phanh của ramp. Một cầu thủ đang sprint (81,8% episode) có `vWant` ~8 m/s — chừng nào effort còn là sprint/jog thì `vWantEff` còn cao, tốc độ không thể xuống 2,5 m/s dù TAU_DEC = 0,25 s. Episode chỉ kết thúc khi decision-layer (`assignEffort`) chuyển cầu thủ sang walk — việc này mất trung vị **3,13 s**; **sau khi** đã sang walk, phanh thật chỉ mất **0,30 s** (nhanh hơn cả dự báo ramp thuần 0,41 s — vì `vAllow` lúc đó thường đã < 2,5 m/s nên mục tiêu phanh thấp hơn 2,0). Nói cách khác: 2,17 s = ~3,13 s chờ đổi effort (cắt bởi trung vị) + ~0,30 s phanh; phần ramp **đã đạt**, phần chờ quyết định mới là thứ cổng đang đo. Bằng chứng phụ: episode arm ở jog (đã gần ngưỡng, thường fire nhờ tới đích / `vAllow`) chỉ mất p50 0,53 s ≈ dự báo ramp thuần — population sprint-arm mới là population làm p50 phồng lên.
**Hệ quả cho cổng:** G-L8-4 như định nghĩa hiện tại (mọi cầu thủ, mọi effort) **không thể pass** bằng cách chỉnh ramp — TAU_DEC đã cho 0,30 s ở đoạn phanh thật. Muốn cổng có nghĩa phải đổi population hoặc định nghĩa (xem §7, phương án 4). Lưu ý: rescope về "chỉ episode arm ở walk" không khả thi — chỉ có 12 episode (0,2%). Đuôi walk→fire dài (p99 19,2 s, max 43,9 s) là episode effort nhấp nháy walk→jog/sprint→walk, không phải phanh chậm — trung vị 0,30 s mới là số đọc sạch.

## 5. Chẩn đoán G-L8-4b: speed @1 m median gộp 1,986 (cổng [2,0, 4,2]); các ô jog/sprint thấp hơn dự báo ~0,1–0,3 m/s

Hai script: `diag-4b-residual-v10.ts` (mô hình 1-D hằng số bảng draft) và `diag-4b-perplayer-v10.ts` (mô hình 1-D với cap theo từng cầu thủ: `vWant/vTop` từ pace, `TAU_ACC = 2,2 − 0,06·acc`, `energyFactor = 0,55 + 0,45·energy/100` tại tick ghi). Cả hai chạy 3 seed trên `arrivalRecords` thật (n = 21.131; 98 record approach < 1,0 m không có dự báo 1-D, đếm riêng).

| Phân rã residual (đo − dự báo 1-D) | Hằng số bảng draft | Cap theo từng cầu thủ |
|---|---|---|
| Toàn bộ (n = 21.033) — mean / median | **−0,166 / −0,150** | **+0,002 / 0,000** |
| walk (n = 13.002, 61,8%) | −0,210 / −0,197 | +0,004 / 0,000 |
| jog (n = 4.816) | −0,122 / −0,118 | +0,010 / 0,000 |
| sprint (n = 3.215) | −0,052 / −0,031 | −0,016 / −0,001 |
| anchor (n = 9.153) | −0,196 / −0,153 | −0,001 / 0,000 |
| gk (n = 3.744) | −0,312 / −0,324 | −0,057 / 0,000 |
| defend (n = 3.371) | −0,126 / −0,082 | −0,009 / 0,000 |
| run (n = 2.715) | +0,074 / −0,052 | +0,138 / 0,000 |
| flight (n = 1.830) | −0,151 / −0,073 | −0,041 / 0,000 |
| carrier (n = 209) | −0,153 / −0,120 | +0,003 / 0,000 |

**Giải thích — KHÔNG phải vAllow bind mạnh hơn mô phỏng 1-D, mà là mix + hiệu chuẩn bảng:**
1. **Mô hình 1-D đúng.** Khi cho mô hình đúng cap của từng cầu thủ, residual trung bình toàn bộ = **+0,002**, trung vị = **0,000**, và trung vị residual = 0,000 ở **mọi** episodeKind (anchor/defend/run/flight/gk/carrier/override). `vAllow` bind đúng như mô phỏng — không có lực phanh ẩn nào.
2. **Bảng kỳ vọng dùng hằng số chân tươi + pace trung vị, trong khi fixture thì không.** `energyFactor` trung bình tại tick ghi = **0,917** (cầu thủ đã mệt ~8% so với chân tươi); pace trung vị fixture cho walk `vWant` **1,95** (bảng: 2,00), jog **4,33** (bảng: 4,50), `vTop` **7,80** (bảng: 8,07). Riêng GK: pace 10/11 → walk 1,67/1,74, jog 3,72/3,87 (bảng: 2,00/4,50) — và GK chiếm tới 17,8% số record (3.744/21.131) dù chỉ là 2/22 cầu thủ, vì GK shuffle liên tục trong vòng cấm. Ba thứ này cộng lại đúng bằng −0,166.
3. **Các ô sprint-đang-chạy khớp bảng (≈ 0,00)** — ví dụ sprint | (5,10] | running: residual bảng +0,010; sprint | (10,20] | running: −0,016; sprint | [0,3] | running: −0,013 — vì ở đó cap sprint cao và effort không đổi, hằng số bảng gần đúng. Đây là nhóm đối chứng chứng tỏ mô hình đúng ở nơi giả định của nó thỏa.
4. **Tồn dư nhỏ còn lại (sau hiệu chỉnh per-player):** anchor|jog (n = 41, trung vị −0,194) và gk|jog (n = 947, trung vị −0,045, mean −0,223 bị kéo bởi đuôi) — nhất quán với lịch sử effort đổi trong episode (mô hình giữ effort = effort lúc ghi suốt cả quãng tiếp cận; thực tế cầu thủ có thể đi bộ phần lớn quãng rồi mới chuyển sang jog gần đích — ví dụ flight-receiver jog floor — nên mô hình over-predict). Run|jog mean +0,301 (trung vị 0,000) là đuôi outlier dương: vài record run-kind bị clamp biên/wall với `vCurr` tới 9,19 m/s — đúng loại record draft dặn báo riêng. Các tồn dư này nhỏ (n nhỏ, trung vị ≈ 0) và không đổi kết luận tổng thể.
5. **Hệ quả cho cổng:** median gộp 1,986 trượt 0,014 dưới biên 2,0 — nhưng biên dưới 2,0 nằm **trên** trung vị walk khả đạt của fixture này (walk chiếm 61,8% quần thể; median walk đo được 1,831; mô hình per-player dự báo đúng số đó). Ngay cả engine cài đúng y mô hình 1-D thì cổng này vẫn trượt trên fixture MU–Arsenal này. Đây là **lỗi hiệu chuẩn cổng/bảng kỳ vọng**, không phải lỗi engine. `distAtRecord` trung bình 0,949 m / trung vị 0,961 m (khớp cơ chế hook: qua 1,0 m đúng một bước đi).

## 6. Floor-count suite (chỉ nhắc lại theo task, không đo thêm)

- Foul: **12 fouls / 3 seed** (floor `> 12`), per-seed **8/3/1** — trượt đúng 1.
- Goal-kick: **12 goal kicks / 4×1800 s** (floor `> 12`), per-seed **4/0/5/3** — trượt đúng 1; cơ chế distribution chạy: **12/12** goal kick đã kiểm tra distribute trong 600 tick (4/4, 5/5, 3/3; seed 1 có 0 goal kick trong 1.800 s). Không phải stall.
- Hai lỗi này không liên quan tới ablation B/C/D (không đo lại); quyết giữ hay nới threshold là việc của draft/test, xem §7 phương án 5.

## 7. Phương án cho parent (LIỆT KÊ kèm hệ quả đo được — KHÔNG tự chọn, KHÔNG viết draft v11, KHÔNG implement)

1. **Bỏ run snap trong amendment v11 (giữ pivot + ramp).** Hệ quả đo được (§2–§3.1): offside 19,67 → ~16,33/trận, through-ball 83 → ~93, goals 2,0 → ~3,0, wall-backstop 7.977 → ~4.613; nhưng stand chỉ 46,2% → ~44,4% (vẫn FAIL watch so với L5c 28,8%), save không đổi 50,0%. Đánh đổi: mất T6 net +9,17/−9,16 (cổng G-L8-13 PASS nhờ run snap — bỏ snap thì T6 về net ~10,89 như IMPLEMENT-L8 §4.5 đã đo, tức FAIL G-L8-13 trừ khi có cơ chế khác thay thế).
2. **Park L8, lấy L6 theo D-1(d) (hướng đã nêu trong task).** Hệ quả: engine về trạng thái trước L8 (stand L5c 28,8%, shots 24, goals 3,67 làm baseline); toàn bộ công L8 (pivot cứu stall, T6/T8, ramp) bị hoãn; cần quyết số phận của goal-kick deadlock mà pivot đã sửa (pre-L8 có stall đó không — BLANK, chưa đo ở đây).
3. **Chẩn đoán tiếp tầng ramp (v1–v8) trước khi quyết v11: ablation con trong ramp.** Ví dụ: (a) tắt `vAllow` bằng switch `disableVAllow` đã có sẵn (T-L8-02b) trên bản copy; (b) nới/tắt turn-cap; (c) tắt snap-reset §4.5; mỗi cái đo headline 3 seed như vòng này (~1 phút/vòng). Hệ quả: tách được cơ chế con nào trong ramp gây chết trận (§3.3 hiện BLANK); tốn thêm 1 vòng chẩn đoán, chưa sửa gì.
4. **Định nghĩa lại / hạ cấp G-L8-4.** Các lựa chọn đo được: (a) giữ cổng nhưng đổi population thành "thời gian từ tick đầu effort = walk tới fire" — số đo hiện tại p50 **0,30 s** (PASS trong [0,25, 0,65]); (b) giữ định nghĩa cũ nhưng hạ xuống watch (như decel-tới-dừng đã bị hạ vì cùng lý do decision-layer — IMPLEMENT-L8-v10 §9.2); (c) giữ nguyên cổng — thì cổng không thể pass bằng chỉnh ramp (phần ramp đã 0,30 s). Quyết của parent/architect + draft.
5. **Hiệu chuẩn lại G-L8-4b / bảng kỳ vọng theo fixture thật.** Các lựa chọn: (a) hạ biên dưới band [2,0, 4,2] xuống ~[1,8, 4,2] (trung vị walk khả đạt ~1,83–1,88); (b) tính lại bảng kỳ vọng bằng mô hình 1-D với cap theo từng cầu thủ + energyFactor (residual khi đó ≈ 0 — đã chứng minh §5); (c) tách median theo effort (walk/jog/sprint riêng) thay vì median gộp (walk 61,8% đang kéo median gộp xuống dưới biên). Quyết của parent/architect + draft.
6. **Chấp nhận một phần v10 (đi tiếp §3, test T1–T9 như tiền lệ L5c) dù cổng hồi quy chưa đạt.** Hệ quả: stand 46,2% / shots 14 / goals 2,0 trở thành baseline mới (tệ hơn L5c) và mọi vòng sau đo đối chiếu với baseline này thay vì L5c; rủi ro: khóa một engine chậm hơn vào chuỗi hiệu chuẩn tiếp theo.
7. **Quyết hai floor-count suite (§6):** (a) giữ threshold `> 12` — thì cần tăng foul/goal-kick rate thật (cơ chế khác, chưa có phương án đo); (b) nới threshold (quyết định test, không phải engine).

## 8. Hạn chế & BLANK

- Chỉ 3 seed (42/1/2) — metric đếm sự kiện (goals/shots/through-ball) nhiễu lớn theo seed (§2); stand/pass% ổn định. Mọi % khôi phục cho goals/through-ball cần đọc cùng cảnh báo này.
- Cơ chế con trong ramp gây chết trận (§3.3) còn BLANK — cần ablation §7.3 mới tách được. Giả thuyết turn-radius/orbit chưa kiểm chứng.
- Tồn dư nhỏ G-L8-4b ở anchor|jog / gk|jog (§5.4) chỉ giải thích ở mức "nhất quán với lịch sử effort đổi trong episode", chưa chứng minh bằng trace effort theo từng tick.
- JN/RS (offsides breakdown) vẫn không đo được (script A/B L8 không xuất — như IMPLEMENT-L8-v10 §7.2 đã ghi).
- Không đo lại suite (164/168) trên các bản ablation — ngoài phạm vi task; suite chỉ có ý nghĩa trên engine thật v10.

## 9. Evidence

- Cycle dir: `cycles/cycle-l8-accel-ramp-2026-11-07/`; báo cáo này: `DIAG-L8-v10-REGRESSION.md`.
- Scratch (mọi file đo mới đều ở đây, không đụng engine thật): `scratch-diag-v10/`
  - Engine copies: `engine-nosnap/` (B), `engine-nopivot/` (C), `engine-preV10/` (D, 22/22 file = backup pre-v10), `engine-diag/` (instrumented, §5).
  - Measure scripts + JSON: `measure-headline-nosnap.ts` / `measure-l8-ab-headline-nosnap.json`, `measure-lead-nosnap.ts` / `measure-l8-ab-lead-nosnap.json`; tương tự `-nopivot`, `-prev10` (headline + lead, lead reproduction digit-for-digit 3/3 cả ba).
  - Diag G-L8-4: `diag-dec45-v10.ts` / `diag-dec45-v10.json` / `.log`.
  - Diag G-L8-4b: `diag-4b-residual-v10.ts` / `.json` (hằng số bảng), `diag-4b-perplayer-v10.ts` / `.json` (cap theo từng cầu thủ).
  - Logs chạy: `measure-headline-*.log`, `measure-lead-*.log`, `diag-*.log` (EXIT=0 tất cả).
- Đối chiếu: `measure-l8-ab-headline.json` (v10), `measure-l8-ab-lead.json` (v10), `measure-l8-ab.json` (G-L8-4/4b v10), `measure-l8-control-ab.json` + `measure-l8-control-lead.json` (L5c), `backups-l8-v10/` (pre-v10), `sim-g-l8-4b-v4.py` (mô hình 1-D gốc).
- Xác minh cuối vòng: `engine/src/sim.ts` md5 `d91d11b6b410e4e96d8c7f3628b3dd67` (v10, không đổi); `DRAFT-L8.md` md5 `67d801448570dc0a5a410e81906beaf8` (không đổi); không file nào trong `engine/src/`, test, hay script đo gốc bị sửa.
