# IMPLEMENT-T4 — awareness + movement (cycle-line-hold-2026-11-13)

Implementer vòng T4. Spec duy nhất: `DESIGN-T4-DELTA.md` (QC vòng 17 PASS 0 Chặn,
3 Khuyến nghị Q17-01/02/03 đã áp). Không commit / push / deploy.
Branch `feat/line-hold-4231`, HEAD lúc bắt đầu `9d5e212`.
Working tree: `engine/test/restarts.test.ts` đã có recal goal-kick `>4` (chưa
commit, PARKED — không chạm; mọi cổng suite đo với trạng thái đó).

C15: mirror `~/workspace/instruction/AGENTS.md` md5 `a97ea92186d5745812e84744b34c8b77`
(mirror 2026-10-16); repo `~/workspace/instructions-repo/AGENTS.md` md5
`98de8ce905c281787ebf7922cecdebeb` — khớp `INSTRUCTION-CHECK-T4.md`, không mâu thuẫn.

## §0. Baseline suite (trước mọi sửa)

- Lệnh: `cd engine && node --test test/*.test.ts` → `lh-suite-t4-baseline.log`.
- Orphan run của implementer trước (PID 11202, bắt đầu 02:20 UTC) đã CHẾT
  trước khi xong: kiểm tra 03:00 UTC không còn tiến trình, log dở dang
  (1.640 byte, dừng ở 2 fail d3-gk, có dòng `✖ test/basic-rules.test.ts`
  1.551.914 ms — file-level, chưa rõ nguyên nhân vì log cắt ngang).
  Log dở dang giữ lại ở `lh-suite-t4-baseline-partial-orphan.log`.
- Chạy lại 03:00 UTC (parent PID 2165, nohup) → `lh-suite-t4-baseline.log`
  mới. Xong 04:15 UTC, thời gian 4.206.777 ms (70,1 phút — chậm hơn ước
  tính ~31 phút do CPU/memory contention: VM 1,5 CPU chia sẻ + các tiến
  trình khác).
- Kết quả summary: **tests 203, pass 196, fail 7, cancelled 0**
  (`ℹ tests 203 / pass 196 / fail 7`).
- Fail 7 = 3 test-level ĐÃ BIẾT (2 d3-gk + `sim.test.ts:117` "contract
  events carry tags") + **4 file-level** `test/basic-rules.test.ts`,
  `test/d4-fields.test.ts`, `test/defending.test.ts`,
  `test/restarts.test.ts` — mỗi file `'test failed'` ở `:1:1`, KHÔNG báo
  test nào bên trong (grep tên test = 0 kết quả): child process chết giữa
  chừng (nghi contention/OOM hoặc daemon restart — đã có 3 lần restart
  trong ca này), KHÔNG phải test fail.
- Đếm thật: 203 entry gồm 4 file-entry; 4 file chứa 3+3+3+5 = 14 test →
  tổng thật 213 test. Vậy baseline thật = **196 pass + 3 fail biết trước
  + 14 chưa đo** (kỳ vọng 210/213 nếu 14 test này pass).
- Đang chạy lại 4 file tuần tự (`run-suite-t4-baseline-rerun.sh`,
  `lh-suite-t4-baseline-rerun-*.log`) để chốt baseline thật trước khi flip.
- **Rerun XONG 04:58 UTC, cả 4 file PASS hết: basic-rules 3/3, d4-fields
  3/3, defending 3/3, restarts 5/5 (exit 0, fail 0).**
- **Baseline §0 CHỐT: 210/213** — 196 pass (full suite) + 14 pass (rerun)
  = 210; fail chỉ 3 cái đã biết (2 d3-gk + `sim.test.ts:117`). 4 fail
  file-level trong full suite là do child process chết giữa chừng (môi
  trường), không phải test fail — đã chứng minh bằng rerun tuần tự.

## §1. Step 0 — ship the pull (default g_pull 0 → 0.25)

### Đổi

- `engine/src/sim.ts:2297`: `lineHoldGPull ?? 0` → `?? 0.25` (1 dòng).
  Flip 05:01 UTC 14/11, sau khi baseline §0 chốt 210/213. `git diff
  engine/src/sim.ts` = đúng 1 dòng (các diff khác trong working tree là
  có sẵn từ trước, không phải của T4).
- `cycles/cycle-line-hold-2026-11-13/measure-line-hold-ab.ts:84`: truyền
  `lineHoldGPull` tường minh cả khi gain = 0 (TRƯỚC khi flip).
- Grep `lineHoldGPull` toàn `engine/` + `engine/test/` + script đo (check-list
  explicit-config §1), chạy 14/11 03:00 UTC (trước flip):
  - `engine/src/types.ts:103` — khai báo config `lineHoldGPull?: number`.
  - `engine/src/sim.ts:2297` — nơi duy nhất dùng default: `?? 0` (sẽ flip).
  - `engine/src/line-hold.ts:32` — comment (experiment có thể truyền gain).
  - `cycles/.../measure-line-hold-ab.ts:84` — truyền tường minh, ĐÃ SỬA
    thành `lineHoldGPull: gain,` (cả khi gain = 0) TRƯỚC khi flip.
  - `probe-t3-perline.ts`: KHÔNG truyền gain (grep 0 kết quả) — dùng
    default; sau flip nó đo ở 0.25 = config shipped, đúng ý định delta §1.
  - `line-hold.test.ts` + `sim.test.ts`: dùng default — phải pass ở 0.25,
    cổng suite kiểm.

### A/B gains {0, 0.05, 0.25} × 10 seed

- Chạy 05:01:56–06:16:46 UTC 14/11 (`run-ab-t4-step0.sh`, tuần tự 3 gain).
  File: `ab-t4-step0-g0.json` (05:28), `ab-t4-step0-g005.json` (05:52),
  `ab-t4-step0-g025.json` (06:16), gộp bằng `merge-ab-t4-step0.py` →
  `ab-t4-step0.json` (`paired_delta_all_pass: False`, `d9_all_pass: False`).
- Kiểm chứng merge: hàng g0 giống hệt `ab-baseline.json` cả 10 seed × 8
  metric (sim deterministic; flip + sửa script không đổi hành vi g=0).
- Cổng paired-delta (§1): **FAIL** — 6/8 metric PASS (goals [−4,+2],
  shots [−5,+4], fouls, passes, passFailed, saves — đều trong băng).
  Vi phạm: **offsides** (băng [−6,+2]): seed 3: −7 (17→10), seed 8: −12
  (18→6), seed 9: +3 (8→11); **corners** (băng [−2,+1]): seed 5: +2 (1→3).
  Quy ước 0-0 không đổi verdict nào (g025 có 2 trận 0-0: seed 1, 7; goals
  vẫn trong băng, seed 7 đúng biên −4).
- Cổng D9 (§1): **FAIL hẹp** — pooled D9(a) 4,591 (0.25) ≤ 4,746 (0.05) ✓;
  per-seed D9(a) 0.25 ≤ 0.05: 9/10 ✓; pooled D9(b) 69,23 ≤ 70,48 ✓;
  **tăng duy nhất seed 3: +1,17% (4,546→4,599), vượt cap 1,0%** ✗.
- **Quyết định step 0: FAIL → STOP theo delta §1, không đi §2–§6.**
  Suite sau step 0 vẫn chạy (phần còn lại của bằng chứng step 0) để
  coordinator biết flip có phá test nào không.
- Cổng paired-delta (§1): _ghi pass/fail từng metric_.
- Cổng D9 (§1): pooled D9(a) 0.25 ≤ 0.05; per-seed ≥ 8/10 giảm; mỗi lần tăng
  ≤ 1,0%; pooled D9(b) 0.25 ≤ 0.05 — _ghi số đo_.

### Suite sau step 0

- `lh-suite-t4-step0.log` — chạy lần 1 06:19:34 UTC 14/11, **bị giết giữa
  chừng** (parent PID 7906 chết ~07:00 trong đợt daemon restart; log dở
  dang 1.060 byte / 14 ✔ / 0 ✖, giữ ở `lh-suite-t4-step0-partial-killed.log`).
  Chạy lại lần 2 07:02:36 UTC, xong 07:40 UTC (2.018.412 ms = 33,6 phút).
- **Kết quả lần 2: tests 213, pass 212, fail 1, cancelled 0.**
- Fail duy nhất (MỚI): `line-hold.test.ts:369` "v1 behaviour: pull is
  [0,0] everywhere, so intentTarget with lineCtx == without" —
  `assert.deepEqual(view.pull, [0, 0])` fail, pull thực tế
  `[-0.737, 0.205]` ở một cầu thủ. Test này hard-code default v1 (g=0);
  nó fail ĐÚNG VÌ flip hoạt động (pull ≠ 0 ở default 0.25). Kỳ vọng trong
  delta §1 ("test dùng default phải pass ở 0.25") là SAI với test này —
  test cần sửa (truyền `lineHoldGPull: 0` tường minh hoặc assert pull ≠ 0),
  nhưng delta §1 cấm đổi test ở bước 0 nên con KHÔNG sửa. Đây là fail mới
  theo cổng suite.
- 3 fail cũ baseline NAY PASS ở default 0.25: cả 2 test d3-gk ✔
  (178,8 s + 520,4 s) và `sim.test.ts:117` ✔ (5,8 s) — chúng dùng default
  config nên flip đổi động lực trận đấu và các assert nhạy-seed này đổi
  chiều. Tổng pass tăng 210 → 212, nhưng cổng suite tính theo "fail mới"
  nên vẫn là FAIL.
- **Cổng suite step 0: FAIL (1 fail mới).**

### Quyết định step 0

- **FAIL → STOP.** Cổng A/B §1 fail: paired-delta offsides (3 vi phạm) +
  corners (1 vi phạm) + D9 cap tăng seed 3 (+1,17% > 1,0%). Cổng suite fail:
  1 fail mới (`line-hold.test.ts:369`, hard-code pull [0,0] của v1).
  Không đi §2–§6.
  Flip `?? 0.25` giữ nguyên trên disk (chưa revert — quyết revert hay giữ
  là của coordinator/ba, xem báo cáo cuối).

## §2. Hysteresis (B-03)

### Phân phối flip-back T3 — ĐÃ VERIFY LẠI 14/11 (implementer T4 thay thế)

- Script verify: `verify-flipback-t3.py` (đọc `t3-probe-seed8.json`, định nghĩa
  T3: seq[i].to == seq[i-2].to, span ≤ 150 tick; dwell trung gian =
  tick[i] − tick[i-1], tức thời gian ở trạng thái seq[i-1].to).
- Kết quả khớp 100% số đã ghi: 116.911 transition; 49.236 flip-back (42,1%);
  span p50=72/p75=120/p90=150/p95=150; bucket 6-tick khớp từng ô
  (2:2793 … 24:928, 25:7290 spike biên cửa sổ); dwell trung gian
  p50=18/p75=66/p90=132/p95=144; tỉ lệ dwell ≤ N chu kỳ: N=1: 42,3%,
  N=4: 57,0%, N=12: 77,7%, N=20: 88,9%, N=25: 100%; dwell trung vị toàn
  trận (N=1) = 30 tick; N ứng viên {1, 12, 20, 25} giữ nguyên.
- (Lưu ý verify: định nghĩa dwell trung gian lúc đầu ghi nhầm thành
  tick[i-1]−tick[i-2] cho p75=60/p90=108 — đã sửa thành tick[i]−tick[i-1]
  trong script thì khớp hết; số trong file này từ đầu đã đúng theo định
  nghĩa đúng.)
- Sơ bộ cấu trúc: flicker ≤ 5% cần triệt ~88% flip-back → cần N ≈ 20, nhưng

- Tổng transition 116.911; flip-back 49.236 (42,1% — khớp MEASURE §7).
- Span (tick từ transition tới lần flip-back): p50 = 72, p75 = 120, p90 = 150,
  p95 = 150 (p90/p95 chạm trần cửa sổ 5 s = 150 tick — phân phối bị cắt phải).
  → N theo công thức `ceil(p/6)`: p50 → 12, p75 → 20, p90 → 25, p95 → 25.
  Tập ứng viên cố định: N ∈ {1, 12, 20, 25}.
- Phân phối theo bucket 6-tick (chu kỳ): 2:2793, 3:2546, 4:2489, 5:2557,
  6:2182, 7:2404, 8:2257, 9:1891, 10:1745, 11:1946, 12:1920, 13:1757, 14:1858,
  15:1602, 16:1695, 17:1566, 18:1581, 19:1296, 20:1368, 21:1119, 22:1277,
  23:1169, 24:928, 25:7290 (spike ở 25 = biên cửa sổ 150 tick, không phải
  điểm gãy thật).
- **Không có điểm gãy rõ**: bucket giảm dần đều ~2800 → ~900, không có knee.
  Theo delta §2 fallback nhánh 1 → báo cáo phân phối + dừng mục này, ghi cần
  tracking — NHƯNG vẫn chạy A/B thực chứng theo bước 2 của §2 (quy tắc chọn
  N là cơ học: flicker ≤ 5% + dwell ≤ 2×, không chọn theo cảm tính), để có số
  đo rồi mới áp fallback.
- Dwell trung gian (thời gian state trung gian tồn tại trước khi flip-back):
  p50 = 18 tick (3 chu kỳ), p75 = 66, p90 = 132, p95 = 144. Tỉ lệ flip-back
  có dwell trung gian ≤ N chu kỳ: N=1: 42,3%, N=4: 57%, N=12: 77,7%,
  N=20: 88,9%, N=25: 100%. Dwell trung vị toàn trận (baseline N=1): 30 tick.
- Sơ bộ cấu trúc: flicker ≤ 5% cần triệt ~88% flip-back → cần N ≈ 20, nhưng
  N=20 bắt dwell tối thiểu 120 tick = 4× baseline → vi phạm dwell ≤ 2×
  (≤ 60 tick). N=12: dwell tối thiểu 72 tick = 2,4× → cũng vi phạm. Hai điều
  kiện chọn N có thể loại trừ nhau với phân phối này — chờ số A/B thực chứng.

### A/B theo N

- **KHÔNG CHẠY — STOP ở step 0.** Phân phối flip-back đã verify xong
  (xem trên); A/B theo N và chọn N chưa làm.

### Quyết định §2

- **CHƯA LÀM (STOP ở step 0).**

## §3. REST_POS provisional 7 ô

- **CHƯA LÀM (STOP ở step 0).** Chỉ đọc chuẩn bị: `REST_POS` xây bằng code
  toàn null (`line-hold.ts:184-195`); `phaseDeformationOffset` (`:312-316`)
  trả `[rest − anchor]`; các vector kỳ vọng trong delta §3 khớp anchor
  fixture (LDM build_up [−14,0], LDM defence [0,−8], RDM defence [0,+8],
  LB/RB build_up/attack [+20,+1]/[+20,−1]).

## §4. Hình học LDM—RDM

- **CHƯA LÀM (STOP ở step 0).** Chỉ đọc chuẩn bị: vòng `triOtherEdgesActive`
  (`sim.ts:2397-2406`, veto `:2401` kiểm `NGẮT-đứt/phase/rest`); `lineState`
  (`line-hold.ts:213-259`) chỉ nhận boolean[].

## §5. Prediction P-b / P-c

- **CHƯA LÀM (STOP ở step 0).** Chỉ đọc chuẩn bị, đã verify bằng grep/đọc
  code: `updateAnticipation` đúng 2 call site (`sim.ts:2272` micro,
  `:3833` decide, cả hai đều destructure `scored` từ `scorePassTargets`);
  `scorePassTargets` (`:3448`, annotation `:3455`, local `:3492`, push
  `:3624`, `mLead` tính ở `:3543`); site mất bóng pre-kick duy nhất
  `:3294` (`changePossession(tick, "tackle won", ...)`); `resolvePassFlight`
  `:4324`, nhánh bóng ra ngoài `:4239-4241`; `issue()`/`appendRunEntry`
  `:1043`, `(rx,ry)` sau reflect `:1019`; `Sim.run()` `:5518`;
  `LinePrediction`/`createLinePrediction`/`resolve*` (`line-hold.ts:382-491`);
  export `lineHold` (`sim.ts:5599-5601`), shape `types.ts:317/324`.

## §6. D7-causal

- **CHƯA LÀM (STOP ở step 0).** Chỉ đọc chuẩn bị: `noteCycle` guard
  (`line-hold.ts:684-694`) là site append `phaseSwitches` theo delta §6;
  `LineTraceRecorder.export()` (`:733`) chưa có `suppressedFlips` /
  `phaseSwitches` / `counters`.

## Tổng kết cổng cứng §9

- §0 baseline: **CHỐT 210/213** (196 full suite + 14 rerun tuần tự; fail
  chỉ 3 cái đã biết).
- Step 0: **FAIL → STOP.** A/B paired-delta fail (offsides 3 vi phạm,
  corners 1 vi phạm) + D9 fail hẹp (seed 3 +1,17% > cap 1,0%) + suite fail
  (1 fail mới `line-hold.test.ts:369`). Flip giữ nguyên trên disk, chưa
  revert, chưa commit/push/deploy.
- §2–§6: **CHƯA LÀM** (STOP ở step 0 theo delta §1).
- Việc còn mở cho coordinator/ba: (a) quyết flip: revert `?? 0.25` về
  `?? 0`, hay giữ + hiệu chỉnh cổng (nới băng offsides/corners, cap D9,
  sửa test `:369` truyền gain tường minh); (b) sau quyết đó mới mở lại
  §2 (A/B hysteresis N ∈ {1,12,20,25} — phân phối đã verify sẵn).
