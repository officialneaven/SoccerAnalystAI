# Triển khai AMEND-D (L5c) — IMPLEMENT-L5c.md

- **Trạng thái: ĐANG CHẠY theo phương án (b) — BA CHỐT 2026-11-07 12:58: "Chấp nhận shot drop, sửa test rồi đi tiếp". §1 + §2 + §3 xong; test goal-kick đã sửa bền; T1–T9 xong, suite T9 PASS 139/141 (chỉ 2 d3-gk); đang chạy Bước 4 (A/B 3 seed).**
- **Cycle:** `cycles/cycle-l5c-diag-2026-11-06/` (chương trình 24h, tới ~17:01 07/11).
- **Nháp:** `design-offball-runs-AMEND-D-DRAFT.md` (432 dòng; đã sửa N11/N12 theo qc-amend-D-4.md trong lúc implement — xem §0).
- **Nền:** engine live L5b (md5 đã kiểm chứng trước khi sửa: sim.ts `608abfe5491931acc408a730355f01f2`, pass.ts `a3c5439d9666d0087b985939c1decc27`, offball.ts `e7eae3496d68662ff7febfd470484853`, throwin.ts `3bf96fbb125b01a047ccf7a1117da685`).

## §0. Backup + sửa nháp N11/N12 (trước mọi edit engine)

- Backup (cp TRƯỚC, xác nhận xong, rồi mới edit — luật backup): `backups/` chứa sim.ts, pass.ts, offball.ts, throwin.ts, pass.test.ts, offball-runs.test.ts, restarts.test.ts. MD5 backup khớp md5 live (xem log lệnh backup; sim.ts `608abfe5…`, pass.ts `a3c5439d…`, offball.ts `e7eae349…`, throwin.ts `3bf96fbb…`).
- N11: thêm câu vào §3.6 T6 — "P0/P1 được đánh giá SAU decide() ở tick biên mở cửa sổ (tick % 90 === 0) — store/role chi phối cửa sổ đó được gán tại decide() ở tick biên; đọc store TRƯỚC khi step tick biên sẽ đọc store của chu kỳ TRƯỚC (sai)."
- N12: sửa số giải thích leg 2 ở ca suy biến (ii) — "≈ 0 (carrier đứng yên) / ≈ 0,1 (carrier dribble), ΔattackX ≈ 0–0,6m (cap 6m của shiftedReference chặn shiftedRef.x ≤ 32)". Kết luận "không assert độ dời" giữ nguyên.
- Header nháp cập nhật: đã PASS re-QC vòng 4 (0 chặn, N11/N12 đã sửa trong lúc implement) + changelog N11/N12.
- Suite baseline (nền L5b, chưa sửa): **121 test, 119 pass, 2 fail** (chỉ 2 d3-gk đã biết) — log `suite-baseline-l5b.log`.

## §1. DAMP-LEAD — ĐÃ TRIỂN KHAI + KIỂM CHỨNG HÀM (suite sau §1: 118/121, 1 test mới đỏ — xem §1.4)

### 1.1. Thay đổi code

| Vị trí | Thay đổi |
|---|---|
| `pass.ts` `LeadPointOptions` | Thêm field tùy chọn `jogSpeedMS?: number` (tốc độ jog/check-control, m/s). Khi không truyền, jog mặc định = exec → đúng hành vi một tốc độ cũ (mọi caller/test cũ không đổi). |
| `pass.ts` `pointAtTwoPhase` (mới, pure) | Vị trí trên quỹ đạo hai pha tại thời gian t, kèm luật biên (edge stop) như `taperPoint`: `D(t) = exec×min(t,t0) + jog×max(0, t−t0)`; thời gian chạm biên tính trên từng trục (trước t0: tốc độ exec; sau t0: tốc độ jog qua vị trí tại t0); lead dừng ĐÚNG tại giá trị biên (snap analytic, giữ quy tắc fix1 L5b). Mirror đúng `point_at_two_phase` trong `compute-b1.py`. |
| `pass.ts` `computeLeadPoint`, nhánh AMEND-B | Displacement một tốc độ → displacement hai pha qua `pointAtTwoPhase`; lặp fixed-point giữ nguyên cấu trúc (tối đa 8 lần, dừng \|Δlead\| < 0,1m); hệ số co nay là jog/20 ≤ 0,26. Nhánh legacy (không có `execSpeedMS`) KHÔNG ĐỔI. `taperPoint` KHÔNG ĐỔI. `unreachableLeadDiscount` KHÔNG ĐỔI. |
| `sim.ts` decide() (~2009) | Thêm 1 field opt `jogSpeedMS: jogSpeedMS(mPace, m.energy, m.injured)` khi gọi `computeLeadPoint` — xem độ lệch D1 dưới. |

**Độ lệch D1 (ghi rõ):** nháp §1.3 viết "`decide()` KHÔNG ĐỔI chữ nào", nhưng công thức §1.2 bắt buộc `jog = jogSpeedMS(pace, energy, injured)` — `computeLeadPoint` không thể biết jog từ exec một mình (exec sprint = 1,8× jog, nhưng exec jog CHÍNH LÀ jog; không có cách suy ra trong hàm pure). Vì vậy decide() thêm đúng 1 dòng pass-through + 1 field opt; logic scoring/discount không đổi chữ nào. Cách khác (jog = exec/1,8 luôn) là SAI: nó sẽ damping cả flight jog-run/no-live-run, mâu thuẫn với dữ liệu chạy hàm (rmin = 1,0 khi ex == jog trong `compute-b1b.py`).

### 1.2. Kiểm chứng hàm thật vs mirror Python (`check-s1.ts`)

| Ca | Hàm thật | Mirror | Chênh |
|---|---|---|---|
| sprint-run (AMEND-C §4.2) | 11,71m | 11,71m | −0,003m |
| jog-run | 5,77m | 5,77m | −0,003m |
| no-live-run | 16,38m | 16,38m | +0,002m |
| canonical away (pace 15) | 10,38m | 10,38m | 0,000m |
| canonical toward | 5,73m | 5,73m | −0,003m |
| canonical lateral | 8,45m | 8,45m | +0,005m |

Kỳ vọng T1 (từ chạy hàm, không suy luận tuyến tính): **sprint-run 11,71m, jog-run 5,77m, no-live-run 16,38m** (band ±10% sẽ phân biệt được code một tốc độ: one-speed sprint-run = 14,27m, +22% ngoài band). Default không-jog giữ nguyên giá trị một tốc độ (14,27 / 5,77 / 16,38m) — test AMEND-C cũ vẫn pass.

### 1.3. MD5 sau §1

- sim.ts `6f8e4025d949cb0178947ea143b98953` (đổi đúng 1 chỗ: dòng `jogSpeedMS` trong decide()).
- pass.ts `0850f8c7a3eddc30e14cc9d4d2274e0a`.
- offball.ts, throwin.ts: không đổi (md5 như nền).

### 1.4. Suite sau §1 — TRƯỢT 1 TEST MỚI → DỪNG VÒNG

- Log: `suite-s1.log`. **121 test, 118 pass, 3 fail.**
- 2 fail đã biết: d3-gk ("no toGK attempt from the final third", "short own-third GK recycle survives") — toGK = 0, Part 3 deferred, như nền.
- **1 fail MỚI: `foul carries intent mechanism fields` (d4-fields.test.ts:52).** Lỗi: `expected fouls in a full match, got 3` — test yêu cầu >5 foul trong 1 trận seed 42; sau §1 seed 42 chỉ có 3 foul.
- **Không sửa test, không nới cổng, không tiếp tục §2/§3.** Vòng dừng tại đây theo luật trong task ("Một test mới đỏ ngoài 2 d3-gk = DỪNG VÒNG, báo ngay").

### 1.5. Chẩn đoán nhanh số lỗi (đo thêm trước khi báo — chỉ đo, không sửa)

| Seed | Fouls L5b | Fouls §1 | Tackles L5b | Tackles §1 |
|---|---|---|---|---|
| 42 | 8 | **3** | 76 | 82 |
| 1 | 2 | 5 | 82 | 90 |
| 2 | 6 | 7 | 71 | 74 |
| **Mean** | **5,33** | **5,0** | 76,3 | 82,0 |

- Script: `foul-count.ts` (chạy trên bản sao L5b `scratch-foul-check/`, md5 sim.ts `608abfe5…` đã xác nhận) và `foul-count-live.ts` (engine live §1). Mỗi seed 1 trận đầy đủ 5400s.
- **Kết luận đo:** số lỗi trung bình KHÔNG đổi thực chất (5,33 → 5,0/trận; tackles còn tăng nhẹ). Seed 42 tụt 8 → 3 là nhiễu theo seed, không phải §1 triệt tiêu cơ chế phạm lỗi có hệ thống.
- **Ngưỡng test vốn mong manh:** trên nền L5b, seed 1 chỉ có 2 foul — test này (chỉ chạy seed 42, ngưỡng >5) đã đứng trên một seed may mắn (8 foul) ngay từ đầu. §1 chỉ làm lộ ra độ mong manh đó bằng cách xáo trộn match flow (lead ngắn hơn → chọn mục tiêu khác → vị trí/tackle khác).
- **Chưa chẩn đoán sâu** (không tách foul theo mechanism/intent, không đo 10 seed). Quyết định tiếp theo thuộc parent: (a) chẩn đoán vòng riêng (DIAG) về phân phối foul theo seed; (b) coi đây là artifact của ngưỡng test (test assert count trên 1 seed duy nhất — cần nhiều seed hoặc ngưỡng theo mean); (c) revert §1; (d) hướng khác. Implementer không tự chọn.

## §2. WALL-HOLES — ĐÃ IMPLEMENT (xem mục "BƯỚC 2" ở cuối file: suite FAIL → DỪNG)

- attackRunGate (M_GATE_M), runBranch/retreatHeld, flight branch/backstop, counter marginLateralCount/retreatFlightClampCount/retreatBackstopCount: ĐÃ LÀM.
- Ghi chú chuẩn bị (đã áp dụng đúng như ghi):
  - Flight branch §2b sẽ viết dạng default-rồi-override (`tx = flight.targetX; ty = flight.targetY;` trước, rồi kẹp khi `retreatLive`) để giữ nguyên anchor E của script instrument DIAG-L5 (`instrument-diag-l5.py`); dạng if/else trong nháp sẽ làm vỡ anchor đó. Hành vi giống hệt, chỉ khác hình thức.
  - 3 anchor khác của script instrument sẽ vỡ sau §2 và cần adapt khi build scratch chẩn đoán: M3 (invalidation `runKind = null`), M4 (carrier `runKind = null`), N2 (`wallBackstopCount += 1` → thành if/else với `retreatBackstopCount`). Các anchor còn lại (M1, M2a/b/c, E, F, G, H, I, J, K, L, O, S2) giữ nguyên được nếu edit đúng vị trí đã ghi.

## §3. BACK-LINE-RUNS — ĐÃ LÀM (xem BƯỚC 3 cuối file: helper + exclusion + GK sweep + counters; suite 126/128, chỉ 2 d3-gk đỏ)

## §4. Test T1–T9 — ĐÃ LÀM (xem BƯỚC 4 cuối file)

- T1/T2 (`pass.test.ts`), T3/T4 + unit test helper §3 (`offball-runs.test.ts`), T5–T8 (file mới `amend-d.test.ts`), T9 suite snapshot: **141 test, 139 pass, 2 fail (chỉ 2 d3-gk đã biết)**.
- Fail-check: L5b ✖ tất cả test phân biệt + bản chỉ-bỏ-exclusion ✖ cả 3 ca T6 (log `failcheck-l5b.log`, `failcheck-excl-only.log`).

## A/B 3 seed — CHƯA CHẠY

- Script đã chuẩn bị sẵn: `measure-l5c-ab.ts` (headline + §7 + counter mới AMEND-D) và `measure-l5c-lead.ts` (mean lead + sprint-run mean lead + reproduction check vs `measure-l5c-ab.json`). Chưa chạy vì Gate 1 chưa pass.
- Script chẩn đoán §2/§3 (offside classifier v2 + stand theo vị trí/role): chưa viết — cần bản sao instrumented `scratch-l5c-diag` (áp `instrument-diag-l5.py` mode l5 + `instrument-diag-l5b.py` lên engine sau §1, adapt 3 anchor M3/M4/N2) + tái dùng hàm q3/q4 từ `diag-l5b.ts`. Chỉ làm khi vòng được tiếp tục.

## Trạng thái engine lúc dừng

- Live = L5b + §1 (DAMP-LEAD) duy nhất. sim.ts `6f8e4025…`, pass.ts `0850f8c7…`, offball.ts `e7eae349…`, throwin.ts `3bf96fbb…`.
- Suite: 118/121 (2 d3-gk đã biết + 1 d4-foul mới). Không tuyên bố Done/green_bug_free.
- File phụ trong cycle: `suite-baseline-l5b.log`, `suite-s1.log`, `check-s1.ts`, `foul-count.ts`, `foul-count-live.ts`, `measure-l5c-ab.ts`, `measure-l5c-lead.ts`, `scratch-foul-check/` (bản sao engine L5b để đo đối chứng).

## BƯỚC 0 — BACKUP (làm 2026-11-07 ~10:07, trước mọi edit phần 2)

- Thư mục mới `backups-l5c-part2/` (toàn bộ `engine/src/*.ts` + `engine/test/*.test.ts`, kể cả file `.bak` cũ trong src). md5 đã xác nhận khớp live lúc đó: sim.ts `6f8e4025…`, pass.ts `0850f8c7…`, offball.ts `e7eae349…`, throwin.ts `3bf96fbb…` (L5b+§1).
- Backup trước, edit sau — không cp + edit song song.

## BƯỚC 1 — SỬA TEST FOUL CHO BỀN (xong 2026-11-07 ~10:08)

- Test `foul carries intent mechanism fields` trong `engine/test/d4-fields.test.ts`: đổi từ assert >5 foul/trận trên seed 42 duy nhất → chạy 3 seed 42,1,2, assert tổng foul > 12 (mean > 4/trận). **GIỮ NGUYÊN mọi assert về fields** của foul event (foulThird, intent, ticksSincePossession, chainPassCount, distToFoulerGoal, detail/intent agreement); chỉ đổi cách lấy mẫu/threshold.
- Lý do ghi trong test comment: mục đích test là verify foul events mang đủ intent fields, không phải assert tỉ lệ foul theo seed đơn; threshold seed-đơn đã mong manh từ trước (trên L5b, seed 1 chỉ có 2 foul) — §1 chỉ làm lộ ra bằng cách xáo trộn match flow, trong khi mean 3 seed không đổi thực chất (5,33 → 5,0).
- Suite sau fix (log `suite-after-testfix.log`): **119 pass + 2 fail (chỉ 2 d3-gk đã biết)**. Foul test pass (33,7s). (Lưu ý: `node --test` exit code = 1 khi còn fail — đọc dòng `ℹ pass/fail`, không đọc exit code.)

## BƯỚC 2 — §2 WALL-HOLES (implement xong, SUITE FAIL → DỪNG)

### Thay đổi đã làm (theo draft, không deviation mới)

- **offball.ts:** `M_GATE_M = 0.55` (PROVISIONAL — max step 0,39m DIAG-L4B + lineDrop median −0,15m DIAG-L5b Q3 = 0,54m, làm tròn LÊN, QC-1 N1); `attackRunGate` viết lại (d ≥ 0,55 → goalward cap min(10,d); 0 ≤ d < 0,55 → lateral + `marginLateral: true`; d < 0 → retreat không đổi) + viết lại doc comment; interface `AttackGate` thêm `marginLateral: boolean` (cả 3 đường return đều set; gate test hiện tại assert từng field riêng, không deepEqual whole-object, nên không ảnh hưởng); helper pure mới `runBranchFromDir(dx, dy, attackDirValue)` export (attackComp > 0 goalward, < 0 retreat, = 0 lateral).
- **sim.ts:** import `runBranchFromDir`; interface SimPlayer thêm `runBranch: "goalward" | "lateral" | "retreat" | null`; cả 2 constructor literal thêm `runBranch: null`; counters mới `marginLateralCount`, `retreatFlightClampCount`, `retreatBackstopCount` (= 0, kèm comment AMEND-D §2.4/§3.5); invalidation (~551) clear `runBranch = null` kèm `runKind = null`; `issue()` set `p.runBranch = runBranchFromDir(rx, ry, attackDir(p.side))` sau reflectAtEdge; carrier nulling (~1160) clear `runBranch = null`; local `let retreatHeld = false` cạnh runDecided/runAttackComp/flightFired (~1179); nhánh Attack đếm `marginLateralCount` khi `gate.marginLateral` (~650); flight branch (~1360) viết dạng **default-rồi-override** (giữ anchor E của instrument DIAG-L5, như đã ghi chú ở §1): default tx/ty = flight target, rồi nếu `retreatLive` (runBranch === "retreat" && runPossSide === possession && runCarrier === flight.passer — cùng pattern với rule (a) ~884) && sl !== null → kẹp tx qua `wallClampTargetX` (đếm chỉ khi kẹp thực sự dịch tx), set `retreatHeld = true`; điều kiện backstop thành `(runDecided && !flightFired && runAttackComp > 0) || retreatHeld` (~1522) — retreat snaps đếm vào `retreatBackstopCount` (KHÔNG vào wallBackstopCount) để A/B tách được nguồn gốc; hai vế loại trừ lẫn nhau trong thực tế (flight branch set runDecided = false).
- Grep-verified: cả 2 điểm `runKind = null` (556, 1160) đều có `runBranch = null` ở dòng kế; cả 3 return của gate đều có `marginLateral`; đủ counter/retreatHeld.
- **Deviation: KHÔNG CÓ deviation mới (D2/D3 = không).** Dạng default-rồi-override của flight branch đã được ghi chú trước trong phần §1 của file này (giữ anchor E), không phải quyết định lúc implement.

### Suite sau §2 — FAIL (log `suite-s2.log`, chạy 272s)

- **118 pass + 3 fail.** 2 fail là d3-gk đã biết. **1 fail MỚI:**
  - `goal kicks lead to a GK distribution (or an 8s corner), never a stall` (restarts.test.ts:46, 9,3s): `AssertionError: expected goal kicks in 1800s` (restarts.test.ts:51) — **0 goal_kick trong cửa sổ 1800s seed 42**.
  - Test này assert có ít nhất 1 goal_kick (comment: "Goal kicks are frequent (~15/match), so one 1800 s window has plenty"), rồi với mỗi goal_kick ngoài 600 tick cuối thì kiểm tra distribution trong 600 tick (boundary guard L5).
- **→ DỪNG theo luật dừng.** §3, T1–T9, A/B CHƯA LÀM. Không sửa test, không nới cổng, không revert (chờ quyết).

### Chẩn đoán nhanh (đo đối chứng, KHÔNG phải vòng DIAG đầy đủ)

Mục đích: xác định fail là do §2 hay test mong manh. Script `count-gk.ts` (chạy Sim trực tiếp, đếm event theo seed/cửa sổ) + `count-s2-counters.ts` (đọc counter §2). Đối chứng = bản sao engine L5b+§1 trong `scratch-s2-gkcheck/` (src lấy từ `backups-l5c-part2/`, md5 sim.ts `6f8e4025…` đã xác nhận).

**Bảng 1 — goal_kick theo seed/cửa sổ (L5b+§1 = PRE-S2, L5b+§1+§2 = S2):**

| seed | 1800s PRE-S2 | 1800s S2 | 5400s PRE-S2 | 5400s S2 |
|---|---|---|---|---|
| 42 | 8 | **0** | 26 | 11 |
| 1 | 15 | 10 | 28 | 18 |
| 2 | 10 | 6 | 27 | 23 |
| mean | 11,0 | 5,3 | 27,0 | 17,3 |

**Bảng 2 — các event khác + counter §2 (5400s):**

| seed | offside PRE→S2 | shot PRE→S2 | goal PRE→S2 | throw_in PRE→S2 | marginLateral | retreatFlightClamp | retreatBackstop | wallTargetClamp |
|---|---|---|---|---|---|---|---|---|
| 42 | 26→13 | 32→15 | 5→5 | 41→35 | 1561 | 351 | 269 | 117151 |
| 1 | 23→12 | 34→21 | 2→1 | 39→57 | 1463 | 377 | 181 | 111759 |
| 2 | 18→14 | 38→30 | 4→4 | 38→38 | 1503 | 377 | 123 | 119850 |
| mean | 22,3→13,0 | 34,7→22,0 | 3,67→3,33 | 39,3→43,3 | ~1509 | ~368 | ~191 | ~116k |

- **Kết luận 1 (chắc chắn): §2 gây ra fail, không phải test flaky.** Goal_kick giảm trên cả 3 seed, cả 2 cửa sổ; seed 42/1800s chạm đúng 0 → vấp assert `gks.length > 0`. Test cũng có cùng lớp mong manh như foul test (pin 1 seed 42 + 1 cửa sổ 1800s cho event giờ đã hiếm hơn; header file ghi "scans seeds/windows" nhưng chỉ test throw-in bên dưới làm vậy, test goal-kick thì không) — nhưng nguyên nhân gốc là hành vi engine đổi, không phải test tự dưng đỏ.
- **Kết luận 2 (chắc chắn): §2 giảm cả offside (22,3→13,0/trận, đúng hướng thiết kế) VÀ shots (34,7→22,0/trận, −37%).** Goals gần như giữ (3,67→3,33) trong khi shots giảm mạnh → conversion tăng. Goal_kick giảm là hệ quả của shots giảm (ít cú sút chệch ra sau cầu môn → ít goal kick).
- **Giả thuyết dẫn (CHƯA chứng minh, cần vòng DIAG/ablation): retreat clamp chuyển các đường nhận bóng "in-behind" thành nhận ở vạch.** Clamp kẹp LEAD POINT (điểm đến của bóng), không kẹp vị trí lúc sút: nó nổ 351–377 lần/trận — gấp ~15 lần số tình huống RETREAT_SLOW suy ra từ DIAG-L5b (18 flag/3 seed → ~24 tình huống/trận ở tỉ lệ bắt 25%). Phần lớn lần nổ là các pha nhận bóng HOÀN TOÀN HỢP LỆ (onside lúc sút, chạy xuyên vạch trong lúc bóng bay — đúng kiểu through-ball hợp pháp mà FC27 curve-in bảo toàn): cũ thì nhận sâu trong vòng cấm → hay sút; mới thì nhận ở vạch → ít sút hơn. Margin gate cũng nổ rất nhiều (1463–1561 lần/trận: attacker đứng trong 0,55m quanh vạch lúc issue là chuyện thường xuyên) nên shot drop có thể là tác động CỘNG của cả §2a + §2b — **không tách được bằng số liệu hiện có; cần ablation (m1-only vs m2-only) trong vòng chẩn đoán riêng.**
- **Chưa đo:** phân rã shots theo vị trí/khoảng cách, tỉ lệ nhận in-behind → shot trước/sau §2, breakdown offside theo class (cần scratch instrumented — 3 anchor M3/M4/N2 đã vỡ sau §2 như dự báo ở §1).

## BƯỚC 1b — SỬA TEST GOAL-KICK CHO BỀN (xong 2026-11-07 ~13:05, theo quyết ba phương án (b))

- Đo ngưỡng trước khi đặt (script mới `count-gk-part3.ts`, seeds [42,1,2,3] × 1800s): L5b+§1 (control `scratch-s2-gkcheck/`) 8/15/10/8 = **41**; L5b+§1+§2 (live) 0/10/6/10 = **26**.
- Test `goal kicks lead to a GK distribution` trong `engine/test/restarts.test.ts`: quét 4 seed như test throw-in, assert tổng goal_kick **> 12** (dưới 26 đã đo, có biên ~2×; mean > 3/cửa sổ). **GIỮ NGUYÊN mọi assert cơ chế** (mỗi goal_kick ngoài 600 tick cuối: player là GK + pass/pass_failed trong 600 tick hoặc 8s corner; boundary guard L5 giữ nguyên).
- Suite sau fix (log `suite-after-gkfix.log`): **128 test, 126 pass, 2 fail (chỉ 2 d3-gk đã biết)**. Lưu ý: tổng test là 128, không phải 121 như nháp ghi — 7 test thêm đã có sẵn từ trước vòng này (timeline-export), chỉ file test khác so với backup Bước 0 là restarts.test.ts (chính sửa này).

## BƯỚC 3 — §3 BACK-LINE-RUNS (implement xong, suite PASS)

### Thay đổi đã làm (theo draft §3.3/§3.4/§3.5, không deviation mới)

- **offball.ts:** hàm pure mới `m1BuildUpDirectionBackLine(playerPos, shiftedRef, carrierPos, flank)` (export): hướng = `norm(shiftedRef − playerPos)`, suy biến |v|<1m hoặc distToCarrier<5m → `[0, flank]`; kèm comment chứng minh dấu scenario chuẩn + lưu ý leg recovery.
- **sim.ts:** import helper; counters mới `backLineRunCount` / `backLineRunM1Count` / `backLineRunM2Count` / `gkSweepTicks` (= 0, comment §3.5); `issue()` đếm run cho DC/DL/DR theo kind; shifted-reference list thêm DC/DL/DR (công thức Vong-08 không đổi); `currentRun` dispatch: BuildUp + DC/DL/DR → helper mới, còn lại `m1Direction`; exclusion movement loop `GK || DC/DL/DR/WBL/WBR` → `GK || WBL/WBR` + cập nhật comment (WBL/WBR hoãn có lý do); GK block: cờ local `gkShotHandled` (true khi penalty dive / shotAtMe / reset gkState nổ) + sweep fallthrough `dangerAttack ≤ 73 && !gkShotHandled` → `tx = ax; ty = clamp(ballY, 30, 38)`, đếm `gkSweepTicks`.
- MD5 sau §3: sim.ts `cd3b734a059d6df78652caab9e54ecd4`, offball.ts `20d90a4bd13684d5a411aa0c7a9dd1ef`; pass.ts `0850f8c7…`, throwin.ts `3bf96fbb…` (không đổi).
- Suite sau §3 (log `suite-s3.log`): **128 test, 126 pass, 2 fail (chỉ 2 d3-gk đã biết)** → Gate 1 §3 PASS, tiếp tục Bước 3 (test T1–T9).

## BƯỚC 4 — TEST T1–T9 (xong 2026-11-07 ~13:50; suite T9 PASS)

- **T1/T2** (`pass.test.ts`): lead hai pha 3 ca DIAG-L5b — sprint 11,71 / jog 5,77 / no-live 16,38m (±10%); bất biến: hai pha ngắn hơn một tốc độ đúng >1m (ca away 65,38 vs 68,48), t≤t0 thì bằng nhau chính xác, taper vẫn dừng ở biên (50,68). Kỳ vọng lấy từ chạy hàm thật (`check-s1.ts` + verify trực tiếp).
- **T3/T4** (`offball-runs.test.ts`): gate margin d=0,23/0,54 → lateral, d=0,55 → goalward cap 0,55, d=2 → cap 2, d=−1 → retreat cap 1; `runBranchFromDir` (goalward/lateral/retreat, đảo dấu cho away) + check tĩnh: `runBranch: null` ×2 (constructor), `let retreatHeld = false`, mọi site `runKind = null` đều clear `runBranch` dòng kế. Lưu ý float: x=54,45/trục 55 cho d=0,549999… < 0,55 nên ca biên dùng trục 20/x 19,45 (d=0,5500000000000007). Thêm unit test helper §3 `m1BuildUpDirectionBackLine` (hướng lên về support point, suy biến → lateral, recovery → xuống).
- **T5–T8** (file mới `amend-d.test.ts`, 8 test):
  - T5: quét 3 seed × 5400s — 433 flight retreat (314 m2-retreat), max post-kick overshoot 0,15m (cổng 0,35m); 49 ca ngoài vạch lúc kick đều snap ở tick +1; 669 goalward vượt vạch (through-ball sống). Ngưỡng hiệu chuẩn trước bằng `calib-t5.ts` (bản hiệu chuẩn đầu sai ngưỡng snap 0,05 — backstop kẹp theo vạch ĐẦU tick, vạch lùi ~0,11/tick nên dư post-snap ≈0,11; đã sửa thành post-kick overshoot ≤0,35m + snap ≤ tick +2, kiểm chứng bằng trace 1 ca Šeško).
  - T6: dựng QC-3 V1 (lastPossessionTick=−1000, carrier DM +20m) + P0 (BuildUp ở tick 1) + P1 (CB ∉ store sau decide(0)) + P2 (carrier giữ bóng, mất đúng tick 90 do decide đóng cửa sổ thì vẫn tính — movement loop của step(90) chạy trước decide(90)); seed 1 + 2 sạch, seed 42 CB trong store → bỏ qua theo đúng luật tiền điều kiện. Chính: leg đầu dirX +1,00, net +7,15m ∈ (0,10,5]; recovery: dirX −1,00, net −7,68m ∈ [−10,5, 0); suy biến: dirX 0, net +0,28m (không assert độ dời).
  - T7: CB Progress 2m trước vạch, advance 2,35m, maxOver −0,57m (cổng 0,35m).
  - T8: sweep y 34→30,00, x giữ 7,00, gkSweepTicks +155/90 tick; danger x→1,50; shot: state Diving, y −4,38m về phía target 20 (sweep sẽ kéo lên 38), counter toàn cục +20/20 tick (= đúng 1 GK còn lại sweep).
- **Fail-check (bắt buộc — mỗi test FAIL trên code hỏng):**
  - L5b (scratch `scratch-l5b-failcheck/`, src md5 khớp L5b đã ghi): T1 ✖, T2 ✖ (nhờ assert gap >1m — bản `≤` đầu tiên pass cả hai), T5 ✖, T6 ×3 ✖, T7 ✖, T8-sweep ✖; T8-danger + T8-shot ✔ trên cả hai (guard, theo thiết kế); `offball-runs.test.ts` fail toàn file do thiếu export `m1BuildUpDirectionBackLine`; T3 kiểm độc lập trên L5b: d=0,23/0,54 đều trả goalward → FAIL. Log `failcheck-l5b.log`.
  - Bản chỉ-bỏ-exclusion (scratch `scratch-excl-only/`, nền L5b+§1+§2 + chỉ đổi exclusion): T6 ×3 ✖ — chính: dirX −1, net −12,59m; recovery: net −12,59m ngoài [−10,5, 0) (hướng xuống đúng nhưng `m1Direction` cũ cho CB chạy xuyên qua support point xuống tiếp — phân biệt mạnh hơn cả nháp dự kiến); suy biến: dirX −1. Log `failcheck-excl-only.log`.
- **T9 — suite snapshot (log `suite-after-t1-t9-serial.log`): 141 test, 139 pass, 2 fail (chỉ 2 d3-gk đã biết).** Lưu ý: 2 lần chạy song song mặc định đều chết giữa chừng với lỗi runner "Promise resolution is still pending…" do load máy 10–22 (job QC v8.6 của chat UI Game chạy cùng lúc); chạy lại với `--test-concurrency=1` thì xong trong 564s. T9 PASS → sang Bước 4 (A/B).

## BƯỚC 5 — A/B 3 SEED (xong 2026-11-07; TRƯỢT CỔNG CỨNG → DỪNG, KHÔNG CHẠY 10-SEED, KHÔNG EXPORT/DEPLOY)

### Script verify trước khi dùng (bắt buộc — script chưa từng chạy)
- `measure-l5c-ab.ts`: chạy trên control L5b (bản sao `scratch-l5b-failcheck/measure-l5c-ab-l5b.ts`, log `measure-l5b-control.log`) → tái tạo đúng từng chữ số L5b đã biết: goals 4/5/4, shots 33/37/32, offsides 15/16/17, throw-in 48/56/34, pass% 0,793, save 0,698, through 127/138/130, stand 44,4%, recvStatic 24,6%. Script ĐO ĐÚNG.
- `measure-l5c-lead.ts`: reproduction digit-for-digit cả 3 seed vs head của ab script (log `measure-l5c-lead.log`).
- `measure-l5c-ab-extra.ts` (mới — classifier offside v2 ngoài + stand theo vị trí/thế cầm bóng + back-line attackX−anchorX): verify trên control L5b → tổng 48 cờ, JN 21 / RS 20 / JB 3 / LD 3 / AB 1 / FLIGHT_CROSS 0; DIAG-L5b Q3 (instrumented): JN 21 / RS 18 / JB 3 / LD 5 / AB 1 / FLIGHT_CROSS 0. Lệch ±2 cờ ở biên RS/LD (xem ghi chú phương pháp dưới). Stand khớp DIAG Q4: GK 71,7% (DIAG 71,1%), DF 58,8% (57,5%), overall 44,4%. Script ĐO ĐÚNG trong biên ±2 cờ RS/LD.
- **Ghi chú phương pháp (2 lỗi đã bắt + sửa trong lúc verify extra script — giữ lại để vòng sau khỏi lặp):** (1) Thiếu half-time rest: `Sim.run()` cộng +12 energy ở tick 81000 — script stepping tay quên bước này làm hiệp 2 lệch mọi seed (lead script đã học bài này từ v1). (2) `p.runBranch` KHÔNG tồn tại trên build L5b (0 occurrence — field do §2 thêm) → đọc field ra `undefined`, class RETREAT_SLOW không bao giờ nổ. Sửa: suy branch từ hướng run đã lưu bằng `runBranchFromDir` (attackComp = dirX × attackDir: >0 goalward, <0 retreat, =0 lateral), cùng script chạy được cả hai build. (3) Lệch ±2 RS/LD còn lại: chưa truy tới từng cờ — nghi do thời điểm run kết thúc đúng tick cờ (run hết cap ở tick T thì DIAG ghi liveRun null, script ngoài còn giữ record mở). Chỉ quan trọng nếu L5c rơi gần biên cổng (RS ≤5) — L5c đo được RS 19, xa biên nên không ảnh hưởng kết luận.

### Bảng A/B 3 seed (MU–Arsenal 4-2-3-1, 5400s, seeds 42/1/2; per match)

| Metric | PRE | L5b | L5c (live) | Cổng | Kết quả |
|---|---|---|---|---|---|
| Goals | 2,4 | 4,33 (4/5/4) | **3,67 (3/4/4)** | §7 2,4±0,5 (§5.4: hướng, không dừng một mình) | ↓ hướng đúng, vẫn ngoài band |
| Shots | 25,6 | 34,0 | **24,0 (20/24/28)** | §7 25,6±3; ba chấp nhận ~22 (2026-11-07 12:58) | ✓ PASS cả hai |
| Pass% | 77,2% | 79,3% | **77,6%** | drop ≤2pp vs 77,2% | ✓ (+0,4pp) |
| Offsides | 3,9 | 16,0 (15/16/17) | **14,33 (18/12/13)** | §7 ≤4,5/trận (10 seed) | ✗ FAIL |
| Throw-in | 7,0 | 46,0 (48/56/34) | **59,0 (63/54/60)** | §7 [4,12], không seed 0 | ✗ FAIL (tệ hơn L5b) |
| Clearance | — | 47,0 | **53,7** (clearP12 52,3) | — | ↑ (xem chẩn đoán C) |
| Save (locked) | 68,8% | 69,8% | **63,3%** | §7 68,8%±5pp = [63,8%, 73,8%] | ✗ FAIL sát biên (−0,5pp) |
| Through-ball | — | 131,7 | **102,7** | >0 (watch: không được giảm) | ✓ >0, nhưng −22% |
| NOT_REACHED | 0 | 0 | **10,0 (8/11/11)** | ≤10 | ✓ đúng biên (0→10) |
| Stand | 45,0% | 44,4% | **28,8%** | §7 ≤40% | ✓ PASS (lần đầu <40%) |
| recvStatic | 59,4% | 24,6% | **20,7%** | §7 ≤49,4% | ✓ PASS |
| recvDisp median (exact) | 0 | 4,42m | **~5,2m** | watch [4,0, 4,5] | ✗ trên watch |
| Mean lead (successful) | — | 6,27m | **6,31m (6,52/6,20/6,23)** | §1.5 ≤6,15m | ✗ FAIL (+0,16m) |
| Sprint-run mean lead | — | 10,64m | **9,75m** | §1.5 ≤10,1m | ✓ PASS |
| JN / 3 seed | — | 21 | **2** | §2.6 ≤3 | ✓ PASS |
| RS / 3 seed | — | 18 (DIAG) / 20 (script) | **19** | §2.6 ≤5 | ✗ FAIL |
| Offside classes L5c | — | JN 21 RS 18 LD 5 JB 3 AB 1 | **LD 18 RS 19 JN 2 RUNNER 2 JB 2 AB 0 FC 0** | — | JN→LD di cư |
| Crossings | — | 30.403 (2.226 in flight) | **7.464 (1.466 in flight)** | — | −75% |
| DF stand (overall) | — | 58,8% | **22,6%** | §3.7 ≤55% | ✓ PASS |
| GK stand (overall) | — | 71,7% | **52,4%** | §3.7 ≤55% | ✓ PASS (sát) |
| DF có bóng stand | 76,8% | 74,6% | **12,9%** | §3.7 ≤55% | ✓ PASS lớn |
| GK có bóng stand | 81,3% | 79,6% | **50,6%** | §3.7 ≤55% | ✓ PASS |
| DF BuildUp (attackX−anchorX) | — | mean +0,56m (median 0) | **mean +4,46m (median +4,79m)** | watch | ✓ CB đẩy lên |
| toGK + recycle | — | 0 | **0** | tripwire ≥2 (không dừng) | vẫn 0 (Part 3 deferred) |
| Fouls / yellows / reds | — | — | 7,7 / 2,3 / 0,3 | — | — |
| Counters mới/match | — | — | marginLateral 1.378, retreatFlightClamp 435, retreatBackstop 133, backLineRun 7.066 (M1 6.015 / M2 1.051), gkSweepTicks 199.527 | — | — |

**Tổng cổng: 12 PASS / 5 FAIL** (mean lead, RS, save sát biên, throw-in, offsides tổng). Theo §5.4 ("thất bại khi bất kỳ cổng cứng nào trượt mà không có chẩn đoán") + lệnh task: **DỪNG sau A/B, không chạy 10-seed, không export/deploy.** Chẩn đoán dưới đây là phần "có chẩn đoán" — quyết vòng tiếp theo thuộc về ba/parent.

### Chẩn đoán (mỗi cổng trượt có nguyên nhân + bằng chứng; không đoán mò)

**A. Mean lead 6,31 > 6,15 — cơ chế §1 chạy đúng ở thành phần sprint, nhưng reselection ăn hết (dự báo §1.5 sai ở phần reselection, không phải ở hàm).**
- Phân rã lead theo trạng thái (lead script chạy cả hai build; file `measure-l5c-lead-l5b.json`):
  - Sprint-run: L5b 10,64m (n=844, 37,3%) → L5c **9,75m** (n=742, 32,8%) — đúng trong dự báo [9,70, 9,91] ✓. Damping hai pha làm đúng việc của nó ở ca sprint.
  - Jog-run: L5b 4,32m (n=1.131, 49,9%) → L5c **5,11m** (n=1.327, 58,7%) — TĂNG +0,79m, share tăng. Đây là phần ăn hết hiệu ứng damping.
  - No-live-run: 1,15m (12,8%) → 1,26m (8,5%).
- Dự báo §1.5 ([5,92, 6,00]m) tính bằng cách chạy hàm hai pha trên flight ĐÃ GHI của L5b — giữ nguyên tập flight, chỉ đổi lead. Trong trận live, tập flight đổi (target khác, mix khác) nên dự báo không áp được. Cổng §1.5 đã lường reselection (+0,13m biên) nhưng không đủ: reselection thật ≈ +0,31–0,39m so với dự báo.
- Nguyên nhân tăng jog-mean +0,79m CHƯA xác lập (cần phân rã theo flight: có thể do §2 ép passer chọn target lateral/xa hơn → pass dài hơn → lead dài hơn; hoặc do extra time ở jog phase). Không đoán — vòng sau đo bằng breakdown theo pass distance trước khi đụng §1.

**B. RETREAT_SLOW 19 vs ≤5 — giả thuyết nhân quả của §2.6 bị đo bác: kẹp + backstop xử "lead vượt vạch trong flight", nhưng cờ RS nổ ở LÚC KICK, trước mọi flight.**
- Draft §2.6 đặt RS ≤5 với lý do "14/18 do lead flight vượt vạch — kẹp + backstop xử trực tiếp lớp này". DIAG followup ghi rõ: 14/18 cờ RS có lead của flight TRƯỚC vượt vạch — nhưng cờ nổ ở decide() lúc kick, khi receiver vẫn đang đứng ngoài vạch và chạy lùi về (dIssue median −9,96m trên L5b: lúc phát run, receiver đã ngoài vạch ~10m). Kẹp/backstop chỉ sửa ĐIỂM ĐẾN của bóng trong flight, không sửa VỊ TRÍ receiver lúc kick, và không ngăn passer chọn receiver đang ngoài vạch.
- Bằng chứng di cư: JN 21→2 ✓ (gate 0,55m xử đúng lớp sub-tick crossing), nhưng tổng cờ chỉ 48→43 vì cờ di cư sang **LINE_DROP 3/5→18**: receiver vượt vạch sớm, đứng chờ ngoài vạch trong khi vạch lùi, rồi bị chọn làm target. Cùng họ với RS: receiver ngoài vạch lúc kick + passer vẫn chọn.
- Kết luận: RS + LD (37/43 cờ L5c) là MỘT vấn đề — passer-side filter (không chọn receiver đang ngoài vạch / đang lùi về chưa kịp onside). Đây chính là lever "passer-side filter" đã xếp hàng ở AMEND-E §5.5 — không implement sớm trong vòng này, chờ quyết.

**C. Throw-in 59 vs [4,12] — §3 là thủ phạm (attribution đo bằng ab trên từng bản backup, không suy luận):**
| | L5b | +§1 (part2) | +§2 (part3) | +§3 (live) |
|---|---|---|---|---|
| Throw-in | 46,0 | 39,3 | 43,3 | **59,0** |
| Clearance | 47,0 | 37,3 | 37,7 | **53,7** |
| ClearP12 (under pressure) | — | 35,7 | 37,3 | **52,3** |
| Shots | 34,0 | 34,7 | 22,0 | 24,0 |
| Offsides | 16,0 | 22,3 | 13,0 | 14,3 |
| Save | 69,8% | 71,1% | 47,4% | 63,3% |
| Through-ball | 131,7 | 120,3 | 91,0 | 102,7 |
| NOT_REACHED | 0 | 0 | 7,3 | 10,0 |
| Stand | 44,4% | 44,5% | 42,9% | 28,8% |
- §1 làm ĐÚNG dự báo §5.4 ("throw-in giảm rõ (phần 1)"): 46→39,3, clearance 47→37,3. §2 gần như trung tính (39,3→43,3). **§3 đẩy throw-in +36% và clearance +42%** (chủ yếu clearP12 — phá bóng khi bị ép).
- Cơ chế hợp lý nhất (chưa chứng minh tới mức nhân quả từng pha — cần trace clearance sau turnover): CB đẩy lên +4,46m ở BuildUp; khi mất bóng, hàng thủ dâng cao + hở → đội bị ép phá bóng ra biên nhiều hơn. §3 sửa đúng cái nó nhắm (DF stand 58,8%→22,6%, stand tổng lần đầu <40%) nhưng mua bằng throw-in. Vòng sau phải xử trade-off này (vd. CB chỉ dâng khi đội cầm bóng chắc / lùi nhanh sau turnover — chưa thiết kế, chờ quyết; KHÔNG tự sửa §3).

**D. Save 63,3% vs band [63,8%, 73,8%] — trượt sát biên 0,5pp, và save% dao động mạnh theo build (71,1% → 47,4% → 63,3% qua §1/§2/§3).**
- Khi shots giảm (34,7→22,0 ở §2), những cú sút còn lại là loại chất lượng cao hơn → save% rơi. Đây là hiệu ứng mix, không phải thủ môn yếu đi (GK sweep không liên quan save). Với 3 seed, không loại trừ nhiễu — 10-seed mới kết luận được, nhưng A/B dừng trước 10-seed theo luật. Ghi là trượt sát biên, không phải lỗi cơ chế rõ ràng.

**E. NOT_REACHED 10,0 (đúng biên ≤10) — chi phí của §2+§1, tăng đơn điệu: 0 (§1) → 7,3 (§2) → 10,0 (§3).**
- Breakdown theo runSpeed vẫn CHƯA đo (cần instrumentation scratch như ab script đã ghi chú). Ở đúng biên cổng — vòng sau đo breakdown trước khi kết luận có phải §2 clamp làm receiver lỡ điểm đến.

**F. Những gì ĐÃ đạt (để khỏi chôn cùng cổng trượt):** stand 28,8% (vượt cả dự báo §5.4 ~38–40%); DF có bóng stand 12,9% (từ 76,8% — gần mức MF 11,9%); GK có bóng stand 50,6%; JN 2 (gate 0,55m đúng thiết kế); sprint lead 9,75m (đúng dự báo); shots 24,0 (trong cả §7 lẫn mức ba chấp nhận); goals 3,67 (hướng về PRE 2,4); crossings −75% (30.403→7.464 — vạch nay được tôn trọng, dù cờ chưa giảm tương ứng vì passer vẫn chọn người ngoài vạch).

### File A/B
- `measure-l5c-ab.json` + `.log` (live), `scratch-l5b-failcheck/measure-l5b-control.json` + `measure-l5b-control.log` (control L5b), `measure-l5c-ab-part2.json` / `measure-l5c-ab-part3.json` (attribution §1/§2), `measure-l5c-lead.json` + `.log` (live), `measure-l5c-lead-l5b.json` (L5b mix), `measure-l5c-ab-extra.json` + `.log` (live), `scratch-l5b-failcheck/measure-l5c-ab-extra-l5b.json` (control), script `measure-l5c-ab-extra.ts` (+ bản sao scratch). MD5 live lúc đo: sim `cd3b734a…`, offball `20d90a4b…`, pass `0850f8c7…`, throwin `3bf96fbb…` (không đổi trong suốt A/B).

## Trạng thái engine lúc dừng (2026-11-07, sau A/B)

- Live = L5b + §1 + §2 + §3. sim.ts `cd3b734a059d6df78652caab9e54ecd4`, offball.ts `20d90a4bd13684d5a411aa0c7a9dd1ef`, pass.ts `0850f8c7…`, throwin.ts `3bf96fbb…`.
- Suite: **141 test, 139 pass, 2 fail (chỉ 2 d3-gk đã biết)**. Không tuyên bố Done/green_bug_free.
- **A/B 3 seed: 12 PASS / 5 FAIL → DỪNG theo luật, không chạy 10-seed, không export/deploy.** Chờ ba/parent quyết vòng tiếp theo: (a) lever passer-side filter cho RS+LD (AMEND-E §5.5 — cũng là hướng L6), (b) xử trade-off §3 throw-in, (c) đo breakdown mean-lead theo pass distance + NOT_REACHED theo runSpeed rồi mới đụng §1/§2, (d) hướng khác.
- File phụ mới trong cycle: `measure-l5c-ab*.json/log`, `measure-l5c-lead*.json/log`, `measure-l5c-ab-extra*.json/log`, `measure-l5b-control.*`, `scratch-l5b-failcheck/measure-l5c-ab-*.ts`.
