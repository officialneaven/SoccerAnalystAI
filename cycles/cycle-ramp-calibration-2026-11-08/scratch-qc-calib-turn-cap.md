# QC ĐỘC LẬP — CALIB-TURN-CAP (hiệu chuẩn turn-cap + vAllow bằng branch-and-compare)

- File QC: `cycles/cycle-ramp-calibration-2026-11-08/scratch-qc-calib-turn-cap.md`
- File được QC: `cycles/cycle-ramp-calibration-2026-11-08/CALIB-TURN-CAP.md` (162 dòng, 18.791 byte — khớp mô tả task)
- Ngày QC: 2026-11-08 ~23:57 +07. QC bằng lệnh/grep/script trên disk, không tin lời báo cáo.
- Phạm vi QC: repo/branch/diff, toàn bộ số headline + lead (3 seed + 5 seed), cổng cứng /8, suite logs, điều tra T5 (probe logs + code test), phát hiện thêm (peakSpeed/Tzolis/tackle/năng lượng), khuyến nghị, đơn vị TURN_K.

## Verdict: PASS — không có finding Chặn

Mọi số chính trong báo cáo đã tính lại từ evidence trên disk và khớp. Không branch nào bị merge, không có thay đổi lén, không có số sai ở bảng chính. 4 finding "Cần sửa" đều là phát biểu quá/sai số nhỏ trong văn bản (§4, §6.1, §6.2), không đổi kết luận nào; 1 Khuyến nghị về ghi chú phạm vi (§6.5).

## 1. Repo / branch / working tree — ĐÚNG

| Kiểm tra | Lệnh | Kết quả |
|---|---|---|
| Baseline commit | `git log --oneline -1 94697f0` | `94697f0 Baseline v10 (L8 pivot b, P0 STOP -> Danny option 6: keep v10 as new baseline)` ✓ |
| Branch (8) | `git rev-parse --short diag/calib-X` | turn450 `cf80e50`, turn600 `15543e3`, turnk3 `3f126b4`, turnk4 `8c71939`, pivot4 `5a3850d`, pivot5 `3b19f45`, abrake6 `e4638bc`, abrake8 `a18d332` — khớp từng hash ✓ |
| Working tree | `git branch --show-current`, `md5sum engine/src/sim.ts` | main `94697f0`, sim.ts `d91d11b6b410e4e96d8c7f3628b3dd67` ✓ |
| Merge check | `git branch --merged main` | Chỉ có `main` — không branch nào bị merge ✓ |
| Driver | `driver.log` (219 dòng) | 16/16 lần đo headline+lead `exit=0`, 0 marker FAIL, kết thúc trên main `94697f0` với sim.ts md5 `d91d11b6` ✓ |
| Evidence | `ls` cycle dir | Đủ 8 headline JSON + 8 lead JSON + 2 headline/lead 5-seed + 9 suite log + `apply-calibration.py` + `run-calibration.sh` + `driver.log` + `branches.log` + `probe-t5*.ts` + 5 probe log ✓ |

Lưu ý (không phải finding): working tree có file modified chưa commit (`cycles/FC27-MECHANISMS-QUEUE.md`, vài file `modern-football/`) — không liên quan vòng hiệu chuẩn (không phải `engine/src/sim.ts`), báo cáo không tuyên bố tree sạch nên không sai. Các lỗi `subprocess.output_drain_timeout` trong quá trình chạy coordinator (ghi trong handoff) không để lại hậu quả trên disk: mọi JSON tính lại khớp, mọi lần đo `exit=0`, không file nào thiếu/trống.

## 2. Mỗi branch đúng 1 biến — ĐÚNG (đọc full diff)

Mỗi branch đúng 1 dòng trong `engine/src/sim.ts`, đúng hằng số và đúng giá trị:

| Branch | Diff |
|---|---|
| turn450 | `TURN_MAX 300 → 450` (`sim.ts:158`) |
| turn600 | `TURN_MAX 300 → 600` (`sim.ts:158`) |
| turnk3 | `TURN_K 2.0 → 3.0` (`sim.ts:159`) |
| turnk4 | `TURN_K 2.0 → 4.0` (`sim.ts:159`) |
| pivot4 | `D_PIVOT 3.0 → 4.0` (`sim.ts:162`) |
| pivot5 | `D_PIVOT 3.0 → 5.0` (`sim.ts:162`) |
| abrake6 | `ABRAKE 4.0 → 6.0` (`sim.ts:157`) |
| abrake8 | `ABRAKE 4.0 → 8.0` (`sim.ts:157`) |

`apply-calibration.py:60` assert đúng 1 match/pattern. Không có thay đổi lén.

Công thức §1 kiểm chứng lại bằng tính tay:
- TURN_RATE(v) = TURN_MAX/(1+v/TURN_K): TURN_K 3,0 → 180 deg/s @2 m/s, 90 @7 m/s ✓; TURN_K 4,0 → 200 @2, 109 @7 ✓; TURN_MAX 450 → 225 @2, 100 @7 ✓; TURN_MAX 600 → 300 @2, 133 @7 ✓ (v10: 150 @2, 67 @7 ✓).
- vAllow = √(2·ABRAKE·d): ABRAKE 6 → √(12d), +22% so với √(8d) (√1,5 = 1,2247) ✓; ABRAKE 8 → √(16d), +41% (√2 = 1,4142) ✓.
- Đơn vị TURN_K: code ghi `const TURN_K = 2.0; // m/s` — báo cáo viết "m/s" là ĐÚNG (xem §9).

## 3. Bảng headline §2 — tính lại từ JSON, khớp 100%

Script QC (`/tmp/qc-calib-recompute.py`) tính lại mọi ô từ `headline-*.json` + `lead-*.json` (3 seed 42/1/2), đối chiếu với bảng báo cáo: **0 sai lệch** — stand, shots, goals, pass%, offsides, throw-in, save, mean lead, NOT_REACHED, through-ball, recvDisp median, exactDisp median (= trung bình 3 median per-seed, như báo cáo ghi), recvStatic, energyEndMean, sprintTickShare, wallBackstop, fouls, suite, % khôi phục về L5c, goals per-seed, reproduction 3/3 True ở cả 9 cột (v10 + 8 branch).

Điểm kiểm tra nổi bật (tính lại):
- Stand: v10 46,2% → turn450 27,4 / turn600 27,9 / turnk3 27,1 / turnk4 27,3 / pivot4 32,0 / pivot5 27,7 / abrake6 27,5 / abrake8 36,1 ✓.
- % khôi phục: 108 / 105 / 110 / 109 / 82 / 106 / 107 / 58 ✓ (mẫu (46,2−X)/(46,2−28,8)).
- Suite: 164 / 163 / 163 / 163 / 164 / 164 / 163 / 162 / 164 — khớp `ℹ pass` trong từng suite log ✓.
- Baseline tái dùng số vòng chẩn đoán: `headline-baseline.json` (diag dir) khớp cột v10; suite baseline chạy lại trong vòng này 164/168 đúng 4 fail đã biết (2× d3-gk, foul, goal-kick) ✓.

## 4. Cổng cứng /8 — đếm lại từng cổng, khớp báo cáo

Hai cổng suite là test cụ thể (QC phải xác định tên test vì log không ghi tên "foul fields"/"goal-kick floor"):
- Foul floor = `foul carries intent mechanism fields`: ✖ ở baseline ("expected fouls across 3 seeds, got 12"), ✔ ở cả 8 branch.
- Goal-kick floor = `goal kicks lead to a GK distribution (or an 8s corner), never a stall`: ✖ ở baseline ("expected > 12 goal kicks across 4x1800s, got 12"), ✔ ở cả 8 branch.

| Cột | Metric qua (pass/off/TI/save/lead/NR) | Suite (2) | Tổng | Báo cáo |
|---|---|---|---|---|
| v10 | 2 (pass, NR) | 0 | **2/8** | 2/8 ✓ |
| turn450 | 3 (pass, lead, NR) | 2 | **5/8** | 5/8 ✓ |
| turn600 | 3 (pass, lead, NR) | 2 | **5/8** | 5/8 ✓ |
| turnk3 | 3 (pass, lead, NR) | 2 | **5/8** | 5/8 ✓ |
| turnk4 | 3 (pass, lead, NR) | 2 | **5/8** | 5/8 ✓ |
| pivot4 | 2 (pass, save) | 2 | **4/8** | 4/8 ✓ |
| pivot5 | 2 (pass, lead) | 2 | **4/8** | 4/8 ✓ |
| abrake6 | 2 (pass, lead) | 2 | **4/8** | 4/8 ✓ |
| abrake8 | 3 (pass, lead, NR) | 2 | **5/8** | 5/8 ✓ |

## 5. Xác nhận 5 seed — khớp, cảnh báo biên mong manh ĐƯỢC XÁC NHẬN

Seeds 42/1/2/7/13, reproduction 5/5 True cả 2 branch:

| Metric | turnk3 5-seed | turn600 5-seed |
|---|---|---|
| stand | 27,0% ✓ | 28,2% ✓ |
| goals | 3,00 ✓ (per-seed 3/4/2/4/2) | 3,20 ✓ (0/3/3/4/6) |
| save | 58,3% ✓ | 63,6% ✓ |
| mean lead | 5,88 ✓ | 6,09 ✓ |
| offsides | 19,40 ✓ (seed 7/13: 24/23 ✓) | 17,60 ✓ |
| Cổng cứng | 5/8 ✓ | 5/8 ✓ |

- Save turn600 lật 76,9% (trên band) → 63,6% (dưới band 0,2 pp) ✓; offsides turnk3 xấu đi 16,67 → 19,40 ✓; seed 13 của turn600 có 6 bàn ✓ — cảnh báo QC vòng trước được xác nhận bằng số liệu.
- turnk3 ổn định hơn turn600 qua 2 bộ seed: goals 3,00 → 3,00 (turn600: 2,00 → 3,20), save 57,1% → 58,3% (turn600: 76,9% → 63,6%) ✓.

## 6. Điều tra T5 — kết luận "test artifact" ĐỨNG, bằng chứng trực tiếp khớp từng số

Đọc code test `engine/test/amend-d.test.ts:55–134`: assertion (ii) là `b.snapOffsets.length > 0 && b.snapOffsets[0] <= 2` với thông điệp "was never snapped (offsets: )"; `snapOffsets` chỉ được ghi khi `tick > startTick` trong lúc flight còn active — flight 1-tick không có tick quan sát nào nên (ii) fail dù engine giữ đúng. Assertion (i) (`maxPostKickOvershoot <= 0,35`) bắt đầu từ `-Infinity` nên flight không có tick quan sát tự pass (i).

Bằng chứng trực tiếp trong probe log — khớp từng số:
- novalow — Rashford: `kickOver=7.89 duration=1 resolveOver=0.09 maxPostKick=no-obs-tick snapOffsets=[] backstopDelta=1` ✓.
- noturncap — Saka: `kickOver=0.55 duration=1 resolveOver=0.1 maxPostKick=no-obs-tick snapOffsets=[] backstopDelta=1` ✓.
- noturncap — Šeško: `kickOver=4.94 duration=1 resolveOver=4.94 maxPostKick=no-obs-tick snapOffsets=[] backstopDelta=0` ✓; kick ở tick 162000 được chứng minh: probe flush đặt `endTick = 162001`, duration = 1 ⇒ startTick = 162000 (tick cuối của vòng lặp 1..162000) ✓.

Bằng chứng toàn cục (exact replica, 5 log): **(i)-violations = 0 trên mọi branch** (turn600, turnk3, pivot5, abrake6, noturncap) ✓; mọi flight FAIL đều `maxPostKick=no-obs` ✓; số flight FAIL: abrake6: 3, turn600: 2, pivot5: 2, turnk3: 1 ✓ — đúng như báo cáo. T5 PASS ở turn450, turnk4, pivot4, abrake8, baseline ✓ (không có trong danh sách ✖ của các suite log đó). Thông điệp fail trong suite log turnk3: "receiver Kai Havertz 0.02 m beyond at kick was never snapped (offsets: )" — khớp FAIL line của exact replica turnk3 ✓.

## 7. Suite theo branch (§3) — danh sách fail khớp từng log

Đọc toàn bộ `^✖` trong 9 suite log, đối chiếu §3:

| Branch | Fail (ngoài 2× d3-gk) | Khớp §3 |
|---|---|---|
| turn450 | no-bare-flags, T-L8-03a, T-L8-03d(iii) | ✓ |
| turn600 | T5, T-L8-03a, T-L8-03d(iii) | ✓ |
| turnk3 | T5, T-L8-03a, T-L8-03d(iii) | ✓ |
| turnk4 | T-L8-03a, T-L8-03d(iii) | ✓ (T5 PASS) |
| pivot4 | T-L8-03d(iii), carrier-backward | ✓ |
| pivot5 | T5, T-L8-07a, T-L8-03d(iii) | ✓ |
| abrake6 | T5, tackle, T-L8-02b, T-L8-07a | ✓ |
| abrake8 | T-L8-02b, T-L8-07a | ✓ (T5 PASS) |

Chi tiết fail thật kiểm chứng từ assertion message trong log:
- turn450 "no bare flags": `assert.ok(intercepted.length > 0)` fail, test `event-contract.test.ts:68`, cửa sổ `config(42, 900)` ✓.
- pivot4 carrier lùi: "carrier Christos Tzolis moved backward: 108.93486883205496 -> 105.1507845427886" (−3,78 m) ✓.
- pivot5: "Martín Zubimendi: peakSpeedInstant 9.6 > 9.45" ✓.
- abrake6: "Matthijs de Ligt: peakSpeedInstant 146.75 > 9.45" ✓; tackle: "expected a won tackle" ✓.
- abrake8: "Matthijs de Ligt: peakSpeedInstant 66.92 > 9.45" ✓.
- T-L8-02b: abrake6 "arrival speed 4.7437239274900165 outside [2.0, 4.2]" (báo cáo: 4,74 ✓); abrake8 "arrival speed 5.39822304753187" (báo cáo: 5,40 ✓).
- "Fail theo thiết kế" cho T-L8-03a/03d(iii) là chính đáng: 03a assert cua 180° ở sprint ≥ ~2,7 s (hồ sơ TURN_MAX 300/TURN_K 2,0); 03d(iii) assert ở d = 3,01 m heading xoay tối đa 1 cap step (~0,05 rad, cap ~86 deg/s ở 5 m/s) — cả hai đều hard-code hằng số v10, nên đổi TURN_MAX/TURN_K/D_PIVOT làm chúng fail mà không phải hồi quy hành vi. Nhất quán: 03a chỉ fail ở 4 branch đổi turn-rate, 03d(iii) fail ở cả 8 branch (đổi turn-rate làm cap step vượt 0,06 rad; đổi D_PIVOT làm snap nổ ở 3,01 m) ✓.

## 8. Các kết luận §6 — kiểm chứng

- **6.1 turnk3 tốt nhất:** stand 27,1%/27,0% thấp nhất ✓; lead 5,80/5,88 thấp nhất ✓ (3-seed: 5,80 < 5,85 turn450; 5-seed: 5,88 < 6,09 turn600); goals 3,00 → 3,00 ổn định tuyệt đối ✓; 5/8 cả 2 bộ seed ✓. Suite 163/168, fail mới chỉ T5-artifact + 2 assert thiết kế ✓.
- **6.1 các nhận xét khác:** turn450 goals 4,00 cao nhất ✓; turnk4 save thấp nhất nhóm turn-cap (54,2% < 57,1/60,0/76,9) ✓ và throw-in tệ nhất (43,00, max toàn vòng) ✓; pivot4 save VÀO band 70,6% — duy nhất trong 8 branch ✓; pivot5 shots 26,33 gần thật nhất (thật ~25,6) ✓, save 74,3% sát biên trên (trượt 0,5 pp) ✓; abrake8 save tệ nhất 41,2% ✓.
- **6.2 KHÔNG merge turnk3:** trượt 3/8 trên 5 seed với biên lớn — offsides 19,40, throw-in 39,60, save 58,3% ✓. (Nhưng xem QC-B-02: câu "hỏng ở MỌI branch" sai cho save.)
- **6.3 Sàn ~27%:** stand nhóm turn-cap 27,1–27,9% (chênh 0,8 pp) ✓; ABRAKE 6,0 cũng 27,5% ✓ — plateau có thật trong số liệu.
- **6.4 ABRAKE không đơn điệu:** 4,0 → 46,2%; 6,0 → 27,5%; 8,0 → 36,1%; ∞ (novalow, diag round) → 36,1% (kiểm chứng `headline-novalow.json`: stand 0,361 ✓). Giả thuyết snap/backstop ghi BLANK, không viết quá ✓.
- **6.5 Năng lượng:** energyEndMean v10 55,7 → turn-cap + abrake6: 35,0–36,5 ✓ (35,1 / 36,5 / 35,0 / 35,7 / 35,9); sprintTickShare 0,086 → 0,101–0,109 trong nhóm đó ✓ (xem QC-R-01 về phạm vi ghi).

## 9. Lỗi tự phát hiện của builder + đơn vị TURN_K — ĐÚNG

- "turnk4 không phải save thấp nhất — abrake8 41,2% mới thấp nhất": save thấp nhất toàn vòng là abrake8 41,2% ✓; turnk4 54,2% chỉ thấp nhất trong nhóm turn-cap ✓.
- "TURN_K 2,0 → 3,0 m/s": code `engine/src/sim.ts` ghi `const TURN_K = 2.0; // m/s` — đơn vị m/s đúng theo code (TURN_K chia vận tốc m/s trong mẫu số `1 + v/TURN_K`, nên đồng nhất đơn vị với v) ✓. Không có lỗi đơn vị.

## Findings QC

### Cần sửa (không chặn — sai số/phát biểu quá trong văn bản, không đổi kết luận)

- **QC-B-01 (§4, sai số):** "(turn600: 428 flights; turnk3, pivot5, abrake6 tương tự)" — tổng retreat flights tính từ header `seed …: retreat=` trong các exact-replica log: **turn600 = 447** (156+138+153), turnk3 = 488, pivot5 = 500, abrake6 = 452. Con số **428 là của noturncap** (158+141+129) ở vòng chẩn đoán, không phải turn600. Sửa thành "(turn600: 447 flights; turnk3: 488, pivot5: 500, abrake6: 452)" hoặc bỏ số cụ thể. Kết luận "(i)-violations = 0" không bị ảnh hưởng.
- **QC-B-02 (§6.2, phát biểu quá):** "Ba cổng này hỏng ở MỌI branch" — **sai với cổng save**: pivot4 có save 70,6% NẰM TRONG band [63,8%, 73,8%] (kiểm chứng: chỉ pivot4 trong band trong 8 branch). Chỉ offsides (16,67–21,00) và throw-in (35,67–43,00) hỏng ở mọi branch. Sửa thành "Offsides và throw-in hỏng ở mọi branch; save hỏng ở 7/8 branch (chỉ pivot4 qua)". Kết luận "không merge turnk3" và "3 cổng cần cơ chế mới" không đổi — turnk3 vẫn trượt cả 3 cổng.
- **QC-B-03 (§6.1, phát biểu quá):** "Á quân turn600: goals trong khoảng thật trên 3 seed (2,00)" — 2,00 **không nằm trong** khoảng thật ~2,4–2,8 mà chính bảng §2 ghi. 2,00 thấp hơn khoảng thật 0,4; turnk3 (3,00) thực ra gần khoảng thật hơn (cao hơn 0,2). Sửa thành "goals dưới khoảng thật (2,00)" hoặc "goals gần khoảng thật nhất về phía dưới".
- **QC-B-04 (§6.1, thiếu chính xác):** "turnk3 Offsides tốt nhất trên 3 seed (16,67)" — **pivot5 đồng hạng 16,67**. Sửa thành "đồng tốt nhất với pivot5 (16,67)".

### Khuyến nghị (không chặn)

- **QC-R-01 (§6.5):** Câu "sprintTickShare 0,086 → 0,101–0,109" không ghi phạm vi nhóm như câu energyEndMean ("turn-cap + abrake6"); pivot4 (0,097) và abrake8 (0,095) nằm ngoài khoảng 0,101–0,109 (dù vẫn cao hơn v10 0,086). Thêm qualifier "nhóm turn-cap + abrake6" cho nhất quán.

## Lưu ý thêm cho vòng sau (không phải finding)

- Cổng save của turn600 trên 5 seed (63,6%) chỉ trượt band 0,2 pp — biên này nhỏ hơn nhiễu seed (seed 13: 6 bàn kéo save xuống); đừng coi save là "gần đạt" chỉ vì 0,2 pp.
- peakSpeedInstant 146,75 / 66,92 m/s là tín hiệu defect thật (displacement snap rò vào metric), không phải nhiễu đo — chẩn đoán riêng trước khi đụng ABRAKE là đúng thứ tự (khuyến nghị 4).
- Khuyến nghị 5 (mở branch kết hợp turnk3 + abrake6, ưu tiên thấp) nhất quán với §5.3 vòng chẩn đoán; nhưng branch kết hợp sẽ thừa hưởng defect peakSpeed chưa chẩn đoán của abrake6 — nên mở sau khi xong khuyến nghị 4, không mở song song.
