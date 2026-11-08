# QC ĐỘC LẬP — DRAFT L8 accel ramp (vòng 1)

- Ngày QC: 2026-11-07. Vòng: `cycle-l8-accel-ramp-2026-11-07`.
- Đối tượng: `DRAFT-L8.md` (md5 `1707b8c4fddd189451228e4c80a2856d`, 263 dòng).
- Nền: `BASELINE-L8.md` (md5 `c2805e679a8c9ad9f0f62477ad17eb74`) + `measure-l8-baseline-v2.json` + `measure-l8-baseline-v2b.json` + `measure-l8-real-gsr.json`.
- Đối chiếu: `FC27-MECHANISMS-QUEUE.md`, `MECHANISM-LINEAGE-FIFA17-FC27-PES2021-EFOOTBALL.md`, `FC27-VS-SAKURA-MECHANISMS.md`, `IMPLEMENT-L5c.md` BƯỚC 5 (+ `measure-l5c-ab.json`, `measure-l5c-lead.json`), code `engine/src/sim.ts`, `engine/src/pass.ts`.
- Trạng thái: ☐ Not done — QC vòng 1, không sửa draft, không tuyên bố `green_bug_free`.
- **Verdict: FAIL** — 4 finding Chặn. Draft không được implement nguyên trạng; phải sửa xong 4 Chặn rồi QC lại trước khi implement.

## Kết quả kiểm chứng nhanh (đúng — ghi nhận)

- **§0 đính chính lineage: ĐÚNG, độc lập xác minh.** (1) Code: `engine/src/sim.ts` `movePlayer` (:696–740) set tốc độ = công thức cap theo effort ngay trong 1 tick, không có state vận tốc, không có ramp; grep `tier|profile tăng tốc` toàn `engine/src/` không có occurrence nào liên quan tăng tốc (`acceleration` chỉ là attribute khai báo ở `types.ts:6`, dùng cho role scoring ở `atomic.ts:253`, chưa từng dùng để tính tốc độ). (2) FC27 §2.4 (dòng 18 file `FC27-VS-SAKURA-MECHANISMS.md`): *"Effort chỉ có 3 nấc rời rạc (walk/jog/sprint), KHÔNG có ramp tăng tốc — tốc độ đạt ngay trong 1 tick."* (3) Baseline v2: t_to_jog p50 = t_to_sprint p50 = 0,067 s; 65,7% episode đạt jog trong ≤ 0,1 s. (4) Cụm *"4-tier profile từ 2024"* chỉ xuất hiện ở 2 chỗ trong file lineage (dòng 355 tóm tắt §2.1–2.19 và dòng 751 Bài học 2), không có dấu vết nào trong code. Trích dẫn ở DRAFT §0 là nguyên văn dòng 751 + hàng S-12 dòng 629 (*"Sakura đã có ramp tăng tốc tách khỏi tốc độ tối đa (top 5 mượn từ FC 27)"*). Kết luận "xây ramp từ số 0" là đúng.
- **Toán exponential cho trường hợp sprint-cap: ĐÚNG.** v(t) = 8,1·(1−e^(−t/τ)): t(4,5) = 0,81τ, t(7) = 2,00τ, tỉ lệ 2,46× ≈ thật 2,50× (3,0/1,2); tuyến tính cho 1,56×. τ(acc) = 2,2−0,06×acc cho 1,48 / 1,35 / 1,18 s ở acc 12 / 14,1 / 17 — đúng số học. T-L8-02a kỳ vọng t(4,5)≈1,1 s, t(7)≈2,7 s ở τ=1,35 — đúng (1,095 s / 2,695 s, tính lại bằng Python).
- **Số L5c ở §9.2: KHỚP.** Đối chiếu `IMPLEMENT-L5c.md` BƯỚC 5 + `measure-l5c-ab.json` + `measure-l5c-lead.json`: stand 28,8%, recvStatic 20,7%, mean lead 6,31 m (6,52/6,20/6,23), sprint-run mean lead 9,75 m, NOT_REACHED 10,0 (8/11/11), throw-in 59,0 (63/54/60), offsides 14,33 (18/12/13), save 63,3%, through-ball 102,7, pass% 77,6%, shots 24,0, goals 3,67, JN/3 seed 2, RS/3 seed 19, suite 139/141. Không sai số nào.
- **§10 KHÔNG-ĐỔI: đủ trên mặt chữ, đã đối chiếu code.** decide() mỗi 90 tick (`sim.ts:1880` comment), `assignEffort` ở :820, drain theo effort label (`sim.ts:779–782`), offside RNG 25% tồn tại ở `sim.ts:2243` (không phải :2124 như file lineage ghi — lệch dòng, không phải lỗi draft vì draft không trích dòng này).
- **Phương pháp baseline v2: ĐÚNG.** Đo từ displacement, snap tick (disp > 0,35 m) phá episode + reset `prevSpeed = 0` (`measure-l8-baseline-v2.ts:94–108`); GSR bias làm mịn +0,24 s được khai báo rõ và không trừ (gap ≫ bias); timeline 1 s đúng là không đo được ramp và draft không dùng nó làm số chính cho cổng nào.

---

## FINDINGS CHẶN (phải sửa trước khi implement)

### C-01 — G-L8-1 không đạt được với episode jog-cap: asymptote exponential + deadband tuyệt đối 0,05 cho t_to_jog ≈ 4,5τ ≈ 5,3–6,7 s, trong khi cổng là [0,8, 1,6] s

- **File/mục:** `DRAFT-L8.md` §4.2 (bước 3–4: exponential + deadband 0,05), §5 (τ), §9.1 G-L8-1.
- **Bằng chứng (tính lại):**
  - Hiệu chuẩn §5 (§6.1 baseline) chỉ đúng khi vWant = sprint cap 8,1 m/s: t(4,5) = −τ·ln(1−4,5/8,1) = 0,81τ ≈ 1,10 s ở τ = 1,35. Nhưng với episode jog-effort, vWant = jog cap 4,5 m/s: v(t) = 4,5·(1−e^(−t/τ)) tiệm cận 4,5 mà không bao giờ chạm; deadband 0,05 chỉ snap về 4,5 khi |vCurr−4,5| < 0,05, tức t = τ·ln(4,5/0,05) = **4,50τ** = **6,09 s** ở τ = 1,35 (5,31 s ở acc 17, 6,66 s ở acc 12).
  - Episode jog-cap không phải thiểu số: baseline v2 có t_to_jog n = 5.232 nhưng t_to_sprint chỉ n = 2.522 → **2.710 episode (51,8%) không bao giờ đạt 7 m/s**. Mix run ở L5c (`measure-l5c-lead.json`): jog-run 58,7% vs sprint-run 32,8% số pass thành công. Median episode do đó là episode jog-cap → p50 t_to_jog dự báo ≈ 6 s, **gấp ~4× biên trên cổng [0,8, 1,6]**.
  - Ngay cả real data cũng bác mô hình này cho jog: peak episode thật median chỉ 5,21 m/s (GSR JSON) mà t_to_jog thật vẫn là 1,2 s; 19,6% episode thật đạt jog trong ≤ 0,5 s — exponential về cap 4,5 ở τ = 1,35 không thể cho số đó ở bất kỳ ngưỡng nào gần cap (đạt 90% cap đã mất 2,3τ = 3,1 s).
- **Hệ quả:** T-L8-02a (§11) chỉ test trường hợp sprint-cap (t(4,5)≈1,1 s, t(7)≈2,7 s) nên sẽ PASS trong khi cổng G-L8-1 FAIL ở A/B — unit test không dự báo được gate. Draft không có chỗ nào phân tích mix episode theo effort hay dự báo p50 hậu-L8.
- **Hướng sửa (QC gợi ý, implementer quyết):** hoặc thu hẹp G-L8-1 chỉ cho episode sprint-effort (và định nghĩa lại cách đo), hoặc đổi deadband tuyệt đối 0,05 thành deadband tương đối / ngưỡng đạt theo % vWant, hoặc dùng mô hình 2 pha (tuyến tính đầu + exponential sau) để jog-cap cũng đạt 4,5 trong ~1,2 s. Phải ghi rõ dự báo p50 hậu-L8 theo mix episode trước khi implement.

### C-02 — G-L8-4 / G-L8-4b không đo giảm tốc; DECEL_MULT = 1,9 hiệu chuẩn sai mô hình; vAllow không sửa được đuôi decel-tới-dừng 4,4 s

- **File/mục:** `DRAFT-L8.md` §4.2 bước 2 (vAllow), §5 (DECEL_MULT), §9.1 G-L8-4 / G-L8-4b, §11 T-L8-02b.
- **Bằng chứng:**
  1. **Ngưỡng không bao giờ chạm (decel-to-walk):** khi effort là walk, vWantEff = 2,0; vCurr tiệm cận 2,0 từ trên; deadband snap về **đúng 2,0** tại t = τ_dec·ln(2,5/0,05) = 2,78 s (τ_dec = 0,71) — mà 2,0 **không** thỏa tiêu chí kết thúc episode `< 2,0 m/s` (`measure-l8-baseline-v2.ts`: episode decel kết thúc ở tick đầu speed < 0,5; v2b decel-to-walk kết thúc ở tick đầu < 2,0). Episode chỉ kết thúc khi vAllow < 2,0, tức cầu thủ đã ở trong 0,5 m của đích, hoặc khi tới đích (disp = 0). G-L8-4 [0,4, 1,2] s do đó đo **thời gian tới gần đích**, không đo τ_dec.
  2. **Decel-tới-dừng cũng vậy:** vCurr → 2,0 (walk cap), không bao giờ < 0,5 cho tới khi tới đích. Baseline decel-tới-dừng từ jog p50 **4,4 s, p90 15,7 s, max 93,0 s** (v2 JSON) — đuôi dài này là **thời gian đi bộ tới đích** (walk-phase duration), không phải quãng phanh. Chẩn đoán ở §4.2 bước 2 (*"không có vAllow, cầu thủ tới đích rồi mới dừng chết trong 1 tick (decel-tới-dừng p50 4,4 s hiện tại)"*) là **sai nguyên nhân**: vAllow chỉ cap tốc độ trong ~2,5 m cuối (từ 4,5 m/s, quãng phanh = 4,5²/(2·4) = 2,53 m), không thể rút 4,4 s về [0,8, 2,5] s. G-L8-4b gần như chắc chắn trượt dù ramp làm đúng.
  3. **DECEL_MULT hiệu chuẩn sai mô hình:** tỉ lệ 0,64/1,2 = 1,875 chỉ suy ra τ_dec = τ_acc/1,9 nếu cả hai phía đều là exponential về **0** (cùng hệ số 0,81τ). Nhưng thiết kế implement decel về **walk cap 2,0** (hoặc vAllow), không về 0. Hơn nữa 0,64 s thật là giảm tốc thật, còn 1,87 s engine (baseline) đã bị nhiễm arrival như (1) — so sánh hai số đo hai quá trình khác nhau rồi rút ra hằng số cơ chế là không hợp lệ.
- **Hệ quả:** T-L8-02b (ablation tắt vAllow → decel-tới-dừng phải tệ hơn) sẽ **không phân biệt được**, vì decel-tới-dừng bị chi phối bởi arrival chứ không bởi vAllow. Cả cổng lẫn ablation đều không kiểm chứng được DECEL_MULT.
- **Hướng sửa:** định nghĩa lại metric decel đo **giữa hai ngưỡng tốc độ khi còn đang di chuyển** (vd. thời gian từ 4,5 xuống 2,5 m/s, hoặc độ dốc v(t) mid-flight), tách khỏi arrival; hiệu chuẩn DECEL_MULT trên metric đó; hoặc bỏ G-L8-4/4b dạng hiện tại và thay bằng cổng đo arrival-braking trực tiếp (vd. tốc độ lúc cách đích 1 m).

### C-03 — Quy tắc snap-reset §4.5 và sửa peak §7 đặt trong `movePlayer`, nơi điều kiện kích hoạt không bao giờ thỏa; chẩn đoán nhiễm peak sai vị trí

- **File/mục:** `DRAFT-L8.md` §4.2 bước 5, §4.5, §7 / REQ-L8-05, REQ-L8-07, T-L8-05a, T-L8-07a.
- **Bằng chứng:**
  1. Displacement trong `movePlayer` bị cap bởi speed: tối đa pace 20 → 0,315 m/tick (`sim.ts:696–722`; chính BASELINE §1 cũng ghi cap này). Điều kiện `disp > 0,35` trong `movePlayer` do đó **không bao giờ đúng**. Snap (a) backstop tới 19,8 m/tick được tạo **sau khi `movePlayer` trả về**, ở `sim.ts:1578–1580` (`p.x = clampedX`, `vx` tính lại). Quy tắc reset đặt trong `movePlayer` là dead code đối với đúng trường hợp nó sinh ra để xử lý.
  2. `peakSpeedInstant` (field) chỉ được ghi ở `sim.ts:729`, từ `dx,dy` **pre-clamp** trong `movePlayer`, max 9,45 m/s — **không bao giờ nhiễm snap**. Số "median 40–43 m/s" mà DRAFT §3/§7 trích là số của **script v1 đo từ `p.vx/p.vy` sau `step()`** (BASELINE §2.1), không phải của field. Script v2 đã đo `peakClean` từ displacement, loại snap — không cần sửa field. REQ-L8-07 (gate `disp ≤ 0,35` trong `movePlayer`) cũng là no-op vì disp ở đó luôn ≤ 0,315.
  3. Chữ "(hoặc ngay sau nó, trước khi ghi state)" ở §4.5 không cứu được đặc tả: vị trí duy nhất thấy được snap displacement là caller sau backstop (`sim.ts:1557–1582`), draft không chỉ đích danh chỗ đó, và TEST T-L8-05a ("giả lập snap → state reset") theo đặc tả sẽ test `movePlayer` cô lập — nơi snap không thể xảy ra — nên sẽ **pass rỗng**.
- **Hệ quả:** Nếu implement theo đúng chữ draft, **không có reset nào xảy ra sau backstop snap**: `vCurr`/`headingCurr` giữ nguyên giá trị cũ (tốc độ cao, hướng cũ) trong khi cầu thủ vừa bị kéo ngược hàng mét — mâu thuẫn với chính phân tích rủi ro §4.5/§12 R6 (NOT_REACHED +2 dung sai được budget trên giả định reset bảo thủ xảy ra). Hành vi A/B thực tế sẽ khác hành vi draft phân tích.
- **Hướng sửa:** chuyển snap detection + reset ra khỏi `movePlayer`, đặt ở caller sau backstop (so sánh vị trí pre/post tick hoặc hook ngay sau `sim.ts:1578`), và đặt tương tự ở mọi điểm placement; xóa hoặc viết lại REQ-L8-07 theo đúng nguồn nhiễm thật (field đã sạch — ghi rõ không cần sửa, hoặc sửa script đo nếu còn chỗ dùng `vx`).

### C-04 — `movePlayer` KHÔNG phải điểm đổi vị trí duy nhất: backstop không có reset state; §4.2 bước 5 "state theo chuyển động THẬT" là sai trên tick backstop

- **File/mục:** `DRAFT-L8.md` §1 (entities), §3 ("điểm choke duy nhất"), §4.1, §4.5.
- **Bằng chứng:** grep toàn `engine/src/` cho thấy vị trí cầu thủ bị ghi ở 5 chỗ trong `sim.ts`, chỉ 1 trong `movePlayer` (:717–718): kickoff :1074–1077, **backstop :1578–1580**, penalty :2992–3004, wall :3191–3194. Không file nào khác (`throwin/corner/goalkick/freekick/penalty/offball/gk.ts`) ghi `p.x/p.y`. §4.1 reset `vCurr/headingCurr` ở 3 chỗ placement (kickoff/penalty/wall) nhưng **không có reset nào ở backstop** — chỗ duy nhất thay đổi vị trí trong lúc chơi (2.966 wallBackstop + 170 retreatBackstop / trận, seed 42). §4.5 tuyên bố bao cả "(a) backstop snap, (b) restart placement, và (other) Q-OPEN-1" — sai cả ba: (a) không kích hoạt được (xem C-03), (b) đã có §4.1, (other) mover còn chưa biết là gì thì không thể tuyên bố bao phủ.
- **Bằng chứng phụ:** §4.2 bước 5 đặt `vCurr = displacement/dt` với displacement tính **trong** `movePlayer` (pre-clamp, pre-backstop). Trên tick backstop, displacement thật (pre → post-clamp) khác displacement đã ghi — state không theo chuyển động thật như draft khẳng định. Cả clamp nhỏ dưới ngưỡng snap (phần lớn trong 2.966 lần/trận) cũng làm lệch `vCurr` khỏi displacement thật, dù nhỏ.
- **Hướng sửa:** liệt kê đủ 5 điểm ghi vị trí trong §3 (sửa câu "điểm choke duy nhất" thành "điểm duy nhất đổi vị trí **do di chuyển**; 4 điểm placement/snap còn lại phải reset state"); thêm reset state tường minh ngay sau backstop clamp (`sim.ts:1578–1580`); tách Q-OPEN-1 ra khỏi phạm vi §4.5 cho tới khi instrumented run tìm ra mover (draft đã ghi đúng ở §13 là chưa giải thích được — đừng tuyên bố bao phủ ở §4.5).

---

## FINDINGS CẦN SỬA

### M-01 — §6 coupling đọc `v0` từ `m.vx/m.vy`: nguồn này nhiễm snap, phải đọc `vCurr`

- **File/mục:** `DRAFT-L8.md` §6 bước 1; code `sim.ts:1578–1580`, `:2116–2129`.
- **Bằng chứng:** `vx` được tính lại sau backstop clamp từ `(p.x − preX) × 30`, tới **593 m/s** (BASELINE §2.2). Nếu decide rơi đúng tick sau snap, `rampedAvgSpeed(v0 ≈ 100, exec 8,1, τ, T)` cho `vAvg1` hàng chục m/s → lead nổ. Xác suất không nhỏ tới mức bỏ qua: ~1.800 decide/trận × ~10 mate ≈ 18.000 lần đọc `v0`, snap (a) 52/trận trên 3,56M player-tick. Ngoài ra `vx` ở :721 tính từ `dx` **pre-clamp biên sân** nên overstated khi chạm biên. Nguồn đúng là `vCurr` (state mới) — draft đã có nó mà không dùng. Thêm nữa: `accelTau()` chỉ export τ_acc; nhánh "τ_dec nếu exec < v0" (§6 bước 1) không có hàm/chữ ký nào quy định — implementer phải tự suy ra τ_acc/1,9.

### M-02 — Coupling thiếu phase 2: tốc độ vào phase 2 không phải `exec`

- **File/mục:** `DRAFT-L8.md` §6, §12 R1; code `pass.ts:224–292` (`pointAtTwoPhase`: `disp = exec·min(t,t0) + jog·max(0,t−t0)`).
- **Bằng chứng (tính lại, t0 = 1 s, τ = 1,35):** tốc độ thật lúc hết phase 1 là v(t0) = 4,24 m/s (sprint từ 0, thay vì 8,1 giả định) và **2,35 m/s** (jog từ 0, thay vì 4,5 giả định). Mô hình hai pha giả định chuyển tức thì exec→jog tại t0 nên **ước quá** quãng đường phase 2 khoảng 0,5–0,9 m cho receiver đứng yên. Draft chỉ ghi đây là fallback ở R1 ("có thể phase-2 jog cũng phải ramped") trong khi NOT_REACHED đang **đúng biên 10,0 vs cổng ≤ 12 (target ≤ 10)** — sai số hệ thống ~0,5 m ngay trên cổng nhạy nhất là không thể để làm fallback. Turn-rate (§4.3) và arrival braking (§4.2) cũng làm receiver đi chệch/kém hơn mô hình thẳng-đều của `computeLeadPoint`, draft không lượng hóa.

### M-03 — Cap xoay không neo ở tốc độ thấp; G-L8-6 là cổng rỗng

- **File/mục:** `DRAFT-L8.md` §4.3, §5 (TURN_MAX/TURN_K), §9.1 G-L8-5/G-L8-6.
- **Bằng chứng:** TURN_RATE(v) = 540/(1+v/3) cho 324 °/s ở 2 m/s, 216 ở 4,5 m/s, 162 ở 7, 141 ở 8,5 — đúng số học. Nhưng neo duy nhất draft đưa ra là "p99 thật 144 °/s ≈ 141–162 ở tốc độ cao". Band 2–4,5 m/s chiếm **4,76M/5,51M tick** được đếm turn (v2b `turnByBand`) — tức phần lớn thời gian chạy — lại được phép xoay 216–324 °/s, gấp 1,5–2,25× p99 thật. G-L8-5 (p99 ≤ 200 °/s) do đó **không được thiết kế bảo đảm**, chỉ còn trông vào phân phối thực nghiệm. Đồng thời G-L8-6 (frac tick xoay > 360 °/s ≤ 0,5%) là rỗng: turn mỗi tick bị cap ở 324 °/s nên tỉ lệ này bằng 0% theo cấu trúc, không đo được gì.

### M-04 — Ma trận traceability gãy: §8 trích G-L8-9/10/11 mà §9 không định nghĩa; TEST thiếu reset penalty/wall

- **File/mục:** `DRAFT-L8.md` §8 (REQ-L8-05 → "G-L8-9", REQ-L8-06 → "G-L8-10, G-L8-11"), §9.1 (chỉ có G-L8-1..8), §9.2 (các hàng hồi quy không có mã cổng), §11.
- **Bằng chứng:** §9.2 có hàng "snap tick không tăng quá 10%", "mean lead", "NOT_REACHED" nhưng không gắn mã G-L8-9/10/11 nào — người đọc ma trận không đối chiếu được gate. TEST IDs nhảy từ T-L8-08a sang T-L8-12 (T-L8-09/10/11 không tồn tại, không giải thích). T-L8-01a chỉ test "reset sau kickoff", không test reset penalty (:2980) và wall (:3193) mà §4.1 yêu cầu.

### M-05 — Không có dự báo thuận (forward prediction) cho bất kỳ cổng §9 nào; số học §12 R3 sai; neo τ mơ hồ

- **File/mục:** `DRAFT-L8.md` §5, §9, §12 R3.
- **Bằng chứng:**
  - Draft không tính giá trị hậu-L8 dự báo cho bất kỳ cổng nào (chỉ đặt band). Ví dụ R3: *"0,5 s đầu đi được ~1 m ở τ 1,35"* — tính lại: d(0,5 s) = 8,1·[0,5 − 1,35·(1−e^(−0,5/1,35))] = **0,67 m** (sprint cap), **0,37 m** (jog cap). Kết luận "rủi ro thấp" có thể vẫn đúng trên band 1 s (d(1 s) = 2,38 m sprint / 1,32 m jog, đều > 0,5 m), nhưng bằng chứng trích dẫn sai ~1,5–2,7×, và không xét trường hợp walk-effort (d(1 s) = 0,59 m, sát ngưỡng đứng yên 0,5 m) hay arrival-braked receiver.
  - Neo τ mơ hồ: §5 vừa nói τ ≈ 1,48 (chưa trừ bias) vừa nói τ "đúng" ≈ 1,2 (đã trừ +0,24 s), nhưng công thức cho τ = 1,35 ở acc trung bình 14,1 mà không nói nó nhắm vào mục tiêu nào trong hai số đó. Chênh 0,15–0,28 s τ tương đương chênh ~0,12–0,23 s t_to_jog — nhỏ so với band cổng nhưng phải ghi rõ trước khi "hiệu chuẩn trong lúc implement".
  - Không phân tích selection bias cho cổng có điều kiện theo episode (vd. t_to_sprint chỉ tính trên episode đạt 7 m/s — arrival braking sẽ làm n giảm, p50 còn lại bị lệch về phía run dài thoáng).

### M-06 — Tác động reselection của coupling chưa được phân tích — đúng chỗ L5c đã ngã

- **File/mục:** `DRAFT-L8.md` §6, §9.2 (mean lead ≤ 6,31); `IMPLEMENT-L5c.md` chẩn đoán A.
- **Bằng chứng:** Coupling đổi **hai** đầu vào của scoring cùng lúc: vị trí lead (ngắn lại) và `unreachableLeadDiscount` (nhiều lead bị discount 0,50 hơn vì tốc độ ramped thấp hơn sprint cap) → passer chọn target khác → reselection. L5c chẩn đoán A đã đo: reselection ăn +0,31–0,39 m so với dự báo, và thành phần làm vỡ cổng mean lead là **jog-run lead tăng +0,79 m (4,32 → 5,11 m)** — đúng thành phần mà coupling **gần như không chạm tới** (receiver jog-run đã chạy ở v0 ≈ exec → vAvg1 ≈ exec). Draft không có phân rã nào cho thấy mean lead hậu-L8 sẽ đi về hướng nào, dù cổng hồi quy mean lead ≤ 6,31 chỉ cho phép không tệ hơn giá trị đã trượt của L5c (6,31 vs target 6,15).

### M-07 — Ma trận TEST thiếu các ca bắt buộc; T-L8-02b không phân biệt được; T-L8-08a chỉ là review

- **File/mục:** `DRAFT-L8.md` §8, §11.
- **Bằng chứng (đối chiếu ma trận):** không có TEST cho (a) `headingCurr = null` → pivot tự do khi vCurr < 0,5 và tick đầu tiên chạy; (b) rủi ro GK riêng (R2/Q-OPEN-4 — chỉ watch qua cổng save, không có check tách riêng); (c) carrier ramp (R4 — carryProg chỉ "watch, không phải cổng"); (d) fail-check của unit test mới trên control L5b+§1+§2+§3 — §11 chỉ yêu cầu verify lại script đo trên control, không yêu cầu chạy unit test mới trên control; (e) T-L8-02b ablation không phân biệt được (xem C-02); (f) T-L8-08a ("diff không chạm assignEffort/vWant/decide/drain") là review bằng mắt cho toàn bộ §10 — không có check cơ học nào (vd. test assert công thức `vWant` không đổi theo fixture cố định).

### M-08 — G-L8-8 vế 2 (|Δv| tại effort switch p50 ≤ 1,0) chưa được lượng hóa

- **File/mục:** `DRAFT-L8.md` §9.1 G-L8-8.
- **Bằng chứng:** vế 1 (p99 ≤ 0,5) thì an toàn trên lý thuyết cho ramp step thuần: Δv tối đa 1 tick = 0,24 m/s (τ_acc min 1,18) và 0,45 m/s (τ_dec min 0,62) — vế decel đã sát biên 0,5. Nhưng bước 5 (§4.2) ghi đè `vCurr = displacement/dt`: khi tới đích, displacement bị cap bởi dist → `vCurr` rơi từ ~8 xuống ~0 trong 1 tick — cú rơi này **trùng với effort switch** (tới đích → assignEffort đổi effort) với tần suất chưa được ước lượng, và baseline |Δv| tại switch p50 đang là 2,29 m/s. Draft không có ước lượng nào cho phân phối này hậu-L8. (Ghi nhận: script v2 xử lý snap đúng cho metric này — tick sau snap có `prevSpeed = 0` nên |Δv| được ghi, nhưng chỉ 553 tick/10,7M nên không ảnh hưởng p99.)

---

## KHUYẾN NGHỊ

### R-01 — Tương tác drain–ramp: ghi watch, không phải lỗi

- **File/mục:** `DRAFT-L8.md` §4.6. Drain tính theo effort label, không theo `vCurr`: cầu thủ đang ramp lên sprint vẫn tốn drain sprint trong khi chỉ chạy tốc độ jog. Hậu quả là quãng đường trên mỗi đơn vị energy giảm so với hiện tại — draft ghi đúng là "hành vi hiện tại, không đổi", nhưng nên watch `energyEndMean` (L5c: 42,5/42,2) ở A/B vì nó có thể kéo theo tốc độ cuối trận. Không chặn vòng này.

### R-02 — Tương tác turn-cap ↔ backstop việt vị + thứ tự cập nhật state chưa ghi rõ

- **File/mục:** `DRAFT-L8.md` §4.3, §10.7. Displacement đi theo `headingCurr` (chạy cong) có thể làm run cắt vạch việt vị khác trước — `wallBackstopCount` baseline ~2.966/trận (seed 42) có thể đổi, kéo theo offsides/RS mà cổng hồi quy chỉ cap chứ không phân tích cơ chế. Ngoài ra draft chưa ghi: TURN_RATE dùng `vCurr` trước hay sau bước ramp, và `headingCurr = null` → gán `hWant` ở tick đầu tiên như thế nào. Mỗi cái một dòng là đủ.

### R-03 — Band cổng từ GSR amateur chưa có lý giải định lượng amateur→pro

- **File/mục:** `DRAFT-L8.md` §9.1 G-L8-1/G-L8-2; `BASELINE-L8.md` §4. GSR là amateur, H1, 10 phút (phút 1–11); draft thừa nhận ở Q-OPEN-5. Band [0,8, 1,6] s và [2,0, 4,0] s được ghi là "band rộng cho amateur-vs-pro" nhưng không có lập luận nào cho biên (pro nhanh hơn bao nhiêu? H2 chậm hơn bao nhiêu?). Đây là rủi ro dư, không phải lỗi draft — nhưng nếu A/B rơi gần biên thì không có cơ sở để quyết pass/fail có lý do.

### R-04 — Wording §0: thu hẹp câu "0 occurrence của tier/profile tăng tốc"

- **File/mục:** `DRAFT-L8.md` §0 bằng chứng 1. Từ "tier" có xuất hiện trong code ở ngữ cảnh khác (`delta_tier2` ở `stats-pipeline.ts`, two-tier shooting, comment `team-roles.ts`) — câu draft đúng về thực chất ("tier/profile **tăng tốc**") nhưng nên viết rõ "0 occurrence liên quan tới profile tăng tốc" để khỏi bị bắt bẻ khi grep thô.

---

## Bảng cổng — đo được hay không (tóm tắt)

| Cổng | Đo được bằng script đã verify? | Vấn đề |
|---|---|---|
| G-L8-1 t_to_jog [0,8, 1,6] | Đo được (v2) | **Không đạt được theo thiết kế** với episode jog-cap (C-01) |
| G-L8-2 t_to_sprint [2,0, 4,0] | Đo được (v2) | Được cho episode sprint; n sẽ giảm do arrival braking (M-05) |
| G-L8-3 frac ≤ 0,1 s ≤ 10% | Đo được (v2b) | OK — ramp làm tỉ lệ này về ~0% |
| G-L8-4 decel-to-walk [0,4, 1,2] | Đo được nhưng **không đo decel** (C-02) | Ngưỡng không bao giờ chạm khi về walk cap |
| G-L8-4b decel-to-stop [0,8, 2,5] | Đo được nhưng **không đo phanh** (C-02) | Chi phối bởi thời gian đi bộ tới đích |
| G-L8-5 turn05s p90/p99 | Đo được (v2) | Không được thiết kế bảo đảm ở tốc độ thấp (M-03) |
| G-L8-6 frac xoay > 360 °/s | Đo được nhưng **rỗng** (M-03) | Bằng 0% theo cấu trúc |
| G-L8-7 peakClean + sustained-1s p99 | Đo được (v2) | OK; nhưng REQ-L8-07 sửa sai chỗ (C-03) |
| G-L8-8 \|Δv\|/tick p99 + tại switch p50 | Đo được (v2) | Vế switch chưa lượng hóa (M-08) |
| §9.2 hồi quy (stand/lead/NOT_REACHED/offsides/throw-in/goals/shots/pass/save/through/JN/RS/suite/snap) | Đo được (script L5c + v2/v2b) | Mean lead chịu reselection chưa phân tích (M-06); NOT_REACHED đúng biên + coupling thiếu phase 2 (M-02); snap gate không có mã cổng (M-04) |

## Đếm findings

| Loại | Số lượng | Mã |
|---|---|---|
| Chặn | **4** | C-01, C-02, C-03, C-04 |
| Cần sửa | **8** | M-01, M-02, M-03, M-04, M-05, M-06, M-07, M-08 |
| Khuyến nghị | **4** | R-01, R-02, R-03, R-04 |
| **Tổng** | **16** | |

## Verdict: FAIL

Draft L8 có nền đo tốt, §0 đính chính lineage đúng, toán exponential đúng cho trường hợp sprint-cap, và số L5c khớp hoàn toàn — nhưng thiết kế có 4 lỗi chặn nằm ngay ở cơ chế lõi: (1) cổng t_to_jog không đạt được với episode jog-cap (chiếm đa số); (2) hai cổng decel không đo giảm tốc và vAllow không sửa được đuôi 4,4 s; (3) snap-reset + sửa peak đặt ở chỗ không bao giờ kích hoạt, kèm chẩn đoán nhiễm peak sai vị trí; (4) backstop — điểm đổi vị trí duy nhất trong lúc chơi ngoài `movePlayer` — không có reset state. Thêm 8 điểm cần sửa (coupling đọc `v0` nhiễm snap, thiếu phase 2, cap xoay không neo tốc độ thấp, gãy traceability gate, không có forward prediction, reselection chưa phân tích, thiếu test, G-L8-8 chưa lượng hóa).

**Không implement nguyên trạng. Sửa xong 4 Chặn (tối thiểu C-01 → C-04) rồi QC lại vòng 2 trước khi implement. Không tuyên bố `green_bug_free`.**
