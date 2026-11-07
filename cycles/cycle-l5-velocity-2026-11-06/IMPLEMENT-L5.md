# IMPLEMENT-L5 — AMEND-B (velocity layer + line wall) — 2026-11-06

- **Thiết kế:** `design-offball-runs-AMEND-B-DRAFT.md` (re-QC PASS vòng 2, xem `qc-amend-B-2.md`).
- **Điểm xuất phát:** engine pre-L4 sạch (suite 101/101) + khôi phục AMEND-A Phần 1+2 từ `cycles/cycle-offball-l4-2026-11-04/backups-l4/` (RESTORE-OK, diff 6 file rỗng).
- **Backup pre-L5:** `backups/` (6 file, diff-verified BACKUP-OK; md5 sim.ts `46e3a691595a02ce96bb25030e4520fd`, pass.ts `f99c3626a479cb2827286f9f6c0f4836`).
- **Thiết kế gốc `design-offball-runs.md`:** KHÔNG sửa. **AMEND-A Phần 3 (GK recycle):** vẫn deferred — KHÔNG đụng cơ chế GK nào.
- **Lệnh:** "triển khai hết" của ba (2026-11-06 ~15:04) + bổ sung 2026-11-06: export seed 8 L5 ngay sau cổng 2.

## 1. File đã đổi (code)

| File | Thay đổi |
|---|---|
| `engine/src/pass.ts` | `jogSpeedMS` / `sprintSpeedMS` (pure, đúng công thức `movePlayer`); `unreachableLeadDiscount` + `D_REACH = 0.50`; `taperPoint` tách chung cho 2 path; `computeLeadPoint` thêm `opts {execSpeedMS, runDirX, runDirY}` — không opts = hành vi cũ y hệt; có opts = chiếu bằng vận tốc thi hành + lặp (lead, travelTime) tới \|Δlead\| < 0,1m hoặc tối đa 8 lần, taper compose trong mỗi lần lặp. |
| `engine/src/offball.ts` | `wallClampTargetX` (kẹp mục tiêu run, pure); `wallBackstopX` (kẹp vị trí sau move, pure). |
| `engine/src/sim.ts` | Quy tắc (a) nhánh flight-receiver trong `assignEffort`; quy tắc (b)+(c) trong `decide()` (execSpeedMS theo run sống + discount 0,50); tường line 2 lớp trong `step()` (line tính 1 lần/tick/phía + kẹp mục tiêu run + backstop sau `movePlayer` với cờ `flightFired`/`runDecided`/`runAttackComp`); counters chẩn đoán public `reachDiscountCount`, `wallTargetClampCount`, `wallBackstopCount`. |
| `engine/test/pass.test.ts` | +8 test pure (§6.1: helpers tốc độ, lead execSpeed, tự nhất quán, taper compose, discount). |
| `engine/test/offball-runs.test.ts` | +4 test (§6.2: wall pure ×2, scan sim-level quy tắc (a) + miễn backstop, kẹp mục tiêu + through-ball seed 42). |

## 2. Lệch khỏi nháp (ghi rõ lý do)

### D1 — Quy tắc (a): `runCarrier === carrier` → `runCarrier === flight.passer` (SỬA CƠ CHẾ, giữ ý đồ)
- **Nháp §1.1 viết:** `if (p.runKind !== null && p.runPossSide === possession && p.runCarrier === carrier) p.effort = p.runSpeed;`
- **Sự thật code:** `launchFlight` đặt `this.carrier = null` trong MỌI tick flight (`sim.ts` ~:2392). Điều kiện chữ nháp không bao giờ thỏa trong flight → quy tắc (a) thành dead code, A/B vẫn đo sprint 0 tick trong flight (đúng triệu chứng L5 phải sửa).
- **Code triển khai dùng:** `p.runCarrier === this.flight.passer`. Passer là carrier lúc kick — đúng đối tượng mà runCarrier được issue lần cuối (vòng movement re-issue run mỗi tick khi còn carrier; `currentRun` trả null khi không có carrier nên trạng thái run đóng băng ở thời điểm kick). Cả 3 điểm gọi `launchFlight("pass", …)` đều truyền `passer: c`.
- **Note hiệu chỉnh** đã thêm vào nháp §1.1. QC vòng 2 không bắt lỗi này (chỉ kiểm ordering + phân biệt vKick/runSpeed).
- **Kiểm chứng:** test scan sim-level assert receiver có live sprint run thì effort = sprint trong flight (≥3 quan sát) — test này FAIL nếu dùng điều kiện chữ nháp.

### D2 — Không lệch khác
- Quy tắc (b): đúng nháp (cap 8 lần lặp, tolerance 0,1m; N10 đã sửa phụ lục 4→8).
- Quy tắc (c): đúng nháp (D_REACH 0,50; biên vNeed==vSprint → không discount).
- Tường line: đúng nháp + N12 (runDecided + miễn restart/corner/wall/loose-ball) — nháp §2.1(ii) đã bổ sung điều kiện thứ ba.
- N11: đã thêm dòng "Không báo breakdown = cổng trượt, dừng vòng" vào hàng NOT_REACHED-by-runSpeed §5.3.
- Cấm (theo task): không đổi D3 anchors, ban final-third, D2 flight cap, offside 25%, through-ball gate, card/foul, shot/save, GK scoring, shouldClear/passProb, kick base 0,94, receiverReadiness, CONTROL/ARRIVAL_RADIUS, M3 shift, M4, nhịp decide 90 tick, drain.

## 3. Cổng 1 — Full suite — ❌ TRƯỢT (dừng vòng, không chạy A/B)

- **Kết quả (đo lại bởi con, log `suite-l5.log`, 220,8s): 119 test, 116 pass, 3 fail.** (Lần chạy suite đầu session `proc_f1b241e8e6ba` mất khỏi tracking, không thấy delivery — lần chạy lại này là số đo chính thức; suite là deterministic theo seed nên kết quả không đổi.)
- **Fail 1+2 — d3-gk (giống hệt L4):** `no toGK attempt from the final third` (d3-gk.test.ts:54, "expected some toGK attempts to remain") + `short own-third GK recycle survives` (d3-gk.test.ts:67, "expected surviving own-third GK recycle, got 0"). **toGK = 0 ở L5** — quy tắc (c) KHÔNG khôi phục được GK recycle như giả thuyết trong task (GK lead ngắn không bị discount nhưng vẫn không được chọn). AMEND-B không đụng cơ chế GK nào; đây là vấn đề thiết kế (Phần 3 GK recycle vẫn deferred), cần ba/parent quyết hướng — không phải lỗi code L5.
- **Fail 3 — d4-fields (MỚI so với L4):** `pass_failed carries kick-time tags + lead on every failure` (d4-fields.test.ts:39, "pass_failed @22890 leadX out of pitch"). **Chẩn đoán (đã xác minh bằng đo trực tiếp):** seed 42 có **5** pass_failed có lead vượt biên rất nhỏ (leadX −0,14…−0,40; leadY 68,14) — receiver đứng đúng biên (x=0/y=68, bị `movePlayer` kẹp) với vận tốc có thành phần hướng ra ngoài. Taper chung (`taperPoint`, dùng cho cả 2 path) có guard `tc > 0` nên `edgeTime = 0` bị bỏ qua, taper không chặn → lead vượt biên ~0,3m. **Xác minh bằng unit check** (`/tmp/diag-taper.ts`): receiver tại (0,53), v=(−0,27,+4,49), exec 4,5 → iterated lead x=−0,28, legacy lead x=−0,27 — CẢ HAI path đều lỗi, tức là **lỗi latent của taper từ L4** (L4 may mắn không gặp trường hợp này ở seed 42), không phải lỗi riêng của lặp fixed-point. Hướng sửa ứng cử: `tc > 0` → `tc >= 0` (receiver tại biên chạy ra ngoài thì dừng tại biên) — 1 ký tự trong code chung, nhưng cổng đã trượt nên KHÔNG tự sửa/chạy lại; chờ quyết định của parent/ba.
- **Fix1 (2026-11-06, theo quyết định parent — không tự quyết):** `engine/src/pass.ts:94` guard taper `if (tc > 0 && tc < effT)` → `if (tc >= 0 && tc < effT)`. Lý do: receiver đúng biên (edgeTime = 0) với vận tốc hướng ra ngoài bị bỏ qua, taper không chặn, lead vượt biên ~0,3m → d4-fields fail. Chỉ sửa đúng 1 ký tự này, không đụng taper hay computeLeadPoint chỗ khác. Kết quả suite fix1 xem §3b.
- **12 test mới L5 đều PASS** (8 pass.test.ts + 4 offball-runs.test.ts, gồm scan sim-level quy tắc (a) + miễn backstop, kẹp mục tiêu + through-ball seed 42).
- **Không chạy cổng 2 (A/B), không export seed 8, không chạy cổng 3** — theo luật dừng khi cổng trước trượt. Script đo (`measure-l5-ab.ts`, `measure-l5-breakdown.ts` + `scratch-l5-instr/`) và script export variant (`engine/run-sim-export-full-l5.ts`, đã grep-verify) đã chuẩn bị sẵn, chờ cổng 1 xanh mới dùng.

## 3b. Cổng 1 sau Fix1 — ❌ TRƯỢT (fail MỚI, DỪNG, không chạy A/B)

- **Kết quả (log `suite-l5-fix1.log`, ~218s): 119 test, 116 pass, 3 fail** — tổng số giống hệt trước fix, nhưng tập fail ĐÃ ĐỔI.
- **d4-fields đã XANH ✔:** `pass_failed carries kick-time tags + lead on every failure` — fix taper `tc >= 0` sửa đúng bug đã chẩn đoán.
- **2 d3-gk vẫn đỏ (như cũ, ngoại lệ đã ghi):** `no toGK attempt from the final third` + `short own-third GK recycle survives` — toGK = 0, Phần 3 deferred.
- **Fail MỚI — restarts.test.ts:46:** `goal kicks lead to a GK distribution (or an 8s corner), never a stall` — "goal_kick at tick 53913 by Senne Lammens led to neither a GK pass nor an 8s corner within 600 ticks". Log cũ `suite-l5.log` test này XANH ✔ (7268ms). **Đây là fail mới so với lần chạy trước fix** → theo chuỗi đã chốt: DỪNG, không chạy A/B, không export.
- **Phân tích (sự thật đã kiểm chứng, giả thuyết ghi rõ là giả thuyết):** test chạy seed 42, 1800s = 54.000 tick; goal kick rơi ở tick 53913 → chỉ còn **87 tick** tới cuối cửa sổ, trong khi test kiểm tra "trong 600 tick" và KHÔNG có guard bỏ qua goal kick cuối cửa sổ (khác với guard throw-in 600 tick đã có từ L4). Suite deterministic theo seed; lần chạy trước và sau fix chỉ khác đúng 1 ký tự taper → fix taper làm lệch quỹ đạo trận (lead tại biên giờ dừng đúng biên thay vì vượt ~0,3m), goal kick rơi vào vùng cuối cửa sổ và GK chưa kịp phát bóng trong 87 tick còn lại. **Chưa phân biệt được** đây là artifact cửa sổ bị cắt (cùng lớp yếu như guard throw-in L4) hay GK stall thật — cần parent quyết hướng (chạy lại kiểm tra tính ổn định / áp guard biên như throw-in / đo cơ chế GK stall). Không tự sửa test, không tự nới cổng.
- **Không chạy cổng 2 (A/B), không export seed 8, không chạy cổng 3.**

## 3c. Cổng 1 sau Fix2 — ⚠️ 117/119, chỉ 2 d3-gk cũ → ĐI TIẾP A/B (ngoại lệ đã ghi)

- **Kết quả (log `suite-l5-fix2.log`, 255,3s): 119 test, 117 pass, 2 fail.** (Ghi chú số học: task ghi "118/119" — số đúng là 117 pass / 2 fail trên tổng 119; điều kiện thực chất "đúng 2 fail, cả hai là d3-gk cũ" thỏa.)
- **2 fail còn lại — d3-gk (giống hệt L4 + fix1):** `no toGK attempt from the final third` (d3-gk.test.ts:54, "expected some toGK attempts to remain") + `short own-third GK recycle survives` (d3-gk.test.ts:67, "expected surviving own-third GK recycle, got 0"). toGK = 0, Phần 3 deferred — ngoại lệ theo tiền lệ L4 + quyết định N9 (toGK là tripwire, không phải cổng dừng).
- **Goal-kick test đã XANH ✔** sau guard biên (không còn trong danh sách fail). d4-fields vẫn xanh ✔. **Không có fail mới.** 12 test mới L5 đều PASS.
- **Guard đã áp (test fix hợp lệ, KHÔNG nới cổng):** `engine/test/restarts.test.ts`, test "goal kicks lead to a GK distribution (or an 8s corner), never a stall" — thêm `if (g.tick > 1800 * 30 - 600) continue;` với comment cùng phong cách guard throw-in L4 trong cùng file. **Bằng chứng artifact đã xác minh (parent chạy scratch seed 42, 2000s):** goal kick tick 53913 của Senne Lammens được tiếp nối bằng pass_failed ở tick 54110 (+197 tick, trong 600) — distribution xảy ra bình thường, test 1800s chỉ quan sát được 87 tick nên không thấy. Backup: `backups/restarts.test.ts.pre-l5-fix2-bak` (md5 khớp trước edit). Chỉ sửa test này; không sửa test d3-gk, không đụng code engine.
- **Ghi nhận lệch hồ sơ (quan sát, không chặn):** backup pre-L5 `backups/restarts.test.ts` (08:08, 6432 byte) KHÔNG có guard throw-in L4, trong khi file live lúc fix2 đã có guard (6940 byte) — guard throw-in đã được (áp lại) trong lúc triển khai L5 mà không ghi vào §1 IMPLEMENT-L5.md. Guard đó hợp lệ (cùng lớp yếu cửa sổ bị cắt), chỉ thiếu dòng ghi.
- **Không sửa test d3-gk, không nới cổng, không đụng cơ chế GK.**

## 4. Cổng 2 — A/B 3 seed (42,1,2) — ❌ TRƯỢT (nhiều cổng cứng, DỪNG — không export seed 8, không chạy cổng 3)

- Script: `measure-l5-ab.ts` → `measure-l5-ab.json`. Breakdown NOT_REACHED theo runSpeed: `measure-l5-breakdown.ts` (bản scratch `scratch-l5-instr/`, read-only instrumentation trong `resolvePassFlight`) → `measure-l5-breakdown.json`.
- **Phương pháp note:** trước khi chạy breakdown, đã đồng bộ scratch `pass.ts` với live (Fix1 `tc >= 0`, 1 dòng) — scratch được làm trước Fix1 nên còn guard cũ `tc > 0`; sau đồng bộ, diff scratch-vs-live chỉ còn instrumentation sim.ts (diagNotReached). Tái tạo số live từng chữ số: **3/3 seed ✔** (breakdown đáng tin).

### Bảng A/B đầy đủ (L5 vs PRE vs L4)

| Chỉ số (mỗi trận, 3 seed) | PRE | L4 | **L5** | Cổng §5.3/§7 | Verdict |
|---|---|---|---|---|---|
| goals | 2,4 | 2,7 | **2,0** (3/2/1) | 2,4 ± 0,5 | ✔ PASS |
| shots | 25,6 | 25,5 | **33,7** (39/33/29) | 25,6 ± 3 | ❌ FAIL (trên 28,6) |
| pass% | 0,772 | 0,681/0,681/0,710 | **0,806** (0,792/0,824/0,802) | giảm ≤ 2pp | ✔ PASS (tăng +3,4pp) |
| locked save | 0,688 | 0,693 | **0,739** (0,571/0,778/0,857) | 0,688 ± 0,05 | ❌ FAIL (trên 0,738 — sát biên 0,1pp) |
| offsides | 7/4/5 | 39/41/34 | **29/19/17** | một chữ số / 3 seed | ❌ FAIL |
| throw-in | 12/4/5 | 73/60/49 | **16/22/20** | [4,12], không seed nào = 0 | ❌ FAIL (trên 12) |
| NOT_REACHED | 0/1/0 | 103/90/79 | **0/0/0** | ≤ 10/trận | ✔ PASS |
| oobLead | 0/0/0 | 0/0/0 | **0/0/0** | (theo dõi) | ✔ |
| clearance | 14/4/5 | 74/63/49 | **16/22/20** (toàn bộ clearP12) | (theo dõi) | — |
| through-ball | — | — | **73** (69/77/73) | > 0 | ✔ PASS |
| stand | 45,0% | — | **41,1%** | ≤ 40,0% | ❌ FAIL (sát biên +1,1pp) |
| recvStatic | 59,4% | — | **77,8%** | ≤ 49,4% | ❌ FAIL (tệ hơn cả PRE) |
| recvDisp median | 0 | — | **0,2m** (mean 0,94) | > 0 | ✔ PASS (sát biên) |
| toGK / ownSucc | 1/1/2 + 1/1/2 | 0/0/0 | **0 / 0** | tripwire gộp ≥ 2 | ⚠️ TRIPWIRE TRƯỢT (điều tra, không dừng vì riêng nó) |
| fouls / yellows | 12,7 / 2,9 | — | **8,7 / 1,7** | (theo dõi) | — |
| corners / pens | 1,5 / 0,4 | — | **0 / 0,67** | (theo dõi) | ⚠️ quan sát: 0 corner / 3 trận |
| reachDiscountCount | — | — | **0** | (chẩn đoán) | — |
| wallTargetClampCount | — | — | **~205.241/trận** | (chẩn đoán) | — |
| wallBackstopCount | — | — | **~4.676/trận** | (chẩn đoán) | — |
| energyEndMean / sprintTickShare | — | — | **45,6 / 0,120** | (chẩn đoán) | — |

### Breakdown NOT_REACHED theo runSpeed (cổng cứng §5.3 — bắt buộc báo)

- Tổng NOT_REACHED = **0** cả 3 seed → sprint-run 0, jog-run 0, no-live-run 0. Tái tạo số live từng chữ số 3/3 ✔ (sau đồng bộ scratch pass.ts Fix1). Điều kiện kích hoạt lever vNeed ("phần dư tập trung ở jog-run") không phát sinh — không có phần dư.
- Quy tắc (c) chưa từng kích hoạt (reachDiscountCount = 0): không có lead nào không tới được ngay cả ở sprint trong 3 trận này — nhất quán với NOT_REACHED = 0.

### Điều tra tripwire toGK+recycle (0 < 2)

- **Nguyên nhân (đã biết, không phải phát hiện mới):** AMEND-B không đụng cơ chế GK nào; điểm số mục tiêu GK vẫn thua MC (QC-1: GK ≈ 0,52 < MC ≈ 0,75) nên mục tiêu GK không bao giờ thắng trong `scorePassTarget` — cùng gốc chết recycle từ L3 (mục tiêu chạy lên cao, GK tĩnh phía sau không thắng), ghi trong §3. Phần 3 (GK recycle) vẫn deferred; cần quyết hướng riêng. Tripwire trượt không dừng vòng (quyết định N9) — nhưng vòng này đã dừng vì các cổng cứng khác.

### Verdict cổng 2

- **❌ TRƯỢT — 6 cổng cứng fail** (offsides, throw-in, stand, recvStatic, shots, save sát biên) trên 3 seed. Theo §5.4, trượt 1 cổng cứng trên 3 seed là dừng vòng.
- **Tiến bộ thật so với L4:** NOT_REACHED 103/90/79 → 0 (quy tắc (a)+(b) sửa đúng gốc M3); pass% 0,681 → 0,806 (vượt cả PRE 0,772); oobLead 0 giữ; throw-in 73/60/49 → 16/22/20; offsides 39/41/34 → 29/19/17; clearance 74/63/49 → 16/22/20.
- **Chưa sửa được:** offsides vẫn gấp ~4× PRE dù tường kẹp ~205k lần/trận + backstop ~4,7k lần/trận — cơ chế dư CHƯA ĐO (không bịa phân rã); recvStatic 77,8% tệ hơn PRE 59,4% dù stand cải thiện 45,0% → 41,1% — hai số đo này mâu thuẫn nhau, cần chẩn đoán (receiver cụ thể vẫn không dịch chuyển trước lúc nhận bóng, dù cầu thủ nói chung di chuyển hơn); throw-in vẫn trên [4,12]; shots 33,7 vượt band.
- **Không export seed 8 L5, không chạy cổng 3 (đo 10 seed)** — chờ quyết định của parent/ba (revert như L3/L4 hay chẩn đoán rồi sửa tiếp).

## 5. Export seed 8 L5 (sau cổng 2, theo lệnh mới của ba)

- Script variant: `engine/run-sim-export-full-l5.ts` (cp từ bản gốc, diff chỉ 3 chỗ: header + title/source meta + outName `mu-ars-full-seed8-l5.json`; KHÔNG ghi đè `mu-ars-full-seed8.json` live cũ; grep-verify 0 tàn dư tên cũ).
- **KHÔNG CHẠY — cổng 2 trượt (xem §4).** File export seed 8 L5 chưa được tạo; deploy live vẫn là seed 8 pre-L5 cũ.

## 6. Cổng 3 — Đo 10 seed

- Script: `measure-l5-ab.ts` với argv seed list (10 seed) — (TODO: chạy sau export, bảng + verdict §7, offsides ≤4,5/trận là cổng chính thức.)

## 7. Revert L5 về pre-L5 sạch (2026-11-06, theo lệnh "chẩn đoán xong rồi revert" của ba)

- **Lệnh:** ba chọn "chẩn đoán xong rồi revert" (2026-11-06 ~16:28), sau khi DIAG-L5 (`DIAG-L5.md`) xong. L5 là **REVERT** — không green_bug_free, không Done.
- **Chẩn đoán (tóm tắt, chi tiết xem DIAG-L5.md):** root cause duy nhất giải thích cả Q1 lẫn Q5 là **lỗi đơn vị trong quy tắc (b)** — `jogSpeedMS`/`sprintSpeedMS` trả về m/tick nhưng được dùng như m/s trong `computeLeadPoint` → lead ngắn 30 lần → receiver đứng yên trong flight VÀ NOT_REACHED = 0 hiển nhiên, quy tắc (c) hiển nhiên không kích. Tường line (Q2) là vấn đề riêng: kẹp target chứ không giữ được người (30 RETREAT_SLOW + 22 JOINT_NEITHER + 12 LINE_DROP; 0 lỗi trong flight) — sửa tường cần cơ chế giữ NGƯỜI, không phải kẹp target mạnh hơn. Hướng sửa thuộc vòng sau, chẩn đoán không quyết.

### Snapshot L5 (bảo toàn trước revert)

- `backups-l5/` (6 file + `MD5.txt`, `md5sum -c MD5.txt` → 6/6 OK):
  - sim.ts `b5e40380720e03ce980ef7fb86f8a774` (182.889 byte)
  - pass.ts `936ab337df8acc765846d214652caccd` (12.669 byte)
  - offball.ts `e7eae3496d68662ff7febfd470484853` (10.427 byte)
  - pass.test.ts `4ae5b71bbfe0f1991206142375c40166` (8.991 byte)
  - offball-runs.test.ts `a5c5ad3f224e2035e1bbf560f44aa931` (15.348 byte)
  - restarts.test.ts `067a1031de3987da3993c2ce6dcd7e1b` (7.599 byte)

### Restore pre-L5 (verify bằng md5)

- 6 file từ `backups/` đè lên `engine/src/` + `engine/test/`; md5 sau restore khớp backup và khớp §1:
  - sim.ts `46e3a691595a02ce96bb25030e4520fd` (167.064 byte)
  - pass.ts `f99c3626a479cb2827286f9f6c0f4836`
  - offball.ts `148cb4289b47d302c6b1fa3e8f875e4b`
  - pass.test.ts `39d28628eb8832520b9f9d2532e2e185`
  - offball-runs.test.ts `a01eab6cc1562080071e1485c082e243`
  - restarts.test.ts `b8af5d7e064e668548821bfbdc518fa5` (trước khi áp lại guard, xem dưới)
- Marker L5 = 0: `attackRunGate` 0, `wallClampTargetX`/`wallBackstopX` 0, `jogSpeedMS`/`sprintSpeedMS`/`unreachableLeadDiscount`/`D_REACH` 0.

### Guard restarts.test.ts (giữ lại, KHÔNG revert mất)

- Backup pre-L5 không có guard nào (grep `1800 * 30 - 600` = 0). Sau restore, áp lại cả hai guard với đúng comment gốc:
  - Throw-in (L4, 2026-11-04): guard biên 600 tick cuối + comment gốc.
  - Goal-kick (L5-fix2, 2026-11-06): guard biên 600 tick cuối + comment gốc kèm bằng chứng artifact (goal kick tick 53913 → pass_failed tick 54110, +197 tick).
- Verify: grep = 2 lần `1800 * 30 - 600` (dòng 63 goal-kick, dòng 157 throw-in); diff với `backups/restarts.test.ts.pre-l5-fix2-bak` chỉ khác đúng block guard goal-kick (11 dòng thêm). File cuối md5 `067a1031de3987da3993c2ce6dcd7e1b` (7.599 byte) — trùng file live L5, đúng vì live L5 cũng có cả hai guard. Cả hai guard đều là test fix hợp lệ (sửa điểm yếu cửa sổ bị cắt của test), không phải nới cổng.

### Suite sau revert

- **101/101 pass, 0 fail** (log `suite-post-revert.log`, 111,0s) — engine về đúng trạng thái pre-L4 sạch (trừ 2 guard test hợp lệ nêu trên).
