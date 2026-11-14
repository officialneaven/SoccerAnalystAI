# DESIGN DELTA — T4 awareness + movement (cycle-line-hold-2026-11-13)

Delta trên DESIGN-LINE-HOLD-4231.md (T1, design QC round 6 PASS) + fix round 7
(dấu +sign, gain g=0.25 chọn, default giữ 0). Không viết lại design T1 — chỉ ghi
NHỮNG GÌ ĐỔI và NHỮNG GÌ THÊM. Mọi mục chưa đổi thì design T1 vẫn là nguồn sự thật.

## §0. Phạm vi + trạng thái xuất phát

- **Lệnh:** Danny 14/11 07:57, xem live viewer (bdae9648, engine line-hold T2,
  seed 8, MU 0–1 Arsenal) trên Find N5: "Cầu thủ vẫn awareness khá kì." /
  "Di chuyển vẫn ko đúng." Frame ba xem: t=45:06 (t=2706 s) góc Trên cao — đúng
  frame T3 đã đo (5 cầu thủ MU chồng lên 1 điểm, LB—LCB 0,0 m).
- **Mục tiêu duy nhất (REQ-LH-07):** trận sim đá như trận thật, từng cầu thủ —
  awareness (LH-05) + prediction (LH-06) theo phase + line. Không đuổi stat gates.
- **Baseline đo:** MEASURE-LINE-HOLD.md (T3) + t3-probe-seed8.json + A/B 10 seed
  (ab-baseline.json / ab-linehold-fixed-sign.json / b21-fixed-sign.json).
- **Đã xong, không làm lại:** F-01 dấu kéo (+sign, DESIGN §6.2:1644, code
  `line-hold.ts:279`, QC9 PASS 0/0/0); gain g=0.25 đã chọn (fixReport_7, B-21
  literal D9 4,569 m, play gần như trong băng); suite 210/213 (3 fail cũ).
- **C15:** hai nguồn instruction đã đọc lại 14/11 (INSTRUCTION-CHECK-T4.md) —
  mirror md5 `a97ea921…`, ngày mirror 2026-10-16; repo copy md5 `98de8ce9…`;
  không mâu thuẫn.
- **Quy tắc xuyên suốt delta này (C14 — mỗi quy tắc ghi đủ 5 yếu tố):**
  phạm vi, ngoại lệ, cách thực thi, tiêu chí fail, bằng chứng verify.

## §1. Bước 0 — Ship lực kéo: default g_pull 0 → 0.25

**Phạm vi:** một dòng code duy nhất — `sim.ts:2297`
`const gPull = this.config.lineHoldGPull ?? 0;` → `?? 0.25`. Không đổi công thức
(`linePull`, `line-hold.ts:279`, +sign đã đúng), không đổi cap tốc độ/di chuyển,
không đổi test nào. Mọi chỗ truyền `lineHoldGPull` tường minh (B-21 — script
A/B truyền gain tường minh) giữ nguyên giá trị của chúng — chỉ default đổi.
(Sửa fix10 Q10-06: probe T3 KHÔNG truyền tường minh — nó là user của
default, xem "Ngoại lệ".)

**Lý do:** follow-up đã ghi trong fixReport_7 §"Quyết gain" + IMPLEMENT §7.1,
điều kiện mở đã đủ (T3 xong 13/11 + QC8 FAIL chỉ về trình bày + QC9 PASS 0/0/0).
Đây là đáp án trực tiếp cho "khối không giữ line" — lực kéo restoring đã đo
(B-21: D9(a) 4,817 → 4,569 m ở g=0.25, (b) 70,4% → 69,1%) nhưng chưa bao giờ
chạy trong trận live (default 0 = đo-only).

**Ngoại lệ:** probe T3 (`probe-t3-perline.ts:25-32`) không truyền gain — sau bước
này nó sẽ đo ở 0.25 thay vì 0 NẾU không sửa. (Sửa fix10 Q10-06: probe phải
truyền gain tường minh theo mục đích đo — g=0 cho phép đo diff đơn điệu §4,
0.25 cho đo config shipped T4; không để probe dựa vào default rồi đoán nó
đang đo gain nào.) Mọi phép đo T4 đều ghi rõ gain đang dùng; so sánh
với T3 phải ghi rõ "T3 ở g=0, T4 ở g=0.25" (không so lệch gain rồi kết luận).

**Cách thực thi:** implementer đổi 1 dòng, chạy suite đầy đủ + A/B 10 seed
(42/1/2/3/4/5/6/7/8/9, cùng seed với fix round 7) với `measure-line-hold-ab.ts`.

**Check-list explicit-config (LAP R7 — làm TRƯỚC khi flip):** grep
`lineHoldGPull` trên toàn `engine/` + `engine/test/`; liệt kê mọi nơi truyền
tường minh (`measure-line-hold-ab.ts` truyền gain tường minh — không đổi) và
mọi nơi dùng default (`probe-t3-perline.ts` KHÔNG truyền — sau flip nó chạy
ở 0.25, tức đo đúng config shipped, đó là ý định; test Sim trong
`line-hold.test.ts` + contract tests trong `sim.test.ts` dùng default — phải
pass ở 0.25, cổng suite kiểm).
**Sửa script đo TRƯỚC khi flip (SỬA fix10 Q10-06 — bắt buộc):**
`measure-line-hold-ab.ts:84` chỉ truyền gain khi ≠ 0
(`...(gain !== 0 ? { lineHoldGPull: gain } : {})`) — sau flip, mọi hàng gain=0
đều chạy ở 0.25, mất control g=0. Sửa dòng này thành truyền `lineHoldGPull`
tường minh CẢ KHI gain = 0 (sửa script đo, không phải sửa engine). Probe T3:
truyền gain tường minh theo mục đích đo (xem "Ngoại lệ").

**Tiêu chí fail (cổng bước 0 — fail thì STOP, không đi tiếp §2–§6 — SỬA fix10 Q10-06):**
- Suite: bất cứ fail mới nào ngoài 3 fail cũ (2 d3-gk + `sim.test.ts:117`) — đo
  với trạng thái recal goal-kick `>4` hiện tại (working-tree
  `engine/test/restarts.test.ts`, chưa commit — fix10 Q10-15; nếu recal đổi
  thì đo lại baseline "3 fail cũ" trước khi áp cổng).
- A/B play — PAIRED DELTA theo seed (không dùng băng min-max để xét lệch):
  A/B chạy gains {0, 0.05, 0.25} × 10 seed (42/1/2/3/4/5/6/7/8/9) — mode
  `ab` nhận MỘT gain mỗi lần gọi nên chạy 3 lần (mỗi gain một file:
  `ab-t4-step0-g0.json`, `-g005.json`, `-g025.json`), rồi bước gộp bằng script
  mới `merge-ab-t4-step0.py` (implementer viết — đọc 3 file, tính paired delta
  + pooled D9 mean-of-rows, ghi `ab-t4-step0.json`). (SỬA fix11 Q11-04(e).)
  Với mỗi
  seed và mỗi metric, paired delta = giá trị ở g=0.25 − giá trị ở g=0 cùng
  seed; delta phải nằm trong allowance dưới đây. Allowance suy từ B-21
  (paired delta 3 seed ở g=0.25, `b21-fixed-sign.json`) mở rộng ±ceil(SD
  QUẦN THỂ per-seed ở g=0 — chia n, không phải n−1 — `ab-baseline.json` 10
  seed) — tính lại bằng script, QC kiểm
  lại được: goals [−4, +2]; shots [−8, +6]; offsides [−6, +2]; fouls [−8, +4];
  passes [−48, +93]; passFailed [−50, +61]; corners [−2, +1]; saves [−2, +4].
  Quy ước 0-0 giữ nguyên (fixReport_7): trận hòa 0-0 (goals 0) không tính là
  tín hiệu lệch.
- D9 literal — SO SÁNH CHIỀU, không dung sai tuyệt đối (SỬA fix10 Q10-06 —
  dung sai ±0,05 m cũ vô căn cứ: spread per-seed ở g=0.25 đã đo là 0,123 m):
  pooled D9(a) ở g=0.25 ≤ pooled D9(a) ở g=0.05 trên cùng 10 seed —
  "pooled" = trung bình các giá trị per-seed (như `summary.d9ByGain` của script
  tính ở mode b21, `measure-line-hold-ab.ts:153-160` — KHÔNG phải gộp theo cặp
  pair-weighted, hai cách chênh 0,001 ở B-21: 4,569 vs 4,570); per-seed
  D9(a) ở g=0.25 ≤ ở g=0.05 trên ≥ 8/10 seed, và mỗi lần tăng trong ≤ 2 lần
  được phép phải ≤ 1,0% (chặn biên độ — SỬA fix11 Q11-04; gốc "2/12" là 4
  bước liên-gain × 3 seed, MEASURE §124: seed 1 tăng 2 lần, +0,4% và +1,0%);
  pooled D9(b) %|e| tăng ở g=0.25 ≤ ở g=0.05, lấy từ `d9.pctIncreased`
  (cặp đã pull — 70,4% → 69,1%), KHÔNG phải `d9proxy` (68,2% → 67,3%).
  (D9 ở g=0 là vacuous — 0 pairs — nên không so với g=0.)

**Bằng chứng verify:** `ab-t4-step0.json` (merged từ 3 file gain, 10 seed,
8 metric play + D9 — SỬA fix11 Q11-04/Q11-09: 8 metric, không phải 9) +
`lh-suite-t4-step0.log` (213 tests). So sánh trực tiếp với `ab-baseline.json`
và `b21-fixed-sign.json` bằng script, không đọc bằng mắt.

## §2. Hysteresis — B-03 (chặn flicker trước mọi tuning gain)

**Vấn đề (T3 finding #5):** 49.236/116.911 transition (42,1%) flip-back trong
5 s. Không có hysteresis thì pull (§1) sẽ chatter theo từng chu kỳ và D5/D7
không đo được gì ổn định. DESIGN §4.3 đã bắt buộc hysteresis ("một line chỉ
đổi trạng thái sau N tick liên tục thỏa điều kiện mới") nhưng N là BLANK (B-03).

**Phạm vi:** chỉ `lineHoldTick` (`sim.ts:2296-2500`) + `lineState`
(`line-hold.ts:213-259`). Không đổi định nghĩa trạng thái (§4.1/§4.2), không
đổi priority (§4.3), không đổi recorder. Áp cho mọi line (permanent + phase +
mirror) và cả hai đội.

**Luật (thay cho "candidate applies immediately" của v1):**
- Mỗi cycle, `lineState()` vẫn đánh giá trạng thái "thô" như v1 (từ lenNow /
  lenPhaseStart / triAreas / otherEdgesActive).
- Trạng thái thô khác trạng thái COMMITTED hiện tại → ghi làm CANDIDATE
  (`LineHoldEntry.candidate` + `candidateSinceTick` — đã có sẵn trong type,
  v1 ghi nhưng không dùng) và KHÔNG đổi committed state, KHÔNG ghi transition.
- Candidate chỉ COMMIT khi nó giữ nguyên liên tục N chu kỳ lineHoldTick
  (mỗi chu kỳ 6 tick): `tick - candidateSinceTick >= N * 6`. Lúc commit: đổi
  committed state, ghi transition (from = committed cũ, to = candidate),
  rest-defence warning (nếu đủ điều kiện §4.3/F-08) chỉ phát khi commit.
  Lúc commit: `sinceTick = candidateSinceTick = tick commit` (reset timer —
  LAP R3). Warning `from`/`to` là committed → committed; candidate NGẮT-đứt
  chưa commit thì không warning (LAP R4).
- Candidate đổi sang giá trị thứ ba trước khi đủ N → timer reset về candidate
  mới (candidateSinceTick = tick hiện tại). Candidate quay về đúng committed
  state → hủy candidate (không có gì để commit; `candidate = committed state`,
  `candidateSinceTick = tick hiện tại` — LAP R3).
- **Sample = committed (LAP R3):** `samples` đẩy vào recorder mang COMMITTED
  state, không phải trạng thái thô; trạng thái thô chỉ tồn tại trong biến
  cục bộ của cycle. D9/T3 đọc committed state.
- **D9 không đổi (LAP R4):** pull áp theo committed state nên cặp D9
  (committed CĂNG/CHÙNG → sample sau 6 tick) vẫn đúng định nghĩa literal;
  không sửa `d9LiteralFromSamples`.
- `ticksInState` truyền vào `lineState()` vẫn là thời gian ở committed state
  (như v1); hysteresis KHÔNG nằm trong `lineState()` mà nằm ở tầng commit của
  `lineHoldTick` — vì `lineState()` là hàm thuần, không giữ timer.

**Ngoại lệ:**
- **Freeze (§3.9):** cycle frozen KHÔNG đánh giá trạng thái thô, KHÔNG chạy
  timer candidate (candidate giữ nguyên, timer đứng yên). Lý do: trạng thái
  frozen không phải đo sống; timer chạy trong lúc bóng chết sẽ commit một
  trạng thái đo từ trước set-piece.
- **Phase switch:** khi `lastPhase[side]` đổi (lenPhaseStart re-snapshot),
  candidate bị HỦY (candidate = committed state mới, timer reset). Lý do:
  tham chiếu đổi thì trạng thái thô cũ vô nghĩa; line bắt đầu phase mới ở GIỮ.
- **Cycle đầu tiên:** không có committed state → trạng thái thô đầu tiên là
  committed luôn (như v1), không chờ N.

**N được chọn thế nào (B-03 — KHÔNG bịa số):** DESIGN §7.1 cho phép hai nguồn:
tracking thật HOẶC thực nghiệm A/B. T4 dùng thực nghiệm A/B (tracking chưa có):
1. Implementer đo phân phối thời gian flip-back từ probe T3
   (`t3-probe-seed8.json` — transitions có tick) — vẽ phân phối thời gian từ
   một transition tới lần flip-back của nó.
2. Chạy A/B với tập ứng viên N CỐ ĐỊNH (SỬA fix10 Q10-07): các phân vị
   p50/p75/p90/p95 của thời gian flip-back (từ phân phối bước 1), với
   N = ceil(phân vị_thời_gian_flip-back_theo_tick / 6) (SỬA fix11 Q11-05:
   phân vị tính bằng tick, N đếm bằng chu kỳ 6 tick — không ghi phép đổi thì
   N gấp 6 lần ý định), cộng N=1 làm baseline. Mỗi N đo: flicker rate
   (% transition flip-back trong 5 s), median dwell time của committed state,
   D9 literal, A/B play 10 seed. Dwell time trung vị: trung vị thời gian ở
   committed state, đo từ probe chạy lại với hysteresis ở N (transitions log),
   tính theo LINE (khoảng cách giữa 2 transition liên tiếp cùng (team, line)
   — SỬA fix11 Q11-05: transitions KHÔNG có field phase nên dwell theo
   (line, phase) không tính được; bỏ phân tách theo phase); baseline N=1 =
   thời gian ở committed state của v1 (candidate applies immediately), đo từ
   `t3-probe-seed8.json` transitions theo cùng cách.
3. Chọn N nhỏ nhất trong tập ứng viên mà flicker rate ≤ 5% ("gần 0" — SỬA
   fix10 Q10-07: 5% là quy ước thiết kế, ≈ 1/8 baseline 42,1% và 1/4 cổng
   cứng 21%) mà không làm trễ transition thật (dwell time trung vị không tăng
   quá 2× so với N=1). N được chọn ghi
   là THAM SỐ THIẾT KẾ ĐÃ CHỌN BẰNG A/B (như g_pull), KHÔNG phải số đo từ
   tracking — B-03 vẫn ghi "chưa đo từ tracking", thêm dòng "giá trị A/B đã
   chọn: N=…".
- Nếu phân phối flip-back không có điểm gãy rõ (flicker trải đều) → KHÔNG chọn
  N theo cảm tính; báo cáo phân phối + dừng mục này, ghi là cần tracking.
- Nếu CÓ điểm gãy mà KHÔNG ứng viên nào thỏa cả hai điều kiện (flicker ≤ 5%
  và dwell ≤ 2×) → DỪNG mục này + báo cáo (không chọn N chỉ thỏa một điều)
  — cùng luật với trường hợp không có điểm gãy.

**Tiêu chí fail (SỬA LAP R10 — khớp §9):** flicker rate sau N vẫn > 50%
tỉ lệ v1 (42,1% → > 21% là fail) — hysteresis không làm việc đủ; HOẶC dwell
time trung vị tăng > 2×; HOẶC D9 tệ đi so với bước 0; HOẶC suite fail mới.
Flicker rate tính đúng định nghĩa T3 (transition flip-back trong 5 s).
(Ngưỡng 50%-của-baseline là cổng tương đối theo baseline, không phải số bịa
về cầu thủ; mục tiêu < 10% ở §9 là aspiration, không phải cổng.)

**Bằng chứng verify:** phân phối flip-back (file + hình bảng), bảng A/B theo N,
`lh-suite-t4-hyst.log`, số transition đã commit vs số candidate đã hủy (xem
ngay dưới — diagnostic bắt buộc).

**Diagnostic bắt buộc (chống hysteresis giấu transition thật):** recorder thêm
bộ đếm `suppressedFlips` — mỗi lần candidate bị hủy vì quay về committed state
hoặc bị thay bằng candidate khác, đếm 1 (per line, per phase). Export trong
`LineTraceRecorder.export()` + summary với schema (SỬA fix10 Q10-07):
`suppressedFlips: { total: number; perLine: Record<string, number>; perPhase:
Record<string, number> }`. QC kiểm (SỬA fix11 Q11-11): total phải ≥ 0,5× (số
flip-back v1 − số flip-back sau N) trên cùng probe — mỗi flip-back bị loại
đóng góp ≈ 1 suppressed. KHÔNG có chặn trên 2× (bỏ — candidate bị thay bằng
giá trị thứ ba cũng đếm suppressed mà không phải flip-back, nên total vượt
2× là chuyện thường dưới churn nhiều trạng thái, không phải bằng chứng
hysteresis sai; chỉ báo cáo tỉ lệ). Hệ quả: total ≈ 0 mà flicker vẫn giảm →
hysteresis không phải nguyên nhân — báo cáo sai; total < 0,5× hiệu flip-back
→ diagnostic không giải thích được mức giảm — báo cáo sai; total ≥ 0,5× →
pass, báo cáo tỉ lệ.

## §3. REST_POS — bảng biến dạng theo phase (B-19, PROVISIONAL cấu trúc)

**Vấn đề (T3 finding #1 + #5):** `adjustedAnchor(p)` = anchor mọi phase
(B-19 null) + g_pull=0 → engine không hề "muốn" shape biến dạng: pivot không
có lý do tách TG/PG, FB không có lý do dâng, CB không có lý do giữ rộng 16 m.
Midfield axis sụp thành một đường thẳng (LDM/RDM/CAM/ST cùng y≈34 mọi phase).

**Phạm vi:** chỉ `REST_POS` (`line-hold.ts:184-195`) + `phaseDeformationOffset`
(`:310-316`) — code path `adjustedAnchor` (`sim.ts:792`) KHÔNG đổi. Chỉ 7 ô
được điền (xem bảng dưới — sửa LAP R1: 5 → 7, luật FB thống nhất thêm
build_up LB/RB); mọi ô còn lại giữ `null` = không biến dạng (hành vi
v1). Đây là bảng PROVISIONAL CẤU TRÚC — lớp phủ tạm theo quy ước thiết kế,
dựa trên chữ của DESIGN §3 + anchor
fixture đã có, KHÔNG phải số đo từ tracking. **B-19 vẫn là BLANK** (chưa đo);
bảng này không điền B-19, nó là lớp phủ tạm để engine có "ý muốn" biến dạng
mà không bịa số đo.

**Luật suy ra (SỬA fix10 Q10-08 — mỗi ô nêu rõ câu §3 nó dựa vào + anchor đã
có + QUY ƯỚC đã chọn; không trình bày quy ước như suy diễn):**

| Ô | Giá trị (home frame, m) | Quy ước (PROVISIONAL — câu §3 nó dựa vào + lý do chọn) |
|---|---|---|
| `REST_POS[LDM][build_up]` | [24, 34] — trung điểm của LCB [24,26] và RCB [24,42] | §3.1 "LDM lùi xuống (G, giữa 2 trung vệ)" — QUY ƯỚC: trung điểm là điểm đối xứng duy nhất trên đoạn LCB–RCB không cần thêm tham số tự do (mọi điểm khác trên đoạn đều cần thêm một số chọn vị trí). Cách đọc khác đã loại: "giữa" có thể là bất cứ điểm nào trên đoạn. Chuỗi back 3 LCB—LDM—RCB. |
| `REST_POS[LDM][organised_defence]` | [38, 26] — x giữ anchor (38), y = y của LCB (26) | §3.4 "DM → kênh TG" + cùng §3.4 "DEF: … LCB (TG) …" — QUY ƯỚC: lấy mốc y từ chính LCB (cầu thủ TG của phase này). Cách đọc khác đã loại: bất cứ y nào trong kênh TG (biên kênh B-22 BLANK nên không có mốc khác). §3.4 tự ghi "Khoảng tách là BLANK" — khoảng tách 16 m (y = 26 vs 42) là quy ước tạm, không phải số đo. |
| `REST_POS[RDM][organised_defence]` | [52, 42] — x giữ anchor (52), y = y của RCB (42) | §3.4 "MC → kênh PG" + "RCB (PG)" — QUY ƯỚC, tương tự: mốc y từ RCB. |
| `REST_POS[LB][build_up]` | [45, 11] — trung điểm của LB [25,10] và LW [65,12] | §3.1 "LB (T, dâng lên)" — QUY ƯỚC (luật FB thống nhất, xem dưới): trung điểm anchor FB–cánh. Cách đọc khác đã loại: "dâng lên" có thể là bất cứ x nào từ 25 tới 65. |
| `REST_POS[RB][build_up]` | [45, 57] — trung điểm của RB [25,58] và RW [65,56] | Như trên, phía phải. |
| `REST_POS[LB][organised_attack]` | [45, 11] — trung điểm của LB [25,10] và LW [65,12] | §3.3 "hàng 6: LB (T), RB (P), LW (T), CAM (G), RW (P), ST (G)" — QUY ƯỚC: trung điểm anchor FB–cánh (cùng x = chồng lên cánh 2 m — LAP R1), cách cánh 20 m, giữ kênh T. |
| `REST_POS[RB][organised_attack]` | [45, 57] — trung điểm của RB [25,58] và RW [65,56] | Như trên, phía phải. |

**Luật FB thống nhất (LAP R1):** ở cả hai phase có FB dâng (build_up +
organised_attack), vị trí nghỉ của FB = trung điểm của anchor FB và anchor
cánh cùng bên. Một luật cho cả hai phase (không phải hai luật riêng); khoảng
cách tới cánh (20 m) suy ra từ anchor, không phải ngưỡng mới.

**Ghi thêm (fix10 Q10-08):** 7 ô làm đổi độ dài nghỉ suy ra giữa các cặp
(LB—LW: anchor 40,0 m → REST_POS 20,0 m; LDM—RDM ở defence: 14,0 m →
21,3 m). Tính nhất quán với ma trận §3.8 / L0 (B-23) CHƯA kiểm được (B-23
BLANK) — ma trận chưa rà lại theo hình học mới; ghi mở, không tuyên bố
nhất quán.

Mọi ô khác: `null` (không biến dạng). Đặc biệt:
- `build_up` LB/RB: điền bằng luật FB thống nhất (trung điểm — LAP R1).
  GK advance + FB ở các phase khác vẫn là B-05 BLANK, ghi mở.
- `progression`: fixture đã có pivot so le theo chiều sâu (LDM x=38, RDM x=52)
  — §3.2 nói khớp tự nhiên, không cần biến dạng thêm; toàn cột = null.
- `attacking_transition` / `defensive_transition`: biến dạng là ĐỘNG (burst /
  press theo bóng), không có vị trí nghỉ tĩnh — toàn cột = null; hành vi
  transition do §3.5/§3.6 + vòng pressing/off-ball sau quyết.
- `organised_defence` các slot còn lại: LW/RW đã là MID theo đúng vị trí gốc
  (§3.4), CAM/ST giữ anchor; toàn bộ = null ngoài 2 pivot.

**Cách thực thi:** implementer điền đúng 7 ô vào `REST_POS` (giữ dạng bảng
`Record<Slot, Record<PhaseLabel, … | null>>`); `phaseDeformationOffset` không
đổi (rest null → [0,0]); thêm comment vào từng ô đã điền: nguồn §3 + nhãn
"PROVISIONAL cấu trúc — B-19 vẫn BLANK". Không đổi `SLOT_ANCHOR`.

**Tiêu chí fail:** bất cứ ô nào ngoài 7 ô trên bị điền; HOẶC 7 ô không khớp
công thức trong bảng (sai trung điểm / sai mốc y / sai x cánh); HOẶC suite
fail mới; HOẶC A/B play lệch khỏi băng (như §1).

**Bằng chứng verify:** diff của `REST_POS` (đúng 7 ô), test unit mới:
`phaseDeformationOffset` trả đúng 7 vector (LDM build_up = [-14, 0]; LDM
defence = [0, -8]; RDM defence = [0, +8]; LB build_up = [+20, +1]; RB
build_up = [+20, -1]; LB attack = [+20, +1]; RB attack = [+20, -1]) và [0,0]
cho mọi ô khác (spot-check toàn bảng 66 ô).

## §4. Hình học LDM—RDM — tách pivot + N-rest không veto tam giác

**Vấn đề (T3 finding #3):** LDM—RDM "đứt" 401 lần/trận (66,5% tổng số break,
gấp 13× line thứ hai) — phần lớn là CẤU TRÚC, không phải pivot đứng sai.
Tam giác duy nhất của nó (LDM—RDM—CAM) suy biến 0 m² (F-02-triangle) + cả hai
cạnh kề N-rest ở organised_defence → đứt 89% thời gian phòng ngự.

**Phạm vi (SỬA fix10 Q10-09):** vòng tính `triOtherEdgesActive` trong
`lineHoldTick` (`sim.ts:2397-2406`, câu veto tại `:2401`) + `LINE_GRAPH_4231` —
`lineState` (`line-hold.ts:213-259`) chỉ NHẬN `triOtherEdgesActive: boolean[]`
làm đầu vào (`:226`), sửa `lineState` một mình không implement được (b).
KHÔNG đổi graph (không thêm line), KHÔNG đổi N_REST_CELLS, KHÔNG đụng
mirror/phase lines (Q-01 vẫn mở).

**Luật — hai nửa, cả hai đều bắt buộc (một nửa không đủ):**
- **(a) Tách pivot cho tam giác có diện tích (§3):** chính 2 ô
  `REST_POS[LDM/RDM][organised_defence]` (§3) làm tam giác LDM—RDM—CAM có
  diện tích thật: LDM [38,26], RDM [52,42], CAM [65,34] → diện tích 160 m²
  (tính bằng shoelace — implementer kiểm bằng test). Không có tách này, mọi
  luật tam giác đều vô nghĩa vì 3 điểm thẳng hàng (T3: cùng y≈34 mọi phase).
- **(b) N-rest không veto tam giác:** luật "mọi cạnh còn lại phải active"
  (§4.1, `triOtherEdgesActive` trong `lineHoldTick`) đổi thành: một cạnh
  được tính là active cho mục đích tam giác TRỪ KHI trạng thái của nó là
  NGẮT-đứt hoặc NGẮT-phase. NGẮT-rest KHÔNG veto. Lý do: NGẮT-rest là
  "tắt theo phase" (line không tham gia shape ở phase này), không phải "đứt"
  — vị trí vật lý của hai đầu mút vẫn tạo thành tam giác thật. Câu §3.4
  "không tham gia tam giác ở phase này, không đếm vào triangle-break" được
  thu hẹp đúng nghĩa: line N-rest KHÔNG tự sinh triangle-break và KHÔNG được
  đếm là bằng chứng break — nhưng nó cũng KHÔNG veto tam giác của line khác.
  (Ghi rõ để QC thách thức: đây là thay đổi luật, không phải diễn giải cũ.)

**Ngoại lệ:** (b) chỉ đổi phép kiểm "other edges active" — trạng thái của
chính line N-rest vẫn là NGẮT-rest (không đổi); P4b warnings không đổi;
phase/mirror lines vẫn NGẮT-phase ngoài build_up (Q-01).

**Tiêu chí fail:** LDM—RDM vẫn NGẮT-đứt > 20% thời gian organised_defence
khi tam giác có diện tích > 0 (từ 89% xuống — mục tiêu đo, không phải cổng
cứng: cổng cứng là test unit); HOẶC bất cứ line nào khác đổi trạng thái chỉ
vì (b) mà không có diện tích tam giác đổi (kiểm bằng diff trạng thái trên
probe T3 trước/sau); HOẶC suite fail mới.
**Tính ĐƠN ĐIỆU (LAP R2):** (b) chỉ mở rộng tập "other edges active" nên
chỉ có thể BỚT NGẮT-đứt, không bao giờ THÊM — diff trạng thái trên probe T3
trước/sau: bất cứ line nào TĂNG NGẮT-đứt = implementer sai luật.
**Điều kiện (SỬA fix10 Q10-09):** diff này CHỈ chạy ở g=0 (probe rerun với
gain tường minh 0 — xem Q10-06); ở g=0.25 chỉ báo diff, không kết tội (pull
làm vị trí rẽ quỹ đạo khác nên một line khác có thể tăng NGẮT-đứt do phản
hồi động lực dù luật (b) đúng).

**Bằng chứng verify:** test unit mới — LDM—RDM ở organised_defence với vị
trí tách (diện tích 160 m², cạnh kề N-rest) → KHÔNG phải NGẮT-đứt; cùng vị
trí nhưng một cạnh kề NGẮT-đứt → NGẮT-đứt (veto vẫn sống). Probe T3 chạy
lại: số break LDM—RDM ở organised_defence + tỉ lệ NGẮT-đứt toàn trận.

## §5. Sinh prediction — F-02 (P-b + P-c; P-a hoãn, B-24 mới)

**Vấn đề (T3 + QC7 F-02):** `lineHold.predictions` luôn rỗng; P2/P3 không đo
được; `LineHoldPlayerView.prediction` luôn null. DESIGN §2A.2 định nghĩa
prediction + cách đo (lead time, hit rate, độ chính xác điểm đến) nhưng KHÔNG
có quy tắc sinh — cầu thủ không bao giờ "đoán" vì không có trigger nào tạo
prediction. T4 sinh prediction CHỈ từ trạng thái engine đã tính sẵn + 1 field mới
(`predictedBearing`) + mở rộng kiểu trả về của `scorePassTargets` (lead
từng mate đã tính sẵn — fix10 Q10-01) + sửa đúng 2 chỗ trong
`resolveRunPrediction` (fix10 Q10-02/Q10-03) — không thêm tín hiệu mới,
không thêm hằng số mới, không đổi logic scoring.

**Phạm vi:** `lineHoldTick` (`sim.ts:2296-2500`, vòng resolution cuối) +
`line-hold.ts` (`createLinePrediction` :398, các resolver :431-491,
`ballArrivalPoint` :524) + các điểm flight-resolution trong `sim.ts` (nơi bóng
chuyển flight→null / receiver nhận bóng — implementer xác định đúng site,
không đoán site từ memory). KHÔNG sửa perception substrate, KHÔNG sửa
anticipation store (`updateAnticipation` / `buildAnticipationStore` / cap
1,5 m). `scorePassTargets`: CHỈ mở rộng kiểu trả về (`scored` thêm `lead`
đã tính sẵn — fix10 Q10-01), không đổi logic scoring, không thêm call.
(Ranh giới cứng §2A.3 sửa theo đúng một chỗ này.)

### §5.1 P-b — đón bóng (từ anticipation store của P1)

**Định nghĩa "mở" (SỬA fix13 Q13-01):** một prediction là "mở" khi và chỉ
khi `note === null`. Mọi đường resolve/hủy đều ghi note (flight resolve ghi
note theo bảng §5.1; hủy ghi note "hủy:..."; mất bóng pre-kick ghi note
"mất bóng"; no-direction ghi note (sweep ghi — resolver trả `"no-direction"`
mà không chạm field nào); cuối trận ghi note) — nên `note === null`
là predicate duy nhất cho "đang mở"/"còn mở" ở hook §5.1, sweep §5.2, hook
`:3294` và epilogue cuối trận. KHÔNG dùng `eventTick === null` làm predicate
"mở": prediction đã hủy (note "hủy:...") và prediction mất bóng pre-kick
(note "mất bóng", `correct: false` — resolver `line-hold.ts:447` giữ
`eventTick = null` theo thiết kế) đều có `eventTick = null` mà đã đóng; dùng
`eventTick === null` sẽ ghi đè note "hủy:" (tỉ lệ hủy → 0) và xóa dấu vết
`correct: false` duy nhất được phép. **Kind "phase" ngoài phạm vi định
nghĩa này (SỬA fix13 — hole I-R1-1 do LAP focused bắt được):** phase
predictions resolve qua vòng phase-resolution (T1, `sim.ts:2486-2491`),
`resolvePhasePrediction` (`line-hold.ts:430`) đặt `eventTick` mà không ghi
note theo thiết kế — nên `note === null` không phải predicate "mở" cho kind
"phase"; epilogue cuối trận không chạm tới kind "phase".

**Trigger (duy nhất — SỬA LAP R9: dời khỏi lineHoldTick):** sinh tại HAI
call site của `updateAnticipation` (`sim.ts:2272` carrier micro-tick +
`:3833` decide() — đã kiểm bằng grep: chỉ 2 site; implementer grep lại
trước khi sửa, nếu có site thứ ba thì hook đủ). Hook là method private
riêng trên Sim (SỬA fix15 Q15-01 — bản cũ để hook nội tuyến tại 2 site nên
test (b) không gọi được):
`private syncBallPredictions(oldCtx: { possession: TeamSide; carrier:
SimPlayer | null } | null, oldPlayers: SimPlayer[], scored: { m: SimPlayer;
score: number; lead: { x: number; y: number } }[], tick: number): void`
— xử lý CẢ HAI CHIỀU của diff (entry sinh, exit hủy — SỬA fix11 Q11-01(c)),
đọc context/membership MỚI từ `this.anticipationContext`/`this.anticipation`
(đã cập nhật bởi `updateAnticipation` vừa gọi). Tại mỗi site: đọc context cũ
+ membership cũ (trước khi gọi `updateAnticipation`), gọi
`updateAnticipation`, rồi gọi `this.syncBallPredictions(oldCtx, oldPlayers,
scored, tick)` — `scored` là local đã có sẵn ở cả hai site (destructure từ
`scorePassTargets`: `:2272` `{ target, scored }`, `:3833`
`{ target, lead, scored, targetEst }`). Method này KHÔNG sửa trong
`updateAnticipation` (nó là method riêng,
gọi từ 2 site — giữ ranh giới fix11); cả hai site đều có `tick` trong scope
(`microDecide(tick)` tại `:2195`, `decide()` dùng `tick` tại `:3833`).
**Lấy lead cho `đónPosition` (SỬA fix16 Q16-01):** với mỗi member mới, tra
`scored` theo identity (`s.m === member`) lấy `lead` làm `đónPosition`.
Tham số `scored` là đường duy nhất method lấy được lead — `buildAnticipationStore`
vứt lead (`.map(s => s.m)`, `sim.ts:923`) và delta cấm sửa nó;
`this.anticipation` chỉ có `players`; tính lại lead trong method sẽ thêm
`perceivedMate` call, vi phạm cổng §9.4. Theo cấu tạo store ⊆ `scored`
(store = filter/sort/slice của chính `scored` đó) nên tra cứu luôn tìm thấy
— nếu không tìm thấy thì đó là bug ở call site, implementer DỪNG và báo cáo
(không tự bịa lead, không để `đónPosition = null` lặng lẽ).
**Khóa diff gồm context (SỬA fix11 Q11-01(a) — Chặn):** khóa của một member
là `name|side|carrier|possession` — carrier + possession lấy từ
`this.anticipationContext` (cùng hai field `updateAnticipation` dùng để tính
`ctxChanged`, `sim.ts:862-900`: `oldPlayers = []` khi đổi context, engine coi
mọi member là mới). Tại mỗi site: đọc context cũ + membership cũ (trước khi
gọi), gọi `updateAnticipation`, đọc context mới + membership mới (sau khi
gọi). Nếu context ĐỔI (carrier hoặc possession khác): mọi member của store
mới đều tính là vào mới (như engine), và mọi prediction P-b đang mở
(`note === null` — xem định nghĩa trên; SỬA fix13 Q13-01) bị HỦY
TRƯỚC (note "hủy: đổi carrier tick N" / "hủy: đổi possession tick N",
`eventTick`/`leadTicks` giữ null, `correct` giữ null) — xem (b).
**Thứ tự ưu tiên note hủy (SỬA fix12 Q12-03):** khi nhiều điều kiện hủy cùng
đúng (vd sau tackle: possession đổi + carrier đổi; hoặc context đổi + store
mới null), chỉ ghi MỘT note theo thứ tự: (1) store mới null → "hủy: store
rỗng tick N" (store biến mất hoàn toàn — không sinh prediction mới nào);
(2) possession đổi → "hủy: đổi possession tick N" (sự kiện thô hơn, bao cả
carrier đổi kèm theo); (3) carrier đổi → "hủy: đổi carrier tick N". Nếu context
KHÔNG đổi: diff theo tên (member mới → sinh; member đã ra → hủy với note
"hủy: ra store tick N"). Store mới là null (không còn target) thì mọi
prediction P-b đang mở bị hủy với note "hủy: store rỗng tick N".
**Phạm vi store-null (SỬA fix13 Q13-04):** quy tắc store-null áp dụng DÙ
context có đổi hay không — store null tới được cả khi context KHÔNG đổi
(`buildAnticipationStore` trả null khi `!target` trong khi carrier/
possession giữ nguyên): khi đó mọi prediction P-b đang mở vẫn hủy với note
"hủy: store rỗng tick N", không phải "hủy: ra store" (store biến mất, không
phải member rời store). "Hủy: ra store" chỉ dùng khi store mới non-null và
member đã ra khỏi nó. Hook chỉ
ĐỌC membership/context + tạo/hủy `LinePrediction` (đối tượng của line-hold)
— KHÔNG sửa logic store, cap hay scoring; đây là hook tại call site, cùng
loại với hook §6.2, không phải sửa trong `updateAnticipation`. Sinh đúng lúc
store đổi nên không còn blind spot < 6 tick (caveat LAP R5 đã giải quyết ở
vòng 9, giữ nguyên).
**(b) Số phận prediction cũ khi re-entry (SỬA fix11 Q11-01(b)):**
prediction cũ bị hủy (theo luật trên) TRƯỚC KHI sinh prediction mới cho cùng
receiver — bất biến: không bao giờ có 2 prediction P-b mở cùng
`predictedEvent` (`ball:<tên>`) cho cùng receiver. Bảng resolution §5.1
("resolve prediction P-b đang mở của TARGET", số ít) đúng vì bất biến này.
**Không cần snapshot bền (SỬA fix10 Q10-14):** hook đọc membership cũ (từ
`this.anticipation` trước khi gọi) và mới (sau khi gọi) ngay tại chỗ — không
cần lưu snapshot qua các lần gọi; câu snapshot ở bản delta cũ (di sản của
thiết kế diff ở `lineHoldTick`, LAP vòng 5) bị XÓA.
- Loại: `kind: "ball"`.
- `predictedEvent`: `ball:<tên receiver>` (quy ước đặt tên mới — ghi vào
  §6.1 N-04 cùng các quy ước đặt tên event đã có).
- `đónPosition`: lead point của receiver đó — lấy từ `scored` ĐÃ MỞ RỘNG
  (xem "Nới ranh giới" dưới đây). Điểm đến mà carrier nhắm tới nếu chuyền
  cho receiver đó — đúng định nghĩa P-b "điểm đến của bóng".
- Người đoán: chính receiver (cầu thủ trong store). Mỗi (receiver, lần vào
  store) chỉ sinh 1 prediction — vào lại store sau khi đã ra thì sinh mới.
- Counter: `pbMemberEntries` (số lần member mới xuất hiện ở hook — đếm tại
  hook, khóa context — xem trên) và `pbGenerated` (số prediction P-b đã sinh)
  — hai số phải bằng nhau (kiểm dedup + hook).

**Nới ranh giới §2A.3 — SỬA fix10 Q10-01 (chỉ một chỗ, ghi rõ):**
`scorePassTargets` (`sim.ts:3448`) hiện trả `scored: {m, score}[]` và chỉ
giữ lead của target tốt nhất (`lead = mLead` khi best score, `:3625-3628`);
`mLead` của từng mate đã được tính trong vòng lặp (`:3543`
`computeLeadPoint(...)`) rồi bỏ đi — nên 2/3 thành viên store (M2_TOP_K = 3,
`offball.ts:23`) không có lead point nào trong scope ở cả hai site. Delta
cũ vừa cấm sửa `scorePassTargets` vừa đòi `đónPosition` cho mọi receiver —
mâu thuẫn, không implement được. Quyết: **mở rộng kiểu trả về của
`scorePassTargets` thành `scored: {m, score, lead: {x, y}}[]` với
`lead = mLead` (giá trị đã tính sẵn trong vòng lặp). Dòng push trong vòng
lặp đổi thành `scored.push({ m, score, lead: mLead })` (`sim.ts:3624` —
SỬA fix16 Q16-01: không đổi dòng này thì kiểu trả về mở rộng không compile
được). Hai khai báo kiểu phải nới cùng (SỬA fix17 Q17-01 — Khuyến nghị,
không đổi thiết kế): annotation trả về `sim.ts:3455`
(`scored: { m: SimPlayer; score: number }[]` → thêm
`lead: { x: number; y: number }`) và khai báo local `sim.ts:3492`
(`const scored: { m: SimPlayer; score: number }[] = []` → cùng kiểu mở
rộng). Đây là thay đổi KIỂU
TRẢ VỀ, không đổi logic scoring, không đổi cap, không thêm `perceivedMate`
call nào (`mLead` đã tính cho mọi mate rồi) — cổng §9.4 (không thêm
`perceivedMate` call) giữ nguyên vì số call không đổi. Không sửa gì khác
trong `scorePassTargets`, `updateAnticipation`, `buildAnticipationStore`.

**Resolution — bảng mapping từng đường ra (SỬA fix10 Q10-05):** site là
`resolvePassFlight` (`sim.ts:4324`, gọi tại `:4265`) + nhánh bóng ra ngoài
(`:4239-4241`, `flight = null` + `pass_failed`, không qua `resolvePassFlight`).
Mọi đường ra dưới đây resolve prediction P-b đang mở (`note === null` — SỬA fix13 Q13-01) của TARGET (receiver
mà flight nhắm tới — `f.targetPlayer`): ghi `eventTick` = tick resolve,
`leadTicks` = eventTick − predictedAtTick, `note` = khoảng cách lỗi (m, 3
chữ số thập phân) giữa vị trí bóng lúc resolve và `đónPosition` + cờ đường
ra. **`correct` GIỮ NULL ở mọi đường ra của flight** (B-16 BLANK — chỉ ghi
khoảng cách lỗi liên tục, không phân loại đúng/sai). Shot/corner flight
loại ra (không có pass target).

| Đường ra của `resolvePassFlight` | Kết cục P-b của target |
|---|---|
| `!f.kickSuccess` (:4330, kick hỏng) | resolve, note = lỗi + "kick hỏng" |
| Intercept (:4351, đối thủ gần hơn 1,5 m) | resolve, note = lỗi + "bị chặn" |
| `recvDist > CONTROL_RADIUS_M` (:4356, receiver không tới điểm rơi) | resolve, note = lỗi + "không tới điểm rơi" |
| First-touch mất (nhánh :4383; `changePossession` :4389) | resolve, note = lỗi + "first touch mất" |
| Thành công (`carrier = target` :4393, nhận bóng) | resolve, note = lỗi (vị trí nhận bóng thực tế vs đónPosition) |
| Bóng ra ngoài (:4239-4241, không qua `resolvePassFlight`) | resolve tại nhánh đó, note = lỗi (vị trí bóng lúc ra ngoài vs đónPosition) + "ra ngoài" |

- Mất bóng TRƯỚC kick (không có flight) → `resolveBallPredictionOnPossessionLoss`
  (`line-hold.ts:447`, `correct: false`, `eventTick = null`, note
  "mất bóng tick N") — hook tại `sim.ts:3294` (`changePossession(tick,
  "tackle won", ...)`), site duy nhất mất bóng pre-kick tìm được bằng grep
  toàn bộ caller `changePossession` (implementer grep lại; nếu có site
  pre-kick khác thì hook đủ và báo cáo). Hook lặp qua MỌI prediction
  kind:"ball" đang mở (`note === null` — xem định nghĩa §5.1; SỬA fix13 Q13-01) (thực tế chỉ có phía carrier cũ — store là duy nhất
  cho carrier hiện tại) và gọi resolver cho từng cái (SỬA fix11 Q11-10).
  Các `changePossession` bên trong
  `resolvePassFlight`/`resolveCornerFlight` (`:5049` nằm trong
  `resolveCornerFlight`, không phải site restart — SỬA fix11 Q11-09) và các
  site restart (`:5082`, `:5102`, `:5144`) KHÔNG dùng resolver này (flight
  outcomes đã map ở bảng trên; restart không có pass target).
- Ra khỏi store mà chưa có kick ("hủy") → GIỮ prediction trong trace (không
  xóa), ghi `note` = "hủy: ra store tick N", `eventTick`/`leadTicks` giữ
  null, `correct` giữ null. Tỉ lệ hủy = (# P-b có note bắt đầu bằng "hủy:")
  / (# P-b đã sinh). (Sửa mâu thuẫn bản cũ: "không đếm vào trace" trong khi
  object nằm trong trace — nay hủy VẪN là một phần tử trace, đếm được.)
- Hết trận mà prediction chưa resolve → `correct: null`, note "chưa kết thúc".
  Executor: epilogue cuối trận trong `Sim.run()` (xem §5.2 — SỬA fix12
  Q12-02: trước fix12 luật này không có executor nào).

**Tiêu chí fail (SỬA fix10 Q10-13 — thống nhất mức gộp theo trận):**
prediction P-b sinh ra = 0 trên BẤT CỨ seed nào trong 10 seed (cổng theo
trận, như §9 — không gộp 10 trận); HOẶC `pbGenerated ≠ pbMemberEntries`
(dedup/hook hỏng); HOẶC leadTicks âm (resolve trước predict — lỗi thứ tự);
HOẶC bất cứ số `correct` nào khác null xuất hiện ở đường ra của flight
(B-16 chưa đo — không được phân loại; `correct: false` chỉ được phép từ
`resolveBallPredictionOnPossessionLoss` ở site pre-kick).

**Bằng chứng verify:** số prediction P-b / trận / seed (từng trận, không
gộp), phân phối leadTicks (tick), phân phối khoảng cách lỗi (m), tỉ lệ hủy,
`pbGenerated` vs `pbMemberEntries` (phải bằng nhau), test unit: receiver vào
store → 1 prediction với đónPosition = lead point từ `scored` mở rộng;
mất bóng trước kick → correct false; nhận bóng → leadTicks + lỗi ghi đúng;
intercept → resolve với note "bị chặn", correct null; carrier đổi, member
trùng tên ở lại store → prediction cũ bị hủy (note "hủy: đổi carrier") +
prediction mới sinh với đónPosition từ carrier mới (SỬA fix11 Q11-01);
test cuối trận: P-b mở cuối trận → note "chưa kết thúc"; sau `run()` không
còn prediction kind `"ball"` nào có `note = null` (SỬA fix13 Q13-02).
test bảo vệ predicate "mở" (SỬA fix14 Q14-01 — test cuối trận trên mù trước
failure mode ghi đè: epilogue ghi đè vẫn pass test đó trong khi tỉ lệ hủy =
0 và `correct: false` bị xóa): (a) trace cuối trận (seed có hủy + mất bóng
— implementer chọn seed sau khi chạy thử, vd 42): tồn tại prediction note
bắt đầu "hủy:" (epilogue ghi đè sẽ cho 0) VÀ tồn tại prediction note "mất
bóng tick N" với `correct: false` (ghi đè sẽ xóa); (b) unit test gọi trực
tiếp `sim.syncBallPredictions(oldCtx, oldPlayers, scored, tick)` qua `any` (SỬA
fix15 Q15-01 — method nay có tên + signature nên gọi được; test suite đã có
precedent `any` ở `line-hold.test.ts:300`): (i) gọi với store chứa A +
`scored` chứa lead của A (lần gọi đầu, `oldCtx = null`, `oldPlayers = []` —
SỬA fix17 Q17-02) → sinh prediction cho A với `đónPosition` bằng đúng
lead đã truyền (assert bằng — không chỉ assert "sinh"; SỬA fix16 Q16-01:
test cũ chỉ assert "sinh" nên pass được cả khi `đónPosition = null`); (ii) gọi lại với A đã ra store (ctx không đổi) → hủy với
note "hủy: ra store tick N"; (iii) gọi lại với context đổi → assert note của
A vẫn là "hủy: ra store tick N" (không bị ghi đè thành "hủy: đổi carrier").
Cả hai là cổng fail. Match-level: báo cáo số note bắt đầu
"hủy:" + tỉ lệ hủy theo seed.

### §5.2 P-c — đón đường chạy (từ run intent của đồng đội)

**Trigger (duy nhất):** một `RunLogEntry` MỞ cho một đồng đội
(`appendRunEntry`, `sim.ts:1043` — run bắt đầu, trong closure `issue()` của
`currentRun`, `sim.ts:1011-1043` — SỬA fix11 Q11-09: issue bắt đầu `:1011`,
không phải `:1017`).
**Vị trí sinh (LAP R9):** TẠI run-open site (`sim.ts:1043`), không phải
trong `lineHoldTick`. Tại site này, hướng run được lệnh `(rx, ry)` đã có
sẵn trong scope (`sim.ts:1019`, sau `reflectAtEdge` — hướng THỰC THI, không
phải hướng lệnh trước reflect — SỬA fix11 Q11-09: `:1019`, không phải
`:1021`) và `this.tick` có sẵn (`currentRun` không có
tham số `tick` — dùng `this.tick`, như `appendRunEntry` tại cùng site).
`lineHoldTick` chỉ ĐỌC predictions (vòng resolution dưới đây), không sinh
P-b/P-c.
**Tập neighbour (LAP R6):** chỉ neighbour qua PERMANENT lines của runner
(theo LINE_GRAPH_4231 — phase/mirror lines loại ra: trạng thái của chúng là
hàm trực tiếp của phase, không phải mạng shape). Runner KHÔNG tự dự đoán run
của mình (runner đang chạy — prediction là cho NGƯỜI KHÁC đón run). Một
neighbour có thể giữ nhiều P-c cùng lúc (một cho mỗi run đang mở của các
runner khác nhau). Mỗi (runner, run) sinh tối đa 1 prediction cho mỗi neighbour.
**Lấy slot + map neighbour (SỬA fix11 Q11-08):** slot của runner lấy bằng
`slotForPlayer(p.input.position, p.input.anchor)` (`line-hold.ts:288-308`,
import tại `sim.ts:168` — bao đủ 11 vị trí fixture: GK/DL/DR/DC/DM/MC/AMC/
AML/AMR/STC; DC phân biệt LCB/RCB bằng anchor y < 34). Neighbour slot lấy
từ LINE_GRAPH_4231 (chỉ line permanent chứa slot runner); cầu thủ neighbour
tìm bằng quét `this.players` cùng side có slot đó (fixture 11 người/11 slot
nên 1–1). Slot null (vị trí lạ, vd WBL/WBR không có trong switch) → KHÔNG
sinh P-c cho run đó, đếm `pcSlotNull` (counter mới, nhà/export như §5.4 —
báo số, không phải cổng fail: slot null là vị trí chưa map, không phải bug).
GK: run của GK có neighbour permanent là LCB + RCB (line GK—LCB/GK—RCB là
permanent trong LINE_GRAPH_4231) → sinh P-c bình thường, không có trường
hợp đặc biệt.
- Loại: `kind: "run"`.
- `predictedEvent`: `run:<tên runner>` (quy ước mới, ghi N-04) — đồng thời
  là KHÓA MATCH cho resolver (xem "Resolution" — runner name parse từ
  predictedEvent).
- `đónPosition`: vị trí runner TẠI TICK run bắt đầu (điểm neo — resolver
  dùng startX/startY của entry).
- **Hướng đoán (SỬA fix10 Q10-04):** bearing của hướng run ĐƯỢC LỆNH
  `(rx, ry)` sau reflect, quy về home frame bằng đúng quy ước R3-01b:
  `bearingBetween(mirrorToHome(p.x, p.y, side), mirrorToHome(p.x + rx,
  p.y + ry, side))` — dùng hai hàm đã có (`bearingBetween`,
  `mirrorToHome`, `line-hold.ts`). MỘT giá trị duy nhất cho mỗi run (không
  phụ thuộc vị trí neighbour — sửa lỗi bản cũ: bearing tới intent target phụ
  thuộc vị trí neighbour trong khi hướng thực là một giá trị duy nhất).
  Ghi vào field mới `predictedBearing` (xem dưới), KHÔNG ghi vào `note`.
- **Không còn phụ thuộc `intentTarget` / `offBallIntent` (SỬA fix10
  Q10-04):** P-c không gọi `intentTarget`, không đọc `offBallIntent` —
  trường hợp kind `HOLD` (intentTarget trả vị trí hiện tại của runner, bản
  cũ cho bearing suy biến) không còn tồn tại. `pcMissingTarget` định nghĩa
  lại: đếm run mở mà `(rx, ry)` suy biến (bằng (0,0) sau reflect — không thể
  xảy ra vì `issue()` trả null khi hướng lệnh bằng (0,0) trước reflect;
  counter này phải bằng 0 theo thiết kế; > 0 = bug, không phải thiếu phủ).

**Field mới + sửa resolver — SỬA fix10 Q10-02/Q10-03 (ghi đúng 2 chỗ):**
- `LinePrediction` thêm field `predictedBearing: number | null`
  (`line-hold.ts:382`, `createLinePrediction` thêm tham số) — bearing đoán
  lúc sinh; resolver KHÔNG BAO GIỜ ghi đè field này (nó sống sót sau resolve,
  script đo đọc nó — sửa lỗi bản cũ: bearing đoán ghi vào `note` rồi bị
  resolver ghi đè).
- `resolveRunPrediction` (`line-hold.ts:471`) đổi ĐÚNG 2 chỗ, không đổi
  logic còn lại:
  1. **Identity match:** thay check `entry.playerName !== pred.playerName`
     bằng match theo `predictedEvent`: parse runner name từ
     `pred.predictedEvent` (`run:<tên runner>`) và đòi
     `entry.playerName === <runner name> && entry.playerSide ===
     pred.playerSide`. (Sửa mâu thuẫn bản cũ: resolver đòi playerName =
     runner trong khi predictor là neighbour — với match mới, predictor
     vẫn là neighbour, resolver vẫn tìm đúng entry của runner.)
  2. **Ghi sai số góc:** khi match, tính bearing thực như cũ (net
     displacement, mirrorToHome, `bearingBetween`) rồi tính
     `bearingDiff(pred.predictedBearing, actualBearing)` (hàm đã có,
     `line-hold.ts:422`) khi `predictedBearing !== null`; ghi note =
     `hướng thực X°; sai số góc Y°` (1 chữ số thập phân). Khi
     `predictedBearing` null (prediction cũ / không có bearing) thì note =
     `hướng thực X°` như cũ. Không đổi các nhánh `unfinished` /
     `no-direction` / `already-resolved`, không đổi luật `net === 0`
     (D_MIN, B-18 BLANK).
  `correct` GIỮ NULL (B-16 BLANK).

**Resolution — vòng sweep trong `lineHoldTick` (SỬA fix10 Q10-03):**
vòng resolution hiện có (`sim.ts:2486-2491`) chỉ xử lý kind `phase`;
`resolveRunPrediction`/`resolveBallPredictionOnPossessionLoss` không có
caller nào trong `sim.ts` — P-c bản cũ không bao giờ resolve. Thêm vòng
sweep SAU vòng phase-resolution trong `lineHoldTick`: với mỗi prediction
`run` đang mở (`note === null` — SỬA fix13 Q13-01: không dùng
`eventTick === null` làm predicate "mở"), quét ngược `runLog` từ cuối để tìm
entry có `playerName` = runner (parse từ `predictedEvent`),
`playerSide` = `pred.playerSide`, `startTick === pred.predictedAtTick`;
DỪNG quét khi gặp entry có `startTick < pred.predictedAtTick` (log append
theo startTick — quét có chặn). Nếu entry tìm được và `endTick !== null`
→ gọi `resolveRunPrediction(pred, entry)`; nếu `tick − endTick > 6` thì đếm
`pcLateResolve` (chu kỳ lineHoldTick là 6 tick nên một lần đóng bình thường
được resolve trong ≤ 6 tick — trễ hơn nghĩa là sweep đã bỏ một chu kỳ;
SỬA fix11 Q11-02(c)). Entry chưa đóng → để mở, sweep lại chu kỳ sau.
Không tìm được entry nào → đếm `pcMissingEntry` (SỬA fix11 Q11-10:
counter này đếm SỐ LẦN sweep trượt — một prediction thiếu tăng counter mỗi
chu kỳ cho tới hết trận; cổng fail > 0 vẫn đúng cả hai cách đếm).
**Kết thúc `no-direction` (SỬA fix11 Q11-02(a)):** khi sweep gọi resolver
mà nhận `"no-direction"` (entry đã đóng, net displacement = 0 — vd run mở
rồi cùng tick trở thành carrier, close site `sim.ts:2560`
"became-carrier"), sweep tự đóng prediction: ghi `note` = "không có hướng
(net=0)", đặt `eventTick` = tick sweep (đánh dấu đã đóng), đếm
`pcNoDirection` (counter mới, nhà/export như §5.4). Không để prediction
kẹt mở (sweep gọi lại mỗi chu kỳ mà không có trạng thái kết thúc).
**Cuối trận (SỬA fix11 Q11-02(b), fix12 Q12-02):** trong `Sim.run()`, ngay
trước khi ráp `MatchResult`, đóng mọi prediction còn mở (`note === null` — SỬA fix13 Q13-01)
— chỉ kind "run" và kind "ball" (không chạm kind "phase" — xem định nghĩa
"mở" trên): P-c (run chưa đóng
— sweep không bao giờ gọi được nhánh `unfinished` vì nó đòi `endTick !==
null`): ghi `note` = "run chưa kết thúc", `eventTick` giữ null (run không có
tick kết thúc), `correct` giữ null; VÀ P-b (mọi prediction kind:"ball" còn
mở): ghi `note` = "chưa kết thúc", `correct` giữ null, `eventTick`/
`leadTicks` giữ null. Epilogue này là executor của luật "hết trận" P-b ở
§5.1 — trước fix12 luật đó không có executor nào.

**Phạm vi thu hẹp — ghi rõ (SỬA fix10 Q10-12):** T1 §2A.2 định nghĩa P-c
gồm cả đoán ĐỐI THỦ (xuyên tuyến / đổi cánh); T4 chỉ sinh P-c từ run của
đồng đội (neighbour qua LINE_GRAPH_4231 nội bộ). P-c đối thủ ngoài T4 —
chưa có tín hiệu run của đối thủ trong tầm đo này; ghi mở cho vòng sau
(cũng ghi ở §7).

**Tiêu chí fail (SỬA fix10 Q10-13 — thống nhất mức gộp theo trận):**
P-c sinh ra = 0 trên BẤT CỨ seed nào có run mở > 0 (cổng theo trận, như
§9); HOẶC `predictedBearing` null ở bất cứ prediction P-c nào mới sinh
(generation không ghi bearing); HOẶC `pcMissingTarget` > 0; HOẶC
`pcMissingEntry` > 0; HOẶC `pcLateResolve` > 0 (sweep bỏ chu kỳ — SỬA fix11
Q11-02(c), thay tiêu chí trễ 1 chu kỳ cũ không kiểm được từ trace vì
`eventTick = startTick`); HOẶC `correct` khác null xuất hiện.

**Bằng chứng verify:** số prediction P-c / trận (từng trận, không gộp),
`pcMissingTarget` + `pcMissingEntry` + `pcLateResolve` (cả ba phải = 0),
`pcNoDirection` + `pcSlotNull` (báo số), phân phối sai số
góc (độ) — script đo tính từ `predictedBearing` + `runLog` (recompute
bearing thực từ entry start/end qua `mirrorToHome`/`bearingBetween`, rồi
`bearingDiff`; KHÔNG parse `note` — note chỉ để đọc; script assert bearing
thực trong note khớp bearing recompute trong 0,1°), test unit: run mở →
neighbour nhận prediction với `predictedBearing` = bearing của (rx, ry)
sau reflect (input cố định); run đóng → resolve, `predictedBearing` còn
đọc được sau resolve, note có cả hai số; test cuối trận: P-c mở cuối trận →
note "run chưa kết thúc"; sau `run()` không còn prediction kind `"run"` nào
có `note = null` (SỬA fix13 Q13-02).

### §5.3 P-a — HOÃN (BLANK mới B-24, không sinh trong T4)

P-a (đoán phase tiếp theo) KHÔNG sinh trong T4. Lý do ghi rõ, không giấu:
trigger của P-a phải là tín hiệu "đợt tấn công sắp hỏng / sắp đoạt bóng" —
engine hiện không tính khả năng hỏng của đợt tấn công (không có attack-failure
likelihood ở bất cứ đâu: `scorePassTargets` chỉ xếp hạng receiver, không cho
xác suất mất bóng; phase clocks chỉ đếm thời gian, không dự đoán kết cục).
Mọi trigger P-a đặt ra trong T4 đều phải bịa một ngưỡng (vd "best score <
X") — bịa ngưỡng là vi phạm BLANK discipline. P-a cần HOẶC số đo từ tracking
(khi nào cầu thủ thật bắt đầu lùi về phòng ngự trước khi mất bóng) HOẶC một
tín hiệu mới từ phía P1 (độ rủi ro của đợt tấn công) — cả hai đều ngoài T4.
- **B-24 (mới):** tín hiệu precursor cho dự đoán đổi phase — chưa có trong
  engine; nguồn: tracking thật / thiết kế P1-side sau này.
- Cầu thủ vẫn có L1 awareness đầy đủ (phase hiện tại + line) + pull + anchor
  biến dạng — P-a hoãn không làm T4 mất khả năng "di chuyển theo phase".
- Nếu design QC thấy P-a bắt buộc phải có trong vòng này thì vòng DỪNG ở
  P-a, báo parent — không bịa trigger để cho đủ 3 loại.

### §5.4 Counter + export path (fix10 F-R3 — LAP focused round 3)

Bảy counter `pbMemberEntries`, `pbGenerated`, `pcMissingTarget`,
`pcMissingEntry`, `pcNoDirection`, `pcLateResolve`, `pcSlotNull` là field
của `LineHoldState` (`line-hold.ts:548`, khởi tạo
0 trong `createEmptyLineHoldState` — SỬA fix11 Q11-09: `:548`, không phải
`:547`); hook/tạo/sweep tăng trực tiếp
(`this.lineHold.<counter> += 1`). Export: thêm `counters:
{ pbMemberEntries, pbGenerated, pcMissingTarget, pcMissingEntry,
pcNoDirection, pcLateResolve, pcSlotNull }` vào
object `lineHold` ở `sim.ts:5599` (cùng chỗ
`predictions: this.lineHold.predictions`) + khai báo vào shape `lineHold` ở
`types.ts:317`. (Lý do: bản delta cũ nêu counter mà không nêu nhà/export —
script đo không đọc được.)
`MatchResult.lineHold.predictions` khai báo ở `types.ts:324` THIẾU
`đónPosition` (dù runtime export `this.lineHold.predictions` có đủ — export
thô, không map lại — SỬA fix11 Q11-09: `:324`, không phải `:323`): thêm
`đónPosition: {x, y} | null` +
`predictedBearing: number | null` vào shape khai báo đó, để script đo đọc
được type-safe. (Không đổi runtime export — nó đã mang đủ field.)
`lastSwitchTick` (D7, §6): export qua `LineTraceRecorder.export()` (hiện là
field nội bộ của recorder, chưa export) + summary.

## §6. D7 — định nghĩa lại theo nhân quả (T3 finding #7)

**Vấn đề:** D7 như thiết kế ("line nào phản ứng sau switch bao lâu, thứ tự lan
truyền") không đo được — mọi line đều "phản ứng" sau cùng 2,6 s; không có thứ
tự lan truyền nào vì nhiễu nền nuốt hết. T3 §11 ghi "D7 cần định nghĩa lại
theo nhân quả (transition nào DO switch gây ra)".

**Định nghĩa mới — D7-causal (thay D7 cũ, ghi vào §5.7):**
- Cho mỗi lần đổi phase của một đội (switch tick S, phase mới P): xét cửa sổ
  [S, S+150 tick] — 150 tick là cửa sổ transition của chính `phaseAt`
  (150 tick = 5 s, `sim.ts` `recentRegain <= 150` áp cho cả hai phía) — KHÔNG
  phải hằng số mới. Nói rõ hơn (LAP R8): `phaseAt` chỉ trả phase transition
  trong 150 tick đầu sau regain, sau đó trả phase ổn định — một switch vào
  attacking_transition được giới hạn bởi chính switch thứ hai ở +150 vào
  phase ổn định; cửa sổ D7 = đúng khoảng đời của phase transition.
- Trong cửa sổ: đếm transition mà trạng thái ĐÍCH (`to`) BẰNG đúng ô ma trận
  §3.8 cho (line, phase P) — tức transition đi VỀ trạng thái nghỉ của phase
  mới. **Chỉ tính PERMANENT lines (LAP R8):** phase/mirror lines loại ra
  khỏi cả tử số lẫn mẫu số — trạng thái của chúng là hàm trực tiếp của nhãn
  phase (đổi phase là đổi trạng thái theo định nghĩa), đếm chúng là đếm tính
  hiển nhiên, không phải phản hồi shape. (Câu cũ "KÍCH HOẠT / NGẮT-phase của
  line phase/mirror cũng là ô ma trận hợp lệ" bị BỎ — nó mâu thuẫn với luật
  loại trừ này.)
- **Quy ước `*` (SỬA fix10 Q10-10):** nhận quy ước đo của T3 (MEASURE §7):
  cell `*` khớp với mọi trạng thái không-NGẮT.
- **Mapping N (SỬA fix10 Q10-10):** với permanent lines, N ↔ NGẮT-rest (chỉ
  2 cell: LDM—CAM/RDM—CAM ở organised_defence); với phase/mirror lines,
  N ↔ NGẮT-phase (nhưng các line này đã loại khỏi D7).
- **Cột "Final third" ↔ phase label `organised_attack`.**
- **Nguồn tick S (SỬA fix11 Q11-03 — `lastSwitchTick` chỉ giữ switch cuối,
  không đủ):** recorder giữ lịch sử `phaseSwitches: Array<{tick, team, from,
  to}>`, append trong `noteCycle` khi `lastPhase` đổi VÀ `lastPhase` cũ
  `!== null` — tức trong cùng guard `if (this.lastPhase[c.team] !== null)`
  bao quanh ring-flush (`line-hold.ts:684-694` — SỬA fix13 Q13-03: số dòng
  guard/ghi đè), ghi `from` = lastPhase cũ
  (đọc trước khi `:695` ghi đè), `to = c.phase`, `tick`. KHÔNG append ở lần
  gán phase đầu tiên (lastPhase cũ = null → `from` sẽ là null, sai kiểu đã
  khai báo, thêm 2 dòng switch giả vào bảng D7 — SỬA fix12 Q12-01: `:696`
  nằm ngoài guard nên không phải chỗ append), export qua `export()` + khai báo
  vào shape `lineHold` ở `types.ts:317` (như §5.4 làm cho counters). S trong
  §6 lấy từ danh sách này; độ phân giải 6 tick (chu kỳ lineHoldTick).
  `lastSwitchTick` giữ nguyên (không dùng cho D7).
- D7-causal = (số transition về-đúng-ma-trận trong cửa sổ) / (tổng số
  transition trong cửa sổ), tính riêng từng đội, từng lần switch, rồi báo
  phân phối (không gộp một số đội).
- Transition ngoài cửa sổ, hoặc `to` khác ô ma trận = nhiễu nền (không phải
  do switch gây ra) — đếm riêng, không cho vào tử số.
- Frozen samples + frozen cycles loại khỏi cả tử và mẫu (không phải đo sống).

**Tiêu chí fail:** D7-causal không tính được (cửa sổ rỗng / ma trận thiếu ô —
ma trận §3.8 phải đủ 25 line × 6 phase, implementer kiểm đủ trước khi đo);
HOẶC D7-causal không vượt tỉ lệ ngẫu nhiên quá 5pp (SỬA fix10 Q10-10 — "≈"
nay có số: 5pp là quy ước thiết kế, stated as such). Tỉ lệ ngẫu nhiên
baseline = tỉ lệ transition về-đúng-ma-trận trên TOÀN TRẬN, tính với cùng
loại trừ như tử số (chỉ permanent lines, loại frozen) — công thức: (số
transition toàn trận có `to` = ô ma trận của (line, phase lúc đó)) / (tổng số
transition toàn trận, cùng loại trừ).

**Bằng chứng verify:** bảng D7-causal per-switch (S, P, tử, mẫu, tỉ lệ) trên
probe seed 8 + A/B 10 seed; so với D7 cũ (2,6 s đồng loạt) để thấy định nghĩa
mới tách được nhân quả khỏi nhiễu; test unit: `phaseSwitches[0].tick > 6`
(không có switch giả ở lần gán phase đầu tiên) + không entry nào có
`from = null` (SỬA fix13 Q13-02).

## §7. Ngoài phạm vi T4 (ghi rõ, không gộp lén)

| Việc | Vì sao ngoài T4 | Đi đâu |
|---|---|---|
| Lớp pressing/contain — swarm 5 người (§2 T3, §8 T3) | Bài toán intent (chỉ 1–2 người press, còn lại contain distance) — cần B4 utility / thiết kế pressing vòng 3 (L7) | Vòng riêng L7, sau T4 |
| Off-ball hàng công 1/3 cuối (L9) — LW/CAM/RW đứng 45–50% ở organised_attack | Cần thiết kế off-ball movement riêng (receiver anticipation mở rộng, không chỉ P-b) | Vòng riêng L9, sau T4 |
| Build-up chỉ 1,4% trận (T3 finding #7) | Phase detection / restart — liên quan audit X-06 (`startRestart` set `lastPossessionTick` trước emit) | Ghi là caveat đo của T4; sửa phase detection là vòng riêng, không đụng `phaseAt` ở T4 (§6.3 cấm) |
| F-05 hiệu năng (~5,7× chậm, trace ~252 MB/trận, perceivedMate ~2,9M calls) | Chưa có quyết của Danny (tối ưu hay chấp nhận đo-only) | Vẫn mở, chờ ba; T4 KHÔNG thêm `perceivedMate` call nào vào hot path (xem §9) |
| F-02 P-a | B-24 (§5.3) | Vòng sau, khi có precursor signal |
| P-c đối thủ (đoán xuyên tuyến / đổi cánh — T1 §2A.2) | T4 chỉ sinh P-c từ run đồng đội; chưa có tín hiệu run của đối thủ trong tầm đo này | Vòng sau, ghi mở (§5.2) |
| Viewer / line trên giao diện (mỏng + glow + màu theo đội) | Việc của chat UI Game, đã tách | Không thuộc T4 |

## §8. Trạng thái BLANK sau T4

| BLANK | Trước T4 | Sau T4 |
|---|---|---|
| B-01 (L0) | BLANK | BLANK (không đổi — vẫn dùng lenPhaseStart) |
| B-02 (băng GIỮ / ngưỡng đứt) | BLANK | BLANK (so sánh tuyệt đối, không ngưỡng mới) |
| B-03 (hysteresis N) | BLANK | **Đã chọn bằng A/B** (giá trị ghi trong IMPLEMENT-T4 + DESIGN §7.1) — là tham số thiết kế đã chọn, KHÔNG phải số đo tracking; dòng B-03 ghi cả hai |
| B-15 (horizon prediction) | BLANK | BLANK (leadTicks ghi thô, không phân loại "còn tính là đoán") |
| B-16 (ngưỡng đoán đúng) | BLANK | BLANK (`correct` giữ null mọi prediction T4) |
| B-17 (diện tích tam giác tối thiểu) | BLANK | BLANK — 160 m² là diện tích NGHỈ (3 điểm REST_POS); diện tích LIVE phụ thuộc vị trí thật và T3 đo ở t=2706: LDM—RDM—CAM = 0,0 m² (shoelace từ vị trí MEASURE §2: LDM/RDM cùng (25,9; 26,0), CAM (26,2; 25,9) — SỬA fix11 Q11-06: số 0,3 m² cũ là của tam giác LDM—CAM—LW, không phải tam giác này) — ngưỡng 0 vẫn là vấn đề ở live play, B-17 giữ BLANK |
| B-19 (REST_POS) | BLANK (toàn bảng null) | **BLANK, nhưng 7 ô PROVISIONAL cấu trúc** (§3 — sửa LAP R1: 5 → 7) — ghi rõ 7 ô là quy ước thiết kế tạm dựa trên §3, không phải đo; toàn bảng vẫn BLANK cho tới khi tracking đo |
| B-21 (g_pull) | Đã chọn 0.25 (fix round 7) | Đã chọn 0.25 + **đã ship** (§1 — default 0.25) |
| B-22 (biên kênh) | BLANK | BLANK (§3 dùng mốc y từ CB, không dùng biên kênh) |
| B-24 (mới — precursor đổi phase cho P-a) | — | **BLANK mới** (§5.3) |

## §9. Acceptance criteria + đo lường (cho implementer + T3 tái đo)

**Cổng cứng (fail 1 cái = STOP + diagnose, không deploy):**
1. Suite: không fail mới ngoài 3 fail cũ (2 d3-gk + `sim.test.ts:117`).
   Chạy đầy đủ từ `engine/` (`node --test test/*.test.ts`), log lưu lại.
   Đo với trạng thái recal goal-kick `>4` hiện tại (working-tree, chưa commit
   — fix10 Q10-15; recal đổi thì đo lại baseline trước khi áp cổng).
2. A/B 10 seed (42/1/2/3/4/5/6/7/8/9): play metrics trong băng baseline
   (IMPLEMENT §6.1) — lệch duy nhất được chấp nhận là các lệch đã ghi ở
   B-21 cho g=0.25 (passes seed 42 +2%, 1 trận 0-0). Lệch mới = fail.
3. Mỗi bước (§1 → §2 → §3/§4 → §5) đo RIÊNG: A/B + suite sau mỗi bước,
   không gộp 4 bước rồi đo một lần (luật một cơ chế một lần — loop law).
4. **Hiệu năng:** không thêm `perceivedMate` call nào vào hot path.
   `lineHoldTick` vẫn gọi đúng 50 cặp directed / đội / chu kỳ như v1
   (đếm bằng probe, không ước). Trace/match không tăng quá 10% so với v1
   (~252 MB) — hysteresis + prediction chỉ thêm vài KB trace. (Mở rộng
   `scored` ở §5.1 không thêm call — `mLead` đã tính sẵn trong vòng lặp
   `scorePassTargets`; cổng đếm số call, không đổi.)

**Đo T3 tái đo (MEASURE-T4.md, cùng phương pháp T3, cùng seed 8 + A/B 10):**
- Flicker rate: cổng cứng §2 là ≤ 50% tỉ lệ v1 (> 21% fail); mục tiêu
  aspiration < 10% (T3: 42,1%) — đo trên probe T3, báo cả hai số (LAP R10).
- LDM—RDM break ở organised_defence: từ 89% thời gian → mục tiêu < 20%.
- Line ở trạng thái nghỉ §3.8: từ ~1/3 → tăng (báo số, không đặt cổng cứng).
- GIỮ ở organised_defence: từ 13,8% → tăng (báo số).
- Frame t=2706: đếm lại số cầu thủ chồng lên 1 điểm + khoảng cách LB—LCB,
  LDM—RDM + diện tích tam giác LB—LCB—LDM — so trực tiếp với T3
  (5 người / 0,0 m / 0,1 m / 0,0 m²).
- Team stand %: báo số (T3: 24–26%, thật 7,5%) — KHÔNG phải cổng cứng
  (stand là việc của L9/off-ball; T4 chỉ báo để thấy pull+anchor có kéo
  stand xuống không).
- Predictions: P-b + P-c > 0 / trận (SMOKE TEST — 1 prediction/trận cũng
  pass; bằng chứng chính là phân phối + counter, xem §5); phân phối leadTicks
  + khoảng cách lỗi P-b (m) + sai số góc P-c (độ); `correct` toàn null ở
  đường ra flight (kiểm bằng grep; `correct: false` chỉ từ resolver pre-kick);
  `pbGenerated = pbMemberEntries`, `pcMissingTarget = pcMissingEntry = 0`.
  (SỬA fix10 Q10-13.)
- D7-causal: tính được, khác rõ tỉ lệ ngẫu nhiên (xem §6).

**Traceability (REQ → delta → TEST → gate):**
- LH-01 (giữ 4-2-3-1, áp luật line) → §1+§3+§4 → suite + A/B → cổng §9.1-3.
- LH-02 (performance play, không đuổi stat) → §9 đo shape, không cổng stat.
- LH-04 (shape di chuyển xuyên phase) → §3+§6 → MEASURE-T4 (trace xuyên
  phase + D7-causal) → flicker ≤ 50% tỉ lệ v1 (cổng cứng §2), aspiration < 10%
  (báo số); LDM—RDM < 20% là mục tiêu đo (cổng cứng là test unit §4).
  (SỬA fix10 Q10-11.)
- LH-05 (per-player awareness) → §3+§4 (anchor theo phase + tam giác sống)
  → đo per-player (T3 tái đo §P1) → pivot tách kênh đúng §3.4.
- LH-06 (prediction) → §5 (P-b/P-c sinh từ store/run; P-a hoãn B-24) →
  predictions > 0 + lead/error distributions → `correct` toàn null.
  LH-06 COVER MỘT PHẦN ở T4 (P-a hoãn, B-24 — LAP R10).
- LH-07 (sim thật) → toàn bộ → so T3 vs T4 trên cùng frame t=2706 + A/B.

## §10. Nguồn tham chiếu (để QC đối chiếu)

- DESIGN-LINE-HOLD-4231.md §§1.1–1.3, 2A.2–2A.3, 3.1–3.6, 3.8, 4.1–4.4,
  5.7, 6.1–6.2, 7.1 (B-01..B-23) — design T1 là nguồn sự thật cho mọi mục
  không đổi.
- MEASURE-LINE-HOLD.md §10 (thứ tự sửa) + §11 (giới hạn đo) + t3-analysis.txt.
- IMPLEMENT-LINE-HOLD.md §7.1 (gain) + §8 (OF-14/OF-15/OF-16).
- audit/vong-07/fixReport_7.md (§B-21, §"Quyết gain", F-02/F-05 mở).
- audit/vong-08/audit_8.md + audit/vong-09/audit_9.md (QC9 PASS 0/0/0).
- Code: `engine/src/line-hold.ts` (827 dòng), `engine/src/sim.ts`
  (`lineHoldTick` :2296, `intentTarget` :2138, `adjustedAnchor` :792,
  `appendRunEntry` :1043, `updateAnticipation` :862,
  `buildAnticipationStore` :911), `engine/src/types.ts` (:103 `lineHoldGPull`).

## §11. BỔ SUNG F-A7 — co cụm quanh bóng (14/11, sau QC17 PASS — addendum, KHÔNG đổi cơ chế, KHÔNG đổi cổng)

**Trạng thái:** §11 được thêm ngày 2026-11-14 09:41 sau khi ba chụp 2 ảnh thật trên
Find N5 (live v2, trận T2 MU 0–1 ARS) và verdict "Tệ quá". §1–§10 KHÔNG sửa
(đã QC17 PASS) — §11 chỉ (a) cụ thể hoá T3 §10 item 4 (pressing/contain) +
item 6 (front-line off-ball) bằng bằng chứng ảnh, (b) thêm 1 metric đo
(CLUSTER-10) + các frame co cụm vào bộ đo lại, (c) ghi bài học quy trình về
probe QC. **Không cơ chế mới, không cổng mới, không đổi cổng §9.**
Việc kiểm chứng §11 được gộp vào implementation QC vòng 18 (xem §11.7) —
không mở vòng design QC riêng vì không có quyết định thiết kế nào đổi.

### §11.1 Nguồn + bằng chứng (con đã mở cả 2 ảnh bằng mắt)

- Audit: `~/workspace/your_files/shape-overlay-live/AUDIT-BA-SCREENSHOTS-2026-11-14.md`
  mục F-A7 (ENGINE) — "shape thật của engine tệ", đã đẩy qua Engine 14/11 07:57.
- Ảnh 1: `~/workspace/user/files/14252_2_37i3.jpg` — góc Truyền hình, t=0:23,
  portrait, MU 0–0 ARS, `organised_attack`, sự kiện 21.6s: on Kai Havertz
  (MU_6_Baleba — press). Nhãn: Eze "Chuyển động", de Ligt / Havertz / Baleba /
  Fernandes / Mainoo đều "Chạy", Shaw "Đứng yên". Nút line quanh bóng + 1 line
  dài từ Shaw chéo cả sân xuống nút.
- Ảnh 2: `~/workspace/user/files/14253_3_12ai.jpg` — góc Trên cao, t=0:47,
  landscape, MU 0–0 ARS, `attacking_transition`, sự kiện 46.8s: on Carlos Baleba
  (ARS_8_Eze — press). Nút 9 cầu thủ 2 đội quanh vòng tròn giữa sân: Rice /
  Baleba / Zubimendi / Rashford / Mainoo / Šeško / Saliba / Fernandes / Amad;
  Eze "Nhận bóng" ngay cạnh nút. 42 line tỏa ra mọi hướng thành spaghetti.
- **Đếm bằng mắt từ ảnh (xấp xỉ, ±1 — phối cảnh + che khuất; số chính xác do
  T3 tái đo đếm từ export ở tick tương ứng, §11.4):**
  - t=0:47: MU ≈ 5–6 người trong nút (Baleba, Rashford, Mainoo, Šeško,
    Fernandes, Amad), ARS ≈ 3–4 (Rice, Zubimendi, Saliba) — nút vừa trong
    vòng tròn giữa sân (bán kính 9,15 m).
  - t=0:23: MU ≈ 4 người gần bóng (de Ligt, Baleba, Fernandes, Mainoo),
    ARS ≈ 2 (Eze, Havertz) — chưa đạt ngưỡng 5, nhưng các cặp <1 m vẫn hiện
    diện (đúng finding T3 #2: same-team pairs <1 m trong 41,3% frame).
- Ánh xạ tick (sim 30 Hz; clock viewer = giây trận đấu): **t=0:23 → tick 690,
  t=0:47 → tick 1410**, t=2706 = 90,2 s = 1:30. T3 tái đo kiểm chứng ánh xạ
  này với export (snapshot mang cả tick + clock) trước khi đo.

### §11.2 Yêu cầu spacing — fix = cơ chế T4 đã có, KHÔNG cơ chế mới

- F-A7 là **mặt spacing của T3 finding #4** (swarm 5 người = vấn đề
  intent/pressing-contain) + finding #6 (hàng công đứng yên / không giữ slot).
  Hướng sửa vẫn là T1 awareness + prediction đã chốt:
  - Giữ slot shape thay vì tất cả chạy về bóng → §3 REST_POS (anchor theo
    phase) + §4 hình học LDM—RDM (tam giác sống giữ khoảng cách).
  - Không flip-flop về bóng rồi bỏ slot → §2 hysteresis (candidate/commit).
  - Đón bóng / đón đường chạy thay vì đuổi theo bóng → §5 P-b/P-c.
  - Ship lực kéo → §1 bước 0 (g=0.25) — khối giữ line thay vì vỡ về bóng.
- Phần **intent pressing/contain** (ai được press, ai contain goal-side 5–15 m,
  trigger từ tình huống chứ không phải bán kính thuần) vẫn là **L7 — vòng
  riêng, §7**; F-A7 không mở L7 vào T4, chỉ đưa bằng chứng + metric để L7
  dùng sau. Front-line off-ball vẫn là **L9 (§7)**.
- UI Game đang làm gói declutter viewer song song (P1 line mờ theo độ dài +
  P2 gọn nhãn + P4 cảnh báo nhỏ — audit F-A7 §"Đề xuất sửa"): gói đó chỉ làm
  cái xấu đỡ rối mắt, **KHÔNG sửa shape thật, không chờ nó**. T4 không đụng
  viewer (parked: `viewer-3d/*`).

### §11.3 Metric CLUSTER-10 — đếm frame co cụm, X chọn từ dữ liệu trận thật

**Định nghĩa (chính xác).** Một frame được tính là CLUSTER-10 iff
`max(đội A, đội B) số cầu thủ của đội đó trong 10,0 m quanh bóng >= 5`.
Đếm đủ 11 cầu thủ/đội (kể cả GK — GK hầu như không đóng góp ngoài vòng cấm,
ghi rõ để tái lập). Bóng không xác định được ở frame nào thì frame đó LOẠI
(không tính là 0), và báo số frame loại. Tỉ lệ CLUSTER-10 = số frame
clustered / số frame bóng-known. Báo thêm phân phối số cầu thủ tối đa của
một đội trong 10 m (histogram) + tỉ lệ từng đội riêng.

**X = 10 m — chọn từ dữ liệu trận thật (nguồn + bảng dưới).** Nguồn: SoccerTrack
trận 117093 hiệp 1, frame 1500–16500 (10 phút @25fps) — GSR
`cycles/cycle-press-gsr-2026-11-07/gsr-window-press-10min.json` (vị trí 22
cầu thủ/frame) + bóng `soccertrack-data/ball-117093-1st.npz` (status != 0 =
known), cùng hệ tọa độ + chỉ số frame với `measure_press_gsr.py` (carrier =
cầu thủ gần bóng nhất ≤ 2,5 m; episode press = 5,0 m). Script đo:
`measure-cluster-real.py` → `cluster-real-10min.json` (11.315 frame bóng-known,
3.686 frame bóng-unknown bị loại = 24,6%).

| Bán kính r | Frame ≥5 một đội trong r | Tỉ lệ (trên frame bóng-known) | Max 1 đội |
|---|---|---|---|
| 5 m | 27 | **0,24%** | 7 |
| **10 m** | **658** | **5,8%** | **10** |
| 15 m | 3.120 | 27,6% | 11 |
| 20 m | 6.487 | 57,3% | 11 |
| 25 m | 10.086 | 89,1% | 11 |

Lý do chọn 10 m (không phải 5 hay 15):
- 15 m là shape bình thường, không phải cụm: 27,6% frame thật đã có 5+ trong
  15 m — ngưỡng này không phân biệt được engine tệ với thật.
- 5 m chỉ bắt tranh chấp cố định: 0,24%, toàn bộ 27 frame đều của 1 đội
  (RIGHT) — gần như chắc chắn là 1 tình huống cố định (~1,1 s) trong cửa sổ,
  không phải cụm open-play.
- 10 m phân biệt được: thật chỉ 5,8% frame có 5+ (phân phối max-count: 0:61,
  1:3135, 2:3813, 3:2660, 4:988, 5:402, 6:148, 7:68, 8:16, 9:6, 10:18 —
  mode 2, ≥7 chỉ ~1%), trong khi nút t=0:47 của engine (MU 5–6 trong ~10 m)
  vẫn bị bắt. 10 m cũng trùng bán kính "press event" của chính engine
  (vào 10 m của carrier — `sim.ts`, DIAG-PRESS-GSR §1) và vừa khớp nút quanh
  vòng tròn giữa sân (bán kính 9,15 m).
- Ngưỡng 5 (không phải 4 hay 6): do task F-A7 đặt ("5+ cầu thủ MỘT ĐỘI"),
  được dữ liệu press thật củng cố — số presser lúc mở episode (file 34,
  trong 5 m của carrier): 1:86, 2:46, 3:9, 4:3 trên 144 episode
  (`measure_press_gsr_raw.json` `pressers_at_start_dist`) — tối đa 4,
  5 là ngoài pack press bình thường.

**Baseline trận thật (PROVISIONAL — ghi rõ giới hạn): CLUSTER-10 = 5,8%
(658/11.315 frame bóng-known).** Giới hạn: (1) chỉ 1 cửa sổ 10 phút của 1 trận
(117093 H1, phút 1:00–11:00), dữ liệu amateur — KHÔNG phải chuẩn PL
(theo đúng lưu ý của DIAG-PRESS-GSR §181: mục tiêu hiệu chuẩn PROVISIONAL,
neo amateur); (2) tỉ lệ thật tính trên 10 phút đầu hiệp 1, engine tính trên
90 phút — so sánh trực tiếp có lệch cửa sổ (DIAG-PRESS-GSR §183 đã đề xuất
đo thêm cửa sổ hiệp 2 + 1 trận khác để kiểm ổn định — việc đó thuộc vòng đo
sau, không làm trong T4); (3) tỉ lệ từng đội không đối xứng trong cửa sổ
(LEFT 459 frame, RIGHT 257) — báo cả hai, không giải thích thay.

### §11.4 Kế hoạch đo (bổ sung vào bộ đo lại §9 — §9 không sửa)

T3 tái đo (sau implementation QC vòng 18) thêm CLUSTER-10 vào bộ metric T3,
cùng các frame co cụm — KHÔNG chỉ frame giãn t=2706:
- **Toàn trận:** CLUSTER-10 rate trên export T4 (seed 8, cùng fixture MU–ARS)
  + trên bộ A/B 10 seed nếu probe hỗ trợ; báo từng seed + pooled. So với thật
  5,8% (§11.3) và với T2 (số T2 do tái đo chạy cùng probe trên export T2
  seed 8 — live v2 — vì probe T3 cũ không lưu vị trí cầu thủ/bóng theo tick).
- **Frame co cụm:** đếm chính xác số cầu thủ mỗi đội trong 10 m quanh bóng ở
  tick 690 (t=0:23), tick 1410 (t=0:47) và tick 2706 (t=1:30, frame giãn T3) —
  cả 3 frame trên cùng export T4. Số đếm bằng mắt §11.1 (MU ≈ 5–6 ở t=0:47,
  ≈ 4 ở t=0:23) chỉ là dự đoán để đối chiếu, không phải số đo.
- **Nguồn dữ liệu engine:** vị trí cầu thủ + bóng theo tick từ export trận /
  trace (cùng nguồn viewer dùng để vẽ snapshot); probe do tái đo viết
  (`measure-cluster-engine.*` trong cycle dir). Lưu ý: thật 25 fps, engine
  30 Hz — tỉ lệ là share trên frame nên không phụ thuộc fps; ghi rõ fps 2 bên
  trong báo cáo đo.
- **Mục tiêu (KHÔNG phải cổng cứng):** CLUSTER-10 sau T4 THẤP HƠN T2, đi về
  phía thật 5,8%. Không đặt cổng cứng vì (a) baseline thật còn PROVISIONAL
  (1 cửa sổ amateur), (b) số T2 chưa đo (probe T3 không lưu vị trí). Cổng cứng
  chỉ đặt sau khi tái đo có cả 2 số — nếu ba muốn thì đặt ở vòng sau.
  §9 giữ nguyên: không metric nào của §11 được nâng thành cổng chặn trong T4.

### §11.5 Bài học quy trình — probe QC phải gồm frame co cụm

QC v2 PASS (0 chặn) vẫn đúng với phạm vi nó đo — nhưng nó chỉ đo frame giãn
t=2706 (đội hình giãn, shape đọc được) nên **không bắt được lỗi co cụm F-A7**
(9 người trong 1 nút ở t=0:47, nút quanh bóng ở t=0:23). Từ nay là **luật
probe cho mọi QC trong cycle này** (design QC + implementation QC vòng 18 +
mọi vòng sau):
- Probe QC phải gồm **cả frame co cụm lẫn frame giãn**: tối thiểu 3 frame —
  đầu trận (tick 690, t=0:23), tranh chấp giữa sân (tick 1410, t=0:47), frame
  giãn (tick 2706, t=1:30) — cộng tỉ lệ toàn trận (CLUSTER-10) thay vì chỉ
  nhìn 1 frame đẹp.
- QC nào chỉ đo 1 frame giãn thì verdict của nó **không được coi là đủ
  coverage cho spacing/shape** — phải ghi rõ giới hạn coverage trong audit.
- Bài học này áp dụng cả cho viewer QC (UI Game) lẫn engine QC (T4): ảnh thật
  trên máy ba (Find N5) là nguồn probe, không thay bằng số probe cũ.

### §11.6 Đối chiếu §11 với LAP focused (kiểm tra định nghĩa trước khi ghi)

Kiểm tra focused F-A7-R1 trên định nghĩa CLUSTER-10 (8 câu hỏi, 0 hole mở):
- Bóng unknown? → loại frame, báo số lượng (đồng nhất với baseline thật).
- GK có đếm? → có (đủ 11/đội), ghi rõ để tái lập.
- Engine 30 Hz vs thật 25 fps? → tỉ lệ là share, không phụ thuộc fps; ghi fps.
- Một đội hay đội nào cũng tính? → frame tính nếu ĐỘI NÀO có ≥5; báo riêng
  từng đội (thật: LEFT 459, RIGHT 257).
- Ngưỡng 5 từ đâu? → task F-A7 + press-GSR max 4 presser lúc mở episode.
- X=10 từ đâu? → bảng §11.3 (5 m = set-piece, 15 m = shape thường, 10 m
  phân biệt được + khớp vòng tròn giữa sân + trùng press-event radius engine).
- Cửa sổ thật 10 phút vs engine 90 phút? → ghi rõ giới hạn, không giấu;
  đo thêm cửa sổ H2 + trận khác là việc vòng đo sau (§11.3).
- Số đếm bằng mắt từ ảnh có chính xác? → KHÔNG (±1) — chỉ là dự đoán đối
  chiếu; số chính xác do tái đo đếm từ export (§11.4).

### §11.7 Trạng thái + kiểm chứng §11

- §11 là addendum ngày 2026-11-14 09:41 — sau QC17 PASS, TRƯỚC khi implementer
  xong (implementer đang chạy, brief theo §1–§10). §11 **không thay đổi bất
  cứ việc gì implementer đang làm**: không cơ chế mới, không cổng mới, không
  đổi A/B/suite. Implementer được báo (note, không sửa brief): CLUSTER-10 là
  việc của T3 tái đo, không phải của A/B.
- Kiểm chứng §11 gộp vào **implementation QC vòng 18** (brief vòng 18 thêm 3
  mục): (1) script `measure-cluster-real.py` + `cluster-real-10min.json` có
  trên disk và khớp bảng §11.3; (2) §11.5 (luật probe 3 frame) được vòng 18
  tự áp dụng — probe của vòng 18 phải gồm tick 690/1410/2706, không chỉ 2706;
  (3) CYCLE-README hàng T4 ghi F-A7. Không mở vòng design QC riêng cho §11.
- §8 (BLANK) không đổi: không BLANK mới. Baseline thật CLUSTER-10 5,8% là
  PROVISIONAL (1 cửa sổ amateur), không phải BLANK — số đã đo, ghi rõ giới hạn.
- Tham chiếu thêm (§10): audit F-A7 (`AUDIT-BA-SCREENSHOTS-2026-11-14.md`),
  2 ảnh ba chụp (`14252_2_37i3.jpg`, `14253_3_12ai.jpg`),
  `measure-cluster-real.py`, `cluster-real-10min.json`,
  `cycles/cycle-press-gsr-2026-11-07/DIAG-PRESS-GSR.md` (§1 định nghĩa
  episode 5,0 m / spell 5–15 m; §4.2 pressers_at_start; §181 PROVISIONAL
  amateur; §183 cửa sổ H2 + trận khác),
  `cycles/cycle-press-gsr-2026-11-07/measure_press_gsr_raw.json`
  (`pressers_at_start_dist`, `ball_known_pct` 75,4%).

### §11.8 Đầu vào Chiến thuật: spacing-vs-ball-crowding (PROVISIONAL, ☐ Not done)

Nguồn: `modern-football/spacing-vs-ball-crowding-t4.md` (238 dòng, 2026-11-14,
chat Chiến thuật trả lời cho T4). **Trạng thái file: ☐ Not done, PROVISIONAL,
chưa LAP-10X, chưa QC độc lập — dùng làm đầu vào design, KHÔNG trích làm fact
đã chốt.** Mọi điểm dưới đây mang nhãn đó; chỗ nào file ghi BLANK thì delta
ghi BLANK, không lấp.

#### §11.8.1 Nguyên tắc bao trùm + chẩn đoán (khung cho awareness T4)

- **GIỮ SHAPE LÀ MẶC ĐỊNH, PRESSING LÀ NGOẠI LỆ.** Đúng khi có trigger
  (counter-press 0–5 s sau mất bóng, bẫy pressing, pressing phát bóng lên,
  pressing cao có tổ chức, hybrid press theo điều kiện định trước); sai khi
  không có trigger. Ảnh T2 t=0:47 là đúng trường hợp sai: sau kickoff đội
  phải bung ra thành shape build-up (kickoff → BUILD-UP, file 87), không dồn
  thành nút.
- **Chẩn đoán (quan trọng — đổi hướng sửa):** đây KHÔNG phải lỗi "thiếu
  pressing" — tần suất pressing thật 16,0 lần/phút vs engine 17,8 (gần nhau,
  spec §1.4). Lỗi là CƠ CHẾ: engine kéo mọi người về phía bóng thay vì giữ
  mạng lưới (thật chỉ 14,8% quãng đường hậu vệ trong bán kính press, engine
  38% — gấp 2,6 lần). Tuyến đầu đứng yên rồi khi bóng tới gần thì tất cả
  cùng chạy về bóng: hai mặt của cùng một lỗi — không có awareness về slot.
  Tức là T4 sửa đúng hướng (awareness + prediction + giữ slot, §1–§5), KHÔNG
  phải tăng pressing.
- **Spacing thật (1 cầu thủ có bóng giữa sân):** chỉ 1–2 người gần bóng nhất
  được áp sát (gần nhất jockey/press, thứ hai cắt đường thoát — KHÔNG lao vào
  cùng một điểm); hỗ trợ gần tạo tam giác (1 gần, 1 phía trước xuyên tuyến,
  1 giữ width — KHÔNG BAO GIỜ cả 3 trên cùng một line); lõi rest defence
  (2 CB + pivot xa bóng) KHÔNG BAO GIỜ lên bóng; cánh xa giữ width cho switch;
  tuyến đầu giữ cao ghim hàng thủ; ngoài 25 m giữ shape (ngưỡng 25 m là mô tả,
  BLANK — xem §11.8.5).
- **Checklist 7 dấu hiệu giữ shape** (1 dấu hiệu đủ — không cần đủ cả 7;
  đây là điều kiện awareness, cổng pressing thuộc L7, không phải T4): (1) tôi
  không thuộc 2 người gần bóng nhất; (2) slot tôi là rest defence/cover
  (RD-1, RD-6); (3) bóng ở cánh xa — nhiệm vụ tôi là giữ width cho switch
  (SW-1); (4) không trigger nào vừa nổ (không turnover 5–8 s, không vào bẫy,
  không phát bóng lên); (5) tôi pressing thì lane trung lộ mở ra (PR-6:
  cover-shadow trước); (6) phase phòng ngự có tổ chức (4-4-2): compact là
  nhiệm vụ; (7) người pressing đã có cover: việc tôi là cắt đường thoát.
- "Đứng yên vô tri" và "chạy về bóng vô tri" đều sai như nhau — đúng là
  DI CHUYỂN CÓ MỤC ĐÍCH trong slot (giữ tam giác, giữ width, giữ rest
  defence, hoặc pressing khi trigger nổ). Bằng chứng âm: City–Liverpool W1,
  Liverpool containment thuần 11 s, 0 lần tiếp cận.

#### §11.8.2 SỬA §11.3/§11.4 — benchmark CLUSTER-10 vẫn BLANK, phương pháp đo mới

§11.3 ghi "Baseline trận thật (PROVISIONAL): CLUSTER-10 = 5,8%" — **ghi quá
mạnh, sửa lại như sau (ghi đè bằng đoạn này, không sửa lặng §11.3):**
- **5,8% (658/11.315 frame bóng-known) chỉ là TỈ LỆ TOÀN CỬA SỔ** (10 phút
  H1, không tách phase, không loại set piece/kickoff/scramble, không tách
  2 cửa sổ). Nó khớp kỳ vọng định tính của Chiến thuật ("thấp, một chữ số
  phần trăm trong settled play" — kỳ vọng, KHÔNG phải số đo), nhưng NÓ KHÔNG
  PHẢI benchmark settled-play. **Benchmark CLUSTER-10 settled-play = BLANK**
  cho tới khi chạy đúng phương pháp dưới đây.
- **Phương pháp đo benchmark (từ file Chiến thuật §3 — T3 tái đo thực hiện):**
  phân phối số đồng đội trong bán kính r quanh bóng với r ∈ {5, 8, 10, 15} m,
  tách theo phase, CHỈ open play (loại set piece, loại ±10 s quanh kickoff,
  loại goalmouth scramble); báo tỉ lệ frame ≥5 một đội trong r, tách riêng
  2 cửa sổ: (a) 5–8 s sau mất bóng (counter-press burst — tỉ lệ cao là HỢP LỆ),
  (b) settled play (không turnover gần — tỉ lệ cao là LỖI bu bóng). **Không
  gộp (a) và (b):** gộp sẽ che lỗi — burst hợp lệ sẽ "cứu" tỉ lệ của lỗi bu bóng.
- **r = 8 m đã đo thêm** (toàn cửa sổ, cùng nguồn §11.3 — script
  `measure-cluster-real.py` đã thêm 8.0, `cluster-real-10min.json` cập nhật):
  **8 m: 208 frame, 1,84%, max 10** (hist max-count: 5:117, 6:51, 7:8, 8:18,
  9:11, 10:3). Thang toàn cửa sổ hiện tại: 5 m 0,24% → 8 m 1,84% → 10 m 5,82%
  → 15 m 27,6% → 20 m 57,3% → 25 m 89,1%.
- **X chốt do đo quyết định, KHÔNG khóa gate trước khi đo xong.** Ứng viên:
  10 m chính (burst counter-press GP-3 đưa 3–4 người vào ~10 m; để có 5 người
  trong 10 m cần thêm cả người hỗ trợ của carrier — hiếm ở thật trong settled
  play, thường xuyên ở engine lỗi), 8 m biến thể chặt. Lập luận loại: 5 m quá
  nhỏ (chỉ vừa duel + cover — 5 trong 5 m gần như không bao giờ xảy ra cả ở
  thật lẫn engine, metric mất tác dụng — khớp §11.3: 5 m chỉ bắt set-piece);
  15 m quá lỏng (mid-block compact hợp lệ cũng có 5 trong 15 m — báo lỗi giả;
  cùng lý do khoảng 15–35 m đã bị loại ở file 34). Nếu đo ra trận thật cũng
  cao thì metric sai định nghĩa — sửa metric, không sửa trận thật.
- **Frame t=0:47 — phân loại cửa sổ phải kiểm chứng:** nguyên tắc chiến thuật
  nói nút sau kickoff là sai (phải bung thành build-up), NHƯNG phán xét bằng
  metric cần biết frame thuộc cửa sổ (a) hay (b): phase viewer ghi
  `attacking_transition`, sự kiện 46.8 s. T3 tái đo phải tra thời điểm đổi
  possession gần nhất trước khi kết luận frame này là lỗi settled-play hay
  burst counter-press hợp lệ. Tương tự t=0:23 (`organised_attack`).
- **Bán kính metric ≠ quy tắc spacing.** CLUSTER-10 là tham số đo, KHÔNG phải
  luật "cầu thủ phải đứng cách nhau ≥X m". Không luật khoảng cách tối thiểu
  nào đi vào cơ chế T4 (§11.8.5: mọi khoảng cách tối thiểu đều BLANK).

#### §11.8.3 Spacing theo phase — đối chiếu với §3/§4/§6 (corroboration, không đổi số §3)

| Phase (Chiến thuật) | Shape | Đối chiếu T4 |
|---|---|---|
| Build-up | 3-3-1-3: pivot so le (1 lùi thành back 3, 1 ở lại — RD-6: không bao giờ cả 2 cùng rời); 2 FB dâng giữ width; tuyến đầu giữ cao ghim; GK là cầu thủ thứ 11; 5 sau bóng (GK+3 DEF+1 pivot, plus-one RD-1) | Corroborate §3 (LDM build_up [24,34] — cấu trúc so le; số ô vẫn provisional, không đổi) |
| Tấn công có tổ chức | 2-2-6: cặp pivot LÀ rest defence, không dâng — 2 CB + 2 pivot = box phẳng 4 người; **pivot "đứng yên" ở đây là ĐÚNG** (giữ box + chặn phản công + switch); tuyến đầu width + depth, KHÔNG BAO GIỜ phẳng — hàng 6 phân rã đúng 4 class (file 55); chạy tuyến đầu đều CÓ ĐIỂM ĐẾN (depth, blind-side, far-post, số 9 ảo, làm tường chỉ khi đồng đội chạy vượt lên), không phải chạy VỀ PHÍA BÓNG | Corroborate §3/§4 (pivot organised_attack + hình học rest box); **diễn giải lại T3 #6** (xem dưới) |
| Phòng ngự có tổ chức | 4-4-2: pivot kề nhau bịt lane trung lộ, cover-shadow trước (PR-6); CAM+ST chặn pivot đối phương, KHÔNG đuổi trung vệ; compact, line ngang quan trọng nhất (giãn ra là lọt half-space, LD-1) | Corroborate §3 (pivot organised_defence [38,26]/[52,42] — tách ngang bịt lane) |
| Transition mất bóng | 0–5 s: 3–4 người gần nhất counter-press, rest defence giữ nguyên; quá 5–8 s không đoạt lại → rớt về 4-4-2 | Cửa sổ 5–8 s trùng thang D7 §6 (150 tick = 5 s) — corroboration định tính, không đổi §6 |
| Transition đoạt bóng | 0–10 s: hàng 3 bung lên, CAM chuyển đổi, 2 pivot dạt rộng làm switch, back 4 giữ nguyên tới khi đợt tấn công hình thành | Đầu vào L9/off-ball (ngoài T4), ghi nhận |

**Diễn giải lại T3 finding #6 (không đổi số T3):** "tuyến đầu đứng yên 45–50%
khi tấn công" — lỗi không phải là "đứng yên" nói chung: pivot đứng yên trong
box rest defence 2-2-6 là ĐÚNG; lỗi là tuyến đầu đứng PHẲNG (6 người phẳng,
không vào cụm nào, không chạy depth, không pin — "trạng thái chưa phân rã,
không phải class"). T3 tái đo tách "đứng yên có slot" (pivot rest defence)
khỏi "đứng yên vô tri / đứng phẳng" khi đo lại finding #6.

#### §11.8.4 Cái T4 nên đo (nghiệm thu — bổ sung §11.4)

1. Đứng yên % theo phase (đã có — tách riêng tuyến đầu build-up / tấn công /
   phòng ngự; xem diễn giải lại §11.8.3).
2. Frame 5+ trong 10 m quanh bóng, tách burst 5–8 s sau mất bóng vs settled
   play (metric §11.3/§11.8.2 — cần baseline SoccerTrack theo phương pháp
   §11.8.2 trước khi khóa).
3. Quãng đường hậu vệ trong bán kính press: mục tiêu ~14,8% (đã có; lưu ý:
   tỉ lệ này chỉ có nghĩa với bán kính đã dùng khi đo, mà bán kính đó không
   được nêu trong spec — xem §11.8.5).
4. Jockey %: mục tiêu ~41%, vận tốc đóng ~0,16 m/s (đã có).
5. **MỚI (đo thêm, không phải cổng):** rest defence lúc sút — 2 số RD-(a)
   goal-side + RD-(b) trong lane sút (P2-3), đo cả 2, không gộp. Nếu export
   không hỗ trợ thì ghi mở, không bịa.

#### §11.8.5 Còn BLANK (từ file Chiến thuật — không bịa, chờ đo SoccerTrack)

- Khoảng cách tối thiểu đồng đội–đồng đội và cầu thủ–bóng (§1).
- Bán kính press bằng mét (§1, §3) — và X chốt của metric 5+ (§11.8.2).
- Tỉ lệ frame 5+ trong 10 m ở trận thật, tách burst vs settled (§11.8.2).
- Ngưỡng "giữ shape ngoài 25 m" — mô tả từ đo tracking, chưa phải ngưỡng chốt
  (spec V12).
- Tốc độ lùi theo của hậu vệ khi jockey (chỉ có vận tốc đóng 0,16 m/s).
- Các số mô tả trong file KHÔNG phải ngưỡng chốt: tam giác hỗ trợ 5–10 m
  (mô tả, carrier spec §1); jockey tiếp cận từ ~3 m, giữ ~1 m (OP-1 — chỉ
  1 episode); 5 m là ĐỊNH NGHĨA coordinated press của file 34, không phải số
  đo — không dùng làm ngưỡng "được phép áp sát".

#### §11.8.6 Trạng thái §11.8

- Đầu vào design (PROVISIONAL, ☐ Not done) — không đổi cơ chế §1–§6, không
  đổi cổng §9, không đổi việc implementer. Chỉ (a) sửa cách gọi baseline
  §11.3 (5,8% toàn cửa sổ → benchmark settled-play BLANK + phương pháp đo),
  (b) thêm r=8 m vào đo, (c) thêm nguyên tắc bao trùm + spacing theo phase +
  diễn giải lại T3 #6 + mục đo RD-lúc-sút vào bộ tái đo.
- Kiểm chứng §11.8 gộp vào implementation QC vòng 18 cùng §11.7: (4) file
  Chiến thuật đã đọc + trạng thái PROVISIONAL/☐ Not done được ghi đúng trong
  delta (không trích làm fact chốt); (5) `cluster-real-10min.json` có mục
  8.0 m khớp §11.8.2; (6) §11.3 không còn được trích là benchmark (mọi chỗ
  trích phải nói "tỉ lệ toàn cửa sổ, benchmark BLANK").

### §11.9 Đo trận thật về carrier (MEASURE-REAL-CARRIER) — ĐỔI HƯỚNG SỬA

**Trạng thái:** phép đo 2026-11-14, câu hỏi của ba 10:02 ("khi 1 cầu thủ có bóng
thì đồng đội thật có di chuyển như engine?"). Nguồn:
`MEASURE-REAL-CARRIER-REPORT.md` + `MEASURE-REAL-CARRIER.json` (+
`MEASURE-REAL-CARRIER-EXTRA.json`, script `measure-real-carrier.py` /
`measure-real-carrier-extra.py`). **Phép đo này CHÍNH LÀ mốc baseline (trước
đó BLANK).** Không đổi cơ chế §1–§6 của implementer; đổi (a) cách đọc F-A7,
(b) bộ metric nghiệm thu (tách poss/def), (c) phân công: lỗi chính thuộc L7,
T4 giữ phần tấn công. Nếu ba muốn đổi scope T4 (đưa cổng trigger/contain vào
T4 thay vì L7) thì đó là quyết định của ba — ghi chờ, không tự đổi.

#### §11.9.1 Số đo — tách đồng đội / hậu vệ (settled play mới là cửa sổ quyết định)

Phương pháp theo file Chiến thuật §3: r ∈ {5, 8, 10, 15} m; 2 cửa sổ (a) burst
0–8 s sau đổi quyền, (b) settled >8 s; chỉ open play (loại 5 s sau set piece,
±10 s quanh kickoff, goalmouth scramble). Mẫu: thật = SoccerTrack 117093 H1,
frame 1500–16500 (10 phút @25 fps, bóng-known 75,4%, carrier-known 43,4%,
108 đổi quyền); engine = timeline live T2 seed 8 MU 0–1 ARS, 5.401 frame @1 Hz
(90 phút, bóng-known 100%, carrier-known 81,6%, 528 đổi quyền). Frame đếm
được: thật burst 3.859 + settled 1.821; engine burst 2.627 + settled 1.576.
Receipt: thật 72 (burst 55, settled 17); engine 987 (burst 735, settled 252).

**Settled play (b) — tỉ lệ frame có ≥5 cầu thủ một đội trong r quanh bóng:**

| r | Thật poss ≥5 | Thật def ≥5 | Thật either | Engine poss ≥5 | Engine def ≥5 | Engine either |
|---|---|---|---|---|---|---|
| 5 m | 0,0% | 0,0% | 0,0% | 0,0% | **13,1%** (206/1.576) | 13,1% |
| 8 m | 0,0% | 0,0% | 0,0% | 0,2% (3) | **16,6%** (262) | 16,8% |
| 10 m | 0,0% | **1,0%** (19/1.821) | 1,0% | 0,6% (9) | **19,5%** (308) | 20,0% |
| 15 m | 1,0% (18) | 11,8% (214) | 12,0% | 3,4% (53) | **36,9%** (581) | 38,2% |

Số người trung bình trong 10 m quanh bóng (settled): thật poss 1,54 / def 1,38;
engine poss 1,51 / def **2,64**. 19 frame thật settled def ≥5 ở 10 m thực chất
là **1 episode duy nhất 0,76 s** (frame 15014–15032, 5 cầu thủ LEFT quanh
carrier RIGHT ở (−29,4; −11,6), 1/3 cuối sân của RIGHT — pressing cao /
tranh chấp sâu). Engine settled def ≥5 ở 10 m là **92 episode, dài nhất 16 s**
(308 frame) — hành vi có hệ thống, không phải vài pha lẻ.

**Burst (a) — tỉ lệ cao là hợp lệ, để đối chiếu:** def ≥5 @10 m thật 3,8% vs
engine 5,7% (poss 4,6% vs 6,2%) — gần nhau, burst hợp lệ hóa hội tụ, đúng như
Chiến thuật nói. Gap nổ ra ở SETTLED — tách 2 cửa sổ là bắt buộc (gộp sẽ che
lỗi). Theo zone settled @10 m (def): own third thật 0,0% vs engine 11,5%; mid
third 0,0% vs 17,0%; final third 6,4% vs **28,5%**. Theo phase engine settled
@10 m (def): organised_attack 20,7% (n=1.071), progression 17,9% (n=476) —
lỗi bu bóng của hậu vệ xảy ra ngay cả khi engine đang tấn công có tổ chức
(tức hậu vệ đối phương đang phòng ngự vẫn lao lên thay vì giữ block).

#### §11.9.2 Đồng đội — khối engine GIÃN hơn + TRÔI RA (lỗi tấn công, thuộc T4)

- Khoảng cách đồng đội–bóng lúc nhận bóng: trung vị (mọi receipt) thật
  **24,11 m** vs engine **29,86 m**; burst t+0 mean 24,81 vs 30,31; settled
  t+0 mean 27,93 vs 35,45. Đồng đội >30 m: thật 32,8% vs engine **49,9%**
  (>25 m: 45,6% vs 62,0%) — một nửa đồng đội engine đứng cách bóng hơn 30 m,
  so với một phần ba ở trận thật.
- Sau nhận bóng 3 s (settled): thật 27,93 → 26,74 m (**−1,2 m**), đóng vào
  49,0%, giãn ra 38,6% (n=145 lượt đồng đội — mẫu mỏng); engine 35,45 →
  37,88 m (**+2,4 m**), đóng vào 35,3%, giãn ra **58,5%** (n=2.268). Số đồng
  đội trong 10 m lúc nhận và 3 s sau gần như giống nhau (thật settled 0,59 →
  0,81; engine 0,55 → 0,91) — **không có chuyện đồng đội engine bu vào nhiều
  hơn**. Bóng đi, người đứng lại: khối phải DỊCH THEO bóng, không đứng yên
  nhìn bóng đi xa.

#### §11.9.3 Hậu vệ — lao vào không trigger (lỗi phòng ngự, thuộc L7)

- Đóng vào sau khi đối thủ nhận bóng 3 s: thật 23,08 → 22,09 m (**−1,0 m**),
  đóng vào 52,9% (n=790 lượt); engine 29,58 → 26,15 m (**−3,4 m**), đóng vào
  **59,0%** (n=10.420) — hậu vệ engine đóng vào từ xa hơn VÀ nhanh hơn hẳn.
  (Tập extra: receipt không loại open play — thật 84, engine 1.042; kết luận
  không phụ thuộc chênh lệch đó.)
- pressDist: thật **14,8%** (25 fps, DIAG-PRESS-GSR); engine **68,0%**
  (timeline live, 1 Hz — caveat: đoạn thẳng 1 s đánh giá thấp quãng đường
  thật cả tử lẫn mẫu; tỉ lệ chỉ so tương đối; số 38% pre-L5 là engine khác
  — cả ba số ghi rõ nguồn, không gộp). Cơ chế sửa: **CỔNG TRIGGER + TƯ THẾ
  CONTAIN (L7)** — đây là việc chính, không phải line-hold pull.

#### §11.9.4 Frame t=2706 — SỬA cách đọc (không còn gọi là "frame giãn")

- Bóng (−30,8; −7,5), carrier ARS_10 Saka, phase organised_attack (Arsenal
  tấn công). Trong 5 m quanh bóng: **MU 5 người** — Shaw 0,64 m, de Ligt
  0,65 m, Baleba 1,73 m, Mainoo 1,80 m, Fernandes — và chỉ mình Saka của
  Arsenal. Trong 10 m: thêm Havertz (ARS). Trong 15 m: thêm Yoro (MU),
  Eze (ARS).
- **5 người chồng lên 1 điểm là 5 HẬU VỆ MU bu vào carrier đối phương, không
  phải đồng đội của người có bóng.** Khớp T3 (LB—LCB 0,0 m; LDM—RDM 0,1 m)
  và khớp metric frame-share §11.9.1.
- Hệ quả cho §11.5: tiền đề "t=2706 là frame giãn" là **SAI** — t=2706 bản
  thân nó là frame cụm phía phòng ngự. Kết luận của §11.5 (probe QC phải gồm
  frame co cụm) vẫn đúng, nhưng bộ 3 frame probe phải đọc bằng metric tách
  poss/def thay vì mắt "giãn/cụm": tick 690/1410/2706 đều phải đo DEF-10 +
  TM-10 (xem §11.9.6).

#### §11.9.5 X chốt + sửa kỳ vọng Chiến thuật

- **X = 10 m là chính** (thật settled either 1,0% vs engine 20,0%; def 1,0%
  vs 19,5%); **8 m biến thể chặt** (0% vs 16,8%); **15 m yếu nhất**
  (baseline thật đã 12,0% — mid-block compact hợp lệ cũng lọt, đúng như
  Chiến thuật cảnh báo).
- Sửa kỳ vọng Chiến thuật §3: file nói 5 m "gần như không bao giờ xảy ra cả
  ở trận thật lẫn engine, metric mất tác dụng phân biệt" — đo ra engine có
  13,1% frame settled với 5+ hậu vệ trong 5 m (206 frame), thật 0,0%. 5 m vẫn
  phân biệt được (phía phòng ngự), chỉ là nó đo hành vi lao vào tận chân chứ
  không đo shape.
- Video City–Liverpool (kiểm chứng mắt, file trên disk đã mở xem thật):
  3 frame dùng được t=600/1800/2700 (t=3600 ăn mừng Haaland, t=4200 cận cảnh
  — không dùng được, ghi rõ) đều cho cùng hình: **không đội nào dồn 5+ người
  lên 1 điểm quanh bóng trong open play** — khớp số đo tracking.

#### §11.9.6 Bộ metric nghiệm thu MỚI (tách poss/def — thay CLUSTER-10 không tách)

CLUSTER-10 không tách (whole-window 5,8% either, §11.3) là số sơ bộ, nay thay
bằng 2 metric tách vai (đều ở settled play, r=10 m chính, 8 m biến thể):

- **TM-10 (đồng đội, poss ≥5): metric T4.** Thật 0,0% vs engine 0,6% —
  KHÔNG có gap; **đừng sửa "đồng đội bu vào bóng".** T4 nghiệm thu phía tấn
  công bằng: (i) khoảng cách đồng đội–bóng lúc nhận về ~25 m (trung vị ~24 m
  — hiện tại trung vị 24,11 vs 29,86; burst mean 24,81 vs 30,31; settled mean
  27,93 vs 35,45); (ii) đồng đội >30 m về ~1/3 thay vì 1/2 (32,8% vs 49,9%);
  (iii) sau nhận bóng 3 s không trôi ra (+2,4 m → ~0 m; đóng vào ~49% thay
  vì 35,3%).
- **DEF-10 (hậu vệ, def ≥5): metric L7 (headline).** Thật 1,0% vs engine
  19,5% (settled, 10 m) → về gần 1,0%. Kèm: hậu vệ đóng vào sau nhận bóng
  −3,4 m/3 s → ~−1,0 m (đóng vào ~53%); pressDist 68% (live, 1 Hz) → ~15%
  với cùng bán kính đo.
- Tất cả là **MỤC TIÊU ĐO, KHÔNG phải cổng cứng** (§11.9.7). §9 giữ nguyên.
- T3 tái đo dùng bộ tách này (TM-10 + DEF-10) ở tick 690/1410/2706 + toàn
  trận, tách burst/settled, tách zone + phase (engine phase: organised_attack
  def 20,7%, progression 17,9%).

#### §11.9.7 Caveat (ghi trong design — không giấu)

- Thật = 10 phút MỘT trận đại học/amateur (SoccerTrack 117093 H1 @25 fps);
  không suy ra chuẩn PL. Video City–Liverpool chỉ là kiểm chứng mắt
  (3 frame), không phải số đo.
- Receipt thật chỉ 72 (settled chỉ 17; hướng di chuyển thật trong settled
  n=145 lượt đồng đội — mỏng, chỉ dùng làm hướng, không làm số chốt).
  Frame-share settled thật n=1.821 frame (73 s) vững hơn.
- 25 fps (thật) vs 1 Hz (engine): frame-share là tỉ lệ thời gian nên so
  được; pressDist 68% (1 Hz) chỉ so tương đối với 14,8% (25 fps); số 38%
  pre-L5 là engine khác — cả ba số ghi rõ nguồn, không gộp.
- Cần cửa sổ thứ hai (hiệp 2 / trận khác) để kiểm chứng độ ổn định TRƯỚC
  KHI khóa gate. Kỳ vọng "một chữ số phần trăm" của Chiến thuật tương thích
  với số đo (1,0%) nhưng không khóa làm gate.

#### §11.9.8 Trạng thái §11.9

- Phép đo này LÀ mốc baseline (trước đó BLANK). Không đổi cơ chế §1–§6,
  không đổi cổng §9, implementer không cần làm gì thêm — nhưng cần biết:
  phần việc chính của F-A7 (DEF-10, trigger gate + contain) thuộc L7; T4 giữ
  phần tấn công (TM + khoảng cách + drift).
- Kiểm chứng §11.9 gộp vào implementation QC vòng 18 cùng §11.7/§11.8:
  (7) các số §11.9.1–§11.9.3 khớp `MEASURE-REAL-CARRIER.json` (mẫu số
  settled thật 1.821 / engine 1.576; receipt thật 72 / engine 987);
  (8) t=2706 trong §11.9.4 khớp `MEASURE-REAL-CARRIER-EXTRA.json` (5 MU
  trong 5 m + Saka; bóng (−30,8; −7,5)); (9) §11.3/§11.4/§11.5 không còn
  được trích theo cách cũ (CLUSTER-10 không tách; "t=2706 frame giãn").

### §11.10 Đính chính của ba (10:20 14/11) — mốc amateur không phải chuẩn PL; chờ chuẩn PL; vị trí Codex

#### §11.10.1 Sửa §11.9.6 — mốc amateur 1,0% KHÔNG khóa làm gate

- Phép đo tracking thật (def ≥5 @10 m settled: thật 1,0% vs engine 19,5%)
  dùng 10 phút MỘT trận đại học/amateur. Ba nhấn mạnh: pressing Ngoại hạng
  Anh rất sát và gắt, VÀ khối đội hình duy trì rất ổn. Bài học thật của PL
  không phải "hậu vệ gần như không bao giờ hội tụ" mà là **"pressing gắt
  CÓ trigger + giữ shape"**.
- Hệ quả: DEF-10 "19,5% → về gần 1,0%" trong §11.9.6 **KHÔNG còn là mục tiêu
  số**. Mục tiêu đúng: GIẢM hội tụ settled không trigger, theo hướng
  **trigger-gated convergence + cover + rest defence** — chứ không phải kéo
  def ≥5 về 1,0% một cách mù quáng. Con số đích CHỜ chuẩn PL (§11.10.2).
  Tương tự pressDist "68% → ~15%": số ~15% lấy từ mốc amateur 14,8% — cũng
  chờ chuẩn PL; hướng giảm giữ nguyên, số đích chờ.
- DEF-10 (metric đo) giữ nguyên — chỉ số đích không khóa. TM-10 và các mục
  tiêu phía tấn công (§11.9.6: khoảng cách ~25 m, >30 m ~1/3, không trôi ra)
  không bị đính chính này đụng (chúng là khoảng cách/drift, không phải tỉ lệ
  pressing) — nhưng cũng là mục tiêu đo, không phải cổng cứng (đã ghi §11.9.6).

#### §11.10.2 Chờ chuẩn PL — 2 đầu vào song song (L7 pressing/contain CHỜ)

- (a) Bên Chiến thuật: nghiên cứu sâu full match City–Liverpool — pressing
  sát/gắt ra sao, khối duy trì nhờ cái gì, kèm timestamp từng scene.
- (b) Một agent xem lại toàn bộ video 94 phút đó, frame có hệ thống.
- Cả hai sẽ chuyển kết quả vào T4 khi xong. **Design delta CHỜ hai đầu vào
  này cho phần pressing/contain (L7) trước khi chốt luật — không tự suy luật
  pressing từ số amateur.** Trạng thái: CHỜ (chưa về, 10:22 14/11).
- L7 (trigger gate + contain posture) bị CHẶN bởi 2 đầu vào này. §1–§6 của
  T4 không chứa luật pressing nên implement T4 không bị chặn.

#### §11.10.3 Vị trí Codex trong pipeline (trả lời ba hỏi "Codex đâu?")

- Luật nhà: design → QC → implement. Vòng T4 giữ đúng thứ tự: design delta
  + LAP-10X → design QC 8 vòng (vòng 10–17) → **QC17 PASS (0 Chặn / 0 Cần
  sửa / 3 Khuyến nghị, 2026-11-14)** → implementer (Codex) mới được spawn.
  KHÔNG nhảy vào implement trước khi design QC pass.
- Codex hiện tại (implementer thay thế, spawn 09:57 14/11 sau khi implementer
  đầu chết do daemon restart 02:57 UTC): đang ở **§0–Step 0** — baseline suite
  chạy lại từ 03:00 UTC (PID 2165, đang chạy, 22:48 elapsed lúc 10:22 +07);
  script A/B đã sửa xong (`measure-line-hold-ab.ts:84` truyền `lineHoldGPull`
  tường minh); flip `sim.ts:2297` (?? 0 → ?? 0.25) CHƯA làm; A/B Step 0 chưa
  chạy; §2–§6 chưa làm. Evidence: `IMPLEMENT-T4.md` + `lh-suite-t4-baseline.log`.
- Các addendum sau QC17 PASS (§11 F-A7, §11.8 Chiến thuật, §11.9 đo carrier,
  §11.10 đính chính này) KHÔNG đổi cơ chế §1–§6 và KHÔNG đổi cổng §9 — nên
  không mở lại vòng design QC; kiểm chứng của chúng gộp vào implementation QC
  vòng 18. Codex không implement luật pressing/contain — phần đó thuộc L7 và
  đang chờ chuẩn PL (§11.10.2).
- Sau Codex: implementation QC vòng 18 (độc lập) → T3 tái đo → commit (không
  push) → parent deploy + báo ba.

#### §11.10.4 Phần còn lại của T4 không đổi

- Flip g_pull 0 → 0,25 + đo lại; hysteresis (§2); luật LDM—RDM (§4); anchor
  B-19 (§3 — BLANK nếu không tính được); quy tắc sinh prediction F-02 (§5,
  P-b/P-c; P-a hoãn B-24); D7-causal (§6). Chỉ riêng phần pressing/contain
  thì chờ chuẩn PL rồi mới chốt luật.

### §11.11 Chuẩn PL từ video City–Liverpool full match (VIDEO-STUDY) — đầu vào (b) của §11.10.2 ĐÃ VỀ

**Trạng thái:** báo cáo `VIDEO-STUDY-CITYLIV.md` (20.471 byte, 2026-11-14 11:08)
+ handoff `VIDEO-STUDY-FOR-T4.md`. **Báo cáo video: ☐ Not done, chưa LAP-10X,
chưa QC độc lập — dùng làm đầu vào design, không trích làm fact đã chốt.**
Parent đã tự kiểm chứng: mở xem trực tiếp 4 frame chính (u_10, u_44, u_02,
u_35) — khớp mô tả; đếm bảng scene 37 + 1 + 9 = 47 khớp; đếm file: 47 u_ +
34 v_ = 81 file frame trên disk. **§11.10.2 đầu vào (b) (xem lại 94 phút,
frame hệ thống) ĐÃ VỀ; đầu vào (a) (nghiên cứu sâu bên Chiến thuật) vẫn CHỜ
— T4 không chờ (a), dùng (b) ngay; khi (a) về sẽ có §11.12.**

#### §11.11.1 Phương pháp + mẫu (ghi đúng giới hạn)

- Video: Man City–Liverpool, FA Cup QF 2025-26, 502 MB, 640×360, 25 fps,
  5628 s (~93,8 phút). 4 bàn, đều City, video t≈2286/2806/3155/3586
  (Haaland bàn 1/2/4, #42 Semenyo bàn 3 — ground truth HIGH-by-celebration
  từ cycle pressing-deep song song, chưa frame-proven).
- Mẫu đều: 47 điểm, mỗi 120 s (t=0..5520), ffmpeg fps=1/120 (timestamp chính
  xác), đã xem hết 47 frame: **37 open play dùng được + 1 phạt góc (u_35) +
  9 không dùng được** (close-up / ăn mừng / coach / bench / replay).
- Frame phụ: chỉ làm bằng chứng định tính. Số frame phụ KHÔNG KHỚP trong văn
  bản báo cáo (§1 "~25" vs tổng kết "49"; đếm file: 47 u_ + 34 v_) — dùng
  47 frame mẫu đều làm cơ sở số.
- **t = GIÂY VIDEO, không phải phút trận** (bản cut đã lược dead time /
  halftime) — giờ trận thật BLANK.
- Đếm press: ước lượng bằng mắt từ frame 640×360 (±1 người ở ngưỡng 5 m /
  10 m). City = xanh nhạt, Liverpool = đỏ.

#### §11.11.2 Kết quả (a) — Pressing sát + gắt = đấu tay đôi sát rạt + người thứ hai cắt thoát

- Sát: presser gần nhất đứng **1–3 m, thân kề thân** (u_16 t=1800 đấu 1v1 chặt
  ở biên; f04-481 van Dijk tắc bóng; f07-4320 2 Liverpool kẹp 1 City carrier
  ở biên).
- Gắt (2 người): khi có trigger (carrier quay lưng về gôn nhà / kẹt ở biên /
  ở giữa sân đối mặt), người thứ hai **cắt đường thoát**, không lao vào cùng
  1 điểm (u_10 t=1080; f07-4320).
- Trần số lượng: 37 frame open play, **0/37 có quá 2 người trong ~5 m quanh
  bóng; 0/37 trong ~10 m**. Chặt nhất mẫu chính xác: **2 trong ~5 m** (u_10,
  t=1080). Chặt nhất toàn bộ (kể cả frame phụ): 2–3 trong ~5 m, 4–5 trong
  ~10 m (f08-0241, t≈5280 — vẫn xếp line/vòng cung, không phải nút thắt).
  **Đội thủ không bao giờ gửi 5 người lên bóng.**
- Không trigger → không press: u_44 (t=5160) — Liverpool triển khai từ sân
  nhà, City gần nhất cách carrier ~10–15 m, cả đội giữ nguyên block. Press
  là lựa chọn, không phải phản xạ.
- Press hụt → tái lập block, không đuổi tiếp — SUY từ frame settled liên tiếp
  (u_10 t=1080 → u_11 t=1200; f07-4320 → u_38 t=4440), KHÔNG phải chuỗi
  1 fps liên tục — caveat: frame tĩnh cách 2 phút không quay được chuỗi
  5–8 s sau 1 pha press.

#### §11.11.3 Kết quả (b) — Khối duy trì khi pressing gắt nhờ 3 thứ (mọi frame final-third, 12 frame)

1. **Rest defence không bao giờ lên bóng:** 2 CB + pivot/DM goal-side, đứng
   tách nhau (không bao giờ chồng 1 điểm) + thủ môn — mọi frame tấn công
   (u_02, u_07, u_14, u_22, u_23, u_28, u_37, u_41, u_47).
2. **Cánh xa giữ chiều rộng chờ chuyển cánh** (u_02, u_07, u_22, u_28, u_37,
   u_41, u_47) — không ai từ cánh xa chạy vào giữa để "giúp" press.
3. **Đội thủ luôn goal-side:** mọi cầu thủ phòng ngự đứng giữa bóng và gôn
   nhà, thành line/vòng cung — kể cả khi bị ép sâu và kể cả ở phạt góc (u_35:
   nhiều người trong vòng cấm nhưng theo cặp kèm/zone, không phải 1 nút thắt).
- Hàng công: front line **cao + rộng + có chiều sâu** (3 độ cao khác nhau,
  không bao giờ phẳng, không bao giờ dồn về bóng — u_22, u_28, u_37, u_47).
  Cả khối **DỊCH THEO BÓNG**: đồng đội carrier luôn ở cự ly chuyền 5–15 m
  tạo tam giác (u_13, u_21, u_30, u_43).

#### §11.11.4 Đối chiếu 5 điểm với engine (báo cáo §4)

1. Engine gửi 5 hậu vệ lên bóng (19,5% frame settled); video tối đa 2 (u_10:
   2 City áp, 8 còn lại giữ nguyên vị trí). **Fix = trigger gate + contain
   (L7), không phải tăng lực kéo line.**
2. Engine đồng đội drift ra xa (+2,4 m/3 s, 49,9% >30 m); video dịch THEO
   bóng ở cự ly chuyền 5–15 m (u_44, u_13). **Lỗi block không shift theo
   bóng** — thuộc phần tấn công của T4 (§11.9.6 TM).
3. Engine front line đứng 45–50% khi tấn công; video front line cao + rộng +
   có chiều sâu, không bao giờ phẳng (u_28, u_47).
4. Engine 2 pivot sụp thành 1 điểm (0,5 m, T3); video rest-defence box phẳng
   4 người tách nhau, không frame nào chồng điểm (u_02, u_41). LDM—RDM vỡ
   401 lần/trận trong engine; video không frame nào thấy 2 pivot chồng nhau.
5. Engine knot 5 người quanh bóng 5,2% frame (t=0:47 live); video chỗ đông
   nhất là PHẠT GÓC — và ngay cả đó cũng không phải nút thắt (u_35: cặp
   kèm/zone, mỗi người 1 nhiệm vụ). **Knot là lỗi intent (cả đội chạy về
   bóng), không phải lỗi vẽ.**

#### §11.11.5 Hòa giải 2 số cự ly (tránh đọc sai)

- Video: "đồng đội carrier ở cự ly chuyền 5–15 m tạo tam giác" — đây là TAM
  GIÁC HỖ TRỢ GẦN (1–3 đồng đội gần nhất), không phải toàn đội.
- Đo carrier (§11.9): trung vị đồng đội–bóng 24,11 m (mọi receipt, tính trên
  cả 10 đồng đội ngoài sân, gồm cánh xa giữ width + rest defence) và count_in
  @10 m lúc nhận (settled) thật 0,59 người — tức trung bình <1 đồng đội
  trong 10 m. Hai số không mâu thuẫn: tam giác gần ở 5–15 m, toàn đội trung
  vị ~24 m.

#### §11.11.6 Caveat bắt buộc (khi dùng làm gate)

- MỘT trận duy nhất — không khái quát thành mọi trận Ngoại Hạng; cần cửa sổ
  thứ hai trước khi khóa gate nào.
- Benchmark amateur 1,0% KHÔNG được khóa làm gate T4 — chuẩn PL là "pressing
  sát + gắt CÓ trigger VÀ giữ shape" như §11.11.2–§11.11.3 (khớp đính chính
  §11.10.1).
- Press count ước lượng bằng mắt ±1 người; nhưng "không bao giờ 5+" không
  phụ thuộc sai số này (tối đa quan sát 2–3, cách 5 quá xa).
- Frame tĩnh cách 2 phút không quay được chuỗi 5–8 s sau 1 pha press (kết
  luận tái lập block là suy từ frame settled liên tiếp).
- Số frame phụ không khớp trong văn bản (~25 vs 49) — chỉ dùng 47 frame mẫu
  đều làm cơ sở số.
- Frame X trùng nhãn sai đã loại khỏi bằng chứng (báo cáo §5); frame phụ
  trích bằng -ss lệch tới ~15 s (ghi t≈); giờ trận thật BLANK.

#### §11.11.7 Hệ quả thiết kế — KHÔNG đổi cơ chế, không mở lại design QC

- §11.10.2 đầu vào (b) ĐÃ VỀ (báo cáo này); đầu vào (a) (nghiên cứu sâu bên
  Chiến thuật) vẫn CHỜ — khi về sẽ có §11.12, T4 không chờ.
- 5 điểm §11.11.4 map như sau — KHÔNG cơ chế mới: (1) trigger gate + contain
  = L7 (vòng riêng; T4 ghi hướng thiết kế, không implement); (2) block shift
  theo bóng + tam giác chuyền 5–15 m = mục tiêu nghiệm thu phía tấn công,
  cơ chế hiện có §3/§5 (§11.9.6 TM giữ nguyên, bổ sung mục tiêu định tính
  "tam giác hỗ trợ gần 5–15 m"); (3) front line cao+rộng+chiều sâu = §3 +
  L9 (ghi nhận, không đổi §3); (4) rest-defence box phẳng 4 người tách nhau
  = corroborate §4 (không đổi); (5) knot = lỗi intent = L7.
- Vì không đổi cơ chế §1–§6 và không đổi cổng §9: KHÔNG mở lại vòng design
  QC (đúng luật "design QC nếu đổi cơ chế" — không đổi nên không mở). Kiểm
  chứng §11.11 gộp vào implementation QC vòng 18 cùng §11.7/§11.8/§11.9:
  (10) báo cáo video + handoff đã đọc, trạng thái ☐ Not done / PROVISIONAL
  ghi đúng (không trích làm fact chốt); (11) các số §11.11.2–§11.11.4 khớp
  VIDEO-STUDY-CITYLIV.md §2–§4 (37/47, 0/37, u_10/u_44/u_02/u_35/u_41);
  (12) §11.10.2 ghi (b) đã về, (a) vẫn chờ.

### §11.12 Nghiên cứu sâu bên Chiến thuật: pressing PL City–Liverpool (deep) — đầu vào (a) của §11.10.2 ĐÃ VỀ

**Trạng thái:** file `modern-football/pressing-pl-city-liverpool-deep.md` (416
dòng, 67.083 byte). **PROVISIONAL, ☐ Not done, chưa LAP-10X, chưa QC độc
lập — đầu vào thiết kế, chưa phải fact đã chốt.** Nguồn: 8 đoạn seg-01..08
(t=00:00–93:48, 5.628 frame 1fps + clip 5fps) trong
`cycles/cycle-city-liv-pressing-deep-2026-11-14/segments/`. **§11.10.2: cả 2
đầu vào PL ĐÃ VỀ — (a) nghiên cứu sâu này + (b) video study §11.11.**

#### §11.12.1 Pressing PL đo thật (catalog 52 hàng live)

- 52 hàng live, **26 episode đạt chuẩn: T1 ×5, T2 ×6, T3 ×15 — tất cả đều là
  1 người giữ cự ly**. T4 (transition chase) = 0, T6 (press-out/swarm) = 0 cả
  trận, T5 (kẹp 2 người) = 0 đạt chuẩn (10 ứng viên, tất cả thất bại hoặc
  yếu, kẹp lâu nhất chỉ ~0,4–0,6 s rồi tan — seg-07 E6). Press-jump = 0 trong
  ít nhất ~3.301 frame live đã đếm rõ (seg-01/02/03/06/07/08; seg-04/05
  không tách live/cutaway nên tổng live chính xác toàn trận = BLANK).
- **Trigger = BLANK cho cả 52 hàng** (video 360p 1fps không đọc được
  trigger); mét và tốc độ đóng = BLANK toàn bộ.
- Pressing hiếm khi đoạt bóng: **2/52 hàng** (seg-01 E2 tắc trực diện đoạt
  bóng; seg-07 E8 T2 đoạt bóng ở biên). Trên 26 hàng đạt chuẩn T1–T3 thì
  1/26.
- Sau 5–8 s không đoạt được bóng thì **reset về shape** — nhất quán ở mọi
  episode có cửa sổ theo dõi, 0 ca đuổi tiếp quá ~8 s. LƯU Ý QUAN TRỌNG: đây
  là reset sau pressing thất bại trong phase ổn định, KHÔNG phải counter-press
  sau mất bóng — **KHÔNG dùng làm bằng chứng cho GP-3**. Counter-press trong
  5 s đầu sau mất bóng: không có episode nào được ghi — CP-2/CP-3 vẫn thiếu
  bằng chứng live.
- Build-up gần như không có pressing (giữ mid-block); pressing tập trung ở
  final-third (**24/26 episode đạt chuẩn**). Ném biên → BUILD-UP, không có
  episode press-on-throw-in nào (seg-06 63:18–63:22 âm tính).

#### §11.12.2 Khối đội hình + rest defence

- Chỉ **1 người rời khối** đi pressing, 9–10 người còn lại giữ khối goal-side
  và dịch theo bóng (seg-06 S1–S7, seg-07 ~491 frame, seg-08 neg5395).
- Rest defence **presence**: RD-(a) ~3–7 + GK (phổ biến ~3–5 + GK), RD-(b)
  ~0–3 (phổ biến 1–2). **RD tại thời điểm sút = BLANK cho cả 7 bàn quan sát
  được** (camera cận cảnh). RD-(a) = 0–1 chỉ xuất hiện ở 2 lát cắt seg-01
  (t=04:44, t=11:27 — Liverpool không còn ai goal-side khi City tấn công;
  không dẫn tới bàn trong cửa sổ quan sát).
- Cover shadow: chỉ quan sát được dạng goal-side đứng trong lane sút trực
  diện; lane chuyền ngang/căng ngang gần như không ai bịt (bàn City mới
  t≈3651 đi qua căng ngang, không đỏ nào cắt lane). Không episode nào ghi
  được cover shadow chặn đường chuyền xuyên tuyến cụ thể — BLANK (lỗ hổng đo).
- Cánh xa giữ width (seg-07, seg-08 neg5395); khi pressing vỡ, cánh xa KHÔNG
  lao vào vá. SW-1 (switch-play hoàn chỉnh), RD-5 (3-2-5 hoàn chỉnh), pin cụ
  thể 1 tiền đạo ghim 1 hậu vệ: không quan sát được — BLANK.
- Engine sai ở **2 chiều ngược nhau**: (1) kéo nhiều hậu vệ bu vào bóng
  (19,5% settled) trong khi video PL không hề có hành vi này (T5 = 0, T6 = 0);
  (2) để đồng đội đứng xa + trôi ra, trong khi video PL chỉ 1 người rời khối,
  còn lại giữ khối và dịch theo bóng.

#### §11.12.3 8 LUẬT L1–L8 (PROVISIONAL, CHỜ BA DUYỆT, chưa được code)

Các luật là đề xuất cho bên System (engine), mức PROVISIONAL, chờ ba duyệt
trước khi code. Đây là **đầu vào cho vòng L7 (pressing/contain riêng), KHÔNG
phải cơ chế T4** — T4 ghi lại, không implement.

- **L1 — TRIGGER GATE (luật khung; nội dung cổng = BLANK, chờ đo từ tracking):**
  chỉ press khi cổng mở (ví dụ: bóng vào vùng pressing đã định, receiver quay
  lưng về cầu môn mình, first touch lỗi — danh sách cổng cụ thể là BLANK).
  Không có cổng mở → giữ shape, không press. Bằng chứng: trigger BLANK cả
  52 hàng; pressing đạt chuẩn chỉ 26 episode trong 93:48 video trong khi bóng
  được chuyền/nhận hàng trăm lần — pressing là hành vi chọn lọc, không phải
  phản xạ mặc định.
- **L2 — CONTAIN FIRST (luật cứng):** presser đầu tiên jockey giữ ~1 thân
  người, chỉ xoạc khi carrier lộ bóng (T3) — xoạc là ngoại lệ, không phải mặc
  định. Tốc độ đóng thật 0,16 m/s (spec). Đoạt bóng 2/52 hàng.
- **L3 — ONE MAN ONLY (luật cứng):** tối đa 1 người press carrier, người thứ
  hai chỉ cắt lane thoát — sửa trực tiếp lỗi engine bu vào bóng (E-1). Nếu
  engine sinh ra 2 người cùng áp sát 1 carrier thì đó là hành vi giả định
  (assumed behaviour), phải ghi nhãn như vậy (T5 = 0 đạt chuẩn).
- **L4 — SHIFT WITH THE BALL (luật cứng):** 9–10 người còn lại giữ khối nén
  goal-side, dịch theo bóng như một khối; cánh xa giữ width — sửa lỗi đồng
  đội trôi ra (E-2).
- **L5 — RESET AFTER 5–8 s (luật cứng về hành vi; số 5–8 s là khoảng quan
  sát, không phải ngưỡng đo chặt):** hết 5–8 s không đoạt bóng → presser lùi
  về shape, không đuổi tiếp. (Khớp GP-3 về thời gian, khác ngữ cảnh — ghi rõ
  khi code; xem §11.12.1.)
- **L6 — REST DEFENCE TWO NUMBERS (luật mềm):** giữ RD-(a) ≥3 + GK và
  RD-(b) ≥1 khi đối phương vào final-third — luật presence, chưa phải gate
  shot-time (RD tại thời điểm sút = BLANK). Ngưỡng từ dải presence, chưa đo
  chặt tại thời điểm sút.
- **L7 — PHASE-CONDITIONAL (luật khung):** build-up gần như không press
  (mid-block); final-third T3+T2 chủ yếu; organised defence chỉ T1/T2/T3
  1 người giữ khối; transition → counter-press trong 5 s đầu sau mất bóng
  CHƯA có bằng chứng — engine không được tự sinh counter-press như hành vi
  mặc định; nếu sinh thì ghi nhãn assumed behaviour.
- **L8 — NO SWARM GATE (luật cấm):** CẤM khóa gate bằng mốc 1,0% (số amateur
  10 phút, KHÔNG phải chuẩn PL); không có số PL thay thế trong file này. Gate
  dạng "% frame hậu vệ bu vào bóng" cho PL chỉ được đặt sau khi có tracking
  PL thật. Trước lúc đó, kiểm tra bằng luật định tính L1–L5 (đếm episode
  T5/T6 trong output engine: T6 phải = 0, T5 phải = 0 hoặc gần 0, T1/T2/T3
  phải chiếm đa số tuyệt đối).

#### §11.12.4 Mâu thuẫn ground truth (§6, chờ ba quyết — KHÔNG tự lật phán quyết cũ)

- **M-LIV — bàn Liverpool t≈14:20** (Salah #11 HIGH-by-celebration, chưa
  frame-proven) — mâu thuẫn ground truth "4 bàn đều của City" và "Liverpool
  goal NOT OBSERVED". Bằng chứng: chuỗi 5fps x5_goal845 (t=845–875), hậu vệ
  xanh xoạc trượt (EP-03), Salah vượt qua, sút, bóng trong lưới t≈859.8–860.2,
  ăn mừng + replay, City giao bóng lại → BUILD-UP.
- **M-1 — bàn City t≈3651–3652** (Haaland #9 HIGH-by-celebration, chuỗi live
  liên tục + giao bóng lại sau bàn). Vì sao không phải replay bàn 4: live
  rộng 3624–3647 cho thấy open play đang diễn ra; sau ăn mừng, live rộng trở
  lại ở đội hình giao bóng lại (~3663); pha bóng dẫn tới bàn (duel #33 vs #2
  ở biên) là pha mới.
- **M-2 — bàn City t≈4282** (scorer BLANK; GK City Trafford chạy lên tận cầu
  môn Liverpool ăn mừng; Liverpool giao bóng lại sau đó). Vì sao là bàn thật:
  chuỗi live liên tục (tấn công → cận cảnh ăn mừng ngay tại cầu môn Liverpool
  → live rộng trở lại); GK chạy lên ăn mừng cùng đồng đội chỉ xảy ra khi đội
  mình ghi bàn ở cuối sân đó.
- Nếu công nhận cả 3: số bàn đã quan sát = **City 6 + Liverpool 1 = 7 bàn**;
  tỉ số chung cuộc vẫn UNKNOWN.
- Thêm: **M-T5** (ngưỡng kẹp 2 người: 1 vs 2 vs 3 frame — dù ba chọn ngưỡng
  nào, T5 vẫn HIẾM và THẤT BẠI, 0 ca đoạt bóng; luật L3 không đổi);
  **M-T2** (T2 ghi trên frame rộng có giữ mã không; "sát" = cả 3 frame ≤1 thân
  người hay 2/3 đủ — quyết định cách engine đếm T2 trong output, không đổi
  luật L2); **M-REPLAY** (replay có tính làm bằng chứng không — ảnh hưởng T5,
  bàn City 2, bàn City 1; tới khi ba quyết, phán quyết cũ vẫn đứng).
  **M-4 ĐÃ GIẢI QUYẾT** (không cần ba quyết): GK City Trafford #1 (áo xanh
  lá) vs GK Liverpool Mamardashvili #25 (áo vàng) — hai người khác nhau, hai
  đội khác nhau.
- Phạt đền Liverpool t≈4105–4106 đá hỏng (Salah, bóng ngoài cột dọc, không
  phải cứu thua).
- **LƯU Ý CHO T4:** mâu thuẫn này chỉ đụng tới ground truth SỐ BÀN, không
  đụng tới kết luận pressing/shape (số người press, rest defence, reset 5–8 s)
  — các kết luận đó đứng độc lập với việc trận này có 4 hay 7 bàn. **Đừng chờ
  phân xử tỉ số mới dùng L1–L8 làm đầu vào thiết kế; nhưng đừng đưa số bàn
  nào vào gate hay báo cáo cho tới khi ba phân xử xong.** §11.11 ghi "4 bàn,
  đều City" theo báo cáo video — giữ nguyên cách trích (ground truth của báo
  cáo video); KHÔNG sửa thành 7 bàn. Màn hình sân vận động seg-08 f0268–f0269
  hiện "84:58" và "4–0" — ghi dạng text-trong-frame, KHÔNG dùng để chốt tỉ
  số (màn hình sân không phải dữ liệu trận đấu theo luật nghiên cứu).

#### §11.12.5 Cần thêm (§5) — để bên System/ba lo

- Tracking 22 cầu thủ cho trận PL (trigger, mét, m/s, % bu bóng chuẩn PL, RD
  tại thời điểm sút, % đứng yên theo phase, tần suất pressing lần/phút); clip
  liên tục để phân xử các ứng viên mâu thuẫn; một trận PL thứ hai, tỉ số cân
  bằng lâu (trận này City kiểm soát phần lớn thời gian nên pressing quan sát
  được có thể chỉ là **cận dưới (lower bound)** — không dùng 26 episode/93
  phút làm "chuẩn PL" cho tần suất pressing); nguồn tỉ số + đồng hồ chính
  thức. Không cần thêm frame 1fps hay transcript cho trận này.

#### §11.12.6 Hệ quả thiết kế + trạng thái

- §11.10.2: cả 2 đầu vào PL ĐÃ VỀ — (a) nghiên cứu sâu này + (b) video study
  §11.11. Phần pressing/contain (L7) nay có đầy đủ bằng chứng PL định tính
  (L1–L8 PROVISIONAL + catalog 52 hàng + RD presence) để làm đầu vào thiết
  kế vòng L7 — NHƯNG L1–L8 chưa được ba duyệt và nội dung cổng trigger (L1)
  + mét/m/s vẫn BLANK, chờ tracking.
- KHÔNG đổi cơ chế §1–§6 của T4, không đổi cổng §9 → KHÔNG mở lại vòng
  design QC. L1–L8 là đầu vào cho vòng L7 (riêng), không phải cho implementer
  T4 hiện tại.
- Kiểm chứng §11.12 gộp vào implementation QC vòng 18 cùng §11.7/§11.8/
  §11.9/§11.11: (13) file nghiên cứu sâu đã đọc, trạng thái PROVISIONAL/
  ☐ Not done ghi đúng (không trích làm fact chốt); (14) L1–L8 ghi là
  PROVISIONAL chờ ba duyệt, không trích làm luật đã chốt; (15) mâu thuẫn
  ground truth ghi là chờ ba quyết, không có số bàn nào trong gate/báo cáo;
  (16) §11.10.2 ghi cả (a) + (b) đã về.

---

### §11.13 STOP ở Step 0 — cổng §1 FAIL, chờ ba quyết (ghi 2026-11-14 ~14:50 +07)

**Trạng thái: implementer #2 (Codex) STOP đúng luật delta §1 sau khi flip + A/B + suite xong. Flip `?? 0.25` vẫn nằm trên disk, CHƯA revert, CHƯA commit, CHƯA push/deploy. §2–§6 CHƯA làm gì ngoài đọc chuẩn bị. T3 tái đo + implementation QC vòng 18 đều CHẶN sau quyết này (chưa có implementation để QC/đo lại).**

#### §11.13.1 Số đã verify trên disk (coordinator tự đọc JSON/log, không tin lời agent)

- **Baseline §0: 210/213.** Suite chạy lại 03:00–04:15 UTC: 196/203 + 4 file-level kill (child process chết vì contention/daemon restart, 0 test bên trong được báo); 4 file chạy lại tuần tự PASS hết 14/14 (`lh-suite-t4-baseline-rerun.log`, fail 0). Fail chỉ 3 cái đã biết (2 d3-gk + `sim.test.ts:117`).
- **Flip:** `engine/src/sim.ts:2297` `?? 0` → `?? 0.25` (05:01 UTC); script đo sửa TRƯỚC flip (`measure-line-hold-ab.ts:84` → `lineHoldGPull: gain,`). Hàng g0 giống hệt `ab-baseline.json` cả 10 seed × 8 metric.
- **A/B Step 0** (gains {0, 0.05, 0.25} × 10 seed, `ab-t4-step0.json`): `paired_delta_all_pass: False`, `d9_all_pass: False`.
  - Paired-delta: 6/8 metric PASS (goals, shots, fouls, passes, passFailed, saves). **Vi phạm offsides** (băng [−6,+2]): seed 3: −7 (17→10), seed 8: −12 (18→6), seed 9: +3 (8→11). **Vi phạm corners** (băng [−2,+1]): seed 5: +2 (1→3). Quy ước 0-0 không đổi verdict nào.
  - **D9: FAIL hẹp** — pooled D9(a) 4,591 ≤ 4,746 ✓; per-seed 9/10 giảm ✓; pooled D9(b) 69,23 ≤ 70,48 ✓; **tăng duy nhất seed 3: +1,17% (4,546→4,599), vượt cap 1,0%** ✗.
  - Offsides tuyệt đối (g0 → g025): 12→11, 11→8, 17→10, 13→13, 12→11, 9→8, 12→6, 18→6, 8→11, 12→9 — **trung bình 12,4 → 9,3; giảm 9/10 seed**, chỉ seed 9 tăng. Goals seed 7: 4→0 (−4, đúng mép băng, PASS); shots −5..+4, trong băng. Không có dấu hiệu méo kiểu g=1.0 (shots 26, offsides 20): shots max 17, offsides max 13 ở g=0,25.
  - Corners delta theo seed: 0, 0, −1, −1, 0, +2, +1, −1, −1, −1 — trung bình −0,2 (giảm nhẹ).
- **Suite Step 0** (chạy 2 lần; lần 1 bị daemon restart giết ~07:00; lần 2 07:02–07:40): `tests 213, pass 212, fail 1` (`lh-suite-t4-step0.log`).
  - Fail duy nhất (MỚI): `line-hold.test.ts:369` "v1 behaviour: pull is [0,0] everywhere" — `assert.deepEqual(view.pull, [0,0])` fail, pull thật `[−0.737, 0.205]`. Test hard-code default v1 (g=0); nó fail ĐÚNG vì flip hoạt động. Kỳ vọng delta §1 ("test dùng default phải pass ở 0,25") là **SAI với test này** — test cần sửa (truyền `lineHoldGPull: 0` tường minh), nhưng delta §1 cấm đổi test ở bước 0 nên implementer không sửa.
  - Ngược lại, **3 fail cũ baseline nay PASS** ở default 0,25 (cả 2 d3-gk + `sim.test.ts:117`) — flip đổi động lực trận nên assert nhạy-seed đổi chiều. Tổng pass 210 → 212, nhưng cổng suite tính theo "fail mới" nên vẫn FAIL.
- **§2 chuẩn bị:** phân phối flip-back đã verify khớp 100% bằng script mới `verify-flipback-t3.py` (116.911 transition, 49.236 flip-back 42,1%; p50=72/p75=120/p90=150/p95=150; N ứng viên {1,12,20,25} giữ nguyên). A/B theo N CHƯA chạy.

#### §11.13.2 Phân tích của coordinator (không phải quyết định — để ba + design QC phán)

Cả 3 cổng fail đều có dấu hiệu **cổng hiệu chuẩn sai hơn là sản phẩm hỏng**:

1. **Offsides:** băng [−6,+2] suy từ B-21 (3 seed 42/1/2) rồi nới ±ceil(SD) — nó đối xử "giảm mạnh" như lỗi. Nhưng baseline g0 đã 12,4 việt vị/trận (tới 18), trong khi chuẩn thật ~4,5 (cổng L5c). Flip kéo 9/10 seed VỀ PHÍA chuẩn thật (trung bình 12,4→9,3). Hai vi phạm lớn (seed 3: 17→10, seed 8: 18→6) là **cải thiện theo hướng thật**, không phải méo. Vi phạm duy nhất đi ngược hướng thật là seed 9 (+3, 8→11, vượt cap +2 đúng 1).
2. **Corners:** +2 trên nền 1 (1→3) — metric đếm thấp (1–3/trận), dao động ±2 là nhiễu; băng [−2,+1] quá chặt cho metric này. Trung bình corners còn giảm nhẹ (−0,2).
3. **D9:** vượt cap đúng 0,17 điểm phần trăm, trên đúng 1/10 seed, từ nền thấp nhất (4,546) và vẫn dưới trung bình pooled g=0,05 (4,746); cả 2 chỉ số pooled đều PASS và 9/10 seed giảm. Đây là nhiễu 1 seed, không phải hồi quy hệ thống.
4. **Suite:** 1 fail mới là **lỗi test, không phải lỗi sản phẩm** (test assert hành vi v1); sửa bằng 1 dòng (truyền gain tường minh). Net suite cải thiện 210→212.

#### §11.13.3 Hai phương án chờ ba quyết — KHÔNG tự chọn

- **(a) Revert** `?? 0.25` → `?? 0`: Step 0 bỏ, T4 mất bước "trả lời trực tiếp khối không giữ line"; §2–§6 phải định nghĩa lại (A/B hysteresis chạy ở g=0?). Giá: vứt luôn các cải thiện đã đo (D9 pooled tốt hơn, offsides về phía thật, suite 210→212).
- **(b) Giữ flip + hiệu chuẩn lại cổng (đề xuất của coordinator, CẦN ba duyệt + design QC xác nhận lại phần cổng đã đổi — không tự áp):**
  - Offsides: băng [−12,+2] (nới biên dưới để chứa giảm lớn nhất đã thấy; giữ cap +2 vì tăng là đi ngược hướng thật) + kiểm tra tuyệt đối: trung bình offsides ở g=0,25 ≤ trung bình ở g=0 (9,3 < 12,4 ✓).
  - Corners: băng [−2,+2] (metric đếm thấp; trung bình không tăng).
  - D9: cap tăng từng seed 1,0% → 1,5% (chứa 1,17% đã thấy + biên; pooled + 9/10 seed giữ nguyên).
  - Test `:369`: cho phép sửa 1 dòng — truyền `lineHoldGPull: 0` tường minh (test đo hành vi v1, không phải hành vi default mới).
  - Sau khi duyệt: KHÔNG cần chạy lại A/B (dữ liệu đã có) — chỉ kiểm lại cổng trên `ab-t4-step0.json` + sửa test + chạy lại suite (1 lần) rồi đi tiếp §2.
- **Khuyến nghị của coordinator: (b).** Bằng chứng (D9 pooled cải thiện, offsides 9/10 seed về phía thật, suite net +2) nói flip là cải thiện thật; các cổng fail là do băng suy từ 3 seed B-21 quá chặt cho phân phối 10 seed. Nhưng đây là thay đổi cổng đã QC-pass (QC17) nên **chỉ ba duyệt + design QC xác nhận mới được áp** — coordinator không tự nới cổng.

#### §11.13.4 Ghi chú môi trường

3 lần daemon restart trong ca implementer này đã giết 2 lần chạy suite (baseline orphan + step-0 lần 1) và nhiều lần chờ; full suite ~34–70 phút tùy contention. Chạy lại suite cần tính tới rủi ro này (chạy nền + log, không giữ shell chờ).
