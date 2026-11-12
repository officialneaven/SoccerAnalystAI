# QC độc lập IMPLEMENTATION vòng fix orbit — scratch-qc-implement-orbit

- Cycle: `cycle-p1-perception-2026-11-09`. Branch: `feat/p1-perception`.
- Base: HEAD `cf8a346`. Thiết kế: `DESIGN-ORBIT.md` (QC PASS).
  Báo cáo implement: `IMPLEMENT-ORBIT.md` (20.120 B).
- QC: độc lập, chỉ đọc + chạy lại, KHÔNG sửa code, KHÔNG commit/merge/deploy/push.
- Ngày QC: 2026-11-12 (UTC). Phương pháp: mọi số trong báo cáo implement
  đều được đối chiếu bằng lệnh/grep/re-run trên disk; không tin lời báo cáo.

## Verdict tổng thể: ✅ PASS (với 4 Cần sửa ở mức báo cáo + 7 Khuyến nghị)

- **PASS nghĩa là:** implementation đúng §4 thiết kế, mọi số đo tái hiện,
  chẩn đoán STOP (3 fail mới = nhiễu quỹ đạo / test fragile, không phải
  break cấu trúc) đứng vững.
- **PASS KHÔNG nghĩa là được commit:** cổng **G-ORB-4 đang STOP** (suite
  191/195, 3 fail mới đúng như báo cáo) — quyết hướng xử lý thuộc về ba/parent.
- **0 finding Chặn đối với code.** Finding nặng nhất (F1) là ở BẰNG CHỨNG
  của báo cáo (G-ORB-6 đo trên quỹ đạo sai — thiếu half-time rest), và QC
  đã đo lại đúng quỹ đạo: cổng vẫn PASS nhưng biên chỉ còn 11 tick
  (589/600 thay vì 341/600). Không có verdict cổng nào bị lật bởi F1.

## 0. Phạm vi QC đã làm (bằng chứng chạy lại)

| Re-run QC | Kết quả | File bằng chứng |
|---|---|---|
| `node --test test/orbit.test.ts` trên cây fix | **6/6 PASS** | (stdout trực tiếp) |
| `node --test test/orbit.test.ts` trên cây baseline (copy vào rồi xóa) | **0/6 PASS** (cả 6 fail) | `qc-orbit-rerun-baseline.log` |
| Toàn bộ suite `node --test test/*.test.ts` trên cây fix | **191/195**, đúng 4 fail đã biết | `qc-orbit-rerun-suite.log` |
| `probe-orbit-ab.ts` toàn bộ 6 lượt | **byte-identical** với `probe-orbit-ab.json` | `qc-orbit-rerun-ab.json`, `qc-orbit-rerun-ab.log` |
| `probe-orbit-step0.ts` baseline seed 42 + postfix seed 42/2 | Số giống hệt JSON gốc (chỉ khác `engineRoot` + tên taker ở step0-seed42, xem F4) | `qc-orbit-rerun-step0-seed42.json`, `qc-orbit-rerun-postfix-seed42.json`, `qc-orbit-rerun-postfix-seed2.json` |
| `probe-orbit-step0.ts` postfix seed 1/3, 5400 s (không rest) | Seed 3 giống hệt JSON gốc (max 341); seed 1 mới: max 316 | `qc-orbit-rerun-postfix-seed1-5400s.json`, `qc-orbit-rerun-postfix-seed3-5400s.json` |
| `scratch-orbit-trace42.ts` trên cây baseline | Chữ ký orbit xác nhận (xem §2) | `qc-orbit-rerun-trace42.log` |
| `scratch-orbit-togk.ts` cả 2 cây | Baseline 3 attempt/1 success; fix 1 attempt/0 success — khớp báo cáo | `qc-orbit-rerun-togk-baseline.log`, `qc-orbit-rerun-togk-fix.log` |
| `scratch-orbit-sim117.ts` trên cây fix | 1 shot duy nhất: penalty tick 12612, Bruno, `nearestDef=undefined` | `qc-orbit-rerun-sim117.log` |
| QC variant step0 **có half-time rest** (mirror `Sim.run()`), seed 3 + seed 1, 5400 s | Seed 3 max **589** (không phải 341); seed 1 max **413** = đúng số A/B | `qc-orbit-step0-run.ts`, `qc-orbit-rerun-seed3-5400s-withrest.json`, `qc-orbit-rerun-seed1-5400s-withrest.json` |
| QC trace cửa sổ 589 tick (seed 3, corner) | Đi bộ thường, không orbit (xem §8) | `qc-orbit-trace589.ts`, `qc-orbit-rerun-trace589.log` |

- QC không sửa code: `git status engine/` sau QC vẫn chỉ `M engine/src/sim.ts`
  + `sim.ts.orbit-bak` + `test/orbit.test.ts` mới; file copy `orbit.test.ts`
  trong cây baseline đã xóa ngay sau khi chạy (xác nhận `ls` = không còn).
  QC chỉ thêm file `qc-orbit-*` dưới `cycles/cycle-p1-perception-2026-11-09/`.

## 1. Implement đúng §4 thiết kế — ✅ PASS

Diff duy nhất `engine/src/sim.ts.orbit-bak` → `engine/src/sim.ts`:
8 hunk unified (`diff -u | grep ^@@`): `-190`, `-1478`, `-1823`, `-2583`,
`-2783`, `-4857`, `-4884`, `-4930` — khớp đúng 8 thay đổi trong bảng §2
của IMPLEMENT-ORBIT.md, không có hunk nào khác (tổng 119 dòng diff).

| # | Báo cáo ghi | QC kiểm chứng (grep/sed trên disk) |
|---|---|---|
| ORBIT-1 | jog tại `sim.ts:1511` | ✅ `grep -n`: `p.effort = "jog"` tại :1511, `if (restartPending && p === taker)` tại :1510, comment nguyên nhân §2 tại :1503–1509 |
| ORBIT-2 const | `RESTART_WATCHDOG_TICKS = 1800` tại :199 | ✅ :199, comment hiệu chuẩn §0 kèm theo |
| ORBIT-2 counters | `watchdogWalkInterventions` + `watchdogSnapInterventions` tại :1860–1861 | ✅ đúng :1860–1861, khởi 0 |
| ORBIT-2 trigger | tại :2836, tăng đúng 1 lần | ✅ :2834 `if (!rp.watchdogWalk && tick - rp.sinceTick > 1800)`, :2835 latch, :2836 `watchdogWalkInterventions++`; guard `!watchdogWalk` + latch chết theo pending → không đếm đôi; branch `assignEffort` chỉ đọc flag (không có `++` nào ngoài :2836 — `grep -n watchdogWalkInterventions` chỉ thấy :1860, :2836) |
| ORBIT-2 branch | `assignEffort` :1489–1501, trước Slice 2, sau loose-ball | ✅ comment :1489, `if (... watchdogWalk)` :1498, `p.effort = "walk"` :1499; injured branch đứng trước (xem F2 về số dòng); loose-ball branch đứng trước (theo thiết kế §4.2, tương tác đã biết) |
| ORBIT-2 state | `sinceTick` + `watchdogWalk` tại :4916–4917; `startRestart` đặt tại :5020 | ✅ đúng cả hai |
| ORBIT-3 | `retreatTarget` :4945, call site :2623, fallback tâm sân + guard (1,0) | ✅ signature :4945 với tham số `taker`; call site :2623 truyền `restr.taker`; ngưỡng `d < 0.5` + hướng tránh taker + fallback `normalize(sign(55−x), sign(34−y))` + guard (0,0)→(1,0) trong thân hàm :4945–4981 |

- **Không đụng cấm:** `TURN_K / ABRAKE / TURN_MAX / D_PIVOT` — nội dung
  giống hệt giữa `.orbit-bak` và live, chỉ lệch +8 dòng do const watchdog
  chèn ở đầu; `grep` không thấy thay đổi nào ngoài 8 hunk trên
  (không snap heading, không sửa runKind / P1-USE / P1-REC, không hiệu
  chuẩn sàn goal-kick).
- **Backup:** `cmp engine/src/sim.ts.orbit-bak <(git show HEAD:engine/src/sim.ts)`
  → **BAK-MATCHES-HEAD** (251.562 B).
- **Cây baseline `trees/cf8a346-engine/`:** `diff -r` với `git archive HEAD engine`
  → mọi file tracked giống hệt; chỉ thừa 7 file untracked `src/sim.ts.vong0*-bak`
  (cũng đang có trong `engine/src/` live — snapshot working-tree hợp lệ,
  không phải file lạ; chúng là `.bak`, không được import, không ảnh hưởng
  `node --test`). `test/orbit.test.ts` không có trong cây baseline
  (đúng — QC copy vào rồi xóa).
- **O1 (khuyến nghị QC thiết kế):** T-ORB-2 assert tên đầy đủ
  `watchdogWalkInterventions = 1` hai lần trong `engine/test/orbit.test.ts`
  (sau latch và sau pickup) — ✅ đã làm.

## 2. Bước 0 + số chốt W/N/G-ORB-1 — ✅ PASS (với 1 lưu ý thời gian + 1 lưu ý provenance)

- **Mọi số §0 tái hiện từ JSON:** QC tính lại từ
  `probe-orbit-step0-seed{42,1,2,7}.json` — n/max/mean/median/p95/>600/>900/
  pending/restr/bip/goalKicks/byKind(max/mean/n) khớp từng số với bảng §0,
  kể cả: seed 7 corner max 200 (Saka pace 16, cách bóng 50,06 m — đúng
  `takerDist` trong JSON), throw-in seed 7 max 187, seed 42 cửa sổ dài thứ
  hai 126 (1051/126 = 8,34 ≈ "gấp 8,4 lần").
- **Hiệu chuẩn tái tạo được:** W = 200 → N = max(1800, 2×200) = 1800;
  G-ORB-1 = max(600, 2×200) = 600. Mọi W thường trong [126, 200] cho cùng
  số (như báo cáo ghi).
- **Loại 1051 khỏi W là hợp lệ — trace xác nhận chữ ký orbit §2:**
  QC re-run `scratch-orbit-trace42.ts` trên cây baseline, 36 mẫu:
  core (tick 32900–33700) dist **3,50–6,52 m**, |headingOff| 78,9–98,2°
  (20/27 mẫu trong 85–98°), sprint vCurr **5,29–7,12 m/s**; thoát ở
  tick ~33840–33900 khi clamp biên (x = 0,0 tại tick 33840, dist 1,53
  tại 33900). Taker bắt đầu cách bóng 3,27 m (đi bộ thường chỉ ~25 tick)
  nhưng kẹt 1051 tick với dao động không hội tụ — đúng chu trình giới hạn
  §2 (θ_stable > 90°, vận tốc hướng tâm âm), không phải cửa sổ thường.
  (Báo cáo ghi heading "~85–98°": thực đo core 78,9–98,2° — làm tròn chấp
  nhận được, không đổi kết luận.)
- **Lưu ý thời gian (không đổi kết luận):** "số chốt ghi TRƯỚC khi chạy A/B"
  không có bằng chứng thời gian độc lập — `IMPLEMENT-ORBIT.md` mtime
  02:35 sau `probe-orbit-ab.json` 02:33 (file viết xong sau A/B; vị trí
  §0 trước §6 trong file chỉ chứng minh cấu trúc, không chứng minh thời
  điểm). Tuy nhiên số chốt **không thể là tune theo A/B**: A/B không nhận
  G-ORB-1 làm đầu vào, và hiệu chuẩn tái tạo được hoàn toàn từ dữ liệu
  bước 0 (02:10–02:11, trước A/B 02:33). QC coi đây là điểm trình bày,
  không phải finding về số.
- **Lưu ý provenance (xem F4):** `probe-orbit-step0-seed42.json` có
  `taker: null` 12/12 (các seed khác có tên) vì `probe-orbit-step0.ts`
  được sửa lúc 02:11:01, giữa lần chạy seed 42 (02:10:55) và seed 1/2/7
  (02:11:07–17). Số đo không ảnh hưởng (QC re-run seed 42 bằng script
  hiện tại cho số giống hệt, chỉ thêm tên taker Bruno Fernandes).

## 3. Suite — ✅ tái hiện độc lập 191/195, đúng 4 fail

- QC re-run `node --test test/*.test.ts` (engine/): **195 test, 191 pass,
  4 fail**, `SUITE-EXIT:1` — `qc-orbit-rerun-suite.log`.
- 4 fail đúng danh sách báo cáo, không có fail nào khác:
  1. `d3-gk.test.ts:51` "no toGK attempt from the final third" —
     `expected some toGK attempts to remain` (toGK = 0 trên seed 42 cây fix).
  2. `d3-gk.test.ts:59` "short own-third GK recycle survives" —
     `expected surviving own-third GK recycle, got 0`.
  3. `restarts.test.ts:46` — `expected > 12 goal kicks across 4x1800s, got 5`
     (đã biết; baseline got 7 — xem §7c).
  4. `sim.test.ts:86` — `assert.notEqual(e.nearestDef, undefined)` tại `:117`.
- Đối chứng baseline: `baseline-3files.log` (của vòng implement) 20 test,
  19 pass, 1 fail duy nhất restarts:46 (got 7) — khớp; QC không cần chạy
  lại vì toGK/sim117 re-run (§7) đã xác nhận cả 3 fail mới đều PASS trên
  baseline theo cơ chế (toGK > 0, shot thường có nearestDef).
- Trước vòng này: 189 test / 188 pass / 1 fail — xác nhận từ
  `qc-step7fix-suite-rerun.log` (`ℹ tests 189, pass 188, fail 1`).
- G-ORB-2: `gk.test.ts:95` ("off-target shots exist…") **PASS** trong
  QC re-run — ✅.

## 4. Test mới orbit.test.ts — ✅ PASS, không vacuous

- Cây fix (QC re-run): **6/6 PASS** (0,56 s ở vòng implement; ~1,2 s ở QC).
- Cây baseline cf8a346 (QC copy file test vào, chạy, xóa ngay):
  **0/6 PASS — cả 6 fail**, gồm T-ORB-3 corner cho `d = 0` (target trùng
  điểm bóng — đúng hành vi suy biến cũ). Test phân biệt được, không vacuous.
- Nội dung test khớp DESIGN §5.3: T-ORB-1 pace 17 + pace 14 (6,5 m,
  lệch 120°, bound 300 tick); T-ORB-2 ép `sinceTick = -2000`, assert
  latch tick 1 + counter = 1 + effort walk tick 2 + hoàn tất + counter
  giữ 1 + snap = 0; T-ORB-3 ba case (tránh taker → (44,85; 34), đúng
  10,15 m; tâm sân → (65,15; 34); góc (0,68) → ≈ (7,18; 60,82)).

## 5. Probe cửa sổ post-fix — ✅ PASS (với F1: số seed 3 phải sửa thành 589)

Số trong `probe-orbit-postfix-seed*.json` khớp bảng §5 từng số
(n/max/mean/>600/pending/restr/bip/goalKicks/walk/snap); QC re-run
seed 42 và seed 2 cho **JSON byte-identical** với bản gốc
(`diff` rỗng). Watchdog **0/0 mọi lượt** (A/B 6 lượt + probe 5 lượt +
QC re-run).

| Seed | max (báo cáo) | QC re-run | Kết luận |
|---|---|---|---|
| 42 (1800 s) | 124 (was 1051) | 124, JSON identical | Stall biến mất ✅ |
| 1 (1800 s) | 133 | (JSON khớp; không re-run riêng — A/B với-rest 5400 s cho max 413, xem dưới) | ✅ |
| 2 (1800 s) | 486 corner | 486, JSON identical; corner Saka pace 16, 65,52 m | ✅, biên mỏng — xem §8 |
| 7 (1800 s) | 194 | (JSON khớp) | ✅ |
| 3 (5400 s) | **341** | **589 trên quỹ đạo thật (có rest)** — xem F1 | ⚠️ Cổng vẫn PASS nhưng số báo cáo sai |

- G-ORB-1: 124/133/486/194 ≤ 600 ✅. G-ORB-6: xem F1 — verdict PASS
  vẫn đứng trên quỹ đạo thật (589 ≤ 600), nhưng số 341 trong báo cáo
  là sai số đo.
- Chi tiết corner seed 2 (486): đi bộ thường hợp lý — jog pace 16
  = 4,64 m/s → 65,52 m ≈ 424 tick đi thẳng + xoay đầu ≈ 486. Không
  dao động orbit (không cần trace: đây là đi bộ xa, không phải kẹt
  gần bóng).

## 6. A/B 3 seed — ✅ PASS, tái hiện digit-for-digit toàn bộ

- QC re-run toàn bộ `probe-orbit-ab.ts`: 6/6 lượt cho số **giống hệt**
  `probe-orbit-ab.log` gốc, `diff qc-orbit-rerun-ab.json probe-orbit-ab.json`
  **rỗng** (byte-identical), `reproductionDigitForDigit: true` cả 6 lượt.
- Bảng §6 kiểm chứng lại từng ô từ JSON (QC tính lại mean):
  pass% 0,611 → 0,618 (**+0,007**); throw-in 20,3 → 12,3 (**−8,0**);
  lead 2,82 → 2,69 (**−0,13**); NOT_REACHED 214,0 → 201,3 (**−12,7**);
  save 0,333 → 0,393 (**+0,060**); offsides 10,0 → 11,7 (**+1,7**);
  thời gian chết mean 5452 → 4988 (**−464, −8,5%**);
  ball-in-play 0,9664 → 0,9692 (**+0,0028**); max window
  1051→373 / 288→413 / 332→486; watchdog 0/0 cả 6 lượt. Tất cả khớp.
- Lưu ý `reproductionDigitForDigit` chỉ so 11 headline field
  (goals/shots/passes/passFail/passPct/offsides/throwIn/goalKicks/
  corners/lockedSave/notReached) giữa tick-stepped probe và `Sim.run()`
  thuần — không so toàn bộ event stream. Đủ cho mục đích A/B (định
  nghĩa này ghi trong chính `probe-orbit-ab.ts`); QC không coi đây
  là phóng đại vì báo cáo không claim hơn thế.
- **Caveat offsides +1,7 — QC đồng ý "trong nhiễu":** baseline liên-seed
  7–14 (spread 7, lớn hơn shift 1,7); per-seed +5/−2/+2 (dấu lẫn lộn,
  không có hướng hệ thống); fix 11–12 (spread thu hẹp). Với n = 3 seed
  và đếm nhỏ, +1,7 không phải tín hiệu hồi quy. Mức tuyệt đối (11,7 so
  với băng P1 4,5) là tình trạng có sẵn của P1 (baseline đã 10,0),
  không phải do orbit gây ra — xem thêm §7 về cách đọc G-ORB-5.
- G-ORB-5 (so sánh, theo đúng DESIGN §5.2: "so với cây cf8a346"):
  các băng tuyệt đối P1 đã vỡ NGAY TRÊN BASELINE (pass% 0,602–0,621
  < 0,756; offsides 7–14 > 4,5; throw-in 18–24 > 12; NR 206–218 > 12;
  save 0–0,5 < 0,638; chỉ lead đạt 2,52–3,09 ≤ 6,15) — QC xác nhận
  từ `probe-orbit-ab.json`. Cách đọc so sánh của báo cáo là cách đọc
  duy nhất nhất quán với thiết kế; ⚠️ PASS (so sánh) với caveat
  offsides như trên là chính đáng.
- G-ORB-7: thời gian chết GIẢM mean −8,5% ✅ (không flag). Nhưng mean
  che biến động per-seed: seed 2 chết TĂNG 4167 → 5755 (+1588, +38%)
  trong khi seed 1 giảm 6698 → 4265. Xem R6.

## 7. Chẩn đoán STOP (G-ORB-4) — ✅ đứng vững cả 3 fail

### 7a. d3-gk ×2 — kết luận "nhiễu quỹ đạo" là cách đọc được ủng hộ mạnh nhất (không phải chứng minh)

QC re-run `scratch-orbit-togk.ts` cả 2 cây (5400 s, seed 42/1/2):

| Cây | seed 42 | seed 1 | seed 2 | Tổng attempt / success |
|---|---|---|---|---|
| Baseline cf8a346 | 1 attempt, 1 succ own | 1 attempt, 0 succ own | 1 attempt, 0 succ own | **3 / 1** |
| Fix orbit | 0 | 1 attempt, 0 succ own | 0 | **1 / 0** |

- Khớp đúng từng số báo cáo §7, kể cả cross-check: passes/shots/goals
  của probe toGK trùng headline A/B (baseline 675/11, 642/11, 663/4;
  fix 634/7, 676/9, 684/16).
- **Cơ chế recycle không chết cấu trúc:** cây fix vẫn có 1 attempt
  own-third (seed 1); `fromFinal = 0` trên CẢ HAI cây, mọi seed —
  structural ban còn nguyên (test :51 fail ở guard `toGK.length > 0`,
  không phải ở assert ban). Diff orbit không có đường nào tới pass
  targeting / chọn mục tiêu chuyền (chỉ effort taker + watchdog +
  retreatTarget).
- **Định lượng độ hiếm:** toGK ~1/trận (λ ≈ 1). Với Poisson(λ=1),
  P(0 attempt trong 1 trận 5400 s) ≈ 37%; P(tổng ≤ 1 attempt trong
  3 trận) ≈ 20%. Dịch chuyển 3→1 attempt, 1→0 success nằm gọn trong
  nhiễu Poisson — không có ý nghĩa thống kê. Ngược lại, **không loại
  trừ được** một yếu tố làm yếu recycle nhỏ có hệ thống: với n = 3,
  không có power để phân biệt. Kết luận đúng phải là: "nhất quán với
  nhiễu quỹ đạo; không có bằng chứng yếu đi có hệ thống" — báo cáo
  viết gần như vậy ("nhiễu quỹ đạo trên sự kiện hiếm, KHÔNG phải break
  cấu trúc"), QC chấp nhận, với điều kiện không đọc quá thành "đã chứng
  minh là nhiễu".
- Test :51 là guard `toGK.length > 0` trên ĐÚNG 1 seed — biên đúng
  1 event, fail ~37% ngay cả khi không có thay đổi hệ thống. Test :59
  là `ownSucc >= 1` trên 3 seed — biên đúng 1 event. Cả hai đều thuộc
  lớp fragile theo định nghĩa của chính suite (xem đánh giá (a) dưới).

### 7b. sim.test.ts:117 — ✅ test artifact, đã chứng minh bằng code

- QC re-run `scratch-orbit-sim117.ts` trên cây fix: seed 42, 600 s,
  **đúng 1 shot** — tick 12612, Bruno Fernandes, `nearestDef=undefined`,
  `detail=penalty placement=L dive=R onTarget=true targetY=31`. Khớp báo cáo.
- Code (`engine/src/sim.ts`): emit shot penalty tại **:4420** (retaken void)
  và **:4425** đều `{ distance: 11, expectation, outcomeFlag }` —
  **không có `nearestDef`**; mọi emit shot thường (:4143, :4161, :4194,
  :4227) và header (:4706) đều có `nearestDef`. Đây là hành vi có sẵn,
  không phải orbit thêm/bớt (diff orbit không chạm penalty path).
- Test (`engine/test/sim.test.ts:86–117`): quét seed [42,1,2,3] lấy seed
  đầu tiên có shot trong 600 s, rồi assert MỌI shot có `nearestDef` —
  giả định này sai với shot penalty. Chính test đã tự ghi là
  trajectory-fragile ("trace changes flip it", "scan for a window with
  shots instead"). Quỹ đạo mới (jog taker đổi timing) đưa một penalty
  thành shot duy nhất trong cửa sổ — fail là hệ quả của giả định sai
  + quỹ đạo đổi, không phải break cấu trúc. ✅ Chẩn đoán đứng.

### 7c. restarts:46 (đã biết) — ✅ chỉ ghi nhận, số đúng

- QC suite re-run: `expected > 12 goal kicks across 4x1800s, got 5`
  (cây fix). Baseline `baseline-3files.log`: got 7. Số 7 → 5 khớp báo cáo.
  Không hiệu chuẩn trong vòng này — đúng theo DESIGN §4.4/§5.4
  (quyết (a) riêng, vòng riêng).

### Đánh giá 3 hướng xử lý (QC không chọn — quyết của ba)

**(a) Sửa test cho bớt fragile rồi chạy lại suite — CHÍNH ĐÁNG, với 2 điều kiện.**

- **d3-gk — chính đáng hoàn toàn:** test đo sự kiện hiếm (λ≈1/trận)
  bằng ngưỡng ≥1 trên 1–3 trận thì fail ~37% do nhiễu ngay cả khi
  engine không đổi. Nới biên / nhiều seed hơn / assert dạng rate là
  tăng power thống kê, không phải né fail — MIỄN LÀ giữ nguyên hai
  assert cấu trúc: (i) ban final-third `fromFinal = 0`, (ii) recycle
  tồn tại (attempt > 0 trên đủ seed). Không được sửa bằng cách hạ
  ngưỡng xuống 0 (đó mới là né fail). Sau khi sửa test phải chạy lại
  suite và ghi rõ test đã đổi + lý do (không lặng lẽ đổi số).
- **sim.test.ts:117 — chính đáng một nửa, cần quyết phạm vi contract:**
  phần fragile (quét seed lấy shot đầu tiên) thì sửa là chính đáng;
  phần "miễn `nearestDef` cho shot penalty" thì **che một gap contract
  thật (dù nhỏ, có sẵn)**: penalty shot là shot event nhưng không mang
  tag mà contract yêu cầu ở mọi shot khác. QC xếp hạng:
  1. (tốt nhất) **thêm `nearestDef` vào emit penalty** (:4420/:4425) —
     làm contract đúng với mọi shot; grep toàn bộ `engine/test/` cho
     thấy không test nào khác assert `nearestDef`, và `penalty.test.ts`
     không assert shape của shot event, nên rủi ro hồi quy thấp
     (vẫn phải chạy suite sau khi sửa).
  2. (chấp nhận được) **lọc penalty ra khỏi vòng assert** với comment
     ghi rõ penalty shot không mang tag theo thiết kế hiện tại + coverage
     ở `penalty.test.ts`.
  3. (yếu nhất) miễn trong assert mà không ghi lý do — không nên.
  Quyết (1) vs (2) thuộc về ba/parent; cả hai đều không phải "hiệu
  chuẩn test để né fail" nếu ghi rõ lý do và giữ assert cho shot thường.

**(b) Chấp nhận hồi quy như nhiễu quỹ đạo — ĐỦ BẰNG CHỨNG ĐỂ CHẤP NHẬN, KHÔNG ĐỦ ĐỂ CHỨNG MINH.**

- Ủng hộ: cơ chế còn (attempt seed 1, ban còn), không có đường code
  từ diff tới recycle, số liệu nằm trong nhiễu Poisson (p ≈ 0,20),
  tiền lệ d3-gk đã từng fail/pass theo quỹ đạo ở L4/L5 (báo cáo ghi;
  QC không kiểm chứng lại tiền lệ này — ghi nhận là claim của báo cáo).
- Hạn chế: (b) đứng một mình thì suite vẫn đỏ 191/195, và mọi vòng sau
  sẽ mang 3 fail "đã biết" làm gate mờ đi. Nếu ba chọn (b), cần ghi
  waiver tường minh (3 fail này = known-fragile, kèm lý do Poisson +
  cơ chế còn) thay vì để đỏ lặng lẽ. (b) + (a) kết hợp là hướng sạch
  nhất: chấp nhận bản chất nhiễu, nhưng sửa test để suite xanh trở lại
  có ý nghĩa.

**(c) Xem lại ORBIT-1 — KHÔNG CÓ LÝ DO.**

- ORBIT-1 làm đúng việc thiết kế giao: stall 1051 tick (seed 42) và
  stall 50.760 tick (seed 3) đều biến mất trên quỹ đạo thật (max 589,
  xem F1); 6/6 test mới pass và phân biệt được; watchdog 0 can thiệp;
  thời gian chết giảm. Không có bằng chứng nào nối jog taker với việc
  yếu recycle (quyết định recycle xảy ra sau pickup, trong machinery
  chuyền không bị diff chạm tới). Quay lại ORBIT-1 nghĩa là mở lại
  stall + phải đi fallback §6(a)/(b) của thiết kế với chi phí cao hơn.
  QC không khuyến nghị (c).

## 8. Biên G-ORB-1 mỏng — ⚠️ cổng còn đúng quy tắc, nhưng lý do 2× đã vỡ; corner là loại ràng buộc

- **Cổng 600 còn đúng quy tắc theo chữ:** G-ORB-1 = max(600, 2×W) với
  W = 200 đo pre-fix → 600; mọi max post-fix đo được (1800 s: 486;
  5400 s quỹ đạo thật: 589) đều ≤ 600. QC **không đề xuất đổi cổng
  trong vòng này**.
- **Nhưng lý do 2× đã vỡ:** hệ số 2× trên W pre-fix (2×200 = 400)
  được thiết kế để bao chi phí jog chậm hơn; W post-fix đã là 486
  (1800 s) và 589 (5400 s quỹ đạo thật) — 2×486 = 972 > 600, 2×589 =
  1178 > 600. Áp lại quy tắc trên cây post-fix sẽ cho cổng 972–1178,
  tức cổng 600 hiện tại **chặt hơn** mức quy tắc sẽ cho — giữ 600 là
  bảo thủ, không phải tune cho pass. Vấn đề nằm ở chiều ngược: một
  cửa sổ thường trên cây post-fix có thể vượt 600 mà không có lỗi nào.
- **Corner là loại ràng buộc, có căn cứ code:** `takeCorner`
  (`sim.ts:4592–4600`) chọn taker theo crossing cao nhất trong TOÀN BỘ
  cầu thủ outfield của đội — **không giới hạn khoảng cách**. Taker có
  thể ở xa điểm phạt góc tới ~70–90 m. QC đo được trên quỹ đạo thật:
  corner seed 3, Saka pace 16, **69,24 m → 589 tick** (chỉ cách cổng
  11 tick, 1,8%). Trace QC (`qc-orbit-trace589.ts`) xác nhận đây là
  đi bộ thường, không phải orbit: dist giảm đơn điệu 67,31 → 3,74
  (19/19 mẫu), heading lệch tối đa 1,6°, effort jog, vCurr ổn định
  3,53 m/s (mệt hiệp 2 — 69,24 m / 3,53 m/s ≈ 588 tick, khớp 589).
  Chiếu theo đó: corner ~75 m ở tốc độ jog mệt 3,5 m/s ≈ 643 tick
  > 600 — **một corner thường hoàn toàn có thể fail G-ORB-1**. Báo cáo
  §8 đã cảnh báo đúng hướng ("corner ~80 m có thể chạm/vượt 600");
  QC nâng mức: không còn là giả thuyết — đã quan sát 589/600.
- **Khuyến nghị cho vòng sau (không tự đổi cổng):** cổng theo loại
  restart (corner riêng, vì chỉ corner chọn taker không theo khoảng
  cách; throw-in/indirect FK chọn nearest nên bị chặn bởi đội hình),
  hoặc hiệu chuẩn lại W trên cây post-fix theo đúng quy tắc §5.1
  (lưu ý: làm vậy sẽ NỚI cổng lên ~1178 — cần ba quyết có chấp nhận
  nới hay giữ 600 chặt + cổng corner riêng).

## 9. Kiểm tra IMPLEMENT-ORBIT.md — đối chiếu từng mục

| Mục báo cáo | QC |
|---|---|
| §0 phân phối bước 0 | ✅ Khớp từng số với 4 JSON (xem §2). |
| §0 số chốt W/N/G-ORB-1 | ✅ Tái tạo được từ dữ liệu; vị trí §0 trước §6 trong file; thời gian "chốt trước A/B" không có bằng chứng độc lập (xem §2) — không đổi kết luận. |
| §1 backup + cây baseline | ✅ `cmp` BAK = HEAD; tracked files trong cây = `git archive HEAD engine`; 7 file `.bak` thừa là untracked, có cả ở live. |
| §2 thay đổi code (file:dòng) | ✅ Tất cả dòng khớp, trừ F2 (:1463 là số pre-edit). |
| §3 test mới | ✅ 6/6 fix, 0/6 baseline (QC re-run cả hai). |
| §4 suite | ✅ 191/195, đúng 4 fail (QC re-run); baseline 19/20 (log). |
| §5 probe cửa sổ | ✅ 1800 s khớp + re-run identical; ❌ seed 3 5400 s: số 341 là quỹ đạo không-rest (F1). |
| §6 A/B | ✅ Toàn bộ bảng khớp + re-run byte-identical. |
| §7 bảng cổng G-ORB-1..7 | G-ORB-1 ✅, G-ORB-2 ✅ (gk.test.ts:95 PASS), G-ORB-3 ✅ (0/0; phần "suite" xem R4), G-ORB-4 ❌ FAIL đúng như báo cáo, G-ORB-5 ⚠️ PASS (so sánh) với caveat offsides đã đánh giá, G-ORB-6 ✅ PASS nhưng số phải sửa 341 → 589 (F1), G-ORB-7 ✅ (chết −8,5%; per-seed xem R6). |
| §7 chẩn đoán STOP | ✅ Cả 3 fail đã kiểm chứng độc lập (xem §7a/b/c). |
| §8 việc còn mở | ✅ Đúng; QC bổ sung bằng chứng corner 589/600 làm §8 nặng hơn (xem §8). |
| Không đụng file dirty thread khác | ✅ Diff orbit chỉ `engine/src/sim.ts` + 2 file mới của vòng. Hai file `modern-football/` (`70-football-brain-index.md` 02:11:15, `knowledge-update-state.md` 02:11:50) có mtime rơi vào cửa sổ vòng orbit, nhưng nội dung diff là cập nhật chỉ mục dossier chiến thuật 121–145 (file dossier 141–145 tạo 00:12–00:46, trước vòng orbit) — không phải sửa của vòng orbit. Câu "git status chỉ thấy M engine/src/sim.ts + 2 file untracked mới của vòng này" trong §2 là imprecise nếu đọc như mô tả toàn bộ working tree (tree vốn đã dirty nhiều thread) — xem F3. File FC27 (`cycles/FC27-MECHANISMS-QUEUE.md`, mtime 2026-11-07) không bị đụng. |

## Findings

### Chặn — không có

### Cần sửa

- **F1 — Số G-ORB-6 trong báo cáo sai quỹ đạo đo (mức: báo cáo, không phải code).**
  `probe-orbit-step0.ts` không gọi `refreshTeamRoles(0)` và không làm
  half-time rest (+12 energy tại tick 81000) như `Sim.run()` làm
  (`sim.ts: run()` — kickoff + refreshTeamRoles + rest tại 81000).
  `refreshTeamRoles` là pure (không RNG — `sim.ts:5175`, chỉ đổi role
  khi phase đổi; `kickoff` đã gọi nó ở :5195) nên phần lệch duy nhất là
  rest. Với 1800 s (54.000 tick < 81.000) rest không bao giờ kích hoạt
  → §0/§5 1800 s hoàn toàn hợp lệ. Nhưng seed 3 5400 s đo trên quỹ đạo
  không-rest: max thật trên quỹ đạo `Sim.run()` là **589** (corner Saka
  69,24 m), không phải 341; n = 45 (không phải 38), pending 6347
  (không phải 4689), bip 0,9491 (không phải 0,9617). Cổng G-ORB-6 vẫn
  PASS (589 ≤ 600) nhưng biên chỉ còn 11 tick. **Sửa:** IMPLEMENT-ORBIT.md
  §5/§7 sửa max seed 3 thành 589 + chi tiết corner; §8 sửa item
  "throw-in 341" (trên quỹ đạo thật throw-in max là 325, Eze 33,15 m);
  probe step0 cho lần đo 5400 s sau này phải mirror `Sim.run()` (QC đã
  để sẵn `qc-orbit-step0-run.ts`).
  Bằng chứng: `qc-orbit-rerun-seed3-5400s-withrest.json` (max 589),
  `qc-orbit-rerun-seed1-5400s-withrest.json` (max 413 = đúng số A/B,
  xác nhận giả thuyết rest), `qc-orbit-rerun-trace589.log`.
- **F2 — Số dòng injured branch trong §2 là số pre-edit.**
  Báo cáo ghi "injured branch (:1463)"; trên file post-edit nó ở **:1471**
  (`if (p.injured)`, `assignEffort` bắt đầu :1469) — lệch +8 dòng đúng
  bằng const watchdog chèn ở đầu file. Thứ tự (injured trước watchdog)
  vẫn đúng; chỉ sửa số dòng (hoặc ghi rõ là số pre-edit).
- **F3 — Câu về `git status` trong §2 gây hiểu lầm.**
  "git status chỉ thấy M engine/src/sim.ts + 2 file untracked mới của vòng
  này" không đúng nếu đọc như mô tả toàn bộ working tree (tree có hàng
  chục file dirty/untracked từ các thread khác). Sửa thành "vòng này chỉ
  sửa `engine/src/sim.ts` + thêm 2 file mới" và ghi chú hai file index
  `modern-football/` chạm mtime 02:11 trong cửa sổ vòng là việc của thread
  chiến thuật (nội dung dossier 121–145), không phải của vòng orbit.
- **F4 — Provenance `probe-orbit-step0-seed42.json`.**
  File này có `taker: null` 12/12 cửa sổ (các seed khác có tên) vì
  `probe-orbit-step0.ts` được sửa lúc 02:11:01, giữa lần chạy seed 42
  (02:10:55) và seed 1/2/7 (02:11:07–17). Số đo không sai (QC re-run
  bằng script hiện tại cho số giống hệt, chỉ thêm tên taker
  Bruno Fernandes) — chỉ cần ghi chú 1 dòng về phiên bản probe khi
  trích số seed 42. (Không cần chạy lại; QC đã chạy lại.)

### Khuyến nghị

- **R1 — Cổng G-ORB-1 cho vòng sau (quan trọng nhất):** xem §8. Corner
  chọn taker không giới hạn khoảng cách; đã quan sát corner thường
  589/600 trên quỹ đạo thật. Đề xuất cổng theo loại restart (corner
  riêng) hoặc hiệu chuẩn lại W trên cây post-fix — quyết của ba, không
  tự đổi trong vòng này.
- **R2 — (a) cho d3-gk là chính đáng nếu giữ assert cấu trúc:** xem §7,
  đánh giá (a). Ngưỡng ≥1 trên 1–3 trận với λ≈1/trận thì fail ~37% do
  nhiễu; nới biên/nhiều seed/rate-based là tăng power, không phải né fail.
- **R3 — (a) cho sim.test.ts:117 cần quyết phạm vi contract:** xem §7,
  đánh giá (a). Ưu tiên (1) thêm `nearestDef` vào emit penalty
  (:4420/:4425) hoặc (2) lọc penalty ra khỏi vòng assert có comment;
  không miễn lặng lẽ.
- **R4 — G-ORB-3 phần "suite":** 0 can thiệp trong suite không được đo
  trực tiếp bằng counter mà suy ra từ tính deterministic: mọi lượt chạy
  match trong suite đều là prefix của các quỹ đạo đã probe (max < 1800
  tick) nên không thể latch. Suy luận này đúng, nhưng vòng sau nên đọc
  counter ra khỏi suite run một cách tường minh nếu muốn trích dẫn suite
  cho G-ORB-3.
- **R5 — Offsides +1,7:** trong nhiễu liên-seed baseline (7–14), dấu
  per-seed lẫn lộn; không phải tín hiệu hồi quy ở n = 3. Mức tuyệt đối
  là vấn đề P1 có sẵn, không phải của vòng orbit.
- **R6 — Báo cáo dead time per-seed trong A/B sau này:** mean −8,5%
  che seed 2 tăng +38% (4167 → 5755). Số đã có trong JSON; chỉ cần
  hiện ra trong bảng.
- **R7 — O1 đã xong:** T-ORB-2 assert tên counter đầy đủ — không còn việc.

## Kết luận QC

- Implementation ORBIT-1/2/3 đúng thiết kế từng dòng; backup + cây
  baseline nguyên vẹn; số đo bước 0, suite, test mới, probe cửa sổ
  (1800 s), A/B đều tái hiện độc lập — A/B tái hiện **byte-identical**.
- Chẩn đoán STOP đúng: d3-gk ×2 là sự kiện hiếm ở biên 1 event
  (nhất quán với nhiễu Poisson, cơ chế recycle còn, ban final-third
  còn); sim.test.ts:117 là test giả định sai về shot penalty
  (hành vi có sẵn, không do orbit); restarts:46 đã biết (7 → 5).
- Một sai số đo trong báo cáo (F1: seed 3 5400 s 341 → 589 trên quỹ
  đạo thật) không lật cổng nào, nhưng thu biên G-ORB-6 còn 11 tick và
  xác nhận cảnh báo corner ở §8 là đã gần thành hiện thực — vòng sau
  phải xử lý cổng corner trước khi nó fail oan một cửa sổ thường.
- **QC verdict: PASS** — implementation + chẩn đoán STOP đứng vững.
  Không được commit cho tới khi ba quyết hướng xử lý G-ORB-4
  (đánh giá (a)/(b)/(c) ở §7; QC khuyến nghị hướng (a) + (b) kết hợp,
  không khuyến nghị (c)).
